---
name: components/<name>.jsx
slug: components-jsx
kind: file
summary: A React component of the site, drawn in each element of the template that names it.
moved: [api.html#list]
---
```jsx
// components/count.jsx, drawn in <footer data-component="count"></footer>
export default function Count({ page, pages }) {
  return <p>{page.title}: one page of {pages.length}.</p>;
}
```

#### Props

- `page`: the current page. `title`, `href`, `headings`, `front` and
  `sections`.
- `page.headings`: each heading of the page and of its sections, in
  order, as `{level, text, slug}`. A section is one heading of level 2 at
  least, with the section's slug.
- `page.sections`: each section, as `{file, slug, title, headed, nav,
  front}`.
- `pages`: each page of the site, in the menu's order, as `{title, href,
  nav, front}`. A page with `menu: false` is there too.
- Each `href` is relative to the current page.
- `section`: the section, when the element is in a section's frame.
- `file`: `{path, text}`, when the element names a file in
  [`data-file`](#data-component) and the file is there.

#### Behavior

- A component is a `.jsx` or `.js` file directly in `components/`. Its
  name is its file name, with no extension.
- The file's default export is the component.
- An element with [`data-component="<name>"`](#data-component) draws it.
- A component of the site wins over minidoc's component of the same
  name: `components/menu.jsx` replaces `menu`, in `<nav>` too.
- React and the `@minidoc/*` packages come from minidoc. The JSX needs no
  import. The folder needs no `node_modules`.
- Any other package comes from the site's `node_modules`.
- minidoc draws the component on the server. In `minidoc live`, the page
  then hydrates it, and minidoc draws it again when a page, a title, a
  heading or a value of a frontmatter changes.
- In `minidoc dev` and the build, the component is plain HTML. The page
  loads no React.
- In `minidoc live` and `minidoc dev`, a file of `components/` that does
  not build keeps the last good build. Each page answers the error. The
  build is refused.
- The build does not copy `components/`.

Guide: [Add what is missing](./index.html#add-what-is-missing).
