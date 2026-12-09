// Fondos dibujados al estilo anime y animados (como en el vídeo de referencia): cielo con estrellas que parpadean,
// luna con halo, capas con paralaje, niebla que se desplaza, nubes que viajan, lluvia y rayos. Todo SVG, 1080×1920.
import React from "react";
import { AbsoluteFill, random } from "remotion";

const W = 1080;
const H = 1920;
export type TipoFondo = "bambu" | "noche" | "fortaleza" | "tormenta" | "barco" | "aldea" | "ciudad" | "vacio";

const Estrellas: React.FC<{ f: number; n?: number; hasta?: number }> = ({ f, n = 90, hasta = 1000 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const r = (k: string) => random(`est${i}${k}`);
      const brillo = 0.35 + 0.65 * Math.abs(Math.sin(f / (14 + r("v") * 30) + i));
      const tam = 1.2 + r("t") * 2.8;
      return (
        <g key={i} opacity={brillo}>
          <circle cx={r("x") * W} cy={r("y") * hasta} r={tam} fill="#fff" />
          {tam > 3.3 && <path d={`M ${r("x") * W - 9} ${r("y") * hasta} h 18 M ${r("x") * W} ${r("y") * hasta - 9} v 18`} stroke="#fff" strokeWidth={1.4} opacity={0.7} />}
        </g>
      );
    })}
  </g>
);

const Luna: React.FC<{ x: number; y: number; r: number; color?: string }> = ({ x, y, r, color = "#f4f1ff" }) => (
  <g>
    <circle cx={x} cy={y} r={r * 2.6} fill="url(#halo)" />
    <circle cx={x} cy={y} r={r} fill={color} />
    <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.18} fill="#d9d6ee" opacity={0.6} />
    <circle cx={x + r * 0.25} cy={y + r * 0.3} r={r * 0.12} fill="#d9d6ee" opacity={0.6} />
    <circle cx={x + r * 0.35} cy={y - r * 0.35} r={r * 0.08} fill="#d9d6ee" opacity={0.5} />
  </g>
);

// banda de niebla que se desplaza en horizontal
const Niebla: React.FC<{ f: number; y: number; color?: string; opacidad?: number; vel?: number }> = ({ f, y, color = "#a8c0ff", opacidad = 0.35, vel = 0.6 }) => (
  <g opacity={opacidad} filter="url(#borroso)">
    {Array.from({ length: 6 }, (_, i) => {
      const x = ((i * 380 + f * vel * (1 + (i % 3) * 0.3)) % 2200) - 560;
      return <ellipse key={i} cx={x} cy={y + Math.sin(i * 2) * 40} rx={320} ry={70} fill={color} />;
    })}
  </g>
);

// pino estilizado (triángulos apilados)
const pino = (x: number, base: number, alto: number) => {
  const a = alto / 4;
  const p: string[] = [];
  for (let k = 0; k < 4; k++) {
    const y0 = base - k * a * 0.8;
    const ancho = (alto * 0.36) * (1 - k * 0.2);
    p.push(`M ${x - ancho} ${y0} L ${x} ${y0 - a * 1.5} L ${x + ancho} ${y0} Z`);
  }
  return p.join(" ") + ` M ${x - 8} ${base} h 16 v 40 h -16 Z`;
};

// nube de anime: bultos redondos con la parte de abajo plana y sombra
const Nube: React.FC<{ x: number; y: number; s: number; luz: string; sombra: string }> = ({ x, y, s, luz, sombra }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -200 40 Q -230 -20 -160 -30 Q -150 -100 -70 -90 Q -30 -160 50 -120 Q 120 -150 150 -70 Q 230 -70 220 10 Q 240 40 200 40 Z" fill={sombra} />
    <path d="M -190 20 Q -215 -25 -155 -38 Q -145 -100 -70 -95 Q -30 -160 50 -125 Q 115 -150 145 -78 Q 215 -75 208 -5 Q 150 10 60 -5 Q -40 25 -190 20 Z" fill={luz} />
  </g>
);

