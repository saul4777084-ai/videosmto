import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, enRuta, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Cohete, denso, hasta, Lanzadera, Pulso, Trazado } from "../comun/ObjetosEspacio";
import { Barra, Cohetito, Explosion } from "../comun/PiezasCohetes";
import type { Escenario, Ilustracion } from "./escenas";

// ¿Por qué los cohetes despegan desde Florida? Mapa realista (satélite, brillo 1.2, mar 0.35): Florida y Cabo Cañaveral
// con satélite Sentinel-2, el globo con el ecuador y los paralelos, Vandenberg, Kourou y Baikonur.
const BRILLO = 1.2;
const MAR = 0.35;
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";
const VERDE_CAJA = "#2e7d32";
const AZUL_EEUU = "40,110,255";
const AMARILLO = "#ffd54f";

const CABO: LonLat = [-80.6, 28.56]; // Cabo Cañaveral / Centro Espacial Kennedy
const ORLANDO: LonLat = [-81.38, 28.54];
const MIAMI: LonLat = [-80.19, 25.76];
const VANDENBERG: LonLat = [-120.61, 34.73];
const LOS_ANGELES: LonLat = [-118.24, 34.05];
const KOUROU: LonLat = [-52.77, 5.24];
const BAIKONUR: LonLat = [63.31, 45.96];

