// What draws a part of the page: an element of the template that names a
// component in `data-component`, outside the article or in a section's
// frame. The folder's component of that name wins; then minidoc reads a
// changelog for `release` and `changelog`; then minidoc's own components.

/** The components minidoc gives, by name. */
let builtin: dict<Part.component> = Dict.fromArray([
  ("contents", Contents.make),
  (Part.menu, Menu.make),
  ("pager", Pager.make),
  (Editing.name, Editing.make),
  // The place of a frontmatter drawer: empty, as the file's editor fills it.
  (Article.drawerPlace, _ => React.null),
])

/**
 The attribute that names the file a component reads, relative to
 `index.html`: a changelog for minidoc's, any file for the folder's. In a
 section's frame, `{{key}}` in it takes the value of that key of the
 section's frontmatter.
*/
let fileAttribute = "data-file"

/**
 What draws a part: a component of the folder or of minidoc, with the
 file it reads by its path from the folder, or a changelog that minidoc
 reads.
*/
type part =
  | Component(Part.component, option<string>)
  | Changes({name: string, file: string})

/** The path from the folder of a file that an element names. */
let pathOf = (file: string) => Site.resolve(~from=Site.templateFile, file)

/** The part an element names: the folder's component, or minidoc's. A changelog needs its file. */
let partOf = (components: dict<Part.component>, ~name: string, ~file: option<string>): result<part, string> =>
  switch components->Dict.get(name) {
  | Some(component) => Ok(Component(component, file->Option.filter(file => file != "")->Option.map(pathOf)))
  | None if Site.reading->Array.includes(name) =>
    switch file {
    | Some(file) if file != "" => Ok(Changes({name, file}))
    | _ => Error(`${Site.templateFile} names the component "${name}" with no ${fileAttribute}`)
    }
  | None =>
    switch builtin->Dict.get(name) {
    | Some(component) => Ok(Component(component, None))
    | None => Error(`${Site.templateFile} names the component "${name}", which neither minidoc nor components/ has`)
    }
  }

/** A part, drawn; in a section's frame, it gets the section. */
let draw = (part: part, ~site: Site.t, ~current: string, ~outline: Outline.t, ~section: option<Site.section>=?) =>
  switch part {
  | Component(component, file) => <Part component site current outline ?section ?file />
  | Changes({name, file}) => <Changes site name file />
  }
