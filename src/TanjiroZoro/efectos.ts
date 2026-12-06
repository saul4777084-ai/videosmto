import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "metal", 0.45], [e.gancho.en("zoro"), "swoosh", 0.4], [e.gancho.en("espadachin"), "metal", 0.3], [e.gancho.en("quien"), "golpe", 0.5]],
  tanjiro: [[0, "whoosh", 0.3], [e.tanjiro.en("agua"), "olas", 0.4], [e.tanjiro.en("olfato"), "magia", 0.3], [e.tanjiro.en("debiles"), "tic", 0.4]],
  zoro: [[0, "whoosh", 0.3], [e.zoro.en("tres"), "metal", 0.4], [e.zoro.en("tres") + 6, "metal", 0.35], [e.zoro.en("tres") + 12, "metal", 0.35], [e.zoro.en("mundo"), "campana", 0.3]],
  tres: [[e.tres.en("tres"), "pop", 0.45], [e.tres.en("tres") + 6, "pop", 0.45], [e.tres.en("tres") + 12, "pop", 0.45], [e.tres.en("problemas"), "golpe", 0.4]],
  fuerza: [[0, "golpe", 0.45], [e.fuerza.en("roca"), "golpe", 0.5], [e.fuerza.en("acero"), "swoosh", 0.45], [e.fuerza.en("papel"), "papel", 0.5]],
  espadas: [[0, "golpe", 0.45], [e.espadas.en("santoryu"), "metal", 0.4], [e.espadas.en("ataca"), "swoosh", 0.45], [e.espadas.en("ataca") + 6, "swoosh", 0.4], [e.espadas.en("ataca") + 12, "swoosh", 0.4], [e.espadas.en("boca"), "pop", 0.4]],
  herrero: [[e.herrero.en("rompe"), "cristal_roto", 0.45], [e.herrero.en("herrero"), "pasos", 0.45], [e.herrero.en("cuchillo"), "metal", 0.45]],
  haki: [[0, "golpe", 0.45], [e.haki.en("endurece"), "rayo", 0.35], [e.haki.en("partirse"), "cristal_roto", 0.5]],
  carta: [[e.carta.en("fuego"), "fuego", 0.5], [e.carta.en("transparente"), "magia", 0.4], [e.carta.en("musculos"), "latido", 0.45]],
  kaido: [[0, "trueno", 0.4], [e.kaido.en("cicatriz"), "swoosh", 0.5], [e.kaido.en("cicatriz") + 4, "golpe", 0.5], [e.kaido.en("herir"), "latido", 0.4]],
  veredicto: [[0, "campana", 0.45], [e.veredicto.en("zoro"), "exito", 0.45], [e.veredicto.en("demonios"), "toc", 0.35], [e.veredicto.en("mundo"), "brillo", 0.4]],
  final: [[0, "olas", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("pierde"), "boing", 0.35], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
