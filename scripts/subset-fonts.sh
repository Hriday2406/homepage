#!/bin/sh
# Cuts Geist and Geist Mono (from the geist package) down to the characters this site uses,
# into src/app/fonts/, which app/layout.tsx loads. The full fonts also carry Cyrillic, Greek
# and extended Latin, about 70 KB each; these come to about 32 KB. Run it by hand
# (sh scripts/subset-fonts.sh) after updating geist, or when the copy starts using a
# character that isn't in the list below: one that isn't kept shows in the fallback font.
# It isn't part of the build. Needs fontTools: pip install fonttools brotli
set -eu
cd "$(dirname "$0")/.."

# Basic Latin and Latin-1 (© ° · × ÷), the general punctuation block (– — • … ’ “ ”),
# € ₹ ™, the arrows (← ↑ → ↓ ↗), the minus sign, ✓ and ✦. Every OpenType feature stays
# (tabular figures, kerning), and so do the name records, which hold the licence.
UNICODES="U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+20B9,U+2122,U+2190-2199,U+2212,U+2713,U+2726"
SRC=node_modules/geist/dist/fonts
OUT=src/app/fonts

subset() {
  python3 -m fontTools.subset "$1" --output-file="$2" --flavor=woff2 \
    --unicodes="$UNICODES" --layout-features='*' --name-IDs='*'
}

mkdir -p "$OUT"
subset "$SRC/geist-sans/Geist-Variable.woff2" "$OUT/geist-latin.woff2"
subset "$SRC/geist-mono/GeistMono-Variable.woff2" "$OUT/geist-mono-latin.woff2"
# The fonts are under the SIL Open Font License, which travels with modified copies.
cp node_modules/geist/LICENSE.txt "$OUT/Geist-OFL.txt"
ls -l "$OUT"
