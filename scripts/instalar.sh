#!/usr/bin/env bash
# Instala todo lo necesario para trabajar con este proyecto (Linux, Mac o WSL).
# Uso, desde la carpeta del proyecto:  bash scripts/instalar.sh
# Se puede repetir sin problema: lo que ya está instalado se salta.
set -e
cd "$(dirname "$0")/.."

falta() { echo "❌ Falta $1. $2"; exit 1; }
command -v node >/dev/null || falta "Node.js (versión 20 o más)" "Descárgalo de https://nodejs.org"
command -v python3 >/dev/null || falta "Python 3" "Descárgalo de https://python.org"
command -v ffmpeg >/dev/null || falta "ffmpeg" "Mac: brew install ffmpeg · Linux: sudo apt install ffmpeg"
command -v git >/dev/null || falta "git" "Descárgalo de https://git-scm.com"

echo "▶ 1/3 Librerías de vídeo (Remotion)…"
npm install --loglevel=error

echo "▶ 2/3 Librerías de Python (voz, sonidos, subtítulos, mapas, publicador)…"
python3 -m pip install --quiet --upgrade \
  numpy scipy pillow scikit-image opencv-python-headless sherpa-onnx edge-tts yt-dlp anthropic \
  || echo "⚠️  Alguna librería de Python no se instaló; mira el error de arriba."
python3 -m pip install --quiet rasterio || echo "⚠️  rasterio no se instaló: solo hace falta para los mapas satélite."

echo "▶ 3/3 Modelo para alinear la voz con los subtítulos (~490 MB, solo la primera vez)…"
CACHE="$HOME/.cache/becario-reels"
MODELO="sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8"
if [ -d "$CACHE/$MODELO" ]; then
  echo "   ya estaba"
else
  mkdir -p "$CACHE"
  curl -fL --progress-bar -o "$CACHE/$MODELO.tar.bz2" \
    "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/$MODELO.tar.bz2"
  tar -xjf "$CACHE/$MODELO.tar.bz2" -C "$CACHE" && rm "$CACHE/$MODELO.tar.bz2"
fi

echo
echo "✅ Listo. Para ver los vídeos en el editor:  npm run dev"
echo "   (Las claves de ElevenLabs, TikTok, YouTube, Facebook y Claude no vienen en el repositorio: cada uno pone las suyas.)"
