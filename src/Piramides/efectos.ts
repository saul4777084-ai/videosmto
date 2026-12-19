import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "viento", 0.3], [e.gancho.en("esclavos"), "negacion", 0.4], [e.gancho.en("extraterrestres"), "magia", 0.35], [e.gancho.en("verdad"), "golpe", 0.4]],
  bloques: [[e.bloques.en("millones"), "caja_registradora", 0.3], [e.bloques.en("bloques"), "golpe", 0.4], [e.bloques.en("coches"), "metal", 0.35]],
  keops: [[0, "pasos", 0.25], [e.keops.en("veinte"), "reloj", 0.35], [e.keops.en("keops"), "campana", 0.35]],
  trineo: [[0, "madera", 0.3], [e.trineo.en("agua"), "gota", 0.45], [e.trineo.en("trineos"), "madera", 0.4]],
  agua: [[e.agua.en("mojandola"), "vertido", 0.45], [e.agua.en("humeda"), "salpicadura", 0.3], [e.agua.en("mitad"), "exito", 0.35]],
  nilo: [[0, "viento", 0.25], [e.nilo.en("nilo"), "arroyo", 0.4], [e.nilo.en("2024"), "proyector", 0.35], [e.nilo.en("brazo"), "whoosh", 0.35], [e.nilo.en("treinta"), "pop", 0.35]],
  barco: [[0, "olas", 0.3], [e.barco.en("granito"), "golpe", 0.35], [e.barco.en("ochocientos"), "swoosh", 0.35]],
  obreros: [[e.obreros.en("esclavos"), "negacion", 0.4], [e.obreros.en("pagados"), "moneda", 0.4], [e.obreros.en("casas"), "pop", 0.3], [e.obreros.en("panaderias"), "pop", 0.3], [e.obreros.en("tumbas"), "pop", 0.3]],
  pago: [[e.pago.en("pan"), "pop", 0.4], [e.pago.en("cerveza"), "burbujas", 0.35], [e.pago.en("carne"), "exito", 0.35]],
  blanca: [[e.blanca.en("dorada"), "whoosh", 0.3], [e.blanca.en("blanca"), "magia", 0.4], [e.blanca.en("brillaba"), "brillo", 0.45]],
  alto: [[e.alto.en("alto"), "subida", 0.4], [e.alto.en("tres"), "campana", 0.35]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
