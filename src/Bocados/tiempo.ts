import datos1 from "./episodio1.json";
import datos2 from "./episodio2.json";
import datos3 from "./episodio3.json";

export type Quien = keyof typeof datos1.personajes | keyof typeof datos2.personajes | keyof typeof datos3.personajes;
export type Cosa = keyof typeof datos1.objetos | keyof typeof datos2.objetos | keyof typeof datos3.objetos;
export type Prueba = { quien: Quien; objeto: Cosa; ok: boolean; entra: number; aprieta: number; fin: number };

export const NOMBRES: Record<Quien, string> = { ...datos1.personajes, ...datos2.personajes, ...datos3.personajes };
export const COSAS: Record<Cosa, string> = { ...datos1.objetos, ...datos2.objetos, ...datos3.objetos };
export const PERDIDOS = 3; // dientes que salen volando en cada derrota

const crearEpisodio = (numero: number, d: { objetos: object; pruebas: unknown[]; final: number }) => {
  const pruebas = d.pruebas as Prueba[];
  let suma = 0;
  const inicios = pruebas.map((p) => {
    const i = suma;
    suma += p.entra + p.aprieta + p.fin;
    return i;
  });
  return { numero, pruebas, inicios, orden: Object.keys(d.objetos) as Cosa[], inicioFinal: suma, duracion: suma + d.final };
};
export type Episodio = ReturnType<typeof crearEpisodio>;
export const EP1 = crearEpisodio(1, datos1);
export const EP2 = crearEpisodio(2, datos2);
export const EP3 = crearEpisodio(3, datos3); // sin nada de espacio

// atajos del episodio 1 (los usa la versión con ovni, Reel.tsx)
export const MARCA = datos1.marca;
export const ORDEN = EP1.orden;
export const PRUEBAS = EP1.pruebas;
export const INICIOS = EP1.inicios;
export const INICIO_FINAL = EP1.inicioFinal; // el agujero negro se traga la pantalla
export const DURACION_BOCADOS = EP1.duracion;