// bambú: caña con nudos y hojas, se mece desde la base
const Bambu: React.FC<{ f: number; x: number; ancho: number; color: string; claro: string; fase: number; hojas?: boolean; base?: number }> = ({ f, x, ancho, color, claro, fase, hojas = true, base = 2000 }) => {
  const giro = Math.sin(f / 40 + fase) * 1.2;
  return (
    <g transform={`rotate(${giro} ${x} ${base})`}>
      <rect x={x - ancho / 2} y={-100} width={ancho} height={base + 100} fill={color} />
      <rect x={x - ancho / 2 + ancho * 0.15} y={-100} width={ancho * 0.22} height={base + 100} fill={claro} opacity={0.55} />
      {Array.from({ length: 9 }, (_, k) => (
        <g key={k}>
          <rect x={x - ancho / 2 - 3} y={k * 230 + (fase * 40) % 200} width={ancho + 6} height={8} rx={4} fill={claro} opacity={0.7} />
          {hojas && k % 3 === 1 && (
            <g transform={`translate(${x} ${k * 230 + (fase * 40) % 200}) rotate(${Math.sin(f / 25 + k + fase) * 6})`}>
              {[-40, -10, 25].map((a, j) => (
                <path key={j} d="M 0 0 Q 70 -18 150 4 Q 70 14 0 0 Z" fill={claro} transform={`rotate(${a + (fase % 2 ? 180 : 0)})`} opacity={0.9} />
              ))}
            </g>
          )}
        </g>
      ))}
    </g>
  );
};

const Defs: React.FC<{ halo?: string }> = ({ halo = "#cfd8ff" }) => (
  <defs>
    <radialGradient id="halo">
      <stop offset="0.35" stopColor={halo} stopOpacity="0.55" />
      <stop offset="1" stopColor={halo} stopOpacity="0" />
    </radialGradient>
    <filter id="borroso" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="30" />
    </filter>
  </defs>
);

// ---------- bosque de bambú de noche ----------
const FondoBambu: React.FC<{ f: number }> = ({ f }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Defs />
    <linearGradient id="cieloB" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#070b26" />
      <stop offset="0.5" stopColor="#1a2556" />
      <stop offset="0.75" stopColor="#2d3f7a" />
    </linearGradient>
    <rect width={W} height={H} fill="url(#cieloB)" />
    <Estrellas f={f} n={70} hasta={900} />
    <Luna x={560} y={560} r={150} />
    {/* bambú lejano, medio y cercano */}
    {Array.from({ length: 14 }, (_, i) => (
      <Bambu key={`l${i}`} f={f} x={i * 80 + 20} ancho={14} color="#1a3448" claro="#2a4c60" fase={i * 1.7} hojas={false} />
    ))}
    <Niebla f={f} y={1350} color="#7f9be0" opacidad={0.3} vel={0.4} />
    {[60, 210, 330, 780, 900, 1030].map((x, i) => (
      <Bambu key={`m${i}`} f={f} x={x} ancho={30} color="#1f4a48" claro="#3d7a62" fase={i * 2.3 + 1} />
    ))}
    {/* suelo con camino iluminado por la luna */}
    <path d={`M 0 1500 Q 540 1440 1080 1500 L 1080 1920 L 0 1920 Z`} fill="#121c3a" />
    <path d={`M 430 1480 Q 540 1470 650 1480 L 900 1920 L 180 1920 Z`} fill="#2a3a6a" opacity={0.75} />
    {Array.from({ length: 40 }, (_, i) => (
      <path key={i} d={`M ${random(`h${i}`) * W} ${1500 + random(`hy${i}`) * 420} l ${-6 + Math.sin(f / 20 + i) * 4} -26 l 10 26`} fill="#1d2d52" />
    ))}
    {[-10, 1090].map((x, i) => (
      <Bambu key={`c${i}`} f={f} x={x} ancho={70} color="#2b6a4a" claro="#5aa870" fase={i * 3 + 0.5} />
    ))}
    <Niebla f={f} y={1600} color="#9fb4ff" opacidad={0.28} vel={0.8} />
    {/* hojas que caen */}
    {Array.from({ length: 10 }, (_, i) => {
      const r = (k: string) => random(`hc${i}${k}`);
      const t = ((f * (0.5 + r("v") * 0.6) + r("o") * 600) % 600) / 600;
      return <path key={i} d="M 0 0 Q 18 -6 36 0 Q 18 6 0 0 Z" fill="#6fbf7a" opacity={0.8} transform={`translate(${r("x") * W + Math.sin(f / 15 + i) * 60} ${t * H}) rotate(${f * 3 + i * 40})`} />;
    })}
  </svg>
);

