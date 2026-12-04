import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, mkdtemp, readdir, rm, symlink, writeFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Given } from "@epure/vitest";
import { parseHTML } from "linkedom";
import { expect } from "vitest";
import "../src/dom.mjs";
import * as Render from "../src/Render.mjs";
import * as Sync from "../src/Sync.mjs";
import * as Parts from "../src/parts.mjs";
import * as Article from "../src/Article.mjs";
import * as Page from "@epure/text/src/domain/feature/Page.mjs";
import * as Storage from "@epure/text/src/domain/feature/Storage.mjs";
import * as Blocks from "@epure/editor/src/view/Blocks.mjs";
import * as Markdown from "@epure/editor/src/view/Markdown.mjs";
import * as View from "@epure/editor/src/view/View.mjs";

/** The default template: level 0 of the croquis. */
const template = readFileSync(new URL("../src/template.html", import.meta.url), "utf8");

type Shown = {
  images?: { src: string; alt: string }[];
  title?: string;
  nav?: string[];
  article?: string[];
  carries?: Record<string, unknown>;
  head?: string[];
  text?: Record<string, string>;
  contents?: string;
  links?: Record<string, string[]>;
  count?: Record<string, number>;
  absent?: string[];
};
type Scenario = { source: Record<string, string>; target?: Record<string, Shown>; error?: string };
type Result<T> = { TAG: "Ok"; _0: T } | { TAG: "Error"; _0: string };

/** The text of each link of the menu, with "(current)" after the current page. */
const nav = (document: Document) =>
  [...document.querySelectorAll("nav a")].map(
    (a) => `${a.textContent}${a.getAttribute("aria-current") === "page" ? " (current)" : ""}`,
  );

/** The text of each block that the editor draws in the article, with no zero-width space. */
const article = (document: Document) =>
  [...document.querySelectorAll("article [id^='block-']")].map((block) => block.textContent?.replace(/\u200b/g, ""));

/** The `src` and the `alt` of each image of the article. */
const images = (document: Document) =>
  [...document.querySelectorAll("article img")].map((img) => ({ src: img.getAttribute("src"), alt: img.getAttribute("alt") }));

/** The href of each stylesheet of the page, in order. */
const head = (document: Document) =>
  [...document.querySelectorAll("link[rel=stylesheet]")].map((link) => link.getAttribute("href"));

/** What the page carries for its hydration. */
const carries = (document: Document) => JSON.parse(document.getElementById("minidoc-data")?.textContent ?? "null");

/**
 * A scenario is a `source` folder, as file names and texts, and either a
 * `target`, what each page shows, or the `error` that refuses the folder.
 * The folder's `index.html` is its template; without one, minidoc's own.
 * Its `components/*.jsx` are built as `dev` builds them for Node.
 */
Given("a folder", (_steps, data) => {
  const { source, target = {}, error } = data as Scenario;
  const result = Render.folder(source, template, false, Parts.fromTexts(source), undefined, Parts.blocksFromTexts(source)) as Result<Record<string, string>>;
  if (error !== undefined) {
    expect(result.TAG === "Error" ? result._0 : "no error", "the folder should be refused").toBe(error);
    return;
  }
  if (result.TAG === "Error") throw new Error(result._0);
  const pages = result._0;
  for (const [name, shown] of Object.entries(target)) {
    expect(pages[name], `${name} should be a page`).toBeDefined();
    shows(name, parseHTML(pages[name]).document, shown, article);
  }
});

/** What a page shows, as a target names it; `blocks` reads the text of each block of its article. */
function shows(name: string, document: Document, shown: Shown, blocks: (document: Document) => unknown[]) {
  {
    if (shown.title !== undefined) expect(document.title, `${name}: title`).toBe(shown.title);
    if (shown.nav !== undefined) expect(nav(document), `${name}: nav`).toEqual(shown.nav);
    if (shown.article !== undefined) expect(blocks(document), `${name}: article`).toEqual(shown.article);
    if (shown.carries !== undefined) expect(carries(document), `${name}: carries`).toMatchObject(shown.carries);
    if (shown.head !== undefined) expect(head(document), `${name}: head`).toEqual(shown.head);
    if (shown.images !== undefined) expect(images(document), `${name}: images`).toEqual(shown.images);
    if (shown.contents !== undefined)
      expect(document.querySelector('[data-component="contents"]')?.innerHTML, `${name}: contents`).toBe(shown.contents);
    for (const [selector, links] of Object.entries(shown.links ?? {}))
      expect(
        [...document.querySelectorAll(`${selector} a`)].map((a) => `${a.getAttribute("href")} ${a.textContent}`),
        `${name}: links in ${selector}`,
      ).toEqual(links);
    for (const [selector, text] of Object.entries(shown.text ?? {}))
      expect(document.querySelector(selector)?.textContent, `${name}: ${selector}`).toBe(text);
    for (const [selector, count] of Object.entries(shown.count ?? {}))
      expect(document.querySelectorAll(selector).length, `${name}: how many ${selector}`).toBe(count);
  }
}

