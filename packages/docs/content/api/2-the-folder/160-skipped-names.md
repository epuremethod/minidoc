---
name: skipped names
slug: skipped-names
kind: rule
summary: minidoc does not read node_modules, nor a name that starts with a dot.
---
```txt
docs/.env              (skipped)
docs/.maia/notes.md    (skipped)
docs/node_modules/     (skipped)
```

#### Behavior

- minidoc does not read a file or a folder whose name starts with a dot,
  at any depth.
- minidoc does not read `node_modules`, at any depth.
- A skipped file is no page and no section. The build does not copy it.
- `minidoc live` and `minidoc dev` do not serve a name that starts with
  a dot, even when a page names it. An address with such a part, such as
  `/.env` or `/.git/config`, gets a 404.
- When the output folder of `minidoc build` is inside the folder, the
  build skips it.
- A second folder whose base name starts with a dot, or is
  `node_modules` or `__minidoc`, is refused:
  `the folder <folder> cannot take the name <name>/ in the site`.

Guide: [Two folders, one site](./index.html#two-folders-one-site).
