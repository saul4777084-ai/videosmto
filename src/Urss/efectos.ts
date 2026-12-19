import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("sexta"), "toc", 0.4], [e.gancho.en("desaparecio"), "caida", 0.45]],
  revolucion: [[e.revolucion.en("1917,"), "toc", 0.4], [e.revolucion.en("zar"), "golpe", 0.4], [e.revolucion.en("bolcheviques"), "campana", 0.35]],
  nacimiento: [[e.nacimiento.en("1922"), "toc", 0.4], [e.nacimiento.en("Rusia,"), "pop", 0.35], [e.nacimiento.en("Ucrania,"), "pop", 0.35], [e.nacimiento.en("Bielorrusia"), "pop", 0.35], [e.nacimiento.en("Caucaso."), "pop", 0.35]],
  crece: [[e.crece.en("Asia"), "swoosh", 0.35], [e.crece.en("1940"), "toc", 0.4], [e.crece.en("Estonia,"), "pop", 0.35], [e.crece.en("Letonia"), "pop", 0.35], [e.crece.en("Lituania."), "pop", 0.35]],
  varsovia: [[e.varsovia.en("Este"), "metal", 0.4], [e.varsovia.en("Varsovia."), "toc", 0.35]],
  cifras: [[e.cifras.en("republicas,"), "toc", 0.4], [e.cifras.en("husos"), "reloj", 0.4], [e.cifras.en("millones"), "pasos", 0.35]],
  crisis: [[e.crisis.en("80"), "toc", 0.35], [e.crisis.en("hundio"), "caida", 0.4], [e.crisis.en("faltaba"), "negacion", 0.35]],
  muro: [[e.muro.en("1989"), "toc", 0.4], [e.muro.en("Muro"), "explosion", 0.4], [e.muro.en("independencia."), "alarma", 0.3]],
  lituania: [[0, "swoosh", 0.3], [e.lituania.en("libre,"), "exito", 0.4], [e.lituania.en("1990."), "toc", 0.35]],
  fin: [[e.fin.en("25"), "toc", 0.4], [e.fin.en("Gorbachov"), "papel", 0.4], [e.fin.en("existir."), "golpe", 0.5]],
  quince: [[e.quince.en("15:"), "magia", 0.4], [e.quince.en("Rusia,"), "pop", 0.35], [e.quince.en("Armenia."), "pop", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
