// `::: shot <folder> [<folder>…]`: the page that an example folder of the
// guide gives, drawn as a screenshot, as the plates of the blocks draw
// theirs. The folders are paths from the page, to `test/guide/`. A second
// folder is in the site at its base name, as minidoc puts it.
//
// Each line of the body is a page of the menu, in order, by its path in
// the site. A star marks the page that the shot shows. An indented line
// under a page is one of its sections:
//
//   ::: shot ../../test/guide/08-one-page-many-files/docs
//   index.md
//   * changes.md
//     changes/01-minidoc.md
//     changes/02-tilia.md
//   :::
//
// The shot reads the real files, so it shows what the guide's test builds.
// When the first folder holds an `index.html`, the `<section>` of its
// `<article>` is the frame of each section, with `data-front` and `<slot>`.

import { parse } from "yaml";
import { read as nodesOf, render } from "@minidoc/blocks/src/index.js";

const escape = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** The frontmatter of a markdown file, and its text. */
function split(text) {
  const found = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!found) return { front: {}, body: text };
  return { front: parse(found[1]) ?? {}, body: text.slice(found[0].length) };
}

/** A path with no number before each name: `packages/01-tilia.md` is `packages/tilia.md`. */
const unnumbered = (path) => path.split("/").map((name) => name.replace(/^\d+-/, "")).join("/");

/** The address of a page: `index.md` is the folder, any other `.md` its `.html`. */
const addressOf = (path) => unnumbered(path).replace(/(^|\/)index\.md$/, "$1").replace(/\.md$/, ".html");

/** The name of a page in the menu: `nav`, `title`, its first heading, or its file's name. */
function titleOf(front, body, path) {
  const heading = /^#{1,6}[ \t]+(.+?)[ \t]*#*$/m.exec(body);
  return front.nav ?? front.title ?? heading?.[1] ?? unnumbered(path).split("/").pop().replace(/\.md$/, "");
}

/** The HTML of a markdown text, with its todos drawn as boxes. */
const htmlOf = (text) =>
  render(nodesOf(text, {}), {}).replace(
    /<li>\[( |x)\] /g,
    (_, mark) => `<li class="shot__todo"><span class="shot__box${mark === "x" ? " shot__box--done" : ""}" aria-hidden="true"></span>`,
  );

/** The frame of a section, from the folder's template: its `<section>` in `<article>`. */
function frameOf(template) {
  const article = template && /<article[^>]*>([\s\S]*?)<\/article>/.exec(template);
  const section = article && /<section[\s\S]*<\/section>/.exec(article[1]);
  return section?.[0];
}

/** A section drawn in its frame, or under its title when there is no frame. */
function sectionOf(frame, front, body, path) {
  const html = htmlOf(body);
  if (!frame) return `<section><h2>${escape(titleOf(front, body, path))}</h2>${html}</section>`;
  const fronted = frame.replace(
    /<(\w+)([^>]*?)\sdata-front="([^"]+)"([^>]*)>([^<]*)<\/\1>/g,
    (_, tag, before, key, after, fallback) => `<${tag}${before}${after}>${escape(front[key] ?? fallback)}</${tag}>`,
  );
  return fronted.includes("<slot></slot>") ? fronted.replace("<slot></slot>", html) : fronted.replace(/<\/section>$/, `${html}</section>`);
}

export default (info, body, { read }) => {
  const folders = info.trim().split(/\s+/).filter(Boolean);
  if (folders.length === 0) throw new Error("shot: name the folder of the example");

  /** The path of a file of the site, from the page: a second folder is at its base name. */
  const fullOf = (path) => {
    const other = folders.slice(1).find((folder) => path.startsWith(`${folder.split("/").pop()}/`));
    return other ? `${other}/${path.slice(other.split("/").pop().length + 1)}` : `${folders[0]}/${path}`;
  };

  const pages = [];
  for (const line of body.split("\n")) {
    if (line.trim() === "") continue;
    const path = line.trim().replace(/^\*\s*/, "");
    if (/^\s/.test(line)) {
      if (pages.length === 0) throw new Error(`shot: the section ${path} has no page above it`);
      pages.at(-1).sections.push(path);
    } else pages.push({ path, shown: line.startsWith("*"), sections: [] });
  }
  if (pages.length === 0) throw new Error("shot: name a page on each line of the block");
  const shown = pages.find((page) => page.shown) ?? pages[0];

  // Every file is asked for before any is missed: minidoc learns the files
  // that a block reads as the block asks, and draws the page again.
  const paths = pages.flatMap((page) => [page.path, ...page.sections]);
  const texts = new Map(paths.map((path) => [path, read(fullOf(path))]));
  const template = shown.sections.length > 0 ? read(`${folders[0]}/index.html`) : undefined;
  const missing = paths.find((path) => texts.get(path) === undefined);
  if (missing) throw new Error(`shot: ${fullOf(missing)} leads to no file`);
  const fileOf = (path) => texts.get(path);

  const menu = pages
    .map((page) => {
      const { front, body: text } = split(fileOf(page.path));
      const current = page === shown ? ' class="shot__current"' : "";
      return `<li${current}>${escape(titleOf(front, text, page.path))}</li>`;
    })
    .join("");

  const { body: text } = split(fileOf(shown.path));
  const frame = frameOf(template);
  const sections = shown.sections
    .map((path) => {
      const { front, body: part } = split(fileOf(path));
      return sectionOf(frame, front, part, path);
    })
    .join("\n");

  return `<figure class="shot shot--site" data-blocks-theme="soft">
<div class="shot__bar" aria-hidden="true"><i></i><i></i><i></i><span class="shot__address">localhost:20173/${escape(addressOf(shown.path))}</span></div>
<div class="shot__site"><nav class="shot__menu"><ul>${menu}</ul></nav><div class="shot__page">
${htmlOf(text)}
${sections}
</div><span class="shot__pen" aria-hidden="true">✎</span></div>
</figure>`;
};
