---
name: used files
slug: used-files
kind: rule
summary: minidoc serves and copies a file that is not a page only when the site uses it.
moved: [api.html#copy, api.html#copied-files]
---
```txt
docs/images/cat.png      → <out>/images/cat.png       (needs.md shows it)
docs/fonts/serif.woff2   → <out>/fonts/serif.woff2    (styles.css names it)
docs/data/scores.json    → <out>/data/scores.json     (under assets)
docs/notes/draft.txt     (not used: not served, not copied)
```

#### Behavior

- A file that is not a page is used when one of these names it, by a
  path inside the folders:
  - a markdown file: a link, an image, a page of a `::: frame`, or `src`,
    `href`, `srcset` or `poster` in its HTML;
  - the template [`index.html`](#index-html), or an HTML file that a
    component or a block reads into a page: `href`, `src`, `srcset` or
    `poster`;
  - a stylesheet of the site, in `url(...)` or `@import`. `styles.css` is
    a stylesheet of the site, and so is each stylesheet that a used file
    names;
  - [`assets`](#assets) in the frontmatter of a page.
- A path in a code block or a code span names no file.
- A link and the paths of `assets` lead from the page. An image leads
  from the folder, as the page draws it.
- `llms.txt`, `robots.txt`, `favicon.ico` and `CNAME` at the root are
  used when the folder holds them.
- `minidoc live` and `minidoc dev` serve the used files, as they are.
  Any other file gets a 404: `<path> is not used by a page of the site`.
  A file is served as soon as a page names it. A pasted image is served
  at once.
- `minidoc build` copies each used file to its path in `<out>`. A file
  of a second folder goes under the folder's name.
- The build does not copy the `.md` files, the template `index.html`, or
  the files of `components/`, even when a page names them.
- A file that a block or a component reads as it draws is not used: the
  page holds what it drew.
- A [skipped name](#skipped-names) and a
  [symbolic link](#symbolic-links) are never served or copied, even when
  a page names them.

Guide: [Shipped to the team](./index.html#shipped-to-the-team).
