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
- The two texts merge block by block. A block that one side changed takes
  that side's text. In a block that both sides changed, the words merge.
  When the two changes touch the same words, the person's block stays.
- A block stays the same block when it keeps at least half of its words.
  Else the merge takes it as a new block.
- The frontmatter merges key by key. On a key that both sides changed, the
  person's value stays.
- minidoc writes an edited block in the editor's spelling: `_word_` for
  `*word*`. Each other block keeps its bytes.
- A drawer shows the frontmatter of a file. A block's source opens in a
  side panel.
- The side panel is 28rem wide. Its grip moves it, and its left edge
  changes its width. A double click on the grip puts it back at the right.
- The browser keeps the place and the width of the panel for the site,
  after a reload too.
- The panel grows with the source, up to the height of the window. A
  longer source scrolls in the panel.
- In a window narrower than 900px, the panel is at the bottom, at full
  width, with no grip.
- While the page is read, the panel does not show.
- While the page is edited, a caret in a link shows the link's card in the
  side panel: its address, and the buttons Open, Edit and Remove.
- Open on a link to a heading of the page scrolls to the heading. Open on
  another page of the site waits until each file of the page is saved,
  then opens that page in the same tab. Open on another site opens a new
  tab.
- While the page is read, a link shows no card. A click follows the link.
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

The installer runs on macOS and Linux. It puts minidoc in `~/.minidoc`,
and adds `~/.minidoc/bin` to the `PATH` of the shell, once. With no Node
22 or later on the computer, it downloads Node into `~/.minidoc/node`, and
checks its checksum. The same line again installs the last version.

A project that keeps its tools in `package.json` runs
`npm install -D @minidoc/cli`, then `npx minidoc`.

Guide: [The first need](./index.html#the-first-need).
