"""
"¿Qué le pasa a tu cuerpo si tomas un Red Bull al día durante 30 días?" — guion y tiempos.

Mismo sistema que el vídeo de la Coca-Cola (tools/tiempos_cola.py):
  1. duración de cada frase: la real de la locución (src/videos/energetica/voz.json, de tools/voz_energetica.py)
     o, si aún no hay voz, una estimación por sílabas;
  2. escribe src/videos/energetica/tiempos.json (escenas, frases y subtítulos palabra a palabra);
  3. escribe los textos para grabar la voz y los subtítulos:
       guiones/red-bull-30-dias.md               guion con el segundo en que empieza cada frase
       guiones/red-bull-30-dias-elevenlabs.txt   texto con pausas <break> para ElevenLabs
       out/red-bull-30-dias.srt                  subtítulos en español

Uso:  python3 tools/tiempos_energetica.py
"""
import json
import os
import sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(RAIZ, 'tools'))
from tiempos_cola import hms, medir, mmss, trocear  # noqa: E402

SLUG = 'red-bull-30-dias'
DIR = os.path.join(RAIZ, 'src', 'videos', 'energetica')

# (id, título de la escena, inicio mínimo, [(texto en pantalla, texto para la voz, pausa después)])
ESCENAS = [
    ('intro', 'INTRODUCCIÓN', 0.0, [
        ('¿Qué le pasa a tu cuerpo si tomas un Red Bull al día durante 30 días?',
         '¿Qué le pasa a tu cuerpo si tomas un Red Bull al día durante treinta días?', 0.5),
        ('Una lata tiene 80 miligramos de cafeína y 27 gramos de azúcar. Vamos a verlo por dentro.',
         'Una lata tiene ochenta miligramos de cafeína y veintisiete gramos de azúcar. Vamos a verlo por dentro.', 0.0),
    ]),
    ('min10', '10 MINUTOS', 7.0, [
        ('10 minutos. La bebida baja por tu esófago y llega a tu estómago.',
         'Diez minutos. La bebida baja por tu esófago y llega a tu estómago.', 0.2),
        ('Desde ahí, el azúcar y la cafeína pasan a tu sangre.',
         'Desde ahí, el azúcar y la cafeína pasan a tu sangre.', 0.2),
        ('Tu azúcar en sangre sube rápido, y tu páncreas suelta insulina para meterlo en tus células.',
         'Tu azúcar en sangre sube rápido, y tu páncreas suelta insulina para meterlo en tus células.', 0.0),
    ]),
    ('hora1', '1 HORA', 0.0, [
        ('1 hora. La cafeína llega a su punto más alto en tu sangre y entra en tu cerebro.',
         'Una hora. La cafeína llega a su punto más alto en tu sangre y entra en tu cerebro.', 0.2),
        ('Allí, una molécula llamada adenosina se va acumulando y te dice que estás cansado.',
         'Allí, una molécula llamada adenosina se va acumulando y te dice que estás cansado.', 0.2),
        ('La cafeína ocupa su sitio en los receptores, y por eso no notas el cansancio.',
         'La cafeína ocupa su sitio en los receptores, y por eso no notas el cansancio.', 0.2),
        ('Además, tu cuerpo suelta adrenalina: tu corazón late más rápido y tu tensión sube un poco.',
         'Además, tu cuerpo suelta adrenalina: tu corazón late más rápido y tu tensión sube un poco.', 0.0),
    ]),
    ('sem1', '1 SEMANA', 0.0, [
        ('1 semana. Tu cerebro se defiende y fabrica más receptores de adenosina.',
         'Una semana. Tu cerebro se defiende y fabrica más receptores de adenosina.', 0.2),
        ('Así, la adenosina vuelve a encajar, y la misma lata te despierta menos.',
         'Así, la adenosina vuelve a encajar, y la misma lata te despierta menos.', 0.2),
        ('Y si la tomas por la tarde, 5 horas después la mitad de la cafeína sigue en tu sangre.',
         'Y si la tomas por la tarde, cinco horas después la mitad de la cafeína sigue en tu sangre.', 0.2),
        ('Por eso tu sueño puede ser más ligero y más corto.',
         'Por eso tu sueño puede ser más ligero y más corto.', 0.0),
    ]),
    ('sem2', '2 SEMANAS', 0.0, [
        ('2 semanas. Cada lata tiene 27 gramos de azúcar, y lo ideal es no pasar de 25 en todo el día.',
         'Dos semanas. Cada lata tiene veintisiete gramos de azúcar, y lo ideal es no pasar de veinticinco en todo el día.', 0.2),
        ('Si no lo gastas, tu hígado convierte parte de ese azúcar en grasa.',
         'Si no lo gastas, tu hígado convierte parte de ese azúcar en grasa.', 0.2),
        ('Y en tu boca, el azúcar alimenta a las bacterias: su ácido, junto a la acidez de la bebida, desgasta el esmalte de tus dientes.',
         'Y en tu boca, el azúcar alimenta a las bacterias: su ácido, junto a la acidez de la bebida, desgasta el esmalte de tus dientes.', 0.0),
    ]),
    ('mes1', '1 MES', 0.0, [
        ('1 mes. Tu cerebro ya cuenta con su lata. Si un día no la tomas, la adenosina encuentra todos esos receptores libres.',
         'Un mes. Tu cerebro ya cuenta con su lata. Si un día no la tomas, la adenosina encuentra todos esos receptores libres.', 0.2),
        ('Llegan el dolor de cabeza, el cansancio y el mal humor.',
         'Llegan el dolor de cabeza, el cansancio y el mal humor.', 0.2),
        ('Es la abstinencia de cafeína, y puede durar de 2 a 9 días.',
         'Es la abstinencia de cafeína, y puede durar de dos a nueve días.', 0.0),
    ]),
    ('final', 'FINAL', 0.0, [
        ('Si la tomas, que no sea por la tarde, y nunca con alcohol.',
         'Si la tomas, que no sea por la tarde, y nunca con alcohol.', 0.4),
        ('No es para niños, embarazadas ni personas con problemas de corazón.',
         'No es para niños, embarazadas ni personas con problemas de corazón.', 0.4),
        ('¿Cuántas latas tomas a la semana?',
         '¿Cuántas latas tomas a la semana?', 0.0),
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
        print('usando la duración real de la locución (src/videos/energetica/voz.json)')
    for eid, titulo, inicio_min, frases in ESCENAS:
        inicio = max(inicio_min, t)
        cursor = inicio + RETARDO_INICIO
        for texto, voz, pausa in frases:
            g = grabada[k] if grabada else None
            if g and g['texto'] != texto:
                raise SystemExit(f'voz.json no corresponde al guion: "{g["texto"]}" ≠ "{texto}". Vuelve a ejecutar tools/voz_energetica.py')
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

    md = ['# ¿Qué le pasa a tu cuerpo si tomas un Red Bull al día durante 30 días?', '',
          f'Narración (voz masculina grave, natural y expresiva). Duración del vídeo: {total:.1f} s.', '',
          'El minuto:segundo indica cuándo empieza cada frase en el vídeo.', '',
          '> Plazos orientativos; cada persona es distinta. Una lata de 250 ml: 80 mg de cafeína y 27 g de azúcar (etiqueta del fabricante).',
          '> Fuentes: Grasser y col., Eur J Nutr 2014 (tras una lata, en jóvenes sanos subieron la tensión y el pulso);',
          '> Juliano y Griffiths, Psychopharmacology 2004 (abstinencia de cafeína: dolor de cabeza, cansancio y mal humor; empieza a las 12-24 h y dura de 2 a 9 días);',
          '> OMS, guía de azúcares 2015 (menos del 10 % de la energía y, idealmente, menos del 5 %: unos 25 g al día); vida media de la cafeína: unas 5 horas, según la persona.',
          '> Clark y Landolt, Sleep Med Rev 2017 (la cafeína acorta el sueño y lo hace más ligero).',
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
