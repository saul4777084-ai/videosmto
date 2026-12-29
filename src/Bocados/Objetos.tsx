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
  dona: { w: 290, h: 270, migas: ["#ff7fb4", "#e2a55c", "#ffd23f"], dentro: "#f7d9a0" },
  hueso: { w: 380, h: 190, migas: ["#fffaf0", "#e6dcc6", "#ffd9d9"], dentro: "#ff9d9d" },
  telescopio: { w: 390, h: 190, migas: ["#7b3ff2", "#ffd23f", "#9ff0ff"], dentro: "#cfd8ea" },
  rover: { w: 370, h: 250, migas: ["#f0f3fb", "#ffb020", "#3b4666"], dentro: "#8fa0c4" },
  ovni: { w: 400, h: 230, migas: ["#ff5fd2", "#9ff0ff", "#58e07a"], dentro: "#c6ff5a" },
  diamante: { w: 310, h: 270, migas: ["#9ff0ff", "#fff", "#53c8f5"], dentro: "#eaffff" },
  marte: { w: 310, h: 300, migas: ["#e0623a", "#a83a22", "#ffb08a"], dentro: "#ffb35c" },
  jupiter: { w: 360, h: 340, migas: ["#e8b98a", "#fff0d9", "#b8653f"], dentro: "#fff0d9" },
  hamburguesa: { w: 310, h: 250, migas: ["#f2b04e", "#6cc24a", "#e0303f"], dentro: "#ffe2a6" },
  coco: { w: 280, h: 270, migas: ["#7a4a2a", "#fff", "#a3683c"], dentro: "#ffffff" },
  tronco: { w: 390, h: 190, migas: ["#b9763c", "#ffdca0", "#7a4a2a"], dentro: "#ffdca0" },
  ladrillo: { w: 350, h: 190, migas: ["#d9552f", "#a83a20", "#ff9a70"], dentro: "#ff9a70" },
  candado: { w: 350, h: 240, migas: ["#ffc21f", "#d98f10", "#cfd8ea"], dentro: "#fff0b0" },
  yunque: { w: 390, h: 230, migas: ["#5b6480", "#3b4260", "#cfd8ea"], dentro: "#cfd8ea" },
  caja: { w: 310, h: 280, migas: ["#4a8f7a", "#cfd8ea", "#ffd23f"], dentro: "#cfd8ea" },
  auto: { w: 420, h: 230, migas: ["#e0303f", "#9ff0ff", "#3b4666"], dentro: "#cfd8ea" },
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
  dona: () => (
    <>
      <path fillRule="evenodd" d="M0 -132 A142 132 0 1 1 -0.1 -132 Z M0 -44 A46 44 0 1 0 0.1 -44 Z" fill="#e2a55c" {...L} />
      <path fillRule="evenodd" d="M0 -124 Q100 -124 126 -40 Q142 20 104 40 Q88 84 48 74 Q10 112 -26 82 Q-74 96 -92 48 Q-140 30 -126 -36 Q-100 -122 0 -124 Z M0 -50 A52 50 0 1 0 0.1 -50 Z" fill="#ff7fb4" {...L} strokeWidth={7} />
      {[[-84, -48, 30, "#ffd23f"], [-40, -92, -20, "#53d8ff"], [22, -88, 60, "#fff"], [76, -62, 10, "#58e07a"], [98, -6, 80, "#ffd23f"], [70, 36, -30, "#53d8ff"], [-80, 14, 70, "#fff"], [-54, 54, 10, "#58e07a"], [6, 74, -50, "#ffd23f"]].map(([x, y, a, c]) => <rect key={`${x}`} x={-15} y={-6} width={30} height={12} rx={6} transform={`translate(${x} ${y}) rotate(${a})`} fill={String(c)} stroke={TINTA} strokeWidth={4} />)}
    </>
  ),
  hueso: () => (
    <>
      <path d="M-104 -34 H104 Q96 -92 146 -92 Q192 -88 184 -38 Q196 -8 184 12 Q196 88 146 92 Q98 92 104 34 H-104 Q-96 92 -146 92 Q-192 88 -184 38 Q-196 8 -184 -12 Q-196 -88 -146 -92 Q-98 -92 -104 -34 Z" fill="#fffaf0" {...L} />
      <path d="M-104 10 Q0 26 104 10 V28 H-104 Z M-180 44 Q-150 74 -112 50 Q-106 84 -146 86 Q-178 84 -180 44 M180 44 Q150 74 112 50 Q106 84 146 86 Q178 84 180 44" fill="#e6dcc6" />
      <path d="M-60 -16 H30 M54 -16 h8" stroke="#fff" strokeWidth={13} strokeLinecap="round" />
    </>
  ),
  telescopio: () => (
    <>
      <path d="M96 -40 H190 V40 H96 Z" fill="#5b6a92" {...L} /><path d="M-40 -62 L110 -52 V52 L-40 62 Z" fill="#9d6bff" {...L} />
      <path d="M-150 -78 L-30 -70 V70 L-150 78 Z" fill="#7b3ff2" {...L} /><path d="M-150 28 L-30 26 V70 L-150 78 Z M-24 26 L106 20 V48 L-24 58 Z" fill="#4a1fb8" opacity={0.6} />
      <rect x={-190} y={-93} width={46} height={186} rx={16} fill="#ffd23f" {...L} /><rect x={-46} y={-74} width={24} height={148} rx={10} fill="#ffd23f" {...L} strokeWidth={8} />
      <path d="M-128 -44 L-54 -40 M-8 -36 L60 -32" stroke="#d9c6ff" strokeWidth={13} strokeLinecap="round" />
      <path transform="translate(-92 0) scale(1.5)" d="M0 -18 Q3 -3 18 0 Q3 3 0 18 Q-3 3 -18 0 Q-3 -3 0 -18 Z" fill="#ffd23f" />
    </>
  ),
  rover: () => (
    <>
      <path d="M40 -40 V-104" {...l} strokeWidth={26} /><path d="M40 -40 V-104" stroke="#cfd8ea" strokeWidth={11} />
      <rect x={-6} y={-122} width={100} height={50} rx={14} fill="#f0f3fb" {...L} /><circle cx={18} cy={-97} r={14} fill="#53d8ff" {...L} strokeWidth={7} /><circle cx={62} cy={-97} r={10} fill={TINTA} />
      <path d="M-184 -46 H150 L174 -18 H-170 Z" fill="#3b6bff" {...L} /><path d="M-110 -44 l10 24 M-40 -44 l10 24 M100 -44 l12 24" {...l} strokeWidth={5} />
      <rect x={-150} y={-18} width={300} height={72} rx={20} fill="#f0f3fb" {...L} /><path d="M-142 26 H142 V40 Q140 48 130 48 H-130 Q-142 48 -142 40 Z" fill="#c3cde6" />
      <rect x={-112} y={-4} width={70} height={36} rx={8} fill="#ffb020" {...L} strokeWidth={7} /><path d="M10 14 h90" {...l} />
      {[-124, 0, 124].map((x) => <g key={x}><circle cx={x} cy={82} r={43} fill="#3b4666" {...L} /><circle cx={x} cy={82} r={17} fill="#cfd8ea" {...L} strokeWidth={7} /><path d={`M${x} 48 v12 M${x} 104 v12 M${x - 34} 82 h12 M${x + 22} 82 h12`} {...l} stroke="#8fa0c4" /></g>)}
    </>
  ),
  ovni: () => (
    <>
      <path d="M-92 -20 Q-88 -114 0 -116 Q88 -114 92 -20 Z" fill="#9ff0ff" {...L} /><path d="M-62 -40 Q-56 -86 -18 -96" stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" />
      <ellipse cy={18} rx={200} ry={66} fill="#ff5fd2" {...L} /><path d="M-190 26 Q-120 96 0 94 Q120 96 190 26 Q150 74 0 76 Q-150 74 -190 26" fill="#b62f97" />
      <path d="M-96 -20 Q0 14 96 -20" {...l} strokeWidth={10} />
      {[-136, -70, 0, 70, 136].map((x, i) => <circle key={x} cx={x} cy={34 - (Math.abs(x) / 136) * 14} r={17} fill={i % 2 ? "#fff" : "#ffd23f"} {...L} strokeWidth={7} />)}
      <path d="M-60 80 L-84 112 M60 80 L84 112" {...l} strokeWidth={14} />
    </>
  ),
  diamante: () => (
    <>
      <path d="M-154 -44 L-88 -132 H88 L154 -44 L0 136 Z" fill="#53c8f5" {...L} />
      <path d="M-88 -132 L-52 -44 H-154 Z M52 -44 L88 -132 L0 -132 Z" fill="#c9f8ff" /><path d="M-52 -44 H52 L0 136 Z" fill="#9ff0ff" /><path d="M52 -44 H154 L0 136 Z" fill="#2aa3dd" /><path d="M-88 -132 H0 L-52 -44 Z" fill="#eaffff" />
      <path d="M-154 -44 H154 M-88 -132 L-52 -44 L0 -132 L52 -44 L88 -132 M-52 -44 L0 136 L52 -44" {...l} />
      <path d="M-154 -44 L-88 -132 H88 L154 -44 L0 136 Z" fill="none" {...L} />
      <path transform="translate(-92 -78) scale(1.5)" d="M0 -18 Q3 -3 18 0 Q3 3 0 18 Q-3 3 -18 0 Q-3 -3 0 -18 Z" fill="#fff" />
    </>
  ),
  marte: () => (
    <>
      <circle r={150} fill="#e0623a" {...L} />
      <path d="M-70 -126 Q0 -96 76 -122 Q40 -146 0 -146 Q-40 -146 -70 -126" fill="#fff" />
      <path d="M-140 -30 Q-60 -66 10 -40 Q70 -20 138 -46 Q146 0 140 24 Q70 0 0 14 Q-80 24 -142 10 Z" fill="#a83a22" opacity={0.75} />
      <path d="M-128 66 Q0 140 140 40 Q118 142 0 144 Q-92 142 -128 66" fill="#a83a22" />
      <path d="M-96 40 q40 -16 70 4 q40 18 90 -2" {...l} strokeWidth={9} />
      {[[-88, -70, 18], [78, -78, 22], [70, 74, 24], [-40, 92, 20], [16, -74, 12]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.8} fill="#a83a22" stroke={TINTA} strokeWidth={6} />)}
      <circle r={150} fill="none" {...L} />
    </>
  ),
  jupiter: () => (
    <>
      <clipPath id="jup"><circle r={168} /></clipPath>
      <circle r={168} fill="#fff0d9" {...L} />
      <g clipPath="url(#jup)">
        <path d="M-180 -120 Q-60 -96 60 -118 T180 -112 V-74 Q60 -90 -40 -70 T-180 -80 Z" fill="#e8b98a" /><path d="M-180 -48 Q-80 -24 20 -46 T180 -40 V6 Q80 -12 -20 8 T-180 0 Z" fill="#b8653f" />
        <path d="M-180 36 Q-60 60 40 38 T180 44 V70 Q60 60 -40 78 T-180 66 Z" fill="#e8b98a" /><path d="M-180 104 Q0 128 180 100 V180 H-180 Z" fill="#c98455" />
      </g>
      <ellipse cx={-52} cy={52} rx={48} ry={30} fill="#e0431b" stroke={TINTA} strokeWidth={8} /><ellipse cx={-52} cy={52} rx={24} ry={12} fill="#ff8a5c" />
      <circle r={168} fill="none" {...L} />
    </>
  ),
  hamburguesa: () => (
    <>
      <path d="M-142 62 H142 Q148 120 100 122 H-100 Q-148 120 -142 62 Z" fill="#e39a3a" {...L} />
      <path d="M-152 26 H152 Q162 70 138 72 H-138 Q-162 70 -152 26 Z" fill="#7a3f22" {...L} />
      <path d="M-150 8 H150 L110 34 L84 60 L50 34 H-20 L-54 58 L-86 34 H-130 Z" fill="#ffd23f" {...L} strokeWidth={9} />
      <path d="M-146 -16 H146 V8 H-146 Z" fill="#e0303f" {...L} strokeWidth={9} />
      <path d="M-154 -30 Q-130 6 -104 -12 Q-78 10 -52 -10 Q-26 10 0 -10 Q26 10 52 -10 Q78 10 104 -12 Q130 6 154 -30 Z" fill="#6cc24a" {...L} strokeWidth={9} />
      <path d="M-148 -28 Q-150 -122 0 -124 Q150 -122 148 -28 Z" fill="#f2b04e" {...L} /><path d="M-112 -62 Q-92 -96 -40 -102" stroke="#ffe2a6" strokeWidth={15} fill="none" strokeLinecap="round" />
      {[[-30, -78, 20], [30, -96, -20], [70, -66, 40], [14, -56, 0], [108, -54, 60], [-76, -50, -30]].map(([x, y, a]) => <ellipse key={x} cx={x} cy={y} rx={12} ry={7} transform={`rotate(${a} ${x} ${y})`} fill="#fff3d0" stroke={TINTA} strokeWidth={4} />)}
    </>
  ),
  coco: () => (
    <>
      <ellipse rx={138} ry={132} fill="#7a4a2a" {...L} /><path d="M-96 78 Q0 138 104 70 Q80 126 0 126 Q-70 124 -96 78" fill="#54301a" />
      {[[-90, -40, 60], [-40, -80, 84], [-104, 20, 70], [-30, 90, 90], [30, 40, 60], [-60, 40, 60], [20, -106, 60]].map(([x, y, w]) => <path key={x} d={`M${x} ${y} q${w / 2} -16 ${w} 2`} fill="none" stroke="#a3683c" strokeWidth={9} strokeLinecap="round" />)}
      {[[66, -46], [104, -8], [62, 6]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={15} ry={18} fill="#2e180c" />)}
      {[[-60, -122, -20], [20, -136, 8], [92, -104, 30], [-126, 50, -100], [60, 122, 150]].map(([x, y, a]) => <path key={x} transform={`translate(${x} ${y}) rotate(${a})`} d="M-10 6 L-14 -14 M0 4 L2 -18 M10 6 L16 -12" {...l} strokeWidth={6} />)}
    </>
  ),
  tronco: () => (
    <>
      <path d="M-160 -88 H160 Q196 -80 196 0 Q196 80 160 88 H-160 Z" fill="#8a5630" {...L} />
      <path d="M-120 -50 H-10 M30 -56 H140 M-60 -12 H90 M124 -14 H170 M-116 30 H-30 M20 36 H150 M-60 62 H60" stroke="#5c3518" strokeWidth={11} strokeLinecap="round" />
      <path d="M40 -86 Q46 -122 88 -124 L104 -92" fill="#8a5630" {...L} /><path d="M92 -118 Q130 -150 150 -116 Q124 -96 92 -118" fill="#6cc24a" {...L} strokeWidth={8} />
      <ellipse cx={-160} rx={35} ry={88} fill="#ffdca0" {...L} /><ellipse cx={-160} rx={21} ry={58} fill="none" stroke="#c98a4b" strokeWidth={7} /><ellipse cx={-160} rx={8} ry={26} fill="none" stroke="#c98a4b" strokeWidth={7} />
    </>
  ),
  ladrillo: () => (
    <>
      <path d="M-174 -50 L-130 -94 H174 V46 L132 92 H-174 Z" fill="#d9552f" {...L} />
      <path d="M-174 -50 L-130 -94 H174 L132 -50 Z" fill="#ff7f55" {...L} strokeWidth={8} /><path d="M132 -50 L174 -94 V46 L132 92 Z" fill="#a83a20" {...L} strokeWidth={8} />
      {[-88, -10, 68].map((x) => <ellipse key={x} cx={x + 20} cy={-72} rx={26} ry={10} fill="#7a2412" stroke={TINTA} strokeWidth={6} />)}
      <path d="M-140 -16 H-60 M40 60 H100 M-120 56 h30" stroke="#ff9a70" strokeWidth={12} strokeLinecap="round" />{[[-20, 10], [60, -10], [-100, 24], [8, 54]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={8} fill="#a83a20" />)}
    </>
  ),
  candado: () => (
    <>
      <path d="M40 -66 H100 Q152 -66 152 0 Q152 66 100 66 H40" fill="none" stroke={TINTA} strokeWidth={56} /><path d="M40 -66 H100 Q152 -66 152 0 Q152 66 100 66 H40" fill="none" stroke="#cfd8ea" strokeWidth={31} /><path d="M60 -74 H100 Q144 -74 150 -30" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      <rect x={-174} y={-118} width={236} height={236} rx={36} fill="#ffc21f" {...L} /><path d="M-166 60 H54 V84 Q52 110 30 110 H-140 Q-164 110 -166 84 Z" fill="#d98f10" />
      <path d="M-144 -76 Q-140 -92 -120 -92 H-50" stroke="#fff0b0" strokeWidth={15} fill="none" strokeLinecap="round" />
      <circle cx={-56} cy={-12} r={27} fill={TINTA} /><path d="M-68 -6 L-78 54 H-34 L-44 -6 Z" fill={TINTA} />
    </>
  ),
  yunque: () => (
    <>
      <path d="M-184 -108 H100 Q160 -104 192 -84 Q160 -30 70 -24 Q44 10 66 44 Q120 56 128 108 H-130 Q-122 56 -70 44 Q-48 10 -74 -24 H-160 Q-184 -30 -184 -60 Z" fill="#5b6480" {...L} />
      <path d="M-184 -108 H100 Q160 -104 192 -84 H-184 Z" fill="#8f9ab8" {...L} strokeWidth={8} /><path d="M-122 84 H122 L128 108 H-130 Z" fill="#3b4260" /><path d="M-150 -60 H-20" stroke="#aab4cc" strokeWidth={13} strokeLinecap="round" />
      <path d="M-20 -10 Q-34 14 -28 40" stroke="#8f9ab8" strokeWidth={12} fill="none" strokeLinecap="round" />
    </>
  ),
  caja: () => (
    <>
      <path d="M-124 116 h44 v26 h-44 z M80 116 h44 v26 h-44 z" fill="#3b4260" {...L} />
      <rect x={-153} y={-138} width={306} height={262} rx={26} fill="#4a8f7a" {...L} /><rect x={-122} y={-108} width={244} height={202} rx={16} fill="#6fbfa5" {...L} strokeWidth={9} />
      <path d="M-104 -70 Q-102 -90 -80 -90 H-20" stroke="#c4f0e0" strokeWidth={12} fill="none" strokeLinecap="round" />
      <circle cx={26} cy={-8} r={62} fill="#cfd8ea" {...L} />{Array.from({ length: 12 }, (_, k) => <path key={k} transform={`translate(26 -8) rotate(${k * 30})`} d="M0 -50 V-40" {...l} strokeWidth={6} />)}<circle cx={26} cy={-8} r={26} fill="#ffd23f" {...L} strokeWidth={8} /><path d="M26 -8 L42 -26" {...l} />
      <path d="M-86 -34 V20" stroke={TINTA} strokeWidth={34} strokeLinecap="round" /><path d="M-86 -34 V20" stroke="#ffd23f" strokeWidth={15} strokeLinecap="round" />
    </>
  ),
  auto: () => (
    <>
      <path d="M-120 -14 Q-80 -104 -30 -108 H50 Q100 -104 134 -14 Z" fill="#e0303f" {...L} /><path d="M-86 -20 Q-60 -78 -24 -82 H0 V-20 Z M20 -82 H46 Q76 -78 98 -20 H20 Z" fill="#9ff0ff" {...L} strokeWidth={8} />
      <path d="M-206 52 V6 Q-200 -14 -160 -18 H150 Q204 -10 206 30 V52 Q204 66 190 66 H-190 Q-206 66 -206 52 Z" fill="#e0303f" {...L} /><path d="M-200 40 H200 V52 Q200 60 190 60 H-190 Q-200 60 -200 52 Z" fill="#a31c30" />
      <circle cx={-182} cy={14} r={17} fill="#ffe06b" {...L} strokeWidth={7} /><path d="M192 6 v22" stroke="#ffb020" strokeWidth={14} strokeLinecap="round" /><path d="M36 4 h28" {...l} />
      {[-116, 116].map((x) => <g key={x}><circle cx={x} cy={62} r={48} fill="#2b2f45" {...L} /><circle cx={x} cy={62} r={22} fill="#cfd8ea" {...L} strokeWidth={7} /></g>)}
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
  dona: [0, 0, 1], hueso: [0, 0, 1], telescopio: [0, 0, 1], rover: [0, 0, 1], ovni: [0, 0, 1], diamante: [0, 0, 1], marte: [0, 0, 1], jupiter: [0, 0, 1],
  hamburguesa: [0, 0, 1], coco: [0, 0, 1], tronco: [0, 0, 1], ladrillo: [0, 0, 1], candado: [0, 0, 1], yunque: [0, 0, 1], caja: [0, 0, 1], auto: [0, 0, 1],
};
