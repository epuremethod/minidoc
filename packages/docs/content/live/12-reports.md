---
slug: reports
nav: Reports
title: A report in plain markdown
# The slugs of the first minidoc, before the slugs of GitHub.
moved: [live.html#proposed-cards, live.html#proposed-details]
---
A report, such as the CI scan of bpeui, is one markdown file. `minidoc
<folder>` shows it, and `minidoc build` writes it. The file holds no
script, no `package.json` and no HTML: only markdown and blocks.

The report of bpeui has six kinds of content: titles and text, a strip
of steps with a number and a bar, a table of numbers, a grid of records
in groups, a set of small cards, and folds that hide long lists. The
default theme draws them soberly. Its look comes later, once the content
works.

### What works today

`~/git/control/index.md` is the report, written with today's blocks. The
build reads it with no error. A page of today, at the grid of records:

![The grid of records, drawn by today's minidoc](shots/report-today.webp)

| Part of the report | Today | What is missing |
| --- | --- | --- |
| Title, lead, bold, code | yes | an eyebrow above the title |
| Steps: number, bar, title, tag | as a grid, one row each | a large number, a bar |
| Table of numbers | yes, numbers at the right | a cell on two rows (rowspan) |
| Records in groups | a `###` and a grid for each group | one header for all groups; the definitions are written five times |
| Counts by gravity, `critique 2` | plain text | a chip in the word's colour |
| A record that is not resolved | its chip only | the whole record in its colour |
| A link to a record | to its group's heading | an id on each record |
| Checks: a command and its result | a `settled` callout with a list | small cards |
| Raw lists of 1 and 131 lines | a grid, always open | a fold |
| Footnote in small muted text | a plain paragraph | nothing: a paragraph is enough |

### Proposed: groups in a grid

A line `--- name` between two records starts a group. The group's name
is a band across the grid, under one header: bold, on `--blocks-band`
in `--blocks-band-ink`, with a line under it. A flow's caption and an
API call use this band already. The band, a marked record and the lines
have the same width, and the text of each record starts .6em inside
it. A `model` table already groups its
properties with `--- name`.

```
::: grid
"type counts state"
"ctl  fix    commit"
/ 16rem 1fr 7rem

{type, label Type de problème}
{Résolu, color green}

--- Fichiers et code

Fichiers binaires sans propriétaire
  ctl Détection
  ...

--- Dépendances bloquantes

Dépendances de Protractor
  ...
:::
```

### Proposed: a count in a chip

An item that is a coloured word and then a number is a chip with its
count: `critique 2` is a red chip. An item with other words stays text.

```
{critique, color red}
{élevée, color orange}

Dépendances de Protractor
  counts critique 1, élevée 10, moyenne 10, faible 1
```

### Proposed: a marked record

`mark` on a coloured word fills each record that holds this word with
its hue. The other records stay plain.

```
{Non résolu, color yellow, mark}
```

![Groups, counts in chips, and a marked record](shots/report-grid.webp)

### Proposed: an id on each record

Each record takes the slug of its name as its `id`, as a heading does.
`[Quill](#éditeur-de-texte-quill-1)` leads to the record. A name used
twice in a page takes `-2`, as a heading does.

### Proposed: `::: cards`

Cards are records drawn side by side, each in a box. They take the
records and the definitions of a grid, with no shape. A card shows its
name first, then each line in order. A line whose first word is
defined is that area. Any other line is text: the first in ink, the
others muted. A line that is a whole coloured word is a chip.

Two attributes are for cards:

- `number` draws the value large, as a figure to read first.
- `bar` draws the value as a bar: `29/131` or `22%`. Its hue is an open
  question, below.

```
::: cards
{found, number}
{part, bar}
{bloqué, color red}
{conforme, color green}

Avant · 07:58
  found 131
  part 131/131
  Scan de départ
  65 bloquants · 1379 composants
  bloqué

Étape 1 · 14:12
  found 29
  part 29/131
  Points bloquants levés
  0 bloquant · 1278 composants
  conforme
:::
```

![Cards with a number, a bar and a chip](shots/report-cards.webp)

With no definitions, a card is a name and its lines:

```
::: cards
`npm test`
  319 sur 319, après chaque niveau

`npm run lint`
  0 erreur
:::
```

![Cards with a name and a line](shots/report-checks.webp)

The cards take balanced columns, so that no card is alone in a row: 4
cards in one row, 5 cards in 3 + 2. On a phone, they take two columns.

### Proposed: `::: details`

A fold: the words after `details` are its summary, always shown. Its
body is markdown, and is hidden until a click. A fold holds another
block when its colons are more than the inner block's, as a callout
does. A built page uses `<details>`, so the fold works with no script.
In the editor, a fold is open.

```
:::: details Rapport après : 1 constat (15:29)
::: grid
"res sev by"
/ 1fr 7rem 8rem
...
:::
::::
```

![Two folds, one closed, one open](shots/report-details.webp)

### Not proposed

- An eyebrow above the title: the lead says the same.
- A cell on two rows: an empty cell reads well enough.
- A small footnote: a paragraph is enough.

### Faults found on the way

- A grid with wide fixed columns does not stack at about 500px: it
  stacks under 30em only.
- A tall prose area spreads the other rows of its record apart. A `1fr`
  height on the last row of the shape fixes it.
- maia refuses `::: grid`: its daemon runs an old minidoc.

::: settled
**The report blocks are accepted** 2026-11-26
A record's id is the slug of its name. A card's bar takes the hue of the
card's chip. A card's name is a bold head.
:::

The fixtures (written 2026-11-26, in `packages/blocks/test/`):

- **`grid.test.yaml`**, 8 more scenarios: groups and their bands, records
  before the first group, a count in a chip, a marked record, and four
  refusals: a group with no name, an empty group, `mark` with no colour,
  and `number` or `bar` in a grid. The refusal of an unknown attribute
  now lists `mark`.
- **`cards.test.yaml`**, 12 scenarios: a number, a bar, text and a chip;
  a card with no definitions; a defined line split at its commas; a
  count in a chip; `secondary`, `prose` and `mark`; and seven refusals:
  a shape, a label, a name mark, an unknown attribute, a bar that is no
  fraction, a bar over whole, a word defined twice.
- **`details.test.yaml`**, 3 scenarios: a summary and a body, a fold
  that holds a grid, and a fold with no summary, refused.
- **`html.test.yaml`**, 4 more scenarios: the HTML of a grid with bands,
  counts, a mark and ids; of cards, with the bar's width; of a marked
  card; and of a fold.

::: technical
**How the report blocks are built**
- The grid's reader takes `--- name` as a `band` node among the records.
  An empty group is refused, as in a `model` table.
- A tag gains `count` and `mark`. An item is a tag when it is a coloured
  word, or a coloured word, a space and a whole number.
- `::: cards` shares the grid's definitions and records, with no shape.
  Its own nodes are `cards`, `card` and `line`. `number` and `bar` are
  attributes of a definition, refused in a grid.
- A bar's width is the fraction, rounded to one decimal: `29/131` is
  `22.1%`. The card's `--tone` is the hue of its first chip.
- A record's or a card's id is the slug of its name's text, by the slug
  of blocks' headings: no accents. A name used twice in one block takes
  `-2`. An id that clashes with a heading of the page is a limit for
  now.
- `::: details` is a container, as a callout is. A built page draws
  `<details>`, closed. The editor draws it open, so its body can be
  edited.
- The styles use the theme's variables only: the band is
  `--blocks-band` and `--blocks-band-ink`, a mark mixes `--tone` by
  `--fill-amount`, and a card is `--blocks-line` on
  `--blocks-surface`. No new variable.
:::

The steps:

1. The grid's reader: bands, counts, marks; and the refusals.
2. The grid's HTML: bands, ids, marked records; and the styles, with the
   band and the mark at the width of the lines.
3. `::: cards`: the reader, the HTML and the styles.
4. `::: details`: the reader, the HTML, the styles, and open in the
   editor.
5. The blocks pages: Grids gains groups, counts and marks; Cards and
   Details are new, each with its plates; llms.txt lists them.
6. A copy of bpeui's report, rewritten with the new blocks, and built:
   one grid of findings, the cards, the folds. `~/git/control` stays as
   it is: bpeui owns it.
7. Chrome checks: the report at 1280px and at 500px, in soft and
   graphic, light and dark; a fold opens with a click; a link leads to
   a record.

::: settled
**The report blocks are built** 2026-11-26
The 28 new scenarios of `grid.test.yaml`, `cards.test.yaml`,
`details.test.yaml` and `html.test.yaml` pass, with the 213 before
them. `node test2/chrome.mjs` checks 7 more in Chrome, with the 44
before them, on a copy of bpeui's report in plain markdown,
`packages/core/test2/report/index.md`.

What it showed:

- Chips side by side read better with a space between them than a
  comma. A comma stays between two items of text, and between a chip
  and text. A 28th scenario holds it.
- The probe of a closed fold must ask the browser whether its body
  shows: the body of a closed `<details>` keeps a height.
- At 500px, the grid of findings squeezes its columns in place of
  stacking. It is the fault already found, and it stays in the bugs.
- The callout title of the croquis joins its first bold line to the
  body. It stays in the bugs too.

![The findings, built: groups, counts and the marked record](shots/report-built.webp)
:::

::: settled
**Cards take balanced columns** 2026-11-26
bpeui's test showed 4 cards as 3 + 1 and 5 cards as 3 + 2: a card at
least 11em wide gave three columns in the reading column. The block now
counts its cards and gives `--columns`: as many as the cards up to 4, 3
for 5 or 6 cards, and 4 beyond. The cards go in a `cards__list`, so that
`.cards` is the container of a query: under 36em, two columns. 30em was
too close: the em of a container query is the container's, and the
cards were 465px wide where 30em was 459px. Chrome checks 4 cards in a
row, 5 cards in 3 + 2, and two columns at 500px.
:::
