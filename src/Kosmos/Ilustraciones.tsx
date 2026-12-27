import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, paisGeo, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular, Zona } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, cw, enRuta, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Avion, Cohete, denso, Fuego, Papel, Pulso, Satelite, Trazado } from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// Kosmos 954 con el mapa realista (satélite, brillo 1.2, mar 0.35): globo para la órbita, plano (Mercator) para
// Baikonur y el norte de Canadá (satélite Sentinel-2 del Gran Lago del Esclavo al lago Baker).
const BRILLO = 1.2;
const MAR = 0.35;
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";
const VERDE_CAJA = "#2e7d32";

type Trazo = Parameters<typeof Paises>[0]["trazo"];

const BAIKONUR: LonLat = [63.342, 45.92];
const YELLOWKNIFE: LonLat = [-114.37, 62.45];
const HAY_RIVER: LonLat = [-115.8, 60.82];
const FORT_RESOLUTION: LonLat = [-113.68, 61.17];
const BAKER: LonLat = [-96.03, 64.32];
const NORAD: LonLat = [-104.8, 38.83];
const OTTAWA: LonLat = [-75.7, 45.42];
const MOSCU: LonLat = [37.62, 55.75];
// franja de restos: del sur del Gran Lago del Esclavo al lago Baker (pasada ascendente hacia el noreste)
const RESTOS: LonLat[] = [
  [-116.4, 60.75],
  [-113.6, 61.45],
  [-110.4, 62.3],
  [-106.5, 63.1],
  [-101.8, 63.85],
  [-96.2, 64.3],
];

