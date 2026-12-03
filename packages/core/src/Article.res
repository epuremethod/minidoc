// One file of the page, its head or a section, as the editor's view. It is
// drawn with editing off, on the server and at hydration, so the two give
// the same HTML; editing turns on once the page has hydrated.
//
// Each file is the editor's engine for one markdown text: it keeps the
// bytes of each block nobody edited and of the frontmatter, saves 300 ms
// after the last key, and merges a file that lands with what the person
// typed. minidoc adds the sync: each save names its file and the version
// it starts from, and a file from the server lands in the engine.
//
// A block that the editor does not read itself, such as a quote or a
// `:::` drawing, is an atom of the editor's markdown format, drawn by the
// blocks, as live draws it.

module View = Editor.View
module Markdown = Editor.Markdown
module Rule = Editor.Rule
module Live = MinidocLive.Live

/** What the site knows of its text: the blocks' options with its own callouts, and minidoc's blocks as the editor takes them. */
type kit = {
  options: MinidocBlocks.Blocks.options,
  blocks: Editor.Blocks.t,
  /** Colours a code block, and marks the two blocks of a pair. One function for the page: a new one draws every code block again. */
  highlight: View.highlight,
}

/** A block of the site, `components/<name>.block.js`: its HTML from the rest of its opening line, its body, and `read`. */
type block = (string, string, MinidocBlocks.Blocks.tools) => string

/** The kit of a site whose template names `callouts`, by name with their label, the code `pairs`, and the site's own `blocks`, by name. */
let kitOf = (callouts: dict<string>, ~pairs: array<Colours.pair>=[], ~blocks: dict<block>=Dict.make()): kit => {
  let extra: array<MinidocBlocks.Blocks.extra> =
    blocks->Dict.toArray->Array.map(((name, render)) => ({name, render}: MinidocBlocks.Blocks.extra))
  let options: MinidocBlocks.Blocks.options = {callouts, extra}
  {
    options,
    blocks: MinidocLive.Blocks.make(options),
    highlight: (~language, ~code, ~before, ~after) => Colours.draw(pairs, ~language, ~code, ~before, ~after),
  }
}

/** The kit of a folder with no callout of its own. */
let plain = kitOf(Dict.make())

/** A file's markdown, read as the editor reads it. */
let read = (kit: kit, text: string) => Text.Page.read(text, ~blocks=[Editor.Blocks.core(kit.blocks)])

/** A block of minidoc, a plan too, drawn by the blocks with `options`; an image, drawn by minidoc. */
let rules = (options: MinidocBlocks.Blocks.options, host: Picture.host) => {
  let drawn = Rule.make({
    data: {
      parse: value =>
        switch value {
        | String(markdown) => Ok(Live.read(markdown, options))
        | _ => Error("A block is its markdown")
        },
      encode: value => JSON.String(value.source),
    },
    view: {
      render: ({value}: Rule.shown<Live.value>) =>
        <div className="edit-block">
          <Live.Drawing value options />
        </div>,
      // The block's source, in the page's side panel. One pane for each
      // block: another block selected opens its own source, not a draft.
      pane: ({atom, value, onChange}: Rule.paned<Live.value>) =>
        <Live.Pane
          key=atom.id
          value
          options
          autoFocus=true
          readOnly={onChange->Option.isNone}
          onChange={source =>
            onChange->Option.forEach(onChange => onChange({value: Live.read(source, options)}))}
        />,
    },
  })
  Dict.fromArray([
    (Text.Page.imageFormat, Picture.rule(host)),
    (MinidocLive.Blocks.blockFormat, drawn),
    (MinidocLive.Blocks.planFormat, drawn),
  ])
}

type timer
@val external later: (unit => unit, int) => timer = "setTimeout"

/** A message of the sync, as the page reads it. */
type heard = {
  saved?: string,
  file?: string,
  stale?: string,
  version?: int,
  text?: string,
  stored?: string,
  @as("as") as_?: string,
  refused?: string,
  reason?: string,
  images?: array<string>,
}

