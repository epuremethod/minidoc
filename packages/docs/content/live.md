---
template: live
nav: Live
running: Live
sections: live/*.md
---
# Live

How `minidoc live` was designed: the proposal, and the steps that built
it. The editor renders every page, static or live, so the two look the
same. minidoc maps each file to a section of the editor, and keeps the two
in sync through a small local socket, as co-authors of one document. These
pages are kept as history; the [guide](index.html) and the
[API reference](api.html) describe minidoc as it is.
