#!/bin/sh
set -eu

repo="capstan-operator/capstan"
version="${CAPSTAN_VERSION:-}"
install_dir="${CAPSTAN_INSTALL_DIR:-$HOME/.local/bin}"
quiet="${CAPSTAN_QUIET:-0}"
spinner_pid=""

styled() {
  [ "$quiet" = 0 ] && [ -t 2 ] && [ "${TERM:-}" != dumb ] && [ -n "${TERM:-}" ]
}

colored() {
  styled && [ -z "${NO_COLOR:-}" ]
}

sgr() {
  if colored && [ -n "$2" ]; then
    printf '\033[%sm%s\033[0m' "$1" "$2"
  else
    printf '%s' "$2"
  fi
}

short_path() {
  case "$1" in
    "$HOME") printf '~' ;;
    "$HOME"/*) printf '\176/%s' "${1#"$HOME"/}" ;;
    *) printf '%s' "$1" ;;
  esac
}

home_path() {
  case "$1" in
    "$HOME"/*) printf '\044HOME/%s' "${1#"$HOME"/}" ;;
    *) printf '%s' "$1" ;;
  esac
}

spans() {
  rest="$1"
  while :; do
    case "$rest" in
      *\`*\`*)
        before="${rest%%\`*}"
        rest="${rest#*\`}"
        code="${rest%%\`*}"
        rest="${rest#*\`}"
        printf '%s' "$before"
        sgr 36 "\`$code\`"
        ;;
      *)
        printf '%s' "$rest"
        break
        ;;
    esac
  done
}

now() {
  if command -v perl >/dev/null 2>&1; then
    perl -MTime::HiRes=time -e 'printf "%.3f", time'
  else
    date +%s
  fi
}

elapsed() {
  awk -v a="$1" -v b="$(now)" 'BEGIN { printf "%.2fs", b - a }'
}

spinner_stop() {
  if [ -n "$spinner_pid" ]; then
    kill "$spinner_pid" 2>/dev/null || true
    wait "$spinner_pid" 2>/dev/null || true
    spinner_pid=""
    printf '\r\033[K\033[?25h' >&2
  fi
}

spinner_start() {
  styled || return 0
  spinner_stop
  printf '\033[?25l' >&2
  (
    trap 'exit 0' TERM INT
    while :; do
      for frame in '⠂' '⠒' '⠐' '⠰' '⠠' '⠤' '⠄' '⠆'; do
        printf '\r\033[K%s  %s' "$(sgr 36 "$frame")" "$1" >&2
        sleep 0.08 2>/dev/null || sleep 1
      done
    done
  ) </dev/null >/dev/null &
  spinner_pid=$!
}

cleanup() {
  spinner_stop
  [ -z "${tmp:-}" ] || rm -rf "$tmp"
}

header() {
  [ "$quiet" = 0 ] || return 0
  if styled; then
    printf '%s  %s\n%s\n' "$(sgr 36 '╭')" "$(sgr '1;36' "$1")" "$(sgr 90 '│')" >&2
  else
    printf '%s\n' "$1" >&2
  fi
}

ok() {
  spinner_stop
  [ "$quiet" = 0 ] || return 0
  if styled; then
    if [ -n "${2:-}" ]; then
      printf '%s  %s  %s  %s\n' "$(sgr 90 '│')" "$(sgr 32 '✔')" "$(spans "$1")" "$(sgr 90 "$2")" >&2
    else
      printf '%s  %s  %s\n' "$(sgr 90 '│')" "$(sgr 32 '✔')" "$(spans "$1")" >&2
    fi
  else
    printf '%s\n' "$(printf '%s' "$1" | tr -d '`')" >&2
  fi
}

warn() {
  spinner_stop
  [ "$quiet" = 0 ] || return 0
  if styled; then
    printf '%s  %s  %s\n' "$(sgr 90 '│')" "$(sgr 33 '▲')" "$(spans "$1")" >&2
  else
    printf 'warning: %s\n' "$(printf '%s' "$1" | tr -d '`')" >&2
  fi
}

hint() {
  spinner_stop
  [ "$quiet" = 0 ] || return 0
  if styled; then
    printf '%s     %s\n' "$(sgr 90 '│')" "$(sgr 90 "$1")" >&2
  else
    printf '%s\n' "$1" >&2
  fi
}

fail() {
  spinner_stop
  if styled; then
    printf '%s  %s  %s\n' "$(sgr 90 '│')" "$(sgr 31 '✘')" "$*" >&2
  else
    printf 'capstan install: %s\n' "$*" >&2
  fi
  exit 1
}

need() {
  command -v "$1" >/dev/null 2>&1 || fail "$1 is required"
}

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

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

header "Capstan installer"

if [ -z "$version" ]; then
  started="$(now)"
  spinner_start "Finding the latest release"
  latest_url="$(curl -fsSLI -o /dev/null -w '%{url_effective}' "https://github.com/$repo/releases/latest")" \
    || fail "cannot reach GitHub to find the latest release"
  version="${latest_url##*/}"
  case "$version" in
    v*) ;;
    *) fail "no release found, set CAPSTAN_VERSION or install with: go install github.com/$repo/cmd/capstan@latest" ;;
  esac
  ok "Found \`$version\`" "$(elapsed "$started")"
