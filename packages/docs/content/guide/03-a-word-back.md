---
title: A word back
slug: a-word-back
desc: Each page of `minidoc live` is its own editor. A change goes to its
  file, a change from another program comes to the page, and a drawer
  holds the frontmatter.
refs: [minidoc-live, minidoc-dev]
moved: [index.html#live, index.html#dev, index.html#when-a-build-breaks, index.html#what-gets-watched, index.html#watch]
---

Adèle reads a line that is wrong. She wants to correct it where she reads
it, while Claudine goes on with the same file.

::: story
"Name the app", the list says, and the box is empty. Adèle named it
yesterday: léa. In the terminal, she would open the file, find the line
and type `x` between two brackets. Claudine is still writing the end of
the same file. Adèle does not want to wait for her.
:::

### The page is the editor

`minidoc live` makes each page its own editor. Click in the text and
type. A click on the box of a todo ticks it. 300 ms after the last key,
the page saves the file. The file is the one Claudine reads:

::: file ../../test/guide/03-a-word-back
docs/needs.md
:::

The page shows the todo ticked:

::: shot ../../test/guide/03-a-word-back/docs
needs.md
:::

The editor keeps the bytes of each block that nobody changed. A list, a
table or a block that Adèle does not touch stays as Claudine wrote it, to
the space. The diff in git shows only her word.

### Two writers in one file

Claudine and Adèle read and write the content of the markdown files,
live.

::: story
The box is ticked. Claudine's next line lands under it. Neither of them
waited for the other.
:::

### Edit

![The pen](images/pen.svg)

The pen at the corner of each page toggles reading and editing.

### Frontmatter

![The frontmatter](images/frontmatter.svg)

The button "Frontmatter" opens the values at the top of the file: here,
the date of Claudine's check and her name.

### Static

`minidoc dev` serves the pages with no editor, as the build draws them.

```sh
minidoc dev
```
