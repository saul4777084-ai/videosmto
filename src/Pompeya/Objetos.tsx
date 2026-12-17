import React, { useId } from "react";
import { interpolate, spring } from "remotion";
import { SANS, SERIF } from "../comun/PiezasNapoleon";
import { clamp, k } from "../MarcoPolo/Piezas";

// Objetos dibujados (SVG) del vídeo de Pompeya: el Vesubio de perfil con viñedos (y su erupción), la columna
// pliniana, la lluvia de pómez, la nube ardiente, la casa romana que se hunde, los edificios de la ciudad,
// los estratos de ceniza, Plinio el Joven escribiendo y los moldes de yeso.

const limpio = (s: string) => s.replace(/[^a-zA-Z0-9]/g, "");
const azar = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- humo / ceniza: bola de bolas grises que crece ----------
export const Bocanada: React.FC<{ x: number; y: number; r: number; f: number; semilla: number; color?: string; o?: number }> = ({ x, y, r, f, semilla, color = "#5b544e", o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 + semilla;
      const d = r * 0.55;
      const rr = r * (0.55 + azar(semilla * 10 + i) * 0.35) * (1 + Math.sin(f / 9 + i) * 0.04);
      return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.8} r={rr} fill={color} />;
    })}
    <circle cx={x} cy={y} r={r * 0.8} fill={color} />
    <circle cx={x - r * 0.25} cy={y - r * 0.3} r={r * 0.45} fill="rgba(255,255,255,0.10)" />
  </g>
);

// columna pliniana sobre el mapa: tronco que sube y copa "en forma de pino" (así la describió Plinio)
export const Columna: React.FC<{ x: number; y: number; arriba: number; t: number; f: number; ancho?: number }> = ({ x, y, arriba, t, f, ancho = 1 }) => {
  if (t <= 0) return null;
  const subida = Math.min(1, t / 0.7);
  const copa = interpolate(t, [0.55, 1], [0, 1], clamp);
  const yTop = y - (y - arriba) * subida;
  const n = 14;
  return (
    <g style={{ filter: "drop-shadow(0 12px 20px rgba(0,0,0,0.6))" }}>
      {Array.from({ length: n }, (_, i) => {
        const u = i / (n - 1);
        const yy = y - (y - yTop) * u;
        const r = (34 + u * 30) * ancho;
        const tono = 70 + Math.round(u * 40);
        return <Bocanada key={i} x={x + Math.sin(f / 10 + i) * 6} y={yy} r={r} f={f} semilla={i} color={`rgb(${tono},${tono - 6},${tono - 12})`} />;
      })}
      {copa > 0 &&
        Array.from({ length: 9 }, (_, i) => {
          const u = (i - 4) / 4;
          return (
            <Bocanada
              key={`c${i}`}
              x={x + u * 260 * copa * ancho + 40 * copa}
              y={arriba + Math.abs(u) * 40 * copa}
              r={(70 - Math.abs(u) * 22) * ancho * (0.5 + 0.5 * copa)}
              f={f}
              semilla={i + 20}
              color={`rgb(${118 - Math.abs(u) * 12},${110 - Math.abs(u) * 12},${102 - Math.abs(u) * 12})`}
            />
          );
        })}
      {/* fuego en la boca */}
      <ellipse cx={x} cy={y} rx={46 * ancho} ry={22 * ancho} fill="#ff7a1a" opacity={0.85 + Math.sin(f) * 0.1} style={{ filter: "blur(6px)" }} />
    </g>
  );
};

// piedras de pómez cayendo (pantalla completa o dentro de una ventana)
export const LluviaPomez: React.FC<{ f: number; inicio: number; ancho?: number; alto?: number; n?: number; densidad?: number }> = ({ f, inicio, ancho = 1080, alto = 1920, n = 70, densidad = 1 }) => {
  if (f < inicio) return null;
  const vistos = Math.round(n * Math.min(1, (f - inicio) / 20) * densidad);
  return (
    <>
      {Array.from({ length: vistos }, (_, i) => {
        const vel = 9 + azar(i) * 9;
        const x = azar(i + 50) * ancho + Math.sin(i) * 20;
        const y = ((azar(i + 100) * alto + (f - inicio) * vel) % (alto + 40)) - 20;
        const r = 4 + azar(i + 200) * 7;
        return <path key={i} d={`M ${x - r} ${y} L ${x - r * 0.3} ${y - r} L ${x + r} ${y - r * 0.4} L ${x + r * 0.6} ${y + r} Z`} fill={i % 3 ? "#cfc6b4" : "#9d927c"} stroke="#4a4136" strokeWidth={1.5} />;
      })}
    </>
  );
};

