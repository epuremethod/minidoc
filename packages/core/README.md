# @minidoc/cli

A small documentation website generator. minidoc reads a folder of markdown
files, with no config. Each file is a page. `minidoc live` serves the site
and edits each page in place. `minidoc build` writes the site as plain
files, for any static host.

Documentation: [minidoc.dev](https://minidoc.dev).

## Install

```sh
curl -fsSL https://minidoc.dev/install.sh | sh
```

The installer puts minidoc in `~/.minidoc`, with its own Node when the
computer has no Node 22, and adds the command to the `PATH`. Then, in a
folder of markdown files:

```sh
minidoc
```

In a project, `npm install -D @minidoc/cli` and `npx minidoc` work too.

## Commands

```txt
minidoc [live] [folder] [folders...]           serve the site, with the editor
minidoc dev [folder] [folders...]              serve the site as the build draws it, with no editor
minidoc build -o <out> [folder] [folders...]   write the site as plain files into <out>
minidoc --help                                 print the usage
```

- `live` is the default command: `minidoc docs` is `minidoc live docs`.
- With no folder, the folder is the one the command runs in.
- The first folder is the site. Each other folder is in the site at its
  base name.
- A folder named `live`, `dev` or `build` is written `./live`.
- `dev` reloads the page when a file changes.
- `build` takes `-o <out>`, `--output <out>` or `--output=<out>`. It
  replaces `<out>` in one step: a refused build leaves `<out>` as it was.
- `live` and `dev` serve on `localhost`. The port is `PORT`, when it is
  set. Otherwise minidoc draws the port from the folder's path, so a
  folder keeps its address.

## The folder

- Each `.md` file, at any depth, is a page. minidoc skips `node_modules`
  and every name that starts with a dot.
- `guide/02-model.md` is the page `guide/model.html`. The number orders
  the menu and is not in the address.
- `index.md` is the home page. It comes first in its folder.
- A page's title is its first heading, else its file name.
- `index.html` is the template of the site. Without one, minidoc uses its
  own, and loads `styles.css` after its default style.
- `images/` holds the images of the pages.
- `components/*.jsx` are the site's components.
  `components/<name>.block.js` draws the site's own `::: <name>` block.
- minidoc does not follow a symbolic link.
- `live`, `dev` and `build` serve and copy only the files that the site
  uses: a page, the template or a stylesheet names them, or a page lists
  them under `assets`.

## Frontmatter

A page reads these keys of its frontmatter:

| Key | What it does |
| --- | --- |
| `nav` | The page's name in the menu. |
| `menu: false` | The menu and the pager skip the page. |
| `sections` | A glob, or a list of globs. Each file it names is a section of this page, and no page of its own. |
| `template` | The page's kind. An element of `index.html` with `data-template="<kind>"` stays only on pages of that kind. |
| `moved` | An old address, or a list: `docs.html` or `docs.html#carve`. An old link lands on this page. |
| `description` | The page's line in `llms.txt`, and its `<meta name="description">` in the default template. |
| `title` | The title of a section whose text opens with no heading. |

Any other key shows through the template: an element with
`data-front="<key>"` shows its value.

## The template

`index.html` is plain HTML. Its `<article>` holds the page, and must be
there.

- `data-component="<name>"` draws a component in the element: the site's
  own, or minidoc's `menu`, `contents`, `pager`, `editing`, `frontmatter`,
  `changelog` and `release`. A `<nav>` with no component is `menu`.
- `data-file` names the file a component reads.
- `<meta name="callout" content="risk Accepted risk">` adds a callout of
  the site. Its class is `callout--risk`: the site sets its `--tone` in CSS.
- `<meta name="code-pair" content="typescript TS">` names one language of
  a pair of code blocks. The reader sees one language at a time.

## Blocks

Every page can use the `:::` blocks of
[`@minidoc/blocks`](https://github.com/epuremethod/minidoc/tree/main/packages/blocks):
callouts, quotes, flows, plans, screens, sequences, state machines, models,
grids, cards, folds, frames and changelogs. Every block starts with `:::`.
A code fence only holds code. minidoc includes the blocks, so there is
nothing to set up.

## Live editing

`minidoc live` makes each page its own editor. A pen toggles reading and
editing. Each change is saved to its file. Other programs can change the
files at the same time, and the page follows them. A drawer shows the
page's frontmatter. A block's source opens in a side panel.
[`@minidoc/live`](https://github.com/epuremethod/minidoc/tree/main/packages/live)
draws the blocks in the editor. `@minidoc/cli` depends on it.

## For agents

`minidoc build` writes `llms.txt` into `<out>`: the site's title, then a
link to each page, with its `description` when it has one. A folder that
holds its own `llms.txt` keeps it.

This package ships minidoc's own documentation for agents:
`dist/llms.txt`, the index, and `dist/llms-full.txt`, the whole text. They
are also at [minidoc.dev/llms.txt](https://minidoc.dev/llms.txt) and
[minidoc.dev/llms-full.txt](https://minidoc.dev/llms-full.txt).

## Links

- [minidoc.dev](https://minidoc.dev): the documentation.
- [CHANGELOG.md](./CHANGELOG.md): the changes of each release.
- [`@minidoc/blocks`](https://github.com/epuremethod/minidoc/tree/main/packages/blocks):
  the `:::` blocks, as HTML.
- [`@minidoc/live`](https://github.com/epuremethod/minidoc/tree/main/packages/live):
  the blocks drawn in React.
