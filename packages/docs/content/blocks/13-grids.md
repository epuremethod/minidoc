---
slug: grids
nav: Grids
title: Grids
fixture: grid
---
A `::: grid` block draws records, such as the packages of a security
scan: each value in an area of a shape you write, each column at its
width, and the words that mean something in colour. A table gives every
column the same kind of space, and a long list makes its row very tall.
A grid puts the list where it has room.

A grid has three parts, with a blank line between them: the shape, the
definitions and the records. The words after `::: grid` are its caption.

The shape is a CSS
[`grid-template`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/grid-template)
value, written as CSS writes it. Each string in quotes is a row of
areas, and a dot leaves a cell empty. A size after a string is the
height of its row, and the column widths come after a `/`. A line break
is only white space, so each row may take a line of its own. minidoc
gives the value to `grid-template` as it is. The build checks it with
`css-tree`, against the grammar of the spec, and the editor with the
browser's own parser. minidoc checks the two rules that the grammar does
not hold: each row has the same number of cells, and each area is a
rectangle.

The shape is not the grid of `states` and `model`. There, each word is a
box, and the drawing finds its size. Here, each word is an area that a
record fills, and the shape gives the sizes. Each block refuses the
other's form, and its message gives the right one.

The definitions are optional: one word in braces on each line, with its
attributes.

- `label Gravité max.` is the text of an area's header. Without it, the
  header shows the area's word.
- `name` marks the area that holds the record's name. Without it, the
  first area holds the name, and a record that fills it is refused.
- `prose` keeps an area's value whole. It is not split at its commas,
  and it wraps as text, as a description does.
- `secondary` marks an area that matters less than the others. It is
  drawn smaller, and its plain text muted. Links and chips keep their
  colours, and the header keeps its size.
- `color red` gives any other word a hue of the palette: grey, red,
  orange, yellow, green, teal, blue or purple. Any other word after
  `color`, such as `color important`, is hashed into the palette, so it
  gives the same hue on every page. Each item that is this whole word is
  drawn as a chip: `urgent` is a chip, `urgent work` is not.
- `mark` on a coloured word fills each record that holds this word with
  its hue, such as the one finding a report keeps on purpose:
  `{Non résolu, color yellow, mark}`. A `mark` on a word with no colour
  is refused.

A word defined twice is refused. So is a `label`, a `name`, `prose` or
`secondary` on a word that is no area of the shape.

A record is a name on its own line, then one indented line for each
area: the area's word, then its value. The name and the values are
inline markdown, so a link or code works. A value is split into items at
its commas, outside a link and outside code, and a line wraps only
between two items. An area that a record does not name stays empty.

The header is drawn once, above the records, on the same shape. A grid
narrower than 30em puts each record's areas one under the other, each
after its label.

A coloured word and a whole number after it is a chip with its count:
with `{critique, color red}`, the item `critique 2` is a red chip. An item
with other words, `critique 2 fois`, stays text.

A line `--- name` between two records starts a group. The group's name is
a band across the grid, under the one header, and the records after it
belong to it, until the next band. Records before the first band belong
to no group. A group with no name, or with no record, is refused. A
`model` table groups its properties with the same line.

Each record has an `id`: the slug of its name, in lower case, with no
accents, and a hyphen for each run of other signs. This slug is not the
slug of a heading of the page, which keeps its accents.
`[Quill](#editeur-de-texte-quill-1)` leads to the record named
`Éditeur de texte Quill 1`. A name used twice in one grid takes `-2` for
its second record.

minidoc does not compare a record's `id` with the ids of the headings. A
record and a heading with the same slug give the page two elements with
one `id`. Give the record another name.
