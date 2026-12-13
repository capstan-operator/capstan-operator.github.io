#!/bin/sh
set -eu

repo="capstan-operator/capstan"
version="${CAPSTAN_VERSION:-}"
install_dir="${CAPSTAN_INSTALL_DIR:-$HOME/.local/bin}"

fail() {
  echo "capstan install: $*" >&2
  exit 1
}

need() {
  command -v "$1" >/dev/null 2>&1 || fail "$1 is required"
}

need curl
need tar
need uname

case "$(uname -s)" in
  Linux) os=linux ;;
  Darwin) os=darwin ;;
  *) fail "unsupported system $(uname -s), only Linux and macOS are supported" ;;
esac

case "$(uname -m)" in
  x86_64 | amd64) arch=amd64 ;;
  arm64 | aarch64) arch=arm64 ;;
  *) fail "unsupported architecture $(uname -m), only amd64 and arm64 are supported" ;;
esac

if [ -z "$version" ]; then
  latest_url="$(curl -fsSLI -o /dev/null -w '%{url_effective}' "https://github.com/$repo/releases/latest")" \
    || fail "cannot reach GitHub to find the latest release"
  version="${latest_url##*/}"
  case "$version" in
    v*) ;;
    *) fail "no release found, set CAPSTAN_VERSION or install with: go install github.com/$repo/cmd/capstan@latest" ;;
  esac
fi

archive="capstan_${version}_${os}_${arch}.tar.gz"
base="https://github.com/$repo/releases/download/$version"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT INT TERM

echo "Downloading capstan $version for $os/$arch"
curl -fsSL -o "$tmp/$archive" "$base/$archive" || fail "cannot download $base/$archive"
curl -fsSL -o "$tmp/checksums.txt" "$base/checksums.txt" || fail "cannot download $base/checksums.txt"

expected="$(awk -v f="$archive" '$2 == f { print $1 }' "$tmp/checksums.txt")"
[ -n "$expected" ] || fail "$archive is not listed in checksums.txt"

if command -v sha256sum >/dev/null 2>&1; then
  actual="$(sha256sum "$tmp/$archive" | awk '{ print $1 }')"
elif command -v shasum >/dev/null 2>&1; then
  actual="$(shasum -a 256 "$tmp/$archive" | awk '{ print $1 }')"
else
  fail "sha256sum or shasum is required"
fi

[ "$actual" = "$expected" ] || fail "checksum mismatch for $archive"

tar -xzf "$tmp/$archive" -C "$tmp" capstan
mkdir -p "$install_dir"
install -m 0755 "$tmp/capstan" "$install_dir/capstan" 2>/dev/null \
  || { cp "$tmp/capstan" "$install_dir/capstan" && chmod 0755 "$install_dir/capstan"; }

echo "Installed capstan $version to $install_dir/capstan"

case ":$PATH:" in
  *":$install_dir:"*) ;;
  *) echo "Add $install_dir to your PATH, for example: export PATH=\"$install_dir:\$PATH\"" ;;
esac
