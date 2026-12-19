import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, SERIF, Titular, Zona } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { camino, clamp, cw, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Reloj } from "../Titanic/Objetos";
import { Billetes, Selva } from "./Objetos";

// Los 5 países más grandes del mundo con el mapa del último vídeo (Ricos): satélite realista con más brillo (1.2)
// y el mar algo más claro (0.35). Pocos objetos: el mapa manda (solo Plutón, el sol y la luna, porque el guion los nombra).
const BRILLO = 1.2;
const MAR = 0.35;
const ORO = "242,194,48";
const ROJO_CAJA = "#b71c1c";

const L: Record<string, LonLat> = {
  brasil: [-53, -10],
  china: [104, 35],
  eeuu: [-98, 39],
  canada: [-105, 60],
  rusia: [97, 62],
  pekin: [116.4, 39.9],
  kaliningrado: [20.5, 54.7],
  kamchatka: [158.65, 53.02],
  moscu: [37.62, 55.75],
};

// globo (sin plana) para el principio y el final
const globo = (lon: number, lat: number, zoom = 1.15): CamaraT => ({ lon, lat, zoom, y: 900 });
const BRASIL = P(-54, -14, 2.4, 860);
const SUDAMERICA = P(-60, -20, 1.6, 900);
const CHINA = P(103, 36, 2.1, 860);
const EEUU = P(-118, 50, 1.05, 860);
const ALASKA = P(-152, 63, 3.0, 860);
const CANADA = P(-98, 62, 1.45, 860);
const RUSIA = P(100, 62, 0.72, 860);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} mar={MAR} fronteras={0.5} fuentes={["mundo", "europa", "asia", "america_norte", "sudamerica"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const anillo = (p: LonLat[]): LonLat[] => {
  const r = cw(p);
  return [...r, r[0]];
};
const franja = (lon0: number, lon1: number, lat0: number, lat1: number) =>
  anillo([[lon0, lat0], [lon1, lat0], [lon1, lat1], [lon0, lat1]]);

const tramos = (f: number, puntos: [number, CamaraT][]) => {
  for (let i = 0; i < puntos.length - 1; i++) {
    if (f <= puntos[i + 1][0] || i === puntos.length - 2) return camino(f, puntos[i][0], puntos[i + 1][0], puntos[i][1], puntos[i + 1][1]);
  }
  return puntos[0][1];
};

// chincheta dorada con el puesto
const Pin: React.FC<{ cam: CamaraT; ll: LonLat; n: number; f: number; inicio: number; dx?: number; dy?: number }> = ({ cam, ll, n, f, inicio, dx = 0, dy = -80 }) => {
  if (f < inicio) return null;
  const p = aPantallaT(cam, ll);
  if (!p) return null;
  const [x, y] = p;
  const s = k(f, inicio, 10);
  const bx = x + dx * s;
  const by = y + dy * s;
  return (
    <g>
      <line x1={x} y1={y} x2={bx} y2={by} stroke="#fff" strokeWidth={4} opacity={s} />
      <circle cx={x} cy={y} r={8 * s} fill={`rgb(${ORO})`} stroke="#fff" strokeWidth={3} />
      <g transform={`translate(${bx} ${by}) scale(${s})`} style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.6))" }}>
        <circle r={38} fill={`rgb(${ORO})`} stroke="#fff" strokeWidth={5} />
        <text y={15} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={46} fill="#1b2a4a">
          {n}
        </text>
      </g>
    </g>
  );
};

// superficie que sube: «8,5 M km²»
const Cifra: React.FC<{ f: number; inicio: number; valor: number; y?: number; casi?: boolean }> = ({ f, inicio, valor, y = 1250, casi }) => {
  if (f < inicio) return null;
  const v = interpolate(f, [inicio, inicio + 22], [0, valor], clamp);
  const txt = Number.isInteger(valor) ? Math.round(v).toString() : v.toFixed(1).replace(".", ",");
  return <Titular f={f} inicio={inicio} texto={`${casi ? "≈ " : ""}${txt} M km²`} y={y} tam={112} />;
};
const Puesto: React.FC<{ f: number; inicio: number; n: number }> = ({ f, inicio, n }) => <Titular f={f} inicio={inicio} texto={`Nº ${n}`} y={1120} tam={120} color="#fff" />;

