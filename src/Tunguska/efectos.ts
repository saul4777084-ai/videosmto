import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [
    [0, "whoosh", 0.3],
    [e.gancho.en("exploto") - 30, "fuego", 0.4],
    [e.gancho.en("exploto"), "explosion", 0.45],
    [e.gancho.en("Hiroshima.") - 4, "golpe", 0.35],
  ],
  lugar: [
    [0, "whoosh", 0.3],
    [e.lugar.en("Tunguska,") - 4, "pop", 0.3],
    [e.lugar.en("bosque") - 4, "viento", 0.3],
  ],
  roca: [
    [e.roca.en("roca") - 6, "fuego", 0.35],
    [e.roca.en("estallo") - 2, "explosion", 0.45],
  ],
  arboles: [
    [e.arboles.en("tumbo") - 4, "tierra", 0.45],
    [e.arboles.en("80") - 4, "subida", 0.3],
  ],
  area: [
    [e.area.en("2.150") - 6, "pop", 0.35],
    [e.area.en("Ciudad") - 8, "whoosh", 0.3],
    [e.area.en("Mexico.") - 4, "ding", 0.35],
  ],
  vanavara: [
    [e.vanavara.en("Vanavara,") - 4, "pop", 0.3],
    [e.vanavara.en("salio") - 2, "golpe", 0.4],
    [e.vanavara.en("camisa") - 6, "fuego", 0.35],
  ],
  onda: [
    [e.onda.en("onda") - 6, "viento", 0.4],
    [e.onda.en("Inglaterra,") - 4, "ding", 0.3],
  ],
  noches: [
    [e.noches.en("brillo") - 6, "magia", 0.35],
    [e.noches.en("periodico") - 4, "papel", 0.35],
  ],
  expedicion: [
    [e.expedicion.en("expedicion") - 4, "pasos", 0.35],
    [e.expedicion.en("19") - 4, "pop", 0.3],
  ],
  crater: [
    [e.crater.en("crater.") - 4, "negacion", 0.35],
    [e.crater.en("centro,") - 4, "latido", 0.3],
  ],
  ciudad: [
    [e.ciudad.en("ciudad,") - 6, "explosion", 0.4],
    [e.ciudad.en("mapa.") - 4, "golpe", 0.35],
  ],
  final: [
    [0, "whoosh", 0.3],
    [e.final.en("Comenta."), "tecla", 0.4],
    [e.final.en("Comenta.") + 8, "notificacion", 0.4],
  ],
};
