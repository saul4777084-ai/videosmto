import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular, SANS } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Avion, denso, Pulso, Trazado } from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// ¿Qué pasaría si Estados Unidos y Cuba se enfrentaran? Mapa realista (satélite, brillo 1.2, mar 0.35):
// el estrecho de Florida, Cuba entera con satélite Sentinel-2 y Estados Unidos en plano (Mercator).
const BRILLO = 1.2;
const MAR = 0.35;
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";
const VERDE_CAJA = "#2e7d32";
const AZUL_EEUU = "40,110,255";
const ROJO_CUBA = "211,47,47";

const KEY_WEST: LonLat = [-81.78, 24.56];
const HABANA: LonLat = [-82.38, 23.13];
const MIAMI: LonLat = [-80.19, 25.76];
const GIRON: LonLat = [-81.03, 22.07]; // Playa Girón, Bahía de Cochinos
const SAN_CRISTOBAL: LonLat = [-83.05, 22.72]; // rampas de misiles R-12 (Pinar del Río)
const WASHINGTON: LonLat = [-77.04, 38.9];
const GUANTANAMO: LonLat = [-75.13, 19.92];
const TURQUINO: LonLat = [-76.84, 19.99];
const MARIEL: LonLat = [-82.75, 23.02];
const SANTIAGO: LonLat = [-75.82, 20.02];

const G = (lon: number, lat: number, zoom: number, y = 900): CamaraT => ({ lon, lat, zoom, y });
const AMERICA = P(-88, 31, 2.3, 820);
const CUBA = P(-79.6, 22.4, 7.2, 860);
const ORIENTE = P(-76.0, 20.1, 16, 820);
const GANCHO = P(-82.3, 23.75, 24, 820);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} mar={MAR} fronteras={0.45} fuentes={["mundo", "america_norte", "eeuu", "cuba"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);
const Sombra = () => <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)" }} />;

// círculo geodésico de radio km alrededor de un punto
const circulo = (c: LonLat, km: number, n = 72): LonLat[] => {
  const R = Math.PI / 180;
  const d = km / 6371;
  const [l1, p1] = [c[0] * R, c[1] * R];
  return Array.from({ length: n + 1 }, (_, i) => {
    const th = (i / n) * 2 * Math.PI;
    const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(th));
    const l2 = l1 + Math.atan2(Math.sin(th) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
    return [l2 / R, p2 / R] as LonLat;
  });
};
const Poligono: React.FC<{ cam: CamaraT; anillo: LonLat[]; color: string; o: number }> = ({ cam, anillo, color, o }) =>
  o <= 0 ? null : (
    <polygon
      points={anillo.map((ll) => pt(cam, ll).join(",")).join(" ")}
      fill={`rgba(${color},${0.22 * o})`}
      stroke={`rgba(${color},${0.95 * o})`}
      strokeWidth={5}
      strokeDasharray="18 12"
    />
  );

// buque de guerra visto de lado (gris)
const Buque: React.FC<{ x: number; y: number; s?: number; f: number; mira?: number }> = ({ x, y, s = 1, f, mira = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(f * 0.15 + x) * 2}) scale(${s * mira} ${s})`} style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.6))" }}>
    <path d="M-46,0 L46,0 L36,14 L-40,14 Z" fill="#78909c" stroke="#263238" strokeWidth={2.5} />
    <rect x={-18} y={-14} width={28} height={14} fill="#90a4ae" stroke="#263238" strokeWidth={2.5} />
    <rect x={-8} y={-26} width={10} height={12} fill="#b0bec5" stroke="#263238" strokeWidth={2} />
    <line x1={20} y1={-6} x2={40} y2={-10} stroke="#263238" strokeWidth={4} />
    <path d="M-50,16 Q0,24 50,16" stroke="rgba(255,255,255,0.7)" strokeWidth={3} fill="none" />
  </g>
);

// portaaviones (cubierta plana con la isla a un lado)
const Portaaviones: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.6))" }}>
    <path d="M-40,0 L44,0 L34,12 L-32,12 Z" fill="#607d8b" stroke="#263238" strokeWidth={2.5} />
    <rect x={-46} y={-6} width={94} height={6} fill="#90a4ae" stroke="#263238" strokeWidth={2} />
    <rect x={14} y={-20} width={12} height={14} fill="#b0bec5" stroke="#263238" strokeWidth={2} />
  </g>
);

// lancha con gente (Bahía de Cochinos y el Mariel)
const Lancha: React.FC<{ x: number; y: number; s?: number; f: number; ang?: number }> = ({ x, y, s = 1, f, ang = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(f * 0.2 + x * 0.1) * 3}) rotate(${ang}) scale(${s})`} style={{ filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.6))" }}>
    <path d="M-26,0 L26,0 L18,10 L-20,10 Z" fill="#eceff1" stroke="#37474f" strokeWidth={2.5} />
    {[-14, -4, 6].map((px) => (
      <circle key={px} cx={px} cy={-5} r={4.5} fill="#ffcc80" stroke="#37474f" strokeWidth={1.5} />
    ))}
    <path d="M-30,12 Q-44,14 -56,10" stroke="rgba(255,255,255,0.75)" strokeWidth={3} fill="none" />
  </g>
);

