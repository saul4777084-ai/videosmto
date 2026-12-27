#!/usr/bin/env bash
# Renderiza "ComerDespacio30Dias" (imagen, sin audio) por tramos y los une en out/comer-despacio-30-dias.mp4.
# Cada tramo es un proceso aparte: si se interrumpe, al relanzar se saltan los tramos ya hechos.
# DESDE/HASTA (índices de tramo) permiten repartir el render en varias tandas; el vídeo se une
# cuando están todos los tramos.
set -euo pipefail
cd "$(dirname "$0")/.."
TOTAL=$(node -e "const t=require('./src/videos/despacio/tiempos.json'); console.log(Math.round(t.duracion*30))")
TRAMO=${TRAMO:-300}
DESDE=${DESDE:-0}
HASTA=${HASTA:-999}
DIR=out/tramos-despacio
mkdir -p "$DIR"
: > "$DIR/lista.txt"
i=0
faltan=0
for ((a=0; a<TOTAL; a+=TRAMO)); do
  b=$((a+TRAMO-1)); ((b>=TOTAL)) && b=$((TOTAL-1))
  f="$DIR/t$i.mp4"
  if [ ! -s "$f" ] && ((i>=DESDE && i<HASTA)); then
    echo "tramo $i: fotogramas $a-$b"
    rm -f "$f.tmp.mp4"
    touch "$DIR/.marca"
    npx remotion render src/index-despacio.ts ComerDespacio30Dias "$f.tmp.mp4" --frames=$a-$b --muted --gl=swangle --timeout=300000 \
      --concurrency=${CONC:-4} --crf=19 --pixel-format=yuv420p --log=error
    mv "$f.tmp.mp4" "$f"
    # cada render deja una copia del paquete (~0,5 GB) en /tmp: se borra al acabar el tramo
    find /tmp -maxdepth 1 -name 'remotion-webpack-bundle-*' -newer "$DIR/.marca" -exec rm -rf {} + || true
  fi
  [ -s "$f" ] || faltan=$((faltan+1))
  echo "file 't$i.mp4'" >> "$DIR/lista.txt"
  i=$((i+1))
done
if ((faltan>0)); then echo "faltan $faltan tramos"; exit 0; fi
ffmpeg -loglevel error -y -f concat -safe 0 -i "$DIR/lista.txt" -c copy -movflags +faststart out/comer-despacio-30-dias.mp4
echo "listo: out/comer-despacio-30-dias.mp4"
