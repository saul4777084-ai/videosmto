"""
"¿Qué le pasa a tu cuerpo si dejas el alcohol durante 30 días?" — guion y tiempos.

Mismo sistema que el vídeo de la Coca-Cola (tools/tiempos_cola.py):
  1. duración de cada frase: la real de la locución (src/videos/alcohol/voz.json, de tools/voz_alcohol.py)
     o, si aún no hay voz, una estimación por sílabas;
  2. escribe src/videos/alcohol/tiempos.json (escenas, frases y subtítulos palabra a palabra);
  3. escribe los textos para grabar la voz y los subtítulos:
       guiones/dejar-el-alcohol.md               guion con el segundo en que empieza cada frase
       guiones/dejar-el-alcohol-elevenlabs.txt   texto con pausas <break> para ElevenLabs
       out/dejar-el-alcohol.srt                  subtítulos en español

Uso:  python3 tools/tiempos_alcohol.py
"""
import json
import os
import sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(RAIZ, 'tools'))
from tiempos_cola import hms, medir, mmss, trocear  # noqa: E402

SLUG = 'dejar-el-alcohol'
DIR = os.path.join(RAIZ, 'src', 'videos', 'alcohol')

# (id, título de la escena, inicio mínimo, [(texto en pantalla, texto para la voz, pausa después)])
ESCENAS = [
    ('intro', 'INTRODUCCIÓN', 0.0, [
        ('¿Qué le pasa a tu cuerpo si dejas el alcohol durante 30 días?',
         '¿Qué le pasa a tu cuerpo si dejas el alcohol durante treinta días?', 0.5),
        ('Vamos a verlo por dentro, desde la última copa.',
         'Vamos a verlo por dentro, desde la última copa.', 0.0),
    ]),
    ('h24', '24 HORAS', 8.0, [
        ('24 horas después, tu hígado por fin descansa.',
         'Veinticuatro horas después, tu hígado por fin descansa.', 0.4),
        ('Mientras hay alcohol en la sangre, el hígado lo elimina antes que nada, porque para él es un tóxico.',
         'Mientras hay alcohol en la sangre, el hígado lo elimina antes que nada, porque para él es un tóxico.', 0.4),
        ('Y tus riñones dejan de perder tanta agua: el alcohol bloquea la hormona que la retiene.',
         'Y tus riñones dejan de perder tanta agua: el alcohol bloquea la hormona que la retiene.', 0.0),
    ]),
    ('d3', '3 DÍAS', 0.0, [
        ('3 días. Si bebías a diario, tu cerebro nota el cambio.',
         'Tres días. Si bebías a diario, tu cerebro nota el cambio.', 0.4),
        ('El alcohol frena las neuronas, y ahora están demasiado activas: nervios, sudor y mal sueño.',
         'El alcohol frena las neuronas, y ahora están demasiado activas: nervios, sudor y mal sueño.', 0.4),
        ('Si bebías mucho, no lo dejes de golpe sin ayuda médica: puede ser peligroso.',
         'Si bebías mucho, no lo dejes de golpe sin ayuda médica: puede ser peligroso.', 0.0),
    ]),
    ('sem1', '1 SEMANA', 0.0, [
        ('1 semana. Duermes mejor.',
         'Una semana. Duermes mejor.', 0.4),
        ('El alcohol te ayuda a dormirte, pero rompe el sueño profundo y la fase en la que sueñas.',
         'El alcohol te ayuda a dormirte, pero rompe el sueño profundo y la fase en la que sueñas.', 0.4),
        ('Sin él, tu cerebro descansa de verdad, y te levantas con la mente más clara.',
         'Sin él, tu cerebro descansa de verdad, y te levantas con la mente más clara.', 0.0),
    ]),
    ('sem2', '2 SEMANAS', 0.0, [
        ('2 semanas. Tu estómago se calma: menos ardor y menos acidez.',
         'Dos semanas. Tu estómago se calma: menos ardor y menos acidez.', 0.4),
        ('Y dejas de tomar calorías vacías: cada cerveza tiene unas 150.',
         'Y dejas de tomar calorías vacías: cada cerveza tiene unas ciento cincuenta.', 0.0),
    ]),
    ('mes1', '1 MES', 0.0, [
        ('1 mes. La grasa de tu hígado empieza a bajar, y el órgano se recupera.',
         'Un mes. La grasa de tu hígado empieza a bajar, y el órgano se recupera.', 0.4),
        ('En estudios con personas que dejaron el alcohol un mes, bajó la tensión arterial y el cuerpo respondió mejor a la insulina.',
         'En estudios con personas que dejaron el alcohol un mes, bajó la tensión arterial y el cuerpo respondió mejor a la insulina.', 0.4),
        ('Y tu piel, mejor hidratada, también lo nota.',
         'Y tu piel, mejor hidratada, también lo nota.', 0.0),
    ]),
    ('final', 'FINAL', 0.0, [
        ('Tu cuerpo es capaz de repararse mucho más de lo que crees.',
         'Tu cuerpo es capaz de repararse mucho más de lo que crees.', 0.4),
        ('30 días sin alcohol bastan para notarlo por dentro.',
         'Treinta días sin alcohol bastan para notarlo por dentro.', 0.5),
        ('¿Te atreves a probarlo?',
         '¿Te atreves a probarlo?', 0.0),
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
        print('usando la duración real de la locución (src/videos/alcohol/voz.json)')
    for eid, titulo, inicio_min, frases in ESCENAS:
        inicio = max(inicio_min, t)
        cursor = inicio + RETARDO_INICIO
        for texto, voz, pausa in frases:
            g = grabada[k] if grabada else None
            if g and g['texto'] != texto:
                raise SystemExit(f'voz.json no corresponde al guion: "{g["texto"]}" ≠ "{texto}". Vuelve a ejecutar tools/voz_alcohol.py')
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

    md = ['# ¿Qué le pasa a tu cuerpo si dejas el alcohol durante 30 días?', '',
          f'Narración (voz masculina grave, natural y expresiva). Duración del vídeo: {total:.1f} s.', '',
          'El minuto:segundo indica cuándo empieza cada frase en el vídeo.', '',
          '> Plazos orientativos; cada persona es distinta. En bebedores habituales de mucho alcohol, dejarlo de',
          '> golpe puede provocar una abstinencia grave: debe hacerse con supervisión médica.', '']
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
