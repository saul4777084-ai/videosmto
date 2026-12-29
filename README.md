# videosmto

## 📱 App para el móvil: resúmenes con escenas de la película

En `app_movil/` hay una web que abres desde el móvil: subes una película (o un trozo), y te devuelve el resumen en
vídeo vertical con escenas de la película, voz narrada y subtítulos. Funciona gratis en GitHub Codespaces
y el guion se lo pides a la app de Claude copiando y pegando; los pasos están en
[`app_movil/README.md`](app_movil/README.md).

## Fábrica de resúmenes de películas (vídeos verticales para Shorts, TikTok y Reels)

Escribes (o le pides a Claude) un guion en JSON y un solo comando produce el vídeo terminado (1080×1920,
voz, música, subtítulos palabra a palabra) y el texto para publicarlo.

```bash
python3 tools/resumen.py nuevo "Metrópolis" --anio 1927   # 1 · guion con Claude (necesita ANTHROPIC_API_KEY)
python3 tools/resumen.py todo metropolis                  # 2 · voz + música + vídeo + texto para publicar
python3 tools/resumen.py lote resumenes/peliculas.txt     # o todo de una vez: un vídeo por línea
```

Ejemplo terminado: `out/resumenes/nosferatu.mp4` (guion: `resumenes/nosferatu/guion.json`).

| Paso | Comando | Resultado |
|------|---------|-----------|
| Guion con IA | `nuevo "Título" [--anio] [--notas "..."]` | `resumenes/<slug>/guion.json` (Claude Opus 5.5 con salida JSON estructurada) |
| Guion a mano | `plantilla <slug>` · `catalogo` · `validar <slug>` | plantilla vacía, opciones disponibles, comprobación |
| Voz y música | `narrar <slug>` | `public/resumenes/<slug>/narracion.mp3` (Piper, sin conexión), `musica.mp3` sintetizada, `props.json` con el segundo de cada palabra |
| Vídeo | `render <slug> [--concurrencia N]` | `out/resumenes/<slug>.mp4` |
| Publicación | `publicar <slug>` | `out/resumenes/<slug>.txt`: título, descripción, aviso de spoilers y hashtags |

**El guion** (`guion.json`): ficha de la película, `tema` de color, `reparto` (personajes 2.5D descritos con colores,
peinado y ropa) y `escenas` (escenario, hasta 2 personajes, emoción, rótulo opcional y las frases de la narración).
La plantilla visual (`src/videos/resumen/ResumenPelicula.tsx`, composición `ResumenPelicula` en el Studio) monta
cartel de título, cámara lenta con zoom y desplazamiento por escena, golpe de cámara en escenas de miedo, fundidos,
grano de película, subtítulos grandes con la palabra que suena resaltada, barra de progreso y llamada final a seguir
el canal. Para ver un guion en el Studio: `npm run studio` → `ResumenPelicula` → panel Props → pega su `props.json`.

**Sustituir la voz por una mejor** (ElevenLabs u otra): genera un MP3 con las frases del guion, cópialo sobre
`public/resumenes/<slug>/narracion.mp3` y ajusta los tiempos con `python3 tools/alinear_voz.py`.

### Para que el canal pueda monetizar

- **No uses fragmentos, pósters, tráileres ni música de la película.** Content ID los detecta y la reclamación se
  lleva los ingresos del vídeo. Por eso aquí todo (ilustraciones, voz, música) es propio.
- **Narración y comentario con tus palabras.** YouTube rechaza en el Programa de Partners los canales de
  "contenido reutilizado" o repetitivo; un guion original con opinión y ritmo propio es lo que marca la diferencia.
  Revisa cada guion generado: un modelo puede equivocarse en datos de la película.
- **Empieza por películas de dominio público** (lista en `resumenes/peliculas.txt`); con películas recientes el
  resumen sigue siendo tuyo, pero no añadas nada del material original.
- Requisitos habituales de YouTube para monetizar: 1000 suscriptores y 4000 horas de visualización en 12 meses,
  o 10 millones de visualizaciones de Shorts en 90 días. Compruébalos en la web de YouTube, porque cambian.
- Constancia: con `lote` puedes preparar una semana de vídeos de una vez. Los títulos con gancho (sin destripar el
  final) y la primera frase en forma de pregunta son lo que más retiene en Shorts.

---

# Animación "¿Quema calorías la cama?"

Vídeo explicativo animado en 2D, vertical 9:16 (1080×1920, 30 fps), hecho con **React + Remotion + SVG**.
Todos los personajes, fondos e iconos están dibujados con código (SVG): no hay ninguna imagen fija.

Vídeo renderizado: `out/calorias-cama.mp4`

## Uso

```bash
npm install
npm run studio   # previsualizar y editar en el navegador
npm run render   # exporta out/calorias-cama.mp4
```

## Qué editar

| Quieres cambiar…              | Archivo                         |
|-------------------------------|---------------------------------|
| Narración (MP3/WAV) y sincronía | panel **Props** → `audio`, o `audio` en `src/config/camara.ts` (archivo en `public/`) |
| Música / duración base        | `src/config/video.ts` |
| Tiempos de cada escena        | `src/config/escenas.ts`         |
| Subtítulos y rótulos          | `src/config/textos.ts` (`*palabra*` = resaltado) |
| Valores de los contadores     | `src/config/contadores.ts`      |
| Colores de los personajes     | `src/characters/palette.ts`     |
| Efectos de sonido y música    | `src/config/sonidos.ts` (archivos en `public/sfx/`) |
| Avatar y sus gestos           | `src/config/avatar.ts` (poses en `public/poses/`) |
| Cámara, efectos y transiciones | `src/config/camara.ts` (o panel **Props** del Studio) |

## Estructura

- `src/scenes/` — las 7 escenas (cada una es también una composición independiente en el Studio, carpeta "Escenas").
- `src/sets/` — escenarios: habitación, gimnasio, fondo científico, mesa, salón con tele.
- `src/characters/` — cabeza con expresiones, corredor articulado, cinta de correr.
- `src/components/` — contador digital de 7 segmentos, llamas, corazones, relojes, cronómetro, subtítulos, transiciones (`Clip`).

## Cámara cinematográfica

Cada plano (toma) se compone de **capas con profundidad** (`0` fondo lejano · `1` personaje · `>1` primer término)
y una lista de efectos en `src/config/camara.ts`. El motor (`src/camera/`) calcula la cámara como función pura del
frame, así que lo que ves en el Studio es exactamente lo que sale en el MP4.

| Efecto        | Qué hace | Intensidad = |
|---------------|----------|--------------|
| `zoomIn`      | Acercamiento progresivo hacia `focoX/focoY` | +% de zoom (0.2 = +20 %) |
| `zoomOut`     | Alejamiento; si no hay zoom previo, el plano arranca cerca | % de zoom |
| `rackFocus`   | Pasa el enfoque de la profundidad `planoDesde` a `planoHasta` | ×10 px de desenfoque por unidad de profundidad |
| `profundidad` | Depth of field: enfoca `planoHasta`, desenfoca el resto | ×10 px por unidad |
| `motionBlur`  | Refuerza el obturador (y barrido si `dirX/dirY` ≠ 0) | +200 % obturador, ×260 px |
| `paneo`       | Movimiento horizontal/vertical (`dirX`, `dirY`) | ×300 px |
| `parallax`    | Desplaza cada capa según su profundidad | ×100 px |
| `dollyZoom`   | El personaje se acerca poco y el fondo cambia mucho de escala | aumento |
| `focusPull`   | Desenfoca la escena y enfoca progresivamente `planoHasta` (y los rótulos) | ×18 px |
| `temblor`     | Camera shake con ataque rápido y caída (`velocidad` = frecuencia) | ×28 px |

Parámetros comunes: `inicio`, `duracion` (segundos dentro del plano), `velocidad` (2 = llega al destino en la mitad
del tiempo), `curva` (`suave`, `entrada`, `salida`, `lineal`, `rebote`, `latigo`), `mantener` (quedarse o volver),
`centrar` (llevar el foco al centro), `sonido` + `volumen` (SFX sincronizado con el inicio del efecto).

**Sincronía con la voz:** `en('plano', palabra('276 calorías'))` devuelve el segundo del plano en el que esa palabra
aparece en los subtítulos; `en('plano', 10.4)` convierte un segundo absoluto (p. ej. el de un SFX de `sonidos.ts`).

**Ajustes globales** (`CAMARA.global`): intensidad general, cámara en mano (`respiracion`), zoom máximo,
desenfoque máximo del personaje principal (para que siempre sea reconocible), cuánto siguen los rótulos a la cámara
y el **motion blur real**: en modo `muestras` cada capa se expone varias veces dentro del obturador
(`obturador` 0.5 = 180°) y se promedian; se activa solo cuando el movimiento supera `umbral` px por frame.
El modo `direccional` usa un filtro SVG, más rápido de renderizar.

**Transiciones** (`CAMARA.transiciones`, cómo entra cada plano): `fundido`, `zoom`, `barrido` (empuje lateral con
desenfoque de movimiento), `desenfoque`, `corte`.

**Controles en el Studio:** `npm run studio` → composición `CaloriasCama` (o cada escena en la carpeta *Escenas*) →
panel **Props**. Ahí se puede activar/desactivar cada efecto y cambiar su intensidad, duración, velocidad, curva y
posición del foco con vista previa inmediata. Para renderizar con unos ajustes propios sin tocar el código:
`npx remotion render CaloriasCama out/video.mp4 --props=mis-ajustes.json`.

## Edición de documental: la cámara sigue a la narración

`src/camera/director.ts` convierte lo que pasa en la voz en movimientos de cámara. El plan de cada plano en
`src/config/camara.ts` está escrito con estas piezas, siempre colgadas de palabras reales de la narración
(`w('plano', 'palabra')`):

| Cuando la voz…               | Función               | Qué hace la cámara |
|------------------------------|-----------------------|--------------------|
| hace una **pregunta**        | `pregunta()`          | acercamiento lento durante la frase + pequeña pausa visual |
| **menciona un objeto**       | `objeto()`            | zoom hacia el objeto, enfoque en su profundidad (lo secundario se desenfoca) y resaltado con foco de luz y anillo |
| **revela información**       | `revelacion()`        | cambio rápido de enfoque, pequeño impacto (temblor + golpe de zoom) y rótulo grande en pantalla |
| dice **algo importante**     | `dramatico()`         | plano general → acercamiento lento → fondo desenfocándose con el personaje nítido → pausa → zoom extra rápido en el impacto → regreso lento al general |
| se **sorprende** ("Pero…")   | `sorpresa()`          | zoom rápido con motion blur |
| **termina una idea**         | `cierre()`            | alejamiento que deshace los acercamientos del plano y desemboca en la transición |
| —                            | `seguir()` / `revelarVertical()` | paneo horizontal siguiendo al personaje / paneo vertical que revela objetos |
| —                            | `generalAPrimerPlano()`, `lateral()` | de plano general a primer plano / desplazamiento lateral con parallax |
| —                            | `orbita()`            | órbita 2.5D alrededor del personaje con acercamiento durante el giro |

- Las velocidades de los acercamientos se van alternando (`RITMOS`) para que dos zooms seguidos nunca sean iguales.
- `plano()` rellena con un desplazamiento lateral suave cualquier tramo de más de 1,1 s en el que la cámara se quedaría quieta.
- Todo usa curvas con aceleración y frenado suaves. La cámara solo traslada, gira y escala de forma uniforme:
  ninguna ilustración se estira (el avatar ya tampoco "respira" estirándose; sube y baja).

## Sincronización con un MP3 o WAV real

1. Copia el audio en `public/` (por ejemplo `public/voz.wav`).
2. En el Studio, panel **Props** → `audio.archivo` = `voz.wav` (o cámbialo en `src/config/camara.ts`).
3. Con `audio.sincronizar` activado, antes de mostrar o renderizar se analiza el audio: se detecta dónde
   empieza y acaba la voz y sus pausas, y cada frase de `src/config/textos.ts` se alinea con su posición real
   (`src/audio/alinear.ts`). Toda la parte visual —escenas, cámara, subtítulos, gestos del avatar y efectos de
   sonido— se reproduce a través de ese mapa de tiempo, y la duración del vídeo pasa a ser la del audio.
4. Las anclas calculadas aparecen en `audio.anclas` y se pueden retocar a mano (con `sincronizar` desactivado).
   `audio.sensibilidad` ajusta la detección de pausas.

Requisito: el texto de los subtítulos debe ser lo que dice la voz, con las mismas frases y en el mismo orden.
La alineación es por frases (pausas y valles de energía), no reconocimiento de voz palabra a palabra; dentro de
cada frase las palabras se reparten como en los subtítulos. Con la narración actual recupera los tiempos
ajustados a mano con una desviación máxima de 0,17 s, y con la misma voz ralentizada al 90 % y 1,5 s de
silencio delante sigue las frases con ±0,15 s.

## Cámara orbital alrededor del presentador

El vídeo completo pasa por una cámara global (plano `presentador`) con dos capas: la escena como escenario de
fondo y el presentador (cabeza negra sin rostro, traje marrón a rayas…) como capa principal. En las órbitas
la escena se desplaza y se escala según su profundidad, gira ligeramente en perspectiva y la cámara se acerca
durante el giro; el presentador hace de pivote y conserva su ilustración original intacta (sin giros 3D, sin
deformar y sin inventar otros ángulos). Las órbitas están en sus gestos clave (presentación, señalar, explicar,
cierre y despedida) y se editan en `planos.presentador`.

---

# Vídeo 2 · ¿Qué pasaría si dejaras de dormir durante 7 días?

Composición `SieteDiasSinDormir` (1080×1920, 30 fps, ~60 s) · vídeo renderizado: `out/7-dias-sin-dormir.mp4`

```bash
npm run render:sueno   # exporta out/7-dias-sin-dormir.mp4
npm run audio:sueno    # regenera la música y los efectos sintetizados
```

