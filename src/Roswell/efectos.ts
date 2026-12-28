import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("platillo") - 4, "magia", 0.4], [e.gancho.en("nego.") - 4, "negacion", 0.35]],
  rancho: [[0, "swoosh", 0.3], [e.rancho.en("rancho"), "pop", 0.35], [e.rancho.en("extranos.") - 18, "metal", 0.3], [e.rancho.en("extranos.") - 4, "cristal", 0.3]],
  anuncio: [[e.anuncio.en("prensa") - 6, "papel", 0.45], [e.anuncio.en("volador."), "camara", 0.35]],
  base: [[e.base.en("bombarderos") - 6, "whoosh", 0.4], [e.base.en("atomicos") - 4, "golpe", 0.4]],
  globo: [[8, "swoosh", 0.3], [e.globo.en("Texas") - 4, "pop", 0.35], [e.globo.en("meteorologico.") - 12, "brisa", 0.35], [e.globo.en("meteorologico.") + 6, "golpe", 0.4]],
  olvido: [[e.olvido.en("30") - 4, "reloj", 0.35]],
  vuelve: [[0, "whoosh", 0.3], [e.vuelve.en("1978,"), "toc", 0.35], [e.vuelve.en("mundo.") - 14, "magia", 0.4]],
  mogul: [[e.mogul.en("verdad:") - 4, "subida", 0.35], [e.mogul.en("Mogul.") - 4, "golpe", 0.45]],
  microfonos: [[e.microfonos.en("microfonos") - 4, "escaner", 0.35], [e.microfonos.en("Alamogordo.") - 8, "pop", 0.35]],
  area51: [[4, "whoosh", 0.35], [e.area51.en("Area") - 4, "golpe", 0.4], [e.area51.en("desierto"), "viento", 0.3]],
  negada: [[8, "golpe", 0.4], [e.negada.en("CIA") - 4, "tecla", 0.35], [e.negada.en("aviones") - 8, "whoosh", 0.4]],
  asalto: [[e.asalto.en("2019,"), "subida", 0.3], [e.asalto.en("millones"), "notificacion", 0.35], [e.asalto.en("150") - 10, "pasos", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
