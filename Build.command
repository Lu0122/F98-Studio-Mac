#!/bin/zsh
set -eu
cd "$(dirname "$0")"
zsh Tools/quit.command
app="F98 Studio Mac.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp Source/Info.plist "$app/Contents/"
# Keep the Mac and standalone editors identical. Neither requires a server.
/usr/bin/python3 Source/bundle.py
cp Offline.html "$app/Contents/Resources/F98.html"
mkdir -p "$app/Contents/Resources/Licenses"
cp Licenses/*.txt "$app/Contents/Resources/Licenses/"
xcrun clang -target arm64-apple-macos14 -O2 -Wall -fobjc-arc Source/Studio.c Source/Desktop.m Source/Capture.m -framework AVFoundation -framework ScreenCaptureKit -framework CoreMedia -framework CoreVideo -framework CoreGraphics -framework AppKit -framework ServiceManagement -o "$app/Contents/MacOS/F98Studio"
codesign --force --sign - "$app"
codesign --verify --strict "$app"
if [[ "${1:-}" != "--no-open" ]]; then open "$app"; fi
