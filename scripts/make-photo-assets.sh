#!/bin/sh
# Rebuilds the hero cut-out, favicon, Apple icon and share image from one photo of Musa.
# Usage: scripts/make-photo-assets.sh /path/to/photo.jpg   (needs macOS 14+ and Python with Pillow)
set -e
photo="$1"; work="$(mktemp -d)"; here="$(cd "$(dirname "$0")" && pwd)"
swift "$here/photo/cutout.swift" "$photo" "$work/cutout.png"
python3 "$here/photo/clean_cutout.py" "$work/cutout.png" "$work/clean.png"
python3 "$here/photo/make_cutout_images.py" "$work/clean.png" "$here/../public" "$here/../app"
echo "done: public/musa-cutout.webp, app/icon.png, app/apple-icon.png, app/opengraph-image.jpg"
