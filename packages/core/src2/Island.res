// What draws a part of the page: an element of the template that names a
// component in `data-component`, outside the article or in a section's
// frame. The folder's component of that name wins; then minidoc reads a
// changelog for `release` and `changelog`; then minidoc's own components.

/** The components minidoc gives, by name. */
let builtin: dict<Part.component> = Dict.fromArray([
  ("contents", Contents.make),
  (Part.menu, Menu.make),
  ("pager", Pager.make),
])

/** The attribute that names the file a component of minidoc reads: a changelog, relative to `index.html`. */
let fileAttribute = "data-file"

/** What draws a part: a component of the folder or of minidoc, or a changelog that minidoc reads. */
type part =
  | Component(Part.component)
  | Changes({name: string, file: string})

/** The part an element names: the folder's component, or minidoc's. A changelog needs its file. */
let partOf = (components: dict<Part.component>, ~name: string, ~file: option<string>): result<part, string> =>
  switch components->Dict.get(name) {
  | Some(component) => Ok(Component(component))
  | None if Site.reading->Array.includes(name) =>
    switch file {
    | Some(file) if file != "" => Ok(Changes({name, file}))
    | _ => Error(`${Site.templateFile} names the component "${name}" with no ${fileAttribute}`)
    }
  | None =>
    switch builtin->Dict.get(name) {
    | Some(component) => Ok(Component(component))
    | None => Error(`${Site.templateFile} names the component "${name}", which neither minidoc nor components/ has`)
    }
  }

/** A part, drawn; in a section's frame, it gets the section. */
let draw = (part: part, ~site: Site.t, ~current: string, ~outline: Outline.t, ~section: option<Site.section>=?) =>
  switch part {
  | Component(component) => <Part component site current outline ?section />
  | Changes({name, file}) => <Changes site name file />
  }
