#!/bin/zsh
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d "${TMPDIR:-/tmp}/f98-quit.XXXXXXXX")
trap 'rm -f "$tmp/quit"; rmdir "$tmp"' EXIT
xcrun clang -O2 -fobjc-arc -framework AppKit Tools/stop-old.m -o "$tmp/quit"
"$tmp/quit" "$PWD"
