import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, FlechaG, Linea, NARANJA, Paises, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { Anio, camino, clamp, enRuta, k, P, Vineta } from "../MarcoPolo/Piezas";

// El canal de Panamá: la vuelta por el cabo de Hornos (roja) frente al atajo (dorado), el istmo en detalle y las esclusas.
const ORO = "#f2c230";
const ROJO = "#ff5a4a";
const NARANJA_CAJA = "#d9773a";
const VERDE_CAJA = "#156e46";
const AGUA = "#2f86c9";

export const L: Record<string, LonLat> = {
  ny: [-74.0, 40.7],
  sf: [-122.42, 37.77],
  hornos: [-67.27, -55.98],
  colon: [-79.9, 9.36],
  panama: [-79.52, 8.98],
  gatun: [-79.92, 9.27],
  miraflores: [-79.59, 9.0],
};

// rutas marítimas (aproximadas)
const R_HORNOS: LonLat[] = [
  L.ny, [-70, 35], [-62, 22], [-52, 12], [-38, 0], [-33.5, -8], [-37, -18], [-44, -26], [-53, -36], [-60, -45], [-64, -54], [-67.3, -56.6],
  [-72, -55.6], [-76.5, -50], [-76.5, -40], [-75, -30], [-77.5, -15], [-82, -5], [-90, 5], [-105, 15], [-115, 25], [-120.5, 33], L.sf,
];
const R_CANAL: LonLat[] = [[-79.92, 9.42], [-79.915, 9.33], L.gatun, [-79.86, 9.21], [-79.78, 9.16], [-79.7, 9.12], [-79.66, 9.07], [-79.62, 9.03], L.miraflores, [-79.56, 8.95], [-79.53, 8.87]];
const R_ATAJO: LonLat[] = [L.ny, [-72, 32], [-72.5, 26], [-74, 20.5], [-76, 15.5], [-79.92, 9.6], ...R_CANAL, [-80.5, 7.2], [-85, 9.5], [-88.5, 12], [-96, 15], [-106, 19.8], [-112, 24], [-117.5, 30.5], L.sf];
// lago Gatún (aprox.)
const LAGO: LonLat[] = [
  [-80.06, 9.25], [-79.95, 9.29], [-79.9, 9.25], [-79.84, 9.24], [-79.77, 9.21], [-79.72, 9.18], [-79.68, 9.13], [-79.65, 9.1], [-79.7, 9.08],
  [-79.76, 9.1], [-79.83, 9.11], [-79.9, 9.12], [-79.98, 9.15], [-80.06, 9.19],
];

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => <Tierra estilo="dibujo" fronteras={0.4} fuentes={["mundo", "america_norte", "sudamerica", "panama"]} {...props} />;

