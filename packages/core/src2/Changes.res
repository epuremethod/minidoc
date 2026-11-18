// A changelog that minidoc reads for the template: `release` draws the last
// release, `changelog` every entry. The element names the file in
// `data-file`, relative to `index.html`, and the blocks draw it, so the
// template and a page show it alike. The file can be outside the folder.

module Live = MinidocLive.Live

@react.component
let make = (~site: Site.t, ~name: string, ~file: string) => {
  TiliaReact.useTilia()
  let options: MinidocBlocks.Blocks.options = {read: Site.reader(site, ~from=Site.templateFile)}
  <Live.Drawing value={Live.read(`::: ${name} ${file}\n:::`, options)} options />
}
