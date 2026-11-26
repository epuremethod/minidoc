// The `::: grid` block: records drawn on a shape of your own. Its three
// parts are separated by a blank line: the shape, a CSS `grid-template`
// value written to the letter; the definitions, one word in braces on each
// line; and the data, a name and one indented line for each area. The
// boxes of `states` and `model` are placed by `Placement.res`.

@@jsxConfig({version: 4, module_: "Draw"})

open Node

let fail = Html.fail
let block = "grid"

/**
 Whether CSS accepts `value` as a `grid-template`. In a browser, the
 browser's own parser says it. In Node, `css-tree` matches it against the
 grammar of the spec; it is loaded only there, so a page that draws the
 blocks does not carry it.
*/
let valid: string => bool = %raw(`(value) => {
  if (globalThis.CSS && typeof globalThis.CSS.supports === "function")
    return globalThis.CSS.supports("grid-template", value)
  const require = process.getBuiltinModule("module").createRequire(import.meta.url)
  const tree = require("css-tree")
  return !tree.lexer.matchProperty("grid-template", tree.parse(value, { context: "value" })).error
}`)

/** The rows of a line of the shape: each string in double or single quotes, without its quotes. */
let strings: string => array<string> = %raw(`(line) => [...line.matchAll(/"([^"]*)"|'([^']*)'/g)].map(m => m[1] ?? m[2])`)

/** A line of the shape starts with a row, line names, or the widths. Anything else is a row with no quotes. */
let shapeStart = RegExp.fromString(`^["'\\[/]`)

/** A null cell token of CSS: one dot or more. */
let dots = RegExp.fromString("^\\.+$")

let labelAttribute = RegExp.fromString("^label\\s+(\\S.*)$")

/** A row of the shape, with its cells, and the line it is written on. */
type row = {cells: array<option<string>>, at: string}

/** The rows of the shape, in order, from the lines that hold them. */
let rowsOf = (lines: array<(string, string)>) =>
  lines->Array.flatMap(((line, at)) =>
    strings(line)->Array.map(text => {
      cells: text
      ->String.trim
      ->String.splitByRegExp(/\s+/)
      ->Array.filterMap(x => x)
      ->Array.filter(c => c != "")
      ->Array.map(c => RegExp.test(dots, c) ? None : Some(c)),
      at,
    })
  )

/**
 Check the rules of the CSS spec that its grammar does not hold: each row
 has the same number of cells, and each area is a rectangle. A browser
 drops a value that breaks them with no message; the build says why.
*/
let checkRows = (rows: array<row>) => {
  switch rows[0] {
  | None => ()
  | Some(first) =>
    let width = Array.length(first.cells)
    rows->Array.forEachWithIndex((row, index) =>
      if Array.length(row.cells) != width {
        fail(
          `${block}: each row of the shape has the same number of cells, and row ${Int.toString(
              index + 1,
            )} has ${Int.toString(Array.length(row.cells))} where row 1 has ${Int.toString(width)}, ${row.at}`,
        )
      }
    )
  }
  let areas: array<string> = []
  rows->Array.forEach(row => row.cells->Array.forEach(cell =>
      cell->Option.forEach(name =>
        if !(areas->Array.includes(name)) {
          areas->Array.push(name)
        }
      )
    )
  )
  areas->Array.forEach(name => {
    let found = []
    rows->Array.forEachWithIndex((row, r) =>
      row.cells->Array.forEachWithIndex((cell, c) =>
        if cell == Some(name) {
          found->Array.push((r, c))
        }
      )
    )
    let rs = found->Array.map(Pair.first)
    let cs = found->Array.map(Pair.second)
    let top = Math.Int.minMany(rs)
    let bottom = Math.Int.maxMany(rs)
    let left = Math.Int.minMany(cs)
    let right = Math.Int.maxMany(cs)
    if Array.length(found) != (bottom - top + 1) * (right - left + 1) {
      fail(`${block}: the area ${name} is not a rectangle, ${(rows->Array.getUnsafe(top)).at}`)
    }
  })
  areas
}

/**
 The items of a value, split at its commas, but not at a comma inside a
 link's text, a link's address, or code.
*/
let items = (value: string) => {
  let found = []
  let current = ref("")
  let depth = ref(0)
  let code = ref(false)
  value
  ->String.split("")
  ->Array.forEach(c => {
    switch c {
    | "`" => code := !code.contents
    | "[" | "(" if !code.contents => depth := depth.contents + 1
    | "]" | ")" if !code.contents => depth := Math.Int.max(0, depth.contents - 1)
    | _ => ()
    }
    if c == "," && depth.contents == 0 && !code.contents {
      found->Array.push(current.contents)
      current := ""
    } else {
      current := current.contents ++ c
    }
  })
  found->Array.push(current.contents)
  found->Array.map(String.trim)->Array.filter(i => i != "")
}

