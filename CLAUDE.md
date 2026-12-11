# Reglas del proyecto (videos para redes)

- **Idioma:** responde siempre en español.
- **Avatar:** todos los videos con avatar lo muestran **en la esquina inferior izquierda, pequeño y de la
  cintura hacia arriba**, usando las poses de `public/poses/` (componente `src/comun/AvatarPoses.tsx`).
  Es la opción por defecto de `ReelBase` (`avatar="poses"`); no la cambies salvo que el usuario lo pida.
  **Excepción: los videos de mapas (estilo Napoleón, Colón, vuelta al mundo…) van siempre SIN avatar**
  (`mostrarAvatar={false}`), lo pidió el usuario.
  Gestos disponibles: reposo, senalar, explicar, presentar, alarma, cruzar, negar, contar, saludar, leer.
- **Plantilla:** cada video nuevo se hace con `src/comun/ReelBase.tsx` (escenas + subtítulos + avatar + sonidos)
  en su propia carpeta `src/<Video>/` (escenas.ts, Ilustraciones.tsx, efectos.ts, Reel.tsx) y se registra en `src/Root.tsx`.
- **Formato:** vertical 1080×1920, 30 fps.
- **Voz:** si el usuario manda un audio, alinéalo con `python3 scripts/alinear_voz.py AUDIO guion.json tiempos.json`
  (modelo Parakeet en `~/.cache/becario-reels/`) y pasa `voz` y `tiempos` a la plantilla. Si pesa más de ~28 MB,
  recomprime el MP4 final con ffmpeg (crf 23 + loudnorm) para que se pueda descargar en el teléfono.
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
- **Terror realista (kit):** `src/comun/Terror/` — `Mujer` (fantasma que gira 0..1, ojos), `Conserje`, `PersonaRealista`
  (genérica: falda/delantal/mayor/bigote; acciones quieta, mirar, pico, pala), `ManoRealista` (falanges, uñas, venas;
  poses abierta, relajada, agarrar, senalar, llamar, apoyada; tono normal o pálido), `NuevosPersonajes` (Encapuchado,
  Lobo con ciclo de andar, NiñaFantasma), cámara de seguridad (`Camara.tsx`) y efectos (`Efectos.tsx`).
  Ejemplos: `src/Planta13`, `src/Planta13b`, `src/Planta13c`.
- **Isométrico:** `src/comun/Iso.tsx` (cajas, tejados con tejas, huecos, suelos y paredes donde dibujar en perspectiva,
  personas, olivos). Ejemplo: `src/Belmez` (casa en corte, excavación).
- **Realista cinematográfico (nieve/montaña):** `src/Dyatlov/Vistas.tsx` (cielo con aurora, cordilleras con relieve,
  nieve, ventisca, tienda de lona, abetos, huellas, montañeros).
- **Catálogo:** composiciones `CatalogoTerror`, `CatalogoManos`, `CatalogoPersonaje2D` y demos `DemoVela`,
  `DemoLinterna`, `DemoLluviaCristal`, `DemoVHS`, `DemoLago`, `DemoLobo` (`src/Catalogo/`). Imágenes en `catalogo/`.
- **Voz preferida:** Aiden de ElevenLabs (voice_id `6xnxeygeMfFgAqKpWy1A`, modelo eleven_v4). Procesarla (highpass,
  compresor, loudnorm −13 LUFS), meter pausas entre frases, alinear con `alinear_voz.py` y dejar efectos/música bajos
  (volumenEfectos 0.32, música 0.12–0.14) para que la voz destaque. Sin créditos: voz Edge `es-MX-JorgeNeural`.
- **Recopilatorios con clips reales (estilo "curiosidades/comidas de Japón"):** el usuario manda los clips; yo
  identifico qué sale en cada uno, escribo el guion que encaje, y edito con cortes rápidos, subtítulo de una palabra
  centrado en mayúsculas, stickers, música de fondo y un efecto de sonido por corte. **Voz: Gerardo de ElevenLabs**
  ("Gerardo – Cool Latin American voice", voice_id `NDcVpQJv7Naa7ZKrqtEk`, la que usamos siempre, la de Napoleón; NO la «Gerardo» educativa
  `gz88C1n3f9jCTEepgJN9`). Nunca reutilizar clips de otros creadores.
- **Sonidos reales:** generados con ElevenLabs Sound Effects, guardados como `public/sfx/r_*.wav` (lista `reales` en
  `EFECTOS_DISPONIBLES`); los sintéticos de escena con `python3 scripts/sonidos_extra.py public/sfx --escena`.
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
