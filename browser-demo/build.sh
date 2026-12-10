#!/usr/bin/env bash
# Builds the static browser demo published at https://yakov-ashgar27.github.io/demo/featureledger/
# The data is the live demo's own API answers, recorded by the "demo api snapshot" workflow
# (scripts/capture_demo_api.py) on the ci/demo-snapshot branch.
# Needs node 20+ and a node_modules folder with react, react-dom, esbuild, tailwindcss (v4) and d3-shape:
#   DEMO_NODE_MODULES=/path/to/node_modules ./browser-demo/build.sh [out-dir]
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="${1:-$here/dist}"
rm -rf "$here/.build" && mkdir -p "$here/.build" "$out"
cp -r "$here/../web" "$here/.build/app"
cp -r "$here/overlay/." "$here/.build/app/"
cp -r "$here/common" "$here/.build/common"
node "$here/common/build.mjs" "$here/.build/app" "$out"
git -C "$here/.." fetch -q --depth 1 origin ci/demo-snapshot
git -C "$here/.." show FETCH_HEAD:snapshot/api.json > "$out/api.json"
