import { Golpe } from "../comun/tipos";
import { dur, en, Ilustracion } from "./escenas";

// Momentos clave compartidos con los dibujos (frame dentro de la escena)
export const LEVANTA = 16; // la mano levanta el auricular
export const GOLPE_CUELGO = 8; // el auricular cae sobre la base
export const ABRE_CAJON = 4;
export const PAGINAS = [6, 20, 34]; // pasan las páginas del cuaderno
export const SALTO_FINAL = () => Math.round(dur("final") * 0.42); // ella aparece de golpe en la puerta

const fr = (id: Ilustracion, p: number) => Math.round(p * dur(id));

export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  descuelga: [[LEVANTA, "clic", 0.9], [LEVANTA + 2, "madera", 0.5]],
  respiracion: [[2, "respiracion", 1], [0, "estatica", 0.25]],
  voz: [[0, "estatica", 0.3], [en("voz", "mujer,"), "latido", 0.6]],
  bajatu: [[0, "respiracion", 0.8], [4, "susto", 0.55]],
  cuelgo: [[GOLPE_CUELGO, "golpe", 1], [GOLPE_CUELGO, "clic", 0.8], [GOLPE_CUELGO + 4, "latido_rapido", 0.7]],
  monitor: [[0, "estatica", 0.5], [en("monitor", "vacío."), "latido", 0.5]],
  trece: [[0, "zumbido", 0.5], [en("trece", "trece."), "susto", 0.55]],
  cajon: [[ABRE_CAJON, "madera", 0.9], [ABRE_CAJON + 6, "metal", 0.4], [en("cajon", "cuaderno"), "papel", 0.6]],
  pagina: PAGINAS.map((t): Golpe => [t, "papel", 0.8]),
  texto: [[0, "papel", 0.35], [en("texto", "bajes.»"), "latido", 0.6]],
  debajo: [[en("debajo", "«Ya"), "susto", 0.6], [en("debajo", "«Ya") + 4, "latido", 0.7]],
  apagon: [[fr("apagon", 0.45), "clic", 0.9], [fr("apagon", 0.55), "clic", 0.9], [fr("apagon", 0.65), "clic", 1], [fr("apagon", 0.66), "golpe", 0.5]],
  ding: [[0, "ding_ascensor", 1]],
  puertas: [[2, "puertas", 1], [en("puertas", "solas."), "latido", 0.5]],
  boton: [[0, "zumbido", 0.5], [en("boton", "encendido."), "tic", 0.9], [en("boton", "encendido."), "latido", 0.6]],
  mano: [[0, "respiracion", 0.8], [en("mano", "entre."), "susto", 0.9]],
  final: [[0, "estatica", 0.3], [SALTO_FINAL(), "susto", 1], [SALTO_FINAL(), "golpe", 0.6]],
};
