import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "fuego", 0.35], [e.gancho.en("Luna") - 8, "brillo", 0.35], [e.gancho.en("SS") - 8, "golpe", 0.45]],
  peenemunde: [[0, "swoosh", 0.3], [e.peenemunde.en("Wernher") - 4, "pop", 0.35], [e.peenemunde.en("V-2") - 8, "metal", 0.35], [e.peenemunde.en("Peenemunde,") - 4, "toc", 0.35]],
  espacio: [[4, "subida", 0.45], [8, "fuego", 0.35], [e.espacio.en("espacio.") - 4, "exito", 0.35]],
  londres: [[e.londres.en("arma:") - 4, "alarma", 0.25], [e.londres.en("Londres,") + 2, "explosion", 0.35], [e.londres.en("Amberes") + 6, "explosion", 0.3], [e.londres.en("Amberes") + 18, "explosion", 0.3], [e.londres.en("Amberes") + 30, "explosion", 0.3]],
  tunel: [[0, "whoosh", 0.3], [e.tunel.en("tuneles") - 4, "metal", 0.35], [e.tunel.en("prisioneros") - 4, "pasos", 0.35]],
  muertos: [[e.muertos.en("murieron") - 10, "subida", 0.3], [e.muertos.en("12.000") - 4, "golpe", 0.45], [e.muertos.en("victimas") - 10, "toc", 0.35]],
  rendicion: [[0, "whoosh", 0.3], [e.rendicion.en("mayo") - 6, "toc", 0.35], [e.rendicion.en("entregaron") - 4, "brisa", 0.35]],
  paperclip: [[0, "whoosh", 0.35], [e.paperclip.en("Paperclip,") - 4, "metal", 0.4], [e.paperclip.en("secreto"), "whoosh", 0.3], [e.paperclip.en("1.600") - 4, "golpe", 0.4]],
  borrar: [[0, "papel", 0.45], [e.borrar.en("borraron"), "lapiz", 0.4], [e.borrar.en("expedientes") + 4, "golpe", 0.45]],
  sovieticos: [[0, "whoosh", 0.3], [e.sovieticos.en("noche") - 10, "tren", 0.35], [e.sovieticos.en("2.000") - 4, "golpe", 0.4]],
  huntsville: [[0, "whoosh", 0.35], [e.huntsville.en("Huntsville,") - 4, "pop", 0.35], [e.huntsville.en("Saturno") - 10, "metal", 0.35]],
  luna: [[0, "swoosh", 0.3], [e.luna.en("despego") - 4, "fuego", 0.45], [e.luna.en("despego"), "subida", 0.45], [e.luna.en("Luna.") - 10, "exito", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
