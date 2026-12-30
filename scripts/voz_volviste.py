"""Voz de «Felicidades, volviste con él»: cada frase por separado, con pausas de comedia a medida (edge-tts)."""
import asyncio, os, subprocess, sys, tempfile
import numpy as np, edge_tts
PROXY = os.environ.get("HTTPS_PROXY") or None
# (texto, pausa después en s, velocidad %, tono Hz)
F = [
 ("Felicidades, reina: volviste con él.", .22, 2, 0), ("Por quinta vez.", .38, -4, -6), ("Seguro que ahora sí cambió…", .42, 4, 4), ("de perfume.", .6, -4, -8),
 ("Tranquila, no eres la única: en un estudio con jóvenes, el 44 por ciento había vuelto con un ex.", .25, 12, 0), ("Qué alivio, ¿no?", .2, 4, 4), ("Son un montón.", .5, 0, -6),
 ("Y no es que seas tonta.", .3, 6, 0), ("Es que tu ex funciona como una tragamonedas.", .5, 6, 0),
 ("Lunes: te ignora.", .22, 8, 0), ("Martes: te ignora.", .22, 8, -3), ("Miércoles:", .12, 6, 6), ("mi vida, te extraño.", .25, -6, 10), ("¡Premio!", .25, 6, 14), ("Y ahí vas tú, a meter otra moneda.", .5, 6, -4),
 ("Se llama refuerzo intermitente:", .2, 6, 0), ("el premio que llega a ratos, sin avisar, es el que más cuesta soltar.", .5, 9, 0),
 ("Por eso el que te contesta siempre te parece aburrido,", .12, 12, 0), ("y el que te deja en visto, misterioso.", .4, 4, 4), ("No es misterioso, mi amor.", .4, 2, -4), ("Está durmiendo.", .75, -4, -10),
 ("Además, al ver la foto de un ex, en el cerebro se encienden zonas relacionadas con las adicciones.", .28, 13, 0), ("O sea: casi casi estás en rehabilitación.", .5, 6, 0),
 ("¿La buena noticia?", .2, 6, 6), ("Con los días, parte de esa reacción se va apagando.", .28, 8, 0), ("Eso sí: deja de meterle monedas.", .5, 4, -4),
 ("Porque en el casino siempre gana la casa.", .32, 6, 0), ("Y la casa, reina, ni te contestó el mensaje.", .6, 0, -6),
 ("Etiqueta a la amiga que dice que esta vez sí es diferente.", .9, 6, 0),
]
SR = 44100
async def una(t, r, h, ruta):
    await edge_tts.Communicate(t, sys.argv[2], rate=f"{r:+d}%", pitch=f"{h:+d}Hz", proxy=PROXY).save(ruta)
async def main():
    with tempfile.TemporaryDirectory() as d:
        for a in range(0, len(F), 6):
            await asyncio.gather(*[una(t, r, h, f"{d}/{a+i}.mp3") for i, (t, _, r, h) in enumerate(F[a:a+6])])
        partes = []
        for i, f in enumerate(F):
            x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{d}/{i}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
            v = np.flatnonzero(np.abs(x) > .006); x = x[max(0, v[0] - 900):v[-1] + 2600]
            partes += [x, np.zeros(int(f[1] * SR), np.float32)]
        y = np.concatenate(partes)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", "44100", "-b:a", "160k", sys.argv[1]], input=y.tobytes(), check=True)
    print(round(len(y) / SR, 2), "s")
asyncio.run(main())
