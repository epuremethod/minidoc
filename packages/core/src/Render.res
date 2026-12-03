// A page of the site, written into its template: the folder's `index.html`,
// or minidoc's own. The template is HTML; each element that names a
// component in `data-component` is a part, drawn by its component, and
// `<nav>` is `menu` when it names none: the folder's component of that name,
// or minidoc's. A name that neither has is refused. `<article>` must be
// there: the page has no place without it. The `<title>` takes the page's
// title. minidoc's stylesheets go first in the head, so the template's own
// win. A page in a sub-folder gets them, and the template's own links,
// relative to it. An element with `data-front` shows that key of the page's
// frontmatter, and each `<meta name="callout">` names a callout of the
// site. An element that names kinds of page in `data-template` stays only on
// the pages of those kinds, as `template` of their frontmatter names them,
// and `<html>` takes the page's kind. A `<section>` of the `<article>` is
// the frame of each section of the page. The page carries, as JSON, the
// files its render read, the pages and the frame, so that it hydrates with
// the values the server had.

type document
type element
type parsed = {document: document}

@module("linkedom") external parseHTML: string => parsed = "parseHTML"
@send external querySelector: (document, string) => Nullable.t<element> = "querySelector"
@send external querySelectorAll: (document, string) => array<element> = "querySelectorAll"
@send external createElement: (document, string) => element = "createElement"
@get external body: document => element = "body"
@get external head: document => element = "head"
@get external documentElement: document => element = "documentElement"
@send external prepend: (element, element) => unit = "prepend"
@get external textContent: element => string = "textContent"
@send external getAttribute: (element, string) => Nullable.t<string> = "getAttribute"
@set external setTitle: (document, string) => unit = "title"
@set external setInnerHTML: (element, string) => unit = "innerHTML"
@set external setTextContent: (element, string) => unit = "textContent"
@send external setAttribute: (element, string, string) => unit = "setAttribute"
@send external append: (element, element) => unit = "append"
@send external toString: document => string = "toString"

/** A language of a code pair, and the label its switch shows. */
type pair = Colours.pair = {language: string, label: string}

/** What a page carries for its hydration. */
type carried = {
  current: string,
  /** The way from the page to the folder: nothing, or `../` for each folder down. */
  root: string,
  /** The page's file and each section's. */
  files: dict<Site.file>,
  pages: array<Site.page>,
  images: array<string>,
  versions: dict<int>,
  /** The page's headings, as the parts draw them. */
  headings: array<Outline.heading>,
  /** The headings of each file, as its editor reads them: the parts hydrate with them. */
  outline: dict<array<Outline.raw>>,
  /** The callouts the template names, by name with their label. */
  callouts: dict<string>,
  /** The code pair the template names, in its order. */
  pairs: array<pair>,
  /** The texts of the files a block or a component reads, outside the pages. */
  reads: dict<string>,
  /** The page's kind: `template` of its frontmatter, or `default`. */
  kind: string,
  /** The `<section>` of the template's article, which frames each section. */
  frame?: Frame.node,
  /** The site's name: the text of the template's `<title>`. */
  name?: string,
}

/** A page's title in `<title>`: the page's title, then the site's name when the template gives one. */
let titled = (title: string, ~name: option<string>) =>
  switch name {
  | Some(name) => `${title} — ${name}`
  | None => title
  }

/** The id of the script that holds what a page carries. */
let dataId = "minidoc-data"

/** JSON in a script: a `<` would end it. */
let scriptJson = (value: carried) =>
  JSON.stringifyAny(value)->Option.getOr("{}")->String.replaceAll("<", "\\u003c")

/** The template's file in the folder. */
let templateFile = Site.templateFile

/**
 The default template, with the folder's `styles.css` last in its head
 when the folder holds one, so that its rules win. A folder's own
 `index.html` links the stylesheets it wants: minidoc adds none.
*/
let builtin = (template: string, ~styles: bool) =>
  styles
    ? template->String.replace("</head>", `<link rel="stylesheet" href="./${Site.stylesFile}">\n</head>`)
    : template

/** minidoc's stylesheets, first in every page: the blocks', their theme, a block's source and its refusal, and the editor's. */
let sheets = ["__minidoc/blocks.css", "__minidoc/soft.css", "__minidoc/live.css", "__minidoc/editor.css"]

/** The blocks' viewer: a click on a drawing opens it full screen, on a page with no editor. */
let viewer = "__minidoc/viewer.js"

