// The middle language: what a block means, between its markdown and its
// HTML. Prose stays markdown inside the nodes; only what a block adds is a
// node.

/** A labelled point of a drawing: the label's position and text. */
type label = {x: float, y: float, text: string}

/** The box a drawing is seen through: its SVG `viewBox`. */
type frame = {left: float, top: float, width: float, height: float}

/** One operation of a `sequence` drawing. */
module SequenceOp = {
  type t =
    | Frame(frame)
    | Head({
        kind: string,
        x: float,
        y: float,
        width: float,
        height: float,
        name: string,
        color: option<string>,
      })
    | Life({x: float, top: float, bottom: float})
    | Message({from: float, to: float, y: float, refused: bool, label: option<label>, color: option<string>})
    | State({x: float, y: float, width: float, height: float, text: string, color: option<string>})
}

/** One operation of a `states` drawing. */
module StatesOp = {
  /** The tips of a line: at its end, at each end, or none. */
  type tips = AtEnd | AtBoth | NoTip
  type t =
    | Frame(frame)
    | Box({
        kind: string,
        x: float,
        y: float,
        width: float,
        height: float,
        name: string,
        active: bool,
        color: option<string>,
      })
    /**
     * A move with a tip at its end, `->`, or at each end, `<->`; or an edge
     * with no tip, `--`. A dotted line, `..`, `..>` or `<..>`, is a relation.
     */
    | Move({
        kind: option<string>,
        color: option<string>,
        tips: tips,
        dotted: bool,
        points: array<float>,
        label: option<(label, string)>,
      })
}

/** One operation of a `model` drawing. */
module ModelOp = {
  /**
   * How many rows an end of a relation stands for. A ring says it may be
   * none, a crow's foot that it may be more than one, and a plain end
   * exactly one.
   */
  type arity =
    | One
    | Optional
    | More
    | Any

  /** A column of a table: its baseline, its name, its type, and a value it may hold, each with the colour it may take. */
  type column = {
    y: float,
    name: string,
    nameColor: option<string>,
    kind: option<string>,
    kindColor: option<string>,
    value: option<string>,
    valueColor: option<string>,
  }

  /** A group of a table's columns: the top of its row, its name and colour, and where its line starts, if it draws one. */
  type group = {y: float, name: option<string>, color: option<string>, from: option<float>}

  type t =
    | Frame(frame)
    | Table({
        x: float,
        y: float,
        width: float,
        height: float,
        name: string,
        tenant: option<string>,
        color: option<string>,
        kindX: float,
        valueX: float,
        columns: array<column>,
        groups: array<group>,
      })
    | Link({
        from: arity,
        to: arity,
        points: array<float>,
        label: option<(label, string)>,
        color: option<string>,
      })
    /** A subclass line, drawn from the child to its parent. */
    | Parent({points: array<float>, label: option<(label, string)>, color: option<string>})
    /** A process, such as a copy, drawn from its source to its target. */
    | Process({points: array<float>, label: option<(label, string)>, color: option<string>})
}

/**
 * One entry of a legend: a kind and its text. A `move` entry is drawn as a
 * line, and a `dotted` one as a dotted line.
 */
type key = {kind: string, text: string, move: bool, dotted: bool}

/** A drawing: its operations, its caption, and its legend when asked for. */
type drawing<'op> = {ops: array<'op>, caption: option<string>, keys: array<key>}

type button = {text: string, primary: bool, clicked: bool}
type choice = {text: string, radio: bool, on: bool}
/** An input: empty, or showing a value, or a list to pick from, with buttons beside it. */
type field = {label: string, value: option<string>, select: bool, buttons: array<button>}

/** What a screen holds, top to bottom. */
type widget =
  | Text(string)
  | Actions(array<button>)
  | Options(array<choice>)
  | Field(field)

type step = {text: string, details: array<string>}
/** A part of an API call: its name, a response's status and caption, and its value. */
type apiPart = {name: string, status: option<string>, caption: option<string>, value: JSON.t}
type column = {title: option<string>, steps: array<step>}

/** Where a stage of a plan stands. */
type stageState =
  | Done
  | Doing
  | NotStarted

