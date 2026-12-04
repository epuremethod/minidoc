---
template: guide
nav: Guide
running: Guide
sections: guide/*.md
---
# Guide

minidoc is a small documentation website generator. It reads a folder of
markdown files, and each file is a page. A person and an AI agent write
the same files: the agent in its terminal, the person in the page.

This guide is a tutorial. Adèle wants to build léa, an app to learn
math, and starts with the docs. Claudine, her AI agent, writes them. You
build the same docs, one step in each chapter. To look something up
later, use the [API reference](api.html).

**What minidoc does.** `minidoc live` serves the folder as a site, and
each page is its own editor. `minidoc build` writes the site as plain
files. Every page can use the `:::` blocks: callouts, drawings, grids.
The build writes `llms.txt` for the next agent.

**What minidoc leaves to you.** The words, the shape of the folder, and
the look: your `styles.css`, your `index.html` and your components. There
is no plugin system and no config file.
