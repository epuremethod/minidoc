---
title: Add what is missing
slug: add-what-is-missing
desc: A small file in the folder adds what minidoc does not have. Adèle
  gets a list of the open questions on every page and a box for her
  decisions. Claudine gets a version that the page reads from the app.
refs: [data-component, minidoc-components, components-jsx, meta-callout, block-js]
moved: [index.html#their-own-words, index.html#a-reference, index.html#a-list-var, index.html#a-value-var, index.html#your-own-transforms]
---

Adèle and Claudine each miss something that minidoc does not have. They
add it themselves, each with a small file in the folder.

::: story
On Wednesday, Adèle asks the same question three times: "What is still
open?" The answer is on six pages. Claudine has her own problem: she
typed "0.0.9" for the app, but the app says 0.1.0.
:::

### A list on every page

Adèle wants to see the open questions on every page, at the side.

Each page already tells its state and its question, in its frontmatter:

::: file ../../test/guide/08-add-what-is-missing
docs/words/04-try.md
:::

A part of the page that a small program draws is a component. minidoc
has a few of its own, such as the menu and the pen. A list of the open
questions is not one of them, so Claudine writes it. It is a file in
`components/`:

::: file ../../test/guide/08-add-what-is-missing
docs/components/open.jsx
:::

It takes every page, and keeps the ones whose `state` is `open`. Then
one line of the template puts the list at the side of every page. The
file's name, `open`, is the name in `data-component`:

```html
<aside class="open" data-component="open"></aside>
```

minidoc's own component `contents` goes in the same way. It lists the
headings of the page:

```html
<aside class="on-this-page" data-component="contents"></aside>
```

When Claudine changes a state, the list changes on every page.

![léa's home page, with the open questions on a yellow note at the right](images/guide-own-home.webp "The home page: the open questions on a note at the right, and the headings of the page under it")

The third column and the yellow note come from `styles.css`:

::: file ../../test/guide/08-add-what-is-missing
docs/styles.css
:::

### A box for decisions

Adèle writes her decisions in the pages. minidoc has boxes for notes,
questions and proposals, but none for a decision. One line in the head
of the template adds it:

```html
<meta name="callout" content="decision Decision">
```

`decision` is the word that she writes after `:::`, and `Decision` is
the label that the box shows. The home page now says what is settled:

::: file ../../test/guide/08-add-what-is-missing
docs/index.md
:::

A rule at the end of `styles.css` makes the box a purple stamp:

```css
.callout--decision {
  --tone: var(--hue-purple);
  background: #f1e6ff;
  border: 3px solid var(--ink);
  border-radius: 12px;
  box-shadow: 4px 4px 0 var(--ink);
}
```

![A decision in a purple box with a thick edge](images/guide-own-decision.webp "A decision of Adèle's: a teacher reviews each proof")

The template now holds the list, the headings and the new box:

::: file ../../test/guide/08-add-what-is-missing
docs/index.html
:::

### The version, read from the app

Claudine does not want to type the version of the app. She wants the
page to read it from the app's own file, `app/package.json`:

::: file ../../test/guide/08-add-what-is-missing
app/package.json
:::

She writes `::: version` in the home page. minidoc does not know this
box, so a file of the folder draws it: `components/version.block.js`.
It gets `read`, which gives the text of a file, and returns HTML:

::: file ../../test/guide/08-add-what-is-missing
docs/components/version.block.js
:::

The home page shows the version that the app says, and `styles.css`
makes it a badge:

![The version of the app, lea-app 0.1.0, in a dark badge under the title](images/guide-own-version.webp "The version, read from app/package.json")

When the app's file changes, the page changes too. If the program has a
mistake, the box shows the error, and the rest of the page stays.

::: story
Adèle reads the list at the side of each page: "Needs: Which age does
léa teach first?" and "Try: Is a photo of paper a try?" She answers them
the same day. Claudine stops typing the version.
:::
