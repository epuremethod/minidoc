---
slug: blocks
nav: The package
title: The package
fixture: ""
---
`@minidoc/blocks` gives every minidoc site the same `:::` blocks:
callouts, quotes, flows, plans, screen mockups, sequences, state machines,
database models, grids of records, cards and folds. Every page of a
minidoc site can use them all: `@minidoc/cli` includes the package. Every
block starts with `:::`, drawings included: a code fence only holds code.

minidoc links `blocks.css` and the `soft` theme in each page. It sets
`data-blocks-theme="soft"` on the `html` element when the template names no
theme. A template that names `graphic` and links that theme gets it.

A site that is not built with minidoc uses the package's transform:
markdown in, HTML out.

```sh
npm install @minidoc/blocks
```

```js
import { blocks } from "@minidoc/blocks"

const html = blocks({})(markdown)
```

That site copies `blocks.css` and one theme from the package, and sets the
theme on its `html` element: `<html data-blocks-theme="soft">`.

A drawing can open full screen. minidoc loads the package's `viewer.js` in
each page that has no editor. A site that is not built with minidoc copies
`viewer.js` from the package, and loads it once in its layout:

```html
<script src="./viewer.js" defer></script>
```

A click on a sequence, a state machine or a database model then shows it
full screen. ‹ and › or the arrow keys step through every drawing of the
page. A click on the drawing, or Escape, closes it. `data-select` on the
script tag names other blocks to open, as a CSS selector:
`data-select=".states, .model, .chart"`. The viewer brings its own styles,
in the colours of the blocks theme.

An app that shows blocks in React, such as an editor, uses
`@minidoc/live`, a package of its own. It reads a block's source, keeping
minidoc's reason when it refuses it, draws the block exactly as a static
page does, and gives a pane that holds the source, with the reason above
it when minidoc refuses it. Each change redraws the block in the page, and a drawing whose source
is refused keeps its last good form. The pane colours the source of a
`states`, `model` or `sequence` block: its symbols bold, its names plain,
and a colour or a tenant in the hue it gives. The app loads `blocks.css`, a
theme and `@minidoc/live/live.css`.

Each plate below is a scenario of the package. The **markdown** is what an
author writes. The **nodes** are what the package reads in it: a middle
language between the markdown and the HTML, which a live editor can redraw
one block at a time. The **page** is what a reader sees. The switch at the
top of this page changes the theme of every page drawn here, and nothing
else.

The plates are built from the fixtures in `blocks/test/` when the site is
built. A plate whose nodes are not the ones its fixture expects says so.
