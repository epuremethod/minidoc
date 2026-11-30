// Whether the page is being edited or read: one value for the page, which
// each file of the article reads, and the `editing` component writes. The
// server and the hydration draw with editing off; each file turns its
// editor on once it has hydrated, when `on` holds. The page keeps the
// choice for the site in the browser, so the next page opens as the last
// one was left. A browser with no storage starts on.

type t = {mutable on: bool}

let state: t = Tilia.tilia({on: true})

/** The key of the site's choice: the address of its folder, as several sites share one origin behind maia. */
let key = ref("minidoc.editing")

let stored: string => Nullable.t<string> = %raw(`(key) => { try { return localStorage.getItem(key) } catch { return null } }`)
let store: (string, string) => unit = %raw(`(key, value) => { try { localStorage.setItem(key, value) } catch {} }`)
let folderOf: string => string = %raw(`(root) => new URL(root || "./", location.href).pathname`)

/** Reads the site's choice: the page at `root` from the site's folder. */
let start = (~root: string) => {
  key := "minidoc.editing:" ++ folderOf(root)
  state.on = stored(key.contents) != Nullable.make("off")
}

let set = (on: bool) => {
  state.on = on
  store(key.contents, on ? "on" : "off")
}

/** The name of the component that toggles editing. */
let name = "editing"

/** The pen, drawn in the button's colour. */
let pen =
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    ariaHidden=true>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>

/** The toggle: a pen, pressed while the page is edited. It shows once it has hydrated, so the server draws nothing. */
let make: Part.component = _ => {
  TiliaReact.useTilia()
  let (mounted, setMounted) = React.useState(() => false)
  React.useEffect0(() => {
    setMounted(_ => true)
    None
  })
  mounted
    ? <button
        type_="button"
        className="editing__toggle"
        title="Edit the page"
        ariaLabel="Edit the page"
        ariaPressed={state.on ? #"true" : #"false"}
        onClick={_ => set(!state.on)}>
        {pen}
      </button>
    : React.null
}
