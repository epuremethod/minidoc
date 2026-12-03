// The side panel: the one place of the page where the pane of a block or
// of an image opens, beside the article, so the drawing stays in view
// while its source changes. It shows only while it holds a pane; the CSS
// decides that, in `editor.css`.
//
// The panel starts at the right of the window. Its grip moves it, its
// left edge changes its width, and a double click on the grip puts it back
// at the right. The page keeps its place and its width for the site, as
// `Editing` keeps the pen, so the next pane opens there. A narrow window
// shows it at the bottom, at full width, with no grip. While the page is
// read, not edited, the panel hides, with whatever it holds.

/** Where the panel is: its left and top, or None at the right; and its width. */
type place = {x: option<float>, y: option<float>, width: float}

/** 28rem, at the browser's default size. */
let wide = 448.
let narrowest = 256.

let start = {x: None, y: None, width: wide}

/** The key of the site's place: the address of its folder, as several sites share one origin behind maia. */
let key = ref("minidoc.pane")

let parse: string => Nullable.t<place> = %raw(`(text) => {
  try {
    const { x, y, width } = JSON.parse(text)
    const number = (n) => typeof n === "number" && isFinite(n)
    if (!number(width)) return null
    return { x: number(x) ? x : undefined, y: number(y) ? y : undefined, width }
  } catch { return null }
}`)
let print: place => string = %raw(`(place) => JSON.stringify(place)`)

type rect = {left: float, top: float, width: float}
@send external rectOf: Dom.element => rect = "getBoundingClientRect"
@val @scope("window") external innerWidth: float = "innerWidth"
@val @scope("window") external innerHeight: float = "innerHeight"

/** The pointer stays with the grip or the edge until it is released, wherever it goes. */
let capture: ReactEvent.Pointer.t => unit = %raw(`(event) => event.currentTarget.setPointerCapture(event.pointerId)`)

/** Where the panel goes: in the element that sets the theme, so the panel takes its variables. */
let home: unit => Dom.element = %raw(`() => {
  const themed = document.querySelector("[data-blocks-theme]")
  return themed && themed !== document.documentElement ? themed : document.body
}`)

let clamp = (value, ~low, ~high) => Math.max(low, Math.min(value, high))

/** What a drag started from: the pointer, the panel's box, and whether it moves the panel or its left edge. */
type drag = {px: float, py: float, box: rect, edge: bool}

/** The panel at `place`, after the pointer moved by `dx` and `dy` since `drag` started. The grip stays in the window. */
let dragged = (drag: drag, place: place, ~dx: float, ~dy: float) =>
  if drag.edge {
    let width = clamp(drag.box.width -. dx, ~low=narrowest, ~high=Math.max(narrowest, innerWidth -. 16.))
    // A panel at the right widens to the left by itself; a moved one keeps its right side.
    let x = place.x->Option.map(_ => drag.box.left +. drag.box.width -. width)
    {...place, x, width}
  } else {
    {
      ...place,
      x: Some(clamp(drag.box.left +. dx, ~low=0., ~high=Math.max(0., innerWidth -. 48.))),
      y: Some(clamp(drag.box.top +. dy, ~low=0., ~high=Math.max(0., innerHeight -. 32.))),
    }
  }

let px = (n: float) => Float.toString(n) ++ "px"

@react.component
let make = (~root: string, ~onSlot: Dom.element => unit) => {
  TiliaReact.useTilia()
  let (target, setTarget) = React.useState(() => None)
  let (place, setPlace) = React.useState(() => start)
  let panel = React.useRef(Nullable.null)
  let slot = React.useRef(Nullable.null)
  let drag = React.useRef(None)
  // Drawn once the page has hydrated: the server and the hydration draw nothing.
  React.useEffect0(() => {
    key := "minidoc.pane:" ++ Editing.folderOf(root)
    Editing.stored(key.contents)
    ->Nullable.toOption
    ->Option.flatMap(text => parse(text)->Nullable.toOption)
    ->Option.forEach(stored => setPlace(_ => stored))
    setTarget(_ => Some(home()))
    None
  })
  React.useEffect1(() => {
    slot.current->Nullable.toOption->Option.forEach(onSlot)
    None
  }, [target])
  let keep = place => {
    setPlace(_ => place)
    Editing.store(key.contents, print(place))
  }
  let starts = (~edge, event) =>
    panel.current
    ->Nullable.toOption
    ->Option.forEach(element => {
      event->ReactEvent.Pointer.preventDefault
      capture(event)
      drag.current = Some({
        px: event->ReactEvent.Pointer.clientX->Int.toFloat,
        py: event->ReactEvent.Pointer.clientY->Int.toFloat,
        box: rectOf(element),
        edge,
      })
    })
  let moves = event =>
    drag.current->Option.forEach(drag => {
      let dx = event->ReactEvent.Pointer.clientX->Int.toFloat -. drag.px
      let dy = event->ReactEvent.Pointer.clientY->Int.toFloat -. drag.py
      setPlace(place => dragged(drag, place, ~dx, ~dy))
    })
  let ends = _ =>
    if drag.current != None {
      drag.current = None
      Editing.store(key.contents, print(place))
    }
  let style: ReactDOM.Style.t = switch place {
  | {x: Some(x), y} => {left: px(x), top: px(y->Option.getOr(16.)), right: "auto", width: px(place.width)}
  | {x: None} => {width: px(place.width)}
  }
  switch target {
  | None => React.null
  | Some(target) =>
    ReactDOM.createPortal(
      <aside className="side-pane" hidden={!Editing.state.on} ariaLabel="Source" ref={ReactDOM.Ref.domRef(panel)} style>
        <div
          className="side-pane__grip"
          title="Move the panel. A double click puts it back at the right."
          onPointerDown={starts(~edge=false, ...)}
          onPointerMove=moves
          onPointerUp=ends
          onPointerCancel=ends
          onDoubleClick={_ => keep({...start, width: place.width})}
        />
        <div
          className="side-pane__edge"
          title="Change the width of the panel"
          onPointerDown={starts(~edge=true, ...)}
          onPointerMove=moves
          onPointerUp=ends
          onPointerCancel=ends
        />
        <div className="side-pane__slot" ref={ReactDOM.Ref.domRef(slot)} />
      </aside>,
      target,
    )
  }
}