| Quieres cambiar…                     | Archivo |
|--------------------------------------|---------|
| Tiempos de escenas, subtítulos, gestos y SFX | `src/videos/sueno/config.ts` |
| Movimientos de cámara (atados a palabras de la voz) | `src/videos/sueno/camara.ts` o panel **Props** |
| Escenas                              | `src/videos/sueno/escenas.tsx` |
| Protagonista (expresiones y cansancio) | `src/videos/sueno/Insomne.tsx` |
| Escenarios / objetos / efectos       | `sets.tsx` · `objetos.tsx` · `efectos.tsx` |
| Música y efectos de sonido           | `tools/sintetizar_sueno.py` → `public/sueno/` |
| Locución                             | `public/sueno/narracion.mp3` (se sincroniza sola) |

- **Protagonista** dibujado desde cero en SVG: mismo diseño en todo el vídeo; solo empeoran sus signos de
  cansancio día a día (ojeras, ojos rojos, párpados caídos, palidez, pelo revuelto, sudor).
- **8 escenas** (gancho, día 1, día 2, día 3, días 4-5, días 6-7, Randy Gardner, cierre) con capas de
  profundidad, contador de horas sin dormir que salta en cada día y presentador con órbitas 2.5D.
- **Efectos que se renderizan de verdad**: párpados que cierran la pantalla en los microsueños, deformación
  por turbulencia en las alucinaciones, glitch RGB y visión doble en "ya no distingues lo que es real",
  viñeta roja que late en "alerta máxima", grano de película, motion blur y profundidad de campo.
- **Sonido**: música sintetizada que sube de tensión con cada día y resuelve en un acorde mayor en
  "La buena noticia", más golpes, parpadeos, grietas, glitch, susurros y zumbido sincronizados.
- Los tiempos de las frases se midieron sobre la locución entregada; si se sustituye el audio, la
  sincronización automática reajusta todo.

---

# Catálogo visual (escenarios, personajes, expresiones y temas)

`npm run catalogo` genera 6 láminas en `out/catalogo/` (también visibles en el Studio, carpeta *Catalogo*):

| Lámina | Contenido |
|--------|-----------|
| Escenarios 1 | dormitorio noche/amanecer, escritorio, dentro del cuerpo, mente, alerta, cuarto oscuro, archivo retro, mesa de comida |
| Escenarios 2 | habitación pareja, gimnasio, laboratorio, mesa, salón con tele, habitación dormidos |
| Escenarios 3 | ciudad de noche, parque, playa al atardecer, espacio, bosque, hospital, aula, oficina, montaña con aurora |
| Escenarios 4 | fondo marino, desierto, laboratorio, cocina + ejemplos personaje + escenario + tema |
| Personajes | Leo, Sara, Malik, Yuki, Hugo, Nora (`PERSONAJES_INSOMNE`), pareja, corredores, presentador |
| Expresiones | descansado → zombi → dormido (parámetro `cansancio` y expresión de boca, cejas, mirada…) |
| Temas de color | original, cálido, frío, neón, pastel, cine negro, retro sepia, terror, bosque (`src/videos/temas.ts`) |
| Presentador | las 8 poses y los objetos disponibles |

Ejemplo: `<Insomne {...PERSONAJES_INSOMNE.sara} cansancio={0.6} />` y
`<AbsoluteFill style={{filter: TEMAS.neon.filtro}}>…</AbsoluteFill>`.

Los 13 escenarios nuevos están en `src/sets/Escenarios.tsx` (lista en `ESCENARIOS`). Cada uno acepta
`capa="fondo"` / `capa="frente"` para poner el personaje en medio y usar la cámara por capas:

```tsx
<Stage><Playa capa="fondo" id="p1" /></Stage>      // capa de fondo (profundidad 0.4)
<Stage><Insomne {...PERSONAJES_INSOMNE.sara} /></Stage>  // personaje (profundidad 1)
<Stage><Playa capa="frente" id="p1" /></Stage>     // primer término (profundidad 1.2)
```

---

# Mundo 2.5D

Composición `Mundo25D` (vídeo de muestra de 29 s: `out/mundo-25d.mp4`) y láminas `Catalogo-25D-*`.

**8 escenarios 2.5D** (`src/mundo25d/escenarios25d.tsx`, lista `ESCENARIOS_25D`): ciudad cyberpunk, selva
tropical, castillo, volcán, estación espacial, jardín japonés, granja y taller steampunk. Cada uno es una lista
de **planos con profundidad** (cielo, lejos, medio, suelo, frente) que la cámara mueve a distinta velocidad.
Los objetos se dibujan con `Caja`, que los extruye hacia un punto de fuga y muestra sus caras laterales, y los
planos lejanos llevan niebla atmosférica.

**8 personajes 2.5D** (`src/mundo25d/Personaje25D.tsx`, `PERSONAJES_25D`): Dra. Vega (científica), Kai
(astronauta), Chef Rossi, Amara (exploradora), Don Tomás (abuelo), Lía (niña), B-07 (robot) y Dr. Okafor
(doctor). El rig tiene volumen (luz y sombra) y un parámetro `giro` (-1…1): cada parte se desplaza según su
profundidad (nariz más que ojos, orejas y pelo en sentido contrario, el ojo lejano se estrecha), así la cabeza
gira sin deformar el dibujo. También: `habla`, `boca`, `mirada`, `cejas`.

```tsx
const planos = ESCENARIOS_25D.volcan.planos('v1');      // capas para <Camara capas={…}>
<Personaje25D diseno={PERSONAJES_25D.cientifica} giro={0.4} habla />
```

---

# Mundo 3D (three.js)

Composición `Mundo3D` (vídeo de muestra de 32 s: `out/mundo-3d.mp4`) y láminas `Catalogo-3D-*`
(carpeta *Catalogo3D* del Studio). Es 3D real con **`@remotion/three`** + **`@react-three/fiber`** + **`three`**:
luces con sombras, niebla atmosférica, cielo en degradado y una cámara que orbita de verdad alrededor del
personaje. Todo está hecho con primitivas (cajas, esferas, cilindros, conos…), sin modelos externos.

```bash
npm run render:3d     # exporta out/mundo-3d.mp4
npm run catalogo:3d   # láminas out/catalogo/Catalogo-3D-*.png
```

> El render usa `--gl=swangle` (WebGL por CPU, funciona en cualquier máquina o servidor). Si tu equipo tiene
> GPU, `--gl=angle` es más rápido.

### Realismo (`src/mundo3d/realismo.tsx`)

Todo es procedural (no se descarga ninguna textura ni modelo):

| Pieza | Qué hace |
|-------|----------|
| `Terreno` | relieve real con ruido de Perlin/crestas (dunas, cráteres, mesetas, montañas, islas) y color según altura y pendiente |
| `TEX.*` / `textura()` | texturas generadas con su mapa de relieve: arena con ondas, nieve, roca, tierra, hierba, madera en tablones, sillares, césped a franjas |
| `CieloFisico` | cielo con dispersión atmosférica (Rayleigh + Mie) según la altura del sol, y luz de entorno para reflejos |
| `CieloDegradado` | cielos nocturnos o de otros mundos con estrellas, también como luz de entorno |
| `Agua` | mar, lagos, oasis y charcos con reflejos reales y olas animadas (`charco` = contorno irregular) |
| `Hierba` | miles de briznas que se mueven con el viento (shader) |
| `RocaReal` | rocas irregulares deformadas con ruido |
| `Nubes` | capas de nubes suaves que derivan |
| `Postpro` | oclusión ambiental (N8AO), resplandor de luces, profundidad de campo enfocada en el personaje, viñeta, grano, curva ACES y gradación de color |

Cada escenario usa además niebla exponencial, sombras suaves de 4096 px y materiales físicos (metal,
cristal, caramelo con barniz…). Los ajustes de postprocesado por escenario están en `ESCENARIOS_3D[...].post`.

**8 escenarios 3D** (`src/mundo3d/escenarios3d.tsx`, `ESCENARIOS_3D`): isla pirata (mar con reflejos,
palmeras con frondas, cofre, galeón, islas en la bruma), Polo Norte (aurora boreal, lago helado, iglú de
bloques iluminado por dentro, bosque nevado, nieve que cae), Marte (cráteres, cúpula de cristal, rover,
paneles solares, Fobos y Deimos), Antiguo Egipto (dunas, pirámides de sillares, templo, obelisco, oasis),
feria nocturna (noria, carpa, charcos que reflejan las bombillas), país de las golosinas (caramelo con barniz,
río de chocolate, magdalena gigante), Lejano Oeste (atardecer, mesetas con estratos, saloon de madera,
saguaros) y estadio (césped con briznas, focos con haces de luz, público haciendo la ola, confeti).

**8 personajes 3D** (`src/mundo3d/Personaje3D.tsx`, `PERSONAJES_3D`): Capitana Brisa (pirata), Tobías
(pingüino), Zorp (alienígena de tres ojos), Ramsés (momia), Lulú (malabarista), Hada Merengue, Sheriff Rosa
(vaquera) y Dani (futbolista). Comparten un rig (cadera → piernas, torso → brazos, cuello → cabeza) que
anda, saluda, habla y parpadea en función del tiempo.

```tsx
import {Escena3D} from './mundo3d/Demo3D';

// escenario + personaje + cámara orbital (t = segundos dentro del plano)
<Escena3D escenario="marte" personaje="zorp" t={t} dur={4}
  mov={{orbita: [-0.3, 0.8], dist: [1.3, 0.85], alto: [1.2, 0], fov: 50}} />

// o el personaje solo, dentro de tu propio <ThreeCanvas>
<Personaje3D d={PERSONAJES_3D.tobias} t={t} anda={1} saluda={0} habla />
```

Para crear un personaje nuevo, copia una entrada de `PERSONAJES_3D` y cambia colores, `cabeza`, `ancho`,
`ojos` y las `piezas` (accesorios de cabeza, torso y manos). Para un escenario nuevo, añade un componente
con `<Cielo>`, `<Luces>`, `<Suelo>` y objetos, y regístralo en `ESCENARIOS_3D`.

---

# Vídeo 29 · ¿Qué le pasa a tu cuerpo si tomas un Red Bull al día durante 30 días?

Composición `RedBull30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/red-bull-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/red-bull-30-dias-efectos.mp4` · solo imagen:
`out/red-bull-30-dias.mp4` · subtítulos aparte: `out/red-bull-30-dias.srt` (también van grabados) · texto para
publicar: `out/red-bull-30-dias.txt` · guion con tiempos: `guiones/red-bull-30-dias.md`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/energetica/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_energetica.py public/energetica/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_energetica.sh                                          # imagen por tramos → out/red-bull-30-dias.mp4
python3 tools/sintetizar_energetica.py                              # música + efectos + voz → out/red-bull-30-dias-final.mp4
node tools/fotos_energetica.mjs carpeta 15                          # fotogramas de prueba
```

**Versión «por dentro»** (como los vídeos del café y del agua): un solo personaje, la persona holograma sentada con una lata genérica (sin logotipo ni colores de la marca), y casi todo el vídeo dentro del cuerpo: esófago, estómago, vaso sanguíneo, páncreas, neuronas, corazón, hígado y una muela. Las tomas de órganos y células reutilizan las del café (`cafe/tomas.tsx`: cerebro, neurona con receptores de adenosina —con un modo nuevo sin cafeína—, corazón, sangre y cerebro de noche, abstinencia), las de la Coca-Cola (`cola/tomas.tsx`: vaso con glucosa y fructosa, insulina, hígado graso) y la muela del azúcar (`azucar/tomas.tsx`). Cafeína ámbar, adenosina violeta, adrenalina roja, glucosa celeste e insulina verde.

Escenas (línea de tiempo 10 min · 1 hora · 1 semana · 2 semanas · 1 mes, 119 s): introducción (80 mg de cafeína y 27 g de azúcar brillan alrededor de la lata; se vuelve holograma) · 10 minutos (la bebida baja por el esófago; estómago con gas, azúcar que se disuelve y cafeína y glucosa que salen hacia la sangre; vaso sanguíneo con glucosa y fructosa; el páncreas suelta insulina y la glucosa entra en las células) · 1 hora (la cafeína sube al cerebro; en la superficie de una neurona la cafeína ocupa los receptores y la adenosina, la señal de cansancio, sale despedida; la adrenalina acelera el corazón) · 1 semana (brotan receptores nuevos y la adenosina vuelve a encajar; de noche aún queda cafeína en la sangre y el sueño se interrumpe) · 2 semanas (27 cubitos de azúcar, 2 por encima de 25; gotas de grasa en el hígado; bacterias y ácido sobre el esmalte de una muela) · 1 mes (un día sin lata: la adenosina encaja en todos los receptores; la cabeza late en rojo; de 2 a 9 días) · final (no por la tarde, nunca con alcohol, ni niños, embarazadas o problemas de corazón y «¿CUÁNTAS LATAS A LA SEMANA?»).

- Plazos orientativos. Datos de la lata: etiqueta del fabricante (250 ml). Fuentes: Grasser y otros, Eur J Nutr 2014 (más tensión y pulso tras la bebida en jóvenes sanos); Juliano y Griffiths, Psychopharmacology 2004 (abstinencia: dolor de cabeza, cansancio y mal humor, de 2 a 9 días); OMS 2015 (azúcares: idealmente menos de unos 25 g al día); Clark y Landolt, Sleep Med Rev 2017 (la cafeína acorta el sueño y lo hace más ligero); vida media de la cafeína: unas 5 h.
- Pose sentada con la lata, sorbos (la lata sube, la bebida va a la boca y se traga) y dónde están boca, estómago, corazón y cerebro: `src/videos/energetica/pose.ts`.
- Música a 96 ppm; la lata se abre al empezar, sorbos y tragos, gas en el estómago, latidos que se aceleran con la adrenalina, receptores que encajan, tictac del reloj, cubitos que caen, ácido que crepita y latidos en la cabeza.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_energetica.py` (luego vuelve a generar la voz y `tools/voz_energetica.py`) |
| Qué tomas tiene cada escena | `src/videos/energetica/plan.json` |
| Cámaras, luces y animación (y qué tomas del café, la Coca-Cola y el azúcar usa) | `src/videos/energetica/tomas.tsx` |
| Poses | `src/videos/energetica/pose.ts` |
| Lata, receptores, cubitos, dientes, copa y colores | `src/videos/energetica/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/energetica/hud.tsx` |
| Música y efectos | `tools/sintetizar_energetica.py` |

