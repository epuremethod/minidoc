// Where a link leads. A link to a slug leads to its heading on this page.
// The editor draws a heading with its block's id, so the page finds the
// heading by its slug in the headings. A link to another page of the site
// opens it in this tab, once the page has saved its edits. A link to
// another site opens in a new tab.

/** The headings of the page, which the client gives once it has its outline. */
let headings: ref<unit => array<Outline.heading>> = ref(() => [])

/** Scrolls to the heading of `slug`. False when the page has no such heading. */
let go: (unit => array<Outline.heading>, string, bool) => bool = %raw(`(headings, slug, smooth) => {
  const heading = headings().find((one) => one.slug === slug)
  const element = heading && document.getElementById("block-" + heading.block)
  if (!element) return false
  element.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" })
  return true
}`)

let leads: ((unit => array<Outline.heading>, string, bool) => bool, unit => array<Outline.heading>, unit => promise<unit>, string) => unit = %raw(`(go, headings, flush, href) => {
  const url = new URL(href, location.href)
  const here = new URL(location.href)
  const samePage = url.origin === here.origin && url.pathname === here.pathname && url.search === here.search
  if (samePage && url.hash) {
    const slug = decodeURIComponent(url.hash.slice(1))
    if (go(headings, slug, true)) history.pushState(null, "", "#" + slug)
    else location.hash = url.hash
  } else if (url.origin === here.origin) {
    flush().finally(() => location.assign(url.href))
  } else {
    window.open(url.href, "_blank", "noopener")
  }
}`)

/** Opens `href`, as Open on a link's card asks: the editor's `onFollow`. */
let link = (channel: option<Channel.t>, href: string) =>
  leads(
    go,
    headings.contents,
    () => channel->Option.mapOr(Promise.resolve(), Channel.flush),
    href,
  )