// ---------- el Vesubio de perfil: una sola montaña (aún no existía el cono actual), cubierta de viñas ----------
export const VolcanLado: React.FC<{ x: number; y: number; ancho: number; alto: number; f: number; vinas?: number; explota?: number }> = ({ x, y, ancho, alto, f, vinas = 1, explota = 0 }) => {
  const id = limpio(useId());
  const w = ancho / 2;
  const cima = w * 0.16;
  const sacude = explota > 0 && explota < 0.6 ? Math.sin(f * 2.7) * 5 : 0;
  return (
    <g transform={`translate(${x + sacude} ${y})`}>
      <defs>
        <linearGradient id={`v${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#6f5a45" />
          <stop offset="0.35" stopColor="#5f7d3a" />
          <stop offset="1" stopColor="#3f6b2a" />
        </linearGradient>
        <clipPath id={`vc${id}`}>
          <path d={`M ${-w} 0 Q ${-w * 0.5} ${-alto * 0.35} ${-cima} ${-alto} L ${cima} ${-alto} Q ${w * 0.5} ${-alto * 0.35} ${w} 0 Z`} />
        </clipPath>
      </defs>
      <path d={`M ${-w} 0 Q ${-w * 0.5} ${-alto * 0.35} ${-cima} ${-alto} L ${cima} ${-alto} Q ${w * 0.5} ${-alto * 0.35} ${w} 0 Z`} fill={`url(#v${id})`} stroke="#2b3a1a" strokeWidth={4} />
      {/* hileras de viñas */}
      <g clipPath={`url(#vc${id})`} opacity={vinas}>
        {Array.from({ length: 9 }, (_, i) => {
          const yy = -alto * 0.08 - i * alto * 0.08;
          return <line key={i} x1={-w} x2={w} y1={yy} y2={yy} stroke="#2f5a1c" strokeWidth={7} strokeDasharray="10 8" />;
        })}
        {Array.from({ length: 22 }, (_, i) => {
          const u = azar(i + 7);
          const v = azar(i + 77);
          const yy = -alto * (0.1 + v * 0.55);
          const lim = w - (w - cima) * (-yy / alto) - 20;
          const xx = (u * 2 - 1) * lim;
          return (
            <g key={`u${i}`} transform={`translate(${xx} ${yy})`}>
              <circle r={5} cx={-4} fill="#5b2a7a" />
              <circle r={5} cx={4} fill="#6d3490" />
              <circle r={5} cy={7} fill="#4a1f63" />
            </g>
          );
        })}
      </g>
      {/* explosión de la cima */}
      {explota > 0 && (
        <g transform={`translate(0 ${-alto})`}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = -Math.PI / 2 + ((i - 4.5) / 4.5) * 1.1;
            const d = explota * (120 + azar(i) * 160);
            return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d + d * d * 0.0012} r={6 + azar(i + 3) * 8} fill="#ff6a00" stroke="#5a1a00" strokeWidth={2} opacity={1 - explota * 0.6} />;
          })}
          <ellipse cx={0} cy={0} rx={cima * 1.3} ry={26} fill="#ff8a1e" style={{ filter: "blur(5px)" }} />
          <ellipse cx={0} cy={-10} rx={cima} ry={16} fill="#ffe07a" opacity={0.9} />
        </g>
      )}
    </g>
  );
};

