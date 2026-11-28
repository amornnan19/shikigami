#!/bin/sh
set -eu

root=$(cd "$(dirname "$0")/.." && pwd)
identity=$(security find-identity -v -p codesigning | sed -n 's/.*"\(Apple Development: .*\)"$/\1/p' | head -n 1)

if [ -z "$identity" ]; then
  echo "No valid Apple Development signing identity found. Sign in to Xcode with an Apple ID to create one." >&2
  exit 1
fi

cd "$root"
APPLE_SIGNING_IDENTITY="$identity" bun run app:build
