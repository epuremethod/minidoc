---
name: data-front
slug: data-front
kind: attribute
summary: An element of the template that shows the value of a key of the frontmatter.
moved: [api.html#reference, api.html#escape]
---
```html
<p class="running-head" data-front="running"></p>
<meta name="description" data-front="description">
```

#### Behavior

- Outside the `<article>`, the element shows the key of the page's
  frontmatter.
- In a section's frame, the element shows the key of the section's
  frontmatter.
- The value replaces the text of the element.
- On a `<meta>`, the value is its `content`. A page with no value loses
  the tag, so no empty `content` is written.
- A text, a number, `true` or `false` shows.
- When the key is not there, or holds a list or a map, the element keeps
  what the template wrote.
- In `minidoc live`, a value changed in the frontmatter drawer shows at
  once.
- In `minidoc live`, an element outside the `<article>` keeps its last
  value when its key leaves the frontmatter, until the page loads again.

#### Example

```html
<section><h3><a href="#" data-front="name"></a></h3><slot></slot></section>
```

Each section shows its `name` in a link to itself.

Guide: [Make it a website](./index.html#make-it-a-website).
