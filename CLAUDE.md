# Hugitv — reglas del proyecto (videos para redes)

- **Idioma:** responde siempre en español.
- **Avatar: los proyectos NUEVOS van SIN avatar** (lo pidió el usuario: «en mis nuevos proyectos dejaremos de usar
  el avatar»). Pasa siempre `mostrarAvatar={false}` a `ReelBase` y aprovecha toda la pantalla para rótulos y dibujos.
  Solo vuelve a ponerlo si el usuario lo pide. (Los videos antiguos lo siguen teniendo por defecto en `ReelBase`:
  `avatar="poses"`, `ladoAvatar="derecha"`, esquina inferior derecha con `src/comun/AvatarPoses.tsx`; no cambies ese
  valor por defecto para no alterar los videos ya hechos. Gestos: reposo, senalar, explicar, presentar, alarma, cruzar,
  negar, contar, saludar, leer.) Nunca uses el avatar 3D dentro de la escena (`src/comun/Avatar3D.tsx`).
- **Nicho del usuario: el ESPACIO** (lo pidió: «mi nicho será todo lo que tenga que ver con el espacio i naves»).
  Los videos nuevos que no especifique tema van de espacio, naves, astronautas y misiones, al estilo del Apolo 11
  (`src/Apolo`): 3D realista, voz de Gerardo, datos reales comprobados y sin avatar.
  Piezas 3D reutilizables en `src/Apolo/Ilustraciones.tsx` (módulo lunar LM, Tierra, estrellas, superficie lunar,
  sala de control de Houston, panel DSKY) y `src/Apolo13/Ilustraciones.tsx` (nave Apolo CSM, Luna, cápsula de reentrada).
- **Plantilla:** cada video nuevo se hace con `src/comun/ReelBase.tsx` (escenas + subtítulos + sonidos; sin avatar en los nuevos)
  en su propia carpeta `src/<Video>/` (escenas.ts, Ilustraciones.tsx, efectos.ts, Reel.tsx) y se registra en `src/Root.tsx`.
- **Formato:** vertical 1080×1920, 30 fps.
- **Voz de Gerardo:** cuando el usuario pida «la voz de Gerardo» es la de ElevenLabs **«Gerardo - Cool Latin American voice»**
  (`NDcVpQJv7Naa7ZKrqtEk`, la de Napoleón), NO la «Gerardo» educativa (`gz88C1n3f9jCTEepgJN9`).
- **Voz:** si el usuario manda un audio, alinéalo con `python3 scripts/alinear_voz.py AUDIO guion.json tiempos.json`
  (modelo Parakeet en `~/.cache/becario-reels/`) y pasa `voz` y `tiempos` a la plantilla. Si pesa más de ~28 MB,
  recomprime el MP4 final con ffmpeg (crf 23 + loudnorm) para que se pueda descargar en el teléfono.
- **Clips con subtítulos incrustados** (los vídeos que manda el usuario para editar): bórralos con
  `python3 scripts/quitar_subtitulos.py ENTRADA SALIDA` (inpainting con OpenCV; ejemplo: `src/InventosJapon8`).
- **Motion graphics (lo pidió el usuario: «para la próxima edición agrega motion graphics»):** todas las ediciones
  nuevas de clips llevan las piezas de `src/comun/MotionGraficos.tsx`: `TransicionNumero` (barras + «#N» gigante en
  cada cambio de puesto), `CirculoMarcador` y `FlechaDibujada` sobre el producto, `Etiqueta` (punto + línea + cartel
  que se escribe), `Estallido` detrás de emojis y títulos, `BarraRanking` arriba y `Flash` en cortes fuertes. Con
  sonido a juego (whoosh, golpe, lapiz, pop, brillo, camara) y sin saturar: 1–2 piezas por producto. Muestrario:
  composición `MuestrarioMotion`.
- **Sonidos:** biblioteca en `public/sfx/` (lista en `EFECTOS_DISPONIBLES` de `src/comun/tipos.ts`;
  se regeneran con `scripts/sonidos_extra.py`). Muestrario: composición `MuestrarioSonidos`.
