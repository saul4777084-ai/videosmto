import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import { camino, clamp, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Cohete, Fuego, Satelite, Trazado } from "../comun/ObjetosEspacio";
import { Billetes } from "../Grandes/Objetos";
import type { Escenario, Ilustracion } from "./escenas";

// «Por qué los cohetes despegan cerca del ecuador» con el mapa de Napoleón (dibujo, plano). El ecuador en dorado,
// las cuatro bases con su latitud, flechas hacia el este. Objetos solo donde hacen falta (cohetes, satélite, billetes).
const ROJO = "198,40,40";
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";
const ORO = "#f2c230";

const KSC: LonLat = [-80.604, 28.608];
const KURU: LonLat = [-52.768, 5.236];
const BAIKONUR: LonLat = [63.342, 45.92];
const WENCHANG: LonLat = [110.951, 19.614];
const BASES: [LonLat, string, string][] = [
  [KSC, "Florida", "28° N"],
  [KURU, "Kurú", "5° N"],
  [BAIKONUR, "Baikonur", "46° N"],
  [WENCHANG, "Hainan", "20° N"],
];

const MUNDO = P(15, 15, 0.42, 900);
const FLORIDA = P(-80.3, 28.0, 12, 860);
const GUAYANA = P(-52.8, 3.6, 13, 860);
const KAZ = P(63, 40, 1.5, 820);
const HAINAN = P(109.9, 19.3, 28, 860);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="dibujo" fronteras={0.35} fuentes={["mundo", "europa", "asia", "america_norte", "sudamerica", "hainan"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);
type Trazo = Parameters<typeof Paises>[0]["trazo"];
const paralelo = (lat: number, a = -180, b = 180): LonLat[] => Array.from({ length: Math.round((b - a) / 5) + 1 }, (_, i) => [a + i * 5, lat] as LonLat);

// la línea del ecuador, dorada, con su nombre
const LineaEcuador: React.FC<{ cam: CamaraT; trazo: Trazo; f: number; inicio?: number; a?: number; b?: number; nombreEn?: LonLat }> = ({ cam, trazo, f, inicio = 0, a = -180, b = 180, nombreEn }) => (
  <>
    <Trazado d={trazo({ type: "LineString", coordinates: paralelo(0, a, b) }) ?? ""} t={k(f, inicio, 30)} color={ORO} ancho={6} brillo />
    {nombreEn && <Rotulo cam={cam} ll={nombreEn} texto="Ecuador" f={f} inicio={inicio + 10} tam={44} />}
  </>
);

// flechas que avanzan hacia el este por una latitud (la Tierra girando)
const FlechasEste: React.FC<{ cam: CamaraT; lat: number; f: number; inicio: number; color?: string; n?: number; vel?: number; s?: number }> = ({ cam, lat, f, inicio, color = "#fff", n = 7, vel = 1, s = 1 }) => {
  if (f < inicio) return null;
  const o = k(f, inicio, 12);
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const lon = -180 + ((((i / n) * 360 + (f - inicio) * vel * 1.6) % 360) + 360) % 360;
        const p = aPantallaT(cam, [lon, lat]);
        if (!p || p[0] < -40 || p[0] > 1120) return null;
        return <path key={i} d="M -26 -14 L 10 -14 L 10 -26 L 34 0 L 10 26 L 10 14 L -26 14 Z" transform={`translate(${p[0]} ${p[1]}) scale(${s})`} fill={color} stroke="rgba(0,0,0,0.5)" strokeWidth={3} />;
      })}
    </g>
  );
};

// chincheta de base con su latitud
const Base: React.FC<{ cam: CamaraT; ll: LonLat; nombre: string; lat: string; f: number; inicio: number; lado?: "izq" | "der" }> = ({ cam, ll, nombre, lat, f, inicio, lado = "der" }) => (
  <Ciudad cam={cam} ll={ll} nombre={nombre} nota={lat} f={f} inicio={inicio} lado={lado} tam={30} />
);