/** A definition as read: its attributes, and the line that gives them. */
type definition = {
  label: option<string>,
  holdsName: bool,
  prose: bool,
  secondary: bool,
  number: bool,
  bar: bool,
  mark: bool,
  color: option<string>,
  at: string,
}

/**
 A definition: a word in braces and its attributes. Grids and cards read
 the same attributes; each block refuses those it has no use for, and
 `takes` lists the ones it knows.
*/
let readDefinition = (line, ~block, ~takes, ~at) => {
  let {text, attributes}: Braced.t = Braced.read(String.trim(line), ~block, ~at)
  let definition = attributes->Array.reduce({
    label: None,
    holdsName: false,
    prose: false,
    secondary: false,
    number: false,
    bar: false,
    mark: false,
    color: None,
    at,
  }, (d, attribute) =>
    switch (attribute, RegExp.exec(labelAttribute, attribute), Braced.color(attribute)) {
    | ("name", _, _) => {...d, holdsName: true}
    | ("prose", _, _) => {...d, prose: true}
    | ("secondary", _, _) => {...d, secondary: true}
    | ("number", _, _) => {...d, number: true}
    | ("bar", _, _) => {...d, bar: true}
    | ("mark", _, _) => {...d, mark: true}
    | (_, Some(m), _) => {...d, label: m->RegExp.Result.matches->Array.get(0)->Option.flatMap(x => x)}
    | (_, _, Some(hue)) => {...d, color: Some(hue)}
    | (word, _, _) =>
      let first = word->String.split(" ")->Array.getUnsafe(0)
      fail(`${block}: no attribute called ${first}: a definition takes ${takes}, ${at}`)
    }
  )
  if definition.mark && definition.color == None {
    fail(`${block}: mark fills a record with its word's hue. Give ${text} a color, ${at}`)
  }
  (text, definition)
}

/** A coloured word and a whole number after it: `critique 2`. */
let counted = RegExp.fromString("^(.*\\S)\\s+(\\d+)$")

/**
 The item of a value: a tag when it is a coloured word, or a coloured word
 and a number, which is its count; markdown otherwise.
*/
let itemOf = (definitions: dict<definition>, text) => {
  let tag = (word, count) =>
    definitions
    ->Dict.get(word)
    ->Option.flatMap(d => d.color->Option.map(color => Tag({text: word, color, count, mark: d.mark})))
  switch tag(text, None) {
  | Some(item) => item
  | None =>
    switch RegExp.exec(counted, text) {
    | Some(m) =>
      switch m->RegExp.Result.matches {
      | [Some(word), Some(count)] => tag(word, Some(count))->Option.getOr(Plain(text))
      | _ => Plain(text)
      }
    | None => Plain(text)
    }
  }
}

/** A line that starts a group: `--- name`. */
let isBand = trimmed => trimmed == "---" || String.startsWith(trimmed, "--- ")

/** A record as written: its name, and each line's area, value and line. */
type written = {name: string, lines: array<(string, string, string)>, at: string}

