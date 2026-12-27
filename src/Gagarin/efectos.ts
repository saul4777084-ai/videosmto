import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [10, "subida", 0.35], [e.gancho.en("espacio.") - 4, "magia", 0.35]],
  yuri: [[0, "swoosh", 0.3], [e.yuri.en("Gagarin,") - 4, "pop", 0.4], [e.yuri.en("Baikonur,"), "ding", 0.35]],
  vamonos: [[e.vamonos.en("¡Vamonos!") - 4, "subida", 0.5], [e.vamonos.en("¡Vamonos!") + 4, "fuego", 0.35]],
  vostok: [[e.vostok.en("Vostok") - 6, "whoosh", 0.35], [e.vostok.en("300") - 4, "subida", 0.35]],
  vuelta: [[0, "whoosh", 0.3], [e.vuelta.en("27.000") - 4, "swoosh", 0.4]],
  pacifico: [[e.pacifico.en("Siberia,") - 4, "pop", 0.3], [e.pacifico.en("Pacifico") - 4, "olas", 0.3], [e.pacifico.en("America.") - 6, "pop", 0.3]],
  africa: [[e.africa.en("Africa") - 4, "pop", 0.3], [e.africa.en("frenado") - 6, "fuego", 0.4]],
  paracaidas: [[e.paracaidas.en("salio") - 4, "golpe", 0.4], [e.paracaidas.en("paracaidas.") - 10, "viento", 0.4]],
  volga: [[0, "swoosh", 0.3], [e.volga.en("Volga,") - 2, "toc", 0.35], [e.volga.en("campesina") - 6, "pop", 0.35]],
  minutos: [[e.minutos.en("108") - 4, "reloj", 0.4], [e.minutos.en("minutos."), "ding", 0.4]],
  secreto: [[e.secreto.en("oculto") - 2, "golpe", 0.45], [e.secreto.en("dentro") - 4, "negacion", 0.3]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
