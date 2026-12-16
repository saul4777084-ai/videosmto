import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("exploto"), "explosion", 0.45], [e.gancho.en("nevo"), "viento", 0.35], [e.gancho.en("verano"), "golpe", 0.4]],
  tambora: [[e.tambora.en("tambora"), "fuego", 0.35], [e.tambora.en("sumbawa"), "pop", 0.35], [e.tambora.en("grande"), "golpe", 0.4]],
  explosion: [[e.explosion.en("explosion"), "explosion", 0.5], [e.explosion.en("oyo"), "trueno", 0.4], [e.explosion.en("kilometros"), "pop", 0.35]],
  muertos: [[e.muertos.en("diez"), "campana", 0.35], [e.muertos.en("hambre"), "latido", 0.4]],
  azufre: [[e.azufre.en("invisible"), "viento", 0.35], [e.azufre.en("azufre"), "puff", 0.4], [e.azufre.en("estratosfera"), "subida", 0.35]],
  nube: [[0, "nubes", 0.35], [e.nube.en("planeta"), "whoosh", 0.35], [e.nube.en("sol"), "caida", 0.3]],
  nieve: [[e.nieve.en("1816"), "proyector", 0.35], [e.nieve.en("verano"), "golpe", 0.35], [e.nieve.en("nevo"), "congelar", 0.4]],
  europa: [[e.europa.en("cosechas"), "error", 0.35], [e.europa.en("pan"), "caja_registradora", 0.35], [e.europa.en("motines"), "golpe", 0.45]],
  frankenstein: [[0, "lluvia", 0.35], [e.frankenstein.en("joven"), "papel", 0.4], [e.frankenstein.en("frankenstein"), "trueno", 0.45]],
  bicicleta: [[e.bicicleta.en("bicicleta"), "campana", 0.35], [e.bicicleta.en("avena"), "negacion", 0.35], [e.bicicleta.en("maquina"), "madera", 0.4]],
  enfriado: [[0, "viento", 0.3], [e.enfriado.en("enfrio"), "congelar", 0.45]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