let read = (text, caption): Node.grid => {
  let shape: array<(string, string)> = []
  let definitions: dict<definition> = Dict.make()
  let order: array<string> = []
  let records: array<written> = []
  // The group whose band waits for its first record, and the line that starts it.
  let band: ref<option<(string, string)>> = ref(None)
  let bands: dict<string> = Dict.make()
  let areas = ref([])
  // The part being read: 0 is the shape, 1 what follows it.
  let part = ref(0)
  let endShape = () => {
    let value = shape->Array.map(Pair.first)->Array.join(" ")
    // The two rules of the spec first: a browser's parser refuses a value
    // that breaks them, and the message must say which rule it breaks.
    areas := checkRows(rowsOf(shape))
    // A value CSS refuses names the first line where it stops being CSS.
    if !valid(value) {
      let prefix = index => shape->Array.slice(~start=0, ~end=index + 1)->Array.map(Pair.first)->Array.join(" ")
      let index = shape->Array.findIndexWithIndex((_, index) => !valid(prefix(index)))
      let (_, at) = shape->Array.getUnsafe(index < 0 ? Array.length(shape) - 1 : index)
      fail(`${block}: the shape is not a valid CSS grid-template value, ${at}`)
    }
    part := 1
  }
  text
  ->String.split("\n")
  ->Array.forEachWithIndex((raw, index) => {
    let line = String.trimEnd(raw)
    let at = `line ${Int.toString(index + 1)}`
    let trimmed = String.trim(line)
    if trimmed == "" {
      if part.contents == 0 && shape != [] {
        endShape()
      }
    } else if part.contents == 0 {
      if !RegExp.test(shapeStart, trimmed) {
        fail(`${block}: the shape is a CSS grid-template value. Put each row in quotes: "${trimmed}", ${at}`)
      }
      shape->Array.push((trimmed, at))
    } else if String.startsWith(line, " ") || String.startsWith(line, "\t") {
      switch records->Array.at(-1) {
      | None => fail(`${block}: a line for an area outside a record, ${at}`)
      | Some(record) =>
        let (area, value) = switch String.searchOpt(trimmed, /\s/) {
        | Some(space) => (String.slice(trimmed, ~start=0, ~end=space), String.trim(String.slice(trimmed, ~start=space)))
        | None => (trimmed, "")
        }
        record.lines->Array.push((area, value, at))
      }
    } else if isBand(trimmed) {
      let name = String.trim(String.slice(trimmed, ~start=3))
      if name == "" {
        fail(`${block}: a group takes its name after ---, ${at}`)
      }
      band.contents->Option.forEach(((empty, from)) =>
        fail(`${block}: the group ${empty} holds no record. Remove its line, or put a record under it, ${from}`)
      )
      band := Some((name, at))
    } else if String.startsWith(trimmed, "{") && String.endsWith(trimmed, "}") {
      let (word, definition) = readDefinition(
        trimmed,
        ~block,
        ~takes="label, name, prose, secondary, color or mark",
        ~at,
      )
      if definition.number || definition.bar {
        fail(`${block}: number and bar are for cards. A grid draws each value as text, ${at}`)
      }
      if definitions->Dict.has(word) {
        fail(`${block}: ${word} is defined twice, ${at}`)
      }
      if !(areas.contents->Array.includes(word)) {
        if definition.label != None {
          fail(`${block}: ${word} is no area of the shape, so it takes no label, ${at}`)
        }
        if definition.holdsName {
          fail(`${block}: ${word} is no area of the shape, so it takes no name, ${at}`)
        }
        if definition.prose {
          fail(`${block}: ${word} is no area of the shape, so it takes no prose, ${at}`)
        }
        if definition.secondary {
          fail(`${block}: ${word} is no area of the shape, so it takes no secondary, ${at}`)
        }
      }
      if definition.holdsName {
        order->Array.forEach(other =>
          if (definitions->Dict.getUnsafe(other)).holdsName {
            fail(`${block}: ${other} and ${word} both hold the name, ${at}`)
          }
        )
      }
      definitions->Dict.set(word, definition)
      order->Array.push(word)
    } else {
      band.contents->Option.forEach(((name, _)) => bands->Dict.set(Int.toString(Array.length(records)), name))
      band := None
      records->Array.push({name: trimmed, lines: [], at})
    }
  })
  if part.contents == 0 && shape != [] {
    endShape()
  }
  band.contents->Option.forEach(((empty, from)) =>
    fail(`${block}: the group ${empty} holds no record. Remove its line, or put a record under it, ${from}`)
  )
  let areas = areas.contents
  let nameArea =
    areas
    ->Array.find(a => definitions->Dict.get(a)->Option.mapOr(false, d => d.holdsName))
    ->Option.orElse(areas[0])
    ->Option.getOr("")
  let item = text => itemOf(definitions, text)
  {
    caption,
    shape: shape->Array.map(Pair.first)->Array.join(" "),
    areas: areas->Array.map(name => {
      let d = definitions->Dict.get(name)
      ({
        name,
        label: d->Option.flatMap(d => d.label),
        holdsName: name == nameArea,
        prose: d->Option.mapOr(false, d => d.prose),
        secondary: d->Option.mapOr(false, d => d.secondary),
        number: false,
        bar: false,
      }: gridArea)
    }),
    records: records->Array.mapWithIndex((record, index) => {
      let filled = Dict.make()
      record.lines->Array.forEach(((area, value, at)) => {
        if !(areas->Array.includes(area)) {
          fail(`${block}: ${record.name} names no area called ${area}, ${at}`)
        }
        if area == nameArea {
          let other = areas->Array.find(a => a != nameArea)->Option.getOr("another")
          fail(
            `${block}: ${record.name} fills ${area}, the area that holds its name. Mark another area with {${other}, name}, ${at}`,
          )
        }
        if filled->Dict.has(area) {
          fail(`${block}: ${record.name} fills ${area} twice, ${at}`)
        }
        // A prose area keeps its value whole: its commas are the text's.
        let prose = definitions->Dict.get(area)->Option.mapOr(false, d => d.prose)
        filled->Dict.set(area, prose ? (value == "" ? [] : [Plain(value)]) : items(value)->Array.map(item))
      })
      ({
        band: bands->Dict.get(Int.toString(index)),
        name: record.name,
        cells: areas->Array.filterMap(area => filled->Dict.get(area)->Option.map(items => (area, items))),
      }: gridRecord)
    }),
  }
}

