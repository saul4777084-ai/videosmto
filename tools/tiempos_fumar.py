"""
"¿Qué le pasa a tu cuerpo si dejas de fumar hoy?" — guion y tiempos.

Mismo sistema que el vídeo de la Coca-Cola (tools/tiempos_cola.py):
  1. duración de cada frase: la real de la locución (src/videos/fumar/voz.json, de tools/voz_fumar.py)
     o, si aún no hay voz, una estimación por sílabas;
  2. escribe src/videos/fumar/tiempos.json (escenas, frases y subtítulos palabra a palabra);
  3. escribe los textos para grabar la voz y los subtítulos:
       guiones/dejar-de-fumar.md               guion con el segundo en que empieza cada frase
       guiones/dejar-de-fumar-elevenlabs.txt   texto con pausas <break> para ElevenLabs
       out/dejar-de-fumar.srt                  subtítulos en español

Uso:  python3 tools/tiempos_fumar.py
"""
import json
import os
import sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(RAIZ, 'tools'))
from tiempos_cola import hms, medir, mmss, trocear  # noqa: E402

SLUG = 'dejar-de-fumar'
DIR = os.path.join(RAIZ, 'src', 'videos', 'fumar')

# (id, título de la escena, inicio mínimo, [(texto en pantalla, texto para la voz, pausa después)])
ESCENAS = [
    ('intro', 'INTRODUCCIÓN', 0.0, [
        ('¿Qué le pasa a tu cuerpo si dejas de fumar hoy?',
         '¿Qué le pasa a tu cuerpo si dejas de fumar hoy?', 0.5),
        ('Vamos a verlo por dentro, desde el último cigarrillo.',
         'Vamos a verlo por dentro, desde el último cigarrillo.', 0.0),
    ]),
    ('m20', '20 MINUTOS', 8.0, [
        ('20 minutos después, tu pulso y tu tensión arterial empiezan a bajar.',
         'Veinte minutos después, tu pulso y tu tensión arterial empiezan a bajar.', 0.4),
        ('La nicotina acelera el corazón y estrecha los vasos sanguíneos. Sin ella, todo empieza a relajarse.',
         'La nicotina acelera el corazón y estrecha los vasos sanguíneos. Sin ella, todo empieza a relajarse.', 0.0),
    ]),
    ('h12', '12 HORAS', 0.0, [
        ('12 horas. El monóxido de carbono del humo baja a niveles normales.',
         'Doce horas. El monóxido de carbono del humo baja a niveles normales.', 0.4),
        ('Este gas se pega a los glóbulos rojos y le quita el sitio al oxígeno.',
         'Este gas se pega a los glóbulos rojos y le quita el sitio al oxígeno.', 0.4),
        ('Ahora el oxígeno vuelve a llegar a todo tu cuerpo.',
         'Ahora el oxígeno vuelve a llegar a todo tu cuerpo.', 0.0),
    ]),
    ('d3', '3 DÍAS', 0.0, [
        ('3 días. Casi toda la nicotina ha salido ya de tu cuerpo, y llega lo más duro.',
         'Tres días. Casi toda la nicotina ha salido ya de tu cuerpo, y llega lo más duro.', 0.4),
        ('Tu cerebro la echa de menos: ansiedad, irritabilidad y muchas ganas de fumar.',
         'Tu cerebro la echa de menos: ansiedad, irritabilidad y muchas ganas de fumar.', 0.4),
        ('Pero cada ataque de ganas dura solo unos minutos, y cada vez son más débiles.',
         'Pero cada ataque de ganas dura solo unos minutos, y cada vez son más débiles.', 0.0),
    ]),
    ('mes1', '1 MES', 0.0, [
        ('1 mes. En tus pulmones, los cilios, unos pelitos que barren la suciedad, empiezan a recuperarse.',
         'Un mes. En tus pulmones, los cilios, unos pelitos que barren la suciedad, empiezan a recuperarse.', 0.4),
        ('Toses menos, respiras mejor, y subir escaleras ya no cuesta tanto.',
         'Toses menos, respiras mejor, y subir escaleras ya no cuesta tanto.', 0.4),
        ('Hasta la comida sabe mejor: el olfato y el gusto vuelven.',
         'Hasta la comida sabe mejor: el olfato y el gusto vuelven.', 0.0),
    ]),
    ('ano1', '1 AÑO', 0.0, [
        ('1 año. Tu riesgo de enfermedad del corazón ya es la mitad que el de un fumador.',
         'Un año. Tu riesgo de enfermedad del corazón ya es la mitad que el de un fumador.', 0.4),
        ('Y a los 10 años, el riesgo de cáncer de pulmón también se reduce a la mitad.',
         'Y a los diez años, el riesgo de cáncer de pulmón también se reduce a la mitad.', 0.0),
    ]),
    ('final', 'FINAL', 0.0, [
        ('Nunca es tarde: tu cuerpo empieza a repararse desde el primer día sin humo.',
         'Nunca es tarde: tu cuerpo empieza a repararse desde el primer día sin humo.', 0.4),
        ('Y no tienes que hacerlo solo: con ayuda profesional, tus posibilidades de conseguirlo aumentan mucho.',
         'Y no tienes que hacerlo solo: con ayuda profesional, tus posibilidades de conseguirlo aumentan mucho.', 0.5),
        ('El mejor momento para dejarlo es hoy.',
         'El mejor momento para dejarlo es hoy.', 0.0),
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
        print('usando la duración real de la locución (src/videos/fumar/voz.json)')
    for eid, titulo, inicio_min, frases in ESCENAS:
        inicio = max(inicio_min, t)
        cursor = inicio + RETARDO_INICIO
        for texto, voz, pausa in frases:
            g = grabada[k] if grabada else None
            if g and g['texto'] != texto:
                raise SystemExit(f'voz.json no corresponde al guion: "{g["texto"]}" ≠ "{texto}". Vuelve a ejecutar tools/voz_fumar.py')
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

    md = ['# ¿Qué le pasa a tu cuerpo si dejas de fumar hoy?', '',
          f'Narración (voz masculina grave, natural y expresiva). Duración del vídeo: {total:.1f} s.', '',
          'El minuto:segundo indica cuándo empieza cada frase en el vídeo.', '',
          '> Plazos orientativos de la OMS (20 min, 12 h, 2–12 semanas, 1–9 meses, 1 año, 10 años); cada',
          '> persona es distinta. La abstinencia de nicotina suele ser más intensa los primeros días.', '']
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
