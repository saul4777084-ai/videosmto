import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "brisa", 0.3], [4, "pop", 0.35], [e.gancho.en("acabo"), "subida", 0.35], [e.gancho.en("Inglaterra"), "pop", 0.4], [e.gancho.en("Irak"), "golpe", 0.45]],
  fundacion: [[e.fundacion.en("leyenda"), "magia", 0.35], [e.fundacion.en("Romulo"), "pop", 0.35], [e.fundacion.en("Roma"), "campana", 0.4], [e.fundacion.en("753"), "toc", 0.45]],
  italia: [[e.italia.en("siglos"), "reloj", 0.35], [e.italia.en("dominaba"), "subida", 0.3], [e.italia.en("Italia"), "golpe", 0.4]],
  cartago: [[0, "olas", 0.3], [e.cartago.en("choco"), "metal", 0.45], [e.cartago.en("Cartago"), "pop", 0.4], [e.cartago.en("potencia"), "golpe", 0.4]],
  punicas: [[e.punicas.en("tres"), "metal", 0.4], [e.punicas.en("guerras"), "explosion", 0.3], [e.punicas.en("146"), "toc", 0.45], [e.punicas.en("arraso"), "fuego", 0.4], [e.punicas.en("arraso") + 6, "explosion", 0.35]],
  hispania: [[e.hispania.en("Hispania"), "pop", 0.4], [e.hispania.en("200"), "pasos", 0.4], [e.hispania.en("218"), "metal", 0.35], [e.hispania.en("19"), "golpe", 0.45]],
  cesar: [[e.cesar.en("Cesar"), "campana", 0.4], [e.cesar.en("Galia"), "pasos", 0.4], [e.cesar.en("44"), "toc", 0.45], [e.cesar.en("asesinaron"), "cristal_roto", 0.4]],
  augusto: [[e.augusto.en("Augusto"), "campana", 0.4], [e.augusto.en("Egipto"), "pop", 0.4], [e.augusto.en("emperador"), "exito", 0.4]],
  mare: [[0, "olas", 0.4], [e.mare.en("lago"), "gota", 0.4], [e.mare.en("Mare"), "magia", 0.45], [e.mare.en("nuestro"), "brillo", 0.35]],
  trajano: [[e.trajano.en("117"), "toc", 0.45], [e.trajano.en("Trajano"), "subida", 0.4], [e.trajano.en("maximo"), "golpe", 0.45], [e.trajano.en("millones"), "caja_registradora", 0.35]],
  calzadas: [[4, "pasos", 0.35], [e.calzadas.en("unian"), "tic", 0.35], [e.calzadas.en("calzadas"), "madera", 0.4], [e.calzadas.en("piedra"), "golpe", 0.4]],
  division: [[e.division.en("395"), "toc", 0.45], [e.division.en("dos"), "cristal_roto", 0.4], [e.division.en("Occidente"), "pop", 0.4], [e.division.en("Oriente"), "pop", 0.4]],
  caida: [[e.caida.en("cayo"), "caida", 0.45], [e.caida.en("476"), "golpe", 0.45], [e.caida.en("aguanto"), "campana", 0.35], [e.caida.en("1453"), "explosion", 0.35]],
  final: [[0, "brisa", 0.3], [e.final.en("imperio"), "pop", 0.4], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
