import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "olas", 0.3], [e.gancho.en("hundio"), "chapuzon", 0.35], [e.gancho.en("veinte"), "golpe", 0.4]],
  vasa: [[0, "brisa", 0.25], [e.vasa.en("vasa"), "campana", 0.3], [e.vasa.en("1628"), "pop", 0.3]],
  canones: [[e.canones.en("enorme"), "madera", 0.35], [e.canones.en("64"), "explosion", 0.25], [e.canones.en("cubiertas"), "metal", 0.3]],
  peso: [[e.peso.en("peso"), "golpe", 0.35], [e.peso.en("inestable"), "madera", 0.35], [e.peso.en("prisa"), "reloj", 0.3]],
  prueba: [[e.prueba.en("prueba"), "tic", 0.3], [e.prueba.en("marineros"), "pasos", 0.4], [e.prueba.en("cubierta"), "madera", 0.35]],
  pararon: [[e.pararon.en("tercera"), "pasos", 0.35], [e.pararon.en("pararon"), "negacion", 0.35], [e.pararon.en("zarpo"), "campana", 0.35]],
  rafaga: [[0, "olas", 0.25], [e.rafaga.en("rafaga"), "viento", 0.45], [e.rafaga.en("tumbo"), "madera", 0.4]],
  troneras: [[e.troneras.en("agua"), "vertido", 0.4], [e.troneras.en("troneras"), "salpicadura", 0.4], [e.troneras.en("saludo"), "explosion", 0.3]],
  hundido: [[e.hundido.en("hundio"), "burbujas", 0.4], [e.hundido.en("murieron"), "campana", 0.25]],
  rescate: [[0, "burbuja", 0.3], [e.rescate.en("333"), "reloj", 0.3], [e.rescate.en("flote"), "subida", 0.35], [e.rescate.en("1961"), "exito", 0.35]],
  gusano: [[e.gusano.en("gusano"), "negacion", 0.35], [e.gusano.en("madera"), "madera", 0.3], [e.gusano.en("intacto"), "brillo", 0.4]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
