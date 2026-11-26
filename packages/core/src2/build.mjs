// `minidoc build <folder> <out>`: the site as plain files, for any static
// host. Each page is what `dev` draws, with no editor, no React and no
// socket; each other file of the folder is copied at its place, a symbolic
// link as the file it leads to. The build writes a new folder next to
// `<out>`, then puts it in place of `<out>`: a refused folder leaves `<out>`
// as it was.
import { copyFile, mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import * as Render from "./Render.mjs";
import * as Site from "./Site.mjs";
import * as Parts from "./parts.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const blocks = fileURLToPath(new URL("../../blocks/", import.meta.url));

/** minidoc's stylesheets, which every page links, by their path in `<out>`. */
const sheets = {
  "__minidoc/blocks.css": join(blocks, "blocks.css"),
  "__minidoc/soft.css": join(blocks, "themes/soft.css"),
  "__minidoc/editor.css": join(here, "editor.css"),
  "__minidoc/minidoc.css": join(here, "minidoc.css"),
};

/** The file that tells agents what the site holds. */
const llmsFile = "llms.txt";

/** A file the build does not copy: a page, the template, a component, or a file `dev` alone needs. */
const kept = (name) =>
  !name.endsWith(".md") && name !== Render.templateFile && !name.startsWith(Site.componentsFolder);

/**
 The files of a folder at any depth, by their path from it, a symbolic link
 as the file or the folder it leads to. A name that starts with a dot,
 `node_modules`, and the folder `skip` are not read.
 */
async function walk(folder, skip, under = "") {
  const entries = await readdir(join(folder, under), { withFileTypes: true }).catch(() => []);
  const found = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    const path = join(folder, under, entry.name);
    if (path === skip) continue;
    const kind = entry.isSymbolicLink() ? await stat(path).catch(() => null) : entry;
    if (kind?.isDirectory()) found.push(...(await walk(folder, skip, `${under}${entry.name}/`)));
    else if (kind?.isFile()) found.push(under + entry.name);
  }
  return found.sort();
}

/** The text a frontmatter value shows, or none. */
const scalar = (value) => (typeof value === "string" || typeof value === "number" ? String(value) : undefined);

/**
 The site's `llms.txt`: its title, then a link to each page in the menu's
 order, with its `description`. The title is the template's `<title>`, else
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
 Build the folder `folder` into `out`, both relative to `from`. Throws the
 reason when the build is refused: then nothing is written.
 */
export async function build(folder, out, { from = process.cwd() } = {}) {
  const root = resolve(from, folder);
  const target = resolve(from, out);
  if (target === root) throw new Error(`the output folder ${out} is the folder itself`);
  if (root.startsWith(target + sep)) throw new Error(`the output folder ${out} holds the folder ${folder}`);

  const names = await walk(root, target);
  const synced = (name) =>
    Site.isMarkdown(name) || name === Render.templateFile || name === Site.stylesFile || Site.isComponent(name);
  const texts = Object.fromEntries(
    await Promise.all(
      names.map(async (name) => [name, synced(name) ? await readFile(join(root, name), "utf8") : ""]),
    ),
  );
  for (const name of Object.keys(texts)) if (!synced(name) && !Site.isImage(name)) delete texts[name];
  // The files a block or a component reads, in the folder or outside it.
  for (const path of Render.needs(texts, texts[Render.templateFile])) {
    if (Site.isMarkdown(path) && texts[path] !== undefined) continue;
    const text = await readFile(resolve(root, path), "utf8").catch(() => undefined);
    if (text !== undefined) texts[path] = text;
  }

  const components = await Parts.forNode(root, await Parts.pathsOf(root));
  const builtin = await readFile(join(here, "template.html"), "utf8");
  const pages = Render.folder(texts, builtin, false, components, true);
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
    for (const name of names.filter(kept)) {
      await mkdir(dirname(join(stage, name)), { recursive: true });
      await copyFile(join(root, name), join(stage, name));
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
