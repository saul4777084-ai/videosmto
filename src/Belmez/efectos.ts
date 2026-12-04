import { Golpe } from "../comun/tipos";
import { dur, en, Ilustracion } from "./escenas";

// Golpes de pico de la grabación r_pico (segundos): la animación cae justo en cada impacto
export const GOLPES_PICO = [0.27, 1.35, 2.52].map((s) => Math.round(s * 30) + 4);
export const ARRANQUE_PICO = 4; // frame de la escena en que empieza a sonar r_pico
export const FLASHES = [4, 20]; // flashes de r_flash (frames, empieza en 0)
export const SELLO = () => en("prohibe", "prohíbe");

const fr = (id: Ilustracion, p: number) => Math.round(p * dur(id));

export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  pueblo: [[0, "r_campanas", 1]],
  casa: [[0, "brisa", 0.3]],
  cocina: [[en("cocina", "mancha."), "latido", 0.6]],
  cara: [[0, "respiracion", 0.4], [en("cara", "cara."), "susto", 0.6]],
  pico: [[ARRANQUE_PICO, "r_pico", 1]],
  cemento: [[0, "r_paleta", 1]],
  vuelve: [[0, "zumbido", 0.3], [en("vuelve", "vuelve"), "latido", 0.7]],
  mas: [[en("mas", "otra."), "latido", 0.6], [en("mas", "más."), "susto", 0.7]],
  curiosos: [[0, "r_gentio", 1], [0, "r_flash", 0.7]],
  prensa: [[0, "r_maquina", 0.8]],
  prohibe: [[SELLO() - 2, "r_sello", 1]],
  excavan: [[0, "r_pala", 1]],
  huesos: [[fr("huesos", 0.15), "r_pala", 0.5], [en("huesos", "huesos"), "r_huesos", 1], [en("huesos", "humanos."), "susto", 0.7]],
  cementerio: [[0, "viento", 0.35], [en("cementerio", "cementerio."), "latido", 0.7]],
  dudas: [[0, "r_flash", 0.4], [en("dudas", "pintadas."), "tic", 0.6]],
  siguen: [[0, "reloj", 0.5], [en("siguen", "años."), "latido", 0.6]],
  hoy: [[0, "r_campanas", 0.5]],
  final: [[0, "zumbido", 0.3], [fr("final", 0.3), "susto", 0.7]],
};
