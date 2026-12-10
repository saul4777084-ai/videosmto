import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
const rafaga = (desde: number, n: number, cada: number, efecto: Golpe[1], vol: number): Golpe[] => Array.from({ length: n }, (_, i) => [desde + i * cada, efecto, vol]);
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "error", 0.4], [8, "pop", 0.3], [16, "pop", 0.3], [24, "pop", 0.3], [32, "pop", 0.3], [40, "pop", 0.3], [e.gancho.en("leyenda"), "moneda", 0.4], [e.gancho.en("nunca"), "negacion", 0.4]],
  invaders: [[e.invaders.en("space"), "tecla", 0.35], ...rafaga(0, 8, 22, "tic", 0.25), [e.invaders.en("lenta"), "alarma", 0.2], [e.invaders.en("marcianos"), "reloj", 0.3]],
  rapido: [...rafaga(0, 12, 12, "pop", 0.25), [e.rapido.en("rapido"), "subida", 0.35], [e.rapido.en("dejo"), "golpe", 0.4], [e.rapido.en("reto"), "exito", 0.4]],
  golpes: [[e.golpes.en("street"), "golpe", 0.4], [e.golpes.en("fallo"), "error", 0.3], ...rafaga(e.golpes.en("encadenar"), 8, 10, "toc", 0.4), [e.golpes.en("defenderse"), "alarma", 0.2]],
  combos: [...rafaga(0, 6, 10, "toc", 0.35), [e.combos.en("dificil"), "negacion", 0.3], [e.combos.en("combos"), "explosion", 0.35], [e.combos.en("combos") + 4, "exito", 0.4]],
  gta: [[e.gta.en("gta"), "whoosh", 0.35], [e.gta.en("policia"), "alarma", 0.3], [e.gta.en("embistiera"), "metal", 0.45], [e.gta.en("embistiera") + 10, "metal", 0.4], [e.gta.en("loca"), "metal", 0.4]],
  persecucion: [[0, "alarma", 0.2], [e.persecucion.en("divertido"), "moneda", 0.35], [e.persecucion.en("dejaron"), "golpe", 0.4], [e.persecucion.en("persecuciones"), "whoosh", 0.4], [e.persecucion.en("saga"), "exito", 0.4]],
  cerdo: [[e.cerdo.en("minecraft"), "madera", 0.4], [e.cerdo.en("cerdo"), "pop", 0.45], [e.cerdo.en("cambio"), "error", 0.4], [e.cerdo.en("largo"), "boing", 0.35]],
  creeper: [[0, "subida", 0.3], [e.creeper.en("alto"), "boing", 0.4], [e.creeper.en("raro"), "pop", 0.35], [e.creeper.en("verde"), "magia", 0.4], [e.creeper.en("creeper"), "explosion", 0.35]],
  plaga: [[e.plaga.en("world"), "campana", 0.35], [e.plaga.en("hechizo"), "magia", 0.4], [e.plaga.en("escapo"), "latido", 0.4], [e.plaga.en("miles"), "alarma", 0.25]],
  ciencia: [[0, "tecla", 0.3], [e.ciencia.en("epidemia"), "latido", 0.4], [e.ciencia.en("estudiaron"), "papel", 0.4], [e.ciencia.en("cientificos"), "ding", 0.4]],
  gandhi: [[e.gandhi.en("gandhi"), "proyector", 0.35], [e.gandhi.en("bombas"), "tic", 0.4], [e.gandhi.en("nucleares"), "explosion", 0.45], [e.gandhi.en("civilization"), "golpe", 0.35], [e.gandhi.en("nunca"), "negacion", 0.45], [e.gandhi.en("existio"), "golpe", 0.45]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
