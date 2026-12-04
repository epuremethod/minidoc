// `::: file <folder>`: the files of a guide's example, each an icon and its
// name. A click on a file shows its code under it, in colours; a second
// click hides it. The folder is a path from the page, to `test/guide/`,
// and each line of the body is a file, by its path in the folder:
//
//   ::: file ../../test/guide/04-write-with-style/docs
//   styles.css
//   :::
//
// The guide tells what Adèle does and shows what she sees: a whole file
// would stop the story. The block reads the real file, so the code that a
// reader opens is the one that the guide's test builds.
//
// The icon is a placeholder in CSS: a sheet with the kind of the file on it.

import { html } from "@minidoc/cli/src/Colours.mjs";

const escape = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** The kind of a file, from its extension: `css` for `styles.css`. */
const kindOf = (path) => (/\.([a-z0-9]+)$/i.exec(path)?.[1] ?? "txt").toLowerCase();

export default (info, body, { read }) => {
  const folder = info.trim();
  if (folder === "" || /\s/.test(folder)) throw new Error("file: name the folder of the example, and nothing else, after ::: file");
  const paths = body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (paths.length === 0) throw new Error("file: name a file on each line of the block");

  // Every file is asked for before any is missed: minidoc learns the files
  // that a block reads as the block asks, and draws the page again.
  const texts = paths.map((path) => read(`${folder}/${path}`));
  const missing = paths.findIndex((_, index) => texts[index] === undefined);
  if (missing !== -1) throw new Error(`file: ${folder}/${paths[missing]} leads to no file`);

  const files = paths.map((path, index) => {
    const kind = kindOf(path);
    const code = texts[index].replace(/\n$/, "");
    const coloured = html(kind, code) ?? escape(code);
    return `<details class="file"><summary class="file__head"><span class="file__icon" data-kind="${kind}" aria-hidden="true">${escape(kind)}</span><span class="file__name">${escape(path)}</span><span class="file__toggle" aria-hidden="true"></span></summary><pre class="code language-${kind}"><code>${coloured}</code></pre></details>`;
  });
  return `<div class="files">${files.join("")}</div>`;
};
