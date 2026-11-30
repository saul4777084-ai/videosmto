import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { CamaraT, mezclarT, Tierra } from "../comun/Tierra";
import { AMARILLO, Caja, Capa, Ciudad, Creditos, FlechaG, Linea, NARANJA, Rotulo, Sello, SERIF, Titular, Zona } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";

// Aspecto de Napoleón: mapa dibujado (tierra verde, mar azul), Cartago en rojo, Roma en morado,
// etiquetas azul marino, años dorados con letra serif, chips y sellos.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.inOut(Easing.cubic);
const NARANJA_CAJA = "#d9773a";
const AZUL_FLECHA = "#c99bff"; // flechas romanas (morado claro)
const MORADO = "123,40,170"; // Roma, en morado imperial (el azul se confunde con el mar en Italia)
const P = (lon: number, lat: number, zoom: number, y = 1010): CamaraT => ({ lon, lat, zoom, y, plana: true });
const camino = (f: number, desde: number, hasta: number, a: CamaraT, b: CamaraT) => mezclarT(a, b, interpolate(f, [desde, hasta], [0, 1], { ...clamp, easing: suave }));
const k = (f: number, desde: number, dur = 30) => interpolate(f, [desde, desde + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

const Vineta = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />;
const Anio: React.FC<{ f: number; inicio: number; texto: string; y?: number }> = ({ f, inicio, texto, y = 1640 }) => (
  <Caja f={f} inicio={inicio} texto={texto} y={y} tam={72} />
);

// ---------- territorios hacia el 218 a. C. (aproximados; se recortan con la costa real) ----------

// Cartago en África: Túnez, la costa de Libia hasta Sirte y la de Argelia y Marruecos
const CARTAGO_AFRICA: LonLat[] = [
  [-6.2, 35.9], [-5, 36.2], [0, 36.3], [5, 37.2], [9, 37.6], [11.3, 37.3], [11.6, 35.5], [11.6, 34], [13, 33.2], [15.5, 32.6], [19.5, 30.8], [19.5, 30.0],
  [15.5, 31.3], [12, 32.1], [10, 32.8], [8.5, 33.8], [7.5, 35], [3, 35.6], [-2, 34.6], [-6.2, 35.2], [-6.2, 35.9],
];

// la Hispania de los Barca (al sur del Ebro)
const CARTAGO_HISPANIA: LonLat[] = [
  [-9.2, 37.0], [-8.8, 38.5], [-6, 39.6], [-4, 40.3], [-1.5, 40.9], [0.9, 40.9], [1.6, 40.4], [1.0, 38.6], [-0.4, 37.3], [-2, 36.5], [-5.5, 35.9],
  [-7, 36.7], [-9.2, 37.0],
];

// la República romana: Italia hasta el Po, Sicilia, Cerdeña y Córcega
const ROMA_218: LonLat[] = [
  [7.6, 44.1], [9.5, 44.85], [11, 45.1], [12.4, 45.0], [13.3, 44.0], [16.2, 42.3], [18.9, 40.3], [18.5, 39.6], [17.2, 38.7], [16.4, 37.8], [15.6, 36.4],
  [14.2, 36.4], [12.2, 37.4], [12.2, 38.4], [10.6, 38.8], [8.2, 38.7], [7.9, 39.4], [7.9, 41.0], [8.3, 41.5], [8.3, 43.1], [7.6, 43.8], [7.6, 44.1],
];

// el norte de Italia que se puso del lado de Aníbal (galos del valle del Po)
const ITALIA_NORTE: LonLat[] = [[6.8, 44.2], [6.9, 45.9], [8.6, 46.3], [10.5, 46.4], [12.5, 46.0], [13.0, 45.3], [12.4, 45.0], [11, 45.1], [9.5, 44.85], [7.6, 44.1], [6.8, 44.2]];

const capa = (poligono: LonLat[], revelar?: number, desde?: LonLat, color = NARANJA, opacidad?: number): Capa => ({ poligono, color, revelar, desde, opacidad });

const L: Record<string, LonLat> = {
  cartago: [10.32, 36.85],
  cartagena: [-0.98, 37.6],
  pirineos: [2.8, 42.45],
  rodano: [4.75, 43.95],
  alpes: [6.95, 45.25],
  turin: [7.68, 45.07],
  trebia: [9.6, 45.05],
  trasimeno: [12.1, 43.15],
  cannas: [16.13, 41.31],
  roma: [12.5, 41.9],
  capua: [14.25, 41.08],
  lilibeo: [12.44, 37.8],
  utica: [10.06, 37.06],
  crotona: [17.12, 39.08],
  hadrumeto: [10.64, 35.83],
  zama: [9.45, 36.29],
  bitinia: [29.43, 40.8],
};

// la marcha de Aníbal, por tramos
const R_HISPANIA: LonLat[] = [L.cartagena, [-0.4, 39.4], [0.6, 40.8], [1.5, 41.6], L.pirineos];
const R_ALPES: LonLat[] = [L.pirineos, [3.2, 43.2], L.rodano, [5.5, 44.6], [6.2, 45.1], L.alpes];
const R_TREBIA: LonLat[] = [L.alpes, L.turin, [8.7, 45.1], L.trebia];
const R_TRASIMENO: LonLat[] = [L.trebia, [10.3, 44.4], [11.2, 43.8], L.trasimeno];
const R_CANNAS: LonLat[] = [L.trasimeno, [13.6, 42.9], [14.8, 42.0], L.cannas];
const R_TODO: LonLat[] = [...R_HISPANIA, ...R_ALPES.slice(1), ...R_TREBIA.slice(1), ...R_TRASIMENO.slice(1), ...R_CANNAS.slice(1)];
const R_ESCIPION: LonLat[] = [L.lilibeo, [11.4, 37.5], L.utica];
const R_VUELTA: LonLat[] = [L.crotona, [15.5, 37.5], [12.5, 36.4], L.hadrumeto];
const R_EXILIO: LonLat[] = [L.cartago, [16, 35.5], [24, 34.4], [31, 34.0], [35.0, 33.6], [33.5, 36.0], [27.6, 37.4], [26.8, 39.2], L.bitinia];

// ---------- dibujos sueltos ----------

// elefante de guerra (silueta)
const Elefante: React.FC<{ x: number; y: number; s: number; espejo?: boolean }> = ({ x, y, s, espejo }) => (
  <g transform={`translate(${x} ${y}) scale(${espejo ? -s : s} ${s})`} style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.5))" }}>
    <g fill="#8d8d93" stroke="#2b2b30" strokeWidth={3} strokeLinejoin="round">
      <rect x={-34} y={8} width={14} height={30} rx={4} />
      <rect x={14} y={8} width={14} height={30} rx={4} />
      <ellipse cx={0} cy={0} rx={44} ry={28} />
      <path d="M 30 -10 C 52 -14 60 4 58 22 C 57 34 50 44 46 44 C 42 44 44 36 46 30 C 48 20 44 10 36 8 Z" />
      <circle cx={40} cy={-8} r={20} />
      <path d="M 30 -20 C 18 -24 16 2 30 8 Z" fill="#7a7a80" />
    </g>
    <path d="M 52 2 C 62 4 66 10 70 6" fill="none" stroke="#f4efe0" strokeWidth={5} strokeLinecap="round" />
    <circle cx={46} cy={-12} r={3} fill="#111" />
    <rect x={-22} y={-40} width={32} height={18} rx={3} fill="#b3332b" stroke="#fff" strokeWidth={2} />
  </g>
);

