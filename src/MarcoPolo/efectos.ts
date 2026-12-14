import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "olas", 0.3], [e.gancho.en("Venecia"), "pop", 0.4], [e.gancho.en("volvio"), "reloj", 0.35]],
  marco: [[e.marco.en("Marco"), "campana", 0.35], [e.marco.en("1271"), "toc", 0.45], [e.marco.en("partio"), "whoosh", 0.35]],
  acre: [[0, "olas", 0.35], [e.acre.en("Mediterraneo"), "salpicadura", 0.3], [e.acre.en("Acre"), "pop", 0.4]],
  persia: [[e.persia.en("Persia"), "pop", 0.4], [e.persia.en("Pamir"), "viento", 0.4], [e.persia.en("techo"), "subida", 0.35]],
  gobi: [[0, "viento", 0.3], [e.gobi.en("Gobi"), "pasos", 0.4], [e.gobi.en("Ruta"), "brillo", 0.35]],
  kublai: [[e.kublai.en("Tres"), "reloj", 0.35], [e.kublai.en("llegaron"), "pop", 0.4], [e.kublai.en("Kublai"), "golpe", 0.45], [e.kublai.en("corte"), "campana", 0.4]],
  enviado: [[e.enviado.en("enviado"), "papel", 0.4], [e.enviado.en("China"), "whoosh", 0.35]],
  maravillas: [[e.maravillas.en("creia"), "negacion", 0.3], [e.maravillas.en("billetes"), "moneda", 0.45], [e.maravillas.en("piedras"), "fuego", 0.4]],
  vuelta: [[0, "olas", 0.35], [e.vuelta.en("1292"), "toc", 0.45], [e.vuelta.en("mar"), "salpicadura", 0.35], [e.vuelta.en("princesa"), "magia", 0.35], [e.vuelta.en("Persia"), "pop", 0.4]],
  venecia: [[0, "olas", 0.3], [e.venecia.en("Venecia"), "campana", 0.4], [e.venecia.en("1295"), "toc", 0.45], [e.venecia.en("reconocio"), "negacion", 0.35]],
  genova: [[0, "metal", 0.35], [e.genova.en("libro"), "papel", 0.45], [e.genova.en("Colon"), "exito", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
