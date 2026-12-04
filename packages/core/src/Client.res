// The page's own code: it reads what the page carries, and hydrates each
// part and the article with the values the server had. `start` takes the
// folder's components, which the bundle hands it. Then the channel keeps
// the page in sync: each file of the article saves and lands, and a `pages`
// message sets the site's pages. So the menu draws again, a section whose
// file is new shows once the page holds its text, and a tilia `observe`
// keeps the document's title and each `data-front` element on the current
// page's values.

type element
@val @scope("document") external byId: string => Nullable.t<element> = "getElementById"
@val @scope("document") external select: string => Nullable.t<Dom.element> = "querySelector"
@get external textContent: element => string = "textContent"
type document
@val external document: document = "document"
@set external setTitleOf: (document, string) => unit = "title"
let setTitle = title => document->setTitleOf(title)

external asCarried: JSON.t => Render.carried = "%identity"

/** Each element of the page that `selector` finds. */
let elements: string => array<Dom.element> = %raw(`(selector) => Array.from(document.querySelectorAll(selector))`)
@send external attributeOf: (Dom.element, string) => Nullable.t<string> = "getAttribute"
@set external setText: (Dom.element, string) => unit = "textContent"
@get external text: Dom.element => string = "textContent"
@send external closest: (Dom.element, string) => Nullable.t<Dom.element> = "closest"

/** An element outside the article: a part of the template, not of a section's frame. */
let outside = (element: Dom.element) => element->closest(`[data-minidoc="article"]`)->Nullable.isNullable

/**
 A link to a slug leads to its heading: a click on it, a page opened with
 it, or a change of the address's hash. A section with no heading is the
 element of that id: the browser leads there. A link in an editable text
 opens from the editor's card, through `Follow.link`.
*/
let follow: (unit => array<Outline.heading>, (unit => array<Outline.heading>, string, bool) => bool) => unit = %raw(`(headings, go) => {
  const slugOf = (hash) => decodeURIComponent(hash.replace(/^#/, ""))
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return
    if (link.closest("[contenteditable=true]")) return
    const slug = slugOf(link.getAttribute("href"))
    if (go(headings, slug, true)) {
      event.preventDefault()
      history.pushState(null, "", "#" + slug)
    }
  })
  window.addEventListener("hashchange", () => go(headings, slugOf(location.hash), false))
  if (location.hash) requestAnimationFrame(() => go(headings, slugOf(location.hash), false))
}`)

/**
 A click on the summary of a fold inside a block opens or closes the fold,
 as on a built page. The editor takes a press in a block as its selection,
 which opens the block's source: here the press stops before it.
*/
let keepFolds: unit => unit = %raw(`() => {
  document.addEventListener("mousedown", (event) => {
    if (event.button !== 0 || !(event.target instanceof Element)) return
    if (!event.target.closest("[data-atom] summary")) return
    event.stopPropagation()
    event.preventDefault()
  }, true)
}`)

/** The callout that holds the caret has `data-caret`: its empty byline shows, so the person can write an author and a date. */
let markCaret: unit => unit = %raw(`() => {
  let marked = null
  document.addEventListener("selectionchange", () => {
    const node = getSelection()?.anchorNode
    const element = node ? (node.nodeType === 1 ? node : node.parentElement) : null
    const callout = element?.closest("article .callout") ?? null
    if (callout === marked) return
    marked?.removeAttribute("data-caret")
    callout?.setAttribute("data-caret", "")
    marked = callout
  })
}`)

type heard = {
  pages?: array<Site.page>,
  file?: string,
  text?: string,
  gone?: string,
  reloads?: string,
  images?: array<string>,
  image?: string,
  version?: int,
}
external heard: JSON.t => heard = "%identity"

let carried =
  byId(Render.dataId)
  ->Nullable.toOption
  ->Option.map(script => script->textContent->JSON.parseOrThrow->asCarried)

/** Show a value of the frontmatter in `element`: its text, or the `content` of a `<meta>`. */
let fill: (Dom.element, string) => unit = %raw(`(element, value) => {
  if (element.localName === "meta") {
    if (element.getAttribute("content") !== value) element.setAttribute("content", value)
  } else if (element.textContent !== value) element.textContent = value
}`)

