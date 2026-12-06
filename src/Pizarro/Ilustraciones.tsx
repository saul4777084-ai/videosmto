import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { CamaraT, mezclarT, Tierra } from "../comun/Tierra";
import { AMARILLO, Caja, Capa, Ciudad, Creditos, FlechaG, Linea, NARANJA, Rotulo, Sello, SERIF, Titular, Zona } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";

// Aspecto de Napoleón: mapa dibujado (tierra verde, mar azul), el Imperio inca en naranja dorado, lo conquistado por
// los españoles en rojo, Huáscar en morado; etiquetas azul marino, años dorados con letra serif, chips y sellos.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.inOut(Easing.cubic);
const NARANJA_CAJA = "#d9773a";
const INCA = "214,128,20"; // naranja dorado
const ESPANA = NARANJA; // rojo
const MORADO = "123,40,170";
const P = (lon: number, lat: number, zoom: number, y = 1010): CamaraT => ({ lon, lat, zoom, y, plana: true });
const camino = (f: number, desde: number, hasta: number, a: CamaraT, b: CamaraT) => mezclarT(a, b, interpolate(f, [desde, hasta], [0, 1], { ...clamp, easing: suave }));
const k = (f: number, desde: number, dur = 30) => interpolate(f, [desde, desde + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

const Vineta = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />;
const Anio: React.FC<{ f: number; inicio: number; texto: string; y?: number }> = ({ f, inicio, texto, y = 1640 }) => (
  <Caja f={f} inicio={inicio} texto={texto} y={y} tam={72} />
);

// ---------- territorios (aproximados; se recortan con la costa real) ----------

// Tahuantinsuyo hacia 1532: de Pasto (sur de Colombia) al río Maule (Chile)
const INCA_TODO: LonLat[] = [
  [-78.5, 1.6], [-76.8, 1.3], [-77.4, -1], [-77.9, -4], [-77.2, -6], [-76.5, -8], [-75.2, -10.5], [-73.5, -12.5], [-71.5, -13.5], [-69, -14.5],
  [-67.5, -16], [-65.5, -17.5], [-64.5, -20], [-65, -23], [-66.5, -26], [-68, -29], [-69.5, -32], [-70.5, -34.5], [-71.5, -35.6], [-73.8, -35.6],
  [-72.6, -30], [-71.6, -24], [-71.2, -18.5], [-76, -14.2], [-79.2, -9], [-81.9, -5], [-81.6, -2.5], [-80.6, 0], [-79.6, 1.6], [-78.5, 1.6],
];

// el norte (Quito, de Atahualpa) y el sur (Cuzco, de Huáscar) durante la guerra civil
const INCA_NORTE: LonLat[] = [
  [-78.5, 1.6], [-76.8, 1.3], [-77.4, -1], [-77.9, -4], [-77.2, -6], [-76.9, -7.2], [-80.5, -7.2], [-81.9, -5], [-81.6, -2.5], [-80.6, 0], [-79.6, 1.6],
  [-78.5, 1.6],
];
const INCA_SUR: LonLat[] = [
  [-80.5, -7.2], [-76.9, -7.2], [-76.5, -8], [-75.2, -10.5], [-73.5, -12.5], [-71.5, -13.5], [-69, -14.5], [-67.5, -16], [-65.5, -17.5], [-64.5, -20],
  [-65, -23], [-66.5, -26], [-68, -29], [-69.5, -32], [-70.5, -34.5], [-71.5, -35.6], [-73.8, -35.6], [-72.6, -30], [-71.6, -24], [-71.2, -18.5],
  [-76, -14.2], [-79.2, -9], [-80.5, -7.2],
];

// lo que controlan los españoles tras tomar Cuzco (1533): la sierra y la costa del actual Perú
const ESPANA_1533: LonLat[] = [
  [-81.9, -3.3], [-79.8, -3.3], [-78.6, -5.5], [-77.6, -7.5], [-75.8, -10.2], [-73.6, -12.4], [-70.8, -13.4], [-70.2, -15.0], [-71.0, -17.6], [-71.4, -18.2],
  [-76, -14.2], [-79.2, -9], [-81.9, -5], [-81.9, -3.3],
];

const capa = (poligono: LonLat[], revelar?: number, desde?: LonLat, color = INCA, opacidad?: number): Capa => ({ poligono, color, revelar, desde, opacidad });

const L: Record<string, LonLat> = {
  panama: [-79.52, 8.98],
  gallo: [-78.2, 2.57],
  quito: [-78.47, -0.18],
  tumbes: [-80.45, -3.57],
  piura: [-80.63, -5.2],
  cajamarca: [-78.51, -7.16],
  jauja: [-75.5, -11.77],
  cuzco: [-71.97, -13.53],
  lima: [-77.03, -12.05],
};

// los viajes de Pizarro, por tramos
const R_SUR: LonLat[] = [L.panama, [-79.0, 7.2], [-78.7, 5.0], [-78.7, 3.4], [-78.35, 2.7]];
const R_TUMBES: LonLat[] = [[-79.0, 2.2], [-80.3, 0.4], [-81.1, -1.6], [-80.6, -3.3]];
const R_ANDES: LonLat[] = [L.tumbes, L.piura, [-79.9, -6.3], L.cajamarca];
const R_CUZCO: LonLat[] = [L.cajamarca, [-77.5, -9.5], L.jauja, [-73.9, -13.2], L.cuzco];

// ---------- dibujos sueltos ----------

// la habitación del rescate: un cuarto que se llena de oro hasta la marca de la mano
const Habitacion: React.FC<{ f: number; inicio: number; nivel: number }> = ({ f, inicio, nivel }) => {
  if (f < inicio) return null;
  const s = k(f, inicio, 14);
  const W = 620;
  const H = 440;
  const lleno = H * 0.86 * nivel;
  return (
    <div style={{ position: "absolute", left: 540 - W / 2, top: 640, width: W, height: H, transform: `scale(${s})`, filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.6))" }}>
      <svg width={W} height={H}>
        <defs>
          <linearGradient id="oro" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe27a" />
            <stop offset="1" stopColor="#c58a12" />
          </linearGradient>
          <pattern id="piedra" width="80" height="44" patternUnits="userSpaceOnUse">
            <rect width="80" height="44" fill="#8a7a66" />
            <path d="M 0 0 H 80 M 0 22 H 80 M 40 0 V 22 M 0 22 V 44 M 80 22 V 44" stroke="#5b4d3d" strokeWidth={3} />
          </pattern>
        </defs>
        <rect x={0} y={0} width={W} height={H} rx={18} fill="url(#piedra)" stroke="#2c241b" strokeWidth={8} />
        {/* puerta trapezoidal inca */}
        <path d={`M ${W / 2 - 50} ${H} L ${W / 2 - 38} ${H - 170} L ${W / 2 + 38} ${H - 170} L ${W / 2 + 50} ${H} Z`} fill="#2c241b" />
        {/* oro que sube */}
        <rect x={8} y={H - 8 - lleno} width={W - 16} height={lleno} fill="url(#oro)" />
        {Array.from({ length: 26 }, (_, i) => {
          const x = 30 + ((i * 97) % (W - 60));
          const y = H - 8 - lleno + 10 + ((i * 53) % 40);
          return lleno > 30 ? <circle key={i} cx={x} cy={y} r={7 + (i % 3) * 3} fill="#fff3b0" opacity={0.7} /> : null;
        })}
        {/* marca de la mano levantada */}
        <line x1={0} y1={H * 0.14} x2={W} y2={H * 0.14} stroke="#fff" strokeWidth={5} strokeDasharray="18 12" />
        <text x={W - 16} y={H * 0.14 - 14} textAnchor="end" fontFamily={SERIF} fontWeight={900} fontSize={30} fill="#fff" stroke="rgba(0,0,0,0.7)" strokeWidth={6} paintOrder="stroke">
          ✋ hasta aquí
        </text>
      </svg>
    </div>
  );
};

// la raya en la arena
const Raya: React.FC<{ x: number; y: number; f: number; inicio: number }> = ({ x, y, f, inicio }) => {
  if (f < inicio) return null;
  const t = k(f, inicio, 18);
  return (
    <g style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.6))" }}>
      <line x1={x - 170} y1={y} x2={x - 170 + 340 * t} y2={y} stroke="#fff4d6" strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};

// número que cuenta hacia arriba
const Contador: React.FC<{ f: number; inicio: number; hasta: number; texto: string; y: number; tam?: number; color?: string }> = ({ f, inicio, hasta, texto, y, tam = 108, color = AMARILLO }) => {
  if (f < inicio) return null;
  const v = Math.round(interpolate(f, [inicio, inicio + 30], [0, hasta], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: tam, whiteSpace: "nowrap", color, fontVariantNumeric: "tabular-nums", textShadow: "0 10px 26px rgba(0,0,0,0.7), 0 0 4px #000" }}>
      {String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} {texto}
    </div>
  );
};

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => <Tierra estilo="dibujo" fronteras={0.4} fuentes={["mundo", "sudamerica"]} {...props} />;

