import { Golpe } from "../comun/tipos";
import { dur, en, Ilustracion } from "./escenas";

// Saltos de imagen de la cámara del ascensor en "gira": en cada uno ella está más girada (fracción de la escena)
export const SALTOS_GIRA = [0.12, 0.3, 0.48, 0.66, 0.84];
// Timbrazos del teléfono (fracción de la escena "telefono")
export const TIMBRES = [0.05, 0.55];

const fr = (id: Ilustracion, p: number) => Math.round(p * dur(id));

export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  edificio: [[0, "viento", 0.35], [0, "trueno", 0.25]],
  mostrador: [[en("mostrador", "nota"), "papel", 0.6]],
  nota: [[0, "papel", 0.4], [en("nota", "llames.»"), "latido", 0.55]],
  panel: [[0, "metal", 0.25], [en("panel", "trece."), "golpe", 0.45]],
  reloj: [[0, "reloj", 0.35], [en("reloj", "ascensor"), "ascensor", 0.8]],
  sube: [
    [0, "ascensor", 0.7],
    [en("sube", "Diez…"), "tic", 0.6],
    [en("sube", "once…"), "tic", 0.7],
    [en("sube", "doce…"), "tic", 0.8],
  ],
  trece: [[en("trece", "trece.") - 2, "ding_ascensor", 0.7], [en("trece", "trece."), "susto", 0.6]],
  cam: [[0, "estatica", 0.5], [en("cam", "espaldas."), "latido", 0.5]],
  inmovil: [[0, "zumbido", 0.4], [en("inmovil", "botón."), "latido", 0.45]],
  baja: [[0, "estatica", 0.35], [en("baja", "bajar."), "ascensor", 0.8]],
  gira: SALTOS_GIRA.map((p): Golpe => [fr("gira", p), "estatica", 0.55]),
  uno: [[4, "ding_ascensor", 0.9]],
  abre: [[en("abre", "Ding."), "ding_ascensor", 0.8], [en("abre", "puertas"), "puertas", 0.9]],
  vacio: [[0, "zumbido", 0.35], [en("vacio", "vacío."), "latido", 0.5]],
  monitor: [[0, "estatica", 0.4], [en("monitor", "dentro."), "susto", 0.6]],
  mirando: [[0, "respiracion", 0.6], [en("mirando", "mí."), "susto", 0.85]],
  telefono: TIMBRES.map((p): Golpe => [fr("telefono", p), "telefono", 0.85]),
  llamada: [[0, "telefono", 0.4], [en("llamada", "trece."), "susto", 0.8]],
  final: [[0, "trueno", 0.4]],
};
