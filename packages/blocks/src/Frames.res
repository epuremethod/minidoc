// The `::: frame` block: pages of the site, each drawn live in a frame, side
// by side. The words after `::: frame` are an optional kind, then the
// pages. `phone` is a page 390 px wide in a phone's frame; a size such as
// `1180x820` is a screen of that size; with no kind, a page is a screen of
// 1280x800. The body is the caption, inline markdown. A page's path is
// written as on the page, as an image's is.

@@jsxConfig({version: 4, module_: "Draw"})

open Node

let fail = Html.fail

let size = RegExp.fromString("^(\\d+)x(\\d+)$")

/** A word that names a page: a path holds a slash or a dot. */
let isPage = word => String.includes(word, "/") || String.includes(word, ".")

let read = (~info, ~body, ~line) => {
  let at = Int.toString(line)
  let words = info->String.trim->String.split(" ")->Array.filter(w => w != "")
  let rest = words->Array.slice(~start=1)
  let (phone, width, height, rest) = switch words[0] {
  | Some("phone") => (true, 390, 844, rest)
  | Some(first) =>
    switch RegExp.exec(size, first) {
    | Some(m) =>
      let number = index =>
        m->RegExp.Result.matches->Array.get(index)->Option.flatMap(x => x)->Option.flatMap(x => Int.fromString(x))->Option.getOr(0)
      (false, number(0), number(1), rest)
    | None => (false, 1280, 800, words)
    }
  | None => (false, 1280, 800, [])
  }
  rest->Array.forEach(word =>
    if !isPage(word) {
      fail(`frame: ${word} is no page, and no kind: phone, or a size such as 1180x820. Line ${at}`)
    }
  )
  if rest == [] {
    fail(`frame: name a page after ::: frame, line ${at}`)
  }
  let caption = body->String.split("\n")->Array.map(String.trim)->Array.filter(l => l != "")->Array.join(" ")
  Framed({phone, width, height, pages: rest, caption: caption == "" ? None : Some(caption)})
}

/** The last part of a page's path, which the link that opens it shows. */
let base = path => path->String.split("/")->Array.at(-1)->Option.getOr(path)

let draw = (md, ~phone, ~width, ~height, ~pages, ~caption) => {
  let w = Int.toString(width)
  let h = Int.toString(height)
  <figure
    className={phone ? "frame frame--phone" : "frame"}
    style={`--frame-width:${w};--frame-height:${h};--frame-count:${Int.toString(Array.length(pages))}`}>
    <div className="frame__pages">
      {pages
      ->Array.map(page =>
        <div className="frame__page">
          <div className="frame__screen">
            <iframe src=page width=w height=h loading="lazy" title=page />
          </div>
          <a className="frame__open" href=page target="_blank" rel="noopener">
            {Draw.string(`${base(page)} ↗`)}
          </a>
        </div>
      )
      ->Draw.array}
    </div>
    {switch caption {
    | Some(c) => <figcaption className="frame__caption"> {Grid.inline(md, c)} </figcaption>
    | None => Draw.null
    }}
  </figure>
}
