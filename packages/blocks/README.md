# @minidoc/blocks

The `:::` blocks of minidoc, written as HTML: callouts, quotes, flows,
plans, screens, API calls, sequences, state machines, database models,
grids, cards, folds, frames and changelogs. The package also holds their
stylesheet, `blocks.css`, two themes, and `viewer.js`. `@minidoc/cli`
uses it to build each page. `@minidoc/live` draws the same blocks in React.

```sh
npm install @minidoc/blocks
```

## A page

`blocks(options)` returns a transform: markdown in, HTML out.

```ts
import { blocks } from "@minidoc/blocks"

const transform = blocks({ callouts: { risk: "Accepted risk" } })
const html = transform("::: risk\nWe ship on Friday.\n:::\n", { lang: "en" })
```

The page links `blocks.css` and one theme, copied from the package. It
names the theme on an ancestor of the blocks. The themes are
`themes/soft.css` and `themes/graphic.css`. `viewer.js` opens a drawing
full screen on a click.

```html
<html data-blocks-theme="soft">
<head>
  <link rel="stylesheet" href="./blocks.css">
  <link rel="stylesheet" href="./soft.css">
  <script src="./viewer.js" defer></script>
</head>
```

## Blocks

- Callouts: `note`, `draft`, `proposed`, `settled`, `open`, `technical`,
  `principle`, `rejected` and `comment`.
- `quote` and `annexe`.
- `flow` and `plan`.
- `ui-dialog`, `ui-form` and `ui-flow`: screen mockups.
- `api`: an API call.
- `sequence`, `states` and `model`: drawings.
- `grid`, `cards` and `details`.
- `changelog` and `release`.
- `frame`: other pages of the site, drawn live.

## API

TypeScript, from `src/index.d.ts`:

```ts
blocks(options: Options): (source: string, page?: Page) => string
read(source: string, options: Options): Node[]
write(nodes: Node[]): string
draw(nodes: Node[], options: Options): Drawing
render(nodes: Node[], options: Options): string
edit(source: string, act: Act, options: Options): Edited
editable(nodes: Node[]): boolean
names(options: Options): string[]
keys(options: Options): string[]
callouts(options: Options): [string, string][]
removable: string[]
```

ReScript, from `src/Blocks.resi`, in the namespace `MinidocBlocks`. Add
`@minidoc/blocks` to the `dependencies` of `rescript.json`, and set
`"jsx": {"version": 4}` there.

```rescript
let transform = MinidocBlocks.Blocks.blocks({callouts: dict{"risk": "Accepted risk"}})
let html = transform("::: risk\nWe ship on Friday.\n:::\n", Some({lang: "en"}))
```

## Links

- [llms.txt](./llms.txt): the contract and the key facts, for agents.
- [CHANGELOG.md](./CHANGELOG.md): the changes of each release.
- [minidoc.dev/blocks.html](https://minidoc.dev/blocks.html): each block,
  with its markdown and its page.
- [`@minidoc/cli`](https://github.com/epuremethod/minidoc/tree/main/packages/core):
  the command and the site builder.
- [`@minidoc/live`](https://github.com/epuremethod/minidoc/tree/main/packages/live):
  the blocks drawn in React.
