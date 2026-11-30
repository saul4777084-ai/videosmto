import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "viento", 0.4], [e.gancho.en("everest"), "golpe", 0.45], [e.gancho.en("sin"), "pop", 0.4], [e.gancho.en("oxigeno"), "negacion", 0.4]],
  aire: [[0, "viento", 0.25], [e.aire.en("8849"), "subida", 0.4], [e.aire.en("respiras"), "brisa", 0.35], [e.aire.en("tercio"), "golpe", 0.45]],
  muerte: [[0, "viento", 0.4], [e.muerte.en("8000"), "tic", 0.4], [e.muerte.en("muerte"), "latido", 0.5], [e.muerte.en("aguanta"), "golpe", 0.4]],
  sangre: [[e.sangre.en("oxigeno"), "clic", 0.4], [e.sangre.en("98"), "ding", 0.35], [e.sangre.en("70"), "alarma", 0.35], [e.sangre.en("corazon"), "latido", 0.55]],
  espesa: [[e.espesa.en("globulos"), "burbujas", 0.35], [e.espesa.en("espesa"), "vertido", 0.35], [e.espesa.en("jarabe"), "caida", 0.35], [e.espesa.en("trombos"), "golpe", 0.5]],
  cerebro: [[e.cerebro.en("hincha"), "subida", 0.35], [e.cerebro.en("cabeza"), "latido", 0.45], [e.cerebro.en("mareas"), "magia", 0.35], [e.cerebro.en("borracho"), "boing", 0.35]],
  pulmones: [[e.pulmones.en("pulmones"), "brisa", 0.35], [e.pulmones.en("encharcan"), "vertido", 0.4], [e.pulmones.en("burbujas"), "burbujas", 0.5]],
  hambre: [[e.hambre.en("hambre"), "negacion", 0.35], [e.hambre.en("fatal"), "pop", 0.4], [e.hambre.en("hierve"), "burbujas", 0.4], [e.hambre.en("70"), "ding", 0.4]],
  messner: [[0, "viento", 0.3], [e.messner.en("1978"), "proyector", 0.4], [e.messner.en("messner"), "camara", 0.35], [e.messner.en("cima"), "exito", 0.45], [e.messner.en("imposible"), "golpe", 0.5]],
  solo: [[0, "viento", 0.45], [e.solo.en("dos"), "whoosh", 0.35], [e.solo.en("solo"), "campana", 0.4]],
  sherpas: [[e.sherpas.en("sherpas"), "campana", 0.35], [e.sherpas.en("miles"), "reloj", 0.35], [e.sherpas.en("oxigeno"), "exito", 0.45]],
  mito1: [[e.mito1.en("mito"), "golpe", 0.45], [e.mito1.en("forma"), "pop", 0.4], [e.mito1.en("falso"), "error", 0.45], [e.mito1.en("atletas"), "negacion", 0.35]],
  mito2: [[e.mito2.en("mito"), "golpe", 0.45], [e.mito2.en("tiron"), "whoosh", 0.35], [e.mito2.en("falso"), "error", 0.45], [e.mito2.en("suben"), "subida", 0.35], [e.mito2.en("semanas"), "exito", 0.4]],
  bajar: [[e.bajar.en("marea"), "latido", 0.4], [e.bajar.en("remedio"), "ding", 0.4], [e.bajar.en("bajar"), "caida", 0.45], [e.bajar.en("bajar") + 6, "exito", 0.45]],
  final: [[0, "viento", 0.3], [e.final.en("200"), "golpe", 0.4], [e.final.en("haces"), "golpe", 0.4], [e.final.en("a", 2), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
