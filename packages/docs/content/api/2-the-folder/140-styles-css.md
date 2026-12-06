---
name: styles.css
slug: styles-css
kind: file
summary: The site's changes to minidoc's default style.
---
```css
:root { --measure: 60rem; }
.callout--risk { --tone: var(--hue-orange); }
```

#### Behavior

- With minidoc's default template, each page links `styles.css` last in
  its head, after minidoc's style. Its rules win.
- A page in a sub-folder links `../styles.css`.
- minidoc's style reads these variables, in `:root`: `--page`, `--ink`,
  `--muted`, `--faint`, `--rule`, `--wash`, `--accent`, `--select`,
  `--sans`, `--mono`, `--size`, `--leading` and `--measure`.
- The colours of a code block are `--code-keyword`, `--code-string`,
  `--code-number`, `--code-function`, `--code-name` and `--code-comment`.
- The style sets other values for the colours in dark mode, under
  `@media (prefers-color-scheme: dark)`. To change a colour in dark mode
  too, set it under that rule as well.
- A link or a code span in a table cell does not wrap. A list of
  identifiers wraps between them, not at a hyphen.
- A table wider than the article scrolls in its own box. The page does not
  scroll sideways. A narrow table takes the width of its text.
- With an [`index.html`](#index-html) of the folder, minidoc does not
  add `styles.css`. The template links the stylesheets it wants.
- The build copies `styles.css` to `<out>`, and each file that it names
  in `url(...)` or `@import`, such as a font.
- In `minidoc live` and `minidoc dev`, a new, changed or removed
  `styles.css` reloads every open page.

Guide: [Write with style](./index.html#write-with-style).
