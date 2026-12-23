import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "fuego", 0.3], [e.gancho.en("siete"), "latido", 0.4], [e.gancho.en("marte"), "golpe", 0.35]],
  llegada: [[e.llegada.en("perseverance"), "whoosh", 0.35], [e.llegada.en("2021"), "pop", 0.3], [e.llegada.en("20000"), "fuego", 0.35]],
  senal: [[e.senal.en("senal"), "notificacion", 0.3], [e.senal.en("11"), "reloj", 0.4], [e.senal.en("estrellado"), "latido", 0.4]],
  escudo: [[0, "fuego", 0.35], [e.escudo.en("1300"), "golpe", 0.3]],
  paracaidas: [[e.paracaidas.en("paracaidas"), "whoosh", 0.45], [e.paracaidas.en("21"), "pop", 0.3], [e.paracaidas.en("1500"), "viento", 0.35]],
  mensaje: [[e.mensaje.en("secreto"), "magia", 0.35], [e.mensaje.en("codigo"), "tecla", 0.35], [e.mensaje.en("grandes"), "ding", 0.4]],
  camara: [[e.camara.en("camara"), "escaner", 0.4], [e.camara.en("seguro"), "exito", 0.35]],
  grua: [[0, "chorro", 0.3], [e.grua.en("grua"), "whoosh", 0.3], [e.grua.en("suelo"), "toc", 0.4]],
  cables: [[e.cables.en("cables"), "tijeras", 0.45], [e.cables.en("estrellar"), "explosion", 0.35]],
  control: [[e.control.en("alegria"), "exito", 0.45], [e.control.en("jezero"), "campana", 0.35]],
  ingenuity: [[e.ingenuity.en("helicoptero"), "mosquito", 0.25], [e.ingenuity.en("volar"), "subida", 0.35]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