// ---------- casa romana de perfil: el tejado cede bajo la pómez ----------
export const CasaRomana: React.FC<{ x: number; y: number; f: number; pomez: number; hundido: number; escala?: number }> = ({ x, y, f, pomez, hundido, escala = 1 }) => {
  const caida = hundido;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      {/* paredes rojo pompeyano con franja ocre */}
      <rect x={-200} y={-190} width={400} height={190} fill="#b2412e" stroke="#3a1a10" strokeWidth={4} />
      <rect x={-200} y={-60} width={400} height={60} fill="#d9a441" stroke="#3a1a10" strokeWidth={4} />
      <rect x={-40} y={-120} width={80} height={120} fill="#3a1a10" />
      {[-140, 100].map((wx) => (
        <rect key={wx} x={wx} y={-160} width={40} height={50} fill="#2a1208" />
      ))}
      {/* tejado de tejas en dos mitades que giran hacia dentro al hundirse */}
      <g transform={`translate(-200 -190) rotate(${caida * 32})`}>
        <path d={`M -16 0 L 200 ${-90 + caida * 30} L 200 ${-70 + caida * 30} L 0 12 Z`} fill="#b8552b" stroke="#4a1d0c" strokeWidth={4} />
        {Array.from({ length: 6 }, (_, i) => (
          <line key={i} x1={i * 34} y1={-i * 15} x2={i * 34} y2={-i * 15 + 14} stroke="#4a1d0c" strokeWidth={2.5} />
        ))}
      </g>
      <g transform={`translate(200 -190) rotate(${-caida * 32})`}>
        <path d={`M 16 0 L -200 ${-90 + caida * 30} L -200 ${-70 + caida * 30} L 0 12 Z`} fill="#a84a24" stroke="#4a1d0c" strokeWidth={4} />
      </g>
      {/* capa de pómez que sube */}
      <rect x={-320} y={-pomez * 150} width={640} height={pomez * 150 + 4} fill="#b9ae98" opacity={0.95} />
      {Array.from({ length: Math.round(pomez * 40) }, (_, i) => (
        <circle key={i} cx={-300 + azar(i) * 600} cy={-azar(i + 9) * pomez * 150} r={3 + azar(i + 3) * 4} fill="#8f846f" />
      ))}
      {/* montón sobre el tejado */}
      {caida < 0.5 && <path d={`M -150 ${-260 + 60} Q 0 ${-290 - pomez * 40} 150 ${-200}`} stroke="#cfc6b4" strokeWidth={14 * pomez} fill="none" opacity={0.9} />}
      {caida > 0 && f % 2 === 0 && <circle cx={0} cy={-150} r={90 * caida} fill="rgba(200,190,170,0.35)" />}
    </g>
  );
};

