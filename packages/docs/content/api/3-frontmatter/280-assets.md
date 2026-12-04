---
name: assets
slug: assets
kind: frontmatter key
summary: The files that only a script of the page fetches, so that minidoc serves and copies them.
---
```yaml
---
assets:
  - data/scores.json
  - sounds/bell.mp3
---
```

#### Behavior

- Each path is a file that the page uses, relative to the page. minidoc
  serves it and the build copies it: see [used files](#used-files).
- Use it for a file that no link, no image and no stylesheet names, such
  as the data that a script of the page fetches.
- The value is a list of paths, or one path.
- A path that leaves the folders, a [skipped name](#skipped-names) and a
  symbolic link are not served.
