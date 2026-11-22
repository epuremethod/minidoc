// A code block in colours, by Prism: each word in a `<span class="token ...">`.
// It runs on the server and in the page, and it is synchronous, so the page
// colours a block at each key. A block in a language that Prism does not
// know here, or with none, stays plain text. Two blocks in a row whose
// languages the template names as a code pair are one example: each takes
// `data-pair` with the pair's labels.

%%raw(`import Prism from "./prism.mjs";`)

/** Prism's grammar for each language a fence may name. */
let grammars = Dict.fromArray([
  ("ts", "typescript"),
  ("typescript", "typescript"),
  ("js", "javascript"),
  ("javascript", "javascript"),
  ("mjs", "javascript"),
  ("jsx", "jsx"),
  ("json", "json"),
  ("yaml", "yaml"),
  ("yml", "yaml"),
  ("sh", "bash"),
  ("bash", "bash"),
  ("shell", "bash"),
  ("html", "markup"),
  ("xml", "markup"),
  ("svg", "markup"),
  ("css", "css"),
  ("md", "markdown"),
  ("markdown", "markdown"),
  ("res", "rescript"),
  ("rescript", "rescript"),
  ("gherkin", "gherkin"),
])

/** The grammar of a language, by any of its names. */
let grammarOf = (language: string) => grammars->Dict.get(language->String.toLowerCase)

let prism: (string, string) => string = %raw(`(code, name) => Prism.highlight(code, Prism.languages[name], name)`)

/** The HTML of the code's words, or nothing when its language is not known here. */
let html = (~language: string, ~code: string) =>
  grammarOf(language)->Option.map(name => prism(code, name))

/** A language of a code pair, and the label its switch shows. */
type pair = {language: string, label: string}

/**
 The labels of the pair that a block belongs to, as `TS RES`: its language is
 one of the pair, and the block just before or just after it is the other.
*/
let pairOf = (pairs: array<pair>, ~language: string, ~before: option<string>, ~after: option<string>) =>
  switch pairs {
  | [first, second] =>
    let same = (one, other) => grammarOf(one)->Option.isSome && grammarOf(one) == grammarOf(other)
    let other =
      same(language, first.language)
        ? Some(second.language)
        : same(language, second.language)
        ? Some(first.language)
        : None
    let beside = neighbour => neighbour->Option.mapOr(false, neighbour => other->Option.mapOr(false, same(neighbour, ...)))
    beside(before) || beside(after) ? Some(`${first.label} ${second.label}`) : None
  | _ => None
  }

/** What a code block draws: the HTML of its words, and the attributes of its `<pre>`. */
type drawn = TiliaEditor.View.highlighted = {html?: string, attributes?: dict<string>}

/** A code block in colours, and its mark when it is one of a pair. Nothing when it stays plain. */
let draw = (pairs: array<pair>, ~language: string, ~code: string, ~before: option<string>, ~after: option<string>) =>
  switch html(~language, ~code) {
  | None => None
  | Some(html) =>
    let attributes = Dict.fromArray([("class", `language-${language}`)])
    pairOf(pairs, ~language, ~before, ~after)->Option.forEach(labels => attributes->Dict.set("data-pair", labels))
    Some({html, attributes})
  }