// cohete que despega y se inclina hacia el este (arco en pantalla)
const Despegue: React.FC<{ x: number; y: number; f: number; inicio: number; dur?: number; largo?: number; s?: number }> = ({ x, y, f, inicio, dur = 60, largo = 520, s = 0.8 }) => {
  if (f < inicio) return null;
  const t = interpolate(f, [inicio, inicio + dur], [0, 1], clamp);
  const pos = (u: number) => [x + largo * u * u, y - largo * 0.9 * u * (1.4 - u * 0.6)] as [number, number];
  const [px, py] = pos(t);
  const [qx, qy] = pos(Math.max(0, t - 0.02));
  const ang = t > 0.02 ? (Math.atan2(py - qy, px - qx) * 180) / Math.PI : -90;
  const d = Array.from({ length: 30 }, (_, i) => pos((i / 29) * t))
    .map(([a, b], i) => `${i ? "L" : "M"} ${a} ${b}`)
    .join(" ");
  return (
    <g>
      <path d={d} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" opacity={0.85} />
      {t < 1 && <Fuego x={px} y={py} ang={ang + 180} s={0.35} f={f} largo={120} />}
      {t < 1 && (
        <g transform={`translate(${px} ${py}) rotate(${ang + 90})`}>
          <Cohete x={0} y={0} f={f} t={0.001} s={s * 0.6} rotulo="" />
        </g>
      )}
    </g>
  );
};

