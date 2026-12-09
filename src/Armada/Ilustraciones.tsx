import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { CamaraT, mezclarT, Tierra } from "../comun/Tierra";
import { AMARILLO, Caja, Capa, Ciudad, Creditos, FlechaG, Linea, NARANJA, Paises, Rotulo, Sello, SERIF, Titular, Zona } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { Ancla, BarcoIngles, Cofre, Drake, Felipe, Galeon, Isabel, Mini, RelojArena } from "./Personajes";
import { SoldadoEsp } from "../Pizarro/Personajes";

// Aspecto de Napoleón: mapa dibujado (tierra verde, mar azul), los dominios de Felipe II en rojo, Inglaterra en azul;
// etiquetas azul marino, años dorados con letra serif, chips y sellos. Personajes y barcos en SVG por encima.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.inOut(Easing.cubic);
const NARANJA_CAJA = "#d9773a";
const ESPANA = NARANJA; // rojo
const INGLATERRA = "123,40,170"; // morado (el azul se confunde con el mar)
const P = (lon: number, lat: number, zoom: number, y = 1010): CamaraT => ({ lon, lat, zoom, y, plana: true });
const camino = (f: number, desde: number, hasta: number, a: CamaraT, b: CamaraT) => mezclarT(a, b, interpolate(f, [desde, hasta], [0, 1], { ...clamp, easing: suave }));
const k = (f: number, desde: number, dur = 30) => interpolate(f, [desde, desde + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

const Vineta = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />;
const Anio: React.FC<{ f: number; inicio: number; texto: string; y?: number; x?: number }> = ({ f, inicio, texto, y = 1640, x = 540 }) => (
  <Caja f={f} inicio={inicio} texto={texto} y={y} x={x} tam={72} />
);

// ---------- territorios (aproximados; se recortan con la costa real) ----------

// Inglaterra y Gales (Escocia era otro reino)
const INGLATERRA_P: LonLat[] = [[-3.3, 55.0], [-2.0, 55.8], [2.0, 53.5], [2.0, 50.6], [-6.0, 49.8], [-5.8, 51.6], [-5.0, 53.5], [-3.3, 55.0]];
const DOMINIOS = ["Spain", "Portugal", "Belgium", "Luxembourg"];
const capa = (poligono: LonLat[], revelar?: number, desde?: LonLat, color = INGLATERRA, opacidad?: number): Capa => ({ poligono, color, revelar, desde, opacidad });

const L: Record<string, LonLat> = {
  lisboa: [-9.14, 38.72],
  madrid: [-3.7, 40.42],
  londres: [-0.13, 51.51],
  calais: [1.86, 50.95],
  gravelinas: [2.13, 50.99],
  dunkerque: [2.38, 51.03],
};

const R_IDA: LonLat[] = [[-9.3, 38.6], [-10.2, 39.5], [-9.9, 42.5], [-9.0, 44.3], [-6.5, 47.2], [-5.3, 49.3], [-3.5, 49.9], [-1, 50.25], [1.1, 50.75], [1.6, 51.0]];
const R_CRUCE: LonLat[] = [L.dunkerque, [1.9, 51.3], [1.2, 51.45], [0.4, 51.5], L.londres];
const R_VUELTA: LonLat[] = [
  [2.2, 51.1], [2.9, 52.6], [2.6, 55.5], [0.5, 58.3], [-1.6, 59.45], [-4.5, 59.4], [-7.6, 58.6], [-9.9, 56.6], [-11.1, 54], [-10.8, 51.6], [-9.4, 49.0],
  [-6.5, 46], [-4.2, 43.8],
];
// naufragios conocidos: costa de Irlanda, Escocia y Fair Isle
const NAUFRAGIOS: LonLat[] = [
  [-10.0, 54.1], [-8.6, 54.35], [-10.1, 53.5], [-9.6, 53.0], [-9.9, 52.6], [-10.3, 52.1], [-9.8, 51.7], [-8.4, 55.2], [-7.4, 55.3], [-6.5, 55.2], [-6.1, 56.4],
  [-1.6, 59.5],
];

// ---------- piezas sueltas ----------

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => <Tierra estilo="dibujo" fronteras={0.4} fuentes={["mundo", "europa"]} {...props} />;

// capa de dibujo a pantalla completa para personajes y barcos (como en Napoleón)
const Escenario2D: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);
const sube = (f: number, inicio: number) => (1 - k(f, inicio, 16)) * 700;

// punto de una ruta en el tramo t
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

type Proy = (ll: LonLat) => [number, number] | null;
const pt = (proy: unknown, ll: LonLat) => ((proy as Proy)(ll) ?? [-999, -999]) as [number, number];

// la flota en media luna (los cuernos hacia atrás) alrededor de un punto de la pantalla
const mediaLuna = (c: [number, number], n: number, R: number, dir = 1): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i / (n - 1)) * 2 - 1) * 1.25;
    return [c[0] - dir * (1 - Math.cos(a)) * R * 1.1, c[1] + Math.sin(a) * R];
  });

