// The installer, `content/install.sh`, in a scratch HOME. It installs a
// small package of its own that holds a `minidoc` command, from a tarball:
// `@minidoc/cli` is not on npm yet, and the test needs no network. Without
// Node on the PATH, the installer takes Node from a local mirror, made of
// the Node that runs this test.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const installer = fileURLToPath(new URL("../content/install.sh", import.meta.url));
const work = mkdtempSync(join(tmpdir(), "minidoc-install-"));
test.after(() => rmSync(work, { recursive: true, force: true }));

/** A package with a `minidoc` command that prints its words, as a tarball. */
function fakePackage() {
  const folder = join(work, "fake");
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "package.json"), JSON.stringify({ name: "minidoc-fake", version: "1.0.0", bin: { minidoc: "cli.js" } }));
  writeFileSync(join(folder, "cli.js"), '#!/usr/bin/env node\nconsole.log("minidoc-fake", process.argv.slice(2).join(" "));\n');
  const packed = spawnSync("npm", ["pack", "--silent", "--pack-destination", work], { cwd: folder, encoding: "utf8" });
  assert.equal(packed.status, 0, packed.stderr);
  return join(work, packed.stdout.trim());
}

/** The system's PATH with no Node in it. */
const bare = "/usr/bin:/bin:/usr/sbin:/sbin";

/** Run the installer in `home`, with `env`, as `curl … | sh` does. */
function install(home, env) {
  return spawnSync("sh", ["-c", `sh < "${installer}"`], {
    encoding: "utf8",
    env: { HOME: home, SHELL: "/bin/zsh", ...env },
  });
}

const tarball = fakePackage();

test("with Node, the installer installs the command and adds it to the PATH once", () => {
  const home = join(work, "with-node");
  mkdirSync(home);
  const env = { PATH: `${dirname(process.execPath)}:${bare}`, MINIDOC_PACKAGE: tarball };
  const first = install(home, env);
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /installed/);
  const run = spawnSync(join(home, ".minidoc/bin/minidoc"), ["live", "docs"], { encoding: "utf8", env: { PATH: bare } });
  assert.equal(run.stdout.trim(), "minidoc-fake live docs");
  assert.equal(existsSync(join(home, ".minidoc/node")), false, "no Node is downloaded");
  const again = install(home, env);
  assert.equal(again.status, 0, again.stderr);
  const profile = readFileSync(join(home, ".zshrc"), "utf8");
  assert.equal(profile.split(".minidoc/bin").length - 1, 1, `one PATH line in .zshrc:\n${profile}`);
});

/** A mirror of nodejs.org that holds the Node that runs this test, and the checksums `sums` gives. */
function mirror(name, sums) {
  const os = process.platform === "darwin" ? "darwin" : "linux";
  const arch = process.arch === "arm64" ? "arm64" : "x64";
  const file = `node-${process.version}-${os}-${arch}.tar.gz`;
  const root = join(work, name);
  const staged = join(root, "stage", `node-${process.version}`);
  const prefix = dirname(dirname(process.execPath));
  mkdirSync(join(staged, "bin"), { recursive: true });
  cpSync(process.execPath, join(staged, "bin/node"));
  cpSync(join(prefix, "lib/node_modules/npm"), join(staged, "lib/node_modules/npm"), { recursive: true });
  // npm's command, as Node's tarball holds it: a link to its script.
  spawnSync("ln", ["-s", "../lib/node_modules/npm/bin/npm-cli.js", join(staged, "bin/npm")]);
  const dist = join(root, "latest-v22.x");
  mkdirSync(dist, { recursive: true });
  const tar = spawnSync("tar", ["-czf", join(dist, file), "-C", join(root, "stage"), `node-${process.version}`]);
  assert.equal(tar.status, 0, String(tar.stderr));
  const sum = createHash("sha256").update(readFileSync(join(dist, file))).digest("hex");
  writeFileSync(join(dist, "SHASUMS256.txt"), `${sums(sum)}  ${file}\n`);
  return `file://${root}`;
}

test("without Node, the installer downloads Node, checks it, and installs with it", () => {
  const home = join(work, "without-node");
  mkdirSync(home);
  const result = install(home, { PATH: bare, MINIDOC_PACKAGE: tarball, MINIDOC_NODE_MIRROR: mirror("mirror", (sum) => sum) });
  assert.equal(result.status, 0, result.stderr);
  assert.ok(existsSync(join(home, ".minidoc/node/bin/node")), "Node is in ~/.minidoc/node");
  const run = spawnSync(join(home, ".minidoc/bin/minidoc"), ["--help"], { encoding: "utf8", env: { PATH: bare } });
  assert.equal(run.stdout.trim(), "minidoc-fake --help");
});

test("a download that does not match its checksum is refused", () => {
  const home = join(work, "bad-sum");
  mkdirSync(home);
  const result = install(home, { PATH: bare, MINIDOC_PACKAGE: tarball, MINIDOC_NODE_MIRROR: mirror("bad", () => "0".repeat(64)) });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /does not match its checksum/);
  assert.equal(existsSync(join(home, ".minidoc/bin/minidoc")), false);
});
