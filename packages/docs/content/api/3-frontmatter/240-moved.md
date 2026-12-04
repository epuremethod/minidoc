---
name: moved
slug: moved
kind: frontmatter key
summary: The old addresses that lead to this page or to this section.
---
```yaml
---
moved: [docs.html, docs.html#carve, 01-ideas.html]
---
```

#### Behavior

- The value is one old place, or a list.
- An old place is a file, `docs.html`, or a file and a place in it,
  `docs.html#carve`. Its path is from the folder.
- On a page, an old place leads to the page. On a section, it leads to
  the section: `api.html#leaf`.
- An old file that is no page is written as a small page. It leads to
  the new place. `minidoc live` and `minidoc dev` serve it too.
- An old place in a page of the site, such as `guide.html#leaf`, leads to
  its new place when no element of that page has the `id` `leaf`.
- An old place that an `id` of the page still holds stays there.
- Two files that name one old place are refused:
  `docs.html#carve is moved to api.md and to guide.md`.
- A page of the site, named whole, is refused:
  `guide.html is a page of the site: api.md cannot name it in moved`.

#### Example

```md
---
moved: [01-ideas.html]
---
# Ideas
```

`01-ideas.md` is the page `ideas.html`. An old link to `01-ideas.html`
lands on `ideas.html`.

Guide: [Shipped to the team](./index.html#shipped-to-the-team).
