"""Redactor con IA: escribe el título, la descripción y los hashtags de un vídeo.

Mira unos fotogramas del vídeo (con ffmpeg), su guion si lo encuentra en src/<Video>/guion.json
y el estilo de las descripciones que ya hay en publicaciones/descripciones.md, y le pide a Claude
los textos para TikTok/Reels y para YouTube Shorts/Facebook.

Necesita `pip install anthropic` y una clave de la API de Claude (en la página del publicador,
o en la variable ANTHROPIC_API_KEY).
"""
import base64
import json
import os
import re
import subprocess

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARPETA_SRC = os.path.join(RAIZ, "src")
MODELO = "claude-opus-5-5"
FOTOGRAMAS = 6


class ErrorRedactor(Exception):
    pass


def sdk_disponible():
    try:
        import anthropic  # noqa: F401
        return True
    except ImportError:
        return False


# ------------------------------------------------------------------ material del vídeo

def _plano(texto):
    return re.sub(r"[^a-z0-9]", "", texto.lower())


def buscar_guion(nombre):
    """Busca src/<Carpeta>/guion.json cuya carpeta se parezca al nombre del vídeo (Autobus.mp4 → src/Autobus)."""
    base = _plano(re.sub(r"^reel[-_ ]", "", os.path.splitext(nombre)[0], flags=re.I))
    if not base or not os.path.isdir(CARPETA_SRC):
        return ""
    candidatos = []
    for carpeta in os.listdir(CARPETA_SRC):
        ruta = os.path.join(CARPETA_SRC, carpeta, "guion.json")
        if not os.path.isfile(ruta):
            continue
        p = _plano(carpeta)
        if p == base:
            candidatos.insert(0, ruta)
        elif base.startswith(p) or p.startswith(base):
            candidatos.append(ruta)
    for ruta in candidatos:
        try:
            datos = json.load(open(ruta, encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        if isinstance(datos, list):
            return "\n".join(str(x.get("texto", x) if isinstance(x, dict) else x) for x in datos)
        if isinstance(datos, dict):
            return json.dumps(datos, ensure_ascii=False)[:6000]
    return ""


def duracion(ruta):
    try:
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", ruta],
                           capture_output=True, text=True, timeout=60)
        return float(r.stdout.strip())
    except (OSError, ValueError, subprocess.SubprocessError):
        return 0.0


def fotogramas(ruta, n=FOTOGRAMAS):
    """Devuelve n fotogramas JPEG (bytes) repartidos por el vídeo. Lista vacía si no hay ffmpeg."""
    d = duracion(ruta)
    if d <= 0:
        return []
    imagenes = []
    for i in range(n):
        t = d * (i + 0.5) / n
        try:
            r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", ruta, "-frames:v", "1",
                                "-vf", "scale=432:-2", "-q:v", "5", "-f", "image2pipe", "-vcodec", "mjpeg", "-"],
                               capture_output=True, timeout=120)
        except (OSError, subprocess.SubprocessError):
            return imagenes
        if r.returncode == 0 and r.stdout:
            imagenes.append(r.stdout)
    return imagenes


def ejemplos(md, cuantos=3):
    """Las últimas secciones de descripciones.md, como muestra del estilo de la cuenta."""
    md = md.split("\n## Consejos para publicar")[0]
    secciones = [s for s in md.split("\n## ")[1:] if "### " in s]
    return "\n\n".join("## " + s.strip().rstrip("-").strip() for s in secciones[-cuantos:])


# ------------------------------------------------------------------ Claude

ESQUEMA = {
    "type": "object",
    "properties": {
        "tema": {"type": "string", "description": "De qué va el vídeo, en una frase (para el encabezado del archivo)."},
        "tiktok": {"type": "string", "description": "Texto para TikTok/Reels SIN hashtags: gancho con 1-2 emojis, una o dos frases y una llamada a la acción."},
        "hashtags_tiktok": {"type": "array", "items": {"type": "string"}, "description": "6 a 9 hashtags en minúsculas, sin #."},
        "titulo": {"type": "string", "description": "Título para YouTube Shorts y Facebook, máximo 70 caracteres, sin hashtags."},
        "descripcion": {"type": "string", "description": "Descripción para YouTube y Facebook SIN hashtags: 1-3 frases con contexto y una pregunta."},
        "hashtags_largo": {"type": "array", "items": {"type": "string"}, "description": "3 a 5 hashtags en CamelCase, sin #."},
    },
    "required": ["tema", "tiktok", "hashtags_tiktok", "titulo", "descripcion", "hashtags_largo"],
    "additionalProperties": False,
}

INSTRUCCIONES = """Eres quien lleva las redes de una cuenta de vídeos verticales en español (historias de terror animadas, \
curiosidades, historia, mapas, ciencia). Escribe los textos para publicar el vídeo que te paso.

Reglas:
- Español neutro, natural, sin sonar a anuncio. Nada de inventar datos que no salgan en el vídeo o el guion.
- TikTok/Reels: el gancho primero (la frase que hace quedarse), 1-2 emojis, y termina con una pregunta o «Sígueme para más…».
- Si el vídeo es una parte de una serie (parte 1, 2, final), dilo en el título y en el texto.
- Hashtags: mezcla 2-3 amplios (#parati, #curiosidades, #terror…) con otros concretos del tema. Sin repetir, sin espacios.
- Temas de salud: añade «Consulta siempre a tu médico».
- Título: corto, con intriga o con la cifra más llamativa; nunca clickbait falso."""


