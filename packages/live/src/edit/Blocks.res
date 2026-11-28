// minidoc's blocks, as the editor takes them: each `:::` block minidoc
// draws, with the format of its atom, and the site's callouts with their
// label. The live editor and an article share this value, and each adds the
// rules that draw the formats.

/** The format of a block the editor draws through minidoc. */
let blockFormat = Editor.Page.format

/** The format of a plan, which is edited where it stands. */
let planFormat = "plan"

/** The marks of minidoc's code spans: `! text` draws its text marked, in `code--mark`. */
let marks: array<TiliaEditor.Blocks.mark> = [{prefix: "!", name: "mark"}]

/** The blocks of a site with `options`: its `:::` blocks by key, its callouts, a comment removable, and its code marks. */
let make = (options: MinidocBlocks.Blocks.options): TiliaEditor.Blocks.t => {
  colons: MinidocBlocks.Blocks.keys(options)
  ->Array.map(key => (key, key == "plan" ? planFormat : blockFormat))
  ->Dict.fromArray,
  kinds: MinidocBlocks.Blocks.callouts(options)->Array.map(((name, label)): Editor.Blocks.kind => {
    name,
    label,
    removable: MinidocBlocks.Blocks.removable->Array.includes(name),
  }),
  marks,
}
