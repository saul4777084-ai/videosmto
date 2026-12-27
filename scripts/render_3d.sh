#!/bin/sh
# uso: render_3d.sh COMPOSICION FOTOGRAMAS NOMBRE — render 3D por tramos de 400 fotogramas (salta los ya hechos) + audio entero de una pasada; luego une
cd /home/user/videosmto
ID=$1; N=$2; NOM=$3
mkdir -p out/tramos_$NOM
A=0
while [ $A -lt $N ]; do
  B=$((A+399)); [ $B -ge $N ] && B=$((N-1))
  F=out/tramos_$NOM/$(printf %05d $A).mp4
  if [ ! -f $F ]; then
    npx remotion render $ID $F.tmp.mp4 --frames=$A-$B --gl=swangle --browser-executable=/opt/pw-browsers/chromium --concurrency=1 --muted > out/$NOM.log 2>&1 && mv $F.tmp.mp4 $F
  fi
  A=$((B+1))
done
[ -f out/${NOM}_audio.wav ] || npx remotion render $ID out/${NOM}_audio.wav --codec=wav --browser-executable=/opt/pw-browsers/chromium > out/${NOM}_audio.log 2>&1
ls out/tramos_$NOM/*.mp4 | grep -v tmp | sed "s#^out/tramos_$NOM/#file '#; s#\$#'#" > out/tramos_$NOM/lista.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/tramos_$NOM/lista.txt -i out/${NOM}_audio.wav -map 0:v -map 1:a \
  -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 160k -movflags +faststart -shortest out/reel-$NOM.tmp.mp4 \
  && mv out/reel-$NOM.tmp.mp4 videos/reel-$NOM.mp4
ls -la videos/reel-$NOM.mp4
