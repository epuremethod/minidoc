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
- With an [`index.html`](#index-html) of the folder, minidoc does not
  add `styles.css`. The template links the stylesheets it wants.
- The build copies `styles.css` to `<out>`, and each file that it names
  in `url(...)` or `@import`, such as a font.
- In `minidoc live` and `minidoc dev`, a new, changed or removed
  `styles.css` reloads every open page.

Guide: [Write with style](./index.html#write-with-style).