// degradado oscuro abajo: los títulos se leen aunque debajo quede la Antártida blanca
const Pie: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(8,20,45,0) 56%, rgba(8,20,45,0.8) 74%, rgba(8,20,45,0.88) 100%)" }} />;

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const cam = MUNDO;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <LineaEcuador cam={cam} trazo={trazo} f={f} inicio={0} nombreEn={[-5, 0]} />
              {BASES.map(([ll, n, lat], i) => (
                <Base key={n} cam={cam} ll={ll} nombre={n} lat={lat} f={f} inicio={20 + i * 10} lado={i === 2 ? "der" : i === 3 ? "der" : "izq"} />
              ))}
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Titular f={f} inicio={6} texto={"¿POR QUÉ CERCA\nDEL ECUADOR?"} y={1400} tam={100} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  gira: ({ f }) => {
    const e = esc.gira;
    const cam = MUNDO;
    const gi = e.en("gira,");
    const v = e.en("1.670");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <LineaEcuador cam={cam} trazo={trazo} f={f} inicio={0} />
              <FlechasEste cam={cam} lat={0} f={f} inicio={gi - 4} color={ORO} vel={1.2} />
              <FlechasEste cam={cam} lat={45} f={f} inicio={gi + 4} color="#fff" vel={0.85} s={0.75} />
              <FlechasEste cam={cam} lat={-45} f={f} inicio={gi + 4} color="#fff" vel={0.85} s={0.75} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Linea f={f} inicio={gi} texto="La Tierra gira hacia el este" y={1280} tam={54} />
        <Titular f={f} inicio={v - 4} texto="1.670 km/h" y={1410} tam={130} />
        <Caja f={f} inicio={v + 10} texto="en el ecuador" y={1630} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  impulso: ({ f }) => {
    const e = esc.impulso;
    const cam = camino(f, 0, 40, MUNDO, P(-40, 2, 1.2, 860));
    const es = e.en("este");
    const [kx, ky] = pt(cam, KURU);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <LineaEcuador cam={cam} trazo={trazo} f={f} inicio={0} nombreEn={[-30, 0]} />
              <FlechasEste cam={cam} lat={-2.5} f={f} inicio={6} color={ORO} vel={1.2} s={0.8} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Despegue x={kx} y={ky} f={f} inicio={es - 10} dur={70} largo={560} />
        </Svg>
        <Caja f={f} inicio={es - 2} texto="Hacia el este →" y={1300} fondo={AZUL_CAJA} tam={56} giro={-2} />
        <Titular f={f} inicio={e.en("gratis.") - 6} texto="+1.670 km/h GRATIS" y={1450} tam={90} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  florida: ({ f }) => {
    const e = esc.florida;
    const fl = e.en("Florida,");
    const cam = camino(f, 0, fl + 14, P(-95, 34, 1.5, 860), FLORIDA);
    const [x, y] = pt(cam, KSC);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.55}>
                <Paises trazo={trazo} nombres={["United States of America"]} color="37,99,235" f={f} inicio={e.en("Estados") - 6} />
              </g>
              <Base cam={cam} ll={KSC} nombre="Cabo Cañaveral" lat="28,5° N" f={f} inicio={fl - 2} lado="izq" />
              <Rotulo cam={cam} ll={[-78.6, 27.0]} texto="Océano Atlántico" f={f} inicio={e.en("oceano") - 4} tam={44} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Cohete x={x} y={y - 70} f={f} t={k(f, e.en("oceano") - 6, 70)} s={0.9} giro={20} />
        </Svg>
        <Caja f={f} inicio={fl} texto="El sur de EE. UU., mirando al mar" y={1400} fondo={AZUL_CAJA} tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  seguro: ({ f }) => {
    const e = esc.seguro;
    const cam = camino(f, 0, 30, FLORIDA, P(-77.5, 28.3, 7, 860));
    const ma = e.en("mal,");
    const [x, y] = pt(cam, KSC);
    const caen = k(f, ma + 6, 50);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Base cam={cam} ll={KSC} nombre="Cabo Cañaveral" lat="28,5° N" f={f} inicio={0} lado="izq" />
              <Rotulo cam={cam} ll={[-75.5, 26.6]} texto="Océano Atlántico" f={f} inicio={0} tam={44} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Despegue x={x} y={y} f={f} inicio={4} dur={ma + 4} largo={600} s={0.9} />
          {caen > 0 &&
            Array.from({ length: 9 }, (_, i) => {
              const bx = x + 280 + (i % 3) * 70 + i * 6;
              const by = y - 380 + caen * (360 + (i % 4) * 30);
              return <rect key={i} x={bx} y={by} width={14} height={10} fill="#cfd8dc" stroke="#37474f" strokeWidth={2} transform={`rotate(${i * 40 + f * 6} ${bx} ${by})`} opacity={1 - k(f, ma + 60, 10)} />;
            })}
          {caen >= 1 && [0, 1, 2].map((i) => <circle key={i} cx={x + 300 + i * 70} cy={y - 10} r={10 + ((f - ma - 56) % 30) * 1.6} fill="none" stroke="#e3f2fd" strokeWidth={3} opacity={1 - ((f - ma - 56) % 30) / 30} />)}
        </Svg>
        <Caja f={f} inicio={e.en("mar") - 4} texto="Los restos caen al mar" y={1400} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  kuru: ({ f }) => {
    const e = esc.kuru;
    const ku = e.en("Kuru,");
    const cam = camino(f, 0, ku + 16, P(-62, 10, 1.6, 860), GUAYANA);
    const [x, y] = pt(cam, KURU);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <LineaEcuador cam={cam} trazo={trazo} f={f} inicio={e.en("ecuador.") - 8} nombreEn={[-51.6, -0.4]} />
              <Base cam={cam} ll={KURU} nombre="Kurú" lat="5° N" f={f} inicio={ku - 2} lado="izq" />
              <Rotulo cam={cam} ll={[-53.2, 3.8]} texto="Guayana Francesa" f={f} inicio={e.en("Guayana") - 4} tam={42} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Cohete x={x} y={y - 70} f={f} t={k(f, e.en("ecuador.") - 4, 70)} s={0.9} rotulo="ESA" giro={25} />
        </Svg>
        <Caja f={f} inicio={ku} texto="La base de Europa" y={1400} fondo={AZUL_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  combustible: ({ f }) => {
    const e = esc.combustible;
    const cam = GUAYANA;
    const co = e.en("combustible");
    const pe = e.en("pesados.");
    // depósito: con el impulso del ecuador hace falta menos (barra que baja)
    const nivel = 1 - k(f, co - 4, 30) * 0.3;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <LineaEcuador cam={cam} trazo={trazo} f={f} inicio={0} nombreEn={[-51.6, -0.4]} />
              <Base cam={cam} ll={KURU} nombre="Kurú" lat="5° N" f={f} inicio={0} lado="izq" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <g transform="translate(250 900)" opacity={k(f, co - 8, 10)}>
            <rect x={-70} y={-220} width={140} height={440} rx={30} fill="rgba(13,27,42,0.85)" stroke="#fff" strokeWidth={5} />
            <rect x={-54} y={204 - 408 * nivel} width={108} height={408 * nivel} rx={18} fill="#ff7043" />
            <text x={0} y={270} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={34} fill="#fff" stroke="rgba(0,0,0,0.6)" strokeWidth={5} paintOrder="stroke">
              combustible
            </text>
          </g>
          {f >= pe - 8 && <Satelite x={720} y={880 + Math.sin(f / 10) * 8} s={1.1 * k(f, pe - 8, 12)} giro={-8} />}
        </Svg>
        <Caja f={f} inicio={co} texto="Menos combustible" y={1360} fondo={AZUL_CAJA} tam={52} giro={-2} />
        <Caja f={f} inicio={pe - 4} texto="Satélites más pesados" y={1490} fondo="#2e7d32" tam={52} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  baikonur: ({ f }) => {
    const e = esc.baikonur;
    const ba = e.en("Baikonur,");
    const cam = camino(f, 0, ba + 10, MUNDO, KAZ);
    const [x, y] = pt(cam, BAIKONUR);
    const [, ye] = pt(cam, [63.3, 0]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Kazakhstan"]} color="0,150,170" f={f} inicio={e.en("Kazajistan.") - 8} />
              <LineaEcuador cam={cam} trazo={trazo} f={f} inicio={0} />
              <Base cam={cam} ll={BAIKONUR} nombre="Baikonur" lat="46° N" f={f} inicio={ba - 2} lado="der" />
              <Rotulo cam={cam} ll={[68, 49.5]} texto="Kazajistán" f={f} inicio={e.en("Kazajistan.") - 4} tam={46} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          {f >= e.en("lejos") - 4 && ye > y && (
            <g opacity={k(f, e.en("lejos") - 4, 10)}>
              <line x1={x} y1={y + 20} x2={x} y2={Math.min(ye, 1300)} stroke="#fff" strokeWidth={5} strokeDasharray="14 10" />
              <g transform={`translate(${x + 20} ${(y + Math.min(ye, 1300)) / 2})`}>
                <rect x={0} y={-34} width={290} height={66} rx={16} fill="#0d1b2a" stroke={ORO} strokeWidth={4} />
                <text x={145} y={13} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={36} fill="#fff">
                  5.100 km al ecuador
                </text>
              </g>
            </g>
          )}
        </Svg>
        <Caja f={f} inicio={e.en("peor:") - 4} texto="Rusia lo tiene peor" y={1450} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  alquiler: ({ f }) => {
    const e = esc.alquiler;
    const cam = P(60, 50, 1.25, 860);
    const se = e.en("separo");
    const mi = e.en("115");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Russia"]} color={ROJO} f={f} inicio={se - 6} />
              <Paises trazo={trazo} nombres={["Kazakhstan"]} color="0,150,170" f={f} inicio={0} />
              <Base cam={cam} ll={BAIKONUR} nombre="Baikonur" lat="46° N" f={f} inicio={0} lado="der" />
              <Rotulo cam={cam} ll={[90, 63]} texto="Rusia" f={f} inicio={se} tam={52} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Billetes x={540} y={1120} f={f} inicio={mi - 6} texto="115 M $ / año" s={1.25} />
        </Svg>
        <Sello f={f} inicio={e.en("alquila") - 4} texto="En alquiler" x={540} y={1450} tam={70} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  hainan: ({ f }) => {
    const e = esc.hainan;
    const ha = e.en("Hainan,");
    const cam = camino(f, 0, ha + 16, P(105, 25, 1.8, 860), HAINAN);
    const [x, y] = pt(cam, WENCHANG);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.5}>
                <Paises trazo={trazo} nombres={["China"]} color="242,194,48" f={f} inicio={e.en("China,") - 4} />
              </g>
              <Base cam={cam} ll={WENCHANG} nombre="Wenchang" lat="19,6° N" f={f} inicio={ha} lado="izq" />
              <Rotulo cam={cam} ll={[109.7, 18.9]} texto="Isla de Hainan" f={f} inicio={ha - 4} tam={46} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Cohete x={x} y={y - 70} f={f} t={k(f, e.en("tropical.") - 6, 70)} s={0.9} rotulo="CHINA" giro={22} />
        </Svg>
        <Caja f={f} inicio={e.en("moderna") - 4} texto="La base más moderna de China" y={1400} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  este: ({ f }) => {
    const e = esc.este;
    const cam = MUNDO;
    const es = e.en("este.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <LineaEcuador cam={cam} trazo={trazo} f={f} inicio={0} />
              {BASES.map(([ll, n, lat], i) => (
                <Base key={n} cam={cam} ll={ll} nombre={n} lat={lat} f={f} inicio={i * 4} lado="der" />
              ))}
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          {BASES.map(([ll], i) => {
            const [x, y] = pt(cam, ll);
            const s = k(f, es - 16 + i * 4, 14);
            return s > 0 ? <path key={i} d="M 0 -12 L 70 -12 L 70 -28 L 110 0 L 70 28 L 70 12 L 0 12 Z" transform={`translate(${x - 10} ${y - 46}) scale(${s})`} fill={ORO} stroke="#1b2a4a" strokeWidth={4} /> : null;
          })}
        </Svg>
        <Titular f={f} inicio={es - 4} texto={"CASI SIEMPRE\nHACIA EL ESTE"} y={1400} tam={100} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = MUNDO;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <LineaEcuador cam={cam} trazo={trazo} f={f} inicio={0} />
              <FlechasEste cam={cam} lat={0} f={f} inicio={0} color={ORO} vel={1.2} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Titular f={f} inicio={2} texto="EL ECUADOR AYUDA" y={1300} tam={84} />
        <Caja f={f} inicio={e.en("Comenta.") - 8} texto="¿Lo sabías? Comenta" y={1480} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
