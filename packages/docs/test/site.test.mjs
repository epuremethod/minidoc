// minidoc's site, as the croquis builds it from `content/`: the same four
// pages as the first minidoc built, at the same addresses. `site.yaml`
// holds the title and the ids of each page of that last build. Run after
// `pnpm build`.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const dist = here("../dist/");
const { pages } = parse(readFileSync(here("site.yaml"), "utf8"));
const html = (name) => readFileSync(dist + name, "utf8");
const ids = (text) => new Set([...text.matchAll(/ id="([^"]*)"/g)].map((found) => found[1]));

test("the four pages keep their titles", () => {
  for (const [name, page] of Object.entries(pages)) {
    assert.equal(/<title>([^<]*)<\/title>/.exec(html(name))?.[1], page.title, name);
  }
});

/** The old places a page leads on, from its `moved` script. */
const movedOf = (text) => Object.keys(JSON.parse(/<script id="minidoc-moved">[^<]*?var m=(\{[^}]*\})/.exec(text)?.[1] ?? "{}"));

test("every id of the last build is on its page, or leads on, so that each old link lands", () => {
  for (const [name, page] of Object.entries(pages)) {
    const now = new Set([...ids(html(name)), ...movedOf(html(name))]);
    assert.deepEqual(page.ids.filter((id) => !now.has(id)), [], name);
  }
});

test("each blocks section draws one plate for each scenario of its fixture", () => {
  const blocks = here("../content/blocks/");
  const page = html("blocks.html");
  for (const file of readdirSync(blocks).filter((name) => name.endsWith(".md"))) {
    const fixture = /^fixture:\s*(\S+)\s*$/m.exec(readFileSync(blocks + file, "utf8"))?.[1]?.replace(/^"|"$/g, "");
    if (!fixture) continue;
    const scenarios = parse(readFileSync(here(`../../blocks/test/${fixture}.test.yaml`), "utf8")).examples.length;
    const slug = file.replace(/\.md$/, "").replace(/^\d+-/, "");
    const start = page.search(new RegExp(`<section class="chapter"[^>]* id="${slug}"`));
    const end = page.indexOf('<section class="chapter', start + 1);
    const section = page.slice(start, end === -1 ? undefined : end);
    assert.equal(section.split('class="plate__head"').length - 1, scenarios, slug);
  }
});

test("llms.txt and llms-full.txt are the package's", () => {
  for (const name of ["llms.txt", "llms-full.txt"]) {
    assert.equal(html(name), readFileSync(here(`../../core/dist/${name}`), "utf8"), name);
  }
});

test("no page loads the editor or opens a socket", () => {
  for (const name of Object.keys(pages)) {
    const page = html(name);
    assert.ok(!page.includes('id="minidoc-data"'), `${name}: the data of the editor`);
    assert.ok(!/<script[^>]*client\.js|new WebSocket|contenteditable="/i.test(page), `${name}: the editor`);
  }
});

test("each command of minidoc's usage has its entry in the API", () => {
  const cli = readFileSync(here("../../core/src/cli.mjs"), "utf8");
  const usage = /const usage = `([^`]*)`/.exec(cli)?.[1] ?? "";
  const commands = [...usage.matchAll(/^\s*minidoc (?:\[(\w+)\]|(\w+))/gm)].map((found) => found[1] ?? found[2]);
  assert.deepEqual(commands, ["live", "dev", "build"], "the commands of the usage");
  const api = html("api.html");
  const names = new Set(
    readdirSync(here("../content/api/"), { recursive: true })
      .filter((name) => name.endsWith(".md"))
      .map((name) => /^name:\s*"?([^"\n]*)"?\s*$/m.exec(readFileSync(here(`../content/api/${name}`), "utf8"))?.[1]),
  );
  for (const command of commands) {
    assert.ok(names.has(`minidoc ${command}`), `no entry is named minidoc ${command}`);
    assert.ok(api.includes(` id="minidoc-${command}"`), `api.html has no entry minidoc-${command}`);
  }
});
