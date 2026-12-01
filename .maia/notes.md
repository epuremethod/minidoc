::: plan @minidoc 0.2.0: the croquis
1. [x] **Done, not all committed**
   - [x] Packages: @minidoc scope, compiled src, tarball test, consumers moved
   - [x] A comment callout; groups in a model table; a failed save stops you
   - [x] Report blocks: grid, cards, details (bpeui)
   - [x] Croquis steps 1 to 11: minidoc's own docs on the croquis
2. [/] **Croquis step 12: the small gaps** waiting: the ! rule
   - [x] An image with a title shows its caption
   - [x] ::: frame: the Frames page, the screen pages, the code (248 blocks tests)
   - [x] Live page: the caption and the frame settled, with their costs
   - [x] `! text` and footnotes: the blocks' marks option, styles in editor.css (285 core tests)
   - [x] Live page: marks and footnotes settled
   - [x] The frontmatter opens in a panel, one file at a time
   - [x] Live page: the frontmatter panel settled
   - [x] A frontmatter value shows at the key press, before the save
   - [x] A list in the frontmatter drawer shows its bullets
   - [ ] `!` alone and `![](x)` are marked: tilia's rule for the prefix (editor-59)
   - [ ] A colour for code--mark-blue and the other named marks
3. [/] **Commits**
   - [x] minidoc: grips, index.md first, step 11, caption, frame (5 commits)
   - [x] minidoc: marks and footnotes
   - [x] minidoc: the frontmatter panel, at the key press
   - [x] minidoc: step 15, the toggle and the drawer
   - [x] minidoc: step 14, several folders, live, dev, build -o; remove the four docs links from git
   - [x] minidoc: the pen toggle
   - [x] minidoc: steps 13 and 16, the bullets, the changelog and the release decision (877906a)
   - [x] minidoc: kinds with no declaration, step 17 (feceb3b)
   - [ ] minidoc: src2 becomes src, the old engine and the old editor leave main; step 18
   - [ ] tilia, editor and each consumer: one commit per feature
4. [/] **The linked projects use the worktree old-minidoc** waiting: a commit in each, when Anna says
   - [x] DECISIONS: 0.2.0 is the croquis, the first @minidoc release; @epure/minidoc 0.1.1 is the old engine's last
   - [x] The worktree ../old-minidoc, branch old-minidoc at 878decc, installed and built
   - [x] Told editor-83, ding-b3, control-f8, admin-d1, gdos-59, lea-d1
   - [x] 35 package.json files link ../old-minidoc; the overrides of ADJ, FUSION and gdos too
   - [x] Installed and resolved to old-minidoc: 26 roots; builds pass for ding, ishq, ADJ, gdos, maia
   - [ ] unicum, coed, SHAMAR and the radif-* websites: their install failed before, on packages/minidoc or @epure/dev
   - [ ] One commit in each, when Anna says
5. [/] **Release 0.2.0: the croquis under @minidoc**
   - [x] CHANGELOG.md: the croquis under Unreleased, one line each, as tilia's
   - [x] The changelog page on the docs site, drawn by ::: changelog
   - [x] src/, test/, run, config.yaml and @minidoc/live/edit leave main; the branch old-minidoc keeps them
   - [x] src2 becomes src, test2 becomes test; bin minidoc, rescript.json, vitest, publish.sh, docs scripts
   - [ ] Dependencies to publish: react, linkedom, ws, esbuild, and @tilia/editor and @epure/editor from npm, not link:
   - [ ] README of @minidoc/core: the croquis, not run and config.yaml
   - [ ] A tarball test for the croquis: install the packed packages, run minidoc build
   - [ ] Unreleased becomes 0.2.0, with its date
   - [ ] Anna publishes @minidoc/core, @minidoc/blocks and @minidoc/live 0.2.0
   - [ ] Deprecate @epure/minidoc, naming @minidoc/core
6. [/] **gdos moves to 0.2** gdos-59 builds
   - [x] Kinds with no declaration in states and sequences
   - [x] Step 17: the viewer, the current section in contents, data-front on a meta
   - [x] Step 18: a page's address without its number
   - [x] Step 18: menu: false takes a page out of the menu and the pager
   - [x] Live page, DECISIONS and the changelog: step 18 settled; gdos-59 told
   - [ ] gdos links ~/git/minidoc and builds on the croquis (gdos-59)
7. [ ] **tilia moves**
   - [ ] tilia's chapters start with their title as a heading
   - [ ] One folder, ?code= links, its tests pass on the new dist