// ---------- escenas ----------

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const cam = P(-73.5, interpolate(f, [0, 114], [-14, -15]), interpolate(f, [0, 114], [2.5, 2.7]), 1150);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{(_p, trazo) => <Zona trazo={trazo} cam={cam} capas={[capa(INCA_TODO, k(f, 4, 44), L.cuzco)]} />}</Mapa>
        <Vineta />
        <Contador f={f} inicio={2} hasta={168} texto="ESPAÑOLES" y={230} tam={96} />
        <Titular f={f} inicio={14} texto="CONTRA UN IMPERIO" y={360} tam={84} />
        <Caja f={f} inicio={28} texto="el más grande de América" y={520} fondo="#c62828" tam={48} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  zarpa: ({ f }) => {
    const e = esc.zarpa;
    const cam = camino(f, 0, e.dur, P(-79.5, 7.8, 5.0), P(-78.8, 5.0, 4.6));
    const pa = e.en("Panama");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={L.panama} nombre="Panamá" f={f} inicio={pa} lado="der" />
              <FlechaG cam={cam} ruta={R_SUR} t={k(f, pa + 4, e.dur - pa - 8)} />
              <Rotulo cam={cam} ll={[-83.5, 5.2]} texto="Océano Pacífico" f={f} inicio={pa + 10} tam={58} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Pizarro")} texto={"FRANCISCO\nPIZARRO"} y={1250} tam={100} />
        <Anio f={f} inicio={e.en("1524")} texto="1524" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  gallo: ({ f }) => {
    const e = esc.gallo;
    const cam = camino(f, 0, 40, P(-78.8, 4.6, 4.6), P(-78.3, 2.5, 7.0));
    const ra = e.en("raya");
    const tr = e.en("13");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy) => {
            const p = proy(L.gallo) as [number, number];
            return (
              <>
                <FlechaG cam={cam} ruta={R_SUR} t={1} />
                <Ciudad cam={cam} ll={L.gallo} nombre="Isla del Gallo" f={f} inicio={6} lado="izq" />
                <Raya x={p[0]} y={p[1] + 120} f={f} inicio={ra} />
              </>
            );
          }}
        </Mapa>
        <Vineta />
        <Contador f={f} inicio={tr} hasta={13} texto="HOMBRES" y={1260} tam={104} />
        <Sello f={f} inicio={tr + 10} texto="Los Trece de la Fama" x={540} y={1470} tam={58} giro={-7} color="#2e7d32" />
        <Anio f={f} inicio={ra} texto="1527" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  imperio: ({ f }) => {
    const e = esc.imperio;
    const cam = camino(f, 0, 50, P(-77, -4, 3.8), P(-72.5, -15.5, 2.6, 1000));
    const km = e.en("4.000");
    const mi = e.en("10");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(INCA_TODO, k(f, 4, 40), L.cuzco)]} />
              <Rotulo cam={cam} ll={[-63, -5.5]} texto="Imperio inca" f={f} inicio={e.en("inca")} tam={72} />
              <Ciudad cam={cam} ll={L.cuzco} nombre="Cuzco" f={f} inicio={e.en("inca") + 8} lado="der" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Contador f={f} inicio={km} hasta={4000} texto="KM" y={1310} />
        <Caja f={f} inicio={mi} texto="10 millones de habitantes" y={1530} fondo={NARANJA_CAJA} tam={48} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  guerra: ({ f }) => {
    const e = esc.guerra;
    const cam = camino(f, 0, e.dur, P(-74, -13, 2.7), P(-76, -8, 3.1));
    const gu = e.en("guerra");
    const at = e.en("Atahualpa");
    const hu = e.en("Huascar");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(INCA_TODO, undefined, undefined, INCA, 1 - k(f, gu, 16)), capa(INCA_NORTE, k(f, gu, 30), L.quito), capa(INCA_SUR, k(f, gu, 30), L.cuzco, MORADO)]} />
              <Ciudad cam={cam} ll={L.quito} nombre="Atahualpa" f={f} inicio={at} lado="der" />
              <Ciudad cam={cam} ll={L.cuzco} nombre="Huáscar" f={f} inicio={hu} lado="der" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={gu} texto="guerra civil" x={540} y={1450} tam={78} giro={-8} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  tumbes: ({ f }) => {
    const e = esc.tumbes;
    const cam = camino(f, 0, e.dur, P(-79.8, -1.5, 5.0), P(-79.2, -5.3, 5.2));
    const tu = e.en("Tumbes");
    const an = e.en("Andes");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(INCA_NORTE), capa(INCA_SUR, undefined, undefined, MORADO)]} />
              <FlechaG cam={cam} ruta={R_TUMBES} t={k(f, 0, tu + 4)} />
              <Ciudad cam={cam} ll={L.tumbes} nombre="Tumbes" f={f} inicio={tu} lado="izq" />
              <FlechaG cam={cam} ruta={R_ANDES} t={interpolate(f, [tu + 6, an + 10], [0, 0.75], clamp)} />
              <Rotulo cam={cam} ll={[-76.6, -4.6]} texto="Andes" f={f} inicio={an} tam={70} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Anio f={f} inicio={e.en("1532")} texto="1532" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  cajamarca: ({ f }) => {
    const e = esc.cajamarca;
    const cam = camino(f, 0, e.dur, P(-79.2, -6.0, 5.6), P(-78.6, -7.1, 7.0));
    const ca = e.en("Cajamarca");
    const cp = e.en("capturo");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(INCA_NORTE), capa(INCA_SUR, undefined, undefined, MORADO)]} />
              <FlechaG cam={cam} ruta={R_ANDES} t={interpolate(f, [0, ca], [0.75, 1], clamp)} />
              <Ciudad cam={cam} ll={L.cajamarca} nombre="Cajamarca" f={f} inicio={ca} hundida={cp} lado="izq" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Contador f={f} inicio={e.en("168")} hasta={168} texto="HOMBRES" y={1250} tam={100} />
        <Sello f={f} inicio={cp} texto="Atahualpa capturado" x={540} y={1460} tam={60} giro={-7} />
        <Anio f={f} inicio={ca} texto="1532" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  oro: ({ f }) => {
    const e = esc.oro;
    const cam = P(-78.6, -7.1, interpolate(f, [0, e.dur], [7.0, 7.6]));
    const ha = e.en("habitacion");
    const nivel = interpolate(f, [e.en("llenar"), e.dur + 20], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={L.cajamarca} nombre="Cajamarca" f={f} inicio={0} hundida={0} lado="izq" />}
        </Mapa>
        <AbsoluteFill style={{ background: "rgba(0,0,0,0.35)" }} />
        <Vineta />
        <Habitacion f={f} inicio={ha - 10} nivel={nivel} />
        <Caja f={f} inicio={ha} texto="una habitación llena de oro" y={1300} fondo={NARANJA_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  rescate: ({ f }) => {
    const e = esc.rescate;
    const cam = P(-78.6, -7.1, interpolate(f, [0, e.dur], [7.6, 6.8]));
    const to = e.en("6");
    const ej = e.en("ejecutaron");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={L.cajamarca} nombre="Cajamarca" f={f} inicio={0} hundida={0} lado="izq" />}
        </Mapa>
        <AbsoluteFill style={{ background: "rgba(0,0,0,0.35)" }} />
        <Vineta />
        <Habitacion f={f} inicio={0} nivel={1} />
        <Contador f={f} inicio={to} hasta={6} texto="TONELADAS" y={1180} tam={104} />
        <Linea f={f} inicio={to + 6} texto="de oro" y={1310} tam={64} />
        <Sello f={f} inicio={ej} texto="Atahualpa ejecutado" x={540} y={1500} tam={60} giro={-7} />
        <Anio f={f} inicio={ej} texto="1533" y={1680} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  cuzco: ({ f }) => {
    const e = esc.cuzco;
    const cam = camino(f, 0, e.dur, P(-77.5, -8.5, 4.4), P(-74.5, -12, 4.2));
    const cu = e.en("Cuzco");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(INCA_TODO), capa(ESPANA_1533, k(f, 6, cu + 10), L.cajamarca, ESPANA)]} />
              <FlechaG cam={cam} ruta={R_CUZCO} t={k(f, 0, cu + 4)} />
              <Ciudad cam={cam} ll={L.cuzco} nombre="Cuzco" f={f} inicio={cu} hundida={cu + 6} lado="der" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("capital")} texto="la capital inca" y={1440} fondo={NARANJA_CAJA} tam={52} giro={-2} />
        <Anio f={f} inicio={e.en("1533")} texto="1533" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  lima: ({ f }) => {
    const e = esc.lima;
    const cam = camino(f, 0, e.dur, P(-74.5, -12, 4.2), P(-76.6, -12.0, 5.6));
    const li = e.en("Lima");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(INCA_TODO), capa(ESPANA_1533, undefined, undefined, ESPANA)]} />
              <Ciudad cam={cam} ll={L.cuzco} nombre="Cuzco" f={f} inicio={0} lado="der" />
              <Ciudad cam={cam} ll={L.lima} nombre="Lima" f={f} inicio={li} salvada={li} lado="izq" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={li + 8} texto="«Ciudad de los Reyes»" y={1400} tam={52} />
        <Anio f={f} inicio={li} texto="1535" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  asesinato: ({ f }) => {
    const e = esc.asesinato;
    const cam = camino(f, 0, e.dur, P(-76.6, -12.0, 5.6), P(-77.0, -12.05, 7.2));
    const as = e.en("asesinaron");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ESPANA_1533, undefined, undefined, ESPANA)]} />
              <Ciudad cam={cam} ll={L.lima} nombre="Lima" f={f} inicio={0} hundida={as} lado="izq" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={as} texto="Pizarro asesinado" x={540} y={1360} tam={64} giro={-7} />
        <Caja f={f} inicio={e.en("Almagro")} texto="por los seguidores de Almagro" y={1520} tam={42} />
        <Anio f={f} inicio={e.en("1541")} texto="1541" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const cam = P(-73.5, interpolate(f, [0, 150], [-12, -14]), 2.7, 1080);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(INCA_TODO), capa(ESPANA_1533, k(f, 10, 40), L.cajamarca, ESPANA)]} />
              <Ciudad cam={cam} ll={L.cajamarca} nombre="168" f={f} inicio={20} lado="izq" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Cómo pudieron tan pocos" y={260} tam={58} />
        <Titular f={f} inicio={12} texto={"DERROTAR A\nUN IMPERIO?"} y={340} tam={96} />
        <Caja f={f} inicio={56} texto="Comenta" y={1680} fondo={NARANJA_CAJA} tam={62} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
