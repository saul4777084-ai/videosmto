// Objetos de los episodios 4 (monstruos), 5 (granja) y 6 (fiesta). El lado izquierdo es el que se muerde.
import React from "react";
import datos4 from "./episodio4.json";
import datos5 from "./episodio5.json";
import datos6 from "./episodio6.json";
import { L, l, TINTA } from "./Tinta";

export type Cosa2 = keyof typeof datos4.objetos | keyof typeof datos5.objetos | keyof typeof datos6.objetos;
// alto = parte de la altura (desde el centro) en la que apoyan los dientes; brazo = hasta dónde entra la pinza
export type Medida = { w: number; h: number; migas: string[]; dentro: string; alto?: number; brazo?: number };

export const MEDIDAS2: Record<Cosa2, Medida> = {
  paleta: { w: 380, h: 240, migas: ["#ff5fa2", "#fff", "#53d8ff"], dentro: "#ffd0e4", alto: 0.42 },
  manzana: { w: 330, h: 260, migas: ["#e0203f", "#fff3c9", "#ff7a88"], dentro: "#fff3c9" },
  escoba: { w: 420, h: 180, migas: ["#ffd23f", "#c98a4b", "#e8a92a"], dentro: "#ffe9a0", alto: 0.42 },
  ataud: { w: 390, h: 216, migas: ["#8a5630", "#5c3518", "#e0ab72"], dentro: "#e0ab72", alto: 0.43 },
  lapida: { w: 330, h: 250, migas: ["#a9b3c9", "#7a859f", "#dfe6f2"], dentro: "#dfe6f2", alto: 0.43 },
  caldero: { w: 310, h: 270, migas: ["#3b4260", "#7ee04a", "#5b6480"], dentro: "#aab4cc", alto: 0.37 },
  campana: { w: 300, h: 270, migas: ["#ffc21f", "#d98f10", "#fff0b0"], dentro: "#fff0b0", alto: 0.42 },
  castillo: { w: 340, h: 340, migas: ["#8f86b8", "#5a4f8a", "#ff5a6c"], dentro: "#cfc8ee" },
  zanahoria: { w: 420, h: 170, migas: ["#ff8a1f", "#ffb35c", "#5fc24a"], dentro: "#ffc98a", alto: 0.26 },
  maiz: { w: 400, h: 170, migas: ["#ffd23f", "#fff0a0", "#6cc24a"], dentro: "#fff6d0", alto: 0.43 },
  bota: { w: 330, h: 260, migas: ["#a8622f", "#ffd23f", "#6f3d1a"], dentro: "#e0ab72", alto: 0.46, brazo: 0.9 },
  celular: { w: 370, h: 200, migas: ["#2b2f45", "#53d8ff", "#ff5fa2"], dentro: "#8fa0c4", alto: 0.48 },
  cubeta: { w: 320, h: 250, migas: ["#9fb0cc", "#dfe9f7", "#6f80a4"], dentro: "#dfe9f7", alto: 0.39 },
  sarten: { w: 430, h: 226, migas: ["#3b4260", "#fff", "#ffc21f"], dentro: "#8f9ab8", alto: 0.42 },
  bici: { w: 430, h: 260, migas: ["#e0303f", "#2b2f45", "#cfd8ea"], dentro: "#cfd8ea", alto: 0.45, brazo: 0.5 },
  tractor: { w: 400, h: 320, migas: ["#e0303f", "#ffd23f", "#2b2f45"], dentro: "#cfd8ea" },
  taco: { w: 330, h: 220, migas: ["#f2b04e", "#6cc24a", "#e0303f"], dentro: "#ffe2a6", alto: 0.38 },
  sandia: { w: 330, h: 250, migas: ["#ff4d5e", "#3da045", "#2b1a1a"], dentro: "#ff4d5e", alto: 0.4 },
  balon: { w: 270, h: 270, migas: ["#fff", "#2b2f45", "#cfd8ea"], dentro: "#cfd8ea" },
  guitarra: { w: 440, h: 220, migas: ["#e08a2e", "#7a3f1a", "#ffe2a6"], dentro: "#ffe2a6", alto: 0.42 },
  tele: { w: 330, h: 270, migas: ["#8a5630", "#53d8ff", "#ffd23f"], dentro: "#8fa0c4", alto: 0.4 },
  ancla: { w: 380, h: 280, migas: ["#5b6480", "#aab4cc", "#3b4260"], dentro: "#cfd8ea", alto: 0.44 },
  refri: { w: 390, h: 240, migas: ["#e8f1fb", "#53d8ff", "#ff5a6c"], dentro: "#b9dcf5", alto: 0.47 },
  barco: { w: 430, h: 320, migas: ["#2f5fd0", "#e0303f", "#fff"], dentro: "#cfd8ea" },
};

