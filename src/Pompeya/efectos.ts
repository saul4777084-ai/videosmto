import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("ciudad"), "golpe", 0.4], [e.gancho.en("cenizas"), "viento", 0.4]],
  golfo: [[e.golfo.en("Pompeya"), "pop", 0.4], [e.golfo.en("Napoles"), "pop", 0.4], [e.golfo.en("10"), "swoosh", 0.35], [e.golfo.en("Vesubio"), "toc", 0.45]],
  ciudad: [[e.ciudad.en("11.000"), "pasos", 0.35], [e.ciudad.en("termas"), "pop", 0.4], [e.ciudad.en("panaderias"), "pop", 0.4], [e.ciudad.en("teatros"), "pop", 0.4], [e.ciudad.en("anfiteatro"), "pop", 0.4]],
  vinedos: [[e.vinedos.en("volcan"), "tic", 0.4], [e.vinedos.en("vinedos"), "brisa", 0.35]],
  erupcion: [[e.erupcion.en("desperto"), "trueno", 0.4], [e.erupcion.en("explosion"), "explosion", 0.55], [e.erupcion.en("gigantesca"), "fuego", 0.35]],
  columna: [[e.columna.en("columna"), "viento", 0.4], [e.columna.en("30"), "subida", 0.4]],
  pomez: [[e.pomez.en("piedra"), "lluvia", 0.4], [e.pomez.en("techos"), "madera", 0.4], [e.pomez.en("hundieron"), "golpe", 0.5]],
  nube: [[e.nube.en("nube"), "fuego", 0.45], [e.nube.en("bajo"), "tormenta", 0.35], [e.nube.en("100"), "whoosh", 0.4]],
  sepultada: [[e.sepultada.en("6"), "caida", 0.4], [e.sepultada.en("Herculano"), "caida", 0.45]],
  plinio: [[e.plinio.en("Plinio"), "campana", 0.35], [e.plinio.en("escrito"), "papel", 0.45]],
  olvido: [[e.olvido.en("olvidada"), "brisa", 0.35], [e.olvido.en("1.600"), "reloj", 0.4]],
  yeso: [[e.yeso.en("huecos"), "toc", 0.4], [e.yeso.en("yeso"), "vertido", 0.45], [e.yeso.en("yeso") + 24, "magia", 0.35]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