// ---------- iconos de la ciudad: termas, panadería, teatro, anfiteatro ----------
export const Icono: React.FC<{ tipo: "termas" | "panaderia" | "teatro" | "anfiteatro"; x: number; y: number; s: number; f: number }> = ({ tipo, x, y, s, f }) => {
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-100} y={-100} width={200} height={200} rx={28} fill="#f4ead2" stroke="#7a4a1f" strokeWidth={5} />
      {tipo === "termas" && (
        <>
          <rect x={-70} y={10} width={140} height={40} rx={8} fill="#4fa3d1" stroke="#1d4f6e" strokeWidth={4} />
          <path d="M -80 10 L -80 -30 Q 0 -80 80 -30 L 80 10" fill="none" stroke="#b2412e" strokeWidth={8} />
          {[-30, 0, 30].map((sx, i) => (
            <path key={sx} d={`M ${sx} 0 q -12 -16 0 -30 q 12 -14 0 -30`} stroke="#9aa7b4" strokeWidth={5} fill="none" opacity={0.6 + 0.4 * Math.sin(f / 5 + i)} />
          ))}
        </>
      )}
      {tipo === "panaderia" && (
        <>
          <path d="M -70 50 L -70 0 Q 0 -80 70 0 L 70 50 Z" fill="#c9a27a" stroke="#5a3a1a" strokeWidth={5} />
          <path d="M -30 50 L -30 15 Q 0 -10 30 15 L 30 50 Z" fill="#2a1208" />
          <ellipse cx={0} cy={36} rx={22} ry={10} fill="#ff8a1e" />
          {/* pan redondo en ocho porciones, como los panes carbonizados de Pompeya */}
          <g transform="translate(52 -52)">
            <circle r={26} fill="#c98a3a" stroke="#5a3a1a" strokeWidth={4} />
            {[0, 45, 90, 135].map((a) => (
              <line key={a} x1={-24} x2={24} y1={0} y2={0} stroke="#5a3a1a" strokeWidth={3} transform={`rotate(${a})`} />
            ))}
          </g>
        </>
      )}
      {tipo === "teatro" && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M ${-80 + i * 12} 40 A ${80 - i * 12} ${70 - i * 12} 0 0 1 ${80 - i * 12} 40`} fill="none" stroke={i % 2 ? "#d9c7a0" : "#bfa77a"} strokeWidth={12} />
          ))}
          <rect x={-80} y={40} width={160} height={22} fill="#b2412e" />
          {[-60, -30, 0, 30, 60].map((cx) => (
            <rect key={cx} x={cx - 4} y={46} width={8} height={14} fill="#f4ead2" />
          ))}
        </>
      )}
      {tipo === "anfiteatro" && (
        <>
          <ellipse cx={0} cy={10} rx={82} ry={56} fill="#bfa77a" stroke="#7a5a2a" strokeWidth={5} />
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return <rect key={i} x={Math.cos(a) * 72 - 4} y={10 + Math.sin(a) * 48 - 6} width={8} height={12} fill="#7a5a2a" />;
          })}
          <ellipse cx={0} cy={10} rx={46} ry={28} fill="#e6c98a" stroke="#7a5a2a" strokeWidth={4} />
        </>
      )}
    </g>
  );
};

// ---------- Plinio el Joven: toga blanca con franja púrpura, tablilla de cera y punzón ----------
export const Plinio: React.FC<{ x: number; y: number; f: number; escribe: number; escala?: number; mira?: number }> = ({ x, y, f, escribe, escala = 1, mira = 1 }) => {
  const mano = f >= escribe ? Math.sin(f * 0.9) * 6 : 0;
  const parpadeo = f % 90 < 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala * mira} ${escala})`} style={{ filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.6))" }}>
      {/* piernas y sandalias */}
      <rect x={-34} y={150} width={24} height={70} fill="#e2b48f" />
      <rect x={10} y={150} width={24} height={70} fill="#e2b48f" />
      <rect x={-40} y={214} width={34} height={12} rx={5} fill="#6b3a1a" />
      <rect x={6} y={214} width={34} height={12} rx={5} fill="#6b3a1a" />
      {/* túnica y toga */}
      <path d="M -70 160 L -58 10 Q 0 -20 58 10 L 70 160 Z" fill="#f3efe6" stroke="#8b8172" strokeWidth={4} />
      <path d="M -58 12 Q 0 40 50 160" stroke="#6a2a8a" strokeWidth={12} fill="none" />
      <path d="M -40 40 Q 0 70 30 150" stroke="#d6cfc0" strokeWidth={5} fill="none" />
      {/* cabeza: pelo corto rizado, joven (tenía 17 años) */}
      <rect x={-10} y={-18} width={20} height={22} fill="#e2b48f" />
      <circle cx={0} cy={-52} r={38} fill="#eec19b" stroke="#8a5a3a" strokeWidth={3} />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={-32 + i * 8} cy={-84 + Math.abs(i - 4) * 3} r={11} fill="#3b2414" />
      ))}
      <circle cx={-34} cy={-66} r={10} fill="#3b2414" />
      {parpadeo ? <line x1={8} x2={20} y1={-54} y2={-54} stroke="#2a1a0a" strokeWidth={3} /> : <circle cx={14} cy={-54} r={4.5} fill="#2a1a0a" />}
      <path d="M 26 -48 L 36 -40 L 26 -38" fill="#eec19b" stroke="#8a5a3a" strokeWidth={2.5} />
      <path d="M 10 -28 q 8 4 16 0" stroke="#7a3a2a" strokeWidth={3} fill="none" />
      {/* tablilla de cera y punzón */}
      <g transform="translate(40 70) rotate(-18)">
        <rect x={-10} y={-50} width={90} height={110} rx={6} fill="#8a5a2b" stroke="#3b2210" strokeWidth={4} />
        <rect x={0} y={-40} width={70} height={90} fill="#c9a96a" />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={8} x2={8 + Math.min(54, Math.max(0, (f - escribe - i * 10) * 3))} y1={-28 + i * 16} y2={-28 + i * 16} stroke="#5a3a1a" strokeWidth={3} />
        ))}
      </g>
      <g transform={`translate(${70 + mano} ${30 + mano * 0.5}) rotate(30)`}>
        <circle r={14} fill="#eec19b" stroke="#8a5a3a" strokeWidth={3} />
        <line x1={0} y1={0} x2={-6} y2={46} stroke="#d8b25a" strokeWidth={5} strokeLinecap="round" />
      </g>
      <path d="M -50 30 Q -70 70 -40 100" stroke="#f3efe6" strokeWidth={26} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------- estratos de ceniza: Pompeya (6 m) y Herculano (20 m) a la misma escala ----------
