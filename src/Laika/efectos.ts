import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "viento", 0.25], [e.gancho.en("perrita"), "pop", 0.3], [e.gancho.en("tierra"), "magia", 0.35]],
  calles: [[e.calles.en("laika"), "brillo", 0.35], [e.calles.en("6"), "tic", 0.35], [e.calles.en("calles"), "pasos", 0.35]],
  callejeros: [[e.callejeros.en("hambre"), "gota", 0.3], [e.callejeros.en("frio"), "congelar", 0.35]],
  entreno: [[e.entreno.en("jaulas"), "metal", 0.35], [e.entreno.en("maquinas"), "robot", 0.3], [e.entreno.en("velocidad"), "whoosh", 0.35]],
  despegue: [[e.despegue.en("3"), "pop", 0.3], [e.despegue.en("sputnik"), "explosion", 0.35], [e.despegue.en("tumbada"), "toc", 0.3]],
  corazon: [[e.corazon.en("corazon"), "latido", 0.5], [e.corazon.en("tres"), "latido", 0.5], [e.corazon.en("normal"), "latido", 0.45]],
  detalle: [[e.detalle.en("terrible"), "trueno", 0.35], [e.detalle.en("volver"), "negacion", 0.3]],
  ida: [[e.ida.en("ida"), "caida", 0.3], [e.ida.en("nunca"), "golpe", 0.35]],
  mentira: [[e.mentira.en("sovieticos"), "papel", 0.35], [e.mentira.en("dias"), "tecla", 0.3]],
  verdad: [[e.verdad.en("2002"), "camara", 0.35], [e.verdad.en("horas"), "reloj", 0.35], [e.verdad.en("calor"), "fuego", 0.35]],
  quema: [[e.quema.en("cinco"), "whoosh", 0.3], [e.quema.en("quemo"), "fuego", 0.45]],
  final: [[0, "campana", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
