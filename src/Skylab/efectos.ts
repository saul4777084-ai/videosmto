import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("77"), "golpe", 0.35], [e.gancho.en("caer.") - 30, "fuego", 0.35]],
  lanzamiento: [[0, "swoosh", 0.3], [e.lanzamiento.en("Skylab:"), "pop", 0.4], [e.lanzamiento.en("1973.") - 10, "subida", 0.45]],
  tripulaciones: [[e.tripulaciones.en("Tres"), "pop", 0.35], [e.tripulaciones.en("Tres") + 6, "pop", 0.35], [e.tripulaciones.en("Tres") + 12, "pop", 0.35], [e.tripulaciones.en("bajando"), "caida", 0.35]],
  sol: [[e.sol.en("Sol"), "magia", 0.35], [e.sol.en("atmosfera"), "viento", 0.35], [e.sol.en("salvarla.") - 4, "negacion", 0.35]],
  orbita: [[e.orbita.en("orbita"), "whoosh", 0.35], [e.orbita.en("mundo"), "alarma", 0.2]],
  reentrada: [[e.reentrada.en("julio") - 10, "fuego", 0.4], [e.reentrada.en("11"), "toc", 0.35]],
  australia: [[e.australia.en("romperse...") - 10, "fuego", 0.4], [e.australia.en("Australia,"), "explosion", 0.35], [e.australia.en("Esperance."), "pop", 0.35]],
  multa: [[e.multa.en("400") - 8, "papel", 0.45], [e.multa.en("basura."), "caja_registradora", 0.35]],
  periodico: [[0, "whoosh", 0.3], [e.periodico.en("10.000") - 8, "papel", 0.45], [e.periodico.en("10.000"), "moneda", 0.35]],
  chico: [[e.chico.en("Pacifico") - 20, "whoosh", 0.35], [e.chico.en("17"), "pop", 0.4], [e.chico.en("gano") + 4, "exito", 0.35]],
  radio: [[e.radio.en("radio") - 6, "pop", 0.35], [e.radio.en("2009"), "toc", 0.35], [e.radio.en("pago", 2), "golpe", 0.45]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