# Vídeo 28 · ¿Qué le pasa a tu cuerpo si comes despacio durante 30 días?

Composición `ComerDespacio30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/comer-despacio-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/comer-despacio-30-dias-efectos.mp4` · solo imagen:
`out/comer-despacio-30-dias.mp4` · subtítulos aparte: `out/comer-despacio-30-dias.srt` (también van grabados) · texto para
publicar: `out/comer-despacio-30-dias.txt` · guion con tiempos: `guiones/comer-despacio-30-dias.md`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/despacio/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_despacio.py public/despacio/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_despacio.sh                                      # imagen por tramos → out/comer-despacio-30-dias.mp4
python3 tools/sintetizar_despacio.py                          # música + efectos + voz → out/comer-despacio-30-dias-final.mp4
node tools/fotos_despacio.mjs carpeta 15                      # fotogramas de prueba
```

**Pocos objetos y un solo personaje:** la persona holograma sentada a la mesa con un bol de arroz, brócoli y zanahoria; cada bocado vuela a la boca y se mastica; dentro, boca, estómago, intestino y cerebro.

Escenas (línea de tiempo 1 día · 1 semana · 2 semanas · 1 mes): introducción (come deprisa y, al decir «masticar», pasa a comer sin prisa) · 1 día (la saliva empieza a digerir en la boca; la comida baja al estómago en trozos pequeños) · 1 semana (señal del intestino al cerebro: «ya estás lleno»; un reloj muestra que el aviso tarda unos minutos y, comiendo despacio, llega a tiempo) · 2 semanas (contador de 22 estudios: el bol queda con más comida; el hambre de después no sube) · 1 mes (casi 60.000 personas: la mitad de obesidad; menos burbujas de aire en el estómago) · final (deja el tenedor entre bocados, sin pantallas, unos 20 minutos por comida y «¿COMES RÁPIDO O DESPACIO?»).

- Plazos orientativos. Fuentes: Robinson y otros, AJCN 2014 (22 estudios: se come menos sin más hambre después); Kokkinos y otros, JCEM 2010 (más PYY y GLP-1 al comer despacio); Hurst y Fukuda, BMJ Open 2018 (59.717 personas: obesidad 21,5 % frente a 44,8 %; asociación, no causa).
- Pose de comer (sube el tenedor en cada bocado y mastica) y dónde están boca, estómago, intestino y cerebro: `src/videos/despacio/pose.ts`.
- Música tranquila a 76 ppm; mordiscos sincronizados con cada masticación, tragos, tictac del reloj y efectos para cada dato.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_despacio.py` (luego vuelve a generar la voz y `tools/voz_despacio.py`) |
| Qué tomas tiene cada escena | `src/videos/despacio/plan.json` |
| Cámaras, luces y animación | `src/videos/despacio/tomas.tsx` |
| Poses | `src/videos/despacio/pose.ts` |
| Comida, bol, tenedor, reloj, señal, burbujas y colores | `src/videos/despacio/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/despacio/hud.tsx` |
| Música y efectos | `tools/sintetizar_despacio.py` |

# Vídeo 27 · ¿Qué le pasa a tus ojos si sigues la regla 20-20-20 durante 30 días?

Composición `Ojos30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/regla-20-20-20-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/regla-20-20-20-30-dias-efectos.mp4` · solo imagen:
`out/regla-20-20-20-30-dias.mp4` · subtítulos aparte: `out/regla-20-20-20-30-dias.srt` (también van grabados) · texto para
publicar: `out/regla-20-20-20-30-dias.txt` · guion con tiempos: `guiones/regla-20-20-20-30-dias.md`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/ojos/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_ojos.py public/ojos/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_ojos.sh                                      # imagen por tramos → out/regla-20-20-20-30-dias.mp4
python3 tools/sintetizar_ojos.py                          # música + efectos + voz → out/regla-20-20-20-30-dias-final.mp4
node tools/fotos_ojos.mjs carpeta 15                      # fotogramas de prueba
```

**Pocos objetos y un solo personaje:** la persona holograma sentada frente a su pantalla, tecleando; cada 20 minutos aparta la vista hacia una ventana lejana; dentro, el ojo en primer plano con el músculo que enfoca y la lágrima.

Escenas (línea de tiempo 1 día · 1 semana · 2 semanas · 1 mes): introducción (la regla: 20 minutos, 6 metros, 20 segundos) · 1 día (primer plano del ojo: parpadea la mitad; el anillo del músculo que enfoca de cerca se queda tenso en rojo) · 1 semana (mira por la ventana y el músculo se relaja en verde; vuelve a parpadear y la lágrima cubre el ojo) · 2 semanas (29 personas, día 14: bajan cansancio y sequedad; al final del día la vista descansa) · 1 mes (sin la regla, las molestias vuelven en una semana; la clave es el hábito de cada día) · final (aviso cada 20 minutos, pantalla a un brazo, ve al oculista si sigue y «¿CUÁNTAS HORAS DE PANTALLA?»).

- Plazos orientativos. Fuentes: Talens-Estarelles y otros, Contact Lens & Anterior Eye 2023 (29 usuarios, 2 semanas: menos fatiga visual y ojo seco; los síntomas volvieron una semana después de dejar la regla); frente a una pantalla se parpadea aproximadamente la mitad.
- Pose de teclear, cuándo mira lejos, parpadeos y posición de la pantalla: `src/videos/ojos/pose.ts`.
- Música tranquila a 84 ppm; tecleo, parpadeos sincronizados, avisos y efectos para cada dato.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_ojos.py` (luego vuelve a generar la voz y `tools/voz_ojos.py`) |
| Qué tomas tiene cada escena | `src/videos/ojos/plan.json` |
| Cámaras, luces y animación | `src/videos/ojos/tomas.tsx` |
| Poses | `src/videos/ojos/pose.ts` |
| Mesa, pantalla, ventana, mirada, músculo, lágrimas, aviso y colores | `src/videos/ojos/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/ojos/hud.tsx` |
| Música y efectos | `tools/sintetizar_ojos.py` |

# Vídeo 26 · ¿Qué le pasa a tu cuerpo si comes un puñado de frutos secos al día durante 30 días?

Composición `FrutosSecos30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/frutos-secos-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/frutos-secos-30-dias-efectos.mp4` · solo imagen:
`out/frutos-secos-30-dias.mp4` · subtítulos aparte: `out/frutos-secos-30-dias.srt` (también van grabados) · texto para
publicar: `out/frutos-secos-30-dias.txt` · guion con tiempos: `guiones/frutos-secos-30-dias.md`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/frutos/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_frutos.py public/frutos/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_frutos.sh                                      # imagen por tramos → out/frutos-secos-30-dias.mp4
python3 tools/sintetizar_frutos.py                          # música + efectos + voz → out/frutos-secos-30-dias-final.mp4
node tools/fotos_frutos.mjs carpeta 15                      # fotogramas de prueba
```

**Pocos objetos y un solo personaje:** la persona holograma sentada en su silla con un cuenco de frutos secos (nueces, almendras, avellanas y anacardos) que vuelan a la boca bocado a bocado; dentro, estómago e intestino.

Escenas (línea de tiempo 1 día · 1 semana · 2 semanas · 1 mes): introducción (sentada comiendo, se vuelve holograma) · 1 día (grasas, fibra y proteína bajan al estómago; se digieren despacio y la saciedad se llena) · 1 semana (la fibra alimenta a las bacterias buenas del intestino; el magnesio viaja a músculos y nervios) · 2 semanas (anillo en la cintura: unas 180 kcal, peso sin cambios; la galleta de al lado se desvanece porque te sacian) · 1 mes (contador de 61 ensayos y el colesterol malo se apaga en la sangre; el corazón late más tranquilo) · final (naturales o tostados, sin sal ni azúcar; aviso de alergia y «¿CUÁL ES TU FAVORITO?»).

- Plazos orientativos. Fuentes: Del Gobbo y otros, AJCN 2015 (61 ensayos: −4,8 mg/dl de LDL por ración diaria); Fernández-Rodríguez y otros, Obesity Reviews 2021 (sin aumento de peso en los ensayos).
- Pose de comer (sentada con el cuenco, sube la mano en cada bocado) y dónde están boca, estómago e intestino: `src/videos/frutos/pose.ts`.
- Música tranquila a 88 ppm; crujidos sincronizados con cada bocado, latidos y efectos para cada dato.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_frutos.py` (luego vuelve a generar la voz y `tools/voz_frutos.py`) |
| Qué tomas tiene cada escena | `src/videos/frutos/plan.json` |
| Cámaras, luces y animación | `src/videos/frutos/tomas.tsx` |
| Poses | `src/videos/frutos/pose.ts` |
| Frutos secos, cuenco, órganos, partículas y colores | `src/videos/frutos/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/frutos/hud.tsx` |
| Música y efectos | `tools/sintetizar_frutos.py` |

# Vídeo 25 · ¿Qué le pasa a tu cerebro si lees 20 minutos al día durante 30 días?

Composición `Leer30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/leer-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/leer-30-dias-efectos.mp4` · solo imagen:
`out/leer-30-dias.mp4` · subtítulos aparte: `out/leer-30-dias.srt` (también van grabados) · texto para
publicar: `out/leer-30-dias.txt` · guion con tiempos: `guiones/leer-30-dias.md`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/leer/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_leer.py public/leer/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_leer.sh                                    # imagen por tramos → out/leer-30-dias.mp4
python3 tools/sintetizar_leer.py                        # música + efectos + voz → out/leer-30-dias-final.mp4
node tools/fotos_leer.mjs carpeta 15                    # fotogramas de prueba
```

**Pocos objetos y un solo personaje:** la persona holograma, su silla (la del vídeo de estar sentado) y su libro abierto; el móvil apartado en el suelo, letras de luz y anillos.

Escenas (línea de tiempo 1 día · 1 semana · 2 semanas · 1 mes): introducción (sentada leyendo, se vuelve holograma) · 1 día (letras de luz suben del libro al cerebro y se encienden tres anillos: sonidos, palabras e imágenes; el móvil boca abajo deja de avisar y la mente se calma en azul) · 1 semana (haz del libro a los ojos, atención y memoria; personajes, lugares y lo que pasó antes giran alrededor de la cabeza) · 2 semanas (el anillo de vocabulario se llena; hilo rosa entre corazón y cerebro) · 1 mes (anillo de 12 años y «+2 años»; 10 horas y dos libros terminados) · final (el móvil se aleja por el suelo y «¿QUÉ LIBRO ESTÁS LEYENDO?»).

- Plazos orientativos. Fuente: Bavishi, Slade y Levy, Social Science & Medicine 2016 (12 años de seguimiento: quienes leían libros, ventaja de supervivencia de 23 meses; asociación, no causa).
- Pose de lectura (sentada con el libro en las manos) y dónde va el libro: `src/videos/leer/pose.ts`.
- Música tranquila a 72 ppm; hojas que pasan al ritmo de la animación, chispas de letras, avisos del móvil, latidos y relojes.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_leer.py` (luego vuelve a generar la voz y `tools/voz_leer.py`) |
| Qué tomas tiene cada escena | `src/videos/leer/plan.json` |
| Cámaras, luces y animación | `src/videos/leer/tomas.tsx` |
| Poses | `src/videos/leer/pose.ts` |
| Libro, letras de luz, hilos y colores | `src/videos/leer/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/leer/hud.tsx` |
| Música y efectos | `tools/sintetizar_leer.py` |

---

# Vídeo 24 · ¿Qué le pasa a tu cuerpo si haces 1 minuto de plancha al día durante 30 días?

Composición `Plancha30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/plancha-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/plancha-30-dias-efectos.mp4` · solo imagen:
`out/plancha-30-dias.mp4` · subtítulos aparte: `out/plancha-30-dias.srt` (también van grabados) · texto para
publicar: `out/plancha-30-dias.txt` · guion con tiempos: `guiones/plancha-30-dias.md`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/plancha/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_plancha.py public/plancha/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_plancha.sh                                    # imagen por tramos → out/plancha-30-dias.mp4
python3 tools/sintetizar_plancha.py                        # música + efectos + voz → out/plancha-30-dias-final.mp4
node tools/fotos_plancha.mjs carpeta 15                    # fotogramas de prueba
```

**Pocos objetos y un solo personaje:** la persona holograma en plancha sobre su esterilla; solo los músculos del tronco que se encienden, una línea recta del cuerpo y anillos de luz (relojes de segundos y de 30 días, la faja del tronco y la zona lumbar).

Escenas (línea de tiempo 1 día · 1 semana · 2 semanas · 1 mes): introducción (en plancha, se vuelve holograma) · 1 día (se encienden abdomen, glúteos y hombros y aparece la línea recta; al rato, el cuerpo tiembla y el naranja pasa a rojo) · 1 semana (señales del cerebro a los músculos; el reloj de hoy llega más lejos que el del primer día) · 2 semanas (esqueleto y anillos alrededor de la cintura; la cadera hundida sube hasta la línea recta) · 1 mes (la zona lumbar pasa de rojo a verde; 30 marcas de un minuto) · final (la cadera sube y baja hasta alinearse, respiración con anillos y reloj de 60 segundos: «¿CUÁNTO AGUANTAS TÚ?»).

- Plazos orientativos. Fuente: Saragiotto y col., Cochrane 2016 (29 ensayos, 2431 personas: el ejercicio de control motor del tronco mejora el dolor lumbar crónico frente a una intervención mínima); las primeras ganancias de fuerza son sobre todo nerviosas. Aviso final: con dolor de espalda u hombros, consultar.
- Pose de plancha con manos y puntas de los pies fijas en el suelo y la cadera regulable (hundida, recta o alta) y temblor: `src/videos/plancha/pose.ts`. La persona admite ahora un ángulo de pie opcional (`pie` en `Pose`), que no cambia los vídeos anteriores.
- Música a 96 ppm; tensión y temblor, latidos, chispas nerviosas, relojes, huesos y respiraciones.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_plancha.py` (luego vuelve a generar la voz y `tools/voz_plancha.py`) |
| Qué tomas tiene cada escena | `src/videos/plancha/plan.json` |
| Cámaras, luces y animación | `src/videos/plancha/tomas.tsx` |
| Poses | `src/videos/plancha/pose.ts` |
| Músculos del tronco, línea recta, esterilla y colores | `src/videos/plancha/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/plancha/hud.tsx` |
| Música y efectos | `tools/sintetizar_plancha.py` |

