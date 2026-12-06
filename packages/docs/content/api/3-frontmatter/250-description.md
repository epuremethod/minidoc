---
name: description
slug: description
kind: frontmatter key
summary: One line on what the page holds, for llms.txt and the description meta tag.
---
```yaml
---
description: The story of tilia, in thirteen chapters.
---
```

#### Behavior

- [`llms.txt`](#llms-txt) shows it after the link to the page.
- minidoc's default template has
  `<meta name="description" data-front="description">`. The tag takes the
  value as its `content`.
- A page with no `description` loses that tag.
- In `minidoc live`, a page that has no `description` when it loads has no
  tag. A description typed then shows after a reload.
- A template of the folder shows it where it names it with
  [`data-front`](#data-front).
- The value is a text or a number.

Guide: [Make it a website](./index.html#make-it-a-website).
