---
slug: callouts
nav: Callouts
title: Callouts
fixture: callouts
---
A callout sets a few lines apart and says what they are. Nine come with
the package: `note`, `draft`, `proposed`, `settled`, `open`, `technical`,
`principle`, `rejected` and `comment`. Its body is markdown, and it may hold another
block when its colons are more than the inner block's. Like a quote, it may
name an author in double quotes and a date after it, shown under its body:
`::: rejected "Ada Lovelace" 1843`. It may also be named, and filed in the
annexe, as a [quote](#quotes) is.

A `comment` carries a remark or a proposed change, often left by an
agent, with its author and its date: `::: comment "Claude" 2026-11-12`. It
goes once resolved. A page edited in `minidoc live` shows a × in its
head: a click removes the whole block from the markdown.
A static page shows no ×. A comment has no label: a speech bubble, its
author and its date head it on one line. It halts the article: it is as
wide as the text, shifted `--comment-shift` to the right on a screen at
least 60rem wide, and the text goes on under it. It never floats and never
folds, so it is not forgotten.

A minidoc site adds its own in its template:
`<meta name="callout" content="risk Accepted risk">`, the name and then the
label. Another site passes them to the transform:
`blocks({ callouts: { risk: "Accepted risk" } })`. The callout's class is
`callout--risk`, and it draws in `--blocks-ink`. The site gives it a colour
in its CSS: `.callout--risk { --tone: var(--hue-orange); }`.

A label in another lang is written with the lang as a prefix:
`callouts: { "fr.settled": "Décidé" }`. A transform given the page
`{ lang: "fr" }` shows "Décidé", and the kind stays `::: settled`. A kind
with no label in the page's lang keeps its own.

## A note of any kind

::: settled
**`::: note` takes any kind after it** 2026-12-06
Every callout is a note. The word after `note` is its kind, and a writer
picks any word:

```markdown
::: note idea
**A modular synth on the surface**
Each module is a region and each jack an item.
:::
```

- The label is the kind, with a capital: `::: note idea` shows "Idea".
  The kind is the words before the author in double quotes, before the
  first word that starts with a digit, and before `#name`, `<url>` and
  `annexe`. `::: note accepted risk "Ada" 1843` shows "Accepted risk".
  `::: note to do 2026-12-06` shows "To do", dated 2026-12-06.
- A note with no word, or with only an author or a date, stays a note.
- The class is `callout--` and the slug of the kind: `callout--idea`,
  `callout--accepted-risk`. "décision" is `callout--decision`, with the
  label "Décision".
- A kind that the blocks or the site name keeps its label and its tone:
  `::: note settled` is `::: settled`.
- Any other kind draws in `--blocks-ink`, as a site's own callout does. A
  site gives it a tone in its CSS, if it wants one. No variable is new.
- `::: settled` and the other common kinds stay as short forms. No page
  changes.
- `<meta name="callout">` in the template stays, to give a label of the
  site's own, or a label in another lang. It is no longer needed to use a
  kind.

Today, `::: idea` is refused: "Unknown block". The decision of
2026-11-16 asks a site to name its callouts in its template. A writer, or
an agent, who uses a new word then gets an error, not a note.

Refused: any unknown word after `:::` as a callout. A typo in the name
of a drawing, `::: sequnce`, then shows as a callout, not as an error.
`note` says that the writer wants a callout.

Costs: a typo in a kind, `::: note proposd`, shows as a note of its own
kind, with no error.
:::

::: technical
**How**
- Fixtures: 8 scenarios in `blocks/test/callouts.test.yaml`, from "a note
  takes any kind after it", and one in `blocks/test/html.test.yaml`, "a
  note of any kind takes its kind's class".
- `Blocks.res`: for `note`, a new `kindTail` reads the kind from the head
  of the info, before `named` reads the author, the date and the name. A
  known kind takes its label from `ctx.callouts`, else the label is the
  kind with a capital. `Callout.name` is the slug of the kind.
- `blocks.css` changes nothing: `.callout` already draws in
  `--blocks-ink`.
- The editor of `minidoc live` already reads `::: note idea` as a note,
  with `idea` in its start line. It draws the label of the kind.
- The docs: this page loses the section, and its first paragraph says
  `::: note <kind>`. llms.txt (`core/llms.md`) says it too. A line in
  `blocks/CHANGELOG.md`, and an entry in `DECISIONS.md`.
:::

