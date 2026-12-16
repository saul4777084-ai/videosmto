import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "whoosh", 0.3], [e.gancho.en("libero"), "golpe", 0.45], [e.gancho.en("cinco"), "pop", 0.4]],
  caracas: [[e.caracas.en("Caracas"), "pop", 0.4], [e.caracas.en("1783"), "toc", 0.45], [e.caracas.en("rica"), "moneda", 0.4]],
  jamaica: [[e.jamaica.en("1813"), "toc", 0.45], [e.jamaica.en("recuperaron"), "error", 0.35], [e.jamaica.en("huir"), "olas", 0.35]],
  andes: [[e.andes.en("1819"), "toc", 0.45], [e.andes.en("Andes"), "viento", 0.4], [e.andes.en("ejercito"), "pasos", 0.4]],
  boyaca: [[e.boyaca.en("Boyaca"), "explosion", 0.3], [e.boyaca.en("Bogota"), "exito", 0.4]],
  grancolombia: [[e.grancolombia.en("Gran"), "subida", 0.4], [e.grancolombia.en("gigante"), "campana", 0.35]],
  carabobo: [[e.carabobo.en("1821"), "toc", 0.45], [e.carabobo.en("Carabobo"), "explosion", 0.3], [e.carabobo.en("Venezuela"), "exito", 0.4]],
  pichincha: [[e.pichincha.en("Sucre"), "metal", 0.4], [e.pichincha.en("Pichincha"), "explosion", 0.3], [e.pichincha.en("1822"), "toc", 0.45]],
  guayaquil: [[e.guayaquil.en("Guayaquil"), "pop", 0.4], [e.guayaquil.en("San"), "whoosh", 0.35], [e.guayaquil.en("libertador"), "brillo", 0.4]],
  ayacucho: [[e.ayacucho.en("1824"), "toc", 0.45], [e.ayacucho.en("Junin"), "metal", 0.4], [e.ayacucho.en("Ayacucho"), "explosion", 0.3], [e.ayacucho.en("Peru"), "exito", 0.4]],
  bolivia: [[e.bolivia.en("nombre"), "papel", 0.4], [e.bolivia.en("Bolivia"), "campana", 0.4]],
  muerte: [[e.muerte.en("Murio"), "latido", 0.45], [e.muerte.en("1830"), "toc", 0.45], [e.muerte.en("rompia"), "cristal_roto", 0.35]],
  final: [[0, "whoosh", 0.3], [e.final.en("Comenta"), "tecla", 0.4], [e.final.en("Comenta") + 8, "notificacion", 0.4]],
};
