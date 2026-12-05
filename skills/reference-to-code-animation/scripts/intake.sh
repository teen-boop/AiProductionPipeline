#!/usr/bin/env bash
# Reference intake: fetch a post (X/Twitter via the public fxtwitter API) or take a local video, download the media,
# and cut it into the sheets the breakdown needs.
#   intake.sh <x.com status URL | local .mp4> <out_dir> [fps_sheet=2]
# Output in out_dir: post.json (for URLs), ref.mp4, sheet.jpg (whole clip), frames/ (4 fps), quad_*.jpg
# (2x2 split-screen quadrants, transition strips at 6 fps), still_*.jpg (full-res stills at 10/50/90 %).
set -euo pipefail
SRC="$1"; OUT="$2"; FPS="${3:-2}"
mkdir -p "$OUT/frames"
if [[ "$SRC" =~ ^https?://(x|twitter)\.com/([^/]+)/status/([0-9]+) ]]; then
  USER="${BASH_REMATCH[2]}"; ID="${BASH_REMATCH[3]}"
  curl -s -A "Mozilla/5.0" "https://api.fxtwitter.com/$USER/status/$ID" -o "$OUT/post.json"
  python3 - "$OUT/post.json" <<'PY'
import json, sys
t = json.load(open(sys.argv[1]))['tweet']
print('TEXT:', t['text'][:500])
for m in (t.get('media') or {}).get('all', []):
    print('MEDIA:', m['type'], m.get('duration'), m['width'], 'x', m['height'])
PY
  URL=$(python3 -c "import json,sys;m=(json.load(open('$OUT/post.json'))['tweet'].get('media') or {}).get('all',[]);v=[x for x in m if x['type'] in ('video','gif')];print(v[0]['url'] if v else (m[0]['url'] if m else ''))")
  [ -z "$URL" ] && { echo "no media in post (try the user's Chrome)"; exit 1; }
  case "$URL" in *.mp4*) curl -s -L -o "$OUT/ref.mp4" "$URL";; *) curl -s -L -o "$OUT/ref.jpg" "$URL"; echo "image post: $OUT/ref.jpg"; exit 0;; esac
else
  cp "$SRC" "$OUT/ref.mp4"
fi
V="$OUT/ref.mp4"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
ffprobe -v error -show_streams "$V" | grep -E "codec_type|width|height|r_frame_rate" | paste -sd' ' -
ffmpeg -v error -y -i "$V" -vf "fps=$FPS,scale=480:-1,tile=5x6" -frames:v 1 "$OUT/sheet.jpg"
ffmpeg -v error -y -i "$V" -vf "fps=4,scale=640:-1" "$OUT/frames/%04d.jpg"
for p in 10 50 90; do ffmpeg -v error -y -ss "$(python3 -c "print($DUR*$p/100)")" -i "$V" -frames:v 1 -vf scale=1400:-1 "$OUT/still_$p.jpg"; done
# quadrant strips for 2x2 split-screen showcase videos (ignore when the video is a single scene)
for q in "0:0" "1:0" "0:1" "1:1"; do X=${q%:*}; Y=${q#*:}
  ffmpeg -v error -y -i "$V" -vf "fps=6,crop=iw/2:ih/2:iw/2*$X:ih/2*$Y,scale=400:-1,tile=4x6" -frames:v 1 "$OUT/quad_${X}${Y}.jpg"; done
echo "duration ${DUR}s -> $OUT (sheet.jpg, still_*.jpg, quad_*.jpg, frames/)"
