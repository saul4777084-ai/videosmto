import episodio1 from "./episodio1.json";
import episodio2 from "./episodio2.json";

export type Animal = "lobo" | "leon" | "hipo" | "cocodrilo" | "trex" | "megalodon";
export type Objeto = "lata" | "nuez" | "huevo" | "sandia" | "calabaza" | "coco" | "ladrillo" | "bolos" | "coche" | "hormigon" | "meteorito";
export type Prueba = { animal: Animal; objeto: Objeto; entra: number; aprieta: number; fin: number; sale: number };

const lim = (x: number) => Math.max(0, Math.min(1, x));

// Curva de fuerza al apretar (0–1). La última prueba sube deprisa y después cuesta cada vez más (tensión).
// OJO: scripts/audio_mordida.py usa la misma fórmula para el tono; si se cambia aquí, cambiar allí.
export const curva = (u: number, final: boolean) => (final ? 0.7 * (1 - Math.pow(1 - lim(u * 3), 3)) + 0.3 * lim(u) : 1 - Math.pow(1 - lim(u), 2.2));

type Datos = {
  titulo: string;
  cierre: string;
  pregunta: string;
  animales: Partial<Record<Animal, { nombre: string; max: number }>>;
  objetos: Partial<Record<Objeto, { nombre: string; limite: number }>>;
  pruebas: Prueba[];
};

// Los objetos van en el JSON de menos a más duros: el último corona el tubo.
const crearEpisodio = (numero: number, datos: Datos) => {
  const pruebas = datos.pruebas;
  const orden = Object.keys(datos.objetos) as Objeto[];
  const animal = (a: Animal) => datos.animales[a]!;
  const objeto = (o: Objeto) => datos.objetos[o]!;
  let duracion = 0;
  const inicios = pruebas.map((p) => {
    const ini = duracion;
    duracion += p.entra + p.aprieta + p.fin + p.sale;
    return ini;
  });
  const ultima = pruebas.length - 1;
  const rompe = (p: Prueba) => animal(p.animal).max >= objeto(p.objeto).limite;
  const tope = (p: Prueba) => Math.min(animal(p.animal).max, objeto(p.objeto).limite);
  const fuerzaEn = (p: Prueba, f: number, final: boolean) => {
    const t = f - p.entra;
    if (t <= 0) return 0;
    if (t < p.aprieta) return tope(p) * curva(t / p.aprieta, final);
    const s = t - p.aprieta;
    if (rompe(p)) return tope(p) * (1 - lim((s - 8) / 8));
    if (final) return tope(p);
    return tope(p) * (1 - lim((s - p.fin + 6) / 8));
  };
  // récord acumulado hasta el fotograma global
  const recordEn = (frame: number) => {
    let r = 0;
    pruebas.forEach((p, i) => {
      const f = frame - inicios[i];
      if (f <= p.entra) return;
      r = Math.max(r, tope(p) * curva((f - p.entra) / p.aprieta, i === ultima));
    });
    return r;
  };
  return { ...datos, numero, pruebas, orden, animal, objeto, inicios, duracion, ultima, rompe, tope, fuerzaEn, recordEn };
};

export type Episodio = ReturnType<typeof crearEpisodio>;
export const EPISODIO_1 = crearEpisodio(1, episodio1 as Datos);
export const EPISODIO_2 = crearEpisodio(2, episodio2 as Datos);