// ---------- noche con bosque de pinos (como el de Killua) ----------
const FondoNoche: React.FC<{ f: number }> = ({ f }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Defs />
    <linearGradient id="cieloN" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#060a22" />
      <stop offset="0.55" stopColor="#18204e" />
      <stop offset="0.8" stopColor="#36397a" />
    </linearGradient>
    <rect width={W} height={H} fill="url(#cieloN)" />
    <Estrellas f={f} n={110} hasta={1100} />
    <Luna x={790} y={520} r={120} />
    <path d="M 0 1250 L 160 1120 L 300 1210 L 470 1060 L 640 1200 L 820 1090 L 1080 1230 L 1080 1920 L 0 1920 Z" fill="#1b2150" />
    <Niebla f={f} y={1250} color="#6a74c0" opacidad={0.35} vel={0.3} />
    <path d={Array.from({ length: 16 }, (_, i) => pino(i * 72 + 10, 1420 + (i % 3) * 20, 260 + (i % 4) * 40)).join(" ")} fill="#1e2864" />
    <Niebla f={f} y={1450} color="#5a64b0" opacidad={0.3} vel={0.5} />
    <path d={Array.from({ length: 9 }, (_, i) => pino(i * 135 - 20, 1640 + (i % 2) * 30, 420 + (i % 3) * 60)).join(" ")} fill="#151c4e" />
    <rect y={1640} width={W} height={300} fill="#111640" />
    <Niebla f={f} y={1720} color="#8890d8" opacidad={0.25} vel={0.9} />
    {/* luciérnagas */}
    {Array.from({ length: 16 }, (_, i) => {
      const r = (k: string) => random(`lu${i}${k}`);
      return <circle key={i} cx={r("x") * W + Math.sin(f / 30 + i) * 40} cy={1300 + r("y") * 500 + Math.cos(f / 24 + i) * 30} r={4} fill="#e8ff9a" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 12 + i))} />;
    })}
  </svg>
);

