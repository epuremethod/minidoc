// `minidoc build -o <out> <folder> [folders...]`: the site as plain files,
// for any static host. Each page is what `live` draws, with no editor, no
// React and no socket; each file that the site uses is copied at its
// place, as `live` serves it, and no other. A symbolic link is not followed. The build writes a new folder
// next to `<out>`, then puts it in place of `<out>`: a refused folder
// leaves `<out>` as it was.
import { copyFile, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as Render from "./Render.mjs";
import * as Site from "./Site.mjs";
import * as Parts from "./parts.mjs";
import * as Roots from "./roots.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const blocks = fileURLToPath(new URL("../../blocks/", import.meta.url));
const livePackage = fileURLToPath(new URL("../../live/", import.meta.url));

/** minidoc's stylesheets and the blocks' viewer, which every page links, by their path in `<out>`. */
const sheets = {
  "__minidoc/blocks.css": join(blocks, "blocks.css"),
  "__minidoc/soft.css": join(blocks, "themes/soft.css"),
  "__minidoc/viewer.js": join(blocks, "viewer.js"),
  "__minidoc/live.css": join(livePackage, "live.css"),
  "__minidoc/editor.css": join(here, "editor.css"),
  "__minidoc/minidoc.css": join(here, "minidoc.css"),
};

/** The file that tells agents what the site holds. */
const llmsFile = "llms.txt";

/** A file the build may copy: no page, no template and no component, even when a page names it. */
const kept = (name) =>
  !name.endsWith(".md") && name !== Render.templateFile && !name.startsWith(Site.componentsFolder);

/** The text a frontmatter value shows, or none. */
const scalar = (value) => (typeof value === "string" || typeof value === "number" ? String(value) : undefined);

/**
 The site's `llms.txt`: its title, then a link to each page in the menu's
 order, `menu: false` included, with its `description`. The title is the template's `<title>`, else
 the home page's, else the folder's name.
 */
function llms(site, template, folder) {
  const own = template?.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim();
  const home = Site.pageAt(site, "index.html")?.title;
  const title = own || home || basename(folder);
  const lines = site.pages.map((page) => {
    const description = scalar(page.front.description);
    return `- [${page.nav ?? page.title}](${page.href})${description ? `: ${description}` : ""}`;
  });
  return `# ${title}\n\n${lines.join("\n")}`;
}

/**
 Build the folders into `out`, all relative to `from`: the main folder,
 then the others, each mounted at its base name. Throws the reason when the
 build is refused: then nothing is written.
 */
export async function build(folders, out, { from = process.cwd() } = {}) {
  const roots = Roots.make([folders].flat(), { from });
  const root = roots.main;
  const target = resolve(from, out);
  const all = [folders].flat();
  if (target === root) throw new Error(`the output folder ${out} is the folder itself`);
  if (Roots.around(roots, target)) throw new Error(`the output folder ${out} holds the folder ${all.join(", ")}`);
  if (roots.mounts.some((one) => one.dir === target)) throw new Error(`the output folder ${out} is a folder of the site`);

  const names = await Roots.walk(roots, { skip: target });
  const synced = (name) =>
    Site.isMarkdown(name) || name === Render.templateFile || name === Site.stylesFile || Site.isCode(name);
  const texts = Object.fromEntries(
    await Promise.all(
      names.map(async (name) => [name, synced(name) ? await readFile(Roots.locate(roots, name), "utf8") : ""]),
    ),
  );
  for (const name of Object.keys(texts)) if (!synced(name) && !Site.isImage(name)) delete texts[name];
  // The files a block or a component reads: a path of the site in its
  // folder, any other path from the main folder.
  const learn = async (paths) => {
    for (const path of paths) {
      if (Site.isMarkdown(path) && texts[path] !== undefined) continue;
      const text = await readFile(Roots.locate(roots, path) ?? resolve(root, path), "utf8").catch(() => undefined);
      if (text !== undefined) texts[path] = text;
    }
  };
  await learn(Render.needs(texts, texts[Render.templateFile]));

  const [components, ownBlocks] = await Promise.all([
    Parts.forNode(root, await Parts.pathsOf(root)),
    Parts.forNode(root, await Parts.blockPathsOf(root)),
  ]);
  const builtin = await readFile(join(here, "template.html"), "utf8");
  // A block of the site names the files it reads only as it draws: the
  // build learns them, reads them, and draws again with them.
  const learned = new Set();
  const draw = () => {
    const asked = new Set();
    Site.asking.contents = (path) => asked.add(path);
    try {
      return { pages: Render.folder(texts, builtin, false, components, true, ownBlocks), asked };
    } finally {
      Site.asking.contents = undefined;
    }
  };
  let { pages, asked } = draw();
  const fresh = [...asked].filter((path) => !learned.has(path) && texts[path] === undefined);
  if (fresh.length > 0) {
    fresh.forEach((path) => learned.add(path));
    await learn(fresh);
    pages = draw().pages;
  }
  if (pages.TAG === "Error") throw new Error(pages._0);
  const site = Site.read(texts);
  if (site.TAG === "Error") throw new Error(site._0);

  await mkdir(dirname(target), { recursive: true });
  const stage = await mkdtemp(join(dirname(target), `.${basename(target)}-`));
  try {
    const write = async (name, body) => {
      await mkdir(dirname(join(stage, name)), { recursive: true });
      await writeFile(join(stage, name), body);
    };
    for (const [name, html] of Object.entries(pages._0)) await write(name, html);
    const uses = await Roots.used(roots, site._0, texts[Render.templateFile], texts[Site.stylesFile]);
    for (const name of names.filter((name) => kept(name) && uses.has(name))) {
      await mkdir(dirname(join(stage, name)), { recursive: true });
      await copyFile(Roots.locate(roots, name), join(stage, name));
    }
    for (const [name, source] of Object.entries(sheets)) await write(name, await readFile(source));
    if (!names.includes(llmsFile)) await write(llmsFile, llms(site._0, texts[Render.templateFile], root));
    await rm(target, { recursive: true, force: true });
    await rename(stage, target);
  } catch (error) {
    await rm(stage, { recursive: true, force: true });
    throw error;
  }
}
