// The files of the site that live in other packages: llms.txt and
// llms-full.txt, which core/bin/llms.mjs writes, and the blocks' viewer and
// graphic theme. minidoc follows no symbolic link, so each is copied into
// content/ before `dev` and `build`. The copies are not tracked.
import { copyFile, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const docs = fileURLToPath(new URL("..", import.meta.url));
const copies = {
  "content/llms.txt": "../core/dist/llms.txt",
  "content/llms-full.txt": "../core/dist/llms-full.txt",
  "content/viewer.js": "../blocks/viewer.js",
  "content/themes/graphic.css": "../blocks/themes/graphic.css",
};

for (const [to, from] of Object.entries(copies)) {
  const target = join(docs, to);
  await mkdir(dirname(target), { recursive: true });
  await rm(target, { force: true });
  await copyFile(join(docs, from), target).catch((error) => console.error(`copies: ${from} is not copied: ${error.message}`));
}