// ---------- fortaleza de la Marina al atardecer ----------
const FondoFortaleza: React.FC<{ f: number }> = ({ f }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Defs halo="#ffd59a" />
    <linearGradient id="cieloF" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#24184e" />
      <stop offset="0.3" stopColor="#6a3a8a" />
      <stop offset="0.5" stopColor="#d65a7a" />
      <stop offset="0.62" stopColor="#ff9a5a" />
      <stop offset="0.68" stopColor="#ffd27a" />
    </linearGradient>
    <rect width={W} height={H} fill="url(#cieloF)" />
    <Estrellas f={f} n={30} hasta={420} />
    <circle cx={540} cy={1180} r={300} fill="url(#halo)" />
    <circle cx={540} cy={1180} r={110} fill="#fff3c8" />
    {/* nubes que viajan */}
    {[
      [200, 420, 1.3, 0.25],
      [820, 560, 1.0, 0.4],
      [420, 760, 0.8, 0.55],
      [980, 860, 0.6, 0.7],
      [60, 940, 0.7, 0.5],
    ].map(([x, y, s, v], i) => (
      <Nube key={i} x={((x + f * v) % 1500) - 200} y={y} s={s} luz={i < 2 ? "#ffb3a8" : "#ffd0a0"} sombra={i < 2 ? "#a04a8a" : "#d0607a"} />
    ))}
    {/* mar con reflejos que brillan */}
    <linearGradient id="marF" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#c8708a" />
      <stop offset="1" stopColor="#3a2a6a" />
    </linearGradient>
    <rect y={1180} width={W} height={260} fill="url(#marF)" />
    {Array.from({ length: 22 }, (_, i) => {
      const y = 1195 + i * 11;
      const w = 30 + (i / 22) * 260;
      const x = 540 + Math.sin(f / 9 + i * 1.7) * 20;
      return <rect key={i} x={x - w / 2} y={y} width={w * (0.5 + 0.5 * Math.abs(Math.sin(f / 7 + i)))} height={4} rx={2} fill="#fff1c0" opacity={0.75} />;
    })}
    {/* murallas y torre del reloj */}
    <g>
      <path d="M 0 1300 L 1080 1300 L 1080 1420 L 0 1420 Z" fill="#e9d8e6" />
      <path d="M 0 1300 L 1080 1300 L 1080 1320 L 0 1320 Z" fill="#fff6f2" />
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} x={i * 50 + 6} y={1278} width={28} height={26} fill="#e9d8e6" />
      ))}
      {[90, 330, 750, 990].map((x) => (
        <g key={x}>
          <rect x={x - 60} y={1180} width={120} height={240} fill="#f2e4ee" />
          <rect x={x + 10} y={1180} width={50} height={240} fill="#c8aac8" />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={x - 60 + k * 32} y={1158} width={22} height={24} fill="#f2e4ee" />
          ))}
          <rect x={x - 12} y={1240} width={24} height={40} rx={12} fill="#6a4a7a" />
        </g>
      ))}
      <rect x={490} y={980} width={100} height={440} fill="#f6eaf2" />
      <rect x={545} y={980} width={45} height={440} fill="#caaccc" />
      <path d="M 480 980 L 540 860 L 600 980 Z" fill="#e2cce0" />
      <circle cx={540} cy={1040} r={34} fill="#fff8e8" stroke="#8a6a8a" strokeWidth={5} />
      <path d={`M 540 1040 L ${540 + Math.cos(f / 60) * 22} ${1040 + Math.sin(f / 60) * 22} M 540 1040 L 540 1018`} stroke="#5a3a5a" strokeWidth={4} />
    </g>
    {/* plaza de piedra con sombras largas */}
    <linearGradient id="sueloF" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f2c8b0" />
      <stop offset="1" stopColor="#b88a8a" />
    </linearGradient>
    <rect y={1420} width={W} height={500} fill="url(#sueloF)" />
    {Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M ${540 + (i - 4) * 70} 1420 L ${540 + (i - 4) * 300} 1920`} stroke="#a87a7a" strokeWidth={3} opacity={0.5} />
    ))}
    {[1480, 1570, 1690, 1840].map((y) => (
      <path key={y} d={`M 0 ${y} L 1080 ${y}`} stroke="#a87a7a" strokeWidth={3} opacity={0.5} />
    ))}
    {[330, 750].map((x) => (
      <path key={x} d={`M ${x - 50} 1420 L ${x + 50} 1420 L ${x + (x - 540) * 1.6 + 140} 1920 L ${x + (x - 540) * 1.6 - 140} 1920 Z`} fill="#6a3a6a" opacity={0.25} />
    ))}
    {/* gaviotas */}
    {Array.from({ length: 4 }, (_, i) => {
      const x = ((i * 300 + f * (1.5 + i * 0.3)) % 1400) - 150;
      const y = 600 + i * 90 + Math.sin(f / 20 + i) * 20;
      const ala = Math.sin(f / 4 + i) * 10;
      return <path key={i} d={`M ${x - 22} ${y - ala} Q ${x - 10} ${y - 10} ${x} ${y} Q ${x + 10} ${y - 10} ${x + 22} ${y - ala}`} stroke="#3a2040" strokeWidth={4} fill="none" />;
    })}
  </svg>
);

// ---------- tormenta: nubes que corren, lluvia, rayos y relámpagos ----------
const FondoTormenta: React.FC<{ f: number }> = ({ f }) => {
  const ciclo = f % 70;
  const destello = ciclo < 8 ? [1, 0.3, 0.9, 0.2, 0.5, 0.1, 0.05, 0][ciclo] : 0;
  const sem = Math.floor(f / 70);
  const bx = 150 + random(`tb${sem}`) * 780;
  const rayo = Array.from({ length: 11 }, (_, i) => `${i ? "L" : "M"} ${bx + (i ? (random(`tr${sem}${i}`) - 0.5) * 120 : 0) + i * 8} ${i * 110}`).join(" ");
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Defs halo="#b9a0ff" />
      <linearGradient id="cieloT" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0c0620" />
        <stop offset="0.5" stopColor="#2a1450" />
        <stop offset="0.75" stopColor="#4a1f4a" />
      </linearGradient>
      <rect width={W} height={H} fill="url(#cieloT)" />
      <rect width={W} height={H} fill="#d8c8ff" opacity={destello * 0.35} />
      {destello > 0.2 && (
        <g>
          <path d={rayo} stroke="#c8b0ff" strokeWidth={22} opacity={0.35} fill="none" />
          <path d={rayo} stroke="#fff" strokeWidth={6} fill="none" />
        </g>
      )}
      {/* nubes oscuras que corren */}
      {Array.from({ length: 8 }, (_, i) => (
        <Nube key={i} x={((i * 260 + f * (1 + (i % 3) * 0.5)) % 1700) - 300} y={200 + (i % 4) * 170} s={1.2 + (i % 3) * 0.3} luz={i % 2 ? "#3a2a6a" : "#2e2258"} sombra="#140c30" />
      ))}
      {/* ruinas a lo lejos */}
      <path d="M 0 1350 L 120 1350 L 120 1180 L 170 1180 L 170 1350 L 380 1350 L 380 1240 L 420 1210 L 460 1240 L 460 1350 L 700 1350 L 700 1150 L 760 1150 L 760 1350 L 1080 1350 L 1080 1920 L 0 1920 Z" fill="#1a1030" />
      {/* suelo agrietado con brasas */}
      <rect y={1520} width={W} height={400} fill="#120a20" />
      {Array.from({ length: 7 }, (_, i) => {
        const x = 80 + i * 150;
        return <path key={i} d={`M ${x} 1560 l 40 60 l -20 50 l 50 70 l -30 80`} stroke="#ff7a3a" strokeWidth={4} fill="none" opacity={0.4 + 0.4 * Math.abs(Math.sin(f / 15 + i))} />;
      })}
      <Niebla f={f} y={1500} color="#6a3a7a" opacidad={0.4} vel={1} />
      {/* lluvia */}
      {Array.from({ length: 80 }, (_, i) => {
        const x = (random(`ll${i}`) * 1400 + f * 6) % 1400 - 200;
        const y = (random(`lly${i}`) * H + f * 55) % H;
        return <path key={i} d={`M ${x} ${y} l -14 50`} stroke="#b0a8ff" strokeWidth={2.5} opacity={0.45} />;
      })}
    </svg>
  );
};


// ---------- cubierta de un barco en alta mar, de día ----------
const FondoBarco: React.FC<{ f: number }> = ({ f }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Defs halo="#fff6d0" />
    <linearGradient id="cieloM" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1f6fd0" />
      <stop offset="0.45" stopColor="#5aaef0" />
      <stop offset="0.6" stopColor="#bfe6ff" />
    </linearGradient>
    <rect width={W} height={H} fill="url(#cieloM)" />
    <circle cx={850} cy={330} r={260} fill="url(#halo)" />
    <circle cx={850} cy={330} r={80} fill="#fffbe8" />
    {[
      [150, 380, 1.3, 0.3],
      [700, 620, 1.0, 0.45],
      [300, 860, 0.8, 0.6],
      [950, 980, 0.6, 0.75],
    ].map(([x, y, s, v], i) => (
      <Nube key={i} x={((x + f * v) % 1500) - 200} y={y} s={s} luz="#ffffff" sombra="#a8c8f0" />
    ))}
    {/* mar con olas que se mueven */}
    <linearGradient id="marM" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2a8ad8" />
      <stop offset="1" stopColor="#0c3a8a" />
    </linearGradient>
    <rect y={1100} width={W} height={400} fill="url(#marM)" />
    {Array.from({ length: 9 }, (_, j) => {
      const y = 1120 + j * 40;
      const fase = f / (12 - j * 0.6) + j;
      const d = Array.from({ length: 13 }, (_, i) => `${i ? "L" : "M"} ${i * 90 - 60 + ((f * (1 + j * 0.3)) % 90)} ${y + Math.sin(fase + i) * (4 + j)}`).join(" ");
      return <path key={j} d={d} stroke="#d8f0ff" strokeWidth={3 + j * 0.4} fill="none" opacity={0.55} />;
    })}
    {Array.from({ length: 14 }, (_, i) => (
      <rect key={i} x={760 + Math.sin(f / 8 + i) * 30 - i * 8} y={1110 + i * 12} width={60 + i * 10} height={4} rx={2} fill="#fffbe0" opacity={0.6 * Math.abs(Math.sin(f / 6 + i))} />
    ))}
    {/* barandilla y cubierta de madera */}
    <rect y={1330} width={W} height={30} fill="#7a4a24" />
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={i * 96 + 20} y={1360} width={22} height={110} fill="#8a5a2e" />
    ))}
    <rect y={1460} width={W} height={34} fill="#6a3e1c" />
    <linearGradient id="cubierta" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#c08a54" />
      <stop offset="1" stopColor="#8a5a30" />
    </linearGradient>
    <rect y={1494} width={W} height={430} fill="url(#cubierta)" />
    {Array.from({ length: 13 }, (_, i) => (
      <path key={i} d={`M ${540 + (i - 6) * 60} 1494 L ${540 + (i - 6) * 260} 1920`} stroke="#6a4020" strokeWidth={3} opacity={0.6} />
    ))}
    {/* mástil y vela que ondea */}
    <rect x={70} y={-50} width={44} height={1550} fill="#7a4a24" />
    <rect x={80} y={-50} width={10} height={1550} fill="#a8703c" />
    <path d={`M 114 120 Q ${360 + Math.sin(f / 9) * 30} ${380} ${330 + Math.sin(f / 9) * 20} 760 L 114 800 Z`} fill="#fbf6ea" />
    <path d={`M 114 120 Q ${300 + Math.sin(f / 9) * 30} ${400} ${280 + Math.sin(f / 9) * 20} 760`} stroke="#d8cdb8" strokeWidth={6} fill="none" />
    {/* gaviotas */}
    {Array.from({ length: 3 }, (_, i) => {
      const x = ((i * 380 + f * (1.4 + i * 0.3)) % 1400) - 150;
      const y = 560 + i * 110 + Math.sin(f / 20 + i) * 20;
      const ala = Math.sin(f / 4 + i) * 10;
      return <path key={i} d={`M ${x - 22} ${y - ala} Q ${x - 10} ${y - 10} ${x} ${y} Q ${x + 10} ${y - 10} ${x + 22} ${y - ala}`} stroke="#ffffff" strokeWidth={4} fill="none" />;
    })}
  </svg>
);

// aldea ninja al atardecer: acantilado con cuatro caras talladas, tejados rojos y verdes, hojas que vuelan
const FondoAldea: React.FC<{ f: number }> = ({ f }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Defs halo="#ffd9a0" />
    <linearGradient id="cieloA" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3a5aa8" />
      <stop offset="0.45" stopColor="#f08a5a" />
      <stop offset="0.75" stopColor="#ffc46a" />
    </linearGradient>
    <rect width={W} height={H} fill="url(#cieloA)" />
    <Luna x={820} y={760} r={110} color="#fff1c8" />
    {[0, 1, 2].map((i) => (
      <Nube key={i} x={((i * 420 + f * (0.5 + i * 0.15)) % 1500) - 250} y={330 + i * 150} s={0.9 + i * 0.25} luz="#ffe2c4" sombra="#e08a7a" />
    ))}
    {/* acantilado con las caras talladas */}
    <path d="M -20 1000 L 60 700 Q 160 610 300 640 L 760 620 Q 900 600 980 700 L 1100 1000 Z" fill="#b8865a" />
    <path d="M 60 700 Q 160 610 300 640 L 760 620 Q 900 600 980 700 L 960 760 Q 600 690 90 770 Z" fill="#d8a874" />
    {[180, 380, 590, 800].map((cx, i) => (
      <g key={cx} opacity={0.75}>
        <ellipse cx={cx} cy={800} rx={78} ry={96} fill="#c8956a" />
        <path d={`M ${cx - 46} 790 q 18 -12 36 0 M ${cx + 10} 790 q 18 -12 36 0`} stroke="#7a5030" strokeWidth={8} fill="none" />
        <path d={`M ${cx - 6} 812 l -6 26 l 14 0 M ${cx - 26} 860 q 26 ${i % 2 ? 10 : 4} 52 0`} stroke="#7a5030" strokeWidth={7} fill="none" />
        <path d={`M ${cx - 80} 760 Q ${cx} ${690 - i * 6} ${cx + 80} 760`} stroke="#8a5a34" strokeWidth={14} fill="none" />
      </g>
    ))}
    <Niebla f={f} y={1000} color="#ffd2b0" opacidad={0.35} vel={0.3} />
    {/* tejados de la aldea en dos capas */}
    {Array.from({ length: 9 }, (_, i) => {
      const x = i * 130 - 30;
      const y = 1080 + (i % 3) * 30;
      const c = i % 3 === 0 ? "#3f8a58" : "#c4503a";
      return (
        <g key={i}>
          <rect x={x + 10} y={y} width={110} height={420} fill="#e8d2a8" />
          <rect x={x + 30} y={y + 50} width={22} height={30} fill="#5a3a20" opacity={0.6} />
          <rect x={x + 74} y={y + 50} width={22} height={30} fill="#5a3a20" opacity={0.6} />
          <path d={`M ${x - 10} ${y + 6} L ${x + 65} ${y - 50} L ${x + 140} ${y + 6} Z`} fill={c} />
          <circle cx={x + 65} cy={y - 14} r={14} fill="#fff" opacity={0.85} />
        </g>
      );
    })}
    {Array.from({ length: 7 }, (_, i) => {
      const x = i * 170 - 60;
      const y = 1300 + (i % 2) * 40;
      return (
        <g key={i}>
          <rect x={x + 10} y={y} width={150} height={400} fill="#d8b884" />
          <path d={`M ${x - 14} ${y + 8} L ${x + 85} ${y - 60} L ${x + 184} ${y + 8} Z`} fill={i % 2 ? "#a83a2a" : "#2f7046"} />
        </g>
      );
    })}
    <rect y={1600} width={W} height={330} fill="#8a6a44" />
    <rect y={1600} width={W} height={18} fill="#6a4e30" />
    {/* hojas que vuelan */}
    {Array.from({ length: 14 }, (_, i) => {
      const r = (k: string) => random(`hoja${i}${k}`);
      const x = ((r("x") * W + f * (2 + r("v") * 3)) % (W + 200)) - 100;
      const y = r("y") * 1500 + Math.sin(f / 15 + i) * 60;
      return <ellipse key={i} cx={x} cy={y} rx={12} ry={6} fill={i % 3 ? "#4aa860" : "#9ad06a"} transform={`rotate(${f * 4 + i * 40} ${x} ${y})`} />;
    })}
  </svg>
);

// ciudad de noche (tipo Shibuya): edificios con ventanas encendidas, carteles de neón y lluvia fina
const FondoCiudad: React.FC<{ f: number }> = ({ f }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Defs halo="#b8c8ff" />
    <linearGradient id="cieloC" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0a0a24" />
      <stop offset="0.6" stopColor="#2a1f5a" />
      <stop offset="0.9" stopColor="#5a2f7a" />
    </linearGradient>
    <rect width={W} height={H} fill="url(#cieloC)" />
    <Estrellas f={f} n={50} hasta={700} />
    <Luna x={240} y={420} r={90} />
    {[0, 1].map((capa) =>
      Array.from({ length: capa ? 7 : 10 }, (_, i) => {
        const r = (k: string) => random(`ed${capa}${i}${k}`);
        const ancho = capa ? 170 : 120;
        const x = i * (capa ? 160 : 112) - 30;
        const alto = (capa ? 700 : 900) + r("a") * 400;
        const y = 1700 - alto;
        const color = capa ? "#141433" : "#22224a";
        return (
          <g key={`${capa}${i}`}>
            <rect x={x} y={y} width={ancho} height={alto + 40} fill={color} />
            {Array.from({ length: Math.floor(alto / 60) * 3 }, (_, k) => {
              const on = random(`v${capa}${i}${k}`) > 0.45;
              const parpadea = random(`p${capa}${i}${k}`) > 0.93 ? Math.abs(Math.sin(f / 9 + k)) : 1;
              return on ? <rect key={k} x={x + 16 + (k % 3) * (ancho / 3.2)} y={y + 30 + Math.floor(k / 3) * 60} width={ancho / 5} height={26} fill={capa ? "#ffd27a" : "#9ab4ff"} opacity={(capa ? 0.75 : 0.45) * parpadea} /> : null;
            })}
          </g>
        );
      }),
    )}
    {/* carteles de neón */}
    {[
      [160, 1080, "#ff4ad8"],
      [700, 980, "#4af0ff"],
      [880, 1240, "#ffd24a"],
    ].map(([x, y, c], i) => (
      <g key={i} opacity={0.75 + 0.25 * Math.sin(f / 5 + i * 2)}>
        <rect x={Number(x)} y={Number(y)} width={110} height={190} rx={10} fill="none" stroke={String(c)} strokeWidth={8} filter="url(#borroso)" />
        <rect x={Number(x)} y={Number(y)} width={110} height={190} rx={10} fill="none" stroke={String(c)} strokeWidth={4} />
      </g>
    ))}
    <Niebla f={f} y={1500} color="#7a5ab8" opacidad={0.3} vel={0.4} />
    <rect y={1660} width={W} height={280} fill="#14142a" />
    <rect y={1660} width={W} height={10} fill="#4a4a7a" />
    {/* reflejos en el asfalto mojado */}
    {Array.from({ length: 10 }, (_, i) => (
      <rect key={i} x={i * 110 + 20} y={1700 + (i % 3) * 50} width={6} height={120} fill={i % 2 ? "#ffd27a" : "#9ab4ff"} opacity={0.25 + 0.15 * Math.sin(f / 7 + i)} />
    ))}
    {/* lluvia fina */}
    {Array.from({ length: 60 }, (_, i) => {
      const r = (k: string) => random(`ll${i}${k}`);
      const y = ((r("y") * H + f * 38) % (H + 100)) - 100;
      const x = r("x") * W - (y / H) * 60;
      return <path key={i} d={`M ${x} ${y} l -6 40`} stroke="#c8d0ff" strokeWidth={2} opacity={0.35} />;
    })}
  </svg>
);

// el vacío infinito: espacio morado con galaxias, estrellas que pasan y anillos de información
const FondoVacio: React.FC<{ f: number }> = ({ f }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Defs halo="#c8a8ff" />
    <radialGradient id="vacio" cx="50%" cy="45%" r="75%">
      <stop offset="0" stopColor="#4a2a9a" />
      <stop offset="0.4" stopColor="#1a0c4a" />
      <stop offset="1" stopColor="#04020e" />
    </radialGradient>
    <rect width={W} height={H} fill="url(#vacio)" />
    <Estrellas f={f} n={180} hasta={H} />
    {/* galaxia en espiral que gira */}
    <g transform={`translate(540 860) rotate(${f * 0.6})`} opacity={0.85}>
      {Array.from({ length: 220 }, (_, i) => {
        const brazo = i % 3;
        const t = i / 220;
        const a = t * Math.PI * 5 + (brazo * Math.PI * 2) / 3;
        const rr = 30 + t * 520;
        const ru = random(`gal${i}`);
        return <circle key={i} cx={Math.cos(a) * rr + (ru - 0.5) * 50} cy={Math.sin(a) * rr * 0.55 + (random(`gy${i}`) - 0.5) * 40} r={1.5 + ru * 3.5} fill={brazo ? "#c8b8ff" : "#8ae0ff"} opacity={0.4 + 0.6 * (1 - t)} />;
      })}
      <ellipse rx={90} ry={50} fill="#fff" opacity={0.85} filter="url(#borroso)" />
    </g>
    {/* anillos de información que se expanden */}
    {Array.from({ length: 4 }, (_, i) => {
      const t = ((f + i * 22) % 88) / 88;
      return <ellipse key={i} cx={540} cy={860} rx={100 + t * 900} ry={60 + t * 520} fill="none" stroke="#e0d0ff" strokeWidth={3} opacity={0.5 * (1 - t)} />;
    })}
    {/* rayas de estrellas que pasan */}
    {Array.from({ length: 24 }, (_, i) => {
      const r = (k: string) => random(`ra${i}${k}`);
      const a = r("a") * Math.PI * 2;
      const d = ((r("d") * 900 + f * 14) % 900) + 80;
      const x = 540 + Math.cos(a) * d;
      const y = 860 + Math.sin(a) * d;
      return <path key={i} d={`M ${x} ${y} L ${x + Math.cos(a) * 60} ${y + Math.sin(a) * 60}`} stroke="#fff" strokeWidth={2.5} opacity={0.6} />;
    })}
  </svg>
);

export const FondoAnime: React.FC<{ tipo: TipoFondo; f: number }> = ({ tipo, f }) => (
  <AbsoluteFill>
    {tipo === "bambu" && <FondoBambu f={f} />}
    {tipo === "noche" && <FondoNoche f={f} />}
    {tipo === "fortaleza" && <FondoFortaleza f={f} />}
    {tipo === "tormenta" && <FondoTormenta f={f} />}
    {tipo === "barco" && <FondoBarco f={f} />}
    {tipo === "aldea" && <FondoAldea f={f} />}
    {tipo === "ciudad" && <FondoCiudad f={f} />}
    {tipo === "vacio" && <FondoVacio f={f} />}
  </AbsoluteFill>
);
