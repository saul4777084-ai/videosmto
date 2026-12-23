import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("400"), "golpe", 0.35], [e.gancho.en("astronautas"), "pop", 0.3]],
  velocidad: [[e.velocidad.en("internacional"), "whoosh", 0.35], [e.velocidad.en("28000"), "subida", 0.35]],
  amaneceres: [[e.amaneceres.en("90"), "reloj", 0.35], [e.amaneceres.en("16"), "brillo", 0.4], [e.amaneceres.en("amaneceres"), "magia", 0.35]],
  tamano: [[e.tamano.en("futbol"), "pop", 0.4], [e.tamano.en("400"), "golpe", 0.35]],
  montaje: [[e.montaje.en("pieza"), "metal", 0.35], [e.montaje.en("40"), "tecla", 0.35], [e.montaje.en("viajes"), "ding", 0.35]],
  habitada: [[e.habitada.en("2000"), "pop", 0.3], [e.habitada.en("vacia"), "campana", 0.3]],
  agua: [[e.agua.en("sudor"), "gota", 0.45], [e.agua.en("orina"), "grifo", 0.35], [e.agua.en("beberla"), "gargaras", 0.3]],
  dormir: [[e.dormir.en("sacos"), "envoltorio", 0.35], [e.dormir.en("flotarian"), "boing", 0.3]],
  ejercicio: [[e.ejercicio.en("dos"), "reloj", 0.35], [e.ejercicio.en("huesos"), "madera", 0.35], [e.ejercicio.en("musculos"), "exito", 0.3]],
  coste: [[e.coste.en("100000"), "moneda", 0.45], [e.coste.en("caro"), "golpe", 0.35]],
  caida: [[e.caida.en("2030"), "pop", 0.3], [e.caida.en("pacifico"), "fuego", 0.4], [e.caida.en("aislado"), "olas", 0.35]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
