---
title: Onward
slug: onward
desc: Where to go next — the API reference, the blocks, minidoc's own
  files for agents, and the épure method minidoc belongs to.
refs: []
moved: [index.html#epure]
---

The docs of léa have a home page, the needs, a page for each word, the
decisions, Claudine's questions and the screens of the app. Their folder
holds markdown files, one template, one stylesheet and two small files
of code. The code of léa starts from them.

### Look things up

The [API reference](./api.html) has one entry for each thing a person
writes or types: the commands, the files of the folder, the keys of the
frontmatter, the attributes of the template, the components, and what the
build writes. Each entry gives the rules and the refusals that this guide
leaves out. Read this guide once. Use the reference after that.

### Blocks

The [blocks pages](./blocks.html) give the syntax of each `:::` block:
callouts, quotes, flows, plans, screens, sequences, state machines,
models, grids, cards, folds, frames and changelogs. Each shows its
scenarios as plates: the markdown, what minidoc reads in it, and the
page.

### For agents

This site publishes [`llms.txt`](./llms.txt) and
[`llms-full.txt`](./llms-full.txt), built from the same files as these
pages. The npm package `@minidoc/cli` ships them too, under `dist/`. An
agent that writes a minidoc folder reads them first, as Claudine does.

### épure

minidoc is part of [épure](https://epuremethod.com), a way of building
software where the drawing comes before the build. Adèle followed it:
the needs, the words and the decisions came first, as docs, and the code
comes after. Its state layer, [tilia](https://tiliajs.dev), runs
minidoc's editor, and its documentation is built with minidoc too.

::: story
On Monday, the first screen of léa runs on Adèle's iPad. She writes a
proof with the pencil. The app calls it an attempt, as the docs say.
Claudine adds a new open question to the needs. Adèle reads it in the
page, and decides.
:::
