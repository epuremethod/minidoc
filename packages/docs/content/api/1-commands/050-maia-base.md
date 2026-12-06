---
name: MAIA_BASE
slug: maia-base
kind: environment variable
summary: The path that minidoc live and minidoc dev serve the pages under, behind a proxy.
---
```sh
MAIA_BASE=/serve/notes/ minidoc live docs
```

#### Behavior

- `minidoc live` and `minidoc dev` serve the pages under `MAIA_BASE`:
  `/serve/notes/needs.html` is the page `needs.html`.
- The server's own address, with no base, serves the same pages.
- minidoc adds a `/` at the end of the base when it has none. A request
  for the base with no `/` at its end leads to the base with one.
- The links of a page are relative, so they stay under the base.
- minidoc prints the address with the base:
  `[minidoc] serving docs at http://localhost:<port>/serve/notes/`.
- With no `MAIA_BASE`, the base is `/`.
- `minidoc build` does not read `MAIA_BASE`.
