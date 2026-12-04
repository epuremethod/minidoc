---
name: data-template
slug: data-template
kind: attribute
summary: An element of the template that stays only on the pages of the kinds it names.
---
```html
<section class="entry" data-template="api">…</section>
<div class="theme-switch" data-template="blocks guide">…</div>
```

#### Behavior

- The value is one kind, or several kinds with spaces between them.
- A page names its kind in [`template`](#template). A page with none is
  of the kind `default`.
- An element stays on the pages of the kinds it names. minidoc removes it
  from every other page.
- An element with no `data-template` stays on every page.
- An element of a kind can be at any depth: a `<script>`, a frame, a
  part of the header.
- `<html>` takes the page's kind in its own `data-template`.
- Each kind keeps one `<article>`. A kind with none is refused:
  `the template "api" of index.html keeps no <article>`.
- A kind with two is refused:
  `the template "guide" of index.html keeps two <article>`.
- Each kind keeps one `<section>` frame in its article at most. So each
  kind can have its own frame in the one article.

#### Example

```html
<article>
  <section class="chapter" data-template="guide"><h2 data-front="title"></h2><slot></slot></section>
  <section class="entry" data-template="api"><h3 data-front="name"></h3><slot></slot></section>
</article>
```

Guide: [One file per word](./index.html#one-file-per-word).