// Plutón (con su «corazón»), para comparar con Rusia
const Pluton: React.FC<{ x: number; y: number; r: number; s: number }> = ({ x, y, r, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.7))" }}>
      <defs>
        <radialGradient id="plu" cx="38%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#e9d2b4" />
          <stop offset="60%" stopColor="#b88e6a" />
          <stop offset="100%" stopColor="#5d4636" />
        </radialGradient>
      </defs>
      <circle r={r} fill="url(#plu)" />
      <path d={`M ${r * 0.05} ${r * 0.55} C ${-r * 0.55} ${r * 0.2}, ${-r * 0.5} ${-r * 0.35}, ${-r * 0.15} ${-r * 0.2} C ${-r * 0.05} ${-r * 0.45}, ${r * 0.45} ${-r * 0.4}, ${r * 0.4} ${0} C ${r * 0.38} ${r * 0.25}, ${r * 0.2} ${r * 0.4}, ${r * 0.05} ${r * 0.55} Z`} fill="#f4ead8" opacity={0.85} />
    </g>
  );

// sol y luna con la hora, sobre una ciudad
const Hora: React.FC<{ cam: CamaraT; ll: LonLat; f: number; inicio: number; hora: string; sol?: boolean; dx?: number; dy?: number }> = ({ cam, ll, f, inicio, hora, sol, dx = 0, dy = -150 }) => {
  if (f < inicio) return null;
  const [x, y] = pt(cam, ll);
  const s = k(f, inicio, 10);
  const cx = x + dx;
  const cy = y + dy;
  return (
    <g>
      <line x1={x} y1={y} x2={cx} y2={cy + 50} stroke="#fff" strokeWidth={3} opacity={s} />
      <g transform={`translate(${cx} ${cy}) scale(${s})`} style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.6))" }}>
        <rect x={-95} y={-60} width={190} height={120} rx={26} fill={sol ? "#fff4cf" : "#1b2a4a"} stroke="#fff" strokeWidth={4} />
        {sol ? (
          <g transform="translate(-48 0)">
            {Array.from({ length: 8 }, (_, i) => (
              <line key={i} x1={0} y1={-26} x2={0} y2={-36} stroke="#f2a20c" strokeWidth={5} strokeLinecap="round" transform={`rotate(${i * 45})`} />
            ))}
            <circle r={19} fill="#f7b928" />
          </g>
        ) : (
          <path d="M -40 -24 A 26 26 0 1 0 -26 22 A 20 20 0 1 1 -40 -24 Z" fill="#f2e6b8" transform="translate(-14 0)" />
        )}
        <text x={30} y={14} textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight={800} fontSize={40} fill={sol ? "#1b2a4a" : "#fff"}>
          {hora}
        </text>
      </g>
    </g>
  );
};

