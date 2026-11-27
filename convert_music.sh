#!/usr/bin/env bash
# Run from your project folder:  bash convert_music.sh
# Makes an .mp3 next to every .wav in public/music/ (V0-quality VBR ~245 kbps, near-transparent).
# Your originals are kept; delete or move the .wav files out of public/ before you deploy.

set -e
cd "$(dirname "$0")/public/music"
for f in *.wav; do
  [ -e "$f" ] || { echo "no .wav files found"; exit 0; }
  ffmpeg -y -loglevel error -i "$f" -codec:a libmp3lame -q:a 0 "${f%.wav}.mp3" && echo "converted $f"
done
ls -lh *.mp3