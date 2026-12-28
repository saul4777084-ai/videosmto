import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento de la animación) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "brisa", 0.3], [e.gancho.en("luciernaga"), "brillo", 0.4], [e.gancho.en("dentro") - 10, "magia", 0.45]],
  linterna: [[0, "whoosh", 0.3], [e.linterna.en("linterna"), "clic", 0.45], [e.linterna.en("luz"), "brillo", 0.4]],
  celulas: [[0, "whoosh", 0.35], [e.celulas.en("celulas"), "burbujas", 0.4], [e.celulas.en("luciferina"), "magia", 0.4]],
  reaccion: [[0, "whoosh", 0.3], [e.reaccion.en("luciferasa"), "burbuja", 0.4], [e.reaccion.en("enciende"), "explosion", 0.3], [e.reaccion.en("enciende") + 2, "brillo", 0.45]],
  traqueas: [[0, "brisa", 0.35], [e.traqueas.en("oxigeno"), "burbujas", 0.4], [e.traqueas.en("traqueas"), "arroyo", 0.3]],
  interruptor: [[e.interruptor.en("encender"), "clic", 0.45], [e.interruptor.en("apagar"), "clic", 0.45], [e.interruptor.en("abre"), "clic", 0.4], [e.interruptor.en("cierra"), "clic", 0.4]],
  espejo: [[0, "whoosh", 0.3], [e.espejo.en("cristales"), "cristal", 0.45], [e.espejo.en("espejo"), "brillo", 0.4]],
  fria: [[0, "brisa", 0.3], [e.fria.en("fria"), "cristal", 0.4], [e.fria.en("calor"), "negacion", 0.35]],
  codigo: [[0, "whoosh", 0.3], [e.codigo.en("codigo"), "tecla", 0.4], [e.codigo.en("pareja"), "campana", 0.35]],
  trampa: [[e.trampa.en("copian"), "tecla", 0.4], [e.trampa.en("cazar"), "golpe", 0.5], [e.trampa.en("comerselos"), "alarma", 0.35]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
