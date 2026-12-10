import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "golpe", 0.45], [10, "pop", 0.35], [17, "pop", 0.35], [24, "pop", 0.35], [31, "pop", 0.35], [38, "pop", 0.35], [e.gancho.en("error"), "error", 0.4], [e.gancho.en("millones"), "brillo", 0.4]],
  radar: [[e.radar.en("1945"), "proyector", 0.35], [e.radar.en("radares"), "alarma", 0.2], [e.radar.en("chocolatina"), "pop", 0.4], [e.radar.en("derretido"), "gota", 0.45]],
  palomitas: [[e.palomitas.en("maiz"), "pop", 0.35], [e.palomitas.en("palomitas"), "pop", 0.5], [e.palomitas.en("palomitas") + 4, "pop", 0.45], [e.palomitas.en("palomitas") + 9, "pop", 0.45], [e.palomitas.en("palomitas") + 15, "pop", 0.4], [e.palomitas.en("microondas"), "ding", 0.45]],
  sacarina: [[e.sacarina.en("1879"), "proyector", 0.35], [e.sacarina.en("manos"), "negacion", 0.35], [e.sacarina.en("dulcisimo"), "brillo", 0.45], [e.sacarina.en("sacarina"), "golpe", 0.45]],
  playdoh: [[e.playdoh.en("play-doh"), "boing", 0.4], [e.playdoh.en("hollin"), "papel", 0.4], [e.playdoh.en("dejo"), "error", 0.35], [e.playdoh.en("juguete"), "exito", 0.45]],
  pegamento: [[e.pegamento.en("1968"), "proyector", 0.35], [e.pegamento.en("superfuerte"), "metal", 0.35], [e.pegamento.en("apenas") + 6, "caida", 0.45], [e.pegamento.en("pegaba"), "boing", 0.35]],
  posit: [[e.posit.en("art"), "papel", 0.4], [e.posit.en("marcapaginas"), "pop", 0.4], [e.posit.en("posits"), "golpe", 0.45], [e.posit.en("posits") + 6, "papel", 0.35]],
  fleming: [[e.fleming.en("1928"), "proyector", 0.35], [e.fleming.en("vacaciones"), "pasos", 0.4], [e.fleming.en("limpiar"), "cristal", 0.3]],
  moho: [[e.moho.en("moho"), "burbujas", 0.4], [e.moho.en("bacterias"), "puff", 0.4], [e.moho.en("penicilina"), "golpe", 0.5], [e.moho.en("antibiotico"), "exito", 0.4]],
  vidas: [[e.vidas.en("antibioticos"), "latido", 0.4], [e.vidas.en("millones"), "brillo", 0.45], [e.vidas.en("vidas"), "campana", 0.35]],
  final: [[0, "whoosh", 0.25], [e.final.en("a"), "pop", 0.45], [e.final.en("b"), "pop", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
