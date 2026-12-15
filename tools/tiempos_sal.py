"""
"¿Qué le pasa a tu cuerpo si reduces la sal durante 30 días?" — guion y tiempos.

Mismo sistema que el vídeo de la Coca-Cola (tools/tiempos_cola.py):
  1. duración de cada frase: la real de la locución (src/videos/sal/voz.json, de tools/voz_sal.py)
     o, si aún no hay voz, una estimación por sílabas;
  2. escribe src/videos/sal/tiempos.json (escenas, frases y subtítulos palabra a palabra);
  3. escribe los textos para grabar la voz y los subtítulos:
       guiones/menos-sal-30-dias.md               guion con el segundo en que empieza cada frase
       guiones/menos-sal-30-dias-elevenlabs.txt   texto con pausas <break> para ElevenLabs
       out/menos-sal-30-dias.srt                  subtítulos en español

Uso:  python3 tools/tiempos_sal.py
"""
import json
import os
import sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(RAIZ, 'tools'))
from tiempos_cola import hms, medir, mmss, trocear  # noqa: E402

SLUG = 'menos-sal-30-dias'
DIR = os.path.join(RAIZ, 'src', 'videos', 'sal')

# (id, título de la escena, inicio mínimo, [(texto en pantalla, texto para la voz, pausa después)])
ESCENAS = [
    ('intro', 'INTRODUCCIÓN', 0.0, [
        ('¿Qué le pasa a tu cuerpo si reduces la sal durante 30 días?',
         '¿Qué le pasa a tu cuerpo si reduces la sal durante treinta días?', 0.5),
        ('La mayoría comemos casi el doble de lo recomendado. Vamos a verlo por dentro.',
         'La mayoría comemos casi el doble de lo recomendado. Vamos a verlo por dentro.', 0.0),
    ]),
    ('antes', 'CON MUCHA SAL', 9.0, [
        ('Con mucha sal, tu cuerpo retiene agua para diluirla.',
         'Con mucha sal, tu cuerpo retiene agua para diluirla.', 0.4),
        ('Hay más líquido dentro de tus vasos, y tu corazón empuja contra más presión.',
         'Hay más líquido dentro de tus vasos, y tu corazón empuja contra más presión.', 0.0),
    ]),
    ('dia1', '1 DÍA', 0.0, [
        ('1 día. Comes menos sal, y tus riñones empiezan a eliminar el agua que sobraba.',
         'Un día. Comes menos sal, y tus riñones empiezan a eliminar el agua que sobraba.', 0.4),
        ('Y tienes menos sed.',
         'Y tienes menos sed.', 0.0),
    ]),
    ('dia3', '3 DÍAS', 0.0, [
        ('3 días. Puedes notar menos hinchazón en las manos y en los tobillos.',
         'Tres días. Puedes notar menos hinchazón en las manos y en los tobillos.', 0.0),
    ]),
    ('sem2', '2 SEMANAS', 0.0, [
        ('2 semanas. Tu lengua empieza a adaptarse: poco a poco, la comida con menos sal te sabe mejor.',
         'Dos semanas. Tu lengua empieza a adaptarse: poco a poco, la comida con menos sal te sabe mejor.', 0.4),
        ('Y tus arterias soportan menos presión en cada latido.',
         'Y tus arterias soportan menos presión en cada latido.', 0.0),
    ]),
    ('mes1', '1 MES', 0.0, [
        ('1 mes. Un gran estudio lo comprobó: con menos sal durante 30 días, la tensión arterial bajó.',
         'Un mes. Un gran estudio lo comprobó: con menos sal durante treinta días, la tensión arterial bajó.', 0.3),
        ('Y bajó más en las personas que tenían la tensión alta.',
         'Y bajó más en las personas que tenían la tensión alta.', 0.4),
        ('Con los años, una tensión más baja protege tu corazón, tus riñones y tu cerebro.',
         'Con los años, una tensión más baja protege tu corazón, tus riñones y tu cerebro.', 0.0),
    ]),
    ('final', 'FINAL', 0.0, [
        ('Mira las etiquetas: la mayor parte de la sal viene de alimentos procesados, no del salero.',
         'Mira las etiquetas: la mayor parte de la sal viene de alimentos procesados, no del salero.', 0.4),
        ('Si tienes la tensión alta o una enfermedad, consulta con tu médico.',
         'Si tienes la tensión alta o una enfermedad, consulta con tu médico.', 0.5),
        ('¿Cuánta sal crees que comes al día?',
         '¿Cuánta sal crees que comes al día?', 0.0),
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
        print('usando la duración real de la locución (src/videos/sal/voz.json)')
    for eid, titulo, inicio_min, frases in ESCENAS:
        inicio = max(inicio_min, t)
        cursor = inicio + RETARDO_INICIO
        for texto, voz, pausa in frases:
            g = grabada[k] if grabada else None
            if g and g['texto'] != texto:
                raise SystemExit(f'voz.json no corresponde al guion: "{g["texto"]}" ≠ "{texto}". Vuelve a ejecutar tools/voz_sal.py')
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

    md = ['# ¿Qué le pasa a tu cuerpo si reduces la sal durante 30 días?', '',
          f'Narración (voz masculina grave, natural y expresiva). Duración del vídeo: {total:.1f} s.', '',
          'El minuto:segundo indica cuándo empieza cada frase en el vídeo.', '',
          '> Plazos orientativos; cada persona es distinta. Con tensión alta o enfermedad renal, consultar al médico.',
          '> Estudio citado: Sacks y col., NEJM 2001 (DASH-Sodium: cada nivel de sal durante 30 días; con menos sal,',
          '> la tensión arterial bajó, más en personas con hipertensión). OMS: menos de 5 g de sal al día.',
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
