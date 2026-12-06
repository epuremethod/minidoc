---
name: menu
slug: menu
kind: frontmatter key
summary: With menu false, the menu and the pager skip the page.
---
```yaml
---
menu: false
---
```

#### Behavior

- Only the value `false` has an effect. `menu: "false"`, a text, does not.
- The [`menu`](#minidoc-components) has no link to the page.
- The pager steps over the page.
- The page itself shows no pager: it has no place in the menu's order.
- The page is still written, and its address still works.
- [`llms.txt`](#llms-txt) still lists the page.
- A component still gets the page in `pages`, with `front.menu` set to
  `false`.

Guide: [One file per word](./index.html#one-file-per-word).
