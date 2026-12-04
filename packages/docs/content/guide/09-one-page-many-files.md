---
title: One page, many files
slug: one-page-many-files
desc: "`sections` makes one page of several files. Each file is a section
  of the page, in a copy of the template's frame, and no page of its own."
refs: [sections, title, index-html]
moved: [index.html#words-in-files, index.html#a-file-var, index.html#frontmatter-belongs-to-the-var, index.html#optional-files]
---

Adèle settles one idea at a time. She wants to read all her decisions on
one page. Claudine wants to write each decision in a file of its own.

::: story
"What did we settle last week?" Adèle asks. Claudine has the answer, one
decision in each file: she changes one file when one decision changes.
Adèle does not want to open a page for each decision.
:::

### Sections

`sections` in the frontmatter names files by a glob. Each file it names
is a section of the page, and no page of its own:

::: file ../../test/guide/09-one-page-many-files
docs/decisions.md
:::

`*` stands for any text in one folder. `decisions/*.md` names each `.md`
file of `decisions/`. The page draws its own text, then each section, in
the order of the file names. A list of globs takes the files of each glob
in turn:

```yaml
sections:
  - decisions/02-pencil.md
  - decisions/*.md
```

A file comes once, at its first place. A file that two pages name is
refused: see [`sections`](./api.html#sections).

### A file for each decision

Claudine writes one file for each decision:

::: file ../../test/guide/09-one-page-many-files
docs/decisions/01-teacher.md
docs/decisions/02-pencil.md
:::

Each section is an element of the page. Its id is the name of its file,
with no number and no `.md`: `decisions/01-teacher.md` is
`decisions.html#teacher`. Two files with one name take `-1` after the
second.

A section whose text opens with a heading takes that heading as its
title. Claudine's files open with a sentence, so `title` in the
frontmatter gives the title. The `contents` lists each section by its
title. In `minidoc live`, each section is its own editor, and saves to
its own file.

### The frame

A section has no heading of its own here. With no frame, each section is
a plain `<section>` with its id. The template draws a heading: a
`<section>` in the `<article>` is the frame of each section.

::: file ../../test/guide/09-one-page-many-files
docs/index.html
:::

Each section is drawn in a copy of the frame:

- The `<section>` takes the id of the section.
- `data-front` shows a value of the section's frontmatter, not the
  page's.
- `<slot>` holds the text of the section. A frame with no `<slot>` takes
  the text at its end.
- A link to `#` leads to the section.
- A component in the frame gets the section.

The page of decisions shows "A teacher reviews each proof", "Settled on
2026-12-03" and its text, then "Any stylus", "Settled on 2026-12-04" and
its text:

::: shot ../../test/guide/09-one-page-many-files/docs
index.md
* decisions.md
  decisions/01-teacher.md
  decisions/02-pencil.md
:::

::: story
Adèle reads one page, top to bottom: two decisions, each with its date.
Claudine changes one file when a decision changes, and the page follows.
:::