// buque de carga
const Buque: React.FC<{ x: number; y: number; escala?: number; ang?: number; f: number }> = ({ x, y, escala = 1, ang = 0, f }) => {
  const mira = Math.abs(ang) > 90 ? -1 : 1;
  const bob = Math.sin(f / 7) * 2;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${escala * mira} ${escala})`}>
      <path d="M -60 -6 L 62 -6 L 48 18 L -54 18 Z" fill="#b3262c" stroke="#3a0d0f" strokeWidth={4} />
      <rect x={-50} y={-30} width={22} height={24} fill="#2a64b8" stroke="#0e2440" strokeWidth={3} />
      <rect x={-26} y={-30} width={22} height={24} fill="#e7a832" stroke="#5a3a07" strokeWidth={3} />
      <rect x={-2} y={-30} width={22} height={24} fill="#3a9a5a" stroke="#123d22" strokeWidth={3} />
      <rect x={26} y={-48} width={22} height={42} fill="#f4f1ea" stroke="#3a3a3a" strokeWidth={3} />
      <rect x={30} y={-42} width={14} height={7} fill="#2c4a6a" />
    </g>
  );
};

const BuqueEnRuta: React.FC<{ cam: CamaraT; ruta: LonLat[]; t: number; f: number; escala?: number }> = ({ cam, ruta, t, f, escala = 0.8 }) => {
  if (t <= 0) return null;
  const p = enRuta(cam, ruta, t);
  if (!p) return null;
  return <Buque x={p.x} y={p.y - 14} ang={p.ang} f={f} escala={escala} />;
};

// trazo de una línea (lon/lat) a puntos de pantalla
const linea = (cam: CamaraT, ruta: LonLat[]) =>
  ruta
    .map((ll) => aPantallaT(cam, ll))
    .filter((p): p is [number, number] => p !== null)
    .map((p) => p.join(","))
    .join(" ");

const Lago: React.FC<{ cam: CamaraT; op: number }> = ({ cam, op }) =>
  op > 0 ? <polygon points={linea(cam, LAGO)} fill={AGUA} opacity={op} stroke="#bfe3ff" strokeWidth={3} strokeLinejoin="round" /> : null;

// contador de kilómetros
const Km: React.FC<{ f: number; desde: number; dur: number; hasta: number; y: number; color?: string; tam?: number }> = ({ f, desde, dur, hasta, y, color = ORO, tam = 120 }) => {
  if (f < desde) return null;
  const v = Math.round(interpolate(f, [desde, desde + dur], [0, hasta], clamp) / 100) * 100;
  return <Titular f={f} inicio={desde} texto={`${String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} KM`} y={y} tam={tam} color={color} />;
};

// esquema lateral de las esclusas: el barco sube 26 m hasta el lago y vuelve a bajar
const Esclusas: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const MAR = 1080;
  const LAGO_Y = 1080 - 26 * 11; // 11 px por metro
  const pasos = [
    { x0: 0, x1: 230, y: MAR },
    { x0: 230, x1: 320, y: MAR - 95 },
    { x0: 320, x1: 410, y: MAR - 190 },
    { x0: 410, x1: 680, y: LAGO_Y },
    { x0: 680, x1: 770, y: MAR - 190 },
    { x0: 770, x1: 860, y: MAR - 95 },
    { x0: 860, x1: 1080, y: MAR },
  ];
  const x = 60 + t * 960;
  // nivel del agua bajo el barco: sube o baja dentro de cada cámara
  let yAgua = MAR;
  for (let i = 0; i < pasos.length; i++) {
    const p = pasos[i];
    if (x >= p.x0 && x < p.x1) {
      const prev = pasos[Math.max(0, i - 1)].y;
      yAgua = i === 0 || i === 6 ? p.y : interpolate(x, [p.x0, p.x0 + (p.x1 - p.x0) * 0.6], [prev, p.y], clamp);
    }
  }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={560} width={1080} height={700} fill="rgba(10,26,48,0.82)" rx={0} />
      {/* terreno */}
      <path d={`M 0 1240 L 0 ${MAR + 30} ${pasos.map((p) => `L ${p.x0} ${p.y + 30} L ${p.x1} ${p.y + 30}`).join(" ")} L 1080 ${MAR + 30} L 1080 1240 Z`} fill="#5d8a3a" />
      {/* agua por tramos */}
      {pasos.map((p, i) => (
        <rect key={i} x={p.x0} y={p.y} width={p.x1 - p.x0} height={30} fill={AGUA} />
      ))}
      {/* compuertas */}
      {[230, 320, 410, 680, 770, 860].map((g) => (
        <rect key={g} x={g - 5} y={Math.min(...pasos.filter((p) => p.x0 === g || p.x1 === g).map((p) => p.y)) - 30} width={10} height={70} fill="#2b2b2b" stroke="#f2c230" strokeWidth={2} />
      ))}
      <text x={110} y={MAR + 80} fill="#fff" fontFamily="system-ui" fontWeight={900} fontSize={34} textAnchor="middle">
        ATLÁNTICO
      </text>
      <text x={970} y={MAR + 80} fill="#fff" fontFamily="system-ui" fontWeight={900} fontSize={34} textAnchor="middle">
        PACÍFICO
      </text>
      <text x={545} y={LAGO_Y + 80} fill="#fff" fontFamily="system-ui" fontWeight={900} fontSize={34} textAnchor="middle">
        LAGO GATÚN
      </text>
      {/* cota de 26 m */}
      <line x1={470} y1={LAGO_Y} x2={470} y2={MAR} stroke={ORO} strokeWidth={5} strokeDasharray="14 10" opacity={interpolate(t, [0.3, 0.4], [0, 1], clamp)} />
      <text x={490} y={(LAGO_Y + MAR) / 2 + 60} fill={ORO} fontFamily="Georgia, serif" fontWeight={900} fontSize={60} opacity={interpolate(t, [0.3, 0.4], [0, 1], clamp)}>
        26 m
      </text>
      <Buque x={x} y={yAgua - 16} f={f} escala={0.85} />
    </svg>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(-79.72, 9.12, 70), P(-79.72, 9.12, 58));
    const t = k(f, 4, e.dur - 20);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Lago cam={cam} op={1} />
              <FlechaG cam={cam} ruta={R_CANAL} t={t} color={ORO} grosor={14} />
              <BuqueEnRuta cam={cam} ruta={R_CANAL} t={t} f={f} escala={1.1} />
              <Ciudad cam={cam} ll={L.colon} nombre="Atlántico" f={f} inicio={6} lado="der" tam={30} />
              <Ciudad cam={cam} ll={[-79.53, 8.87]} nombre="Pacífico" f={f} inicio={e.en("cambio")} lado="izq" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="Un atajo de 80 km" y={250} tam={58} />
        <Titular f={f} inicio={e.en("cambio")} texto={"CAMBIÓ\nEL MUNDO"} y={330} tam={120} />
        <Caja f={f} inicio={e.en("comercio")} texto="El canal de Panamá" y={1640} fondo={NARANJA_CAJA} tam={56} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  hornos: ({ f }) => {
    const e = esc.hornos;
    const cam = camino(f, 0, e.dur, P(-79.72, 9.12, 6), P(-78, -10, 1.2, 1060));
    const t = k(f, e.en("bajar") - 30, e.dur - e.en("bajar") + 50);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_HORNOS} t={t} color={ROJO} grosor={10} />
              <BuqueEnRuta cam={cam} ruta={R_HORNOS} t={t} f={f} escala={0.55} />
              <Ciudad cam={cam} ll={L.ny} nombre="Nueva York" f={f} inicio={e.en("Nueva")} lado="der" tam={28} />
              <Ciudad cam={cam} ll={L.sf} nombre="San Francisco" f={f} inicio={e.en("Francisco")} lado="der" tam={28} />
              <Ciudad cam={cam} ll={L.hornos} nombre="Cabo de Hornos" f={f} inicio={e.en("Hornos")} lado="der" tam={28} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("Antes")} texto="Antes del canal" y={1150} x={270} fondo="rgba(14,16,22,0.92)" tam={44} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  km22: ({ f }) => {
    const e = esc.km22;
    const cam = camino(f, 0, e.dur, P(-78, -10, 1.2, 1060), P(-78, -10, 1.22, 1060));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_HORNOS} t={1} color={ROJO} grosor={10} />
              <Ciudad cam={cam} ll={L.ny} nombre="Nueva York" f={f} inicio={0} lado="der" tam={28} />
              <Ciudad cam={cam} ll={L.sf} nombre="San Francisco" f={f} inicio={0} lado="der" tam={28} />
              <Ciudad cam={cam} ll={L.hornos} nombre="Cabo de Hornos" f={f} inicio={0} lado="der" tam={28} hundida={e.en("peligrosos")} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Km f={f} desde={2} dur={e.en("kilometros") + 6} hasta={22000} y={1730} color={ROJO} tam={96} />
        <Sello f={f} inicio={e.en("peligrosos")} texto="Tormentas" x={270} y={1300} tam={60} giro={-8} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  franceses: ({ f }) => {
    const e = esc.franceses;
    const cam = camino(f, 0, e.dur, P(-78, -10, 1.22, 1060), P(-79.72, 9.1, 22));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={L.colon} nombre="Colón" f={f} inicio={e.en("Panama") - 10} lado="izq" tam={32} />
              <Ciudad cam={cam} ll={L.panama} nombre="Ciudad de Panamá" f={f} inicio={e.en("Panama") - 6} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("franceses")} texto={"LOS FRANCESES"} y={1220} tam={104} />
        <Caja f={f} inicio={e.en("Suez")} texto="Los del canal de Suez" y={1380} fondo="#1d4f91" tam={48} giro={-2} />
        <Anio f={f} inicio={e.en("1881")} texto="1881" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  selva: ({ f }) => {
    const e = esc.selva;
    const cam = camino(f, 0, e.dur, P(-79.72, 9.1, 22), P(-79.72, 9.12, 40));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <FlechaG cam={cam} ruta={R_CANAL} t={interpolate(f, [0, e.dur], [0.15, 0.4], clamp)} color="#c9c9c9" grosor={12} />}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("selva")} texto="Selva" y={1150} x={300} fondo={VERDE_CAJA} tam={52} giro={-4} />
        <Caja f={f} inicio={e.en("malaria")} texto="Malaria" y={1260} x={720} fondo="#7a1f1f" tam={52} giro={3} />
        <Caja f={f} inicio={e.en("fiebre")} texto="Fiebre amarilla" y={1370} x={540} fondo="#b88a12" tam={52} giro={-2} />
        <Titular f={f} inicio={e.en("miles")} texto={"MILES DE\nMUERTOS"} y={1470} tam={96} color="#ff8a80" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  ruina: ({ f }) => {
    const e = esc.ruina;
    const cam = camino(f, 0, e.dur, P(-79.72, 9.12, 40), P(-79.72, 9.12, 34));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <FlechaG cam={cam} ruta={R_CANAL} t={0.4} color="#9a9a9a" grosor={12} />}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={e.en("arruinaron")} texto="Quiebra" x={540} y={1300} tam={96} giro={-10} />
        <Caja f={f} inicio={e.en("abandonaron")} texto="Obra abandonada" y={1480} fondo="rgba(14,16,22,0.92)" tam={50} />
        <Anio f={f} inicio={e.en("1889")} texto="1889" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  separacion: ({ f }) => {
    const e = esc.separacion;
    const cam = camino(f, 0, e.dur, P(-79.72, 9.12, 34), P(-77, 7.5, 5.2));
    const se = e.en("separo");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Colombia"]} color="37,99,235" f={f} inicio={e.en("Colombia") - 4} />
              <Paises trazo={trazo} nombres={["Panama"]} color={NARANJA} f={f} inicio={se} />
              <Rotulo cam={cam} ll={[-80.3, 8.4]} texto="Panamá" f={f} inicio={se + 4} tam={50} />
              <Rotulo cam={cam} ll={[-74.5, 5.5]} texto="Colombia" f={f} inicio={e.en("Colombia")} tam={50} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("apoyo")} texto="Con apoyo de EE. UU." y={1430} fondo="#1d4f91" tam={50} giro={-2} />
        <Anio f={f} inicio={e.en("1903")} texto="1903" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  eeuu: ({ f }) => {
    const e = esc.eeuu;
    const cam = camino(f, 0, e.dur, P(-77, 7.5, 5.2), P(-79.72, 9.12, 40));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <FlechaG cam={cam} ruta={R_CANAL} t={k(f, 10, e.dur)} color={ORO} grosor={14} />}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("estadounidenses")} texto={"ESTADOS\nUNIDOS"} y={1220} tam={112} />
        <Caja f={f} inicio={e.en("retomaron")} texto="Retoma la obra" y={1480} fondo={VERDE_CAJA} tam={50} giro={-2} />
        <Anio f={f} inicio={e.en("1904")} texto="1904" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  esclusas: ({ f }) => {
    const e = esc.esclusas;
    const cam = P(-79.72, 9.12, 40);
    const es = e.en("esclusas");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <FlechaG cam={cam} ruta={R_CANAL} t={1} color={ORO} grosor={14} />}
        </Mapa>
        <Vineta />
        {f >= es - 20 && <Esclusas f={f} t={interpolate(f, [es - 10, e.dur + 40], [0, 0.6], clamp)} />}
        <Linea f={f} inicio={e.en("montanas")} texto="No podían bajar las montañas…" y={1310} tam={46} />
        <Titular f={f} inicio={e.en("barcos")} texto={"SUBIERON\nLOS BARCOS"} y={1380} tam={100} />
        <Caja f={f} inicio={e.en("26")} texto="+26 metros" y={1700} fondo={NARANJA_CAJA} tam={58} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  gatun: ({ f }) => {
    const e = esc.gatun;
    const cam = camino(f, 0, e.dur, P(-79.82, 9.18, 70), P(-79.82, 9.18, 62));
    const la = e.en("lago");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Lago cam={cam} op={interpolate(f, [la - 6, la + 14], [0, 1], clamp)} />
              <FlechaG cam={cam} ruta={R_CANAL} t={1} color={ORO} grosor={12} />
              <Rotulo cam={cam} ll={[-79.9, 9.19]} texto="Lago Gatún" f={f} inicio={e.en("Gatun")} tam={48} />
              <Ciudad cam={cam} ll={L.gatun} nombre="Esclusas de Gatún" f={f} inicio={2} lado="izq" tam={26} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("artificial")} texto="Lago artificial" y={1450} fondo={VERDE_CAJA} tam={54} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  apertura: ({ f }) => {
    const e = esc.apertura;
    const cam = camino(f, 0, e.dur, P(-79.82, 9.18, 40), P(-90, 12, 2.0, 1000));
    const t = k(f, 10, e.en("9.500") + 6);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_HORNOS} t={1} color="rgba(255,90,74,0.35)" grosor={8} />
              <FlechaG cam={cam} ruta={R_ATAJO} t={t} color={ORO} grosor={11} />
              <BuqueEnRuta cam={cam} ruta={R_ATAJO} t={t} f={f} escala={0.6} />
              <Ciudad cam={cam} ll={L.ny} nombre="Nueva York" f={f} inicio={20} lado="izq" tam={28} />
              <Ciudad cam={cam} ll={L.sf} nombre="San Francisco" f={f} inicio={30} lado="der" tam={28} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Km f={f} desde={e.en("redujo")} dur={e.en("9.500") - e.en("redujo") + 6} hasta={9500} y={1270} />
        <Linea f={f} inicio={e.en("redujo")} texto="antes: 22.000 km" y={1420} tam={44} color="#ff8a80" />
        <Anio f={f} inicio={e.en("1914")} texto="1914" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  panama99: ({ f }) => {
    const e = esc.panama99;
    const cam = camino(f, 0, e.dur, P(-90, 12, 2.0, 1000), P(-80, 8.6, 9));
    const pa = e.en("Panama");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Panama"]} color={NARANJA} f={f} inicio={pa - 6} />
              <FlechaG cam={cam} ruta={R_CANAL} t={1} color={ORO} grosor={10} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={pa} texto={"AHORA ES\nDE PANAMÁ"} y={1240} tam={110} />
        <Anio f={f} inicio={e.en("1999")} texto="1999" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, P(-79.72, 9.12, 50), P(-79.72, 9.12, 56));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Lago cam={cam} op={1} />
              <FlechaG cam={cam} ruta={R_CANAL} t={1} color={ORO} grosor={14} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Qué obra gigante" y={1240} tam={64} />
        <Titular f={f} inicio={10} texto="QUIERES VER?" y={1320} tam={110} />
        <Caja f={f} inicio={e.en("Comenta")} texto="Comenta" y={1640} fondo={NARANJA_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