const CINCO = ["Brazil", "China", "United States of America", "Canada", "Russia"];

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    // el globo gira de Brasil a Rusia
    const lon = interpolate(f, [0, e.dur], [-75, 70], clamp);
    const cam = globo(lon, 32, 1.12);
    const gr = e.en("grandes");
    const pl = e.en("Pluton.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={CINCO} color={ORO} f={f} inicio={gr - 8} />
              <Pin cam={cam} ll={L.brasil} n={5} f={f} inicio={gr - 6} />
              <Pin cam={cam} ll={L.eeuu} n={3} f={f} inicio={gr - 2} dy={90} />
              <Pin cam={cam} ll={L.canada} n={2} f={f} inicio={gr + 2} />
              <Pin cam={cam} ll={L.china} n={4} f={f} inicio={gr + 6} dy={90} />
              <Pin cam={cam} ll={L.rusia} n={1} f={f} inicio={gr + 10} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="Los 5 países" y={1400} tam={64} />
        <Titular f={f} inicio={8} texto={"MÁS GRANDES\nDEL MUNDO"} y={1480} tam={110} />
        <Caja f={f} inicio={pl - 6} texto="El nº 1 es más grande que Plutón" y={1730} fondo={ROJO_CAJA} tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  brasil: ({ f }) => {
    const e = esc.brasil;
    const br = e.en("Brasil,");
    const cam = camino(f, 0, br + 20, P(-60, -15, 1.1, 900), BRASIL);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Brazil"]} color={ORO} f={f} inicio={br - 8} />
              <Rotulo cam={cam} ll={[-52, -9]} texto="Brasil" f={f} inicio={br} tam={64} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Puesto f={f} inicio={0} n={5} />
        <Cifra f={f} inicio={e.en("8,5") - 6} valor={8.5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  amazonia: ({ f }) => {
    const e = esc.amazonia;
    const cam = camino(f, 0, 40, BRASIL, SUDAMERICA);
    const am = e.en("amazonica.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.55}>
                <Paises trazo={trazo} nombres={["Brazil"]} color={ORO} f={f} inicio={0} />
              </g>
              <Rotulo cam={cam} ll={[-62, -3.5]} texto="Selva amazónica" f={f} inicio={am - 10} tam={50} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Selva x={pt(cam, [-62, -6])[0]} y={pt(cam, [-62, -6])[1] + 150} f={f} inicio={am - 6} s={0.8} />
        </svg>
        <Caja f={f} inicio={e.en("mitad") - 2} texto="47 % de Sudamérica" y={1300} fondo="#1d4f91" tam={54} giro={-2} />
        <Caja f={f} inicio={am - 8} texto="La mayor parte del Amazonas" y={1430} fondo="#2e7d32" tam={46} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  china: ({ f }) => {
    const e = esc.china;
    const ch = e.en("China,");
    const cam = tramos(f, [
      [0, SUDAMERICA],
      [10, P(20, 10, 0.75, 900)],
      [ch + 18, CHINA],
    ]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["China"]} color={ORO} f={f} inicio={ch - 8} />
              <Rotulo cam={cam} ll={[100, 36]} texto="China" f={f} inicio={ch} tam={64} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Puesto f={f} inicio={0} n={4} />
        <Cifra f={f} inicio={e.en("9,6") - 6} valor={9.6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  hora: ({ f }) => {
    const e = esc.hora;
    const cam = CHINA;
    const hu = e.en("husos");
    const mi = e.en("misma");
    const une = k(f, mi - 4, 14);
    // las 5 franjas horarias «naturales» (UTC+5 a UTC+9), recortadas con China
    const FRANJAS = [67.5, 82.5, 97.5, 112.5, 127.5].map((l, i) => ({ poligono: franja(l, l + 15, 15, 56), i }));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona
                trazo={trazo}
                cam={cam}
                recorte={["China"]}
                capas={FRANJAS.map(({ poligono, i }) => ({
                  poligono,
                  color: une > 0.5 ? ORO : i % 2 ? "37,99,235" : "0,150,170",
                  opacidad: k(f, hu - 10 + i * 4, 8) * (une > 0.5 ? 0.9 : 0.85),
                }))}
              />
              {FRANJAS.map(({ i }) => (
                <Rotulo key={i} cam={cam} ll={[75 + i * 15 - (i === 4 ? 5 : 0), 50.5]} texto={`UTC+${5 + i}`} f={f} inicio={hu - 6 + i * 4} tam={36} salida={mi - 6} />
              ))}
              <Ciudad cam={cam} ll={L.pekin} nombre="Pekín" f={f} inicio={mi} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Reloj x={540} y={1060} f={f} inicio={mi - 2} h={8} m={0} r={80} texto="Pekín" />
        </svg>
        <Caja f={f} inicio={hu - 4} texto="5 husos horarios" y={1300} fondo="#1d4f91" tam={54} giro={-2} />
        <Caja f={f} inicio={mi} texto="Una sola hora: la de Pekín" y={1430} fondo={ROJO_CAJA} tam={50} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  eeuu: ({ f }) => {
    const e = esc.eeuu;
    const es = e.en("Estados");
    const cam = tramos(f, [
      [0, CHINA],
      [10, P(-170, 40, 0.8, 900)],
      [es + 20, EEUU],
    ]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["United States of America"]} color={ORO} f={f} inicio={es - 8} />
              <Rotulo cam={cam} ll={[-99, 39]} texto="Estados Unidos" f={f} inicio={es} tam={58} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Puesto f={f} inicio={0} n={3} />
        <Cifra f={f} inicio={e.en("9,8") - 6} valor={9.8} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  alaska: ({ f }) => {
    const e = esc.alaska;
    const al = e.en("Alaska");
    const co = e.en("compro");
    const cam = f < co - 6 ? EEUU : camino(f, co - 6, co + 24, EEUU, ALASKA);
    const ALASKA_P = anillo([[-180, 50], [-141, 50], [-141, 60.3], [-130, 54.5], [-129.5, 56], [-141, 72], [-180, 72]]);
    const quita = k(f, e.en("pequeno") - 6, 14);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={1 - quita * 0.6}>
                <Paises trazo={trazo} nombres={["United States of America"]} color={ORO} f={f} inicio={0} />
              </g>
              <Zona trazo={trazo} cam={cam} recorte={["United States of America"]} capas={[{ poligono: ALASKA_P, color: "230,90,40", opacidad: k(f, al - 4, 10) }]} />
              <Rotulo cam={cam} ll={[-152, 64.5]} texto="Alaska" f={f} inicio={al} tam={56} />
              <Rotulo cam={cam} ll={[172, 66]} texto="Rusia" f={f} inicio={co} tam={46} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Billetes x={740} y={1020} f={f} inicio={e.en("7,2") - 4} texto="7,2 M $" s={1.15} />
        </svg>
        <Caja f={f} inicio={e.en("pequeno") - 2} texto="Sin Alaska: más pequeño que China" y={1280} fondo="#1d4f91" tam={42} giro={-2} />
        <Titular f={f} inicio={e.en("1867") - 4} texto="1867" y={1380} tam={100} />
        <Caja f={f} inicio={e.en("7,2") - 2} texto="Por 7,2 millones de dólares" y={1530} fondo={ROJO_CAJA} tam={48} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  canada: ({ f }) => {
    const e = esc.canada;
    const ca = e.en("Canada,");
    const cam = camino(f, 0, ca + 16, ALASKA, CANADA);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Canada"]} color={ORO} f={f} inicio={ca - 8} />
              <Rotulo cam={cam} ll={[-105, 58]} texto="Canadá" f={f} inicio={ca} tam={64} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Puesto f={f} inicio={0} n={2} />
        <Cifra f={f} inicio={e.en("10") - 6} valor={10} casi />
        <Creditos />
      </AbsoluteFill>
    );
  },

  lagos: ({ f }) => {
    const e = esc.lagos;
    const la = e.en("lagos");
    const cam = camino(f, 0, e.dur, CANADA, P(-100, 60, 1.8, 860));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.35}>
                <Paises trazo={trazo} nombres={["Canada"]} color={ORO} f={f} inicio={0} />
              </g>
              <Rotulo cam={cam} ll={[-95, 74]} texto="La costa más larga" f={f} inicio={e.en("costa") - 2} tam={46} />
              <Rotulo cam={cam} ll={[-121, 66]} texto="Gran Lago del Oso" f={f} inicio={la} tam={36} />
              <Rotulo cam={cam} ll={[-114, 61.6]} texto="Gran Lago del Esclavo" f={f} inicio={la + 5} tam={36} />
              <Rotulo cam={cam} ll={[-84, 46.5]} texto="Grandes Lagos" f={f} inicio={la + 10} tam={36} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("resto") - 4} texto="Más lagos que el resto del mundo" y={1350} fondo="#1d4f91" tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  rusia: ({ f }) => {
    const e = esc.rusia;
    const ru = e.en("Rusia,");
    const cam = tramos(f, [
      [0, P(-100, 60, 1.8, 860)],
      [12, P(-160, 62, 0.6, 900)],
      [ru + 22, RUSIA],
    ]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Russia"]} color={ORO} f={f} inicio={ru - 8} />
              <Rotulo cam={cam} ll={[95, 63]} texto="Rusia" f={f} inicio={ru} tam={70} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Puesto f={f} inicio={0} n={1} />
        <Cifra f={f} inicio={e.en("17,1") - 6} valor={17.1} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  pluton: ({ f }) => {
    const e = esc.pluton;
    const cam = RUSIA;
    const pl = e.en("Pluton,");
    const hu = e.en("husos");
    // 11 franjas horarias de Kaliningrado a Kamchatka (aproximadas), recortadas con Rusia
    const BANDAS = Array.from({ length: 11 }, (_, i) => franja(19 + i * 14.6, 19 + (i + 1) * 14.6, 40, 82));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Russia"]} color={ORO} f={f} inicio={0} />
              <Zona
                trazo={trazo}
                cam={cam}
                recorte={["Russia"]}
                capas={BANDAS.map((poligono, i) => ({ poligono, color: i % 2 ? "37,99,235" : "0,150,170", opacidad: k(f, hu - 14 + i * 2, 6) * 0.8 }))}
              />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Pluton x={540} y={1110} r={105} s={k(f, pl - 6, 12)} />
          <text x={540} y={1110 + 150} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={44} fill="#fff" opacity={k(f, pl - 2, 10)} style={{ paintOrder: "stroke" }} stroke="#000" strokeWidth={6}>PLUTÓN</text>
        </svg>
        <Caja f={f} inicio={pl - 2} texto="Más grande que Plutón" y={1330} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Caja f={f} inicio={hu - 4} texto="11 husos horarios" y={1450} fondo="#1d4f91" tam={54} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  kamchatka: ({ f }) => {
    const e = esc.kamchatka;
    const cam = RUSIA;
    const ka = e.en("Kaliningrado");
    const km = e.en("Kamchatka");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Russia"]} color={ORO} f={f} inicio={0} />
              <Ciudad cam={cam} ll={L.kaliningrado} nombre="Kaliningrado" f={f} inicio={ka - 4} lado="der" tam={30} />
              <Hora cam={cam} ll={L.kaliningrado} f={f} inicio={e.en("dormir,") - 4} hora="22:00" dx={60} dy={-180} />
              <Ciudad cam={cam} ll={L.kamchatka} nombre="Kamchatka" f={f} inicio={km - 4} lado="izq" tam={30} />
              <Hora cam={cam} ll={L.kamchatka} f={f} inicio={e.en("manana") - 4} hora="08:00" sol dx={-60} dy={-200} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("manana") + 4} texto="10 horas de diferencia" y={1300} fondo="#1d4f91" tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const lon = interpolate(f, [0, e.dur], [60, 110], clamp);
    const cam = globo(lon, 45, 1.12);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Paises trazo={trazo} nombres={["Russia"]} color={ORO} f={f} inicio={0} />}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Cuántas veces cabe" y={1400} tam={60} />
        <Titular f={f} inicio={8} texto={"TU PAÍS\nEN RUSIA?"} y={1480} tam={110} />
        <Caja f={f} inicio={e.en("Comenta.")} texto="Comenta" y={1740} fondo={ROJO_CAJA} tam={60} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
