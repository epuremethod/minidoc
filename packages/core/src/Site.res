// A folder of markdown files, as minidoc reads it: each `.md` file is a
// page, in the order of the file names, unless a page names it as a section
// in `sections` of its frontmatter. Nothing here reads a disk: a folder is
// its file names and their texts, so the scenarios run in memory.

type file = {version: int, text: string}

/** A file that a page names as a section: it is drawn in the page, and is no page of its own. */
type section = {
  /** The markdown file, as the folder names it. */
  file: string,
  /** Its file name without the number and `.md`: the id of its element in the page. */
  slug: string,
  /** The text of the heading its text opens with, else `title` of its frontmatter, else its slug. */
  title: string,
  /** Whether its text opens with a heading: that heading is the section's own. */
  headed: bool,
  /** `nav` of its frontmatter: a short label. */
  nav?: string,
  /** Its frontmatter, as YAML reads it. */
  front: dict<JSON.t>,
}

type page = {
  /** The markdown file, as the folder names it. */
  file: string,
  /** The HTML file the page is written to. */
  href: string,
  /** The text of the file's first heading, or the file's name. */
  title: string,
  /** `nav` of its frontmatter: its name in the menu. */
  nav?: string,
  /** Its frontmatter, as YAML reads it. */
  front: dict<JSON.t>,
  /** The files that `sections` of its frontmatter names, in order. */
  sections: array<section>,
}

type t = {
  files: dict<file>,
  /** The pages, which the sync sets again when a page or a section changes. */
  mutable pages: array<page>,
  /** The images of the `images/` folder, by their path, in order. */
  mutable images: array<string>,
  /** The version of each image that changed on disk since `dev` started: a page draws it again. */
  versions: dict<int>,
  /** The texts of the files that a block or a component reads, such as a changelog, by their path from the folder; outside it too. */
  reads: dict<string>,
}

/** The template's file in the folder. */
let templateFile = "index.html"

/** The folder's changes to the default template's style, loaded after it. */
let stylesFile = "styles.css"

/** A markdown file at any depth, outside `node_modules` and any folder or file whose name starts with a dot. */
let isMarkdown = (name: string) =>
  name->String.endsWith(".md") &&
  name->String.split("/")->Array.every(part => part != "" && part != "node_modules" && !(part->String.startsWith(".")))

/** The folder of the images. */
let imagesFolder = "images/"

/** An image of the `images/` folder, by its path: one level down, with an image's extension. */
let isImage = (path: string) =>
  path->String.startsWith(imagesFolder) &&
  !(path->String.slice(~start=String.length(imagesFolder))->String.includes("/")) &&
  RegExp.test(/\.(png|jpe?g|gif|webp|svg|avif)$/i, path)

/** The folder of the site's own components. */
let componentsFolder = "components/"

/** Whether `path` is a file of `components/`, one level down. */
let inComponents = (path: string) =>
  path->String.startsWith(componentsFolder) &&
  !(path->String.slice(~start=String.length(componentsFolder))->String.includes("/"))

/** A block of the site: a `.block.js` file of `components/`, one level down. `phones.block.js` draws `::: phones`. */
let isBlock = (path: string) => inComponents(path) && RegExp.test(/\.block\.js$/, path)

/** A component of the site: a `.jsx` or `.js` file of `components/`, one level down, that is not a block. */
let isComponent = (path: string) => inComponents(path) && RegExp.test(/\.(jsx|js)$/, path) && !isBlock(path)

/** The code of the site: a component or a block. A change of one builds them again. */
let isCode = (path: string) => isComponent(path) || isBlock(path)

let stem = (name: string) => name->String.slice(~start=0, ~end=-3)

let heading = /^#{1,6}[ \t]+(.+?)[ \t]*#*[ \t]*$/

