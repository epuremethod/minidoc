# @minidoc/live

minidoc's `:::` blocks drawn in React. It reads a block's source, draws it
as a static page does, and gives a pane that holds the source. It also
gives the blocks that `@epure/editor` reads. `@minidoc/cli` uses it in
`minidoc live`.

## Install

```sh
npm install @minidoc/live @minidoc/blocks @epure/editor @epure/text react react-dom tilia @tilia/react @rescript/react
```

## Use it with @epure/editor

The editor holds each `:::` block as an atom: a plan of format `"plan"`,
any other of format `"markdown"`. `Blocks.make` gives these blocks, the
callouts and the code mark `!`. The host adds one rule for both formats:
`render` draws `Live.Drawing`, and `pane` draws `Live.Pane`. The editor
shows the pane of the selected atom, in the host's `paneAt` element or by
the atom. The pane is `readOnly` when `onChange` is missing.

The page loads `@minidoc/blocks/blocks.css`, a theme such as
`@minidoc/blocks/themes/soft.css`, and `@minidoc/live/live.css`. An element
with `data-blocks-theme="soft"` holds the blocks.

## ReScript

Add `@minidoc/live`, `@minidoc/blocks`, `@epure/editor`, `@epure/text` and
`@rescript/react` to the `dependencies` of `rescript.json`.

```rescript
module Live = MinidocLive.Live

let options: MinidocBlocks.Blocks.options = {}

let drawn = Editor.Rule.make({
  data: {
    parse: value =>
      switch value {
      | String(source) => Ok(Live.read(source, options))
      | _ => Error("A block is its markdown")
      },
    encode: value => JSON.String(value.source),
  },
  view: {
    render: ({value}: Editor.Rule.shown<Live.value>) => <Live.Drawing value options />,
    pane: ({atom, value, onChange}: Editor.Rule.paned<Live.value>) => {
      let save = source => onChange->Option.forEach(f => f({value: Live.read(source, options)}))
      <Live.Pane key=atom.id value options readOnly={onChange->Option.isNone} onChange=save />
    },
  },
})

let blocks: array<Editor.Blocks.t> = [
  MinidocLive.Blocks.make(options),
  {rules: Dict.fromArray([(MinidocLive.Blocks.blockFormat, drawn), (MinidocLive.Blocks.planFormat, drawn)])},
]
```

Give `blocks` to the editor: `<Editor.MarkdownField options={blocks: blocks} />`.

## TypeScript

The entry exports `read`, `Drawing`, `Editor`, `Pane` and `Blocks`. A
component is its `make`. [llms.txt](llms.txt) shows the editor's rule and
blocks in TypeScript. Here the pane's changes redraw
the drawing.

```tsx
import { useState } from "react";
import type { Options } from "@minidoc/blocks";
import { Drawing, Pane, read } from "@minidoc/live";

const options: Options = {};

export const Block = ({ source }: { source: string }) => {
  const [value, setValue] = useState(() => read(source, options));
  return (
    <>
      <Drawing.make value={value} options={options} />
      <Pane.make value={value} options={options} onChange={(next) => setValue(read(next, options))} />
    </>
  );
};
```

## Links

- [llms.txt](llms.txt): the API in detail
- [CHANGELOG](CHANGELOG.md)
- [minidoc.dev](https://minidoc.dev)
- [@minidoc/cli](https://www.npmjs.com/package/@minidoc/cli): the CLI and the site builder
- [@minidoc/blocks](https://www.npmjs.com/package/@minidoc/blocks): the blocks written as HTML
- [@epure/editor](https://www.npmjs.com/package/@epure/editor): the editor
