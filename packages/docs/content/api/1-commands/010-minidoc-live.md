---
name: minidoc live
slug: minidoc-live
kind: command
summary: Serves the folder as a site, and makes each page the editor of its own file.
moved: [api.html#dev]
---
```sh
minidoc [live] [folder] [folders...]
```

#### Behavior

- `live` is the default command: `minidoc docs` is `minidoc live docs`.
- With no folder, the folder is the one the command runs in: `minidoc`
  is `minidoc live .`.
- `minidoc --help` prints the usage.
- A folder named `live`, `dev` or `build` is written `./live`.
- The first folder is the site. Each other folder is in the site at its
  base name: `minidoc live docs ../agent/operations` serves the files of
  `operations` under `operations/`.
- minidoc serves on `localhost`, at the port of [`PORT`](#port), and
  prints `[minidoc] serving <folders> at http://localhost:<port>/`.
- Each page is its own editor. A pen toggles reading and editing. The
  browser keeps the choice for the site.
- minidoc saves an edit to its file 300 ms after the last key.
- Another program can change a file at the same time. The open page takes
  the new text, and keeps what the person typed.
- A drawer shows the frontmatter of a file. A block's source opens in a
  side panel.
- A pasted image goes into `images/`, named after the file it is pasted in:
  `images/notes-1.png` for `notes.md`, then the next free number.
- A new name for an image, in its panel, moves the file and changes every
  page that links it.
- A change of `index.html`, `styles.css`, a file of `components/`, or a
  file that a block or a component reads reloads every open page.
- `/` is `index.md`. With no `index.md`, `/` leads to the first page.
- Each file that the site uses is served as it is: see
  [used files](#used-files). Any other file answers `404`. A path outside
  the folders answers `403`: `outside the folders of the site`.
- When the folder is refused, each page answers the reason:
  `docs: the folder holds no markdown file`.
- When `components/` does not build, minidoc keeps the last good build.
  Each page answers `components/ does not build:` and the error, until the
  files build again.
- When it cannot start, minidoc prints `minidoc: ` and the reason, and
  stops with the exit code 1. With no folder, it prints the usage.

#### Several folders

minidoc refuses a second folder when:

- it is inside another folder of the site, or holds one:
  `the folder <folder> is inside another folder of the site, or holds one`.
- two folders have one base name:
  `two folders take the name <name>/ in the site`.
- its base name starts with a dot, or is `node_modules` or `__minidoc`:
  `the folder <folder> cannot take the name <name>/ in the site`.
- the first folder holds a file or a folder of that name:
  `the folder <folder> takes the name <name>/, which <first> holds already`.

`minidoc dev` and `minidoc build` take the folders in the same way.

#### Example

```sh
curl -fsSL https://minidoc.dev/install.sh | sh
cd docs
minidoc
```

The installer puts minidoc in `~/.minidoc`, with its own Node when the
computer has none, and adds `~/.minidoc/bin` to the `PATH`. A project
that keeps its tools in `package.json` runs `npm install -D @minidoc/cli`,
then `npx minidoc`.

Guide: [The first need](./index.html#the-first-need).
