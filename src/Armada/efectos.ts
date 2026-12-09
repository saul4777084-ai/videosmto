import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "olas", 0.35], [2, "caja_registradora", 0.3], [16, "golpe", 0.45], [30, "papel", 0.4]],
  felipe: [[e.felipe.en("1588"), "toc", 0.45], [e.felipe.en("Felipe"), "campana", 0.4], [e.felipe.en("poderoso"), "pop", 0.35], [e.felipe.en("Isabel"), "pop", 0.4]],
  drake: [[0, "olas", 0.3], [e.drake.en("Drake"), "golpe", 0.4], [e.drake.en("saqueando") - 10, "explosion", 0.35], [e.drake.en("saqueando"), "moneda", 0.4]],
  plan: [[e.plan.en("plan"), "papel", 0.4], [e.plan.en("Lisboa"), "pop", 0.4], [e.plan.en("Lisboa") + 4, "whoosh", 0.3], [e.plan.en("Flandes"), "pasos", 0.4], [e.plan.en("cruzar"), "swoosh", 0.4]],
  canal: [[0, "olas", 0.35], [e.canal.en("julio"), "toc", 0.45], [e.canal.en("Mancha"), "pop", 0.35], [e.canal.en("media"), "subida", 0.35]],
  ingleses: [[0, "olas", 0.3], [e.ingleses.en("pequenos"), "pop", 0.4], [e.ingleses.en("rapidos"), "whoosh", 0.4], [e.ingleses.en("lejos") - 4, "explosion", 0.4], [e.ingleses.en("lejos") + 26, "explosion", 0.3]],
  calais: [[e.calais.en("Calais"), "toc", 0.45], [e.calais.en("ejercito", 2), "pasos", 0.35], [e.calais.en("no"), "error", 0.45]],
  brulotes: [[0, "viento", 0.35], [e.brulotes.en("8"), "golpe", 0.45], [e.brulotes.en("llamas") - 10, "fuego", 0.5]],
  gravelinas: [[e.gravelinas.en("anclas"), "metal", 0.45], [e.gravelinas.en("huyeron"), "whoosh", 0.4], [e.gravelinas.en("Gravelinas"), "explosion", 0.4], [e.gravelinas.en("derrotados"), "golpe", 0.5]],
  vuelta: [[e.vuelta.en("viento"), "viento", 0.5], [e.vuelta.en("canal"), "error", 0.4], [e.vuelta.en("Escocia"), "pop", 0.35], [e.vuelta.en("Irlanda"), "pop", 0.35]],
  tormentas: [[0, "lluvia", 0.45], [e.tormentas.en("tormentas"), "trueno", 0.5], [e.tormentas.en("estrellaron") + 4, "trueno", 0.45], [e.tormentas.en("decenas"), "golpe", 0.4]],
  balance: [[e.balance.en("tercio"), "golpe", 0.5], [e.balance.en("15000"), "caja_registradora", 0.35], [e.balance.en("15000") + 4, "latido", 0.4]],
  elementos: [[0, "lluvia", 0.3], [e.elementos.en("dijo"), "papel", 0.4], [e.elementos.en("elementos"), "trueno", 0.35]],
  final: [[4, "golpe", 0.45], [12, "subida", 0.35], [50, "notificacion", 0.45]],
};
