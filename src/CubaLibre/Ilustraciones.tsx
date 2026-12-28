import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular, SANS } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Avion, denso, Pulso, Trazado } from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// ¿Qué pasaría si Trump «liberara» Cuba? Mapa realista (satélite, brillo 1.2, mar 0.35): Cuba con satélite
// Sentinel-2, el estrecho de Florida, Estados Unidos y el Caribe. Escenario hipotético, tono neutral.
const BRILLO = 1.2;
const MAR = 0.35;
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";
const VERDE_CAJA = "#2e7d32";
const AZUL_EEUU = "40,110,255";
const ROJO_CUBA = "211,47,47";
const VERDE_RD = "67,160,71";

const HABANA: LonLat = [-82.38, 23.13];
const MIAMI: LonLat = [-80.19, 25.76];
const KEY_WEST: LonLat = [-81.78, 24.56];
const WASHINGTON: LonLat = [-77.04, 38.9];
const MANAGUA: LonLat = [-86.27, 12.13];
const FRONTERA: LonLat = [-100.5, 28.7]; // Eagle Pass / Del Río (Texas)
const SANTO_DOMINGO: LonLat = [-69.93, 18.49];
const CIUDADES: LonLat[] = [
  [-83.7, 22.42], // Pinar del Río
  HABANA,
  [-81.58, 23.04], // Matanzas
  [-80.44, 22.15], // Cienfuegos
  [-79.96, 22.41], // Santa Clara
  [-78.76, 21.84], // Ciego de Ávila
  [-77.92, 21.38], // Camagüey
  [-76.95, 20.96], // Las Tunas
  [-76.26, 20.89], // Holguín
  [-76.64, 20.38], // Bayamo
  [-75.82, 20.02], // Santiago de Cuba
  [-75.21, 20.14], // Guantánamo
];

const G = (lon: number, lat: number, zoom: number, y = 900): CamaraT => ({ lon, lat, zoom, y });
const AMERICA = P(-88, 31, 2.3, 820);
const CUBA = P(-79.6, 22.4, 7.2, 860);
const ESTRECHO = P(-81.3, 24.5, 15, 800);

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
      fill={`rgba(${color},${0.16 * o})`}
      stroke={`rgba(${color},${0.95 * o})`}
      strokeWidth={6}
      strokeDasharray="20 12"
    />
  );

// candado: abre = 0 cerrado, 1 abierto (el arco sube y gira)
const Candado: React.FC<{ x: number; y: number; s?: number; abre?: number; o?: number }> = ({ x, y, s = 1, abre = 0, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.65))" }}>
      <g transform={`translate(${36 * abre} ${-34 * abre}) rotate(${-28 * abre} 46 -20)`}>
        <path d="M-46,-20 L-46,-70 A46,46 0 0 1 46,-70 L46,-20" fill="none" stroke="#b0bec5" strokeWidth={20} strokeLinecap="round" />
        <path d="M-46,-20 L-46,-70 A46,46 0 0 1 46,-70 L46,-20" fill="none" stroke="#eceff1" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
      </g>
      <rect x={-78} y={-30} width={156} height={124} rx={18} fill="#ffb300" stroke="#5d4037" strokeWidth={6} />
      <rect x={-64} y={-20} width={128} height={20} rx={8} fill="#ffe082" opacity={0.7} />
      <circle cx={0} cy={22} r={16} fill="#4e342e" />
      <rect x={-6} y={26} width={12} height={34} rx={4} fill="#4e342e" />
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

// casita (propiedades nacionalizadas) con una cruz roja que aparece
const Casa: React.FC<{ x: number; y: number; s: number; tachada: number }> = ({ x, y, s, tachada }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.6))" }}>
      <path d="M-26,-4 L0,-28 L26,-4 Z" fill="#c62828" stroke="#3e2723" strokeWidth={3} />
      <rect x={-20} y={-4} width={40} height={30} fill="#fff8e1" stroke="#3e2723" strokeWidth={3} />
      <rect x={-6} y={8} width={12} height={18} fill="#6d4c41" />
      {tachada > 0 && (
        <g opacity={tachada} stroke="#ff1744" strokeWidth={7} strokeLinecap="round">
          <line x1={-24} y1={-24} x2={24} y2={24} />
          <line x1={24} y1={-24} x2={-24} y2={24} />
        </g>
      )}
    </g>
  );

