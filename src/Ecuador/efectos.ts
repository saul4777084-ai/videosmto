import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [20, "pop", 0.3], [30, "pop", 0.3], [40, "pop", 0.3], [50, "pop", 0.3]],
  gira: [[e.gira.en("gira,") - 4, "swoosh", 0.35], [e.gira.en("1.670") - 4, "subida", 0.4]],
  impulso: [[e.impulso.en("este") - 10, "fuego", 0.35], [e.impulso.en("gratis.") - 6, "exito", 0.35]],
  florida: [[0, "whoosh", 0.3], [e.florida.en("Florida,") - 2, "pop", 0.35], [e.florida.en("oceano") - 6, "fuego", 0.35]],
  seguro: [[4, "fuego", 0.3], [e.seguro.en("mal,") + 4, "explosion", 0.3], [e.seguro.en("mar") + 6, "salpicadura", 0.35]],
  kuru: [[0, "whoosh", 0.3], [e.kuru.en("Kuru,") - 2, "pop", 0.35], [e.kuru.en("ecuador.") - 4, "fuego", 0.35]],
  combustible: [[e.combustible.en("combustible") - 4, "vertido", 0.35], [e.combustible.en("pesados.") - 8, "magia", 0.35]],
  baikonur: [[0, "whoosh", 0.3], [e.baikonur.en("Baikonur,") - 2, "pop", 0.35], [e.baikonur.en("lejos") - 4, "negacion", 0.3]],
  alquiler: [[e.alquiler.en("115") - 6, "caja_registradora", 0.4], [e.alquiler.en("alquila") - 4, "golpe", 0.4]],
  hainan: [[0, "whoosh", 0.3], [e.hainan.en("Hainan,"), "pop", 0.35], [e.hainan.en("tropical.") - 6, "fuego", 0.35]],
  este: [[e.este.en("este.") - 16, "swoosh", 0.35], [e.este.en("este.") - 4, "exito", 0.35]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
