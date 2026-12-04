---
name: other keys
slug: other-keys
kind: frontmatter key
summary: Any other key of the frontmatter is data that the template and the components show.
moved: [api.html#var]
---
```yaml
---
running: API
figure: carve
---
```

#### Behavior

- minidoc reads `nav`, `menu`, `sections`, `template`, `moved`,
  `description` and `title`. Every other key is data.
- An element with [`data-front="<key>"`](#data-front) shows the value of
  the key.
- A component gets the keys in `page.front`, in the `front` of each page
  of `pages`, and in `section.front`.
- In a section's frame, `{{key}}` in [`data-file`](#data-component)
  takes the value of the section's key.
- A key with a dot is one key: a component reads `signature.ts` as
  `front["signature.ts"]`.
- A text, a number, `true` or `false` shows. A list or a map shows
  nothing in `data-front`, but a component gets it.
- A frontmatter that is not valid YAML gives no keys.
- In `minidoc live`, the frontmatter drawer changes a value. Each
  `data-front` and each component shows the new value.

Guide: [Make it a website](./index.html#make-it-a-website).
