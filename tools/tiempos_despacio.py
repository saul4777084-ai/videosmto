"""
"¿Qué le pasa a tu cuerpo si comes despacio durante 30 días?" — guion y tiempos.

Mismo sistema que el vídeo de la Coca-Cola (tools/tiempos_cola.py):
  1. duración de cada frase: la real de la locución (src/videos/despacio/voz.json, de tools/voz_despacio.py)
     o, si aún no hay voz, una estimación por sílabas;
  2. escribe src/videos/despacio/tiempos.json (escenas, frases y subtítulos palabra a palabra);
  3. escribe los textos para grabar la voz y los subtítulos:
       guiones/comer-despacio-30-dias.md               guion con el segundo en que empieza cada frase
       guiones/comer-despacio-30-dias-elevenlabs.txt   texto con pausas <break> para ElevenLabs
       out/comer-despacio-30-dias.srt                  subtítulos en español

Uso:  python3 tools/tiempos_despacio.py
"""
import json
import os
import sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(RAIZ, 'tools'))
from tiempos_cola import hms, medir, mmss, trocear  # noqa: E402

SLUG = 'comer-despacio-30-dias'
DIR = os.path.join(RAIZ, 'src', 'videos', 'despacio')

# (id, título de la escena, inicio mínimo, [(texto en pantalla, texto para la voz, pausa después)])
ESCENAS = [
    ('intro', 'INTRODUCCIÓN', 0.0, [
        ('¿Qué le pasa a tu cuerpo si comes despacio durante 30 días?',
         '¿Qué le pasa a tu cuerpo si comes despacio durante treinta días?', 0.5),
        ('Solo masticar más y comer sin prisa. Vamos a verlo por dentro.',
         'Solo masticar más y comer sin prisa. Vamos a verlo por dentro.', 0.0),
    ]),
    ('dia1', '1 DÍA', 7.0, [
        ('1 día. Al masticar más, la saliva empieza a digerir la comida en tu boca.',
         'Un día. Al masticar más, la saliva empieza a digerir la comida en tu boca.', 0.3),
        ('Y llega a tu estómago en trozos pequeños, más fáciles de digerir.',
         'Y llega a tu estómago en trozos pequeños, más fáciles de digerir.', 0.0),
    ]),
    ('sem1', '1 SEMANA', 0.0, [
        ('1 semana. Al comer, tu intestino avisa a tu cerebro de que ya estás lleno.',
         'Una semana. Al comer, tu intestino avisa a tu cerebro de que ya estás lleno.', 0.3),
        ('Ese aviso tarda unos minutos. Si comes despacio, llega a tiempo.',
         'Ese aviso tarda unos minutos. Si comes despacio, llega a tiempo.', 0.0),
    ]),
    ('sem2', '2 SEMANAS', 0.0, [
        ('2 semanas. Un análisis de 22 estudios encontró que, comiendo despacio, comes menos.',
         'Dos semanas. Un análisis de veintidós estudios encontró que, comiendo despacio, comes menos.', 0.3),
        ('Y no te quedas con más hambre después.',
         'Y no te quedas con más hambre después.', 0.0),
    ]),
    ('mes1', '1 MES', 0.0, [
        ('1 mes. En un estudio con casi 60.000 personas, quienes comían despacio tenían la mitad de obesidad.',
         'Un mes. En un estudio con casi sesenta mil personas, quienes comían despacio tenían la mitad de obesidad.', 0.3),
        ('Y como tragas menos aire, te sientes menos hinchado.',
         'Y como tragas menos aire, te sientes menos hinchado.', 0.0),
    ]),
    ('final', 'FINAL', 0.0, [
        ('Deja el tenedor entre bocados y come sin pantallas.',
         'Deja el tenedor entre bocados y come sin pantallas.', 0.4),
        ('Intenta que cada comida dure unos 20 minutos.',
         'Intenta que cada comida dure unos veinte minutos.', 0.4),
        ('¿Tú comes rápido o despacio?',
         '¿Tú comes rápido o despacio?', 0.0),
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
        print('usando la duración real de la locución (src/videos/despacio/voz.json)')
    for eid, titulo, inicio_min, frases in ESCENAS:
        inicio = max(inicio_min, t)
        cursor = inicio + RETARDO_INICIO
        for texto, voz, pausa in frases:
            g = grabada[k] if grabada else None
            if g and g['texto'] != texto:
                raise SystemExit(f'voz.json no corresponde al guion: "{g["texto"]}" ≠ "{texto}". Vuelve a ejecutar tools/voz_despacio.py')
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

    md = ['# ¿Qué le pasa a tu cuerpo si comes despacio durante 30 días?', '',
          f'Narración (voz masculina grave, natural y expresiva). Duración del vídeo: {total:.1f} s.', '',
          'El minuto:segundo indica cuándo empieza cada frase en el vídeo.', '',
          '> Plazos orientativos; cada persona es distinta.',
          '> Fuentes: Robinson y col., Am J Clin Nutr 2014 (22 estudios: comer más despacio reduce lo que se come, sin más hambre después);',
          '> Kokkinos y col., J Clin Endocrinol Metab 2010 (comer en 30 minutos sube más las hormonas de saciedad PYY y GLP-1 que en 5);',
          '> Hurst y Fukuda, BMJ Open 2018 (59.717 personas con diabetes: obesidad del 21,5 % en quienes comían despacio frente al 44,8 % en quienes comían rápido; asociación, no causa).',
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
