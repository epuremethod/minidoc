// The croquis's server: each page drawn from the sync's files on each
// request, with its sections, the client bundled once at the start, the
// files that the site uses served as they are, and the sync: a WebSocket
// to each open page, and a watcher on each folder. `live` serves the pages
// with the editor; `dev` serves them as the build draws them, with no
// editor, and reloads them when a file changes. `pnpm live` runs it under `node --watch-path=src`,
// so a change to minidoc restarts it, and each page reloads.
import { createHash } from "node:crypto";
import { watch } from "node:fs";
import { mkdir, readdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";
import * as Render from "./Render.mjs";
import * as Site from "./Site.mjs";
import * as Sync from "./Sync.mjs";
import * as Parts from "./parts.mjs";
import * as Roots from "./roots.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const core = fileURLToPath(new URL("..", import.meta.url));
// The blocks' stylesheet and theme, which draw a quote or a `:::` block.
const blocks = fileURLToPath(new URL("../../blocks/", import.meta.url));
const livePackage = fileURLToPath(new URL("../../live/", import.meta.url));

// One React, one tilia, one runtime and one copy of minidoc's packages in the page: this package's.
const shared = /^(react|react-dom|tilia|@tilia\/react|@rescript\/react|@rescript\/runtime|@minidoc\/[^/]+)(\/.*)?$/;
const one = {
  name: "one-copy",
  setup(build) {
    build.onResolve({ filter: shared }, (args) =>
      args.pluginData === "shared" ? undefined : build.resolve(args.path, { kind: args.kind, resolveDir: core, pluginData: "shared" }),
    );
  },
};

/** Whether the sync reads a file of the folder: a markdown file, the template, its styles, or a component. */
const synced = (name) =>
  Site.isMarkdown(name) || name === Render.templateFile || name === Site.stylesFile || Site.isCode(name);

/** The site's files, by name: the markdown files at any depth, the template and the components, with their text, and the images, with none. */
async function read(roots) {
  const names = await Roots.walk(roots);
  const images = (await readdir(join(roots.main, Site.imagesFolder), { withFileTypes: true }).catch(() => []))
    .filter((entry) => entry.isFile())
    .map((entry) => Site.imagesFolder + entry.name)
    .filter(Site.isImage);
  return Object.fromEntries([
    ...(await Promise.all(names.filter(synced).map(async (name) => [name, await readFile(Roots.locate(roots, name), "utf8")]))),
    ...images.map((path) => [path, ""]),
  ]);
}

/** The script of a page that `dev` serves: it reloads the page when a file changes, and when the server answers again after a restart. */
const reloader = (root) => `<script>(() => {
  const url = new URL(${JSON.stringify(root + "__minidoc/reload")}, location.href);
  url.protocol = url.protocol.replace("http", "ws");
  const back = () => fetch(location.href, { cache: "no-store" }).then(() => location.reload(), () => setTimeout(back, 500));
  const socket = new WebSocket(url);
  socket.onmessage = () => location.reload();
  socket.onclose = () => setTimeout(back, 500);
})()</script>`;

/** A port drawn from the folder's path: the same folder keeps its address across restarts. */
const portOf = (folder) => 11000 + (createHash("sha1").update(folder).digest().readUInt32BE(0) % 21768);

const types = {
  ".css": "text/css",
  ".js": "text/javascript",
  ".html": "text/html",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
};

// The base the pages are served under: behind maia, `/serve/<project>/`,
// with the prefix left on each request. The server's own address, with no
// prefix, serves the same pages. Links in a page are relative, so they stay
// under the address it was opened at.
const base = (process.env.MAIA_BASE ?? "/").replace(/\/?$/, "/");

/**
 Serve the folders as one site: the main folder, then the others, each
 mounted at its base name. `mode` is `live`, with the editor, or `dev`,
 the pages as the build draws them.
 */
export async function serve(folders, { mode = "live", from = process.cwd() } = {}) {
  const roots = Roots.make([folders].flat(), { from });
  const root = roots.main;
  const folder = [folders].flat().join(" ");
  const live = mode !== "dev";
  const builtin = await readFile(join(here, "template.html"), "utf8");
  const sync = Sync.make(await read(roots));
  // The pages that `dev` serves, which reload when a file changes.
  const reloads = new Set();
  const reload = () => {
    for (const socket of reloads) socket.send("reload");
  };

  // The folder's components and blocks, for Node and for the page, built
  // again on a change of `components/`. A file that does not build keeps
  // the last good build, and its error shows on each page until it builds.
  let components = {};
  let ownBlocks = {};
  let script = "";
  let broken = null;
  const build = async () => {
    const [paths, blockPaths] = await Promise.all([Parts.pathsOf(root), Parts.blockPathsOf(root)]);
    try {
      [components, ownBlocks, script] = await Promise.all([
        Parts.forNode(root, paths),
        Parts.forNode(root, blockPaths),
        live ? Parts.forPage(root, paths, [one], blockPaths) : "",
      ]);
      broken = null;
    } catch (error) {
      broken = String(error?.message ?? error);
      console.error(`minidoc: ${broken}`);
    }
  };
  await build();

  // The files a block or a component reads, such as a changelog: read
  // before a page needs them, and watched, in the folder or outside it. A
  // markdown file of the folder is a page, which the sync holds already.
  const watched = new Map();
  // A path of the site is in its folder; any other path is read from the main folder.
  const fileOf = (path) => Roots.locate(roots, path) ?? resolve(root, path);
  const follow = (path) => {
    const file = fileOf(path);
    if (watched.has(path) || Roots.pathOf(roots, file) !== undefined) return;
    try {
      watched.set(path, watch(file, () => {
        clearTimeout(settling.get(path));
        settling.set(path, setTimeout(async () => {
          settling.delete(path);
          dispatch(Sync.changed(sync, path, await readFile(file, "utf8").catch(() => undefined)));
          reload();
        }, 40));
      }));
    } catch {
      // A file that is not there yet: the page shows that it leads to no file.
    }
  };
  const load = async () => {
    for (const path of Sync.needs(sync)) {
      follow(path);
      if (Site.isMarkdown(path) || sync.reads[path] !== undefined) continue;
      const text = await readFile(fileOf(path), "utf8").catch(() => undefined);
      if (text !== undefined) {
        Sync.learns(sync, path, text);
        using = undefined;
      }
    }
  };

  // The files that the site uses, read again after any change: no other
  // file of the folders is served. An image that a page pasted is served
  // at once, before the page saves the text that names it.
  let using;
  const usedFiles = () => (using ??= Roots.used(roots, Sync.site(sync), sync.template, sync.styles));
  const pasted = new Set();

  // The open pages, by the number the sync knows them by.
  const sockets = new Map();
  let opened = 0;
  // The messages of the sync, in order: a write waits for the disk before
  // the next message goes, so a page hears "saved" once the file is written.
  let queue = Promise.resolve();
  const dispatch = (sent) => {
    using = undefined;
    queue = queue.then(async () => {
      for (const { to, message } of sent) {
        const where = Sync.where(to);
        const json = Sync.wire(message);
        if (where === "disk") {
          // Each write goes to the folder of its path, and never leaves it.
          const located = async (path) => {
            const file = await Roots.reach(roots, path);
            if (file === undefined) throw new Error(`${path} leaves the folders of the site`);
            return file;
          };
          if (json.writes !== undefined) await writeFile(await located(json.writes), json.text);
          else if (json.stores !== undefined) {
            const file = await located(json.stores);
            pasted.add(json.stores);
            await mkdir(dirname(file), { recursive: true });
            await writeFile(file, Buffer.from(json.bytes, "base64"));
          } else if (json.moves !== undefined) await rename(await located(json.moves), await located(json.as));
        } else {
          const text = JSON.stringify(json);
          for (const [page, socket] of sockets) if (where === "all" || where === page) socket.send(text);
        }
      }
    }).catch((error) => console.error(`minidoc: ${error?.message ?? error}`));
  };

  // A change on disk: each file once its events settle. An image is
  // there or not; its bytes stay on disk.
  const settling = new Map();
  await load();
  const changed = (name) => {
    using = undefined;
    if (!synced(name) && !Site.isImage(name) && !Sync.isRead(sync, name)) return;
    clearTimeout(settling.get(name));
    settling.set(name, setTimeout(async () => {
      settling.delete(name);
      if (Site.isCode(name)) await build();
      const file = Roots.locate(roots, name);
      const there = file === undefined
        ? undefined
        : Site.isImage(name)
          ? await stat(file).then((found) => (found.isFile() ? "" : undefined), () => undefined)
          : await readFile(file, "utf8").catch(() => undefined);
      dispatch(Sync.changed(sync, name, there));
      reload();
    }, 40));
  };
  // A watcher on each folder: a name in a mounted folder takes its name in the site.
  for (const [dir, before] of [[root, ""], ...roots.mounts.map(({ name, dir }) => [dir, `${name}/`])])
    watch(dir, { recursive: true }, (_event, name) => {
      if (name) changed(before + name.split("\\").join("/"));
    });
  const server = createServer(async (req, res) => {
    const send = (status, type, body) => {
      res.writeHead(status, { "content-type": `${type}; charset=utf-8`, "cache-control": "no-store" });
      res.end(body);
    };
    try {
      const pathname = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (pathname === base.slice(0, -1)) {
        res.writeHead(301, { location: base });
        return res.end();
      }
      const path = (pathname.startsWith(base) ? pathname.slice(base.length) : pathname).replace(/^\/+/, "");
      // A name that starts with a dot, such as `.env` or `.git/`, is never
      // served: the build does not copy it either.
      if (path.split("/").some((segment) => segment.startsWith("."))) return send(404, "text/plain", `${path} is not served`);
      if (path === "__minidoc/client.js") return send(200, "text/javascript", script);
      if (path === "__minidoc/minidoc.css") return send(200, "text/css", await readFile(join(here, "minidoc.css")));
      if (path === "__minidoc/editor.css") return send(200, "text/css", await readFile(join(here, "editor.css")));
      if (path === "__minidoc/blocks.css") return send(200, "text/css", await readFile(join(blocks, "blocks.css")));
      if (path === "__minidoc/live.css") return send(200, "text/css", await readFile(join(livePackage, "live.css")));
      if (path === "__minidoc/soft.css") return send(200, "text/css", await readFile(join(blocks, "themes/soft.css")));
      if (path === "__minidoc/viewer.js") return send(200, "text/javascript", await readFile(join(blocks, "viewer.js")));
      await load();
      const site = Sync.site(sync);
      if (sync.refusal !== undefined) return send(500, "text/plain", `${folder}: ${sync.refusal}`);
      if (site.pages.length === 0) return send(404, "text/plain", `${folder}: the folder holds no markdown file`);
      // With no index.md, `/` sends the browser to the first page: drawn at
      // `/`, a page in a sub-folder would lead its relative links astray.
      if (path === "" && !Site.pageAt(site, "index.html")) {
        res.writeHead(302, { location: site.pages[0].href });
        return res.end();
      }
      const href = path === "" ? "index.html" : path;
      const page = Site.pageAt(site, href);
      if (page) {
        if (broken) return send(500, "text/plain", `components/ does not build:\n${broken}`);
        const template = sync.template ?? Render.builtin(builtin, sync.styles !== undefined);
        // A block of the site names the files it reads only as it draws: the
        // page learns them, reads them, and draws again with them.
        const draw = (site) => {
          const asked = new Set();
          Site.asking.contents = (path) => asked.add(path);
          try {
            return { html: Render.page(site, page, template, live, components, !live, ownBlocks), asked };
          } finally {
            Site.asking.contents = undefined;
          }
        };
        let { html, asked } = draw(site);
        if ([...asked].filter((path) => Sync.asks(sync, path)).length > 0) {
          await load();
          html = draw(Sync.site(sync)).html;
        }
        if (html.TAG !== "Ok") return send(500, "text/plain", html._0);
        return send(200, "text/html", live ? html._0 : html._0.replace(/<\/body>/i, `${reloader(Site.rootOf(page.href))}</body>`));
      }
      // An old file that `moved` names leads to its new place, as in the build.
      const moved = Render.redirect(site, href);
      if (moved !== undefined) return moved.TAG === "Ok" ? send(200, "text/html", moved._0) : send(500, "text/plain", moved._0);
      // The template is never a page, nor a file to serve.
      if (path === Render.templateFile) {
        res.writeHead(302, { location: site.pages[0].href });
        return res.end();
      }
      if (Roots.locate(roots, path) === undefined) return send(403, "text/plain", "outside the folders of the site");
      // A file that no page, no template and no stylesheet names stays on the computer.
      if (!(await usedFiles()).has(path) && !pasted.has(path)) return send(404, "text/plain", `${path} is not used by a page of the site`);
      // A symbolic link is not followed: it is as if it were not there.
      const file = await Roots.reach(roots, path);
      const body = file === undefined ? null : await readFile(file).catch(() => null);
      if (body === null) return send(404, "text/plain", `${path} is not in ${folder}`);
      res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
      res.end(body);
    } catch (error) {
      send(500, "text/plain", String(error?.stack ?? error));
    }
  });
  const sockets_ = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 * 1024 });
  server.on("upgrade", (req, socket, head) => {
    const pathname = new URL(req.url, "http://x").pathname;
    const path = (pathname.startsWith(base) ? pathname.slice(base.length) : pathname).replace(/^\/+/, "");
    if (path === "__minidoc/reload" && !live)
      return sockets_.handleUpgrade(req, socket, head, (ws) => {
        reloads.add(ws);
        ws.on("close", () => reloads.delete(ws));
      });
    if (path !== "__minidoc/sync" || !live) return socket.destroy();
    sockets_.handleUpgrade(req, socket, head, (ws) => {
      const page = String(++opened);
      sockets.set(page, ws);
      ws.on("message", (data) => {
        let message;
        try {
          message = JSON.parse(String(data));
        } catch {
          return;
        }
        if (typeof message.opens === "string") dispatch(Sync.opens(sync, page, message.opens, Number(message.on)));
        else if (typeof message.saves === "string")
          dispatch(Sync.saves(sync, page, message.saves, Number(message.on), String(message.text)));
        else if (typeof message.stores === "string")
          dispatch(Sync.stores(sync, page, message.stores, String(message.bytes)));
        else if (typeof message.renames === "string")
          dispatch(Sync.renames(sync, page, message.renames, String(message.as)));
      });
      ws.on("close", () => {
        sockets.delete(page);
        Sync.closes(sync, page);
      });
    });
  });

  const port = Number(process.env.PORT) || portOf(root);
  await new Promise((done, fail) => server.once("error", fail).listen(port, "127.0.0.1", done));
  console.log(`[minidoc] serving ${folder} at http://localhost:${port}${base}`);
  return server;
}
