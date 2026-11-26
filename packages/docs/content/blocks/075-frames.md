---
slug: frames
nav: Frames
title: Frames
fixture: frame
---
A `::: frame` block shows other pages of the site in the page, each drawn
live in a frame: the screens of a phone app side by side, or one screen of
a desktop app. A click on the name under a frame opens its page alone.

The words after `::: frame` are an optional kind, then the pages:

- `phone` draws each page 390 px wide and 844 px high, in a phone's frame.
- A size such as `1180x820` draws each page as a screen of that size.
- With no kind, each page is a screen of 1280x800.

A page's path is written as on the page, as an image's is: relative to the
page that holds the block. Any word that is no kind and no page is
refused, and so is a frame with no page. A path holds a slash or a dot.

The body is the caption, as inline markdown. A frame with no body has no
caption.

The pages share the width of the column. A page is never drawn wider than
its size. When the column is narrower, the page is made smaller to fit,
and keeps its proportions, so a phone's page still lays out at 390 px.
The pages load when they come into view.

The frame takes the theme's variables of a screen: the border and the
radius of `ui-dialog`, the gap of `flow`, `--blocks-line` around a
screen and `--blocks-stroke` for a phone's frame.
