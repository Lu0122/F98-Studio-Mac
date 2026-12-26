#!/bin/zsh
# Python must have Playwright with a WebKit build available.
set -eu
cd "$(dirname "$0")/.."
zsh Build.command --no-open
tmp=$(mktemp -d)
trap 'rm -f "$tmp/spectrum" "$tmp/busy"; rmdir "$tmp"' EXIT
xcrun clang -ISource Tests/Spectrum.c -framework Accelerate -o "$tmp/spectrum"
"$tmp/spectrum"
xcrun clang -ISource Tests/LiveBusy.c -o "$tmp/busy"
"$tmp/busy"
for suite in Features Controls Screen Settings Music Lighting Drafts; do
 "${PYTHON:-python3}" "Tests/$suite.py"
done
codesign --verify --deep --strict "F98 Studio Mac.app"
cmp Offline.html "F98 Studio Mac.app/Contents/Resources/F98.html"
zsh Check.command