// ── A pasted image ──────────────────────────────────────────────────────

let isImageFile: Editor.Browser.file => bool = %raw(`(file) => /^image\//.test(file.type || "")`)
let extensionOf: Editor.Browser.file => string = %raw(`(file) => {
  const type = (file.type || "").replace(/^image\//, "")
  return { jpeg: "jpg", "svg+xml": "svg" }[type] || type || "png"
}`)
let copyOf: Editor.Browser.file => string = %raw(`(file) => URL.createObjectURL(file)`)
let bytesOf: Editor.Browser.file => promise<string> = %raw(`(file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ""))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })`)

/** The name of the next image pasted into the file `path`: `images/notes-1.png`. */
let nameFor = (host: Picture.host, ~path: string, ~extension: string) => {
  let stem = Site.base(path)
  let rec next = number => {
    let name = `${Site.imagesFolder}${stem}-${Int.toString(number)}.${extension}`
    host.site.images->Array.includes(name) || host.uploads->Dict.has(name) ? next(number + 1) : name
  }
  next(1)
}
external heard: JSON.t => heard = "%identity"

/** The engine's options: minidoc's blocks, and the rules that draw them. */
let engineOptions = ({blocks}: kit, drawn): Markdown.options => {blocks: [blocks, {rules: drawn}]}

/** The name of the element that marks the place of a file's frontmatter drawer in the template. */
let drawerPlace = "frontmatter"

let selectPlace: option<string> => Nullable.t<Dom.element> = %raw(`(section) => {
  const mark = '[data-component="frontmatter"]'
  if (section !== undefined) return document.getElementById(section)?.querySelector(mark) ?? null
  return [...document.querySelectorAll(mark)].find((one) => !one.closest('[data-minidoc="article"]')) ?? null
}`)
let drawerProps: bool => {..} = %raw(`(open) => ({ className: "front__drawer", "data-open": open ? "" : undefined, inert: !open })`)
@send external focus: Dom.element => unit = "focus"

/**
 The frontmatter of a file, in a drawer. A file with a frontmatter shows a
 button in its margin, at its first line; a click opens the editor's
 fields, and a second click or Escape closes them, and Escape gives the
 focus back to the button. A field changes the engine's value, which
 writes the frontmatter text and saves the file as a word does.

 The template places the drawer with `data-component="frontmatter"`: in
 a section's frame for that section, outside the article for the page's
 own file. With no such element, the drawer opens above the file's text.
 The drawer stays in the page, closed and `inert`, so it can slide open.
 Drawn once editing is on: the server and the hydration draw nothing here.
 */
module Front = {
  @react.component
  let make = (~notes: Markdown.t<'front>, ~section: option<string>=?) => {
    TiliaReact.useTilia()
    let (opened, setOpened) = React.useState(() => false)
    // The template's place for the drawer, found once the page has hydrated.
    let (place, setPlace) = React.useState(() => None)
    React.useEffect0(() => {
      setPlace(_ => selectPlace(section)->Nullable.toOption)
      None
    })
    let button = React.useRef(Nullable.null)
    let json: dict<JSON.t> = notes.json
    switch json->Dict.keysToArray {
    | [] => React.null
    | _ =>
      let drawer = ReactDOM.createElement(
        "div",
        ~props=Obj.magic(drawerProps(opened)),
        [
          <div className="front__clip">
            <div
              className="front__panel"
              onKeyDown={event =>
                if ReactEvent.Keyboard.key(event) == "Escape" {
                  setOpened(_ => false)
                  button.current->Nullable.toOption->Option.forEach(focus)
                }}>
              <Editor.FrontFields engine=notes />
            </div>
          </div>,
        ],
      )
      <div className="front">
        <button
          type_="button"
          className="front__button"
          ref={ReactDOM.Ref.domRef(button)}
          ariaExpanded=opened
          onClick={_ => setOpened(opened => !opened)}>
          {"Frontmatter"->React.string}
        </button>
        {switch place {
        | Some(place) => ReactDOM.createPortal(drawer, place)
        | None => drawer
        }}
      </div>
    }
  }
}

