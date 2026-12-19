import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("ricos"), "moneda", 0.4], [e.gancho.en("ricos") + 6, "pop", 0.3], [e.gancho.en("ricos") + 12, "pop", 0.3], [e.gancho.en("mapa."), "magia", 0.35]],
  medida: [[e.medida.en("produce"), "caja_registradora", 0.35], [e.medida.en("FMI."), "tic", 0.35]],
  singapur: [[0, "swoosh", 0.35], [e.singapur.en("Singapur,"), "pop", 0.4], [e.singapur.en("93.000"), "moneda", 0.45]],
  estrecho: [[e.estrecho.en("estrecho"), "olas", 0.3], [e.estrecho.en("cuarta"), "toc", 0.4]],
  puerto: [[e.puerto.en("1965"), "toc", 0.4], [e.puerto.en("hoy"), "subida", 0.35], [e.puerto.en("puertos"), "metal", 0.3]],
  suiza: [[0, "swoosh", 0.35], [e.suiza.en("Suiza,"), "pop", 0.4], [e.suiza.en("105.000"), "moneda", 0.45]],
  alpes: [[e.alpes.en("mar"), "negacion", 0.3], [e.alpes.en("bancos,"), "caja_registradora", 0.35], [e.alpes.en("relojes"), "reloj", 0.4], [e.alpes.en("medicinas."), "pop", 0.35]],
  irlanda: [[0, "swoosh", 0.35], [e.irlanda.en("Irlanda,"), "pop", 0.4], [e.irlanda.en("109.000."), "moneda", 0.45]],
  pasado: [[0, "proyector", 0.3], [e.pasado.en("pobres"), "caida", 0.35]],
  dublin: [[e.dublin.en("impuestos"), "caja_registradora", 0.35], [e.dublin.en("Google,"), "pop", 0.4], [e.dublin.en("Meta"), "pop", 0.4], [e.dublin.en("Microsoft"), "pop", 0.4]],
  luxemburgo: [[0, "whoosh", 0.35], [e.luxemburgo.en("Luxemburgo,"), "exito", 0.4], [e.luxemburgo.en("141.000"), "moneda", 0.5]],
  frontera: [[e.frontera.en("mitad"), "toc", 0.4], [e.frontera.en("Francia,"), "swoosh", 0.3], [e.frontera.en("Belgica"), "swoosh", 0.3], [e.frontera.en("Alemania."), "swoosh", 0.3]],
  gratis: [[e.gratis.en("transporte"), "tic", 0.35], [e.gratis.en("gratis"), "exito", 0.45]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
