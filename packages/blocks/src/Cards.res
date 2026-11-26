// The `::: cards` block: records side by side, each in a box. Cards take
// the definitions and the records of a grid, with no shape. A card shows
// its name, then each line in order: a line whose first word is defined is
// that area, and any other line is text, kept whole, or a chip when it is a
// coloured word.

@@jsxConfig({version: 4, module_: "Draw"})

open Node

let fail = Html.fail
let block = "cards"

/** A line that looks like a row of a grid's shape. */
let shapeStart = RegExp.fromString(`^["']`)

let fraction = RegExp.fromString("^(\\d+(?:\\.\\d+)?)\\s*/\\s*(\\d+(?:\\.\\d+)?)$")
let percent = RegExp.fromString("^(\\d+(?:\\.\\d+)?)\\s*%$")

let groups = (regexp, text) =>
  RegExp.exec(regexp, text)->Option.map(m =>
    m->RegExp.Result.matches->Array.map(g => g->Option.flatMap(Float.fromString)->Option.getOr(0.))
  )

/** The share of a bar, from 0 to 100: `29/131` or `22%`. Anything else is refused. */
let share = (value, ~at) => {
  let refuse = () => fail(`${block}: a bar is a fraction, 29/131, or a percentage, 22%. ${value} is neither, ${at}`)
  let part = switch (groups(fraction, value), groups(percent, value)) {
  | (Some([part, whole]), _) => whole == 0. ? refuse() : part /. whole *. 100.
  | (_, Some([part])) => part
  | _ => refuse()
  }
  if part > 100. {
    fail(`${block}: a bar is at most whole, and ${value} is more, ${at}`)
  }
  Math.round(part *. 10.) /. 10.
}

/** A card as written: its name, and each line with the line it is on. */
type written = {name: string, lines: array<(string, string)>}

let read = (text, caption) => {
  let definitions: dict<Grid.definition> = Dict.make()
  let order: array<string> = []
  let written: array<written> = []
  text
  ->String.split("\n")
  ->Array.forEachWithIndex((raw, index) => {
    let line = String.trimEnd(raw)
    let at = `line ${Int.toString(index + 1)}`
    let trimmed = String.trim(line)
    if trimmed == "" {
      ()
    } else if String.startsWith(line, " ") || String.startsWith(line, "\t") {
      switch written->Array.at(-1) {
      | None => fail(`${block}: a line outside a card, ${at}`)
      | Some(card) => card.lines->Array.push((trimmed, at))
      }
    } else if String.startsWith(trimmed, "{") && String.endsWith(trimmed, "}") {
      let (word, definition) = Grid.readDefinition(
        trimmed,
        ~block,
        ~takes="number, bar, prose, secondary, color or mark",
        ~at,
      )
      if definition.label != None {
        fail(`${block}: a card shows no header, so ${word} takes no label, ${at}`)
      }
      if definition.holdsName {
        fail(`${block}: the record's name heads its card, so ${word} takes no name, ${at}`)
      }
      if definitions->Dict.has(word) {
        fail(`${block}: ${word} is defined twice, ${at}`)
      }
      definitions->Dict.set(word, definition)
      order->Array.push(word)
    } else if written == [] && RegExp.test(shapeStart, trimmed) {
      fail(`${block}: cards have no shape. Write the definitions, then the records. A shape is for a grid, ${at}`)
    } else {
      written->Array.push({name: trimmed, lines: []})
    }
  })
  // A defined word with no colour is an area; a coloured word is a chip.
  let area = word => definitions->Dict.get(word)->Option.filter(d => d.color == None)
  Cards({
    caption,
    areas: order->Array.filterMap(name =>
      area(name)->Option.map(d =>
        ({
          name,
          label: None,
          holdsName: false,
          prose: d.prose,
          secondary: d.secondary,
          number: d.number,
          bar: d.bar,
        }: gridArea)
      )
    ),
    cards: written->Array.map((card): Node.card => {
      name: card.name,
      lines: card.lines->Array.map(((line, at)) => {
        let (word, value) = switch String.searchOpt(line, /\s/) {
        | Some(space) => (String.slice(line, ~start=0, ~end=space), String.trim(String.slice(line, ~start=space)))
        | None => (line, "")
        }
        switch area(word) {
        | Some(d) =>
          if d.bar {
            share(value, ~at)->ignore
          }
          let whole = d.prose || d.number || d.bar
          (
            Some(word),
            whole
              ? value == "" ? [] : [Plain(value)]
              : Grid.items(value)->Array.map(i => Grid.itemOf(definitions, i)),
          )
        | None => (None, [Grid.itemOf(definitions, line)])
        }
      }),
    }),
  })
}

let text = Draw.string
let nl = Draw.string("\n")

let source = items =>
  items
  ->Array.map(item =>
    switch item {
    | Plain(s) => s
    | Tag({text, count}) => Grid.tagText(text, count)
    }
  )
  ->Array.join(", ")

let drawLine = (md, areas: array<gridArea>, (word, items)) => {
  let joined = () => Grid.drawItems(md, items)
  switch word->Option.flatMap(w => areas->Array.find(a => a.name == w)) {
  | Some(a) if a.number => <p className="card__number"> {Grid.inline(md, source(items))} </p>
  | Some(a) if a.bar =>
    let value = source(items)
    let width = share(value, ~at="")
    <p className="card__bar" role="img" ariaLabel=value>
      <span style={`width: ${Float.toString(width)}%`} />
    </p>
  | Some(a) =>
    <p className={a.secondary ? "card__line card__line--secondary" : "card__line"}>
      {a.prose ? items->Array.map(i => i->Grid.prose(md))->Draw.array : joined()}
    </p>
  | None =>
    switch items {
    | [Plain(s)] => <p className="card__text"> {Grid.inline(md, s)} </p>
    | _ => <p className="card__line"> {joined()} </p>
    }
  }
}

/**
 The columns of a row of cards, so that no card is alone in a row: as many
 as the cards up to 4, then 3 for 5 or 6 cards, and 4 beyond.
*/
let columns = count =>
  switch count {
  | n if n <= 4 => Math.Int.max(n, 1)
  | 5 | 6 => 3
  | _ => 4
  }

let draw = (md, caption, areas, cards: array<card>) => {
  let idOf = Grid.ids()
  <>
    <figure className="cards">
      {caption->Option.mapOr(Draw.null, c => <figcaption className="cards__caption"> {text(c)} </figcaption>)}
      <div className="cards__list" style={`--columns: ${Int.toString(columns(Array.length(cards)))}`}>
      {cards
      ->Array.map(card => {
        let items = card.lines->Array.flatMap(Pair.second)
        let mark = Grid.markOf(items)
        <div
          className={mark == None ? "card" : "card card--mark"}
          id={idOf(card.name)}
          style=?{mark->Option.orElse(Grid.hueOf(items))->Option.map(Braced.tone)}>
          <p className="card__name"> {Grid.inline(md, card.name)} </p>
          {card.lines->Array.map(line => drawLine(md, areas, line))->Draw.array}
        </div>
      })
      ->Draw.array}
      </div>
    </figure>
    nl
  </>
}
