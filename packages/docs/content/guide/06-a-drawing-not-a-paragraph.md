---
title: Drawings and blocks
slug: drawings-and-blocks
desc: A `:::` block is text in the file and a drawing on the page. A state
  machine shows the life of an exercise, a grid the needs. The source of a
  block opens in a side panel.
refs: [minidoc-live]
---

The needs grow. Adèle wants to see the life of an exercise, and which
needs are still open, at a glance.

::: story
Claudine's page now says, in three paragraphs, what happens to an
exercise: the student tries it, sends it, and the teacher reviews it.
Adèle reads it twice and draws it on a piece of paper. "Can you draw it
for me?" she asks. Claudine cannot draw. She writes text.
:::

### Drawing definitions

Claudine does not need to draw. She writes a block: a few lines of text
between a line that opens with `:::` and a line of `:::` alone. minidoc
draws the block on the page. In the file, it stays text that Claudine
reads and writes as any other line.

::: file ../../test/guide/06-a-drawing-not-a-paragraph
docs/needs.md
:::

### Example: a state machine

A `::: states` block draws steps and the moves between them. Its first
lines are a grid: each word is a box, and a dot leaves a cell empty. The
dots make room for the labels. After a blank line, `a -> b label` is a
move. A label with spaces is in braces. Claudine writes:

```md
::: states
given . tried . reviewed . mastered
. . . . redo . .

given -> tried  {writes a proof}
tried -> reviewed  {sends it}
reviewed -> mastered  correct
reviewed -> redo  {a gap}
redo -> tried  {tries again}
:::
```

On the page, the exercise goes from left to right, and a gap sends it
back:

::: states
given . tried . reviewed . mastered
. . . . redo . .

given -> tried  {writes a proof}
tried -> reviewed  {sends it}
reviewed -> mastered  correct
reviewed -> redo  {a gap}
redo -> tried  {tries again}
:::

Without a block, the lines are still text. They read well on GitHub and
in the terminal.

### Other example: a grid

A `::: grid` shows records in a grid. The line in quotes is its shape,
as CSS writes a grid: each word is an area of a record. After the `/`,
the width of each column. Each record takes the same widths, so the
columns line up. The lines in braces define the words: the label of an
area, the colour of a tag. Each record is a name and its values, one
area on each line. Claudine writes:

```md
::: grid
"need for state" / 1fr 6rem 6rem

{need, label Need}
{for, label For}
{state, label State}
{settled, color green}
{open, color red, mark}

Write a proof by hand
  for student
  state settled

Know what to learn next
  for student
  state open
:::
```

On the page:

::: grid
"need for state" / 1fr 6rem 6rem

{need, label Need}
{for, label For}
{state, label State}
{settled, color green}
{open, color red, mark}

Write a proof by hand
  for student
  state settled

Know what to learn next
  for student
  state open
:::

`open` takes `mark`: a record that holds it is marked in red, so Adèle
sees it first. Each record takes an id from its name:
`#know-what-to-learn-next` leads to the record of that need.

### The source beside the drawing

Adèle wants a step for a hint. In `minidoc live`, she clicks the state
machine. Its source opens in a side panel, beside the article, in
colours. She types, and the drawing changes as she types. The panel
starts at the right of the window. Its grip moves it, and its left edge
changes its width. A double click on the grip puts it back at the right.
In a narrow window, the panel shows at the bottom.

A source that does not read shows its reason in the panel, above the
source. The drawing keeps its last good form until the source reads
again. On the page, a block that does not read shows its reason in its
place, and the rest of the page reads. [Chapter 12](#when-claudine-gets-it-wrong)
comes back to it.

### Every block starts with `:::`

minidoc draws each block of [`@minidoc/blocks`](./blocks.html):
callouts, quotes, flows, plans, screens, sequences, state machines,
models, grids, cards, folds, frames and changelogs. Every block starts
with `:::`, drawings included. A code fence only holds code: the source
above is in a fence, so it shows as text. The [blocks pages](./blocks.html)
give the syntax of each block, with its plates.

::: story
Adèle reads the life of an exercise from left to right. The gap sends
the student back to try again. She does not draw on paper this time.
:::