// mar a pie de pantalla: fondo y olas delanteras (los barcos van entre las dos capas)
const MarFondo: React.FC<{ y: number; f: number; oscuro?: boolean }> = ({ y, f, oscuro = false }) => (
  <g>
    <defs>
      <linearGradient id={`mar${oscuro ? "o" : ""}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={oscuro ? "#1d3550" : "#2f6fb0"} />
        <stop offset="1" stopColor={oscuro ? "#0b1624" : "#123e70"} />
      </linearGradient>
    </defs>
    <path d={`M 0 ${y} ${Array.from({ length: 13 }, (_, i) => `Q ${i * 90 + 45} ${y - 16 + Math.sin(f / 9 + i) * 6} ${(i + 1) * 90} ${y}`).join(" ")} L 1080 1920 L 0 1920 Z`} fill={`url(#mar${oscuro ? "o" : ""})`} />
  </g>
);
const MarFrente: React.FC<{ y: number; f: number; oscuro?: boolean; alto?: number }> = ({ y, f, oscuro = false, alto = 14 }) => (
  <g>
    <path
      d={`M -20 ${y} ${Array.from({ length: 12 }, (_, i) => `Q ${i * 100 + 30} ${y - alto + Math.sin(f / 6 + i * 1.7) * alto * 0.6} ${(i + 1) * 100 - 20} ${y}`).join(" ")} L 1100 1920 L -20 1920 Z`}
      fill={oscuro ? "#152a40" : "#1f5592"}
    />
    <path
      d={`M -20 ${y} ${Array.from({ length: 12 }, (_, i) => `Q ${i * 100 + 30} ${y - alto + Math.sin(f / 6 + i * 1.7) * alto * 0.6} ${(i + 1) * 100 - 20} ${y}`).join(" ")}`}
      fill="none"
      stroke="rgba(255,255,255,0.75)"
      strokeWidth={6}
      strokeLinecap="round"
    />
  </g>
);

// lluvia en diagonal y relámpagos
const Lluvia: React.FC<{ f: number; fuerza?: number }> = ({ f, fuerza = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: fuerza }}>
    {Array.from({ length: 110 }, (_, i) => {
      const x = (i * 197) % 1180;
      const y = ((i * 331 + f * 48) % 2100) - 100;
      return <line key={i} x1={x} y1={y} x2={x - 26} y2={y + 70} stroke="rgba(210,225,255,0.55)" strokeWidth={4} strokeLinecap="round" />;
    })}
  </svg>
);
const Relampago: React.FC<{ f: number; en: number[] }> = ({ f, en }) => {
  const d = en.map((e) => f - e).find((x) => x >= 0 && x < 7);
  if (d === undefined) return null;
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(255,255,255,${0.55 * (1 - d / 7)})` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M 760 380 L 700 620 L 760 620 L 660 900 L 820 580 L 750 580 L 820 380 Z" fill="#fff8c4" opacity={1 - d / 7} />
      </svg>
    </>
  );
};

// número que cuenta hacia arriba
const Contador: React.FC<{ f: number; inicio: number; hasta: number; texto: string; y: number; tam?: number; color?: string; prefijo?: string }> = ({
  f,
  inicio,
  hasta,
  texto,
  y,
  tam = 108,
  color = AMARILLO,
  prefijo = "",
}) => {
  if (f < inicio) return null;
  const v = Math.round(interpolate(f, [inicio, inicio + 30], [0, hasta], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: tam, whiteSpace: "nowrap", color, fontVariantNumeric: "tabular-nums", textShadow: "0 10px 26px rgba(0,0,0,0.7), 0 0 4px #000" }}>
      {prefijo}
      {String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} {texto}
    </div>
  );
};

// cita en un pergamino
const Cita: React.FC<{ f: number; inicio: number; texto: string; autor: string; y: number }> = ({ f, inicio, texto, autor, y }) => {
  if (f < inicio) return null;
  const s = k(f, inicio, 14);
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 90,
        right: 90,
        padding: "34px 40px",
        background: "linear-gradient(#f6ead0, #e6d3a8)",
        border: "6px solid #8a6a3a",
        borderRadius: 18,
        boxShadow: "0 20px 40px rgba(0,0,0,0.55)",
        transform: `scale(${s}) rotate(-1.5deg)`,
        opacity: s,
        textAlign: "center",
        fontFamily: SERIF,
        color: "#3b2610",
      }}
    >
      <div style={{ fontSize: 58, fontStyle: "italic", fontWeight: 700, lineHeight: 1.15 }}>{texto}</div>
      <div style={{ marginTop: 18, fontSize: 34, fontWeight: 900, letterSpacing: 2 }}>{autor}</div>
    </div>
  );
};

const Noche: React.FC<{ o: number }> = ({ o }) => <AbsoluteFill style={{ background: `rgba(6,14,40,${0.55 * o})` }} />;

// ---------- escenas ----------

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const cam = P(-2.0, interpolate(f, [0, 114], [51.5, 52]), interpolate(f, [0, 114], [4.4, 4.8]), 960);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={0} />
              <Zona trazo={trazo} cam={cam} capas={[capa(INGLATERRA_P, k(f, 6, 30), L.londres)]} />
              <Rotulo cam={cam} ll={[-1.6, 52.6]} texto="Inglaterra" f={f} inicio={30} tam={60} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Escenario2D>
          <MarFondo y={1560} f={f} />
          {[0, 1, 2, 3].map((i) => (
            <Galeon key={i} x={interpolate(f, [0, 114], [150, 210]) + i * 250} y={1660 + (i % 2) * 70 + sube(f, i * 4) * 0.3} escala={0.42 + (i % 2) * 0.06} f={f + i * 13} />
          ))}
          <MarFrente y={1790} f={f} />
        </Escenario2D>
        <Contador f={f} inicio={2} hasta={130} texto="BARCOS" y={220} tam={104} />
        <Linea f={f} inicio={16} texto="y 30.000 hombres" y={360} tam={62} />
        <Caja f={f} inicio={30} texto="para invadir Inglaterra" y={500} fondo="#c62828" tam={50} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  felipe: ({ f }) => {
    const e = esc.felipe;
    const cam = camino(f, 0, e.dur, P(-4, 44.5, 3.4, 900), P(-3, 47.5, 3.0, 860));
    const fe = e.en("Felipe");
    const is = e.en("Isabel");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={fe} />
              <Ciudad cam={cam} ll={L.madrid} nombre="Madrid" f={f} inicio={fe + 4} lado="der" />
              <Zona trazo={trazo} cam={cam} capas={[capa(INGLATERRA_P, k(f, is - 4, 24), L.londres)]} />
              <Ciudad cam={cam} ll={L.londres} nombre="Londres" f={f} inicio={is} lado="der" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Escenario2D>
          {f >= fe - 8 && <Felipe x={250} y={1905 + sube(f, fe - 8)} escala={0.68} f={f} brazo={interpolate(f, [is - 4, is + 8], [0, -95], clamp)} />}
          {f >= is - 6 && <Isabel x={840} y={1905 + sube(f, is - 6)} escala={0.64} f={f} voltear brazo={interpolate(f, [is + 6, is + 16], [0, -40], clamp)} />}
        </Escenario2D>
        <Caja f={f} inicio={e.en("poderoso")} texto="el rey más poderoso del mundo" y={1150} fondo={NARANJA_CAJA} tam={42} giro={-2} />
        <Anio f={f} inicio={e.en("1588")} texto="1588" y={1440} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  drake: ({ f }) => {
    const e = esc.drake;
    const cam = camino(f, 0, e.dur, P(-3, 47.5, 3.0, 860), P(-7, 45, 2.8, 820));
    const dr = e.en("Drake");
    const sa = e.en("saqueando");
    const disparo = f >= sa - 10 ? (f - (sa - 10)) % 26 : -1;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={0} />
              <Zona trazo={trazo} cam={cam} capas={[capa(INGLATERRA_P)]} />
              <Rotulo cam={cam} ll={[-16, 46]} texto="Océano Atlántico" f={f} inicio={6} tam={56} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Escenario2D>
          <MarFondo y={1440} f={f} />
          <Galeon x={250} y={1560} escala={0.5} f={f} fuego={k(f, sa, 16)} />
          <BarcoIngles x={interpolate(f, [0, e.dur], [700, 600])} y={1570} escala={0.42} f={f} voltear disparo={disparo} />
          <MarFrente y={1640} f={f} />
          {f >= dr - 6 && <Cofre x={620} y={1880} escala={0.62} f={f} abre={k(f, sa, 14)} />}
          {f >= dr - 8 && <Drake x={880} y={1905 + sube(f, dr - 8)} escala={0.62} f={f} voltear brazo={interpolate(f, [dr, dr + 10], [0, -110], clamp)} />}
        </Escenario2D>
        <Titular f={f} inicio={dr} texto="FRANCIS DRAKE" y={980} tam={92} />
        <Caja f={f} inicio={dr + 8} texto="«el Draque» para los españoles" y={1120} tam={42} />
        <Sello f={f} inicio={sa} texto="corsario de la reina" x={540} y={1260} tam={50} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  plan: ({ f }) => {
    const e = esc.plan;
    const cam = camino(f, 0, e.dur, P(-5, 45, 2.9, 900), P(-3, 47.5, 3.0, 860));
    const li = e.en("Lisboa");
    const fl = e.en("Flandes");
    const cr = e.en("cruzar");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy, trazo) => {
            const b = pt(proy, puntoRuta(R_IDA, k(f, li, fl - li + 10)));
            return (
              <>
                <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={0} />
                <Zona trazo={trazo} cam={cam} capas={[capa(INGLATERRA_P)]} />
                <Ciudad cam={cam} ll={L.lisboa} nombre="Lisboa" f={f} inicio={li} lado="izq" />
                <FlechaG cam={cam} ruta={R_IDA} t={k(f, li, fl - li + 10)} />
                {f >= li && <Mini x={b[0]} y={b[1] - 6} s={1.3} f={f} />}
                <Ciudad cam={cam} ll={L.dunkerque} nombre="Flandes" f={f} inicio={fl} lado="der" />
                <FlechaG cam={cam} ruta={R_CRUCE} t={k(f, cr, 20)} color="#ff5a4e" grosor={12} />
              </>
            );
          }}
        </Mapa>
        <Vineta />
        <Escenario2D>
          {f >= fl - 4 &&
            Array.from({ length: 8 }, (_, i) => (
              <SoldadoEsp key={i} x={-60 + i * 100 + (f - fl) * 3} y={1895 - (i % 2) * 18} escala={0.5} f={f + i * 6} paso={0.5} />
            ))}
        </Escenario2D>
        <Sello f={f} inicio={e.en("plan")} texto="el plan" x={540} y={1180} tam={64} giro={-6} color="#2e7d32" />
        <Caja f={f} inicio={fl + 4} texto="el ejército del duque de Parma" y={1400} fondo={NARANJA_CAJA} tam={42} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  canal: ({ f }) => {
    const e = esc.canal;
    const cam = camino(f, 0, e.dur, P(-4.0, 49.8, 6.6, 900), P(-0.8, 50.3, 7.4, 900));
    const t = k(f, 0, e.dur + 30);
    const centro: LonLat = [-5.6 + t * 5.4, 49.5 + t * 0.7];
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy, trazo) => {
            const c = pt(proy, centro);
            const ing = pt(proy, [centro[0] - 1.6, centro[1] + 0.1]);
            return (
              <>
                <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={0} />
                <Zona trazo={trazo} cam={cam} capas={[capa(INGLATERRA_P)]} />
                <Rotulo cam={cam} ll={[-2.6, 49.95]} texto="Canal de la Mancha" f={f} inicio={e.en("Mancha")} tam={52} dy={150} />
                {mediaLuna(c, 21, 120 * k(f, e.en("media") - 10, 20) + 40).map(([x, y], i) => (
                  <Mini key={i} x={x} y={y} s={0.95} f={f + i * 3} />
                ))}
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <Mini key={`i${i}`} x={ing[0] + (i % 3) * 34} y={ing[1] - 50 + Math.floor(i / 3) * 70 + (i % 3) * 20} s={0.8} color="ingles" f={f + i * 5} />
                ))}
              </>
            );
          }}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("julio")} texto="julio de 1588" y={1330} tam={60} />
        <Sello f={f} inicio={e.en("media")} texto="formación en media luna" x={540} y={1480} tam={50} giro={-5} color="#2e7d32" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  ingleses: ({ f }) => {
    const e = esc.ingleses;
    const cam = P(-0.2, 50.5, 7.4, 900);
    const pe = e.en("pequenos");
    const ra = e.en("rapidos");
    const le = e.en("lejos");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={0} />
              <Zona trazo={trazo} cam={cam} capas={[capa(INGLATERRA_P)]} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Escenario2D>
          <MarFondo y={1420} f={f} />
          <Galeon x={290} y={1600} escala={0.8} f={f} balanceo={0.5} />
          {[0, 1, 2].map((i) => {
            const x0 = 700 + i * 140;
            const x = x0 + Math.sin((f + i * 20) / 14) * 40 * k(f, ra, 10) - (1 - k(f, pe - 6 + i * 3, 18)) * -500;
            const d = f >= le - 4 ? (f - (le - 4) + i * 9) % 30 : -1;
            return <BarcoIngles key={i} x={x} y={1560 + i * 40} escala={0.34} f={f + i * 7} voltear disparo={d} />;
          })}
          {/* balas de cañón en vuelo hacia el galeón */}
          {f >= le &&
            [0, 1, 2].map((i) => {
              const q = ((f - le + i * 10) % 30) / 30;
              const x = interpolate(q, [0, 1], [700 + i * 140, 480]);
              const y = 1520 + i * 40 - Math.sin(q * Math.PI) * 120;
              return <circle key={`b${i}`} cx={x} cy={y} r={11} fill="#222" />;
            })}
          <MarFrente y={1700} f={f} />
        </Escenario2D>
        <Caja f={f} inicio={pe} texto="más pequeños" y={930} x={300} tam={50} />
        <Caja f={f} inicio={ra} texto="más rápidos" y={930} x={780} tam={50} fondo="#2563eb" />
        <Sello f={f} inicio={le - 14} texto="disparan desde lejos" x={600} y={1090} tam={52} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  calais: ({ f }) => {
    const e = esc.calais;
    const cam = camino(f, 0, 40, P(-0.2, 50.5, 7.4, 900), P(1.6, 51.0, 9.4, 820));
    const ca = e.en("Calais");
    const ej = e.en("ejercito", 2);
    const no = e.en("no");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy, trazo) => {
            const c = pt(proy, [1.55, 51.12]);
            return (
              <>
                <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={0} />
                <Zona trazo={trazo} cam={cam} capas={[capa(INGLATERRA_P)]} />
                {mediaLuna(c, 21, 120, -1).map(([x, y], i) => (
                  <Mini key={i} x={x} y={y} s={1.0} f={f + i * 3} />
                ))}
                <Ciudad cam={cam} ll={L.calais} nombre="Calais" f={f} inicio={ca} lado="izq" />
                <Ciudad cam={cam} ll={L.dunkerque} nombre="Ejército de Flandes" f={f} inicio={ej} hundida={no} lado="der" tam={30} />
              </>
            );
          }}
        </Mapa>
        <Vineta />
        <Escenario2D>
          {[0, 1, 2, 3, 4].map((i) => (
            <SoldadoEsp key={i} x={90 + i * 95} y={1895 - (i % 2) * 20 + sube(f, ej - 6 + i * 2)} escala={0.5} f={f} paso={0} />
          ))}
          <RelojArena x={820} y={1880} escala={0.85} t={interpolate(f, [ca, e.dur], [0, 1], clamp)} f={f} />
        </Escenario2D>
        <Caja f={f} inicio={ca + 6} texto="esperando al ejército" y={1150} tam={46} />
        <Sello f={f} inicio={no} texto="no estaba listo" x={540} y={1300} tam={62} giro={-7} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  brulotes: ({ f }) => {
    const e = esc.brulotes;
    const cam = P(1.6, 51.0, 9.4, 820);
    const ocho = e.en("8");
    const ll = e.en("llamas");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy, trazo) => {
            const c = pt(proy, [1.55, 51.12]);
            return (
              <>
                <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={0} />
                {mediaLuna(c, 21, 120, -1).map(([x, y], i) => (
                  <Mini key={i} x={x} y={y} s={1.0} f={f + i * 3} />
                ))}
                {f >= ocho &&
                  Array.from({ length: 8 }, (_, i) => {
                    const q = k(f, ocho + i * 2, e.dur - ocho);
                    const a = pt(proy, [0.6 + (i % 4) * 0.12, 50.95 + Math.floor(i / 4) * 0.12 + (i % 4) * 0.05]);
                    return <Mini key={`b${i}`} x={a[0] + (c[0] - 140 - a[0]) * q * 0.8} y={a[1] + (c[1] - 40 + i * 12 - a[1]) * q * 0.8} s={1.1} color="ingles" fuego f={f + i * 4} />;
                  })}
              </>
            );
          }}
        </Mapa>
        <Noche o={k(f, 0, 14)} />
        <Vineta />
        <Escenario2D>
          <circle cx={900} cy={560} r={46} fill="#f6f1d0" opacity={k(f, 4, 20)} />
          <circle cx={882} cy={548} r={46} fill="rgba(6,14,40,0.9)" opacity={k(f, 4, 20)} />
          <MarFondo y={1500} f={f} oscuro />
          {[0, 1, 2].map((i) => (
            <BarcoIngles key={i} x={interpolate(f, [ll - 20 + i * 6, e.dur + 20], [1250 + i * 120, 620 + i * 180], clamp)} y={1640 + i * 50} escala={0.38 + i * 0.04} f={f + i * 9} voltear fuego={k(f, ll - 10, 10)} />
          ))}
          <MarFrente y={1760} f={f} oscuro />
        </Escenario2D>
        {f >= ll - 10 && <AbsoluteFill style={{ background: `radial-gradient(circle at 75% 85%, rgba(255,140,30,${0.25 + Math.sin(f / 3) * 0.05}) 0%, rgba(0,0,0,0) 45%)` }} />}
        <Contador f={f} inicio={ocho} hasta={8} texto="BARCOS" y={1030} tam={104} />
        <Caja f={f} inicio={ll} texto="en llamas" y={1180} fondo="#e65100" tam={58} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  gravelinas: ({ f }) => {
    const e = esc.gravelinas;
    const cam = camino(f, 0, e.dur, P(1.6, 51.0, 9.4, 820), P(2.1, 51.2, 8.4, 820));
    const an = e.en("anclas");
    const hu = e.en("huyeron");
    const gr = e.en("Gravelinas");
    const de = e.en("derrotados");
    const dispersa = k(f, hu - 6, 40);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy, trazo) => {
            const c = pt(proy, [1.55, 51.12]);
            return (
              <>
                <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={0} />
                {mediaLuna(c, 21, 120, -1).map(([x, y], i) => (
                  <Mini key={i} x={x + dispersa * (90 + ((i * 53) % 140))} y={y - dispersa * (20 + ((i * 37) % 120)) + dispersa * ((i % 3) - 1) * 50} s={1.0} f={f + i * 3} angulo={dispersa * ((i % 5) - 2) * 8} />
                ))}
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <Mini key={`i${i}`} x={c[0] - 160 + dispersa * 140 + (i % 3) * 40} y={c[1] - 60 + Math.floor(i / 3) * 90} s={0.9} color="ingles" f={f + i * 5} />
                ))}
                <Ciudad cam={cam} ll={L.gravelinas} nombre="Gravelinas" f={f} inicio={gr} hundida={de} lado="der" />
              </>
            );
          }}
        </Mapa>
        <Vineta />
        <Escenario2D>
          <Ancla x={540} y={1720} escala={0.9} corte={interpolate(f, [an + 4, an + 40], [0, 1], clamp)} />
        </Escenario2D>
        <Caja f={f} inicio={an} texto="cortaron las anclas" y={1100} tam={46} />
        <Sello f={f} inicio={de - 12} texto="derrota en Gravelinas" x={540} y={1240} tam={58} giro={-7} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  vuelta: ({ f }) => {
    const e = esc.vuelta;
    const cam = camino(f, 0, e.dur, P(-1, 53.5, 3.6, 980), P(-4, 55.3, 3.1, 1000));
    const vi = e.en("viento");
    const ca = e.en("canal");
    const es = e.en("Escocia");
    const ir = e.en("Irlanda");
    const t = interpolate(f, [ca + 4, e.dur + 30], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy, trazo) => {
            const b = pt(proy, puntoRuta(R_VUELTA, t));
            const x = pt(proy, [0.2, 50.55]);
            return (
              <>
                <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={0} />
                <Zona trazo={trazo} cam={cam} capas={[capa(INGLATERRA_P)]} />
                {f >= ca && (
                  <g transform={`translate(${x[0]} ${x[1]}) scale(${k(f, ca, 10)})`}>
                    <circle r={40} fill="#c62828" stroke="#fff" strokeWidth={6} />
                    <path d="M -18 -18 L 18 18 M 18 -18 L -18 18" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
                  </g>
                )}
                <FlechaG cam={cam} ruta={R_VUELTA} t={t} />
                {f >= ca && <Mini x={b[0]} y={b[1] - 6} s={1.4} f={f} />}
                <Rotulo cam={cam} ll={[-4.3, 57.2]} texto="Escocia" f={f} inicio={es} tam={58} />
                <Rotulo cam={cam} ll={[-8.0, 53.2]} texto="Irlanda" f={f} inicio={ir - 8} tam={58} />
              </>
            );
          }}
        </Mapa>
        <Vineta />
        {/* el viento del suroeste que cierra el canal */}
        <Escenario2D>
          {f >= vi &&
            [0, 1, 2, 3, 4].map((i) => {
              const q = ((f - vi + i * 8) % 40) / 40;
              const x = -100 + q * 900 + i * 40;
              const y = 1620 - i * 60 - q * 240;
              return (
                <path key={i} d={`M ${x} ${y} q 60 -40 120 -10 t 120 -30`} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={10} strokeLinecap="round" opacity={Math.sin(q * Math.PI) * k(f, vi, 10)} />
              );
            })}
        </Escenario2D>
        <Caja f={f} inicio={vi} texto="viento en contra" y={1480} fondo="#2563eb" tam={50} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  tormentas: ({ f }) => {
    const e = esc.tormentas;
    const cam = camino(f, 0, e.dur, P(-8.5, 55.5, 4.4, 900), P(-8.3, 54.2, 5.6, 860));
    const to = e.en("tormentas");
    const de = e.en("decenas");
    const es = e.en("estrellaron");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(proy, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(INGLATERRA_P)]} />
              <FlechaG cam={cam} ruta={R_VUELTA} t={1} grosor={10} />
              {NAUFRAGIOS.map((ll, i) => {
                const ini = de + i * 3;
                if (f < ini) return null;
                const p = pt(proy, ll);
                return (
                  <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${k(f, ini, 8)})`}>
                    <circle r={22} fill="#c62828" stroke="#fff" strokeWidth={4} />
                    <path d="M -9 -9 L 9 9 M 9 -9 L -9 9" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
                  </g>
                );
              })}
            </>
          )}
        </Mapa>
        <AbsoluteFill style={{ background: `rgba(15,20,30,${0.4 * k(f, 0, 12)})` }} />
        <Vineta />
        <Escenario2D>
          <MarFondo y={1480} f={f} oscuro />
          {/* rocas de la costa */}
          <path d="M 0 1920 L 0 1560 L 60 1500 L 130 1540 L 190 1470 L 250 1560 L 300 1600 L 330 1920 Z" fill="#3d3a36" stroke="#1d1b19" strokeWidth={6} />
          <Galeon x={interpolate(f, [0, es + 10], [700, 470], clamp)} y={1610} escala={0.62} f={f * 1.6} hundir={k(f, es + 6, 40)} />
          <MarFrente y={1700} f={f * 1.5} oscuro alto={40} />
        </Escenario2D>
        <Lluvia f={f} fuerza={k(f, to - 6, 12)} />
        <Relampago f={f} en={[to, es + 4]} />
        <Caja f={f} inicio={de + 6} texto="unos 24 naufragios en Irlanda" y={1180} fondo="#c62828" tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  balance: ({ f }) => {
    const e = esc.balance;
    const cam = P(-3.5, 51.5, 2.5, 860);
    const te = e.en("tercio");
    const mi = e.en("15000");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={0} />
              <Zona trazo={trazo} cam={cam} capas={[capa(INGLATERRA_P)]} />
              <FlechaG cam={cam} ruta={R_IDA} t={1} grosor={10} />
              <FlechaG cam={cam} ruta={R_VUELTA} t={1} grosor={10} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Escenario2D>
          <MarFondo y={1600} f={f} />
          {[0, 1, 2].map((i) => (
            <Galeon key={i} x={210 + i * 330} y={1730} escala={0.4} f={f + i * 11} hundir={i === 2 ? k(f, te + 4, 40) : 0} apagado={i === 2 ? k(f, te, 12) : 0} />
          ))}
          <MarFrente y={1810} f={f} />
        </Escenario2D>
        <Titular f={f} inicio={te} texto="1/3 DE LA FLOTA" y={1000} tam={92} />
        <Linea f={f} inicio={mi - 20} texto="murieron más de" y={1160} tam={50} />
        <Contador f={f} inicio={mi - 16} hasta={15000} texto="HOMBRES" y={1220} tam={96} color="#ff6b5e" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  elementos: ({ f }) => {
    const e = esc.elementos;
    const cam = P(-3.5, interpolate(f, [0, e.dur], [51.5, 50.5]), interpolate(f, [0, e.dur], [2.5, 2.8]), 860);
    const di = e.en("dijo");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={0} />
              <Zona trazo={trazo} cam={cam} capas={[capa(INGLATERRA_P)]} />
            </>
          )}
        </Mapa>
        <AbsoluteFill style={{ background: "rgba(10,14,24,0.4)" }} />
        <Lluvia f={f} fuerza={0.5} />
        <Vineta />
        <Escenario2D>
          <Felipe x={540} y={1905 + sube(f, 0)} escala={0.78} f={f} triste={k(f, di + 10, 20)} />
        </Escenario2D>
        <Cita f={f} inicio={di} texto="«No envié mis naves a luchar contra los elementos»" autor="— FELIPE II (según la leyenda)" y={840} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const cam = P(-3.5, interpolate(f, [0, 140], [49, 51]), 2.7, 1000);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={DOMINIOS} color={ESPANA} f={f} inicio={0} />
              <Zona trazo={trazo} cam={cam} capas={[capa(INGLATERRA_P)]} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Escenario2D>
          <Felipe x={230} y={1905 + sube(f, 4)} escala={0.6} f={f} brazo={-100} />
          <Isabel x={850} y={1905 + sube(f, 10)} escala={0.58} f={f} voltear brazo={-60} />
        </Escenario2D>
        <Linea f={f} inicio={2} texto="¿Perdió por el viento" y={250} tam={58} />
        <Titular f={f} inicio={12} texto={"O POR LOS\nCAÑONES?"} y={330} tam={96} />
        <Caja f={f} inicio={50} texto="Comenta" y={1700} fondo={NARANJA_CAJA} tam={62} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
