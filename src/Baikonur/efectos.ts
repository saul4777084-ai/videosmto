import { Golpe } from "../comun/tipos";
import { ESCENARIOS, Ilustracion } from "./escenas";

// Cada sonido suena en la palabra (o el momento del mapa) que lo provoca
const e = ESCENARIOS;
export const EFECTOS: Record<Ilustracion, Golpe[]> = {
  gancho: [[10, "fuego", 0.35], [e.gancho.en("suyo...") - 6, "golpe", 0.35], [e.gancho.en("alquiler") - 6, "moneda", 0.4]],
  estepa: [[0, "whoosh", 0.3], [e.estepa.en("Baikonur,"), "pop", 0.4], [e.estepa.en("primer"), "ding", 0.3]],
  tren: [[0, "whoosh", 0.3], [e.tren.en("1955,"), "toc", 0.35], [e.tren.en("tren"), "tren", 0.35]],
  espias: [[0, "swoosh", 0.3], [e.espias.en("nombre"), "papel", 0.35], [e.espias.en("nombre") + 4, "toc", 0.45]],
  sputnik: [[e.sputnik.en("Sputnik") + 2, "fuego", 0.35], [e.sputnik.en("Sputnik") + 30, "tic", 0.4], [e.sputnik.en("Gagarin") + 2, "fuego", 0.35], [e.sputnik.en("Gagarin"), "pop", 0.35]],
  urss: [[e.urss.en("1991"), "toc", 0.35], [e.urss.en("desaparecio..."), "cristal_roto", 0.3], [e.urss.en("nuevo:") - 6, "pop", 0.35]],
  alquiler: [[0, "whoosh", 0.3], [e.alquiler.en("alquila:") - 4, "papel", 0.45], [e.alquiler.en("115"), "caja_registradora", 0.35], [e.alquiler.en("2050.") - 2, "golpe", 0.45]],
  ciudad: [[0, "whoosh", 0.3], [e.ciudad.en("Rusia"), "pop", 0.35], [e.ciudad.en("rublos.") - 6, "moneda", 0.4]],
  piezas: [[0, "whoosh", 0.3], [e.piezas.en("estepa,") - 20, "caida", 0.35], [e.piezas.en("toxico.") - 4, "alarma", 0.25]],
  astronautas: [[0, "whoosh", 0.3], [e.astronautas.en("2011"), "pop", 0.35], [e.astronautas.en("todos"), "fuego", 0.4]],
  aterrizaje: [[e.aterrizaje.en("capsula") - 4, "viento", 0.35], [e.aterrizaje.en("estepa.") + 4, "tierra", 0.35]],
  vostochni: [[0, "whoosh", 0.3], [e.vostochni.en("Vostochni,") - 6, "swoosh", 0.35], [e.vostochni.en("Vostochni,"), "pop", 0.4]],
  final: [[6, "fuego", 0.3], [e.final.en("Comenta."), "tecla", 0.4], [e.final.en("Comenta.") + 8, "notificacion", 0.4]],
};
