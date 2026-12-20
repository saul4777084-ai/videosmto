import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("alejado"), "pop", 0.35], [e.gancho.en("cementerio") - 4, "fuego", 0.35], [e.gancho.en("cementerio") + 22, "explosion", 0.25]],
  nombre: [[0, "swoosh", 0.3], [e.nombre.en("Nemo,"), "ding", 0.4], [e.nombre.en("Pacifico"), "olas", 0.3]],
  lejos: [[e.lejos.en("2.688"), "subida", 0.4], [e.lejos.en("Ducie,"), "pop", 0.35], [e.lejos.en("Pascua"), "pop", 0.35], [e.lejos.en("Antartida."), "pop", 0.35]],
  agencias: [[e.agencias.en("agencias"), "alarma", 0.2], [e.agencias.en("estrellar") - 6, "fuego", 0.35], [e.agencias.en("estrellar") + 18, "salpicadura", 0.35]],
  naves: [[e.naves.en("1971"), "toc", 0.35], [e.naves.en("260"), "caja_registradora", 0.3], [e.naves.en("260") + 20, "salpicadura", 0.3]],
  mir: [[e.mir.en("Mir:"), "fuego", 0.4], [e.mir.en("fuego.") - 4, "explosion", 0.35], [e.mir.en("2001"), "toc", 0.3]],
  profundo: [[0, "burbujas", 0.35], [e.profundo.en("4"), "subida", 0.35], [e.profundo.en("restos."), "burbuja", 0.35]],
  iss: [[e.iss.en("astronautas") - 30, "whoosh", 0.35], [e.iss.en("astronautas"), "magia", 0.35], [e.iss.en("400"), "ding", 0.4]],
  caera: [[e.caera.en("2031"), "toc", 0.4], [e.caera.en("caera") - 6, "fuego", 0.4], [e.caera.en("caera"), "alarma", 0.2]],
  grande: [[4, "subida", 0.35], [e.grande.en("400") - 6, "subida", 0.4], [e.grande.en("grande"), "exito", 0.35]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
