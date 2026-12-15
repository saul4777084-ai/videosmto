"""
"¿Qué le pasa a tu cuerpo si pasas 10 horas sentado al día durante 30 días?" — guion y tiempos.

Mismo sistema que el vídeo de la Coca-Cola (tools/tiempos_cola.py):
  1. duración de cada frase: la real de la locución (src/videos/sentado/voz.json, de tools/voz_sentado.py)
     o, si aún no hay voz, una estimación por sílabas;
  2. escribe src/videos/sentado/tiempos.json (escenas, frases y subtítulos palabra a palabra);
  3. escribe los textos para grabar la voz y los subtítulos:
       guiones/sentado-10-horas.md               guion con el segundo en que empieza cada frase
       guiones/sentado-10-horas-elevenlabs.txt   texto con pausas <break> para ElevenLabs
       out/sentado-10-horas.srt                  subtítulos en español

Uso:  python3 tools/tiempos_sentado.py
"""
import json
import os
import sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(RAIZ, 'tools'))
from tiempos_cola import hms, medir, mmss, trocear  # noqa: E402

SLUG = 'sentado-10-horas'
DIR = os.path.join(RAIZ, 'src', 'videos', 'sentado')

# (id, título de la escena, inicio mínimo, [(texto en pantalla, texto para la voz, pausa después)])
ESCENAS = [
    ('intro', 'INTRODUCCIÓN', 0.0, [
        ('¿Qué le pasa a tu cuerpo si pasas 10 horas sentado al día durante 30 días?',
         '¿Qué le pasa a tu cuerpo si pasas diez horas sentado al día durante treinta días?', 0.5),
        ('Vamos a verlo por dentro, hora a hora.',
         'Vamos a verlo por dentro, hora a hora.', 0.0),
    ]),
    ('h1', '1 HORA', 7.0, [
        ('1 hora. Los músculos de tus piernas, los más grandes del cuerpo, casi no se mueven.',
         'Una hora. Los músculos de tus piernas, los más grandes del cuerpo, casi no se mueven.', 0.4),
        ('Y tu cuerpo gasta muy poca energía: casi lo mismo que tumbado.',
         'Y tu cuerpo gasta muy poca energía: casi lo mismo que tumbado.', 0.0),
    ]),
    ('h3', '3 HORAS', 0.0, [
        ('3 horas. La sangre circula más despacio por tus piernas y se acumula en tus pantorrillas.',
         'Tres horas. La sangre circula más despacio por tus piernas y se acumula en tus pantorrillas.', 0.4),
        ('Un estudio lo midió: tras 3 horas sentados, la arteria del muslo se dilataba peor.',
         'Un estudio lo midió: tras tres horas sentados, la arteria del muslo se dilataba peor.', 0.3),
        ('Pero con 5 minutos de paseo cada hora, eso no pasó.',
         'Pero con cinco minutos de paseo cada hora, eso no pasó.', 0.0),
    ]),
    ('dia1', '1 DÍA', 0.0, [
        ('1 día. Después de comer, el azúcar de tu sangre tarda más en bajar si no te mueves.',
         'Un día. Después de comer, el azúcar de tu sangre tarda más en bajar si no te mueves.', 0.4),
        ('Y si miras la pantalla hacia abajo, tu cuello soporta mucha más carga.',
         'Y si miras la pantalla hacia abajo, tu cuello soporta mucha más carga.', 0.0),
    ]),
    ('sem2', '2 SEMANAS', 0.0, [
        ('2 semanas. En otro estudio, jóvenes sanos que dejaron casi de caminar durante 2 semanas se volvieron menos sensibles a la insulina.',
         'Dos semanas. En otro estudio, jóvenes sanos que dejaron casi de caminar durante dos semanas se volvieron menos sensibles a la insulina.', 0.3),
        ('Y acumularon más grasa dentro del abdomen.',
         'Y acumularon más grasa dentro del abdomen.', 0.0),
    ]),
    ('mes1', '1 MES', 0.0, [
        ('1 mes. Tus caderas se notan más rígidas y tu espalda, más cargada.',
         'Un mes. Tus caderas se notan más rígidas y tu espalda, más cargada.', 0.4),
        ('Con los años, pasar tanto tiempo sentado se relaciona con más riesgo de diabetes tipo 2 y de enfermedades del corazón.',
         'Con los años, pasar tanto tiempo sentado se relaciona con más riesgo de diabetes tipo dos y de enfermedades del corazón.', 0.4),
        ('La buena noticia: una hora al día de actividad moderada, como caminar rápido, puede compensar gran parte de ese riesgo.',
         'La buena noticia: una hora al día de actividad moderada, como caminar rápido, puede compensar gran parte de ese riesgo.', 0.0),
    ]),
    ('final', 'FINAL', 0.0, [
        ('Levántate cada 30 minutos, camina un poco y estira las piernas.',
         'Levántate cada treinta minutos, camina un poco y estira las piernas.', 0.5),
        ('¿Cuántas horas pasas tú sentado al día?',
         '¿Cuántas horas pasas tú sentado al día?', 0.0),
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
        print('usando la duración real de la locución (src/videos/sentado/voz.json)')
    for eid, titulo, inicio_min, frases in ESCENAS:
        inicio = max(inicio_min, t)
        cursor = inicio + RETARDO_INICIO
        for texto, voz, pausa in frases:
            g = grabada[k] if grabada else None
            if g and g['texto'] != texto:
                raise SystemExit(f'voz.json no corresponde al guion: "{g["texto"]}" ≠ "{texto}". Vuelve a ejecutar tools/voz_sentado.py')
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

    md = ['# ¿Qué le pasa a tu cuerpo si pasas 10 horas sentado al día durante 30 días?', '',
          f'Narración (voz masculina grave, natural y expresiva). Duración del vídeo: {total:.1f} s.', '',
          'El minuto:segundo indica cuándo empieza cada frase en el vídeo.', '',
          '> Plazos orientativos; cada persona es distinta.',
          '> Estudios citados: Thosar y col., Med Sci Sports Exerc 2015 (3 h sentado y función de la arteria femoral;',
          '> 5 min de paseo cada hora lo evitan); Olsen y col., JAMA 2008 (2 semanas con muchos menos pasos);',
          '> Ekelund y col., Lancet 2016 (60–75 min/día de actividad moderada compensan el riesgo de estar mucho sentado).',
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