let text = Draw.string
let nl = Draw.string("\n")

let inline = (md, source) => Draw.raw(Markdown.renderInline(md, source, Markdown.env()))

/** The text of a prose area, which wraps as text. */
let prose = (item, md) =>
  switch item {
  | Plain(source) => inline(md, source)
  | Tag({text: t}) => text(t)
  }

/** The words of a tag: its word, and its count after a space. */
let tagText = (word, count) => count->Option.mapOr(word, c => `${word} ${c}`)

let drawItem = (md, item) =>
  switch item {
  | Tag({text: t, color, count}) =>
    <span className="grid__item grid__tag" style={Braced.tone(color)}> {text(tagText(t, count))} </span>
  | Plain(source) => <span className="grid__item"> {inline(md, source)} </span>
  }

/** The items of a cell, drawn: a comma between two items, a space between two chips. */
let drawItems = (md, items: array<gridItem>) =>
  Draw.array(
    items->Array.flatMapWithIndex((item, index) => {
      let between = switch (items[index - 1], item) {
      | (Some(Tag(_)), Tag(_)) => [text(" ")]
      | (Some(_), _) => [text(", ")]
      | (None, _) => []
      }
      [...between, drawItem(md, item)]
    }),
  )

/** The hue of the first tag that marks a record, among its items. */
let markOf = (items: array<gridItem>) =>
  items->Array.findMap(item =>
    switch item {
    | Tag({color, mark: true}) => Some(color)
    | _ => None
    }
  )

/** The first hue among a record's items, for a card's bar. */
let hueOf = (items: array<gridItem>) =>
  items->Array.findMap(item =>
    switch item {
    | Tag({color}) => Some(color)
    | _ => None
    }
  )

/** A link's address is no part of a name's slug. */
let addresses = RegExp.fromString("\\]\\([^)]*\\)", ~flags="g")

/**
 The ids of a block's records, by the slug of blocks' headings. A name used
 twice takes `-2`, then `-3`.
*/
let ids = () => {
  let seen = Dict.make()
  name => {
    let slug = Markdown.slugify(String.replaceRegExp(name, addresses, "]"))
    let n = seen->Dict.get(slug)->Option.getOr(0) + 1
    seen->Dict.set(slug, n)
    n == 1 ? slug : `${slug}-${Int.toString(n)}`
  }
}

/** The text that heads an area: its label, or its own word. */
let heading = (area: gridArea) => area.label->Option.getOr(area.name)

// A secondary area is drawn smaller in a record; its header keeps its size.
let cell = (~record=false, area: gridArea, content) =>
  <div
    className={record && area.secondary ? "grid__cell grid__cell--secondary" : "grid__cell"}
    style={`grid-area: ${area.name}`}
    dataLabel={heading(area)}>
    content
  </div>

let draw = (md, grid: Node.grid) => {
  let idOf = ids()
  let rows = [
    <div className="grid__record grid__record--head" ariaHidden="true">
      {grid.areas->Array.map(area => cell(area, text(heading(area))))->Draw.array}
    </div>,
    ...grid.records->Array.flatMap(record => {
      let mark = markOf(record.cells->Array.flatMap(Pair.second))
      [
      record.band->Option.mapOr(Draw.null, b => <div className="grid__band"> {inline(md, b)} </div>),
      <div
        className={mark == None ? "grid__record" : "grid__record grid__record--mark"}
        id={idOf(record.name)}
        style=?{mark->Option.map(Braced.tone)}>
        {grid.areas
        ->Array.filterMap(area =>
          if area.holdsName {
            Some(cell(~record=true, area, <span className="grid__name"> {inline(md, record.name)} </span>))
          } else {
            record.cells
            ->Array.find(((name, _)) => name == area.name)
            ->Option.map(((_, items)) =>
              cell(
                ~record=true,
                area,
                area.prose
                  ? items->Array.map(i => i->prose(md))->Draw.array
                  : drawItems(md, items),
              )
            )
          }
        )
        ->Draw.array}
      </div>,
      ]
    }),
  ]
  <>
    <figure className="grid" style={`--grid: ${grid.shape}`}>
      {grid.caption->Option.mapOr(Draw.null, c => <figcaption className="grid__caption"> {text(c)} </figcaption>)}
      {rows->Draw.array}
    </figure>
    nl
  </>
}
