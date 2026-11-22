---
slug: plans
nav: Plans
title: Plans
fixture: plan
---
A plan keeps track of work that runs over several sessions: fix a blocking
bug, then add a block, then show it in another tool. Each step may wait on
another, and the plan says which one is done, which one is under way, and
what is left. Its top numbered items are the stages, drawn as a band. The
bullets under a stage are its todos, listed below the band under their
stage.

A stage starts with its mark: `[x]` is done, `[/]` is in progress, and
`[ ]` is not started. Its bold text is its title. The text after the title
is a message: `2. [/] **Add a plan block** building`. A stage shows its
number and its title on one line, and its message, if it has one, under
them, small and muted. In the band, the rule above each stage shows its
state.
A todo is `[x]` done or `[ ]` open. The title after `::: plan` is
optional. A stage or a todo may have no text yet, as one just added has.

A plan of more than four stages lists them one under the other instead,
in a third of the plan's width, each with its state at the right: a check
when done, a dot in progress, nothing when not started. A click on a stage shows its todos beside
the list, and the page opens on the stage in progress. In a plan narrower
than 30em, the todos open under their stage. In print, every stage shows
its todos.

A plan with no bullets is only the band. A bullet list with no stages is
only the todos. A stage marked done that still has an open todo stops the
build, with the todo's line in the page.

The source stays a task list that reads on GitHub and in an editor. Done
and in progress take their colours from `--tone-done` and `--tone-doing`.

## Editing a plan

::: settled
**In a long plan, the list picks and the right part edits** 2026-11-20
A click on a stage of the list only picks it. The list holds no text to
edit, so a click never puts the caret in a title.

The right part shows the picked stage: its number, its title and its
message, above its todos. The person edits all of them there. A click on
the number moves the stage along: not started, in progress, done. The
message has an empty field when the stage has no message yet.

- Arrows move in the list, as in any group of radio buttons.
- Enter or Tab goes from the list to the title in the right part.
- `+ stage` adds a stage under the list. The new stage is picked, and the
  caret goes to its title in the right part.
- Backspace in an empty title removes a stage that has no todos.

In a plan narrower than 30em, the same rule applies: the stage's row
picks, and the part that opens under it edits. A page shows the plan as
before: the message shows in the right part only where the person edits.

Refused: a list that picks and edits. One click then had two meanings, and
the person could not pick a stage without the caret in its title.

Costs: a long plan shows the picked stage's title twice, in the list and in
the right part.
:::

::: settled
**A plan of four stages or fewer edits in its band** 2026-11-20
Such a plan has a band and no right part. Nothing is picked there, so a
click on a stage has one meaning, and the band stays editable: its titles,
its messages and its numbers.

Refused: a band that is read only, with each stage edited in its group
under the band. A stage with no todos has no group.
:::

::: settled
**No stage moves yet** 2026-11-20
No plan can move a stage, short or long. Moving a stage comes later, in
both layouts at once.
:::
