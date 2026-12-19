import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "olas", 0.35], [e.gancho.en("insumergible"), "golpe", 0.45], [e.gancho.en("hundio"), "chapuzon", 0.45]],
  belfast: [[e.belfast.en("Titanic"), "campana", 0.4], [e.belfast.en("Belfast"), "metal", 0.35], [e.belfast.en("269"), "swoosh", 0.35], [e.belfast.en("grande"), "exito", 0.35]],
  southampton: [[e.southampton.en("10"), "toc", 0.45], [e.southampton.en("Southampton"), "pop", 0.4], [e.southampton.en("2.200"), "pasos", 0.35]],
  escalas: [[e.escalas.en("Cherburgo"), "pop", 0.4], [e.escalas.en("Queenstown"), "pop", 0.4], [e.escalas.en("Irlanda"), "olas", 0.3]],
  rumbo: [[0, "whoosh", 0.35], [e.rumbo.en("York"), "pop", 0.4], [e.rumbo.en("velocidad"), "swoosh", 0.4]],
  avisos: [[e.avisos.en("avisos"), "tecla", 0.45], [e.avisos.en("avisos") + 7, "tecla", 0.4], [e.avisos.en("avisos") + 14, "tecla", 0.4], [e.avisos.en("icebergs"), "hielo_crujido", 0.4], [e.avisos.en("redujo"), "negacion", 0.4]],
  iceberg: [[e.iceberg.en("11"), "reloj", 0.4], [e.iceberg.en("iceberg") - 4, "campana", 0.45], [e.iceberg.en("iceberg"), "alarma", 0.35]],
  choque: [[e.choque.en("girar"), "whoosh", 0.35], [e.choque.en("rajo"), "metal", 0.5], [e.choque.en("rajo") + 2, "hielo_crujido", 0.45], [e.choque.en("casco"), "vertido", 0.35]],
  botes: [[e.botes.en("botes"), "madera", 0.4], [e.botes.en("mitad"), "negacion", 0.45]],
  hundimiento: [[e.hundimiento.en("2"), "reloj", 0.4], [e.hundimiento.en("partio"), "golpe", 0.5], [e.hundimiento.en("hundio"), "burbujas", 0.45]],
  frio: [[e.frio.en("grados"), "congelar", 0.4], [e.frio.en("1.500"), "caida", 0.4]],
  carpathia: [[e.carpathia.en("Carpathia"), "campana", 0.4], [e.carpathia.en("rescato"), "exito", 0.4], [e.carpathia.en("705"), "moneda", 0.3]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
