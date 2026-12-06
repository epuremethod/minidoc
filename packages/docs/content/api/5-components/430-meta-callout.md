---
name: '<meta name="callout">'
slug: meta-callout
kind: meta tag
summary: A tag in the template's head that adds a callout of the site, with its label.
---
```html
<meta name="callout" content="risk Accepted risk">
```

#### Behavior

- `content` is the callout's name, then its label. With no label, the
  label is the name.
- Each `<meta name="callout">` adds one callout.
- A page writes the callout as a block: `::: risk`, its text, then `:::`.
- The callout's element has the classes `callout callout--risk`, with
  the label in `.callout__label`.
- The callout draws in `--blocks-ink`. The site gives it a colour in its
  CSS: `.callout--risk { --tone: var(--hue-orange); }`.
- As every callout, it can name an author and a date:
  `::: risk "Ada Lovelace" 2026-11-12`.
- It works in the pages and in the sections.
- A name that is a block of minidoc is refused:
  `index.html names the callout "states", which is a block of minidoc`.
- minidoc's default template names no callout. Add the tag to an
  [`index.html`](#index-html) of the folder.

#### Example

```md
::: risk
Anyone with the link can read this page.
:::
```

Guide: [Add what is missing](./index.html#add-what-is-missing).
