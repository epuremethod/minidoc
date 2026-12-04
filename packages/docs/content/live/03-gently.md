---
slug: gently
nav: Complexity comes gently
title: Complexity comes gently
# The slugs of the first minidoc, before the slugs of GitHub.
moved:
  - live.html#level-1-index-html
  - live.html#step-3-index-html
  - live.html#what-tilia-s-and-radif-s-websites-need
  - live.html#step-10-styles-css
---
A person points minidoc at a folder of markdown files, and gets a site
that they can read and edit. Each thing that they add to the folder
gives them more control. They learn a level only when they need it.

| You add | You get |
| --- | --- |
| nothing | `minidoc notes/`: each markdown file is a page, with a sober style, a menu of the pages, and the editor |
| `styles.css` | the sober style, with your changes: other colours, a wider page, a table of your own |
| `index.html` with `<article>` and `<nav>` | your page and your styles: the markdown in `<article>`, the links in `<nav>`, the rest as you wrote it |
| `data-component` in `index.html`, and a `components/` folder | a part of your own in any element: the contents, a count of the pages, a diagram |
| `components/<name>.block.js` | a block of your own, `::: <name>`: a drawing, a mockup, a card from a data file |
| a React layout | everything |

### Level 0: a folder

```sh
minidoc notes/
```

Each `.md` file of the folder is a page, in the order of the file names.
minidoc serves them with a default template: a sober, clean style, a
menu of the pages beside the text, the editor on the text, and a footer
with the previous and the next page, so you see where a page ends. A change
in the page writes the file, and a change of the file lands in the page.

The page is the editor's engine for one markdown text. A block that you
did not edit keeps its bytes, and so does the frontmatter: minidoc does
not draw it, and writes it back as it was. A table is edited in place,
cell by cell. When the file changes on disk while you type, the two
merge: each block keeps the words of the side that changed it, and the
words of a block changed on both sides merge. The frontmatter merges key
by key, and your value wins on a clash.

### Level 1: `index.html`

When the folder holds an `index.html`, it is the template. minidoc keeps
it as it is written, and fills three elements:

- `<article>` takes the page, drawn by the editor. Its own content is
  only an example, to see the template in a browser.
- `<nav>` takes a link to each page. The current page has
  `aria-current="page"`.
- `<title>` takes the page's title, then its own text, the site's name:
  "A folder of markdown — Notes".

```html
<!doctype html>
<html lang="en">
<head>
  <title>Notes</title>
  <link rel="stylesheet" href="./notes.css">
</head>
<body>
  <header>My notes</header>
  <nav></nav>
  <article><p>An example of the text, to see the style.</p></article>
</body>
</html>
```

