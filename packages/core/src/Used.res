// The files that a site uses, by their path in the site: `minidoc live`
// and `minidoc dev` serve them, and `minidoc build` copies them. No other
// file of the folders leaves the computer: a person who types `minidoc` in
// a repository to edit its README does not serve its source.
//
// A file is used when a page, the template or a stylesheet of the site
// names it by a path inside its folders:
//
// - a markdown file names it in a link, an image, an HTML `src`, `href`,
//   `srcset` or `poster`, a page of a `::: frame`, or a path of `assets`
//   in its frontmatter;
// - the template, `index.html`, and an HTML file that a block or a
//   component reads into a page, name it in an HTML attribute;
// - a stylesheet names it in `url(...)` or `@import`. A stylesheet of the
//   site is `styles.css`, or one that a used file names.
//
// The text of a code block or a code span names nothing. A link and the
// `assets` of a file lead from the page that draws it; an image leads from
// the folder, as the page draws it. Nothing here reads a disk: a
// stylesheet that the site names and that `sheets` does not hold yet comes
// back in `unread`, and the server reads it and asks again.

/** The files a site gives at its root, which no page names: each is used when the folder holds it. */
let rooted = ["llms.txt", "robots.txt", "favicon.ico", "CNAME"]

/** The way a path names a file: from the page that draws it, or from the folder. */
type from = Page | Folder

/**
 The path that a link names, with no query and no anchor, and a leading
 `/` read from the folder; none for an address of another site, an
 anchor alone, or `data:`.
*/
let local: string => option<string> = %raw(`(link) => {
  let bare = link.trim().replace(/^<(.*)>$/, "$1").replace(/[?#].*$/, "")
  if (bare === "" || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(bare)) return undefined
  try { bare = decodeURIComponent(bare) } catch {}
  return bare
}`)

/** The text of a markdown file with no code block and no code span: what they hold names no file. */
let prose: string => string = %raw(`(text) => {
  let fence = undefined
  const kept = []
  for (const line of text.split("\n")) {
    const opens = /^ {0,3}(\`{3,}|~{3,})/.exec(line)
    if (fence === undefined && opens) fence = opens[1]
    else if (fence !== undefined && opens && opens[1][0] === fence[0] && opens[1].length >= fence.length) fence = undefined
    else if (fence === undefined) kept.push(line)
  }
  return kept.join("\n").replace(/(\`+)(?!\`)[\s\S]*?[^\`]\1(?!\`)/g, "")
}`)

/** The links of HTML: each `src`, `href` and `poster`, and each address of a `srcset`. */
let inHtml: string => array<string> = %raw(`(text) => {
  const found = []
  for (const match of text.matchAll(/\b(src|href|poster|srcset)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) {
    const value = match[2] ?? match[3] ?? match[4] ?? ""
    if (match[1].toLowerCase() === "srcset") for (const one of value.split(",")) found.push(one.trim().split(/\s+/)[0])
    else found.push(value)
  }
  return found
}`)

/** The links of a markdown text, each with the place it leads from: a link from the page, an image and a frame's page from the folder. */
let inMarkdown: string => array<(string, from)> = %raw(`(text) => {
  const found = []
  for (const match of text.matchAll(/(!?)\[[^\]\n]*\]\(\s*(<[^>\n]*>|[^\s)]+)/g))
    found.push([match[2], match[1] === "!" ? "Folder" : "Page"])
  for (const match of text.matchAll(/^ {0,3}\[[^\]\n]+\]:\s*(<[^>\n]*>|\S+)/gm)) found.push([match[1], "Page"])
  for (const match of text.matchAll(/^:{3,}[ \t]*frame[ \t]+(.*)$/gm))
    for (const word of match[1].trim().split(/\s+/)) if (/[\/.]/.test(word)) found.push([word, "Folder"])
  return found
}`)

