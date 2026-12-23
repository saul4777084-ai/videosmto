import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [
    [0, "whoosh", 0.3],
    [e.gancho.en("desintegro") - 4, "explosion", 0.4],
    [e.gancho.en("Texas."), "golpe", 0.35],
  ],
  despegue: [
    [e.despegue.en("despegar") - 6, "fuego", 0.45],
    [e.despegue.en("16") - 4, "pop", 0.3],
  ],
  espuma: [
    [e.espuma.en("golpeo") - 2, "golpe", 0.45],
    [e.espuma.en("agujero.") - 4, "alarma", 0.25],
  ],
  nasa: [
    [e.nasa.en("video,") - 6, "tecla", 0.35],
    [e.nasa.en("grave.") - 2, "toc", 0.4],
  ],
  reentrada: [
    [e.reentrada.en("atmosfera") - 10, "fuego", 0.4],
    [e.reentrada.en("27.000") - 4, "subida", 0.3],
  ],
  california: [
    [e.california.en("California,") - 4, "pop", 0.3],
    [e.california.en("trozos") - 4, "puff", 0.35],
  ],
  calor: [
    [e.calor.en("agujero") - 6, "fuego", 0.4],
    [e.calor.en("derritio") - 4, "latido", 0.35],
  ],
  ruta: [
    [e.ruta.en("Nevada,") - 2, "pop", 0.3],
    [e.ruta.en("Utah,") - 2, "pop", 0.3],
    [e.ruta.en("Arizona") - 2, "pop", 0.3],
    [e.ruta.en("Nuevo") - 2, "pop", 0.3],
  ],
  texas: [
    [e.texas.en("rompio") - 2, "explosion", 0.45],
    [e.texas.en("Murieron") - 4, "golpe", 0.3],
  ],
  aterrizar: [
    [0, "whoosh", 0.3],
    [e.aterrizar.en("16") - 4, "reloj", 0.35],
  ],
  busqueda: [
    [e.busqueda.en("25.000") - 4, "pop", 0.3],
    [e.busqueda.en("84.000") - 4, "subida", 0.3],
  ],
  gusanos: [
    [e.gusanos.en("increible:") - 4, "magia", 0.35],
    [e.gusanos.en("vivos.") - 4, "ding", 0.35],
  ],
  final: [
    [0, "whoosh", 0.3],
    [e.final.en("Comenta."), "tecla", 0.4],
    [e.final.en("Comenta.") + 8, "notificacion", 0.4],
  ],
};
