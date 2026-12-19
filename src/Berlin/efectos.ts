import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("muro..."), "golpe", 0.5], [e.gancho.en("noche"), "metal", 0.35]],
  zonas: [[0, "swoosh", 0.3], [e.zonas.en("1945,"), "toc", 0.4], [e.zonas.en("zonas."), "pop", 0.4]],
  aliados: [[e.aliados.en("Estados"), "pop", 0.35], [e.aliados.en("Reino"), "pop", 0.35], [e.aliados.en("Francia"), "pop", 0.35], [e.aliados.en("Sovietica"), "toc", 0.45]],
  sectores: [[e.sectores.en("Berlin"), "swoosh", 0.35], [e.sectores.en("sectores."), "pop", 0.4]],
  bloqueo: [[e.bloqueo.en("1948,"), "toc", 0.4], [e.bloqueo.en("Stalin"), "negacion", 0.4], [e.bloqueo.en("Occidental."), "error", 0.4]],
  puente: [[e.puente.en("puente"), "viento", 0.4], [e.puente.en("270.000"), "subida", 0.4], [e.puente.en("11"), "toc", 0.35]],
  dospaises: [[e.dospaises.en("1949"), "toc", 0.4], [e.dospaises.en("Occidental"), "pop", 0.4], [e.dospaises.en("Este."), "pop", 0.4]],
  huida: [[e.huida.en("millones"), "pasos", 0.4], [e.huida.en("Berlin."), "whoosh", 0.35]],
  agosto: [[e.agosto.en("13"), "toc", 0.45], [e.agosto.en("noche,"), "latido", 0.4], [e.agosto.en("alambre"), "metal", 0.45]],
  muro: [[e.muro.en("muro"), "golpe", 0.45], [e.muro.en("155"), "toc", 0.4]],
  victimas: [[e.victimas.en("140"), "campana", 0.35], [e.victimas.en("murieron"), "negacion", 0.35]],
  caida: [[e.caida.en("9"), "toc", 0.4], [e.caida.en("cayo..."), "explosion", 0.45], [e.caida.en("1990"), "exito", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
