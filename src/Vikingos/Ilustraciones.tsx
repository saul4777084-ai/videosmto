import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, mezclarT, Tierra } from "../comun/Tierra";
import { Caja, Capa, Ciudad, Creditos, FlechaG, Linea, NARANJA, Paises, Rotulo, Sello, Titular, Zona } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";

// Aspecto de Napoleón: mapa dibujado (tierra verde, mar azul), lo vikingo en rojo, rutas con flechas doradas, un drakkar
// que navega por las rutas; etiquetas azul marino, años dorados con letra serif, chips y sellos. Rutas aproximadas.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.inOut(Easing.cubic);
const VIK = NARANJA; // rojo
const NARANJA_CAJA = "#d9773a";
const ORO = "#f2c230";
const P = (lon: number, lat: number, zoom: number, y = 1010): CamaraT => ({ lon, lat, zoom, y, plana: true });
const camino = (f: number, desde: number, hasta: number, a: CamaraT, b: CamaraT) => mezclarT(a, b, interpolate(f, [desde, hasta], [0, 1], { ...clamp, easing: suave }));
const k = (f: number, desde: number, dur = 30) => interpolate(f, [desde, desde + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

const Vineta = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />;
const Anio: React.FC<{ f: number; inicio: number; texto: string; y?: number; x?: number }> = ({ f, inicio, texto, y = 1640, x = 540 }) => (
  <Caja f={f} inicio={inicio} texto={texto} y={y} x={x} tam={72} />
);

export const ESCANDINAVIA = ["Norway", "Sweden", "Denmark"];
// el Danelaw: al noreste de la calzada de Watling Street (Londres–Chester)
export const DANELAW: LonLat[] = [[-3.1, 53.4], [-3.3, 54.2], [-3.1, 55.0], [-1.5, 55.6], [0, 54.5], [1.9, 53], [1.9, 51.4], [-0.1, 51.5], [-3.1, 53.4]];
export const NORMANDIA: LonLat[] = [[-1.95, 48.7], [-1.95, 49.72], [1.5, 50.1], [1.8, 49.3], [1.6, 48.6], [0.1, 48.5], [-1.5, 48.6], [-1.95, 48.7]];
const capa = (poligono: LonLat[], revelar?: number, desde?: LonLat, color = VIK, opacidad?: number): Capa => ({ poligono, color, revelar, desde, opacidad });

export const L: Record<string, LonLat> = {
  bergen: [5.32, 60.39],
  lindisfarne: [-1.8, 55.67],
  londres: [-0.13, 51.51],
  york: [-1.08, 53.96],
  rouen: [1.1, 49.44],
  sevilla: [-5.99, 37.39],
  novgorod: [31.27, 58.52],
  kiev: [30.52, 50.45],
  constantinopla: [28.98, 41.01],
  reikiavik: [-21.9, 64.15],
  brattahlid: [-45.5, 61.15],
  vinland: [-55.53, 51.6],
  palos: [-6.89, 37.23],
  sansalvador: [-74.5, 24.1],
};

// rutas (aproximadas)
export const R_LINDIS: LonLat[] = [L.bergen, [3.5, 59.2], [1, 57.8], [-1.2, 56.3], [-1.75, 55.72]];
export const R_NORMANDIA: LonLat[] = [[8.3, 56.2], [6.5, 54.6], [4, 53.2], [2, 51.4], [0.6, 50.1], [0.15, 49.47], [1.1, 49.44]];
export const R_SEVILLA: LonLat[] = [[0.1, 49.6], [-2.5, 49.8], [-5, 48.6], [-6.5, 46.5], [-9.2, 43.6], [-9.9, 41], [-9.8, 38.6], [-9.1, 37.0], [-7.2, 36.8], [-6.38, 36.85], [-6.1, 37.1], [-5.99, 37.39]];
export const R_RUS: LonLat[] = [[18.1, 59.33], [20.5, 59.6], [24, 59.9], [28, 60.0], [30.2, 59.95], [31.3, 58.6], [31.0, 56.5], [30.8, 54.8], [30.6, 52.4], [30.52, 50.45], [32.0, 48.5], [34.3, 47.6], [33.2, 46.6], [31.8, 46.4], [30.8, 44.5], [29.6, 42.5], [29.1, 41.3]];
export const R_ISLANDIA: LonLat[] = [L.bergen, [1, 61.2], [-3.5, 61.9], [-7, 62.1], [-12, 63.4], [-17, 63.4], [-21.9, 64.0]];
export const R_GROEN: LonLat[] = [[-22.5, 64.4], [-27, 64.3], [-33, 62.8], [-39, 61.2], [-43, 59.8], [-45.5, 60.7]];
export const R_LEIF: LonLat[] = [[-46, 60.6], [-50, 61.2], [-55, 59.5], [-59, 57], [-58, 54], [-55.6, 51.8]];
export const R_COLON: LonLat[] = [L.palos, [-12, 32], [-17, 28.1], [-35, 26], [-55, 24.5], [-70, 24.3], [-74.4, 24.1]];
export const R_VUELTA: LonLat[] = [[-55.4, 51.8], [-53, 54.5], [-52, 58], [-49, 60.5], [-46.2, 60.8]];

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => <Tierra estilo="dibujo" fronteras={0} fuentes={["mundo", "europa"]} {...props} />;

// posición a lo largo de una ruta (t de 0 a 1) y su rumbo, en coordenadas de pantalla
const enRuta = (cam: CamaraT, ruta: LonLat[], t: number): { x: number; y: number; ang: number } | null => {
  const pts = ruta.map((ll) => aPantallaT(cam, ll)).filter((p): p is [number, number] => p !== null);
  if (pts.length < 2) return null;
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const u = lens[i] ? Math.min(1, d / lens[i]) : 0;
      const [a, b] = [pts[i], pts[i + 1]];
      return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, ang: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
    }
    d -= lens[i];
  }
  return null;
};