const G = (lon: number, lat: number, zoom: number, y = 900): CamaraT => ({ lon, lat, zoom, y });

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} mar={MAR} fronteras={0.45} fuentes={["mundo", "asia", "kazajistan", "canada_norte"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

// traza de una órbita (inclinación 65°, la de Kosmos 954), ascendente, que pasa por «por»
const traza = (por: LonLat, desde = -180, hasta = 180, inc = 65): LonLat[] => {
  const i = (inc * Math.PI) / 180;
  const u0 = Math.asin(Math.sin((por[1] * Math.PI) / 180) / Math.sin(i));
  const lon0 = por[0] - (Math.atan2(Math.cos(i) * Math.sin(u0), Math.cos(u0)) * 180) / Math.PI;
  const n = Math.round((hasta - desde) / 3);
  return Array.from({ length: n + 1 }, (_, j) => {
    const u = u0 + ((desde + j * 3) * Math.PI) / 180;
    const lat = (Math.asin(Math.sin(i) * Math.sin(u)) * 180) / Math.PI;
    const lon = lon0 + (Math.atan2(Math.cos(i) * Math.sin(u), Math.cos(u)) * 180) / Math.PI;
    return [((lon + 540) % 360) - 180, lat] as LonLat;
  });
};
const ORBITA = traza([-150, 0], -180, 540);
const LLEGADA = traza(RESTOS[0], -60, 0); // última pasada: del Pacífico a Canadá

// franja de unos 116 km de ancho a lo largo de RESTOS (≈ 124.000 km²)
const franja = (ruta: LonLat[], anchoKm: number): LonLat[] => {
  const lat0 = (ruta[0][1] * Math.PI) / 180;
  const aKm = (p: LonLat) => [p[0] * 111.32 * Math.cos(lat0), p[1] * 110.57];
  const aLL = (x: number, y: number): LonLat => [x / (111.32 * Math.cos(lat0)), y / 110.57];
  const izq: LonLat[] = [];
  const der: LonLat[] = [];
  ruta.forEach((p, i) => {
    const a = aKm(ruta[Math.max(0, i - 1)]);
    const b = aKm(ruta[Math.min(ruta.length - 1, i + 1)]);
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy);
    const [x, y] = aKm(p);
    const h = anchoKm / 2;
    // los extremos, un poco redondeados
    const fin = i === 0 || i === ruta.length - 1 ? 0.6 : 1;
    izq.push(aLL(x - (dy / l) * h * fin, y + (dx / l) * h * fin));
    der.push(aLL(x + (dy / l) * h * fin, y - (dx / l) * h * fin));
  });
  return [...izq, ...der.reverse(), izq[0]];
};
const FRANJA = cw(franja(RESTOS, 116));

// Cuba a escala real, trasladada junto a la franja (las distancias en km se conservan)
const CUBA_EN: LonLat = [-104, 59.3];
const cuba = (() => {
  const g = paisGeo("Cuba");
  if (!g) return null;
  const c: LonLat = [-79.5, 21.6];
  const r = Math.cos((c[1] * Math.PI) / 180) / Math.cos((CUBA_EN[1] * Math.PI) / 180);
  const mover = (p: number[]) => [CUBA_EN[0] + (p[0] - c[0]) * r, CUBA_EN[1] + (p[1] - c[1])];
  const geo = g.geometry as { type: string; coordinates: unknown };
  const coords =
    geo.type === "Polygon"
      ? (geo.coordinates as number[][][]).map((anillo) => anillo.map(mover))
      : (geo.coordinates as number[][][][]).map((pol) => pol.map((anillo) => anillo.map(mover)));
  return { type: geo.type, coordinates: coords } as Parameters<Trazo>[0];
})();

// puntos donde aparecieron trozos (semilla fija), repartidos por la franja
const TROZOS = Array.from({ length: 14 }, (_, i) => {
  const u = 0.04 + 0.92 * random(`kt${i}`);
  const j = Math.min(RESTOS.length - 2, Math.floor(u * (RESTOS.length - 1)));
  const t = u * (RESTOS.length - 1) - j;
  const a = RESTOS[j];
  const b = RESTOS[j + 1];
  const lado = (random(`kl${i}`) - 0.5) * 0.9;
  return [a[0] + (b[0] - a[0]) * t - lado * 0.4, a[1] + (b[1] - a[1]) * t + lado * 0.45] as LonLat;
});

// símbolo de radiactividad (trébol amarillo y negro)
const Radiactivo: React.FC<{ x: number; y: number; r?: number; s?: number; giro?: number }> = ({ x, y, r = 40, s = 1, giro = 0 }) => {
  if (s <= 0) return null;
  const aspa = (a: number) => {
    const a1 = ((a - 30) * Math.PI) / 180;
    const a2 = ((a + 30) * Math.PI) / 180;
    const r1 = r * 0.28;
    const r2 = r * 0.92;
    return `M${Math.cos(a1) * r1},${Math.sin(a1) * r1} L${Math.cos(a1) * r2},${Math.sin(a1) * r2} A${r2},${r2} 0 0 1 ${Math.cos(a2) * r2},${Math.sin(a2) * r2} L${Math.cos(a2) * r1},${Math.sin(a2) * r1} A${r1},${r1} 0 0 0 ${Math.cos(a1) * r1},${Math.sin(a1) * r1}Z`;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${giro})`} style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.6))" }}>
      <circle r={r * 1.12} fill="#ffd600" stroke="#1a1a1a" strokeWidth={r * 0.1} />
      {[-90, 30, 150].map((a) => (
        <path key={a} d={aspa(a)} fill="#1a1a1a" />
      ))}
      <circle r={r * 0.17} fill="#1a1a1a" />
    </g>
  );
};

// barco de guerra visto desde arriba
const Barco: React.FC<{ x: number; y: number; s?: number; ang?: number }> = ({ x, y, s = 1, ang = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`} style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.6))" }}>
    <path d="M-38,0 L-30,-9 L26,-9 L40,0 L26,9 L-30,9 Z" fill="#9aa5b1" stroke="#263238" strokeWidth={2.5} />
    <rect x={-14} y={-5} width={16} height={10} fill="#607d8b" stroke="#263238" strokeWidth={2} />
    <circle cx={14} cy={0} r={3.5} fill="#263238" />
  </g>
);