---

# Vídeo 23 · ¿Qué le pasa a tu cuerpo si duermes una siesta de 20 minutos al día durante 30 días?

Composición `Siesta30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/siesta-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/siesta-30-dias-efectos.mp4` · solo imagen:
`out/siesta-30-dias.mp4` · subtítulos aparte: `out/siesta-30-dias.srt` (también van grabados) · texto para
publicar: `out/siesta-30-dias.txt` · guion con tiempos: `guiones/siesta-30-dias.md`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/siesta/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_siesta.py public/siesta/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_siesta.sh                                    # imagen por tramos → out/siesta-30-dias.mp4
python3 tools/sintetizar_siesta.py                        # música + efectos + voz → out/siesta-30-dias-final.mp4
node tools/fotos_siesta.mjs carpeta 15 toma:clave@2       # fotogramas de prueba
```

**Pocos objetos y un solo personaje:** la persona holograma y su silla (la del vídeo de estar sentado); solo anillos de luz (ideas que se ordenan sobre la cabeza, el reloj de 20 minutos, el de 30 días y la alarma).

Escenas (línea de tiempo 1 día · 1 semana · 2 semanas · 1 mes): introducción (se recuesta en la silla, se duerme y se vuelve holograma) · 1 día (se apaga la luz, el corazón late más despacio y los músculos se relajan; al despertar se levanta, se estira y se enciende el cerebro) · 1 semana (anillos que se apilan sobre la cabeza mientras duerme; de pie, recuerda con luz de mañana) · 2 semanas (reloj de 20 tramos que se llena; si duerme más, el reloj se pasa en rojo, penumbra y se levanta aturdida) · 1 mes (anillo de 30 días, de pie y con energía; camina con brío por la tarde) · final (dormida, suena la alarma, se levanta y «¿ERES DE SIESTA O NO?»).

- Plazos orientativos. Fuentes: Rosekind y col., NASA 1995 (descanso planificado en cabina: siesta media de 26 min, +34 % de rendimiento y hasta +54 % de alerta); Brooks y Lack, Sleep 2006 (siestas de 10-20 min: más alerta sin aturdimiento); Mednick y col., Nat Neurosci 2003 (la siesta ayuda a consolidar lo aprendido). Aviso final: con problemas de sueño, consultar.
- Poses (dormida en la silla, despertarse, levantarse y estirarse): `src/videos/siesta/pose.ts`.
- Música tranquila a 66 ppm; latidos que se frenan, respiraciones, reloj, chispas, alarma y pasos.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_siesta.py` (luego vuelve a generar la voz y `tools/voz_siesta.py`) |
| Qué tomas tiene cada escena | `src/videos/siesta/plan.json` |
| Cámaras, luces y animación | `src/videos/siesta/tomas.tsx` |
| Poses | `src/videos/siesta/pose.ts` |
| Anillos de luz (alarma) y colores | `src/videos/siesta/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/siesta/hud.tsx` |
| Música y efectos | `tools/sintetizar_siesta.py` |

---

# Vídeo 22 · ¿Qué le pasa a tu cuerpo si bailas 20 minutos al día durante 30 días?

Composición `Bailar30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/bailar-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/bailar-30-dias-efectos.mp4` · solo imagen:
`out/bailar-30-dias.mp4` · subtítulos aparte: `out/bailar-30-dias.srt` (también van grabados) · texto para
publicar: `out/bailar-30-dias.txt` · guion con tiempos: `guiones/bailar-30-dias.md`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/bailar/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_bailar.py public/bailar/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_bailar.sh                                    # imagen por tramos → out/bailar-30-dias.mp4
python3 tools/sintetizar_bailar.py                        # música + efectos + voz → out/bailar-30-dias-final.mp4
node tools/fotos_bailar.mjs carpeta 15 toma:equilibrio@2       # fotogramas de prueba
```

**Pocos objetos y un solo personaje:** la persona holograma bailando, sin decorado; solo anillos de luz (pisadas en el suelo, ondas de la música hacia la cabeza, la cintura en los giros y los anillos de 7 y 30 días).

Escenas (línea de tiempo 1 día · 1 semana · 2 semanas · 1 mes): introducción (empieza su canción, se pone a bailar y se vuelve holograma) · 1 día (el corazón late más rápido y la sangre corre hacia los músculos; al acabar se para con los brazos arriba y se enciende el cerebro) · 1 semana (pisadas de luz y cerebro y nervios trabajando; ondas de la música que entran por la cabeza y bajan como señales a las piernas) · 2 semanas (vuelta completa con anillo de equilibrio en la cintura; baile con brío) · 1 mes (anillo de 30 días; anillo de 7 días y la marca de la OMS) · final (baile suave, consejos y «¿QUÉ CANCIÓN PONDRÍAS?»).

- Plazos orientativos. Fuentes: Noetel y col., BMJ 2024 (metaanálisis en red de 218 ensayos: el baile, entre los ejercicios con mayor reducción de los síntomas de depresión, con certeza baja); OMS 2020 (150-300 min semanales de actividad moderada). Aviso final: con problemas de corazón o de articulaciones, consultar antes.
- Pasos de baile (rebote, rodillas arriba, tres estilos de brazos, vaivén y giros): `src/videos/bailar/pose.ts`. Los pasos caen a tiempo con la música (112 ppm, la misma rejilla en la imagen y en el audio).
- Música bailable a 112 ppm con bombo, palmas y platillos; latidos que se aceleran, sangre, chispas de los nervios y giros.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_bailar.py` (luego vuelve a generar la voz y `tools/voz_bailar.py`) |
| Qué tomas tiene cada escena | `src/videos/bailar/plan.json` |
| Cámaras, luces y animación | `src/videos/bailar/tomas.tsx` |
| Poses | `src/videos/bailar/pose.ts` |
| Anillos de luz (pisadas, ondas) y colores | `src/videos/bailar/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/bailar/hud.tsx` |
| Música y efectos | `tools/sintetizar_bailar.py` |

---

# Vídeo 21 · ¿Qué le pasa a tu cuerpo si estiras 10 minutos al día durante 30 días?

Composición `Estirar30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/estirar-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/estirar-30-dias-efectos.mp4` · solo imagen:
`out/estirar-30-dias.mp4` · subtítulos aparte: `out/estirar-30-dias.srt` (también van grabados) · texto para
publicar: `out/estirar-30-dias.txt` · guion con tiempos: `guiones/estirar-30-dias.md`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/estirar/voz_elevenlabs.mp3`
(la primera versión con la voz de Microsoft Edge sigue en `public/estirar/voz_edge.mp3`).

```bash
python3 tools/voz_estirar.py public/estirar/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_estirar.sh                                    # imagen por tramos → out/estirar-30-dias.mp4
python3 tools/sintetizar_estirar.py                        # música + efectos + voz → out/estirar-30-dias-final.mp4
node tools/fotos_estirar.mjs carpeta 15 toma:lejos@2       # fotogramas de prueba
```

**Pocos objetos y un solo personaje:** la persona holograma sobre su esterilla, y como mucho unas marcas de luz
(hasta dónde llegan las manos, anillos en caderas y hombros, el anillo de 30 días).

Escenas (línea de tiempo 1 día · 1 semana · 2 semanas · 1 mes): introducción (de pie, estira los brazos y se vuelve
holograma) · 1 día (se inclina a tocarse los pies y se encienden los músculos de detrás de las piernas; brazos
arriba con respiración lenta) · 1 semana (marca gris del primer día y marca verde de hoy, más abajo; médula y nervios
encendidos, con señales cada vez más tranquilas) · 2 semanas (zancada con los brazos arriba y anillos en caderas y
hombros) · 1 mes (anillo de 30 días que se llena; las manos llegan a los pies, muy por debajo de la marca del día 1)
· final (zancada quieta, consejos y «¿LLEGAS A TOCARTE LOS PIES?»).

- Plazos orientativos. Fuentes: Medeiros y col., Physiother Theory Pract 2016 (revisión: el estiramiento estático
  aumenta la flexibilidad de los isquiotibiales); Weppler y Magnusson, Phys Ther 2010 (en programas de 3-8 semanas
  la mejora viene sobre todo de una mayor tolerancia al estiramiento). Aviso final: con una lesión, consultar antes.
- Poses de estiramiento (flexión hacia delante y zancada): `src/videos/estirar/pose.ts`.
- Música tranquila a 84 ppm; respiraciones, roces, músculo que se alarga y chispas de los nervios.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_estirar.py` (luego vuelve a generar la voz y `tools/voz_estirar.py`) |
| Qué tomas tiene cada escena | `src/videos/estirar/plan.json` |
| Cámaras, luces y animación | `src/videos/estirar/tomas.tsx` |
| Poses | `src/videos/estirar/pose.ts` |
| Marcas de luz y colores | `src/videos/estirar/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/estirar/hud.tsx` |
| Música y efectos | `tools/sintetizar_estirar.py` |

---

# Vídeo 20 · ¿Qué le pasa a tu cuerpo si subes escaleras en vez de usar el ascensor durante 30 días?

Composición `Escaleras30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/escaleras-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/escaleras-30-dias-efectos.mp4` · solo imagen:
`out/escaleras-30-dias.mp4` · subtítulos aparte: `out/escaleras-30-dias.srt` (también van grabados) · texto para
publicar: `out/escaleras-30-dias.txt` · guion con tiempos: `guiones/escaleras-30-dias.md`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/escaleras/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_escaleras.py public/escaleras/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_escaleras.sh                                       # imagen por tramos → out/escaleras-30-dias.mp4
python3 tools/sintetizar_escaleras.py                           # música + efectos + voz → out/escaleras-30-dias-final.mp4
node tools/fotos_escaleras.mjs carpeta 15 toma:bombea@2         # fotogramas de prueba
```

Escenas (línea de tiempo 1 minuto · 1 día · 2 semanas · 1 mes): introducción (ascensor con puertas, pantalla y
botón, frente a una escalera con barandilla; la persona elige la escalera y se vuelve holograma) · 1 minuto (sube
una escalera virtual: flecha de todo su peso y muslos encendidos; a su lado alguien sentado con mucha menos
«llama»; panel de MET; zoom al pecho con el corazón que se acelera y el vaho de la respiración) · 1 día (el azúcar
de la sangre entra en los músculos de las piernas) · 2 semanas (sube tranquila y respira más despacio; corazón que
bombea más glóbulos por latido y oxígeno que entra en la fibra muscular) · 1 mes (anillos que cuentan 60 escalones
× 3; panel del estudio; el cuerpo pasa de naranja a verde; huesos visibles con cada pisada) · final (barandilla,
consejos, alguien esperando el ascensor mientras tú saludas desde arriba, y «¿CUÁNTOS PISOS SUBES AL DÍA?»).

- Plazos orientativos. Fuentes: Jenkins y col., Appl Physiol Nutr Metab 2019 (adultos sedentarios, 3 × 60
  escalones al día, 3 días por semana durante 6 semanas: mejoró la capacidad aeróbica); Compendio de Actividades
  Físicas (subir escaleras ≈ 4-9 MET). Aviso final: con problemas de corazón o de rodillas, consultar al médico.
- Reutiliza la persona articulada y la escalera virtual de las sentadillas, el corazón y los glóbulos del vídeo
  del ayuno. Propios: ascensor, escalera fija con barandilla, flechas de carga, O₂ y contador de escalones
  (`src/videos/escaleras/objetos.tsx`).
- Música a 110 ppm; pisadas al ritmo de la escalera, latidos que se aceleran, respiración, campanita y puertas
  del ascensor.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_escaleras.py` (luego vuelve a generar la voz y `tools/voz_escaleras.py`) |
| Qué tomas tiene cada escena | `src/videos/escaleras/plan.json` |
| Cámaras, luces y animación | `src/videos/escaleras/tomas.tsx` |
| Ascensor, escalera, barandilla y colores | `src/videos/escaleras/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/escaleras/hud.tsx` |
| Música y efectos | `tools/sintetizar_escaleras.py` |

---

# Vídeo 19 · ¿Qué le pasa a tu cuerpo si comes alimentos fermentados cada día durante 30 días?

Composición `Fermentados30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/fermentados-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/fermentados-30-dias-efectos.mp4` · solo imagen:
`out/fermentados-30-dias.mp4` · subtítulos aparte: `out/fermentados-30-dias.srt` · texto para publicar:
`out/fermentados-30-dias.txt` · guion con tiempos: `guiones/fermentados-30-dias.md`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/fermentados/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_fermentados.py public/fermentados/voz_elevenlabs.mp3
tools/render_fermentados.sh
python3 tools/sintetizar_fermentados.py
node tools/fotos_fermentados.mjs carpeta 15 toma:acido@2
```

Escenas (línea de tiempo 1 día · 1 semana · 2 semanas · 1 mes): introducción (yogur, kéfir y un tarro de kimchi
sobre la mesa; bacterias que se asoman del yogur) · 1 día (cucharada llena de bacterias vivas que bailan; dentro
del estómago, el ácido acaba con muchas, que se asustan y se encogen, y unas pocas bajan al intestino; bacterias
que parten la lactosa en dos) · 1 semana (túnel del intestino con su microbiota: bacterias de muchas formas y
colores; las del yogur desfilan de visita y saludan) · 2 semanas (bacterias que comen fibra y sueltan butirato
dorado hacia las células; las células se juntan, aparece un escudo y los intrusos rebotan) · 1 mes (corro de
bacterias cada vez más variado; panel del estudio; en un vaso sanguíneo se apagan las señales de inflamación) ·
final (yogur natural frente a yogur con azúcar, chucrut con su sal, consejos y «¿CUÁL ES TU FERMENTADO FAVORITO?»).

- Plazos orientativos. Fuentes: Wastyk y col., Cell 2021 (36 adultos sanos, 10 semanas: más diversidad de la
  microbiota y 19 proteínas de inflamación más bajas); EFSA 2010 (cultivos vivos del yogur y digestión de la
  lactosa). Aviso final: con las defensas bajas o una enfermedad, consultar al médico.
- Las bacterias son los personajes con cara del vídeo del hilo dental (`src/videos/hilo/personajes.tsx`): las del
  yogur, de color crema; las tuyas, de muchos colores. Propios: vasito de yogur con tapa, cuchara, kéfir, tarro,
  lactosa, fibra, pared intestinal con vellosidades, células, escudo y señales de inflamación
  (`src/videos/fermentados/objetos.tsx`).
- Música a 104 ppm; vocecitas de las bacterias, cuchara, burbujas del ácido, mordiscos a la fibra, latidos y sal.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_fermentados.py` |
| Qué tomas tiene cada escena | `src/videos/fermentados/plan.json` |
| Cámaras, luces y animación | `src/videos/fermentados/tomas.tsx` |
| Yogur, kéfir, tarro, intestino y colores | `src/videos/fermentados/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/fermentados/hud.tsx` |
| Música y efectos | `tools/sintetizar_fermentados.py` |

