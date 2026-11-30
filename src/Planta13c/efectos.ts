import { Golpe } from "../comun/tipos";
import { dur, en, Ilustracion } from "./escenas";

// Momentos clave compartidos con los dibujos (frame dentro de la escena)
export const CIERRA = [14, 64] as const; // las puertas se cierran entre estos frames
export const TECLAS = ["6", "1", "0", "4", "3", "7", "7", "5", "9"];
export const PULSA_CADA = 8; // frames entre tecla y tecla
export const PRIMERA_TECLA = 10;
export const ENCIENDE = 6; // el monitor se enciende
export const APARECE_YO = () => en("detras", "yo.") - 3;
export const APAGA = () => en("apaga", "apaga.") - 2;

const fr = (id: Ilustracion, p: number) => Math.round(p * dur(id));

export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  cierran: [[Math.max(0, CIERRA[0] - 26), "r_puertas_ascensor", 1], [en("cierran", "entro."), "latido", 0.5]],
  sube: [[0, "ascensor", 0.9], [en("sube", "trece."), "ding_ascensor", 0.6]],
  numero: [[0, "papel", 0.5], [fr("numero", 0.4), "latido", 0.4]],
  marca: [[PRIMERA_TECLA - 1, "teclas_marcar", 0.9], [0, "manos_tiemblan", 0.35]],
  suena: [[0, "tono_llamada", 0.7], [en("suena", "sonar"), "telefono_lejos", 1]],
  arriba: [[0, "telefono_lejos", 0.8], [0, "viento", 0.25]],
  descuelgan: [[4, "r_descolgar", 0.6], [10, "r_respiracion_linea", 0.7]],
  frase: [[0, "estatica", 0.25], [en("frase", "cara.»"), "latido", 0.7]],
  enciende: [[ENCIENDE - 2, "crt_enciende", 1], [ENCIENDE + 20, "crt", 0.5]],
  espaldas: [[0, "estatica", 0.4], [0, "zumbido", 0.4]],
  detras: [[0, "crt", 0.5], [APARECE_YO(), "estatica", 0.8], [APARECE_YO(), "susto", 1]],
  giro: [[0, "whoosh", 0.7], [8, "latido_rapido", 0.5]],
  otravez: [[0, "estatica", 0.5], [en("otravez", "no"), "respiracion", 0.8], [en("otravez", "espaldas."), "susto", 0.9]],
  apaga: [[APAGA() - 1, "crt_apaga", 1]],
  manana: [[0, "brisa", 0.5], [fr("manana", 0.5), "papel", 0.6]],
  ultima: [[4, "boligrafo", 0.6], [en("ultima", "letra:"), "latido", 0.7]],
  final: [[0, "trueno", 0.35], [fr("final", 0.25), "telefono_lejos", 0.5]],
};