// elefante que avanza por la ruta (pequeño saltito al andar)
const ElefanteEn: React.FC<{ p: [number, number] | null; f: number; s?: number; espejo?: boolean }> = ({ p, f, s = 0.8, espejo }) =>
  p ? <Elefante x={p[0]} y={p[1] - 30 - Math.abs(Math.sin(f * 0.35)) * 6} s={s} espejo={espejo} /> : null;

// copos de nieve que caen (posiciones fijas pseudoaleatorias)
const Nieve: React.FC<{ f: number; fuerza?: number }> = ({ f, fuerza = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: fuerza }}>
    <svg width={1080} height={1920}>
      {Array.from({ length: 140 }, (_, i) => {
        const a = Math.sin(i * 12.9898) * 43758.5453;
        const r = a - Math.floor(a);
        const b = Math.sin(i * 78.233) * 12345.678;
        const r2 = b - Math.floor(b);
        const vel = 4 + r2 * 7;
        const y = (r2 * 1920 + f * vel) % 2000 - 40;
        const x = (r * 1080 + Math.sin((f + i * 7) * 0.05) * 30 + f * 1.5) % 1100;
        return <circle key={i} cx={x} cy={y} r={3 + r2 * 6} fill="#fff" opacity={0.55 + r * 0.4} />;
      })}
    </svg>
  </AbsoluteFill>
);

