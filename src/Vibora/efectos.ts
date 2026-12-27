import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento de la animación) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "brisa", 0.3], [e.gancho.en("vibora"), "swoosh", 0.35], [e.gancho.en("dentro") - 10, "magia", 0.45], [e.gancho.en("dentro"), "brillo", 0.4]],
  glandulas: [[0, "whoosh", 0.3], [e.glandulas.en("glandulas"), "burbuja", 0.45], [e.glandulas.en("triangulo"), "ding", 0.4]],
  celulas: [[0, "whoosh", 0.35], [Math.min(e.celulas.en("celulas") - 2, 70), "salpicadura", 0.4], [e.celulas.en("proteinas"), "burbujas", 0.4], [e.celulas.en("toxicas"), "magia", 0.35]],
  acumula: [[0, "whoosh", 0.3], [e.acumula.en("acumula"), "vertido", 0.4], [e.acumula.en("listo"), "exito", 0.4]],
  plegados: [[0, "whoosh", 0.3], [e.plegados.en("plegados"), "clic", 0.4], [e.plegados.en("abrir"), "swoosh", 0.35], [e.plegados.en("giran"), "metal", 0.4]],
  hueco: [[0, "whoosh", 0.3], [e.hueco.en("hueco"), "cristal", 0.4], [e.hueco.en("jeringa"), "gota", 0.45]],
  morder: [[e.morder.en("morder") - 2, "whoosh", 0.5], [e.morder.en("morder") + 3, "golpe", 0.5], [e.morder.en("aprieta"), "latido", 0.45], [e.morder.en("conducto"), "arroyo", 0.35], [e.morder.en("colmillo"), "salpicadura", 0.45]],
  rapido: [[0, "reloj", 0.35], [6, "subida", 0.35], [36, "golpe", 0.5], [e.rapido.en("decima"), "alarma", 0.3]],
  presa: [[0, "latido", 0.45], [e.presa.en("veneno"), "burbujas", 0.4], [e.presa.en("rompe"), "cristal_roto", 0.4], [e.presa.en("tejidos"), "explosion", 0.3]],
  dosis: [[e.dosis.en("cuanto"), "subida", 0.35], [e.dosis.en("inyecta") + 6, "caida", 0.35], [e.dosis.en("nada"), "negacion", 0.45]],
  rellenar: [[0, "reloj", 0.35], [e.rellenar.en("dias"), "vertido", 0.35], [e.rellenar.en("semanas"), "campana", 0.4]],
  repuesto: [[e.repuesto.en("pierde"), "caida", 0.4], [e.repuesto.en("pierde") + 20, "toc", 0.45], [e.repuesto.en("repuesto"), "magia", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
