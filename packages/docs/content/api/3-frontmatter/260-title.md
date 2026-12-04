---
name: title
slug: title
kind: frontmatter key
summary: The title of a section whose text opens with no heading.
---
```md
---
title: tilia
since: v6.0.4
---
- Nothing yet.
```

#### Behavior

- A section whose text opens with a heading takes that heading as its
  title. `title` has no effect then.
- A section whose text opens with no heading takes `title` as its title.
  With no `title`, its title is its slug.
- The section's title shows in `page.sections` and in the `contents`.
- A page does not read `title`. A page's title is its first heading, else
  its file name.
- A template can still show the key with
  [`data-front="title"`](#data-front).

Guide: [One page, many files](./index.html#one-page-many-files).
