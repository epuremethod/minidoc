# minidoc

A small documentation website generator, part of the
[épure](https://epuremethod.com) toolset. It reads a folder of markdown
files, with no config: each file is a page.

Documentation: [minidoc.dev](https://minidoc.dev). For LLMs and agents:
[llms.txt](https://minidoc.dev/llms.txt) (index) and
[llms-full.txt](https://minidoc.dev/llms-full.txt) (the full guide, one
markdown file).

This is a pnpm workspace:

- [`packages/core/`](packages/core/README.md) — the `@minidoc/cli` package: the `minidoc`
  command, with `live`, `dev` and `build`, and the changelog,
  [`CHANGELOG.md`](packages/core/CHANGELOG.md).
- [`packages/blocks/`](packages/blocks) — the `@minidoc/blocks` package: the `:::` blocks as
  HTML, `blocks.css` and the themes.
- [`packages/live/`](packages/live) — the `@minidoc/live` package: the same blocks in React,
  a pane for a block's source, and the blocks that minidoc's editor reads.
- [`packages/docs/`](packages/docs) — the documentation site, built with minidoc (tilia all the
  way down), deployed to GitHub Pages on every push to `main`.

```sh
pnpm install
pnpm build     # build the packages, then the site into packages/docs/dist
pnpm docs:dev  # minidoc live on the docs: each page is an editor of its file
pnpm check     # everything the CI runs
```
