---
name: index.html
slug: index-html
kind: file
summary: The template of the site, in plain HTML, whose article holds each page.
---
```html
<!doctype html>
<html lang="en">
<head>
<title>Notes</title>
<link rel="stylesheet" href="./site.css">
<meta name="code-pair" content="typescript TS">
<meta name="code-pair" content="rescript ReScript">
</head>
<body>
<nav></nav>
<article>
  <section><h2><a href="#" data-front="name"></a></h2><slot></slot></section>
</article>
<footer data-component="pager"></footer>
</body>
</html>
```

#### Behavior

- `index.html` of the first folder is the template of every page. Without
  one, minidoc uses its own: a `<nav>`, an `<article>`, a `pager`, the
  `editing` pen, `<meta name="description" data-front="description">`,
  minidoc's style and [`styles.css`](#styles-css).
- The template is no page. The build does not copy it. In `minidoc live`
  and `minidoc dev`, `/index.html` with no `index.md` leads to the first
  page.
- The template keeps one `<article>`. The page's text goes into it.
- A template with no `<article>` is refused:
  `index.html has no <article>: the page has no place in it`.
- The text of `<title>` is the site's name. Each page's title is
  `<page title> — <site name>`. With no `<title>`, or an empty one, the
  page's title stands alone.
- The first `<nav>` outside the article with no `data-component` is the
  [`menu`](#minidoc-components).
- A link in `href` or `src` is from the folder, when it has no scheme, no
  `/`, `#` or `?` first. On a page in a sub-folder, minidoc writes
  `../` before it.
- minidoc puts its stylesheets first in the head: `__minidoc/blocks.css`,
  `soft.css`, `live.css` and `editor.css`. The template's own stylesheets
  come after them, so they win.
- A `<section>` in the `<article>` is the frame of each
  [section](#sections). minidoc draws each section in a copy of it.
- The frame's `<section>` takes the section's slug as its `id`. A
  `<slot>` holds the section's text. A frame with no `<slot>` takes the
  text at its end.
- In the frame, [`data-front`](#data-front) shows a key of the section's
  frontmatter, and a link to `#` leads to the section.
- An article with no `<section>` draws each section in
  `<section id="<slug>">`.
- Two frames in one article are refused:
  `the template "default" of index.html keeps two <section> frames in its <article>`.
- Each `<meta name="code-pair" content="<language> <label>">` names one
  language of a pair. Two code blocks in a row in the two languages are
  one example. The reader sees one language at a time, and picks it.
- A code pair with no label is refused:
  `index.html names the code pair "typescript" with no label`.
- [`<meta name="callout">`](#meta-callout) adds a callout of the site.
- When no element has `data-blocks-theme`, `<html>` takes
  `data-blocks-theme="soft"`. For another theme, set the attribute and
  link the theme's stylesheet.
- In `minidoc dev` and the build, each page loads
  `__minidoc/viewer.js`: a click on a drawing opens it full screen. A
  template that has a `<script src=".../viewer.js">` keeps its own tag. Its
  `data-select` names the blocks that open.
- A change of `index.html` reloads every open page.

Guide: [Make it a website](./index.html#make-it-a-website).
