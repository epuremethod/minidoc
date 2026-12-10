# Changelog

@minidoc/cli, @minidoc/blocks and @minidoc/live. The three packages share one version.

- 2026-12-10 **0.2.1**
  - Add chained reads: a block can read a file that another file names.

- 2026-12-06 **0.2.0**
  - Change `@epure/minidoc` to `@minidoc/cli`, `@minidoc/blocks` and `@minidoc/live`. **Breaking**
  - Change minidoc to a folder of markdown files, with no config. **Breaking**
  - Remove `run`, `watch`, `config.yaml`, vars and transforms. **Breaking**
  - Remove `@minidoc/live/edit`. **Breaking**
  - Change every block, drawings included, to start with `:::`. **Breaking**
  - Change themes to set the palette `--hue-*`. **Breaking**
  - Change `Live.Pane` to a `textarea`, with no `frame`. **Breaking**
  - Change to ReScript 12.3.1 and the `.mjs` suffix. **Breaking**
  - Change the render of an `extra` block in ReScript: a third argument, `{read}`. **Breaking**
  - Change minidoc to skip symbolic links. **Breaking**
  - Change the serve and the build to the files that the site uses. **Breaking**
  - Change `live` and `dev` to hide dot files, such as `.env`.
  - Add the commands `minidoc live`, `minidoc dev` and `minidoc build`.
  - Add editing in place in `minidoc live`.
  - Add the pen, and a drawer for the frontmatter.
  - Add a side panel for the source of a block.
  - Add the template `index.html`, with `data-front`, `data-component` and `data-template`.
  - Add `sections`, `assets`, `moved` and `menu: false` to the frontmatter.
  - Add components in `components/*.jsx`, and minidoc's own.
  - Add blocks of the site in `components/<name>.block.js`.
  - Add `styles.css`.
  - Add code in colours, and code in two languages.
  - Add page addresses with no number.
  - Add `llms.txt` to the build.
  - Add `.` as the default folder, and `minidoc --help`.
  - Add an installer of one line.
  - Add the drawing viewer to pages with no editor.
  - Add the current section to `contents`.
  - Add `data-front` on a `<meta>`.
  - Add footnotes, and the title of an image as its caption.
  - Add the blocks `plan`, `grid`, `cards`, `details`, `frame`, `changelog`, `release` and `annexe`.
  - Add callouts of any kind, `::: note <kind>`, and the `comment` callout.
  - Add bylines, `#name`, and a source link to titles.
  - Add groups of columns, subclasses, processes and loops to `model`.
  - Add forks, edges with no tip and dotted relations to `states`.
  - Add kinds with no declaration to `states` and `sequence`.
  - Add a colour to any word in braces, in every drawing.
  - Fix a click on a `<summary>` in `minidoc live`: it opens the fold.
- 2026-09-27 **0.1.1**
  - Fix `EEXIST` when several configs copy into the same folder.
- 2026-09-24 **0.1.0**
  - Add the first release.
