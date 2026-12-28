import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("1500"), "moneda", 0.4], [e.gancho.en("miope"), "boing", 0.35]],
  lanzamiento: [[e.lanzamiento.en("hubble"), "brillo", 0.35], [e.lanzamiento.en("autobus"), "pop", 0.3], [e.lanzamiento.en("discovery"), "explosion", 0.35]],
  borrosas: [[e.borrosas.en("helado"), "congelar", 0.35], [e.borrosas.en("borrosas"), "error", 0.35]],
  espejo: [[e.espejo.en("espejo"), "cristal", 0.35], [e.espejo.en("bordes"), "negacion", 0.3]],
  micras: [[e.micras.en("2"), "tic", 0.4], [e.micras.en("pelo"), "magia", 0.3]],
  culpa: [[e.culpa.en("maquina"), "metal", 0.35], [e.culpa.en("13"), "clic", 0.4]],
  burla: [[e.burla.en("hazmerreir"), "boing", 0.35], [e.burla.en("cine"), "proyector", 0.35]],
  gafas: [[e.gafas.en("siete"), "whoosh", 0.3], [e.gafas.en("gafas"), "exito", 0.35]],
  nitidas: [[e.nitidas.en("cinco"), "tecla", 0.3], [e.nitidas.en("fotos"), "camara", 0.4], [e.nitidas.en("boca"), "magia", 0.35]],
  campo: [[e.campo.en("vacio"), "brisa", 0.3], [e.campo.en("3000"), "brillo", 0.45]],
  edad: [[e.edad.en("35"), "reloj", 0.35], [e.edad.en("13800"), "campana", 0.35]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
