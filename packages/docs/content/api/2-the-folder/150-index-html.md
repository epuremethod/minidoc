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
- Each word of a code block is a `<span>` with Prism's classes, such as
  `token keyword`. minidoc's style colours them with the `--code-*`
  variables. A template of its own colours them in its stylesheet.
- Each `<pre>` of a pair takes `data-pair` with the two labels:
  `data-pair="TS RES"`.
- `<html>` takes `data-code` with the language that the reader sees. It
  starts on the first language of the pair.
- A built page with a pair holds the switch in its head:
  `<script id="minidoc-code">` and `<style id="minidoc-code">`. The script
  sets `data-code` before the page paints. A page with no pair has
  neither.
- [`<meta name="callout">`](#meta-callout) adds a callout of the site.
- When no element has `data-blocks-theme`, `<html>` takes
  `data-blocks-theme="soft"`. For another theme, set the attribute and
  link the theme's stylesheet.
- In `minidoc dev` and the build, each page loads
  `__minidoc/viewer.js`: a click on a drawing opens it full screen. A
  template that has a `<script src=".../viewer.js">` keeps its own tag. Its
  `data-select` names the blocks that open, as a CSS selector. The default
  is `.sequence, .states, .model`. `data-select="none"` opens no block.
- In `minidoc live`, a quote or a `:::` block in the article takes its
  line height from `--minidoc-leading`. minidoc's style sets it to
  `--leading`. A template of its own can set it on `article`.
- A change of `index.html` reloads every open page.

Guide: [Make it a website](./index.html#make-it-a-website).
