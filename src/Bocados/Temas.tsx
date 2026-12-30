// Decorados, chistes de derrota y textos finales de los episodios 4 (monstruos), 5 (granja) y 6 (fiesta).
import React from "react";
import { random } from "remotion";
import { Campeon, Calabaza, Lavadora, Volcan } from "./Campeones";
import { L, l, Nube } from "./Partes";
import { TINTA } from "./Tinta";

const SUELO = 1424;
type Cielo = { c1: string; c2: string; frame: number };
const Degradado: React.FC<{ c1: string; c2: string }> = ({ c1, c2 }) => (
  <><defs><radialGradient id="cieloT" cx="0.5" cy="0.47" r="0.68"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></radialGradient></defs><rect width={1080} height={1920} fill="url(#cieloT)" /></>
);

export const Murcielago: React.FC<{ s: number; color?: string }> = ({ s, color = "#5a3f94" }) => {
  const ala = Math.sin(s * 0.7);
  return <path d={`M0 -14 L-14 -34 L-18 -8 Q-60 ${-50 * ala - 10} -112 ${-44 * ala} Q-98 ${10 - 20 * ala} -84 ${26 - 26 * ala} Q-66 8 -54 26 Q-40 10 0 34 Q40 10 54 26 Q66 8 84 ${26 - 26 * ala} Q98 ${10 - 20 * ala} 112 ${-44 * ala} Q60 ${-50 * ala - 10} 18 -8 L14 -34 Z`} fill={color} />;
};

