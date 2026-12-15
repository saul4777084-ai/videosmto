"""
"¿Qué le pasa a tu cuerpo si tomas el sol 15 minutos al día durante 30 días?" — guion y tiempos.

Mismo sistema que el vídeo de la Coca-Cola (tools/tiempos_cola.py):
  1. duración de cada frase: la real de la locución (src/videos/sol/voz.json, de tools/voz_sol.py)
     o, si aún no hay voz, una estimación por sílabas;
  2. escribe src/videos/sol/tiempos.json (escenas, frases y subtítulos palabra a palabra);
  3. escribe los textos para grabar la voz y los subtítulos:
       guiones/sol-15-minutos.md               guion con el segundo en que empieza cada frase
       guiones/sol-15-minutos-elevenlabs.txt   texto con pausas <break> para ElevenLabs
       out/sol-15-minutos.srt                  subtítulos en español

Uso:  python3 tools/tiempos_sol.py
"""
import json
import os
import sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(RAIZ, 'tools'))
from tiempos_cola import hms, medir, mmss, trocear  # noqa: E402

SLUG = 'sol-15-minutos'
DIR = os.path.join(RAIZ, 'src', 'videos', 'sol')

# (id, título de la escena, inicio mínimo, [(texto en pantalla, texto para la voz, pausa después)])
ESCENAS = [
    ('intro', 'INTRODUCCIÓN', 0.0, [
        ('¿Qué le pasa a tu cuerpo si tomas el sol 15 minutos al día durante 30 días?',
         '¿Qué le pasa a tu cuerpo si tomas el sol quince minutos al día durante treinta días?', 0.5),
        ('Vamos a verlo por dentro, rayo a rayo.',
         'Vamos a verlo por dentro, rayo a rayo.', 0.0),
    ]),
    ('min5', '5 MINUTOS', 7.0, [
        ('5 minutos. La luz entra por tus ojos y llega al reloj interno de tu cerebro.',
         'Cinco minutos. La luz entra por tus ojos y llega al reloj interno de tu cerebro.', 0.4),
        ('Le dice que es de día: tu cuerpo deja de producir melatonina, la hormona del sueño, y te despejas.',
         'Le dice que es de día: tu cuerpo deja de producir melatonina, la hormona del sueño, y te despejas.', 0.0),
    ]),
    ('min15', '15 MINUTOS', 0.0, [
        ('15 minutos. Los rayos ultravioleta B llegan a tu piel, y tu piel empieza a fabricar vitamina D.',
         'Quince minutos. Los rayos ultravioleta B llegan a tu piel, y tu piel empieza a fabricar vitamina D.', 0.4),
        ('Después, tu hígado y tus riñones la transforman en su forma activa.',
         'Después, tu hígado y tus riñones la transforman en su forma activa.', 0.0),
    ]),
    ('noche1', '1 NOCHE', 0.0, [
        ('1 noche. Como tu reloj se puso en hora por la mañana, la melatonina llega antes y te cuesta menos dormirte.',
         'Una noche. Como tu reloj se puso en hora por la mañana, la melatonina llega antes y te cuesta menos dormirte.', 0.0),
    ]),
    ('sem1', '1 SEMANA', 0.0, [
        ('1 semana. Un estudio midió la serotonina que sale del cerebro: era mayor en los días con más horas de sol.',
         'Una semana. Un estudio midió la serotonina que sale del cerebro: era mayor en los días con más horas de sol.', 0.3),
        ('Es un mensajero químico relacionado con el ánimo.',
         'Es un mensajero químico relacionado con el ánimo.', 0.0),
    ]),
    ('mes1', '1 MES', 0.0, [
        ('1 mes. Con más vitamina D, tu intestino absorbe mejor el calcio de lo que comes.',
         'Un mes. Con más vitamina D, tu intestino absorbe mejor el calcio de lo que comes.', 0.4),
        ('Y ese calcio ayuda a mantener fuertes tus huesos.',
         'Y ese calcio ayuda a mantener fuertes tus huesos.', 0.4),
        ('Cuánta vitamina D fabricas depende de la hora, la estación y tu tipo de piel.',
         'Cuánta vitamina D fabricas depende de la hora, la estación y tu tipo de piel.', 0.0),
    ]),
    ('final', 'FINAL', 0.0, [
        ('Pero no te quemes: el exceso de sol daña tu piel y aumenta el riesgo de cáncer de piel.',
         'Pero no te quemes: el exceso de sol daña tu piel y aumenta el riesgo de cáncer de piel.', 0.4),
        ('Nunca mires al sol directamente, y si vas a estar más tiempo, protégete.',
         'Nunca mires al sol directamente, y si vas a estar más tiempo, protégete.', 0.5),
        ('¿Cuándo fue la última vez que saliste al sol?',
         '¿Cuándo fue la última vez que saliste al sol?', 0.0),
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
        print('usando la duración real de la locución (src/videos/sol/voz.json)')
    for eid, titulo, inicio_min, frases in ESCENAS:
        inicio = max(inicio_min, t)
        cursor = inicio + RETARDO_INICIO
        for texto, voz, pausa in frases:
            g = grabada[k] if grabada else None
            if g and g['texto'] != texto:
                raise SystemExit(f'voz.json no corresponde al guion: "{g["texto"]}" ≠ "{texto}". Vuelve a ejecutar tools/voz_sol.py')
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

    md = ['# ¿Qué le pasa a tu cuerpo si tomas el sol 15 minutos al día durante 30 días?', '',
          f'Narración (voz masculina grave, natural y expresiva). Duración del vídeo: {total:.1f} s.', '',
          'El minuto:segundo indica cuándo empieza cada frase en el vídeo.', '',
          '> Plazos orientativos; la vitamina D que se fabrica depende de la hora, la estación, la latitud y el tipo de piel.',
          '> Estudio citado: Lambert y col., Lancet 2002 (la serotonina que sale del cerebro era mayor en los días con más horas de sol).',
          '> Evitar quemarse; nunca mirar al sol directamente.',
          '']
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
