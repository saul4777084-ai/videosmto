#!/bin/bash
# render por tramos de 400 fotogramas (sobrevive a reinicios): salta los tramos ya hechos
cd /home/user/videosmto
for C in ${@:-ReelTitanic:2000:titanic ReelPompeya:1901:pompeya}; do
  ID=${C%%:*}; R=${C#*:}; N=${R%%:*}; NOM=${R#*:}
  mkdir -p out/tramos_$NOM
  A=0
  while [ $A -lt $N ]; do
    B=$((A+399)); [ $B -ge $N ] && B=$((N-1))
    F=out/tramos_$NOM/$(printf %05d $A).mp4
    if [ ! -f $F ]; then
      npx remotion render $ID $F.tmp.mp4 --frames=$A-$B --browser-executable=/opt/pw-browsers/chromium --concurrency=1 > out/$NOM.log 2>&1 && mv $F.tmp.mp4 $F
    fi
    A=$((B+1))
  done
  echo "$NOM hecho" >> out/tramos_estado.txt
done
