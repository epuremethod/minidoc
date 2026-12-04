#!/bin/sh
# minidoc's installer, for macOS and Linux:
#
#   curl -fsSL https://minidoc.dev/install.sh | sh
#
# It puts minidoc in ~/.minidoc, and the command `minidoc` in
# ~/.minidoc/bin, which it adds to the PATH of your shell, once. With no
# Node 22 or later on the computer, it first downloads Node from
# nodejs.org into ~/.minidoc/node, and checks its checksum. The same line
# again installs the last version.
#
# For the tests: MINIDOC_HOME is the folder (~/.minidoc), MINIDOC_PACKAGE
# what npm installs (@minidoc/cli), MINIDOC_NODE_MIRROR where Node comes
# from (https://nodejs.org/dist).
set -eu

home="${MINIDOC_HOME:-$HOME/.minidoc}"
package="${MINIDOC_PACKAGE:-@minidoc/cli}"
mirror="${MINIDOC_NODE_MIRROR:-https://nodejs.org/dist}"

say() { printf 'minidoc: %s\n' "$1"; }
fail() {
  printf 'minidoc: %s\n' "$1" >&2
  exit 1
}

# A Node of 22 or later on the PATH.
node_ok() {
  command -v node >/dev/null 2>&1 || return 1
  major=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null) || return 1
  [ "$major" -ge 22 ] 2>/dev/null
}

# The SHA-256 of a file.
sum_of() {
  if command -v shasum >/dev/null 2>&1; then shasum -a 256 "$1" | cut -d ' ' -f 1
  elif command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | cut -d ' ' -f 1
  else fail "no shasum or sha256sum to check the download"
  fi
}

# The last Node 22, for this computer, into $home/node.
fetch_node() {
  case "$(uname -s)" in
    Darwin) os=darwin ;;
    Linux) os=linux ;;
    *) fail "this installer runs on macOS and Linux, not on $(uname -s)" ;;
  esac
  case "$(uname -m)" in
    x86_64 | amd64) arch=x64 ;;
    arm64 | aarch64) arch=arm64 ;;
    *) fail "no Node for the processor $(uname -m)" ;;
  esac
  sums=$(curl -fsSL "$mirror/latest-v22.x/SHASUMS256.txt") || fail "cannot read $mirror/latest-v22.x/SHASUMS256.txt"
  line=$(printf '%s\n' "$sums" | grep -E "  node-v[0-9.]+-$os-$arch\.tar\.gz$" | head -n 1)
  [ -n "$line" ] || fail "no Node 22 for $os-$arch at $mirror"
  expected=${line%% *}
  file=${line##* }
  work=$(mktemp -d)
  say "downloading $file"
  curl -fsSL "$mirror/latest-v22.x/$file" -o "$work/$file" || fail "cannot download $file"
  [ "$(sum_of "$work/$file")" = "$expected" ] || fail "$file does not match its checksum"
  rm -rf "$home/node"
  mkdir -p "$home/node"
  tar -xzf "$work/$file" -C "$home/node" --strip-components=1
  rm -rf "$work"
}

if node_ok; then
  node_bin=$(dirname "$(command -v node)")
else
  fetch_node
  node_bin="$home/node/bin"
fi

say "installing $package"
mkdir -p "$home/lib" "$home/bin"
PATH="$node_bin:$PATH" npm install --prefix "$home/lib" --no-audit --no-fund --loglevel=error "$package" >/dev/null \
  || fail "npm cannot install $package"

# The command: minidoc's own bin, with the Node it was installed with.
cat >"$home/bin/minidoc" <<EOF
#!/bin/sh
PATH="$node_bin:\$PATH" exec "$home/lib/node_modules/.bin/minidoc" "\$@"
EOF
chmod +x "$home/bin/minidoc"

# The PATH, once, in the startup file of the shell.
case "${SHELL:-}" in
  */zsh) profile="$HOME/.zshrc"; line="export PATH=\"$home/bin:\$PATH\"" ;;
  */bash) profile="$HOME/.bashrc"; line="export PATH=\"$home/bin:\$PATH\"" ;;
  */fish) profile="$HOME/.config/fish/config.fish"; line="fish_add_path $home/bin" ;;
  *) profile="$HOME/.profile"; line="export PATH=\"$home/bin:\$PATH\"" ;;
esac
mkdir -p "$(dirname "$profile")"
touch "$profile"
if ! grep -qF "$home/bin" "$profile"; then
  printf '\n# minidoc\n%s\n' "$line" >>"$profile"
  say "added $home/bin to the PATH in $profile"
fi

case ":$PATH:" in
  *":$home/bin:"*) say "installed. Type minidoc in a folder of markdown files." ;;
  *) say "installed. Open a new terminal, then type minidoc in a folder of markdown files." ;;
esac