/** The text of the first heading outside a fence, or none. */
let headingOf = (text: string): option<string> => {
  let fenced = ref(false)
  text
  ->String.split("\n")
  ->Array.findMap(line =>
    if RegExp.test(/^(`{3,}|~{3,})/, line) {
      fenced := !fenced.contents
      None
    } else if fenced.contents {
      None
    } else {
      RegExp.exec(heading, line)->Option.flatMap(found =>
        found->RegExp.Result.matches->Array.get(0)->Option.flatMap(x => x)
      )
    }
  )
}

/** A file's name without its folders and `.md`. */
let base = (name: string) => stem(name->String.split("/")->Array.at(-1)->Option.getOr(name))

/** The frontmatter of a text with its fences, and the text after it. */
let split = (text: string): (string, string) =>
  switch RegExp.exec(Text.Frontmatter.fenced, text) {
  | Some(found) =>
    let front = found->RegExp.Result.fullMatch
    (front, text->String.slice(~start=String.length(front)))
  | None => ("", text)
  }

/** The frontmatter of a text, as YAML reads it: empty when it has none, or when it does not read. */
let frontOf = (text: string): dict<JSON.t> => {
  let (front, _) = split(text)
  Text.Frontmatter.read(front, Editor.Yaml.encoder)->Option.getOr(Dict.make())
}

/** A value that shows as one text: a text, a number, a yes or no. A list or a map shows nothing. */
let scalar = (value: JSON.t): option<string> =>
  switch value {
  | String(text) => Some(text)
  | Number(number) => Some(Float.toString(number))
  | Boolean(yes) => Some(yes ? "true" : "false")
  | _ => None
  }

let navOf = (front: dict<JSON.t>) => front->Dict.get("nav")->Option.flatMap(scalar)

/** The heading a text opens with after its frontmatter, or none: a heading further down is no title. */
let openingOf = (text: string) => {
  let (_, body) = split(text)
  body
  ->String.split("\n")
  ->Array.find(line => line->String.trim != "")
  ->Option.flatMap(line => headingOf(line))
}

/** The title of a text: its first heading after the frontmatter, or none. */
let titleOf = (text: string) => {
  let (_, body) = split(text)
  headingOf(body)
}

/** The globs of `sections` in a frontmatter: one, or a list. */
let globsOf = (front: dict<JSON.t>): array<string> =>
  switch front->Dict.get("sections") {
  | Some(String(glob)) => [glob]
  | Some(Array(globs)) =>
    globs->Array.filterMap(glob =>
      switch glob {
      | String(glob) => Some(glob)
      | _ => None
      }
    )
  | _ => []
  }

/** A glob as a pattern: a path from the folder, with `*` for any text in one folder. */
let pattern = (glob: string) =>
  RegExp.fromString(
    "^" ++
    glob
    ->String.replaceRegExp(/^\.\//, "")
    ->String.replaceRegExp(/[.+?^${}()|[\]\\]/g, "\\$&")
    ->String.replaceAll("*", "[^/]*") ++ "$",
  )

/** A section's slug: its file name without its folders, its number and `.md`. */
let slugOf = (name: string) => {
  let whole = base(name)
  let slug = whole->String.replaceRegExp(/^\d+[-_. ]*/, "")
  slug == "" ? whole : slug
}

/**
 The HTML file a page is written to: its file name without its number,
 as a section's slug, in its folder. `guide/02-model.md` is
 `guide/model.html`, and `2026.md` keeps its number.
*/
let hrefOf = (name: string) => {
  let folder = name->String.split("/")->Array.slice(~start=0, ~end=-1)
  folder->Array.concat([slugOf(name) ++ ".html"])->Array.join("/")
}

/** `to_` as a link from the page `from`: `../a.html` from `notes/today.html`. */
let relative = (~from: string, to_: string) => {
  let folder = from->String.split("/")->Array.slice(~start=0, ~end=-1)
  let parts = to_->String.split("/")
  let rec shared = at =>
    at < Array.length(folder) && at < Array.length(parts) - 1 && folder->Array.get(at) == parts->Array.get(at)
      ? shared(at + 1)
      : at
  let common = shared(0)
  "../"->String.repeat(Array.length(folder) - common) ++ parts->Array.slice(~start=common)->Array.join("/")
}

/** The way from a page to the folder: nothing for a page of the folder, `../` for a page one folder down. */
let rootOf = (href: string) => "../"->String.repeat(href->String.split("/")->Array.length - 1)

/**
 The order of the files: `index.md` first in its folder, the home page,
 and the other files in the order of their names. A digit sorts before a
 letter, so a numbered page would otherwise come before the home.
*/
let byName = (a: string, b: string) => {
  let key = name => name == "index.md" || name->String.endsWith("/index.md")
    ? name->String.slice(~start=0, ~end=String.length(name) - String.length("index.md")) ++ "\u0000"
    : name
  String.compare(key(a), key(b))
}

/**
 The pages of a folder's markdown files, by name with their text, in the
 order of `byName`. A file that a page names in `sections` is a section
 of that page, and no page. A file that two pages name is refused.
*/
let pagesOf = (texts: dict<string>): result<array<page>, string> => {
  let names = texts->Dict.keysToArray->Array.filter(isMarkdown)->Array.toSorted(byName)
  let fronts = names->Array.map(name => (name, frontOf(texts->Dict.getUnsafe(name))))->Dict.fromArray
  // The files a file names: those of each glob in the order of their names, the globs in turn, each file once.
  let named = name =>
    globsOf(fronts->Dict.getUnsafe(name))->Array.reduce([], (found, glob) => {
      let matches = pattern(glob)
      found->Array.concat(
        names->Array.filter(other => other != name && RegExp.test(matches, other) && !(found->Array.includes(other))),
      )
    })
  let naming = names->Array.filter(name => named(name)->Array.length > 0)
  let taken = Set.fromArray(naming->Array.flatMap(named))
  // A file that names sections and is itself a section names none.
  let heads = naming->Array.filter(name => !(taken->Set.has(name)))
  let owner = Dict.make()
  let shared = ref(None)
  heads->Array.forEach(head =>
    named(head)->Array.forEach(file =>
      switch owner->Dict.get(file) {
      | Some(first) =>
        if shared.contents == None {
          shared := Some(`${file} is a section of ${first} and of ${head}`)
        }
      | None => owner->Dict.set(file, head)
      }
    )
  )
  // Two pages with one address: a page's address is a link that other sites keep, so it never takes `-1`.
  let pages = names->Array.filter(name => !(owner->Dict.has(name)))
  let written = Dict.make()
  pages->Array.forEach(name => {
    let href = hrefOf(name)
    switch written->Dict.get(href) {
    | Some(first) if shared.contents == None => shared := Some(`${first} and ${name} are both the page ${href}`)
    | Some(_) => ()
    | None => written->Dict.set(href, name)
    }
  })
  switch shared.contents {
  | Some(message) => Error(message)
  | None =>
    Ok(
      pages
      ->Array.map(name => {
        let front = fronts->Dict.getUnsafe(name)
        let slugs = Dict.make()
        let sections = !(heads->Array.includes(name))
          ? []
          : named(name)->Array.map(file => {
              let front = fronts->Dict.getUnsafe(file)
              let slug = slugOf(file)
              // Two files of one page with one slug: `-1` after the second.
              let slug = switch slugs->Dict.get(slug) {
              | None =>
                slugs->Dict.set(slug, 0)
                slug
              | Some(count) =>
                slugs->Dict.set(slug, count + 1)
                `${slug}-${Int.toString(count + 1)}`
              }
              let opening = openingOf(texts->Dict.getUnsafe(file))
              {
                file,
                slug,
                // A section whose text opens with no heading: `title` of its frontmatter, else its slug.
                title: opening
                ->Option.orElse(front->Dict.get("title")->Option.flatMap(scalar))
                ->Option.getOr(slug),
                headed: opening->Option.isSome,
                nav: ?navOf(front),
                front,
              }
            })
        {
          file: name,
          href: hrefOf(name),
          title: titleOf(texts->Dict.getUnsafe(name))->Option.getOr(base(name)),
          nav: ?navOf(front),
          front,
          sections,
        }
      }),
    )
  }
}

/**
 `path` from the folder, as the file `from` names it: `notes/a.md` names
 `../CHANGELOG.md`, which is `CHANGELOG.md`. A path that leaves the folder
 starts with `../`.
*/
let resolve = (~from: string, path: string) =>
  from
  ->String.split("/")
  ->Array.slice(~start=0, ~end=-1)
  ->Array.concat(path->String.split("/"))
  ->Array.reduce([], (done, part) =>
    switch part {
    | "" | "." => done
    | ".." =>
      switch done->Array.at(-1) {
      | Some(last) if last != ".." => done->Array.slice(~start=0, ~end=-1)
      | _ => done->Array.concat([".."])
      }
    | part => done->Array.concat([part])
    }
  )
  ->Array.join("/")

/**
 `path` with each `{{key}}` in it replaced by the value of that key of
 `front`: none when a key has no value, or an empty one.
*/
let fill: (string, dict<JSON.t>) => option<string> = %raw(`(path, front) => {
  let missing = false
  const filled = path.replace(/\{\{\s*([^{}\s]+)\s*\}\}/g, (_, key) => {
    const value = front[key]
    if ((typeof value === "string" && value !== "") || typeof value === "number") return String(value)
    missing = true
    return ""
  })
  return missing ? undefined : filled
}`)

/** The blocks that read a file: a changelog, and its last release. */
let reading = ["changelog", "release"]

/** The files that the blocks of a markdown file read, by their path from the folder. */
let readsIn = (~file: string, text: string): array<string> => {
  let fenced = ref(false)
  text
  ->String.split("\n")
  ->Array.filterMap(line =>
    if RegExp.test(/^(`{3,}|~{3,})/, line) {
      fenced := !fenced.contents
      None
    } else if fenced.contents {
      None
    } else {
      RegExp.exec(/^:{3,}[ \t]*(\S+)[ \t]+(\S+)[ \t]*$/, line)->Option.flatMap(found => {
        let part = index => found->RegExp.Result.matches->Array.get(index)->Option.flatMap(x => x)->Option.getOr("")
        reading->Array.includes(part(0)) ? Some(resolve(~from=file, part(1))) : None
      })
    }
  )
}