/**
 The file's frontmatter drawer and its text, as the page's `editing` asks:
 editing turns on once the file has hydrated, while the page is edited.
 */
module Shown = {
  @react.component
  let make = (
    ~notes: Markdown.t<'front>,
    ~mounted: bool,
    ~section: option<string>,
    ~prefix: string,
    ~paste: option<View.paste>,
    ~highlight: View.highlight,
    ~onFollow: string => unit,
    ~paneAt: option<Dom.element>,
  ) => {
    TiliaReact.useTilia()
    let editable = mounted && Editing.state.on
    <>
      {editable ? <Front notes ?section /> : React.null}
      <View state=notes.state storage=notes.storage editable prefix ?paste highlight onFollow ?paneAt />
    </>
  }
}

/** What the page holds of the sync. */
type held = {
  mutable version: int,
  /** The text the server holds. */
  mutable written: string,
  /** A save sent and not answered yet: its text. */
  mutable sending: option<string>,
  /** Sends the engine's text, once the channel is open. */
  mutable save: unit => unit,
}

@react.component
let make = (
  ~site: Site.t,
  ~kit: kit,
  // The way from the page to the folder.
  ~root: string="",
  ~path: string,
  // What goes before each block's id: the head has none, a section its own.
  ~prefix: string="",
  // The slug of the section this file is: its frame holds its drawer's place. None for the page's own file.
  ~section: option<string>=?,
  ~text: string,
  ~version: int,
  ~channel: option<Channel.t>=?,
  ~outline: option<Outline.t>=?,
  // The page's side panel, where a block's or an image's pane opens.
  ~paneAt: option<Dom.element>=?,
) => {
  // The renames asked and not answered yet: their answer, by the new name.
  let renaming: dict<option<string> => unit> = React.useMemo0(() => Dict.make())
  let host: Picture.host = React.useMemo0(() => {
    Picture.site,
    root,
    uploads: Tilia.tilia(Dict.make()),
    rename: (from, to_) =>
      Promise.make((resolve, _) =>
        switch channel {
        | Some(channel) =>
          renaming->Dict.set(to_, resolve)
          channel.send({"renames": from, "as": to_}->Obj.magic)
        | None => resolve(Some("The page is not served by dev: it cannot rename a file."))
        }
      ),
  })
  let held = React.useMemo0(() => {version, written: text, sending: None, save: () => ()})
  // A block that names a file, such as a changelog, reads it from this file's folder.
  let options = React.useMemo0(() => {...kit.options, read: Site.reader(site, ~from=path)})
  let notes = React.useMemo0(() =>
    Markdown.make(~markdown=text, ~onChange=_ => held.save(), ~options=engineOptions(kit, rules(options, host)))
  )
  let state = notes.state
  let storage = notes.storage
  // A pasted image: named, drawn at once from the browser's own copy, sent
  // to `dev`, and its pane opened on its text.
  let paste: option<View.paste> = channel->Option.map(channel => file =>
    if isImageFile(file) {
      let name = nameFor(host, ~path, ~extension=extensionOf(file))
      let value = `![](${name})`
      host.uploads->Dict.set(name, copyOf(file))
      bytesOf(file)
      ->Promise.thenResolve(bytes => channel.send({"stores": name, "bytes": bytes}->Obj.magic))
      ->ignore
      later(() =>
        View.doc(state).atoms
        ->Dict.toArray
        ->Array.find(((_, atom)) => atom.value == JSON.String(value))
        ->Option.forEach(((id, _)) => state.selected = Some(id))
      , 0)->ignore
      Some(({format: Text.Page.imageFormat, value: JSON.String(value), uses: []}: View.pasted))
    } else {
      None
    }
  )
  // The file's headings, set again at each change of a heading: the
  // parts that read them draw again.
  React.useEffect0(() =>
    outline->Option.map(outline => {
      let stops = Tilia.watch(() => View.doc(state), doc => {
        let headings = Outline.raws(doc)
        if outline.files->Dict.get(path) != Some(headings) {
          outline.files->Dict.set(path, headings)
        }
      })
      () => stops()
    })
  )
  // The file's frontmatter, set again at each change of the engine's
  // value: each frame, part and `data-front` element draws it at once,
  // before the save. The file leaves the page: the server's value stays.
  React.useEffect0(() =>
    outline->Option.map(outline => {
      let json: dict<JSON.t> = notes.json
      let stops = Tilia.watch(() => json->Dict.toArray->Dict.fromArray, front => outline.fronts->Dict.set(path, front))
      () => {
        stops()
        outline.fronts->Dict.delete(path)
      }
    })
  )
  let (mounted, setMounted) = React.useState(() => false)
  React.useEffect0(() => {
    setMounted(_ => true)
    None
  })
  React.useEffect0(() =>
    channel->Option.map(channel => {
      // One save at a time, on the version the page holds.
      let save = () => {
        let text = notes.text()
        if text != held.written && held.sending == None {
          held.sending = Some(text)
          channel.send({"saves": path, "on": held.version, "text": text}->Obj.magic)
        }
      }
      held.save = save
      channel.opens(path, held.version)
      // A file that landed: the engine merges it with what the person
      // typed, and gives the merged text when it differs.
      // The base is the text the server held before: a save it refused
      // keeps its words.
      let lands = (~version, ~text) => {
        let base = held.written
        held.version = version
        held.written = text
        held.sending = None
        notes.land(text, ~base)
      }
      let unheard = channel->Channel.listen(json => {
        let message = heard(json)
        switch message {
        | {saved, version} if saved == path =>
          held.sending->Option.forEach(text => held.written = text)
          held.sending = None
          held.version = version
          save()
        | {file, version, text} if file == path => lands(~version, ~text)
        | {stale, version, text} if stale == path => lands(~version, ~text)
        // A pasted image is stored: under the name the page asked, or
        // under another when two pages asked for one name.
        | {stored, as_} =>
          if stored != as_ {
            let from = JSON.String(`![](${stored})`)
            View.act(state, storage, doc => {
              ...doc,
              atoms: doc.atoms->Dict.mapValues(atom =>
                atom.value == from ? {...atom, value: JSON.String(`![](${as_})`)} : atom
              ),
            })
          }
          host.uploads->Dict.delete(stored)
        | {refused, reason} =>
          renaming->Dict.get(refused)->Option.forEach(answer => {
            renaming->Dict.delete(refused)
            answer(Some(reason))
          })
        | {images} =>
          renaming
          ->Dict.toArray
          ->Array.filter(((name, _)) => images->Array.includes(name))
          ->Array.forEach(((name, answer)) => {
            renaming->Dict.delete(name)
            answer(None)
          })
        | _ => ()
        }
      })
      // Before a reload: save now, and wait until the server holds the
      // page's text, for three seconds at most.
      let unasked = channel->Channel.beforeReload(async () => {
        notes.flush()
        save()
        let tries = ref(0)
        while (held.sending != None || notes.text() != held.written) && tries.contents < 60 {
          tries := tries.contents + 1
          await Promise.make((resolve, _) => later(() => resolve(), 50)->ignore)
        }
      })
      // The file leaves the page: its waiting text is saved first.
      () => {
        notes.close()
        unheard()
        unasked()
      }
    })
  )
  // Open on a link's card leads as a click on the built page does.
  let onFollow = React.useMemo0(() => href => Follow.link(channel, href))
  <Shown notes mounted section prefix paste highlight=kit.highlight onFollow paneAt />
}
