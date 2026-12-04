---
title: Shipped to the team
slug: shipped-to-the-team
desc: "`minidoc build -o <out>` writes the site as plain files for any
  static host. `moved` makes an old link land. `llms.txt` lists the pages
  for the agent that builds léa."
refs: [minidoc-build, used-files, moved, description, llms-txt, minidoc-files]
---

The docs of léa are ready for the team. Adèle wants them on the web,
where the team reads them. And the code of léa starts next week: the
agent that writes it must find the spec.

::: story
A teacher checks the math of the exercises, and two developers will
build the app. They have no Node on their phones. They want an address.
Some of them keep a link to the page of the word "try", from last week.
But "try" is a keyword of ReScript, the language of léa, so Claudine
renamed the word "attempt". And next Monday, a new agent starts the code
from nothing: it does not know this week.
:::

### Plain files

`minidoc build` writes the site as plain files:

```sh
minidoc build -o site docs
```

`site/` holds:

- an HTML file for each page, at its address;
- each file that the site uses, at its place: `styles.css`, the images
  that a page shows, the fonts of a stylesheet, a file that a page links;
- minidoc's stylesheets and the viewer of the drawings, in `__minidoc/`;
- `llms.txt`.

A page of the build has no editor, no React and no socket. It is plain
HTML, with its stylesheets and a few small scripts: one of them opens a
drawing full screen. The build copies no markdown file, no `index.html`
and no file of `components/`. A file that no page uses stays on the
computer, as it does with `minidoc`. Any static host serves `site/`: a
bucket, GitHub Pages, a server of the team.
[`minidoc build`](./api.html#minidoc-build) and
[the used files](./api.html#used-files) give the details.

### An old link lands

The word "try" was the page `words/try.html`. Claudine renamed its file
`words/04-attempt.md`, so the page is now `words/attempt.html`, and the
team's links lead nowhere. `moved` in the frontmatter names the old
address of a page, from the folder:

::: file ../../test/guide/13-shipped-to-the-team
docs/words/04-attempt.md
:::

The build writes a small page `words/try.html`, which leads to
`words/attempt.html`. `minidoc live` serves the same small page. `moved`
takes one old address or a list. An old address can also name a place in
a page, such as `needs.html#open-questions`. [`moved`](./api.html#moved)
gives the rules.

### For the next agent

The build writes `llms.txt`: the title of the site, then a link to each
page, with its `description`:

```txt
# léa

- [Overview](index.html): léa, an app to learn math. Its needs, its words and its decisions.
- [Needs](needs.html): What a student needs from léa, and the open questions.
- [Attempt](words/attempt.html): One answer of a student to an exercise, with its ink.
```

The title is the `<title>` of the template, else the title of the home
page, else the name of the folder. Each page has its line, in the order
of the menu, with its `nav` or its title. A page with `menu: false` is in
the list too. A folder that holds its own `llms.txt` keeps it: the build
writes none.

Claudine writes a `description` for each page:

::: file ../../test/guide/13-shipped-to-the-team
docs/index.md
docs/needs.md
:::

::: story
Next Monday, the agent that builds léa starts its first session. It
reads `llms.txt` first: one line for each page, each with what it holds.
It opens the needs, then the words, then the decisions. It writes the
type of an attempt, with the word of the docs. Adèle reads the code, and
finds her own words in it.
:::
