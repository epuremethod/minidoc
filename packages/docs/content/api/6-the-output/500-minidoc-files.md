---
name: __minidoc/
slug: minidoc-files
kind: folder
summary: The folder of minidoc's stylesheets and scripts, which each page links.
---
```txt
<out>/__minidoc/blocks.css
<out>/__minidoc/soft.css
<out>/__minidoc/live.css
<out>/__minidoc/editor.css
<out>/__minidoc/minidoc.css
<out>/__minidoc/viewer.js
```

#### Behavior

- `minidoc build` writes these six files into `<out>/__minidoc/`.
- `blocks.css` draws the `:::` blocks. `soft.css` is their default theme.
- `live.css` draws a block's source and its refusal. `editor.css` is the
  style of the editor's view.
- `minidoc.css` is the style of minidoc's default template.
- `viewer.js` opens a drawing full screen.
- Each page links `blocks.css`, `soft.css`, `live.css` and `editor.css`,
  first in its head. A page in a sub-folder links
  `../__minidoc/blocks.css`.
- Only minidoc's default template links `minidoc.css`.
- Each built page loads `viewer.js`, unless the template has its own
  `<script>` for it.
- A built page loads no other script of `__minidoc/`.
- `minidoc live` and `minidoc dev` serve the same files at
  `__minidoc/`. `minidoc live` also serves `__minidoc/client.js`, the
  editor.
- A second folder cannot take the name `__minidoc`.

Guide: [Shipped to the team](./index.html#shipped-to-the-team).
