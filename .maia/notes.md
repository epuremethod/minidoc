::: plan Publish 0.2.0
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
   - [ ] `!` alone and `![](x)` are marked: tilia's rule for the prefix (editor-59)
   - [ ] A colour for code--mark-blue and the other named marks
3. [/] **Commits** minidoc done
   - [x] minidoc: grips, index.md first, step 11, caption, frame (5 commits)
   - [x] minidoc: marks and footnotes
   - [x] minidoc: the frontmatter panel, at the key press
   - [x] minidoc: step 15, the toggle and the drawer
   - [x] minidoc: step 14, several folders, live, dev, build -o; remove the four docs links from git
   - [ ] minidoc: the pen toggle
   - [ ] tilia, editor and each consumer: one commit per feature
4. [ ] **tilia moves**
   - [ ] tilia's chapters start with their title as a heading
   - [ ] One folder, ?code= links, its tests pass on the new dist
5. [ ] **Step 13: blocks of the site's own** waiting: note 15
   - [x] Live page: the lesson, the fixtures, the steps
   - [ ] render takes a third argument with read
   - [ ] Parts builds components/*.block.js, passed as extra; the refusals
   - [ ] The files a block reads are carried and watched
   - [ ] ding's phones moves to components/phones.block.js
6. [x] **Step 14: one site from several folders**
   - [x] Live page: control's case, live, dev, build -o, the fixtures
   - [x] cli.mjs: live, dev, build -o
   - [x] Roots: mounts, refusals, a walk with no symbolic link
   - [x] build.mjs and serve.mjs read and write through Roots
   - [x] dev: pages with no editor, and the reload
   - [x] Docs scripts and chrome.mjs take the new commands; the four links become copies
   - [x] Live page and DECISIONS: step 14 settled
   - [x] Tell control-f8 the change is in
7. [x] **Step 15: read or edit, and the frontmatter drawer**
   - [x] Live page: the toggle, the drawer, the fixtures
   - [x] editing: the tilia value, the editing component, each Article reads it
   - [x] The drawer: its place from data-component="frontmatter", the transition, inert, Escape
   - [x] Live page: step 15 settled (4 scenarios, 7 Chrome checks)
   - [x] The drawer's look for lines and lists, after the editor's FrontFields change
   - [x] The toggle is a pen, pressed while the page is edited
8. [ ] **radif moves** notes 9 and 10
   - [ ] YAML pipelines: data from a folder
   - [ ] radif moves
9. [ ] **Croquis editor gaps**
   - [ ] The old editor's checks move to packages/live
   - [ ] A block typed in the page reads a new file without a reload
   - [ ] data-front: a key that leaves the frontmatter restores the template's text
   - [ ] The caret crosses from one section to the next
   - [ ] A block whose id changes keeps the words typed in it
   - [ ] Live splits a drawing's HTML without a document
   - [ ] The editor draws plain HTML when static
   - [ ] An image inside a sentence; a drop of an image
10. [ ] **Fix bugs**
   - [ ] Chrome check: the image rename types into the pane's title field (2 checks fail)
   - [x] A state set in a mount effect of a useTilia component stops the frontmatter fields writing: gone with the Block lines, the effect is back
   - [ ] A copied table loses its header (editor-af)
   - [ ] API pages: rename lang to signatureLang
   - [ ] dev comment in Minidoc.resi about the port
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
   - [ ] Stray *.res.mjs files in blocks/src from a build with another suffix
11. [ ] **Follow-ups of the move**
   - [ ] maia's pane: syntax colours outside the shadow root
   - [ ] editor/docs on @minidoc (editor session)
   - [ ] Deprecate @epure/minidoc on npm, naming @minidoc/core
12. [ ] **Docs**
   - [ ] Guide: editing the page, mount, autosave, reloads
   - [ ] API page for mount and @minidoc/live
   - [ ] Every block starts with :::, with the full list
   - [ ] dev: port range, X-Forwarded-Prefix, 400 and 405
   - [ ] Braces typed on the page are escaped
   - [ ] Blocks: JavaScript API page, React host page
   - [ ] Blocks: states, sequences, models, flows, screens, # comments
   - [ ] llms.txt: no plate wording, a description per page, API links
   - [ ] READMEs of @minidoc/blocks and @minidoc/live
13. [ ] **Changelog and records**
   - [ ] CHANGELOG.md for 0.2.0, in the settled format
   - [ ] Breaking: :::, label places, tenant classes, --hue-*, textarea.pane__source
   - [ ] Breaking: minidoc build -o, no symbolic links
   - [ ] Missing entries: port, prefix, tables, card, pane colours, comment, changelog blocks
   - [ ] DECISIONS: tables edited in place; components by data-component
14. [ ] **Publish**
:::

## hello
_what_ is **this** ?