#!/usr/bin/env bash
# Web encodes of the project films. Originals are read, never modified.
# Requires ffmpeg. Output: public/media/video/ (git-ignored; deploy to a CDN).
#
#   bash scripts/encode-videos.sh            # everything
#   bash scripts/encode-videos.sh showcase   # only the residence room clips
#   bash scripts/encode-videos.sh lifestyle  # only the lifestyle film (amenities page)
#   bash scripts/encode-videos.sh films      # all four films for the gallery
#
# HERO_START / HERO_LEN pick the drone segment for the ambient hero loop;
# confirm the timestamp with the creative team before encoding.
set -euo pipefail
SRC="$(cd "$(dirname "$0")/../.." && pwd)"
OUT="$(cd "$(dirname "$0")/.." && pwd)/public/media/video"
HERO_START="${HERO_START:-00:00:20}"
HERO_LEN="${HERO_LEN:-12}"
mkdir -p "$OUT"
ONLY="${1:-all}"

# 3. Residence showcase: short silent room loops cut from the walk-through
#    film (848x478 master, shown framed — never full-bleed). In/out points sit
#    just inside the film's own scene cuts (detected with ffmpeg scene filter).
encode_clip () { # $1 slug, $2 start s, $3 end s
  ffmpeg -v error -y -ss "$2" -to "$3" -i "$SRC/Walk through Video.mp4" -an \
    -vf "fps=30" -c:v libx264 -profile:v high -crf 22 -preset slow -pix_fmt yuv420p \
    -movflags +faststart "$OUT/showcase-$1.mp4"
  ffmpeg -v error -y -ss "$2" -i "$SRC/Walk through Video.mp4" -frames:v 1 -q:v 3 "$OUT/showcase-$1.jpg"
}
encode_showcase () {
  encode_clip living  140.90 146.75   # living / dining, then the view to the balcony
  encode_clip kitchen 147.05 152.90   # hob detail, then the kitchen
  encode_clip bath    153.20 158.60   # master bath, then the bathtub
  encode_clip bedroom 158.90 162.15   # a bedroom (the film does not name which)
  encode_clip balcony 162.45 169.75   # curtained door to the balcony, then the balcony at night
}
# Films (with audio), streamed on demand from a player.
encode_film () { # $1 source file, $2 slug, $3 max width, $4 poster time (s, default 5)
  ffmpeg -v error -y -i "$SRC/$1" -vf "scale='min($3,iw)':-2" -c:v libx264 -profile:v high -crf 23 \
    -preset slow -c:a aac -b:a 128k -movflags +faststart "$OUT/$2.mp4"
  ffmpeg -v error -y -ss "${4:-5}" -i "$SRC/$1" -frames:v 1 -vf "scale='min($3,iw)':-2" -q:v 3 "$OUT/$2-poster.jpg"
}

if [ "$ONLY" = "showcase" ]; then encode_showcase; ls -lh "$OUT"/showcase-*; exit 0; fi
# Gallery page: every film, plus a 960 px mobile encode of the 1080p location film.
if [ "$ONLY" = "films" ]; then
  # 1080p with a bitrate cap (plain CRF 23 produced 175 MB); poster: the tower marker over the metro at 1:16.
  ffmpeg -v error -y -i "$SRC/PURVA HERITAGE LOCATION VIDEO HD.mp4" -vf "scale=1920:-2" -c:v libx264 -profile:v high -crf 26 \
    -maxrate 3000k -bufsize 6000k -preset medium -c:a aac -b:a 128k -movflags +faststart "$OUT/location-film.mp4"
  ffmpeg -v error -y -ss 76 -i "$SRC/PURVA HERITAGE LOCATION VIDEO HD.mp4" -frames:v 1 -vf "scale=1280:-2" -q:v 3 "$OUT/location-film-poster.jpg"
  ffmpeg -v error -y -i "$SRC/PURVA HERITAGE LOCATION VIDEO HD.mp4" -vf "scale=960:-2" -c:v libx264 -profile:v high -crf 27 \
    -maxrate 1100k -bufsize 2200k -preset medium -c:a aac -b:a 96k -movflags +faststart "$OUT/location-film-960.mp4"
  encode_film "Walk through Video.mp4" walkthrough 848 141
  encode_film "Sustainability Video.mp4" sustainability 848 224
  [ -f "$OUT/lifestyle.mp4" ] || encode_film "Lifystyle Video.mp4" lifestyle 848 116
  ls -lh "$OUT"/*film* "$OUT"/walkthrough* "$OUT"/sustainability* "$OUT"/lifestyle*; exit 0
fi
# Amenities page: the lifestyle film only (poster: the tree deck at 1:56).
if [ "$ONLY" = "lifestyle" ]; then encode_film "Lifystyle Video.mp4" lifestyle 848 116; ls -lh "$OUT"/lifestyle*; exit 0; fi

# 1. Ambient hero loop: 1080p, no audio, ≤ ~4 MB.
ffmpeg -y -ss "$HERO_START" -t "$HERO_LEN" -i "$SRC/PURVA HERITAGE LOCATION VIDEO HD.mp4" \
  -an -vf "scale=1920:-2,fps=24" -c:v libx264 -profile:v high -crf 26 -preset slow \
  -movflags +faststart "$OUT/hero-loop.mp4"
ffmpeg -y -ss "$HERO_START" -t "$HERO_LEN" -i "$SRC/PURVA HERITAGE LOCATION VIDEO HD.mp4" \
  -an -vf "scale=1920:-2,fps=24" -c:v libvpx-vp9 -crf 36 -b:v 0 -row-mt 1 "$OUT/hero-loop.webm"
ffmpeg -y -ss "$HERO_START" -i "$SRC/PURVA HERITAGE LOCATION VIDEO HD.mp4" -frames:v 1 \
  -vf "scale=1920:-2" -q:v 3 "$OUT/hero-poster.jpg"

# 2. Films (encode_film is defined above).
encode_film "PURVA HERITAGE LOCATION VIDEO HD.mp4" location-film 1920
# The next three are 848x478 masters: never upscale. Replace when 1080p masters arrive.
encode_film "Walk through Video.mp4" walkthrough 848
encode_film "Lifystyle Video.mp4" lifestyle 848 116
encode_film "Sustainability Video.mp4" sustainability 848

encode_showcase
ls -lh "$OUT"
