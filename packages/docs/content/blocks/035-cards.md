---
slug: cards
nav: Cards
title: Cards
fixture: cards
---
A `::: cards` block draws a few records side by side, each in a box: the
steps of a scan with their counts, or the checks of a build with their
results. The words after `::: cards` are its caption.

Cards take the definitions and the records of a [grid](#grids), with no
shape. A card shows its record's name first, in bold, then each line of
the record, in order. A line whose first word is defined is that area:

- `number` draws the value large, as the figure to read first.
- `bar` draws the value as a bar: a fraction, `29/131`, or a percentage,
  `22%`. The bar takes the hue of the card's first chip. A bar that is
  neither, or more than whole, is refused.
- `secondary` draws the value smaller and muted, and `prose` keeps it
  whole, as in a grid. Any other defined line is split at its commas, and
  its coloured words are chips.

Any other line is text, kept whole: the first is in ink, the others are
muted. A line that is a whole coloured word, or a coloured word and a
number, is a chip. `mark` on a coloured word fills the card that holds it
with its hue.

A card shows no header, so a definition takes no `label` and no `name`. A
shape is refused, with the block that takes one.

Each card has an `id`, the slug of its name, as a grid's record has.

The cards take balanced columns, so that no card is alone in a row: as
many columns as cards up to four, three columns for five or six cards,
and four beyond. Under 36em, the cards take two columns, and under 16em
one.
