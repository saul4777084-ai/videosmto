// Planos de «Felicidades, volviste con él»: segundo en que empieza cada uno y cómo entra.
export type Entrada = "corte" | "latigo" | "flash" | "zoom" | "fundido";
export type Toma = { id: string; t: number; entra?: Entrada };
export const DURACION = 73.6;
export const TOMAS: Toma[] = [
  { id: "a1", t: 0 },
  { id: "a2", t: 4.26, entra: "latigo" },
  { id: "b1", t: 7.55, entra: "zoom" },
  { id: "b2", t: 9.7, entra: "corte" },
  { id: "b3", t: 13.88, entra: "zoom" },
  { id: "c1", t: 16.6, entra: "corte" },
  { id: "c2", t: 18.36, entra: "flash" },
  { id: "d1", t: 21.3, entra: "latigo" },
  { id: "d2", t: 23.2, entra: "latigo" },
  { id: "d3", t: 24.9, entra: "latigo" },
  { id: "d4", t: 27.88, entra: "flash" },
  { id: "d5", t: 29.52, entra: "zoom" },
  { id: "e1", t: 31.05, entra: "latigo" },
  { id: "e2", t: 33.05, entra: "zoom" },
  { id: "f1", t: 37.35, entra: "latigo" },
  { id: "f2", t: 40.05, entra: "corte" },
  { id: "f3", t: 45.05, entra: "corte" },
  { id: "g1", t: 46.7, entra: "zoom" },
  { id: "g2", t: 49.06, entra: "corte" },
  { id: "g3", t: 52.2, entra: "latigo" },
  { id: "h1", t: 55.28, entra: "fundido" },
  { id: "h2", t: 59.92, entra: "latigo" },
  { id: "i1", t: 62.55, entra: "zoom" },
  { id: "i2", t: 65.08, entra: "corte" },
  { id: "j1", t: 68.62, entra: "fundido" },
];
