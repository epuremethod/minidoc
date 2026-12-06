---
name: minidoc's components
slug: minidoc-components
kind: component
summary: "The components that minidoc gives each template: menu, contents, pager, editing, frontmatter, changelog and release."
---
```html
<nav></nav>
<aside data-component="contents"></aside>
<footer data-component="pager"></footer>
<div data-component="editing"></div>
<div data-component="frontmatter"></div>
<div data-component="release" data-file="../CHANGELOG.md"></div>
```

#### Behavior

- `menu`: a link to each page, by its `nav`, else its title. The link to
  the current page has `aria-current="page"`. A page with `menu: false`
  has no link. A `<nav>` with no `data-component` is `menu`.
- `contents`: the `##` and `###` headings of the page, each a link to its
  slug. A `###` is in a list under the `##` before it. A section's
  heading is a `##` at least. The link of the heading on the screen takes
  `aria-current="location"`.
- `pager`: a link to the page before and to the page after, in the menu's
  order, by their titles. The links have `rel="prev"` and `rel="next"`. The
  pager steps over a page with `menu: false`.
- `editing`: the pen of `minidoc live`, that toggles reading and editing.
  The server draws it empty. It shows once the page has hydrated, so a
  built page shows nothing.
- The pen is pressed, `aria-pressed="true"`, while the page is edited. The
  browser keeps the choice for the site, in `localStorage`. A browser with
  no storage starts in editing.
- While the page is read, it shows no caret, no grip, no frontmatter
  button and no side panel. A change on disk still shows.
- `frontmatter`: the place of the frontmatter drawer in `minidoc live`.
  Outside the `<article>`, it holds the page's own drawer. In a section's
  frame, it holds that section's drawer. It stays empty on the server.
  With no such element, the drawer opens above the file's text.
- A file with a frontmatter shows a "Frontmatter" button in its margin,
  when the pointer is over the file. A click opens the drawer. A second
  click, or Escape, closes it, and Escape puts the focus back on the
  button.
- In the drawer, a text is a line of markdown, and a list of texts is a
  list of lines. A number, a date and a yes or no are fields. Any other
  list, and a map, show as YAML: change them in the file.
- A change in the drawer saves with the file, as a word does. The YAML
  keeps its comments, its order and its spaces.
- The drawer cannot add or remove a key. A file with no frontmatter has no
  button.
- `release`: the last release of the changelog that `data-file` names.
- `changelog`: every entry of the changelog that `data-file` names.
- `release` and `changelog` read the file by its path from `index.html`.
  The file can be outside the folder. They draw it as the `::: release`
  and `::: changelog` blocks do.
- Put `release` and `changelog` on a `<div>`, not on a `<p>`. The drawing
  holds paragraphs and lists, and a `<p>` cannot hold them.
- minidoc's default template has `<nav>`, a `pager` in a `<footer>` and
  the `editing` pen.
- A component of the site with the same name replaces minidoc's.

Guide: [Add what is missing](./index.html#add-what-is-missing).