8. [x] **Step 13: blocks of the site's own**
   - [x] Live page: the lesson, the fixtures, the steps
   - [x] render takes a third argument with read
   - [x] Parts builds components/*.block.js, passed as extra; the refusals
   - [x] The files a block reads are carried and watched
   - [x] ding's phones draws as components/phones.block.js in the Chrome checks; ding's docs keep extra until they run on the croquis
   - [x] Live page and DECISIONS: step 13 settled
9. [x] **Step 14: one site from several folders**
   - [x] Live page: control's case, live, dev, build -o, the fixtures
   - [x] cli.mjs: live, dev, build -o
   - [x] Roots: mounts, refusals, a walk with no symbolic link
   - [x] build.mjs and serve.mjs read and write through Roots
   - [x] dev: pages with no editor, and the reload
   - [x] Docs scripts and chrome.mjs take the new commands; the four links become copies
   - [x] Live page and DECISIONS: step 14 settled
   - [x] Tell control-f8 the change is in
10. [x] **Step 15: read or edit, and the frontmatter drawer**
   - [x] Live page: the toggle, the drawer, the fixtures
   - [x] editing: the tilia value, the editing component, each Article reads it
   - [x] The drawer: its place from data-component="frontmatter", the transition, inert, Escape
   - [x] Live page: step 15 settled (4 scenarios, 7 Chrome checks)
   - [x] The drawer's look for lines and lists, after the editor's FrontFields change
   - [x] The toggle is a pen, pressed while the page is edited
11. [x] **Step 16: a link opens from its card**
   - [x] Live page: onFollow, the card's look, the checks
   - [x] Follow.res: #slug scrolls, a page waits for the saves, another site in a new tab
   - [x] The card in editor.css, light and dark
   - [x] Live page and DECISIONS: step 16 settled; editor-83 told
12. [x] **Step 17: three gaps of a built page**
   - [x] The viewer: served and built as __minidoc/viewer.js, linked on each page with no editor
   - [x] contents marks the heading on the screen, started after hydration in live
   - [x] data-front on a meta fills its content; the default template's description
   - [x] Live page, DECISIONS and the changelog; gdos-59 told
13. [ ] **radif moves** notes 9 and 10
   - [ ] YAML pipelines: data from a folder
   - [ ] radif moves
14. [ ] **Croquis editor gaps**
   - [ ] The old editor's checks are gone with it: write the checks the croquis editor still lacks
   - [ ] A block typed in the page reads a new file without a reload
   - [ ] data-front: a key that leaves the frontmatter restores the template's text
   - [ ] A description typed in live on a page that had none shows after a reload only
   - [ ] The caret crosses from one section to the next
   - [ ] A block whose id changes keeps the words typed in it
   - [ ] Live splits a drawing's HTML without a document
   - [ ] The editor draws plain HTML when static
   - [ ] An image inside a sentence; a drop of an image
   - [ ] A click on a block opens its source: no block has a source pane yet
15. [ ] **Fix bugs**
   - [ ] Chrome check: the image rename types into the pane's title field (2 checks fail)
   - [x] A state set in a mount effect of a useTilia component stops the frontmatter fields writing: gone with the Block lines, the effect is back
   - [ ] A copied table loses its header (editor-af)
   - [ ] API pages: rename lang to signatureLang
   - [ ] A write through a proxy on another origin gets 403
   - [ ] A page outside dev stays static, and never prints (gdos)
   - [ ] Grid: wide fixed columns do not stack at 500 px
   - [ ] Grid: a tall prose area spreads the other rows apart
   - [ ] maia refuses ::: grid: its daemon runs an old minidoc
   - [ ] Croquis: a callout's bold first line joins its body
   - [ ] A record id equal to a heading's id is not made unique
   - [ ] Croquis: two blocks keep both margins, 64 px apart
   - [ ] A #### heading has no id
   - [ ] Blocks page at 420 px: code blocks push the page 50 px sideways
   - [x] Stray *.res.mjs files in blocks/src from a build with another suffix: removed, the tarball test passes
16. [ ] **Follow-ups of the move**
   - [ ] maia's pane: syntax colours outside the shadow root
   - [ ] editor/docs on @minidoc (editor session)
17. [ ] **Docs**
   - [ ] Guide and API pages: the croquis (folder, template, components, blocks), not vars and config.yaml
   - [ ] Every block starts with :::, with the full list
   - [ ] Braces typed on the page are escaped
   - [ ] Blocks: JavaScript API page, React host page
   - [ ] Blocks: states, sequences, models, flows, screens, # comments
   - [ ] llms.txt: no plate wording, a description per page, API links
   - [ ] READMEs of @minidoc/blocks and @minidoc/live
18. [ ] **Changelog and records**
   - [ ] DECISIONS: tables edited in place; components by data-component
:::

## hello
_what_ is **this** ?