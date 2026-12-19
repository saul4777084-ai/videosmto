import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("grandes"), "pop", 0.35], [e.gancho.en("grandes") + 8, "pop", 0.3], [e.gancho.en("Pluton."), "magia", 0.4]],
  brasil: [[0, "swoosh", 0.35], [e.brasil.en("Brasil,"), "pop", 0.4], [e.brasil.en("8,5"), "subida", 0.4]],
  amazonia: [[e.amazonia.en("mitad"), "toc", 0.35], [e.amazonia.en("amazonica."), "brisa", 0.4]],
  china: [[0, "whoosh", 0.35], [e.china.en("China,"), "pop", 0.4], [e.china.en("9,6"), "subida", 0.4]],
  hora: [[e.hora.en("husos"), "reloj", 0.4], [e.hora.en("misma"), "ding", 0.4]],
  eeuu: [[0, "whoosh", 0.35], [e.eeuu.en("Estados"), "pop", 0.4], [e.eeuu.en("9,8"), "subida", 0.4]],
  alaska: [[e.alaska.en("Alaska"), "pop", 0.4], [e.alaska.en("1867"), "toc", 0.4], [e.alaska.en("7,2"), "caja_registradora", 0.4]],
  canada: [[0, "swoosh", 0.35], [e.canada.en("Canada,"), "pop", 0.4], [e.canada.en("10"), "subida", 0.4]],
  lagos: [[e.lagos.en("costa"), "olas", 0.35], [e.lagos.en("lagos"), "gota", 0.4]],
  rusia: [[0, "whoosh", 0.35], [e.rusia.en("Rusia,"), "exito", 0.4], [e.rusia.en("17,1"), "subida", 0.45]],
  pluton: [[e.pluton.en("Pluton,"), "magia", 0.4], [e.pluton.en("husos"), "reloj", 0.4]],
  kamchatka: [[e.kamchatka.en("dormir,"), "tic", 0.35], [e.kamchatka.en("manana"), "ding", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