/** The links of a stylesheet: each `url(...)` and each `@import`. */
let inCss: string => array<string> = %raw(`(text) => {
  const bare = text.replace(/\/\*[\s\S]*?\*\//g, "")
  const found = []
  for (const match of bare.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]*))\s*\)/gi)) found.push(match[1] ?? match[2] ?? match[3] ?? "")
  for (const match of bare.matchAll(/@import\s+(?:"([^"]*)"|'([^']*)')/gi)) found.push(match[1] ?? match[2] ?? "")
  return found
}`)

/** The paths of `assets` in a frontmatter: the files that only a script of the page fetches. */
let assetsOf = (front: dict<JSON.t>): array<string> =>
  switch front->Dict.get("assets") {
  | Some(Array(paths)) =>
    paths->Array.filterMap(path =>
      switch path {
      | String(path) => Some(path)
      | _ => None
      }
    )
  | Some(String(path)) => [path]
  | _ => []
  }

/** `link` as a path of the site, from the file `from`; none when it leaves the folders. */
let pathOf = (~from: string, link: string) =>
  local(link)->Option.flatMap(path => {
    let resolved = path->String.startsWith("/") ? Site.resolve(~from="index.html", path) : Site.resolve(~from, path)
    resolved == "" || resolved == ".." || resolved->String.startsWith("../") ? None : Some(resolved)
  })

/** Whether a file is a stylesheet, by its name. */
let isSheet = (path: string) => path->String.toLowerCase->String.endsWith(".css")

/** Whether a file that a block reads is HTML, which a page shows as it is. */
let isHtml = (path: string) => RegExp.test(/\.(html?|svg)$/i, path)

type t = {
  /** The paths of the files that the site uses, in order. */
  used: array<string>,
  /** The stylesheets that the site uses and that `sheets` does not hold: read them, and ask again. */
  unread: array<string>,
}

/**
 The files that `site` uses, with its template and the stylesheets read so
 far, by their path. `styles.css` is a stylesheet of the site when the
 folder holds it.
*/
let make = (site: Site.t, ~template: option<string>, ~sheets: dict<string>): t => {
  let used = Set.make()
  let add = (~from, link) => pathOf(~from, link)->Option.forEach(path => used->Set.add(path))
  let home = "index.html"
  site.pages->Array.forEach(page => {
    let files = [page.file]->Array.concat(page.sections->Array.map(section => section.file))
    files->Array.forEach(name =>
      site.files
      ->Dict.get(name)
      ->Option.forEach(file => {
        let text = prose(file.text)
        inMarkdown(text)->Array.forEach(((link, from)) =>
          add(~from=from == Folder ? home : page.href, link)
        )
        inHtml(text)->Array.forEach(link => add(~from=page.href, link))
        assetsOf(Site.frontOf(file.text))->Array.forEach(link => add(~from=page.href, link))
      })
    )
  })
  template->Option.forEach(text => inHtml(text)->Array.forEach(link => add(~from=home, link)))
  site.reads
  ->Dict.toArray
  ->Array.forEach(((path, text)) => isHtml(path) ? inHtml(text)->Array.forEach(link => add(~from=home, link)) : ())
  if sheets->Dict.has(Site.stylesFile) {
    used->Set.add(Site.stylesFile)
  }
  // Each stylesheet read names more files, and maybe more stylesheets.
  let scanned = Set.make()
  let rec scan = () => {
    let fresh =
      used
      ->Set.values
      ->Iterator.toArray
      ->Array.filter(path => isSheet(path) && !(scanned->Set.has(path)) && sheets->Dict.has(path))
    if Array.length(fresh) > 0 {
      fresh->Array.forEach(path => {
        scanned->Set.add(path)
        inCss(sheets->Dict.getUnsafe(path))->Array.forEach(link => add(~from=path, link))
      })
      scan()
    }
  }
  scan()
  let all = used->Set.values->Iterator.toArray->Array.toSorted(String.compare)
  {used: all, unread: all->Array.filter(path => isSheet(path) && !(sheets->Dict.has(path)))}
}
