#!/usr/bin/env bash
# make_reel.sh — clip (or still) → 1080x1920 reel, captions burned in
# usage: ./make_reel.sh input.mp4 [captions.ass|captions.srt] [music.mp3]
set -euo pipefail
IN="${1:?usage: ./make_reel.sh input.mp4 [captions] [music]}"
SUB="${2:-}"; MUSIC="${3:-}"
OUT="reel_$(date +%Y%m%d_%H%M%S).mp4"

# 9:16 fill-and-crop: never squeezes the picture, crops the overflow instead
VF="scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,format=yuv420p"

if [ -n "$SUB" ]; then
  # .ass from hooks.py carries its own 1080x1920 style; .srt gets a plain style
  case "$SUB" in
    *.ass) VF="$VF,subtitles='$SUB'" ;;
    *)     VF="$VF,subtitles='$SUB':force_style='FontName=Sans,FontSize=22,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H00101010,BorderStyle=1,Outline=3,Shadow=1,MarginV=180,Alignment=2'" ;;
  esac
fi

if [ -n "$MUSIC" ]; then
  ffmpeg -y -i "$IN" -stream_loop -1 -i "$MUSIC" -vf "$VF" \
    -map 0:v:0 -map 1:a:0 -shortest -c:v libx264 -preset medium -crf 23 \
    -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
else
  ffmpeg -y -i "$IN" -vf "$VF" -an -c:v libx264 -preset medium -crf 23 \
    -pix_fmt yuv420p -movflags +faststart "$OUT"
fi
echo "wrote $OUT"