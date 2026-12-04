---
name: pages
slug: pages
kind: rule
summary: Each markdown file of the folder, at any depth, is a page.
moved: [api.html#dirs]
---
```txt
docs/
  index.md            → index.html
  01-install.md       → install.html
  guide/02-model.md   → guide/model.html
  notes.txt           (no page)
```

#### Behavior

- Each `.md` file, at any depth, is a page.
- A file that [`sections`](#sections) names is a section of that page, and
  no page of its own.
- minidoc skips `node_modules` and each name that starts with a dot: see
  [skipped names](#skipped-names).
- The pages are in the order of their paths. A digit comes before a
  letter. [`index.md`](#index-md) comes first in its folder.
- The menu, the pager, the `pages` of a component and `llms.txt` take
  this order.
- A page's title is its first heading outside a code block. With no
  heading, the title is the file name, with no `.md`.
- A file that is not markdown is no page.
- A folder with no markdown file is refused:
  `the folder holds no markdown file`.

#### Example

```md
# Install

Run `npm install -D @minidoc/cli`.
```

This file, `01-install.md`, is the page `install.html`, with the title
"Install".

Guide: [One file per word](./index.html#one-file-per-word).
