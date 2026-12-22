import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("cayo") - 34, "fuego", 0.4], [e.gancho.en("cayo"), "explosion", 0.45], [e.gancho.en("dinosaurios.") - 6, "golpe", 0.35]],
  asteroide: [[e.asteroide.en("10") - 6, "pop", 0.35], [e.asteroide.en("Everest.") - 10, "subida", 0.35]],
  yucatan: [[0, "whoosh", 0.3], [e.yucatan.en("Yucatan,") - 4, "pop", 0.35], [e.yucatan.en("Mexico.") - 4, "ding", 0.35]],
  crater: [[e.crater.en("180") - 10, "tierra", 0.4], [e.crater.en("enterrado") - 4, "toc", 0.3]],
  energia: [[2, "explosion", 0.45], [e.energia.en("miles") - 10, "subida", 0.35]],
  olas: [[e.olas.en("olas") - 10, "olas", 0.5], [e.olas.en("kilometro") - 6, "salpicadura", 0.4]],
  polvo: [[e.polvo.en("polvo") - 10, "viento", 0.4], [e.polvo.en("Sol") - 4, "negacion", 0.3]],
  extincion: [[e.extincion.en("tres"), "golpe", 0.35], [e.extincion.en("tres") + 6, "golpe", 0.35], [e.extincion.en("tres") + 12, "golpe", 0.35]],
  petroleo: [[e.petroleo.en("1978,") - 4, "toc", 0.35], [e.petroleo.en("petroleo.") - 10, "metal", 0.35]],
  cenotes: [[e.cenotes.en("cenotes,") - 10, "gota", 0.35], [e.cenotes.en("mayas.") - 4, "magia", 0.3]],
  humanos: [[e.humanos.en("humanos") - 8, "magia", 0.35]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
