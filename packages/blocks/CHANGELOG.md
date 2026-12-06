# Changelog

@minidoc/blocks. It shares its version with @minidoc/cli and @minidoc/live.

- 2026-12-06 **0.2.0**
  - Change `@epure/minidoc` to `@minidoc/blocks`. **Breaking**
  - Change every block, drawings included, to start with `:::`. **Breaking**
  - Change themes to set the palette `--hue-*`. **Breaking**
  - Remove the tenant classes of `model`. **Breaking**
  - Change to ReScript 12.3.1 and the `.mjs` suffix. **Breaking**
  - Change the render of an `extra` block in ReScript: a third argument, `{read}`. **Breaking**
  - Change the transform in ReScript: the page as a second argument. **Breaking**
  - Add the blocks `plan`, `grid`, `cards`, `details`, `frame`, `changelog`, `release` and `annexe`.
  - Add callouts of any kind, `::: note <kind>`, and the `comment` callout.
  - Add bylines, `#name`, and a source link to titles.
  - Add groups of columns, subclasses, processes and loops to `model`.
  - Add forks, edges with no tip and dotted relations to `states`.
  - Add kinds with no declaration to `states` and `sequence`.
  - Add a colour to any word in braces, in every drawing.
  - Add code spans marked with `! `.
  - Add the options `read` and `lang`, and labels with a lang prefix.
  - Add a dark scheme to each theme.
  - Add `viewer.js`, to open a drawing full screen.
  - Add `draw`, `edit`, `editable`, `names`, `keys`, `callouts` and `removable`.