---

# Vídeo 18 · ¿Qué le pasa a tu boca si usas hilo dental cada día durante 30 días?

Composición `HiloDental30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/hilo-dental-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/hilo-dental-30-dias-efectos.mp4` · solo imagen:
`out/hilo-dental-30-dias.mp4` · subtítulos aparte: `out/hilo-dental-30-dias.srt` · texto para publicar:
`out/hilo-dental-30-dias.txt` · guion con tiempos: `guiones/hilo-dental-30-dias.md` · texto para ElevenLabs:
`guiones/hilo-dental-30-dias-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/hilo/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_hilo.py public/hilo/voz_elevenlabs.mp3
tools/render_hilo.sh
python3 tools/sintetizar_hilo.py
node tools/fotos_hilo.mjs carpeta 15 toma:hilo@2
```

Escenas (línea de tiempo antes · 1 día · 1 semana · 2 semanas · 1 mes): introducción (arcada de muelas; el cepillo
no llega entre los dientes) · antes (bacterias con cara que viven en el hueco; restos de comida y placa amarilla) ·
1 día (el hilo baja en forma de C y arrastra la placa y a las bacterias, que salen despedidas; un reloj y las
bacterias que vuelven en unas horas) · 1 semana (encía roja e hinchada que sangra y va a menos) · 2 semanas (el
estudio: sin limpiar, la encía se inflama; al limpiar, se recupera; gráfica del estudio) · 1 mes (encías rosadas y
firmes; sarro endurecido y el raspador del dentista; dientes sanos con los años) · final (cómo pasar el hilo,
cepillo y caja de hilo, y «¿USAS HILO CADA DÍA?»).

- Plazos orientativos. Fuente: Löe, Theilade y Jensen, J Periodontol 1965 (gingivitis experimental: sin higiene,
  la encía se inflamó en 10-21 días; al retomar la limpieza, se recuperó en alrededor de una semana). Aviso final:
  si las encías sangran más de 2 semanas, ir al dentista.
- Personajes nuevos: bacterias con cara (bastón, bolita, espiral o levadura) que parpadean, miran a la cámara,
  sonríen o se asustan, con flagelos opcionales (`src/videos/hilo/personajes.tsx`). Reutiliza las muelas del vídeo
  del azúcar. Propios: encía, arcada, hilo, cepillo, caja de hilo, placa, sarro y raspador.
- Música a 100 ppm; vocecitas de las bacterias, chirrido del hilo, cepillado, reloj, latidos y raspador.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_hilo.py` |
| Qué tomas tiene cada escena | `src/videos/hilo/plan.json` |
| Cámaras, luces y animación | `src/videos/hilo/tomas.tsx` |
| Bacterias con cara | `src/videos/hilo/personajes.tsx` |
| Encía, hilo, cepillo, placa, sarro y colores | `src/videos/hilo/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/hilo/hud.tsx` |
| Música y efectos | `tools/sintetizar_hilo.py` |

---

# Vídeo 17 · ¿Qué le pasa a tu cuerpo si reduces la sal durante 30 días?

Composición `MenosSal30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/menos-sal-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/menos-sal-30-dias-efectos.mp4` · solo imagen:
`out/menos-sal-30-dias.mp4` · subtítulos aparte: `out/menos-sal-30-dias.srt` (también van grabados) · texto para
publicar: `out/menos-sal-30-dias.txt` · guion con tiempos: `guiones/menos-sal-30-dias.md` · texto para ElevenLabs:
`guiones/menos-sal-30-dias-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/sal/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_sal.py public/sal/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_sal.sh                                      # imagen por tramos (WebGL por CPU) → out/menos-sal-30-dias.mp4
DESDE=0 HASTA=5 tools/render_sal.sh                      # o por tandas de tramos (el vídeo se une al tener todos)
python3 tools/sintetizar_sal.py                          # música + efectos + voz → out/menos-sal-30-dias-final.mp4
node tools/fotos_sal.mjs carpeta 15 toma:lengua@3        # fotogramas de prueba (un solo empaquetado)
```

Escenas (línea de tiempo antes · 1 día · 3 días · 2 semanas · 1 mes): introducción (persona y salero; sal al día:
media mundial ≈ 10,8 g frente a menos de 5 g de la OMS) · con mucha sal (dentro de un vaso sanguíneo, cristales
de sal que atraen agua; arteria más llena que empuja contra más presión) · 1 día (riñones que eliminan el agua y
la sal de más; menos sed) · 3 días (manos y tobillos que se deshinchan) · 2 semanas (lengua con papilas que se
adaptan; arteria más tranquila en cada latido) · 1 mes (manguito de tensión y corazón que pasa de rojo a verde;
panel del estudio DASH-Sodio; corazón, riñones y cerebro protegidos) · final (alimentos procesados con la sal
escondida frente al salero; consejos y «¿CUÁNTA SAL COMES AL DÍA?»).

- Plazos orientativos. Fuentes: Sacks y col., NEJM 2001 (DASH-Sodio: 412 adultos, 30 días con cada nivel de sal;
  con la dieta habitual, −6,7 mmHg de tensión sistólica de sal alta a baja, y más en personas con hipertensión);
  OMS, informe mundial sobre el sodio 2023; Harnack y col., Circulation 2017 (origen del sodio en EE. UU.).
  Aviso final: con tensión alta, enfermedad renal o medicación, consultar al médico antes de cambiar la dieta.
- Reutiliza la persona articulada de las sentadillas, el vaso sanguíneo y los riñones del vídeo del agua y la
  lengua del vídeo del azúcar (con `color` para los receptores). Propios: salero, cristales cúbicos y alimentos
  procesados (`src/videos/sal/objetos.tsx`).
- Música en La menor (96 ppm) que se tensa con «mucha sal» y se abre en Do mayor al final; sacudidas del salero,
  gotas, latidos, el manguito que se infla y el crujido de la bolsa suenan con la animación.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_sal.py` (luego vuelve a generar la voz y `tools/voz_sal.py`) |
| Qué tomas tiene cada escena (ancladas a palabras) | `src/videos/sal/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/sal/tomas.tsx` |
| Salero, cristales, alimentos procesados y colores | `src/videos/sal/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/sal/hud.tsx` |
| Música y efectos | `tools/sintetizar_sal.py` |

---

# Vídeo 16 · ¿Qué le pasa a tu cuerpo si tomas el sol 15 minutos al día durante 30 días?

Composición `Sol15Minutos` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/sol-15-minutos-final.mp4`** (−14 LUFS) · sin voz: `out/sol-15-minutos-efectos.mp4` · solo imagen:
`out/sol-15-minutos.mp4` · subtítulos aparte: `out/sol-15-minutos.srt` · texto para publicar:
`out/sol-15-minutos.txt` · guion con tiempos: `guiones/sol-15-minutos.md` · texto para ElevenLabs:
`guiones/sol-15-minutos-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/sol/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_sol.py public/sol/voz_elevenlabs.mp3   # encaja la voz
tools/render_sol.sh                                      # imagen por tramos → out/sol-15-minutos.mp4 (admite DESDE/HASTA)
python3 tools/sintetizar_sol.py                          # música + efectos + voz → out/sol-15-minutos-final.mp4
node tools/fotos_sol.mjs carpeta 15 toma:piel@3          # fotogramas de prueba
```

Escenas (línea de tiempo 5 min · 15 min · 1 noche · 1 semana · 1 mes): introducción (persona al sol que se vuelve
holograma) · 5 minutos (la luz entra por los ojos y viaja al reloj interno; la melatonina se apaga) · 15 minutos
(corte de piel con rayos UVB que fabrican vitamina D; hígado y riñones la activan) · 1 noche (en la cama, la
melatonina llega antes) · 1 semana (serotonina que sale del cerebro por la yugular; sinapsis del ánimo) · 1 mes
(intestino que absorbe calcio; huesos que brillan; arco del sol según la hora y la estación) · final (piel que se
quema con el exceso, sombrilla, consejos y «¿CUÁNDO SALISTE AL SOL?»).

- Plazos orientativos. Estudio citado: Lambert y col., The Lancet 2002 (serotonina en la vena yugular interna,
  mayor en los días con más horas de sol). Los paneles de melatonina y vitamina D son esquemas. Aviso: no
  quemarse, no mirar al sol y consultar a un profesional con dudas sobre la piel o la vitamina D.
- Música en Re mayor (100 ppm), cálida; trinos de pájaros por la mañana, grillos de noche, destellos de luz,
  latidos y arpegios cuando se forma la vitamina D.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_sol.py` |
| Qué tomas tiene cada escena | `src/videos/sol/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/sol/tomas.tsx` |
| Sol (disco, halo y luz) y colores | `src/videos/sol/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/sol/hud.tsx` |
| Música y efectos | `tools/sintetizar_sol.py` |

---

# Vídeo 15 · ¿Qué le pasa a tu cuerpo si pasas 10 horas sentado al día durante 30 días?

Composición `Sentado10Horas` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/sentado-10-horas-final.mp4`** (−14 LUFS) · sin voz: `out/sentado-10-horas-efectos.mp4` · solo imagen:
`out/sentado-10-horas.mp4` · subtítulos aparte: `out/sentado-10-horas.srt` · texto para publicar:
`out/sentado-10-horas.txt` · guion con tiempos: `guiones/sentado-10-horas.md` · texto para ElevenLabs:
`guiones/sentado-10-horas-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/sentado/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_sentado.py public/sentado/voz_elevenlabs.mp3   # encaja la voz
tools/render_sentado.sh                                          # imagen por tramos → out/sentado-10-horas.mp4 (admite DESDE/HASTA)
python3 tools/sintetizar_sentado.py                              # música + efectos + voz → out/sentado-10-horas-final.mp4
node tools/fotos_sentado.mjs carpeta 15 toma:paseo@3             # fotogramas de prueba
```

Escenas (línea de tiempo 1 hora · 3 horas · 1 día · 2 semanas · 1 mes): introducción (persona sentada ante el
portátil que se vuelve holograma) · 1 hora (músculos de las piernas apagados; gasto de energía casi como
tumbado) · 3 horas (sangre que se frena y se acumula en las pantorrillas; arteria del muslo que se dilata peor;
con 5 minutos de paseo, vuelve a dilatarse) · 1 día (glucosa que tarda en bajar tras comer; cuello encorvado
sobre el móvil con mucha más carga) · 2 semanas (menos sensibilidad a la insulina y grasa en el abdomen) · 1 mes
(caderas rígidas, espalda cargada y más riesgo con los años; la buena noticia: una hora de actividad moderada
compensa gran parte) · final (se levanta, camina y estira; «¿CUÁNTAS HORAS PASAS SENTADO?»).

- Plazos orientativos. Estudios citados: Thosar y col., Med Sci Sports Exerc 2015; Olsen y col., JAMA 2008;
  Ekelund y col., Lancet 2016; Hansraj, Surg Technol Int 2014 (≈ 5 kg de cabeza que pasan a cargar ≈ 22 kg
  con la cabeza inclinada unos 45°).
- Poses nuevas con la persona articulada de las sentadillas (`src/videos/sentado/pose.ts`): sentada,
  encorvada, levantándose, caminando y estirándose; silla, escritorio y portátil en `objetos.tsx`.
- Música en Re menor (92 ppm); tecleo, latidos que se frenan, pasos, avisos del móvil y la grasa que se acumula
  suenan con la animación.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_sentado.py` |
| Qué tomas tiene cada escena | `src/videos/sentado/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/sentado/tomas.tsx` |
| Poses (sentado, levantarse, caminar, estirar) | `src/videos/sentado/pose.ts` |
| Silla, escritorio, portátil, móvil y colores | `src/videos/sentado/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/sentado/hud.tsx` |
| Música y efectos | `tools/sintetizar_sentado.py` |

---

# Vídeo 14 · ¿Qué le pasa a tu cuerpo si haces 20 sentadillas al día durante 30 días?

Composición `Sentadillas30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/sentadillas-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/sentadillas-30-dias-efectos.mp4` · solo imagen:
`out/sentadillas-30-dias.mp4` · subtítulos aparte: `out/sentadillas-30-dias.srt` (también van grabados) · texto
para publicar: `out/sentadillas-30-dias.txt` · guion con tiempos: `guiones/sentadillas-30-dias.md` · texto para
ElevenLabs: `guiones/sentadillas-30-dias-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/sentadillas/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_sentadillas.py public/sentadillas/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_sentadillas.sh                                              # imagen por tramos (WebGL por CPU) → out/sentadillas-30-dias.mp4
DESDE=0 HASTA=5 tools/render_sentadillas.sh                              # o por tandas de tramos (el vídeo se une al tener todos)
python3 tools/sintetizar_sentadillas.py                                  # música + efectos + voz → out/sentadillas-30-dias-final.mp4
node tools/fotos_sentadillas.mjs carpeta 15 toma:huesos@3                # fotogramas de prueba (un solo empaquetado)
```

