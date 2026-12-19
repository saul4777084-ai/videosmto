import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("exploto"), "explosion", 0.45], [e.gancho.en("13"), "alarma", 0.3]],
  tripulacion: [[e.tripulacion.en("1970"), "pop", 0.3], [e.tripulacion.en("lovell"), "tic", 0.3], [e.tripulacion.en("swigert"), "tic", 0.3], [e.tripulacion.en("haise"), "tic", 0.3]],
  problema: [[0, "proyector", 0.25], [e.problema.en("houston"), "notificacion", 0.35], [e.problema.en("problema"), "alarma", 0.4]],
  muerta: [[e.muerta.en("oxigeno"), "vertido", 0.3], [e.muerta.en("electricidad"), "error", 0.35], [e.muerta.en("muerta"), "negacion", 0.4]],
  salvavidas: [[e.salvavidas.en("modulo"), "whoosh", 0.3], [e.salvavidas.en("salvavidas"), "exito", 0.4]],
  aguantar: [[e.aguantar.en("dos"), "pop", 0.35], [e.aguantar.en("tres"), "pop", 0.35], [e.aguantar.en("cuatro"), "reloj", 0.4]],
  co2: [[e.co2.en("aire"), "latido", 0.4], [e.co2.en("dioxido"), "alarma", 0.35]],
  filtros: [[e.filtros.en("cuadrados"), "metal", 0.4], [e.filtros.en("redondos"), "error", 0.4]],
  adaptador: [[e.adaptador.en("cinta"), "papel", 0.45], [e.adaptador.en("bolsas"), "papel", 0.35], [e.adaptador.en("adaptador"), "clic", 0.4], [e.adaptador.en("funciono"), "exito", 0.45]],
  frio: [[e.frio.en("frio"), "congelar", 0.4], [e.frio.en("cero"), "hielo_crujido", 0.35], [e.frio.en("luna"), "whoosh", 0.3]],
  reentrada: [[e.reentrada.en("atmosfera"), "fuego", 0.4], [e.reentrada.en("silencio"), "latido", 0.4], [e.reentrada.en("voz"), "exito", 0.45]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
