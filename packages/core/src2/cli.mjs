#!/usr/bin/env node
// `minidoc <folder>`: serve each markdown file of the folder as a page,
// with the editor. The croquis of the next minidoc.
//
// One React and one tilia serve the server and the editor, which is linked
// from ../editor with node_modules of its own: the hook resolves each shared
// package from this package, before anything imports React.
import { register } from "node:module";

register("./one.mjs", import.meta.url);

const usage = "Usage: minidoc <folder>, or minidoc build <folder> <out>";
const [first, ...rest] = process.argv.slice(2);
if (!first) {
  console.error(usage);
  process.exit(1);
}
await import("./dom.mjs");
if (first === "build") {
  // `minidoc build <folder> <out>`: the site as plain files.
  const [folder, out] = rest;
  if (!folder || !out) {
    console.error(usage);
    process.exit(1);
  }
  const { build } = await import("./build.mjs");
  try {
    await build(folder, out);
    console.log(`minidoc: ${folder} built in ${out}`);
  } catch (error) {
    console.error(`minidoc: ${error?.message ?? error}`);
    process.exit(1);
  }
} else {
  const { serve } = await import("./serve.mjs");
  await serve(first);
}
