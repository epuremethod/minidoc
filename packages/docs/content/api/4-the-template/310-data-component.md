---
name: data-component
slug: data-component
kind: attribute
summary: An element of the template that a component draws, with data-file for the file it reads.
---
```html
<aside data-component="contents"></aside>
<div data-component="release" data-file="../CHANGELOG.md"></div>
<article>
  <section><slot></slot><div data-component="plates" data-file="fixtures/{{fixture}}.yaml"></div></section>
</article>
```

#### Behavior

- The component draws in the element. The element keeps its attributes.
- minidoc looks for the name in this order: the site's
  [`components/<name>.jsx`](#components-jsx), then
  [minidoc's components](#minidoc-components).
- A `<nav>` with no `data-component` is `menu`.
- A component draws outside the `<article>`, or in a section's frame.
- A name that neither minidoc nor the site has is refused:
  `index.html names the component "contnets", which neither minidoc nor components/ has`.
- minidoc checks each name of the template, in every kind of page.
- `data-file` names the file that the component reads. Its path is from
  `index.html`, and it can leave the folder: `../CHANGELOG.md`.
- The site's component gets the file as `file`: `{path, text}`. With no
  such file, it gets no `file`.
- In a section's frame, `{{key}}` in `data-file` takes the value of that
  key of the section's frontmatter. With no value, the component gets no
  `file`.
- In a frame, the component also gets the `section`.
- `release` and `changelog` need `data-file`. Without it, the template is
  refused: `index.html names the component "release" with no data-file`.
- In `minidoc live` and `minidoc dev`, a change of a file that a
  component reads reloads every open page.

Guide: [Add what is missing](./index.html#add-what-is-missing).