The editor's text uses the template's styles. So the editor must draw
plain HTML: `p`, `h2`, `ul`, `pre`, and no class that the template does
not know. That is [the open question](#open) about clean HTML, and level
1 depends on it.

### Level 2: components

A component draws a part of the page: the contents, a list of the
pages, the date of a release. Put an element in `index.html`, and name
the component in its `data-component`:

```html
<aside data-component="contents"></aside>
```

minidoc keeps the element and its attributes, so your styles still
apply, and draws the component in it. Each element that names a
component gets it, and the part follows each key: type a heading, and
the contents show it at once.

minidoc gives three components:

| Name | What it draws |
| --- | --- |
| `contents` | the page's `##` and `###` headings, each a link to its heading |
| `menu` | a link to each page, the current one marked: what `<nav>` gets |
| `pager` | a link to the previous page and one to the next, in the menu's order: what the default template's `<footer>` gets |

A component is outside the article: the editor does not see it, and it
is never written to a file. A file of yours with the same name, such as
`components/pager.jsx`, replaces minidoc's.

To write one of your own, put it in the `components/` folder, in a
`.jsx` file named after it. It needs no import and no `package.json`:

```jsx
// components/count.jsx
export default function Count({ pages }) {
  return <p>{pages.length} pages</p>;
}
```

```html
<footer data-component="count"></footer>
```

A component gets two props, and a third in a section's frame:

| Prop | What it holds |
| --- | --- |
| `page` | the current page: `title`, `href`, and `headings`, each with its `level`, `text` and `slug` |
| `pages` | every page, in the menu's order: `title` and `href` |
| `section` | in a [frame](#a-frame-for-each-section) only: the section it draws in, its `slug`, `title`, `file` and `front` |

The component draws again when they change: a page added, a title
renamed, a heading typed. A component of the folder with the name of
one of minidoc's replaces it: `components/menu.jsx` draws the menu, in
`<nav>` too. A name that neither minidoc nor `components/` has is
refused, with the name, so a typo shows at once.

A heading's link is its slug, as on GitHub: `## A date you can set` is
`page.html#a-date-you-can-set`. Two headings with the same text take
`-1`, `-2` after the second and the third.

::: settled
**The template names its components; the folder holds them** 2026-11-14
Convention over configuration: a component is a file of `components/`,
and an element names it in `data-component`. No file maps them. The
template stays plain HTML, which a designer writes and opens in a
browser. minidoc reads it with the same DOM API on both sides:
`querySelector` in Node with `linkedom`, and in the browser with the
page's own document.

Rejected: a `site.mjs` that maps selectors to components. It is a file
of configuration, and a name in the template says the same thing where
the element is. Rejected: a component in ReScript for a site. A `.jsx`
file needs no compiler; minidoc's own components stay in ReScript.
Rejected: a React layout from the first level. A person who wants their
own style must then write a component, and learn the site's state, for
what an HTML file gives.

Cost: a component fills an element and cannot change the structure
around it. For that, a site writes a React layout, the last level.
:::

### The croquis

A croquis tries the levels before anything else is rebuilt. It is a new
core, in `packages/core/src2/`, with nothing of `src/`. `pnpm dev` at the
root runs it on `packages/core/croquis/`, a folder with one markdown
file. It starts at level 0, with no layout.

::: proposed
**The steps of the croquis**
1. `minidoc <folder>`: the pages of the folder, the default template,
   the menu, and the editor, served with editing off at build and on in
   the page.
2. A change in the page writes the file. A change of the file lands in
   the page through the socket, merged by `View.land`.
3. `index.html`: `<article>`, `<nav>` and `<title>` filled.
4. Images: an image line drawn, a paste or a drop written in the
   folder.
5. The map of selectors to components, with `Minidoc.Contents` as its
   first component of its own.
:::

::: settled
**Step 1 is built** 2026-11-13
`pnpm dev` at the root serves `packages/core/croquis/` at a port drawn
from the folder's path, so it keeps its address across restarts. The
fixture passes, and `node test2/chrome.mjs` checks in Chrome that the
page hydrates with no mismatch and no error, shows the blocks the server
drew, and turns editing on.

What step 1 showed:
- The editor's view with editing off is already close to plain HTML:
  `h1`, `p`, `ul`, `a`, `strong`. What remains is a `contenteditable`
  root, the block ids, and a zero-width space around an atom.
- A quote, a table and a `:::` block draw through live's rule, as on
  today's dev page. Live splits a drawing's HTML with a `<template>`, so
  the server needs a `document`: the croquis gives it one with
  `linkedom`, until live splits HTML without one.
- The server is JavaScript (`serve.mjs`, `cli.mjs`); the site, the
  islands and the client are ReScript.
- Behind maia, the pages are served under `MAIA_BASE`
  (`/serve/<project>/`), with the prefix left on each request. The
  links of a page are relative, so they stay under it. The Chrome check
  runs under such a base.
:::

The fixture of step 1, `packages/core/test2/folder.test.yaml`: a folder
in, what each page shows out.

```yaml
feature: A folder of markdown files
# For a person who points minidoc at a folder of markdown files, and wants
# to read and edit them with no config. Level 0 of the croquis: the default
# template, a menu of the pages, and the editor's view of the text.
#
# A target names each page that the folder gives, and what it shows:
# `title` is the document's title, `nav` the text of each link of the menu,
# with "(current)" after the current page, and `article` the text of each
# block that the editor draws. `carries` is the JSON that the page carries
# for its hydration: the files its render read, and the pages.
background:
  given: a folder
examples:
  - scenario: a markdown file is a page, with the default template and a menu
    source:
      a.md: |-
        # First

        Some text.
    target:
      a.html:
        title: First
        nav: [First (current)]
        article: [First, Some text.]

  - scenario: the pages are in the order of their file names, and each marks itself in the menu
    source:
      b.md: "# Second"
      a.md: "# First"
    target:
      a.html:
        title: First
        nav: [First (current), Second]
        article: [First]
      b.html:
        title: Second
        nav: [First, Second (current)]
        article: [Second]

  - scenario: a page with no heading takes the name of its file as its title
    source:
      notes.md: Some text.
    target:
      notes.html:
        title: notes
        nav: [notes (current)]
        article: [Some text.]

  - scenario: index.md is the home page, written to index.html
    source:
      index.md: "# Home"
      about.md: "# About"
    target:
      about.html:
        title: About
        nav: [Home, About (current)]
        article: [About]
      index.html:
        title: Home
        nav: [Home (current), About]
        article: [Home]

  - scenario: index.md is the first page of its folder, and the other pages keep the order of their file names
    source:
      01-screens.md: "# Screens"
      02-workflow.md: "# Workflow"
      index.md: "# Vision"
      notes/01-today.md: "# Today"
      notes/index.md: "# Notes"
    target:
      index.html:
        nav: [Vision (current), Screens, Workflow, Notes, Today]

  - scenario: a page carries the files its render read, and the pages, as JSON
    source:
      a.md: "# First"
      b.md: "# Second"
    target:
      a.html:
        carries:
          files:
            a.md: { version: 1, text: "# First" }
          pages:
            - { href: a.html, title: First }
            - { href: b.html, title: Second }

  - scenario: a file that is not markdown is not a page
    source:
      a.md: "# First"
      notes.txt: Some text.
    target:
      a.html:
        nav: [First (current)]

  - scenario: a folder with no markdown file is refused
    source:
      notes.txt: Some text.
    error: "the folder holds no markdown file"
```

### Step 2: the sync

A key in the page writes the file. A save of the file by another program,
an agent or another page lands in the page, merged with what the person
typed, with no reload and the caret where it was. A renamed heading
changes the menu and the title of each open page.

::: proposed
**How the sync works in the croquis**
- **A pure `Sync` module** in `src2` holds each markdown file at a
  version, and the file each open page shows. It takes three events (a
  page opens a file, a page saves, a change on disk) and answers the
  messages to send. The fixture below runs it in memory.
- **`serve.mjs` wires it**: a WebSocket through `ws` at
  `./__minidoc/sync`, relative to the page, so it works under maia's
  base; and `fs.watch` on the folder for the changes on disk.
- **The page saves as live's dev page saves**: 300 ms after the last key,
  `Page.write` gives the text, and only the blocks the person changed
  differ. The save names the version it starts from.
- **A file that lands** is read with `Page.read`, its block ids kept from
  the last section with `Identity.read`, and given to `View.land`. The
  merge is the radif binding's: a block changed in the page keeps the
  page's text, and the next save carries it; every other block takes the
  file's. A refused save lands the same way, then saves again on the new
  version.
- **A `pages` message** sets the pages of the carved site, so tilia draws
  the menu again and the `observe` writes the title.
- **A closed socket** (`dev` restarted) reloads the page once the server
  answers again.

Rejected for now: a word merge of a block both sides changed
(`TiliaEditor.Merge`). Its cost: when the person and the disk change the
same block, the person's text wins.
:::

The fixture of the server's side, `packages/core/test2/sync.test.yaml`:

```yaml
feature: The sync of a folder with its open pages
# For a person who edits a page while other programs, agents or other
# pages change the same files. `dev` keeps each markdown file at a version,
# and each open page says the file it shows. A save names the version it
# starts from; a change on disk is sent to the pages that show the file.
#
# `files` is the folder at the start, each file at version 1. Each step is a
# page that opens a file (on the version it holds, 1 when not said), a page
# that saves, or a change on disk. `sent` is
# every message, in order: to the disk, to a page by its number, or to all
# the pages. A message to no page is not sent.
background:
  given: a sync
examples:
  - scenario: a save on the version that stands writes the file, answers the next version, and goes to the other pages of the file
    files:
      a.md: "# First"
    steps:
      - { page: 1, opens: a.md }
      - { page: 2, opens: a.md }
      - { page: 1, saves: a.md, on: 1, text: "# First\n\nMore." }
    sent:
      - { to: disk, writes: a.md, text: "# First\n\nMore." }
      - { to: 1, saved: a.md, version: 2 }
      - { to: 2, file: a.md, version: 2, text: "# First\n\nMore." }

  - scenario: a page that opens on an older version gets the file that stands
    files:
      a.md: "# First"
    steps:
      - { disk: a.md, text: "# First\n\nNew." }
      - { page: 1, opens: a.md, on: 1 }
      - { page: 2, opens: a.md, on: 2 }
    sent:
      - { to: 1, file: a.md, version: 2, text: "# First\n\nNew." }

  - scenario: a save on an older version is refused, with the file that stands
    files:
      a.md: "# First"
    steps:
      - { page: 1, opens: a.md }
      - { disk: a.md, text: "# First\n\nFrom disk." }
      - { page: 1, saves: a.md, on: 1, text: "# First\n\nFrom the page." }
    sent:
      - { to: 1, file: a.md, version: 2, text: "# First\n\nFrom disk." }
      - { to: 1, stale: a.md, version: 2, text: "# First\n\nFrom disk." }

  - scenario: a change on disk goes to each page that shows the file, and to no other
    files:
      a.md: "# First"
      b.md: "# Second"
    steps:
      - { page: 1, opens: a.md }
      - { page: 2, opens: b.md }
      - { disk: a.md, text: "# First\n\nNew." }
    sent:
      - { to: 1, file: a.md, version: 2, text: "# First\n\nNew." }

  - scenario: the server's own write, seen again by the watcher, sends nothing
    files:
      a.md: "# First"
    steps:
      - { page: 1, opens: a.md }
      - { page: 1, saves: a.md, on: 1, text: "# First\n\nMore." }
      - { disk: a.md, text: "# First\n\nMore." }
    sent:
      - { to: disk, writes: a.md, text: "# First\n\nMore." }
      - { to: 1, saved: a.md, version: 2 }

  - scenario: a new markdown file sends the pages to every page
    files:
      a.md: "# First"
    steps:
      - { page: 1, opens: a.md }
      - { disk: b.md, text: "# Second" }
    sent:
      - { to: all, pages: [First, Second] }

  - scenario: a changed first heading sends the pages, and a change elsewhere sends only the file
    files:
      a.md: "# First\n\nText."
    steps:
      - { page: 1, opens: a.md }
      - { page: 2, opens: a.md }
      - { page: 1, saves: a.md, on: 1, text: "# Renamed\n\nText." }
      - { page: 1, saves: a.md, on: 2, text: "# Renamed\n\nMore text." }
    sent:
      - { to: disk, writes: a.md, text: "# Renamed\n\nText." }
      - { to: 1, saved: a.md, version: 2 }
      - { to: 2, file: a.md, version: 2, text: "# Renamed\n\nText." }
      - { to: all, pages: [Renamed] }
      - { to: disk, writes: a.md, text: "# Renamed\n\nMore text." }
      - { to: 1, saved: a.md, version: 3 }
      - { to: 2, file: a.md, version: 3, text: "# Renamed\n\nMore text." }

  - scenario: a removed markdown file sends the pages, and the pages that showed it learn it is gone
    files:
      a.md: "# First"
      b.md: "# Second"
    steps:
      - { page: 1, opens: b.md }
      - { disk: b.md, removed: true }
    sent:
      - { to: 1, gone: b.md }
      - { to: all, pages: [First] }

  - scenario: a save of a file that is not a markdown file of the folder is refused
    files:
      a.md: "# First"
    steps:
      - { page: 1, opens: a.md }
      - { page: 1, saves: ../secret.md, on: 1, text: "x" }
    sent:
      - { to: 1, refused: ../secret.md, reason: "../secret.md is not a markdown file of the folder" }
```

Chrome checks the page's side, on a copy of the croquis folder:

1. A key in the page writes the file, and the other blocks keep their
   bytes.
2. A save of the file by another program changes the text in the page,
   with no reload, and the caret where it was.
3. A word typed in one block and a change on disk to another block both
   stay.
4. Two pages of the same file: a key in one shows in the other.
5. A renamed first heading changes the menu and the title of the page.

::: settled
**Step 2 is built** 2026-11-13
The 9 scenarios of the sync pass, and `node test2/chrome.mjs` checks the
5 above in Chrome, on a folder of its own in the system's temporary
folder. A ninth scenario came while building: a page that opens on an
older version, because the file changed between its render and its
socket, gets the file that stands.

What step 2 showed:
- The editor's own save keeps its row on each block-list change, saved
  or not. So the page keeps its own base for the merge: the last section
  that the server confirmed.
- `Identity.read` gives a block a new id when it keeps less than half of
  its words: `typed` and `typed,` are two words. When the person types in
  that same block meanwhile, the merge sees the person's block as gone,
  and the person's words are lost. A word merge of the block, or a
  likeness by characters for short blocks, would keep them.
:::

### Step 3: `index.html`

When the folder holds an `index.html`, it is the template of every page.
minidoc keeps it as it is written, and fills `<article>` with the page,
`<nav>` with the links, and `<title>` with the page's title.

::: proposed
**How the template works in the croquis**
- **The template is read from the folder**, and the default template is
  the same code with minidoc's own `index.html`. The template is never a
  page, and never served as a file.
- **Two stylesheets of minidoc go in every page, first in its head**:
  the blocks' (`blocks.css` and its theme), which draw a quote or a `:::`
  block, and a new `editor.css`, which holds only what the editor's
  elements need: no outline, the code block's language label, no line
  around a drawn block. The template's own stylesheets come after them,
  so they win. The sober style, `minidoc.css`, goes only in the default
  template.
- **A template with no `<article>` is refused**, since the page has no
  place in it. With no `<nav>`, the page has no menu. With no `<title>`,
  minidoc puts one in the head.
- **A change of `index.html` reloads the open pages**, each once its
  edits are saved. A template changes what is outside the islands, which
  a hydration cannot draw again. This replaces the croquis choice that
  the islands draw again with no reload.

Rejected: the template's example content kept as a pattern for the menu,
such as its first link repeated for each page. It can come with step 4.
:::

The new scenarios of `folder.test.yaml`: the default template's
stylesheets; `index.html` as the template, with the rest as written; no
`<nav>`; no `<title>`; no `<article>`, refused. Of `sync.test.yaml`: a
change of `index.html` reloads every page, and the same text again does
not; a new or removed `index.html` reloads them too.

A Chrome check: a word typed, then a change of `index.html` at once. The
page reloads with the new template, and the file holds the word.

::: settled
**Step 3 is built** 2026-11-13
The 5 new scenarios of the folder and the 2 of the sync pass, and the
Chrome check of the template passes with the 11 before it. Put an
`index.html` with an `<article>` in the folder, and each page takes it.

What step 3 showed:
- The editor's needs are few: `editor.css` is a dozen rules. The
  drawing of a quote or a `:::` block takes the article's leading back
  through one variable, `--minidoc-leading`, which a template may set.
- `index.html` itself is never served: a request for it goes to the
  first page.
:::

### Step 4: images

Today an image is lost: the editor reads `![a cat](cat.png)` as text, and
draws an `!` and a link. An image is a file of the folder, like a page,
and the page shows it, keeps it, and takes a new one from a paste or a
drop.

::: proposed
**How images work in the croquis**
- **The editor reads an image.** A line that holds only an image is an
  atom of the format `image`, whose value is its markdown, written back
  with the same bytes. An image inside a sentence is drawn as an `<img>`
  in its text. Both are changes to the editor's page reader and inline
  reader, in the editor's repo.
- **minidoc gives the `image` rule.** It draws an `<img>` whose `src` is
  relative to the page, as on GitHub and in any markdown editor, so the
  same file shows in the static page, in `dev`, and behind maia.
- **A paste or a drop of an image file** goes through the view's `paste`
  hook. The page names the file, draws it at once from the browser's own
  copy, and sends it to `dev`, which writes it in the folder. The atom
  is `![](name.png)`, saved with the page as any other block.
- **An image changed on disk** is drawn again in each page that shows
  it: the sync sends its new version, and the `src` takes it as a query,
  so the browser does not keep the old one.
:::

::: settled
**A pasted image goes in an `images/` folder, named after its page**
The person pastes into `notes.md`: `dev` writes `images/notes-1.png`, the
next number free, and the page holds `![](images/notes-1.png)`. The
pages stay apart from their images. `assets/` was the other name; a PDF
or a video can make it the better one later.

Rejected: the image beside its page, which mixes the two in the menu's
folder. Rejected: a name from the content's hash, which says nothing to
the person who reads the folder.

Cost: `images/` is the first sub-folder that the sync and the watcher
read.
:::

::: note
**What the editor gives an image**
`TiliaEditor.Image.rule(~image, ~hold, ~replace)` draws an image atom
from a row: loading, uploading with its progress, downloading, missing,
or ready. Its pane holds the placement (float and width) and a
"Replace…" button. It has no name to change. A rule's `view.pane` can be
replaced, and a pane changes the atom with `onChange({value, placement,
uses})`. So minidoc keeps the editor's drawing and gives an image a pane
of its own: the file's name and the alternative text.
:::

::: settled
**A rename moves the file, and rewrites every link to it in the folder**
The person renames `images/notes-1.png` to `images/diagram.png` in the
image's pane. `dev` moves the file, then rewrites each markdown file of
the folder that links the old path. The pages that show those files take
them through the sync, as any change on disk. A rename never breaks a
link.

Rejected: a rename only when the page is the image's one link, which
leaves the other links to the person. Rejected: a rename that copies the
file, which fills the folder with copies.

Cost: a rename writes every page that links the image, in one go.
:::

::: settled
**This session changes the editor's readers, with their scenarios**
The page reader makes a line that holds only an image an atom of the
format `image`, written back with the same bytes; the inline reader draws
an image inside a sentence as an `<img>`. The scenarios go first in the
editor's own fixtures, then the build, then the editor's checks. Nothing
else of the editor's open work is touched, and its session gets a
handoff.

Rejected: a handoff to the editor's session, as the copied table's
header was. The croquis would wait for it.
:::

::: settled
**A pasted image has an empty text, and its pane opens on the text field**
`![](images/notes-1.png)`. The image's pane opens at once after the
paste, its focus on the text field: the person describes the image in
one go, or presses Escape. A screen reader says "image", not a file
name.

Rejected: the name of the pasted file, which says nothing of the image.
Rejected: a text that a model writes, a call to a service at each paste.
:::

::: proposed
**An image inside a sentence waits; step 4 is the image on its own line**
The fixture keeps `See ![a cat](cat.png) here.` as text, as the editor
reads it today. To draw it, the page writer must write an atom inside a
line of prose back with the same bytes, which it does not do yet. That
is a later step of the editor, recorded in the plan.
:::

The fixtures of step 4:

- **The editor's `Page.yaml`**, 7 new scenarios: a line that holds only
  an image is an `image` atom, with its title, with no text, between
  paragraphs; an image inside a sentence stays text, and so does an
  image with a line of text under it; an image's new text is written on
  its line, and the rest keeps its bytes.
- **`folder.test.yaml`**, 2 new scenarios: an image line is drawn as an
  `<img>` relative to the page; the folder's images go with the pages in
  what the page carries.
- **`sync.test.yaml`**, 7 new scenarios: a page stores a pasted image
  under the name it asks; a name already taken takes the next one free;
  an image is stored only in `images/`, and only as an image; a rename
  moves the image and rewrites every page that links it; a rename to a
  taken name is refused; an image changed on disk goes to every page at
  its next version; a removed image leaves the images.

Chrome checks the page:

1. An image line shows the image, served and hydrated.
2. A pasted image shows at once, is written to `images/a-1.png`, and its
   pane opens on the text field; the text typed there is written in the
   file.
3. A rename in the pane moves the file, rewrites another page that links
   it, and the image still shows.
4. An image changed on disk is drawn again.

::: proposed
**The steps of step 4**
1. The editor: the page reader and writer of an image line, with their
   scenarios, then the editor's checks.
2. The site: the folder's images, read with the pages and carried by
   each page.
3. The sync: an image stored from a page (its bytes in base64 over the
   socket), a rename that moves the file and rewrites its links, and
   the version of each image; `serve.mjs` writes, moves, and watches
   `images/`.
4. The page: `TiliaEditor.Image.rule` draws the image, ready from its
   file, or uploading from the browser's own copy until `dev` stores
   it; minidoc's pane holds the name and the text; the `paste` hook
   names the file `images/<page>-<n>.<ext>`.
:::

::: settled
**Step 4 is built** 2026-11-14
The 7 scenarios of the editor's `Page.yaml`, the 2 of the folder and the
7 of the sync pass. `node test2/chrome.mjs` checks the 4 above in Chrome,
with the 12 before them. The editor's suite has no new failure, and 5
of its failures before now pass.

What step 4 showed:
- `TiliaEditor.Image.rule` reads an image from a row of the atom's
  `uses`, not from its markdown. So minidoc draws its own `<img>` and its
  own pane, in `Picture.res`, and does not keep the editor's drawing.
- The editor drops a pasted atom's pane. The page selects the pasted
  image just after the paste, so its pane opens on the text field.
- The editor refuses a drop (`insertFromDrop`). Step 4 takes a paste
  only, and a drop waits in the plan.
- The page editor of today's `dev`, `@minidoc/live/edit`, reads an image
  line as an `image` atom too. It draws it as an `<img>`, with no pane.
  A fixture and a Chrome check of `pnpm docs:edit-check` cover it.
:::

### Step 5: components

Level 2, as taught above: an element of `index.html` names a component
in `data-component`, minidoc gives `contents` and `menu`, and the
folder's `components/` holds the site's own, in `.jsx`.

::: settled
**The contents read the editor's headings, and link to their slugs** 2026-11-14
The page publishes its headings, from the editor's document, at each
change: the level, the text and the slug of each. `contents` draws them.
At the render, they come from the same reading as the page, so the
hydration has no mismatch. A heading's slug is its text, as on GitHub:
the links of tilia's and radif's websites are slugs today.

The editor draws a heading with its block id, which it needs. So the
page leads a link to a slug to its heading: a click on it, or a page
opened with it.

Rejected: the contents read the file's text again. A block that the
person adds takes an id from the editor, and a new reading gives it
another one. Rejected: a link to the block id. It changes with the text,
and no other site can link to it.

Cost: the static HTML of the build, a later step, must give each
heading its slug as its id.
:::

::: technical
**How the croquis builds components**
- The server finds `[data-component]` and `<nav>` with linkedom, and
  draws each with `renderToString`. The client hydrates each element as
  its own React root.
- esbuild builds `components/*.jsx` twice: for Node, to draw the pages,
  and for the page. `react` resolves to minidoc's own copy, and the JSX
  needs no import. A change of a file of `components/` builds them again
  and reloads the open pages, once their edits are saved.
- minidoc hands each component plain values, and draws it again when
  they change. A component of the site learns no hook.
- `contents` and `menu` are ReScript, in minidoc.
:::

The fixtures of step 5:

- **`folder.test.yaml`**, 6 new scenarios. A scenario gives the folder's
  files: `index.html`, the pages, and `components/*.jsx`.
  1. `data-component="contents"` shows the `##` and `###` headings, a
     `###` in a list under its `##`, each linked to its slug.
  2. Two headings with one text take `-1` after the second.
  3. A component of the folder draws in each element that names it, and
     keeps the element's attributes.
  4. `components/menu.jsx` replaces the menu in `<nav>`.
  5. A name that no component has is refused, with the name.
  6. A page carries its headings for its hydration.
- **`sync.test.yaml`**, 1 new scenario: a change of a file of
  `components/` reloads every page.

Chrome checks the page, on a folder with an `index.html` that holds
`<aside data-component="contents">` and `<footer
data-component="count">`, and `components/count.jsx`:

1. The contents and the count show, hydrated with no error.
2. A heading typed in the page shows in the contents at once, and a
   click on its link leads to it.
3. A new file on disk changes the count.
4. A change of `components/count.jsx` reloads the page with the new
   component.

::: proposed
**The steps of step 5**
1. The render: each element that names a component, `<nav>` as `menu`,
   and the page's headings with their slugs.
2. `contents`, and the slugs.
3. The page publishes its headings at each change, and leads a link to
   a slug to its heading.
4. `serve.mjs` builds `components/` for Node and for the page, and
   builds it again on a change.
:::

::: settled
**Step 5 is built** 2026-11-14
The 6 new scenarios of the folder and the 1 of the sync pass, and
`node test2/chrome.mjs` checks the 4 above in Chrome, with the 16 before
them. Put `<aside data-component="contents"></aside>` in `index.html`,
and the page shows its contents.

What step 5 showed:
- A component gets plain values, and minidoc draws it again when they
  change. So a component of the site needs no tilia and no hook, and
  `leaf` is not needed.
- A component that does not build keeps the last good build, and each
  page shows the error until it builds.
- The callouts that the editor draws took their space from three
  places: the theme's padding, the label's own line, and the page's
  margin after each paragraph. Now the label is a small word at the top
  right, the text flows around it, and an empty byline takes a line only
  while the caret is in its callout. A fifth Chrome check holds it.
:::

### What tilia's and radif's websites need

Step 5 ends level 2: a folder of notes, with a template and parts of its
own. tilia's and radif's websites need much more. This is what each one
uses today, and where the croquis stands.

| A site uses | tilia | radif | The croquis after step 9 | The step |
| --- | --- | --- | --- | --- |
| A page made of several files: the guide's chapters, the API's entries | yes | yes | yes: `sections` | step 6 |
| Frontmatter: a menu label, an eyebrow, the API's fields | yes | yes | yes: `data-front`, `nav`, and the components read it | step 6 |
| Sub-folders: `guide/`, `api/objects/`, `brief/`, `pages/` | yes | yes | yes | step 6 |
| A link to a heading or a section by its slug: `api.html#make` (201 in tilia) | yes | yes | yes | steps 5 and 6 |
| Callouts of its own: tilia's `story`, `pro` and `def` | yes | yes | yes: `<meta name="callout">` | step 6 |
| A menu of its own: a package switcher, the brief and the working menus | yes | yes | yes, with a component in `nav` | step 5 |
| The changelog, and the last release on the home page | wanted | wanted | the blocks only, with no `read` | [The changelog in a folder](#the-changelog-in-a-folder) |
| A template for each kind of page: home, guide, API | yes | yes | yes: `data-template`, and a frame for each section | step 7 |
| Code in colours, and tilia's TypeScript and ReScript pair | yes | yes | yes, with the switch in a built page | steps 8 and 9 |
| A static build to a folder, with plain HTML | yes | yes | yes: `minidoc build` | step 9 |
| Outputs that are not HTML: redirects, `llms.txt` | yes | no | yes: `moved`, and `llms.txt` | step 9 |
| Pages from data: `ROOT-TYPES.yaml`, the count of scenarios | no | yes | yes: a component reads the file its element names in `data-file` | step 11 |
| Blocks of its own: radif's drawings, KaTeX | no | yes | no | step 10 |

::: proposed
**After step 5, the croquis takes the steps that tilia needs, then radif's**
tilia's website is the smaller one, with no data pipeline. So it goes
first.

6. Sections and frontmatter: a page made of several files, its
   sub-folders, and a slug for each section and each heading, as the
   links of both sites use today.
7. A template for each kind of page, named by the frontmatter.
8. Code in colours, and a pair of code blocks shown one at a time.
9. The build: plain HTML in an output folder, redirects and `llms.txt`.
   Then tilia's website moves.
10. Pipelines for YAML and for files outside the folder, and the site's
    own blocks. Then radif's website moves.

Rejected: tilia's website on the croquis after step 5. It has neither
sections, slugs, frontmatter nor a build.

Cost: five more steps before a real site moves.
:::

### Step 6: a page of several files

tilia's Guide is one page. Its head is `guide.md`, and its thirteen
chapters are the files of `guide/`. Each chapter is edited on its own,
and the page reads them in order, as one story. The API is one page too,
with one file for each entry. Step 6 gives a folder three things: a page
made of several files, the frontmatter in the template, and callouts of
the site's own.

#### A page names its sections

```markdown
---
sections: guide/*.md
nav: Guide
eyebrow: Guide · v6.x
---
# The Guide

A reading path through tilia, in order.
```

```markdown
## A living object

Everything in tilia starts with two moves.

::: story
Claudine's first task is the first scenario.
:::
```

You get:

- `guide.md` is the page `guide.html`. Its own text comes first, then
  each section, in the order of the file names.
- `guide/03-a-living-object.md` is a section, not a page. It has no
  HTML file and no place in the menu.
- The section's slug is its file name without the number:
  `a-living-object`. `guide.html#a-living-object` leads to it.
- The section's title is its first heading. You edit it in place, as any
  other text. The contents follow it after the editor's pause.
- `sections` takes one glob or a list of them. The API lists its groups
  in turn: `[api/objects/*.md, api/effects/*.md]`.
- A markdown file in a sub-folder that no page names is a page of its
  own. `notes/today.md` is `notes/today.html`, and its links and
  stylesheets are relative to it.

::: settled
**The file name gives a section its slug and its place** 2026-11-16
`01-drawn-before-built.md` is the first section, and its slug is
`drawn-before-built`. A `slug` or a `sort` in the frontmatter changes
nothing. A file name is the one place for both: a link stays when the
title changes, and the order shows in any file list.

Rejected: `slug` and `sort` in the frontmatter, as in today's
`config.yaml`. They repeat the file name, and the two can disagree.

Cost: tilia's 94 files lose `slug` and `sort`. Each of their slugs is
already the file name without its number.
:::

::: settled
**A section is drawn in its own element, and its title heading takes no slug** 2026-11-16
Each section is a `<section id="a-living-object">` in `<article>`, after
the page's own text. Its first heading takes no slug of its own, so the
page has one id for it. `contents` links that heading to the section.
The other headings take their slugs as before, unique over the whole
page.

Rejected: one heading id and no element. A section needs an element
anyway, because each file is its own editor.
:::

::: settled
**Each section is its own editor, and saves to its own file** 2026-11-16
The page opens each of its files: the head and every section. A key
typed in a section changes that section's file, and nothing else. A
new block at the end of a section stays in that section. A new section
is a new file. A file that appears on disk and matches the glob becomes
a section of every open page that names it, at once.

Rejected: one editor over the whole page, which splits its blocks into
files on save. The editor has no such engine, and a block on the border
of two files has no clear home.

Cost: the caret does not cross from one section to the next with the
arrow keys, until the editor gives a way to do it.
:::

#### The frontmatter in the template

An element of `index.html` with `data-front` shows the value of that
key of the page's frontmatter:

```html
<p class="eyebrow" data-front="eyebrow"></p>
<p class="lead" data-front="lead">A page with no lead shows this.</p>
```

- A text, a number, a date or a yes or no shows as written.
- When the page has no such key, the element keeps what you wrote.
- A list or a map shows nothing. A component reads it.
- A key is read whole: `signature.ts` is one key.

A component gets the frontmatter too. `page.front` is the page's,
`page.sections` gives each section its `slug`, `title`, `nav`, `file`
and `front`, and each page of `pages` has its `front`:

```jsx
export default function Entries({ page }) {
  return (
    <ul>
      {page.sections.map((s) => (
        <li key={s.slug}><a href={`#${s.slug}`}>{s.front.label}</a></li>
      ))}
    </ul>
  );
}
```

`nav` in a page's frontmatter names the page in the menu. Without it,
the menu shows the title.

::: settled
**The page does not show its frontmatter as fields, in step 6** 2026-11-16
The frontmatter stays a text of the file. A value changed on disk, by
you or an agent, lands through the sync, and each element and component
that reads it draws again. The editor's `FrontFields` can come later,
as a panel.

Rejected for step 6: the fields above the text. tilia's API entries
have ten keys each, and ten inputs over each entry make the page a form.
:::

::: settled
**The frontmatter opens in a panel, one file at a time** 2026-11-27
A file with a frontmatter shows a "Frontmatter" button in its right
margin, at its first line, when the mouse is over the file. A click
opens the editor's `FrontFields` above the text of that file. A second
click or Escape closes it.

- A text, a number, a date or a yes or no is a field.
- A list or a map shows as YAML. You edit it in the file.
- A change saves with the file, 300 ms after the last key, as a word
  does. The YAML keeps its comments, its order and its spaces.
- Each `data-front` element and each component shows the new value
  once the file is saved.
- The button and the panel take their look from minidoc's `editor.css`.

Rejected: the fields always above the text, for the reason of step 6.

Cost: the page cannot add or remove a key. A file with no frontmatter
has no button.
:::

::: settled
**Each file gives its frontmatter to the page at each change, as it gives its headings** 2026-11-27
A value typed in a field showed late: a `data-front` element and a
frame read the page's frontmatter from the server. The value waited
300 ms for the save, then for the server to write the file, read every
page again and send the `pages` back.

Each file of the page already puts its headings in a tilia map, and the
contents draw at the key press. Its frontmatter now goes into a second
map of the same kind, `fronts`, from the engine's value, at each change.

- The page's frontmatter and each section's frontmatter read that map
  first, then what the server sent.
- A `data-front` element, a frame and a component draw the new value at
  the key press.
- The menu and the title still follow the server: a `nav` or a `title`
  shows once the file is saved.

Rejected: a new text of the page sent for each key, through the server.
The wait is the round trip.

Cost: a second map beside the headings, which each file fills and
empties.
:::

#### Callouts of the site's own

tilia writes `::: story`, `::: pro` and `::: def`. A site names its own
callouts in `index.html`, one `<meta>` each, the name first and then the
label:

```html
<meta name="callout" content="story Story">
<meta name="callout" content="pro Pro tip">
<meta name="callout" content="def Definition">
```

The editor draws them as it draws `note` or `settled`: a callout of the
kind, with its label, which you edit in place. Its class is
`callout--pro`, so the site's stylesheet gives it its look. A name that
is already a block of minidoc, such as `states`, is refused.

::: settled
**A site names its callouts in its template** 2026-11-16
The template is the one file that each page of the site shares, and its
stylesheet styles the callouts. A `<meta>` is plain HTML, and the
template's author already writes the head.

Rejected: a key in the head page's frontmatter. Each page would repeat
it. Rejected: a `callouts/` folder. A label is one word, not a file.
Rejected: a config file. The croquis has none, by design.

Cost: a folder with no `index.html` has only the common callouts.
:::

The fixtures of step 6:

- **`sections.test.yaml`**, a folder in the shape of tilia's guide and
  API: the sections in order, their slugs, a list of globs, a page in a
  sub-folder, the contents, what the page carries, `data-front`, a
  component that reads the frontmatter, `nav`, the callouts, and the
  refusals.
- **`sections-sync.test.yaml`**: a section file is not a page, a save of
  a section writes its file, a new heading or a new file sends the
  pages with their sections.

Chrome checks, on a copy of tilia's guide:

1. The page shows its head, then each chapter in order, hydrated with
   no error.
2. A word typed in a chapter is saved to that chapter's file only.
3. A chapter's heading typed anew changes the contents.
4. A new chapter file on disk shows in place, in its order.
5. A word typed in a `::: pro` callout is saved, and the callout keeps
   its kind.
6. `guide.html#a-living-object` opens at the chapter.

