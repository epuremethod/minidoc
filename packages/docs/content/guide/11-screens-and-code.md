---
title: Screens and code
slug: screens-and-code
desc: Images in `images/`, with a caption from their title. Code in
  colours, a pair of code blocks in two languages, footnotes, and marks.
refs: [images, index-html]
moved: [index.html#braces-on-the-page, index.html#the-escape, index.html#it-stays-text]
---

Claudine wants to show a screen of léa, not describe it. Adèle wants each
developer to read the code in their own language.

::: story
A first version of léa already runs: Adèle learns a course on
differential equations with it, the course "edo". Claudine could describe
its home in a paragraph. A screenshot says it faster. Adèle adds a wish
of her own: léa is written in ReScript, but some developers of the team
write TypeScript. Each should see the example in their language.
:::

### An image

The images of the site are in the folder `images/`, at the top of the
folder. Claudine adds the page `screens.md`. A page names an image by its
path from the folder:

```md
![The home of a course](images/course-home.webp "The home of the course edo: its goals, its concepts and what to do next")
```

The page of screens holds it, with code and a footnote:

::: file ../../test/guide/11-screens-and-code
docs/screens.md
:::

The text in quotes after the path is the title of the image. minidoc
shows it under the image, as its caption. The text in brackets is the
text of the image for a reader who cannot see it. The page shows:

![The home of a course](images/course-home.webp "The home of the course edo: its goals, its concepts and what to do next")

A page in a sub-folder names the image the same way, from the folder:
minidoc writes the right path. [`images/`](./api.html#images) gives the
kinds of image that minidoc reads.

In `minidoc live`, Adèle pastes a screenshot in the page. minidoc stores
it in `images/`, named after the page: `images/screens-1.png`, then
`images/screens-2.png`. The pane of an image, in the side panel, holds
its text, its caption and its name. A new name renames the file, and
every link to it in the pages.

### Code in colours

A code block takes the colours of its language. minidoc colours
TypeScript, JavaScript, JSX, JSON, YAML, shell, HTML, CSS, markdown,
ReScript and Gherkin, by their usual names and short names: `ts`, `res`,
`sh`. A block in another language, or in none, stays plain text. In
`minidoc live`, a block takes its colours as Adèle types.

### Two languages, one example

Two code blocks in a row can be one example in two languages. The
template names the two languages, with a label for each:

```html
<meta name="code-pair" content="typescript TypeScript">
<meta name="code-pair" content="rescript ReScript">
```

They go in the head of the template:

::: file ../../test/guide/11-screens-and-code
docs/index.html
:::

A `typescript` block followed by a `rescript` block is one example. On a
built page, and in `minidoc dev`, the reader sees one language at a time:
the first, until they pick the other with the labels at the top of the
block. The browser keeps the choice for the site. A link with
`?code=rescript` opens the page in ReScript. In `minidoc live`, the
editor shows both blocks. A block alone of a pair's language shows as any
other block.

### Footnotes and marks

`[^edo]` is a footnote. The page shows its number, and the note at the
place of its definition, with a link back. A paragraph that starts with
`[^edo]: ` is the definition. The numbers follow the order of the first
reference to each note. A reference with no definition stays text, and a
definition that no reference names shows no number. In `minidoc live`,
the editor shows `[^edo]` while the caret touches the number.

A code span whose text starts with an exclamation mark and a space is a
mark: `` `! ask a teacher` `` shows "ask a teacher", marked. Claudine
marks what she does not know. Adèle sees the marks from afar, and asks.
The page does not show the exclamation mark and the space. While the
caret is in the mark, the editor shows them. A word between the
exclamation mark and the space names the mark: `` `!blue ask` `` draws
`<code class="code--mark code--mark-blue">ask</code>`.

::: story
Adèle reads the type in ReScript. The next developer of léa reads it in
TypeScript, and never sees the other. Adèle sees the mark, and writes to
a teacher she knows.
:::
