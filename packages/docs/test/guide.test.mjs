// The guide's examples: each chapter shows the files of a real folder,
// `test/guide/<NN-slug>/`, and this test builds each one with minidoc's
// own command, as a reader would type it. `expect.yaml` in the folder says
// what the chapter claims of the build:
//
// - `shown`: files of the folder that the chapter shows: word for word in
//   the text, or by its path in a `::: file` block, which reads the file.
// - `builds`: the builds, in order, into one output folder. Each runs
//   `minidoc build -o <out> <folders>` from `cwd` (the folder itself when
//   not said). `error` is the reason a refused build prints. `has` and
//   `lacks` are files of the output; `texts` the whole text of a file;
//   `pages` names, for each page, what its HTML `contains` and `lacks`.
//
// What only `minidoc live` does (the editor, the save, the side panel) is
// not built: core's own tests check it, in `packages/core/test/`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const fixtures = here("guide/");
const chapters = here("../content/guide/");
const cli = here("../../core/src/cli.mjs");

/** The chapter of a fixture: `guide/03-a-word-back.md` for `03-a-word-back`. */
const chapterOf = (name) => readFileSync(join(chapters, `${name}.md`), "utf8");

const folders = readdirSync(fixtures, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join(fixtures, entry.name, "expect.yaml")))
  .map((entry) => entry.name)
  .sort();

test("each chapter of the guide with an example has its folder", () => {
  assert.ok(folders.length >= 10, `${folders.length} folders`);
  for (const name of folders) assert.ok(existsSync(join(chapters, `${name}.md`)), `${name}: no chapter of that name`);
});

// The screenshots of chapters 6 and 7 come from `pnpm shots`, which needs
// Chrome: this test only checks that each image a chapter names exists.
test("each image that a chapter shows is in the site", () => {
  const content = here("../content/");
  for (const file of readdirSync(chapters).filter((name) => name.endsWith(".md"))) {
    const text = readFileSync(join(chapters, file), "utf8").replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, "");
    for (const [, path] of text.matchAll(/!\[[^\]]*\]\((images\/[^ )]+)/g)) {
      assert.ok(existsSync(join(content, path)), `${file}: ${path} is not in content/`);
    }
  }
});

for (const name of folders) {
  const fixture = join(fixtures, name);
  const expect = parse(readFileSync(join(fixture, "expect.yaml"), "utf8"));

  test(`${name}: the chapter shows the files of its folder as they are`, () => {
    const chapter = chapterOf(name);
    // The files that the chapter's `::: file` blocks name, by their path in
    // the example folder, and each of them must be there.
    const named = [...chapter.matchAll(/^:::[ \t]*file[ \t]+\.\.\/\.\.\/test\/guide\/([^\s]+)[ \t]*\n([\s\S]*?)^:::[ \t]*$/gm)].flatMap(
      ([, folder, body]) => body.split("\n").map((line) => line.trim()).filter(Boolean).map((path) => `${folder}/${path}`),
    );
    for (const path of named) assert.ok(existsSync(join(fixtures, path)), `::: file names ${path}, which is not there`);
    for (const file of expect.shown ?? []) {
      if (named.includes(`${name}/${file}`)) continue;
      const text = readFileSync(join(fixture, file), "utf8").trimEnd();
      assert.ok(chapter.includes(text), `${file} is not in the chapter as written, nor in a ::: file block`);
    }
  });

  test(`${name}: the build does what the chapter says`, () => {
    const out = join(mkdtempSync(join(tmpdir(), "minidoc-guide-")), "site");
    try {
      for (const [at, build] of (expect.builds ?? []).entries()) {
        const where = `${name}, build ${at + 1}`;
        const cwd = join(fixture, build.cwd ?? ".");
        const run = spawnSync(process.execPath, [cli, "build", "-o", out, ...build.folders], { cwd, encoding: "utf8" });
        if (build.error !== undefined) {
          assert.notEqual(run.status, 0, `${where}: the build is not refused`);
          assert.ok(run.stderr.includes(build.error), `${where}: ${run.stderr}`);
        } else {
          assert.equal(run.status, 0, `${where}: ${run.stderr}`);
        }
        for (const file of build.has ?? []) assert.ok(existsSync(join(out, file)), `${where}: ${file} is not written`);
        for (const file of build.lacks ?? []) assert.ok(!existsSync(join(out, file)), `${where}: ${file} is written`);
        for (const [file, text] of Object.entries(build.texts ?? {}))
          assert.equal(readFileSync(join(out, file), "utf8"), text, `${where}: ${file}`);
        for (const [page, { contains = [], lacks = [] }] of Object.entries(build.pages ?? {})) {
          const html = readFileSync(join(out, page), "utf8");
          for (const part of contains) assert.ok(html.includes(part), `${where}: ${page} does not hold ${part}`);
          for (const part of lacks) assert.ok(!html.includes(part), `${where}: ${page} holds ${part}`);
        }
      }
    } finally {
      rmSync(join(out, ".."), { recursive: true, force: true });
    }
  });
}