export const DIBUJOS2: Record<Cosa2, () => React.ReactNode> = {
  // ---------- monstruos ----------
  paleta: () => (
    <>
      <path d="M30 0 H186" stroke={TINTA} strokeWidth={36} strokeLinecap="round" /><path d="M30 0 H186" stroke="#fff" strokeWidth={16} strokeLinecap="round" />
      <circle cx={-70} r={118} fill="#ff5fa2" {...L} />
      {Array.from({ length: 6 }, (_, k) => <path key={k} transform={`translate(-70 0) rotate(${k * 60})`} d="M0 0 Q56 -14 62 -96 Q22 -124 -14 -112 Q34 -60 0 0 Z" fill={k % 2 ? "#fff" : "#53d8ff"} />)}
      <circle cx={-70} r={118} fill="none" {...L} /><path d="M-156 -40 Q-140 -84 -100 -96" stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" />
      <path d="M50 -4 L84 -44 L98 -8 L132 -34 L122 6 L140 34 L100 20 L80 48 Z" fill="#7b3ff2" {...L} strokeWidth={8} />
    </>
  ),
  manzana: () => (
    <>
      <path d="M70 0 H158" stroke={TINTA} strokeWidth={34} strokeLinecap="round" /><path d="M70 0 H158" stroke="#e0ab72" strokeWidth={14} strokeLinecap="round" />
      <path d="M92 0 Q104 -60 60 -104 Q0 -148 -76 -116 Q-160 -84 -160 0 Q-160 84 -76 116 Q0 148 60 104 Q104 60 92 0 Z" fill="#e0203f" {...L} />
      <path d="M-150 30 Q-90 116 60 92 Q0 134 -72 108 Q-136 84 -150 30" fill="#a3123a" /><path d="M-128 -36 Q-112 -82 -62 -94" stroke="#ffb3bd" strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d="M96 0 Q60 -26 66 -70 Q90 -40 104 -44 Q100 -20 118 0 Q100 20 104 44 Q90 40 66 70 Q60 26 96 0" fill="#8a1230" {...L} strokeWidth={7} />
    </>
  ),
  escoba: () => (
    <>
      <path d="M-40 0 H200" stroke={TINTA} strokeWidth={44} strokeLinecap="round" /><path d="M-40 0 H200" stroke="#a8622f" strokeWidth={22} strokeLinecap="round" /><path d="M0 -6 H120" stroke="#d99a5c" strokeWidth={6} strokeLinecap="round" />
      <path d="M-30 -36 Q-110 -86 -204 -88 L-190 -56 L-208 -30 L-192 0 L-208 30 L-190 56 L-204 88 Q-110 86 -30 36 Z" fill="#ffc933" {...L} />
      <path d="M-60 -30 L-168 -62 M-60 -12 L-172 -20 M-60 10 L-172 20 M-60 28 L-168 60" stroke="#c98a1a" strokeWidth={9} strokeLinecap="round" />
      <path d="M-66 -52 L-28 -36 V36 L-66 52 Z" fill="#e0303f" {...L} strokeWidth={9} />
    </>
  ),
  ataud: () => (
    <>
      <path d="M-190 -62 L-86 -106 L190 -66 V66 L-86 106 L-190 62 Z" fill="#8a5630" {...L} />
      <path d="M-160 -44 L-80 -76 L162 -44 V44 L-80 76 L-160 44 Z" fill="#a86c3e" {...L} strokeWidth={8} />
      <path d="M-120 -36 L20 -36 M60 -18 H130 M-110 34 H-20 M30 30 H110" stroke="#6f4322" strokeWidth={9} strokeLinecap="round" />
      <g transform="translate(-54 0)"><path d="M-34 -4 Q-34 -38 0 -38 Q34 -38 34 -4 Q34 12 20 16 V32 H-20 V16 Q-34 12 -34 -4 Z" fill="#fff3dd" {...L} strokeWidth={7} /><circle cx={-13} cy={-4} r={8} fill={TINTA} /><circle cx={13} cy={-4} r={8} fill={TINTA} /></g>
      {[[-168, 0], [170, -46], [170, 46]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={8} fill="#ffd23f" stroke={TINTA} strokeWidth={5} />)}
    </>
  ),
  lapida: () => (
    <>
      <path d="M-136 96 V-10 Q-136 -120 0 -120 Q136 -120 136 -10 V96 Z" fill="#a9b3c9" {...L} /><path d="M-96 90 V-6 Q-96 -84 0 -84 Q96 -84 96 -6 V90" fill="#c4cde0" {...L} strokeWidth={8} />
      <path d="M100 -80 Q136 -50 130 -4 V90 H104 V-10 Q102 -50 80 -74 Z" fill="#7a859f" opacity={0.7} />
      <g transform="translate(0 -8) scale(1.15)"><path d="M-34 -4 Q-34 -38 0 -38 Q34 -38 34 -4 Q34 12 20 16 V32 H-20 V16 Q-34 12 -34 -4 Z" fill="#7a859f" /><circle cx={-13} cy={-4} r={8} fill="#c4cde0" /><circle cx={13} cy={-4} r={8} fill="#c4cde0" /></g>
      <path d="M-46 56 H46" stroke="#7a859f" strokeWidth={11} strokeLinecap="round" /><path d="M-164 84 H164 V122 H-164 Z" fill="#7a859f" {...L} />
      <path d="M-150 90 q-8 -30 -20 -34 M-138 90 q0 -28 6 -36 M130 90 q4 -26 16 -30" stroke="#5fc24a" strokeWidth={11} fill="none" strokeLinecap="round" />
    </>
  ),
  caldero: () => (
    <>
      <path d="M-92 96 L-110 130 M92 96 L110 130" stroke={TINTA} strokeWidth={30} strokeLinecap="round" />
      <path d="M-124 -72 Q-190 40 -96 104 Q0 146 96 104 Q190 40 124 -72 Z" fill="#3b4260" {...L} /><path d="M-138 34 Q-60 124 120 74 Q70 126 0 124 Q-110 118 -138 34" fill="#262b45" />
      <path d="M-128 -10 Q-122 -34 -112 -50" stroke="#8f9ab8" strokeWidth={15} fill="none" strokeLinecap="round" />
      <rect x={-144} y={-94} width={288} height={42} rx={20} fill="#5b6480" {...L} />
      <path d="M-118 -92 Q-110 -126 -70 -116 Q-40 -146 0 -120 Q50 -140 70 -112 Q112 -118 118 -92 Z" fill="#7ee04a" {...L} /><path d="M40 -76 V-30 q0 20 16 20 q16 0 16 -20 V-76 Z" fill="#7ee04a" {...L} strokeWidth={8} /><circle cx={-30} cy={-112} r={8} fill="#d6ffb0" /><circle cx={40} cy={-108} r={6} fill="#d6ffb0" />
    </>
  ),
  campana: () => (
    <>
      <path d="M-26 -118 Q0 -146 26 -118" fill="none" stroke={TINTA} strokeWidth={34} strokeLinecap="round" /><path d="M-26 -118 Q0 -146 26 -118" fill="none" stroke="#d98f10" strokeWidth={13} strokeLinecap="round" />
      <circle cy={106} r={28} fill="#7a859f" {...L} />
      <path d="M-70 -76 Q-60 -116 0 -116 Q60 -116 70 -76 Q84 20 146 70 V98 H-146 V70 Q-84 20 -70 -76 Z" fill="#ffc21f" {...L} />
      <path d="M50 -80 Q58 20 120 76 H70 Q22 20 20 -106 Q46 -104 50 -80" fill="#d98f10" opacity={0.75} /><path d="M-44 -66 Q-46 0 -76 44" stroke="#fff0b0" strokeWidth={16} fill="none" strokeLinecap="round" /><path d="M-140 66 H140" {...l} strokeWidth={9} />
    </>
  ),
  castillo: () => (
    <>
      {[[-118, 104], [118, 104]].map(([x, w]) => <g key={x}><path d={`M${x - w / 2} 160 V-70 H${x + w / 2} V160 Z`} fill="#8f86b8" {...L} /><path d={`M${x - w / 2 - 14} -66 L${x} -166 L${x + w / 2 + 14} -66 Z`} fill="#e0405c" {...L} /><path d={`M${x - 14} 10 V-22 q14 -20 28 0 V10 Z`} fill="#ffd23f" {...L} strokeWidth={7} /></g>)}
      <path d="M-76 160 V-10 h30 v24 h28 v-24 h36 v24 h28 v-24 h30 V160 Z" fill="#a79ed0" {...L} /><path d="M-36 160 V96 Q0 46 36 96 V160 Z" fill="#4a3a78" {...L} /><path d="M-12 160 V76 M14 160 V76 M-34 118 H34" {...l} strokeWidth={5} />
      <path d="M-150 60 h26 M-140 100 h30 M100 50 h28 M116 96 h26 M-60 60 h20" stroke="#6a5f9a" strokeWidth={9} strokeLinecap="round" />
    </>
  ),
  // ---------- granja ----------
  zanahoria: () => (
    <>
      {[[-26, -34], [0, 0], [26, 34]].map(([a, y]) => <path key={a} transform={`translate(96 ${y * 0.4}) rotate(${a})`} d="M0 0 Q40 -34 108 -14 Q124 0 108 14 Q40 34 0 0 Z" fill="#5fc24a" {...L} strokeWidth={9} />)}
      <path d="M108 0 Q108 -74 50 -78 Q-60 -74 -206 -8 Q-214 0 -206 8 Q-60 74 50 78 Q108 74 108 0 Z" fill="#ff8a1f" {...L} />
      <path d="M-150 22 Q-40 60 50 62 Q92 58 98 14 Q102 70 50 70 Q-60 66 -150 22" fill="#d9640a" /><path d="M20 -70 q-8 22 -2 36 M-50 -50 q-8 16 -2 28 M70 20 q-8 18 0 34 M-20 26 q-6 14 0 24 M-110 -28 q-6 10 -2 18" {...l} stroke="#b84f05" />
      <path d="M-60 -34 Q10 -58 50 -56" stroke="#ffc98a" strokeWidth={12} fill="none" strokeLinecap="round" />
    </>
  ),
  maiz: () => (
    <>
      <path d="M196 0 Q150 -20 110 -16 V16 Q150 20 196 0" fill="#c9e08a" {...L} />
      <path d="M130 0 Q130 -76 40 -78 H-100 Q-196 -70 -196 0 Q-196 70 -100 78 H40 Q130 76 130 0 Z" fill="#ffd23f" {...L} />
      <clipPath id="maizC"><path d="M130 0 Q130 -76 40 -78 H-100 Q-196 -70 -196 0 Q-196 70 -100 78 H40 Q130 76 130 0 Z" /></clipPath>
      <g clipPath="url(#maizC)" stroke="#d99a14" strokeWidth={6}>{[-46, -14, 18, 50].map((y) => <path key={y} d={`M-200 ${y} H140`} />)}{Array.from({ length: 10 }, (_, k) => <path key={k} d={`M${-176 + k * 34} -80 q-14 80 0 160`} fill="none" />)}</g>
      <path d="M-120 -56 H0" stroke="#fff6c0" strokeWidth={11} strokeLinecap="round" />
      <path d="M150 0 Q90 -104 -40 -86 Q30 -50 40 -6 Q70 -10 150 0 Z" fill="#6cc24a" {...L} /><path d="M150 0 Q90 104 -20 88 Q30 60 34 14 Q70 8 150 0 Z" fill="#4fa336" {...L} />
    </>
  ),
  bota: () => (
    <>
      <path d="M-128 -112 H20 Q40 -100 60 -96 H150 V36 H40 Q0 40 -10 80 Q-14 120 -60 122 H-128 Z" fill="#a8622f" {...L} />
      <path d="M150 -110 H112 V50 H150 Q162 50 162 36 V-96 Q162 -110 150 -110 Z" fill="#ffd9a0" {...L} />
      <path d="M-120 -116 H-140 Q-162 -114 -162 -90 V-40 Q-150 -30 -150 0 Q-150 20 -162 34 V104 Q-160 126 -138 126 H-120 Z" fill="#4a2a14" {...L} />
      <path d="M-10 60 Q-30 20 -70 14" {...l} stroke="#6f3d1a" strokeWidth={9} />
      {[-4, 30, 64].map((x) => <path key={x} d={`M${x} 26 L${x + 10} -20 M${x + 12} 26 L${x - 4} -14`} stroke="#ffd23f" strokeWidth={9} strokeLinecap="round" />)}<path d="M-90 -86 H10" stroke="#d99a5c" strokeWidth={13} strokeLinecap="round" />
    </>
  ),
  celular: () => (
    <>
      <rect x={-184} y={-98} width={368} height={196} rx={34} fill="#2b2f45" {...L} /><rect x={-150} y={-76} width={290} height={152} rx={12} fill="#3b8bff" />
      <path d="M-150 76 V20 Q-90 -30 -20 24 Q50 70 140 6 V64 Q140 76 128 76 Z" fill="#7b5cff" />
      {[["#ffd23f", -112, -44], ["#ff5fa2", -52, -44], ["#58e07a", 8, -44], ["#ff8a1f", 68, -44], ["#fff", -112, 14], ["#53d8ff", -52, 14]].map(([c, x, y]) => <rect key={`${x}${y}`} x={Number(x) - 20} y={Number(y) - 20} width={42} height={42} rx={12} fill={String(c)} stroke={TINTA} strokeWidth={5} />)}
      <path d="M160 -24 V24" stroke="#8fa0c4" strokeWidth={9} strokeLinecap="round" /><path d="M20 -76 L-50 76 H-90 L-20 -76 Z" fill="#fff" opacity={0.16} />
    </>
  ),
  cubeta: () => (
    <>
      <path d="M116 -110 Q200 0 116 110" fill="none" stroke={TINTA} strokeWidth={24} /><path d="M116 -110 Q200 0 116 110" fill="none" stroke="#cfd8ea" strokeWidth={8} />
      <path d="M-150 -84 L112 -120 V120 L-150 84 Q-162 0 -150 -84 Z" fill="#9fb0cc" {...L} /><path d="M-148 40 L112 60 V114 L-146 80 Z" fill="#6f80a4" opacity={0.7} />
      <path d="M-96 -92 Q-106 0 -96 90 M20 -108 Q8 0 20 106" {...l} strokeWidth={9} /><path d="M-70 -62 L0 -72" stroke="#fff" strokeWidth={15} strokeLinecap="round" />
      <ellipse cx={114} rx={32} ry={120} fill="#5b6a8c" {...L} /><ellipse cx={122} cy={16} rx={18} ry={84} fill="#53b8ff" />
    </>
  ),
  sarten: () => (
    <>
      <path d="M0 0 H196" stroke={TINTA} strokeWidth={52} strokeLinecap="round" /><path d="M20 0 H196" stroke="#c9502e" strokeWidth={30} strokeLinecap="round" /><circle cx={190} r={8} fill={TINTA} />
      <circle cx={-102} r={110} fill="#3b4260" {...L} /><circle cx={-102} r={84} fill="#565f80" stroke={TINTA} strokeWidth={6} />
      <path d="M-160 -8 Q-168 -50 -122 -50 Q-96 -72 -70 -44 Q-30 -40 -42 -2 Q-26 40 -72 44 Q-104 70 -130 40 Q-172 36 -160 -8 Z" fill="#fff" {...L} strokeWidth={8} /><circle cx={-104} cy={-4} r={27} fill="#ffc21f" stroke={TINTA} strokeWidth={7} /><circle cx={-113} cy={-13} r={7} fill="#fff3c0" />
      <path d="M-196 -40 Q-180 -80 -146 -94" stroke="#aab4cc" strokeWidth={11} fill="none" strokeLinecap="round" />
    </>
  ),
  bici: () => (
    <>
      {[-128, 128].map((x) => <g key={x}><circle cx={x} cy={44} r={80} fill="none" stroke={TINTA} strokeWidth={32} /><circle cx={x} cy={44} r={80} fill="none" stroke="#5b6480" strokeWidth={9} />{[0, 45, 90, 135].map((a) => <path key={a} transform={`translate(${x} 44) rotate(${a})`} d="M-66 0 H66" stroke="#cfd8ea" strokeWidth={5} />)}<circle cx={x} cy={44} r={14} fill="#ffd23f" {...L} strokeWidth={7} /></g>)}
      {[[TINTA, 32], ["#e0303f", 13]].map(([c, w]) => <path key={String(c)} d="M-128 44 L-76 -72 L58 -56 L0 48 L-84 -50 M0 48 L128 44 L58 -56 L44 -96" fill="none" stroke={String(c)} strokeWidth={Number(w)} strokeLinejoin="round" strokeLinecap="round" />)}
      <path d="M-76 -72 L-88 -112 Q-126 -128 -130 -96" fill="none" stroke={TINTA} strokeWidth={24} strokeLinecap="round" /><path d="M-76 -72 L-88 -112 Q-126 -128 -130 -96" fill="none" stroke="#cfd8ea" strokeWidth={8} strokeLinecap="round" />
      <path d="M4 -108 Q50 -122 96 -110 Q90 -88 50 -90 Q14 -88 4 -108 Z" fill="#6f3d1a" {...L} strokeWidth={8} /><circle cy={48} r={20} fill="#cfd8ea" {...L} strokeWidth={7} />
    </>
  ),
  tractor: () => (
    <>
      <path d="M-150 -30 V-100" stroke={TINTA} strokeWidth={30} strokeLinecap="round" /><path d="M-150 -40 V-98" stroke="#8f9ab8" strokeWidth={11} strokeLinecap="round" />
      <path d="M-16 -40 V-146 H146 V-40 Z" fill="#9ff0ff" {...L} /><path d="M-34 -158 H164 V-130 H-34 Z" fill="#e0303f" {...L} /><path d="M66 -130 V-40" {...l} strokeWidth={9} />
      <path d="M-190 -40 H170 V70 H-190 Q-200 70 -200 50 V-20 Q-200 -40 -190 -40 Z" fill="#e0303f" {...L} /><path d="M-196 30 H166 V64 H-190 Z" fill="#a31c30" /><path d="M-170 -14 H-120 M-170 8 H-120" stroke="#ffd23f" strokeWidth={11} strokeLinecap="round" />
      {[[-126, 96, 58], [96, 62, 92]].map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill="#2b2f45" {...L} />{Array.from({ length: 10 }, (_, k) => <path key={k} transform={`translate(${x} ${y}) rotate(${k * 36})`} d={`M0 ${-r + 4} v${r * 0.22}`} stroke="#5b6480" strokeWidth={9} />)}<circle cx={x} cy={y} r={r * 0.5} fill="#ffd23f" {...L} strokeWidth={8} /><circle cx={x} cy={y} r={r * 0.16} fill={TINTA} /></g>)}
    </>
  ),
  // ---------- fiesta ----------
  taco: () => (
    <>
      <path d="M-150 60 Q-158 -112 10 -112 Q168 -106 156 60 Z" fill="#d98f2e" {...L} />
      {[[-128, -20, 34, "#6cc24a"], [-96, -66, 36, "#e0303f"], [-46, -98, 34, "#6cc24a"], [10, -106, 34, "#ffd23f"], [64, -96, 34, "#e0303f"], [110, -60, 34, "#6cc24a"], [138, -12, 28, "#ffd23f"]].map(([x, y, r, c]) => <circle key={`${x}`} cx={Number(x)} cy={Number(y)} r={Number(r)} fill={String(c)} {...L} strokeWidth={9} />)}
      <path d="M-160 104 Q-168 -72 -6 -74 Q156 -72 156 104 Q0 116 -160 104 Z" fill="#ffc45c" {...L} />
      <path d="M-124 40 Q-110 -30 -50 -44" stroke="#ffe9b8" strokeWidth={15} fill="none" strokeLinecap="round" />{[[-40, 10], [30, -20], [70, 40], [-80, 66], [10, 64], [112, 74]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={12} ry={8} fill="#d98f2e" />)}
    </>
  ),
  sandia: () => (
    <>
      <ellipse rx={164} ry={124} fill="#5fc24a" {...L} />
      <clipPath id="sandC"><ellipse rx={158} ry={118} /></clipPath>
      <g clipPath="url(#sandC)" fill="#2c7f38">{[-104, -52, 0, 52, 104].map((y) => <path key={y} d={`M-170 ${y * 0.5} Q-120 ${y * 1.0 - 14} -60 ${y * 1.04 + 4} T60 ${y * 1.04 - 6} T170 ${y * 0.5} Q120 ${y * 1.1 + 12} 60 ${y * 1.1 + 16} T-60 ${y * 1.1 + 22} T-170 ${y * 0.5}`} />)}</g>
      <path d="M-112 -52 Q-84 -86 -34 -94" stroke="#d6ffb0" strokeWidth={15} fill="none" strokeLinecap="round" /><path d="M160 0 Q180 -20 164 -44" {...l} strokeWidth={13} /><ellipse rx={164} ry={124} fill="none" {...L} />
    </>
  ),
  balon: () => (
    <>
      <circle r={133} fill="#fff" {...L} /><clipPath id="balC"><circle r={128} /></clipPath>
      <g clipPath="url(#balC)"><path d="M-128 40 Q0 150 130 30 V140 H-128 Z" fill="#cfd8ea" />
        <path d="M0 -46 L44 -14 L27 38 H-27 L-44 -14 Z" fill="#2b2f45" {...L} strokeWidth={8} />
        {[0, 72, 144, 216, 288].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 -46 V-90" {...l} strokeWidth={8} /><path d="M-34 -104 L0 -88 L34 -104 L30 -150 H-30 Z" fill="#2b2f45" {...L} strokeWidth={8} /><path d="M34 -104 L66 -76" {...l} strokeWidth={8} /><path d="M-34 -104 L-66 -76" {...l} strokeWidth={8} /></g>)}
      </g>
      <circle r={133} fill="none" {...L} />
    </>
  ),
  guitarra: () => (
    <>
      <path d="M40 -19 H176 V19 H40 Z" fill="#6f3d1a" {...L} /><path d="M168 -30 H208 Q218 0 208 30 H168 Z" fill="#a8622f" {...L} />{[-36, 36].map((y) => <g key={y}><circle cx={180} cy={y} r={8} fill="#ffd23f" stroke={TINTA} strokeWidth={5} /><circle cx={200} cy={y} r={8} fill="#ffd23f" stroke={TINTA} strokeWidth={5} /></g>)}
      <path d="M-216 0 Q-216 -106 -120 -106 Q-70 -104 -44 -74 Q-20 -88 14 -80 Q62 -66 62 0 Q62 66 14 80 Q-20 88 -44 74 Q-70 104 -120 106 Q-216 106 -216 0 Z" fill="#e08a2e" {...L} />
      <path d="M-196 40 Q-180 92 -120 92 Q-74 90 -46 58 Q-10 78 30 60 Q-10 86 -44 74 Q-70 104 -120 100 Q-190 98 -196 40" fill="#a8581a" /><circle cx={-46} r={36} fill="#3a1c0a" {...L} strokeWidth={9} /><circle cx={-46} r={48} fill="none" stroke="#ffe2a6" strokeWidth={6} />
      <rect x={-158} y={-36} width={20} height={72} rx={7} fill="#3a1c0a" {...L} strokeWidth={6} />{[-12, -4, 4, 12].map((y) => <path key={y} d={`M-148 ${y} H190`} stroke="#fff3dd" strokeWidth={3} />)}{[80, 104, 128, 152].map((x) => <path key={x} d={`M${x} -15 V15`} stroke="#ffd23f" strokeWidth={4} />)}
      <path d="M-180 -48 Q-166 -78 -130 -84" stroke="#ffcf8a" strokeWidth={13} fill="none" strokeLinecap="round" />
    </>
  ),
  tele: () => (
    <>
      <path d="M0 -80 L-54 -134 M10 -80 L70 -130" {...l} strokeWidth={13} /><circle cx={-54} cy={-130} r={11} fill="#ffd23f" {...L} strokeWidth={6} /><circle cx={70} cy={-128} r={11} fill="#ffd23f" {...L} strokeWidth={6} />
      <path d="M-104 112 L-120 134 M104 112 L120 134" {...l} strokeWidth={20} />
      <rect x={-164} y={-88} width={328} height={206} rx={34} fill="#a86c3e" {...L} /><rect x={-134} y={-62} width={206} height={154} rx={36} fill="#cfd8ea" {...L} />
      <clipPath id="teleC"><rect x={-122} y={-50} width={182} height={130} rx={28} /></clipPath><g clipPath="url(#teleC)">{["#fff", "#ffd23f", "#53d8ff", "#58e07a", "#ff5fa2", "#e0303f"].map((c, k) => <rect key={c} x={-122 + k * 31} y={-50} width={32} height={130} fill={c} />)}<path d="M-20 -60 L-90 90 H-130 V-60 Z" fill="#fff" opacity={0.25} /></g>
      <circle cx={116} cy={-34} r={22} fill="#ffd23f" {...L} strokeWidth={8} /><path d="M116 -34 L128 -46" {...l} /><circle cx={116} cy={20} r={16} fill="#cfd8ea" {...L} strokeWidth={8} /><path d="M98 60 H134 M98 78 H134" {...l} />
    </>
  ),
  ancla: () => (
    <>
      <circle cx={146} r={34} fill="none" stroke={TINTA} strokeWidth={34} /><circle cx={146} r={34} fill="none" stroke="#aab4cc" strokeWidth={13} />
      {[[TINTA, 58], ["#5b6480", 36]].map(([c, w]) => <g key={String(c)} stroke={String(c)} strokeWidth={Number(w)} fill="none" strokeLinecap="round"><path d="M108 0 H-140" /><path d="M66 -62 V62" /><path d="M-30 -104 Q-154 -90 -154 0 Q-154 90 -30 104" strokeLinejoin="round" /></g>)}
      {[1, -1].map((s) => <path key={s} d={`M-62 ${s * 78} L26 ${s * 104} L-52 ${s * 138} Z`} fill="#5b6480" {...L} />)}
      <path d="M80 -8 H-120 M-150 -40 Q-136 -76 -96 -92" stroke="#aab4cc" strokeWidth={9} fill="none" strokeLinecap="round" />
    </>
  ),
  refri: () => (
    <>
      <rect x={-192} y={-116} width={384} height={232} rx={32} fill="#dbe9f7" {...L} /><path d="M-186 66 H186 V84 Q186 110 160 110 H-160 Q-186 110 -186 84 Z" fill="#a9c0dc" />
      <path d="M74 -114 V114" {...l} strokeWidth={11} />
      <path d="M36 -78 H-34 M112 -78 H156" stroke={TINTA} strokeWidth={28} strokeLinecap="round" /><path d="M36 -78 H-34 M112 -78 H156" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
      <rect x={-140} y={-46} width={78} height={66} rx={6} fill="#ffd23f" {...L} strokeWidth={7} transform="rotate(-6 -100 -10)" /><path d="M-124 -22 h40 M-122 -4 h26" {...l} strokeWidth={5} />
      <circle cx={-20} cy={6} r={17} fill="#ff5a6c" {...L} strokeWidth={7} /><path d="M20 30 l10 -20 l10 20 l-20 -12 h22 Z" fill="#58e07a" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" /><path d="M-166 -84 H-90" stroke="#fff" strokeWidth={13} strokeLinecap="round" />
    </>
  ),
  barco: () => (
    <>
      {[[-52, -150], [40, -138]].map(([x, y]) => <g key={x}><path d={`M${x - 24} -40 L${x - 20} ${y} H${x + 28} L${x + 24} -40 Z`} fill="#ffb020" {...L} /><path d={`M${x - 21} ${y + 6} H${x + 27} V${y + 32} H${x - 22} Z`} fill="#2b2f45" /></g>)}
      <path d="M-120 -14 V-62 H124 V-14 Z" fill="#fff" {...L} /><path d="M-160 24 V-20 H168 V24 Z" fill="#fff" {...L} />{[-88, -44, 0, 44, 88].map((x) => <circle key={x} cx={x} cy={-38} r={11} fill="#53d8ff" stroke={TINTA} strokeWidth={6} />)}{[-120, -72, -24, 24, 72, 120].map((x) => <rect key={x} x={x - 12} y={-6} width={24} height={18} rx={5} fill="#53d8ff" stroke={TINTA} strokeWidth={5} />)}
      <path d="M-212 20 H206 L166 130 Q160 148 140 148 H-130 Q-156 146 -166 124 Z" fill="#2f5fd0" {...L} /><path d="M-180 96 H178 L164 132 Q158 144 140 144 H-130 Q-152 142 -162 122 Z" fill="#e0303f" /><path d="M-170 48 H120" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
    </>
  ),
};
