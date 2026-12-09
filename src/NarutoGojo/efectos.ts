import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "golpe", 0.45], [e.gancho.en("gojo"), "swoosh", 0.4], [e.gancho.en("hechicero"), "magia", 0.3], [e.gancho.en("quien"), "golpe", 0.5]],
  naruto: [[0, "whoosh", 0.3], [e.naruto.en("zorro"), "fuego", 0.4], [e.naruto.en("clones"), "puff", 0.45], [e.naruto.en("clones") + 5, "puff", 0.4], [e.naruto.en("clones") + 10, "puff", 0.4]],
  gojo: [[0, "whoosh", 0.3], [e.gojo.en("seis"), "magia", 0.4], [e.gojo.en("infinito"), "brillo", 0.35], [e.gojo.en("fuerte"), "campana", 0.3]],
  tres: [[e.tres.en("tres"), "pop", 0.45], [e.tres.en("tres") + 6, "pop", 0.45], [e.tres.en("tres") + 12, "pop", 0.45], [e.tres.en("problemas"), "golpe", 0.4]],
  infinito: [[0, "golpe", 0.45], [e.infinito.en("golpe"), "swoosh", 0.45], [e.infinito.en("frena"), "magia", 0.35], [e.infinito.en("nunca"), "latido", 0.4]],
  vacio: [[0, "golpe", 0.45], [e.vacio.en("dominio"), "magia", 0.45], [e.vacio.en("informacion"), "tic", 0.35], [e.vacio.en("paralizado"), "latido", 0.45]],
  academia: [[e.academia.en("suspendio"), "boing", 0.4], [e.academia.en("clones"), "pop", 0.35], [e.academia.en("miles"), "puff", 0.45], [e.academia.en("miles") + 5, "puff", 0.4], [e.academia.en("miles") + 10, "puff", 0.4]],
  purpura: [[0, "golpe", 0.45], [e.purpura.en("azul"), "magia", 0.4], [e.purpura.en("rojo"), "fuego", 0.4], [e.purpura.en("borra"), "explosion", 0.45]],
  carta: [[e.carta.en("barion"), "fuego", 0.5], [e.carta.en("vida"), "latido", 0.45], [e.carta.en("tocarlo"), "golpe", 0.45]],
  seisojos: [[0, "magia", 0.35], [e.seisojos.en("energia"), "brillo", 0.35], [e.seisojos.en("verdad"), "tic", 0.45], [e.seisojos.en("clones"), "pop", 0.4]],
  veredicto: [[0, "campana", 0.45], [e.veredicto.en("gojo"), "exito", 0.45], [e.veredicto.en("fuerte"), "toc", 0.35], [e.veredicto.en("tocar"), "brillo", 0.4]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("hablando"), "boing", 0.35], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
