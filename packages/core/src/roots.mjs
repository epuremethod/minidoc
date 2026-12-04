// The folders of one site. The first is the main one: its pages, its
// template, its styles, its components. Each other folder is in the site
// at its base name: `../extension/skills/control/operations` is
// `operations/`. A path of the site names its folder and its file, and
// stays in that folder: `..` does not leave it, and the walk follows no
// symbolic link. A file that a block or a component names outside the site,
// such as `../CHANGELOG.md`, is not a path of the site: it is read from the
// main folder, as before.
import { existsSync } from "node:fs";
import { lstat, readdir, readFile } from "node:fs/promises";
import { basename, join, relative, resolve, sep } from "node:path";
import * as Used from "./Used.mjs";

/** Whether `inner` is `outer` or a folder under it. */
const within = (outer, inner) => inner === outer || inner.startsWith(outer + sep);

/**
 The roots of the folders, relative to `from`: the main one, and each other
 one with the name it takes in the site. Throws the reason when a folder is
 refused: a mount name that the main folder holds already, two folders with
 one base name, or a folder inside another.
 */
export function make(folders, { from = process.cwd() } = {}) {
  const [first, ...others] = folders;
  if (first === undefined) throw new Error("no folder");
  const main = resolve(from, first);
  const mounts = [];
  for (const folder of others) {
    const dir = resolve(from, folder);
    const name = basename(dir);
    for (const other of [main, ...mounts.map((mount) => mount.dir)])
      if (within(other, dir) || within(dir, other))
        throw new Error(`the folder ${folder} is inside another folder of the site, or holds one`);
    if (mounts.some((mount) => mount.name === name))
      throw new Error(`two folders take the name ${name}/ in the site`);
    if (name.startsWith(".") || name === "node_modules" || name === "__minidoc")
      throw new Error(`the folder ${folder} cannot take the name ${name}/ in the site`);
    if (existsSync(join(main, name)))
      throw new Error(`the folder ${folder} takes the name ${name}/, which ${first} holds already`);
    mounts.push({ name, dir });
  }
  return { main, mounts };
}

/**
 The folder and the file of a path of the site, or undefined when the path
 leaves its folder. `operations/01-scan.md` is `01-scan.md` in the folder
 mounted as `operations`; any other path is in the main folder.
 */
export function locate(roots, path) {
  const [head, ...rest] = path.split("/");
  const mount = rest.length > 0 ? roots.mounts.find((one) => one.name === head) : undefined;
  const dir = mount ? mount.dir : roots.main;
  const file = resolve(dir, mount ? rest.join("/") : path);
  return file.startsWith(dir + sep) ? file : undefined;
}

/**
 The file of a path of the site, as `locate` gives it, when no part of the
 way from its folder is a symbolic link; else undefined. A file that is not
 there yet passes: a write makes it.
 */
export async function reach(roots, path) {
  const file = locate(roots, path);
  if (file === undefined) return undefined;
  const dir = roots.mounts.find((one) => within(one.dir, file))?.dir ?? roots.main;
  let at = dir;
  for (const part of relative(dir, file).split(sep)) {
    at = join(at, part);
    const found = await lstat(at).catch(() => null);
    if (found === null) return file;
    if (found.isSymbolicLink()) return undefined;
  }
  return file;
}

/** The path in the site of a file under one of the folders, or undefined. */
export function pathOf(roots, file) {
  for (const { name, dir } of roots.mounts) if (within(dir, file)) return `${name}/${relative(dir, file).split(sep).join("/")}`;
  return within(roots.main, file) ? relative(roots.main, file).split(sep).join("/") : undefined;
}

/**
 The files of a folder at any depth, by their path from it. A symbolic
 link, a name that starts with a dot, `node_modules`, and the folder `skip`
 are not read.
 */
async function walkOne(folder, skip, under = "") {
  const entries = await readdir(join(folder, under), { withFileTypes: true }).catch(() => []);
  const found = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    if (join(folder, under, entry.name) === skip) continue;
    if (entry.isDirectory()) found.push(...(await walkOne(folder, skip, `${under}${entry.name}/`)));
    else if (entry.isFile()) found.push(under + entry.name);
  }
  return found;
}

/** The files of the site, by their path in it, in order: the main folder's, then each mounted folder's under its name. */
export async function walk(roots, { skip } = {}) {
  const found = await walkOne(roots.main, skip);
  for (const { name, dir } of roots.mounts) found.push(...(await walkOne(dir, skip)).map((path) => `${name}/${path}`));
  return found.sort();
}

/** Whether `dir` is one of the folders, or inside one. */
export const holds = (roots, dir) => [roots.main, ...roots.mounts.map((mount) => mount.dir)].some((one) => within(one, dir));

/** Whether `dir` holds one of the folders. */
export const around = (roots, dir) => [roots.main, ...roots.mounts.map((mount) => mount.dir)].some((one) => within(dir, one));

/**
 The files that the site uses, by their path in it, as `Used` gives them:
 each stylesheet that the site names is read from its folder, then asked
 again. The files a site gives at its root are in it too.
 */
export async function used(roots, site, template, styles) {
  const sheets = styles === undefined ? {} : { "styles.css": styles };
  for (;;) {
    const { used, unread } = Used.make(site, template, sheets);
    if (unread.length === 0) return new Set([...used, ...Used.rooted]);
    for (const path of unread) {
      const file = await reach(roots, path);
      sheets[path] = file === undefined ? "" : await readFile(file, "utf8").catch(() => "");
    }
  }
}
