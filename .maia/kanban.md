## Backlog

### The kanban of maia as task files #maia

An idea, kept for later (2026-12-06).

maia keeps its kanban in one file, `.maia/kanban.md`. It could write one file for each card in `docs/work/`, with `status:` for its column. Then maia, `minidoc live` and the website show the same tasks.

Waits for "A page of tasks, one file each", on the Work page of minidoc (`packages/docs/content/work/01-tasks.md`).

### Replace the old minidoc in every project #release

36 projects build docs with minidoc (survey of 2026-12-04).

| Where they stand | Projects |
| --- | --- |
| On the croquis | 3: lear, release, vs/gdos |
| On `old-minidoc` (`@minidoc/core`, linked) | 20: backup, ding, editor, ishq, lea-radif, lea, maia, proc, radif-ai, rdb, ADJ, AIAD, BPE, ECM-DCE-DPT, ERP, FUSION, memovs, PROJ, SWISSID, VM |
| On `@epure/minidoc` from npm | 13: lucidogen, coed, epuremethod.com, imu, job/cv, muse, padanisa, tilia, unicum, vs/croquis, KIDOS, SHAMAR, zulapa |

Six use the old `@minidoc/live` editor: maia, radif-ai, rdb, ADJ, FUSION and vs/admin.

**Done since 2026-12-01**
- A click on a block opens its source in a side panel (step 19).
- Several folders in one site (step 14), and the address of a page with no number.

**Gaps, by the number of projects that need them**
1. **Blocks of their own: 17.** Done (`components/<name>.block.js`). Each project still changes its fences (```` ```score ````) to `:::`. Math in a sentence, `$x$`, needs the editor's inline syntax.
2. **Content from a whole folder: 9.** Not done: `read` takes one file, not a pattern. unicum, ishq, lea, radif and backup need it.
3. **Each `##` in a `<section>`: 8.** Not done. The vs projects need it.
4. **The editor of `@minidoc/live`: 6.** Closer: see the gaps of the croquis editor.
5. **The HTML changed after the render: 1.** FUSION. Not done.

**Order**
1. tilia moves first: its chapters start with their title as a heading.
2. The ready projects move, one commit each. Those with blocks of their own first write them as files.
3. `read` takes a pattern of paths. Then unicum, ishq, lea, radif and backup.
4. Each `##` in a `<section>`. Then the vs projects.
5. Math in a sentence.

When the last project moves, `old-minidoc` and `@epure/minidoc` go away.

## Next

### Minidoc grid should be editable #0.2.1

Right now, we cannot even select text. It's very bad.

Decided on 2026-12-06: it does not stop 0.2.0. It comes in 0.2.1.

## Current

## Done

### Chained reads for a block

gdos: a block reads a file that another file names. minidoc reads again until no block asks for a new file, 10 rounds at most.

### A note of any kind #release

`::: note <kind>` takes any kind and shows it as its label. Fixtures in `blocks/test/callouts.test.yaml` and `html.test.yaml`. See the Callouts page, "A note of any kind".

### Lost clicks on the edit pen #tilia #editor

The first clicks on a drawing's edit pen do nothing. React drops a render of `View`, and tilia's `useTilia` observer then stays current, so tilia holds back the change to `selected`. Proposal: note "Lost clicks on the edit pen".

### Step 20: serve only what the site uses

`minidoc live`, `dev` and `build` serve and copy only the pages, the files that a page, the template or a stylesheet names, the files under `assets:`, and llms.txt, robots.txt, favicon.ico and CNAME. See `live/03-gently.md`, Step 20.

### Step 19: a block's source in a side panel

A block's source opens in `Live.Pane`, in one panel at the side of the page, which the person can move and widen. See `live/03-gently.md`, Step 19.

## Cancelled
