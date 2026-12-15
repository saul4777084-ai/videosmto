import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("imperio"), "golpe", 0.45], [e.gancho.en("sol"), "brillo", 0.4]],
  colon: [[e.colon.en("1492"), "toc", 0.45], [e.colon.en("Colon"), "olas", 0.35], [e.colon.en("America"), "exito", 0.4]],
  cortes: [[e.cortes.en("1521"), "toc", 0.45], [e.cortes.en("Cortes"), "metal", 0.4], [e.cortes.en("aztecas"), "explosion", 0.3]],
  pizarro: [[e.pizarro.en("1533"), "toc", 0.45], [e.pizarro.en("Pizarro"), "metal", 0.4], [e.pizarro.en("incas"), "explosion", 0.3]],
  galeon: [[e.galeon.en("galeones"), "madera", 0.4], [e.galeon.en("Pacifico"), "olas", 0.4], [e.galeon.en("Filipinas"), "pop", 0.4]],
  filipinas: [[e.filipinas.en("islas"), "pop", 0.4], [e.filipinas.en("Felipe"), "campana", 0.4]],
  portugal: [[e.portugal.en("1580"), "toc", 0.45], [e.portugal.en("Portugal"), "magia", 0.35], [e.portugal.en("imperio"), "subida", 0.35]],
  europa: [[e.europa.en("Napoles"), "pop", 0.4], [e.europa.en("Sicilia"), "pop", 0.4], [e.europa.en("Milan"), "pop", 0.4], [e.europa.en("Bajos"), "pop", 0.4]],
  sol: [[e.sol.en("nunca"), "whoosh", 0.35], [e.sol.en("sol"), "brillo", 0.45]],
  maximo: [[e.maximo.en("maximo"), "subida", 0.35], [e.maximo.en("millones"), "moneda", 0.45]],
  independencias: [[e.independencias.en("1810"), "toc", 0.45], [e.independencias.en("independizo"), "cristal_roto", 0.35]],
  "1898": [[e["1898"].en("1898"), "toc", 0.45], [e["1898"].en("Cuba"), "negacion", 0.35], [e["1898"].en("Rico"), "negacion", 0.35], [e["1898"].en("Filipinas"), "caida", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
