---
title: Make it a website
slug: make-it-a-website
desc: "A file `index.html` in the folder replaces the template: a header
  on every page, and a value of the frontmatter with `data-front`."
refs: [index-html, data-front, description, other-keys]
moved: [index.html#the-layers, index.html#nested-vars, index.html#under-the-hood]
---

The page looks like léa. Adèle wants the docs to work like a website:
léa's name at the top of every page, and the state of the page beside it.

::: story
Claudine marks a page "open" when a question on it waits for Adèle, and
"settled" when Adèle has decided. The word sits in the frontmatter, and
the page does not show it. Adèle wants to see it at the top of each page,
in pink.
:::

### A template of her own

A file `index.html` at the top of the folder replaces the template.
Adèle starts from a copy of minidoc's own,
`node_modules/@minidoc/cli/src/template.html`, and adds a header:

::: file ../../test/guide/05-make-it-a-website
docs/index.html
:::

The template is plain HTML. `<article>` holds the page, and `<nav>` gets
the menu. `<title>` names the site: each page puts its own title first,
"Needs — léa docs". A link is written from the folder, as
`./styles.css`, and minidoc writes `../styles.css` on a page in a
sub-folder. The [API entry of `index.html`](./api.html#index-html) gives
the rules.

With its own `index.html`, the folder links its own stylesheets: keep the
line of `__minidoc/minidoc.css` to keep minidoc's style, and link
`styles.css` after it.

### The header's style

The header spans the two columns of minidoc's layout: the menu and the
page. Adèle adds a few rules at the end of `styles.css`:

```css
/* The header spans the two columns: the menu and the page. */
.top {
  grid-column: 1 / -1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2.5rem;
  padding: .5rem 1.4rem;
  background: var(--ink);
  color: #ffffff;
  border-radius: 16px;
}

.brand {
  color: #ffe94d;
  font-size: 1.7rem;
  font-weight: 800;
  text-decoration: none;
}

.state span {
  padding: .15rem .8rem;
  background: var(--accent);
  border-radius: 999px;
}
```

### A value of the frontmatter

`data-front="state"` shows the value of `state` in the frontmatter of the
page. A page with no value keeps what the template wrote: "draft".
Claudine writes the state of the page of needs:

::: file ../../test/guide/05-make-it-a-website
docs/needs.md
:::

On a `<meta>`, `data-front` fills `content`: `description` becomes the
description of the page, for a search engine and for a link preview. A
page with no value loses the tag.

minidoc reads a few keys of the frontmatter itself, such as `nav` and
`menu`. Every other key, such as `state`, is the page's own.

![The page of needs, with léa's header and its state](images/guide-website.webp "The page of needs: the header shows léa and the state of the page")

::: story
Adèle sees "open", in pink, at the top of the needs. She knows that
Claudine waits for her there.
:::
