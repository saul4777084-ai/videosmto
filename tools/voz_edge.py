"""
Genera una locución con una voz neuronal de Microsoft (edge-tts) a partir del texto para ElevenLabs
(guiones/<slug>-elevenlabs.txt): cada trozo entre pausas <break time="Xs" /> se sintetiza aparte y se une
con silencios de esa duración. El resultado se encaja después con tools/voz_<video>.py como cualquier voz.

Uso:  python3 tools/voz_edge.py guiones/<slug>-elevenlabs.txt public/<dir>/voz_edge.mp3 [voz] [velocidad]
      (voz por defecto es-ES-AlvaroNeural; velocidad, p. ej. +5%)
"""
import asyncio
import os
import re
import subprocess
import sys
import tempfile

import certifi

# el proxy de la sesión usa su propia CA
if os.path.exists('/root/.ccr/ca-bundle.crt'):
    certifi.where = lambda: '/root/.ccr/ca-bundle.crt'
import edge_tts  # noqa: E402

entrada, salida = sys.argv[1], sys.argv[2]
VOZ = sys.argv[3] if len(sys.argv) > 3 else 'es-ES-AlvaroNeural'
VEL = sys.argv[4] if len(sys.argv) > 4 else '+0%'
texto = open(entrada, encoding='utf-8').read().replace('\n', ' ')
trozos = re.split(r'<break time="([\d.]+)s" />', texto)


async def sintetizar(t, ruta):
    await edge_tts.Communicate(t, VOZ, rate=VEL).save(ruta)


with tempfile.TemporaryDirectory() as tmp:
    lista = []
    for i in range(0, len(trozos), 2):
        t = trozos[i].strip()
        if t:
            r = os.path.join(tmp, f'f{i}.wav')
            asyncio.run(sintetizar(t, r + '.mp3'))
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', r + '.mp3', '-ar', '44100', '-ac', '1', r], check=True)
            lista.append(r)
        if i + 1 < len(trozos):
            s = os.path.join(tmp, f's{i}.wav')
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', f'anullsrc=r=44100:cl=mono', '-t', trozos[i + 1], s], check=True)
            lista.append(s)
    with open(os.path.join(tmp, 'lista.txt'), 'w') as f:
        f.writelines(f"file '{x}'\n" for x in lista)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(tmp, 'lista.txt'), '-b:a', '192k', salida], check=True)
print('voz:', salida)
