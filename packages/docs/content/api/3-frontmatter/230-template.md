---
name: template
slug: template
kind: frontmatter key
summary: The kind of the page, which keeps only the elements of the template of that kind.
---
```yaml
---
template: api
---
```

#### Behavior

- A page with no `template` is of the kind `default`.
- An element of `index.html` with
  [`data-template`](#data-template) stays only on the pages of the kinds it
  names.
- An element with no `data-template` stays on every page.
- `<html>` takes the page's kind: `<html data-template="api">`. A
  stylesheet can style the kinds apart.
- A kind that no element of `index.html` names is refused:
  `api.md names the template "apu", which no element of index.html names`.
- Each kind keeps one `<article>`, and one `<section>` frame at most.
- The key of a section does not change the page's kind.
- In `minidoc live`, a page whose `template` changes loads again, in its
  new kind.

Guide: [One file per word](./index.html#one-file-per-word).
