---
name: the replace in one step
slug: one-step
kind: rule
summary: The build writes a new folder next to the output folder, then puts it in place, so a refused build changes nothing.
---
```sh
minidoc build -o dist docs
# writes .dist-XXXXXX next to dist, then puts it in place of dist
```

#### Behavior

- The build draws every page in memory first. A refusal stops it there,
  and nothing is written.
- Then the build writes the whole site into a new folder next to `<out>`.
  Its name is a dot, the name of `<out>`, and a random end.
- Then it removes `<out>` and gives the new folder its name.
- A file of the old `<out>` does not stay.
- When a write fails, the build removes the new folder. `<out>` stays as
  it was.
- The build makes the folders above `<out>` when they are not there.
- An output folder that is the folder of the site is refused:
  `the output folder site is the folder itself`.
- An output folder that holds a folder of the site is refused:
  `the output folder . holds the folder site`.
- An output folder that is a second folder of the site is refused:
  `the output folder <out> is a folder of the site`.
- An output folder inside the folder of the site is allowed. The build
  skips it as it reads the folder.

Guide: [When Claudine gets it wrong](./index.html#when-claudine-gets-it-wrong).