// copos de nieve que caen (invierno ártico)
const Nieve: React.FC<{ f: number; o: number }> = ({ f, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {Array.from({ length: 90 }, (_, i) => {
        const vel = 2 + random(`nv${i}`) * 3;
        const x = (random(`nx${i}`) * 1080 + Math.sin(f * 0.04 + i) * 20) % 1080;
        const y = (random(`ny${i}`) * 1920 + f * vel) % 1920;
        return <circle key={i} cx={x} cy={y} r={2 + random(`nr${i}`) * 4} fill="#fff" opacity={0.85} />;
      })}
    </g>
  );

// satélite con su reactor (cilindro en la punta) brillando
const Kosmos: React.FC<{ x: number; y: number; s?: number; giro?: number; f: number; brillo?: number }> = ({ x, y, s = 1, giro = 0, f, brillo = 0 }) => (
  <g>
    {brillo > 0 && <circle cx={x} cy={y} r={(70 + 8 * Math.sin(f * 0.3)) * s} fill="#c6ff00" opacity={0.25 * brillo} />}
    <Satelite x={x} y={y} s={s} giro={giro} />
  </g>
);

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = G(interpolate(f, [0, e.dur], [-125, -100], clamp), 55, 1.1, 960);
    const ca = e.en("Canada...");
    const nu = e.en("nuclear");
    const t = interpolate(f, [0, ca + 10], [0, 1], clamp);
    const x = 120 + t * 520;
    const y = 360 + t * 420;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{(_p, trazo) => <Paises trazo={trazo} nombres={["Canada"]} color="198,40,40" f={f} inicio={ca - 4} />}</Mapa>
        <Vineta />
        <Svg>
          <Fuego x={x} y={y} ang={38} s={0.9} f={f} largo={320} />
          <Kosmos x={x} y={y} s={0.75} giro={30 + f * 2} f={f} brillo={k(f, nu - 4, 12)} />
          {t >= 1 && <Pulso x={x} y={y} f={f} color="#ff7043" />}
        </Svg>
        <Linea f={f} inicio={4} texto="Canadá, 1978" y={1300} tam={56} />
        <Titular f={f} inicio={nu - 6} texto={"REACTOR\nNUCLEAR"} y={1400} tam={110} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  lanzamiento: ({ f }) => {
    const e = esc.lanzamiento;
    const ba = e.en("Baikonur,");
    const cam = camino(f, 0, ba + 10, P(70, 50, 1.5, 880), P(63.6, 46.2, 7, 900));
    const [cx, cy] = pt(cam, BAIKONUR);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Kazakhstan"]} color="242,194,48" f={f} inicio={e.en("Kazajistan.") - 6} />
              <Ciudad cam={cam} ll={BAIKONUR} nombre="Baikonur" nota="18 sep 1977" f={f} inicio={ba - 2} lado="izq" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          <Cohete x={cx} y={cy - 70} f={f} t={k(f, ba + 6, 50)} s={0.9} rotulo="CCCP" />
        </Svg>
        <Titular f={f} inicio={e.en("Kosmos") - 4} texto="KOSMOS 954" y={1300} tam={120} />
        <Caja f={f} inicio={e.en("1977") - 2} texto="Satélite soviético · 1977" y={1480} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  espia: ({ f }) => {
    const e = esc.espia;
    const cam = G(interpolate(f, [0, e.dur], [-165, -140], clamp), 28, 1.25, 900);
    const ra = e.en("radar");
    const bar = e.en("barcos");
    const t = interpolate(f, [0, e.dur], [0.27, 0.36], clamp);
    const p = enRuta(cam, ORBITA, t);
    const barcos: [number, number, number][] = [
      [430, 1130, 20],
      [560, 1190, 15],
      [690, 1120, 25],
    ];
    const haz = k(f, ra - 4, 14);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ORBITA }) ?? ""} t={k(f, 0, 40)} color="#ffd54f" ancho={4} discontinuo />
              <Rotulo cam={cam} ll={[-165, 20]} texto="Océano Pacífico" f={f} inicio={6} tam={44} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          {p && haz > 0 && (
            <polygon points={`${p.x},${p.y} 380,${1200} 740,${1200}`} fill="#76ff03" opacity={0.18 * haz * (0.8 + 0.2 * Math.sin(f * 0.5))} />
          )}
          {barcos.map(([x, y, a], i) => {
            const s = k(f, bar - 4 + i * 4, 10);
            return s > 0 ? <Barco key={i} x={x} y={y} s={s * 1.1} ang={a} /> : null;
          })}
          {p && <Kosmos x={p.x} y={p.y} s={0.6} giro={p.ang} f={f} />}
        </Svg>
        <Caja f={f} inicio={e.en("espia:") - 4} texto="Satélite espía" y={1360} fondo={ROJO_CAJA} tam={54} giro={-2} />
        <Linea f={f} inicio={bar} texto="Vigilaba la flota de EE. UU." y={1480} tam={48} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  reactor: ({ f }) => {
    const e = esc.reactor;
    const cam = G(interpolate(f, [0, e.dur], [-140, -125], clamp), 30, 1.0, 1050);
    const re = e.en("reactor");
    const ci = e.en("50");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <Svg>
          <Kosmos x={540} y={560} s={1.4} giro={-8 + Math.sin(f * 0.05) * 4} f={f} brillo={k(f, re - 4, 14)} />
          <Radiactivo x={540} y={860} r={70} s={k(f, re - 2, 12)} giro={f * 0.6} />
        </Svg>
        <Titular f={f} inicio={ci - 4} texto={"50 KG\nDE URANIO"} y={1280} tam={110} />
        <Caja f={f} inicio={e.en("energia") - 2} texto="Energía para el radar" y={1560} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  control: ({ f }) => {
    const e = esc.control;
    const cam = G(interpolate(f, [0, e.dur], [-118, -104], clamp), 45, 1.15, 900);
    const fa = e.en("fallo,");
    const ra = e.en("radares.");
    const [nx, ny] = pt(cam, NORAD);
    const caida = k(f, fa, e.dur - fa);
    const x = 300 + caida * 380;
    const y = 420 + caida * 160 + Math.sin(f * 0.25) * 12;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={NORAD} nombre="NORAD (EE. UU.)" f={f} inicio={ra - 10} lado="der" tam={32} />}
        </Mapa>
        <Vineta />
        <Svg>
          {f >= ra - 10 && <Pulso x={nx} y={ny} f={f} color="#40c4ff" r={90} />}
          {f >= ra - 10 && <line x1={nx} y1={ny} x2={x} y2={y} stroke="#40c4ff" strokeWidth={4} strokeDasharray="14 12" opacity={0.8} />}
          <Kosmos x={x} y={y} s={0.7} giro={f * (f > fa ? 4 : 0.5)} f={f} />
        </Svg>
        <Caja f={f} inicio={fa - 2} texto="Algo falló" y={1330} fondo={ROJO_CAJA} tam={54} giro={-2} />
        <Caja f={f} inicio={e.en("control") - 2} texto="Cae sin control ↓" y={1460} fondo={ROJO_CAJA} tam={50} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  reentrada: ({ f }) => {
    const e = esc.reentrada;
    const cam = camino(f, 0, 50, G(-118, 45, 1.15, 900), G(-112, 58, 2.1, 880));
    const en = e.en("enero");
    const ca = e.en("Canada.");
    const t = interpolate(f, [8, e.dur], [0, 1], clamp);
    const p = enRuta(cam, LLEGADA, t);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: LLEGADA }) ?? ""} t={t} color="#ffd54f" ancho={5} discontinuo />
              <Rotulo cam={cam} ll={[-110, 63]} texto="Canadá" f={f} inicio={ca - 6} tam={56} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          {p && <Fuego x={p.x} y={p.y} ang={p.ang} s={0.9} f={f} largo={280} />}
          {p && <Kosmos x={p.x} y={p.y} s={0.5} giro={f * 4} f={f} />}
        </Svg>
        <Anio f={f} inicio={en - 6} texto="24 enero 1978" y={1330} />
        <Caja f={f} inicio={e.en("1978") + 4} texto="Entra en la atmósfera" y={1470} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  franja: ({ f }) => {
    const e = esc.franja;
    const gr = e.en("Gran");
    const bk = e.en("Baker.");
    const cam = camino(f, 0, 50, P(-108, 61, 3.6, 880), P(-106.3, 62.4, 5.3, 860));
    const t = interpolate(f, [gr - 10, bk + 6], [0, 1], clamp);
    const p = enRuta(cam, RESTOS, t);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: RESTOS }) ?? ""} t={t} color="#ff7043" ancho={10} brillo />
              <Rotulo cam={cam} ll={[-113.8, 61.0]} texto="Gran Lago del Esclavo" f={f} inicio={gr - 4} tam={38} />
              <Ciudad cam={cam} ll={YELLOWKNIFE} nombre="Yellowknife" f={f} inicio={gr + 4} lado="izq" tam={28} />
              <Ciudad cam={cam} ll={BAKER} nombre="Lago Baker" f={f} inicio={bk - 4} lado="izq" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>{p && t < 1 && <Fuego x={p.x} y={p.y} ang={p.ang} s={0.7} f={f} largo={220} />}</Svg>
        <Caja f={f} inicio={e.en("radiactivos") - 4} texto="Restos radiactivos" y={1360} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  area: ({ f }) => {
    const e = esc.area;
    const cam = P(-106.3, 62.4, 5.3, 860);
    const ci = e.en("124.000");
    const cu = e.en("Cuba.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[{ poligono: FRANJA, color: "255,82,82", opacidad: k(f, ci - 8, 16) * 0.75 }]} />
              <Trazado d={trazo({ type: "LineString", coordinates: RESTOS }) ?? ""} t={1} color="#ff7043" ancho={6} />
              <Ciudad cam={cam} ll={BAKER} nombre="Lago Baker" f={f} inicio={0} lado="izq" tam={28} />
              {cuba && f >= cu - 8 && (
                <path d={trazo(cuba) ?? ""} fill="#ffd54f" fillOpacity={0.45 * k(f, cu - 8, 12)} stroke="#fff" strokeWidth={4} strokeDasharray="12 8" opacity={k(f, cu - 8, 12)} />
              )}
              <Rotulo cam={cam} ll={[CUBA_EN[0], CUBA_EN[1] - 1.1]} texto="Cuba a escala" f={f} inicio={cu} tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={ci - 4} texto="124.000 km²" y={1330} tam={110} />
        <Caja f={f} inicio={cu - 4} texto="Más que toda Cuba" y={1500} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  busqueda: ({ f }) => {
    const e = esc.busqueda;
    const cam = camino(f, 0, 40, P(-106.3, 62.4, 5.3, 860), P(-111.5, 61.9, 7.5, 860));
    const inv = e.en("invierno");
    const op = e.en("Operacion");
    const ruta = denso(HAY_RIVER, [-108.5, 62.6], 30);
    const t = interpolate(f, [10, e.dur], [0, 1], clamp);
    const p = enRuta(cam, ruta, t);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[{ poligono: FRANJA, color: "255,82,82", opacidad: 0.45 }]} />
              <Ciudad cam={cam} ll={YELLOWKNIFE} nombre="Yellowknife" f={f} inicio={0} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={HAY_RIVER} nombre="Hay River" f={f} inicio={6} lado="izq" tam={28} />
              <Ciudad cam={cam} ll={FORT_RESOLUTION} nombre="Fort Resolution" f={f} inicio={12} lado="der" tam={28} />
            </>
          )}
        </Mapa>
        {/* invierno: todo más blanco y frío */}
        <AbsoluteFill style={{ background: "rgba(220,235,255,1)", opacity: 0.28 * k(f, inv - 6, 20) }} />
        <Vineta />
        <Svg>
          <Nieve f={f} o={k(f, inv - 6, 20)} />
          {p && <Avion x={p.x} y={p.y} ang={p.ang} s={1} />}
        </Svg>
        <Linea f={f} inicio={e.en("buscaron") - 4} texto="Canadá + Estados Unidos" y={1330} tam={50} />
        <Caja f={f} inicio={op - 2} texto="Operación «Luz de la Mañana»" y={1450} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  trozos: ({ f }) => {
    const e = esc.trozos;
    const cam = camino(f, 0, 40, P(-111.5, 61.9, 7.5, 860), P(-106.3, 62.4, 5.6, 860));
    const ra = e.en("radiactivos");
    const ma = e.en("matar");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Zona trazo={trazo} cam={cam} capas={[{ poligono: FRANJA, color: "255,82,82", opacidad: 0.4 }]} />}
        </Mapa>
        <AbsoluteFill style={{ background: "rgba(220,235,255,1)", opacity: 0.2 }} />
        <Vineta />
        <Svg>
          {TROZOS.map((ll, i) => {
            const [x, y] = pt(cam, ll);
            const s = k(f, ra - 6 + i * 2, 10);
            return <Radiactivo key={i} x={x} y={y} r={22} s={s * (1 + 0.08 * Math.sin(f * 0.3 + i))} />;
          })}
        </Svg>
        <Sello f={f} inicio={ma - 4} texto="Mortal en horas" x={540} y={1380} tam={64} giro={-5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  uranio: ({ f }) => {
    const e = esc.uranio;
    const cam = camino(f, 0, e.dur, P(-106.3, 62.4, 5.6, 860), P(-106.3, 62.4, 4.4, 860));
    const ur = e.en("uranio");
    const nu = e.en("nunca");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Zona trazo={trazo} cam={cam} capas={[{ poligono: FRANJA, color: "255,82,82", opacidad: 0.4 }]} />}
        </Mapa>
        <AbsoluteFill style={{ background: "rgba(220,235,255,1)", opacity: 0.15 }} />
        <Vineta />
        <Svg>
          {[0, 1, 2, 3, 4].map((i) => {
            const ll = TROZOS[i * 2 + 1];
            const [x, y] = pt(cam, ll);
            const s = k(f, nu - 6 + i * 3, 10);
            return s > 0 ? (
              <text key={i} x={x} y={y - 10 * Math.sin(f * 0.15 + i)} fontSize={70 * s} fontWeight={900} fill="#ffd54f" stroke="#000" strokeWidth={3} textAnchor="middle" fontFamily="system-ui, sans-serif">
                ?
              </text>
            ) : null;
          })}
        </Svg>
        <Titular f={f} inicio={ur - 4} texto={"¿Y EL\nURANIO?"} y={1300} tam={110} />
        <Caja f={f} inicio={nu - 2} texto="La mayor parte, nunca apareció" y={1570} fondo={ROJO_CAJA} tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  factura: ({ f }) => {
    const e = esc.factura;
    const cam = camino(f, 0, 50, G(-100, 58, 1.4, 900), G(-25, 60, 0.98, 820));
    const co = e.en("cobro");
    const mi = e.en("mitad.");
    const ruta = denso(OTTAWA, MOSCU, 60);
    const t = interpolate(f, [co - 6, co + 40], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ruta }) ?? ""} t={t} color="#fff" ancho={5} discontinuo />
              <Ciudad cam={cam} ll={OTTAWA} nombre="Ottawa" f={f} inicio={co - 6} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={MOSCU} nombre="Moscú" f={f} inicio={co + 10} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          <Papel x={560} y={1150} f={f} inicio={e.en("6") - 8} tipo="multa" cabecera="FACTURA" lineas={["6 millones", "de dólares", "a: la URSS"]} sello="PAGÓ 3" selloEn={mi - 2} />
        </Svg>
        <Caja f={f} inicio={mi - 2} texto="Solo pagó la mitad" y={1460} fondo={VERDE_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = G(interpolate(f, [0, e.dur], [-120, -95], clamp), 55, 1.15, 900);
    const [ex, ey] = pt(cam, RESTOS[2]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{(_p, trazo) => <Zona trazo={trazo} cam={cam} capas={[{ poligono: FRANJA, color: "255,82,82", opacidad: 0.7 }]} />}</Mapa>
        <Vineta />
        <Svg>
          <Pulso x={ex} y={ey} f={f} color="#ff7043" />
          <Kosmos x={790} y={540} s={0.8} giro={-12 + f * 0.6} f={f} brillo={0.7} />
          <Radiactivo x={260} y={560} r={48} s={k(f, e.en("nuclear") - 4, 12)} giro={f * 0.6} />
        </Svg>
        <Titular f={f} inicio={2} texto="KOSMOS 954" y={1330} tam={110} />
        <Caja f={f} inicio={e.en("Comenta.") - 6} texto="¿Lo sabías? Comenta" y={1480} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
