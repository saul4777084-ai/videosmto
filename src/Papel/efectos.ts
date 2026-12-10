import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra que lo provoca (volúmenes bajos para no tapar la voz)
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[0, "papel", 0.45], [e.gancho.en("42"), "subida", 0.4], [e.gancho.en("luna"), "magia", 0.45]],
  grosor: [[e.grosor.en("folio"), "papel", 0.5], [e.grosor.en("decima"), "pop", 0.4], [e.grosor.en("milimetro"), "ding", 0.35]],
  duplica: [[e.duplica.en("cada"), "papel", 0.45], [e.duplica.en("doblas"), "papel", 0.45], [e.duplica.en("grosor"), "papel", 0.45], [e.duplica.en("duplica"), "golpe", 0.45]],
  diez: [[e.diez.en("10"), "pop", 0.4], [e.diez.en("dobleces"), "subida", 0.3], [e.diez.en("centimetros"), "ding", 0.4]],
  torre: [[e.torre.en("23"), "subida", 0.4], [e.torre.en("rascacielos"), "pop", 0.35], [e.torre.en("mundo"), "exito", 0.4]],
  espacio: [[0, "viento", 0.3], [e.espacio.en("30"), "subida", 0.35], [e.espacio.en("espacio"), "brillo", 0.45]],
  luna: [[e.luna.en("42"), "subida", 0.4], [e.luna.en("luna"), "magia", 0.45], [e.luna.en("440000"), "tic", 0.35], [e.luna.en("kilometros"), "golpe", 0.45]],
  sol: [[e.sol.en("51"), "whoosh", 0.4], [e.sol.en("llegaria"), "fuego", 0.3], [e.sol.en("sol"), "explosion", 0.3]],
  centimo: [[e.centimo.en("exponencial"), "golpe", 0.4], [e.centimo.en("centimo"), "moneda", 0.5], [e.centimo.en("duplica"), "subida", 0.35], [e.centimo.en("dias"), "moneda", 0.35], [e.centimo.en("millones"), "caja_registradora", 0.45]],
  record: [[e.record.en("real"), "boing", 0.35], [e.record.en("12"), "golpe", 0.45], [e.record.en("papel"), "papel", 0.45], [e.record.en("kilometro"), "whoosh", 0.4]],
  final: [[0, "brisa", 0.3], [e.final.en("tu"), "pop", 0.4], [e.final.en("pruebalo"), "papel", 0.45], [e.final.en("comenta"), "tecla", 0.35], [e.final.en("sigueme"), "clic", 0.45], [e.final.en("sigueme") + 8, "notificacion", 0.4]],
};