/** The text of each block of a built page's article: a block has no editor's id there. */
const builtArticle = (document: Document) =>
  [...document.querySelectorAll("article .editor > *")].map((block) => block.textContent?.replace(/​/g, ""));

type Built = {
  source: Record<string, string>;
  outside?: Record<string, string>;
  links?: Record<string, string>;
  before?: Record<string, string>;
  out?: string;
  /** The other folders of the site, by their path from the parent: written from `outside`, mounted at their base names. */
  mounts?: string[];
  target?: {
    has?: string[];
    lacks?: string[];
    texts?: Record<string, string>;
    pages?: Record<string, Shown>;
    leads?: Record<string, string>;
  };
  error?: string;
  after?: string[];
};

/** Write `files`, by their path from `root`. */
async function writeAll(root: string, files: Record<string, string> = {}) {
  for (const [name, text] of Object.entries(files)) {
    await mkdir(dirname(join(root, name)), { recursive: true });
    await writeFile(join(root, name), text);
  }
}

/** Every file under `root`, by its path from it, in order. */
async function filesOf(root: string, under = ""): Promise<string[]> {
  const entries = await readdir(join(root, under), { withFileTypes: true }).catch(() => []);
  const found: string[] = [];
  for (const entry of entries) {
    if (entry.isDirectory()) found.push(...(await filesOf(root, `${under}${entry.name}/`)));
    else found.push(under + entry.name);
  }
  return found.sort();
}

/**
 * Where a browser lands when it opens `link` in the built site `dist`: the
 * script of the page that leads an old place runs with the link's place,
 * then its refresh, and the page it leads to is opened in turn.
 */