- **Mundo 3D:** motor realista en `src/comun/Mundo3D.tsx` (three.js + @remotion/three, render con `--gl=swangle`),
  8 personajes en `src/comun/Personajes3D.tsx` (Capitana Brisa, Tobías, Zorp, Ramsés, Lulú, Hada Merengue,
  Sheriff Rosa, Dani; acciones: reposo, saludar, andar, hablar, celebrar, senalar, pensar) y 8 escenarios en
  `src/comun/Escenarios3D.tsx` (isla pirata, Polo Norte, Marte, Egipto, feria, golosinas, oeste, estadio) con
  `<Mundo escenario=…>`. Catálogos: composiciones `Mundo3DPersonajes` y `Mundo3DEscenarios`. Render 3D ≈ 4 s/fotograma:
  renderiza por tramos con `--frames` si pasa de ~25 min.
- **Personaje 2D:** `src/comun/Personaje2D.tsx` (protagonista con sudadera, brazos y piernas articulados con
  cinemática inversa, expresiones y parpadeo). Acciones: reposo, celebrar, senalar, senalarArriba, sorpresa, alarma,
  telefono, triste, pensar, silencio, saludar, hablar, pulsar, andar, contento. Se usa con una línea de tiempo:
  `acciones={[[0, "telefono"], [40, "celebrar"]]}`. Ejemplo: `src/MillonHoyV2`.
- **Mapas:** `src/Colon/Mapa.tsx` (fronteras reales con world-atlas + d3-geo, cámara, niebla, rutas).
  Para el mundo entero: `src/comun/Globo.tsx` (globo terráqueo que gira, países pintados, rutas que se recortan
  en la cara oculta; ejemplo: `src/VueltaMundo`).
  **Mapas de alta calidad (preferido):** `src/comun/Tierra.tsx` (satélite real + relieve con alturas reales; globo o
  plano Mercator con `camara.plana`; `estilo="mapa"` = estilo de los vídeos de mapas virales que pidió el usuario;
  `nivelMar` inunda por alturas reales). **El usuario prefiere el aspecto de Napoleón:** `estilo="dibujo"` (tierra verde,
  mar azul) con `camara.plana`, piezas de `src/comun/PiezasNapoleon.tsx` (etiquetas azul marino, años dorados serif,
  chips, sellos) y subtítulos clásicos (`tamSubtitulos={60}`). Ejemplos: `src/Deshielo`, `src/Mongoles`.
  (Alternativa: estilo "mapa" + `src/comun/PiezasTierra.tsx`, el de los vídeos de mapas virales.)
  Texturas: `scripts/texturas_mapa.py [region]` (añade regiones en REGIONES). **Mapas realistas:** en las regiones con
  zoom >= 6 el color de `estilo="satelite"`/`"mapa"` es satélite real Sentinel-2 sin nubes a 10 m (ESA WorldCover 2021,
  S3 público, necesita `pip install rasterio`); muestra en la composición `MuestrasRealistas`. Mundo y Asia: Blue Marble. Sin voz: `scripts/tiempos_sin_voz.py`.
  **Render largo por tramos** (sobrevive a reinicios del contenedor): `--frames=A-B` de 400 en 400 y unir; el audio de cada tramo hace un fundido en sus bordes, así que hay que parchear las uniones con un render corto de audio alrededor de cada una con `scripts/render_tramos.sh`, `scripts/parche_audio_tramos.py` y `scripts/montar_tramos.sh` (ejemplo: Titanic y Pompeya). El usuario aprobó el satélite oscuro (`estilo="satelite"`) para los vídeos de mapas. Después pidió más brillo: `brillo={1.2}` en `<Tierra>` y el mar algo más claro con `mar={0.35}` (con 0.6 le pareció demasiado claro) (solo aclara el agua; ejemplo: `src/Ricos`).
  Fotogramas sueltos para revisar: `node scripts/fotos.mjs COMPOSICION CARPETA FRAME...`.
  **Render de mapas (Tierra) SIEMPRE con `--concurrency=1`:** con varias pestañas Chromium mete fotogramas rotos y
  rutas/etiquetas que parpadean. No renderices nada más en paralelo. Comprueba el MP4 con
  `python3 scripts/parpadeo.py VIDEO.mp4` (detecta fotogramas que cambian y vuelven) antes de entregarlo.
