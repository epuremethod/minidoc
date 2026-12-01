// `contents`: the page's `##` and `###` headings, each a link to its slug,
// each `###` in a list under the `##` before it. The `#` heading is the
// page's title, and is not in the contents.

let link = (heading: Part.heading) =>
  <a href={"#" ++ heading.slug}> {React.string(heading.text)} </a>

/** In a page with the editor, the script waits for the contents to hydrate: it marks no link that React has not checked. */
let start: unit => unit = %raw(`() => window.__minidocContents?.()`)

let make: Part.component = ({page}) => {
  React.useEffect0(() => {
    start()
    None
  })
  // Each `##` with the `###` that follow it.
  let groups = page.headings->Array.reduce([], (groups: array<(Part.heading, array<Part.heading>)>, heading) =>
    switch (heading.level, groups->Array.at(-1)) {
    | (2, _) => groups->Array.concat([(heading, [])])
    | (3, Some((top, under))) =>
      groups->Array.slice(~start=0, ~end=-1)->Array.concat([(top, under->Array.concat([heading]))])
    | _ => groups
    }
  )
  groups->Array.length == 0
    ? React.null
    : <ul>
        {groups
        ->Array.map(((top, under)) =>
          <li key=top.slug>
            {link(top)}
            {under->Array.length == 0
              ? React.null
              : <ul> {under->Array.map(one => <li key=one.slug> {link(one)} </li>)->React.array} </ul>}
          </li>
        )
        ->React.array}
      </ul>
}

/** The id of the script that marks the current section, in a page with a `contents`. */
let scriptId = "minidoc-contents"

/**
 The script that marks the heading on the screen: the link of the last
 heading above the top quarter of the window takes
 `aria-current="location"`, the first one at the top of the page. It runs
 at each scroll, once a frame at most. In a page with the editor, the
 `contents` component starts it once hydrated. A built page gives a heading its
 slug as its id; another page finds it by its block: in the headings the
 editor gives as it runs, else in those the page carries.
*/
let script = `(() => {
  const data = document.getElementById("minidoc-data")
  const carried = data ? JSON.parse(data.textContent).headings || [] : []
  const blockOf = (slug) => ((window.__minidocHeadings?.() ?? carried).find((h) => h.slug === slug) || {}).block
  const find = (slug) => document.getElementById(slug) || document.getElementById("block-" + blockOf(slug))
  let pending = false
  const mark = () => {
    pending = false
    const line = innerHeight / 4
    for (const contents of document.querySelectorAll('[data-component="contents"]')) {
      const links = [...contents.querySelectorAll('a[href^="#"]')]
      let current = links[0]
      for (const link of links) {
        const heading = find(decodeURIComponent(link.getAttribute("href").slice(1)))
        if (heading && heading.getBoundingClientRect().top <= line) current = link
      }
      for (const link of links)
        link === current ? link.setAttribute("aria-current", "location") : link.removeAttribute("aria-current")
    }
  }
  const later = () => {
    if (pending) return
    pending = true
    requestAnimationFrame(mark)
  }
  let started = false
  const start = () => {
    if (started) return
    started = true
    addEventListener("scroll", later, { passive: true })
    addEventListener("resize", later)
    addEventListener("load", later)
    mark()
  }
  // With the editor, React hydrates the contents first: its effect starts the marks.
  if (document.querySelector('script[src$="__minidoc/client.js"]')) window.__minidocContents = start
  else start()
})()`
