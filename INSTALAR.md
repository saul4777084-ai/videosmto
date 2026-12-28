# Cómo instalar el proyecto en otro ordenador

Proyecto de vídeos verticales para redes (1080×1920, 30 fps) hecho con código: Remotion para las escenas,
Python para la voz, los sonidos y los subtítulos, y dos programas aparte (Clipper y Publicador).

## Opción fácil: que lo instale Claude Code

Abre Claude Code (en el ordenador o en https://claude.ai/code) y pega esto:

> Clona https://github.com/saul4777084-ai/videosmto, lee su CLAUDE.md y su INSTALAR.md, ejecuta
> `bash scripts/instalar.sh` y comprueba que funciona abriendo el editor con `npm run dev`
> y renderizando un fotograma de prueba. Dime si falta algo por instalar.

Las reglas del proyecto (voces, avatar, estilos, cómo se entrega cada vídeo) están en `CLAUDE.md`, y Claude las
lee solo. Las herramientas de Claude para hacer vídeos están en `.agents/skills/`.

## Opción a mano

1. Instala **Node.js 20 o más**, **Python 3**, **ffmpeg** y **git**.
2. Descarga el proyecto y entra en la carpeta:
   ```
   git clone https://github.com/saul4777084-ai/videosmto
   cd videosmto
   ```
3. Instálalo todo (tarda unos minutos; la primera vez baja un modelo de ~490 MB):
   ```
   bash scripts/instalar.sh
   ```
   En Windows, hazlo dentro de **WSL** (Ubuntu), o pídeselo a Claude Code.
4. Abre el editor de vídeos: `npm run dev`. Sale en el navegador con todas las composiciones.

## Lo que NO viene en el repositorio

Cada uno tiene que poner lo suyo, porque son claves privadas o archivos personales:

- **ElevenLabs** (voces de Gerardo y Aiden, sonidos reales): necesitas tu cuenta y créditos.
  Sin ella, la voz gratis de Edge (`es-MX-JorgeNeural`) funciona sin nada.
- **Claves de TikTok, YouTube, Facebook y Claude** del Publicador y del Clipper: cada uno conecta sus cuentas
  desde sus páginas (ver `publicador/README.md` y `clipper/README.md`).
- **Voces personales** (`voces/mi_voz`, `voces/tio`…) y clips del Clipper.

## Programas aparte

- **Clipper** (clips de directos de YouTube): `clipper/README.md`
- **Publicador** (publica solo en las redes, con títulos y hashtags por IA): `publicador/README.md`
- **Fábrica de Reels** (página para encargar vídeos a Claude): `app/fabrica-reels.html`
