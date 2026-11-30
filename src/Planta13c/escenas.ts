// "Planta 13" (parte 3, final). Sigue donde acabó la parte 2 (src/Planta13b): el ascensor abierto y la mano
// en el espejo. Voz en public/voz/planta13-3.mp3 (procesada para que destaque sobre los efectos, con pausas
// entre frases); duración de cada escena y tiempo de cada palabra salen de tiempos.json (scripts/alinear_voz.py).
import { Escena, framesDe } from "../comun/tipos";
import alineado from "./tiempos.json";

export const CON_VOZ = true;
const COLA_FINAL = 2.2; // segundos extra al final para el cierre en iris

export type Ilustracion =
  | "cierran"
  | "sube"
  | "numero"
  | "marca"
  | "suena"
  | "arriba"
  | "descuelgan"
  | "frase"
  | "enciende"
  | "espaldas"
  | "detras"
  | "giro"
  | "otravez"
  | "apaga"
  | "manana"
  | "ultima"
  | "final";

const SIN_VOZ: Escena<Ilustracion>[] = [
  { ilustracion: "cierran", segundos: 3, texto: "No entro. Las puertas se cierran despacio.", clave: ["No", "entro."] },
  { ilustracion: "sube", segundos: 3, texto: "Y el ascensor sube solo hasta la trece.", clave: ["trece."] },
  { ilustracion: "numero", segundos: 3.5, texto: "En el cuaderno está el número del conserje anterior.", clave: ["número"] },
  { ilustracion: "marca", segundos: 3, texto: "Lo marco con los dedos temblando.", clave: ["temblando."] },
  { ilustracion: "suena", segundos: 4, texto: "Da señal… y algo empieza a sonar dentro del edificio.", clave: ["sonar"] },
  { ilustracion: "arriba", segundos: 2.5, texto: "Arriba. En la planta trece.", clave: ["trece."] },
  { ilustracion: "descuelgan", segundos: 2.5, texto: "Alguien descuelga.", clave: ["descuelga."] },
  { ilustracion: "frase", segundos: 4.5, texto: "Una voz muy bajita: «No dejes que te vea la cara.»", clave: ["cara.»"] },
  { ilustracion: "enciende", segundos: 3, texto: "Entonces el monitor se enciende solo.", clave: ["solo."] },
  { ilustracion: "espaldas", segundos: 2.5, texto: "Ella está dentro, de espaldas.", clave: ["espaldas."] },
  { ilustracion: "detras", segundos: 4, texto: "Y detrás de ella, en la cabina… estoy yo.", clave: ["yo."] },
  { ilustracion: "giro", segundos: 3.5, texto: "Me giro. Sigo en la portería. Solo.", clave: ["Solo."] },
  { ilustracion: "otravez", segundos: 4, texto: "Vuelvo a mirar. Ella ya no está de espaldas.", clave: ["no", "espaldas."] },
  { ilustracion: "apaga", segundos: 2.5, texto: "Y la pantalla se apaga.", clave: ["apaga."] },
  { ilustracion: "manana", segundos: 4, texto: "Por la mañana, el conserje nuevo encuentra el cuaderno.", clave: ["nuevo"] },
  { ilustracion: "ultima", segundos: 5.5, texto: "En la última página, con mi letra: «Si el ascensor sube a la trece… no lo llames.»", clave: ["mi", "letra:"] },
  { ilustracion: "final", segundos: 3, texto: "Fin. ¿Lo habrías adivinado?", clave: ["Fin."] },
];

export const ESCENAS: Escena<Ilustracion>[] = CON_VOZ
  ? SIN_VOZ.map((e, i) => {
      const fr = alineado.frases[i];
      if (fr.texto !== e.texto) throw new Error(`guion.json no coincide con la escena ${i + 1}: ${fr.texto}`);
      const ultima = i === SIN_VOZ.length - 1;
      return { ...e, segundos: fr.segundos + (ultima ? COLA_FINAL : 0), tiempos: fr.tiempos };
    })
  : SIN_VOZ;

export const DURACION_TOTAL = ESCENAS.reduce((t, e) => t + framesDe(e.segundos), 0);

// Frame (dentro de su escena) en que aparece una palabra, igual que lo calculan los subtítulos
export const en = (id: Ilustracion, palabra: string, n = 0) => {
  const e = ESCENAS.find((x) => x.ilustracion === id)!;
  const palabras = e.texto.split(" ");
  let k = -1;
  for (let i = 0, vistos = 0; i < palabras.length; i++) {
    if (palabras[i] === palabra && vistos++ === n) {
      k = i;
      break;
    }
  }
  if (k < 0) throw new Error(`"${palabra}" no está en: ${e.texto}`);
  if (e.tiempos) return Math.round(e.tiempos[k] * 30);
  return Math.round((k * framesDe(e.segundos) * 0.78) / palabras.length);
};
export const dur = (id: Ilustracion) => framesDe(ESCENAS.find((x) => x.ilustracion === id)!.segundos);