def redactar(nombre, ruta, md="", clave="", modelo=MODELO, notas=""):
    """Devuelve {"tiktok", "titulo", "descripcion", "seccion_md"}. Lanza ErrorRedactor si algo falla."""
    try:
        import anthropic
    except ImportError as e:
        raise ErrorRedactor("Falta la librería de Claude: ejecuta  pip install anthropic") from e

    guion = buscar_guion(nombre)
    fotos = fotogramas(ruta)
    d = duracion(ruta)
    if not guion and not fotos:
        raise ErrorRedactor("No pude ver el vídeo (¿está instalado ffmpeg?) ni encontrar su guion")

    contenido = []
    for f in fotos:
        contenido.append({"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": base64.standard_b64encode(f).decode()}})
    partes = [f"Archivo: {nombre}" + (f" · duración {int(d)} s" if d else "")]
    if fotos:
        partes.append(f"Arriba tienes {len(fotos)} fotogramas repartidos por el vídeo, en orden.")
    if guion:
        partes.append("Guion de la voz:\n" + guion[:6000])
    ej = ejemplos(md)
    if ej:
        partes.append("Así son las descripciones que ya publica la cuenta (copia el estilo, no el contenido):\n\n" + ej)
    if notas.strip():
        partes.append("Indicaciones del dueño de la cuenta:\n" + notas.strip())
    contenido.append({"type": "text", "text": "\n\n".join(partes)})

    cliente = anthropic.Anthropic(api_key=clave) if clave else anthropic.Anthropic()
    try:
        r = cliente.beta.messages.create(
            model=modelo or MODELO,
            max_tokens=8000,
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",
            system=INSTRUCCIONES,
            output_config={"effort": "medium", "format": {"type": "json_schema", "schema": ESQUEMA}},
            messages=[{"role": "user", "content": contenido}],
        )
    except anthropic.AuthenticationError as e:
        raise ErrorRedactor("La clave de Claude no es válida") from e
    except anthropic.PermissionDeniedError as e:
        raise ErrorRedactor(f"Claude no deja usar esa clave: {e.message}") from e
    except anthropic.RateLimitError as e:
        raise ErrorRedactor("Claude está saturado o se acabó el saldo; lo reintento más tarde") from e
    except anthropic.APIStatusError as e:
        raise ErrorRedactor(f"Error de Claude {e.status_code}: {e.message}") from e
    except anthropic.APIConnectionError as e:
        raise ErrorRedactor("Sin conexión con Claude") from e

    if r.stop_reason == "refusal":
        raise ErrorRedactor("Claude no quiso escribir textos para este vídeo")
    if r.stop_reason == "max_tokens":
        raise ErrorRedactor("La respuesta de Claude se cortó; reinténtalo")
    texto = next((b.text for b in r.content if b.type == "text"), "")
    try:
        t = json.loads(texto)
    except json.JSONDecodeError as e:
        raise ErrorRedactor("Claude devolvió un formato inesperado") from e
    return componer(nombre, t)


# ------------------------------------------------------------------ textos finales

def _hashtags(lista, maximo, minusculas):
    vistos, salida = set(), []
    for h in lista:
        h = re.sub(r"[^\wáéíóúüñÁÉÍÓÚÜÑ]", "", str(h).lstrip("#"))
        if minusculas:
            h = h.lower()
        if h and h.lower() not in vistos:
            vistos.add(h.lower())
            salida.append("#" + h)
    return " ".join(salida[:maximo])


def componer(nombre, t):
    tiktok = f"{t['tiktok'].strip()}\n\n{_hashtags(t['hashtags_tiktok'], 9, True)}".strip()
    titulo = re.sub(r"\s*#\S+", "", t["titulo"]).strip()[:95]
    descripcion = f"{t['descripcion'].strip()}\n\n{_hashtags(t['hashtags_largo'], 5, False)}".strip()
    cita = lambda s: "\n".join("> " + l if l else ">" for l in s.splitlines())  # noqa: E731
    seccion = (f"## {t.get('tema') or titulo} — `videos/{nombre}` (textos escritos por el Publicador)\n\n"
               f"### TikTok / Instagram Reels\n{cita(tiktok)}\n\n"
               f"### Facebook / YouTube Shorts\n{cita('**' + titulo + '**' + chr(10) + chr(10) + descripcion)}\n\n---\n")
    return {"tiktok": tiktok, "titulo": titulo, "descripcion": descripcion, "seccion_md": seccion}


def anadir_a_descripciones(ruta_md, seccion):
    """Mete la sección antes de «## Consejos para publicar» (o al final) sin tocar lo demás."""
    try:
        md = open(ruta_md, encoding="utf-8").read()
    except FileNotFoundError:
        md = "# Descripciones para publicar\n\n"
    marca = "\n## Consejos para publicar"
    if marca in md:
        antes, _, despues = md.partition(marca)
        md = antes.rstrip() + "\n\n" + seccion + marca + despues
    else:
        md = md.rstrip() + "\n\n---\n\n" + seccion
    tmp = ruta_md + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(md)
    os.replace(tmp, ruta_md)
