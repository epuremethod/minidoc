---
name: components/<name>.block.js
slug: block-js
kind: file
summary: "A file whose default export draws the site's own block, ::: <name>, as HTML."
moved: [api.html#transform, api.html#value]
---
```js
// components/count.block.js
export default (info, body, { read }) => {
  const text = read(info.trim());
  return `<p class="count">${text.split("\n").length} items</p>`;
};
```

#### Behavior

- A block is a `.block.js` file directly in `components/`.
  `phones.block.js` draws `::: phones`.
- The default export takes three arguments and returns HTML, as a text.
- `info` is the rest of the opening line, after the name.
- `body` is the text between the opening line and the closing `:::`.
- `read(path)` gives the text of a file, by its path from the markdown
  file that holds the block. It gives `undefined` when there is no such
  file.
- `read` reads one file. It cannot list a folder.
- A block can read a file that another file names. minidoc reads each
  new file and draws the block again. minidoc stops when the block asks
  for no new file.
- After 10 rounds, minidoc stops with an error:
  `the blocks still ask for new files after 10 rounds, such as data/11.txt`.
- The block runs in Node and in the page. A block that imports `fs`, or
  another module of Node, does not build. Read the files through `read`.
- A block is a `:::` block only. A file of `components/` adds no syntax
  inside a line. A code fence, such as ```` ```score ````, stays code.
- minidoc puts the HTML in the page as it is.
- A block that throws shows `::: <name>: <message>` in its place, as
  `::: broken: the data is missing`. The rest of the page draws. A throw
  that is not an `Error` shows `it failed`.
- A name that a block or a callout of minidoc takes is refused:
  `components/states.block.js takes the name states, which a block or a callout of minidoc takes already`.
  A callout of the site's template counts too.
- A block is no component, and a component is no block.
- The file may hold JSX. React and `@minidoc/*` come from minidoc. Any
  other package comes from the site's `node_modules`.
- In `minidoc live`, the editor draws the block as the person types.
- In `minidoc live`, a click on a `<summary>` in a block opens or closes
  its `<details>`, as on a built page. It does not select the block.
- In `minidoc live` and `minidoc dev`, a change of a file that a block
  read reloads every open page.
- The build draws the HTML into each page. It does not copy
  `components/`.

#### Example

```md
::: count data/list.yaml
:::
```

With three lines in `data/list.yaml`, the page shows "3 items".

Guide: [Add what is missing](./index.html#add-what-is-missing).