`src/index-sentadillas.ts` es un punto de entrada que solo registra este vídeo (empaqueta más rápido).

Escenas (línea de tiempo ×1 · ×20 · 1 día · 1 semana · 1 mes): introducción (persona que hace sentadillas y se
vuelve holograma) · 1 sentadilla (la orden baja del cerebro por la médula y los nervios hasta las piernas, que
se contraen; cuádriceps y glúteos encendidos) · 20 sentadillas (corazón que se acelera, de 72 a 120 lpm, y sangre
que baja por las arterias de las piernas; fibras musculares que abren sus «puertas» a la glucosa sin insulina) ·
1 día (microrroturas rojas en las fibras: las agujetas; células reparadoras verdes que las cierran; el ácido
láctico, tachado) · 1 semana (sentadillas fluidas con menos esfuerzo; neurona motora que pasa de encender pocas
fibras a destiempo a muchas a la vez) · 1 mes (piernas que suben una escalera; gráfico del estudio con la fuerza
de los nervios primero y la del músculo después; ondas de carga por fémur y tibia y rodillas sujetas) · final
(consejos y «¿CUÁNTAS HARÍAS HOY?»).

- Plazos orientativos. Estudio citado: Moritani y deVries, Am J Phys Med 1979 (8 semanas de entrenamiento; al
  principio la fuerza ganada se debe sobre todo a factores nerviosos y después al crecimiento del músculo). El
  gráfico es un esquema. Aviso final: con lesiones o dolor de rodillas, consultar antes a un profesional.
- La persona es articulada (tronco, brazos, muslos, piernas y pies, cada pieza hecha con primitivas SDF y
  marching cubes): `poseSentadilla(q)` calcula la sentadilla con los pies quietos en el suelo y
  `poseEscalon(fase)` el paso en la escalera (`src/videos/sentadillas/persona.ts`).
- La música es rítmica (104 ppm, bombo suave y arpegio); los roces y golpes de cada repetición, los latidos que
  se aceleran, las chispas de los nervios, los chasquidos de las roturas y las pisadas suenan con la animación.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_sentadillas.py` (luego vuelve a generar la voz y `tools/voz_sentadillas.py`) |
| Qué tomas tiene cada escena (ancladas a palabras) | `src/videos/sentadillas/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/sentadillas/tomas.tsx` |
| Persona articulada, poses, nervios y arterias | `src/videos/sentadillas/persona.ts` |
| Atleta (piel, holograma, músculos, huesos), esterilla | `src/videos/sentadillas/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/sentadillas/hud.tsx` |
| Música y efectos | `tools/sintetizar_sentadillas.py` |
| Sin subtítulos grabados | `--props='{"subtitulos":false}'` |

---

# Vídeo 13 · ¿Qué le pasa a tu cuerpo si meditas 10 minutos al día durante 30 días?

Composición `Meditar30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/meditar-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/meditar-30-dias-efectos.mp4` · solo imagen:
`out/meditar-30-dias.mp4` · subtítulos aparte: `out/meditar-30-dias.srt` (también van grabados) · texto para
publicar: `out/meditar-30-dias.txt` · guion con tiempos: `guiones/meditar-30-dias.md` · texto para ElevenLabs:
`guiones/meditar-30-dias-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/meditar/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_meditar.py public/meditar/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_meditar.sh                                          # imagen por tramos (WebGL por CPU) → out/meditar-30-dias.mp4
DESDE=0 HASTA=5 tools/render_meditar.sh                          # o por tandas de tramos (el vídeo se une al tener todos)
python3 tools/sintetizar_meditar.py                              # música + efectos + voz → out/meditar-30-dias-final.mp4
node tools/fotos_meditar.mjs carpeta 15 toma:estudio@3           # fotogramas de prueba (un solo empaquetado)
```

`src/index-meditar.ts` es un punto de entrada que solo registra este vídeo (empaqueta más rápido).

Escenas (línea de tiempo 1 min · 10 min · 1 día · 1 semana · 1 mes): introducción (persona sentada con las
piernas cruzadas sobre un cojín que se vuelve holograma) · 1 minuto (pulmones que respiran cada vez más lento,
de 15 a 6 respiraciones por minuto; el nervio vago lleva la señal de calma al corazón y el pulso baja de 76 a
64 lpm) · 10 minutos (el cuerpo pasa del modo alerta, en rojo, al modo descanso, en verde; el cerebro apaga su
sistema de alarma y los músculos se relajan) · 1 día (la niebla de la cabeza se despeja; los pensamientos
pasan de largo) · 1 semana (cerebro de noche que da menos vueltas; olas de estrés que se deshacen contra un
escudo de calma) · 1 mes (30 luces, una por día; panel del estudio con atención y memoria ↑ y ansiedad ↓;
el cerebro se entrena como un músculo) · final (consejos y «¿CUÁNTOS MINUTOS LE DAS HOY?»).

- Plazos orientativos. El dato del estudio es de Basso et al., Behav Brain Res 2019 (42 personas sin
  experiencia; 13 minutos al día; las mejoras aparecieron a las 8 semanas y no a las 4). Aviso final: meditar no
  sustituye un tratamiento; con ansiedad o depresión, hablar con un profesional.
- La persona sentada se construye con primitivas SDF convertidas en malla (`src/videos/meditar/persona.ts`).
- La música es tranquila (66 ppm, piano suave, dron en Fa); la respiración, los latidos que se frenan, los
  cuencos, los grillos y las olas de estrés suenan a la vez que la animación.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_meditar.py` (luego vuelve a generar la voz y `tools/voz_meditar.py`) |
| Qué tomas tiene cada escena (ancladas a palabras) | `src/videos/meditar/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/meditar/tomas.tsx` |
| Persona sentada, nervio vago | `src/videos/meditar/persona.ts` |
| Meditador, cojín, pensamientos | `src/videos/meditar/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/meditar/hud.tsx` |
| Música y efectos | `tools/sintetizar_meditar.py` |
| Sin subtítulos grabados | `--props='{"subtitulos":false}'` |

---

# Vídeo 12 · ¿Qué le pasa a tu cuerpo si dejas el azúcar durante 30 días?

Composición `SinAzucar30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/sin-azucar-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/sin-azucar-30-dias-efectos.mp4` · solo imagen:
`out/sin-azucar-30-dias.mp4` · subtítulos aparte: `out/sin-azucar-30-dias.srt` (también van grabados) · texto
para publicar: `out/sin-azucar-30-dias.txt` · guion con tiempos: `guiones/sin-azucar-30-dias.md` · texto para
ElevenLabs: `guiones/sin-azucar-30-dias-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/azucar/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_azucar.py public/azucar/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_azucar.sh                                         # imagen por tramos (WebGL por CPU) → out/sin-azucar-30-dias.mp4
DESDE=0 HASTA=5 tools/render_azucar.sh                         # o por tandas de tramos (el vídeo se une al tener todos)
python3 tools/sintetizar_azucar.py                             # música + efectos + voz → out/sin-azucar-30-dias-final.mp4
node tools/fotos_azucar.mjs carpeta 15 toma:higado@4           # fotogramas de prueba (un solo empaquetado)
```

`src/index-azucar.ts` es un punto de entrada que solo registra este vídeo (empaqueta más rápido).

Escenas (línea de tiempo 1 día · 3 días · 1 semana · 2 semanas · 1 mes): introducción (terrones de azúcar que
flotan y caen tachados) · 1 día (vaso sanguíneo con la glucosa que deja de subir y bajar; páncreas que libera
menos insulina y panel de energía sin bajones) · 3 días (cerebro con antojos y poca dopamina; dolor de cabeza
pasajero) · 1 semana (energía estable; muela con bacterias que fabrican menos ácido) · 2 semanas (células del
hígado cuyas gotas de grasa encogen, panel del 7,2 % al 3,8 %; el azúcar se cambia por otros alimentos) ·
1 mes (lengua con papilas y receptores del dulce más sensibles; una fresa que sabe a postre; corazón) · final
(consejos y «¿CUÁNTOS DÍAS AGUANTARÍAS?»).

- Plazos orientativos. Datos: Schwarz et al., Gastroenterology 2017 (niños; grasa del hígado del 7,2 % al 3,8 %
  en 10 días cambiando el azúcar por almidón, sin comer menos) y Wise et al., Am J Clin Nutr 2016 (con menos
  azúcar, lo dulce sabe más dulce). Aviso final: con diabetes, hablar antes con el médico.
- La música es dulce y luminosa (96 ppm, arpegio tipo marimba); los granos de azúcar, los antojos, las
  punzadas, el ácido, la grasa que se va y los latidos suenan a la vez que la animación.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_azucar.py` (luego vuelve a generar la voz y `tools/voz_azucar.py`) |
| Qué tomas tiene cada escena (ancladas a palabras) | `src/videos/azucar/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/azucar/tomas.tsx` |
| Terrón, muela, lengua, fresa | `src/videos/azucar/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/azucar/hud.tsx` |
| Música y efectos | `tools/sintetizar_azucar.py` |
| Sin subtítulos grabados | `--props='{"subtitulos":false}'` |

---

# Vídeo 11 · ¿Qué le pasa a tu cuerpo si te duchas con agua fría cada día durante 30 días?

Composición `DuchaFria30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/ducha-fria-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/ducha-fria-30-dias-efectos.mp4` · solo imagen:
`out/ducha-fria-30-dias.mp4` · subtítulos aparte: `out/ducha-fria-30-dias.srt` (también van grabados) · texto
para publicar: `out/ducha-fria-30-dias.txt` · guion con tiempos: `guiones/ducha-fria-30-dias.md` · texto para
ElevenLabs: `guiones/ducha-fria-30-dias-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/frio/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_frio.py public/frio/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_frio.sh                                       # imagen por tramos (WebGL por CPU) → out/ducha-fria-30-dias.mp4
DESDE=0 HASTA=5 tools/render_frio.sh                       # o por tandas de tramos (el vídeo se une al tener todos)
python3 tools/sintetizar_frio.py                           # música + efectos + voz → out/ducha-fria-30-dias-final.mp4
node tools/fotos_frio.mjs carpeta 15 toma:estudio@6        # fotogramas de prueba (un solo empaquetado)
```

`src/index-frio.ts` es un punto de entrada que solo registra este vídeo (empaqueta más rápido).

Escenas (línea de tiempo 5 s · 1 min · 1 día · 1 semana · 1 mes): introducción (cuerpo bajo la ducha que se
vuelve holograma) · 5 segundos (corte de piel con el agua helada que cae: sensores de frío que se encienden y
mandan la señal por los nervios; pulmones que cogen aire de golpe y corazón que se acelera, panel del choque por
frío con el pulso de 72 a 118 lpm) · 1 minuto (vaso de la piel que se estrecha y guarda el calor dentro;
cerebro que libera noradrenalina; respiración que se calma, de 28 a 14 por minuto) · 1 día (al salir, los vasos
se abren y la piel se enrojece; cuerpo con más energía y ánimo) · 1 semana (comparación del choque el día 1 y la
semana 1; células de grasa parda con mitocondrias que brillan y desprenden calor) · 1 mes (multitud del estudio:
un 29 % menos de bajas, con los mismos días enfermo; ondas de calma) · final (consejos y «¿TE ATREVES MAÑANA?»).

- Plazos orientativos. El dato del estudio es de Buijze et al., PLoS One 2016 (3.018 personas; −29 % de bajas por
  enfermedad, sin menos días enfermos). Aviso final: con problemas de corazón o de tensión, consultar al médico.
- La música es fría y luminosa (100 ppm, arpegio de campanas de hielo); la ducha, la bocanada, los latidos, la
  escarcha y el calor suenan a la vez que la animación.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_frio.py` (luego vuelve a generar la voz y `tools/voz_frio.py`) |
| Qué tomas tiene cada escena (ancladas a palabras) | `src/videos/frio/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/frio/tomas.tsx` |
| Ducha, corte de piel, grasa parda, multitud | `src/videos/frio/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/frio/hud.tsx` |
| Música y efectos | `tools/sintetizar_frio.py` |
| Sin subtítulos grabados | `--props='{"subtitulos":false}'` |

---

# Vídeo 10 · ¿Qué le pasa a tu cuerpo si bebes suficiente agua cada día durante 30 días?

Composición `Agua30Dias` (1080×1920, 30 fps) · **vídeo final con voz, música y efectos:
`out/agua-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/agua-30-dias-efectos.mp4` · solo imagen:
`out/agua-30-dias.mp4` · subtítulos aparte: `out/agua-30-dias.srt` (también van grabados) · texto para
publicar: `out/agua-30-dias.txt` · guion con tiempos: `guiones/agua-30-dias.md` · texto para ElevenLabs:
`guiones/agua-30-dias-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/agua/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_agua.py public/agua/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_agua.sh                                       # imagen por tramos (WebGL por CPU) → out/agua-30-dias.mp4
DESDE=0 HASTA=5 tools/render_agua.sh                       # o por tandas de tramos (el vídeo se une al tener todos)
python3 tools/sintetizar_agua.py                           # música + efectos + voz → out/agua-30-dias-final.mp4
node tools/fotos_agua.mjs carpeta 15 toma:rinones@2        # fotogramas de prueba (un solo empaquetado)
```

`src/index-agua.ts` es un punto de entrada que solo registra este vídeo (empaqueta más rápido).

Escenas (línea de tiempo 5 min · 1 hora · 1 día · 1 semana · 1 mes): introducción (cuerpo con un vaso de agua
que se vuelve holograma) · 5 minutos (el agua baja azul por el esófago, llega al estómago y se reparte; interior
de un vaso sanguíneo con glóbulos rojos y moléculas de agua, panel de volumen de sangre y pulso más tranquilo) ·
1 hora (el cerebro se rehidrata; neuronas con señales de concentración y ánimo mientras se apagan los pinchazos
del dolor de cabeza; riñones que filtran la sangre: el agua vuelve y los desechos bajan) · 1 día (tubo de ensayo
con la orina que se aclara y escala de color; cuerpo con calor que suda y se refresca) · 1 semana (intestinos
con agua y ondas regulares; rodilla con el cartílago lleno de agua) · 1 mes (cristales de piedras en el riñón que
se disuelven; estómago que se llena con un vaso y envía la señal de saciedad; botella de refresco frente a un
vaso de agua, con los terrones de azúcar que desaparecen) · final («¿CUÁNTOS VASOS BEBES AL DÍA?»).

