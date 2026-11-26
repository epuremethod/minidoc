// The plates of a blocks section: a fixture of @minidoc/blocks, named by
// `fixture` in the section's frontmatter, drawn as one plate per
// scenario. minidoc reads the fixture for the element's `data-file`. A
// plate has three columns: the markdown an author writes, the nodes the
// reader gives, and the page a reader sees. The page is a frame drawn as
// a screenshot, with fixed text above and below the block. The package
// does every step; this file only lays the three out.
//
// A scenario that expects an error is drawn after the others, under its own
// subtitle, so a reader sees a refusal as part of the contract and not as a
// broken page.
//
// A scenario's `files` are the files a block reads, such as a changelog's:
// the plate shows each under the markdown.
//
// The fixture's `after` is the nodes a scenario expects. When the reader
// gives other nodes, the plate says so and shows the expected ones under
// them.

import { parse } from "yaml";
import { read, render, write } from "@minidoc/blocks/src/index.js";



const escape = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

const slug = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// The text around every block, the same on every plate: a title and a
// paragraph above it, a paragraph under it. Lorem ipsum, so that it reads
// as a page and never as part of the example.
const above = `<h3 class="shot__title">Lorem ipsum</h3>
<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>`;
const below = `<p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>`;

function shot(inside) {
  return `<div class="shot" data-blocks-theme="soft"><div class="shot__bar" aria-hidden="true"><i></i><i></i><i></i><span class="shot__address">example.com/lorem-ipsum</span></div><div class="shot__page">
${above}
${inside}
${below}
</div></div>`;
}

function attempt(fn) {
  try {
    return { value: fn() };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

function plate(feature, example) {
  // The files a block reads, such as a changelog's, by the path the page names.
  const files = example.files ?? {};
  const options = { read: (path) => files[path], ...(example.options ?? {}) };
  const before = String(example.before);
  const nodes = attempt(() => read(before, options));
  const given = nodes.error ?? write(nodes.value);
  const expected = example.error ?? String(example.after ?? "");
  const differs = example.error === undefined ? given.trimEnd() !== expected.trimEnd() : !given.includes(expected);
  const page =
    nodes.error === undefined
      ? shot(render(nodes.value, options))
      : `<div class="shot shot--failed"><p class="shot__failure">The build stops here.</p><pre class="shot__error">${escape(nodes.error)}</pre></div>`;
  return `<figure class="plate${differs ? " plate--differs" : ""}" id="${slug(feature)}-${slug(example.scenario)}">
<figcaption class="plate__head"><span class="plate__number"></span><span class="plate__title">${escape(example.scenario)}</span>${
    differs ? `<span class="plate__flag">Differs from the fixture</span>` : ""
  }</figcaption>
<div class="plate__grid">
<div class="plate__side plate__side--markdown"><p class="plate__label">Markdown</p><pre class="plate__source">${escape(before)}</pre>${Object.entries(
    files,
  )
    .map(([path, text]) => `<p class="plate__label plate__label--file">${escape(path)}</p><pre class="plate__source">${escape(text)}</pre>`)
    .join("")}</div>
<div class="plate__side plate__side--nodes"><p class="plate__label">${nodes.error === undefined ? "Nodes" : "Error"}</p><pre class="plate__source">${escape(given)}</pre>${
    differs ? `<p class="plate__label plate__label--expected">The fixture expects</p><pre class="plate__source">${escape(expected)}</pre>` : ""
  }</div>
<div class="plate__side plate__side--page"><p class="plate__label">Page</p>${page}</div>
</div>
</figure>`;
}

function plates(fixture, text) {
  const data = parse(text);
  if (data.background?.given !== "a document") {
    throw new Error(`plates: ${fixture} is not a reader fixture (its given is "${data.background?.given}")`);
  }
  const draw = (examples) => examples.map((example) => plate(data.feature, example)).join("\n");
  const drawn = data.examples.filter((example) => example.error === undefined);
  const refused = data.examples.filter((example) => example.error !== undefined);
  const errors =
    refused.length === 0
      ? ""
      : `\n<h3 class="plates__subtitle">Errors</h3>
<p class="plates__lead">Each of these stops the build, and the message names the line in the page.</p>
${draw(refused)}`;
  return `${draw(drawn)}${errors}`;
}

export default function Plates({ section, file }) {
  if (!file) return null;
  return <div dangerouslySetInnerHTML={{ __html: plates(section.front.fixture, file.text) }} />;
}
