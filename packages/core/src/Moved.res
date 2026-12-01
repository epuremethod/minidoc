// Old links: a page or a section names, in `moved` of its frontmatter, the
// old places that lead to it. An old place is a file, `docs.html`, or a file
// and a place in it, `docs.html#carve`, by its path from the folder. An old
// file that is no page of the site is written as a small page that leads to
// the new place. A page of the site leads an old place in it to its new place
// when no element of the page holds that id any more. Two files that name one
// old place are refused, and so is a page of the site named whole.

/** Where each old place of an old file leads, by its place in the file (`""` for the file alone), as a path from the folder. */
type t = dict<dict<string>>

/** The old places a frontmatter names in `moved`: one, or a list. */
let movedOf = (front: dict<JSON.t>): array<string> =>
  switch front->Dict.get("moved") {
  | Some(String(old)) => [old]
  | Some(Array(olds)) =>
    olds->Array.filterMap(old =>
      switch old {
      | String(old) => Some(old)
      | _ => None
      }
    )
  | _ => []
  }

/** An old place as a file and a place in it: `docs.html#carve` is `("docs.html", "carve")`. */
let split = (old: string) => {
  let old = old->String.trim->String.replaceRegExp(/^(\.\/|\/)+/, "")
  switch old->String.indexOf("#") {
  | -1 => (old, "")
  | at => (old->String.slice(~start=0, ~end=at), old->String.slice(~start=at + 1))
  }
}

/** The old places of a site, each with the file that names it and its new place, in the order of the pages. */
let named = (site: Site.t) =>
  site.pages->Array.flatMap(page =>
    movedOf(page.front)
    ->Array.map(old => (old, page.file, page.href))
    ->Array.concat(
      page.sections->Array.flatMap(section =>
        movedOf(section.front)->Array.map(old => (old, section.file, `${page.href}#${section.slug}`))
      ),
    )
  )

/** Where each old place of the site leads. */
let read = (site: Site.t): result<t, string> =>
  named(site)->Array.reduce(Ok(Dict.make()), (done, (old, owner, place)) =>
    switch done {
    | Error(_) => done
    | Ok(moved) =>
      let (file, at) = split(old)
      let places = moved->Dict.get(file)->Option.getOr(Dict.make())
      let owners = named(site)
      if at == "" && Site.pageAt(site, file)->Option.isSome {
        Error(`${file} is a page of the site: ${owner} cannot name it in moved`)
      } else {
        switch places->Dict.get(at) {
        | Some(_) =>
          let first =
            owners
            ->Array.find(((other, _, _)) => split(other) == (file, at))
            ->Option.map(((_, first, _)) => first)
            ->Option.getOr(owner)
          Error(`${old->String.trim} is moved to ${first} and to ${owner}`)
        | None =>
          places->Dict.set(at, place)
          moved->Dict.set(file, places)
          Ok(moved)
        }
      }
    }
  )

/** The old files that are no page of the site, in order. */
let files = (site: Site.t, moved: t) =>
  moved->Dict.keysToArray->Array.filter(file => Site.pageAt(site, file)->Option.isNone)->Array.toSorted(String.compare)

/** The id of the script that leads an old place. */
let scriptId = "minidoc-moved"

/** JSON in a script: a `<` would end it. */
let json = (value: JSON.t) => JSON.stringify(value)->String.replaceAll("<", "\\u003c")

/**
 The script that leads the place in the address to its new place: `places`
 by the place, each relative to the page. `fallback`, when there is one,
 takes a place that `places` does not name.
*/
let script = (places: dict<string>, ~fallback: option<string>) => {
  let map = places->Dict.mapValues(place => JSON.String(place))->JSON.Object
  let fallback = fallback->Option.mapOr(JSON.Null, place => JSON.String(place))
  `(function(){var m=${json(map)},f=${json(fallback)},h=location.hash.slice(1);` ++
  `try{h=decodeURIComponent(h)}catch(e){}` ++
  `var to=Object.prototype.hasOwnProperty.call(m,h)?m[h]:f;if(to)location.replace(to)})()`
}

/** The places of `file`, each relative to it. */
let from = (places: dict<string>, ~file: string) =>
  places->Dict.mapValues(place => Site.relative(~from=file, place))

/** Where an old file leads with no place, or with a place it does not name: its own place, else the page of its first place. */
let fallbackOf = (places: dict<string>) =>
  switch places->Dict.get("") {
  | Some(place) => Some(place)
  | None =>
    places
    ->Dict.valuesToArray
    ->Array.get(0)
    ->Option.map(place => place->String.split("#")->Array.get(0)->Option.getOr(place))
  }

/** Escape a text for an attribute or the text of an element. */
let escape = (text: string) =>
  text
  ->String.replaceAll("&", "&amp;")
  ->String.replaceAll("<", "&lt;")
  ->String.replaceAll(">", "&gt;")
  ->String.replaceAll("\"", "&quot;")

/** The small page of an old file: a refresh to where it leads, and the script for its places. */
let page = (places: dict<string>, ~file: string) => {
  let places = from(places, ~file)
  let fallback = fallbackOf(places)->Option.getOr("")
  let href = escape(fallback)
  `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Moved</title>
<script id="${scriptId}">${script(places, ~fallback=Some(fallback))}</script>
<meta http-equiv="refresh" content="0; url=${href}">
</head>
<body><p>This page moved: <a href="${href}">${href}</a>.</p></body>
</html>
`
}
