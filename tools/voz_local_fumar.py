"""
Locución provisional (sin conexión) para "¿Qué le pasa a tu cuerpo si dejas de fumar hoy?".

Lee cada frase del guion (tools/tiempos_fumar.py) con Piper (voz es_ES-davefx-medium) y las une con
las mismas pausas que el texto para ElevenLabs. Escribe public/fumar/voz_local.wav, que se encaja en
el vídeo igual que una grabación:  python3 tools/voz_fumar.py public/fumar/voz_local.wav

Para cambiarla por tu voz o por ElevenLabs, graba guiones/dejar-de-fumar-elevenlabs.txt y pasa ese
audio a tools/voz_fumar.py.
"""
import os
import subprocess
import sys
import tempfile
import urllib.request
import wave

import numpy as np

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(RAIZ, 'tools'))
import tiempos_fumar  # noqa: E402

MODELO = os.path.join(RAIZ, 'tools', 'voces', 'es_ES-davefx-medium.onnx')
SR = 22050
URL = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_ES/davefx/medium/es_ES-davefx-medium.onnx'


def asegurar_modelo():
    for ext in ('', '.json'):
        if not os.path.exists(MODELO + ext):
            print('descargando', os.path.basename(MODELO + ext))
            urllib.request.urlretrieve(URL + ext, MODELO + ext)


def leer(ruta):
    with wave.open(ruta) as w:
        return np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768


def main():
    asegurar_modelo()
    trozos = []
    with tempfile.TemporaryDirectory() as tmp:
        for k, (_, _, _, frases) in enumerate(tiempos_fumar.ESCENAS):
            if k:
                trozos.append(np.zeros(int(1.5 * SR)))
            for j, (_, voz, pausa) in enumerate(frases):
                ruta = os.path.join(tmp, f'{k}_{j}.wav')
                subprocess.run(['python3', '-m', 'piper', '-m', MODELO, '-c', MODELO + '.json', '-f', ruta, '--length-scale', '1.04', '--sentence-silence', '0.25'],
                               input=voz.encode('utf-8'), check=True, capture_output=True)
                x = leer(ruta)
                trozos.append(x)
                if j < len(frases) - 1:
                    trozos.append(np.zeros(int(max(0.3, pausa) * SR)))
    x = np.concatenate([np.zeros(int(0.1 * SR))] + trozos + [np.zeros(int(0.5 * SR))])
    x = x / np.max(np.abs(x)) * 0.89
    salida = os.path.join(RAIZ, 'public', 'fumar', 'voz_local.wav')
    with wave.open(salida, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    print('locución provisional:', os.path.relpath(salida, RAIZ), f'({len(x) / SR:.1f} s)')


if __name__ == '__main__':
    main()
