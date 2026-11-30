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
  // grabación real: la mano levanta el auricular (el clac del gancho cae justo en LEVANTA)
  descuelga: [[LEVANTA - 4, "r_descolgar", 1]],
  // grabación real: respiración de mujer a través de la línea
  respiracion: [[0, "r_respiracion_linea", 1], [0, "estatica", 0.15]],
  voz: [[0, "r_respiracion_linea", 0.5], [en("voz", "mujer,"), "latido", 0.6]],
  bajatu: [[0, "respiracion", 0.7], [4, "susto", 0.55]],
  cuelgo: [[GOLPE_CUELGO, "colgar", 1], [GOLPE_CUELGO + 10, "manos_tiemblan", 0.8], [GOLPE_CUELGO + 4, "latido_rapido", 0.6]],
  monitor: [[0, "crt", 0.8], [en("monitor", "vacío."), "latido", 0.5]],
  trece: [[0, "zumbido", 0.5], [en("trece", "trece."), "susto", 0.55]],
  cajon: [[ABRE_CAJON - 4, "cajon", 1], [en("cajon", "cuaderno"), "papel", 0.5]],
  pagina: [[PAGINAS[0], "paginas", 1]],
  texto: [[2, "boligrafo", 0.7], [en("texto", "bajes.»"), "latido", 0.6]],
  debajo: [[en("debajo", "«Ya") - 2, "boligrafo", 0.8], [en("debajo", "«Ya"), "susto", 0.55], [en("debajo", "«Ya") + 4, "latido", 0.7]],
  apagon: [[fr("apagon", 0.45), "luces_apagan", 1]],
  ding: [[0, "ding_ascensor", 1]],
  // grabación real: puertas de ascensor antiguo
  puertas: [[0, "r_puertas_ascensor", 1], [en("puertas", "solas."), "latido", 0.5]],
  boton: [[0, "zumbido", 0.6], [en("boton", "encendido."), "tic", 0.9], [en("boton", "encendido."), "latido", 0.6]],
  mano: [[0, "respiracion", 0.7], [en("mano", "mano"), "dedos", 1], [en("mano", "entre."), "susto", 0.9]],
  final: [[0, "estatica", 0.3], [SALTO_FINAL(), "susto", 1], [SALTO_FINAL(), "golpe", 0.6]],
};
