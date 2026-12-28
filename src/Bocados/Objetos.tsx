import React from "react";
import { Cosa } from "./tiempo";

export const TINTA = "#1c1033";
const L = { stroke: TINTA, strokeWidth: 11, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const l = { stroke: TINTA, strokeWidth: 7, strokeLinejoin: "round", strokeLinecap: "round", fill: "none" } as const;

// Tamaño visible (ancho × alto) de cada objeto, centrado en 0,0. El lado izquierdo es el que se muerde.
export const MEDIDAS: Record<Cosa, { w: number; h: number; migas: string[]; dentro: string }> = {
  malvavisco: { w: 300, h: 200, migas: ["#fff", "#ffc4dd", "#ff9ec6"], dentro: "#fff" },
  galleta: { w: 290, h: 270, migas: ["#d99a4e", "#b8732f", "#5a2c14"], dentro: "#f3c98a" },
  casco: { w: 300, h: 270, migas: ["#fff", "#ffb020", "#cfd8ea"], dentro: "#8fa0c4" },
  satelite: { w: 360, h: 210, migas: ["#2f6bff", "#ffc933", "#cfd8ea"], dentro: "#ffdf80" },
  meteorito: { w: 320, h: 250, migas: ["#8a5a4a", "#ff7a2f", "#5b3a3a"], dentro: "#ff8b3d" },
  cohete: { w: 400, h: 200, migas: ["#fff", "#ff4d5e", "#8fa0c4"], dentro: "#5b6a92" },
  luna: { w: 310, h: 300, migas: ["#e9e6da", "#bdb9ad", "#fffdf2"], dentro: "#fff6c9" },
  saturno: { w: 430, h: 270, migas: ["#ffcf6b", "#ff9d5c", "#b88cff"], dentro: "#ffe9b0" },
};

const Carita: React.FC<{ x: number; y: number; s?: number; miedo: boolean | null }> = ({ x, y, s = 1, miedo }) => miedo === null ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={-26} cy={0} rx={miedo ? 14 : 9} ry={miedo ? 17 : 12} fill={miedo ? "#fff" : TINTA} stroke={TINTA} strokeWidth={5} />
    <ellipse cx={26} cy={0} rx={miedo ? 14 : 9} ry={miedo ? 17 : 12} fill={miedo ? "#fff" : TINTA} stroke={TINTA} strokeWidth={5} />
    {miedo && <><circle cx={-29} cy={2} r={5} fill={TINTA} /><circle cx={23} cy={2} r={5} fill={TINTA} /></>}
    <path d={miedo ? "M-16 36 q8 -14 16 0 t16 0" : "M-15 24 q15 16 30 0"} {...l} strokeWidth={6} />
  </g>
);

