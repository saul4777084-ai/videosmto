import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "fuego", 0.35], [e.gancho.en("Canada...") + 6, "explosion", 0.35], [e.gancho.en("nuclear") - 4, "alarma", 0.25]],
  lanzamiento: [[0, "swoosh", 0.3], [e.lanzamiento.en("Kosmos"), "pop", 0.4], [e.lanzamiento.en("Baikonur,") + 6, "subida", 0.45]],
  espia: [[e.espia.en("espia:"), "escaner", 0.35], [e.espia.en("barcos"), "pop", 0.35], [e.espia.en("barcos") + 4, "pop", 0.35], [e.espia.en("barcos") + 8, "pop", 0.35]],
  reactor: [[e.reactor.en("reactor") - 2, "magia", 0.35], [e.reactor.en("50"), "golpe", 0.4]],
  control: [[e.control.en("fallo,"), "error", 0.4], [e.control.en("control"), "caida", 0.35], [e.control.en("radares.") - 10, "escaner", 0.3]],
  reentrada: [[8, "fuego", 0.4], [e.reentrada.en("enero"), "toc", 0.35]],
  franja: [[e.franja.en("Gran") - 10, "fuego", 0.35], [e.franja.en("Baker."), "explosion", 0.3]],
  area: [[e.area.en("124.000"), "golpe", 0.4], [e.area.en("Cuba.") - 6, "whoosh", 0.35]],
  busqueda: [[e.busqueda.en("invierno") - 6, "viento", 0.4], [10, "whoosh", 0.3], [e.busqueda.en("Operacion"), "pop", 0.35]],
  trozos: [[e.trozos.en("radiactivos") - 6, "escaner", 0.35], [e.trozos.en("matar") - 4, "alarma", 0.3]],
  uranio: [[e.uranio.en("uranio"), "toc", 0.35], [e.uranio.en("nunca"), "negacion", 0.35]],
  factura: [[0, "whoosh", 0.3], [e.factura.en("6") - 8, "papel", 0.45], [e.factura.en("6"), "caja_registradora", 0.35], [e.factura.en("mitad.") - 2, "golpe", 0.45]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
