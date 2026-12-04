---
name: symbolic links
slug: symbolic-links
kind: rule
summary: minidoc does not follow a symbolic link in the folders of the site.
moved: [api.html#node-fs]
---
```txt
docs/llms.txt → ../tilia/llms.txt   (not followed)
```

#### Behavior

- minidoc does not follow a symbolic link to a file or to a folder.
- A file behind a link is no page, no section, no image and no component.
  The build does not copy it.
- A `llms.txt` that is a link is not the folder's own: the build writes
  its own [`llms.txt`](#llms-txt).
- `minidoc live` and `minidoc dev` do not serve a file behind a link: it
  answers `404`.
- `minidoc live` writes no edit through a link.
- To put the files of another folder in the site, give that folder as a
  second folder of the command. Or copy the files into the folder before
  the build.

#### Example

```sh
minidoc build -o dist docs ../agent/operations
```

The files of `../agent/operations` are in the site under `operations/`.

Guide: [Two folders, one site](./index.html#two-folders-one-site).
