---
title: When Claudine gets it wrong
slug: when-claudine-gets-it-wrong
desc: A block that does not read shows its reason in its place, and the
  page stays. A folder that does not build is refused with the reason,
  and the last good site stays.
refs: [block-js, addresses, minidoc-build, one-step]
moved: [index.html#when-it-breaks, index.html#loud-and-sited, index.html#on-the-page, api.html#errors]
---

Claudine writes fast, and sometimes wrong. Adèle wants a mistake to stay
small: the page still readable, the published site still up.

::: story
On Thursday, Claudine adds to the grid of needs the name of the person
who asked for each need. She writes it under the record, but the shape of
the grid has no area for it. In the terminal, nothing would say so. Adèle
would find a grid with no name, and wonder.
:::

### A block that does not read

Claudine's page:

::: file ../../test/guide/12-when-claudine-gets-it-wrong/step-1
docs/needs.md
:::

The block does not read: `asked` is no area of the shape. minidoc draws
the reason in the place of the block, and its source under it:

```txt
grid: Know what to learn next names no area called asked, line 10
```

The line counts from the first line of the block. The rest of the page
reads as before. A mistake in one block costs one block. Claudine reads
the reason in the page, or in the HTML, and fixes her line. The same goes
for a [block of the site](./api.html#block-js) that throws: its message
shows in its place, after the name of the block.

In `minidoc live`, Adèle sees the reason as Claudine saves. In the side
panel, the reason shows above the source as Adèle types, and the drawing
keeps its last good form.

### A folder that does not build

Some mistakes are not in one block. They are in the shape of the folder,
and no page can stand. On Friday, Claudine writes a new file for the word
"exercise", `words/exercise.md`:

::: file ../../test/guide/12-when-claudine-gets-it-wrong/step-2
docs/words/exercise.md
:::

She forgets that the old one is still there, `words/03-exercise.md`:

::: file ../../test/guide/12-when-claudine-gets-it-wrong/step-2
docs/words/03-exercise.md
:::

The two files have one [address](./api.html#addresses),
`words/exercise.html`. minidoc refuses the folder, and says why:

```txt
minidoc: words/03-exercise.md and words/exercise.md are both the page words/exercise.html
```

`minidoc build` prints the reason and stops with an error, so a script
or a CI job stops too. `minidoc live` and `minidoc dev` answer each page
with the reason, until the folder is right again.

Other mistakes refuse a folder the same way, such as a template with no
`<article>`. Each reason names the files, so Claudine knows where to
look. [`minidoc build`](./api.html#minidoc-build) and the entry of each
file in the reference give the reasons.

### The last good site

`minidoc build -o site docs` writes a new folder next to `site/`. Once
every page is written, it puts the new folder in the place of `site/`, in
[one step](./api.html#one-step). A refused build writes nothing: `site/`
keeps the last good site. A host that serves `site/` never serves half a
site.

::: story
Claudine deletes the old file, and keeps the solution in the new one.
The build passes. The team never saw the mistake: the site they read was
the one of Thursday.
:::