export const Estratos: React.FC<{ x: number; y: number; f: number; inicio: number; metros: number; nombre: string; escala: number; color: string }> = ({ x, y, f, inicio, metros, nombre, escala, color }) => {
  if (f < inicio) return null;
  const t = k(f, inicio, 40);
  const h = metros * escala * t;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-110} y={-h} width={220} height={h} fill={color} stroke="#2a2420" strokeWidth={4} />
      {Array.from({ length: Math.max(1, Math.round(metros / 2)) }, (_, i) => (
        <line key={i} x1={-110} x2={110} y1={-((i + 1) * h) / Math.max(1, Math.round(metros / 2))} y2={-((i + 1) * h) / Math.max(1, Math.round(metros / 2))} stroke="rgba(0,0,0,0.25)" strokeWidth={3} />
      ))}
      {/* persona de 1,70 m a escala */}
      <g transform={`translate(150 0) scale(${(1.7 * escala) / 64})`}>
        <circle cx={0} cy={-56} r={9} fill="#fff" />
        <path d="M -12 0 L -12 -42 Q -12 -46 -6 -46 L 6 -46 Q 12 -46 12 -42 L 12 0 Z" fill="#fff" />
      </g>
      <text x={0} y={-h - 26} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={64} fill="#fff" stroke="#000" strokeWidth={9} paintOrder="stroke">
        {Math.round(metros * t)} m
      </text>
      <text x={0} y={58} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={44} fill="#f2c230" stroke="#000" strokeWidth={7} paintOrder="stroke">
        {nombre.toUpperCase()}
      </text>
    </g>
  );
};

// ---------- molde de yeso: hueco en la ceniza que se rellena ----------
// cuerpo de lado, encogido, con las rodillas dobladas y los brazos sobre la cara (la postura de muchos moldes)
const CUERPO: { d: string; w: number }[] = [
  { d: "M 60 -14 L -50 6", w: 56 }, // tronco
  { d: "M -50 6 L 0 46 L -74 62", w: 34 }, // pierna doblada
  { d: "M -44 0 L -10 30 L -96 42", w: 30 }, // la otra pierna
  { d: "M 52 -20 L 70 22 L 104 -4", w: 22 }, // brazo hacia la cara
];
const Figura: React.FC<{ color: string; extra?: number }> = ({ color, extra = 0 }) => (
  <>
    {CUERPO.map((p, i) => (
      <path key={i} d={p.d} stroke={color} strokeWidth={p.w + extra} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    ))}
    <circle cx={104} cy={-34} r={26 + extra / 2} fill={color} />
  </>
);
export const Molde: React.FC<{ x: number; y: number; relleno: number; escala?: number; giro?: number }> = ({ x, y, relleno, escala = 1, giro = 0 }) => {
  const id = limpio(useId());
  return (
    <g transform={`translate(${x} ${y}) scale(${escala}) rotate(${giro})`}>
      <defs>
        <mask id={`m${id}`}>
          <Figura color="#fff" />
        </mask>
      </defs>
      {/* el hueco que dejó el cuerpo en la ceniza endurecida */}
      <Figura color="#2a1d14" extra={10} />
      <Figura color="#120c08" />
      {/* el yeso sube desde abajo */}
      <g mask={`url(#m${id})`}>
        <rect x={-160} y={90 - 190 * relleno} width={320} height={200} fill="#ece6da" />
      </g>
      {relleno >= 1 && (
        <g stroke="#b5aa98" strokeWidth={3} fill="none" strokeLinecap="round">
          <path d="M 20 -6 q 10 8 22 0" />
          <path d="M -20 4 q 10 8 22 0" />
          <path d="M 0 46 q -6 8 -16 10" />
          <path d="M 92 -40 q 8 -4 16 0" />
          <path d="M 70 22 q 8 -2 12 -8" />
        </g>
      )}
    </g>
  );
};

// texto con contorno (SVG)
export const Texto: React.FC<{ x: number; y: number; texto: string; tam: number; color?: string; serif?: boolean; anchor?: "start" | "middle" | "end"; o?: number }> = ({
  x,
  y,
  texto,
  tam,
  color = "#fff",
  serif,
  anchor = "middle",
  o = 1,
}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={serif ? SERIF : SANS} fontWeight={900} fontSize={tam} fill={color} stroke="rgba(0,0,0,0.85)" strokeWidth={tam * 0.16} paintOrder="stroke" letterSpacing={1} opacity={o}>
    {texto}
  </text>
);

export const aparece = (f: number, inicio: number, damping = 11) => (f < inicio ? 0 : spring({ frame: f - inicio, fps: 30, config: { damping } }));
