# Changelog

@minidoc/core, @minidoc/blocks and @minidoc/live. The three packages share one version.

- Unreleased
  - Change `@epure/minidoc` to three packages in the `@minidoc` scope: `@minidoc/core`, `@minidoc/blocks` and `@minidoc/live`. **Breaking**
  - Change minidoc to read a folder of markdown files, with no config: each file is a page. **Breaking**
  - Remove `run`, `watch`, `config.yaml`, vars and transforms. **Breaking**
  - Remove `@minidoc/live/edit`: `minidoc live` holds the editor. **Breaking**
  - Change every block to start with `:::`, drawings included. A fence only holds code. **Breaking**
  - Change a theme: it sets the palette `--hue-*`. The tenant classes of `model` are gone. **Breaking**
  - Change `Live.Pane`: its source is a `textarea.pane__source`, and `frame` is gone. **Breaking**
  - Change to ReScript 12.3.1, with the `.mjs` suffix. **Breaking**
  - Change the render of an `extra` block in ReScript: it takes a third argument, `{read}`. **Breaking**
  - Change a symbolic link in a folder: minidoc does not follow it. **Breaking**
  - Add the commands `minidoc live`, `minidoc dev` and `minidoc build -o <out>`, for one folder or several.
  - Add editing in `minidoc live`: each page is edited in place and saved to its file, while other programs change the files.
  - Add a pen that toggles reading and editing, and a drawer for the frontmatter.
  - Add `index.html` as the template of the site, with `data-front`, `data-component` and `data-template`.
  - Add `sections`: a page made of several files.
  - Add components in `components/*.jsx`, and minidoc's own: `menu`, `contents`, `pager`, `editing`, `frontmatter`, `changelog` and `release`.
  - Add blocks of the site in `components/<name>.block.js`, and callouts of the site with `<meta name="callout">`.
  - Add `styles.css`, loaded after the default style.
  - Add code in colours, and a pair of code blocks in two languages, shown one at a time.
  - Add `moved` to the frontmatter: an old link lands on the new place.
  - Add `llms.txt` to the build.
  - Add the drawing viewer to each page with no editor, as `__minidoc/viewer.js`.
  - Add the current section to `contents`: its link takes `aria-current="location"`.
  - Add `data-front` on a `<meta>`: it fills its `content`, as `<meta name="description" data-front="description">`.
  - Add footnotes, code spans marked with `! `, and the title of an image as its caption.
  - Add the blocks `plan`, `grid`, `cards`, `details`, `frame`, `changelog` and `release`, and the `comment` callout.
  - Add groups of columns, subclasses, processes and loops to `model`.
  - Add forks, edges with no tip and dotted relations to `states`.
  - Add kinds with no declaration to `states` and `sequence`: the site colours a kind with `--tone-<kind>`, and a declaration gives only its label in the legend.
  - Add a colour to any word in braces, in every drawing.
  - Add a byline to callouts, `#name` to blocks, and a source link to the title of a quote or a callout.
- 2026-09-27 **0.1.1**
  - Fix `EEXIST` when several configs copy into the same folder.
- 2026-09-24 **0.1.0**
  - Add the first release.
