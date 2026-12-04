---
title: The first need
slug: the-first-need
desc: One markdown file is a site of one page. Install minidoc and serve
  the folder with `minidoc live`.
refs: [minidoc-live, port, pages]
moved: [index.html#a-report-in-the-terminal, index.html#one-page, index.html#the-layout, index.html#the-config, index.html#the-build-script, index.html#what-happened]
---

Claudine writes the first needs of léa. Adèle wants to read them, not
scroll them.

::: story
On Monday morning, Adèle says: "léa helps a student learn math. What
does the student need?" Claudine asks two questions and writes the
answers in `docs/needs.md`. Adèle opens the file in her terminal. The
table wraps over three lines. She scrolls up, then down again, and loses
her place.
:::

### The file

Make a folder `docs/` in your repository. Put this file in it,
`docs/needs.md`:

::: file ../../test/guide/02-the-first-need
docs/needs.md
:::

It is plain markdown. Claudine writes no frontmatter and no HTML. She
does not know that a site will show the file, and she does not need to.

### One command

Install minidoc with one line. With no Node on the computer, the
installer brings its own:

```sh
curl -fsSL https://minidoc.dev/install.sh | sh
```

You can read [the installer](install.sh) before you run it.

Then go to the folder, and type `minidoc`:

```sh
cd docs
minidoc
```

minidoc serves the folder it runs in, and prints the address of the
site:

```txt
[minidoc] serving . at http://localhost:20173/
```

A project that keeps its tools in `package.json` installs minidoc there
instead: `npm install -D @minidoc/cli`, then `npx minidoc docs`.

### One page

Open the address. The browser shows the page `needs.html`:

- The title of the page is its first heading, "Needs". A file with no
  heading takes the name of the file.
- The table is a table, with its header.
- A menu lists the pages of the site. It has one link.
- A pen shows at the corner of the page. The [next chapter](#a-word-back)
  uses it.

::: shot ../../test/guide/02-the-first-need/docs
needs.md
:::

The folder has no home page, so the address `/` sends the browser to the
first page. [Chapter 7](#one-file-per-word) adds a home page.

### The port

minidoc draws the port from the path of the folder. The same folder
keeps the same address after a restart, so you can bookmark it. To choose
the port, set `PORT`:

```sh
PORT=4000 minidoc
```

minidoc answers only on this computer. The [port](./api.html#port) entry
gives the details.

::: story
Adèle reads the needs from top to bottom. Two questions, three needs. It
takes one minute.
:::
