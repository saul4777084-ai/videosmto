# $SANTORYU$ CLIPS en tu Android

Clipea directos de YouTube desde el móvil, sin ordenador.

## 1. Instalar (solo la primera vez)

1. Instala **Termux** desde **F-Droid** (https://f-droid.org). La versión de Play Store está anticuada y no funciona.
2. Abre Termux y pega estos comandos uno a uno, pulsando Enter tras cada uno.
   Si te pregunta algo, pulsa Enter o `y`.

```
pkg update -y && pkg install -y python ffmpeg git nodejs
```
```
pip install -U yt-dlp
```
```
mkdir -p ~/.config/yt-dlp && echo "--js-runtimes node" > ~/.config/yt-dlp/config
```
```
git clone --depth 1 --filter=blob:none --sparse https://github.com/saul4777084-ai/videosmto && cd videosmto && git sparse-checkout set clipper
```

## 2. Usarlo (cada vez)

1. Abre Termux y pega:
```
termux-wake-lock && cd ~/videosmto/clipper && python servidor.py
```
2. Abre **Chrome** y entra en **http://127.0.0.1:8765**
3. Pega el link del directo de YouTube → **Conectar** → **Clipear ahora** cuando pase algo bueno,
   o elige una duración y pulsa **Empezar automático**.

Deja Termux abierto mientras lo usas (puedes ir a otras apps). Para apagarlo: en Termux pulsa `Ctrl` + `C`.
Los clips se guardan en `~/videosmto/clipper/clips/`.

**Como app:** con el Clipper en marcha, en Chrome pulsa ⋮ → **Instalar app** (o *Añadir a pantalla de inicio*).
Recuerda que el icono solo funciona si antes lo has arrancado en Termux.

## 3. Actualizar a la última versión

```
cd ~/videosmto && git pull
```

## 4. Subir a TikTok (opcional)

Necesitas tu propia app de desarrollador de TikTok:

1. Entra en https://developers.tiktok.com con tu cuenta, crea una app y añade **Login Kit** y **Content Posting API** (con *Direct Post*).
2. Pide los permisos `user.info.basic` y `video.publish`.
3. En **Redirect URI** pon una web tuya en https (cualquiera vale).
4. En el Clipper, abre la tarjeta **TikTok**, pega *Client key*, *Client secret* y la *Redirect URI* → **Conectar con TikTok**.
5. Cuando aceptes, TikTok te lleva a esa web: copia la dirección completa de la barra (lleva `?code=…`)
   y pégala en **Usar código**.
6. En «Publicación» escribe el texto de los clips y el máximo al día → **Guardar**.

⚠️ Hasta que TikTok revise tu app (días o semanas), solo deja publicar en «Solo yo» y con la cuenta en privado.
No pongas más de unos 15 vídeos al día.

## Si algo falla

- `command not found`: repite el paso 1.
- No carga YouTube: `pip install -U yt-dlp` y vuelve a arrancarlo.
- La página no abre: comprueba que Termux sigue con el servidor en marcha.
