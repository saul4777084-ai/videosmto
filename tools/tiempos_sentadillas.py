"""
"¿Qué le pasa a tu cuerpo si haces 20 sentadillas al día durante 30 días?" — guion y tiempos.

Mismo sistema que el vídeo de la Coca-Cola (tools/tiempos_cola.py):
  1. duración de cada frase: la real de la locución (src/videos/sentadillas/voz.json, de tools/voz_sentadillas.py)
     o, si aún no hay voz, una estimación por sílabas;
  2. escribe src/videos/sentadillas/tiempos.json (escenas, frases y subtítulos palabra a palabra);
  3. escribe los textos para grabar la voz y los subtítulos:
       guiones/sentadillas-30-dias.md               guion con el segundo en que empieza cada frase
       guiones/sentadillas-30-dias-elevenlabs.txt   texto con pausas <break> para ElevenLabs
       out/sentadillas-30-dias.srt                  subtítulos en español

Uso:  python3 tools/tiempos_sentadillas.py
"""
import json
import os
import sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(RAIZ, 'tools'))
from tiempos_cola import hms, medir, mmss, trocear  # noqa: E402

SLUG = 'sentadillas-30-dias'
DIR = os.path.join(RAIZ, 'src', 'videos', 'sentadillas')

# (id, título de la escena, inicio mínimo, [(texto en pantalla, texto para la voz, pausa después)])
ESCENAS = [
    ('intro', 'INTRODUCCIÓN', 0.0, [
        ('¿Qué le pasa a tu cuerpo si haces 20 sentadillas al día durante 30 días?',
         '¿Qué le pasa a tu cuerpo si haces veinte sentadillas al día durante treinta días?', 0.5),
        ('Vamos a verlo por dentro, sentadilla a sentadilla.',
         'Vamos a verlo por dentro, sentadilla a sentadilla.', 0.0),
    ]),
    ('rep1', '1 SENTADILLA', 7.0, [
        ('1 sentadilla. Tu cerebro manda una señal por los nervios, y los músculos de tus piernas se contraen.',
         'Una sentadilla. Tu cerebro manda una señal por los nervios, y los músculos de tus piernas se contraen.', 0.4),
        ('Tus cuádriceps y tus glúteos, de los músculos más grandes del cuerpo, hacen casi todo el trabajo.',
         'Tus cuádriceps y tus glúteos, de los músculos más grandes del cuerpo, hacen casi todo el trabajo.', 0.0),
    ]),
    ('rep20', '20 SENTADILLAS', 0.0, [
        ('20 sentadillas. Tu corazón late más rápido y lleva más sangre a tus piernas.',
         'Veinte sentadillas. Tu corazón late más rápido y lleva más sangre a tus piernas.', 0.4),
        ('Y tus músculos absorben azúcar de la sangre sin necesitar insulina.',
         'Y tus músculos absorben azúcar de la sangre sin necesitar insulina.', 0.0),
    ]),
    ('dia1', '1 DÍA', 0.0, [
        ('1 día. Pueden aparecer agujetas: pequeñas roturas en las fibras de tus músculos.',
         'Un día. Pueden aparecer agujetas: pequeñas roturas en las fibras de tus músculos.', 0.4),
        ('No es ácido láctico: es tu cuerpo reparando las fibras para hacerlas más fuertes.',
         'No es ácido láctico: es tu cuerpo reparando las fibras para hacerlas más fuertes.', 0.0),
    ]),
    ('sem1', '1 SEMANA', 0.0, [
        ('1 semana. Las sentadillas ya te cuestan menos.',
         'Una semana. Las sentadillas ya te cuestan menos.', 0.4),
        ('Tu cerebro aprende el movimiento: activa más fibras a la vez y con mejor coordinación.',
         'Tu cerebro aprende el movimiento: activa más fibras a la vez y con mejor coordinación.', 0.0),
    ]),
    ('mes1', '1 MES', 0.0, [
        ('1 mes. Tienes más fuerza en las piernas, y subir escaleras te cuesta menos.',
         'Un mes. Tienes más fuerza en las piernas, y subir escaleras te cuesta menos.', 0.4),
        ('Un estudio clásico lo midió: las primeras semanas, la fuerza viene sobre todo de tu sistema nervioso; después, el músculo empieza a crecer.',
         'Un estudio clásico lo midió: las primeras semanas, la fuerza viene sobre todo de tu sistema nervioso; después, el músculo empieza a crecer.', 0.4),
        ('Y la carga ayuda a mantener fuertes tus huesos, y unos muslos fuertes sujetan mejor tus rodillas.',
         'Y la carga ayuda a mantener fuertes tus huesos, y unos muslos fuertes sujetan mejor tus rodillas.', 0.0),
    ]),
    ('final', 'FINAL', 0.0, [
        ('Baja despacio, con la espalda recta y los talones en el suelo.',
         'Baja despacio, con la espalda recta y los talones en el suelo.', 0.4),
        ('Si tienes una lesión o te duelen las rodillas, consulta antes con un profesional.',
         'Si tienes una lesión o te duelen las rodillas, consulta antes con un profesional.', 0.5),
        ('¿Cuántas sentadillas harías hoy?',
         '¿Cuántas sentadillas harías hoy?', 0.0),
    ]),
]
RETARDO_INICIO = 0.6   # imagen antes de la primera palabra de cada escena
COLA_ESCENA = 0.9      # imagen después de la última palabra de cada escena
COLA_FINAL = 2.6       # final del vídeo sin voz


