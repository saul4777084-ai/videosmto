import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("50"), "golpe", 0.35], [e.gancho.en("volver"), "campana", 0.3]],
  despegue: [[0, "explosion", 0.3], [e.despegue.en("1977"), "pop", 0.3], [e.despegue.en("kilobytes"), "tecla", 0.35]],
  gigantes: [[e.gigantes.en("jupiter"), "whoosh", 0.35], [e.gigantes.en("saturno"), "whoosh", 0.35], [e.gigantes.en("fotos"), "camara", 0.4]],
  foto: [[e.foto.en("1990"), "pop", 0.3], [e.foto.en("camara"), "clic", 0.4], [e.foto.en("fotografio"), "camara", 0.45]],
  punto: [[e.punto.en("puntito"), "brillo", 0.4], [e.punto.en("pixel"), "ding", 0.35], [e.punto.en("todos"), "latido", 0.35]],
  heliopausa: [[e.heliopausa.en("2012"), "pop", 0.3], [e.heliopausa.en("burbuja"), "burbuja", 0.4], [e.heliopausa.en("interestelar"), "magia", 0.4]],
  disco: [[e.disco.en("oro"), "brillo", 0.4], [e.disco.en("55"), "pop", 0.35], [e.disco.en("musica"), "magia", 0.35]],
  senal: [[e.senal.en("senal"), "notificacion", 0.3], [e.senal.en("dia"), "reloj", 0.4]],
  bombilla: [[e.bombilla.en("bombilla"), "clic", 0.4], [e.bombilla.en("23"), "ding", 0.35]],
  apagando: [[e.apagando.en("energia"), "error", 0.3], [e.apagando.en("apagando"), "clic", 0.4], [e.apagando.en("instrumentos"), "clic", 0.4]],
  silencio: [[e.silencio.en("silencio"), "latido", 0.3], [e.silencio.en("galaxia"), "whoosh", 0.3], [e.silencio.en("millones"), "magia", 0.3]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