- **Prueba de mordida (vídeos de «¿puede X romperlo todo?», los pidió el usuario con un ejemplo de gatos):** `src/Mordida`.
  Sin voz y **SIN avatar** (lo pidió el usuario). Cada episodio es un `episodio<N>.json` (animales, objetos de menos a más
  duro, pruebas con sus fotogramas y textos de cierre) que leen el vídeo y el audio; se registra en `tiempo.ts`, `Reel.tsx` y
  `src/Root.tsx`. Audio: `python3 scripts/audio_mordida.py N`.
  Animales listos: lobo, leon, hipo (ElevenLabs), cocodrilo, trex, megalodon (modelados en `scripts/cabezas_mordida.mjs`).
  Animal nuevo: cabeza de perfil mirando a la derecha, boca abierta y fondo transparente en `public/mordida/originales/`
  (si es por código, con su `-dientes`), y luego `scripts/mandibula.py` (bisagra, ángulos), `CABEZAS` (`Piezas.tsx`), `PEN`
  (`Reel.tsx`) y `grunido`/`base` del audio. Objetos: `scripts/objetos_mordida.mjs` (shader) + `FICHA`.
  ElevenLabs gratis solo deja generar 3 imágenes al día.
- **Mordiscos espaciales (estilo propio en dibujos animados, a partir de un ejemplo que mandó el usuario):** `src/Bocados`.
  Personajes de perfil que muerden objetos servidos por un ovni; consola con dolorímetro y dientes perdidos; gana el agujero
  negro. Sin voz ni avatar. `episodio1.json` lo leen el vídeo y `scripts/audio_bocados.py N`. Personaje nuevo: `FICHAS` en
  `Personajes.tsx` (bisagra en 360,600), `COLORES` en `Reel.tsx` y `VOZ` en el audio. Objeto nuevo: `DIBUJOS`, `MEDIDAS` y `CARA`
  en `Objetos.tsx`, y `MATERIAL` en el audio. Un grito por prueba en `GRITOS`. Síntesis compartida: `scripts/sintesis.py`.
  **Versión preferida: `src/Bocados/ReelMuelas.tsx`** (el usuario pidió «más similar al que te envié, que se vean las muelas
  así arriba y abajo»): fila de muelas de progreso arriba, radiografía con dos hileras y pulso abajo, boca con encía y muelas
  de arriba y de abajo a la vista (`pose.muelas`), frasco de dientes, brazo mecánico y mandíbula gigante entre personajes;
  objetos sin carita. Audio: `python3 scripts/audio_bocados.py 1 muelas`. Los episodios nuevos, con esta versión.
  Episodio 2 (`episodio2.json`, composición `ReelMuelas2`): abuela, perro, unicornio, yeti, T. rex y el Sol
  (`Personajes2.tsx`; piezas comunes en `Partes.tsx`). Episodio nuevo: JSON + `crearEpisodio` en `tiempo.ts` + `PULSOS` y final
  propio en `ReelMuelas.tsx` + `Root.tsx`. El campeón final come de frente (`esGigante`). Cada episodio, con personajes y objetos nuevos.
  Episodio 3 (`ReelMuelas3`, `Personajes3.tsx`): el usuario lo pidió «que no tenga que ver con planetas ni nada del espacio»: vampiro,
  pirata, castor, gorila, cocodrilo y un inodoro campeón; fondo de rayos (`FondoRayos`), mesa de madera y objetos cotidianos.
  Episodios 4 a 6 (`ReelMuelas4/5/6`: monstruos con calabaza, granja con lavadora, fiesta con volcán): fichas en
  `Personajes4/5/6.tsx`, campeones en `Campeones.tsx`, objetos en `Objetos2.tsx` y **todo el tema en `Temas.tsx`** (`TEMAS`: fondo,
  mesa, texto de la pantalla y final común `FinalTema`; `GAGS`: lo que sale volando al perder). Un episodio nuevo = JSON + fichas +
  campeón + una entrada en `TEMAS` + `COLORES` + `VOZ`/`MATERIAL`/`PATRON` del audio + `tiempo.ts` + `Root.tsx`.
- **Estilo «película 3D» animado (el usuario lo eligió: «Me gusta este»; ejemplo: `src/VolvisteConEl`, desamor con sarcasmo):**
  imágenes gratis con IA (`scripts/imagen_ia.py`, FLUX.2 klein) guardadas en `src/<Video>/imagenes/`, animadas con
  `scripts/animar_imagen.py` a partir de un `tomas.json` (profundidad, respiración, cabeza, luces, gestos, rodillos) en
  `public/volviste/tomas/` (fuera de git; se rehacen con el script), y montadas con `scripts/render_volviste.mjs`.
- **Entrega:** copia cada video terminado a `videos/`, envíaselo al usuario y haz commit y push a `main`.
- **Publicar:** descripciones y hashtags en `publicaciones/descripciones.md`. Nunca publiques en redes sin el OK del usuario.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