def voz_grabada():
    ruta = os.path.join(DIR, 'voz.json')
    if not os.path.exists(ruta):
        return None
    with open(ruta, encoding='utf-8') as f:
        return json.load(f)['frases']


def main():
    escenas, frases_json, subs = [], [], []
    t = 0.0
    k = 0
    grabada = voz_grabada()
    if grabada:
        print('usando la duración real de la locución (src/videos/sentadillas/voz.json)')
    for eid, titulo, inicio_min, frases in ESCENAS:
        inicio = max(inicio_min, t)
        cursor = inicio + RETARDO_INICIO
        for texto, voz, pausa in frases:
            g = grabada[k] if grabada else None
            if g and g['texto'] != texto:
                raise SystemExit(f'voz.json no corresponde al guion: "{g["texto"]}" ≠ "{texto}". Vuelve a ejecutar tools/voz_sentadillas.py')
            dur = g['dur'] if g else medir(voz, k)
            k += 1
            palabras_txt = texto.split()
            if g:
                tp = [cursor + v for v in g['palabras']]
            else:
                tot = len(texto)
                tp, acum = [], 0
                for w in palabras_txt:
                    tp.append(cursor + dur * acum / tot)
                    acum += len(w) + 1
            frases_json.append({'escena': eid, 'texto': texto, 'voz': voz, 'inicio': round(cursor, 3), 'fin': round(cursor + dur, 3), 'pausa': pausa,
                                'palabras': [round(v, 3) for v in tp]})
            j = 0
            for l in trocear(texto):
                n = len(l.split())
                ini = tp[j]
                fin = tp[j + n] if j + n < len(tp) else cursor + dur
                subs.append({'texto': l, 'inicio': round(ini, 3), 'fin': round(fin, 3), 'palabras': [round(v, 3) for v in tp[j:j + n]]})
                j += n
            cursor += dur + pausa
        t = cursor + COLA_ESCENA
        escenas.append({'id': eid, 'titulo': titulo, 'inicio': round(inicio, 3)})
    total = t + COLA_FINAL - COLA_ESCENA
    for i, e in enumerate(escenas):
        e['fin'] = escenas[i + 1]['inicio'] if i + 1 < len(escenas) else round(total, 3)

    os.makedirs(DIR, exist_ok=True)
    with open(os.path.join(DIR, 'tiempos.json'), 'w', encoding='utf-8') as f:
        json.dump({'duracion': round(total, 3), 'escenas': escenas, 'frases': frases_json, 'subtitulos': subs}, f, ensure_ascii=False, indent=1)

    os.makedirs(os.path.join(RAIZ, 'out'), exist_ok=True)
    with open(os.path.join(RAIZ, 'out', f'{SLUG}.srt'), 'w', encoding='utf-8') as f:
        for i, s in enumerate(subs, 1):
            f.write(f"{i}\n{hms(s['inicio'])} --> {hms(s['fin'])}\n{s['texto']}\n\n")

    lineas = []
    for e in escenas:
        fr = [x for x in frases_json if x['escena'] == e['id']]
        partes = []
        for x in fr:
            partes.append(x['voz'])
            if x is not fr[-1] and x['pausa'] >= 0.3:
                partes.append(f'<break time="{x["pausa"]:.1f}s" />')
        lineas.append(' '.join(partes))
    with open(os.path.join(RAIZ, 'guiones', f'{SLUG}-elevenlabs.txt'), 'w', encoding='utf-8') as f:
        f.write('\n<break time="1.5s" />\n'.join(lineas) + '\n')

    md = ['# ¿Qué le pasa a tu cuerpo si haces 20 sentadillas al día durante 30 días?', '',
          f'Narración (voz masculina grave, natural y expresiva). Duración del vídeo: {total:.1f} s.', '',
          'El minuto:segundo indica cuándo empieza cada frase en el vídeo.', '',
          '> Plazos orientativos; cada persona es distinta. Con lesiones o dolor de rodillas, consultar a un profesional.',
          '> Estudio citado: Moritani y deVries, American Journal of Physical Medicine 1979 (8 semanas de entrenamiento:',
          '> al principio la fuerza se debe sobre todo a factores nerviosos; después, a que el músculo crece).', '']
    for e in escenas:
        md += [f"## {e['titulo']}  ·  {mmss(e['inicio'])} – {mmss(e['fin'])}", '']
        for x in frases_json:
            if x['escena'] == e['id']:
                md.append(f"- **{mmss(x['inicio'])}** — {x['voz']}")
        md.append('')
    md += ['## Texto completo (para copiar y pegar)', '']
    md += [' '.join(x['voz'] for x in frases_json if x['escena'] == e['id']) + '\n' for e in escenas]
    with open(os.path.join(RAIZ, 'guiones', f'{SLUG}.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(md))

    for e in escenas:
        print(f"{e['id']:6s} {e['inicio']:6.2f} → {e['fin']:6.2f}")
    print('duración total', round(total, 2), 's')


if __name__ == '__main__':
    main()