- Plazos orientativos; los efectos sobre el cerebro y el pulso se dan sobre todo si estabas deshidratado (se dice
  así en la voz y en los paneles). Aviso final: con enfermedad del riñón o del corazón, preguntar al médico.
- La música es más fresca (96 ppm, arpegio de «gotas»); cada gota, trago, latido y cristal suena a la vez que la
  animación.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_agua.py` (luego vuelve a generar la voz y `tools/voz_agua.py`) |
| Qué tomas tiene cada escena (ancladas a palabras) | `src/videos/agua/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/agua/tomas.tsx` |
| Tubo de ensayo, rodilla, cristales, sudor | `src/videos/agua/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/agua/hud.tsx` |
| Música y efectos | `tools/sintetizar_agua.py` |
| Sin subtítulos grabados | `--props='{"subtitulos":false}'` |

---

# Vídeo 9 · ¿Qué le pasa a tu cuerpo si caminas 30 minutos al día durante 30 días?

Composición `Caminar30Dias` (1080×1920, 30 fps, 92,3 s) · **vídeo final con voz, música y efectos:
`out/caminar-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/caminar-30-dias-efectos.mp4` · solo imagen:
`out/caminar-30-dias.mp4` · subtítulos aparte: `out/caminar-30-dias.srt` (también van grabados) · texto para
publicar: `out/caminar-30-dias.txt` · guion con tiempos: `guiones/caminar-30-dias.md` · texto para ElevenLabs:
`guiones/caminar-30-dias-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», narrador de documental en español de España, modelo
`eleven_multilingual_v2`): `public/caminar/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_caminar.py public/caminar/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_caminar.sh                                          # imagen por tramos (WebGL por CPU) → out/caminar-30-dias.mp4
DESDE=0 HASTA=4 tools/render_caminar.sh                          # o por tandas de tramos (el vídeo se une al tener todos)
python3 tools/sintetizar_caminar.py                              # música + efectos + voz → out/caminar-30-dias-final.mp4
node tools/fotos_caminar.mjs carpeta 15 toma:piernas@2           # fotogramas de prueba (un solo empaquetado)
```

`src/index-caminar.ts` es un punto de entrada que solo registra este vídeo (empaqueta más rápido).

Escenas (línea de tiempo 10 min · 30 min · 1 semana · 2 semanas · 1 mes): introducción (empieza en los pies que
caminan sobre una cinta de luz con huellas; el cuerpo se vuelve holograma) · 10 minutos (el corazón acelera y
bombea más sangre; los músculos de las piernas se encienden y toman el azúcar que baja por las arterias; fibras
musculares que absorben glucosa y gráfica del pico de azúcar tras comer, sentado frente a caminando) · 30 minutos
(más sangre y oxígeno en el cerebro; neuronas con sustancias del ánimo mientras el estrés se apaga; ácidos grasos
que van de una célula de grasa a las mitocondrias y se queman) · 1 semana (cerebro durmiendo con ondas lentas;
la insulina abre los canales de la célula y entra la glucosa) · 2 semanas (aparecen nuevas mitocondrias; subiendo
escaleras con menos esfuerzo) · 1 mes (arteria que se vuelve flexible con el pulso; onda de luz que sube por los
huesos en cada pisada; cuerpo completo con corazón y páncreas) · final («30 MINUTOS AL DÍA · ¿EMPIEZAS HOY?»).

- Plazos orientativos; efectos habituales del ejercicio moderado regular. Lo de los infartos y la diabetes es una
  asociación en estudios de población (se dice así en la voz y en el panel).
- La música va a 108 ppm, el mismo ritmo que las pisadas (1,8 pasos por segundo): cada pisada suena cuando la
  cinta apoya un pie, los latidos del corazón se aceleran a la vez que la animación y cada mitocondria nueva
  aparece con su sonido.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_caminar.py` (luego vuelve a generar la voz y `tools/voz_caminar.py`) |
| Qué tomas tiene cada escena (ancladas a palabras) | `src/videos/caminar/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/caminar/tomas.tsx` |
| Cinta de pasos, escalera, onda del paso | `src/videos/caminar/objetos.tsx` |
| Título, hitos, paneles, cierre, subtítulos | `src/videos/caminar/hud.tsx` |
| Música y efectos | `tools/sintetizar_caminar.py` |
| Sin subtítulos grabados | `--props='{"subtitulos":false}'` |

---

# Vídeo 8 · ¿Qué le pasa a tu cuerpo si dejas el alcohol durante 30 días?

Composición `DejarElAlcohol` (1080×1920, 30 fps, 96,4 s) · **vídeo final con voz, música y efectos:
`out/dejar-el-alcohol-final.mp4`** (−14 LUFS) · sin voz: `out/dejar-el-alcohol-efectos.mp4` · solo imagen:
`out/dejar-el-alcohol.mp4` · subtítulos aparte: `out/dejar-el-alcohol.srt` (también van grabados) · texto para
publicar: `out/dejar-el-alcohol.txt` · guion con tiempos: `guiones/dejar-el-alcohol.md` · texto para ElevenLabs:
`guiones/dejar-el-alcohol-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», narrador de documental en español de España, modelo
`eleven_multilingual_v2`): `public/alcohol/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_alcohol.py public/alcohol/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_alcohol.sh                                          # imagen por tramos (WebGL por CPU, ~2,5 h) → out/dejar-el-alcohol.mp4
DESDE=0 HASTA=3 tools/render_alcohol.sh                          # o por tandas de tramos (el vídeo se une al tener todos)
python3 tools/sintetizar_alcohol.py                              # música + efectos + voz → out/dejar-el-alcohol-final.mp4
node tools/fotos_alcohol.mjs carpeta 15 toma:rinones@2           # fotogramas de prueba (un solo empaquetado)
```

`src/index-alcohol.ts` es un punto de entrada que solo registra este vídeo (empaqueta más rápido); la composición
también está en el Studio general.

Escenas (línea de tiempo 24 h · 3 días · 1 semana · 2 semanas · 1 mes): introducción (hombre con una copa de vino;
el cuerpo se vuelve transparente y se enciende el hígado; con «la última copa» se bebe el vino) · 24 horas (el
alcohol desaparece del hígado y se calma; el hígado destruye el etanol antes que nada mientras grasas y azúcar
esperan; los riñones pierden agua hasta que llega la hormona antidiurética) · 3 días (el cerebro nota el cambio;
neuronas frenadas por el alcohol que después se disparan; aviso médico para quien bebe mucho) · 1 semana (cerebro
durmiendo con ondas lentas; con alcohol las ondas se entrecortan; hipnograma con y sin alcohol; amanecer con la
mente clara) · 2 semanas (el estómago irritado se calma; vaso de cerveza ≈ 150 kcal) · 1 mes (la grasa del hígado
se va; tensión arterial e insulina; la piel vuelve, mejor hidratada) · final (vaso de agua en la mano y «30 DÍAS
SIN ALCOHOL · ¿TE ATREVES?»).

- Plazos orientativos. Mejoras del mes según un estudio con bebedores moderados (BMJ Open, 2018). El etanol es
  ámbar, el agua cian, la hormona antidiurética lila y lo sano verde en todo el vídeo.
- El sonido usa los mismos instantes que la animación: un estallido por cada molécula de etanol que llega al
  hígado, gotas que dejan de caer cuando llega la hormona, impulsos nerviosos lentos y luego rápidos.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_alcohol.py` (luego vuelve a generar la voz y `tools/voz_alcohol.py`) |
| Qué tomas tiene cada escena (ancladas a palabras) | `src/videos/alcohol/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/alcohol/tomas.tsx` |
| Copa, cerveza, etanol, hormona antidiurética | `src/videos/alcohol/objetos.tsx` |
| Título, hitos, paneles, aviso, hipnograma, cierre, subtítulos | `src/videos/alcohol/hud.tsx` |
| Música y efectos | `tools/sintetizar_alcohol.py` |
| Sin subtítulos grabados | `--props='{"subtitulos":false}'` |

---

# Vídeo 7 · ¿Qué le pasa a tu cuerpo si dejas de fumar hoy?

Composición `DejarDeFumar` (1080×1920, 30 fps, 97,0 s) · **vídeo final con voz, música y efectos:
`out/dejar-de-fumar-final.mp4`** (−14 LUFS) · sin voz: `out/dejar-de-fumar-efectos.mp4` · solo imagen:
`out/dejar-de-fumar.mp4` · subtítulos aparte: `out/dejar-de-fumar.srt` (también van grabados) · texto para
publicar: `out/dejar-de-fumar.txt` · guion con tiempos: `guiones/dejar-de-fumar.md` · texto para grabar o
para ElevenLabs: `guiones/dejar-de-fumar-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», narrador de documental en español de España, modelo
`eleven_multilingual_v2`): `public/fumar/voz_elevenlabs.mp3`. Para cambiarla, graba o genera el texto de
`guiones/dejar-de-fumar-elevenlabs.txt` y:

```bash
python3 tools/voz_fumar.py tu_audio.mp3      # encaja la voz: tiempos de escenas, frases y palabras
tools/render_fumar.sh                         # imagen por tramos (WebGL por CPU, ~2,5 h) → out/dejar-de-fumar.mp4
python3 tools/sintetizar_fumar.py             # música + efectos + voz → out/dejar-de-fumar-final.mp4
node tools/fotos_fumar.mjs carpeta 24.5 toma:cilios@2   # fotogramas de prueba (un solo empaquetado)
python3 tools/voz_local_fumar.py              # locución sin conexión con Piper, por si no hay créditos (public/fumar/voz_local.wav)
```

Como las tomas y las animaciones se anclan a palabras de la voz (`plan.json` y `VideoFumar.tsx`), con otra voz todo
se vuelve a sincronizar solo; hay que borrar `out/tramos-fumar/` y volver a renderizar.

Escenas (línea de tiempo 20 min · 12 h · 3 días · 1 mes · 1 año): introducción (hombre con un cigarrillo
encendido; el cuerpo se vuelve transparente y se ven los pulmones grises; la brasa se apaga con «el último
cigarrillo») · 20 minutos (el corazón se calma, de 88 a 72 lpm; una arteria se estrecha con la nicotina y se
relaja sin ella) · 12 horas (sangre con monóxido de carbono que se va y oxígeno que vuelve; un glóbulo rojo con el
CO pegado y el oxígeno rebotando; una ola de oxígeno recorre el cuerpo) · 3 días (la nicotina sale del cuerpo;
cerebro con ataques de ganas que se debilitan y curva de las ganas de fumar) · 1 mes (pulmones que pasan del gris
al rosa, cilios que vuelven a crecer y barren la suciedad, respiración honda; menos tos, respiras mejor, olfato y
gusto) · 1 año (corazón sano; riesgo de enfermedad del corazón al 50 % y de cáncer de pulmón al 50 % a los 10 años)
· final (el cigarrillo cae y se apaga, consejos y «EL MEJOR MOMENTO ES HOY»).

- Plazos orientativos de la OMS (20 min, 12 h, 2–12 semanas, 1–9 meses, 1 año, 10 años). La nicotina es verde
  lima, el monóxido de carbono gris oscuro, el oxígeno cian y el tejido sano rosa en todo el vídeo.
- El sonido usa los mismos instantes que la animación: latidos con el mismo ritmo del corazón, clics del CO al
  pegarse, golpes en cada ataque de ganas, respiraciones al ritmo de los pulmones y barrido de los cilios.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_fumar.py` (luego vuelve a generar la voz y `tools/voz_fumar.py`) |
| Qué tomas tiene cada escena (ancladas a palabras) | `src/videos/fumar/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/fumar/tomas.tsx` |
| Cigarrillo, humo, pulmones, nicotina, CO, O₂ | `src/videos/fumar/objetos.tsx` |
| Título, hitos, paneles, consejos, cierre, subtítulos | `src/videos/fumar/hud.tsx` |
| Música y efectos | `tools/sintetizar_fumar.py` |
| Sin subtítulos grabados | `--props='{"subtitulos":false}'` |

---

# Vídeo 6 · ¿Qué le pasa a tu cuerpo si tomas 5 cafés al día durante 30 días?

Composición `Cafe30Dias` (1080×1920, 30 fps, 99,2 s) · **vídeo final con voz, música y efectos:
`out/cafe-30-dias-final.mp4`** (−14 LUFS) · sin voz: `out/cafe-30-dias-efectos.mp4` · solo imagen:
`out/cafe-30-dias.mp4` · subtítulos aparte: `out/cafe-30-dias.srt` (también van grabados) · texto para
publicar: `out/cafe-30-dias.txt` · guion con tiempos: `guiones/cafe-30-dias.md` · texto para ElevenLabs:
`guiones/cafe-30-dias-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», modelo `eleven_multilingual_v2`): `public/cafe/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_cafe.py public/cafe/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_cafe.sh                                       # imagen por tramos (WebGL por CPU, ~2,5 h) → out/cafe-30-dias.mp4
python3 tools/sintetizar_cafe.py                           # música + efectos + voz → out/cafe-30-dias-final.mp4
node tools/fotos_cafe.mjs carpeta 24.5 toma:tazas@3        # fotogramas de prueba (un solo empaquetado)
```

Escenas: introducción (hombre con una taza humeante; la piel se vuelve transparente) · día 1 (el café baja por el
esófago, cafeína en la sangre que llega al cerebro; en la superficie de una neurona la cafeína ocupa los
receptores de adenosina y la adenosina sale despedida; el corazón se acelera con la adrenalina) · día 7 (cinco
tazas sobre la mesa ≈ 450 mg frente al límite de 400 mg; tolerancia: brotan receptores nuevos y la adenosina
vuelve a encajar) · día 15 (sangre de noche con cafeína todavía, curva de la cafeína a lo largo del día con vida
media de 5 h; cerebro de noche con el sueño interrumpido) · día 30 (abstinencia: dolor de cabeza, cansancio,
irritabilidad; cuerpo completo con nervios, palpitaciones y acidez) · final (deja la taza en la mesa, consejos y
«DORMIR BIEN»).

