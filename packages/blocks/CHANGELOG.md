# Changelog

@minidoc/blocks. It shares its version with @minidoc/cli and @minidoc/live.

- 2026-12-06 **0.2.0**
  - Change `@epure/minidoc` to three packages in the `@minidoc` scope: `@minidoc/cli`, `@minidoc/blocks` and `@minidoc/live`. **Breaking**
  - Change every block to start with `:::`, drawings included. A fence only holds code. **Breaking**
  - Change a theme: it sets the palette `--hue-*`. The tenant classes of `model` are gone. **Breaking**
  - Change to ReScript 12.3.1, with the `.mjs` suffix. **Breaking**
  - Change the render of an `extra` block in ReScript: it takes a third argument, `{read}`. **Breaking**
  - Change the transform that `blocks` returns in ReScript: it takes the page as a second argument, `option<rendered>`. **Breaking**
  - Add the blocks `plan`, `grid`, `cards`, `details`, `frame`, `changelog` and `release`, and the `comment` callout.
  - Add groups of columns, subclasses, processes and loops to `model`.
  - Add forks, edges with no tip and dotted relations to `states`.
  - Add kinds with no declaration to `states` and `sequence`: the site colours a kind with `--tone-<kind>`, and a declaration gives only its label in the legend.
  - Add a colour to any word in braces, in every drawing.
  - Add a note of any kind: `::: note idea` shows the label "Idea" and the class `callout--idea`.
  - Add a byline to callouts, `#name` to blocks, and a source link to the title of a quote or a callout.
  - Add the `annexe` block: a named quote or callout marked `annexe` is drawn there whole.
  - Add code spans marked with `! `.
  - Add the option `read`, and the page as the second argument of the transform: a block reads a file by its path from the page.
  - Add the option `lang`, and callout labels with a lang prefix, such as `fr.settled`.
  - Add a dark scheme to each theme: each colour is `light-dark(<light>, <dark>)`, and the page's `color-scheme` picks one.
  - Add `viewer.js`: a click on a sequence, a state machine or a database model opens it full screen.
  - Add `draw`, the tree that `render` writes as HTML and `@minidoc/live` draws in React.
  - Add `edit` and `editable`: a plan is edited where it stands.
  - Add `names`, `keys`, `callouts` and `removable`.
