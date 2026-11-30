import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "reloj", 0.4], [e.gancho.en("11"), "golpe", 0.5], [e.gancho.en("dormir"), "alarma", 0.3]],
  bebido: [[e.bebido.en("dia"), "reloj", 0.35], [e.bebido.en("cerebro"), "pop", 0.35], [e.bebido.en("bebido"), "boing", 0.4]],
  microsueno: [[e.microsueno.en("microsuenos"), "puff", 0.4], [e.microsueno.en("segundos"), "tic", 0.4], [e.microsueno.en("abiertos"), "golpe", 0.45]],
  basura: [[e.basura.en("cerebro"), "latido", 0.4], [e.basura.en("limpia"), "error", 0.35], [e.basura.en("basura"), "caida", 0.4]],
  defensas: [[e.defensas.en("defensas"), "cristal_roto", 0.35], [e.defensas.en("hambre"), "pop", 0.4], [e.defensas.en("dulce"), "moneda", 0.35]],
  alucina: [[e.alucina.en("tercer"), "golpe", 0.45], [e.alucina.en("alucinaciones"), "magia", 0.45]],
  randy: [[e.randy.en("1964"), "proyector", 0.4], [e.randy.en("randy"), "camara", 0.35], [e.randy.en("11"), "reloj", 0.45]],
  horas: [[e.horas.en("dificultad"), "negacion", 0.35], [e.horas.en("veia"), "magia", 0.35], [e.horas.en("luego"), "puff", 0.35], [e.horas.en("14"), "campana", 0.4]],
  guinness: [[e.guinness.en("peligroso"), "alarma", 0.3], [e.guinness.en("guinness"), "papel", 0.4], [e.guinness.en("record"), "golpe", 0.5]],
  mito1: [[e.mito1.en("mito"), "golpe", 0.45], [e.mito1.en("cafe"), "vertido", 0.4], [e.mito1.en("falso"), "error", 0.45], [e.mito1.en("horas"), "caida", 0.4]],
  mito2: [[e.mito2.en("mito"), "golpe", 0.45], [e.mito2.en("semana"), "papel", 0.4], [e.mito2.en("falso"), "error", 0.45], [e.mito2.en("parte"), "ding", 0.35]],
  final: [[0, "brisa", 0.3], [e.final.en("conducir"), "golpe", 0.4], [e.final.en("haces"), "golpe", 0.4], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
