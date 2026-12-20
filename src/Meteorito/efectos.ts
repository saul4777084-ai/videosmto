import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("exploto") - 30, "fuego", 0.4], [e.gancho.en("exploto"), "explosion", 0.4], [e.gancho.en("venir.") - 6, "golpe", 0.35]],
  datos: [[e.datos.en("20") - 4, "pop", 0.35], [e.datos.en("12.000") - 4, "pop", 0.35], [e.datos.en("69.000") - 6, "fuego", 0.4]],
  trayectoria: [[e.trayectoria.en("Urales") - 6, "fuego", 0.4], [e.trayectoria.en("30"), "explosion", 0.45], [e.trayectoria.en("Cheliabinsk.") - 6, "pop", 0.3]],
  sol: [[2, "rayo", 0.35], [e.sol.en("Sol.") - 8, "brillo", 0.4]],
  hiroshima: [[e.hiroshima.en("30") - 8, "subida", 0.4], [e.hiroshima.en("Hiroshima."), "explosion", 0.35]],
  ventana: [[e.ventana.en("ventana") - 10, "madera", 0.35], [e.ventana.en("destello."), "brillo", 0.35]],
  onda: [[e.onda.en("minutos"), "reloj", 0.35], [e.onda.en("onda") - 10, "trueno", 0.5]],
  danos: [[2, "cristal_roto", 0.5], [e.danos.en("7.000") - 6, "subida", 0.35], [e.danos.en("1.500") - 6, "alarma", 0.2]],
  lago: [[e.lago.en("Chebarkul,") - 4, "chapuzon", 0.4], [e.lago.en("ocho") - 4, "burbujas", 0.35], [e.lago.en("media") - 6, "golpe", 0.35]],
  asteroide: [[e.asteroide.en("asteroide,") - 20, "whoosh", 0.4], [e.asteroide.en("asteroide,"), "magia", 0.35], [e.asteroide.en("nada") - 4, "negacion", 0.35]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
