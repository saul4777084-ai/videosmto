import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("Florida?") - 4, "fuego", 0.4]],
  historia: [[0, "swoosh", 0.3], [e.historia.en("Apolo"), "fuego", 0.3], [e.historia.en("transbordadores"), "fuego", 0.3], [e.historia.en("SpaceX.") - 4, "fuego", 0.3]],
  record: [[e.record.en("2024") - 4, "pop", 0.3], [e.record.en("93") - 2, "moneda", 0.35], [e.record.en("record.") - 6, "golpe", 0.4]],
  rotacion: [[0, "whoosh", 0.35], [e.rotacion.en("gira,") - 4, "swoosh", 0.3], [e.rotacion.en("ecuador,") - 6, "brillo", 0.3]],
  ecuador: [[e.ecuador.en("1.670") - 8, "subida", 0.3], [e.ecuador.en("1.670") + 14, "ding", 0.3]],
  empujon: [[e.empujon.en("Cañaveral,") - 4, "pop", 0.3], [e.empujon.en("1.470:") - 6, "subida", 0.3], [e.empujon.en("empujon") - 2, "whoosh", 0.4]],
  este: [[e.este.en("este…") - 10, "fuego", 0.35], [e.este.en("oceano") - 4, "olas", 0.3]],
  restos: [[e.restos.en("falla,") - 4, "explosion", 0.35], [e.restos.en("etapas,") + 4, "caida", 0.35], [e.restos.en("etapas,") + 30, "chapuzon", 0.35], [e.restos.en("ciudad.") - 4, "exito", 0.3]],
  vandenberg: [[0, "whoosh", 0.3], [e.vandenberg.en("reves:") - 4, "negacion", 0.3], [e.vandenberg.en("Vandenberg"), "fuego", 0.35], [e.vandenberg.en("sur.") - 6, "pop", 0.3]],
  kourou: [[0, "whoosh", 0.35], [e.kourou.en("Kourou,") - 4, "pop", 0.35], [e.kourou.en("5") - 6, "ding", 0.3]],
  baikonur: [[0, "whoosh", 0.35], [e.baikonur.en("Baikonur,") - 4, "pop", 0.35], [e.baikonur.en("1.160") - 8, "caida", 0.3]],
  carga: [[4, "pop", 0.25], [10, "pop", 0.25], [16, "pop", 0.25], [e.carga.en("carga") - 6, "golpe", 0.4]],
  final: [[4, "fuego", 0.35], [e.final.en("Comenta.") - 6, "pop", 0.35]],
};
