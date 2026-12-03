// The croquis in a real Chrome: what the fixtures cannot show. The page
// hydrates with no mismatch and no error, shows the text the server drew,
// and turns editing on. Then the sync, on a folder of its own in the
// system's temporary folder: a key writes the file, a save on disk lands
// with the caret kept, both sides' changes stay, two pages follow each
// other, and a renamed heading renames the page. Then a page of several
// files, on a copy of tilia's guide; then tilia's guide and API in their
// kinds and frames. Chrome is driven through
// its DevTools protocol, on Node's own WebSocket. Run it by hand:
// `node test/chrome.mjs [screenshot.png]`.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createServer, request } from "node:http";
import { crc32, deflateSync } from "node:zlib";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const core = fileURLToPath(new URL("../", import.meta.url));
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const results = [];
const report = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? `: ${detail}` : ""}`);
};

function chrome() {
  const found = [
    process.env.CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    ...["google-chrome", "chromium"].map((name) => {
      const which = spawnSync("which", [name], { encoding: "utf8" });
      return which.status === 0 ? which.stdout.trim() : undefined;
    }),
  ].find((path) => path && existsSync(path));
  if (!found) {
    console.error("The check needs Chrome or Chromium, or CHROME set to its path.");
    process.exit(2);
  }
  return found;
}

// A croquis server on `folder`, on a port of its own, under a base as maia
// serves an app: `/serve/<project>/`, the prefix left on each request.
let ports = 19000 + Math.floor(Math.random() * 1000);
async function serve(folder, ...more) {
  const port = ports++;
  const child = spawn(process.execPath, ["src/cli.mjs", ...[folder].flat(), ...more], {
    cwd: core,
    env: { ...process.env, PORT: String(port), MAIA_BASE: "/serve/croquis/" },
    stdio: ["ignore", "ignore", "inherit"],
  });
  const base = `http://localhost:${port}/serve/croquis/`;
  for (let i = 0; i < 100; i++) {
    if (await fetch(base).then((res) => res.ok, () => false)) break;
    await pause(100);
  }
  return { port, base, child };
}
const { port, base, child: server } = await serve("croquis");

// The folder of the sync's checks: two pages with one line in each block.
const folder = mkdtempSync(join(tmpdir(), "minidoc-sync-"));
const start = "# Check\n\nFirst paragraph.\n\nSecond paragraph.\n";
writeFileSync(join(folder, "a.md"), start);
writeFileSync(join(folder, "b.md"), "# Other\n");
const synced = await serve(folder);

/** A PNG of `width` × `height` grey pixels. */
function png(width, height) {
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type), data])));
    return Buffer.concat([length, Buffer.from(type), data, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // 8 bits, grey
  const rows = Buffer.alloc((width + 1) * height, 0x80);
  for (let row = 0; row < height; row++) rows[row * (width + 1)] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// The folder of the images' checks: a page with an image line, and its image.
const pictures = mkdtempSync(join(tmpdir(), "minidoc-images-"));
mkdirSync(join(pictures, "images"));
writeFileSync(join(pictures, "images/cat.png"), png(1, 1));
writeFileSync(join(pictures, "a.md"), "# Pictures\n\n![a cat](images/cat.png)\n\nText.\n");
writeFileSync(join(pictures, "b.md"), "# Other\n");
const pictured = { ...(await serve(pictures)), folder: pictures };
const pictureOf = (name) => readFileSync(join(pictures, name), "utf8");

// The folder of the components' checks: a template with two parts, a
// component of its own, and a long page with headings and a callout.
const parted = mkdtempSync(join(tmpdir(), "minidoc-parts-"));
mkdirSync(join(parted, "components"));
writeFileSync(
  join(parted, "index.html"),
  '<!doctype html><html><head><title>t</title></head><body><nav></nav><aside data-component="contents"></aside><article></article><footer data-component="count"></footer></body></html>',
);
writeFileSync(join(parted, "components/count.jsx"), "export default function Count({ pages }) {\n  return <p>{pages.length} pages</p>;\n}\n");
const filler = Array.from({ length: 30 }, (_, i) => `Paragraph ${i + 1} of the filler.`).join("\n\n");
writeFileSync(
  join(parted, "a.md"),
  `# Parts\n\n::: note\n**A note**\nIts text.\n:::\n\n## A part\n\n${filler}\n\n## Middle\n\n${filler}\n\n## Far below\n\nThe end.\n\n${filler}\n`,
);
writeFileSync(join(parted, "b.md"), "# Other\n");
const parts = { ...(await serve(parted)), folder: parted };

// The folder of the table's check: a frontmatter with a comment, and a table.
const tabled = mkdtempSync(join(tmpdir(), "minidoc-table-"));
const grid = "---\ntitle: Grid # the page's name\ntags:\n  - one\n  - two\n---\n# Grid\n\nThe page has a table.\n\n| Name | Count |\n| --- | ---: |\n| one | 1 |\n| two | 2 |\n";
writeFileSync(join(tabled, "a.md"), grid);
const table = { ...(await serve(tabled)), folder: tabled };

// The folder of the toggle's checks: two pages in the default template, the
// first with a frontmatter. And a folder whose template places each
// drawer: the page's in its header, a section's in its frame.
const toggled = mkdtempSync(join(tmpdir(), "minidoc-toggle-"));
writeFileSync(join(toggled, "a.md"), "---\ntitle: Toggle\n---\n# Toggle\n\nFirst paragraph.\n");
writeFileSync(join(toggled, "b.md"), "# Other\n");
const toggle = { ...(await serve(toggled)), folder: toggled };
const toggledFile = () => readFileSync(join(toggled, "a.md"), "utf8");
const drawered = mkdtempSync(join(tmpdir(), "minidoc-drawer-"));
mkdirSync(join(drawered, "api"));
writeFileSync(
  join(drawered, "index.html"),
  '<!doctype html><html><head><title>t</title></head><body><header><div class="head-facts" data-component="frontmatter"></div></header><article><section class="entry"><h2 data-front="label"></h2><div class="facts" data-component="frontmatter"></div><slot></slot></section></article></body></html>',
);
writeFileSync(join(drawered, "api.md"), "---\nsections: api/*.md\neyebrow: API\n---\n# API\n");
writeFileSync(join(drawered, "api/010-make.md"), "---\nlabel: make(gc?)\nsince: '1.0'\n---\nCreates a context.\n");
const drawer = { ...(await serve(drawered)), folder: drawered };

// The folder of the link card's checks: a page with a link to a heading
// far below, a link to another page and a link to another site.
const linked = mkdtempSync(join(tmpdir(), "minidoc-links-"));
const fillers = Array.from({ length: 30 }, (_, i) => `Filler ${i + 1}, a paragraph that pushes the heading below the screen.`).join("\n\n");
writeFileSync(
  join(linked, "a.md"),
  `# Shapes\n\nSee [compactness](#compactness), [the next page](b.html) and [the spec](http://127.0.0.1:9/spec).\n\n${fillers}\n\n## Compactness\n\nDense.\n\n${fillers}\n\n::: states\ndraft review\n\ndraft -> review  submit\n:::\n`,
);
writeFileSync(join(linked, "b.md"), "# Next\n");
const links = { ...(await serve(linked)), folder: linked };
const linkedFile = () => readFileSync(join(linked, "a.md"), "utf8");

// The folder of the site blocks' checks: ding's phones, and a block that
// reads a file of the folder.
const blocked = mkdtempSync(join(tmpdir(), "minidoc-blocks-"));
for (const dir of ["components", "screens", "data"]) mkdirSync(join(blocked, dir));
writeFileSync(join(blocked, "a.md"), "# Screens\n\n::: phones screens/home.html\nHome.\n:::\n\n::: count data/list.yaml\n:::\n\nAfter.\n");
writeFileSync(join(blocked, "data/list.yaml"), "- one\n- two\n");
writeFileSync(join(blocked, "screens/home.html"), "<!doctype html><title>home</title><p>Home screen</p>\n");
const phonesBlock = (tag) => `// ding's phones: each page in a phone frame, side by side, then the caption.
const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export default (info, body) => {
  const paths = info.trim().split(/\\s+/).filter(Boolean);
  const caption = body.trim();
  const frames = paths.map((path) => \`<div class="phone"><iframe src="\${escape(path)}" width="390" height="844" title="\${escape(path)}"></iframe></div>\`);
  return \`<figure class="phones ${tag}"><div class="phones-row">\${frames.join("")}</div>\${caption ? \`<figcaption>\${escape(caption)}</figcaption>\` : ""}</figure>\`;
};
`;
writeFileSync(join(blocked, "components/phones.block.js"), phonesBlock("first"));
writeFileSync(
  join(blocked, "components/count.block.js"),
  'export default (info, body, { read }) => `<p class="count">${(read(info.trim()) ?? "").split("\\n").filter((line) => line.startsWith("- ")).length} items</p>`;\n',
);
const siteBlocks = { ...(await serve(blocked)), folder: blocked };

// The folders of the mounts' checks: a site whose page takes its sections
// from a second folder, served with the editor and with no editor.
const mounted = mkdtempSync(join(tmpdir(), "minidoc-mounts-"));
mkdirSync(join(mounted, "site"));
mkdirSync(join(mounted, "extra"));
writeFileSync(join(mounted, "site/index.md"), "---\nsections: extra/*.md\n---\n# Usage\n");
writeFileSync(join(mounted, "extra/a.md"), "# Scan\n\nThe scanner reads the page.\n");
const mountedFile = () => readFileSync(join(mounted, "extra/a.md"), "utf8");
const mounts = { ...(await serve([join(mounted, "site"), join(mounted, "extra")])), folder: mounted };
const devMounts = await serve(["dev", join(mounted, "site"), join(mounted, "extra")]);

// The folder of the sections' checks: a copy of tilia's guide, from the
// sibling repo, as it will be once tilia's website moves. The head names
// the chapters with a glob, each chapter's title is its first heading, and
// the template names tilia's three callouts.
const tilia = join(core, "../../../tilia/docs/content/tilia/guide");
const guided = mkdtempSync(join(tmpdir(), "minidoc-guide-"));
mkdirSync(join(guided, "guide"));
writeFileSync(
  join(guided, "index.html"),
  '<!doctype html><html><head><title>t</title><meta name="callout" content="story Story"><meta name="callout" content="pro Pro tip"><meta name="callout" content="def Definition"></head><body><nav></nav><p class="eyebrow" data-front="eyebrow"></p><aside data-component="contents"></aside><article></article></body></html>',
);
writeFileSync(join(guided, "guide.md"), "---\nsections: guide/*.md\nnav: Guide\neyebrow: Guide · v6.x\n---\n# The Guide\n\nA reading path through tilia, in order.\n");
const chapters = existsSync(tilia) ? readdirSync(tilia).filter((name) => name.endsWith(".md")).sort() : [];
for (const name of chapters) {
  const text = readFileSync(join(tilia, name), "utf8");
  const title = /^title:\s*(.+)$/m.exec(text)?.[1] ?? name;
  writeFileSync(join(guided, "guide", name), text.replace(/^(---\n[\s\S]*?\n---\n)\n?/, `$1## ${title}\n\n`));
}
const guide = { ...(await serve(guided)), folder: guided };
const chapterOf = (name) => readFileSync(join(guided, "guide", name), "utf8");

// A changelog outside the folder: a copy of tilia's, beside a site that
// shows its last release in the header and every entry in a page.
const tiliaChanges = join(core, "../../../tilia/tilia/CHANGELOG.md");
const changed = mkdtempSync(join(tmpdir(), "minidoc-changes-"));
mkdirSync(join(changed, "site"));
mkdirSync(join(changed, "tilia"));
const changes = existsSync(tiliaChanges) ? readFileSync(tiliaChanges, "utf8") : "- 2026-11-16 **6.0.3**\n  - Fix a leaf.\n";
writeFileSync(join(changed, "tilia", "CHANGELOG.md"), changes);
writeFileSync(
  join(changed, "site", "index.html"),
  '<!doctype html><html><head><title>t</title></head><body><header><div class="latest" data-component="release" data-file="../tilia/CHANGELOG.md"></div></header><nav></nav><article></article></body></html>',
);
writeFileSync(join(changed, "site", "index.md"), "# Changes\n\n::: changelog ../tilia/CHANGELOG.md\n:::\n");
const changing = await serve(join(changed, "site"));

// The folder of the kinds' checks: tilia's guide and API, copied as they
// are. One index.html holds both kinds, and a frame for each: the guide's
// chapter draws its number, its title and its refs, the API's entry its
// label, its version, its summary and its two signatures.
const tiliaApi = join(core, "../../../tilia/docs/content/tilia/api");
const kinded = mkdtempSync(join(tmpdir(), "minidoc-kinds-"));
for (const folder of ["guide", "api", "components"]) mkdirSync(join(kinded, folder));
const kindsTemplate = (entry) =>
  `<!doctype html><html><head><title>t</title><meta name="callout" content="story Story"><meta name="callout" content="pro Pro tip"><meta name="callout" content="def Definition"></head><body>
<header class="top">tilia</header>
<nav class="toc" data-template="guide" data-component="contents"></nav>
<div class="api-index" data-template="api">The API</div>
<main><article>
<section class="entry" data-template="api"><header><h2><a href="#" data-front="label"></a></h2><p class="tags"><span data-front="module"></span> <span class="since" data-front="since"></span></p></header><p class="summary" data-front="summary"></p><pre><code class="language-typescript" data-front="signature.ts"></code></pre><pre><code class="language-rescript" data-front="signature.res"></code></pre>${entry}<slot></slot></section>
<section class="chapter" data-template="guide"><p class="kicker" data-front="chapter"></p><h2><a href="#" data-front="title"></a></h2><slot></slot><p class="xref" data-component="refs"></p></section>
</article></main></body></html>`;
writeFileSync(join(kinded, "index.html"), kindsTemplate(""));
writeFileSync(join(kinded, "components", "refs.jsx"), 'export default function Refs({ section }) {\n  return <span>{(section?.front.refs ?? []).join(" · ")}</span>;\n}\n');
writeFileSync(join(kinded, "guide.md"), "---\ntemplate: guide\nsections: guide/*.md\nnav: Guide\n---\n# The Guide\n");
writeFileSync(join(kinded, "api.md"), "---\ntemplate: api\nsections: api/*.md\nnav: API\n---\n# API\n");
for (const name of chapters) writeFileSync(join(kinded, "guide", name), readFileSync(join(tilia, name), "utf8"));
const entries = existsSync(tiliaApi)
  ? readdirSync(tiliaApi).flatMap((group) => readdirSync(join(tiliaApi, group)).filter((name) => name.endsWith(".md")).map((name) => [group, name]))
  : [];
for (const [group, name] of entries) writeFileSync(join(kinded, "api", name), readFileSync(join(tiliaApi, group, name), "utf8"));
const kinds = { ...(await serve(kinded)), folder: kinded };

// The folder of the code checks: minidoc's own template with a code pair,
// a TypeScript and ReScript pair as tilia writes its examples, and a block
// alone.
const coded = mkdtempSync(join(tmpdir(), "minidoc-code-"));
writeFileSync(
  join(coded, "index.html"),
  readFileSync(join(core, "src/template.html"), "utf8").replace(
    "</head>",
    '<meta name="code-pair" content="typescript TS">\n<meta name="code-pair" content="rescript RES">\n</head>',
  ),
);
const example =
  '# Code\n\n```typescript\nconst card = tilia({ front: "gato", interval: 3 });\nobserve(() => console.log(card.front));\n```\n\n```rescript\nlet card = tilia({front: "gato", interval: 3})\n```\n\nA block alone:\n\n```json\n{ "front": "gato" }\n```\n';
writeFileSync(join(coded, "code.md"), example);
const code = { ...(await serve(coded)), folder: coded };

// The folder of the build's checks: the kinds' copy of tilia's guide and
// API, with the code pair, tilia's React API in `react/`, and two old
// links: `docs.html#carve` and `guide.html#leaf`. Built with `minidoc
// build`, and served as plain files.
const tiliaReact = join(core, "../../../tilia/docs/content/react/api");
const builtParent = mkdtempSync(join(tmpdir(), "minidoc-built-"));
const builtSite = join(builtParent, "site");
const builtDist = join(builtParent, "dist");
const movedTo = (text, old) => text.replace(/^---\n/, `---\nmoved: [${old}]\n`);
for (const folder of ["guide", "api", "components", "react/api"]) mkdirSync(join(builtSite, folder), { recursive: true });
writeFileSync(
  join(builtSite, "index.html"),
  kindsTemplate("").replace("</head>", '<meta name="code-pair" content="typescript TS"><meta name="code-pair" content="rescript RES"></head>'),
);
writeFileSync(join(builtSite, "components", "refs.jsx"), readFileSync(join(kinded, "components", "refs.jsx"), "utf8"));
writeFileSync(join(builtSite, "guide.md"), readFileSync(join(kinded, "guide.md"), "utf8"));
writeFileSync(join(builtSite, "api.md"), readFileSync(join(kinded, "api.md"), "utf8"));
writeFileSync(join(builtSite, "react/api.md"), "---\ntemplate: api\nsections: react/api/*.md\nnav: React API\n---\n# React API\n");
for (const name of chapters) writeFileSync(join(builtSite, "guide", name), readFileSync(join(tilia, name), "utf8"));
for (const [group, name] of entries) {
  const text = readFileSync(join(tiliaApi, group, name), "utf8");
  writeFileSync(join(builtSite, "api", name), name.endsWith("-carve.md") ? movedTo(text, "docs.html#carve") : text);
}
for (const name of existsSync(tiliaReact) ? readdirSync(tiliaReact).filter((name) => name.endsWith(".md")) : []) {
  const text = readFileSync(join(tiliaReact, name), "utf8");
  writeFileSync(join(builtSite, "react/api", name), name.endsWith("-leaf.md") ? movedTo(text, "guide.html#leaf") : text);
}
writeFileSync(join(builtSite, "drawn.md"), "# Drawn\n\n::: states\ndraft review\n\ndraft -> review  submit\n:::\n");
const building = spawnSync(process.execPath, ["src/cli.mjs", "build", "-o", builtDist, builtSite], { cwd: core, encoding: "utf8" });
if (building.status !== 0) console.error(building.stderr);
// bpeui's CI scan report, in plain markdown, served under `report/`.
const reportDist = join(builtParent, "report");
const reporting = spawnSync(process.execPath, ["src/cli.mjs", "build", "-o", reportDist, "test/report"], { cwd: core, encoding: "utf8" });
if (reporting.status !== 0) console.error(reporting.stderr);
// A static host: each file of the output folder as it is.
const staticPort = ports++;
const statics = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\/+/, "");
  const root = path.startsWith("report/") ? reportDist : builtDist;
  const file = join(root, path.startsWith("report/") ? path.slice("report/".length) : path);
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404);
    return res.end();
  }
  const type = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" }[path.match(/\.[a-z]+$/)?.[0]] ?? "application/octet-stream";
  res.writeHead(200, { "content-type": `${type}; charset=utf-8` });
  res.end(readFileSync(file));
});
await new Promise((resolve) => statics.listen(staticPort, "127.0.0.1", resolve));
const builtBase = `http://localhost:${staticPort}/`;

