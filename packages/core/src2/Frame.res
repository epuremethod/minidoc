// A section's frame: the `<section>` of the template's `<article>`. Each
// section of the page is drawn in a copy of it. The `<section>` takes the
// section's slug as its `id`. An element with `data-front` shows that key
// of the section's frontmatter, a link to `#` leads to the section, and
// `<slot>` holds the section's text, the editor on its file; a frame with
// no `<slot>` takes it at its end. A component in the frame gets the
// section, and the file its element names in `data-file`, where `{{key}}`
// takes the value of that key of the section's frontmatter. The frame is plain values, so the page carries it, and the
// server and the hydration draw the same HTML.

module Tree = MinidocLive.Tree

/** An element of the frame, or a text. */
@tag("kind")
type rec node =
  | @as("element") Element({tag: string, attributes: dict<string>, children: array<node>})
  | @as("text") Text({text: string})

/** The attribute that names a key of the frontmatter. */
let frontAttribute = "data-front"

/** The element that holds the section's text. */
let slotTag = "slot"

let rec hasSlot = (node: node) =>
  switch node {
  | Element({tag, children}) => tag == slotTag || children->Array.some(hasSlot)
  | Text(_) => false
  }

/**
 `section` drawn in `frame`: `slot` is its text, and `part` draws the
 component an element names, with the file it reads.
*/
let draw = (
  frame: node,
  ~section: Site.section,
  ~slot: React.element,
  ~part: (string, option<string>) => React.element,
) => {
  let rec one = (node: node, ~root: bool) =>
    switch node {
    | Text({text}) => React.string(text)
    | Element({tag}) if tag == slotTag => slot
    | Element({tag, attributes, children}) =>
      let attributes = attributes->Dict.copy
      if root {
        attributes->Dict.set("id", section.slug)
      }
      if tag == "a" && attributes->Dict.get("href") == Some("#") {
        attributes->Dict.set("href", "#" ++ section.slug)
      }
      let front =
        attributes
        ->Dict.get(frontAttribute)
        ->Option.flatMap(key => section.front->Dict.get(key))
        ->Option.flatMap(Site.scalar)
      let inner = switch (attributes->Dict.get(Part.attribute), front) {
      | (Some(name), _) => [part(name, attributes->Dict.get("data-file")->Option.flatMap(file => Site.fill(file, section.front)))]
      | (None, Some(text)) => [React.string(text)]
      | (None, None) => children->Array.map(child => one(child, ~root=false))
      }
      let inner = root && !hasSlot(frame) ? inner->Array.concat([slot]) : inner
      Tree.element(tag, Tree.props(attributes->(Obj.magic: dict<string> => dict<JSON.t>)), inner)
    }
  one(frame, ~root=true)
}