// drakkar: casco largo con cabeza de dragón, escudos y vela a rayas rojas y blancas
const Drakkar: React.FC<{ x: number; y: number; f: number; escala?: number; mira?: number }> = ({ x, y, f, escala = 1, mira = 1 }) => {
  const balanceo = Math.sin(f / 6) * 3;
  return (
    <g transform={`translate(${x} ${y + Math.sin(f / 5) * 3}) scale(${escala * mira} ${escala}) rotate(${balanceo})`} style={{ filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.55))" }}>
      <path d="M -70 0 Q -60 26 0 28 Q 60 26 70 0 Z" fill="#7a4a24" stroke="#3b2210" strokeWidth={4} />
      <path d="M 66 2 Q 86 -10 82 -34 Q 96 -30 92 -18" fill="none" stroke="#7a4a24" strokeWidth={9} strokeLinecap="round" />
      <circle cx={86} cy={-30} r={4} fill="#ffcf3a" />
      <path d="M -66 2 Q -84 -6 -80 -26" fill="none" stroke="#7a4a24" strokeWidth={8} strokeLinecap="round" />
      {[-44, -22, 0, 22, 44].map((sx, i) => (
        <circle key={sx} cx={sx} cy={8} r={9} fill={i % 2 ? "#f2c230" : "#c62828"} stroke="#fff" strokeWidth={2.5} />
      ))}
      <rect x={-3} y={-92} width={6} height={94} fill="#3b2210" />
      <path d="M -46 -84 Q 0 -96 46 -84 L 42 -22 Q 0 -14 -42 -22 Z" fill="#fff" stroke="#3b2210" strokeWidth={3} />
      {[-30, -10, 10, 30].map((sx, i) => (
        <path key={sx} d={`M ${sx - 8} -87 L ${sx + 8} -88 L ${sx + 7} -18 L ${sx - 7} -19 Z`} fill={i % 2 ? "#fff" : "#c62828"} />
      ))}
      {/* estela */}
      <path d="M -74 18 Q -110 22 -150 18" stroke="rgba(255,255,255,0.7)" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};

const BarcoEnRuta: React.FC<{ cam: CamaraT; ruta: LonLat[]; t: number; f: number; escala?: number }> = ({ cam, ruta, t, f, escala = 0.9 }) => {
  if (t <= 0) return null;
  const p = enRuta(cam, ruta, t);
  if (!p) return null;
  const mira = Math.abs(p.ang) > 90 ? -1 : 1;
  return <Drakkar x={p.x} y={p.y - 20} f={f} escala={escala} mira={mira} />;
};

// casco vikingo (para el gancho y el final)
const Casco: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }}>
    <path d="M -70 -10 Q -96 -60 -76 -96 Q -70 -60 -52 -40 Z" fill="#f4ecd8" stroke="#6b5a3a" strokeWidth={4} />
    <path d="M 70 -10 Q 96 -60 76 -96 Q 70 -60 52 -40 Z" fill="#f4ecd8" stroke="#6b5a3a" strokeWidth={4} />
    <path d="M -62 10 Q -62 -70 0 -72 Q 62 -70 62 10 Z" fill="#9aa3ad" stroke="#4a525a" strokeWidth={5} />
    <rect x={-66} y={0} width={132} height={20} rx={8} fill="#7a4a24" stroke="#3b2210" strokeWidth={4} />
    <rect x={-7} y={-72} width={14} height={110} rx={5} fill="#7a4a24" stroke="#3b2210" strokeWidth={3} />
    {[-48, -24, 24, 48].map((cx) => (
      <circle key={cx} cx={cx} cy={10} r={4} fill="#f2c230" />
    ))}
  </g>
);

