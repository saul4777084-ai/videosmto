import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "trueno", 0.45], [e.gancho.en("thor"), "swoosh", 0.4], [e.gancho.en("trueno"), "rayo", 0.35], [e.gancho.en("quien"), "golpe", 0.5]],
  zeus: [[0, "whoosh", 0.3], [e.zeus.en("rayos"), "rayo", 0.45], [e.zeus.en("ciclopes"), "metal", 0.35], [e.zeus.en("titanes"), "explosion", 0.4]],
  thor: [[0, "whoosh", 0.3], [e.thor.en("mjolnir"), "swoosh", 0.45], [e.thor.en("vuelve"), "metal", 0.45], [e.thor.en("cinturon"), "brillo", 0.4], [e.thor.en("fuerza"), "trueno", 0.4]],
  tres: [[e.tres.en("tres"), "pop", 0.45], [e.tres.en("tres") + 6, "pop", 0.45], [e.tres.en("tres") + 12, "pop", 0.45], [e.tres.en("problemas"), "golpe", 0.4]],
  transforma: [[0, "golpe", 0.45], [e.transforma.en("transforma"), "magia", 0.4], [e.transforma.en("toro"), "puff", 0.45], [e.transforma.en("cisne"), "puff", 0.45], [e.transforma.en("oro"), "brillo", 0.45], [e.transforma.en("como"), "boing", 0.3]],
  inmortal: [[0, "golpe", 0.45], [e.inmortal.en("inmortal"), "campana", 0.4], [e.inmortal.en("manzanas"), "pop", 0.4], [e.inmortal.en("ragnarok"), "trueno", 0.35], [e.inmortal.en("muere"), "latido", 0.5]],
  anciana: [[e.anciana.en("lucha"), "golpe", 0.4], [e.anciana.en("anciana") + 4, "caida", 0.45], [e.anciana.en("vejez"), "magia", 0.4]],
  tifon: [[0, "golpe", 0.45], [e.tifon.en("tifon"), "tormenta", 0.4], [e.tifon.en("cien"), "viento", 0.35], [e.tifon.en("vencio"), "rayo", 0.45], [e.tifon.en("volcan"), "explosion", 0.5]],
  carta: [[e.carta.en("carta"), "brillo", 0.35], [e.carta.en("serpiente"), "viento", 0.35], [e.carta.en("martillazo"), "trueno", 0.5], [e.carta.en("martillazo") + 2, "golpe", 0.5]],
  veneno: [[e.veneno.en("nueve"), "pasos", 0.45], [e.veneno.en("veneno"), "caida", 0.45], [e.veneno.en("zeus"), "brillo", 0.35], [e.veneno.en("sobrevivio"), "exito", 0.4]],
  veredicto: [[0, "campana", 0.45], [e.veredicto.en("zeus"), "rayo", 0.45], [e.veredicto.en("fuerte"), "toc", 0.35], [e.veredicto.en("morir"), "brillo", 0.4]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("martillazo"), "golpe", 0.35], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
