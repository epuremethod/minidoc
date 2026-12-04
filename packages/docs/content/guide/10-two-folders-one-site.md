---
title: Two folders, one site
slug: two-folders-one-site
desc: Several folders served as one site. The first is the site; each
  other folder is in the site at its base name. Each folder is fenced.
refs: [minidoc-live, minidoc-build, symbolic-links, skipped-names]
moved: [index.html#folders-of-folders, index.html#a-dirs-var, index.html#globs-that-reach-down, index.html#where-paths-lead, index.html#anchored-where-declared, index.html#the-fence, index.html#any-filesystem]
---

Claudine keeps notes of her own: how she writes the docs, and the
questions she has for Adèle. Adèle wants to read them beside the docs,
and Claudine wants to keep them in her own folder.

::: story
Claudine's notes live in `claudine/notes`, beside the docs. They are not
the spec of léa, so they stay out of `docs/`. But Adèle answers
Claudine's questions while she reads the docs, and she does not want a
second site for that.
:::

### One more folder

The command takes several folders. The first one is the site: its
template, its style and its components. Each other folder is in the site
at its base name:

```sh
minidoc docs claudine/notes
```

`claudine/notes` is in the site as `notes/`. Its files are pages of the
site, under `notes/`:

::: file ../../test/guide/10-two-folders-one-site
claudine/notes/questions.md
claudine/notes/how-i-write.md
:::

The home page links to the questions as to any page of the site:

::: file ../../test/guide/10-two-folders-one-site
docs/index.md
:::

The home page, with the questions in the menu:

::: shot ../../test/guide/10-two-folders-one-site/docs ../../test/guide/10-two-folders-one-site/claudine/notes
index.md
notes/questions.md
:::

The menu holds the pages of both folders. The notes take the template of
`docs/`. A page of `docs/` can also name the notes as its sections, with
`sections: notes/*.md`.

`minidoc build` takes the same folders:

```sh
minidoc build -o site docs claudine/notes
```

A folder that cannot take its base name is refused, with the reason: see
[`minidoc live`](./api.html#minidoc-live). A folder named `live`, `dev`
or `build` is written `./live`, so that minidoc does not read it as a
command.

### Each folder is fenced

A path of the site names its folder and its file. A path that leaves its
folder leads to no file. In `minidoc live`, each save goes to the folder
of its file, and never leaves it.

minidoc does not follow a [symbolic link](./api.html#symbolic-links). It
also [skips](./api.html#skipped-names) `node_modules` and every name that
starts with a dot. The `.git` folder and the hidden files of Claudine's
tools never show in the site. To show another folder, name it in the
command.

::: story
Adèle reads the two questions beside the docs. She answers in the page,
and the answer goes to Claudine's own file.
:::