// puntitos que viajan por una ruta (personas, visitas)
const Viajeros: React.FC<{ cam: CamaraT; ruta: LonLat[]; f: number; inicio: number; n?: number; color: string; vel?: number }> = ({ cam, ruta, f, inicio, n = 16, color, vel = 0.012 }) => {
  if (f < inicio) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const p = (random(`v${i}`) + (f - inicio) * vel) % 1;
        const [x, y] = pt(cam, ruta[Math.round(p * (ruta.length - 1))]);
        return <circle key={i} cx={x + (random(`vx${i}`) - 0.5) * 24} cy={y + (random(`vy${i}`) - 0.5) * 24} r={7 * k(f, inicio + i, 8)} fill={color} stroke="#000" strokeWidth={2} />;
      })}
    </g>
  );
};

// documento de la ley con su lista de condiciones (cada una se marca al decirla)
const Ley: React.FC<{ y: number; f: number; inicio: number; marcas: number[] }> = ({ y, f, inicio, marcas }) => {
  const s = k(f, inicio, 12);
  if (s <= 0) return null;
  const items = ["Gobierno sin los Castro", "Elecciones libres"];
  return (
    <g transform={`translate(540 ${y}) rotate(-2) scale(${0.6 + 0.4 * s})`} opacity={s} style={{ filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.6))" }}>
      <rect x={-380} y={-170} width={760} height={360} rx={14} fill="#fffdf5" stroke="#5d4037" strokeWidth={4} />
      <rect x={-380} y={-170} width={760} height={84} rx={14} fill="#1d4f91" />
      <text x={0} y={-114} textAnchor="middle" fill="#fff" fontFamily={SANS} fontWeight={900} fontSize={44}>
        LEY HELMS-BURTON · 1996
      </text>
      <text x={-330} y={-30} fill="#263238" fontFamily={SANS} fontWeight={800} fontSize={40}>
        Para levantar el embargo:
      </text>
      {items.map((t, i) => {
        const m = k(f, marcas[i], 8);
        return (
          <g key={i} transform={`translate(-330 ${50 + i * 80})`}>
            <rect x={0} y={-36} width={46} height={46} rx={8} fill="#fff" stroke="#263238" strokeWidth={4} />
            {m > 0 && <path d="M8,-14 L20,0 L42,-30" fill="none" stroke="#2e7d32" strokeWidth={9} strokeLinecap="round" strokeDasharray={60} strokeDashoffset={60 * (1 - m)} />}
            <text x={70} y={0} fill="#263238" fontFamily={SANS} fontWeight={700} fontSize={42}>
              {t}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// diana sobre el objetivo
const Diana: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 0 10px rgba(255,23,68,0.8))" }}>
      <circle r={120} fill="rgba(255,23,68,0.12)" stroke="#ff1744" strokeWidth={7} />
      <circle r={66} fill="none" stroke="#ff1744" strokeWidth={6} />
      {[0, 90, 180, 270].map((a) => (
        <line key={a} x1={0} y1={-142} x2={0} y2={-92} stroke="#ff1744" strokeWidth={7} transform={`rotate(${a})`} />
      ))}
    </g>
  );

// explosión: bola de fuego que crece y se apaga
const Explosion: React.FC<{ x: number; y: number; f: number; inicio: number }> = ({ x, y, f, inicio }) => {
  const t = (f - inicio) / 20;
  if (t < 0 || t > 4) return null;
  const fuego = t < 1 ? 1 : Math.max(0, 1 - (t - 1) / 1.2);
  const humo = Math.min(1, t) * Math.max(0, 1 - (t - 2) / 2);
  return (
    <g>
      <circle cx={x} cy={y - 40 * t} r={50 + 50 * t} fill="rgba(55,55,55,0.45)" opacity={humo} />
      <g opacity={fuego}>
        <circle cx={x} cy={y} r={30 + 110 * Math.min(1, t)} fill="rgba(255,87,34,0.4)" />
        <circle cx={x} cy={y} r={16 + 70 * Math.min(1, t)} fill="rgba(255,193,7,0.8)" />
        <circle cx={x} cy={y} r={8 + 30 * Math.min(1, t)} fill="#fff8e1" />
      </g>
    </g>
  );
};

// cita de cada parte, con su color
const Cita: React.FC<{ quien: string; texto: string; color: string; y: number; giro: number; o: number }> = ({ quien, texto, color, y, giro, o }) =>
  o <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: y,
        opacity: Math.min(1, o * 2),
        transform: `rotate(${giro}deg) scale(${0.8 + 0.2 * o})`,
        background: "rgba(8,18,36,0.92)",
        border: `5px solid ${color}`,
        borderRadius: 22,
        padding: "18px 28px",
        boxShadow: "0 14px 30px rgba(0,0,0,0.55)",
      }}
    >
      <div style={{ color, fontFamily: SANS, fontWeight: 900, fontSize: 40, letterSpacing: 2 }}>{quien}</div>
      <div style={{ color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 50, lineHeight: 1.15, marginTop: 8 }}>{texto}</div>
    </div>
  );

const PUERTO = P(-82.345, 23.12, 44, 800);

const formato = (n: number) => Math.round(n).toLocaleString("es-ES");

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cu = e.en("Cuba:");
    const em = e.en("embargo?");
    const cam = camino(f, 0, cu + 10, AMERICA, CUBA);
    const [hx, hy] = pt(cam, [-79.4, 21.9]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["United States of America"]} color={AZUL_EEUU} f={f} inicio={2} />
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={6} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Candado x={hx} y={hy - 150} s={1.1 * k(f, cu - 10, 12)} abre={k(f, em - 4, 14)} />
        </Svg>
        <Titular f={f} inicio={4} texto={"¿Y SI TRUMP\nLIBERARA CUBA?"} y={1280} tam={100} />
        <Caja f={f} inicio={em - 6} texto="¿Fin del embargo?" y={1600} fondo={ROJO_CAJA} tam={54} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  ataque: ({ f }) => {
    const e = esc.ataque;
    const bo = e.en("bombardeo");
    const cam = camino(f, 0, e.en("28") + 10, CUBA, PUERTO);
    const [hx, hy] = pt(cam, [-82.34, 23.132]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={HABANA} nombre="La Habana" f={f} inicio={6} lado="izq" tam={32} />}
        </Mapa>
        <AbsoluteFill style={{ background: "#1a0000", opacity: 0.25 * k(f, bo - 6, 10) }} />
        <Vineta />
        <Sombra />
        <Svg>
          {[0, 1].map((i) => {
            const t = k(f, bo - 18 + i * 5, 30);
            return t > 0 && t < 1 ? <Avion key={i} x={hx - 520 + t * 1200 + i * 60} y={hy - 420 + t * 240 + i * 70} ang={12} s={1.4} /> : null;
          })}
          {[[-70, -20], [60, 10], [-20, 60], [110, -50]].map(([dx, dy], i) => (
            <Explosion key={i} x={hx + dx} y={hy + dy} f={f} inicio={bo - 2 + i * 6} />
          ))}
          <Diana x={hx} y={hy} s={k(f, e.en("Habana.") - 8, 10)} />
        </Svg>
        <Anio f={f} inicio={e.en("28") - 6} texto="28 dic 2026" y={1260} />
        <Titular f={f} inicio={e.en("4") - 6} texto={"4 OBJETIVOS\nMILITARES"} y={1400} tam={96} />
        <Caja f={f} inicio={e.en("Habana.") - 8} texto="Puerto de La Habana" y={1640} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  reacciones: ({ f }) => {
    const e = esc.reacciones;
    const cam = camino(f, e.dur - 40, e.dur, P(-82.35, 23.1, 24, 820), CUBA);
    const [hx, hy] = pt(cam, [-82.34, 23.132]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={HABANA} nombre="La Habana" f={f} inicio={-30} lado="izq" tam={30} />}</Mapa>
        <AbsoluteFill style={{ background: "#000", opacity: 0.3 }} />
        <Vineta />
        <Svg>
          <Pulso x={hx} y={hy} f={f} color="#ff1744" />
        </Svg>
        <Cita quien="TRUMP" texto="«Es la fase uno… Cuba será libre»" color="#40c4ff" y={1020} giro={-2} o={k(f, e.en("Trump") - 4, 12)} />
        <Cita quien="DÍAZ-CANEL" texto="«Completamente injustificado»" color="#ff5252" y={1380} giro={2} o={k(f, e.en("Diaz-Canel") - 4, 12)} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  embargo: ({ f }) => {
    const e = esc.embargo;
    const cam = camino(f, 0, e.dur, CUBA, P(-79.8, 22.6, 6.0, 860));
    const em = e.en("embargo");
    const se = e.en("60");
    const anio = Math.round(interpolate(f, [e.en("1962,") - 4, se + 6], [1962, 2026], clamp));
    const [hx, hy] = pt(cam, [-79.4, 21.9]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <g opacity={0.65}>
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={-30} />
            </g>
          )}
        </Mapa>
        <Svg>
          <Poligono cam={cam} anillo={circulo([-79.6, 21.9], 560)} color="255,82,82" o={k(f, em - 6, 16)} />
          <Candado x={hx} y={hy - 150} s={1.0} />
        </Svg>
        <Vineta />
        <Sombra />
        <Anio f={f} inicio={e.en("1962,") - 6} texto={String(anio)} y={1250} />
        <Titular f={f} inicio={se - 6} texto="+60 AÑOS" y={1420} tam={120} />
        <Caja f={f} inicio={em - 4} texto="Embargo de EE. UU." y={1600} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  onu: ({ f }) => {
    const e = esc.onu;
    const cam = G(interpolate(f, [0, e.dur], [-62, -48], clamp), 30, 1.55, 760);
    const a = e.en("187");
    const b = e.en("2");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={-30} />
              <Paises trazo={trazo} nombres={["United States of America", "Israel"]} color="255,61,0" f={f} inicio={b - 6} />
            </>
          )}
        </Mapa>
        <Vineta />
        <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 68%)" }} />
        <Svg>
          <Barra y={1300} t={k(f, a - 6, 24)} ancho={860} color="#43a047" etiqueta="A favor de levantarlo" valor={String(Math.round(187 * k(f, a - 6, 24)))} />
          <Barra y={1480} t={k(f, b - 6, 14)} ancho={10} color="#e53935" etiqueta="En contra: EE. UU. e Israel" valor="2" />
        </Svg>
        <Titular f={f} inicio={4} texto="ONU · 2024" y={1130} tam={96} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  ley: ({ f }) => {
    const e = esc.ley;
    const cam = camino(f, 0, 40, P(-79.8, 22.6, 6.0, 860), P(-80.5, 33.5, 3.6, 760));
    const le = e.en("1996,");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.45}>
                <Paises trazo={trazo} nombres={["United States of America"]} color={AZUL_EEUU} f={f} inicio={-30} />
              </g>
              <Ciudad cam={cam} ll={WASHINGTON} nombre="Washington" nota="Congreso" f={f} inicio={20} lado="der" tam={34} />
              <Ciudad cam={cam} ll={HABANA} nombre="La Habana" f={f} inicio={10} lado="izq" tam={28} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Ley y={1230} f={f} inicio={le - 6} marcas={[e.en("Castro") - 4, e.en("libres.") - 4]} />
        </Svg>
        <Caja f={f} inicio={e.en("solo:") - 6} texto="Trump no puede quitarlo solo" y={1620} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  apagon: ({ f }) => {
    const e = esc.apagon;
    const cam = camino(f, 0, 40, P(-80.5, 33.5, 3.6, 760), CUBA);
    const lu = e.en("luz.");
    const oscuro = k(f, lu - 14, 16);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => null}</Mapa>
        <AbsoluteFill style={{ background: "#000814", opacity: 0.25 + 0.45 * oscuro }} />
        <Svg>
          {CIUDADES.map((ll, i) => {
            const [x, y] = pt(cam, ll);
            const apaga = k(f, lu - 14 + i * 1.5, 4);
            const o = k(f, 30 + i * 2, 10) * (1 - apaga);
            return o > 0 ? (
              <g key={i} opacity={o}>
                <circle cx={x} cy={y} r={34} fill="rgba(255,213,79,0.25)" />
                <circle cx={x} cy={y} r={12} fill="#ffe082" stroke="#ff8f00" strokeWidth={3} />
              </g>
            ) : null;
          })}
        </Svg>
        <Vineta />
        <Sombra />
        <Caja f={f} inicio={e.en("crisis") - 4} texto="La peor crisis en décadas" y={1250} fondo={ROJO_CAJA} tam={48} giro={-2} />
        <Anio f={f} inicio={e.en("octubre") - 6} texto="Octubre 2024" y={1400} />
        <Titular f={f} inicio={lu - 8} texto="APAGÓN TOTAL" y={1560} tam={100} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  exodo: ({ f }) => {
    const e = esc.exodo;
    const cam = camino(f, 0, 40, CUBA, P(-89, 24, 2.7, 760));
    const me = e.en("medio");
    const ruta1 = denso(HABANA, MIAMI, 30);
    const ruta2 = [...denso(HABANA, MANAGUA, 30), ...denso(MANAGUA, FRONTERA, 50)];
    const t = k(f, 20, 40);
    const cuenta = interpolate(f, [e.en("3") - 4, e.en("millon") + 6], [0, 500000], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ruta1 }) ?? ""} t={t} color="#ffd54f" ancho={5} discontinuo />
              <Trazado d={trazo({ type: "LineString", coordinates: ruta2 }) ?? ""} t={t} color="#ffd54f" ancho={5} discontinuo />
              <Ciudad cam={cam} ll={HABANA} nombre="La Habana" f={f} inicio={10} lado="der" tam={28} />
              <Ciudad cam={cam} ll={MANAGUA} nombre="Nicaragua" f={f} inicio={30} lado="der" tam={28} />
              <Ciudad cam={cam} ll={FRONTERA} nombre="Frontera de EE. UU." f={f} inicio={40} lado="der" tam={28} />
              <Ciudad cam={cam} ll={MIAMI} nombre="Miami" f={f} inicio={36} lado="der" tam={28} />
            </>
          )}
        </Mapa>
        <Svg>
          <Viajeros cam={cam} ruta={ruta1} f={f} inicio={50} n={10} color="#ffd54f" vel={0.01} />
          <Viajeros cam={cam} ruta={ruta2} f={f} inicio={50} n={26} color="#ffd54f" vel={0.005} />
        </Svg>
        <Vineta />
        <Sombra />
        <Titular f={f} inicio={e.en("3") - 6} texto={`+${formato(cuenta)}`} y={1330} tam={110} />
        <Linea f={f} inicio={me - 4} texto="cubanos entraron en EE. UU. en 3 años" y={1470} tam={44} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  vuelos: ({ f }) => {
    const e = esc.vuelos;
    const cam = camino(f, 0, 40, P(-89, 24, 2.7, 760), ESTRECHO);
    const ho = e.en("hora");
    const ruta = denso(MIAMI, HABANA, 40);
    const t = interpolate(f, [e.en("Miami") - 10, ho + 10], [0, 1], clamp);
    const i = Math.min(ruta.length - 2, Math.floor(t * (ruta.length - 1)));
    const [ax, ay] = pt(cam, ruta[i]);
    const [bx, by] = pt(cam, ruta[i + 1]);
    const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ruta }) ?? ""} t={t} color="#fff" ancho={5} discontinuo />
              <Ciudad cam={cam} ll={MIAMI} nombre="Miami" f={f} inicio={e.en("Miami") - 4} lado="der" tam={32} />
              <Ciudad cam={cam} ll={HABANA} nombre="La Habana" f={f} inicio={e.en("Habana") - 4} lado="izq" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>{t > 0 && <Avion x={ax} y={ay} ang={ang} s={1.3} />}</Svg>
        <Titular f={f} inicio={ho - 6} texto="≈ 1 HORA" y={1330} tam={120} />
        <Caja f={f} inicio={ho} texto="de vuelo" y={1490} fondo={AZUL_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  turismo: ({ f }) => {
    const e = esc.turismo;
    const cam = camino(f, 0, 40, ESTRECHO, P(-75.5, 21.5, 4.6, 700));
    const a = e.en("11");
    const b = e.en("2");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Dominican Rep."]} color={VERDE_RD} f={f} inicio={a - 10} />
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={b - 10} />
              <Ciudad cam={cam} ll={SANTO_DOMINGO} nombre="R. Dominicana" f={f} inicio={a - 8} lado="der" tam={28} />
            </>
          )}
        </Mapa>
        <Vineta />
        <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 68%)" }} />
        <Svg>
          <Barra y={1300} t={k(f, a - 6, 24)} ancho={860} color="#43a047" etiqueta="R. Dominicana" valor={`${(11.2 * k(f, a - 6, 24)).toFixed(1).replace(".", ",")} M`} />
          <Barra y={1480} t={k(f, b - 6, 18)} ancho={172} color="#d32f2f" etiqueta="Cuba (el doble de grande)" valor={`${(2.2 * k(f, b - 6, 18)).toFixed(1).replace(".", ",")} M`} />
        </Svg>
        <Titular f={f} inicio={e.en("turismo") - 4} texto="TURISTAS 2024" y={1130} tam={90} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  exiliados: ({ f }) => {
    const e = esc.exiliados;
    const cam = camino(f, 0, 40, P(-75.5, 21.5, 4.6, 700), P(-81.3, 24.4, 11, 800));
    const mi = e.en("millon");
    const ruta = denso(MIAMI, HABANA, 40);
    const [mx, my] = pt(cam, MIAMI);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ruta }) ?? ""} t={k(f, e.en("familias") - 10, 20)} color="#ff80ab" ancho={5} discontinuo />
              <Ciudad cam={cam} ll={MIAMI} nombre="Miami" f={f} inicio={20} lado="der" tam={32} />
              <Ciudad cam={cam} ll={HABANA} nombre="La Habana" f={f} inicio={26} lado="izq" tam={30} />
            </>
          )}
        </Mapa>
        <Svg>
          {f >= mi - 6 && <Pulso x={mx} y={my} f={f} color="#ff80ab" />}
          <Viajeros cam={cam} ruta={ruta} f={f} inicio={e.en("familias") - 4} n={14} color="#ff80ab" vel={0.012} />
        </Svg>
        <Vineta />
        <Sombra />
        <Titular f={f} inicio={mi - 6} texto="+1 MILLÓN" y={1330} tam={120} />
        <Linea f={f} inicio={mi + 4} texto="de cubanos viven en EE. UU." y={1460} tam={48} />
        <Caja f={f} inicio={e.en("volver.") - 8} texto="Invertir, visitar… o volver" y={1600} fondo={VERDE_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  propiedades: ({ f }) => {
    const e = esc.propiedades;
    const cam = camino(f, 0, 50, P(-81.3, 24.4, 11, 800), P(-82.38, 23.1, 40, 760));
    const se = e.en("6.000");
    const na = e.en("nacionalizo");
    const [hx, hy] = pt(cam, HABANA);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={HABANA} nombre="La Habana" f={f} inicio={10} lado="der" tam={32} />}</Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {Array.from({ length: 18 }, (_, i) => {
            const x = hx - 330 + (i % 6) * 132 + (Math.floor(i / 6) % 2) * 60;
            const y = hy + 150 + Math.floor(i / 6) * 110;
            return <Casa key={i} x={x} y={y} s={1.3 * k(f, se - 8 + i * 1.5, 8)} tachada={k(f, na - 4 + i, 6)} />;
          })}
        </Svg>
        <Caja f={f} inicio={e.en("problema:") - 6} texto="Un problema" y={1240} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Titular f={f} inicio={se - 6} texto="CASI 6.000" y={1400} tam={110} />
        <Linea f={f} inicio={e.en("reclamaciones") - 4} texto="reclamaciones por propiedades" y={1530} tam={46} />
        <Sello f={f} inicio={na - 2} texto="Nacionalizadas" x={540} y={1670} tam={44} giro={-4} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  transicion: ({ f }) => {
    const e = esc.transicion;
    const cam = camino(f, 0, 50, P(-82.38, 23.1, 40, 760), CUBA);
    const ine = e.en("inestabilidad.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <g opacity={0.35 + 0.25 * Math.sin(f * 0.25) * k(f, ine - 10, 10)}>
              <Paises trazo={trazo} nombres={["Cuba"]} color="255,160,0" f={f} inicio={20} />
            </g>
          )}
        </Mapa>
        <AbsoluteFill style={{ background: "#000", opacity: 0.25 * k(f, e.en("facil:") - 6, 20) }} />
        <Vineta />
        <Sombra />
        <Titular f={f} inicio={e.en("facil:") - 6} texto={"¿Y LA\nTRANSICIÓN?"} y={1300} tam={110} />
        <Caja f={f} inicio={ine - 8} texto="Años de inestabilidad" y={1600} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  caribe: ({ f }) => {
    const e = esc.caribe;
    const cam = camino(f, 0, e.dur, CUBA, P(-76, 21, 3.4, 800));
    const ci = e.en("150");
    const ca = e.en("Caribe.");
    const [ax, ay] = pt(cam, KEY_WEST);
    const [bx, by] = pt(cam, HABANA);
    const t = k(f, ci - 6, 14);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Cuba"]} color={ROJO_CUBA} f={f} inicio={-30} />
              <Rotulo cam={cam} ll={[-75.5, 15.5]} texto="Mar Caribe" f={f} inicio={ca - 6} tam={44} />
            </>
          )}
        </Mapa>
        <Svg>
          {t > 0 && <line x1={ax} y1={ay} x2={ax + (bx - ax) * t} y2={ay + (by - ay) * t} stroke="#ffd54f" strokeWidth={6} strokeDasharray="12 8" />}
          {t >= 1 && (
            <text x={Math.max(ax, bx) + 20} y={(ay + by) / 2 + 10} fill="#ffd54f" fontFamily={SANS} fontWeight={900} fontSize={44} style={{ paintOrder: "stroke" }} stroke="#000" strokeWidth={7}>
              150 km
            </text>
          )}
          <Poligono cam={cam} anillo={circulo([-77.5, 19.5], 1300 * k(f, ca - 10, 30))} color="255,213,79" o={k(f, ca - 10, 12)} />
        </Svg>
        <Vineta />
        <Sombra />
        <Caja f={f} inicio={ca - 8} texto="Se notaría en todo el Caribe" y={1450} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = G(interpolate(f, [0, e.dur], [-90, -78], clamp), 26, 2.0, 820);
    const [hx, hy] = pt(cam, [-79.4, 21.9]);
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
        <Svg>
          <Candado x={hx} y={hy - 110} s={0.6} abre={0.5 + 0.5 * Math.sin(f * 0.12)} />
        </Svg>
        <Titular f={f} inicio={2} texto={"¿CUBA SIN\nEMBARGO?"} y={1300} tam={120} />
        <Caja f={f} inicio={e.en("Comenta.") - 6} texto="Comenta" y={1620} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
