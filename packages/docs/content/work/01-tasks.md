---
title: A page of tasks, one file each
---
The kanban of maia hides the work. A click on a card opens its text, and
the person loses the other cards. The board does not show which task
comes after which. And no website can show it.

::: proposed
**One page shows the tasks from top to bottom, in their order**
Each task is a file. Its frontmatter gives its state:

```yaml
---
title: Make a grid editable
status: next
---
```

A page names the task files with `sections`, as Adèle's decisions do.
`choices` names the states, and `board` names the key that makes the
groups (see "Actions on the page", below):

```yaml
---
title: Work
sections: work/*.md
choices:
  status: [current, next, backlog, done, cancelled]
board: status
---
```

The page shows one group for each state, with the state as its heading.
Each task shows its whole text under its group. Nothing collapses. A
task with no `status`, or with a state that is not one of the choices,
stops the build, with its line.
:::

::: proposed
**The state changes the look of a task**
- A task in progress, `current`, has a rule at its left in `--tone-doing`.
- A done task has a check before its title, in `--tone-done`. Its text
  is muted, in `--blocks-muted`.
- The other tasks look as any section.

These are the variables of the plan block. No variable is new.
:::

::: proposed
**The board at the left moves the tasks**
At the left, in the place of the contents, the page shows the board:
one list for each state, with the title of each task. The person drags a
title:

- in its list, to change the order of the tasks;
- to another list, to change the state of the task.

The text at the right follows at once: the section moves to its new
place. A click on a title goes to its section. In `minidoc live`, a drag
writes the files. A static site shows the board, with no drag.
:::

::: proposed
**The page keeps the order in its `sections` list**
A drag writes the list of the task files in the page's frontmatter, in
the new order. A new file comes in at the end, by the glob:

```yaml
sections:
  - work/grid.md
  - work/release.md
  - work/*.md
```

A drag changes two files at most: the page, and the `status` of the
task. The task files keep their names, so links to them stay.

Refused: a number in the name of each file. A drag then renames files,
and git shows many renames. Refused: an `order` in each task. A drag then
changes many files.
:::

::: proposed
**Steps**
1. A mockup of the page and its board, on this page.
2. The fixtures: a page with `choices` and `board`, a refused state, a
   moved task, a picked state.
3. The groups and the look, in `minidoc build`.
4. The board at the left, with links to the sections.
5. The drag, in `minidoc live`.
6. The choices as buttons, and `set` for components and blocks, in
   `minidoc live`.
:::

::: open
**What is "waiting"?**
Is a waiting task the next one, after the current task? Or is it a task
that waits for another task, as `after: grid`?
:::

::: note
**The kanban of maia becomes this page** 2026-12-06
maia keeps its kanban in one file, `.maia/kanban.md`. It can write one
file for each card in `docs/work/` instead, with `status` for its
column. Then maia, `minidoc live` and the website show the same tasks.
The idea waits in the backlog of maia's kanban.
:::

### Actions on the page

A person wants to change the state of a task with one click. Today, the
person opens the frontmatter drawer and types the new state.

::: proposed
**A value with choices is a button in `minidoc live`**
The page lists the choices of a key in its frontmatter, with `choices`.
`board` names the key that makes the groups, and the groups come in the
order of its choices:

```yaml
---
title: Work
sections: work/*.md
choices:
  status: [current, next, backlog, done, cancelled]
board: status
---
```

The frame shows the value with `data-front`, as it does today:

```html
<section>
  <h2><a href="#" data-front="title"></a></h2>
  <p data-front="status"></p>
  <slot></slot>
</section>
```

In `minidoc live`, an element with `data-front` whose key has choices is
a button. A click opens the list of the choices. A pick writes the new
value in the frontmatter of the file, and the page shows it at once. On a
task page, the task also moves to its new group, as after a drag. A
static site shows the value as text.

The same works for any key: `priority`, `owner`. A value that is not one
of the choices stops the build, with its line.

Refused: `data-choices` on the element of the frame. The list of states
then lives in two places, the frame and `board`.
:::

::: proposed
**A component changes the frontmatter of its section**
A component of `components/` gets `section.set(key, value)` and
`page.set(key, value)`. In `minidoc live`, a call writes the value in the
file, as the frontmatter drawer does. Out of `minidoc live`, `set` does
nothing. This gives actions that a choice does not describe: a button
"Done" that also writes the date.
:::

::: settled
**A block of a site changes its own source with `set`** 2026-12-06
A plan already changes its source with a click: a click on the number of
a stage moves it to its next state. A block of
`components/<name>.block.js` gets the same power. In `minidoc live`, its
`set(source)` writes the new source of the block in the file, and the page
draws it again. Out of `minidoc live`, `set` does nothing.

Refused: waiting for a block that needs it.
:::
