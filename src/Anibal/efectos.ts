import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "viento", 0.35], [2, "pasos", 0.35], [12, "golpe", 0.5], [28, "boing", 0.25], [40, "pop", 0.35]],
  nace: [[0, "brisa", 0.3], [e.nace.en("247"), "toc", 0.45], [e.nace.en("Anibal"), "campana", 0.4], [e.nace.en("Cartago"), "pop", 0.4]],
  juramento: [[e.juramento.en("padre"), "papel", 0.4], [e.juramento.en("odio") - 4, "latido", 0.45], [e.juramento.en("odio"), "golpe", 0.5], [e.juramento.en("Roma"), "pop", 0.35]],
  salida: [[e.salida.en("218"), "toc", 0.45], [e.salida.en("Hispania"), "whoosh", 0.35], [e.salida.en("elefantes") - 6, "boing", 0.25], [e.salida.en("elefantes"), "golpe", 0.45], [e.salida.en("soldados"), "pasos", 0.4]],
  alpes: [[0, "pasos", 0.35], [e.alpes.en("Pirineos"), "pop", 0.35], [e.alpes.en("Rodano"), "salpicadura", 0.35], [e.alpes.en("Alpes"), "viento", 0.45], [e.alpes.en("otono"), "brisa", 0.35]],
  nieve: [[0, "viento", 0.5], [e.nieve.en("frio"), "hielo_crujido", 0.4], [e.nieve.en("nieve"), "caida", 0.35], [e.nieve.en("mitad"), "golpe", 0.5], [e.nieve.en("mitad") + 4, "latido", 0.4]],
  victorias: [[e.victorias.en("aplasto"), "metal", 0.45], [e.victorias.en("Trebia"), "golpe", 0.45], [e.victorias.en("Trasimeno"), "metal", 0.45], [e.victorias.en("Trasimeno") + 6, "exito", 0.35]],
  cannas: [[0, "pasos", 0.35], [e.cannas.en("Cannas"), "metal", 0.45], [e.cannas.en("solo"), "golpe", 0.45], [e.cannas.en("murieron"), "caja_registradora", 0.35], [e.cannas.en("romanos"), "golpe", 0.5]],
  roma: [[e.roma.en("nunca"), "negacion", 0.4], [e.roma.en("Roma"), "pop", 0.4], [e.roma.en("15"), "reloj", 0.4]],
  contraataque: [[e.contraataque.en("Africa") - 10, "whoosh", 0.35], [e.contraataque.en("Africa"), "olas", 0.35], [e.contraataque.en("volver") - 4, "swoosh", 0.4], [e.contraataque.en("Cartago"), "toc", 0.4]],
  zama: [[4, "pasos", 0.35], [e.zama.en("Zama"), "metal", 0.45], [e.zama.en("Escipion"), "campana", 0.4], [e.zama.en("derroto"), "golpe", 0.5], [e.zama.en("derroto") + 4, "error", 0.35]],
  veneno: [[0, "olas", 0.3], [e.veneno.en("perseguido"), "pasos", 0.4], [e.veneno.en("enveneno"), "gota", 0.45], [e.veneno.en("enveneno") + 4, "latido", 0.45], [e.veneno.en("capturado"), "campana", 0.35]],
  final: [[4, "golpe", 0.45], [14, "whoosh", 0.35], [40, "pop", 0.4], [60, "notificacion", 0.45]],
};
