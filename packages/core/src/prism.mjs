// Prism's core and the grammars minidoc colours, in Node and in the page.
// Not `prismjs` itself: it also loads plugins that change the page when
// they find a `document`. Each grammar registers itself on the global Prism,
// after those it extends.
import "./prism-manual.mjs";
import Prism from "prismjs/components/prism-core.js";
import "prismjs/components/prism-markup.js";
import "prismjs/components/prism-css.js";
import "prismjs/components/prism-clike.js";
import "prismjs/components/prism-javascript.js";
import "prismjs/components/prism-typescript.js";
import "prismjs/components/prism-jsx.js";
import "prismjs/components/prism-json.js";
import "prismjs/components/prism-yaml.js";
import "prismjs/components/prism-bash.js";
import "prismjs/components/prism-markdown.js";
import "prismjs/components/prism-rescript.js";
import "prismjs/components/prism-gherkin.js";

export default Prism;