/** A file that the folder holds for a block to read: neither a page, nor an image, nor a component, nor the template, nor its styles. */
let isRead = (name: string) =>
  !isMarkdown(name) && !isImage(name) && !isCode(name) && name != templateFile && name != stylesFile

/** The texts of the files a block reads, of a folder. */
let readsOf = (folder: dict<string>) => folder->Dict.toArray->Array.filter(((name, _)) => isRead(name))->Dict.fromArray

/** The text of a file that a block reads, by its path from the folder: a markdown file of the folder, or another file. */
let lookup = (site: t, path: string) =>
  switch site.files->Dict.get(path) {
  | Some(file) => Some(file.text)
  | None => site.reads->Dict.get(path)
  }

/**
 Who hears each path that a block asks to read, while the server draws a
 page: minidoc cannot read in the text which files a block of the site
 reads, so the server learns them as it draws.
*/
let asking: ref<option<string => unit>> = ref(None)

/** The most rounds of new files that minidoc reads for the blocks, before it stops. */
let rounds = 10

/**
 Draws with `draw` until no block asks for a new file. After each draw,
 `learn` reads the asked paths that `fresh` keeps, and `draw` runs again
 with them: a block may read a file whose path another file gives.
*/
let learning = async (
  draw: unit => 'drawn,
  ~fresh: string => bool,
  ~learn: array<string> => promise<unit>,
): 'drawn => {
  let heard = () => {
    let asked = Set.make()
    asking := Some(path => asked->Set.add(path))
    let drawn = try draw() catch {
    | error =>
      asking := None
      throw(error)
    }
    asking := None
    (drawn, asked->Set.values->Array.fromIterator->Array.filter(fresh))
  }
  let rec round = async count => {
    let (drawn, paths) = heard()
    if paths->Array.length == 0 {
      drawn
    } else if count == rounds {
      JsError.throwWithMessage(
        `the blocks still ask for new files after ${rounds->Int.toString} rounds, such as ${paths->Array.getUnsafe(0)}`,
      )
    } else {
      await learn(paths)
      await round(count + 1)
    }
  }
  await round(0)
}

/** The blocks' `read` for the file `from`: a path relative to it. */
let reader = (site: t, ~from: string) => (path: string, _: MinidocBlocks.Blocks.rendered) => {
  let resolved = resolve(~from, path)
  asking.contents->Option.forEach(hear => hear(resolved))
  lookup(site, resolved)
}

/** The images of a folder, in order. */
let imagesOf = (folder: dict<string>) => folder->Dict.keysToArray->Array.filter(isImage)->Array.toSorted(String.compare)

/** The site of a folder: its markdown files, each at version 1, its pages, and its images. */
let read = (folder: dict<string>): result<t, string> => {
  let names = folder->Dict.keysToArray->Array.filter(isMarkdown)->Array.toSorted(String.compare)
  if names->Array.length == 0 {
    Error("the folder holds no markdown file")
  } else {
    pagesOf(folder)->Result.map(pages => {
      files: names
      ->Array.map(name => (name, {version: 1, text: folder->Dict.getUnsafe(name)}))
      ->Dict.fromArray,
      pages,
      images: imagesOf(folder),
      versions: Dict.make(),
      reads: readsOf(folder),
    })
  }
}

/** The page written to `href`, if the site has one. */
let pageAt = (site: t, href: string) => site.pages->Array.find(page => page.href == href)
