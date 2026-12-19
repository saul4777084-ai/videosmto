import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("fracasar"), "alarma", 0.3], [e.gancho.en("cuatro"), "golpe", 0.4]],
  eagle: [[0, "viento", 0.2], [e.eagle.en("eagle"), "subida", 0.3], [e.eagle.en("armstrong"), "pop", 0.3]],
  alarma: [[e.alarma.en("alarmas"), "alarma", 0.4], [e.alarma.en("1202"), "error", 0.4], [e.alarma.en("1201"), "error", 0.4]],
  memoria: [[e.memoria.en("saturado"), "tecla", 0.35], [e.memoria.en("calculadora"), "clic", 0.4]],
  houston: [[0, "tic", 0.3], [e.houston.en("segundos"), "reloj", 0.35], [e.houston.en("adelante"), "exito", 0.4]],
  crater: [[e.crater.en("automatico"), "tic", 0.3], [e.crater.en("crater"), "caida", 0.35], [e.crater.en("rocas"), "golpe", 0.4]],
  manual: [[e.manual.en("mano"), "clic", 0.4], [e.manual.en("plano"), "whoosh", 0.3]],
  combustible: [[e.combustible.en("combustible"), "alarma", 0.3], [e.combustible.en("veinticinco"), "reloj", 0.4], [e.combustible.en("aterrizado"), "exito", 0.45]],
  interruptor: [[e.interruptor.en("rompio"), "cristal_roto", 0.4], [e.interruptor.en("interruptor"), "clic", 0.4]],
  rotulador: [[e.rotulador.en("rotulador"), "clic", 0.45], [e.rotulador.en("funciono"), "exito", 0.45]],
  bandera: [[e.bandera.en("despegar"), "explosion", 0.35], [e.bandera.en("bandera"), "caida", 0.4]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