- La taza es **genérica** (sin marca). La cafeína es ámbar, la adenosina violeta y la adrenalina roja en todo el vídeo.
- Las cifras son aproximadas y están en los paneles: una taza ≈ 90 mg (de 60 a 120 mg), límite de 400 mg al día
  para un adulto sano (EFSA/FDA; 200 mg en el embarazo), vida media ≈ 5 h, abstinencia de 2 a 9 días.
- Los instantes de cada animación (receptores, latidos, tazas, síntomas) se calculan a partir de las palabras de la
  voz en `src/videos/cafe/VideoCafe.tsx`, y el sonido usa los mismos instantes.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_cafe.py` (luego vuelve a generar la voz y `tools/voz_cafe.py`) |
| Qué tomas tiene cada escena | `src/videos/cafe/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/cafe/tomas.tsx` |
| Taza, adenosina, receptor de adenosina | `src/videos/cafe/objetos.tsx` |
| Título, paneles, síntomas, consejos, cierre, subtítulos | `src/videos/cafe/hud.tsx` |
| Música y efectos | `tools/sintetizar_cafe.py` |
| Sin subtítulos grabados | `--props='{"subtitulos":false}'` |

---

# Vídeo 5 · ¿Qué le pasa a tu cerebro si usas el móvil 8 horas al día durante 30 días?

Composición `Movil8Horas` (1080×1920, 30 fps, 101,9 s) · **vídeo final con voz, música y efectos:
`out/movil-8-horas-final.mp4`** (−14 LUFS) · sin voz: `out/movil-8-horas-efectos.mp4` · solo imagen:
`out/movil-8-horas.mp4` · subtítulos aparte: `out/movil-8-horas.srt` (también van grabados) · texto para
publicar: `out/movil-8-horas.txt` · guion con tiempos: `guiones/movil-8-horas.md` · texto para ElevenLabs:
`guiones/movil-8-horas-elevenlabs.txt`.

La voz es de ElevenLabs (voz «Rodrigo», narrador de documental en español de España, modelo
`eleven_multilingual_v2`): `public/movil/voz_elevenlabs.mp3`.

```bash
python3 tools/voz_movil.py public/movil/voz_elevenlabs.mp3   # encaja la voz: tiempos de escenas, frases y palabras
tools/render_movil.sh                                         # imagen por tramos (WebGL por CPU, ~2,5 h) → out/movil-8-horas.mp4
python3 tools/sintetizar_movil.py                             # música + efectos + voz → out/movil-8-horas-final.mp4
node tools/fotos_movil.mjs carpeta 12.5 toma:ojo@3            # fotogramas de prueba (un solo empaquetado)
```

Escenas: introducción (hombre en penumbra mirando el móvil; la piel se vuelve transparente y se enciende el
cerebro) · día 1 (llega una notificación y el móvil vibra; la red social lanza «me gusta», mensajes y vídeos como
pequeñas recompensas a intervalos imprevisibles; se enciende la vía de la recompensa: área tegmental ventral →
núcleo accumbens → corteza prefrontal, y sale dopamina) · día 7 (sinapsis: la dopamina cruza la hendidura y
aparecen más receptores; circuito del hábito aviso → mirar → premio cada vez más rápido; la pantalla se enciende
una y otra vez) · día 15 (corteza prefrontal: un haz de concentración que cada notificación rompe y que tarda en
recomponerse; ojo que apenas parpadea y se seca) · día 30 (dormitorio de noche con 240 h = 10 días; la luz de
la pantalla frena a la glándula pineal y llega menos melatonina; cerebro cansado: sueño, atención y memoria ↓,
ansiedad ↑) · final (el móvil, boca abajo sobre la mesa; la luz se vuelve cálida y aparece «DESCANSO»).

- El móvil y la red social son **genéricos** (sin marcas ni logotipos); la interfaz se dibuja en un canvas cada fotograma.
- Los días son una estructura narrativa, y el guion habla de asociaciones («se asocia con», «pueden retrasar»),
  no de causas demostradas. Las curvas de dopamina, concentración y melatonina son ilustrativas.
- Los eventos sincronizados (avisos, recompensas, interrupciones, parpadeos, el móvil boca abajo) están en
  `src/videos/movil/plan.json` y los usan a la vez la imagen, los paneles y el sonido.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/tiempos_movil.py` (luego vuelve a generar la voz y `tools/voz_movil.py`) |
| Qué tomas tiene cada escena y los eventos sincronizados | `src/videos/movil/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/movil/tomas.tsx` |
| Móvil, cerebro con vía de recompensa/prefrontal/pineal, ojo, hombre con el móvil | `src/videos/movil/objetos.tsx` · geometría en `persona.ts` |
| Pantalla del móvil (bloqueo, notificaciones, red social) | `src/videos/movil/pantalla.ts` |
| Título, paneles, indicadores, consejos, cierre, subtítulos | `src/videos/movil/hud.tsx` |
| Música y efectos | `tools/sintetizar_movil.py` |
| Sin subtítulos grabados | `--props='{"subtitulos":false}'` |

---

# Vídeo 4 · ¿Qué le pasa a tu cuerpo si tomas Coca-Cola durante 30 días?

Composición `CocaCola30Dias` (1080×1920, 30 fps, 86,6 s) · vídeo sin audio: `out/coca-cola-30-dias.mp4` · con música y efectos: `out/coca-cola-30-dias-efectos.mp4` ·
subtítulos aparte: `out/coca-cola-30-dias.srt` (también van grabados en el vídeo) ·
texto para grabar la voz: `guiones/coca-cola-30-dias.md` (con el segundo en que empieza cada frase) y
`guiones/coca-cola-30-dias-elevenlabs.txt` (con pausas `<break>`).

```bash
python3 tools/tiempos_cola.py   # guion → tiempos de escenas, frases y subtítulos + textos y .srt
tools/render_cola.sh            # render por tramos (WebGL por CPU, varias horas) → out/coca-cola-30-dias.mp4
python3 tools/sintetizar_cola.py  # música y efectos sincronizados → public/cola/banda.wav + out/coca-cola-30-dias-efectos.mp4
```

**Con tu voz** (`out/coca-cola-30-dias-final.mp4`: voz + música + efectos, −14 LUFS):

```bash
python3 tools/voz_cola.py tu_voz.mp3   # transcribe tu audio (faster-whisper), corta cada frase y rehace los tiempos
tools/render_cola.sh                   # vuelve a renderizar la imagen con esos tiempos (borra antes out/tramos-cola/*.mp4)
python3 tools/sintetizar_cola.py       # música, efectos y voz → out/coca-cola-30-dias-final.mp4
```

`voz_cola.py` localiza las 16 frases del guion en tu audio aunque la locución no respete las pausas, coloca cada una
en su sitio (con las pausas del guion entre frases y 1,5 s entre escenas) y guarda el instante real de cada
palabra: los subtítulos, los rótulos y los efectos siguen a tu voz palabra a palabra. Después ajusta en
`src/videos/cola/plan.json` en qué segundo de cada escena cambia la toma si alguna frase dura mucho más o menos.

**Música y efectos** (`out/coca-cola-30-dias-efectos.mp4`, sin voz; la banda sola en `public/cola/banda.wav` para tu
editor): dron y acordes de suspense que se tensan día a día y se resuelven en el final, ostinato que acelera,
latidos al ritmo del corazón animado, golpe y campanita con cada "DÍA", barrido de rayos X cuando el cuerpo se vuelve
transparente, trago y líquido bajando por el esófago, chapoteo y gas en el estómago, tics del contador de azúcar y de
las 7 cucharaditas, rumor de la sangre, destellos de la insulina, clics de acople en los receptores, gotas de grasa,
avisos de los indicadores del día 30, chispazos en el cerebro, la botella en la mesa, el vaso y el agua. La música
baja donde va cada frase para dejar sitio a tu voz (la banda queda a unos −18 LUFS).

Escenas: introducción (hombre con la botella, la piel se vuelve transparente) · día 1 (el refresco baja por el
esófago, estómago con burbujas y azúcar, glucosa y fructosa en la sangre) · día 7 (glóbulos rojos y glucosa que
sube, páncreas liberando insulina, insulina en sus receptores y glucosa entrando en la célula) · día 15
(acercamiento al hígado, gotas de grasa, células hepáticas con grasa) · día 30 (cuerpo completo con indicadores en
páncreas, hígado y corazón; cerebro y cafeína) · final (deja la botella en la mesa, coge un vaso de agua y la
cámara se aleja).

- La botella es **genérica** (etiqueta roja "COLA", sin logotipo ni forma registrada de ninguna marca).
- Los días son una estructura narrativa: lo dice el rótulo de cada día, el guion y el cierre. Las cifras
  (≈35 g de azúcar por lata clásica de 330 ml ≈ 7 cucharaditas) son aproximadas y varían según el país.
- Para sincronizar tu locución: empieza cada frase en el segundo indicado en `guiones/coca-cola-30-dias.md`. Si
  prefieres que el vídeo se adapte a tu voz, ajusta `SILABAS_SEG` o el texto en `tools/tiempos_cola.py`, vuelve a
  ejecutarlo y renderiza de nuevo.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración, pausas y ritmo | `tools/tiempos_cola.py` (regenera `src/videos/cola/tiempos.json`, guiones y .srt) |
| Qué tomas tiene cada escena | `src/videos/cola/plan.json` |
| Cámaras, luces y animación de cada toma | `src/videos/cola/tomas.tsx` |
| Hombre anatómico, botella, vaso, mesa, esófago, páncreas | `src/videos/cola/objetos.tsx` · geometría en `hombre.ts` |
| Título, día, panel de azúcar, gráfica de glucosa, indicadores, cierre, subtítulos | `src/videos/cola/hud.tsx` |
| Sin subtítulos grabados | `--props='{"subtitulos":false}'` |

---

# Vídeo 3 · ¿Qué sucede dentro de tu cuerpo si pasas 7 días sin comer?

Composición `SieteDiasSinComer` (1080×1920, 30 fps, ~94 s) · vídeo final con la voz de ElevenLabs + música y efectos: `out/7-dias-sin-comer.mp4` (solo voz: `out/7-dias-sin-comer-solo-voz.mp4`) ·
texto para generar la voz en ElevenLabs: `guiones/7-dias-sin-comer-elevenlabs.txt` ·
guion: `guiones/7-dias-sin-comer.md`. Animación médica 3D hecha con three.js (React Three Fiber) dentro de
Remotion: todos los modelos anatómicos, células y moléculas se generan por código.

```bash
npm run audio:ayuno    # narración (Piper, voz es-mls_10246, CC BY 4.0) + música y efectos sincronizados
npm run render:ayuno   # exporta out/7-dias-sin-comer.mp4 (H.264)
```

> Con WebGL por CPU (`--gl=swangle`) el render completo tarda ~2 h 15 min. En entornos con un límite de
> tiempo por proceso se puede renderizar por tramos sin audio (`--muted --frames=0-949`, `950-1899`,
> `1900-2829`), unirlos con `ffmpeg -f concat` y añadir la mezcla de `narracion.wav` + `banda.wav`.
> Con GPU, `--gl=angle` es mucho más rápido.
>
> El avatar presentador también existe como pista aparte con fondo transparente (`SieteDiasSinComer-Avatar`,
> ProRes 4444): así se puede componer encima de un vídeo ya renderizado con `ffmpeg … overlay` sin volver a
> renderizar las escenas 3D. Por defecto `VideoAyuno` se renderiza sin avatar ni audio; `--props='{"avatar":true,"audio":true}'` los vuelve a activar.

| Quieres cambiar… | Archivo |
|---|---|
| Texto de la narración y pausas | `tools/narrar_ayuno.py` (vuelve a generar `tiempos.json`) |
| Qué tomas tiene cada escena | `src/videos/ayuno/plan.json` |
| Música, efectos y su sincronía | `tools/sintetizar_ayuno.py` |
| Cámaras, luces y animación de cada toma | `src/videos/ayuno/tomas.tsx` |
| Órganos, cuerpo y cuerpo anatómico completo | `src/videos/ayuno/escena.tsx` · geometría en `anatomia.ts` |
| Materiales (tejido húmedo, vasos con sangre que circula, holograma) | `src/videos/ayuno/shaders.ts` |
| Indicadores de día, panel de energía, etiquetas, subtítulos | `src/videos/ayuno/hud.tsx` |
| Gestos del avatar presentador (sincronizados con cada frase) | `src/videos/ayuno/avatar.ts` |
| Encajar una locución nueva (ElevenLabs u otra) con el vídeo | `python3 tools/alinear_voz.py voz.mp3 public/ayuno/voz_elevenlabs.wav` (localiza cada frase por DTW y la coloca en su segundo del vídeo) |

- **Cuerpo humano**: superficie lisa obtenida con marching cubes sobre una función de distancia con signo
  (cabeza, torso, brazos y piernas fundidos suavemente); piel que se desvanece hacia un holograma de rayos X.
- **Órganos originales**: corazón con aurículas, surco y coronarias que late con sístole y segundo golpe;
  pulmones con cisuras y árbol bronquial que respiran; estómago en J; hígado con vesícula; riñones con
  suprarrenales; cerebro con circunvoluciones y cerebelo; intestinos; esqueleto; arterias y venas con flujo.
- **Microscópico**: glóbulos rojos bicóncavos, glucosa, ácidos grasos, cuerpos cetónicos, aminoácidos,
  agua, iones de sodio y potasio, glucógeno, células del hígado, adipocitos, mitocondrias, neuronas, fibras
  musculares y una membrana con bicapa lipídica y canales.
- **Acabado**: cada órgano con su propia iluminación, profundidad de campo, resplandor, aberración
  cromática, viñeta, grano, partículas flotando y haces de luz; transiciones de zoom y desenfoque entre tomas.
- La narración se puede sustituir por una locución profesional: conserva las frases y ajusta los tiempos
  en `tiempos.json`.
