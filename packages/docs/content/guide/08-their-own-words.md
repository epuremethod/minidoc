---
title: Their own words
slug: their-own-words
desc: minidoc's components, a component of the site in `components/`, a
  callout of the site, and a block of the site that reads a file.
refs: [data-component, minidoc-components, components-jsx, meta-callout, block-js]
moved: [index.html#a-reference, index.html#a-list-var, index.html#a-value-var, index.html#your-own-transforms]
---

Adèle and Claudine each want a word that minidoc does not have. Adèle
wants to see, on every page, which words are still open. Claudine wants
the version of the app to come from the app, not from her typing.

::: story
On Wednesday, Adèle asks the same question three times: "What is still
open?" The answer is on six pages. Claudine has her own problem: she
typed "0.0.9" for the app, and the app says 0.1.0. She does not trust her
typing. She trusts the file.
:::

### minidoc's own components

An element of the template that names a component in `data-component`
shows what the component draws. minidoc has seven:

| Component | What it draws |
| --- | --- |
| `menu` | A link to each page. `<nav>` gets it when it names none. |
| `contents` | The `##` and `###` headings of the page, each a link. |
| `pager` | A link to the page before and to the page after. |
| `editing` | The pen of `minidoc live`. |
| `frontmatter` | The place of the frontmatter drawer. |
| `changelog` | Each release of a changelog, which `data-file` names. |
| `release` | The last release of a changelog, which `data-file` names. |

Adèle adds the contents at the right of the page:

```html
<aside class="on-this-page" data-component="contents"></aside>
```

A name that neither minidoc nor the folder has is refused: see
[`data-component`](./api.html#data-component).

### A component of the site

A file `components/<name>.jsx` adds the component `<name>`. It is a
React function. Its default export gets the page and the pages:

::: file ../../test/guide/08-their-own-words
docs/components/open.jsx
:::

- `page` is the current page: its `title`, its `href`, its `headings`,
  its `front` and its `sections`.
- `pages` is every page, in the order of the menu: its `title`, its
  `href` from the current page, its `nav` and its `front`. A page with
  `menu: false` is in it too.

The file needs no import: minidoc gives React. It needs no
`node_modules` either. A component that imports another package, such as
`yaml`, finds it in the `node_modules` of the site.

The frontmatter of each page says its state. An open page also says its
question:

::: file ../../test/guide/08-their-own-words
docs/words/04-try.md
:::

`minidoc build` draws the component once, as plain HTML.
`minidoc live` draws it again when a value changes: a state that Claudine
writes shows on every page. A component with the name of one of
minidoc's, such as `components/menu.jsx`, takes its place.

### A callout of the site

Adèle records her decisions in the pages. minidoc's callouts are notes,
open questions, proposals and a few more, but no decision. A `<meta>` of
the template adds one:

```html
<meta name="callout" content="decision Decision">
```

The first word is the name of the callout, and the rest is its label. A
page writes it as any callout. The overview now says what is settled:

::: file ../../test/guide/08-their-own-words
docs/index.md
:::

The callout takes the class `callout--decision`. Two rules at the end of
`styles.css` give it its colour, and the version its weight:

```css
.callout--decision {
  --tone: var(--hue-purple);
}

.version code {
  font-weight: 600;
}
```

The template now holds the open words, the contents and the callout:

::: file ../../test/guide/08-their-own-words
docs/index.html
:::

### A block of the site

Claudine wants the version of the app to come from its `package.json`. A
file `components/<name>.block.js` adds the block `::: <name>`. Its
default export gets the rest of the opening line, the text of the block,
and `read`. It returns HTML:

::: file ../../test/guide/08-their-own-words
docs/components/version.block.js
:::

`read` gives the text of a file by its path from the page, or `undefined`
when there is none. The file can be outside the folder. Here the code of
the app is in `app/`, beside `docs/`, and its `package.json` says:

::: file ../../test/guide/08-their-own-words
app/package.json
:::

The overview shows "lea-app 0.1.0". When the file changes, the page
changes. In `minidoc live`, a change of the file reloads the page.

A block that throws shows its error in its place, and the rest of the
page reads. A block of the site cannot take the name of a block or a
callout of minidoc, so this block is `version` and not `release`: see
[`components/<name>.block.js`](./api.html#block-js).

::: story
Adèle reads the list at the side of each page: "Needs: Which age does
léa teach first?" and "Try: Is a photo of paper a try?" She answers it the same day. Claudine reads the version from the
file, and stops typing it.
:::