/** A todo of a plan, and the line it starts on in the page, from 1. */
type todo = {text: string, done: bool, line: int}
/** A stage of a plan: its state, its title, the message beside its number, its todos, and its line. */
type stage = {
  state: stageState,
  title: string,
  message: option<string>,
  todos: array<todo>,
  line: int,
}

/** What a change of a changelog does. */
type changeKind =
  | Add
  | Change
  | Fix
  | Remove

/**
 * A change of a changelog: its kind, whether its line says it (`said`),
 * whether it breaks, and its words after the kind, as markdown.
 */
type change = {kind: changeKind, said: bool, breaking: bool, text: string}

/** An entry of a changelog: a release with its version and date, or the changes not released yet, with neither. */
type entry = {version: option<string>, date: option<string>, changes: array<change>}

/** An item of a grid's cell: markdown, or a word the grid gives a hue, drawn as a chip. */
type gridItem =
  | Plain(string)
  /** A coloured word, with the number after it when it has one, and `mark` when it marks the record that holds it. */
  | Tag({text: string, color: string, count: option<string>, mark: bool})

/**
 * An area of a grid's shape, or a defined word of cards: its word, the text
 * of its header, whether it holds the record's name, whether its value is
 * prose, never split, whether it is secondary, drawn smaller, and in cards
 * whether it is a number, drawn large, or a bar.
 */
type gridArea = {
  name: string,
  label: option<string>,
  holdsName: bool,
  prose: bool,
  secondary: bool,
  number: bool,
  bar: bool,
}

/** A record of a grid: the group it starts, its name, and the items of each area it fills, in the order of the shape. */
type gridRecord = {band: option<string>, name: string, cells: array<(string, array<gridItem>)>}

/** A card: its name, and its lines in order, each an area's word and its items, or text with no word. */
type card = {name: string, lines: array<(option<string>, array<gridItem>)>}

/** A grid: its caption, its shape as given to `grid-template`, its areas in the order of the shape, and its records. */
type grid = {caption: option<string>, shape: string, areas: array<gridArea>, records: array<gridRecord>}

type rec t =
  | Markdown(string)
  | Callout({
      name: string,
      label: string,
      author: option<string>,
      date: option<string>,
      url: option<string>,
      anchor: option<string>,
      annexe: bool,
      children: array<t>,
    })
  | Quote({
      author: option<string>,
      date: option<string>,
      /** The official source its title links to, after the date in `<` and `>`. */
      url: option<string>,
      /** The block's name after `#`, its id in the page. */
      anchor: option<string>,
      /** Drawn in the annexe, leaving a link to its title in its place. */
      annexe: bool,
      children: array<t>,
    })
  /** Where the blocks filed in the annexe are drawn. */
  | Annexe
  | Flow({label: string, columns: array<column>})
  /** A plan holds stages, or todos only. */
  | Plan({title: option<string>, stages: array<stage>, todos: array<todo>, line: int})
  | Dialog({owner: option<(string, string)>, title: option<string>, widgets: array<widget>})
  | Form({owner: option<(string, string)>, title: option<string>, widgets: array<widget>})
  | Screens({caption: option<string>, children: array<t>})
  | Api({method: string, path: string, title: option<string>, parts: array<apiPart>})
  | Sequence(drawing<SequenceOp.t>)
  | States(drawing<StatesOp.t>)
  | Model(drawing<ModelOp.t>)
  | Grid(grid)
  /** Records side by side, each in a box: the caption, the defined words, and the cards. */
  | Cards({caption: option<string>, areas: array<gridArea>, cards: array<card>})
  /** A fold: its summary, always shown, and its body, shown on a click. */
  | Details({summary: string, children: array<t>})
  /** A changelog, or with `last` the last release alone: its entries, and the file it read them from. */
  | Changelog({last: bool, file: option<string>, entries: array<entry>})
  /** Pages of the site, each in a frame of `width` by `height`, a phone's or a screen's, and the caption. */
  | Framed({phone: bool, width: int, height: int, pages: array<string>, caption: option<string>})
  /** A block of the site: its name, the rest of its opening line, its body, and the file of its page. */
  | Extra({name: string, info: string, body: string, file: option<string>})
