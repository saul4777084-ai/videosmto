import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "viento", 0.35], [e.gancho.en("Polo"), "whoosh", 0.35], [e.gancho.en("pinguino"), "negacion", 0.45], [e.gancho.en("Por"), "boing", 0.3]],
  especies: [[e.especies.en("18"), "ding", 0.4], [e.especies.en("Antartida"), "pop", 0.4], [e.especies.en("Sudamerica"), "pop", 0.4], [e.especies.en("Africa"), "pop", 0.4], [e.especies.en("Australia"), "pop", 0.4], [e.especies.en("Zelanda"), "pop", 0.4]],
  fosiles: [[0, "whoosh", 0.3], [e.fosiles.en("fosiles"), "toc", 0.45], [e.fosiles.en("60"), "campana", 0.4], [e.fosiles.en("Zelanda"), "pop", 0.4]],
  corrientes: [[e.corrientes.en("repartieron"), "swoosh", 0.4], [e.corrientes.en("corrientes"), "arroyo", 0.3], [e.corrientes.en("fria"), "congelar", 0.35], [e.corrientes.en("peces"), "burbujas", 0.35]],
  humboldt: [[0, "whoosh", 0.3], [e.humboldt.en("Humboldt"), "olas", 0.35], [e.humboldt.en("Chile"), "pop", 0.35], [e.humboldt.en("Peru"), "pop", 0.35], [e.humboldt.en("Galapagos"), "camara", 0.45], [e.humboldt.en("ecuador"), "ding", 0.35]],
  barrera: [[e.barrera.en("calida"), "fuego", 0.3], [e.barrera.en("comida"), "negacion", 0.4], [e.barrera.en("barrera"), "golpe", 0.5]],
  alca: [[0, "whoosh", 0.3], [e.alca.en("alca"), "olas", 0.3], [e.alca.en("gigante"), "magia", 0.35], [e.alca.en("pinguino"), "exito", 0.4]],
  islandia: [[e.islandia.en("exterminaron"), "golpe", 0.45], [e.islandia.en("Islandia"), "pop", 0.4], [e.islandia.en("1844"), "campana", 0.45]],
  artico: [[0, "viento", 0.35], [e.artico.en("osos"), "pop", 0.4], [e.artico.en("zorros"), "pop", 0.4], [e.artico.en("lobos"), "pop", 0.4], [e.artico.en("vuela"), "alarma", 0.3]],
  noruega: [[0, "whoosh", 0.3], [e.noruega.en("1936"), "reloj", 0.4], [e.noruega.en("9"), "pasos", 0.4], [e.noruega.en("Noruega"), "pop", 0.4], [e.noruega.en("desaparecieron"), "puff", 0.5]],
  polos: [[0, "whoosh", 0.3], [e.polos.en("nunca"), "negacion", 0.4], [e.polos.en("polos"), "swoosh", 0.4], [e.polos.en("opuestos"), "exito", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
