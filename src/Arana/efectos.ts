import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento de la animación) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "brisa", 0.3], [e.gancho.en("arana"), "swoosh", 0.35], [e.gancho.en("dentro") - 10, "magia", 0.45], [e.gancho.en("dentro"), "brillo", 0.4]],
  glandulas: [[0, "whoosh", 0.3], [e.glandulas.en("abdomen"), "burbuja", 0.4], [e.glandulas.en("siete"), "ding", 0.4]],
  liquido: [[0, "whoosh", 0.3], [e.liquido.en("hilo"), "negacion", 0.35], [e.liquido.en("liquido") - 3, "salpicadura", 0.45], [e.liquido.en("proteinas"), "burbujas", 0.4]],
  embudo: [[0, "arroyo", 0.3], [e.embudo.en("conducto"), "burbuja", 0.4], [e.embudo.en("embudo"), "vertido", 0.4]],
  fila: [[0, "whoosh", 0.3], [e.fila.en("agua"), "gota", 0.45], [e.fila.en("ordenan"), "clic", 0.4], [e.fila.en("fila"), "ding", 0.4]],
  hileras: [[0, "whoosh", 0.3], [e.hileras.en("hileras"), "brillo", 0.4], [e.hileras.en("grifos"), "gota", 0.4]],
  boquillas: [[0, "whoosh", 0.35], [e.boquillas.en("boquillas"), "magia", 0.4], [e.boquillas.en("diminutas"), "cristal", 0.35]],
  tirar: [[0, "whoosh", 0.3], [e.tirar.en("curioso"), "subida", 0.35], [e.tirar.en("endurece"), "metal", 0.4], [e.tirar.en("tira"), "swoosh", 0.4], [e.tirar.en("patas"), "golpe", 0.35]],
  fino: [[0, "whoosh", 0.3], [e.fino.en("pelo"), "toc", 0.45], [e.fino.en("fino"), "ding", 0.4]],
  acero: [[0, "brisa", 0.3], [e.acero.en("resistente"), "subida", 0.4], [e.acero.en("acero"), "metal", 0.5]],
  tipos: [[e.tipos.en("colgarse"), "clic", 0.4], [e.tipos.en("presas"), "clic", 0.4], [e.tipos.en("huevos"), "burbuja", 0.45]],
  recicla: [[e.recicla.en("estropea"), "cristal_roto", 0.35], [e.recicla.en("come"), "latido", 0.4], [e.recicla.en("reciclar"), "exito", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
