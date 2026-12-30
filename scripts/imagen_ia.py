"""Imágenes con IA gratis y sin créditos (FLUX.2 klein 4B int8, Apache 2.0, OpenVINO en CPU; ~2,5 min por imagen de 576x1024).

Preparación (una vez por contenedor, ~8 GB):
  python3 -m venv ~/.cache/klein/venv && ~/.cache/klein/venv/bin/pip install openvino openvino-genai openvino-tokenizers pillow numpy huggingface_hub
  ~/.cache/klein/venv/bin/python -c "import os,huggingface_hub as h; h.snapshot_download('OpenVINO/FLUX.2-klein-4B-int8-ov', local_dir=os.path.expanduser('~/.cache/klein/m'))"
  Con 15 GB de RAM hace falta swap: fallocate -l 14G ~/.cache/swap; chmod 600 ~/.cache/swap; mkswap ~/.cache/swap; swapon ~/.cache/swap

Uso:  ~/.cache/klein/venv/bin/python scripts/imagen_ia.py SALIDA.png "prompt en inglés" [--ref personaje.png] [--semilla 7]
Con --ref mantiene el mismo personaje en otra escena («The same character with the same face…»; ~6 min).
"""
import argparse, os
import numpy as np
from PIL import Image
import openvino as ov
import openvino_genai as g

a = argparse.ArgumentParser()
a.add_argument("salida"); a.add_argument("prompt"); a.add_argument("--ref"); a.add_argument("--semilla", type=int, default=7)
a.add_argument("--ancho", type=int, default=576); a.add_argument("--alto", type=int, default=1024)
a = a.parse_args()
modelo = os.path.expanduser("~/.cache/klein/m")
op = dict(num_inference_steps=4, width=a.ancho, height=a.alto, rng_seed=a.semilla)
if a.ref:
    ref = ov.Tensor(np.array(Image.open(a.ref).convert("RGB"), dtype=np.uint8)[None])
    r = g.Image2ImagePipeline(modelo, "CPU").generate(a.prompt, ref, **op)
else:
    r = g.Text2ImagePipeline(modelo, "CPU").generate(a.prompt, **op)
Image.fromarray(r.data[0]).save(a.salida)