function lands(dist: string, link: string): string {
  let at = link;
  for (let step = 0; step < 5; step++) {
    const [file, hash = ""] = at.split("#");
    const { document } = parseHTML(readFileSync(join(dist, file), "utf8"));
    let to: string | undefined;
    const script = document.getElementById("minidoc-moved")?.textContent;
    if (script) {
      const location = { hash: hash ? `#${hash}` : "", replace: (url: string) => (to ??= url) };
      new Function("location", script)(location);
    }
    const refresh = document.querySelector('meta[http-equiv="refresh"]')?.getAttribute("content");
    to ??= refresh?.match(/url=(.*)$/)?.[1];
    if (to === undefined) return at;
    const next = new URL(to, `http://site/${file}${hash ? `#${hash}` : ""}`);
    at = `${next.pathname.slice(1)}${next.hash}`;
  }
  throw new Error(`${link} leads on without end`);
}

/**
 * A scenario is a `source` folder, written to disk as `site` and built with
 * `minidoc build site <out>`, and what the output folder holds, or the
 * `error` that refuses the build.
 */
Given("a build", async (_steps, data) => {
  const { source, outside, links = {}, before, out = "dist", mounts = [], target = {}, error, after } = data as Built;
  const parent = await mkdtemp(join(tmpdir(), "minidoc-build-"));
  try {
    await writeAll(join(parent, "site"), source);
    await writeAll(parent, outside);
    for (const [name, to] of Object.entries(links)) {
      await mkdir(dirname(join(parent, "site", name)), { recursive: true });
      await symlink(to, join(parent, "site", name));
    }
    const dist = join(parent, out);
    await writeAll(dist, before);
    const { build } = await import("../src/build.mjs");
    if (error !== undefined) {
      const refused = await build(["site", ...mounts], out, { from: parent }).then(
        () => "no error",
        (reason: Error) => reason.message,
      );
      expect(refused, "the build should be refused").toBe(error);
      if (after !== undefined) expect(await filesOf(dist), "the output folder after").toEqual(after);
      return;
    }
    await build(["site", ...mounts], out, { from: parent });
    for (const name of target.has ?? []) expect(existsSync(join(dist, name)), `${name} should be written`).toBe(true);
    for (const name of target.lacks ?? []) expect(existsSync(join(dist, name)), `${name} should not be written`).toBe(false);
    for (const [name, text] of Object.entries(target.texts ?? {}))
      expect(readFileSync(join(dist, name), "utf8"), `the text of ${name}`).toBe(text);
    for (const [name, shown] of Object.entries(target.pages ?? {})) {
      const html = readFileSync(join(dist, name), "utf8");
      shows(name, parseHTML(html).document, shown, builtArticle);
      // linkedom keeps the case of a name, and its selectors miss `contentEditable`: the HTML is read as text.
      for (const word of shown.absent ?? []) expect(html.toLowerCase(), `${name} should not hold ${word}`).not.toContain(word.toLowerCase());
    }
    for (const [link, place] of Object.entries(target.leads ?? {})) expect(lands(dist, link), `${link} leads to`).toBe(place);
  } finally {
    await rm(parent, { recursive: true, force: true });
  }
});

type Step =
  | { page: number; opens: string; on?: number }
  | { page: number; saves: string; on: number; text: string }
  | { page: number; stores: string; bytes: string }
  | { page: number; renames: string; as: string }
  | { disk: string; text?: string; bytes?: string; removed?: boolean }
  /** The server drew a page whose block of the site asked to read `asks`. */
  | { asks: string };
type Exchange = { files: Record<string, string>; steps: Step[]; sent: Record<string, unknown>[] };
type Sent = { to: unknown; message: unknown };

type Named = { title: string; sections?: { title: string }[] };

/** A page as the fixture writes it: its title, and after a colon the title of each of its sections. */
const named = ({ title, sections = [] }: Named) =>
  sections.length === 0 ? title : `${title}: ${sections.map((section) => section.title).join(", ")}`;

/** A message as the fixture writes it: where it goes, and the pages by their titles. */
const written = ({ to, message }: Sent) => {
  const json = Sync.wire(message) as Record<string, unknown>;
  const pages = json.pages as Named[] | undefined;
  return { to: Sync.where(to), ...json, ...(pages && { pages: pages.map(named) }) };
};

/**
 * A scenario is the folder's `files` at the start, the `steps` that change
 * them, and every message `sent`, in order.
 */
Given("a sync", (_steps, data) => {
  const { files, steps, sent } = data as Exchange;
  const sync = Sync.make(files);
  const out: Sent[] = [];
  for (const step of steps) {
    if ("opens" in step) out.push(...Sync.opens(sync, String(step.page), step.opens, step.on ?? 1));
    else if ("saves" in step) out.push(...Sync.saves(sync, String(step.page), step.saves, step.on, step.text));
    else if ("stores" in step) out.push(...Sync.stores(sync, String(step.page), step.stores, step.bytes));
    else if ("renames" in step) out.push(...Sync.renames(sync, String(step.page), step.renames, step.as));
    else if ("asks" in step) Sync.asks(sync, step.asks);
    else out.push(...Sync.changed(sync, step.disk, step.removed ? undefined : (step.text ?? step.bytes)));
  }
  expect(out.map(written)).toEqual(sent.map((message) => ({ ...message, to: String(message.to) })));
});

type Pair = [string, string];
type Landing = { agreed: string; typed?: string; sent?: boolean; lands: string; blocks?: Pair[]; atoms?: Pair[]; writes: string };
type Section = { blocks: Pair[]; atoms: { id: string; value: unknown }[] };

/**
 * A scenario is the `agreed` text, the `typed` text the page holds, and the
 * text that `lands`. The page's engine starts from the agreed text, the
 * person's typing changes its view, and the file lands in it.
 */
Given("a landing", (_steps, data) => {
  const { agreed, typed, sent, lands, blocks, atoms, writes } = data as Landing;
  // The pause is longer than a scenario: what is typed is not given yet.
  const notes = Markdown.make(agreed, () => {}, Article.engineOptions(Article.plain, {}), 60000);
  const shown = (): Section => Storage.write(View.doc(notes.state), "page");
  const known = new Set([...shown().blocks.map(([id]) => id), ...shown().atoms.map((atom) => atom.id)]);
  if (typed !== undefined) {
    let next = 0;
    const page = Page.read(typed, [Blocks.core(Article.plain.blocks)], undefined, shown(), () => `t${++next}`);
    View.act(notes.state, notes.storage, () => Storage.read(page.section));
  }
  // A typed text that was sent: the engine gave it, and the server did not take it.
  if (sent) notes.flush();
  // The page lands a text over the one the server held before it.
  notes.land(lands, agreed);
  // An id the agreed text did not have is `new`, wherever it shows.
  const named = (id: string) => (known.has(id) ? id : "new");
  const section = shown();
  if (blocks !== undefined)
    expect(section.blocks.map(([id, row]) => [named(id), row.replace(/(?<!\\)\{\{([^}]+)\}\}/g, (_, ref) => `{{${named(ref)}}}`)]), "blocks").toEqual(blocks);
  // The atoms in any order: the section keeps the order they were made in.
  const sorted = (pairs: unknown[][]) => pairs.map((pair) => JSON.stringify(pair)).sort();
  if (atoms !== undefined) expect(sorted(section.atoms.map((atom) => [named(atom.id), atom.value])), "atoms").toEqual(sorted(atoms));
  expect(notes.text(), "writes").toBe(writes);
  notes.close();
});