const DIBUJOS: Record<Cosa, (miedo: boolean | null) => React.ReactNode> = {
  malvavisco: (m) => (
    <>
      <path d="M150 0 H230" stroke="#c98a4a" strokeWidth={20} strokeLinecap="round" />
      <rect x={-150} y={-100} width={300} height={200} rx={62} fill="#fff" {...L} />
      <path d="M-60 -98 Q-20 0 -60 98 H20 Q60 0 20 -98 Z" fill="#ffb3d3" />
      <path d="M-115 60 Q0 104 118 58 Q128 92 88 95 H-88 Q-124 92 -115 60" fill="#dcd4f2" opacity={0.8} />
      <path d="M-112 -52 q14 -26 46 -26" stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" />
      <Carita x={88} y={-10} s={0.95} miedo={m} />
      <rect x={-150} y={-100} width={300} height={200} rx={62} fill="none" {...L} />
    </>
  ),
  galleta: (m) => (
    <>
      <path d="M0 -135 Q80 -140 118 -78 Q160 -10 128 62 Q92 136 4 134 Q-82 138 -126 70 Q-162 0 -122 -76 Q-84 -138 0 -135 Z" fill="#dc9d50" {...L} />
      <path d="M-120 60 Q-10 130 128 52 Q100 128 4 126 Q-84 130 -120 60" fill="#b8732f" opacity={0.7} />
      {[[-78, -62, 24], [-20, -96, 18], [-92, 22, 20], [-30, 78, 24], [-34, -14, 17], [34, 100, 14], [98, -52, 17], [40, -78, 20]].map(([x, y, r]) => (
        <g key={`${x}${y}`}><ellipse cx={x} cy={y} rx={r} ry={r * 0.86} fill="#54290f" stroke={TINTA} strokeWidth={6} /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.22} fill="#a4684a" /></g>
      ))}
      <Carita x={62} y={8} miedo={m} />
    </>
  ),
  casco: (m) => (
    <>
      <path d="M-6 -135 Q140 -135 146 0 Q148 84 96 112 L-88 112 Q-146 84 -148 -4 Q-142 -135 -6 -135 Z" fill="#f7f9ff" {...L} />
      <path d="M-140 40 Q-20 98 142 40 Q134 92 96 106 H-88 Q-128 90 -140 40" fill="#c3cde6" />
      <rect x={-122} y={-88} width={196} height={136} rx={62} fill="#ff9d1f" {...L} />
      <path d="M-112 -22 Q-104 -80 -48 -80 H10 Q-70 -58 -84 34 Q-112 18 -112 -22" fill="#ffd873" />
      <path d="M24 -70 l-34 104 M50 -58 l-28 84" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.75} />
      <rect x={-104} y={104} width={216} height={32} rx={14} fill="#ff4d5e" {...L} strokeWidth={9} />
      <circle cx={112} cy={10} r={24} fill="#6f7fae" {...L} strokeWidth={8} />
      <Carita x={-20} y={-24} s={1.05} miedo={m} />
    </>
  ),
  satelite: (m) => (
    <>
      <path d="M-70 0 H70" stroke="#8fa0c4" strokeWidth={24} /><path d="M-70 -12 H70 M-70 12 H70" {...l} />
      {[-178, 74].map((x) => (
        <g key={x}>
          <rect x={x} y={-80} width={104} height={160} rx={10} fill="#2f6bff" {...L} />
          <path d={`M${x + 8} -70 L${x + 52} -70 L${x + 8} 20 Z`} fill="#7ba6ff" opacity={0.7} />
          <path d={`M${x + 35} -76 V76 M${x + 70} -76 V76 M${x + 4} -28 H${x + 100} M${x + 4} 28 H${x + 100}`} {...l} strokeWidth={5} />
        </g>
      ))}
      <path d="M0 -70 V-104" {...l} strokeWidth={10} /><circle cx={0} cy={-106} r={13} fill="#ff4d5e" {...L} strokeWidth={7} />
      <rect x={-52} y={-72} width={104} height={146} rx={20} fill="#ffc933" {...L} />
      <path d="M-44 34 H44 V56 Q42 66 30 66 H-30 Q-42 66 -44 56 Z" fill="#e2962a" />
      <Carita x={0} y={-16} s={0.95} miedo={m} />
    </>
  ),
  meteorito: (m) => (
    <>
      <path d="M40 -118 Q190 -120 250 -150 Q200 -78 262 -52 Q200 -30 256 24 Q196 30 226 96 Q150 84 60 116 Z" fill="#ff7a2f" {...L} />
      <path d="M70 -84 Q150 -78 196 -98 Q160 -46 200 -26 Q160 -8 192 34 Q140 42 80 80 Z" fill="#ffd23f" />
      <path d="M-30 -124 L52 -116 L112 -62 L126 14 L92 88 L14 124 L-76 112 L-142 52 L-158 -22 L-112 -94 Z" fill="#8a5a4a" {...L} />
      <path d="M-146 30 L-70 74 L20 86 L118 30 L90 82 L14 116 L-74 104 L-136 48 Z" fill="#5b3a3a" />
      {[[-84, -44, 28], [-104, 26, 15], [-22, -84, 16], [-30, 62, 21]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.78} fill="#5b3a3a" stroke={TINTA} strokeWidth={6} />)}
      <Carita x={38} y={-14} s={1.1} miedo={m} />
    </>
  ),
  cohete: (m) => (
    <>
      <path d="M150 -46 Q236 -40 262 0 Q236 40 150 46 Z" fill="#ff9d1f" {...L} /><path d="M150 -24 Q200 -20 214 0 Q200 20 150 24 Z" fill="#fff2a8" />
      <path d="M70 -60 L150 -106 Q176 -84 156 -40 Z M70 60 L150 106 Q176 84 156 40 Z" fill="#ff4d5e" {...L} />
      <path d="M-198 0 Q-120 -86 10 -84 H140 Q164 0 140 84 H10 Q-120 86 -198 0 Z" fill="#f7f9ff" {...L} />
      <path d="M-160 30 Q-60 62 148 26 Q150 62 138 78 H10 Q-96 80 -160 30" fill="#c3cde6" />
      <path d="M-198 0 Q-158 -44 -104 -65 Q-80 0 -104 65 Q-158 44 -198 0 Z" fill="#ff4d5e" {...L} />
      <circle cx={16} cy={-6} r={56} fill="#53d8ff" {...L} /><path d="M-22 -26 q10 -22 32 -24" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M104 -80 Q120 0 104 80" {...l} />
      <Carita x={18} y={-10} s={0.85} miedo={m} />
    </>
  ),
  luna: (m) => (
    <>
      <circle r={150} fill="#f1eddc" {...L} />
      <path d="M-128 66 Q0 140 140 40 Q118 142 0 144 Q-92 142 -128 66" fill="#c9c4b2" />
      {[[-76, -72, 30], [-104, 8, 20], [-34, 88, 28], [16, -108, 18], [96, -70, 22], [80, 82, 16]].map(([x, y, r]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r={r} fill="#c9c4b2" stroke={TINTA} strokeWidth={6} /><path d={`M${x - r * 0.6} ${y + r * 0.2} a${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.8} ${-r * 0.8}`} stroke="#a8a290" strokeWidth={6} fill="none" /></g>)}
      {m !== null && <><circle cx={-18} cy={34} r={13} fill="#ffb3b3" opacity={0.9} /><circle cx={92} cy={34} r={13} fill="#ffb3b3" opacity={0.9} /></>}
      <Carita x={36} y={2} s={1.25} miedo={m} />
    </>
  ),
  saturno: (m) => (
    <>
      <path d="M-128 34 Q-236 74 -212 104 Q-160 136 40 74 Q236 10 214 -58 Q196 -92 118 -66" fill="none" stroke={TINTA} strokeWidth={48} strokeLinecap="round" />
      <path d="M-128 34 Q-236 74 -212 104 Q-160 136 40 74 Q236 10 214 -58 Q196 -92 118 -66" fill="none" stroke="#b88cff" strokeWidth={27} strokeLinecap="round" />
      <circle r={132} fill="#ffcf6b" {...L} />
      <path d="M-126 -30 Q0 -72 122 -42 Q118 -72 94 -92 Q0 -112 -98 -86 Q-122 -58 -126 -30" fill="#ff9d5c" />
      <path d="M-114 58 Q0 118 122 40 Q100 124 0 126 Q-82 124 -114 58" fill="#ff9d5c" />
      <path d="M-128 34 Q-206 64 -212 92 Q-150 132 40 74 Q214 14 216 -46" fill="none" stroke={TINTA} strokeWidth={46} />
      <path d="M-132 36 Q-206 64 -212 92 Q-150 132 40 74 Q214 14 216 -46" fill="none" stroke="#b88cff" strokeWidth={26} />
      <path d="M-196 88 Q-140 114 40 62 Q180 18 204 -30" fill="none" stroke="#e3d0ff" strokeWidth={8} />
      <Carita x={26} y={-28} s={1.15} miedo={m} />
    </>
  ),
};

export const Objeto: React.FC<{ o: Cosa; miedo?: boolean | null }> = ({ o, miedo = false }) => <>{DIBUJOS[o](miedo)}</>;

export const GafasDeSol: React.FC<{ y: number }> = ({ y }) => (
  <g transform={`translate(0 ${y}) rotate(-4)`}>
    <path d="M-84 -22 H84 V-4 H76 V20 H18 V-4 H-18 V20 H-76 V-4 H-84 Z" fill={TINTA} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
    <path d="M-62 -4 h14 v10 h-14 Z M32 -4 h14 v10 h-14 Z" fill="#fff" />
  </g>
);
// dónde lleva cada objeto la cara (para las gafas de sol)
export const CARA: Record<Cosa, [number, number, number]> = {
  malvavisco: [88, -10, 0.8], galleta: [62, 8, 0.85], casco: [-20, -24, 0.9], satelite: [0, -16, 0.8], meteorito: [38, -14, 0.95], cohete: [18, -10, 0.75], luna: [36, 2, 1.1], saturno: [26, -28, 1],
};