/** A link of the template that is relative to the folder: no scheme, no `/` first, not a place in the page. */
let fromFolder = (link: string) => link != "" && !RegExp.test(/^([a-z][a-z0-9+.-]*:|\/|#|\?)/i, link)

/** The attribute that names a key of the frontmatter. */
let frontAttribute = Frame.frontAttribute

/** The attribute that names the kinds of page an element belongs to. */
let kindAttribute = "data-template"

/** The kind of a page that names none in `template`. */
let defaultKind = "default"

/** The kind of a page: `template` of its frontmatter, or `default`. */
let kindOf = (page: Site.page) =>
  page.front->Dict.get("template")->Option.flatMap(Site.scalar)->Option.getOr(defaultKind)

/** The kinds an element names in `data-template`. */
let kindsOf = (element: element) =>
  element
  ->getAttribute(kindAttribute)
  ->Nullable.toOption
  ->Option.getOr("")
  ->String.split(" ")
  ->Array.map(String.trim)
  ->Array.filter(kind => kind != "")

/**
 The callouts a template names: `<meta name="callout" content="pro Pro tip">`,
 the name and then its label. A name that is a block of minidoc is refused.
*/
let calloutsOf = (document: document): result<dict<string>, string> => {
  let blocks = MinidocBlocks.Blocks.keys({})
  let named =
    document
    ->querySelectorAll(`meta[name="callout"]`)
    ->Array.filterMap(meta => {
      let content = meta->getAttribute("content")->Nullable.toOption->Option.getOr("")->String.trim
      switch RegExp.exec(/^(\S+)\s*([\s\S]*)$/, content) {
      | Some(found) =>
        let part = index => found->RegExp.Result.matches->Array.get(index)->Option.flatMap(x => x)->Option.getOr("")
        Some((part(0), part(1) == "" ? part(0) : part(1)))
      | None => None
      }
    })
  switch named->Array.find(((name, _)) => blocks->Array.includes(name)) {
  | Some((name, _)) => Error(`${templateFile} names the callout "${name}", which is a block of minidoc`)
  | None => Ok(Dict.fromArray(named))
  }
}

/**
 The code pair a template names: `<meta name="code-pair" content="typescript TS">`,
 one for each language, the language and then its label. A language with no
 label is refused.
*/
let pairsOf = (document: document): result<array<pair>, string> =>
  document
  ->querySelectorAll(`meta[name="code-pair"]`)
  ->Array.map(meta => meta->getAttribute("content")->Nullable.toOption->Option.getOr("")->String.trim)
  ->Array.reduce(Ok([]), (done, content) =>
    switch (done, RegExp.exec(/^(\S+)\s+(\S[\s\S]*)$/, content)) {
    | (Error(_), _) => done
    | (Ok(pairs), Some(found)) =>
      let part = index => found->RegExp.Result.matches->Array.get(index)->Option.flatMap(x => x)->Option.getOr("")
      Ok(pairs->Array.concat([{language: part(0), label: part(1)->String.trim}]))
    | (Ok(_), None) => Error(`${templateFile} names the code pair "${content}" with no label`)
    }
  )

/** The attribute of `<html>` that holds the language a reader of a pair picked. */
let codeAttribute = "data-code"

/** The theme of the blocks' drawings, when the template names none. */
let theme = "soft"

/** The attribute that names the file a component of minidoc reads. */
let fileAttribute = Island.fileAttribute

/**
 The files that the blocks of the pages and the components of the
 template read, by their path from the folder. A file named with
 `{{key}}` is read for each markdown file whose frontmatter gives the key.
*/
let needs = (texts: dict<string>, template: option<string>): array<string> => {
  let markdown = texts->Dict.toArray->Array.filter(((name, _)) => Site.isMarkdown(name))
  let inPages = markdown->Array.flatMap(((name, text)) => Site.readsIn(~file=name, text))
  let fronts = markdown->Array.map(((_, text)) => Site.frontOf(text))
  let inTemplate = switch template {
  | None => []
  | Some(template) =>
    parseHTML(template).document
    ->querySelectorAll(`[${Part.attribute}][${fileAttribute}]`)
    ->Array.flatMap(element =>
      switch element->getAttribute(fileAttribute)->Nullable.toOption {
      | Some(file) if file->String.includes("{{") =>
        fronts->Array.filterMap(front => Site.fill(file, front))->Array.map(Island.pathOf)
      | Some(file) if file != "" => [Island.pathOf(file)]
      | _ => []
      }
    )
  }
  inPages->Array.concat(inTemplate)->Set.fromArray->Set.values->Array.fromIterator->Array.toSorted(String.compare)
}

/** The headings of a file's markdown, as its editor reads them. */
let headingsOf = (kit: Article.kit, text: string) => Outline.raws(Text.Storage.read(Article.read(kit, text).section))

/** A frame, as plain values: its elements and texts; texts in a row are one text, as the browser reads them. */
let nodeOf: element => Frame.node = %raw(`(element) => {
  const read = (node) => {
    if (node.nodeType === 3) return { kind: "text", text: node.textContent }
    if (node.nodeType !== 1) return null
    const attributes = {}
    for (const attribute of node.attributes) attributes[attribute.name] = attribute.value
    const children = []
    for (const child of node.childNodes) {
      const one = read(child)
      const last = children[children.length - 1]
      if (!one) continue
      if (one.kind === "text" && last && last.kind === "text") last.text += one.text
      else children.push(one)
    }
    return { kind: "element", tag: node.localName, attributes, children }
  }
  return read(element)
}`)

@send external remove: element => unit = "remove"
@send external closest: (element, string) => Nullable.t<element> = "closest"
@get external children: element => array<element> = "children"
@get external localName: element => string = "localName"

/** An element outside the article: a part of the template, not of a section's frame. */
let outside = (element: element) => element->closest("article")->Nullable.isNullable

/** Each element the template names a component in, with the part that draws it. */
let partsOf = (document: document, components) =>
  document
  ->querySelectorAll(`[${Part.attribute}]`)
  ->Array.map(element => {
    let name = element->getAttribute(Part.attribute)->Nullable.toOption->Option.getOr("")
    let file = element->getAttribute(fileAttribute)->Nullable.toOption
    (element, Island.partOf(components, ~name, ~file))
  })

/** The first refusal of `results`, if any. */
let refusal = (results: array<result<'a, string>>) =>
  results->Array.findMap(result =>
    switch result {
    | Error(message) => Some(message)
    | Ok(_) => None
    }
  )

/**
 The kind `kind` of the template: each element that names other kinds in
 `data-template` is removed, and `<html>` takes the kind. Its one
 `<article>`, and the `<section>` of the article that frames each section.
*/
let keep = (document: document, ~page: Site.page, ~kind: string): result<(element, option<element>), string> => {
  let marked = document->querySelectorAll(`[${kindAttribute}]`)
  let named = marked->Array.flatMap(kindsOf)
  if kind != defaultKind && !(named->Array.includes(kind)) {
    Error(`${page.file} names the template "${kind}", which no element of ${templateFile} names`)
  } else {
    marked->Array.forEach(element =>
      if !(kindsOf(element)->Array.includes(kind)) {
        element->remove
      }
    )
    document->documentElement->setAttribute(kindAttribute, kind)
    switch document->querySelectorAll("article") {
    | [] => Error(`the template "${kind}" of ${templateFile} keeps no <article>`)
    | [article] =>
      switch article->children->Array.filter(child => child->localName == "section") {
      | [] => Ok((article, None))
      | [frame] => Ok((article, Some(frame)))
      | _ => Error(`the template "${kind}" of ${templateFile} keeps two <section> frames in its <article>`)
      }
    | _ => Error(`the template "${kind}" of ${templateFile} keeps two <article>`)
    }
  }
}

@send external removeAttribute: (element, string) => unit = "removeAttribute"

/** Remove `contenteditable` from each element, whatever the case of its name. */
let plain: document => unit = %raw(`(document) => {
  for (const element of document.querySelectorAll("*"))
    for (const attribute of [...element.attributes])
      if (attribute.name.toLowerCase() === "contenteditable") element.removeAttribute(attribute.name)
}`)

/** The id of the script and the style of a code pair's switch, in a built page. */
let codeId = "minidoc-code"

/** A language as a CSS class or attribute value: letters, digits, `-` and `_`. */
let safe = (text: string) => text->String.replaceRegExp(/[^\w-]/g, "")

/**
 The script of a code pair's switch, in the head of a built page, so it sets
 the reader's language before the page paints: `?code=` first, then the
 language the browser keeps. Once the page is read, each pair's language
 label becomes the switch: a button for each language.
*/
let codeScript = (pairs: array<pair>) => {
  let languages =
    pairs
    ->Array.map(({language, label}) =>
      JSON.Object(Dict.fromArray([("language", JSON.String(language)), ("label", JSON.String(label))]))
    )
    ->JSON.Array
  `(function(){var p=${Moved.json(languages)},k="minidoc-code",d=document.documentElement;` ++
  `function ok(l){return p.some(function(x){return x.language===l})}` ++
  `function mark(){var l=d.getAttribute("data-code");document.querySelectorAll("[data-code-pick]").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-code-pick")===l))})}` ++
  `function set(l,keep){d.setAttribute("data-code",l);if(keep)try{localStorage.setItem(k,l)}catch(e){}mark()}` ++
  `var q=null,s=null;try{q=new URLSearchParams(location.search).get("code")}catch(e){}try{s=localStorage.getItem(k)}catch(e){}` ++
  `if(q&&ok(q))set(q,true);else if(s&&ok(s))set(s,false);` ++
  `document.addEventListener("DOMContentLoaded",function(){` ++
  `document.querySelectorAll("pre.code[data-pair] .code__language").forEach(function(label){label.textContent="";` ++
  `p.forEach(function(x){var b=document.createElement("button");b.type="button";b.className="code__pick";` ++
  `b.setAttribute("data-code-pick",x.language);b.textContent=x.label;b.addEventListener("click",function(){set(x.language,true)});label.appendChild(b)})});` ++
  `mark()})})()`
}

/** The style of a code pair's switch: a pair shows only the reader's language. */
let codeStyle = (pairs: array<pair>) =>
  pairs
  ->Array.map(({language}) => {
    let language = safe(language)
    `html[data-code="${language}"] pre.code[data-pair]:not(.language-${language}){display:none}`
  })
  ->Array.concat([
    `.code__pick{font:inherit;color:inherit;background:none;border:0;padding:0 .25em;cursor:pointer;opacity:.55}`,
    `.code__pick[aria-pressed="true"]{opacity:1;text-decoration:underline}`,
  ])
  ->Array.join("\n")

/** Each id the page holds: its elements', and the slugs of its headings and sections. */
let idsOf = (document: document, headings: array<Outline.heading>, page: Site.page) =>
  document
  ->querySelectorAll("[id]")
  ->Array.filterMap(element => element->getAttribute("id")->Nullable.toOption)
  ->Array.concat(headings->Array.map(heading => heading.slug))
  ->Array.concat(page.sections->Array.map(section => section.slug))

/** Why a block of the site is refused: a name that a block or a callout of minidoc takes already. */
let blockRefusal = (callouts: dict<string>, blocks: dict<Article.block>) => {
  let taken = MinidocBlocks.Blocks.names({callouts: callouts})
  blocks
  ->Dict.keysToArray
  ->Array.toSorted(String.compare)
  ->Array.find(name => taken->Array.includes(name))
  ->Option.map(name =>
    `${Site.componentsFolder}${name}.block.js takes the name ${name}, which a block or a callout of minidoc takes already`
  )
}

/**
 The HTML of `page`, in `template`. With `live`, the page loads the
 client that hydrates its islands. `built`, the page is plain HTML for a
 static host: it carries nothing for a hydration, loads no client, and
 each heading takes its slug as its id.
*/
let page = (
  site: Site.t,
  page: Site.page,
  ~template: string,
  ~live: bool,
  ~components: dict<Part.component>=Dict.make(),
  ~built: bool=false,
  ~blocks: dict<Article.block>=Dict.make(),
): result<string, string> => {
  let {document} = parseHTML(template)
  let kind = kindOf(page)
  // Each component of the template is known, in every kind.
  let named = refusal(partsOf(document, components)->Array.map(((_, part)) => part))
  switch (document->querySelector("article")->Nullable.toOption, calloutsOf(document), named, pairsOf(document), Moved.read(site)) {
  | (None, _, _, _, _) => Error(`${templateFile} has no <article>: the page has no place in it`)
  | (_, Error(message), _, _, _) | (_, _, Some(message), _, _) | (_, _, _, Error(message), _) | (_, _, _, _, Error(message)) =>
    Error(message)
  | (Some(_), Ok(callouts), None, Ok(pairs), Ok(moved)) =>
    switch (keep(document, ~page, ~kind), blockRefusal(callouts, blocks)) {
    | (Error(message), _) | (_, Some(message)) => Error(message)
    | (Ok((article, frame)), None) =>
    let kit = Article.kitOf(callouts, ~pairs, ~blocks)
    let root = Site.rootOf(page.href)
    let files =
      [page.file]
      ->Array.concat(page.sections->Array.map(section => section.file))
      ->Array.map(name => (name, site.files->Dict.getUnsafe(name)))
      ->Dict.fromArray
    let outline = Outline.make(files->Dict.mapValues(file => headingsOf(kit, file.text)))
    // A page in a sub-folder: each link of the template leads from the page.
    if root != "" {
      ["href", "src"]->Array.forEach(name =>
        document
        ->querySelectorAll(`[${name}]`)
        ->Array.forEach(element =>
          element
          ->getAttribute(name)
          ->Nullable.toOption
          ->Option.forEach(link =>
            if fromFolder(link) {
              element->setAttribute(name, root ++ link->String.replaceRegExp(/^\.\//, ""))
            }
          )
        )
      )
    }
    let frame = frame->Option.map(nodeOf)
    // `<nav>` is `menu` when it names no component.
    document
    ->querySelectorAll("nav")
    ->Array.find(outside)
    ->Option.forEach(nav =>
      if nav->getAttribute(Part.attribute)->Nullable.isNullable {
        nav->setAttribute(Part.attribute, Part.menu)
      }
    )
    // A text, a number or a yes or no of the frontmatter shows; else the element keeps what the template wrote.
    // A `<meta>` has no text: the value is its `content`, and with no value the tag goes, so no empty content is written.
    document
    ->querySelectorAll(`[${frontAttribute}]`)
    ->Array.filter(outside)
    ->Array.forEach(element => {
      let value =
        element
        ->getAttribute(frontAttribute)
        ->Nullable.toOption
        ->Option.flatMap(key => page.front->Dict.get(key))
        ->Option.flatMap(Site.scalar)
      switch (element->localName, value) {
      | ("meta", Some(text)) => element->setAttribute("content", text)
      | ("meta", None) => element->remove
      | (_, Some(text)) => element->setTextContent(text)
      | (_, None) => ()
      }
    })
    partsOf(document, components)
    ->Array.filter(((element, _)) => outside(element))
    ->Array.forEach(((element, part)) =>
      part->Result.forEach(part =>
        element->setInnerHTML(ReactDOMServer.renderToString(Island.draw(part, ~site, ~current=page.href, ~outline)))
      )
    )
    article->setAttribute("data-minidoc", "article")
    article->setInnerHTML(
      ReactDOMServer.renderToString(<Body site current=page.href kit root outline ?frame components />),
    )
    let name =
      document
      ->querySelector("title")
      ->Nullable.toOption
      ->Option.map(title => title->textContent->String.trim)
      ->Option.filter(name => name != "")
    if document->querySelector("title")->Nullable.isNullable {
      document->head->append(document->createElement("title"))
    }
    document->setTitle(titled(page.title, ~name))
    let lead = root == "" ? "./" : root
    sheets
    ->Array.toReversed
    ->Array.forEach(href => {
      let link = document->createElement("link")
      link->setAttribute("rel", "stylesheet")
      link->setAttribute("href", lead ++ href)
      document->head->prepend(link)
    })
    // A pair shows its first language until the reader picks one.
    pairs[0]->Option.forEach(({language}) => document->documentElement->setAttribute(codeAttribute, language))
    if document->querySelector("[data-blocks-theme]")->Nullable.isNullable {
      document->documentElement->setAttribute("data-blocks-theme", theme)
    }
    let headings = Outline.page(page, outline.files)
    // An old place in this page leads to its new place, when no id of the page holds it.
    let ids = idsOf(document, headings, page)
    let places =
      moved
      ->Dict.get(page.href)
      ->Option.getOr(Dict.make())
      ->Dict.toArray
      ->Array.filter(((at, _)) => at != "" && !(ids->Array.includes(at)))
      ->Dict.fromArray
    if places->Dict.keysToArray->Array.length > 0 {
      let script = document->createElement("script")
      script->setAttribute("id", Moved.scriptId)
      script->setTextContent(Moved.script(Moved.from(places, ~file=page.href), ~fallback=None))
      document->head->prepend(script)
    }
    if built {
      // A heading's id is its slug; a section's first heading takes none, the section holds it.
      let sections = page.sections->Array.map(section => section.slug)
      headings->Array.forEach(heading =>
        if heading.block != "" {
          document
          ->querySelector(`[id="block-${heading.block}"]`)
          ->Nullable.toOption
          ->Option.forEach(element =>
            sections->Array.includes(heading.slug)
              ? element->removeAttribute("id")
              : element->setAttribute("id", heading.slug)
          )
        }
      )
      // React writes `contentEditable`, and linkedom keeps the case of a name: it goes in any case.
      plain(document)
      if pairs->Array.length > 0 {
        let style = document->createElement("style")
        style->setAttribute("id", codeId)
        style->setTextContent(codeStyle(pairs))
        document->head->append(style)
        let script = document->createElement("script")
        script->setAttribute("id", codeId)
        script->setTextContent(codeScript(pairs))
        document->head->append(script)
      }
    } else {
      let data = document->createElement("script")
      data->setAttribute("type", "application/json")
      data->setAttribute("id", dataId)
      data->setTextContent(
        scriptJson({
          current: page.href,
          root,
          files,
          pages: site.pages,
          images: site.images,
          versions: site.versions,
          headings,
          outline: outline.files,
          callouts,
          pairs,
          reads: site.reads,
          kind,
          ?frame,
          ?name,
        }),
      )
      document->body->append(data)
    }
    // A page with no editor opens a drawing full screen; the editor opens its
    // source. A template that names the viewer keeps its own tag, with the
    // blocks it opens in `data-select`.
    if (!live || built) && document->querySelector(`script[src$="viewer.js"]`)->Nullable.isNullable {
      let script = document->createElement("script")
      script->setAttribute("src", lead ++ viewer)
      script->setAttribute("defer", "")
      document->head->append(script)
    }
    if live && !built {
      let client = document->createElement("script")
      client->setAttribute("type", "module")
      client->setAttribute("src", lead ++ "__minidoc/client.js")
      document->body->append(client)
    }
    // A page with a `contents` marks the heading on the screen in it,
    // after the client's tag, so it knows whether the editor hydrates the page.
    if document->querySelector(`[data-component="contents"]`)->Nullable.isNullable == false {
      let script = document->createElement("script")
      script->setAttribute("id", Contents.scriptId)
      script->setTextContent(Contents.script)
      document->body->append(script)
    }
    Ok(document->toString)
    }
  }
}

/** The small page of an old file of the site that is no page, if `path` is one. */
let redirect = (site: Site.t, path: string): option<result<string, string>> =>
  switch Moved.read(site) {
  | Error(message) => Some(Error(message))
  | Ok(moved) =>
    Moved.files(site, moved)
    ->Array.find(file => file == path)
    ->Option.map(file => Ok(Moved.page(moved->Dict.getUnsafe(file), ~file)))
  }

/**
 Every page of a folder, by the HTML file it is written to, in the folder's
 template or in `template`. `built`, the old files that `moved` names are
 pages too, each a small page that leads to its new place.
*/
let folder = (
  folder: dict<string>,
  ~template: string,
  ~live=false,
  ~components: dict<Part.component>=Dict.make(),
  ~built=false,
  ~blocks: dict<Article.block>=Dict.make(),
): result<dict<string>, string> => {
  let template = switch folder->Dict.get(templateFile) {
  | Some(own) => own
  | None => builtin(template, ~styles=folder->Dict.get(Site.stylesFile)->Option.isSome)
  }
  switch Site.read(folder) {
  | Error(message) => Error(message)
  | Ok(site) =>
    site.pages
    ->Array.reduce(Ok(Dict.make()), (done, one) =>
      switch (done, page(site, one, ~template, ~live, ~components, ~built, ~blocks)) {
      | (Ok(pages), Ok(html)) =>
        pages->Dict.set(one.href, html)
        Ok(pages)
      | (Error(message), _) | (_, Error(message)) => Error(message)
      }
    )
    ->Result.flatMap(pages =>
      switch (built, Moved.read(site)) {
      | (false, _) => Ok(pages)
      | (true, Error(message)) => Error(message)
      | (true, Ok(moved)) =>
        Moved.files(site, moved)->Array.forEach(file =>
          pages->Dict.set(file, Moved.page(moved->Dict.getUnsafe(file), ~file))
        )
        Ok(pages)
      }
    )
  }
}
