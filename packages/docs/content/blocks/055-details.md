---
slug: details
nav: Details
title: Details
fixture: details
---
A `::: details` block is a fold: its summary always shows, and its body
shows after a click. A report keeps its long lists in folds, such as the
131 findings of a scan.

The words after `::: details` are the summary, as inline markdown. A fold
with no summary is refused. The body is markdown, as a callout's is, and
holds another block when its colons are more than the inner block's:

```
:::: details Rapport avant : 131 constats
::: grid
...
:::
::::
```

A built page draws a `<details>` element, closed, so the fold works with
no script. In the editor, a fold is open while its block is edited.
