// Utilidades comunes de las partes 2 y 3: une el guion con los tiempos de alinear_voz.py.
import { Escena, framesDe } from "../comun/tipos";

type Alineado = { frases: { texto: string; segundos: number; tiempos: number[] }[] };

export function crearSerie<I extends string>(sinVoz: Escena<I>[], alineado: Alineado, conVoz: boolean, cola = 2.4) {
  const ESCENAS: Escena<I>[] = conVoz
    ? sinVoz.map((e, i) => {
        const fr = alineado.frases[i];
        if (fr.texto !== e.texto) throw new Error(`guion.json no coincide con la escena ${i + 1}: ${fr.texto}`);
        const ultima = i === sinVoz.length - 1;
        return { ...e, segundos: fr.segundos + (ultima ? cola : 0), tiempos: fr.tiempos };
      })
    : sinVoz;
  const DURACION_TOTAL = ESCENAS.reduce((t, e) => t + framesDe(e.segundos), 0);
  const en = (id: I, palabra: string, n = 0) => {
    const e = ESCENAS.find((x) => x.ilustracion === id)!;
    const palabras = e.texto.split(" ");
    let k = -1;
    for (let i = 0, vistos = 0; i < palabras.length; i++) {
      if (palabras[i] === palabra && vistos++ === n) {
        k = i;
        break;
      }
    }
    if (k < 0) throw new Error(`"${palabra}" no está en: ${e.texto}`);
    if (e.tiempos) return Math.round(e.tiempos[k] * 30);
    return Math.round((k * framesDe(e.segundos) * 0.78) / palabras.length);
  };
  const dur = (id: I) => framesDe(ESCENAS.find((x) => x.ilustracion === id)!.segundos);
  return { ESCENAS, DURACION_TOTAL, en, dur };
}
