import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { LonLat } from "../comun/Globo";
import { CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Rotulo } from "../comun/PiezasNapoleon";

// Muestras de los mapas realistas: satélite Sentinel-2 sin nubes (ESA WorldCover 2021, 10 m) en las regiones
// con zoom >= 6 (Europa, América del Norte, Sudamérica, México, valle de México, Panamá).
const P = (lon: number, lat: number, zoom: number, y = 1000): CamaraT => ({ lon, lat, zoom, y, plana: true });
const DUR = 60;

type Muestra = {
  titulo: string;
  cam: CamaraT;
  fuentes: React.ComponentProps<typeof Tierra>["fuentes"];
  estilo?: "satelite" | "mapa";
  ciudades?: { ll: LonLat; nombre: string; lado?: "izq" | "der" }[];
  rotulos?: { ll: LonLat; texto: string }[];
};

const MUESTRAS_R: Muestra[] = [
  {
    titulo: "Canal de Panamá",
    cam: P(-79.72, 9.15, 42),
    fuentes: ["mundo", "america_norte", "sudamerica", "panama"],
    ciudades: [
      { ll: [-79.9, 9.36], nombre: "Colón", lado: "izq" },
      { ll: [-79.52, 8.98], nombre: "Panamá", lado: "der" },
    ],
    rotulos: [{ ll: [-79.95, 9.15], texto: "Lago Gatún" }],
  },
  {
    titulo: "Valle de México",
    cam: P(-99.05, 19.45, 34),
    fuentes: ["mundo", "america_norte", "mexico", "valle"],
    ciudades: [{ ll: [-99.13, 19.43], nombre: "Ciudad de México", lado: "der" }],
    rotulos: [{ ll: [-98.63, 19.05], texto: "Popocatépetl" }],
  },
  {
    titulo: "Los Andes",
    cam: P(-74, 5.5, 5.2),
    fuentes: ["mundo", "america_norte", "sudamerica"],
    ciudades: [
      { ll: [-74.07, 4.71], nombre: "Bogotá", lado: "der" },
      { ll: [-75.56, 6.25], nombre: "Medellín", lado: "izq" },
    ],
  },
  {
    titulo: "Italia",
    cam: P(12.5, 42, 5.4),
    fuentes: ["mundo", "europa"],
    ciudades: [
      { ll: [12.5, 41.9], nombre: "Roma", lado: "der" },
      { ll: [14.25, 40.85], nombre: "Nápoles", lado: "der" },
    ],
  },
  {
    titulo: "Europa",
    cam: P(10, 47, 2.3),
    fuentes: ["mundo", "europa"],
    ciudades: [
      { ll: [2.35, 48.86], nombre: "París", lado: "izq" },
      { ll: [-3.7, 40.42], nombre: "Madrid", lado: "der" },
    ],
  },
  {
    titulo: "Estilo «mapa»",
    cam: P(-62, -18, 1.6),
    fuentes: ["mundo", "america_norte", "sudamerica"],
    estilo: "mapa",
  },
];
export const MUESTRAS_REALISTAS = MUESTRAS_R.length * DUR;

const Una: React.FC<{ m: Muestra }> = ({ m }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Tierra camara={m.cam} f={f + 100} estilo={m.estilo ?? "satelite"} fuentes={m.fuentes} fronteras={0.35}>
        {() => (
          <>
            {m.rotulos?.map((r) => <Rotulo key={r.texto} cam={m.cam} ll={r.ll} texto={r.texto} f={100} inicio={0} tam={44} />)}
            {m.ciudades?.map((c) => <Ciudad key={c.nombre} cam={m.cam} ll={c.ll} nombre={c.nombre} f={100} inicio={0} lado={c.lado} tam={34} />)}
          </>
        )}
      </Tierra>
      <Caja f={100} inicio={0} texto={m.titulo} y={1600} fondo="#d9773a" tam={60} giro={-2} />
      <Creditos />
    </AbsoluteFill>
  );
};

export const MuestrasRealistas: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b2a4a" }}>
    {MUESTRAS_R.map((m, i) => (
      <Sequence key={m.titulo} from={i * DUR} durationInFrames={DUR}>
        <Una m={m} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
