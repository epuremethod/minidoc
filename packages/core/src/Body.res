// The island of `<article>`: the page's own file, then each section in an
// element of its own, `<section id="slug">`, or in a copy of the template's
// frame. Each file is its own editor, and saves to its own file. The
// sections follow the site's pages: a file that a glob names shows in its
// place once the page holds its text, and a frame draws a value of its
// frontmatter again when it changes.

@react.component
let make = (
  ~site: Site.t,
  ~current: string,
  ~kit: Article.kit,
  ~root: string="",
  ~channel: option<Channel.t>=?,
  ~outline: option<Outline.t>=?,
  ~frame: option<Frame.node>=?,
  ~components: dict<Part.component>=Dict.make(),
) => {
  TiliaReact.useTilia()
  let file = (path, ~prefix="", ~section=?) =>
    switch site.files->Dict.get(path) {
    | Some({text, version}) => <Article key=path site kit root path prefix ?section text version ?channel ?outline />
    | None => React.null
    }
  let parts = outline->Option.getOr(Outline.make(Dict.make()))
  switch site.pages->Array.find(page => page.href == current) {
  | None => React.null
  | Some(page) =>
    // Each frame and each part draws the frontmatter its file's editor holds.
    let page = Outline.fronted(page, parts.fronts)
    <>
      {file(page.file)}
      {page.sections
      ->Array.map(section => {
        let text = file(section.file, ~prefix=Outline.prefix(section), ~section=section.slug)
        switch frame {
        | Some(frame) =>
          <React.Fragment key=section.file>
            {Frame.draw(frame, ~section, ~slot=text, ~part=(name, file) =>
              switch Island.partOf(components, ~name, ~file) {
              | Ok(part) => Island.draw(part, ~site, ~current, ~outline=parts, ~section)
              | Error(_) => React.null
              }
            )}
          </React.Fragment>
        | None => <section key=section.file id=section.slug> {text} </section>
        }
      })
      ->React.array}
    </>
  }
}