type Home = { status: number; location?: string; title?: string };

/**
 * A `source` folder, written to disk and served as `minidoc <folder>`
 * serves it. `home` is the answer to `/`, with no redirect followed.
 */
Given("a served folder", async (_steps, data) => {
  type Asked = Record<string, { status: number; refresh?: string; has?: string; lacks?: string }>;
  const { source, home, before = {}, changes, asks = {}, outside = {}, links = {}, mounts = [] } = data as {
    source: Record<string, string>;
    home: Home;
    before?: Asked;
    changes?: Record<string, string>;
    asks?: Asked;
    outside?: Record<string, string>;
    links?: Record<string, string>;
    mounts?: string[];
  };
  const parent = await mkdtemp(join(tmpdir(), "minidoc-served-"));
  const root = join(parent, "site");
  await writeAll(root, source);
  await writeAll(parent, outside);
  for (const [name, to] of Object.entries(links)) {
    await mkdir(dirname(join(root, name)), { recursive: true });
    await symlink(to, join(root, name));
  }
  const { serve } = await import("../src/serve.mjs");
  const server = await serve([root, ...mounts.map((mount) => join(parent, mount))]);
  try {
    const { port } = server.address() as AddressInfo;
    const answer = await fetch(`http://127.0.0.1:${port}/`, { redirect: "manual" });
    expect(answer.status, "status").toBe(home.status);
    if (home.location !== undefined) expect(answer.headers.get("location"), "location").toBe(home.location);
    if (home.title !== undefined) expect(parseHTML(await answer.text()).document.title, "title").toBe(home.title);
    const ask = async (path: string, asked: Asked[string]) => {
      const answer = await fetch(`http://127.0.0.1:${port}/${path}`, { redirect: "manual" });
      expect(answer.status, `${path}: status`).toBe(asked.status);
      const text = await answer.text();
      const { document } = parseHTML(text);
      if (asked.refresh !== undefined)
        expect(document.querySelector('meta[http-equiv="refresh"]')?.getAttribute("content"), `${path}: refresh`).toBe(asked.refresh);
      if (asked.has !== undefined) expect(text, `${path}: text`).toContain(asked.has);
      if (asked.lacks !== undefined) expect(text, `${path}: text`).not.toContain(asked.lacks);
    };
    for (const [path, asked] of Object.entries(before)) await ask(path, asked);
    if (changes !== undefined) {
      await writeAll(root, changes);
      await new Promise((done) => setTimeout(done, 300));
    }
    for (const [path, asked] of Object.entries(asks)) await ask(path, asked);
  } finally {
    server.close();
    await rm(parent, { recursive: true, force: true });
  }
});

type Command = {
  source?: Record<string, string>;
  args: string[];
  target: { exit?: number; prints?: string[]; has?: string[]; lacks?: string[] };
};

/**
 * A scenario runs `minidoc` with `args`, in a folder that holds `source`.
 * `exit` is its exit code, `prints` the words of its output, `has` and
 * `lacks` files of the folder after it ran.
 */
Given("a command line", async (_steps, data) => {
  const { source, args, target } = data as Command;
  const cwd = await mkdtemp(join(tmpdir(), "minidoc-cli-"));
  try {
    await writeAll(cwd, source);
    const cli = new URL("../src/cli.mjs", import.meta.url).pathname;
    const run = spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8" });
    const output = `${run.stdout}${run.stderr}`;
    expect(run.status, `the exit code, with the output:\n${output}`).toBe(target.exit ?? 0);
    for (const words of target.prints ?? []) expect(output, "the output").toContain(words);
    for (const name of target.has ?? []) expect(existsSync(join(cwd, name)), `${name} should be there`).toBe(true);
    for (const name of target.lacks ?? []) expect(existsSync(join(cwd, name)), `${name} should not be there`).toBe(false);
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});