// número que cambia de un valor a otro
const Contador: React.FC<{ f: number; inicio: number; desde?: number; hasta: number; texto: string; y: number; tam?: number; color?: string }> = ({
  f,
  inicio,
  desde = 0,
  hasta,
  texto,
  y,
  tam = 108,
  color = AMARILLO,
}) => {
  if (f < inicio) return null;
  const v = Math.round(interpolate(f, [inicio, inicio + 36], [desde, hasta], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: tam, whiteSpace: "nowrap", color, fontVariantNumeric: "tabular-nums", textShadow: "0 10px 26px rgba(0,0,0,0.7), 0 0 4px #000" }}>
      {v.toLocaleString("es-ES")} {texto}
    </div>
  );
};

// signo de interrogación dorado sobre el mapa
const Pregunta: React.FC<{ p: [number, number]; f: number; inicio: number; tam?: number }> = ({ p, f, inicio, tam = 130 }) =>
  f >= inicio ? (
    <text x={p[0]} y={p[1] - 40} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={tam * k(f, inicio, 10)} fill={AMARILLO} stroke="rgba(0,0,0,0.8)" strokeWidth={8} paintOrder="stroke">
      ?
    </text>
  ) : null;

// punto de la ruta en el tramo t (para colocar el elefante)
const puntoRuta = (ruta: LonLat[], t: number): LonLat => {
  const tramos = ruta.slice(1).map((b, i) => Math.hypot(b[0] - ruta[i][0], b[1] - ruta[i][1]));
  let resto = Math.max(0, Math.min(1, t)) * tramos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < tramos.length; i++) {
    if (resto <= tramos[i]) {
      const q = tramos[i] ? resto / tramos[i] : 0;
      return [ruta[i][0] + (ruta[i + 1][0] - ruta[i][0]) * q, ruta[i][1] + (ruta[i + 1][1] - ruta[i][1]) * q];
    }
    resto -= tramos[i];
  }
  return ruta[ruta.length - 1];
};

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => <Tierra estilo="dibujo" fronteras={0.4} fuentes={["mundo", "europa"]} {...props} />;

