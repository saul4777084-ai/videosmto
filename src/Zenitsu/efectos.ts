import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "trueno", 0.45], [e.gancho.en("kizaru"), "brillo", 0.4], [e.gancho.en("trueno"), "rayo", 0.35], [e.gancho.en("quien"), "golpe", 0.5]],
  zenitsu: [[0, "whoosh", 0.3], [e.zenitsu.en("trueno"), "trueno", 0.4], [e.zenitsu.en("cruza"), "rayo", 0.5], [e.zenitsu.en("parpadeo"), "swoosh", 0.45]],
  kizaru: [[0, "whoosh", 0.3], [e.kizaru.en("almirante"), "campana", 0.3], [e.kizaru.en("pika"), "magia", 0.4], [e.kizaru.en("luz"), "brillo", 0.5]],
  tres: [[e.tres.en("tres"), "pop", 0.45], [e.tres.en("tres") + 6, "pop", 0.45], [e.tres.en("tres") + 12, "pop", 0.45], [e.tres.en("problemas"), "golpe", 0.4]],
  velocidad: [[0, "golpe", 0.45], [e.velocidad.en("rayo"), "rayo", 0.4], [e.velocidad.en("luz"), "whoosh", 0.5], [e.velocidad.en("universo"), "ding", 0.4]],
  patada: [[e.patada.en("primero"), "swoosh", 0.45], [e.patada.en("patada"), "whoosh", 0.45], [e.patada.en("meteorito") - 8, "subida", 0.3], [e.patada.en("meteorito"), "explosion", 0.55]],
  cortar: [[0, "golpe", 0.45], [e.cortar.en("cortarlo"), "swoosh", 0.5], [e.cortar.en("logia"), "magia", 0.35], [e.cortar.en("atraviesan"), "swoosh", 0.45], [e.cortar.en("humo"), "puff", 0.4]],
  haki: [[e.haki.en("haki"), "golpe", 0.45], [e.haki.en("no"), "error", 0.45]],
  aguantar: [[0, "golpe", 0.45], [e.aguantar.en("piernas"), "cristal_roto", 0.35], [e.aguantar.en("bombardearlo"), "rayo", 0.35], [e.aguantar.en("bombardearlo") + 10, "explosion", 0.3], [e.aguantar.en("lejos"), "explosion", 0.3], [e.aguantar.en("cansarse"), "caida", 0.35]],
  carta: [[e.carta.en("septimo"), "trueno", 0.45], [e.carta.en("llameante"), "fuego", 0.5], [e.carta.en("invento"), "brillo", 0.35], [e.carta.en("atraviesa"), "swoosh", 0.45], [e.carta.en("luz"), "error", 0.4]],
  veredicto: [[0, "campana", 0.45], [e.veredicto.en("kizaru"), "exito", 0.45], [e.veredicto.en("demonios"), "toc", 0.35], [e.veredicto.en("luz"), "brillo", 0.4]],
  final: [[0, "brisa", 0.3], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("dormido"), "magia", 0.3], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
