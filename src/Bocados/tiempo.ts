import datos from "./episodio1.json";

export type Quien = keyof typeof datos.personajes;
export type Cosa = keyof typeof datos.objetos;
export type Prueba = { quien: Quien; objeto: Cosa; ok: boolean; entra: number; aprieta: number; fin: number };

export const MARCA = datos.marca;
export const NOMBRES = datos.personajes;
export const COSAS = datos.objetos;
export const ORDEN = Object.keys(COSAS) as Cosa[];
export const PRUEBAS = datos.pruebas as Prueba[];

let suma = 0;
export const INICIOS = PRUEBAS.map((p) => {
  const i = suma;
  suma += p.entra + p.aprieta + p.fin;
  return i;
});
export const INICIO_FINAL = suma; // el agujero negro se traga la pantalla
export const DURACION_BOCADOS = suma + datos.final;
export const PERDIDOS = 3; // dientes que salen volando en cada derrota
