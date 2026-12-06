---
name: minidoc build
slug: minidoc-build
kind: command
summary: Writes the site as plain files into an output folder, for any static host.
moved: [api.html#run, api.html#build, api.html#build-entries]
---
```sh
minidoc build -o <out> [folder] [folders...]
```

#### Behavior

- The output folder is `-o <out>`, `--output <out>` or `--output=<out>`,
  at any place in the line. Every other word is a folder.
- With no output folder, or with no folder, minidoc prints the usage and
  stops with the exit code 1.
- Each page is an HTML file at its [address](#addresses) in `<out>`.
- A built page is plain HTML: no editor, no React, no socket. Each
  component is drawn once, as plain HTML.
- Each heading takes its slug as its `id`. Each section takes its slug.
- A heading's slug is GitHub's: lower case, with a hyphen for each space.
  It keeps the letters with accents, and drops the signs:
  `## Step 10: styles.css` is `step-10-stylescss`.
- A slug is unique on the page. A second heading with the same slug takes
  `-1`, the third `-2`.
- The first heading of a section takes no `id`: the section's element
  holds the slug.
- Only `#`, `##` and `###` headings take an `id`. A `####` heading has
  none.
- The build copies each file that the site uses to its place, and no
  other: see [used files](#used-files).
- The build writes minidoc's stylesheets and the viewer into
  [`__minidoc/`](#minidoc-files), and [`llms.txt`](#llms-txt).
- Each old file that [`moved`](#moved) names is a small page that leads
  to its new place.
- The build replaces `<out>` [in one step](#one-step). A refused build
  writes nothing.
- When it is done, minidoc prints `minidoc: <folders> built in <out>`.
- When the build is refused, minidoc prints `minidoc: ` and the reason,
  and stops with the exit code 1.

#### Example

```sh
minidoc build -o dist docs
minidoc build -o dist docs ../agent/operations
```

Guide: [Shipped to the team](./index.html#shipped-to-the-team).
