#!/usr/bin/env bash
# Render one chunk: render-chunk.sh <label>-f<first>-<last> <output.mp4>   (film frames at 30 fps, both ends included)
# The render engine is licensed and is NOT part of this public repo. ENGINE_DIR points to a folder with engine/ and tools/;
# in Actions the workflow downloads it from a private repo before this script runs and deletes it afterwards.
set -euo pipefail
[[ "$1" =~ -f([0-9]{4})-([0-9]{4})$ ]] || { echo "ID potongan harus berakhir -fNNNN-NNNN: $1" >&2; exit 2; }
a=$((10#${BASH_REMATCH[1]})); b=$((10#${BASH_REMATCH[2]})); (( b >= a )) || { echo "rentang frame terbalik: $1" >&2; exit 2; }
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd); mkdir -p "$(dirname "$2")"; out=$(cd "$(dirname "$2")" && pwd)/$(basename "$2")
work=$(mktemp -d "${RUNNER_TEMP:-/tmp}/render.XXXXXX"); trap 'rm -rf "$work"' EXIT

[[ -d "${ENGINE_DIR:-}/engine" && -f "${ENGINE_DIR:-}/tools/render.mjs" ]] || { echo "Mesin render belum tersedia: ENGINE_DIR harus berisi engine/ dan tools/" >&2; exit 3; }
command -v ffmpeg >/dev/null || { sudo apt-get update -qq; sudo apt-get install -y -qq --no-install-recommends ffmpeg libegl-mesa0 libgl1-mesa-dri; }

mkdir -p "$work/episodes"
cp -R "$ENGINE_DIR/engine" "$work/episodes/ep"; cp -R "$ENGINE_DIR/tools" "$work/tools"; cp -R "$here/scene/." "$work/episodes/ep/"
# caption font: Montserrat (SIL Open Font License), fixed official version, checked before use
font=$work/episodes/ep/core/Montserrat.ttf
[[ -f "$font" ]] || curl -fsSL --retry 3 -o "$font" 'https://raw.githubusercontent.com/google/fonts/76fca9fd0bb4ea46583f92e978660f3984ab9442/ofl/montserrat/Montserrat%5Bwght%5D.ttf'
echo "0f7b311b2f3279e4eef9b2f968bcdbab6e28f4daeb1f049f4f278a902bcd82f7  $font" | sha256sum -c --quiet
cp "$here/package.json" "$here/package-lock.json" "$work/"
cd "$work"; npm ci --silent --no-audit --no-fund --ignore-scripts
t() { awk -v f="$1" 'BEGIN { printf "%.6f", f / 30 }'; }
node tools/render.mjs episodes/ep/index.html --q "${RENDER_Q:-s=1&nocap=1}" --t0 "$(t "$a")" --t1 "$(t $((b + 1)))" --out "$out"
