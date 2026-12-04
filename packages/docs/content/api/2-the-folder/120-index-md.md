---
name: index.md
slug: index-md
kind: file
summary: The home page of the site, or of its folder.
---
```txt
docs/index.md         → index.html
docs/guide/index.md   → guide/index.html
```

#### Behavior

- `index.md` is a page, written to `index.html`.
- It comes first in its folder, before the numbered files.
- `minidoc live` and `minidoc dev` show `index.md` at `/`.
- With no `index.md`, `/` leads to the first page, and the build writes
  no `index.html`.
- When the template has no `<title>`, the title of `index.md` names the
  site in [`llms.txt`](#llms-txt).
- The page `index.md` and the template [`index.html`](#index-html) are two
  files. The build writes the page, and does not copy the template.

#### Example

```md
---
nav: Home
description: Reactive objects for TypeScript and ReScript.
---
# tilia
```

Guide: [One file per word](./index.html#one-file-per-word).
