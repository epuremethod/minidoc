// The site's own code in `components/`, built by esbuild: for Node, to draw
// the pages, and for the page, with the client. A component is a `.jsx`
// file, named after its file. A block is a `.block.js` file:
// `phones.block.js` draws `::: phones`. The folder needs no `node_modules`:
// `react` and `@minidoc/*` come from minidoc, and the JSX needs no import.
// Any other package, such as `katex`, comes from the site's `node_modules`.
import { createRequire } from "node:module";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import esbuild from "esbuild";
import * as Site from "./Site.mjs";

const require = createRequire(import.meta.url);
const here = fileURLToPath(new URL(".", import.meta.url));
const jsx = { jsx: "automatic", loader: { ".js": "jsx", ".jsx": "jsx" } };

/** A component's or a block's name: its file's name, with no extension. */
export const nameOf = (path) => path.slice(Site.componentsFolder.length).replace(/\.block\.js$|\.(jsx|js)$/, "");

/** The files of `components/` that `keep` keeps, by path. */
async function filesOf(root, keep) {
  const entries = await readdir(join(root, Site.componentsFolder), { withFileTypes: true }).catch(() => []);
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => Site.componentsFolder + entry.name)
    .filter(keep)
    .sort();
}

/** The components of a folder, by path: `components/count.jsx`. */
export const pathsOf = (root) => filesOf(root, Site.isComponent);

/** The blocks of a folder, by path: `components/phones.block.js`. */
export const blockPathsOf = (root) => filesOf(root, Site.isBlock);

/** CommonJS code run with minidoc's own `require`: one React for the server and the components. */
function run(code) {
  const module = { exports: {} };
  new Function("require", "module", "exports", code)(require, module, module.exports);
  return module.exports;
}

/** The components of a folder in memory, by name, from their texts: for the fixtures. `keep` picks the blocks instead. */
export function fromTexts(files, keep = Site.isComponent) {
  const components = {};
  for (const [path, text] of Object.entries(files)) {
    if (!keep(path)) continue;
    const { code } = esbuild.transformSync(text, { loader: "jsx", jsx: "automatic", format: "cjs" });
    components[nameOf(path)] = run(code).default;
  }
  return components;
}

/** The blocks of a folder in memory, by name, from their texts: for the fixtures. */
export const blocksFromTexts = (files) => fromTexts(files, Site.isBlock);

/** The module that names each component: `export { default as "count" } from "./components/count.jsx"`. */
const entry = (paths) => paths.map((path) => `export { default as ${JSON.stringify(nameOf(path))} } from "./${path}";`).join("\n");

/** The components, or the blocks, of the folder `root`, built for Node, by name. */
export async function forNode(root, paths) {
  if (paths.length === 0) return {};
  const built = await esbuild.build({
    stdin: { contents: entry(paths), resolveDir: root, loader: "js" },
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
    logLevel: "silent",
    // React and minidoc's packages are minidoc's own, required as they are: one copy, and
    // the packages keep `import.meta.url`, which a CommonJS bundle loses.
    external: ["react", "react/*", "react-dom", "react-dom/*", "@minidoc/*"],
    ...jsx,
  });
  return run(built.outputFiles[0].text);
}

/** The page's code: the client, started with the folder's components and blocks. `plugins` keeps one React. */
export async function forPage(root, paths, plugins, blockPaths = []) {
  const imports = [...paths, ...blockPaths].map((path, index) => `import c${index} from "./${path}";`).join("\n");
  const named = (list, from) => list.map((path, index) => `${JSON.stringify(nameOf(path))}: c${from + index}`).join(", ");
  const built = await esbuild.build({
    stdin: {
      contents: `import { start } from ${JSON.stringify(join(here, "Client.mjs"))};\n${imports}\nstart({ ${named(paths, 0)} }, { ${named(blockPaths, paths.length)} });`,
      resolveDir: root,
      loader: "js",
    },
    bundle: true,
    format: "esm",
    write: false,
    logLevel: "silent",
    define: { "process.env.NODE_ENV": '"development"' },
    plugins,
    ...jsx,
  });
  return built.outputFiles[0].text;
}
