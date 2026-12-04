---
title: Write with style
slug: write-with-style
desc: "A file `styles.css` in the folder changes minidoc's plain style
  and the colours of the drawings. One file, no build step."
refs: [styles-css]
moved: [index.html#match-our-style, index.html#it-should-look-like-ours, index.html#formulas-not-values, index.html#hatch, index.html#a-base-config]
---

The docs have a first page of needs. Before they grow, Adèle wants them
to look like léa: a math notebook, not a plain page.

::: story
Adèle shows the site to a friend who teaches math. "It reads well," the
friend says, "but it looks like every other site. léa is for students.
Where is the notebook?" Adèle agrees. The app will look like a notebook,
and the docs should too.
:::

### The plain style

minidoc's default style is made for reading and writing on a screen: the
system's font, quiet colours, one blue for the links. This is the page of
needs, with no style of Adèle's:

![The page of needs in minidoc's plain style](images/guide-style-before.webp "The page of needs, with minidoc's default style")

### A file of rules

A file `styles.css` at the top of the folder changes the style. minidoc
loads it in every page, after its own style, so its rules win. Adèle
writes a notebook:

::: file ../../test/guide/04-write-with-style
docs/styles.css
:::

Save the file. In `minidoc live`, each open page takes the new style at
once. No build step runs.

### The variables

minidoc's style reads a few variables, such as `--page`, `--ink`,
`--accent` and `--sans`. One line in `:root` changes a colour or the
font on every page. The [API entry of `styles.css`](./api.html#styles-css)
lists them all.

The rules after `:root` are plain CSS: squared paper on the body, a sheet
with a hard shadow for the page, a highlighter under the headings, and a
sticker on the current page of the menu.

### The colours of the drawings

The drawings of [chapter 6](#a-drawing-not-a-paragraph) take their colours
from a theme of `@minidoc/blocks`. A colour of a drawing, such as `color
green`, is a hue of the theme's palette: `--hue-green`. Eight hues make
the palette: grey, red, orange, yellow, green, teal, blue and purple.
Adèle sets two of them now, so the drawings take léa's colours.

`light-dark()` gives one colour on a light page, and one on a dark page.

### The page

![The page of needs in léa's notebook style](images/guide-style-after.webp "The same page, with léa's styles.css")

::: story
The friend opens the site again. "Now it is léa," she says.
:::
