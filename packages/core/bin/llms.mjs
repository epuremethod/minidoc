// Build dist/llms.txt and dist/llms-full.txt from the docs site's folder:
// part of `pnpm build`, so `prepack` puts them in the package, and the site
// links to the same two files. `llms.md` is the text of llms.txt; the
// guide, the API and the blocks folders give its links, and their text
// makes llms-full.txt.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const content = here("../../docs/content/");
const dist = here("../dist/");

const blurb =
  "minidoc is a small documentation website generator from the épure toolset. " +
  "It reads a folder of markdown files, with no config: each file is a page. " +
  "`minidoc live` serves the site and edits each page in place; " +
  "`minidoc build -o <out>` writes it as plain files. This site is built with it.";

/** The markdown files of a folder of the site, in the order of their names: the frontmatter and the body of each. */
const filesOf = (dir) =>
  readdirSync(join(content, dir), { recursive: true })
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => {
      const text = readFileSync(join(content, dir, name), "utf8");
      const found = /^---\n([\s\S]*?)\n---\n?/.exec(text);
      return { front: found ? parse(found[1]) : {}, body: (found ? text.slice(found[0].length) : text).trim() };
    });

const guide = filesOf("guide");
const api = filesOf("api").filter((file) => file.front.name);
const blocks = filesOf("blocks");

const links = {
  guide: guide.map(({ front }) => `- [${front.title}](https://minidoc.dev/#${front.slug}): ${front.desc}`),
  api: api.map(({ front }) => `- [${front.name}](https://minidoc.dev/api.html#${front.slug}): ${front.summary}`),
  blocks: blocks.map(({ front }) => `- [${front.title}](https://minidoc.dev/blocks.html#${front.slug})`),
};
const llms = readFileSync(here("../llms.md"), "utf8")
  .trimEnd()
  .replace(/\{\{(blurb|guide|api|blocks)\}\}/g, (_, name) => (name === "blurb" ? blurb : links[name].join("\n")));

const full = [
  "# minidoc — full documentation",
  `> ${blurb}`,
  "# Guide",
  guide.map(({ front, body }) => `## ${front.title}\n\n${body}`).join("\n\n"),
  "# API",
  api.map(({ front, body }) => `## ${front.name}\n\n${front.summary}\n\n${body}`).join("\n\n"),
  "# Blocks",
  blocks.map(({ front, body }) => `## ${front.title}\n\n${body}`).join("\n\n"),
].join("\n\n");

mkdirSync(dist, { recursive: true });
writeFileSync(join(dist, "llms.txt"), llms);
writeFileSync(join(dist, "llms-full.txt"), `${full}\n`);
