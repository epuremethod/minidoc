---
slug: callouts
nav: Callouts
title: Callouts
fixture: callouts
---
A callout sets a few lines apart and says what they are. Its kind comes
after `note`, and a writer picks any word: `::: note idea` shows the label
"Idea". Nine kinds come with the package, and each is also a short form:
`note`, `draft`, `proposed`, `settled`, `open`, `technical`, `principle`,
`rejected` and `comment`. `::: settled` is `::: note settled`. Its body is
markdown, and it may hold another block when its colons are more than the
inner block's. Like a quote, it may name an author in double quotes and a
date after it, shown under its body: `::: rejected "Ada Lovelace" 1843`.
It may also be named, and filed in the annexe, as a [quote](#quotes) is.

The kind is the words after `note`, before the author in double quotes,
before the first word that starts with a digit, and before `#name`,
`<url>` and `annexe`. `::: note accepted risk "Ada" 1843` shows "Accepted
risk", by Ada, 1843. `::: note to do 2026-12-06` shows "To do", dated
2026-12-06. A note with no kind, or with only an author or a date, is a
note. The label is the kind with a capital. The class is `callout--` and
the slug of the kind: `callout--accepted-risk`, and `callout--decision`
for "décision". A kind that the package or the site names keeps its own
label and tone. Any other kind draws in `--blocks-ink`. A site gives it a
colour in its CSS: `.callout--idea { --tone: var(--hue-yellow); }`.

A word after `:::` that is not a block and not a callout of the package or
the site is refused: "Unknown block". So a typo in the name of a drawing,
`::: sequnce`, is an error. A typo in a kind, `::: note proposd`, shows as a
note of that kind.

A `comment` carries a remark or a proposed change, often left by an
agent, with its author and its date: `::: comment "Claude" 2026-11-12`. It
goes once resolved. A page edited in `minidoc live` shows a × in its
head: a click removes the whole block from the markdown.
A static page shows no ×. A comment has no label: a speech bubble, its
author and its date head it on one line. It halts the article: it is as
wide as the text, shifted `--comment-shift` to the right on a screen at
least 60rem wide, and the text goes on under it. It never floats and never
folds, so it is not forgotten.

A minidoc site adds a short form of its own, or a label of its own, in
its template: `<meta name="callout" content="risk Accepted risk">`, the
name and then the label. Then `::: risk` is `::: note risk`, with the label
"Accepted risk". Another site passes them to the transform:
`blocks({ callouts: { risk: "Accepted risk" } })`. The callout's class is
`callout--risk`, and it draws in `--blocks-ink`. The site gives it a colour
in its CSS: `.callout--risk { --tone: var(--hue-orange); }`.

A label in another lang is written with the lang as a prefix:
`callouts: { "fr.settled": "Décidé" }`. A transform given the page
`{ lang: "fr" }` shows "Décidé", and the kind stays `::: settled`. A kind
with no label in the page's lang keeps its own.