const Noche: React.FC<Cielo> = ({ c1, c2, frame }) => (
  <g>
    <Degradado c1={c1} c2={c2} />
    <g fill={TINTA} opacity={0.2}>{[0, 1, 2, 3, 4].map((k) => <g key={k} transform={`translate(${((random(`mu${k}`) * 1300 + frame * (2 + k * 0.6)) % 1300) - 110} ${470 + random(`my${k}`) * 500 + Math.sin(frame * 0.08 + k) * 30}) scale(${0.5 + 0.12 * k})`}><Murcielago s={frame + k * 5} color={TINTA} /></g>)}</g>
    <g stroke="#fff" strokeWidth={5} fill="none" opacity={0.28}>{[0, 18, 38, 60, 90].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0 H330" />)}{[90, 170, 250, 320].map((r) => <path key={r} d={`M${r} 0 Q${r * 0.86} ${r * 0.14} ${r * 0.95} ${r * 0.31} Q${r * 0.76} ${r * 0.36} ${r * 0.79} ${r * 0.62} Q${r * 0.58} ${r * 0.62} ${r * 0.5} ${r * 0.87} Q${r * 0.2} ${r * 0.8} 0 ${r}`} />)}</g>
    <g fill={TINTA} opacity={0.28}>
      <path d={`M0 ${SUELO} V1190 Q160 1120 340 1180 T700 1170 T1080 1130 V${SUELO} Z`} />
      <path d="M100 1200 Q130 1000 90 860 Q60 800 10 780 Q70 780 100 820 Q90 740 130 690 Q120 760 128 830 Q170 780 230 790 Q160 820 140 880 Q170 1010 190 1200 Z" />
      {[[330, 1130, -7], [450, 1140, 5]].map(([x, y, a]) => <path key={x} transform={`translate(${x} ${y}) rotate(${a})`} d="M-42 70 V-20 Q-42 -64 0 -64 Q42 -64 42 -20 V70 Z" />)}
    </g>
    {[0, 1, 2].map((k) => <ellipse key={k} cx={540 + Math.sin(frame * 0.02 + k * 2) * 240} cy={1330 + k * 40} rx={620} ry={52} fill="#fff" opacity={0.1} />)}
  </g>
);

const Granja: React.FC<Cielo> = ({ c1, c2, frame }) => (
  <g>
    <Degradado c1={c1} c2={c2} />
    {[0, 1, 2, 3].map((k) => <g key={k} opacity={0.55} transform={`translate(${((k * 390 + frame * (0.8 + k * 0.25)) % 1500) - 220} ${[520, 720, 90, 900][k]}) scale(${[1, 0.7, 0.8, 0.9][k]})`}><path d="M-110 40 Q-150 0 -100 -24 Q-90 -80 -30 -66 Q20 -110 64 -56 Q130 -56 116 0 Q140 40 90 44 H-90 Z" fill="#fff" /></g>)}
    <g fill={c2} opacity={0.75}><path d={`M0 ${SUELO} V1200 Q200 1060 460 1170 T1080 1100 V${SUELO} Z`} /></g>
    <g opacity={0.55}><path d="M60 1180 V1040 L130 970 L200 1040 V1180 Z" fill="#e0303f" stroke={TINTA} strokeWidth={9} strokeLinejoin="round" /><path d="M40 1050 L130 960 L220 1050" fill="none" stroke="#fff" strokeWidth={15} strokeLinejoin="round" strokeLinecap="round" /><path d="M100 1180 V1090 H160 V1180 M100 1090 L160 1180 M160 1090 L100 1180" fill="none" stroke="#fff" strokeWidth={8} /></g>
    <g stroke={TINTA} strokeWidth={7} strokeLinejoin="round" fill="#fff" opacity={0.6}>{[1270, 1340].map((y) => <rect key={y} x={-20} y={y} width={1120} height={28} />)}{Array.from({ length: 8 }, (_, k) => <path key={k} d={`M${k * 150 + 10} ${SUELO} V1246 L${k * 150 + 32} 1220 L${k * 150 + 54} 1246 V${SUELO} Z`} />)}</g>
  </g>
);

const PAPEL = ["#ff5fa2", "#ffd23f", "#53d8ff", "#7ee04a", "#ff8a1f", "#b07bff"];
const Fiesta: React.FC<Cielo> = ({ c1, c2, frame }) => (
  <g>
    <Degradado c1={c1} c2={c2} />
    <g fill="#fff" opacity={0.12}>{Array.from({ length: 77 }, (_, k) => <circle key={k} cx={(k % 7) * 180 + (Math.floor(k / 7) % 2) * 90 - 40} cy={((Math.floor(k / 7) * 150 + frame * 0.9) % 1650) - 90} r={34} />)}</g>
    <path d="M-20 14 Q270 70 540 40 T1100 14" fill="none" stroke={TINTA} strokeWidth={7} />
    {Array.from({ length: 9 }, (_, k) => {
      const x = 40 + k * 125;
      return <g key={k} transform={`translate(${x} ${34 + Math.sin(k * 0.9) * 10}) rotate(${Math.sin(frame * 0.09 + k * 0.8) * 7})`}><path d="M-52 0 H52 V78 L39 92 L26 78 L13 92 L0 78 L-13 92 L-26 78 L-39 92 L-52 78 Z" fill={PAPEL[k % 6]} stroke={TINTA} strokeWidth={7} strokeLinejoin="round" /><circle cy={40} r={15} fill={c2} /><path d="M-34 20 h16 M18 20 h16 M-34 60 h16 M18 60 h16" stroke={c2} strokeWidth={9} strokeLinecap="round" /></g>;
    })}
    {Array.from({ length: 20 }, (_, i) => {
      const y = (random(`fy${i}`) * 1500 + frame * (1.6 + random(`fv${i}`) * 2)) % 1500;
      return <rect key={i} x={-14} y={-6} width={28} height={13} rx={4} transform={`translate(${random(`fx${i}`) * 1080 + Math.sin(frame * 0.05 + i) * 20} ${y - 40}) rotate(${frame * 3 + i * 50})`} fill={PAPEL[i % 6]} opacity={0.8} />;
    })}
  </g>
);

// ---------- lo que sale volando en cada derrota ----------
type Cosita = { n: number; vx: number[]; vy: number[]; g: number; giro: number; dx?: number; dy?: number; d: (s: number, k: number) => React.ReactNode };
const GAGS: Record<string, Cosita> = {
  zombi: { n: 1, vx: [11], vy: [30], g: 0.95, giro: 13, dx: 40, dy: -330, d: () => <><path d="M30 20 Q80 30 70 70 Q100 90 90 120" stroke="#ff6f8d" strokeWidth={13} fill="none" strokeLinecap="round" /><circle r={52} fill="#fff" {...L} /><path d="M20 34 q14 -10 30 0 M-40 10 q10 14 4 28" stroke="#ff4d5e" strokeWidth={6} fill="none" /><circle cx={-12} cy={-4} r={26} fill="#ffd23f" stroke={TINTA} strokeWidth={6} /><circle cx={-12} cy={-4} r={13} fill={TINTA} /></> },
  momia: { n: 3, vx: [13, 7, 17], vy: [22, 30, 13], g: 0.8, giro: 9, d: (s) => <path d={`M0 0 Q40 ${-60 + Math.sin(s * 0.6) * 20} 90 -10 T190 ${Math.sin(s * 0.5) * 30} L196 34 Q140 60 96 30 T6 38 Z`} fill="#fff9e6" {...L} strokeWidth={9} /> },
  bruja: { n: 3, vx: [12, 6, 17], vy: [16, 23, 9], g: 0, giro: 0, d: (s, k) => <g transform={`scale(${0.7 + 0.2 * k})`}><path d="M-50 60 V-10 Q-50 -70 0 -70 Q50 -70 50 -10 V60 L30 40 L10 62 L-10 40 L-30 62 Z" fill="#d9ffc4" {...L} strokeWidth={9} /><circle cx={-18} cy={-14} r={9} fill={TINTA} /><circle cx={18} cy={-14} r={9} fill={TINTA} /><ellipse cy={16} rx={10} ry={12 + 5 * Math.sin(s * 0.6)} fill={TINTA} /></g> },
  frank: { n: 3, vx: [14, 8, 19], vy: [24, 32, 14], g: 0.95, giro: 21, d: () => <><path d="M-20 0 H60" stroke={TINTA} strokeWidth={42} /><path d="M-20 0 H56" stroke="#cfd8ea" strokeWidth={22} /><path d="M10 -14 l10 28 M28 -14 l10 28" {...l} strokeWidth={5} /><path d="M-60 -34 H-22 V34 H-60 L-74 0 Z" fill="#8fa0c4" {...L} strokeWidth={9} /></> },
  lobo: { n: 4, vx: [13, 7, 18, 3], vy: [22, 30, 12, 24], g: 0.6, giro: 7, d: () => <Nube color="#8a7a70" b={[[0, 0, 26], [30, -10, 20], [-24, 8, 18]]} borde={8} /> },
  gato: { n: 2, vx: [14, 7], vy: [25, 31], g: 0.95, giro: 12, d: () => <><path d="M-60 0 H60 M-30 -26 V26 M0 -32 V32 M30 -26 V26" stroke={TINTA} strokeWidth={26} strokeLinecap="round" /><path d="M-60 0 H60 M-30 -26 V26 M0 -32 V32 M30 -26 V26" stroke="#fff" strokeWidth={11} strokeLinecap="round" /><path d="M-60 -36 Q-116 0 -60 36 Z" fill="#fff" {...L} strokeWidth={8} /><path d="M60 0 L96 -32 V32 Z" fill="#fff" {...L} strokeWidth={8} /><circle cx={-76} cy={-6} r={6} fill={TINTA} /></> },
  conejo: { n: 3, vx: [14, 8, 19], vy: [24, 31, 14], g: 0.95, giro: 15, d: () => <><path d="M40 0 Q80 -30 100 -10 Q80 0 100 14 Q70 24 40 0" fill="#5fc24a" {...L} strokeWidth={8} /><path d="M44 -24 Q-30 -26 -84 0 Q-30 26 44 24 Q56 0 44 -24 Z" fill="#ff8a1f" {...L} strokeWidth={9} /></> },
  cabra: { n: 1, vx: [12], vy: [29], g: 0.95, giro: 15, d: () => <><path d="M-26 -20 Q-20 -46 20 -46 Q60 -46 64 -20 L84 50 H-46 Z" fill="#ffc21f" {...L} /><circle cx={20} cy={62} r={15} fill="#5b6480" {...L} strokeWidth={7} /></> },
  cerdo: { n: 4, vx: [13, 7, 18, 3], vy: [24, 31, 14, 26], g: 0.95, giro: 8, d: () => <Nube color="#8a5630" b={[[0, 0, 28], [30, 10, 18], [-26, -12, 16]]} borde={9} /> },
  toro: { n: 1, vx: [12], vy: [31], g: 0.95, giro: 22, d: () => <><circle r={44} fill="none" stroke={TINTA} strokeWidth={36} strokeDasharray="230 60" strokeLinecap="round" /><circle r={44} fill="none" stroke="#ffd23f" strokeWidth={16} strokeDasharray="230 60" strokeLinecap="round" /></> },
  payaso: { n: 4, vx: [14, 5, 10, 17], vy: [27, 13, 18, 9], g: 0, giro: 0, d: (s, k) => k ? <g transform={`rotate(${Math.sin(s * 0.2 + k) * 10})`}><path d="M0 60 Q-20 110 6 160" {...l} strokeWidth={6} /><ellipse rx={48} ry={58} fill={PAPEL[k + 1]} {...L} /><path d="M-22 -26 q6 -12 18 -14" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" /></g> : <><circle r={56} fill="#e0303f" {...L} /><circle cx={-16} cy={-18} r={13} fill="#fff" opacity={0.85} /></> },
  chef: { n: 3, vx: [14, 8, 19], vy: [24, 32, 14], g: 0.95, giro: 17, d: (_, k) => <><path d="M-90 0 H20" stroke={TINTA} strokeWidth={32} strokeLinecap="round" /><path d="M-90 0 H20" stroke={k % 2 ? "#cfd8ea" : "#c98a4b"} strokeWidth={13} strokeLinecap="round" /><ellipse cx={50} rx={44} ry={32} fill={k % 2 ? "#cfd8ea" : "#c98a4b"} {...L} strokeWidth={9} /></> },
  rey: { n: 1, vx: [17], vy: [15], g: 0.95, giro: 14, dx: 230, dy: -440, d: () => <><path d="M-110 60 L-124 -50 L-60 6 L0 -76 L60 6 L124 -50 L110 60 Z" fill="#ffc92e" {...L} /><path d="M-112 60 H112 V84 H-112 Z" fill="#e09a1f" {...L} strokeWidth={9} />{[-60, 0, 60].map((x, i) => <circle key={x} cx={x} cy={40} r={13} fill={PAPEL[i * 2]} {...L} strokeWidth={6} />)}</> },
  luchador: { n: 4, vx: [13, 7, 18, 3], vy: [23, 30, 13, 25], g: 0.8, giro: 13, d: (_, k) => <path d="M0 -56 L16 -20 L56 -16 L26 10 L36 50 L0 28 L-36 50 L-26 10 L-56 -16 L-16 -20 Z" fill={k % 2 ? "#ffd23f" : "#fff"} {...L} strokeWidth={9} /> },
  vikingo: { n: 2, vx: [14, 8], vy: [26, 33], g: 0.95, giro: 18, d: () => <><path d="M-90 0 H60" stroke={TINTA} strokeWidth={36} strokeLinecap="round" /><path d="M-90 0 H60" stroke="#8a5630" strokeWidth={16} strokeLinecap="round" /><path d="M30 -16 Q20 -70 -6 -86 Q60 -96 92 -60 Q70 -40 70 -16 Z" fill="#cfd8ea" {...L} strokeWidth={9} /></> },
};
export const Gag: React.FC<{ quien: string; s: number; x: number; y: number }> = ({ quien, s, x, y }) => {
  const c = GAGS[quien];
  if (!c || s < 1) return null;
  return (
    <>
      {Array.from({ length: c.n }, (_, k) => {
        const v = s - 1 - k * 1.5;
        return v > 0 && <g key={k} transform={`translate(${x + (c.dx ?? 20) - c.vx[k] * v + (c.g ? 0 : Math.sin(v * 0.3 + k) * 26)} ${y + (c.dy ?? -50) - c.vy[k] * v + c.g * v * v}) rotate(${-c.giro * v}) scale(${Math.min(1, 0.4 + v / 6)})`}>{c.d(s, k)}</g>;
      })}
    </>
  );
};

// ---------- finales ----------
export type Tema = {
  Fondo: React.FC<Cielo>; mesa: string[]; Campeon: Campeon; pantalla: string;
  final: { c1: string; c2: string; entra: "crece" | "gira" | "lava"; l1: string; l2: string; color: string; boton: string; pregunta: string; escala: number; suelta: (k: number, s: number) => React.ReactNode; sube: boolean };
};
export const TEMAS: Record<number, Tema> = {
  4: {
    Fondo: Noche, mesa: ["#6a578f", "#9a86c4", "#4b3a70", "#3b2c5c"], Campeon: Calabaza, pantalla: "¿¿UNA CALABAZA??",
    final: { c1: "#ff9a3b", c2: "#3b1f7a", entra: "crece", l1: "¡QUÉ SUSTO", l2: "DE MUELAS!", color: "#7ee04a", boton: "#7b3ff2", pregunta: "¿QUIÉN DA MÁS MIEDO?", escala: 1.08, sube: false, suelta: (k, s) => (k % 2 ? GAGS.bruja.d(s, 1) : <Murcielago s={s * 2 + k} color="#5a3f94" />) },
  },
  5: {
    Fondo: Granja, mesa: ["#a8dc78", "#d9f7b3", "#6fb84c", "#559a38"], Campeon: Lavadora, pantalla: "MODO: TRITURAR",
    final: { c1: "#c9f1ff", c2: "#3f9fe0", entra: "gira", l1: "¡LOS DEJÓ", l2: "LIMPIECITOS!", color: "#ffd23f", boton: "#ff4d7e", pregunta: "¿QUÉ LAVO AHORA?", escala: 0.94, sube: false, suelta: (k) => (k % 3 ? <circle r={34 + (k % 4) * 9} fill="#fff" fillOpacity={0.65} stroke={TINTA} strokeWidth={8} /> : <><path d="M-30 -60 H20 V10 Q70 14 66 46 Q60 70 10 66 Q-34 60 -32 10 Z" fill={PAPEL[k % 6]} {...L} strokeWidth={9} /><path d="M-32 -40 H20 M-32 -20 H20" stroke="#fff" strokeWidth={9} /></>) },
  },
  6: {
    Fondo: Fiesta, mesa: ["#fff0d6", "#ffffff", "#ffcf9a", "#ff9f7a"], Campeon: Volcan, pantalla: "¡¡1.100 °C!!",
    final: { c1: "#ffd36b", c2: "#d9402f", entra: "lava", l1: "¡QUÉ ERUCTO", l2: "DE LAVA!", color: "#ffd23f", boton: "#2f5fd0", pregunta: "¿QUIÉN SIGUE?", escala: 0.92, sube: true, suelta: (k) => <><circle r={40 + (k % 3) * 10} fill={["#ff5a2b", "#ffa51f", "#ffe06b"][k % 3]} {...L} strokeWidth={9} /><path d="M-18 -14 q6 -14 20 -16" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" /></> },
  },
};