// misil en vuelo a lo largo de un arco
const Misil: React.FC<{ x: number; y: number; ang: number; s?: number }> = ({ x, y, ang, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`} style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.6))" }}>
    <path d="M-30,-6 L22,-6 L36,0 L22,6 L-30,6 Z" fill="#eceff1" stroke="#263238" strokeWidth={2.5} />
    <path d="M-30,-6 L-40,-14 L-34,0 L-40,14 L-30,6 Z" fill="#c62828" stroke="#263238" strokeWidth={2} />
    <path d="M-40,0 L-62,-5 L-56,0 L-62,5 Z" fill="#ffb300" />
  </g>
);

// barra de comparación horizontal con su cifra
const Barra: React.FC<{ y: number; t: number; ancho: number; color: string; etiqueta: string; valor: string }> = ({ y, t, ancho, color, etiqueta, valor }) =>
  t <= 0 ? null : (
    <g opacity={Math.min(1, t * 3)}>
      <text x={110} y={y - 18} fill="#fff" fontFamily={SANS} fontWeight={800} fontSize={42} style={{ paintOrder: "stroke" }} stroke="#000" strokeWidth={6}>
        {etiqueta}
      </text>
      <rect x={110} y={y} width={860} height={64} rx={14} fill="rgba(0,0,0,0.45)" />
      <rect x={110} y={y} width={Math.max(14, ancho * t)} height={64} rx={14} fill={color} stroke="#fff" strokeWidth={3} />
      <text x={970} y={y - 18} textAnchor="end" fill="#ffd54f" fontFamily={SANS} fontWeight={900} fontSize={48} style={{ paintOrder: "stroke" }} stroke="#000" strokeWidth={6}>
        {valor}
      </text>
    </g>
  );

// milicianos repartidos por la Sierra Maestra (puntos verdes que aparecen)
const MILICIA = Array.from({ length: 120 }, (_, i) => {
  const lon = -77.7 + random(`mx${i}`) * 1.8;
  // la sierra corre pegada a la costa sur: de 20.0 a 20.3 de latitud, algo más al norte hacia el este
  const lat = 20.0 + (lon + 77.55) * 0.05 + random(`my${i}`) * 0.28;
  return { ll: [lon, lat] as LonLat, t: random(`mt${i}`) * 40 };
});
// barcos del Mariel repartidos por la ruta
const FLOTILLA = Array.from({ length: 22 }, (_, i) => ({ off: random(`fo${i}`), dx: (random(`fx${i}`) - 0.5) * 90, v: 0.8 + random(`fv${i}`) * 0.4 }));

const formato = (n: number) => Math.round(n).toLocaleString("es-ES");

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const km = e.en("150");
    const en = e.en("enfrentaran?");
    const cam = camino(f, 0, km + 10, AMERICA, GANCHO);
    const [ax, ay] = pt(cam, KEY_WEST);
    const [bx, by] = pt(cam, HABANA);
    const t = k(f, km - 6, 16);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["United States of America"]} color={AZUL_EEUU} f={f} inicio={2} />
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={6} />
              <Ciudad cam={cam} ll={KEY_WEST} nombre="Cayo Hueso" f={f} inicio={km - 4} lado="der" tam={32} />
              <Ciudad cam={cam} ll={HABANA} nombre="La Habana" f={f} inicio={km} lado="izq" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {t > 0 && <line x1={ax} y1={ay} x2={ax + (bx - ax) * t} y2={ay + (by - ay) * t} stroke="#ffd54f" strokeWidth={7} strokeDasharray="16 10" />}
          {t >= 1 && (
            <text x={(ax + bx) / 2 + 40} y={(ay + by) / 2 + 20} fill="#ffd54f" fontFamily={SANS} fontWeight={900} fontSize={56} style={{ paintOrder: "stroke" }} stroke="#000" strokeWidth={8}>
              150 km
            </text>
          )}
        </Svg>
        <Titular f={f} inicio={4} texto={"EE. UU.\nVS CUBA"} y={1280} tam={120} />
        <Caja f={f} inicio={en - 8} texto="¿Qué pasaría?" y={1600} fondo={ROJO_CAJA} tam={56} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  historia: ({ f }) => {
    const e = esc.historia;
    const cam = camino(f, 0, e.dur, GANCHO, CUBA);
    const pu = e.en("punto.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <g opacity={0.7}>
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={-20} />
            </g>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Anio f={f} inicio={e.en("primera") - 4} texto="1961" y={1250} x={330} />
        <Anio f={f} inicio={e.en("primera") + 6} texto="1962" y={1250} x={750} />
        <Caja f={f} inicio={pu - 8} texto="Ya estuvieron a punto" y={1450} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  cochinos: ({ f }) => {
    const e = esc.cochinos;
    const ba = e.en("Bahia");
    const de = e.en("derrotados");
    const cam = camino(f, 0, ba + 10, CUBA, P(-81.1, 22.2, 42, 760));
    const [gx, gy] = pt(cam, GIRON);
    const llega = k(f, e.en("desembarcaron") - 10, 60);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={GIRON} nombre="Playa Girón" f={f} inicio={ba - 4} lado="der" tam={32} />
              <Rotulo cam={cam} ll={[-81.22, 22.4]} texto="Bahía de Cochinos" f={f} inicio={ba} tam={38} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {llega > 0 &&
            [0, 1, 2, 3, 4].map((i) => (
              <Lancha key={i} x={gx - 150 + i * 70} y={gy + 320 - llega * 280 + (i % 2) * 30} s={1.3} f={f} />
            ))}
          {f >= de && <Pulso x={gx} y={gy} f={f} color="#ff5252" />}
        </Svg>
        <Anio f={f} inicio={0} texto="Abril 1961" y={1250} />
        <Linea f={f} inicio={e.en("1.400") - 4} texto="1.400 exiliados entrenados por la CIA" y={1380} tam={44} />
        <Sello f={f} inicio={de - 4} texto="Derrotados en 3 días" x={540} y={1560} tam={56} giro={-4} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  misiles: ({ f }) => {
    const e = esc.misiles;
    const mi = e.en("misiles");
    const wa = e.en("Washington.");
    const cam = camino(f, 0, mi + 10, P(-81.1, 22.2, 42, 760), P(-81, 30.5, 3.0, 820));
    const radio = k(f, mi - 4, 40);
    const arco = denso(SAN_CRISTOBAL, WASHINGTON, 50);
    const t = interpolate(f, [mi + 10, wa + 4], [0, 1], clamp);
    const i = Math.min(arco.length - 2, Math.floor(t * (arco.length - 1)));
    const [mx, my] = pt(cam, arco[i]);
    const [nx, ny] = pt(cam, arco[i + 1]);
    const ang = (Math.atan2(ny - my, nx - mx) * 180) / Math.PI;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.6}>
                <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={-20} />
              </g>
              <Trazado d={trazo({ type: "LineString", coordinates: arco }) ?? ""} t={t} color="#ff5252" ancho={6} discontinuo />
              <Ciudad cam={cam} ll={SAN_CRISTOBAL} nombre="San Cristóbal" nota="misiles R-12" f={f} inicio={mi - 6} lado="izq" tam={28} />
              <Ciudad cam={cam} ll={WASHINGTON} nombre="Washington" f={f} inicio={wa - 10} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <Svg>
          <Poligono cam={cam} anillo={circulo(SAN_CRISTOBAL, 2000 * radio)} color="255,82,82" o={radio} />
          {t > 0 && t < 1 && <Misil x={mx} y={my} ang={ang} s={1.1} />}
          {t >= 1 && <Pulso x={pt(cam, WASHINGTON)[0]} y={pt(cam, WASHINGTON)[1]} f={f} color="#ff5252" />}
        </Svg>
        <Vineta />
        <Sombra />
        <Caja f={f} inicio={e.en("Sovietica") - 4} texto="Misiles nucleares soviéticos" y={1330} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Linea f={f} inicio={mi + 10} texto="Alcance: unos 2.000 km" y={1460} tam={48} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  crisis: ({ f }) => {
    const e = esc.crisis;
    const cam = camino(f, 0, 40, P(-81, 30.5, 3.0, 820), P(-78.8, 23.2, 5.0, 820));
    const di = e.en("13");
    const nu = e.en("nuclear.");
    const dia = Math.max(1, Math.round(interpolate(f, [di - 4, nu], [1, 13], clamp)));
    const anillo = circulo([-79.3, 22.2], 720, 90);
    const o = k(f, 20, 20);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <g opacity={0.6}>
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={-20} />
            </g>
          )}
        </Mapa>
        <Svg>
          <Poligono cam={cam} anillo={anillo} color="64,196,255" o={o * 0.8} />
          {anillo
            .filter((_, j) => j % 9 === 0)
            .map((ll, j) => {
              const [x, y] = pt(cam, ll);
              return o > 0 && y > 380 ? <Buque key={j} x={x} y={y} s={0.75 * o} f={f} mira={x < 540 ? 1 : -1} /> : null;
            })}
        </Svg>
        <AbsoluteFill style={{ background: "#300", opacity: 0.25 * k(f, nu - 10, 14) }} />
        <Vineta />
        <Sombra />
        <Linea f={f} inicio={20} texto="Bloqueo naval de EE. UU." y={1140} tam={46} />
        <Titular f={f} inicio={di - 6} texto={`DÍA ${dia}`} y={1280} tam={120} />
        <Anio f={f} inicio={e.en("1962,") - 6} texto="Octubre 1962" y={1490} />
        <Caja f={f} inicio={nu - 8} texto="Al borde de la guerra nuclear" y={1650} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  poblacion: ({ f }) => {
    const e = esc.poblacion;
    const cam = camino(f, 0, 40, P(-78.8, 23.2, 5.0, 820), P(-92, 34, 2.4, 700));
    const a = e.en("330");
    const b = e.en("10");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["United States of America"]} color={AZUL_EEUU} f={f} inicio={a - 8} />
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={b - 8} />
            </>
          )}
        </Mapa>
        <Vineta />
        <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 45%, rgba(0,0,0,0.7) 70%)" }} />
        <Svg>
          <Barra y={1280} t={k(f, a - 6, 24)} ancho={860} color="#2164c8" etiqueta="Estados Unidos" valor={`${Math.round(330 * k(f, a - 6, 24))} millones`} />
          <Barra y={1460} t={k(f, b - 6, 18)} ancho={26} color="#d32f2f" etiqueta="Cuba" valor={`${Math.round(10 * k(f, b - 6, 18))} millones`} />
        </Svg>
        <Titular f={f} inicio={6} texto="HABITANTES" y={1100} tam={90} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  fuerzas: ({ f }) => {
    const e = esc.fuerzas;
    const cam = P(-92, 34, 2.4, 700);
    const so = e.en("1,3");
    const pa = e.en("11");
    const cu = e.en("50.000");
    const ni = e.en("ningun");
    const n = Math.round(11 * k(f, pa - 4, 20));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["United States of America"]} color={AZUL_EEUU} f={f} inicio={-30} />
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={-30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 60%)" }} />
        <Svg>
          <Barra y={1020} t={k(f, so - 6, 24)} ancho={860} color="#2164c8" etiqueta="Soldados EE. UU." valor="1.300.000" />
          <Barra y={1180} t={k(f, cu - 6, 18)} ancho={33} color="#d32f2f" etiqueta="Soldados Cuba" valor="50.000" />
          {n > 0 && (
            <text x={110} y={1330} fill="#fff" fontFamily={SANS} fontWeight={800} fontSize={42} style={{ paintOrder: "stroke" }} stroke="#000" strokeWidth={6}>
              Portaaviones EE. UU.: {n}
            </text>
          )}
          {Array.from({ length: n }, (_, j) => (
            <Portaaviones key={j} x={160 + (j % 6) * 150} y={1400 + Math.floor(j / 6) * 70} s={1.25} />
          ))}
          {f >= ni - 6 && (
            <text x={110} y={1600} fill="#fff" fontFamily={SANS} fontWeight={800} fontSize={42} opacity={k(f, ni - 6, 8)} style={{ paintOrder: "stroke" }} stroke="#000" strokeWidth={6}>
              Portaaviones Cuba: <tspan fill="#ff5252">0</tspan>
            </text>
          )}
        </Svg>
        <Creditos />
      </AbsoluteFill>
    );
  },

  guantanamo: ({ f }) => {
    const e = esc.guantanamo;
    const gu = e.en("Guantanamo");
    const cam = camino(f, 0, gu + 10, P(-79.6, 22.4, 7.2, 820), P(-75.15, 20.0, 44, 800));
    const [x, y] = pt(cam, GUANTANAMO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.6 * (1 - k(f, gu - 10, 20))}>
                <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={-30} />
              </g>
              <Ciudad cam={cam} ll={GUANTANAMO} nombre="Base de Guantánamo" nota="EE. UU." f={f} inicio={gu - 4} lado="izq" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {f >= gu && <circle cx={x} cy={y} r={90 + 6 * Math.sin(f * 0.2)} fill="rgba(33,100,200,0.18)" stroke="#40c4ff" strokeWidth={6} strokeDasharray="14 10" />}
          {f >= gu && <Pulso x={x} y={y} f={f} color="#40c4ff" />}
        </Svg>
        <Caja f={f} inicio={e.en("dentro") - 4} texto="EE. UU. ya está dentro" y={1300} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Anio f={f} inicio={e.en("1903.") - 6} texto="Desde 1903" y={1470} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  cielo: ({ f }) => {
    const e = esc.cielo;
    const cam = camino(f, 0, 40, P(-75.15, 20.0, 44, 800), CUBA);
    const ci = e.en("cielo");
    const ma = e.en("mar");
    const anillo = circulo([-79.6, 22.0], 520 - 140 * k(f, ma - 4, 60), 90);
    const om = k(f, ma - 6, 16);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <g opacity={0.6}>
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={-30} />
            </g>
          )}
        </Mapa>
        <Svg>
          {[0, 1, 2, 3].map((i) => {
            const t = k(f, ci - 14 + i * 7, 55);
            return t > 0 && t < 1 ? <Avion key={i} x={-100 + t * 1300} y={560 + i * 110 - t * 160} ang={-8} s={1.0} /> : null;
          })}
          <Poligono cam={cam} anillo={anillo} color="64,196,255" o={om * 0.8} />
          {anillo
            .filter((_, j) => j % 10 === 0)
            .map((ll, j) => {
              const [x, y] = pt(cam, ll);
              return om > 0 && y > 420 ? <Buque key={j} x={x} y={y} s={0.7 * om} f={f} mira={x < 540 ? 1 : -1} /> : null;
            })}
        </Svg>
        <Vineta />
        <Sombra />
        <Linea f={f} inicio={e.en("pocos") - 4} texto="Según los analistas, en pocos días" y={1330} tam={44} />
        <Caja f={f} inicio={ci - 6} texto="Dominio del cielo y del mar" y={1460} fondo={AZUL_CAJA} tam={48} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  guerrilla: ({ f }) => {
    const e = esc.guerrilla;
    const di = e.en("dificil");
    const mi = e.en("milicianos");
    const si = e.en("Sierra");
    const cam = camino(f, 0, di + 20, CUBA, ORIENTE);
    const cam2 = camino(f, si - 20, e.dur, cam, P(-76.75, 20.15, 30, 820));
    return (
      <AbsoluteFill>
        <Mapa camara={cam2} f={f}>
          {() => (
            <>
              <Ciudad cam={cam2} ll={SANTIAGO} nombre="Santiago de Cuba" f={f} inicio={di} lado="der" tam={28} />
              <Ciudad cam={cam2} ll={TURQUINO} nombre="Pico Turquino" f={f} inicio={si} lado="izq" tam={28} />
              <Rotulo cam={cam2} ll={[-76.9, 20.25]} texto="Sierra Maestra" f={f} inicio={si - 2} tam={42} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {MILICIA.map((m, i) => {
            const s = k(f, mi - 10 + m.t, 10);
            const [mx, my] = pt(cam2, m.ll);
            return s > 0 ? <circle key={i} cx={mx} cy={my} r={9 * s} fill="#66bb6a" stroke="#1b5e20" strokeWidth={2.5} /> : null;
          })}
        </Svg>
        <Titular f={f} inicio={e.en("millon") - 6} texto={"1 MILLÓN"} y={1280} tam={120} />
        <Linea f={f} inicio={mi - 4} texto="de milicianos preparados" y={1410} tam={50} />
        <Caja f={f} inicio={e.en("guerrillas,") - 6} texto="Guerra de guerrillas" y={1550} fondo={VERDE_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  mariel: ({ f }) => {
    const e = esc.mariel;
    const ba = e.en("barco");
    const cam = camino(f, 0, 50, P(-76.75, 20.15, 30, 820), P(-81.6, 24.3, 17, 820));
    const ruta = denso(MARIEL, KEY_WEST, 40);
    const t = interpolate(f, [ba - 20, ba + 10], [0, 1], clamp);
    const cuenta = interpolate(f, [e.en("125.000") - 10, e.en("Mariel.")], [0, 125000], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ruta }) ?? ""} t={t} color="#ffd54f" ancho={6} discontinuo />
              <Ciudad cam={cam} ll={MARIEL} nombre="Mariel" f={f} inicio={40} lado="izq" tam={32} />
              <Ciudad cam={cam} ll={KEY_WEST} nombre="Cayo Hueso" f={f} inicio={46} lado="der" tam={30} />
              <Ciudad cam={cam} ll={MIAMI} nombre="Miami" f={f} inicio={e.en("Florida") + 10} lado="der" tam={30} />
              <Rotulo cam={cam} ll={[-81.2, 26.4]} texto="Florida" f={f} inicio={e.en("Florida")} tam={40} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {f >= ba - 10 &&
            FLOTILLA.map((b, i) => {
              const p = (b.off + (f - ba) * 0.006 * b.v) % 1;
              const [x, y] = pt(cam, ruta[Math.round(Math.max(0, p) * (ruta.length - 1))]);
              return y > 400 ? <Lancha key={i} x={x + b.dx} y={y} s={0.75 * k(f, ba - 10 + i, 10)} f={f} /> : null;
            })}
        </Svg>
        <Anio f={f} inicio={e.en("1980,") - 6} texto="1980" y={1280} />
        <Titular f={f} inicio={e.en("125.000") - 8} texto={formato(cuenta)} y={1420} tam={110} />
        <Linea f={f} inicio={e.en("meses,") - 4} texto="cubanos en solo 6 meses" y={1550} tam={48} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  costo: ({ f }) => {
    const e = esc.costo;
    const cam = camino(f, 0, e.dur, P(-81.6, 24.3, 17, 820), P(-80.8, 24.2, 6.0, 820));
    const vi = e.en("vidas");
    const [hx, hy] = pt(cam, HABANA);
    const [mx, my] = pt(cam, MIAMI);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <g opacity={0.55}>
              <Paises trazo={trazo} nombres={["United States of America"]} color={AZUL_EEUU} f={f} inicio={0} />
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={0} />
            </g>
          )}
        </Mapa>
        <AbsoluteFill style={{ background: "#000", opacity: 0.3 * k(f, vi - 10, 20) }} />
        <Vineta />
        <Sombra />
        <Svg>
          {f >= vi - 6 && <Pulso x={hx} y={hy} f={f} color="#ff5252" />}
          {f >= vi - 6 && <Pulso x={mx} y={my} f={f} color="#ff5252" />}
        </Svg>
        <Linea f={f} inicio={e.en("gigantesca,") - 6} texto="Aunque la diferencia es gigantesca…" y={1180} tam={44} />
        <Titular f={f} inicio={vi - 8} texto={"MILES\nDE VIDAS"} y={1350} tam={110} />
        <Caja f={f} inicio={e.en("estrecho.") - 8} texto="A los dos lados del estrecho" y={1620} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = G(interpolate(f, [0, e.dur], [-90, -78], clamp), 28, 2.0, 820);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["United States of America"]} color={AZUL_EEUU} f={f} inicio={-30} />
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={-30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Titular f={f} inicio={2} texto={"¿QUÉ\nPASARÍA?"} y={1300} tam={120} />
        <Caja f={f} inicio={e.en("Comenta.") - 6} texto="Comenta" y={1620} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
