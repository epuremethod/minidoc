---
title: One file per word
slug: one-file-per-word
desc: A folder of markdown files is a site. The number of a file orders
  the menu and is not in the address. `index.md` is the home page, `nav`
  names a page in the menu, `menu false` keeps it out, and `template`
  names a kind of page.
refs: [pages, addresses, index-md, nav, menu, template, data-template]
moved: [index.html#one-file-per-package, index.html#a-folder-of-chapters, index.html#a-dir-var, index.html#two-views-of-one-folder, index.html#order, index.html#frontmatter-stays-inside, index.html#a-page-per-file, index.html#pages, index.html#collisions, index.html#output-in-place]
---

The needs use words that mean one thing to Adèle and another to
Claudine. Adèle wants each word defined once, on a page of its own.

::: story
"A try is a proof," Claudine writes. "No," Adèle says. "A try is one
answer of a student. A proof is what the try holds." The épure method
starts with the vocabulary: one meaning for each word, written down.
Claudine proposes one file for each word. "Then I read the one that
moved," Adèle says.
:::

### A folder of pages

Each `.md` file of the folder is a page, at any depth. Claudine adds a
folder of words:

```txt
docs/
  index.md
  needs.md
  scratch.md
  words/
    01-course.md
    02-concept.md
    03-exercise.md
    04-try.md
```

minidoc needs nothing more. The pages are in the menu, in the order of
their paths. Each page in a folder keeps the folder in its address:
`words/03-exercise.md` is the page `words/exercise.html`.

### A number that orders

A course holds concepts, and a concept holds exercises. The menu shows
that order. A number at the start of a file name orders the menu. It is
not in the address:

| File | Address |
| --- | --- |
| `words/01-course.md` | `words/course.html` |
| `words/02-concept.md` | `words/concept.html` |
| `words/03-exercise.md` | `words/exercise.html` |
| `words/04-try.md` | `words/try.html` |

When a word moves in the order, Claudine renames its file. The address
stays, and a link to it still lands. Two files with one address are
refused: the [addresses](./api.html#addresses) entry gives the rule, and
[chapter 12](#when-claudine-gets-it-wrong) shows the message.

### The home page

`index.md` is the home page: the page `index.html`. It comes first in its
folder:

::: file ../../test/guide/07-one-file-per-word
docs/index.md
:::

### A name for the menu

The menu shows the title of each page: its first heading. A long title
makes a long menu. `nav` in the frontmatter gives the page a shorter name
in the menu:

```md
---
nav: Course
---
# Course: the material a student learns
```

Each word has its file:

::: file ../../test/guide/07-one-file-per-word
docs/words/01-course.md
docs/words/02-concept.md
docs/words/03-exercise.md
docs/words/04-try.md
:::

The exercise has no `nav`, so the menu shows its title, "Exercise".

### Out of the menu

Claudine keeps working notes. Adèle does not want them in the menu.
`menu: false` keeps a page out of the menu:

::: file ../../test/guide/07-one-file-per-word
docs/scratch.md
:::

The page is still a page: `scratch.html` is there, and a link to it
works. The pager at the foot of each page steps over it.

The page of the exercise, in the site:

::: shot ../../test/guide/07-one-file-per-word/docs
index.md
needs.md
words/01-course.md
words/02-concept.md
* words/03-exercise.md
words/04-try.md
:::

### A kind of page

Each word of the vocabulary shows a line under its page: "A word of
léa's vocabulary". The other pages do not. Adèle adds the line to the
template of [chapter 5](#make-it-a-website):

```html
<p class="word" data-template="word">A word of léa's vocabulary.</p>
```

`template` in the frontmatter names the kind of a page:

::: file ../../test/guide/07-one-file-per-word
docs/words/04-try.md
:::

An element with `data-template="word"` stays only on the pages of that
kind. An element with no `data-template` stays on every page. `<html>`
takes the kind of the page, `data-template="word"`, so `styles.css` can
style one kind with the selector `[data-template="word"]`.

![The page of the word try](images/guide-website-word.webp "A word: its state is open, and the line under it says what it is")

A page that names a kind that no element names is refused. A typing
error does not go unseen.

::: story
On Tuesday, Adèle changes the meaning of "try". One file changes:
`words/04-try.md`. Claudine reads that page, and only that page.
:::