fi

archive="capstan_${version}_${os}_${arch}.tar.gz"
base="https://github.com/$repo/releases/download/$version"

tmp="$(mktemp -d)"

started="$(now)"
spinner_start "Downloading capstan $version for $os/$arch"
curl -fsSL -o "$tmp/$archive" "$base/$archive" || fail "cannot download $base/$archive"
curl -fsSL -o "$tmp/checksums.txt" "$base/checksums.txt" || fail "cannot download $base/checksums.txt"
ok "Downloaded \`capstan $version\` for $os/$arch" "$(elapsed "$started")"

started="$(now)"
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
ok "Verified checksum" "$(elapsed "$started")"

tar -xzf "$tmp/$archive" -C "$tmp" capstan
mkdir -p "$install_dir"
install -m 0755 "$tmp/capstan" "$install_dir/capstan" 2>/dev/null \
  || { cp "$tmp/capstan" "$install_dir/capstan" && chmod 0755 "$install_dir/capstan"; }

ok "Installed capstan $version to \`$(short_path "$install_dir")\`"

fpath_line=""

install_completion() {
  shell_name="${SHELL:-}"
  shell_name="${shell_name##*/}"
  data_home="${XDG_DATA_HOME:-$HOME/.local/share}"
  case "$shell_name" in
    zsh) target="$data_home/zsh/site-functions/_capstan" ;;
    bash) target="$data_home/bash-completion/completions/capstan" ;;
    fish) target="${XDG_CONFIG_HOME:-$HOME/.config}/fish/completions/capstan.fish" ;;
    "") return 0 ;;
    *)
      hint "No completion for $shell_name, supported shells are zsh, bash and fish"
      return 0
      ;;
  esac

  mkdir -p "$(dirname "$target")"
  if ! "$install_dir/capstan" completion "$shell_name" >"$tmp/completion" 2>/dev/null; then
    warn "Could not generate the $shell_name completion"
    return 0
  fi
  cp "$tmp/completion" "$target"
  ok "Completion installed ($shell_name)"
  hint "$(short_path "$target")"

  if [ "$shell_name" = zsh ]; then
    zsh_dir="$(dirname "$target")"
    if ! zsh -ic 'print -rl -- $fpath' </dev/null 2>/dev/null | grep -qxF "$zsh_dir"; then
      fpath_line="fpath=($(home_path "$zsh_dir") \$fpath); autoload -Uz compinit; compinit"
    fi
  fi
}

if [ -z "${CAPSTAN_NO_COMPLETION:-}" ]; then
  install_completion
fi

if [ -n "$fpath_line" ]; then
  if [ -n "${CAPSTAN_MODIFY_RC:-}" ]; then
    zshrc="${ZDOTDIR:-$HOME}/.zshrc"
    grep -qF "$fpath_line" "$zshrc" 2>/dev/null || printf '\n%s\n' "$fpath_line" >>"$zshrc"
    ok "Updated \`$(short_path "$zshrc")\`"
  else
    warn "Your zsh fpath does not include the completion directory"
  fi
fi

if styled; then
  printf '%s\n' "$(sgr 90 "$(printf '\342\225\260')")" >&2
fi

note() {
  if styled; then
    printf '%s\n' "$(sgr 90 "$1")" >&2
  else
    printf '%s\n' "$1" >&2
  fi
}

if [ "$quiet" = 0 ]; then
  if [ -n "$fpath_line" ] && [ -z "${CAPSTAN_MODIFY_RC:-}" ]; then
    note "Add the completion directory to fpath in ~/.zshrc:"
    printf '%s\n' "$fpath_line" >&2
  fi
  case ":$PATH:" in
    *":$install_dir:"*) ;;
    *)
      note "Add capstan to your PATH:"
      printf 'export PATH="%s:\044PATH"\n' "$(home_path "$install_dir")" >&2
      ;;
  esac
  if ! command -v go >/dev/null 2>&1; then
    note "Install Go next:"
    printf '%s\n' "https://capstan-operator.github.io/docs/0.x/installation/#before-you-start" >&2
  fi
  note "Create your first operator:"
  printf 'capstan new my-operator\n' >&2
fi
