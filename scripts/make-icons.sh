#!/bin/sh
set -eu

root=$(cd "$(dirname "$0")/.." && pwd)
source_svg="$root/src-tauri/icons/source/icon.svg"
out="$root/src-tauri/icons"
set_dir=$(mktemp -d)/icon.iconset
mkdir -p "$set_dir"

render() {
  rsvg-convert --width "$1" --height "$1" "$source_svg" --output "$2"
}

for size in 16 32 128 256 512; do
  render "$size" "$set_dir/icon_${size}x${size}.png"
  render $((size * 2)) "$set_dir/icon_${size}x${size}@2x.png"
done

iconutil --convert icns "$set_dir" --output "$out/icon.icns"
render 32 "$out/32x32.png"
render 64 "$out/64x64.png"
render 128 "$out/128x128.png"
render 256 "$out/128x128@2x.png"
render 1024 "$out/icon.png"