const G = (lon: number, lat: number, zoom: number, y = 900): CamaraT => ({ lon, lat, zoom, y });
const EEUU = P(-96, 37, 2.4, 860);
const FLORIDA = P(-81.2, 27.8, 9, 900);
const CABO_CAM = P(-80.85, 28.5, 32, 860);
const ATLANTICO = P(-77.0, 28.3, 6.5, 860);
const CALIFORNIA = P(-119.8, 31.0, 5.2, 860);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} mar={MAR} fronteras={0.45} fuentes={["mundo", "america_norte", "sudamerica", "eeuu", "canaveral", "kazajistan", "baikonur"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);
const Sombra = () => <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)" }} />;
const Oscuro: React.FC<{ desde?: number }> = ({ desde = 45 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(rgba(0,0,0,0) ${desde}%, rgba(0,0,0,0.78) ${desde + 22}%)` }} />
);
type Trazo = (o: unknown) => string | null;
const linea = (trazo: Trazo, ruta: LonLat[]) => trazo({ type: "LineString", coordinates: ruta }) ?? "";
const paralelo = (lat: number): LonLat[] => Array.from({ length: 181 }, (_, i) => [-180 + i * 2, lat] as LonLat);

// flechitas que avanzan hacia el este por un paralelo (la rotación de la Tierra)
const Giro: React.FC<{ cam: CamaraT; lat: number; f: number; color: string; vel: number; o: number; paso?: number }> = ({ cam, lat, f, color, vel, o, paso = 24 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {Array.from({ length: Math.round(360 / paso) }, (_, i) => {
        const lon = ((i * paso + f * vel) % 360) - 180;
        const a = aPantallaT(cam, [lon, lat]);
        const b = aPantallaT(cam, [lon + 0.5, lat]);
        if (!a || !b) return null;
        const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
        return <path key={i} d="M -14 -14 L 6 0 L -14 14" transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </g>
  );

// contador grande con unidades
const Cifra: React.FC<{ texto: string; y: number; o: number; tam?: number; color?: string }> = ({ texto, y, o, tam = 120, color = AMARILLO }) =>
  o <= 0 ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: Math.min(1, o * 2), transform: `scale(${0.7 + 0.3 * o})` }}>
      <span style={{ fontFamily: "Georgia, serif", fontWeight: 900, fontSize: tam, color, WebkitTextStroke: "3px #000", textShadow: "0 8px 24px rgba(0,0,0,0.8)" }}>{texto}</span>
    </div>
  );

const kmh = (n: number) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} km/h`;

// 93 estelas de despegue desde la costa, hacia el este (ilustrativas)
const ESTELAS = Array.from({ length: 93 }, (_, i) => ({
  a: random(`ea${i}`),
  dx: 260 + random(`ed${i}`) * 520,
  dy: -620 + random(`ey${i}`) * 420,
  sale: (random(`es${i}`) - 0.5) * 40,
}));
// ruta típica al este, sobre el Atlántico
const RUTA_ESTE: LonLat[] = denso(CABO, [-66, 31.5], 60);
const RUTA_SUR: LonLat[] = [...denso(VANDENBERG, [-121.6, 26], 30), ...denso([-121.6, 26], [-122.6, 15], 30)];

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const fl = e.en("Florida?");
    const cam = camino(f, 0, fl + 6, EEUU, FLORIDA);
    const [cx, cy] = pt(cam, CABO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <g opacity={0.6}>
              <Paises trazo={trazo} nombres={["United States of America"]} color={AZUL_EEUU} f={f} inicio={2} />
            </g>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Pulso x={cx} y={cy} f={f} color="#ffd54f" />
          <Cohete x={cx} y={cy - 70} f={f} t={k(f, fl - 4, 70)} s={1.1} rotulo="USA" />
        </Svg>
        <Titular f={f} inicio={4} texto={"¿POR QUÉ TODOS\nDESPEGAN DE\nFLORIDA?"} y={1180} tam={96} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  historia: ({ f }) => {
    const e = esc.historia;
    const ap = e.en("Apolo");
    const tr = e.en("transbordadores");
    const sx = e.en("SpaceX.");
    const cam = camino(f, 0, 34, FLORIDA, CABO_CAM);
    const [cx, cy] = pt(cam, CABO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={CABO} nombre="Cabo Cañaveral" f={f} inicio={e.en("Cañaveral") - 4} lado="izq" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Cohete x={cx + 60} y={cy - 70} f={f} t={k(f, ap, 55)} s={1.0} rotulo="APOLO" />
          <Lanzadera x={cx + 60} y={cy - 80} f={f} t={k(f, tr, 55)} s={0.9} />
          <Cohete x={cx + 60} y={cy - 70} f={f} t={k(f, sx - 4, 55)} s={1.0} rotulo="SPACEX" />
        </Svg>
        <Caja f={f} inicio={ap - 4} texto="Apolo 11 · 1969" y={1250} fondo={AZUL_CAJA} tam={54} giro={-2} />
        <Caja f={f} inicio={tr - 4} texto="Transbordadores · 1981-2011" y={1400} fondo={ROJO_CAJA} tam={50} giro={1.5} />
        <Caja f={f} inicio={sx - 6} texto="SpaceX · hoy" y={1550} fondo="#263238" tam={54} giro={-1.5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  record: ({ f }) => {
    const e = esc.record;
    const a = e.en("2024");
    const b = e.en("93");
    const cam = camino(f, 0, e.dur, CABO_CAM, P(-80.5, 28.55, 20, 980));
    const [cx, cy] = pt(cam, CABO);
    const n = Math.round(93 * k(f, a, Math.max(10, b - a + 6)));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={CABO} nombre="Cabo Cañaveral" f={f} inicio={-30} lado="izq" tam={30} />}</Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {ESTELAS.slice(0, n).map((s, i) => {
            const x0 = cx + s.sale;
            const d = `M ${x0} ${cy} Q ${x0 + s.dx * 0.15} ${cy + s.dy * 0.7} ${x0 + s.dx} ${cy + s.dy}`;
            return <path key={i} d={d} fill="none" stroke={`rgba(255,${200 + Math.round(s.a * 55)},${120 + Math.round(s.a * 100)},0.55)`} strokeWidth={3} />;
          })}
        </Svg>
        <Anio f={f} inicio={a - 6} texto="2024" y={1200} />
        <Cifra texto={`${n} COHETES`} y={1310} o={k(f, a - 4, 10)} tam={104} />
        <Sello f={f} inicio={e.en("récord.") - 6} texto="Récord" x={540} y={1560} tam={70} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  rotacion: ({ f }) => {
    const e = esc.rotacion;
    const ti = e.en("Tierra");
    const ec = e.en("ecuador,");
    const ra = e.en("rapido");
    const cam = G(interpolate(f, [0, e.dur], [-110, -70], clamp), 18, 1.6, 860);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={linea(trazo as Trazo, hasta(paralelo(0), k(f, ec - 6, 24)))} t={1} color={AMARILLO} ancho={7} brillo />
              <Trazado d={linea(trazo as Trazo, paralelo(50))} t={k(f, ra - 10, 10)} color="#80d8ff" ancho={4} discontinuo />
            </>
          )}
        </Mapa>
        <Vineta />
        <Oscuro desde={50} />
        <Svg>
          <Giro cam={cam} lat={0} f={f} color={AMARILLO} vel={1.6} o={k(f, ti, 12)} />
          <Giro cam={cam} lat={50} f={f} color="#80d8ff" vel={1.0} o={k(f, ra - 8, 12)} paso={36} />
        </Svg>
        <Caja f={f} inicio={e.en("gira,") - 6} texto="La Tierra gira →" y={1260} fondo={AZUL_CAJA} tam={58} giro={-2} />
        <Linea f={f} inicio={ra - 6} texto="Cerca del ecuador, el suelo va más rápido" y={1420} tam={48} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  ecuador: ({ f }) => {
    const e = esc.ecuador;
    const n = e.en("1.670");
    const cam = G(interpolate(f, [0, e.dur], [-75, -58], clamp), 8, 2.1, 860);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={linea(trazo as Trazo, paralelo(0))} t={1} color={AMARILLO} ancho={8} brillo />
              <Rotulo cam={cam} ll={[-50, 1.5]} texto="Ecuador" f={f} inicio={e.en("ecuador") - 4} tam={56} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Oscuro desde={48} />
        <Svg>
          <Giro cam={cam} lat={0} f={f} color={AMARILLO} vel={1.6} o={1} />
        </Svg>
        <Cifra texto={kmh(1670 * k(f, n - 8, 22))} y={1250} o={k(f, n - 8, 10)} tam={124} />
        <Linea f={f} inicio={n + 8} texto="Es la velocidad del suelo en el ecuador" y={1450} tam={46} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  empujon: ({ f }) => {
    const e = esc.empujon;
    const ca = e.en("Cañaveral,");
    const n = e.en("1.470:");
    const em = e.en("empujon");
    const cam = G(interpolate(f, [0, e.dur], [-84, -76], clamp), 22, 2.3, 760);
    const [cx, cy] = pt(cam, CABO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={linea(trazo as Trazo, paralelo(0))} t={1} color={AMARILLO} ancho={6} />
              <Trazado d={linea(trazo as Trazo, hasta(paralelo(28.5), k(f, ca - 4, 24)))} t={1} color="#40c4ff" ancho={6} brillo />
              <Ciudad cam={cam} ll={CABO} nombre="Cabo Cañaveral" nota="28° norte" f={f} inicio={ca - 4} lado="izq" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Oscuro desde={42} />
        <Svg>
          <Giro cam={cam} lat={28.5} f={f} color="#40c4ff" vel={1.4} o={k(f, em - 6, 12)} paso={20} />
          <Cohetito x={cx + 40 + 380 * k(f, em, 40)} y={cy - 30 - 60 * k(f, em, 40)} ang={-12} f={f} s={1.6 * k(f, em - 4, 8)} />
          <Barra y={1240} t={k(f, 2, 16)} ancho={860} color="#fbc02d" etiqueta="Ecuador" valor={kmh(1670)} />
          <Barra y={1400} t={k(f, n - 6, 18)} ancho={(860 * 1470) / 1670} color="#29b6f6" etiqueta="Cabo Cañaveral" valor={kmh(1470 * k(f, n - 6, 18))} />
        </Svg>
        <Caja f={f} inicio={em - 4} texto="¡Empujón gratis hacia el este! →" y={1580} fondo={VERDE_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  este: ({ f }) => {
    const e = esc.este;
    const es = e.en("este…");
    const oc = e.en("oceano");
    const cam = camino(f, 0, e.dur, FLORIDA, ATLANTICO);
    const t = k(f, es - 10, 70);
    const r = enRuta(cam, hasta(RUTA_ESTE, Math.max(0.02, t)), 1);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={linea(trazo as Trazo, hasta(RUTA_ESTE, t))} t={1} color="#ffb74d" ancho={6} brillo />
              <Ciudad cam={cam} ll={CABO} nombre="Cabo Cañaveral" f={f} inicio={-30} lado="izq" tam={30} />
              <Rotulo cam={cam} ll={[-71, 27]} texto="Océano Atlántico" f={f} inicio={oc - 4} tam={62} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>{r && t > 0 && <Cohetito x={r.x} y={r.y} ang={r.ang} f={f} s={1.4} />}</Svg>
        <Caja f={f} inicio={es - 6} texto="Casi todos salen hacia el este →" y={1450} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  restos: ({ f }) => {
    const e = esc.restos;
    const fa = e.en("falla,");
    const et = e.en("etapas,");
    const ma = e.en("mar");
    const ci = e.en("ciudad.");
    const cam = camino(f, 0, e.dur, ATLANTICO, P(-78.6, 28.6, 7.5, 860));
    const sep: LonLat = [-77.2, 29.6];
    const [sx, sy] = pt(cam, sep);
    const [mx, my] = pt(cam, [-76.4, 29.2]);
    const [ex, ey] = pt(cam, [-79.3, 29.0]);
    const cae = k(f, et + 4, 26);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={linea(trazo as Trazo, RUTA_ESTE)} t={1} color="#ffb74d" ancho={6} />
              <Ciudad cam={cam} ll={CABO} nombre="Cabo Cañaveral" f={f} inicio={-30} lado="izq" tam={28} />
              <Ciudad cam={cam} ll={ORLANDO} nombre="Orlando" f={f} inicio={ci - 10} lado="izq" tam={28} salvada={ci - 4} />
              <Ciudad cam={cam} ll={MIAMI} nombre="Miami" f={f} inicio={ci - 6} lado="izq" tam={28} salvada={ci} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Explosion x={ex} y={ey} f={f} inicio={fa - 4} s={0.7} />
          {f >= et - 4 && f < et + 34 && (
            <g transform={`translate(${sx + (mx - sx) * cae} ${sy + (my - sy) * cae}) rotate(${200 * cae})`}>
              <rect x={-10} y={-34} width={20} height={68} rx={4} fill="#eceff1" stroke="#455a64" strokeWidth={3} />
            </g>
          )}
          {f >= et + 30 && <Pulso x={mx} y={my} f={f - et} color="#80d8ff" />}
        </Svg>
        <Caja f={f} inicio={ma - 6} texto="Los restos caen al mar" y={1420} fondo={AZUL_CAJA} tam={54} giro={-2} />
        <Caja f={f} inicio={ci - 6} texto="…y no sobre una ciudad ✓" y={1570} fondo={VERDE_CAJA} tam={50} giro={1.5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  vandenberg: ({ f }) => {
    const e = esc.vandenberg;
    const re = e.en("reves:");
    const oe = e.en("oeste,");
    const va = e.en("Vandenberg");
    const su = e.en("sur.");
    const cam = camino(f, 0, 34, EEUU, CALIFORNIA);
    const t = k(f, va, 60);
    const r = enRuta(cam, hasta(RUTA_SUR, Math.max(0.02, t)), 1);
    const [vx, vy] = pt(cam, VANDENBERG);
    const no = k(f, re - 4, 14) * (1 - k(f, oe + 10, 10));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={linea(trazo as Trazo, hasta(RUTA_SUR, t))} t={1} color="#ffb74d" ancho={6} brillo />
              <Ciudad cam={cam} ll={VANDENBERG} nombre="Vandenberg" f={f} inicio={va - 6} lado="izq" tam={32} />
              <Ciudad cam={cam} ll={LOS_ANGELES} nombre="Los Ángeles" f={f} inicio={re - 2} lado="der" tam={28} />
              <Rotulo cam={cam} ll={[-128.5, 30]} texto="Océano Pacífico" f={f} inicio={oe - 4} tam={56} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {no > 0 && (
            <g opacity={no}>
              <line x1={vx + 20} y1={vy} x2={vx + 330} y2={vy - 40} stroke="#ff5252" strokeWidth={9} strokeDasharray="22 12" />
              <path d={`M ${vx + 300} ${vy - 70} L ${vx + 340} ${vy - 42} L ${vx + 306} ${vy - 6}`} fill="none" stroke="#ff5252" strokeWidth={9} strokeLinecap="round" />
              <text x={vx + 180} y={vy - 70} textAnchor="middle" fontSize={84} fontWeight={900} fill="#ff1744" stroke="#000" strokeWidth={6} style={{ paintOrder: "stroke" }}>
                ✕
              </text>
            </g>
          )}
          {r && t > 0 && <Cohetito x={r.x} y={r.y} ang={r.ang} f={f} s={1.4} />}
        </Svg>
        <Caja f={f} inicio={re - 4} texto="California: al revés" y={1420} fondo={ROJO_CAJA} tam={54} giro={-2} />
        <Caja f={f} inicio={su - 6} texto="Despegan hacia el sur ↓" y={1570} fondo={AZUL_CAJA} tam={52} giro={1.5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  kourou: ({ f }) => {
    const e = esc.kourou;
    const ko = e.en("Kourou,");
    const ci = e.en("5");
    const cam = camino(f, 0, ko + 6, G(-78, 22, 2.0, 860), G(-56, 8, 2.6, 860));
    const [kx, ky] = pt(cam, KOUROU);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={linea(trazo as Trazo, paralelo(0))} t={1} color={AMARILLO} ancho={7} brillo />
              <Ciudad cam={cam} ll={CABO} nombre="Cabo Cañaveral" f={f} inicio={-30} lado="der" tam={26} />
              <Ciudad cam={cam} ll={KOUROU} nombre="Kourou" nota="Guayana Francesa" f={f} inicio={ko - 4} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Oscuro desde={48} />
        <Svg>
          {f >= ci - 6 && (
            <g opacity={k(f, ci - 6, 10)}>
              <line x1={kx} y1={ky} x2={kx} y2={pt(cam, [KOUROU[0], 0])[1]} stroke="#fff" strokeWidth={5} strokeDasharray="10 8" />
            </g>
          )}
        </Svg>
        <Caja f={f} inicio={e.en("Europa") - 4} texto="Europa lanza desde Sudamérica" y={1300} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Cifra texto="5° del ecuador" y={1420} o={k(f, ci - 6, 10)} tam={100} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  baikonur: ({ f }) => {
    const e = esc.baikonur;
    const ba = e.en("Baikonur,");
    const no = e.en("norte,");
    const n = e.en("1.160");
    const cam = camino(f, 0, ba + 14, G(-56, 8, 2.6, 860), G(60, 36, 2.3, 820));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={linea(trazo as Trazo, paralelo(0))} t={1} color={AMARILLO} ancho={6} />
              <Trazado d={linea(trazo as Trazo, hasta(paralelo(46), k(f, no - 6, 24)))} t={1} color="#ff8a80" ancho={6} brillo />
              <Ciudad cam={cam} ll={BAIKONUR} nombre="Baikonur" nota="46° norte · Kazajistán" f={f} inicio={ba - 4} lado="izq" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Oscuro desde={48} />
        <Caja f={f} inicio={e.en("Rusia") - 4} texto="Rusia" y={1260} fondo={ROJO_CAJA} tam={58} giro={-2} />
        <Cifra texto={kmh(1160 * k(f, n - 8, 20))} y={1380} o={k(f, n - 8, 10)} tam={120} color="#ff8a80" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  carga: ({ f }) => {
    const e = esc.carga;
    const ca = e.en("carga");
    const cam = G(interpolate(f, [0, e.dur], [-30, -18], clamp), 28, 1.45, 640);
    const sitios: [LonLat, string][] = [
      [KOUROU, "#69f0ae"],
      [CABO, "#40c4ff"],
      [BAIKONUR, "#ff8a80"],
    ];
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Trazado d={linea(trazo as Trazo, paralelo(0))} t={1} color={AMARILLO} ancho={6} brillo />}
        </Mapa>
        <Vineta />
        <Oscuro desde={40} />
        <Svg>
          {sitios.map(([ll, c], i) => {
            const [x, y] = pt(cam, ll);
            return <Pulso key={i} x={x} y={y} f={f + i * 10} color={c} r={50} />;
          })}
          <Barra y={1290} t={k(f, 4, 16)} ancho={(860 * 1665) / 1670} color="#43a047" etiqueta="Kourou (5°)" valor={kmh(1665)} />
          <Barra y={1440} t={k(f, 10, 16)} ancho={(860 * 1470) / 1670} color="#29b6f6" etiqueta="Cabo Cañaveral (28°)" valor={kmh(1470)} />
          <Barra y={1590} t={k(f, 16, 16)} ancho={(860 * 1160) / 1670} color="#ef5350" etiqueta="Baikonur (46°)" valor={kmh(1160)} />
        </Svg>
        <Titular f={f} inicio={ca - 6} texto={"CERCA DEL ECUADOR\n= MÁS CARGA"} y={1010} tam={70} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, P(-80.85, 28.45, 18, 900), CABO_CAM);
    const [cx, cy] = pt(cam, CABO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={CABO} nombre="Cabo Cañaveral" f={f} inicio={-30} lado="izq" tam={30} />}</Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Cohete x={cx + 50} y={cy - 70} f={f} t={k(f, 4, 80)} s={1.1} rotulo="USA" />
        </Svg>
        <Titular f={f} inicio={4} texto="¿LO SABÍAS?" y={1250} tam={110} />
        <Caja f={f} inicio={e.en("Comenta.") - 6} texto="Comenta 👇" y={1480} fondo={ROJO_CAJA} tam={64} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
