---
name: sections
slug: sections
kind: frontmatter key
summary: A glob, or a list of globs, that names the markdown files shown as the sections of this page.
moved: [api.html#var-kinds, api.html#file, api.html#dir]
---
```yaml
---
sections:
  - guide/*.md
  - extra/*.md
---
```

#### Behavior

- A glob is a path from the folder. A `*` stands for any text in one
  folder name or file name.
- The page shows its own text, then each section.
- The files of each glob come in the order of their names. The globs come
  in turn. Each file comes once.
- A section is no page: it has no address, and the menu does not list it.
- A section's slug is its file name with no folders, no number and no
  `.md`: `guide/01-a-living-object.md` is `a-living-object`.
- The section's element takes its slug as its `id`. A second section with
  the same slug takes `-1`.
- A `slug` key in the section's frontmatter does not change its `id`.
- The section's title is the heading its text opens with. Else it is its
  [`title`](#title) key, else its slug.
- A glob that names no file adds no section.
- A file that two pages name is refused:
  `guide/01-a-living-object.md is a section of guide.md and of tour.md`.
- A section that names `sections` of its own adds none.
- The template's frame draws each section: see
  [`index.html`](#index-html).
- In `minidoc live`, each section is the editor of its own file. A new
  file that a glob names shows in its place.
- In `minidoc live`, the arrow keys do not move the caret from one section
  to the next. Click in the next section.

#### Example

```txt
guide.md                       sections: guide/*.md
guide/01-a-living-object.md    → guide.html#a-living-object
guide/02-values-that-follow.md → guide.html#values-that-follow
```

Guide: [One page, many files](./index.html#one-page-many-files).