::: settled
**Step 6 is built** 2026-11-16
The 19 scenarios of `sections.test.yaml` and the 6 of
`sections-sync.test.yaml` pass, and `node test2/chrome.mjs` checks the 6
above in Chrome, on a copy of the twelve chapters of tilia's guide. Put
`sections: guide/*.md` in the frontmatter of `guide.md`, and the page
shows each chapter.

Three things came while building:

- Each section's editor puts the section's slug before the ids of its
  blocks, so two files of a page never share an id.
- A folder that is refused while `dev` runs, such as a file that two
  pages name, shows its reason in place of each page, and the open pages
  keep what they show.
- An edited block takes the editor's spelling, `_word_` for `*word*`.
  Each other block of the file keeps its bytes.

Not done: an element with `data-front` whose key leaves the frontmatter
keeps the last value until the page loads again.

Before tilia's website moves, each of its chapters takes its title as
its first heading. Today the title is in the frontmatter.
:::

### The changelog in a folder

A project shows that it is alive: the date and the version of its last
release on the home page, and its changes on a page of their own. The
format of `CHANGELOG.md` and the two blocks that read it are on [the
blocks' Changelog page](./blocks.html#changelog). A folder uses them in
two places.

In a page, write the block. Its path is relative to the page's file, as
an image's path is:

```markdown
# Changes

::: changelog ../../tilia/CHANGELOG.md
:::
```

In the template, name a component, and give the file in `data-file`. Its
path is relative to `index.html`, as the template's links are:

```html
<div class="latest" data-component="release" data-file="../tilia/CHANGELOG.md"></div>
```

You get:

- `release` draws the last release: its version, its date and its
  changes. `changelog` draws every entry, the newest first.
- The file can be outside the folder. A package keeps its changelog
  beside its `package.json`, and its site reads it there.
- minidoc reads the file and never writes it. You edit the path in the
  page, not the changes.
- `dev` follows the file. A release written to `CHANGELOG.md` reloads
  the open pages, once their edits are saved, as a change of the template
  does.
- A path that leads to no file shows its reason in place of the block or
  the element. Later, the build stops on it.
- An element that names `release` or `changelog` with no `data-file` is
  refused, with the name.
- The element holds the drawing, so make it a `<div>`, not a `<p>`: a
  release is a paragraph, and a paragraph cannot hold another.

::: settled
**minidoc reads a changelog for its blocks and its two components** 2026-11-18
The croquis gives the blocks their `read` option, `(path, page) =>
text`: it resolves the path from the file that holds the block. `dev`
reads each file that a block or a component names before it draws a
page, and watches it, in the folder or outside it. The page carries the
texts it read, so it hydrates with them.
`release` and `changelog` are components of minidoc, in ReScript, as
`contents` and `menu`. They draw the same HTML as the blocks.

Rejected: a component of the site that reads the file. A `.jsx` file
gets plain values, and cannot read the disk.

Cost: a component of minidoc reads an attribute, `data-file`. The other
components read no attribute.
:::

The fixtures:

- **`folder.test.yaml`**, 5 new scenarios: a `::: changelog` block reads
  its file relative to the page, and the page carries its text; a
  `::: release` block in a page of a sub-folder; the `release` component
  reads `data-file`; a path to no file shows its reason; a `release`
  with no `data-file` is refused.
- **`sync.test.yaml`**, 2 new scenarios: a change of a file outside the
  folder that a block reads reloads every page; a markdown file of the
  folder that a block reads is a page too, and its change reloads every
  page.

Chrome checks, on a copy of tilia with its `CHANGELOG.md`:

1. The home shows the last release in its header, and the changelog in
   its text, hydrated with no error.
2. A new release written to `CHANGELOG.md` shows at once.

::: settled
**The changelog in a folder is built** 2026-11-18
The 5 scenarios of the folder and the 2 of the sync pass, and `node
test2/chrome.mjs` checks the 2 above in Chrome, with the 30 before them.
Put `<div data-component="release" data-file="CHANGELOG.md"></div>` in
`index.html`, and each page shows the last release.

What it showed:

- A change of tilia's changelog holds quotes. linkedom, on the server,
  cut that text in two at each `&quot;`, and the page did not hydrate.
  `@minidoc/live` now joins the texts in a row of a block's HTML, so the
  server and the browser draw one text.

Not done: a block typed in the page that names a new file shows "leads
to no file" until the page loads again.
:::

### Step 7: a template for each kind of page

tilia has four kinds of page: the home, the guide, the API and the
error page. They share the head, the header with the package switcher,
and the footer. They differ in the rest. The guide has a list of its
chapters beside the chapters. The API has an index of its entries,
group by group. The home has a hero with a code example.

All the kinds stay in the one `index.html`. Any element that belongs
to one kind names it in `data-template`: a `<div>`, a `<nav>`, a
`<section>`, a `<script>`, whatever the design needs. The kinds share
the rest:

```html
<body>
  <header>tilia, the package switcher, the menu</header>

  <section class="hero" data-template="home">The hero, with its code example</section>
  <nav class="toc" data-template="guide" data-component="contents"></nav>
  <div class="api-index" data-template="api" data-component="entries"></div>

  <main>
    <p class="eyebrow" data-template="guide" data-front="eyebrow"></p>
    <article></article>
  </main>

  <footer>npm, GitHub, the license</footer>
  <script data-template="api" src="scroll-spy.js"></script>
</body>
```

A page names its kind in its frontmatter:

```markdown
---
template: guide
sections: guide/*.md
eyebrow: Guide · v6.x
---
# The Guide
```

You get:

- `template: guide` keeps each element whose `data-template` names
  `guide`, and removes each element that names another kind. An element
  with no `data-template` stays on every page.
- A page with no `template` is a `default` page.
- `data-template` can be on any element, at any depth: the hero, the
  guide's list of chapters, the API's script. It can name several
  kinds: `data-template="guide errors"`.
- `<html>` takes the page's kind, `data-template="guide"`, so the
  stylesheet styles an element that the kinds share, such as
  `<article>`, by kind.
- Open `index.html` in a browser, and you see every kind, one under the
  other, with their parts and their blocks. You style them side by side.
- A page of a sub-folder uses the same kinds. `react/api.md` with
  `template: api` is an API page too.
- A folder whose `index.html` has no `data-template` works as before:
  each page is a `default` page, and keeps every element.

These are refused, with the reason:

- a `template` that no element of `index.html` names;
- a kind that keeps no `<article>`, or keeps two.

::: settled
**The kinds of page are in the one `index.html`, marked by `data-template`** 2026-11-18
`index.html` stays the one template of the site, as at level 1. Any
element, of any tag, names the kinds it belongs to in `data-template`;
the kinds share every other element. A page picks
its kind with `template` in its frontmatter, as the frontmatter holds
the rest of a page's settings. The kinds are plain HTML, side by side,
in the file that a designer already opens in a browser.

Rejected: a file for each kind, in a `templates/` folder. The kinds are
then apart, and the parts they share are repeated, or kept in a frame
that holds only `<main>`. Rejected: the file name picks the kind,
`api.md` is an API page. A note named `api.md` would then take the API's
look, with nothing written to say so.

Cost: `index.html` grows with each kind. tilia's has four.
:::

#### A frame for each section

tilia's files stay as they are. An API entry keeps its `label`, its
`summary`, its two signatures and its version in its frontmatter, and
its text has no heading. A chapter keeps its `title`, its `chapter`
number and its `refs`. The template draws them, in a frame around each
section.

```markdown
---
label: make(gc?)
module: core
since: "1.0"
summary: Create an isolated Tilia context with its own reactive world.
signature.ts: "function make(gc?: number): Tilia"
signature.res: "let make: (~gc: int=?, unit) => tilia"
---
`make` creates a context object containing the Tilia API.
```

A `<section>` in the template's `<article>` is the frame. `data-front`
in it reads the section's frontmatter, and `<slot>` is the place of the
section's text. Each kind keeps its own frame by `data-template`, in
the one `<article>`:

```html
<article>
  <section class="entry" data-template="api">
    <header>
      <h2><a href="#" data-front="label"></a></h2>
      <p class="tags"><span data-front="module"></span><span class="since" data-front="since"></span></p>
    </header>
    <p class="summary" data-front="summary"></p>
    <pre><code class="language-typescript" data-front="signature.ts"></code></pre>
    <pre><code class="language-rescript" data-front="signature.res"></code></pre>
    <slot></slot>
  </section>

  <section class="chapter" data-template="guide">
    <p class="kicker" data-front="chapter"></p>
    <h2><a href="#" data-front="title"></a></h2>
    <slot></slot>
    <p class="xref" data-component="refs"></p>
  </section>
</article>
```

You get:

- Each section of the page is drawn in a copy of the frame. The
  `<section>` takes the section's slug as its `id`, and keeps its own
  attributes.
- An element with `data-front` shows that key of the section's
  frontmatter, by the rules of the page's: a text, a number, a date or a
  yes or no shows as written; a missing key keeps the template's text.
- `<slot>` takes the section's text, the editor on its file. A frame with
  no `<slot>` takes the text at its end.
- `href="#"` in a frame leads to the section: `#make`.
- A component in a frame gets a third prop, `section`: its `slug`,
  `title`, `file` and `front`. A list, such as `refs`, is drawn by a
  component: `components/refs.jsx`.
- The frame is not edited in the page. A value changed in the file, by
  you or an agent, lands through the sync, and the frame draws it again.
- A section whose text has no heading takes `title` of its frontmatter
  as its title, in `page.sections` and in the menu of sections.
- After step 8, the two `<pre>` are coloured, and they make a pair, as
  two code blocks in a row do.
- A page with no section, and an `<article>` with no `<section>`, work
  as before. The rest of the template's article is still an example.
- A kind that keeps two frames in its `<article>` is refused, with the
  reason.

::: settled
**A section's frame reads its frontmatter, and the source files stay as they are** 2026-11-18
The frontmatter holds the facts of an entry: its label, its version, its
signatures. The frame of the template places them, as `data-front` does
for a page. The text of the file stays the prose. So tilia's 74 entries
and 12 chapters move with no change, and an agent edits a fact in the
frontmatter, where it is easy to find.

Rejected: the entry writes its tags and version as a line of its text.
It changes 86 files, and mixes the facts with the prose. Rejected: a
component for the whole frame. A designer then writes JSX for what is
plain HTML.

Cost: the frame is drawn from the frontmatter, so the person edits those
values in the file, not in the page. The todo "tilia's chapters open
with their title as a first heading" goes: the frame draws the title.
:::

The fixtures:

- **`templates.test.yaml`**: a page of a kind keeps its elements and
  loses the others' kinds; an element with no `data-template` stays; a
  page with no `template` is `default`; `data-template` on a `<div>`, a
  `<nav>` and a `<script>`, at any depth; an element of two kinds;
  `<html>` takes the kind; a page of a sub-folder with a kind;
  `data-front` and a component in a kind; an `index.html` with no
  `data-template`; and the two refusals.
- **`frames.test.yaml`**: each section in a copy of the frame, with its
  slug as `id`; `data-front` reads the section's frontmatter; `<slot>`
  holds the text, and a frame with none takes it at its end; `href="#"`
  leads to the section; a component gets `section`; a section with no
  heading takes `title` of its frontmatter; a frame for each kind in one
  `<article>`; an `<article>` with no `<section>`; a kind with two
  frames, refused.

Chrome checks, on a copy of tilia's guide and API:

1. The guide shows its own kind: each chapter in its frame, with its
   number, its title and its refs, hydrated with no error.
2. The API shows its own kind: each entry in its frame, with its label,
   its version and its signatures, hydrated with no error.
3. A version changed in an entry's file shows in its frame, with no
   reload.
4. A change of the API's frame in `index.html` shows on the open API
   page.

::: settled
**Step 7 is built** 2026-11-18
The 10 scenarios of `templates.test.yaml` and the 8 of
`frames.test.yaml` pass, and `node test2/chrome.mjs` checks the 4 above
in Chrome, with the 32 before them. tilia's 12 chapters and 19 entries
of its core API show in their frames, copied with no change.

What it showed:

- A component in a frame hydrates with the article, not as a part of
  the template. A part and a `data-front` element of the template are
  those outside `<article>`.
- Each component that `index.html` names is checked in every kind, so a
  name typed wrong in the API's frame is refused on a guide page too.
- A page whose `template` changes in its frontmatter loads again, in its
  new kind.
:::

### Step 8: code in colours

minidoc colours each code block by its language, at render and in the
page while you type:

````markdown
```typescript
const card = tilia({ front: "gato", interval: 3 });
```
````

- The languages: `ts` or `typescript`, `js`, `jsx`, `json`, `yaml`,
  `sh`, `html`, `css`, `markdown`, `res` or `rescript`, and `gherkin`. A
  block in another language, or with none, shows as plain text.
- Each word takes a class, such as `token keyword`. The default style
  colours them, light and dark. A site's stylesheet gives its own
  colours.
- The page in `dev` and the built page draw the same HTML.

#### A pair of languages

tilia shows each example in TypeScript and in ReScript, one at a time.
The reader picks one, and each page of the site keeps that choice. The
template names the languages of the pair, one `<meta>` each, the
language first and then its label:

```html
<meta name="code-pair" content="typescript TS">
<meta name="code-pair" content="rescript RES">
```

Write the two blocks one after the other, with nothing between them:

````markdown
```typescript
const card = tilia({ front: "gato" });
```

```rescript
let card = tilia({front: "gato"})
```
````

You get:

- The two blocks are one example. One shows at a time, with a switch
  that shows the two labels.
- A click on the switch changes each pair of the page. The browser
  keeps the choice, for every page of the site and after a reload.
- `?code=rescript` in a link opens the page with ReScript.
- The choice is set before the page paints, so a ReScript reader never
  sees the TypeScript first.
- In `dev`, a pair shows its two blocks, each with its label, so you
  edit both. The switch is the reader's: it comes with the built page of
  [step 9](#step-9-the-build).
- A block alone, or two blocks of languages that no `<meta>` names,
  shows as before.

::: settled
**Two blocks in a row make a pair when the template names their languages** 2026-11-18
The template names the two languages with `<meta name="code-pair">`. We
did not pair any two blocks in a row of two languages: a shell command
followed by its output in JSON would then become a pair by accident.
:::

::: technical
**How step 8 colours code**
- Prism, as minidoc's docs and tiliajs.dev do today. It runs in Node
  and in the browser, and it is synchronous, so the page colours a block
  at each key. Prism has a ReScript grammar.
- Rejected: Shiki. It loads its grammars and its engine before it draws,
  and it is much larger.
- The editor's code block takes a `highlight` from minidoc. Read only,
  the coloured words replace the code. While the page is edited, the
  code stays plain text, and transparent, under a coloured layer.
- Prism's core and its grammars load from `prism.mjs`, not `prismjs`
  itself: its plugins would colour the page on their own.
- The choice is `data-code` on `<html>`, and the stylesheet hides the
  other block.
:::

::: settled
**A pair is a mark on each of its two blocks** 2026-11-18
Each `<pre>` of a pair takes `data-pair="TS RES"`. The stylesheet shows
the two labels in the block's language label, and a click on a label
changes the choice. The editor takes one hook, `highlight`, and draws
the HTML and the attributes it gives.

Rejected: a `<figure>` around the two blocks. The editor draws each
block alone, in one flat list, and a `<figure>` breaks that list: the
caret, the ids and the selection cross it.
:::

The steps:

1. The editor takes `highlight`: the HTML of a code block's
   words, and the attributes of its `<pre>`.
2. minidoc gives it Prism, with the languages above, at render and in
   the page.
3. The template's `<meta name="code-pair">`, a pair's mark, and
   `data-code` on `<html>`.
4. The switch, the choice kept by the browser, `?code=`, and the script
   that sets the choice before the page paints.
5. The default style's colours, light and dark.

::: settled
**The switch of a pair is the reader's** 2026-11-18
In `dev`, a pair shows its two blocks, each with its label, so you edit
both. The switch, the hidden block, the browser's memory and `?code=`
come with step 9's built page, which is static, and their Chrome checks
run there. Step 4 above moves to step 9.

Rejected: a button over the pair in `dev`. A click would hide the other
block, which you could then not edit until you switch back. In `dev`, a
block's language label is text you type in, so it cannot be the switch.
:::

::: settled
**Step 8 is built, but for the switch** 2026-11-18
The 7 scenarios of `code.test.yaml` pass, and `node test2/chrome.mjs`
checks 3 more in Chrome, with the 36 before them.

What it showed:

- The editor's layer starts with the language on a line of its own.
  minidoc puts the language at the right of the code's first line, so
  its stylesheet hides that line of the layer. The layer then sits on
  the code's text, at most 1 px apart.
- `prismjs` itself loads a plugin that runs whenever it finds a
  `document`, as the server's has. minidoc loads Prism's core instead,
  set to colour nothing by itself.
:::

Cost: tiliajs.dev reads `?lang=res` and `data-lang` today. Its links
with `?lang=` change to `?code=`, and its stylesheet to `data-code`.

The fixtures:

- **`code.test.yaml`**: a block in each language, a block in an unknown
  language, a pair, a block alone of a pair's language, two blocks in a
  row of languages that no `<meta>` names, and a `<meta name="code-pair">`
  with no label, refused.

Chrome checks, on a pair and a block alone:

1. Each code block shows its colours in a layer while the page is
   edited, and the pair is marked, hydrated with no error.
2. The coloured layer sits on the code's text, letter for letter.
3. A word typed in a code block keeps its colours, and is saved.

The switch's check moves to step 9: a click on the switch shows ReScript
on every example of the built page, and a reload keeps it, and so does
the API page.

### Step 9: the build

```sh
minidoc build tilia/ dist/
```

The build writes the site as plain files, for any static host.

- Each page is an HTML file at its place: `guide.md` is
  `dist/guide.html`, and `react/api.md` is `dist/react/api.html`.
- A page is what `dev` draws, with no editor: the template, the text and
  the components, drawn once. It loads no React, no editor and no
  socket. Each heading takes its slug as its `id`, and each section its
  `<section id>`.
- The scripts of your template stay. minidoc adds only the small script
  of the code pairs.
- The code pairs of [step 8](#step-8-code-in-colours) take their switch:
  one block of each pair shows, and a click on the switch changes every
  pair of the page. The browser keeps the choice for every page, and
  `?code=rescript` opens a page with ReScript. The script sets the
  choice before the page paints.
- Each other file of the folder is copied at its place: `images/`,
  `style.css`, `fonts/`, `NOTICE.txt`. The markdown files, `index.html`,
  `components/` and the hidden files are not copied.
- A symbolic link is copied as the file that it leads to. tilia's
  `llms.txt` is the package's own file, outside the folder: a link to it
  copies it.
- The build empties `dist/` first. It refuses an output folder that is
  the folder itself or holds it.
- A refused folder stops the build with the reason, and nothing is
  written.

When the folder holds no `llms.txt`, minidoc writes one: the site's
title, then a link to each page in the menu's order, with its
`description` from the frontmatter.

#### Old links still land

tilia has moved its pages and anchors many times. `docs.html#carve` is
now `api.html#carve`. `guide.html#leaf` is now `react/api.html#leaf`. A
page or a section names the old places that lead to it, in `moved`:

```markdown
---
moved: [docs.html#carve, guide.html#carve]
---
## carve
```

```markdown
---
template: guide
sections: guide/*.md
moved: [docs.html, guide-fr.html]
---
# The Guide
```

You get:

- An old place is a file, `docs.html`, or a file and a place in it,
  `docs.html#carve`. Its path is relative to the folder.
- When the old file is no page of the site, the build writes it: a small
  page that leads to the new place, with `<meta http-equiv="refresh">`
  and a script for its places. `docs.html#carve` leads to the `carve`
  section, and `docs.html` alone to the Guide.
- When the old file is a page, that page leads the old place to the new
  one, when no element of the page has that `id` any more:
  `guide.html#tilia` leads to `api.html#tilia`.
- `dev` leads them too, so you try an old link before the build.
- Two pages that name the same old place are refused, with both names.

::: settled
**A site writes its old links in `moved`, in the frontmatter** 2026-11-18
The page or the section that took their place names them. We did not
keep one `moved.yaml` file for the folder. The old place stays with
what replaced it. A section that moves to another file takes its old
links with it, and a section that is deleted takes them away.
:::

::: settled
**A built page does not hydrate its components** 2026-11-18
A component is drawn once, to plain HTML. A part that moves in the
browser, as tilia's package switcher and scroll-spy, is a `<script>` of
the template. tilia's components only draw. We did not load React and
the site's components in a built page. That can come with radif, if a
component of its own needs it.
:::

#### tilia moves

tilia's `docs/content/` becomes one folder: tilia's pages at its root,
`react/` and `query/` in it. Each part of today's site has a place:

| tiliajs.dev today | In the folder |
| --- | --- |
| `config.yaml`: `shell`, `header`, `footer` | `index.html` |
| `homeMain`, `guideMain`, `apiMain`, `errorsMain` | the elements of each kind in `index.html`, marked by `data-template` |
| `home/index.html` | the home's elements with `data-template="home"`, and `index.md` with `template: home` |
| A chapter's `title`, `chapter` and `refs` | the same frontmatter, drawn by the guide's frame; `refs` by `components/refs.jsx` |
| An entry's `label`, `summary`, `module`, `since`, `signature.ts` and `signature.res` | the same frontmatter, drawn by the API's frame |
| `slug` and `sort` of each file | they stay, and change nothing: the file name gives both |
| The API index, group by group | `components/entries.jsx`, which reads `page.sections` |
| `content/packages/*.md` and the package switcher | `components/packages.jsx`, which reads each package's `index.md` |
| The scripts of the language choice | the code pairs of step 8 |
| The scripts of the switcher and the scroll-spy | `<script>` in `index.html`, the scroll-spy's with `data-template="guide"` |
| `redirects.mjs`, and the routes in each page's script | `moved` |
| `llms.txt`, copied from `../../../tilia/llms.txt` | a symbolic link `llms.txt` |
| `assets/style.css`, `assets/fonts/`, `NOTICE.txt` | files of the folder |
| `transform-md.mjs` and the transforms `same`, `tagSpans`, `refsBlock` | nothing: minidoc does it |
| `pnpm build`: `node src/build.mjs` | `minidoc build content/ dist/` |

tilia's own tests say when the move is done. `site.test.mjs`,
`output.test.mjs` and `redirects.test.mjs` run on the new `dist/`, and
pass: the same pages, the same anchors, and every old link lands.

The fixtures of step 9 (written 2026-11-26, in `packages/core/test2/`):

- **`build.test.yaml`**, 16 scenarios: each page at its place, a page of
  a sub-folder, no editor and no socket in a page, the default
  stylesheets written, the ids of headings and sections, the template's
  scripts kept with the code pair's own script, no script of minidoc
  with no pair, components drawn once, the files copied and the files
  not copied, a symbolic link, the `llms.txt` written and the one kept,
  the output folder emptied, two output folders refused, and a refused
  folder that writes nothing.
- **`moved.test.yaml`**, 7 scenarios: an old file written, an old place
  in an old file, an old place in a page, an old place that an `id`
  still holds, an old place in a sub-folder, two pages that name one old
  place, and an old file that is a page, refused.

::: technical
**How step 9 builds**
- `minidoc build <folder> <out>` in `cli.mjs`. The build reads the folder
  as `dev` does, and calls `Render.folder` with a new flag: built. Built,
  a page carries no JSON and no client script, and the editor's view
  draws with editing off.
- The pages of the default template link `__minidoc/*.css`. The build
  writes these stylesheets in `<out>/__minidoc/`, so a built page has
  the same links as in `dev`.
- A heading takes its slug as `id`. A section's title heading takes
  none, because the `<section>` holds the slug.
- The code pair's script is inline, `<script id="minidoc-code">` in
  `<head>`, so it sets `data-code` before the page paints. A page with
  no pair gets no script.
- An old file is a small page: `<meta http-equiv="refresh">` to the page
  that names the file, and a script that reads the hash and leads to
  its new place. A page that has old places gets the same script, with
  its own places only.
- The build writes into a new folder next to `<out>`, then puts it in
  place of `<out>`. A refusal so leaves `<out>` as it was.
- The test step `a build` writes the folder to a temporary folder, runs
  the build, and follows each old link: the refresh, then the script of
  the page, run in `linkedom` with the link's hash.
:::

The steps:

1. `a build` in `test2/steps.ts`. The 23 scenarios fail.
2. `Render.folder` built: no JSON, no client, no `contenteditable`, an
   `id` on each heading.
3. `build.mjs`: read, render, copy, follow links, `__minidoc/`,
   `llms.txt`, the swap of the output folder, the refusals.
4. `moved`: read from each page and section, the refusals, the old
   files written, the script in each page that has old places.
5. The code pair's switch: the inline script, the click, the browser's
   memory, `?code=`.
6. `dev` leads old links too.
7. The Chrome checks below, on a build of a copy of tilia's site.

Chrome checks, on a build of a copy of tilia's site, served by a static
server:

1. Each page shows with its styles and no error, with no editor.
2. The code pairs switch, and the choice holds from page to page.
3. `docs.html#carve` opens the API at `carve`.
4. `guide.html#leaf` opens `react/api.html` at `leaf`.

::: settled
**Step 9 is built** 2026-11-26
The 23 scenarios of `build.test.yaml` and `moved.test.yaml` pass, with a
scenario of `served.test.yaml`: `dev` serves an old file as the build
writes it. `node test2/chrome.mjs` checks 5 more in Chrome, with the 39
before them, on a build of a copy of tilia's guide, API and React API.

What it showed:

- React writes `contentEditable`, and linkedom keeps the case of a
  name: no selector finds it there. The build removes the attribute in
  any case, and the fixture reads the page's HTML as text. The fixture
  passed before the fix, and Chrome found the fault.
- A page of the site leads an old place in it only when no id of the
  page holds it. The build knows the ids, so the page carries only the
  places it must lead, and the script runs in the head, before the page
  paints.
- The switch of a pair and the style that hides the other block are in
  the page itself: a site's own template needs no stylesheet of minidoc
  for them.

Next: tilia moves. Its chapters start with their title as a heading, its
links take `?code=`, and its tests run on the new `dist/`.
:::

### Step 10: `styles.css`

A scan report has a table with some big cells: a list of nine CVE links
in one cell. The sober style breaks each identifier at its hyphens, so
the column is narrow and very tall. A person who wants the sober style
with one change must not write a whole `index.html` for it.

```text
notes/
  styles.css   ← your changes to the sober style
  a.md
  2026-11-19/b.md
```

```css
:root { --measure: 60rem; --accent: #7a3b00; }
td:nth-child(6) a { white-space: nowrap; }
```

::: proposed
**The default template loads `styles.css`**
- When the folder holds `styles.css` at its root, the default template
  loads it after `minidoc.css`, so its rules win. Every page loads the
  same file, in a sub-folder too.
- `styles.css` changes the sober style through its variables: `--page`,
  `--ink`, `--muted`, `--rule`, `--accent`, `--sans`, `--mono`,
  `--size`, `--leading`, `--measure`. Any other rule works too.
- With an `index.html`, minidoc adds nothing: the template links the
  stylesheets it wants. `index.html` is the whole layout, `styles.css`
  only changes the defaults.
- A change of `styles.css` reloads the open pages, as a change of
  `index.html` does, each once its edits are saved.
- The build copies `styles.css` as any other file of the folder.
:::

::: proposed
**A link or code in a table cell stays on one line**
`minidoc.css` sets `white-space: nowrap` on a link and on code in a
table cell. An identifier, such as `CVE-2026-106446` or
`@angular/router`, then never breaks at a hyphen or a slash. The
column takes the width of its longest identifier, and the cell's list
wraps between the identifiers.

Rejected: a `colspan`, or a new syntax for groups of rows. GitHub and
the other readers of the markdown do not know them, and the file must
read well everywhere. A very big cell is a sign for the writer: put a
count in the table, and the list in a section under it.
:::

::: settled
**A table wider than the article scrolls in its own box** 2026-11-19
With whole identifiers, the scan table was wider than the page on a
600px screen, and the page scrolled sideways. Now a table is
`display: block`, `width: max-content`, `max-width: 100%` and
`overflow-x: auto`, as on GitHub. The page never scrolls sideways. The
cost: a short table takes the width of its text, not the whole article.

Rejected: identifiers kept whole only on a wide screen. A table with
many columns can still pass the article on a wide screen.
:::

::: settled
**Step 10 is built** 2026-11-19
The 2 new scenarios of the folder and the 2 of the sync pass. Put a
`styles.css` in the folder, and the default template loads it after
`minidoc.css`. The scan reports of BPE use it for a wider page.
:::

### Step 11: minidoc's own site

The first minidoc builds this site today: `config.yaml`, 318 lines of
templates, and six scripts in `packages/docs/src`. The croquis builds
tilia's site. It must build its own site too. Then we read and edit
these pages with the croquis every day, and its gaps show first here.

`minidoc build packages/docs/content` runs today, but it gives 67 pages:
one for each file. The site has four pages, each made of sections. Each
part of today's site has a place in the folder:

| minidoc.dev today | In the folder |
| --- | --- |
| `pageShell`: the contents column, the running head, the colophon | `content/index.html`; the pages and their sections in `components/pages.jsx` |
| `index.html`, `api.html`, `blocks.html`, `live.html` | `index.md`, `api.md`, `blocks.md`, `live.md`, each with `sections` |
| The guide's chapters, `guide/*.md` | `sections: guide/*.md` in `index.md` |
| The API's six groups, `api/1-functions/` to `api/6-types/` | a file for each group, `api/1-functions.md` with `## Functions`, before the entries of its folder in `sections` |
| A chapter's `title` and `refs`; an entry's `name`, `kind` and `summary` | the same frontmatter, drawn by the frame of each kind (`data-template`); `refs` by `components/refs.jsx` |
| An entry's `signature` and `lang` | a code block at the start of the entry's text, in its language |
| `slug` of each file | it stays, and changes nothing: the file name gives the same slug to all 65 files |
| `figures/contexts.html`, the figure of one chapter | `components/raw.jsx`, with `data-file="figures/{{figure}}.html"` in the guide's frame |
| `gallery.html`, at the end of the guide | `components/raw.jsx`, with `data-file="gallery.html"`, in an element of the guide's kind |
| The plates of a blocks section, named by `fixture` | `components/plates.jsx`, with `data-file="../../blocks/test/{{fixture}}.test.yaml"` in the blocks' frame |
| `themeSwitch`, the switch of the plates' theme | the switch and its `<script>` in `index.html`, with `data-template="blocks"` |
| `assets/site.css`, `assets/fonts/`, `assets/shots/` | files of the folder |
| `blocks.css` and `themes/` | `__minidoc/blocks.css` and `soft.css`; `themes/graphic.css` is a symbolic link to the package's |
| `llms.yaml`: `llms.txt` and `llms-full.txt` | `core/bin/llms.mjs` writes both from `core/llms.md` and the folder's files; the folder links to them |
| `transforms.mjs` and `options.mjs`: Prism, the escape of a reference | nothing: minidoc colours the code, and a page writes braces as they are |
| `pnpm dev`: `dev.mjs`, `edit.mjs`, `bundle.mjs` | `minidoc content`: the croquis and its editor |
| `pnpm build`: `build.mjs` | `minidoc build content dist` |

::: settled
**A component reads the file that its element names** 2026-11-26
`data-file` names a file relative to `index.html`, in the folder or
outside it, and the folder's component gets it as `file`: its `path` and
its `text`. In a section's frame, `{{key}}` in the name takes that key of
the section's frontmatter. A section that lacks the key gets no file.
minidoc reads the file at the build, and `dev` watches it.

```html
<div class="plates" data-component="plates" data-file="../../blocks/test/{{fixture}}.test.yaml"></div>
```

This is also the "pages from data" that radif needs for
`ROOT-TYPES.yaml`. Rejected: a script that draws the plates to files
before the build. It is a second build step, outside minidoc.
:::

::: settled
**The template's `<title>` names the site** 2026-11-26
A page's `<title>` is its title, then the text of the template's
`<title>`: "Guide — minidoc". The default template's `<title>` is empty,
so a folder with no `index.html` keeps the page's title alone. This
changes step 3, where the template's `<title>` was replaced.
:::

::: settled
**A section's own heading is the one its text opens with** 2026-11-26
A guide chapter opens with text and has `### One idea` further down.
Before, that heading became the chapter's title and lost its id. Now
only a heading that opens the text is the section's own. A section
with none takes `title` of its frontmatter, and keeps each heading.
:::

::: settled
**A component takes minidoc's own packages from minidoc** 2026-11-26
`@minidoc/*`, as `react`, is required from minidoc when a component draws
a page. There is one copy, and the grid of `@minidoc/blocks` keeps
`import.meta.url`, with which it finds `css-tree`. A bundle of the
folder lost it, and each grid of the plates failed.
:::

::: settled
**The pages write braces as they are** 2026-11-26
The first minidoc read `{{name}}` in a page, so the guide escaped it as
``{{`name`}}``. The croquis reads no reference. The move removed the 36
escapes, and `llms-full.txt` shows the same text as before. An API entry's
signature is now a code block at the start of its text: a frame cannot
take the language of each entry.
:::

::: settled
**Old places of headings lead on** 2026-11-26
A heading's slug is now GitHub's: `épure`, `step-10-stylescss`. The first
minidoc wrote `epure` and `step-10-styles-css`. `moved` in each file
leads the 8 old places to their section. Cost: the link lands at the
top of the section, not at the heading.
:::

::: settled
**The viewer runs on the built page only** 2026-11-26
`viewer.js` marks each drawing as a button. While the editor runs, a
click on a drawing opens its source, and the marks broke the hydration.
`index.html` loads the viewer when the page carries no editor.
:::

::: settled
**Step 11 is built** 2026-11-26
`pnpm build` and `pnpm dev` in `packages/docs` run the croquis. The 6
checks of `test/site.test.mjs` pass: the four pages with their titles,
every id of `site.yaml` or a place that leads on, 163 plates, the
package's `llms.txt`, no editor in a built page, and the escape's text.
In `dev`, the four pages hydrate with no error, 163 plates included.
The fixtures of minidoc: 5 new scenarios, in `frames`, `templates`,
`sections` and `build`; 52 Chrome checks pass.

Costs: a page has no `<meta name="description">`. A `####` heading has
no id, as the editor draws it as a block of its own; a link to it was
broken before the move too.
:::

::: open
**What becomes of the old editor's checks?**
`test/edit.test.mjs` reads and writes each docs file with
`@minidoc/live/edit`. `test/edit-chrome.mjs`, `pnpm docs:edit-check`, is
the Chrome check of that editor on a copy of the docs. Both need the old
build: `config.yaml` and `src/options.mjs`. They stay, and do not run.
:::

### Step 12: the small gaps

36 projects use the first minidoc. 12 can move to the croquis today. 8
more need only minidoc's blocks and a few small things. Each one is
fixed here before any project writes a block of its own.

| A project uses | Projects | In the croquis |
| --- | --- | --- |
| A copy of `flow`, `sequence`, `states`, `ui-dialog` or the callouts | imu, muse, editor, SWISSID, the vs projects, radif | nothing to add: the project uses minidoc's blocks |
| A contents list from the headings | imu, padanisa, editor, muse | done: the `contents` component |
| tilia's TypeScript and ReScript pairs | tilia | done: step 8 |
| A lone image, with its title as a caption | BPE | done: below |
| A page of the site in a frame: `phones`, `mockup`, `frame` | ding, proc, lea, lea-radif | done: `::: frame`, below |
| A marked word, `` `! à préciser` `` | the vs projects | done: below |
| A `<section>` for each `##` | 8 vs projects | nothing to add: a rule of CSS, below |
| Footnotes, `[^1]` | KIDOS, 26 notes | done: below |

::: settled
**An image with a title shows it as its caption** 2026-11-26
`![Home, on QAS](captures/home.webp "Home: QAS at the left, Angular 20 at the right")`
draws a `<figure>`: the image, then the title in a `<figcaption>`. An
image with no title stays an image. In the editor, the caption shows
under the image, and the image's pane edits it.

Fixture, in `folder.test.yaml`: an image line with a title shows a
`figure figcaption` with its text; an image line with no title has no
`figcaption`.

Built in the croquis: `core/src2/Picture.res`, a Caption field in the
image's pane, and `editor.css`.
:::

::: settled
**`::: frame` shows pages of the site, side by side** 2026-11-26
```text
::: frame phone screens/home.html screens/review.html
Home, and the review of a list, on the same morning.
:::
```
Each path is a page of the site, relative to the file, in an
`<iframe>`. The text under the opening line is the caption. `phone`
draws each page in the frame of a phone, at 390 px; with no word, each
page is a screen at 1280 px, made smaller to fit the column. A click
opens the page itself.

Fixtures, in `blocks/test/frame.test.yaml`: one page, three pages,
`phone`, a caption, and two refusals: no path, and an unknown word.

Built in `@minidoc/blocks` (`Frames.res`, `blocks.css`), and taught on
its own page, [Frames](./blocks.html#frames). A size such as `1180x820`
sets the screen's size too. The page is scaled with
`scale: calc(100cqi / (var(--frame-width) * 1px))`, in a container.

Costs: a frame's path is written as on the page, so a page moved
breaks its frames. Chrome draws the scale; Safari's support of a length
divided by a length is not checked.
:::

::: settled
**`` `! text` `` marks the text** 2026-11-26
A code span that starts with `!` shows its text marked, in
`--tone-mark` and `--mark-ink`, as a highlighter does. The `!` and the
space after it do not show on the page. While the caret is in the span,
the editor shows them in a `.veil`, so the person sees what is written.
A word right after the `!` names the mark: `` `!blue Lou` `` draws
`<code class="code--mark code--mark-blue">Lou</code>`.

A mark starts only when the `!` is followed by a space, or by a word
and a space. `` `!` `` alone, `` `![](name.png)` ``, `` `!=` `` and
`` `!important` `` stay code. Today tilia still marks the first two:
this rule waits for tilia (2026-11-27).

tilia draws it, and knows no mark of its own: a host's blocks name a
prefix and a mark, `marks: [{prefix: "!", name: "mark"}]`.
`@minidoc/live`'s `Blocks.make` gives this to every host of minidoc's
blocks, the croquis included. `.code--mark` is styled in `blocks.css`.

Fixture, in `core/test2/folder.test.yaml`: `` `! à préciser` `` draws
`<code class="code--mark">à préciser</code>`, and another code span
stays code. tilia's own fixture holds the rest: `Mark.feature`, 10
scenarios.

Cost: `code--mark-blue` has no colour of its own yet. It is marked as
`code--mark` is.
:::

::: technical
**A section for each `##`, with CSS alone**
The vs projects wrap each `##` and what follows it in
`<section class="need">`, to number it and set its text in. A rule of
the site's `styles.css` does the same with no wrapper:

```css
article { counter-reset: need; padding-inline-start: 52px; }
article h2 { counter-increment: need; margin-inline-start: -52px; }
article h2::before { content: counter(need, decimal-leading-zero); }
```
:::

::: settled
**Footnotes, now, with the small gaps** 2026-11-26
"You can build step 12 with footnotes." Math, `$x$`, waits for a later
step.

A footnote is written as GitHub writes it. `[^cover]` in a paragraph is
a reference, and draws its number, a link to its definition:
`<sup class="footnote-ref">`. The number is the order of the first
reference to that label. A paragraph that starts with `[^cover]: ` is its
definition, drawn where it is written: `.footnote`, with its
`.footnote__number` and a link back, `.footnote__back`. A reference with
no definition stays text, and a definition that no reference names draws
no number. While the caret touches a reference, the editor shows
`[^cover]` in a `.veil`.

tilia reads, keeps and draws them (`Footnote.feature`, 9 scenarios);
`core/src2/editor.css` styles them with the template's `--muted`, `--ink`
and `--mono`. Fixture, in `core/test2/folder.test.yaml`: a reference
shows 1, and its definition the number and a link back.

Cost: a click on a reference's number follows its link; only the caret
beside it shows the source.
:::

::: technical
**What `:::` can do after step 12**
A block of a site is a module that reads a `:::` block and draws it, as
minidoc's blocks do: in the page, and in the editor with its source.
- **The 6 drawing sources: yes.** `@radif/drawings`, muse's engine,
  maia's mockup, lea's pad, editor's schema, radif's access drawings.
  Each reads the text of its block.
- **Math in a block, `$$`: yes**, as a `::: math` block.
- **Data from a file: yes.** A block names its file, as
  `::: release ../CHANGELOG.md` does: a model, a CSV, a story, the
  source of a rule.
- **Data from a folder: not yet.** unicum's scenarios, ishq's media and
  lea's icons read a whole folder. A block's `read` would need a glob.
- **Inline syntax: no.** Math in a sentence, `$x$`, and footnotes are
  inside a paragraph. They need the editor's inline syntax.
:::

::: technical
**Choices of the croquis**
- ReScript, compiled to `.mjs`, as the rest of minidoc.
- The socket is a WebSocket through `ws`, on the server that serves the
  pages. Rejected: the server-sent events and the `POST` of today's
  `dev`. They are two channels, and a save's version and its answer are
  easier on one.
- The default template is an HTML file and a stylesheet in `src2`. It is
  level 1 with minidoc's own `index.html`, so level 0 and level 1 are the
  same code.
- No `config.yaml`, no var, no transform.
:::

### Step 13: blocks of the site's own

17 of the 36 projects draw blocks of their own: radif's places and
rules, muse's scores, maia's mockups, ding's phones, KaTeX. 13 of them
wait for this step alone. radif's website waits for it too, after
tilia's.

A block of the site is a file in `components/`, named after the block.
Its default export reads the rest of the opening line and the body, and
gives HTML:

```text
site/
  index.md
  components/
    phones.block.js   ← ::: phones
    place.block.js    ← ::: place
```

```js
// components/phones.block.js
export default (info, body) => {
  const paths = info.trim().split(/\s+/)
  const frames = paths.map(path => `<iframe src="${path}" width="390" height="844"></iframe>`)
  return `<figure class="phones">${frames.join("")}<figcaption>${body.trim()}</figcaption></figure>`
}
```

```text
::: phones screens/home.html screens/review.html
Home, and the review of a list, on the same morning.
:::
```

The page draws the HTML in place of the block. In the editor, the block
is drawn as minidoc's blocks are: a click opens its source, and a change
of the source draws it again.

::: proposed
**A file `components/<name>.block.js` adds the block `::: <name>`**
- The default export is `(info, body, {read}) => html`. `info` is the
  rest of the opening line, `body` the text up to `:::`. It is the
  `render` of today's `extra`, so ding's `phones` and radif's fences
  move with no change.
- `read(path)` gives the text of a file, by its path from the page, as
  the changelog block reads `CHANGELOG.md`. A path outside the folder
  works. A file that is not there gives `undefined`.
- The file imports what it needs: `@radif/drawings` and `katex` resolve
  from the site's `node_modules`. `react` and `@minidoc/*` resolve from
  minidoc, as for a component.
- The site styles its blocks in `styles.css` or in its template, with
  the theme's variables: `--blocks-ink`, `--blocks-line`, `--tone`. So a
  block of the site looks like minidoc's blocks.
- A name that is already a block or a callout of minidoc, such as
  `states`, is refused with its name.
- A block that throws shows its error in its place. The other blocks
  and the editor keep working.
- Every block starts with `:::`. A fence such as muse's
  ```` ```score ```` becomes `::: score`.

Rejected: a folder `blocks/`. minidoc's own site has `content/blocks/`,
a folder of sections, and any site can name a folder of pages so.
`components/` already holds the site's code, and `.block.js` tells a
block from a component. Rejected: a block written in JSX. Each project
has its block as a function that gives HTML today, and the editor
draws the HTML as it is. Rejected: a `<meta>` for each block, as for
callouts. A block is code, so it is a file.

Cost: a block runs in Node and in the browser, as a component does. A
block that reads the disk itself, with `fs`, does not build: it reads
through `read`.
:::

::: technical
**How the croquis builds them**
- `Parts` finds `components/*.block.js` beside the `.jsx` files. esbuild
  builds them in the same two bundles: for Node, to draw the pages, and
  for the page. A change of a block file builds them again and reloads
  the open pages, as for a component.
- The kit of the site passes them to the blocks as `extra`, with the
  callouts. `Blocks.res` gives `render` a third argument, the context
  with `read`. This is not breaking: a `render` of two arguments
  ignores it.
- minidoc cannot read in the text which files a block of the site
  reads. So the server records each path that `read` asks while it
  draws a page. The page carries those files for its hydration, and
  `dev` watches them. A change of one draws the page again.
- The editor needs nothing new: `Live.read` already knows the names of
  `extra`.
:::

What step 13 does not do:

- **Data from a folder.** unicum's scenarios, ishq's media and radif's
  YAML pipelines read many files. `read` takes one path.
- **Inline syntax.** Math in a sentence, `$x$`, needs the editor's
  inline syntax.

The fixtures of step 13, in a new `core/test2/blocks.test.yaml`:

1. `components/badge.block.js` draws `::: badge beta`: the page shows
   its HTML in the article.
2. The block gets the text of its body.
3. A block reads `data/list.yaml` through `read` and draws a count. The
   page carries the file.
4. `components/states.block.js` is refused, with the name `states`.
5. A block that throws shows its error in its place, and the text after
   it draws.
6. `minidoc build` gives the block's HTML in the built page.

In `sync.test.yaml`, 2 new scenarios: a change of a block file reloads
every page, and a change of a file that a block read sends the page
again.

Chrome checks, on a folder with ding's `phones` and a block that reads
a file:

1. The page hydrates with no error.
2. A click on the block opens its source. A path typed in the source
   adds a phone.
3. A change of the file that the block reads shows in the page.
4. A change of `components/phones.block.js` reloads the page with the
   new block.

::: proposed
**The steps of step 13**
1. `Blocks.res`: the third argument of `render`, with `read`.
2. `Parts` builds `components/*.block.js`, and the kit passes them as
   `extra`. The refusals.
3. The server records the files that a block reads, the page carries
   them, and `dev` watches them.
4. ding's `phones` moves to `components/phones.block.js`, as the first
   real block.
:::

::: settled
**Step 13 is built** 2026-11-30
"You can build step 13." The 305 tests of core pass, with 11 new
scenarios: 8 in `blocks.test.yaml`, 2 in `sync.test.yaml` and 1 in
`build.test.yaml`. The 248 tests of the blocks pass. `node
test2/chrome.mjs` passes 3 new checks, and 69 of 71 checks in all. The 2
that fail are the image rename's, as before.

- `@minidoc/blocks`: `render` takes a third argument, `{ read }`. A
  block that throws shows `::: <name>: <why>` in its place, in the
  `refused` look. `names(options)` gives the names that minidoc's blocks
  and the callouts take.
- `components/<name>.block.js` is a block, and not a component. `Parts`
  builds the blocks for Node and for the page, beside the components. A
  change of one builds them again, and reloads the open pages.
- A name that a block or a callout of minidoc takes is refused:
  "components/states.block.js takes the name states, which a block or a
  callout of minidoc takes already". A callout's name, such as `note`, is
  refused too.
- The server learns the files that a block reads as it draws: a page
  whose block asks for a new file reads it, and draws again. The page
  carries the file, and `dev` watches it. The build does the same.

Not built, against the lesson:

- **A click on a block opens its source.** The croquis has no source
  pane for any block yet, minidoc's own included. It is a gap of the
  croquis' editor, not of the blocks of the site.
- **ding's phones in ding.** The Chrome checks use a copy of ding's
  `phones` in `components/phones.block.js`, and it draws as is. ding's
  docs do not run on the croquis yet, so ding keeps its `extra` until
  they move.

Cost: a page whose block asks for a file the server has not read yet is
drawn twice, once.
:::

### Step 14: one site from several folders

Control keeps its operations as markdown files in
`extension/plugin/skills/control/operations/`. Its agent reads them
there. Its docs site must show them as sections of `01-usage.md`. Today
a symbolic link puts the folder in the site: `build` follows it, and
`dev` does not. A `sections` glob cannot leave the folder either. The
content must stay in known folders, for safety: no symbolic link, and
no `..` in a glob.

```sh
minidoc live docs ../extension/plugin/skills/control/operations
minidoc build -o dist docs ../extension/plugin/skills/control/operations
```

```yaml
# docs/01-usage.md
sections: [usage/*.md, operations/*.md]
```

The page shows each operation as a section. An edit of a section in
the page writes the file in `extension/`, and a change of that file
lands in the page.

::: proposed
**The first folder is the site, and each other folder is mounted at its name**
- The first folder is the main one: `index.md`, the template,
  `styles.css`, `components/`.
- Each other folder is in the site at its base name:
  `../extension/plugin/skills/control/operations` is `operations/`.
- `operations/01-scanner.md` is `01-scanner.md` in the second folder.
  Each read, each write of the editor and the watcher go to the right
  folder.
- Each folder is fenced. A page's read or write stays in its folder,
  `..` does not leave it, and minidoc follows no symbolic link, in
  `live`, in `dev` and in `build`. A file that a block or a component
  names outside the site, as `::: changelog ../CHANGELOG.md` or a
  `data-file`, is still read, as steps 6 and 11 settled.
- minidoc refuses, with the reason, a mount name that is also a folder
  of the main folder, and two folders with the same base name.

Rejected: the other folders in the frontmatter of `index.md`. Then a
file of the site names paths outside it, and the site is not fenced.
The command is the person's choice, the files are not. Rejected: a
symbolic link. `dev` does not follow it, and a link in a folder can
lead anywhere.

Cost: `build` stops following symbolic links. A site that uses one
today mounts the folder. minidoc's own site has four links:
`llms.txt` and `llms-full.txt` to `core/dist`, `viewer.js` and
`themes/graphic.css` to `blocks`. A mount does not fit them: it puts a
file under its folder's name, and `llms.txt` must stay at the root. So
`pnpm dev` and `pnpm build` copy the four files first.
**Breaking**
:::

::: proposed
**Three commands: `live`, `dev` and `build -o`**

| Command | What it does |
| --- | --- |
| `minidoc live docs ../ops` | serves the site with the editor: a change in the page writes the file |
| `minidoc dev docs ../ops` | serves the site with no editor, as `build` draws it: a change on disk reloads the page |
| `minidoc build -o dist docs ../ops` | writes the site as plain files into `dist`; `--output dist` is the same |

`minidoc docs`, with no command, is `minidoc live docs`. A folder named
`live`, `dev` or `build` is written `./live`.

Rejected: the output folder last, `minidoc build docs ../ops dist`.
`minidoc build docs ../ops` then builds into `../ops`, on top of the
content. Rejected: the output folder second. `-o` says what it is, so
each other argument is a folder of the site.

Cost: `minidoc build <folder> <out>` becomes `minidoc build -o <out>
<folder>`. The scripts of minidoc's docs and `chrome.mjs` change.
**Breaking**
:::

::: technical
**How the croquis maps a path to its folder**
- One function, `Roots.locate`, maps a path of the site to its folder
  and its file, or refuses it. `cli.mjs` builds the roots from the
  arguments, and `build.mjs` and `serve.mjs` read and write through
  them.
- The walk of each folder keeps the files and the folders, and skips
  each symbolic link, in `build` and in `serve`.
- `dev` draws each page as `build` does, and sends a reload when a file
  changes.
:::

The fixtures of step 14:

- **`roots.test.yaml`**, 4 new scenarios: a section from a mounted
  folder, its other files copied under its name; a symbolic link in a
  mounted folder not read; a folder whose name the site holds already,
  refused; two folders with the same base name, refused.
- **`served.test.yaml`**, 1 new scenario: a mounted folder gives its
  sections and its files under its name, and neither a symbolic link in
  it nor a path with `..` is served.
- **`build.test.yaml`**: the symbolic link's scenario changes. The link
  is not followed, so the build writes its own `llms.txt`.

Chrome checks, on a site whose page takes its sections from a second
folder:

1. `minidoc live`: a word typed in the section is saved to the file in
   the second folder.
2. `minidoc dev`: the page has no editor and no client, and a change of
   the mounted file reloads it.

::: proposed
**The steps of step 14**
1. The commands in `cli.mjs`: `live`, `dev`, `build -o`.
2. `Roots`: the mounts, their refusals, and the walk with no symbolic
   link.
3. `build.mjs` and `serve.mjs` read and write through `Roots`.
4. `dev`: the pages with no editor, and the reload.
5. minidoc's docs scripts and `chrome.mjs` take the new commands. Then
   control changes its two scripts and removes its link.
:::

::: settled
**Step 14 is built** 2026-11-30
"You can build step 14." The 5 new scenarios and the changed one pass,
with the 160 fixtures of core. The 2 Chrome checks above pass: 61 of
the 63 Chrome checks pass, and the 2 that fail are the image rename's.

- `core/src2/roots.mjs` holds the folders: `make` refuses a mount,
  `locate` maps a path of the site to its file, `reach` refuses a way
  through a symbolic link, and `walk` reads every folder with no link.
- `cli.mjs` reads `live`, `dev` and `build -o` (or `--output`).
- `serve.mjs` watches each folder. `dev` draws each page as the build
  does, with a small script that reloads it on a change, and when the
  server answers again after a restart.
- A write of the editor, a stored image and a renamed image go to the
  folder of their path, and are refused when the way holds a link.
- minidoc's docs copy their four linked files with `bin/copies.mjs`
  before `dev` and `build`. The copies are not tracked.

Changed from the proposal: the fence covers a page's files, not the
files that a block or a component names. minidoc's own site reads the
blocks' fixtures in `../../blocks/test`, and a changelog block reads
`../CHANGELOG.md`.

Cost: the four links of the docs are still in git, as links. The commit
of this step removes them. A change of `blocks/viewer.js` reaches the
docs at the next `dev`.
:::

### Step 15: read or edit, and the frontmatter drawer

Today the editor turns on once the page hydrates, and stays on. A person
who reads a page sees the grips, the margin buttons and the caret. And
the frontmatter panel opens at one place only, above the file's text,
in a box that looks like a form.

#### A toggle between reading and editing

```html
<!-- index.html -->
<header><div class="mode" data-component="editing"></div></header>
```

::: proposed
**One value, `editing`, for the page, and a toggle that writes it**
- minidoc keeps one tilia value for the page: `editing`. Each file of
  the page, the head and each section, reads it and gives it as
  `editable` to its `View` and to its frontmatter drawer. It replaces
  the React state that each `Article` turns on after the hydration.
- The server and the hydration draw with `editing` off, as now. So the
  two give the same HTML.
- minidoc gives the component `editing`: a button, "Edit" or "Read",
  that shows only after the hydration. The default template has it at
  the top right. A site places it in its `index.html`.
- `editing` starts on, as today. A site whose template has no
  `editing` element stays on.
- The page keeps the choice for the site in `localStorage`, so the next
  page opens as the last one was left. A browser with no storage
  starts on.
- With `editing` off, the page is the page that a reader sees: no
  grip, no margin button, no caret. A change on disk still lands.

Rejected: a key, such as `e`. A reader does not know it, and a key
types into the page while editing. Rejected: a query, `?edit`. A link
then carries the state.
:::

#### The frontmatter drawer

```html
<!-- index.html: the page's drawer in the header, a section's in its frame -->
<header><div data-component="frontmatter"></div></header>
<section>
  <h2 data-front="title"></h2>
  <div data-component="frontmatter"></div>
  <slot></slot>
</section>
```

::: proposed
**The template places the drawer, and the drawer opens below its button**
- An element with `data-component="frontmatter"` marks its place.
  Outside the `<article>`, the first one holds the page's drawer. In a
  section's frame, it holds the section's drawer. With no mark, the
  drawer goes at the top of the file's text, as now.
- The margin button, `.front__button`, opens and closes it. Escape
  closes it and gives the focus back to the button.
- The drawer stays in the page. It opens in about 220 ms, through
  `grid-template-rows` from `0fr` to `1fr`. A closed drawer is
  `inert`. With `prefers-reduced-motion`, it opens at once.
- Its background is the band, 5% toward the ink, with a soft inset
  shadow at its top. The keys are small, muted and bold, in a column.
  A value is a line with no box: a thin underline shows on hover and
  on focus. A list item has a small bullet. Dark mode follows the
  variables.
- With `editing` off, the drawer and its button do not show.

Rejected: the brief's mark, an empty element with `data-frontmatter`.
The editor's `FrontFields` already draws `data-frontmatter` on its
fields, so `.front__panel [data-frontmatter]` would match both. A
component name is the template's way to name a part of minidoc, as
`contents` and `menu` do.
:::

```css
.front__drawer { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .22s ease; }
.front__drawer[data-open] { grid-template-rows: 1fr; }
.front__drawer > div { overflow: hidden; }
.front__panel {
  margin: 0 0 1.25rem; padding: .9rem 1.25rem; border-radius: 8px;
  background: color-mix(in oklab, var(--blocks-band), var(--blocks-ink) 5%);
  box-shadow: inset 0 1px 4px color-mix(in oklab, var(--blocks-ink) 8%, transparent);
}
@media (prefers-reduced-motion: reduce) { .front__drawer { transition: none; } }
```

The shadow mixes the ink, with no colour written, so it follows the
theme and dark mode.

::: note
**What the editor gives, in the editor session**
- `editable` is a prop of `View`, `MarkdownField`, `FrontFields`,
  `SectionEditor` and `Block`, today. The engine holds no `editable`. A new scenario: a
  view whose `editable` turns false after it mounts shows the page as a
  reader sees it.
- Proposed, not yet agreed: in `FrontFields`, a text value becomes a
  markdown line, so it can hold `$S^1$` or `*open*`. A list of texts
  becomes a list of lines, `data-kind="list"`: Enter adds an item, and
  Backspace removes or joins. A number, a date and a yes or no stay
  inputs. A list of maps and a map stay YAML.

The drawer's look for lines and lists waits for that change. The toggle
and the drawer's place, open and close do not.
:::

The fixtures of step 15:

- **`folder.test.yaml`**, 2 new scenarios: the default template has an
  `editing` element, and a template's `editing` element, both drawn
  empty by the server.
- **`frames.test.yaml`**, 2 new scenarios: a `frontmatter` element in a
  section's frame, and one outside the article, stay empty on the
  server.

Chrome checks:

1. The toggle shows after the hydration, as "Read", and the page
   hydrates with no error.
2. A click on "Read" removes the editor and the margin button. A key
   types nothing in the page.
3. A change on disk lands while `editing` is off.
4. The next page opens in the state of the last one.
5. A click on "Edit" brings the editor back, and a word typed is saved.
6. The margin button opens the drawer at the place of its frame.
   Escape closes it, and the focus is on the button.
7. A closed drawer is `inert`: Tab does not reach its fields.

::: proposed
**The steps of step 15**
1. `editing`: the tilia value, the `editing` component, and each
   `Article` reads it. The editor's `editable` prop is there already,
   on `View`, `MarkdownField`, `FrontFields`, `SectionEditor` and
   `Block`.
2. The drawer: the place from `data-component="frontmatter"`, the
   transition, `inert`, Escape.
3. The drawer's look for lines and lists, once the editor's
   `FrontFields` change lands.
:::

::: settled
**Step 15 is built** 2026-11-30
"You can build step 15." The 4 new scenarios pass, with the 289 tests
of core. `node test2/chrome.mjs` passes the 7 checks above and 52 of the
54 before them. The 2 that fail are the image rename's, as before this
step.

- `Editing.res` holds `editing` and the toggle. The default template
  places the toggle at the top right, in `minidoc.css`.
- Each file's editor reads `editing` once it has hydrated. The server
  and the hydration draw with editing off, so they give the same HTML.
- `data-component="frontmatter"` is a component of minidoc that draws
  nothing. The page does not hydrate it: the file's drawer goes into it
  through a portal.
- The drawer finds its place in an effect, once the page has hydrated.
  With the old fields, an input for each text, a React state set in
  that effect stopped a field from writing its file. The cause was not
  found. With the editor's lines, the effect works: the Chrome checks
  pass with it (2026-11-30).
- The drawer's look: a field is a line with no box, underlined on hover
  and on focus. Since the editor's `FrontFields` change (2026-11-30), a
  text is a line of markdown, `[data-editor]`, and a list of texts a
  list of lines with small muted bullets. The Chrome checks type in
  these lines. A line's id starts with `block-`, as a block of the text
  does: a check that finds a block by its text skips the drawer.

Cost: the default template has one more element. A template of a site
shows no toggle until it places `data-component="editing"`.
:::

#### The toggle is a pen

The first toggle is a word: "Read" while the page is edited, "Edit"
while it is read. The word names the next state, not the current one,
so the button reads as the opposite of what the page does.

::: proposed
**A pen button, pressed while the page is edited**
- The toggle is a round button with a pen icon and no word. The icon
  is an inline SVG drawn in `currentColor`.
- While the page is edited, the button is pressed: `aria-pressed="true"`,
  filled with `--blocks-ink`, the pen in `--blocks-surface`. While the
  page is read, it is not pressed: no fill, the pen in `--blocks-muted`,
  and `--blocks-ink` on hover.
- Its name for a screen reader and its tooltip is "Edit the page", in
  both states. `aria-pressed` gives the state.
- The same place, the same value, the same storage: only the button
  changes.

Rejected: two icons, a pen and an eye. Two icons ask which one shows
the state and which one shows the action.
:::

The fixtures change in Chrome only:

1. The toggle shows after the hydration, pressed, with no text.
2. A click on the pen, with the mouse at its centre, turns editing off:
   no editor, no margin button, and the pen is not pressed.
3. A second click on the same page turns editing on again: the editor
   is back, and a word typed is saved.

::: settled
**The pen is built** 2026-11-30
"You can build the pen toggle." The toggle is a round pen. It is filled
with the ink while the page is edited, and has no fill while the page
is read. `node test2/chrome.mjs` passes the 4 toggle checks with mouse
clicks at the pen's centre, and 61 of 63 checks in all. The 2 that fail
are the image rename's, as before.

The report "once clicked, it does not toggle back" did not repeat: on
the default template, each click turns editing off or on.
:::

### Step 16: a link opens from its card

The editor drops ⌘-click (editor-83, 2026-11-30). In an editable view,
a caret in a link shows a card under the link: its address, and the
buttons Open, Edit and Remove. Open calls the host's `onFollow` with the
address. With no `onFollow`, an address on the same origin opens in the
same tab, and any other in a new tab. A read-only view shows no card: a
click follows the link, as on any page.

minidoc gives `onFollow`, so that Open does what a click does on the
built site, and keeps the edits that are not saved yet.

```md
<!-- a.md -->
# Shapes

See [compactness](#compactness), [the next page](b.html) and
[the spec](https://example.org/spec).

## Compactness
```

::: proposed
**`onFollow`: the same page scrolls, another page waits for the save, another site opens in a new tab**
- Each `Article` gives `onFollow` to its `View`. minidoc draws no
  `SectionEditor` and no `MarkdownField`. A frontmatter line takes the
  editor's default.
- `#slug` scrolls to its heading, as a click on a contents link does,
  and the address takes the hash. The same function as `Client.follow`
  finds the heading. With no heading of that slug, the browser leads to
  the element of that id.
- The address is read from the page's address. An address of this page
  with a hash, such as `a.html#compactness`, is the same as
  `#compactness`.
- An address on the same origin is a page of the site. minidoc waits
  until each file of the page has saved its edits, as it does before a
  reload, then opens the page in the same tab.
- An address on another origin opens in a new tab, with `noopener`.

Rejected: a router that draws the next page with no load. The server
draws each page, and the next page needs its own files and its own
sync.
:::

```css
/* editor.css: the card, in the variables of the blocks' theme */
.link-card {
  z-index: 10; display: flex; align-items: center; gap: .75rem;
  padding: .3rem .7rem; border: 1px solid var(--blocks-line); border-radius: 8px;
  font: .8rem/1.5 system-ui, sans-serif; color: var(--blocks-ink);
  background: var(--blocks-surface);
  box-shadow: 0 4px 16px color-mix(in oklab, var(--blocks-ink) 14%, transparent);
}
.link-card__address { font-family: var(--mono, ui-monospace, monospace); color: var(--blocks-muted); white-space: nowrap; }
.link-card__button {
  padding: 0; border: 0; background: none; font: inherit; font-weight: 600;
  color: var(--blocks-ink); cursor: pointer;
}
.link-card__button:hover, .link-card__button:focus-visible { text-decoration: underline; text-underline-offset: 2px; }
.link-card__field {
  width: 20rem; max-width: 60vw; padding: .1rem 0; border: 0;
  border-bottom: 1px solid var(--blocks-line); outline: none;
  font: inherit; font-family: var(--mono, ui-monospace, monospace);
  color: var(--blocks-ink); background: transparent;
}
.link-card__field:focus { border-bottom-color: var(--blocks-ink); }
```

The card takes the look of the frontmatter drawer: the surface, a thin
line, and a shadow mixed from the ink. No colour is written, so the card
follows the theme and dark mode.

The fixtures of step 16 are in Chrome only. The server draws no card.

1. A caret in a link shows the card, with the address and the buttons
   Open, Edit and Remove, on the theme's surface.
2. Open on `#compactness` scrolls the heading to the top of the page.
   The address ends with `#compactness`, and no new tab opens.
3. A word typed, then Open on `b.html`: the file holds the word, and
   the tab shows `b.html`.
4. Open on `https://example.org/spec` opens a new tab, and the page
   stays.
5. With the pen off, no card shows, and a click on `#compactness`
   scrolls to the heading.

::: proposed
**The steps of step 16**
1. `onFollow` in `Article`, with the heading search shared with
   `Client.follow`, and the wait for the saves shared with the reload.
2. The card's look in `editor.css`.
3. The 5 Chrome checks.
:::

::: settled
**Step 16 is built** 2026-11-30
"You can build step 16." `node test2/chrome.mjs` passes the 5 checks
above, and 66 of 68 checks in all. The 2 that fail are the image
rename's, as before. The 294 tests of core pass.

- `Follow.res` holds where a link leads. `Client.follow`, for a click
  on a contents link, and `Follow.link`, for Open on a card, find the
  heading with the same function.
- `Channel.flush` waits until each file of the page has saved its
  edits. The reload and Open on a page of the site both wait for it.
- The card's look is in `editor.css`, with the blocks' variables. Dark
  mode follows them.
- A Chrome check of a new tab must bring the page back to the front: a
  page behind another tab does not run its smooth scroll.
:::

### Kinds with no declaration

gdos writes `closed:result` in a `::: states` block. On the croquis,
the block is refused: "states: no kind called result, line 1". The
croquis gives the blocks only the callouts and the site's blocks, so no
kind is declared. The old engine took the kinds from `blocks({ states:
{ kinds } })`, and gdos kept a script for that alone.

```text
::: states Ideas
created . closed:result

created -> closed done
:::
```

::: proposed
**A kind is a word, as a mark is: the site gives its colour in CSS**
- In `::: states` and `::: sequence`, a kind word needs no declaration.
  `closed:result`, `{closed, result}`, a party `a:client` and a move's
  `{result}` draw the kind `result`.
- The HTML stays as it is: the class `states__box--result`, and
  `--tone: var(--tone-result, var(--blocks-ink))`. The site sets
  `--tone-result` in `styles.css`. With no colour, the kind draws in the
  ink.
- A declaration in `kinds` gives only the label of the legend. With no
  declaration, the legend shows the word.
- The words that a block reads keep their meaning: `active`, `color
  green`, `#tenant`, a place. A word with a typo, such as `activ`,
  becomes a kind and draws in the ink, so the page shows the mistake.
- A `::: model` keeps its refusal of a word it does not know. A model
  has no kinds.

Rejected: kinds in the template, as `<meta name="kind">`. A kind names
no label that the page needs, and its colour is CSS already.

Cost: a typo in a kind is not refused. It shows as a box or a line in
the ink.
:::

::: technical
**Where it changes**
- `Braced.label` takes `~kinds: option<dict<string>>`. `Some` accepts
  any kind word: states and sequences. `None` refuses it: the model.
- `Braced.marks` accepts a kind word when the block reads kinds.
- `States.res`: a `name:kind` in the grid is no longer refused.
- `Sequence.res`: a party's kind is no longer refused.
- The legends already show the word when no label is declared.
:::

The fixtures, in `states.test.yaml` and `sequence.test.yaml`:

1. `blocks({})` draws `created . closed:result` with the class
   `states__box--result` and `--tone: var(--tone-result,
   var(--blocks-ink))`, and no error.
2. `{closed, result}` in the grid draws the same.
3. With `kinds: { result: "Result" }`, the legend shows "Result". With
   none, it shows "result".
4. `{closed, color green}` and `{closed, active}` draw as today.
5. A party `a:client` with no declaration draws its kind, and a state
   of a sequence too.
6. A label of a `::: model` with a word it does not know is still
   refused.

::: proposed
**The steps**
1. `Braced`, `States` and `Sequence`, with the 6 fixtures.
2. The pages Sequences and States: a declaration is optional, and gives
   the legend's label.
3. Tell gdos-59, which then drops `scripts/docs-options.mjs`.
:::

::: settled
**Kinds with no declaration are built** 2026-12-01
"You can build kinds with no declaration." The 252 tests of the blocks
pass, with 5 new scenarios. The model's refusal of a kind was already a
fixture, and it still passes.

- `Braced.label` takes `~kinds` as an option. States and sequences pass
  `Some`, and the model passes `None`.
- In a sequence, the legend lists the kinds of the parties by their
  word, then the lines, as before.
- The pages Sequences and States say that a declaration is optional,
  and gives only the legend's label.
:::

### Step 17: three gaps of a built page

gdos moves to the croquis, and finds three things that its own scripts
did on the old engine. Each is small, and each site needs it: the
drawing viewer, the current section in the contents, and the page's
description for search engines.

#### The drawing viewer

`@minidoc/blocks` has `viewer.js`: a click on a drawing opens it full
screen. The croquis does not serve it. minidoc's own site copies it with
a script, and loads it only when the page has no editor, because in
`live` a click on a drawing opens its source.

::: proposed
**minidoc serves the viewer, and loads it on each page with no editor**
- `live`, `dev` and `build` serve `__minidoc/viewer.js`, as
  `__minidoc/blocks.css`.
- Each page with no editor gets `<script src="__minidoc/viewer.js"
  defer>`: a built page, and a page of `dev`. A page of `live` does not
  get it.
- A template that names its own `<script src="__minidoc/viewer.js"
  data-select="…">` keeps it, and minidoc adds no other. `data-select`
  names what opens: `.sequence, .states, .model, .prose img`.
- `viewer.js` does nothing on a page with the editor. So a template's
  own tag works in `live` too.

Rejected: a copy of `viewer.js` in each site, as gdos and minidoc's
docs do today.

Cost: a built page with drawings loads one more script. A site that
wants no viewer writes `<script src="__minidoc/viewer.js"
data-select="none">`.
:::

Fixtures: `build -o out site` writes `out/__minidoc/viewer.js`, and the
page links it. A page of `live` does not link it. A template's own tag
stays, and is the only one. In Chrome, a click on a `::: states` drawing
of a built page opens it full screen, and in `live` it opens the source.

#### The current section in the contents

The `contents` component lists the `##` and `###` headings of the page.
It does not show which one is on the screen. gdos's script marks it.

::: proposed
**`contents` marks the heading on the screen**
- The link of the last heading above the top quarter of the window gets
  `aria-current="location"`. At the top of the page, the first heading
  gets it. Only one link has it.
- The mark follows the scroll, once a frame at most.
- In `live`, the `contents` component does it. On a built page, a small
  inline script does it, as the code pair's switch: only a page with a
  `contents` gets it.
- `minidoc.css` shows the link in the ink and bold, as the menu's
  current page.

Rejected: a script of the template, as for tilia's scroll-spy. The
`contents` component is minidoc's, so its behaviour is minidoc's too.

Cost: one more inline script on a page with a `contents`.
:::

Fixture: on a page with three `##` headings, a scroll past the second
gives its link `aria-current="location"`, and only that one. In Chrome,
on a built page and in `live`.

#### The page's description

`data-front` fills the text of an element, and a `<meta>` has no text.
gdos writes `<meta name="description" content="{{description}}">` with
its old engine.

::: proposed
**`data-front` on a `<meta>` fills its `content`**
- `<meta name="description" data-front="description">` takes the
  page's `description`. A page with no `description` loses the tag, so
  no empty `content` is written.
- The default template holds this tag.
- In `live`, a change of `description` in the frontmatter changes the
  tag, as a change of the title changes `<title>`.

Rejected: minidoc adds the tag to a template that has none. The
template is the site's, and minidoc adds no element to it. Rejected: an
attribute for each attribute, as `data-front-content`. A `<meta>` is the
one element that has no text.
:::

Fixture: a page with `description: Statement of need` builds `<meta
name="description" content="Statement of need">`. A page with no
`description` has no `<meta name="description">`.

::: settled
**Step 17 is built** 2026-12-01
"You can build" the three parts. The 311 tests of core pass, with 6 new
scenarios, and `node test2/chrome.mjs` passes 74 of 76 checks, with 4
new ones. The 2 that fail are the image rename's, as before.

- The viewer: `build` writes `__minidoc/viewer.js`, and `live` and `dev`
  serve it. A page with no editor links it with `defer`. `viewer.js`
  returns at once on a page that loads `__minidoc/client.js`. minidoc's
  docs no longer copy it.
- The current section: an inline script, `<script
  id="minidoc-contents">`, in each page with a `contents`, after the
  client's tag. With the editor, the `contents` component starts it from
  an effect: marking the links before React hydrated them made React
  refuse the hydration. It finds a heading by its id on a built page,
  else by its block, in the editor's headings or in those the page
  carries.
- The description: `data-front` on a `<meta>` sets its `content`, and a
  page with no value loses the tag. The default template holds
  `<meta name="description" data-front="description">`.

Not done: in `live`, a page that had no `description` when it loaded
has no tag to fill, so a description typed then shows after a reload.
:::

### Step 18: a page's address, and a page out of the menu

gdos names its pages with a number, to order its menu: `01-ideas.md`,
`02-model.md`. The croquis writes `01-ideas.html`, while a section's
slug drops the number. Each link that gdos writes, `./ideas.html`,
leads to no page. gdos also hides a page from its menu with `menu:
false`, and the croquis lists it.

#### The number of a page's file

::: proposed
**A page's address is its file name with no number, as a section's slug**
- `01-ideas.md` builds `ideas.html`, and `guide/02-model.md` builds
  `guide/model.html`. The number still orders the menu.
- A folder keeps its name: only the file's number goes.
- `index.md` stays `index.html`, and a file with only a number, as
  `2026.md`, keeps it.
- Two pages of one folder with the same address are refused, with both
  file names. A page's address is a link that other sites keep, so it
  never takes `-1`.

Rejected: `slug` in the frontmatter to name the address. The file name
says it already, and the number is the only part that minidoc adds.

Cost: a site that links `01-ideas.html` today breaks. It adds `moved:
[01-ideas.html]` to the page, and the old address leads on.
:::

Fixtures: `01-ideas.md` and `02-model.md` build `ideas.html` and
`model.html`, in that order in the menu. A link `./ideas.html` in
another page leads there. `01-a.md` and `02-a.md` are refused.

#### A page out of the menu

::: proposed
**`menu: false` takes a page out of the menu and the pager**
- A page with `menu: false` in its frontmatter builds, and a link to it
  works.
- The menu and the pager skip it. A component reads it in `pages`, with
  `menu: false` in its frontmatter, and decides.
- `llms.txt` still lists it: an agent reads every page.

Rejected: a page out of every list, `llms.txt` included. A page out of
the menu is still a page of the site.
:::

Fixture: a page with `menu: false` builds, no link of the menu names
it, and the pager of the page before it leads to the page after it.

::: settled
**Step 18 is built** 2026-12-01
"You can build" both parts. The 184 tests of core pass, with 7 new
scenarios. blocks, live and the docs' check pass too.

- A page's address: `Site.hrefOf` drops the number of the file's name,
  as a section's slug does, and keeps its folder. Two pages with one
  address are refused, in `build` and in `live`: "01-a.md and 02-a.md
  are both the page a.html". minidoc's own pages carry no number, so
  their addresses stay.
- A page out of the menu: `menu` and `pager` skip a page whose
  frontmatter says `menu: false`. A component still reads it in
  `pages`. A page out of the menu shows no pager, as it has no place
  in the order. `llms.txt` lists it.
:::

### Step 19: a block's source in a pane at the side

A person opens a drawing to edit it, and a small text box shows under
it. The box has one line and a narrow width, so the source does not
show. The person cannot read the drawing and its source together.

::: note
**The box is the editor's, and minidoc gives it no look**
- A rule with no pane and no editor of its own gets the editor's
  fallback: `View.Box`, a `textarea.box__source` with one row, in a
  `Floater` under the atom.
- The editor's own demo styles `.box__source` (24rem wide). minidoc
  loads no style for it, so the browser's defaults apply.
- minidoc's block rule, in `Article.res`, has a `render` and no `pane`.
  `@minidoc/live` already has `Live.Pane`: the source with its colours,
  the reason of a refusal, and one row for each line.
- The editor takes a slot for its panes, `paneAt`. A host that gives one
  gets every pane there, not under the atom.
:::

::: proposed
**A block's source opens in a pane at the side of the page, which the person can move**
- minidoc's block rule gets a pane: `Live.Pane`. The editor then selects
  the block and shows the pane, not its box.
- The page gives the editor one slot, `paneAt`. The slot is a panel at
  the right of the window, beside the article. The drawing stays in
  view and redraws as the person types.
- The panel grows with the source, one row for each line, up to the
  height of the window. A longer source scrolls in the panel.
- The panel is 28rem wide. A grip at its top moves it, and an edge at
  its left changes its width. The page keeps its place and its width
  for the site, so the next pane opens there, after a reload too. A
  double click on the grip puts it back at the right.
- A window narrower than 900px shows the panel at the bottom, at full
  width, with no grip.
- An image's pane moves to the same panel, as it goes through the same
  slot.
- The panel takes its look from the theme's variables, in `editor.css`.

Rejected: a larger box under the block. It hides the text after the
block, and the person cannot see the whole drawing as the source
changes.

Rejected: a change in the editor's `Floater`. The slot exists already,
and the place of a panel is the host's decision.

Cost: the panel hides a strip of the page at the right. On a window
narrower than the article and the panel, the panel covers the text.
The person moves it.
:::

Fixtures:
- In edit mode, a click on a `::: model` drawing opens the panel at the
  right, with the whole source, in colours. Every line shows.
- A line typed in the panel redraws the drawing in the page. The panel
  grows by one row.
- A source of 80 lines fills the height of the window and scrolls.
- A source with no closing fence shows its reason above the source,
  and the drawing keeps its last good form.
- The person moves the panel to the left. The next block opens there,
  and after a reload too.
- Escape closes the panel and puts the caret after the block.
- A window of 600px shows the panel at the bottom, at full width.

Steps:
1. `Article.res`: the block rule gets `pane`, with `Live.Pane`.
2. The page: one slot, given as `paneAt` to the editor of each file.
3. The panel: its grip, its edge, and its place in `localStorage`.
4. `editor.css`: the panel's look, from the theme's variables.
5. Tests of core for each fixture, and this page settles the step.

::: settled
**Step 19 is built** 2026-12-02
"You can build" the proposal. The 184 tests of core pass, with 9 new
checks in Chrome. live, blocks and the docs' check pass too.

- `Article.res`: the block rule's pane is `Live.Pane`, keyed by the
  atom, so another block opens its own source. A pane with no change,
  such as a version's, is `readOnly`, a new prop of `Live.Pane`.
- `Side.res`: the panel, mounted once by `Body`, outside the article, in
  the element that sets the theme. Its slot goes to each file's editor
  as `paneAt`. Its place goes to `localStorage`, under
  `minidoc.pane:<folder>`. While the page is read, the panel hides.
- The panel has a size of its own, `.85rem`, as the link's card, and
  the source `.6rem`: it does not take the size of the template's text.
- Every page loads `__minidoc/live.css`: the source's colours and the
  reason of a refusal come from it. No page loaded it before.
- A first click on a drawing selects its block, and a second opens the
  pane, as the editor decides. Escape closes the panel and selects the
  block whole: the editor decides that too, not the caret after it.
- The editor gives its slot to the link's card as well. So the card
  shows in the panel, not under its link. See the open question below.
:::

::: open
**Does the link's card stay in the panel, or under its link?**
The editor's `paneAt` holds the panes and the link's card. With the
slot, the card shows in the panel at the side, far from its link.

- In the panel: one place for everything the editor opens. No change
  to the editor.
- Under the link: the card stays close to the text it acts on. The
  editor needs a change: the card ignores `paneAt`, or takes a slot of
  its own.
:::

### Step 20: serve only what the site uses

A person wants to edit the README of a repository. They type
`minidoc .` in the repository, and minidoc serves every file of it: the
source, the scripts, `node_modules`. A rule that refuses a few names is
half a fence.

::: note
**What minidoc serves and copies today**
- `minidoc live` and `minidoc dev` serve every file of the folders. They
  refuse a name that starts with a dot (since 2026-12-04), the template,
  and a path outside the folders.
- `minidoc build` copies every file that is no page, no template and no
  file of `components/`. It skips the names that start with a dot and
  `node_modules`.
:::

::: proposed
**minidoc serves the pages, and the files that the site uses**
A file is served when the site uses it, by a path inside its folders:

- a markdown file names it: a link or an image, `[list](data/list.yaml)`
  or `![cat](images/cat.png)`, or `src`, `href` or `srcset` in its HTML;
- the template, `index.html`, names it in `href`, `src` or `srcset`;
- a stylesheet of the site names it in `url(...)` or `@import`, such as a
  font. A stylesheet of the site is `styles.css`, or one that the
  template links.

The files a site gives at its root are served too: `llms.txt`,
`robots.txt`, `favicon.ico` and `CNAME`. Every other file answers 404,
"not used by a page of the site". A skipped name is never served, even
when a page names it. minidoc reads the names again after each change of
a file, so a pasted image is served as soon as the page names it.
:::

::: settled
**A file that only a script fetches is listed under `assets`** 2026-12-04
A page names it in its frontmatter, as a list of paths relative to the
page:

```yaml
assets:
  - data/scores.json
  - sounds/bell.mp3
```

Then minidoc serves it, and the build copies it, as a file that a page
names. Refused: a rule that guesses what a script reads.
:::

::: technical
**How**
- `core/src/Used.res` gives the paths that the site uses, from the texts
  that `Sync` holds: each markdown file, the template and the
  stylesheets. It skips code blocks and code spans. A path resolves from
  its file, and an image's path from the folder too, as `images/` says.
- `serve.mjs` asks it before it reads a file. The build copies the same
  list.
- `core/test/served.test.yaml`: a used file is served; a file that no
  page names gets 404; a font of `styles.css` is served; `.env` named by
  a page gets 404.
- The API: `copied files` becomes `used files`, and `skipped names`
  loses the line on dots. The guide's chapter 13 says what the build
  copies.
:::

::: settled
**Step 20 is built** 2026-12-04
"You can build" the proposal, with `assets`. The 196 tests of core pass,
and the docs' check too.

- `core/src/Used.res` gives the used files from the site that `Sync`
  holds. A link and `assets` lead from the page that draws the file, as
  the browser reads them. A section's links lead from its page, not from
  its file. An image and a page of a `::: frame` lead from the folder.
- An HTML file that a component reads into a page, such as a figure,
  names files too, from the folder.
- `roots.mjs` reads each stylesheet that the site names, and asks again:
  a font of a theme that `site.css` imports is used.
- `serve.mjs` reads the list again after each change. A pasted image is
  served at once, before the page saves the line that names it.
- The build copies the same list. The docs of minidoc lose
  `gallery.html` and `screens/`, which no page uses.
- `skipped names` keeps its line on dots: a dot is never served, even
  when a page names it.
- The API: `used files` replaces `copied files`, and `assets` is a new
  key of the frontmatter.
:::

### Step 21: one line to install, one word to serve

To try minidoc today, a person needs Node, then two commands:
`npm install -D @minidoc/cli`, then `npx minidoc live docs`. A person
with a folder of markdown files wants one line, then one word.

::: settled
**`curl -fsSL https://minidoc.dev/install.sh | sh`, then `minidoc` in the folder** 2026-12-04
Built: `content/install.sh` and its test, `test/install.test.mjs`, and
`core/test/cli.test.yaml`. Windows waits for a person who asks.
- `minidoc` with no folder serves the folder it runs in, with the
  editor. `minidoc dev` and `minidoc build -o site` take `.` too.
  `minidoc --help` prints the usage. With Step 20, `minidoc` in a
  repository serves its markdown files, not its source.
- The installer puts minidoc in `~/.minidoc`. With no Node 22 on the
  computer, it first downloads Node from nodejs.org into
  `~/.minidoc/node`, and checks its checksum. It installs `@minidoc/cli`
  with that Node, writes the command `~/.minidoc/bin/minidoc`, and adds
  `~/.minidoc/bin` to the `PATH` of the shell's startup file, once.
- The same line again installs the last version.
- A project that pins its version keeps `npm install -D @minidoc/cli`.
:::

::: settled
**`.` is the default folder** 2026-12-04
`minidoc`, `minidoc dev` and `minidoc build -o site` with no folder take
the folder they run in. Refused: a usage error when no folder is named,
as today.
:::

::: rejected
**One binary for each platform**
Node or Bun can make one file that holds minidoc and its runtime. It
needs a build for each platform, about 90 MB each, and esbuild's own
binary inside it, for the components. The installer with its own Node
needs only the npm package.
:::
