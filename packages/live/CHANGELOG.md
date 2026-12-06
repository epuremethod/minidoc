# Changelog

@minidoc/live. It shares its version with @minidoc/cli and @minidoc/blocks.

- 2026-12-06 **0.2.0**
  - Add the first release of `@minidoc/live`.
  - Add `Live.read`: it reads a block's source into a value, and keeps minidoc's reason when it refuses it.
  - Add `Live.Drawing`: it draws a block in React, with the DOM of the HTML that `@minidoc/blocks` writes. A refused source keeps its last good drawing.
  - Add `Live.Editor`: a plan edited where it stands, in its own text areas or in the host's text `field`.
  - Add `Live.Pane`: a block's source in a `textarea.pane__source`, with the reason above it when minidoc refuses it.
  - Add `readOnly` to `Live.Pane`.
  - Add colours to the source of a `states`, `model` or `sequence` block in `Live.Pane`.
  - Add `Blocks.make`: minidoc's blocks as `@epure/editor` takes them, with their callouts and the code mark `!`. The JavaScript entry exports `Blocks` too.
  - Add `live.css`: the refusal, the pane, and a plan edited where it stands.
