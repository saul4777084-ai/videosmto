"""
"¿Qué le pasa a tu cuerpo si bebes suficiente agua cada día durante 30 días?" — guion y tiempos.

Mismo sistema que el vídeo de la Coca-Cola (tools/tiempos_cola.py):
  1. duración de cada frase: la real de la locución (src/videos/agua/voz.json, de tools/voz_agua.py)
     o, si aún no hay voz, una estimación por sílabas;
  2. escribe src/videos/agua/tiempos.json (escenas, frases y subtítulos palabra a palabra);
  3. escribe los textos para grabar la voz y los subtítulos:
       guiones/agua-30-dias.md               guion con el segundo en que empieza cada frase
       guiones/agua-30-dias-elevenlabs.txt   texto con pausas <break> para ElevenLabs
       out/agua-30-dias.srt                  subtítulos en español

Uso:  python3 tools/tiempos_agua.py
"""
import json
import os
import sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(RAIZ, 'tools'))
from tiempos_cola import hms, medir, mmss, trocear  # noqa: E402

SLUG = 'agua-30-dias'
DIR = os.path.join(RAIZ, 'src', 'videos', 'agua')

# (id, título de la escena, inicio mínimo, [(texto en pantalla, texto para la voz, pausa después)])
ESCENAS = [
    ('intro', 'INTRODUCCIÓN', 0.0, [
        ('¿Qué le pasa a tu cuerpo si bebes suficiente agua cada día durante 30 días?',
         '¿Qué le pasa a tu cuerpo si bebes suficiente agua cada día durante treinta días?', 0.5),
        ('Vamos a seguir cada sorbo por dentro.',
         'Vamos a seguir cada sorbo por dentro.', 0.0),
    ]),
    ('min5', '5 MINUTOS', 8.0, [
        ('5 minutos después, el agua sale del estómago y empieza a pasar a tu sangre.',
         'Cinco minutos después, el agua sale del estómago y empieza a pasar a tu sangre.', 0.4),
        ('Tu sangre recupera volumen, y tu corazón no tiene que esforzarse tanto.',
         'Tu sangre recupera volumen, y tu corazón no tiene que esforzarse tanto.', 0.0),
    ]),
    ('hora1', '1 HORA', 0.0, [
        ('1 hora. Tu cerebro, que es casi un 75 % agua, se rehidrata.',
         'Una hora. Tu cerebro, que es casi un setenta y cinco por ciento agua, se rehidrata.', 0.4),
        ('Si estabas deshidratado, mejoran la concentración y el ánimo, y el dolor de cabeza puede desaparecer.',
         'Si estabas deshidratado, mejoran la concentración y el ánimo, y el dolor de cabeza puede desaparecer.', 0.4),
        ('Y tus riñones filtran la sangre y eliminan los desechos.',
         'Y tus riñones filtran la sangre y eliminan los desechos.', 0.0),
    ]),
    ('dia1', '1 DÍA', 0.0, [
        ('1 día. Tu orina se vuelve más clara: la señal de que estás bien hidratado.',
         'Un día. Tu orina se vuelve más clara: la señal de que estás bien hidratado.', 0.4),
        ('Y tu cuerpo controla mejor su temperatura: cuando hace calor, sudas y te refrescas.',
         'Y tu cuerpo controla mejor su temperatura: cuando hace calor, sudas y te refrescas.', 0.0),
    ]),
    ('sem1', '1 SEMANA', 0.0, [
        ('1 semana. El agua mantiene blandas las heces, y tu intestino funciona con más regularidad.',
         'Una semana. El agua mantiene blandas las heces, y tu intestino funciona con más regularidad.', 0.4),
        ('Tus articulaciones también lo notan: el cartílago que las protege es, en gran parte, agua.',
         'Tus articulaciones también lo notan: el cartílago que las protege es, en gran parte, agua.', 0.0),
    ]),
    ('mes1', '1 MES', 0.0, [
        ('1 mes. Con una orina más diluida, baja el riesgo de piedras en el riñón.',
         'Un mes. Con una orina más diluida, baja el riesgo de piedras en el riñón.', 0.4),
        ('Beber un vaso antes de comer te ayuda a sentirte lleno antes.',
         'Beber un vaso antes de comer te ayuda a sentirte lleno antes.', 0.4),
        ('Y si cambias los refrescos por agua, te ahorras cientos de calorías de azúcar cada semana.',
         'Y si cambias los refrescos por agua, te ahorras cientos de calorías de azúcar cada semana.', 0.0),
    ]),
    ('final', 'FINAL', 0.0, [
        ('No hace falta beber litros a la fuerza: escucha tu sed y fíjate en el color de tu orina.',
         'No hace falta beber litros a la fuerza: escucha tu sed y fíjate en el color de tu orina.', 0.4),
        ('Un vaso de agua al despertar es un buen comienzo.',
         'Un vaso de agua al despertar es un buen comienzo.', 0.5),
        ('¿Cuántos vasos bebes tú al día?',
         '¿Cuántos vasos bebes tú al día?', 0.0),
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
        print('usando la duración real de la locución (src/videos/agua/voz.json)')
    for eid, titulo, inicio_min, frases in ESCENAS:
        inicio = max(inicio_min, t)
        cursor = inicio + RETARDO_INICIO
        for texto, voz, pausa in frases:
            g = grabada[k] if grabada else None
            if g and g['texto'] != texto:
                raise SystemExit(f'voz.json no corresponde al guion: "{g["texto"]}" ≠ "{texto}". Vuelve a ejecutar tools/voz_agua.py')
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

    md = ['# ¿Qué le pasa a tu cuerpo si bebes suficiente agua cada día durante 30 días?', '',
          f'Narración (voz masculina grave, natural y expresiva). Duración del vídeo: {total:.1f} s.', '',
          'El minuto:segundo indica cuándo empieza cada frase en el vídeo.', '',
          '> Plazos orientativos; cada persona es distinta. Si tienes una enfermedad del riñón o del corazón,',
          '> pregunta a tu médico cuánta agua debes beber: beber en exceso también puede ser peligroso.', '']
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
