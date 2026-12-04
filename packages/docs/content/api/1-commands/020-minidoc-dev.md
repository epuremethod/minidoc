---
name: minidoc dev
slug: minidoc-dev
kind: command
summary: Serves the folder as the build draws it, with no editor, and reloads a page when a file changes.
moved: [api.html#watch, api.html#watcher]
---
```sh
minidoc dev [folder] [folders...]
```

#### Behavior

- Each page is the page that [`minidoc build`](#minidoc-build) writes: no
  editor, no React and no `client.js`. Each component is plain HTML.
- Each page loads the drawing viewer, `__minidoc/viewer.js`.
- An open page reloads when a file of the site changes: a page, a section,
  the template, `styles.css`, an image, a file of `components/`, or a file
  that a block or a component reads.
- An open page also reloads when the server answers again after a restart.
- A change of `components/` builds the components again. A file that does
  not build keeps the last good build, and each page answers its error.
- An old file that [`moved`](#moved) names is served as a small page that
  leads to its new place, as in the build.
- The folders, the port, `/` and the other files are as in
  [`minidoc live`](#minidoc-live).

#### Example

```sh
minidoc dev docs
```

Guide: [A word back](./index.html#a-word-back).
