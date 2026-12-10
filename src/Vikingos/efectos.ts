import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "olas", 0.35], [4, "metal", 0.4], [e.gancho.en("America"), "golpe", 0.45], [e.gancho.en("500"), "pop", 0.4], [e.gancho.en("Colon"), "whoosh", 0.35]],
  escandinavia: [[e.escandinavia.en("Escandinavia"), "viento", 0.3], [e.escandinavia.en("Noruega"), "pop", 0.4], [e.escandinavia.en("Suecia"), "pop", 0.4], [e.escandinavia.en("Dinamarca"), "pop", 0.4]],
  lindisfarne: [[0, "olas", 0.35], [e.lindisfarne.en("793"), "toc", 0.45], [e.lindisfarne.en("saquearon"), "fuego", 0.4], [e.lindisfarne.en("monasterio"), "campana", 0.35], [e.lindisfarne.en("Lindisfarne"), "explosion", 0.3]],
  drakkar: [[0, "olas", 0.4], [e.drakkar.en("drakkar"), "madera", 0.45], [e.drakkar.en("mar"), "salpicadura", 0.35], [e.drakkar.en("rios"), "arroyo", 0.35]],
  danelaw: [[e.danelaw.en("daneses"), "metal", 0.4], [e.danelaw.en("dominar"), "subida", 0.35], [e.danelaw.en("mitad"), "golpe", 0.45]],
  normandia: [[0, "olas", 0.3], [e.normandia.en("Francia"), "pop", 0.4], [e.normandia.en("rey"), "campana", 0.35], [e.normandia.en("Normandia"), "papel", 0.4], [e.normandia.en("911"), "toc", 0.45]],
  sevilla: [[0, "olas", 0.35], [e.sevilla.en("atacaron"), "metal", 0.45], [e.sevilla.en("Sevilla"), "explosion", 0.35], [e.sevilla.en("844"), "toc", 0.45]],
  rus: [[e.rus.en("suecos"), "pop", 0.4], [e.rus.en("rios"), "arroyo", 0.35], [e.rus.en("Kiev"), "pop", 0.4], [e.rus.en("Constantinopla"), "campana", 0.4]],
  varega: [[e.varega.en("emperador"), "campana", 0.4], [e.varega.en("contrato"), "moneda", 0.45], [e.varega.en("personal"), "metal", 0.45], [e.varega.en("Varega"), "golpe", 0.45]],
  islandia: [[0, "viento", 0.35], [e.islandia.en("oeste"), "whoosh", 0.35], [e.islandia.en("Islandia"), "pop", 0.4], [e.islandia.en("874"), "toc", 0.45]],
  groenlandia: [[0, "hielo_crujido", 0.35], [e.groenlandia.en("Erik"), "golpe", 0.4], [e.groenlandia.en("Groenlandia"), "congelar", 0.4], [e.groenlandia.en("985"), "toc", 0.45]],
  leif: [[0, "olas", 0.35], [e.leif.en("Leif"), "campana", 0.4], [e.leif.en("America"), "exito", 0.45], [e.leif.en("1000"), "toc", 0.45]],
  terranova: [[e.terranova.en("Terranova"), "pop", 0.4], [e.terranova.en("encontrado"), "magia", 0.4], [e.terranova.en("restos"), "brillo", 0.35]],
  volver: [[e.volver.en("quedaron"), "negacion", 0.35], [e.volver.en("choques"), "metal", 0.45], [e.volver.en("volver"), "whoosh", 0.4]],
  final: [[0, "olas", 0.3], [e.final.en("pueblo"), "pop", 0.4], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
