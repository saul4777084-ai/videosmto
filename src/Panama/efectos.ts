import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("cambio"), "golpe", 0.45], [e.gancho.en("comercio"), "moneda", 0.4]],
  hornos: [[e.hornos.en("Nueva"), "pop", 0.4], [e.hornos.en("Francisco"), "pop", 0.4], [e.hornos.en("Hornos"), "olas", 0.4]],
  km22: [[e.km22.en("22.000"), "reloj", 0.4], [e.km22.en("peligrosos"), "tormenta", 0.35]],
  franceses: [[e.franceses.en("1881"), "toc", 0.45], [e.franceses.en("Suez"), "brillo", 0.4], [e.franceses.en("Panama"), "metal", 0.4]],
  selva: [[e.selva.en("selva"), "lluvia", 0.35], [e.selva.en("malaria"), "alarma", 0.3], [e.selva.en("miles"), "latido", 0.45]],
  ruina: [[e.ruina.en("1889"), "toc", 0.45], [e.ruina.en("arruinaron"), "caida", 0.4], [e.ruina.en("abandonaron"), "error", 0.35]],
  separacion: [[e.separacion.en("1903"), "toc", 0.45], [e.separacion.en("separo"), "cristal_roto", 0.3], [e.separacion.en("apoyo"), "exito", 0.4]],
  eeuu: [[e.eeuu.en("estadounidenses"), "whoosh", 0.35], [e.eeuu.en("1904"), "toc", 0.45], [e.eeuu.en("retomaron"), "metal", 0.4]],
  esclusas: [[e.esclusas.en("montanas"), "golpe", 0.35], [e.esclusas.en("esclusas"), "vertido", 0.45], [e.esclusas.en("26"), "subida", 0.4]],
  gatun: [[e.gatun.en("lago"), "chapuzon", 0.35], [e.gatun.en("Gatun"), "olas", 0.35]],
  apertura: [[e.apertura.en("1914"), "toc", 0.45], [e.apertura.en("barco"), "campana", 0.4], [e.apertura.en("9.500"), "exito", 0.4]],
  panama99: [[e.panama99.en("1999"), "toc", 0.45], [e.panama99.en("Panama"), "exito", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
