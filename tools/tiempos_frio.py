"""
"¿Qué le pasa a tu cuerpo si te duchas con agua fría cada día durante 30 días?" — guion y tiempos.

Mismo sistema que el vídeo de la Coca-Cola (tools/tiempos_cola.py):
  1. duración de cada frase: la real de la locución (src/videos/frio/voz.json, de tools/voz_frio.py)
     o, si aún no hay voz, una estimación por sílabas;
  2. escribe src/videos/frio/tiempos.json (escenas, frases y subtítulos palabra a palabra);
  3. escribe los textos para grabar la voz y los subtítulos:
       guiones/ducha-fria-30-dias.md               guion con el segundo en que empieza cada frase
       guiones/ducha-fria-30-dias-elevenlabs.txt   texto con pausas <break> para ElevenLabs
       out/ducha-fria-30-dias.srt                  subtítulos en español

Uso:  python3 tools/tiempos_frio.py
"""
import json
import os
import sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(RAIZ, 'tools'))
from tiempos_cola import hms, medir, mmss, trocear  # noqa: E402

SLUG = 'ducha-fria-30-dias'
DIR = os.path.join(RAIZ, 'src', 'videos', 'frio')

# (id, título de la escena, inicio mínimo, [(texto en pantalla, texto para la voz, pausa después)])
ESCENAS = [
    ('intro', 'INTRODUCCIÓN', 0.0, [
        ('¿Qué le pasa a tu cuerpo si te duchas con agua fría cada día durante 30 días?',
         '¿Qué le pasa a tu cuerpo si te duchas con agua fría cada día durante treinta días?', 0.5),
        ('Vamos a verlo por dentro, segundo a segundo.',
         'Vamos a verlo por dentro, segundo a segundo.', 0.0),
    ]),
    ('seg5', '5 SEGUNDOS', 8.0, [
        ('5 segundos. El agua fría golpea tu piel, y miles de sensores de frío avisan a tu cerebro.',
         'Cinco segundos. El agua fría golpea tu piel, y miles de sensores de frío avisan a tu cerebro.', 0.4),
        ('Coges aire de golpe y tu corazón se acelera: es el choque por frío.',
         'Coges aire de golpe y tu corazón se acelera: es el choque por frío.', 0.0),
    ]),
    ('min1', '1 MINUTO', 0.0, [
        ('1 minuto. Los vasos de tu piel se estrechan para guardar el calor dentro del cuerpo.',
         'Un minuto. Los vasos de tu piel se estrechan para guardar el calor dentro del cuerpo.', 0.4),
        ('Tu cerebro libera noradrenalina, y te sientes alerta y despierto.',
         'Tu cerebro libera noradrenalina, y te sientes alerta y despierto.', 0.4),
        ('Y tu respiración, poco a poco, vuelve a calmarse.',
         'Y tu respiración, poco a poco, vuelve a calmarse.', 0.0),
    ]),
    ('dia1', '1 DÍA', 0.0, [
        ('1 día. Al salir, los vasos se abren de nuevo, y tu piel se enrojece y entra en calor.',
         'Un día. Al salir, los vasos se abren de nuevo, y tu piel se enrojece y entra en calor.', 0.4),
        ('Muchas personas dicen sentirse con más energía y de mejor humor el resto de la mañana.',
         'Muchas personas dicen sentirse con más energía y de mejor humor el resto de la mañana.', 0.0),
    ]),
    ('sem1', '1 SEMANA', 0.0, [
        ('1 semana. Tu cuerpo se acostumbra: el choque es más suave y tu corazón se acelera menos.',
         'Una semana. Tu cuerpo se acostumbra: el choque es más suave y tu corazón se acelera menos.', 0.4),
        ('Y el frío activa la grasa parda, un tejido que quema energía para producir calor.',
         'Y el frío activa la grasa parda, un tejido que quema energía para producir calor.', 0.0),
    ]),
    ('mes1', '1 MES', 0.0, [
        ('1 mes. En un estudio con más de 3.000 personas, quienes acababan la ducha con agua fría faltaron casi un 30 % menos al trabajo por enfermedad.',
         'Un mes. En un estudio con más de tres mil personas, quienes acababan la ducha con agua fría faltaron casi un treinta por ciento menos al trabajo por enfermedad.', 0.4),
        ('No enfermaban menos, pero lo llevaban mejor.',
         'No enfermaban menos, pero lo llevaban mejor.', 0.4),
        ('Y aprendes algo valioso: mantener la calma cuando algo es incómodo.',
         'Y aprendes algo valioso: mantener la calma cuando algo es incómodo.', 0.0),
    ]),
    ('final', 'FINAL', 0.0, [
        ('Empieza con 30 segundos de agua fría al final de tu ducha, y ve subiendo poco a poco.',
         'Empieza con treinta segundos de agua fría al final de tu ducha, y ve subiendo poco a poco.', 0.4),
        ('Si tienes problemas de corazón o de tensión, consulta antes con tu médico.',
         'Si tienes problemas de corazón o de tensión, consulta antes con tu médico.', 0.5),
        ('¿Te atreverías a probarlo mañana?',
         '¿Te atreverías a probarlo mañana?', 0.0),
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
        print('usando la duración real de la locución (src/videos/frio/voz.json)')
    for eid, titulo, inicio_min, frases in ESCENAS:
        inicio = max(inicio_min, t)
        cursor = inicio + RETARDO_INICIO
        for texto, voz, pausa in frases:
            g = grabada[k] if grabada else None
            if g and g['texto'] != texto:
                raise SystemExit(f'voz.json no corresponde al guion: "{g["texto"]}" ≠ "{texto}". Vuelve a ejecutar tools/voz_frio.py')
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

    md = ['# ¿Qué le pasa a tu cuerpo si te duchas con agua fría cada día durante 30 días?', '',
          f'Narración (voz masculina grave, natural y expresiva). Duración del vídeo: {total:.1f} s.', '',
          'El minuto:segundo indica cuándo empieza cada frase en el vídeo.', '',
          '> Plazos orientativos; cada persona es distinta. El choque por frío sube el pulso y la tensión:',
          '> si tienes problemas de corazón o de tensión, consulta antes con tu médico. Estudio citado:',
          '> Buijze et al., PLoS One 2016 (3.018 participantes; −29 % de bajas por enfermedad, sin menos días enfermo).', '']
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