// ---------- escenas ----------

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const cam = P(interpolate(f, [0, 114], [7.5, 8.5]), 40.4, interpolate(f, [0, 114], [4.0, 4.3]), 1150);
    const t = k(f, 2, 80);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ROMA_218, undefined, undefined, MORADO), capa(CARTAGO_AFRICA), capa(CARTAGO_HISPANIA)]} />
              <FlechaG cam={cam} ruta={R_TODO} t={t} />
              <ElefanteEn p={proy(puntoRuta(R_TODO, t)) as [number, number]} f={f} s={1.0} />
              <Rotulo cam={cam} ll={[11.0, 42.9]} texto="Roma" f={f} inicio={40} tam={70} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={3} texto="Cruzó los Alpes" y={270} tam={64} />
        <Titular f={f} inicio={12} texto="CON ELEFANTES" y={355} tam={112} />
        <Caja f={f} inicio={28} texto="para atacar Roma" y={545} fondo="#c62828" tam={52} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  nace: ({ f }) => {
    const e = esc.nace;
    const cam = camino(f, 0, 50, P(8, 39, 3.6), P(10, 36.2, 6.0));
    const ca = e.en("Cartago");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(CARTAGO_AFRICA, k(f, ca, 40), L.cartago)]} />
              <Ciudad cam={cam} ll={L.cartago} nombre="Cartago" f={f} inicio={ca} lado="der" />
              <Rotulo cam={cam} ll={[6.5, 34.2]} texto="Norte de África" f={f} inicio={e.en("Africa")} tam={70} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Anibal")} texto="ANÍBAL" y={1330} tam={130} />
        <Anio f={f} inicio={e.en("247")} texto="247 a. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  juramento: ({ f }) => {
    const e = esc.juramento;
    const cam = camino(f, 0, e.dur, P(10, 36.2, 6.0), P(11.5, 39.5, 4.0));
    const ro = e.en("Roma");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(CARTAGO_AFRICA), capa(ROMA_218, k(f, e.en("odio") - 6, 34), L.roma, MORADO)]} />
              <Ciudad cam={cam} ll={L.cartago} nombre="Cartago" f={f} inicio={0} lado="der" />
              <Ciudad cam={cam} ll={L.roma} nombre="Roma" f={f} inicio={ro} lado="der" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("padre")} texto="Su padre: Amílcar Barca" y={1330} tam={48} />
        <Sello f={f} inicio={e.en("odio")} texto="Odio eterno a Roma" x={540} y={1520} tam={64} giro={-7} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  salida: ({ f }) => {
    const e = esc.salida;
    const cam = camino(f, 0, 40, P(4, 37.5, 4.2), P(-1.5, 39.2, 5.4));
    const hi = e.en("Hispania");
    const el = e.en("elefantes");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy, trazo) => {
            const c = proy(L.cartagena) as [number, number];
            return (
              <>
                <Zona trazo={trazo} cam={cam} capas={[capa(CARTAGO_AFRICA), capa(CARTAGO_HISPANIA, k(f, hi - 4, 36), L.cartagena)]} />
                <Rotulo cam={cam} ll={[-4.2, 40.6]} texto="Hispania" f={f} inicio={hi} tam={80} />
                <Ciudad cam={cam} ll={L.cartagena} nombre="Cartago Nova" f={f} inicio={hi + 8} lado="izq" />
                {[0, 1, 2].map((i) =>
                  f >= el - 6 + i * 4 ? <Elefante key={i} x={c[0] + 90 + i * 100} y={c[1] + 130 + (i % 2) * 60} s={1.3 * k(f, el - 6 + i * 4, 10)} /> : null,
                )}
              </>
            );
          }}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("37")} texto="37 elefantes" y={1420} fondo={NARANJA_CAJA} tam={56} giro={-2} />
        <Anio f={f} inicio={e.en("218")} texto="218 a. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  alpes: ({ f }) => {
    const e = esc.alpes;
    const pi = e.en("Pirineos");
    const ro = e.en("Rodano");
    const al = e.en("Alpes");
    const cam = camino(f, 0, e.dur, P(0.5, 41.5, 5.2), P(4.5, 43.8, 5.8));
    const t1 = interpolate(f, [0, pi + 4], [0, 1], clamp);
    const t2 = interpolate(f, [pi + 4, ro, al + 4], [0, 0.45, 1], clamp);
    const ruta = [...R_HISPANIA, ...R_ALPES.slice(1)];
    const tt = (t1 * 4 + t2 * 5) / 9;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(CARTAGO_HISPANIA), capa(ROMA_218, undefined, undefined, MORADO)]} />
              <FlechaG cam={cam} ruta={ruta} t={tt} />
              <ElefanteEn p={proy(puntoRuta(ruta, tt)) as [number, number]} f={f} s={0.8} />
              <Rotulo cam={cam} ll={[0.6, 42.8]} texto="Pirineos" f={f} inicio={pi} tam={62} />
              <Rotulo cam={cam} ll={[3.4, 44.6]} texto="Ródano" f={f} inicio={ro} tam={58} />
              <Rotulo cam={cam} ll={[8.6, 46.4]} texto="Alpes" f={f} inicio={al} tam={72} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("otono")} texto="en pleno otoño" y={1450} fondo={NARANJA_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  nieve: ({ f }) => {
    const e = esc.nieve;
    const cam = camino(f, 0, e.dur, P(6.6, 45.0, 8.0), P(7.0, 45.2, 9.0));
    const mi = e.en("mitad");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy) => (
            <>
              <Rotulo cam={cam} ll={[6.6, 46.0]} texto="Alpes" f={f} inicio={0} tam={72} />
              <ElefanteEn p={proy([6.6 + k(f, 0, e.dur) * 0.6, 45.05]) as [number, number]} f={f} s={1.4} />
            </>
          )}
        </Mapa>
        <AbsoluteFill style={{ background: "rgba(220,235,255,0.18)" }} />
        <Nieve f={f} />
        <Vineta />
        <Contador f={f} inicio={e.en("nieve")} desde={46000} hasta={26000} texto="SOLDADOS" y={1300} tam={92} />
        <Sello f={f} inicio={mi} texto="casi la mitad, muertos" x={540} y={1520} tam={58} giro={-7} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  victorias: ({ f }) => {
    const e = esc.victorias;
    const tb = e.en("Trebia");
    const tr = e.en("Trasimeno");
    const cam = camino(f, 0, e.dur, P(8.6, 44.8, 6.0), P(10.8, 44.0, 5.6));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ROMA_218, undefined, undefined, MORADO), capa(ITALIA_NORTE, k(f, 0, 30), L.turin)]} />
              <FlechaG cam={cam} ruta={R_TREBIA} t={k(f, 0, tb)} />
              <FlechaG cam={cam} ruta={R_TRASIMENO} t={k(f, tb + 4, tr - tb)} />
              <Ciudad cam={cam} ll={L.trebia} nombre="Trebia" f={f} inicio={tb} salvada={tb + 6} lado="der" />
              <Ciudad cam={cam} ll={L.trasimeno} nombre="Trasimeno" f={f} inicio={tr} salvada={tr + 6} lado="izq" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={e.en("aplasto")} texto="victoria" x={540} y={1430} tam={78} giro={-8} color="#22c55e" />
        <Anio f={f} inicio={tb} texto="218–217 a. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  cannas: ({ f }) => {
    const e = esc.cannas;
    const ca = e.en("Cannas");
    const mu = e.en("murieron");
    const cam = camino(f, 0, e.dur, P(12.6, 42.6, 5.4), P(15.2, 41.6, 6.2));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ROMA_218, undefined, undefined, MORADO)]} />
              <FlechaG cam={cam} ruta={R_CANNAS} t={k(f, 0, ca + 4)} />
              <Ciudad cam={cam} ll={L.cannas} nombre="Cannas" f={f} inicio={ca} salvada={mu} lado="izq" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Contador f={f} inicio={mu} hasta={50000} texto="ROMANOS" y={1250} tam={96} color="#ff6b5e" />
        <Sello f={f} inicio={e.en("solo")} texto="en un solo día" x={540} y={1470} tam={66} giro={-7} />
        <Anio f={f} inicio={ca} texto="216 a. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  roma: ({ f }) => {
    const e = esc.roma;
    const nu = e.en("nunca");
    const ro = e.en("Roma");
    const cam = camino(f, 0, e.dur, P(15.2, 41.6, 6.0), P(13.8, 41.6, 5.4));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ROMA_218, undefined, undefined, MORADO)]} />
              <FlechaG cam={cam} ruta={[L.cannas, L.capua, [13.1, 41.7]]} t={interpolate(f, [0, nu], [0, 0.9], clamp)} color="rgba(255,255,255,0.9)" grosor={12} />
              <Ciudad cam={cam} ll={L.roma} nombre="Roma" f={f} inicio={0} lado="izq" />
              <Pregunta p={proy(L.roma) as [number, number]} f={f} inicio={ro} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={nu} texto="Nunca atacó Roma" x={540} y={1380} tam={62} giro={-7} />
        <Caja f={f} inicio={e.en("15")} texto="15 años en Italia" y={1560} fondo={NARANJA_CAJA} tam={54} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  contraataque: ({ f }) => {
    const e = esc.contraataque;
    const af = e.en("Africa");
    const vo = e.en("volver");
    const cam = camino(f, 0, 40, P(14, 40, 4.6), P(12.5, 37.6, 5.0));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ROMA_218, undefined, undefined, MORADO), capa(CARTAGO_AFRICA)]} />
              <FlechaG cam={cam} ruta={R_ESCIPION} t={k(f, af - 10, 26)} color={AZUL_FLECHA} />
              <Rotulo cam={cam} ll={[12.6, 38.6]} texto="Escipión" f={f} inicio={af - 4} tam={62} />
              <FlechaG cam={cam} ruta={R_VUELTA} t={k(f, vo - 4, 34)} color="#ff4d42" />
              <Ciudad cam={cam} ll={L.cartago} nombre="Cartago" f={f} inicio={e.en("Cartago")} lado="izq" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={vo} texto="Aníbal vuelve a casa" y={1450} fondo={NARANJA_CAJA} tam={50} giro={-2} />
        <Anio f={f} inicio={af} texto="204 a. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  zama: ({ f }) => {
    const e = esc.zama;
    const za = e.en("Zama");
    const de = e.en("derroto");
    const cam = camino(f, 0, e.dur, P(10.4, 36.6, 6.4), P(9.8, 36.3, 7.4));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(CARTAGO_AFRICA)]} />
              <Ciudad cam={cam} ll={L.cartago} nombre="Cartago" f={f} inicio={0} lado="der" />
              <FlechaG cam={cam} ruta={[L.utica, [9.6, 36.7], [9.5, 36.4]]} t={k(f, 4, 26)} color={AZUL_FLECHA} />
              <FlechaG cam={cam} ruta={[L.hadrumeto, [10.0, 36.0], [9.6, 36.2]]} t={k(f, 8, 26)} color="#ff4d42" />
              <Ciudad cam={cam} ll={L.zama} nombre="Zama" f={f} inicio={za} hundida={de} lado="izq" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Escipion")} texto="ESCIPIÓN" y={1300} tam={110} color="#d6b8ff" />
        <Sello f={f} inicio={de} texto="derrota" x={540} y={1470} tam={78} giro={-8} />
        <Anio f={f} inicio={e.en("202")} texto="202 a. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  veneno: ({ f }) => {
    const e = esc.veneno;
    const en = e.en("enveneno");
    const cam = camino(f, 0, e.dur, P(17, 37, 3.3), P(24, 38, 3.6));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ROMA_218, undefined, undefined, MORADO)]} />
              <FlechaG cam={cam} ruta={R_EXILIO} t={k(f, 0, en)} color="rgba(255,255,255,0.92)" grosor={12} />
              <Rotulo cam={cam} ll={[20.5, 38.0]} texto="Huye de Roma" f={f} inicio={e.en("perseguido")} tam={58} />
              <Ciudad cam={cam} ll={L.bitinia} nombre="Bitinia" f={f} inicio={en - 6} hundida={en + 4} lado="izq" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={en} texto="veneno" x={540} y={1430} tam={80} giro={-8} color="#7b1fa2" />
        <Linea f={f} inicio={en + 8} texto="para no ser capturado" y={1580} tam={48} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const cam = P(interpolate(f, [0, 150], [9, 10.5]), 40.5, 4.3, 1100);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ROMA_218, undefined, undefined, MORADO), capa(CARTAGO_AFRICA), capa(CARTAGO_HISPANIA)]} />
              <FlechaG cam={cam} ruta={R_TODO} t={1} />
              <FlechaG cam={cam} ruta={[L.cannas, L.capua, L.roma]} t={k(f, 14, 30)} color="rgba(255,255,255,0.92)" grosor={13} />
              <Ciudad cam={cam} ll={L.roma} nombre="Roma" f={f} inicio={6} lado="izq" />
              <Pregunta p={proy(L.roma) as [number, number]} f={f} inicio={40} tam={150} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Y si hubiera atacado" y={270} tam={62} />
        <Titular f={f} inicio={12} texto="ROMA?" y={350} tam={140} />
        <Caja f={f} inicio={60} texto="Comenta" y={1680} fondo={NARANJA_CAJA} tam={62} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
