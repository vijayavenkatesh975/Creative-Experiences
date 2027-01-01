#!/bin/sh
set -eu
mkdir -p public/assets/thumb public/assets/portrait
for asset in public/f*.webp public/b*.webp; do
  case "$asset" in
    public/f*) ffmpeg -loglevel error -y -i "$asset" -vf "scale=96:96:force_original_aspect_ratio=decrease:flags=lanczos" -c:v libwebp -quality 85 "public/assets/thumb/${asset##*/}"
      width=256 ;;
    *) width=212 ;;
  esac
  ffmpeg -loglevel error -y -i "$asset" -vf "scale=$width:-2:flags=lanczos" -c:v libwebp -quality 91 "public/assets/portrait/${asset##*/}"
done
