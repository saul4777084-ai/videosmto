import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("Cuba:") - 4, "metal", 0.35], [e.gancho.en("embargo?") - 6, "golpe", 0.45]],
  ataque: [[0, "whoosh", 0.35], [e.ataque.en("bombardeo") - 14, "whoosh", 0.45], [e.ataque.en("bombardeo") - 2, "explosion", 0.4], [e.ataque.en("Habana.") - 6, "golpe", 0.4]],
  reacciones: [[e.reacciones.en("Trump") - 4, "pop", 0.35], [e.reacciones.en("Diaz-Canel") - 4, "pop", 0.35]],
  embargo: [[0, "swoosh", 0.3], [e.embargo.en("embargo") - 4, "metal", 0.4], [e.embargo.en("60") - 4, "reloj", 0.35]],
  onu: [[0, "whoosh", 0.3], [e.onu.en("187") - 4, "pop", 0.35], [e.onu.en("2") - 4, "negacion", 0.35]],
  ley: [[e.ley.en("1996,") - 6, "papel", 0.45], [e.ley.en("Castro") - 4, "lapiz", 0.35], [e.ley.en("libres.") - 4, "lapiz", 0.35]],
  apagon: [[e.apagon.en("crisis") - 4, "golpe", 0.35], [e.apagon.en("luz.") - 8, "error", 0.4]],
  exodo: [[0, "whoosh", 0.3], [e.exodo.en("3") - 4, "pasos", 0.35], [e.exodo.en("millon") - 4, "pop", 0.4]],
  vuelos: [[e.vuelos.en("cielo:") - 8, "whoosh", 0.45], [e.vuelos.en("hora") - 4, "ding", 0.35]],
  turismo: [[0, "swoosh", 0.3], [e.turismo.en("11") - 4, "moneda", 0.35], [e.turismo.en("2") - 4, "pop", 0.35]],
  exiliados: [[0, "whoosh", 0.3], [e.exiliados.en("millon") - 4, "pop", 0.35], [e.exiliados.en("volver.") - 6, "brillo", 0.35]],
  propiedades: [[e.propiedades.en("problema:") - 4, "golpe", 0.4], [e.propiedades.en("6.000") - 4, "papel", 0.4]],
  transicion: [[e.transicion.en("facil:") - 4, "trueno", 0.3], [e.transicion.en("inestabilidad.") - 6, "latido", 0.4]],
  caribe: [[0, "whoosh", 0.3], [e.caribe.en("150") - 4, "lapiz", 0.35], [e.caribe.en("Caribe.") - 6, "brillo", 0.35]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta.") - 4, "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
