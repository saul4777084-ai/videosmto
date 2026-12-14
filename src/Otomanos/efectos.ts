import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("gobernar"), "golpe", 0.45], [e.gancho.en("continentes"), "pop", 0.4]],
  osman: [[e.osman.en("1299"), "toc", 0.45], [e.osman.en("Osman"), "campana", 0.35], [e.osman.en("fundo"), "subida", 0.35]],
  nombre: [[e.nombre.en("nombre"), "papel", 0.4], [e.nombre.en("otomano"), "brillo", 0.4]],
  balcanes: [[e.balcanes.en("Europa"), "whoosh", 0.4], [e.balcanes.en("Balcanes"), "metal", 0.4], [e.balcanes.en("siglo"), "toc", 0.4]],
  constantinopla: [[e.constantinopla.en("1453"), "toc", 0.45], [e.constantinopla.en("Mehmed"), "metal", 0.4], [e.constantinopla.en("Constantinopla"), "explosion", 0.35]],
  estambul: [[e.estambul.en("capital"), "campana", 0.4], [e.estambul.en("Estambul"), "exito", 0.4]],
  selim: [[e.selim.en("Siria"), "pop", 0.4], [e.selim.en("Egipto"), "pop", 0.4], [e.selim.en("Meca"), "pop", 0.4], [e.selim.en("Medina"), "pop", 0.4]],
  viena: [[e.viena.en("Soliman"), "campana", 0.4], [e.viena.en("llegaron"), "pasos", 0.4], [e.viena.en("Viena"), "golpe", 0.45], [e.viena.en("1529"), "toc", 0.45]],
  lepanto: [[0, "olas", 0.4], [e.lepanto.en("flotas"), "madera", 0.4], [e.lepanto.en("Lepanto"), "explosion", 0.35], [e.lepanto.en("1571"), "toc", 0.45]],
  viena2: [[e.viena2.en("1683"), "toc", 0.45], [e.viena2.en("sitiar"), "metal", 0.4], [e.viena2.en("fracasaron"), "error", 0.4], [e.viena2.en("declive"), "caida", 0.4]],
  maximo: [[e.maximo.en("maximo"), "subida", 0.35], [e.maximo.en("millones"), "moneda", 0.45]],
  guerra: [[e.guerra.en("Primera"), "explosion", 0.3], [e.guerra.en("desmorono"), "cristal_roto", 0.35]],
  turquia: [[e.turquia.en("1922"), "toc", 0.45], [e.turquia.en("sultan"), "negacion", 0.35], [e.turquia.en("1923"), "toc", 0.45], [e.turquia.en("Turquia"), "exito", 0.4]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
