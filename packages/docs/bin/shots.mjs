// The guide's screenshots: chapters 6 and 7 show real pages of their
// example folders, as a browser draws them with the folder's styles.css
// and index.html. A `::: shot` cannot apply a stylesheet, so these pages
// are built with minidoc and taken with Chrome headless.
//
// `pnpm shots` writes each image to content/images/. `pnpm check` does not
// run Chrome: run this script again when an example folder of chapter 6
// or 7 changes. It needs Google Chrome and `cwebp`.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const docs = fileURLToPath(new URL("..", import.meta.url));
const cli = join(docs, "../core/src/cli.mjs");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/** Each image: the example folder, the files it leaves out, the page, and the window's size. */
const shots = [
  { name: "guide-style-before", folder: "test/guide/04-write-with-style/docs", without: ["styles.css"], page: "needs.html", size: "1280,1000" },
  { name: "guide-style-after", folder: "test/guide/04-write-with-style/docs", page: "needs.html", size: "1280,1000" },
  { name: "guide-website", folder: "test/guide/05-make-it-a-website/docs", page: "needs.html", size: "1280,1000" },
  { name: "guide-website-word", folder: "test/guide/07-one-file-per-word/docs", page: "words/try.html", size: "1280,560" },
];

function run(command, args) {
  const done = spawnSync(command, args, { encoding: "utf8" });
  if (done.status !== 0) throw new Error(`shots: ${command} failed\n${done.stderr}`);
}

const work = mkdtempSync(join(tmpdir(), "minidoc-shots-"));
try {
  for (const shot of shots) {
    const folder = join(work, shot.name, "docs");
    const out = join(work, shot.name, "site");
    cpSync(join(docs, shot.folder), folder, { recursive: true });
    for (const file of shot.without ?? []) rmSync(join(folder, file));
    run(process.execPath, [cli, "build", "-o", out, folder]);
    const png = join(work, `${shot.name}.png`);
    run(chrome, ["--headless", "--disable-gpu", "--hide-scrollbars", `--window-size=${shot.size}`, `--screenshot=${png}`, `file://${join(out, shot.page)}`]);
    run("cwebp", ["-quiet", "-q", "86", png, "-o", join(docs, "content/images", `${shot.name}.webp`)]);
    console.log(`shots: content/images/${shot.name}.webp`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
