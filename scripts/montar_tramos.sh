#!/bin/sh
# une los tramos de vídeo + el audio corregido (parche_audio.py) y comprime
cd /home/user/videosmto
NOM=$1
ls out/tramos_$NOM/*.mp4 | grep -v tmp | sed "s#^out/tramos_$NOM/#file '#; s#\$#'#" > out/tramos_$NOM/lista.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/tramos_$NOM/lista.txt -f f32le -ar 48000 -ac 2 -i out/${NOM}_audio.f32 -map 0:v -map 1:a \
  -c:v libx264 -crf 25 -maxrate 2600k -bufsize 5200k -preset slow -pix_fmt yuv420p \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 128k -movflags +faststart -shortest out/reel-$NOM.tmp.mp4 && mv out/reel-$NOM.tmp.mp4 videos/reel-$NOM.mp4
ls -la videos/reel-$NOM.mp4
