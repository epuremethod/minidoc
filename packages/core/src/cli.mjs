#!/usr/bin/env node
// `minidoc [live|dev] [folder] [folders...]`: serve each markdown file of
// the folders as a page, with the editor (`live`, the default) or as the
// build draws it (`dev`). `minidoc build -o <out> [folder] [folders...]`:
// the site as plain files. The first folder is the site; each other folder
// is in the site at its base name. With no folder, the folder is `.`, the
// one the command runs in. `minidoc --help` prints the usage.
//
// One React and one tilia serve the server and the editor, which is linked
// from ../editor with node_modules of its own: the hook resolves each shared
// package from this package, before anything imports React.
import { register } from "node:module";

register("./one.mjs", import.meta.url);

const usage = `Usage:
  minidoc [live] [folder] [folders...]       serve the site, with the editor
  minidoc dev [folder] [folders...]          serve the site as the build draws it, with no editor
  minidoc build -o <out> [folder] [folders...]   write the site as plain files into <out>
With no folder, the folder is the one the command runs in.
A folder named live, dev or build is written ./live.`;

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const [first, ...rest] = process.argv.slice(2);
if (first === "--help" || first === "-h") {
  console.log(usage);
  process.exit(0);
}
const command = ["live", "dev", "build"].includes(first) ? first : "live";
const words = command === first ? rest : first === undefined ? [] : [first, ...rest];
await import("./dom.mjs");
if (command === "build") {
  // `-o <out>` or `--output <out>`, anywhere; every other word is a folder.
  let out;
  const folders = [];
  for (let at = 0; at < words.length; at++) {
    const word = words[at];
    if (word === "-o" || word === "--output") out = words[++at];
    else if (word.startsWith("--output=")) out = word.slice("--output=".length);
    else folders.push(word);
  }
  if (!out) fail(usage);
  if (folders.length === 0) folders.push(".");
  const { build } = await import("./build.mjs");
  try {
    await build(folders, out);
    console.log(`minidoc: ${folders.join(" ")} built in ${out}`);
  } catch (error) {
    fail(`minidoc: ${error?.message ?? error}`);
  }
} else {
  if (words.length === 0) words.push(".");
  const { serve } = await import("./serve.mjs");
  try {
    await serve(words, { mode: command });
  } catch (error) {
    fail(`minidoc: ${error?.message ?? error}`);
  }
}
