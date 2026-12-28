import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("150") - 4, "lapiz", 0.35], [e.gancho.en("enfrentaran?") - 6, "golpe", 0.45]],
  historia: [[0, "swoosh", 0.3], [e.historia.en("primera") - 4, "reloj", 0.3]],
  cochinos: [[e.cochinos.en("1961,") - 4, "toc", 0.35], [e.cochinos.en("desembarcaron") - 6, "olas", 0.35], [e.cochinos.en("derrotados") - 4, "golpe", 0.45]],
  misiles: [[e.misiles.en("misiles") - 6, "subida", 0.35], [e.misiles.en("Washington.") - 6, "alarma", 0.3]],
  crisis: [[e.crisis.en("13") - 4, "reloj", 0.35], [e.crisis.en("nuclear.") - 6, "latido", 0.45]],
  poblacion: [[0, "whoosh", 0.3], [e.poblacion.en("330") - 4, "pop", 0.35], [e.poblacion.en("10") - 4, "pop", 0.35]],
  fuerzas: [[e.fuerzas.en("1,3") - 4, "subida", 0.3], [e.fuerzas.en("11") - 4, "metal", 0.35], [e.fuerzas.en("50.000") - 4, "pop", 0.35], [e.fuerzas.en("ningun") - 4, "negacion", 0.35]],
  guantanamo: [[0, "whoosh", 0.35], [e.guantanamo.en("Guantanamo") - 4, "golpe", 0.4], [e.guantanamo.en("1903.") - 4, "toc", 0.35]],
  cielo: [[e.cielo.en("cielo") - 10, "whoosh", 0.4], [e.cielo.en("mar") - 6, "olas", 0.35]],
  guerrilla: [[0, "swoosh", 0.3], [e.guerrilla.en("milicianos") - 4, "pasos", 0.4], [e.guerrilla.en("Sierra") - 4, "viento", 0.3]],
  mariel: [[0, "whoosh", 0.3], [e.mariel.en("barco") - 6, "olas", 0.4], [e.mariel.en("125.000") - 4, "pop", 0.35]],
  costo: [[e.costo.en("gigantesca,") - 4, "golpe", 0.35], [e.costo.en("vidas") - 4, "latido", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta.") - 4, "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
