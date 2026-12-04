# Contributing

This project follows the [épure](https://epuremethod.com) method.

## Working agreement

1. **Scenarios define behavior.** Write or change the scenario before changing
   behavior. Use the audience's vocabulary. A bug needs a scenario that
   reproduces it.
2. **Keep one current design.** Remove temporary designs when the scenarios
   replace them. Record lasting reasons in `DECISIONS.md`: date, decision,
   rejected alternative, and cost. Do not use it as a work log.
3. **Passing checks complete the work.** The scenarios and standing checks
   must pass. Step definitions are production-quality code. An incorrect step
   can hide incorrect behavior.

## Packages

One pnpm workspace. The root holds no code.

Three packages are published, in the `@minidoc` scope. `@minidoc/cli`
depends on the other two.

- `packages/core/` is the generator, package `@minidoc/cli`: the
  `minidoc` command, with `live`, `dev` and `build`. It reads a folder of
  markdown files, with no config: each file is a page.
- `packages/blocks/` is the common `:::` blocks, package `@minidoc/blocks`:
  a line scanner, readers into nodes, the nodes' text form, each block's
  drawing in a JSX of its own, `Draw`, written as HTML, `blocks.css`, two
  themes, and `viewer.js`, which opens a drawing full screen. Its scenarios
  are `packages/blocks/test/*.test.yaml`, and the site draws them on its
  Blocks page.
- `packages/live/` is the blocks in React, package `@minidoc/live`. Its
  entry is the same drawings as React elements, a block's source read into
  a value that keeps a refusal, a pane that holds the source, and an editor
  that draws a plan's fields as inputs. The edits themselves are in the
  blocks. It also gives the blocks that `@epure/editor` reads, which
  `minidoc live` uses. Its scenarios are in `test/` and run in jsdom, with
  the blocks' `html.test.yaml`.
- `packages/docs/` is the documentation site, package `minidoc-docs`, private. It is
  built with minidoc and deployed to GitHub Pages on every push to `main`.

Each package is packed as tilia is. `src` ships whole, with its compiled
`.mjs` and `rescript.json`, for a project that builds it with ReScript.
In blocks and live, `src/index.js` re-exports the public API, esbuild
bundles it into `dist` with every package external, and `src/index.d.ts`
is its types, written by hand. Core has no entry to import: it ships the
`minidoc` command, `src/cli.mjs`, and `dist/llms.txt` and
`dist/llms-full.txt`. `clean-package` removes the scripts and the
devDependencies from the packed `package.json`.

`pnpm build` at the root builds the packages, then the site. `pnpm docs:dev` serves
the site with `minidoc live`, each page an editor of its markdown.

`pnpm pub <core|blocks|live|all>` at the root publishes a package at the
version in its `package.json`, from a clean tree, after `pnpm check`, once
its tarball holds what each entry needs and no devDependencies. `all`
publishes blocks, then live, then core. A stable publish tags core
`v0.2.0`, blocks `blocks-v0.2.0` and live `live-v0.2.0`, and creates a
GitHub release for each tag. `--beta` publishes a dated beta and tags
nothing.

## Scenarios

The scenarios are YAML fixtures in `packages/core/test/*.test.yaml`, run by
`@epure/vitest`. A fixture is a `feature` with a `background` naming its
`given`, and `examples`, one `scenario` each. The steps file,
`packages/core/test/steps.ts`, binds each `given`:

- `a folder`: a `source` folder, as file names and texts, drawn in memory.
  A `target` says what each page shows, or an `error` says why the folder
  is refused.
- `a build`: a `source` folder written to disk and built as
  `minidoc build` builds it, and what the output folder holds.
- `a served folder`: a `source` folder written to disk and served as
  `minidoc <folder>` serves it, and its answers.
- `a sync`: the files at the start, the steps that change them, and every
  message the sync sends.
- `a landing`: a file that lands on disk while the person types in it.

`pnpm check` at the root is the standing check. Each package's check
builds it first. In `packages/core/` it runs the fixtures; in
`packages/blocks/` the scenarios; in `packages/live/` live's scenarios and
the blocks' HTML contract drawn live; in `packages/docs/` the site's
build, which fails when a plate cannot be drawn, then `test/site.test.mjs`
on the built site: each page keeps its title and its ids, each blocks
section draws one plate for each scenario, `llms.txt` and `llms-full.txt`
are the package's, and no page loads the editor.

`pnpm live:hit` at the root is the hit check. It draws each block that has
inputs, in editing mode, and asks headless Chrome whether each field and
act takes the click at its centre. jsdom has no layout, so the scenarios
cannot see a drawing's pseudo-element over a button. It also draws plans
with a stand-in for a host's text field, and checks that each text in it
has the font, size, colour and place of the same text on a static page,
and that a long plan's side list is a third of its width. Run it at the
end of every build that touches live, `blocks.css` or a theme. It needs Chrome or Chromium, or `CHROME` set to its path, so it
stays out of `pnpm check`, which CI runs.

`node test/chrome.mjs [screenshot.png]` in `packages/core/` is minidoc's
check in Chrome. The page hydrates with no error and turns editing on. A
key writes the file, a save on disk lands with the caret kept, and two
pages follow each other. Run it by hand at the end of every build that
touches `minidoc live` or the editor.

## Architecture

```
packages/core/src/
  cli.mjs            the command: live, dev and build
  serve.mjs          live and dev: the server, the watcher and the sync's socket
  build.mjs          build: the site as plain files, and llms.txt
  roots.mjs          the folders of one site, and the walk that skips links
  parts.mjs          the site's components/, built by esbuild
  Site.res           a folder as pages and sections, read from texts
  Render.res         a page written into its template
  Sync.res           the files and the open pages, on the server's side
  Client.res         the page's code: it hydrates the page
  Article.res        one file of the page as the editor's view
packages/live/src/
  Live.res, Tree.res `@minidoc/live`: the blocks drawn in React, and the pane
  Blocks.res         the blocks that `@epure/editor` reads
```

`Site.res`, `Render.res` and `Sync.res` read no disk: a folder is its file
names and their texts, so the scenarios of `a folder` run in memory. The
`.mjs` files at the top of `src/` are the Node side.

`Blocks.resi` and blocks' `index.d.ts` change together.

## Session order

One session handles one bounded goal.

1. Write `SESSION.md`: what will change, why, and who it serves.
2. Write the fixture with its scenarios.
3. Add the implementation approach and rejected alternatives to `SESSION.md`.
4. Bind the scenarios in the steps file.
5. Build until the scenarios and standing checks pass.

Stop after each stage and wait for agreement. Do not present several stages
as finished together. Do not write steps or build before the fixture is
agreed.

When the session is green, append only lasting decisions to `DECISIONS.md`
and clear `SESSION.md`. The scenarios remain.

## Documentation

`packages/core/README.md` says what minidoc is and lists the commands, the
folder and the frontmatter. The site's API, `packages/docs/content/api/`,
has one file per entry. The site's guide, `packages/docs/content/guide/`,
tells the features as one story, one file per chapter. A change to
behavior changes all three where it shows. `packages/core/bin/llms.mjs`
writes `dist/llms.txt` and `dist/llms-full.txt` from the guide, the API
and the blocks pages.

Every change a user can see gets a line under "Unreleased" in the
`CHANGELOG.md` of its package: `packages/core/CHANGELOG.md`,
`packages/blocks/CHANGELOG.md` or `packages/live/CHANGELOG.md`. The line starts with its kind: `Add`,
`Change`, `Fix` or `Remove`. A change that breaks a folder, a template, a
component or a caller ends with `**Breaking**`.

## Writing

Write plain, natural English. Use common words, short sentences, active
voice, and concrete subjects. Put one claim in each sentence. Keep the
domain's exact vocabulary: folder, page, section, frontmatter, template,
component, block, callout. Avoid metaphors, idioms and clever phrasing.

Use comments only for a domain rule, an external quirk, or an invariant that
the code and types cannot express. Keep them beside what they describe. Do
not comment fixtures. Put lasting rationale in `DECISIONS.md`. Delete stale
comments after changing code.

## Library references

Before using a library, read its version-matched
`node_modules/<package>/llms.txt` or `README.md`. If the reference does not
describe an API, ask before using it.
