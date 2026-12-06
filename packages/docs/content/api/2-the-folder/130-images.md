---
name: images/
slug: images
kind: folder
summary: The folder of the images that the pages show.
---
```md
![A cat on a mat](images/cat.png "The cat, at noon")
```

#### Behavior

- `images/` is in the first folder of the site. It holds files, not
  folders.
- An image is a `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.svg` or
  `.avif` file.
- An image on a line of its own is drawn as an image.
- Write its path from the folder, `images/cat.png`, on any page. A page in
  a sub-folder gets `../images/cat.png`.
- A title in quotes shows under the image, as its caption. An image with
  no title has no caption.
- In `minidoc live`, a pasted image goes into `images/`, named after the
  file it is pasted in: `images/notes-1.png` for `notes.md`.
- A pasted image has no text: `![](images/notes-1.png)`. Its pane opens
  at once, with the focus on its text field. Type the text, or press
  Escape.
- The pane of an image holds its text, its caption and its name.
- The editor takes a pasted image only. It refuses an image that is
  dropped on the page.
- In `minidoc live`, a new name for an image moves the file and changes
  every page that links it. A name that another image has is refused:
  `images/cover.png is already an image of the folder`.
- An image that changes on disk is drawn again on each open page.
- The build copies each image that a page shows to `<out>`. An image
  that no page shows is not served and not copied: see
  [used files](#used-files).

Guide: [Screens and code](./index.html#screens-and-code).