let setHeadings: (unit => array<Outline.heading>) => unit = %raw(`(headings) => { window.__minidocHeadings = headings }`)

let start = (components: dict<Part.component>, blocks: dict<Article.block>) =>
  switch carried {
  | None => ()
  | Some({current, root, files, pages, images, versions, outline, callouts, pairs, reads, kind, ?frame, ?name}) =>
    let site = Tilia.tilia(({files, pages, images, versions, reads}: Site.t))
    let outline: Outline.t = Tilia.tilia(Outline.make(outline))
    let kit = Article.kitOf(callouts, ~pairs, ~blocks)
    let page = () => site.pages->Array.find(page => page.href == current)
    Editing.start(~root)
    // A part in a section's frame hydrates with the article. The place of a
    // drawer is not a root: the file's editor fills it.
    elements(`[${Part.attribute}]`)
    ->Array.filter(outside)
    ->Array.filter(element => element->attributeOf(Part.attribute) != Nullable.make(Article.drawerPlace))
    ->Array.forEach(element =>
      element
      ->attributeOf(Part.attribute)
      ->Nullable.toOption
      ->Option.forEach(name =>
        switch Island.partOf(components, ~name, ~file=element->attributeOf(Island.fileAttribute)->Nullable.toOption) {
        | Ok(part) => ReactDOM.Client.hydrateRoot(element, Island.draw(part, ~site, ~current, ~outline))->ignore
        | Error(_) => ()
        }
      )
    )
    let headings = () => page()->Option.mapOr([], page => Outline.page(page, outline.files))
    Follow.headings := headings
    // The script of a `contents` finds the headings the page holds now.
    setHeadings(headings)
    follow(headings, Follow.go)
    markCaret()
    keepFolds()
    if page()->Option.isSome {
      let channel = Channel.open_(~root)
      // The files the page shows: its own and each section's. A file it
      // shows no more leaves it; a file it lacks is asked for, and its
      // section shows when its text comes.
      let follows = () =>
        page()->Option.forEach(page => {
          let named = [page.file]->Array.concat(page.sections->Array.map(section => section.file))
          site.files
          ->Dict.keysToArray
          ->Array.filter(file => !(named->Array.includes(file)))
          ->Array.forEach(file => {
            site.files->Dict.delete(file)
            outline.files->Dict.delete(file)
          })
          named
          ->Array.filter(file => !(site.files->Dict.has(file)))
          ->Array.forEach(file => channel.opens(file, 0))
        })
      channel
      ->Channel.listen(json =>
        switch heard(json) {
        | {pages} =>
          site.pages = pages
          follows()
        // The text of a file the page asked for.
        | {file, version, text} =>
          if !(site.files->Dict.has(file)) {
            site.files->Dict.set(file, {version, text})
          }
        | {gone} =>
          site.files->Dict.delete(gone)
          outline.files->Dict.delete(gone)
        | {images} => site.images = images
        // An image changed on disk: each page that shows it draws it again.
        | {image, version} => site.versions->Dict.set(image, version)
        // The template or a component changed: the page loads again.
        | {reloads: _} => channel->Channel.reload
        | _ => ()
        }
      )
      ->ignore
      select(`[data-minidoc="article"]`)
      ->Nullable.toOption
      ->Option.forEach(element =>
        ReactDOM.Client.hydrateRoot(element, <Body site current kit root channel outline ?frame components />)->ignore
      )
      Tilia.observe(() => page()->Option.forEach(one => setTitle(Render.titled(one.title, ~name))))->ignore
      // The page names another kind: it loads again, in that kind.
      Tilia.observe(() =>
        page()->Option.forEach(one =>
          if Render.kindOf(one) != kind {
            channel->Channel.reload
          }
        )
      )->ignore
      // Each element that names a key of the frontmatter follows its value.
      Tilia.observe(() =>
        page()->Option.map(one => Outline.fronted(one, outline.fronts))->Option.forEach(one =>
          elements(`[${Render.frontAttribute}]`)->Array.filter(outside)->Array.forEach(element =>
            element
            ->attributeOf(Render.frontAttribute)
            ->Nullable.toOption
            ->Option.flatMap(key => one.front->Dict.get(key))
            ->Option.flatMap(Site.scalar)
            ->Option.forEach(value => element->fill(value))
          )
        )
      )->ignore
    }
  }
