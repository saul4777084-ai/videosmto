import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("ciudad") - 4, "pop", 0.35], [e.gancho.en("Musk") - 6, "golpe", 0.4]],
  ciudad: [[0, "swoosh", 0.3], [e.ciudad.en("2025") - 6, "pop", 0.3], [e.ciudad.en("212") - 6, "subida", 0.3], [e.ciudad.en("6") - 4, "negacion", 0.3], [e.ciudad.en("6") + 6, "golpe", 0.4]],
  bocachica: [[0, "whoosh", 0.35], [e.bocachica.en("3") - 4, "lapiz", 0.35], [e.bocachica.en("frontera") - 4, "pop", 0.3]],
  starship: [[e.starship.en("Starship,") - 10, "subida", 0.35], [e.starship.en("Starship,") - 2, "golpe", 0.4], [e.starship.en("grande") - 6, "brillo", 0.3]],
  altura: [[e.altura.en("120") - 4, "lapiz", 0.3], [e.altura.en("Estatua") - 6, "whoosh", 0.3], [e.altura.en("33") - 8, "swoosh", 0.35], [e.altura.en("33") - 2, "fuego", 0.35]],
  empuje: [[e.empuje.en("doble") - 6, "fuego", 0.4], [e.empuje.en("Saturno") - 4, "fuego", 0.3], [e.empuje.en("Luna.") - 8, "brillo", 0.3]],
  explosion: [[e.explosion.en("abril") - 6, "fuego", 0.4], [e.explosion.en("explosion") - 2, "explosion", 0.5]],
  captura: [[e.captura.en("octubre") - 10, "fuego", 0.35], [e.captura.en("atrapo") - 4, "metal", 0.45], [e.captura.en("atrapo") + 2, "exito", 0.3]],
  restos: [[0, "whoosh", 0.3], [e.restos.en("restos") - 4, "cristal_roto", 0.3], [e.restos.en("Tamaulipas,") - 4, "negacion", 0.3]],
  refugio: [[e.refugio.en("refugio") - 4, "brisa", 0.3], [e.refugio.en("ecologistas") - 4, "alarma", 0.25]],
  nasa: [[0, "whoosh", 0.3], [e.nasa.en("NASA") - 4, "pop", 0.3], [e.nasa.en("astronautas") - 4, "pop", 0.25], [e.nasa.en("Luna.") - 6, "brillo", 0.35]],
  marte: [[e.marte.en("playa") - 6, "fuego", 0.35], [e.marte.en("Marte.") - 6, "magia", 0.35]],
  final: [[4, "fuego", 0.4], [e.final.en("Comenta.") - 6, "pop", 0.35]],
};
