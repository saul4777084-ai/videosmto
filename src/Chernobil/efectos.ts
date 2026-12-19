import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("exploto"), "explosion", 0.5], [e.gancho.en("nube"), "viento", 0.4]],
  central: [[0, "swoosh", 0.3], [e.central.en("Sovietica,"), "toc", 0.4], [e.central.en("Kiev."), "pop", 0.4]],
  prueba: [[e.prueba.en("26"), "toc", 0.45], [e.prueba.en("1"), "reloj", 0.4], [e.prueba.en("prueba"), "tic", 0.4]],
  explosion: [[e.explosion.en("mal:"), "alarma", 0.35], [e.explosion.en("exploto"), "explosion", 0.6], [e.explosion.en("tapa"), "metal", 0.45]],
  fuego: [[e.fuego.en("grafito"), "fuego", 0.45], [e.fuego.en("radiactivo"), "viento", 0.35]],
  pripiat: [[e.pripiat.en("Pripiat,"), "pop", 0.4], [e.pripiat.en("49.000"), "pasos", 0.35], [e.pripiat.en("3"), "swoosh", 0.35]],
  evacuacion: [[e.evacuacion.en("evacuaron"), "alarma", 0.3], [e.evacuacion.en("36"), "toc", 0.4], [e.evacuacion.en("nunca"), "negacion", 0.45]],
  nube: [[e.nube.en("viento"), "viento", 0.45], [e.nube.en("Bielorrusia,"), "pop", 0.35], [e.nube.en("Escandinavia"), "pop", 0.35], [e.nube.en("Europa."), "subida", 0.35]],
  suecia: [[e.suecia.en("alarma"), "alarma", 0.4], [e.suecia.en("Moscu:"), "negacion", 0.35], [e.suecia.en("Suecia,"), "notificacion", 0.4]],
  liquidadores: [[e.liquidadores.en("600.000"), "pasos", 0.4], [e.liquidadores.en("proteccion."), "error", 0.35]],
  sarcofago: [[e.sarcofago.en("sarcofago"), "golpe", 0.45], [e.sarcofago.en("arco"), "metal", 0.4]],
  zona: [[e.zona.en("2.600"), "toc", 0.45], [e.zona.en("exclusion."), "alarma", 0.35]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
