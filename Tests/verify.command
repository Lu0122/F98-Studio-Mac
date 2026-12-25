#!/bin/zsh
# Python must have Playwright with a WebKit build available.
set -eu
cd "$(dirname "$0")/.."
zsh Build.command --no-open
for suite in Features Controls Screen Settings; do
 "${PYTHON:-python3}" "Tests/$suite.py"
done
codesign --verify --deep --strict "F98 Studio Mac.app"
cmp Offline.html "F98 Studio Mac.app/Contents/Resources/F98.html"
zsh Check.command
