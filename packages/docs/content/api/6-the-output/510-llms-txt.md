---
name: llms.txt
slug: llms-txt
kind: file
summary: The index of the site for agents, which the build writes into the output folder.
---
```md
# tilia

- [Home](index.html): Reactive objects for TypeScript and ReScript.
- [Guide](guide.html): The story of tilia, in thirteen chapters.
- [Notes](notes.html)
```

#### Behavior

- `minidoc build` writes `llms.txt` into `<out>`.
- The first line is the site's title. It is the template's `<title>`,
  else the title of `index.md`, else the folder's name.
- Then a line for each page, in the menu's order: a link with the page's
  `nav`, else its title.
- A page with a [`description`](#description) has it after its link.
- A page with `menu: false` is listed too.
- An `llms.txt` of the folder stays as it is written. minidoc writes
  none.
- An `llms.txt` that is a symbolic link is not the folder's: minidoc
  writes its own.
- `minidoc live` and `minidoc dev` do not write `llms.txt`.

Guide: [Shipped to the team](./index.html#shipped-to-the-team).
