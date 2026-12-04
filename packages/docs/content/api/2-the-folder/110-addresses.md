---
name: addresses
slug: addresses
kind: rule
summary: A page's address is its path, with no number before its file name and .html for .md.
moved: [api.html#paths]
---
```txt
guide/02-model.md   → guide/model.html
01-ideas.md         → ideas.html
2026.md             → 2026.html
```

#### Behavior

- The address is the file's path, with `.html` in place of `.md`.
- minidoc removes the number at the start of the file name, and the `-`,
  `_`, `.` or space after it.
- The number orders the pages. It is not in the address.
- A file name that is only a number keeps it.
- A folder keeps its name: `01-guide/02-model.md` is
  `01-guide/model.html`.
- A file of another folder of the site has the folder's name first:
  `operations/scan.html`.
- Two pages with one address are refused:
  `01-a.md and 02-a.md are both the page a.html`.
- A new number keeps the address. A new name changes it: name the old
  address in [`moved`](#moved).
- A link in a page stays as it is written. Write the address of the
  other page: `[the model](./model.html)`.
- The links that minidoc writes, in the menu, the pager and the `pages`
  of a component, are relative to the current page.

#### Example

```md
---
moved: [01-ideas.html]
---
# Ideas

Read [the model](./model.html).
```

Guide: [One file per word](./index.html#one-file-per-word).