const profile = mkdtempSync(join(tmpdir(), "minidoc-croquis-"));
const browser = spawn(chrome(), ["--headless=new", "--disable-gpu", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
const active = join(profile, "DevToolsActivePort");
for (let i = 0; i < 100 && !existsSync(active); i++) await pause(100);
const [devPort, path] = readFileSync(active, "utf8").trim().split("\n");
const socket = new WebSocket(`ws://127.0.0.1:${devPort}${path}`);
await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));
let id = 0;
const waiting = new Map();
const messages = [];
socket.addEventListener("message", ({ data }) => {
  const message = JSON.parse(data);
  if (message.id && waiting.has(message.id)) {
    const { resolve, reject } = waiting.get(message.id);
    waiting.delete(message.id);
    message.error ? reject(new Error(message.error.message)) : resolve(message.result);
  } else if (message.method) messages.push(message);
});
const send = (method, params = {}, sessionId) =>
  new Promise((resolve, reject) => {
    waiting.set(++id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params, ...(sessionId && { sessionId }) }));
  });
/** A tab, with its own session: `on` sends to it, `evaluate` runs in it. */
async function tab() {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const on = (method, params) => send(method, params, sessionId);
  await on("Page.enable");
  await on("Runtime.enable");
  await on("Emulation.setDeviceMetricsOverride", { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await on("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  return { on, evaluate, sessionId };
}
const { on, evaluate } = await tab();

/** The first block whose text starts with `start`. A landed block may take a new id, so a check finds blocks by their text. */
const blockOf = (start) =>
  `[...document.querySelectorAll("article [id^='block-']")].find((b) => !b.closest(".front") && b.textContent.startsWith(${JSON.stringify(start)}))`;

/** Put the caret in the block whose text starts with `start`, at an offset of its text or at its end, and focus the editor. */
const caret = (evaluate, start, offset) =>
  evaluate(`(() => {
    const el = ${blockOf(start)};
    el.closest("[contenteditable=true]").focus();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node = null, left = ${offset ?? "Infinity"};
    while (walker.nextNode()) {
      const text = walker.currentNode;
      if (!text.data.replace(/\u200b/g, "").length) continue;
      node = text;
      if (left <= text.length) break;
      left -= text.length;
    }
    const range = document.createRange();
    range.setStart(node, Math.min(left, node.length));
    range.collapse(true);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  })()`);
/** The block the caret is in, and its offset there. */
const where = (evaluate) =>
  evaluate(`(() => {
    const selection = getSelection();
    const block = selection.anchorNode?.parentElement?.closest("[id^='block-']");
    return block ? block.id + ":" + selection.anchorOffset : "none";
  })()`);
const fileOf = (name) => readFileSync(join(folder, name), "utf8");
/** Focus a frontmatter field's line, the first that `selector` finds, with the caret at its end; gives its text, or null. */
const lineEnd = (selector) => `(() => {
  const line = document.querySelector(${JSON.stringify(selector)});
  if (!line) return null;
  line.focus();
  const range = document.createRange();
  range.selectNodeContents(line);
  range.collapse(false);
  getSelection().removeAllRanges();
  getSelection().addRange(range);
  return line.textContent.replace(/\u200b/g, "");
})()`;
const waitFor = async (test, ms = 3000) => {
  for (let i = 0; i < ms / 100; i++) {
    if (await test()) return true;
    await pause(100);
  }
  return false;
};

try {
  // The text the server drew, before any script runs.
  const served = await fetch(base).then((res) => res.text());
  const blocks = (html) => [...html.matchAll(/id="block-[^"]+"[^>]*>([\s\S]*?)<\/(?:h\d|p|li|pre|div|tr)>/g)].length;

  await on("Page.navigate", { url: base });
  await pause(1500);

  const errors = messages
    .filter((m) => m.method === "Runtime.exceptionThrown" || (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)))
    .map((m) => m.params.exceptionDetails?.exception?.description ?? m.params.args?.map((a) => a.value ?? a.description).join(" "));
  report("the page hydrates with no error and no mismatch", errors.length === 0, errors.join(" | ").slice(0, 600));

  const editable = await evaluate(`document.querySelector("article .editor")?.getAttribute("contenteditable")`);
  report("editing turns on once the page has hydrated", editable === "true", `contenteditable=${editable}`);

  const shown = await evaluate(`[...document.querySelectorAll("article [id^='block-']")].length`);
  report("the page shows the blocks the server drew", shown === blocks(served) && shown > 0, `${shown} shown, ${blocks(served)} served`);

  const title = await evaluate("document.title");
  report("the title is the page's title, then the site's name from the template's title", title === "A folder of markdown — Funky notes", title);

  const current = await evaluate(`document.querySelector("nav a[aria-current=page]")?.textContent`);
  report("the menu marks the current page", current === "A folder of markdown", current);

  const direct = await fetch(`http://localhost:${port}/`).then((res) => res.status);
  report("the server's own address, with no base, serves the page too", direct === 200, `status ${direct}`);

  // ── The sync ─────────────────────────────────────────────────────────
  const one = await tab();
  await one.on("Page.navigate", { url: `${synced.base}a.html` });
  await pause(1200);
  await one.evaluate("window.__kept = 1");

  const footer = await one.evaluate(`(() => {
    const footer = document.querySelector("body > footer");
    const article = document.querySelector("article");
    if (!footer) return "no footer";
    const links = [...footer.querySelectorAll("a")].map((a) => a.getAttribute("href") + " " + getComputedStyle(a, "::after").content + " " + a.textContent);
    const below = footer.getBoundingClientRect().top >= article.getBoundingClientRect().bottom;
    return links.join(", ") + (below ? ", below the article" : ", not below") + (footer.closest("[contenteditable]") ? ", editable" : "");
  })()`);
  report("the default template ends the page with a footer to the next page, below the article and not editable", footer === 'b.html " →" Other, below the article', footer);

  await caret(one.evaluate, "First paragraph");
  await one.on("Input.insertText", { text: " typed" });
  const written = await waitFor(() => fileOf("a.md") === start.replace("First paragraph.", "First paragraph. typed"));
  report("a key in the page writes the file, and the other blocks keep their bytes", written, JSON.stringify(fileOf("a.md")));

  await caret(one.evaluate, "Second paragraph", 3);
  const before = await where(one.evaluate);
  writeFileSync(join(folder, "a.md"), fileOf("a.md").replace("# Check", "# Check from disk"));
  const landed = await waitFor(async () => (await one.evaluate(`${blockOf("Check")}?.textContent`)) === "Check from disk");
  const after = await where(one.evaluate);
  const kept = await one.evaluate("window.__kept === 1");
  report("a save on disk lands in the page with no reload, and the caret stays", landed && kept && before === after, `${before} → ${after}, reloaded: ${!kept}`);

  await caret(one.evaluate, "Second paragraph");
  await one.on("Input.insertText", { text: " here" });
  writeFileSync(join(folder, "a.md"), fileOf("a.md").replace("First paragraph. typed", "First paragraph. typed, and disk"));
  const both = await waitFor(() => {
    const text = fileOf("a.md");
    return text.includes("First paragraph. typed, and disk") && text.includes("Second paragraph. here");
  });
  const texts = await one.evaluate(`[...document.querySelectorAll("article [id^='block-']")].map((b) => b.textContent).join(" | ")`);
  report("a word typed in one block and a change on disk to another both stay", both && texts.includes("and disk") && texts.includes("paragraph. here"), `${JSON.stringify(fileOf("a.md"))} / ${texts}`);

  const two = await tab();
  await two.on("Page.navigate", { url: `${synced.base}a.html` });
  await pause(1200);
  await caret(one.evaluate, "First paragraph");
  await one.on("Input.insertText", { text: " shared" });
  const followed = await waitFor(async () => (await two.evaluate(`${blockOf("First paragraph")}?.textContent ?? ""`)).endsWith(" shared"));
  report("a key in one page shows in another page of the same file", followed);

  await caret(one.evaluate, "Check");
  await one.on("Input.insertText", { text: " renamed" });
  const renamed = await waitFor(async () =>
    (await two.evaluate(`document.querySelector("nav a[aria-current=page]").textContent + " / " + document.title`)) ===
    "Check from disk renamed / Check from disk renamed",
  );
  report("a renamed heading changes the menu and the title", renamed, await two.evaluate(`document.querySelector("nav a[aria-current=page]").textContent + " / " + document.title`));

  // ── The template ─────────────────────────────────────────────────────
  await caret(one.evaluate, "Second paragraph");
  await one.on("Input.insertText", { text: " before" });
  writeFileSync(
    join(folder, "index.html"),
    "<!doctype html><html><head><title>t</title></head><body><header>New template</header><nav></nav><article></article></body></html>",
  );
  const reloaded = await waitFor(async () =>
    (await one.evaluate(`document.querySelector("header")?.textContent ?? ""`).catch(() => "")) === "New template",
  5000);
  const saved = fileOf("a.md").includes("Second paragraph. here before");
  report("a change of index.html reloads the page in the new template, once its edits are saved", reloaded && saved, JSON.stringify(fileOf("a.md")));

  // ── Images ───────────────────────────────────────────────────────────
  const pics = await tab();
  await pics.on("Page.navigate", { url: `${pictured.base}a.html` });
  await pause(1500);
  const shownImage = (start) =>
    pics.evaluate(`(() => {
      const img = [...document.querySelectorAll("article img")].find((i) => i.getAttribute("src").startsWith(${JSON.stringify(start)}));
      return img ? img.getAttribute("src") + " " + img.naturalWidth + "x" + img.naturalHeight + " " + img.complete : "none";
    })()`);
  const servedPage = await fetch(`${pictured.base}a.html`).then((res) => res.text());
  await waitFor(async () => / 1x1 true$/.test(await shownImage("images/cat.png")));
  const catShown = await shownImage("images/cat.png");
  report("an image line shows the image, served and hydrated", servedPage.includes('src="images/cat.png') && / 1x1 true$/.test(catShown), catShown);

  // A paste of a 2×2 image at the end of the text: a `paste` event that holds a file.
  await caret(pics.evaluate, "Text");
  await pics.evaluate(`(() => {
    const bytes = Uint8Array.from(atob(${JSON.stringify(png(2, 2).toString("base64"))}), (c) => c.charCodeAt(0));
    const transfer = new DataTransfer();
    transfer.items.add(new File([bytes], "image.png", { type: "image/png" }));
    const target = getSelection().anchorNode.parentElement;
    target.dispatchEvent(new ClipboardEvent("paste", { clipboardData: transfer, bubbles: true, cancelable: true }));
    return true;
  })()`);
  const atOnce = await shownImage("blob:");
  const stored = await waitFor(() => existsSync(join(pictured.folder, "images/a-1.png")) && pictureOf("a.md").includes("![](images/a-1.png)"));
  const paneFocus = await pics.evaluate(`(() => {
    const pane = document.querySelector(".picture-pane");
    return pane ? (pane.querySelector("input") === document.activeElement ? "text field" : "elsewhere: " + document.activeElement?.tagName) : "no pane";
  })()`);
  await pics.on("Input.insertText", { text: "two dots" });
  const described = await waitFor(() => pictureOf("a.md").includes("![two dots](images/a-1.png)"));
  report(
    "a pasted image shows at once, is written to images/a-1.png, its pane opens on the text, and the text is written",
    atOnce !== "none" && stored && paneFocus === "text field" && described,
    `at once: ${atOnce}; stored: ${stored}; pane: ${paneFocus}; ${JSON.stringify(pictureOf("a.md"))}`,
  );

  // A rename in the pane, with another page that links the image.
  writeFileSync(join(pictured.folder, "b.md"), "# Other\n\n![a copy](images/a-1.png)\n");
  await pause(500);
  await pics.evaluate(`(() => {
    const input = document.querySelectorAll(".picture-pane input")[1];
    input.focus();
    input.select();
    return true;
  })()`);
  await pics.on("Input.insertText", { text: "images/diagram.png" });
  await pics.on("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
  await pics.on("Input.dispatchKeyEvent", { type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
  const moved = await waitFor(
    () =>
      existsSync(join(pictured.folder, "images/diagram.png")) &&
      !existsSync(join(pictured.folder, "images/a-1.png")) &&
      pictureOf("a.md").includes("![two dots](images/diagram.png)") &&
      pictureOf("b.md").includes("![a copy](images/diagram.png)"),
  );
  const stillShown = await waitFor(async () => / 2x2 true$/.test(await shownImage("images/diagram.png")));
  report(
    "a rename in the pane moves the file, rewrites another page that links it, and the image still shows",
    moved && stillShown,
    `${await shownImage("images/diagram.png")}; a: ${JSON.stringify(pictureOf("a.md"))}; b: ${JSON.stringify(pictureOf("b.md"))}`,
  );

  // An image changed on disk: 3×1 in place of 2×2.
  writeFileSync(join(pictured.folder, "images/diagram.png"), png(3, 1));
  const redrawn = await waitFor(async () => / 3x1 true$/.test(await shownImage("images/diagram.png")));
  report("an image changed on disk is drawn again", redrawn, await shownImage("images/diagram.png"));

  // ── Components ───────────────────────────────────────────────────────
  const from = messages.length;
  const comp = await tab();
  await comp.on("Page.navigate", { url: `${parts.base}a.html` });
  await pause(1500);
  const partErrors = messages
    .slice(from)
    .filter((m) => m.method === "Runtime.exceptionThrown" || (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)))
    .map((m) => m.params.exceptionDetails?.exception?.description ?? m.params.args?.map((a) => a.value ?? a.description).join(" "));
  const contentsText = () => comp.evaluate(`[...document.querySelectorAll("aside a")].map((a) => a.getAttribute("href") + " " + a.textContent).join(" | ")`);
  const countText = () => comp.evaluate(`document.querySelector("footer")?.textContent ?? ""`);
  const firstContents = await contentsText();
  const firstCount = await countText();
  report(
    "the contents and a component of the folder show, hydrated with no error",
    partErrors.length === 0 && firstContents === "#a-part A part | #middle Middle | #far-below Far below" && firstCount === "2 pages",
    `${firstContents}; ${firstCount}; ${partErrors.join(" | ").slice(0, 400)}`,
  );

  // The contents marks the heading on the screen: the first at the top, then the last one scrolled past.
  const currentLinks = () => comp.evaluate(`[...document.querySelectorAll('aside a[aria-current="location"]')].map((a) => a.getAttribute("href")).join(" ")`);
  const atTop = await currentLinks();
  await comp.evaluate(`(() => { const h = [...document.querySelectorAll("article h2")].find((h) => h.textContent === "Middle"); scrollTo(0, scrollY + h.getBoundingClientRect().top - 40); })()`);
  await pause(300);
  const pastMiddle = await currentLinks();
  report("in live, the contents marks the heading on the screen, and only it", atTop === "#a-part" && pastMiddle === "#middle", `top: ${atTop}; past the middle: ${pastMiddle}`);
  await comp.evaluate(`scrollTo(0, 0)`);

  await caret(comp.evaluate, "Far below");
  await comp.on("Input.insertText", { text: " and beyond" });
  const followsKeys = await waitFor(async () => (await contentsText()).includes("#far-below-and-beyond Far below and beyond"));
  await comp.evaluate(`window.scrollTo(0, 0); document.activeElement.blur(); true`);
  await comp.evaluate(`document.querySelector('aside a[href="#far-below-and-beyond"]').click(); true`);
  const led = await waitFor(async () =>
    comp.evaluate(`(() => {
      const heading = [...document.querySelectorAll("article h2")].find((h) => h.textContent.startsWith("Far below"));
      const box = heading.getBoundingClientRect();
      return location.hash === "#far-below-and-beyond" && scrollY > 0 && box.top >= 0 && box.bottom <= innerHeight;
    })()`),
  );
  const where_ = await comp.evaluate(`location.hash + " scrollY " + scrollY`);
  report("a heading typed in the page shows in the contents at once, and a click on its link leads to it", followsKeys && led, `${await contentsText()}; ${where_}`);

  await caret(comp.evaluate, "A note");
  const opened = await waitFor(async () => (await comp.evaluate(`document.querySelector("article .callout__byline").getBoundingClientRect().height`)) > 5);
  await caret(comp.evaluate, "The end");
  const closed = await waitFor(async () => (await comp.evaluate(`document.querySelector("article .callout__byline").getBoundingClientRect().height`)) === 0);
  report("an empty byline takes a line only while the caret is in its callout", opened && closed, `opened ${opened}, closed ${closed}`);

  writeFileSync(join(parted, "c.md"), "# Third\n");
  const counted = await waitFor(async () => (await countText()) === "3 pages");
  report("a new file on disk changes a component of the folder", counted, await countText());

  writeFileSync(join(parted, "components/count.jsx"), "export default function Count({ pages }) {\n  return <p>Pages: {pages.length}</p>;\n}\n");
  const rebuilt = await waitFor(async () => (await countText().catch(() => "")) === "Pages: 3", 6000);
  report("a change of a component's file reloads the page with the new component", rebuilt, await countText().catch(() => "reloading"));

  // A proxy that passes the pages but refuses the socket, as a proxy that
  // does not pass upgrades: the page must not reload without end.
  const refusing = createServer((req, res) => {
    const forward = request({ port: parts.port, path: req.url, method: req.method, headers: req.headers }, (answer) => {
      res.writeHead(answer.statusCode, answer.headers);
      answer.pipe(res);
    });
    req.pipe(forward);
  });
  refusing.on("upgrade", (_req, upgrade) => upgrade.destroy());
  await new Promise((done) => refusing.listen(0, "127.0.0.1", done));
  const off = await tab();
  await off.on("Page.navigate", { url: `http://127.0.0.1:${refusing.address().port}/serve/croquis/a.html` });
  await pause(5000);
  const loads = messages.filter((message) => message.sessionId === off.sessionId && message.method === "Page.loadEventFired").length;
  const banner = await off.evaluate(`document.body.innerText.includes("The sync is off")`).catch(() => false);
  report("a socket that never opens does not reload the page, and the page says the sync is off", loads <= 1 && banner, `${loads} loads in 5 s, banner ${banner}`);
  refusing.close();

  // A table is edited in place, cell by cell, and the frontmatter keeps its bytes.
  const cells = await tab();
  await cells.on("Page.navigate", { url: `${table.base}a.html` });
  await pause(1200);
  const placed = await cells.evaluate(`(() => {
    const cell = [...document.querySelectorAll("article td")].find((td) => td.textContent === "two");
    if (!cell) return false;
    const text = [...cell.childNodes].reverse().find((node) => node.nodeType === 3) ?? cell.firstChild;
    const range = document.createRange();
    range.setStart(text, text.textContent.length);
    range.collapse(true);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    return true;
  })()`);
  await cells.on("Input.insertText", { text: " more" });
  const tableFile = () => readFileSync(join(tabled, "a.md"), "utf8");
  const celled = placed && (await waitFor(() => tableFile() === grid.replace("| two |", "| two more |")));
  report("a table cell is edited in place, and the frontmatter keeps its bytes", celled, JSON.stringify(tableFile()));

  // With no template, the grips take their place from minidoc's editor.css:
  // a block's grip in the left margin, a column's grip above its header cell.
  const caretAt = (start) =>
    cells.evaluate(`(() => {
      const el = [...document.querySelectorAll("article p, article td")].find((e) => e.textContent.startsWith(${JSON.stringify(start)}));
      if (!el) return false;
      el.closest("[contenteditable=true]").focus();
      const range = document.createRange();
      range.setStart(el.firstChild, 1);
      range.collapse(true);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      return true;
    })()`);
  const boxes = (target) =>
    cells.evaluate(`(() => {
      const box = (el) => el && el.getBoundingClientRect().toJSON();
      return JSON.stringify({
        grip: box(document.querySelector(".editor__grip")),
        column: box(document.querySelector(".editor__column-grip")),
        target: box(${target}),
        opacity: getComputedStyle(document.querySelector(".editor__column-grip") ?? document.body).opacity,
      });
    })()`).then(JSON.parse);
  await caretAt("The page has");
  await pause(300);
  const margin = await boxes(`[...document.querySelectorAll("article p")].find((p) => p.textContent.startsWith("The page has"))`);
  await caretAt("one");
  await pause(300);
  const header = await boxes(`document.querySelector("article th")`);
  report(
    "a block's grip sits in the left margin, a column's grip just above its header cell, on its left, and a grip is half seen",
    margin.grip !== null &&
      margin.grip.right <= margin.target.left + 1 &&
      header.column !== null &&
      header.column.top < header.target.top &&
      header.column.bottom <= header.target.top + header.column.height / 2 &&
      Math.abs(header.column.left - header.target.left) <= 1 &&
      header.opacity === "0.5",
    JSON.stringify({ margin, header }),
  );

  // The frontmatter opens in a panel: its button sits in the right margin
  // at the file's first line, a field writes its value and keeps the
  // comment, and Escape closes the panel.
  const fronted = await cells.evaluate(`(() => {
    const button = document.querySelector("article .front__button");
    const text = document.querySelector("article .editor__frame");
    if (!button || !text) return "none";
    const b = button.getBoundingClientRect(), t = text.getBoundingClientRect();
    button.click();
    return JSON.stringify({ margin: b.left >= t.right && b.top < t.top + 40 });
  })()`);
  await pause(200);
  const bullets = await cells.evaluate(`[...document.querySelectorAll('.front__panel [data-front="tags"] li')].map((li) => getComputedStyle(li).display).join(",")`);
  const titleField = await cells.evaluate(lineEnd('.front__panel [data-front="title"] [data-editor]'));
  await cells.on("Input.insertText", { text: " two" });
  const retitled = await waitFor(() => tableFile().startsWith("---\ntitle: Grid two # the page's name\ntags:\n  - one\n  - two\n---\n"));
  await cells.on("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await cells.on("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await pause(200);
  const closedPanel = await cells.evaluate(`document.querySelector(".front__drawer[data-open]") === null`);
  report("a list in the frontmatter panel shows a bullet before each item", bullets === "list-item,list-item", bullets);
  report(
    "the frontmatter opens in a panel from a button in the margin, a field writes the file and keeps its comment, and Escape closes it",
    fronted !== "none" && JSON.parse(fronted).margin && titleField === "Grid" && retitled && closedPanel,
    `${fronted}, field ${titleField}, closed ${closedPanel}: ${JSON.stringify(tableFile())}`,
  );

  // ── Read or edit ─────────────────────────────────────────────────────
  const readTab = await tab();
  await readTab.on("Page.navigate", { url: `${toggle.base}a.html` });
  await pause(1200);
  const toggleErrors = () =>
    messages
      .filter((m) => m.sessionId === readTab.sessionId)
      .filter((m) => m.method === "Runtime.exceptionThrown" || (m.method === "Runtime.consoleAPICalled" && m.params.type === "error"))
      .map((m) => m.params.exceptionDetails?.exception?.description ?? m.params.args?.map((a) => a.value ?? a.description).join(" "));
  const toggleState = () =>
    readTab.evaluate(`JSON.stringify({
      pressed: document.querySelector(".editing__toggle")?.getAttribute("aria-pressed") ?? "none",
      text: document.querySelector(".editing__toggle")?.textContent ?? "",
      pen: document.querySelector(".editing__toggle svg") !== null,
      editable: document.querySelector("article .editor")?.getAttribute("contenteditable"),
      button: document.querySelector("article .front__button") !== null,
    })`).then(JSON.parse);
  /** A click with the mouse at the pen's centre, as a person makes it. */
  const clickPen = async () => {
    const at = JSON.parse(await readTab.evaluate(`(() => { const r = document.querySelector(".editing__toggle").getBoundingClientRect(); return JSON.stringify({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); })()`));
    for (const type of ["mousePressed", "mouseReleased"]) await readTab.on("Input.dispatchMouseEvent", { type, ...at, button: "left", clickCount: 1 });
    await pause(300);
  };
  const servedToggle = await fetch(`${toggle.base}a.html`).then((res) => res.text());
  const penShown = await toggleState();
  report(
    "the pen shows after the hydration, pressed, with no text, and the page hydrates with no error",
    penShown.pressed === "true" && penShown.pen && penShown.text === "" && !servedToggle.includes("editing__toggle") && toggleErrors().length === 0,
    `${JSON.stringify(penShown)}, served with a toggle ${servedToggle.includes("editing__toggle")}, ${toggleErrors().join(" | ").slice(0, 300)}`,
  );

  await clickPen();
  const read = await toggleState();
  await readTab.evaluate(`(() => { const el = ${blockOf("First paragraph")}; el.click(); })()`);
  await readTab.on("Input.insertText", { text: " lost" });
  await pause(600);
  const untouched = !toggledFile().includes("lost");
  report(
    "a click on the pen turns editing off: no editor, no margin button, the pen not pressed, and a key types nothing",
    read.editable !== "true" && !read.button && read.pressed === "false" && untouched,
    `${JSON.stringify(read)}, file untouched ${untouched}`,
  );

  writeFileSync(join(toggled, "a.md"), toggledFile().replace("First paragraph.", "First paragraph, from disk."));
  const landedReading = await waitFor(async () => (await readTab.evaluate(`document.querySelector("article")?.textContent.includes("from disk")`)) === true);
  report("a change on disk lands while editing is off", landedReading);

  await clickPen();
  const again = await toggleState();
  await caret(readTab.evaluate, "First paragraph");
  await readTab.on("Input.insertText", { text: " Kept." });
  const savedAgain = await waitFor(() => toggledFile().includes("from disk. Kept."));
  report(
    "a second click on the same page turns editing on again: the pen is pressed, and a word typed is saved",
    again.pressed === "true" && again.editable === "true" && savedAgain,
    `${JSON.stringify(again)} ${JSON.stringify(toggledFile())}`,
  );

  await clickPen();
  await readTab.on("Page.navigate", { url: `${toggle.base}b.html` });
  await pause(1200);
  const nextPage = await toggleState();
  report("the next page opens as the last one was left", nextPage.pressed === "false" && nextPage.editable !== "true", JSON.stringify(nextPage));

  // ── Blocks of the site's own ─────────────────────────────────────────
  {
    const blockTab = await tab();
    await blockTab.on("Page.navigate", { url: `${siteBlocks.base}a.html` });
    await pause(1500);
    const blockErrors = () =>
      messages
        .filter((m) => m.sessionId === blockTab.sessionId)
        .filter((m) => m.method === "Runtime.exceptionThrown" || (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)))
        .map((m) => m.params.exceptionDetails?.exception?.description ?? m.params.args?.map((a) => a.value ?? a.description).join(" "));
    const blockState = () =>
      blockTab.evaluate(`JSON.stringify({
        phones: document.querySelectorAll("article .phones iframe").length,
        tag: document.querySelector("article .phones")?.className,
        caption: document.querySelector("article .phones figcaption")?.textContent,
        count: document.querySelector("article .count")?.textContent,
        editable: document.querySelector("article [contenteditable]")?.getAttribute("contenteditable"),
      })`).then(JSON.parse);
    const first = await blockState();
    report(
      "ding's phones and a block that reads a file draw in the page, which hydrates with no error",
      first.phones === 1 && first.caption === "Home." && first.count === "2 items" && first.editable === "true" && blockErrors().length === 0,
      `${JSON.stringify(first)} ${blockErrors().join(" | ").slice(0, 300)}`,
    );

    writeFileSync(join(blocked, "data/list.yaml"), "- one\n- two\n- three\n");
    const counted = await waitFor(async () => (await blockState().catch(() => ({}))).count === "3 items", 5000);
    report("a change of the file that a block reads shows in the page", counted, JSON.stringify(await blockState().catch(() => null)));

    writeFileSync(join(blocked, "components/phones.block.js"), phonesBlock("second"));
    const rebuilt = await waitFor(async () => (await blockState().catch(() => ({}))).tag === "phones second", 8000);
    report("a change of components/phones.block.js reloads the page with the new block", rebuilt, JSON.stringify(await blockState().catch(() => null)));
  }

  // ── A link opens from its card ───────────────────────────────────────
  {
  await send("Target.setDiscoverTargets", { discover: true });
  const linkTab = await tab();
  await linkTab.on("Page.navigate", { url: `${links.base}a.html` });
  await pause(1500);
  /** A click with the mouse at the centre of the element that `expression` finds, scrolled into view. */
  const clickOn = async (expression) => {
    const at = JSON.parse(await linkTab.evaluate(`(() => { const el = ${expression}; el.scrollIntoView({ block: "center" }); const r = el.getBoundingClientRect(); return JSON.stringify({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); })()`));
    for (const type of ["mousePressed", "mouseReleased"]) await linkTab.on("Input.dispatchMouseEvent", { type, ...at, button: "left", clickCount: 1 });
    await pause(400);
  };
  const linkNamed = (text) => `[...document.querySelectorAll("article a")].find((a) => a.textContent === ${JSON.stringify(text)})`;
  const cardButton = (label) => `[...document.querySelectorAll(".link-card__button")].find((b) => b.textContent === ${JSON.stringify(label)})`;
  const tabsOpened = () => messages.filter((m) => m.method === "Target.targetCreated" && m.params.targetInfo.type === "page").map((m) => m.params.targetInfo.url);
  const headingTop = `Math.round([...document.querySelectorAll("article h2")].find((h) => h.textContent.includes("Compactness")).getBoundingClientRect().top)`;

  await clickOn(linkNamed("compactness"));
  const card = await linkTab.evaluate(`(() => {
    const card = document.querySelector(".link-card");
    if (!card) return JSON.stringify(null);
    const style = getComputedStyle(card.closest(".side-pane") ?? card);
    return JSON.stringify({
      address: card.querySelector(".link-card__address")?.textContent.trim(),
      buttons: [...card.querySelectorAll(".link-card__button")].map((b) => b.textContent),
      background: style.backgroundColor,
      border: style.borderTopStyle,
    });
  })()`);
  const shownCard = JSON.parse(card);
  report(
    "a caret in a link shows its card, with the address and Open, Edit and Remove, on the theme's surface",
    shownCard?.address === "#compactness" && shownCard.buttons.join() === "Open,Edit,Remove" && shownCard.background !== "rgba(0, 0, 0, 0)" && shownCard.border === "solid",
    card,
  );

  const tabsBefore = tabsOpened().length;
  await clickOn(cardButton("Open"));
  await pause(800);
  const scrolled = JSON.parse(await linkTab.evaluate(`JSON.stringify({ top: ${headingTop}, hash: location.hash, path: location.pathname })`));
  report(
    "Open on #compactness scrolls the heading to the top, the address takes the hash, and no tab opens",
    Math.abs(scrolled.top) < 60 && scrolled.hash === "#compactness" && scrolled.path.endsWith("a.html") && tabsOpened().length === tabsBefore,
    `${JSON.stringify(scrolled)}, new tabs ${tabsOpened().length - tabsBefore}`,
  );

  await caret(linkTab.evaluate, "Filler 1,");
  await linkTab.on("Input.insertText", { text: " Kept." });
  await clickOn(linkNamed("the next page"));
  await clickOn(cardButton("Open"));
  const left = await waitFor(async () => (await linkTab.evaluate("location.pathname").catch(() => "")).endsWith("b.html"), 5000);
  report(
    "a word typed, then Open on b.html: the file holds the word, and the tab shows b.html",
    left && linkedFile().includes("Filler 1, a paragraph that pushes the heading below the screen. Kept."),
    `at b.html ${left}, saved ${linkedFile().includes("Kept.")}`,
  );

  await linkTab.on("Page.navigate", { url: `${links.base}a.html` });
  await pause(1500);
  const before = tabsOpened().length;
  await clickOn(linkNamed("the spec"));
  await clickOn(cardButton("Open"));
  await pause(800);
  const newTabs = tabsOpened().slice(before);
  const stayed = await linkTab.evaluate("location.pathname");
  report("Open on another site opens a new tab, and the page stays", newTabs.length === 1 && stayed.endsWith("a.html"), `new tabs ${newTabs.length}, page ${stayed}`);
  // The new tab is in front: a page behind it does not run its smooth scroll.
  await linkTab.on("Page.bringToFront");

  // ── A block's source in the side panel ────────────────────────────────
  const panelState = () =>
    linkTab.evaluate(`(() => {
      const panel = document.querySelector(".side-pane");
      const area = panel?.querySelector("textarea.pane__source");
      const box = panel?.getBoundingClientRect();
      return JSON.stringify({
        shown: !!panel && getComputedStyle(panel).display !== "none",
        source: area?.value,
        focused: !!area && document.activeElement === area,
        whole: !!area && area.scrollHeight <= area.clientHeight + 1,
        height: area ? Math.round(area.getBoundingClientRect().height) : 0,
        left: box ? Math.round(box.left) : null,
        right: box ? Math.round(document.documentElement.clientWidth - box.right) : null,
        bottom: box ? Math.round(innerHeight - box.bottom) : null,
        width: box ? Math.round(box.width) : null,
        innerWidth: document.documentElement.clientWidth,
        stored: Object.keys(localStorage).filter((k) => k.startsWith("minidoc.pane:")).map((k) => localStorage.getItem(k)).join(),
      });
    })()`).then(JSON.parse);
  // A first click selects the block whole, the next shows its pane.
  await clickOn(`document.querySelector("figure.states")`);
  await clickOn(`document.querySelector("figure.states")`);
  const opened = await panelState();
  report(
    "a click on a drawing opens its whole source in the side panel, at the right, with the caret in it",
    opened.shown && opened.source === "::: states\ndraft review\n\ndraft -> review  submit\n:::" && opened.focused && opened.whole && opened.right === 16,
    JSON.stringify(opened),
  );
  await linkTab.on("Input.insertText", { text: "\nreview -> draft  back" });
  const redrawn = await waitFor(async () => linkedFile().includes("review -> draft  back") && (await linkTab.evaluate(`document.querySelector("figure.states")?.textContent.includes("back")`)));
  const grown = await panelState();
  report("a line typed in the panel redraws the drawing, is saved, and the panel grows", redrawn && grown.whole && grown.height > opened.height, `${JSON.stringify(grown)} / ${JSON.stringify(linkedFile().slice(-80))}`);

  const grip = JSON.parse(await linkTab.evaluate(`(() => { const r = document.querySelector(".side-pane__grip").getBoundingClientRect(); return JSON.stringify({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); })()`));
  await linkTab.on("Input.dispatchMouseEvent", { type: "mousePressed", ...grip, button: "left", buttons: 1, clickCount: 1 });
  for (const step of [100, 300, 500]) await linkTab.on("Input.dispatchMouseEvent", { type: "mouseMoved", x: grip.x - step, y: grip.y + 40, button: "left", buttons: 1 });
  await linkTab.on("Input.dispatchMouseEvent", { type: "mouseReleased", x: grip.x - 500, y: grip.y + 40, button: "left", clickCount: 1 });
  await pause(200);
  const moved = await panelState();
  report("the grip moves the panel, and the page keeps its place", moved.right === 516 && /"x":/.test(moved.stored), JSON.stringify(moved));

  await linkTab.on("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await linkTab.on("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await pause(300);
  const escaped = await panelState();
  report("Escape closes the panel", !escaped.shown, JSON.stringify(escaped));
  await clickOn(`document.querySelector("figure.states")`);

  await linkTab.on("Page.reload");
  await pause(1500);
  await clickOn(`document.querySelector("figure.states")`);
  await clickOn(`document.querySelector("figure.states")`);
  const reopened = await panelState();
  report("after a reload, the panel opens where the person left it", reopened.shown && Math.abs(reopened.left - moved.left) <= 1, JSON.stringify(reopened));

  await linkTab.on("Emulation.setDeviceMetricsOverride", { width: 600, height: 900, deviceScaleFactor: 1, mobile: false });
  await pause(300);
  const narrowed = await panelState();
  report("a window of 600px shows the panel at the bottom, at full width", narrowed.shown && narrowed.bottom === 0 && narrowed.width === narrowed.innerWidth, JSON.stringify(narrowed));
  await linkTab.on("Emulation.setDeviceMetricsOverride", { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });
  await linkTab.evaluate(`Object.keys(localStorage).filter((k) => k.startsWith("minidoc.pane:")).forEach((k) => localStorage.removeItem(k))`);
  await linkTab.evaluate(`document.querySelector(".editing__toggle").click()`);
  await pause(300);
  const readOff = await panelState();
  report("while the page is read, the panel hides", !readOff.shown, JSON.stringify(readOff));
  await linkTab.evaluate(`document.querySelector(".editing__toggle").click()`);
  await pause(300);
  await linkTab.on("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await linkTab.on("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await pause(300);

  await linkTab.evaluate(`document.querySelector(".editing__toggle").click(); scrollTo(0, 0)`);
  await pause(300);
  await clickOn(linkNamed("compactness"));
  await pause(800);
  const reader = JSON.parse(await linkTab.evaluate(`JSON.stringify({ card: document.querySelector(".link-card") !== null, top: ${headingTop}, hash: location.hash })`));
  report(
    "with the pen off, a link shows no card, and a click on #compactness scrolls to the heading",
    !reader.card && Math.abs(reader.top) < 60 && reader.hash === "#compactness",
    JSON.stringify(reader),
  );

  // In live, the editor has the drawings: the page loads no viewer, and a click opens none.
  await linkTab.evaluate(`document.querySelector("figure.states").click()`);
  await pause(300);
  const unviewed = JSON.parse(await linkTab.evaluate(`JSON.stringify({ script: !!document.querySelector('script[src$="viewer.js"]'), open: !!document.querySelector("dialog.viewer[open]") })`));
  report("a page of live loads no viewer, and a click on a drawing opens none", !unviewed.script && !unviewed.open, JSON.stringify(unviewed));
  }

  // The drawer opens where the template places it, and Escape gives the focus back.
  const drawerTab = await tab();
  await drawerTab.on("Page.navigate", { url: `${drawer.base}api.html` });
  await pause(1500);
  const placedDrawers = await drawerTab.evaluate(`JSON.stringify({
    head: document.querySelector("header .head-facts > .front__drawer") !== null,
    section: document.querySelector("section#make .facts > .front__drawer") !== null,
    closedInert: [...document.querySelectorAll(".front__drawer")].every((d) => d.inert && !d.hasAttribute("data-open")),
  })`);
  const sectionButton = `document.querySelector("section#make .front__button")`;
  await drawerTab.evaluate(`${sectionButton}.click()`);
  await pause(400);
  const drawerOpened = await drawerTab.evaluate(`(() => {
    const drawer = document.querySelector("section#make .facts > .front__drawer");
    const line = drawer?.querySelector('[data-front="since"] [data-editor]');
    line?.focus();
    return JSON.stringify({ open: drawer?.hasAttribute("data-open"), inert: drawer?.inert, since: line?.textContent.replace(/\u200b/g, ""), height: drawer?.getBoundingClientRect().height });
  })()`);
  await drawerTab.on("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await drawerTab.on("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await pause(400);
  const drawerClosed = await drawerTab.evaluate(`JSON.stringify({
    open: document.querySelector("section#make .front__drawer").hasAttribute("data-open"),
    focus: document.activeElement === ${sectionButton},
  })`);
  const places = JSON.parse(placedDrawers), open = JSON.parse(drawerOpened), shut = JSON.parse(drawerClosed);
  report(
    "the margin button opens the drawer at the place of its frame, and Escape closes it and gives the focus back",
    places.head && places.section && open.open && !open.inert && open.since === "1.0" && open.height > 0 && !shut.open && shut.focus,
    `${placedDrawers} ${drawerOpened} ${drawerClosed}`,
  );
  report("a closed drawer is inert: Tab does not reach its fields", places.closedInert, placedDrawers);

  // ── One site from several folders ────────────────────────────────────
  const mountTab = await tab();
  await mountTab.on("Page.navigate", { url: mounts.base });
  await pause(1500);
  await caret(mountTab.evaluate, "The scanner reads the page");
  await mountTab.on("Input.insertText", { text: " Mounted." });
  const mountSaved = await waitFor(() => mountedFile().includes("reads the page. Mounted."));
  report("minidoc live: a word typed in a section of a mounted folder is saved to its file there", mountSaved, JSON.stringify(mountedFile()));

  const devTab = await tab();
  await devTab.on("Page.navigate", { url: devMounts.base });
  await pause(1200);
  await devTab.evaluate("window.__kept = 1");
  const plain = await devTab.evaluate(`JSON.stringify({ editable: document.querySelectorAll("[contenteditable=true]").length, client: [...document.scripts].some((s) => (s.src || "").includes("client.js")), text: document.querySelector("article")?.textContent.includes("Mounted.") })`);
  writeFileSync(join(mounted, "extra/a.md"), mountedFile().replace("Mounted.", "Mounted, then changed on disk."));
  const reloadedDev = await waitFor(async () => (await devTab.evaluate(`window.__kept === undefined && document.querySelector("article")?.textContent.includes("changed on disk")`).catch(() => false)) === true, 5000);
  const devShown = JSON.parse(plain);
  report(
    "minidoc dev: the page has no editor, and a change of a mounted file reloads it",
    devShown.editable === 0 && !devShown.client && devShown.text && reloadedDev,
    `${plain}, reloaded ${reloadedDev}`,
  );

  // ── A page of several files ──────────────────────────────────────────
  if (chapters.length === 0) {
    report("a page of several files, on a copy of tilia's guide", false, `${tilia} is not there`);
  } else {
    const book = await tab();
    const seen = messages.length;
    await book.on("Page.navigate", { url: `${guide.base}guide.html` });
    await pause(2500);
    const bookErrors = messages
      .slice(seen)
      .filter((m) => m.sessionId === book.sessionId)
      .filter((m) => m.method === "Runtime.exceptionThrown" || (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)))
      .map((m) => m.params.exceptionDetails?.exception?.description ?? m.params.args?.map((a) => a.value ?? a.description).join(" "));
    const slugs = chapters.map((name) => name.replace(/^\d+-/, "").replace(/\.md$/, ""));
    const drawn = await book.evaluate(`(() => {
      const article = document.querySelector("article");
      return JSON.stringify({
        head: article.querySelector(":scope > .editor__frame h1")?.textContent,
        sections: [...article.querySelectorAll(":scope > section")].map((section) => section.id),
        editable: [...article.querySelectorAll(".editor")].every((editor) => editor.getAttribute("contenteditable") === "true"),
        editors: article.querySelectorAll(".editor").length,
        eyebrow: document.querySelector(".eyebrow").textContent,
        menu: document.querySelector("nav").textContent,
      });
    })()`);
    const page = JSON.parse(drawn);
    report(
      "the page shows its head, then each chapter in order, hydrated with no error",
      bookErrors.length === 0 &&
        page.head === "The Guide" &&
        JSON.stringify(page.sections) === JSON.stringify(slugs) &&
        page.editable &&
        page.editors === chapters.length + 1 &&
        page.eyebrow === "Guide · v6.x" &&
        page.menu === "Guide",
      `${page.sections.length} sections, ${page.editors} editors, eyebrow "${page.eyebrow}", menu "${page.menu}"; ${bookErrors.join(" | ").slice(0, 600)}`,
    );

    // The caret at the end of the first block of a section that starts with `start`.
    const caretIn = (slug, start) =>
      book.evaluate(`(() => {
        // A line of a frontmatter drawer has an id that starts with block- too: it is not a block of the text.
        const el = [...document.querySelectorAll("section#${slug} [id^='block-']")].find((b) => !b.closest(".front") && b.textContent.replace(/\u200b/g, "").startsWith(${JSON.stringify(start)}));
        if (!el) return false;
        el.closest("[contenteditable=true]").focus();
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node = null;
        while (walker.nextNode()) if (walker.currentNode.data.replace(/\u200b/g, "").length) node = walker.currentNode;
        const range = document.createRange();
        range.setStart(node, node.length);
        range.collapse(true);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        return true;
      })()`);

    const living = "03-a-living-object.md";
    const before = Object.fromEntries(["guide.md", ...chapters.map((name) => `guide/${name}`)].map((name) => [name, readFileSync(join(guided, name), "utf8")]));
    const inChapter = await caretIn("a-living-object", "Claudine's first task");
    await book.on("Input.insertText", { text: " Typed." });
    const savedOne = inChapter && (await waitFor(() => chapterOf(living).includes("fit in her first commit. Typed.")));
    const others = Object.keys(before).filter((name) => name !== `guide/${living}` && readFileSync(join(guided, name), "utf8") !== before[name]);
    // The edited block takes the editor's spelling, `_x_` for `*x*`: each other line keeps its bytes.
    const lines = before[`guide/${living}`].split("\n");
    const onlyLine = chapterOf(living).split("\n").every((line, at) => line === lines[at] || line.endsWith("fit in her first commit. Typed."));
    report("a word typed in a chapter is saved to that chapter's file only", savedOne && others.length === 0 && onlyLine, `saved ${savedOne}, other files changed: ${others.join(", ") || "none"}, other bytes kept: ${onlyLine}`);

    const bookContents = () => book.evaluate(`[...document.querySelectorAll("aside > ul > li > a")].map((a) => a.getAttribute("href") + " " + a.textContent).join(" | ")`);
    const firstBook = await bookContents();
    await caretIn("a-living-object", "A living object");
    await book.on("Input.insertText", { text: ", alive" });
    const retitled = await waitFor(async () => (await bookContents()).includes("#a-living-object A living object, alive"));
    const titled = await waitFor(() => chapterOf(living).includes("## A living object, alive"));
    report(
      "a chapter's heading typed anew changes the contents, and keeps the chapter's slug",
      firstBook.split(" | ").length === chapters.length && retitled && titled,
      (await bookContents()).split(" | ").slice(0, 4).join(" | "),
    );

    writeFileSync(join(guided, "guide", "035-between.md"), "## Between two chapters\n\nA new chapter, written by an agent.\n");
    const inPlace = await waitFor(async () =>
      book.evaluate(`(() => {
        const ids = [...document.querySelectorAll("article > section")].map((section) => section.id);
        const at = ids.indexOf("between");
        return at > 0 && ids[at - 1] === "a-living-object" && ids[at + 1] === "values-that-follow" &&
          document.querySelector("section#between h2")?.textContent === "Between two chapters" &&
          document.querySelector("section#between .editor")?.getAttribute("contenteditable") === "true";
      })()`),
    );
    const listed = await waitFor(async () => (await bookContents()).includes("#between Between two chapters"));
    report("a new chapter file on disk shows in place, in its order", inPlace && listed, `in place ${inPlace}, in the contents ${listed}`);

    const tip = await book.evaluate(`(() => {
      const callout = document.querySelector("section#a-living-object .callout--pro");
      const text = callout && [...callout.querySelectorAll("[id^='block-']")].find((b) => b.textContent.startsWith("Use"));
      if (!text) return "none";
      text.closest("[contenteditable=true]").focus();
      const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
      let node = null;
      while (walker.nextNode()) if (walker.currentNode.data.replace(/\u200b/g, "").length) node = walker.currentNode;
      const range = document.createRange();
      range.setStart(node, node.length);
      range.collapse(true);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      return callout.querySelector(".callout__label")?.textContent;
    })()`);
    await book.on("Input.insertText", { text: " Noted." });
    const tipped = await waitFor(() => /^::: pro\n[^\n]*two chapters from here\. Noted\.\n:::$/m.test(chapterOf(living)));
    const kept = await book.evaluate(`document.querySelector("section#a-living-object .callout--pro .callout__label")?.textContent`);
    report("a word typed in a ::: pro callout is saved, and the callout keeps its kind", tip === "Pro tip" && tipped && kept === "Pro tip", `label "${tip}", saved ${tipped}`);

    const linked = await tab();
    await linked.on("Page.navigate", { url: `${guide.base}guide.html#a-living-object` });
    const opened = await waitFor(async () =>
      linked.evaluate(`(() => {
        const section = document.getElementById("a-living-object");
        if (!section) return false;
        const top = section.getBoundingClientRect().top;
        return scrollY > 0 && top > -5 && top < innerHeight / 2;
      })()`).catch(() => false),
    );
    report("guide.html#a-living-object opens at the chapter", opened, await linked.evaluate(`"scrollY " + scrollY + ", top " + Math.round(document.getElementById("a-living-object")?.getBoundingClientRect().top)`));

    // A value typed in the head's frontmatter panel shows in the template's
    // `data-front` element at the key press, before the file is saved.
    await book.evaluate(`document.querySelector("article .front__button").click()`);
    await pause(300);
    const eyebrowField = await book.evaluate(lineEnd('.front__panel [data-front="eyebrow"] [data-editor]'));
    await book.on("Input.insertText", { text: " beta" });
    const early = await book.evaluate(`new Promise((resolve) => setTimeout(() => resolve(document.querySelector(".eyebrow").textContent), 60))`);
    const unsaved = !readFileSync(join(guided, "guide.md"), "utf8").includes("v6.x beta");
    const eyebrowSaved = await waitFor(() => readFileSync(join(guided, "guide.md"), "utf8").includes("eyebrow: Guide · v6.x beta\n"));
    report(
      "a value typed in the frontmatter panel shows in its data-front element before the file is saved",
      eyebrowField === "Guide · v6.x" && early === "Guide · v6.x beta" && unsaved && eyebrowSaved,
      `field ${eyebrowField}, shown "${early}", unsaved then ${unsaved}, saved ${eyebrowSaved}`,
    );
  }

  // ── A changelog in a folder ──────────────────────────────────────────
  {
    const home = await tab();
    const seen = messages.length;
    await home.on("Page.navigate", { url: changing.base });
    await pause(2000);
    const homeErrors = messages
      .slice(seen)
      .filter((m) => m.sessionId === home.sessionId)
      .filter((m) => m.method === "Runtime.exceptionThrown" || (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)))
      .map((m) => m.params.exceptionDetails?.exception?.description ?? m.params.args?.map((a) => a.value ?? a.description).join(" "));
    const last = /\*\*([^*]+)\*\*/.exec(changes)?.[1];
    const shownRelease = () => home.evaluate(`document.querySelector("header .latest .release__version")?.textContent`);
    const shownBlock = () => home.evaluate(`document.querySelector("article .changelog .changelog__version")?.textContent`);
    const header = await shownRelease();
    const block = await shownBlock();
    report(
      "the home shows the last release in its header, and the changelog in its text, hydrated with no error",
      header === last && block === last && homeErrors.length === 0,
      `header ${header}, block ${block}, last ${last}${homeErrors.length ? `, errors: ${homeErrors.join(" | ").slice(-1500)}` : ""}`,
    );
    const changesFile = join(changed, "tilia", "CHANGELOG.md");
    writeFileSync(changesFile, changes.replace(/^- \d{4}/m, "- 2026-11-18 **9.9.9**\n  - Add a release written by the check.\n$&"));
    const landed = await waitFor(async () => (await shownRelease().catch(() => undefined)) === "9.9.9" && (await shownBlock().catch(() => undefined)) === "9.9.9", 5000);
    report("a new release written to CHANGELOG.md shows at once", landed, `header ${await shownRelease().catch(() => "?")}, block ${await shownBlock().catch(() => "?")}`);
  }

  // ── Kinds of page and frames, on tilia's guide and API ───────────────
  if (chapters.length === 0 || entries.length === 0) {
    report("tilia's guide and API in their kinds and frames", false, `${tilia} or ${tiliaApi} is not there`);
  } else {
    const errorsOf = (one, seen) =>
      messages
        .slice(seen)
        .filter((m) => m.sessionId === one.sessionId)
        .filter((m) => m.method === "Runtime.exceptionThrown" || (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)))
        .map((m) => m.params.exceptionDetails?.exception?.description ?? m.params.args?.map((a) => a.value ?? a.description).join(" "));
    const reader = await tab();
    let seen = messages.length;
    await reader.on("Page.navigate", { url: kinds.base + "guide.html" });
    await pause(2000);
    const firstChapter = readFileSync(join(tilia, chapters[0]), "utf8");
    const guideShown = await reader.evaluate(`JSON.stringify({
      kind: document.documentElement.dataset.template,
      chapters: document.querySelectorAll("article section.chapter").length,
      entries: document.querySelectorAll("article section.entry").length,
      index: document.querySelectorAll(".api-index").length,
      toc: document.querySelectorAll("nav.toc").length,
      kicker: document.querySelector("section.chapter .kicker")?.textContent,
      title: document.querySelector("section.chapter h2 a")?.textContent,
      href: document.querySelector("section.chapter h2 a")?.getAttribute("href"),
      xref: [...document.querySelectorAll("section.chapter .xref")].map((x) => x.textContent).find((x) => x),
      editable: document.querySelector("section.chapter [contenteditable]")?.getAttribute("contenteditable"),
    })`);
    const guideErrors = errorsOf(reader, seen);
    const g = JSON.parse(guideShown);
    const chapterTitle = /^title:\s*(.+)$/m.exec(firstChapter)?.[1];
    const chapterNumber = /^chapter:\s*"?([^"\n]+)"?$/m.exec(firstChapter)?.[1];
    report(
      "the guide shows its own kind: each chapter in its frame, with its number, its title and its refs, hydrated with no error",
      g.kind === "guide" && g.chapters === chapters.length && g.entries === 0 && g.index === 0 && g.toc === 1 &&
        g.kicker === chapterNumber && g.title === chapterTitle && g.href?.startsWith("#") && !!g.xref && g.editable === "true" && guideErrors.length === 0,
      `${guideShown}${guideErrors.length ? `, errors: ${guideErrors.join(" | ").slice(-1500)}` : ""}`,
    );
    seen = messages.length;
    await reader.on("Page.navigate", { url: kinds.base + "api.html" });
    await pause(2000);
    const apiShown = await reader.evaluate(`JSON.stringify({
      kind: document.documentElement.dataset.template,
      entries: document.querySelectorAll("article section.entry").length,
      chapters: document.querySelectorAll("article section.chapter").length,
      index: document.querySelectorAll(".api-index").length,
      toc: document.querySelectorAll("nav.toc").length,
      make: document.querySelector("section#make h2 a")?.textContent,
      since: document.querySelector("section#make .since")?.textContent,
      ts: document.querySelector("section#make code.language-typescript")?.textContent,
    })`);
    const apiErrors = errorsOf(reader, seen);
    const a = JSON.parse(apiShown);
    const makeEntry = readFileSync(join(kinded, "api", "010-make.md"), "utf8");
    report(
      "the API shows its own kind: each entry in its frame, with its label, its version and its signatures, hydrated with no error",
      a.kind === "api" && a.entries === entries.length && a.chapters === 0 && a.index === 1 && a.toc === 0 &&
        a.make === /^label:\s*(.+)$/m.exec(makeEntry)?.[1] && a.since === "1.0" && !!a.ts && apiErrors.length === 0,
      `${apiShown}${apiErrors.length ? `, errors: ${apiErrors.join(" | ").slice(-1500)}` : ""}`,
    );
    // A value of an entry's frontmatter, changed on disk, lands in its frame.
    await reader.evaluate("window.kept = true");
    writeFileSync(join(kinded, "api", "010-make.md"), makeEntry.replace(/^since: .*$/m, 'since: "9.9"'));
    const relanded = await waitFor(async () => (await reader.evaluate(`document.querySelector("section#make .since")?.textContent`).catch(() => "")) === "9.9", 5000);
    const kept = await reader.evaluate("window.kept === true").catch(() => false);
    report("a version changed in an entry's file shows in its frame, with no reload", relanded && kept, `${await reader.evaluate(`document.querySelector("section#make .since")?.textContent`).catch(() => "?")}, reloaded: ${!kept}`);
    // A change of the API's frame in index.html shows on the open API page.
    writeFileSync(join(kinded, "index.html"), kindsTemplate('<p class="changed">Changed</p>'));
    const reframed = await waitFor(async () => (await reader.evaluate(`document.querySelectorAll("section.entry .changed").length`).catch(() => 0)) === entries.length, 6000);
    report("a change of the API's frame in index.html shows on the open API page", reframed, `${await reader.evaluate(`document.querySelectorAll("section.entry .changed").length`).catch(() => "reloading")} of ${entries.length}`);
  }

  // Step 8: code in colours. While the page is edited, the code stays plain
  // text under a coloured layer, which must sit exactly on it.
  {
    const coder = await tab();
    const seen = messages.length;
    await coder.on("Page.navigate", { url: code.base + "code.html" });
    await pause(2000);
    const codeErrors = messages
      .slice(seen)
      .filter((m) => m.sessionId === coder.sessionId)
      .filter((m) => m.method === "Runtime.exceptionThrown" || (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)))
      .map((m) => m.params.exceptionDetails?.exception?.description ?? m.params.args?.map((a) => a.value ?? a.description).join(" "));
    // The code of a block: its own text nodes, not the language, nor the layer.
    const codeText = `(pre) => [...pre.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join("").replace(/\\u200b/g, "")`;
    const layerText = `(pre) => pre.querySelector(".code__layer .code__text")?.textContent`;
    const shown = JSON.parse(
      await coder.evaluate(`JSON.stringify([...document.querySelectorAll("article pre.code")].map((pre) => ({
        cls: pre.className,
        pair: pre.dataset.pair ?? null,
        layered: pre.hasAttribute("data-highlighted"),
        keywords: pre.querySelectorAll(".code__layer .token.keyword").length,
        same: (${layerText})(pre) === (${codeText})(pre),
        editable: pre.closest("[contenteditable]")?.getAttribute("contenteditable"),
      })))`),
    );
    const [ts, res, json] = shown;
    report(
      "each code block shows its colours in a layer while the page is edited, and the pair is marked, hydrated with no error",
      shown.length === 3 && ts.layered && res.layered && json.layered && ts.keywords >= 1 && res.keywords >= 1 &&
        ts.same && res.same && json.same && ts.pair === "TS RES" && res.pair === "TS RES" && json.pair === null &&
        ts.editable === "true" && codeErrors.length === 0,
      `${JSON.stringify(shown)}${codeErrors.length ? `, errors: ${codeErrors.join(" | ").slice(-1500)}` : ""}`,
    );
    // The layer sits on the text: the first and the last letter of each line, in both.
    const drift = await coder.evaluate(`(() => {
      let worst = 0;
      for (const pre of document.querySelectorAll("article pre.code[data-highlighted]")) {
        const plain = [...pre.childNodes].filter((n) => n.nodeType === 3 && n.data.replace(/\u200b/g, "").length);
        const layer = pre.querySelector(".code__layer .code__text");
        const texts = (root) => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const out = []; while (w.nextNode()) out.push(w.currentNode); return out; };
        const rectAt = (nodes, index) => {
          for (const node of nodes) {
            if (index < node.length) { const r = document.createRange(); r.setStart(node, index); r.setEnd(node, index + 1); return r.getBoundingClientRect(); }
            index -= node.length;
          }
          return null;
        };
        const text = plain.map((n) => n.data).join("");
        const marks = [];
        let at = 0;
        for (const line of text.split("\\n")) {
          if (line.length) marks.push(at, at + line.length - 1);
          at += line.length + 1;
        }
        for (const index of marks) {
          const a = rectAt(plain, index), b = rectAt(texts(layer), index);
          if (!a || !b) return "no letter " + index;
          worst = Math.max(worst, Math.abs(a.left - b.left), Math.abs(a.top - b.top));
        }
      }
      return worst;
    })()`);
    report("the coloured layer sits on the code's text, letter for letter", typeof drift === "number" && drift <= 1, `${drift} px apart at most`);
    // A word typed in a code block keeps its colours.
    await coder.evaluate(`(() => {
      const pre = document.querySelector("article pre.code.language-typescript");
      pre.closest("[contenteditable=true]").focus();
      const node = [...pre.childNodes].filter((n) => n.nodeType === 3).at(-1);
      const range = document.createRange();
      range.setStart(node, node.data.indexOf("const") === 0 ? 0 : node.data.length);
      range.collapse(true);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
    })()`);
    await coder.on("Input.insertText", { text: "export " });
    const typed = await waitFor(
      async () =>
        (await coder.evaluate(
          `[...document.querySelectorAll("article pre.code.language-typescript .code__layer .token.keyword")].some((k) => k.textContent === "export")`,
        )) && readFileSync(join(coded, "code.md"), "utf8").includes("export const card"),
      4000,
    );
    const sameAfter = await coder.evaluate(`(() => { const pre = document.querySelector("article pre.code.language-typescript"); return (${layerText})(pre) === (${codeText})(pre); })()`);
    report("a word typed in a code block keeps its colours, and is saved", typed && sameAfter, `typed ${typed}, layer equals code ${sameAfter}`);
    const shotOfCode = process.argv[3];
    if (shotOfCode) {
      const { data } = await coder.on("Page.captureScreenshot", { format: "png" });
      writeFileSync(shotOfCode, Buffer.from(data, "base64"));
    }
  }

  // The build: plain pages on a static host, a code pair's switch, old links.
  report("minidoc build builds a copy of tilia's site", building.status === 0, building.stderr.trim().slice(0, 300));
  if (building.status === 0) {
    const plain = await tab();
    const open = async (url) => {
      await plain.on("Page.navigate", { url });
      await pause(800);
    };
    const since = messages.length;
    const shown = [];
    for (const page of ["guide.html", "api.html", "react/api.html"]) {
      await open(builtBase + page);
      shown.push(
        await plain.evaluate(`(() => ({
          page: ${JSON.stringify(page)},
          blocks: document.querySelectorAll("article .editor > *").length,
          sheets: [...document.styleSheets].filter((sheet) => sheet.href).every((sheet) => sheet.cssRules.length > 0),
          editable: document.querySelectorAll("[contenteditable]").length,
          scripts: [...document.scripts].filter((script) => script.src.includes("__minidoc/client") || script.id === "minidoc-data").length,
        }))()`),
      );
    }
    const errors = messages
      .slice(since)
      .filter((m) => m.method === "Runtime.exceptionThrown" || (m.method === "Runtime.consoleAPICalled" && m.params.type === "error"))
      .map((m) => m.params.exceptionDetails?.exception?.description ?? m.params.args?.map((a) => a.value ?? a.description).join(" "));
    const plainOk = shown.every((one) => one.blocks > 0 && one.sheets && one.editable === 0 && one.scripts === 0);
    report("each built page shows with its styles and no error, with no editor", plainOk && errors.length === 0, `${JSON.stringify(shown)} ${errors.join(" | ")}`.slice(0, 600));

    // The contents of a built page marks the heading on the screen, and only it.
    await open(builtBase + "guide.html");
    const builtCurrent = JSON.parse(await plain.evaluate(`(() => {
      const links = [...document.querySelectorAll('[data-component="contents"] a[href^="#"]')];
      const second = links[1];
      const heading = second && document.getElementById(decodeURIComponent(second.getAttribute("href").slice(1)));
      const top = [...document.querySelectorAll('[aria-current="location"]')].map((a) => a.getAttribute("href"));
      if (heading) scrollTo(0, scrollY + heading.getBoundingClientRect().top - 40);
      return JSON.stringify({ links: links.length, second: second?.getAttribute("href"), top, first: links[0]?.getAttribute("href") });
    })()`));
    await pause(300);
    const builtPast = await plain.evaluate(`[...document.querySelectorAll('[aria-current="location"]')].map((a) => a.getAttribute("href")).join(" ")`);
    report(
      "on a built page, the contents marks the heading on the screen, and only it",
      builtCurrent.links > 2 && builtCurrent.top.join(" ") === builtCurrent.first && builtPast === builtCurrent.second,
      `${JSON.stringify(builtCurrent)}; past the second: ${builtPast}`,
    );

    // The viewer: a click on a drawing of a built page opens it full screen.
    await open(builtBase + "drawn.html");
    await plain.evaluate(`document.querySelector("figure.states").click()`);
    await pause(300);
    const viewed = JSON.parse(await plain.evaluate(`(() => {
      const dialog = document.querySelector("dialog.viewer[open]");
      const box = dialog?.getBoundingClientRect();
      return JSON.stringify({ open: !!dialog, full: !!box && Math.round(box.width) === innerWidth && Math.round(box.height) === innerHeight, drawing: !!dialog?.querySelector(".states") });
    })()`));
    report("a click on a drawing of a built page opens it full screen", viewed.open && viewed.full && viewed.drawing, JSON.stringify(viewed));

    // Which language of the first pair shows: the visible block's language.
    const visible = `(() => [...document.querySelectorAll("article pre.code[data-pair]")].filter((pre) => pre.offsetParent !== null).map((pre) => pre.className.match(/language-(\\w+)/)?.[1]))()`;
    await open(builtBase + "guide.html");
    const before = await plain.evaluate(visible);
    await plain.evaluate(`document.querySelector("[data-code-pick=rescript]").click()`);
    const after = await plain.evaluate(visible);
    await open(builtBase + "api.html");
    const onApi = await plain.evaluate(`document.documentElement.getAttribute("data-code")`);
    await open(builtBase + "guide.html");
    const reloaded = await plain.evaluate(visible);
    await open(builtBase + "guide.html?code=typescript");
    const asked = await plain.evaluate(visible);
    const one = (list, language) => list.length > 0 && list.every((found) => found === language);
    report(
      "a click on the switch shows ReScript on every example, and the choice holds from page to page",
      one(before, "typescript") && one(after, "rescript") && onApi === "rescript" && one(reloaded, "rescript") && one(asked, "typescript"),
      `before ${before?.length} ${before?.[0]}, after ${after?.[0]}, api ${onApi}, reloaded ${reloaded?.[0]}, ?code= ${asked?.[0]}`,
    );

    const landing = `(() => ({ at: location.pathname + location.hash, there: !!document.getElementById(decodeURIComponent(location.hash.slice(1))) }))()`;
    await open(builtBase + "docs.html#carve");
    const carve = await plain.evaluate(landing);
    report("docs.html#carve opens the API at carve", carve.at === "/api.html#carve" && carve.there, JSON.stringify(carve));
    await open(builtBase + "guide.html#leaf");
    const leaf = await plain.evaluate(landing);
    report("guide.html#leaf opens react/api.html at leaf", leaf.at === "/react/api.html#leaf" && leaf.there, JSON.stringify(leaf));
  }

  // The report blocks, on bpeui's CI scan report: one grid in groups, counts
  // in chips, a marked record, cards with a number and a bar, and folds.
  report("minidoc build builds bpeui's report", reporting.status === 0, reporting.stderr.trim().slice(0, 300));
  if (reporting.status === 0) {
    const paper = await tab();
    const open = async (url) => {
      await paper.on("Page.navigate", { url });
      await pause(800);
    };
    const since = messages.length;
    await open(builtBase + "report/index.html");
    const drawn = await paper.evaluate(`(() => {
      const grid = [...document.querySelectorAll("figure.grid")].find((g) => g.querySelector(".grid__band"));
      const style = (el) => el && getComputedStyle(el);
      const band = grid?.querySelector(".grid__band");
      const mark = grid?.querySelector(".grid__record--mark");
      const plainRecord = grid?.querySelector(".grid__record:not(.grid__record--head):not(.grid__record--mark)");
      const head = grid?.querySelector(".grid__record--head");
      const bars = [...document.querySelectorAll(".card__bar")].map((bar) => Math.round((bar.firstElementChild.getBoundingClientRect().width / bar.getBoundingClientRect().width) * 100));
      // The cards of each block, counted row by row.
      const rowsOf = (block) => {
        const tops = [...block.querySelectorAll(".card")].map((card) => Math.round(card.getBoundingClientRect().top));
        return [...new Set(tops)].map((top) => tops.filter((t) => t === top).length);
      };
      const rows = [...document.querySelectorAll(".cards")].map(rowsOf);
      return {
        heads: grid?.querySelectorAll(".grid__record--head").length,
        bands: grid?.querySelectorAll(".grid__band").length,
        counts: [...grid.querySelectorAll(".grid__tag")].filter((tag) => /\\d$/.test(tag.textContent)).length,
        bandColor: style(band).backgroundColor,
        bandFilled: style(band).backgroundColor !== style(document.body).backgroundColor && style(band).color !== style(band).backgroundColor,
        bandWidth: Math.round(band.getBoundingClientRect().width) === Math.round(head.getBoundingClientRect().width),
        markFilled: style(mark).backgroundColor !== style(plainRecord).backgroundColor,
        markWidth: Math.round(mark.getBoundingClientRect().width) === Math.round(head.getBoundingClientRect().width),
        bars,
        rows,
        folds: [...document.querySelectorAll("details.details")].map((d) => d.open),
      };
    })()`);
    const errors = messages
      .slice(since)
      .filter((m) => m.method === "Runtime.exceptionThrown" || (m.method === "Runtime.consoleAPICalled" && m.params.type === "error"));
    report(
      "the findings are one grid: one header, five bands as wide as its lines, counts in chips, a marked record",
      drawn.heads === 1 && drawn.bands === 5 && drawn.counts >= 11 && drawn.bandFilled && drawn.bandWidth && drawn.markFilled && drawn.markWidth && errors.length === 0,
      JSON.stringify(drawn),
    );
    report(
      "the steps are 4 cards in a row, each bar at its share, and the 5 checks are 3 + 2: no card alone in a row",
      JSON.stringify(drawn.bars.slice(0, 4)) === JSON.stringify([100, 22, 4, 1]) && JSON.stringify(drawn.rows) === "[[4],[3,2]]",
      JSON.stringify({ bars: drawn.bars, rows: drawn.rows }),
    );

    const fold = `(() => { const d = document.querySelectorAll("details.details")[1]; return { open: d.open, rows: d.querySelectorAll(".grid__record").length, shown: d.querySelector(".details__body").checkVisibility() }; })()`;
    const closed = await paper.evaluate(fold);
    await paper.evaluate(`document.querySelectorAll("details.details")[1].querySelector("summary").click()`);
    await pause(200);
    const opened = await paper.evaluate(fold);
    report(
      "a fold is closed, and a click on its summary shows its 131 findings",
      !closed.open && !closed.shown && opened.open && opened.shown && opened.rows === 132,
      JSON.stringify({ closed, opened }),
    );

    await open(builtBase + "report/index.html#editeur-de-texte-quill-1");
    const landed = await paper.evaluate(`(() => { const r = document.getElementById("editeur-de-texte-quill-1"); const box = r?.getBoundingClientRect(); return { found: !!r, mark: r?.classList.contains("grid__record--mark"), top: Math.round(box?.top ?? -1) }; })()`);
    report("a link to a record opens the page at that record", landed.found && landed.mark && landed.top >= 0 && landed.top < 200, JSON.stringify(landed));

    await paper.on("Emulation.setDeviceMetricsOverride", { width: 500, height: 900, deviceScaleFactor: 1, mobile: false });
    await open(builtBase + "report/index.html");
    const narrow = await paper.evaluate(`(() => {
      const cards = [...document.querySelectorAll(".cards")].map((c) => new Set([...c.querySelectorAll(".card")].map((card) => Math.round(card.getBoundingClientRect().left))).size);
      const folds = [...document.querySelectorAll("details.details")].every((d) => d.getBoundingClientRect().right <= innerWidth);
      return { columns: cards, folds, scroll: document.scrollingElement.scrollWidth <= innerWidth };
    })()`);
    report("at 500px, the cards take two columns and the folds fit the screen", narrow.columns.every((n) => n <= 2) && narrow.folds && narrow.scroll, JSON.stringify(narrow));

    await paper.on("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "dark" }] });
    await paper.on("Emulation.setDeviceMetricsOverride", { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });
    await open(builtBase + "report/index.html");
    const dark = await paper.evaluate(`(() => {
      const band = document.querySelector(".grid__band"); const s = getComputedStyle(band);
      const card = getComputedStyle(document.querySelector(".card"));
      return { band: s.backgroundColor, ink: s.color, card: card.backgroundColor, page: getComputedStyle(document.body).backgroundColor };
    })()`);
    report("in dark, the band and the cards take the theme's dark colours", dark.band !== dark.ink && dark.card !== "rgb(255, 255, 255)" && dark.band !== drawn.bandColor, JSON.stringify(dark));
  }

  // With a path, a screenshot of the page in light and one in dark.
  const shot = process.argv[2];
  if (shot) {
    for (const scheme of ["light", "dark"]) {
      await on("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] });
      await pause(200);
      const { data } = await on("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
      writeFileSync(shot.replace(/\.png$/, `-${scheme}.png`), Buffer.from(data, "base64"));
    }
  }
} finally {
  socket.close();
  browser.kill();
  server.kill();
  synced.child.kill();
  pictured.child.kill();
  parts.child.kill();
  table.child.kill();
  guide.child.kill();
  changing.child.kill();
  kinds.child.kill();
  code.child.kill();
  toggle.child.kill();
  siteBlocks.child.kill();
  links.child.kill();
  mounts.child.kill();
  devMounts.child.kill();
  drawer.child.kill();
  statics.close();
}
process.exit(results.every(Boolean) ? 0 : 1);
