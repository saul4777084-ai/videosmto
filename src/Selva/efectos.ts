import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "brisa", 0.35], [0, "arroyo", 0.2], [e.gancho.en("pierdes"), "golpe", 0.45], [e.gancho.en("selva"), "whoosh", 0.35], [e.gancho.en("comida"), "negacion", 0.35], [e.gancho.en("mapa"), "latido", 0.5]],
  oscuridad: [[e.oscuridad.en("arboles"), "brisa", 0.35], [e.oscuridad.en("noche"), "puff", 0.4], [e.oscuridad.en("2"), "golpe", 0.45], [e.oscuridad.en("luz"), "ding", 0.35]],
  calor: [[e.calor.en("humedad"), "gota", 0.45], [e.calor.en("100"), "ding", 0.35], [e.calor.en("sudor"), "gota", 0.4], [e.calor.en("evapora"), "error", 0.35], [e.calor.en("enfriarse"), "fuego", 0.35]],
  pies: [[0, "salpicadura", 0.35], [e.pies.en("secan"), "gota", 0.4], [e.pies.en("dias"), "reloj", 0.35], [e.pies.en("agrieta"), "cristal", 0.35], [e.pies.en("infecta"), "alarma", 0.35]],
  bichos: [[e.bichos.en("noche"), "brisa", 0.3], [e.bichos.en("mosquitos"), "latido", 0.35], [e.bichos.en("picadura"), "pop", 0.4], [e.bichos.en("malaria"), "golpe", 0.45], [e.bichos.en("dengue"), "golpe", 0.45]],
  agua: [[e.agua.en("agua"), "lluvia", 0.4], [e.agua.en("charco"), "salpicadura", 0.4], [e.agua.en("diarrea"), "burbujas", 0.4], [e.agua.en("seca"), "error", 0.4]],
  juliane: [[0, "tormenta", 0.35], [e.juliane.en("1971"), "proyector", 0.4], [e.juliane.en("juliane"), "camara", 0.35], [e.juliane.en("avion"), "explosion", 0.35], [e.juliane.en("cayo"), "caida", 0.45], [e.juliane.en("asiento"), "golpe", 0.5]],
  caminar: [[0, "arroyo", 0.3], [e.caminar.en("clavicula"), "golpe", 0.4], [e.caminar.en("gafas"), "cristal_roto", 0.35], [e.caminar.en("camino"), "pasos", 0.45], [e.caminar.en("arroyo"), "arroyo", 0.4]],
  truco: [[e.truco.en("truco"), "ding", 0.4], [e.truco.en("baja"), "vertido", 0.35], [e.truco.en("rios"), "arroyo", 0.4], [e.truco.en("gente"), "exito", 0.45]],
  gusanos: [[e.gusanos.en("cabana"), "madera", 0.4], [e.gusanos.en("gasolina"), "vertido", 0.4], [e.gusanos.en("gusanos"), "error", 0.35], [e.gusanos.en("11"), "golpe", 0.45], [e.gusanos.en("rescataron"), "exito", 0.5]],
  mito1: [[e.mito1.en("mito"), "golpe", 0.45], [e.mito1.en("mono"), "boing", 0.4], [e.mito1.en("falso"), "error", 0.45], [e.mito1.en("frutas"), "pop", 0.4], [e.mito1.en("envenenan"), "alarma", 0.3]],
  mito2: [[e.mito2.en("mito"), "golpe", 0.45], [e.mito2.en("recta"), "pasos", 0.4], [e.mito2.en("falso"), "error", 0.45], [e.mito2.en("circulos"), "magia", 0.4]],
  ninos: [[e.ninos.en("2023"), "notificacion", 0.4], [e.ninos.en("cuatro"), "pop", 0.4], [e.ninos.en("40"), "reloj", 0.4], [e.ninos.en("avioneta"), "explosion", 0.3]],
  lesly: [[e.lesly.en("lesly"), "camara", 0.35], [e.lesly.en("13"), "pop", 0.4], [e.lesly.en("bebe"), "brillo", 0.35], [e.lesly.en("yuca"), "pop", 0.4], [e.lesly.en("frutas"), "exito", 0.45]],
  final: [[0, "brisa", 0.3], [e.final.en("rio"), "arroyo", 0.4], [e.final.en("haces"), "golpe", 0.4], [e.final.en("a", 2), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
