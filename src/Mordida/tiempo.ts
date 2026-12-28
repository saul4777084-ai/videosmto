import datos from "./episodio1.json";

export type Animal = keyof typeof datos.animales;
export type Objeto = keyof typeof datos.objetos;
export type Prueba = { animal: Animal; objeto: Objeto; entra: number; aprieta: number; fin: number; sale: number };

export const PRUEBAS = datos.pruebas as Prueba[];
export const ANIMALES = datos.animales;
export const OBJETOS = datos.objetos;
export const ORDEN = Object.keys(OBJETOS) as Objeto[];
export const TITULO = datos.titulo;

let acumulado = 0;
export const INICIOS = PRUEBAS.map((p) => {
  const ini = acumulado;
  acumulado += p.entra + p.aprieta + p.fin + p.sale;
  return ini;
});
export const DURACION_MORDIDA = acumulado;

export const rompe = (p: Prueba) => ANIMALES[p.animal].max >= OBJETOS[p.objeto].limite;
export const tope = (p: Prueba) => Math.min(ANIMALES[p.animal].max, OBJETOS[p.objeto].limite);
const lim = (x: number) => Math.max(0, Math.min(1, x));

// Curva de fuerza al apretar (0–1). La última prueba sube deprisa y después cuesta cada vez más (tensión).
// OJO: scripts/audio_mordida.py usa la misma fórmula para el tono; si se cambia aquí, cambiar allí.
export const curva = (u: number, final: boolean) => (final ? 0.7 * (1 - Math.pow(1 - lim(u * 3), 3)) + 0.3 * lim(u) : 1 - Math.pow(1 - lim(u), 2.2));

export const fuerzaEn = (p: Prueba, f: number, final: boolean) => {
  const t = f - p.entra;
  if (t <= 0) return 0;
  if (t < p.aprieta) return tope(p) * curva(t / p.aprieta, final);
  const s = t - p.aprieta;
  if (rompe(p)) return tope(p) * (1 - lim((s - 8) / 8));
  if (final) return tope(p);
  return tope(p) * (1 - lim((s - p.fin + 6) / 8));
};

// Récord acumulado hasta el fotograma global
export const recordEn = (frame: number) => {
  let r = 0;
  PRUEBAS.forEach((p, i) => {
    const f = frame - INICIOS[i];
    if (f <= p.entra) return;
    r = Math.max(r, tope(p) * curva((f - p.entra) / p.aprieta, i === PRUEBAS.length - 1));
  });
  return r;
};