// ---------- escenas ----------

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(-22, 52, 1.75), P(-28, 48, 1.55));
    const am = e.en("America");
    const co = e.en("Colon");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={ESCANDINAVIA} color={VIK} f={f} inicio={0} />
              <FlechaG cam={cam} ruta={[...R_ISLANDIA, ...R_GROEN, ...R_LEIF]} t={k(f, 2, am + 6)} color={ORO} grosor={12} />
              <FlechaG cam={cam} ruta={R_COLON} t={k(f, co - 10, 24)} color="#9fd0ff" grosor={10} />
              <Ciudad cam={cam} ll={L.vinland} nombre="Año 1000" f={f} inicio={am} lado="der" tam={36} />
              <Ciudad cam={cam} ll={L.sansalvador} nombre="Colón · 1492" f={f} inicio={co} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Casco x={540} y={1530} s={interpolate(f, [0, 12], [0, 1.4], clamp)} />
        </svg>
        <Linea f={f} inicio={2} texto="Los vikingos llegaron" y={240} tam={60} />
        <Titular f={f} inicio={am - 6} texto="A AMÉRICA" y={320} tam={120} />
        <Caja f={f} inicio={e.en("500")} texto="500 años antes que Colón" y={520} fondo="#d6283c" tam={46} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  escandinavia: ({ f }) => {
    const e = esc.escandinavia;
    const cam = camino(f, 0, e.dur, P(-20, 55, 1.6), P(14, 61, 3.8));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Norway"]} color={VIK} f={f} inicio={e.en("Noruega")} />
              <Paises trazo={trazo} nombres={["Sweden"]} color={VIK} f={f} inicio={e.en("Suecia")} />
              <Paises trazo={trazo} nombres={["Denmark"]} color={VIK} f={f} inicio={e.en("Dinamarca")} />
              <Rotulo cam={cam} ll={[8.5, 61.5]} texto="Noruega" f={f} inicio={e.en("Noruega")} tam={60} />
              <Rotulo cam={cam} ll={[16, 63.5]} texto="Suecia" f={f} inicio={e.en("Suecia")} tam={60} />
              <Rotulo cam={cam} ll={[9.2, 55.6]} texto="Dinamarca" f={f} inicio={e.en("Dinamarca")} tam={60} dy={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Escandinavia")} texto="ESCANDINAVIA" y={1440} tam={96} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  lindisfarne: ({ f }) => {
    const e = esc.lindisfarne;
    const cam = camino(f, 0, e.dur, P(10, 59, 3.4), P(0.5, 57, 4.6));
    const sa = e.en("saquearon");
    const t = k(f, 6, sa);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={ESCANDINAVIA} color={VIK} f={f} inicio={0} />
              <FlechaG cam={cam} ruta={R_LINDIS} t={t} color={ORO} grosor={12} />
              <BarcoEnRuta cam={cam} ruta={R_LINDIS} t={t} f={f} />
              <Ciudad cam={cam} ll={L.lindisfarne} nombre="Lindisfarne" f={f} inicio={e.en("Lindisfarne")} lado="izq" hundida={sa + 4} tam={36} />
              <Rotulo cam={cam} ll={[-2.2, 53.2]} texto="Inglaterra" f={f} inicio={e.en("Inglaterra")} tam={60} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={sa} texto="Saqueo" x={540} y={1450} tam={80} giro={-8} />
        <Anio f={f} inicio={e.en("793")} texto="793" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  drakkar: ({ f }) => {
    const e = esc.drakkar;
    const cam = camino(f, 0, e.dur, P(3, 52, 3.6), P(1.5, 50.2, 4.6));
    // del mar del Norte al Sena, y río arriba hasta París
    const ruta: LonLat[] = [[5, 54.5], [3, 52.5], [1.5, 51], [0.4, 49.9], [0.15, 49.47], [0.8, 49.4], [1.1, 49.44], [1.6, 49.1], [2.35, 48.86]];
    const t = interpolate(f, [0, e.dur], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={ruta} t={t} color={ORO} grosor={10} />
              <BarcoEnRuta cam={cam} ruta={ruta} t={t} f={f} escala={1.2} />
              <Rotulo cam={cam} ll={[3.2, 55.2]} texto="Mar del Norte" f={f} inicio={e.en("mar")} tam={60} />
              <Ciudad cam={cam} ll={[2.35, 48.86]} nombre="París" f={f} inicio={e.en("rios")} lado="der" nota="río Sena" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("drakkar")} texto="DRAKKAR" y={1360} tam={110} />
        <Caja f={f} inicio={e.en("remontar")} texto="Mar y ríos" y={1540} fondo={NARANJA_CAJA} tam={54} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  danelaw: ({ f }) => {
    const e = esc.danelaw;
    const cam = camino(f, 0, e.dur, P(1.5, 50.2, 4.6), P(-1.8, 53.4, 5.2));
    const mi = e.en("mitad");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(DANELAW, k(f, e.en("dominar") - 4, 40), L.york)]} />
              <Ciudad cam={cam} ll={L.york} nombre="York" f={f} inicio={e.en("daneses")} lado="der" />
              <Ciudad cam={cam} ll={L.londres} nombre="Londres" f={f} inicio={mi} lado="der" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("daneses")} texto="DANELAW" y={1400} tam={104} />
        <Caja f={f} inicio={mi} texto="Media Inglaterra danesa" y={1560} tam={48} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  normandia: ({ f }) => {
    const e = esc.normandia;
    const cam = camino(f, 0, e.dur, P(3, 52, 3.4), P(0.3, 49.3, 5.4));
    const no = e.en("Normandia");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <FlechaG cam={cam} ruta={R_NORMANDIA} t={k(f, 0, no)} color={ORO} grosor={12} />
              <Zona trazo={trazo} cam={cam} capas={[capa(NORMANDIA, k(f, no - 4, 30), L.rouen)]} />
              <Rotulo cam={cam} ll={[0.0, 48.95]} texto="Normandía" f={f} inicio={no} tam={66} />
              <Ciudad cam={cam} ll={L.rouen} nombre="Ruan" f={f} inicio={no + 8} lado="der" />
              <Rotulo cam={cam} ll={[2.6, 47.6]} texto="Francia" f={f} inicio={e.en("Francia")} tam={56} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("rey")} texto="Regalo del rey de Francia" y={1480} tam={46} giro={-2} />
        <Anio f={f} inicio={e.en("911")} texto="911" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  sevilla: ({ f }) => {
    const e = esc.sevilla;
    const cam = camino(f, 0, e.dur, P(-3, 45, 3.0), P(-5.5, 39, 3.6));
    const se = e.en("Sevilla");
    const t = k(f, 0, se + 6);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_SEVILLA} t={t} color={ORO} grosor={12} />
              <BarcoEnRuta cam={cam} ruta={R_SEVILLA} t={t} f={f} escala={0.8} />
              <Ciudad cam={cam} ll={L.sevilla} nombre="Sevilla" f={f} inicio={se} lado="der" hundida={se + 16} tam={40} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={e.en("atacaron")} texto="¡También en España!" x={540} y={1440} tam={60} giro={-6} />
        <Anio f={f} inicio={e.en("844")} texto="844" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  rus: ({ f }) => {
    const e = esc.rus;
    const cam = camino(f, 0, e.dur, P(22, 55, 2.4), P(28, 50, 2.6));
    const t = k(f, e.en("bajaron") - 4, e.en("Constantinopla") - e.en("bajaron") + 10);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Sweden"]} color={VIK} f={f} inicio={0} />
              <FlechaG cam={cam} ruta={R_RUS} t={t} color={ORO} grosor={12} />
              <BarcoEnRuta cam={cam} ruta={R_RUS} t={t} f={f} escala={0.75} />
              <Rotulo cam={cam} ll={[16, 63]} texto="Suecos" f={f} inicio={e.en("suecos")} tam={56} />
              <Rotulo cam={cam} ll={[40, 55]} texto="Rusia" f={f} inicio={e.en("Rusia")} tam={56} />
              <Ciudad cam={cam} ll={L.novgorod} nombre="Nóvgorod" f={f} inicio={e.en("rios")} lado="der" tam={30} />
              <Ciudad cam={cam} ll={L.kiev} nombre="Kiev" f={f} inicio={e.en("Kiev")} lado="izq" tam={36} />
              <Ciudad cam={cam} ll={L.constantinopla} nombre="Constantinopla" f={f} inicio={e.en("Constantinopla")} lado="izq" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("rios")} texto="Por los ríos" y={1620} fondo={NARANJA_CAJA} tam={54} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  varega: ({ f }) => {
    const e = esc.varega;
    const cam = camino(f, 0, e.dur, P(28, 47, 3.0), P(29, 41.2, 6.5));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={L.constantinopla} nombre="Constantinopla" f={f} inicio={0} lado="der" tam={40} />}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("emperador")} texto="Emperador bizantino" y={1300} fondo="#5b2a86" tam={48} giro={-2} />
        <Titular f={f} inicio={e.en("Guardia", 2)} texto={"GUARDIA\nVAREGA"} y={1400} tam={104} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Casco x={540} y={1720} s={interpolate(f, [e.en("personal"), e.en("personal") + 10], [0, 0.9], clamp)} />
        </svg>
        <Creditos />
      </AbsoluteFill>
    );
  },

  islandia: ({ f }) => {
    const e = esc.islandia;
    const cam = camino(f, 0, e.dur, P(5, 60, 3.0), P(-9, 63, 2.6));
    const is = e.en("Islandia");
    const t = k(f, 0, is + 4);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Norway"]} color={VIK} f={f} inicio={0} />
              <Paises trazo={trazo} nombres={["Iceland"]} color={VIK} f={f} inicio={is} />
              <FlechaG cam={cam} ruta={R_ISLANDIA} t={t} color={ORO} grosor={12} />
              <BarcoEnRuta cam={cam} ruta={R_ISLANDIA} t={t} f={f} escala={0.8} />
              <Rotulo cam={cam} ll={[-18.5, 65.2]} texto="Islandia" f={f} inicio={is} tam={64} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("oeste")} texto="Hacia el oeste" y={1480} fondo={NARANJA_CAJA} tam={54} giro={-2} />
        <Anio f={f} inicio={e.en("874")} texto="874" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  groenlandia: ({ f }) => {
    const e = esc.groenlandia;
    const cam = camino(f, 0, e.dur, P(-9, 63, 2.6), P(-34, 63, 2.3));
    const gr = e.en("Groenlandia");
    const t = k(f, 4, gr + 2);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Iceland"]} color={VIK} f={f} inicio={0} />
              <FlechaG cam={cam} ruta={R_GROEN} t={t} color={ORO} grosor={12} />
              <BarcoEnRuta cam={cam} ruta={R_GROEN} t={t} f={f} escala={0.8} />
              <Rotulo cam={cam} ll={[-41, 71]} texto="Groenlandia" f={f} inicio={gr} tam={66} />
              <Ciudad cam={cam} ll={L.brattahlid} nombre="Colonias" f={f} inicio={gr + 6} lado="der" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Erik")} texto={"ERIK\nEL ROJO"} y={1330} tam={100} />
        <Anio f={f} inicio={e.en("985")} texto="985" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  leif: ({ f }) => {
    const e = esc.leif;
    const cam = camino(f, 0, e.dur, P(-34, 63, 2.3), P(-50, 56.5, 2.4));
    const am = e.en("America");
    const t = k(f, 4, am + 2);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_LEIF} t={t} color={ORO} grosor={12} />
              <BarcoEnRuta cam={cam} ruta={R_LEIF} t={t} f={f} escala={0.85} />
              <Ciudad cam={cam} ll={L.brattahlid} nombre="Groenlandia" f={f} inicio={0} lado="der" tam={30} />
              <Ciudad cam={cam} ll={L.vinland} nombre="América" f={f} inicio={am} lado="der" tam={40} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Leif")} texto={"LEIF\nERIKSON"} y={1330} tam={100} />
        <Anio f={f} inicio={e.en("1000")} texto="Año 1000" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  terranova: ({ f }) => {
    const e = esc.terranova;
    const cam = camino(f, 0, e.dur, P(-52, 54, 3.0), P(-55.5, 51.2, 6.8));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Rotulo cam={cam} ll={[-56.2, 49.0]} texto="Terranova" f={f} inicio={e.en("Terranova")} tam={66} />
              <Rotulo cam={cam} ll={[-61, 53.2]} texto="Canadá" f={f} inicio={e.en("Canada")} tam={56} />
              <Ciudad cam={cam} ll={L.vinland} nombre="Poblado vikingo" f={f} inicio={e.en("restos")} lado="der" nota="L'Anse aux Meadows" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={e.en("encontrado")} texto="Descubierto en 1960" x={540} y={1460} tam={56} giro={-6} color="#2e7d32" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  volver: ({ f }) => {
    const e = esc.volver;
    const cam = camino(f, 0, e.dur, P(-55.5, 51.2, 6.8), P(-51, 56, 2.8));
    const vu = e.en("volver");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={L.vinland} nombre="Vinland" f={f} inicio={0} lado="der" hundida={e.en("choques")} tam={34} />
              <FlechaG cam={cam} ruta={R_VUELTA} t={k(f, vu - 14, 26)} color="#ff4d42" grosor={12} />
              <BarcoEnRuta cam={cam} ruta={R_VUELTA} t={k(f, vu - 14, 26)} f={f} escala={0.8} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("nativos")} texto="Choques con los nativos" y={1460} fondo="rgba(14,16,22,0.92)" tam={46} />
        <Sello f={f} inicio={vu} texto="De vuelta" x={540} y={1620} tam={74} giro={-8} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, P(-20, 55, 1.7), P(-15, 53, 1.55));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={[...ESCANDINAVIA, "Iceland"]} color={VIK} f={f} inicio={0} />
              <Zona trazo={trazo} cam={cam} capas={[capa(DANELAW), capa(NORMANDIA)]} />
              {[R_LINDIS, R_NORMANDIA, R_SEVILLA, R_RUS, R_ISLANDIA, R_GROEN, R_LEIF].map((r, i) => (
                <FlechaG key={i} cam={cam} ruta={r} t={k(f, i * 3, 24)} color={ORO} grosor={8} />
              ))}
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Qué otro pueblo" y={1240} tam={64} />
        <Titular f={f} inicio={10} texto="QUIERES VER?" y={1320} tam={110} />
        <Caja f={f} inicio={e.en("Comenta")} texto="Comenta" y={1640} fondo={NARANJA_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
