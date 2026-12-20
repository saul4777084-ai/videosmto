import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("10000"), "moneda", 0.4], [e.gancho.en("todo"), "golpe", 0.35]],
  despegue: [[0, "explosion", 0.3], [e.despegue.en("2021"), "pop", 0.3], [e.despegue.en("guayana"), "whoosh", 0.3]],
  origami: [[e.origami.en("plegado"), "papel", 0.4], [e.origami.en("origami"), "magia", 0.35]],
  despliegue: [[e.despliegue.en("desplego"), "whoosh", 0.35], [e.despliegue.en("344"), "tecla", 0.35], [e.despliegue.en("fallar"), "ding", 0.35]],
  espejo: [[e.espejo.en("espejo"), "brillo", 0.4], [e.espejo.en("18"), "pop", 0.35], [e.espejo.en("oro"), "magia", 0.4]],
  parasol: [[e.parasol.en("parasol"), "whoosh", 0.35], [e.parasol.en("cinco"), "pop", 0.3], [e.parasol.en("tenis"), "ding", 0.35]],
  temperatura: [[e.temperatura.en("80"), "fuego", 0.35], [e.temperatura.en("233"), "congelar", 0.35]],
  l2: [[0, "whoosh", 0.3], [e.l2.en("millon"), "pop", 0.3], [e.l2.en("luna"), "ding", 0.35]],
  infrarrojo: [[e.infrarrojo.en("infrarroja"), "magia", 0.35], [e.infrarrojo.en("galaxias"), "brillo", 0.35]],
  primera: [[e.primera.en("foto"), "camara", 0.45], [e.primera.en("arena"), "pop", 0.35], [e.primera.en("miles"), "magia", 0.4]],
  antiguas: [[e.antiguas.en("13000"), "golpe", 0.35], [e.antiguas.en("bang"), "explosion", 0.35]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
