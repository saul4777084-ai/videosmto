import React from "react";
import { random } from "remotion";
import { TINTA } from "./Objetos";
import { Quien } from "./tiempo";

const L = { stroke: TINTA, strokeWidth: 13, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const l = { stroke: TINTA, strokeWidth: 8, strokeLinejoin: "round", strokeLinecap: "round", fill: "none" } as const;

export type Animo = "normal" | "goloso" | "esfuerzo" | "dolor" | "feliz";
export type Pose = { abre: number; animo: Animo; dolor: number; rotos: boolean; grietas: number; f: number; muelas?: boolean };

// ---------- ojo ----------
const Ojo: React.FC<{ x: number; y: number; r: number; iris: string; pose: Pose; parpado?: string; semilla?: number }> = ({ x, y, r, iris, pose, parpado = "#0000", semilla = 0 }) => {
  const { animo, dolor, f } = pose;
  const parpadea = (f + semilla * 17) % 78 < 4;
  if (animo === "dolor") return <path d={`M${x - r * 0.7} ${y - r * 0.6} L${x + r * 0.6} ${y} L${x - r * 0.7} ${y + r * 0.6}`} {...l} strokeWidth={15} />;
  if (animo === "feliz" || parpadea) return <path d={`M${x - r * 0.8} ${y + r * 0.2} Q${x} ${y - r * 0.9} ${x + r * 0.8} ${y + r * 0.2}`} {...l} strokeWidth={14} />;
  const tiembla = animo === "esfuerzo" ? Math.sin(f * 2.7) * 4 * dolor : 0;
  const pr = r * (animo === "goloso" ? 0.62 : animo === "esfuerzo" ? 0.5 - dolor * 0.24 : 0.5);
  const px = x + r * 0.26 + tiembla;
  const py = y + r * (animo === "goloso" ? 0.18 : 0.1);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff" {...L} />
      {animo === "esfuerzo" && dolor > 0.35 && (
        <g stroke="#ff4d5e" strokeWidth={5} fill="none" strokeLinecap="round" opacity={Math.min(1, (dolor - 0.35) * 3)}>
          {[0.5, 1.6, 2.8, 3.9, 5.2].map((a) => <path key={a} d={`M${x + Math.cos(a) * r * 0.9} ${y + Math.sin(a) * r * 0.9} l${-Math.cos(a) * r * 0.2 + 5} ${-Math.sin(a) * r * 0.2} l${-Math.cos(a) * r * 0.2 - 5} ${-Math.sin(a) * r * 0.2 + 4}`} />)}
        </g>
      )}
      <circle cx={px} cy={py} r={pr} fill={iris} stroke={TINTA} strokeWidth={6} />
      <circle cx={px + 2} cy={py} r={pr * 0.55} fill={TINTA} />
      <circle cx={px - pr * 0.3} cy={py - pr * 0.4} r={pr * 0.3} fill="#fff" />
      {animo === "esfuerzo" && <path d={`M${x - r} ${y - r * 0.15} Q${x} ${y - r * 1.5} ${x + r} ${y - r * 0.15 + r * 0.2 * dolor} Z`} fill={parpado} {...L} strokeWidth={9} />}
    </g>
  );
};

const Sudor: React.FC<{ x: number; y: number; pose: Pose }> = ({ x, y, pose }) => {
  if (!(pose.animo === "esfuerzo" || (pose.muelas && pose.animo === "dolor")) || pose.dolor < 0.2) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const t = ((pose.f + i * 9) % 26) / 26;
        return <path key={i} transform={`translate(${x - i * 46 - t * 34} ${y - i * 26 + t * 110 - 40}) rotate(18) scale(${0.8 + 0.3 * pose.dolor})`} d="M0 -26 Q22 6 0 18 Q-22 6 0 -26 Z" fill="#6fe3ff" stroke={TINTA} strokeWidth={6} opacity={1 - t * t} />;
      })}
    </>
  );
};

// ---------- dientes ----------
type Diente = [number, number, number]; // x, ancho, alto
const Dientes: React.FC<{ lista: Diente[]; arriba: boolean; punta: boolean; color?: string; pose: Pose; y: number }> = ({ lista, arriba, punta, color = "#fff", pose, y }) => (
  <>
    {lista.map(([x, w, h], i) => {
      const s = arriba ? 1 : -1;
      const roto = pose.rotos && i >= lista.length - (arriba ? 2 : 1);
      const delante = i >= lista.length - 3;
      if (roto) return <path key={i} d={`M${x} ${y - 4 * s} V${y + h * 0.34 * s} l${w * 0.25} ${-h * 0.18 * s} l${w * 0.22} ${h * 0.24 * s} l${w * 0.25} ${-h * 0.24 * s} L${x + w} ${y + h * 0.2 * s} V${y - 4 * s} Z`} fill={color} {...L} strokeWidth={7} />;
      if (pose.muelas && !punta && i < lista.length - 2)
        return (
          <g key={i}>
            <path d={`M${x} ${y - 6 * s} V${y + (h - 16) * s} q${w * 0.05} ${20 * s} ${w * 0.27} ${16 * s} q${w * 0.18} ${-13 * s} ${w * 0.36} 0 q${w * 0.22} ${4 * s} ${w * 0.27} ${-16 * s} L${x + w} ${y - 6 * s} Z`} fill={color} {...L} strokeWidth={8} />
            <path d={`M${x + w * 0.5} ${y + (h - 16) * s} v${-13 * s}`} {...l} strokeWidth={5} />
            <path d={`M${x + w * 0.24} ${y + 14 * s} v${(h - 38) * s}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          </g>
        );
      const d = punta ? `M${x} ${y - 5 * s} L${x + w * 0.62} ${y + h * s} L${x + w} ${y - 5 * s} Z` : `M${x} ${y - 5 * s} V${y + (h - 13) * s} q0 ${13 * s} 13 ${13 * s} h${w - 26} q13 0 13 ${-13 * s} V${y - 5 * s} Z`;
      return (
        <g key={i}>
          <path d={d} fill={color} {...L} strokeWidth={8} />
          {delante && pose.grietas > 0.15 && <path d={`M${x + w * 0.5} ${y} l${-w * 0.16} ${h * 0.28 * s} l${w * 0.24} ${h * 0.2 * s}${pose.grietas > 0.6 ? ` l${-w * 0.2} ${h * 0.26 * s}` : ""}`} {...l} strokeWidth={5} />}
        </g>
      );
    })}
  </>
);

const fila = (x0: number, n: number, w: number, h: number, hueco = 0, crece = 0): Diente[] => Array.from({ length: n }, (_, i) => [x0 + i * (w + hueco), w, h + i * crece]);

// ---------- personajes ----------
// Bisagra en (360, 600). La línea de los labios es y = 600; miran a la derecha.
type Ficha = {
  morro: number; // x de la punta de los labios
  piel: string;
  boca: string;
  Cuerpo: React.FC<{ pose: Pose }>;
  Arriba: React.FC<{ pose: Pose }>;
  Abajo: React.FC<{ pose: Pose }>;
  sup: Diente[];
  inf: Diente[];
  punta: boolean;
  colorDiente?: string;
  sudor: [number, number];
  encia?: string;
};

const Traje: React.FC<{ color: string; sombra: string; aro: string; parche: React.ReactNode }> = ({ color, sombra, aro, parche }) => (
  <g>
    <path d="M-260 1300 Q-230 960 60 900 H470 Q640 940 690 1300 Z" fill={color} {...L} />
    <path d="M430 910 Q600 960 640 1300 H500 Q500 1040 380 920 Z" fill={sombra} />
    <path d="M-60 960 Q-120 1100 -110 1300 M520 985 Q560 1120 556 1300" {...l} />
    <ellipse cx={270} cy={890} rx={236} ry={52} fill={aro} {...L} />
    <ellipse cx={270} cy={874} rx={190} ry={34} fill={TINTA} />
    <g transform="translate(330 1040)">{parche}</g>
  </g>
);

const FICHAS: Record<Exclude<Quien, "agujero">, Ficha> = {
  astronauta: {
    morro: 700, piel: "#ffc79a", boca: "#7a1535", punta: false, sudor: [500, 330],
    sup: fila(424, 5, 52, 56), inf: fila(424, 5, 50, 50),
    Cuerpo: () => (
      <>
        <Traje color="#fff" sombra="#cdd5ec" aro="#ff7a2f" parche={<><circle r={54} fill="#3b5bff" {...L} strokeWidth={9} /><path d="M-54 14 Q0 -30 54 -6" stroke="#ff4d5e" strokeWidth={12} fill="none" /><path d="M0 -30 l7 15 16 1 -12 11 4 16 -15 -9 -15 9 4 -16 -12 -11 16 -1 Z" fill="#fff" /></>} />
        <path d="M150 640 H420 V880 Q280 910 150 880 Z" fill="#f0a878" {...L} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M330 690 Q190 690 160 520 Q130 210 400 190 Q610 180 660 340 Q672 400 676 440 Q780 420 784 500 Q782 562 704 556 Q714 596 696 606 H372 Z" fill="#ffc79a" {...L} />
        <path d="M676 440 Q780 420 784 500 Q782 562 704 556 Q660 548 664 500" fill="#ff9d86" {...L} />
        <circle cx={748} cy={470} r={11} fill="#fff" opacity={0.8} />
        <path d="M664 336 Q610 170 400 168 Q120 176 126 480 Q130 660 250 716 L346 660 Q290 560 330 440 Q440 330 664 336 Z" fill="#fff" {...L} />
        <path d="M180 300 Q250 186 420 180 Q470 182 520 200 Q330 214 268 330 Q214 420 226 610 Q136 520 180 300" fill="#cdd5ec" opacity={0.7} />
        <path d="M640 306 Q470 296 330 396" {...l} stroke="#7a3f1d" strokeWidth={22} />
        <circle cx={268} cy={560} r={74} fill="#7a3f1d" {...L} /><circle cx={268} cy={560} r={40} fill="#ff7a2f" {...L} strokeWidth={9} />
        <ellipse cx={474} cy={536} rx={44} ry={26} fill="#ff8f86" opacity={0.75} />
        <Ojo x={566} y={432} r={60} iris="#2bb5a0" parpado="#f0a878" pose={pose} />
        <path d={pose.animo === "esfuerzo" ? "M494 372 Q560 372 634 408" : "M498 360 Q560 318 632 356"} stroke="#d9541e" strokeWidth={26} strokeLinecap="round" fill="none" />
        <path transform={pose.muelas ? "translate(22 -14) scale(0.98 0.96)" : undefined} d="M548 590 Q560 536 640 540 Q742 540 758 604 Q730 622 700 604 Q660 634 624 606 Q586 626 548 590 Z" fill="#d9541e" {...L} />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M336 596 H684 Q716 640 690 704 Q650 772 520 770 Q370 762 322 680 Z" fill="#ffc79a" {...L} />
        <path d="M352 690 Q500 770 690 690 Q650 764 520 762 Q400 756 352 690" fill="#f0a878" />
        {[[560, 712], [590, 690], [530, 694], [618, 716]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={5} fill="#d9541e" />)}
      </>
    ),
  },
  chimpance: {
    morro: 770, piel: "#e8b48a", boca: "#6b1230", punta: false, sudor: [470, 300],
    sup: [[430, 52, 48], [484, 52, 48], [538, 52, 50], [592, 46, 84], [642, 48, 54], [692, 48, 54]], inf: [[430, 52, 44], [484, 52, 44], [538, 56, 46], [600, 44, 74], [648, 46, 48], [696, 44, 46]],
    Cuerpo: () => (
      <>
        <Traje color="#ff8a1f" sombra="#d9640a" aro="#cdd5ec" parche={<><rect x={-62} y={-34} width={124} height={68} rx={12} fill="#fff" {...L} strokeWidth={9} /><path d="M-30 14 q-10 -30 18 -34 q30 4 20 34 M22 -14 v28 M10 0 h24" {...l} strokeWidth={9} stroke="#3b5bff" /></>} />
        <path d="M110 620 H440 V880 Q280 912 110 880 Z" fill="#4a2718" {...L} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M330 700 Q150 690 110 480 Q100 190 390 172 Q600 176 636 360 L560 620 H372 Z" fill="#5f3421" {...L} />
        <path d="M330 176 l-16 -48 46 34 18 -56 32 52 48 -34 -8 52" fill="#5f3421" {...L} />
        <circle cx={190} cy={470} r={86} fill="#5f3421" {...L} /><circle cx={190} cy={470} r={50} fill="#e8b48a" {...L} strokeWidth={9} />
        <path d="M372 604 Q330 480 390 380 Q420 284 520 292 Q640 290 648 400 Q664 446 712 452 Q800 470 792 566 Q786 606 756 606 Z" fill="#f0bf96" {...L} />
        <path d="M420 560 Q560 600 786 556 Q786 606 756 606 H372 Q366 580 372 560 Z" fill="#d99a6c" opacity={0.6} />
        <path d="M728 478 q16 -4 24 8 M690 482 q10 -8 20 -4" {...l} strokeWidth={11} />
        <Ojo x={556} y={398} r={56} iris="#b5651d" parpado="#d99a6c" pose={pose} />
        <path d={pose.animo === "esfuerzo" ? "M470 344 Q560 330 640 376" : "M474 336 Q560 282 640 330"} stroke="#3a1c10" strokeWidth={24} strokeLinecap="round" fill="none" />
        <path d="M240 236 Q330 176 470 190" stroke="#8a5236" strokeWidth={16} strokeLinecap="round" fill="none" />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M330 596 H752 Q782 640 748 706 Q700 776 540 768 Q370 762 318 676 Z" fill="#f0bf96" {...L} />
        <path d="M350 690 Q540 772 750 690 Q700 766 540 758 Q400 754 350 690" fill="#d99a6c" />
      </>
    ),
  },
  marciano: {
    morro: 720, piel: "#8be04a", boca: "#3d1466", punta: true, sudor: [430, 260],
    sup: [[424, 44, 54], [468, 44, 60], [512, 44, 54], [556, 44, 72], [600, 44, 60], [646, 44, 66]], inf: [[440, 44, 48], [486, 44, 56], [532, 44, 50], [578, 44, 60], [626, 44, 58]],
    Cuerpo: ({ pose }) => (
      <>
        <Traje color="#7b3ff2" sombra="#5521b5" aro="#ffd23f" parche={<path d="M-50 20 Q0 -60 50 20 Q20 44 -20 40 Z M-14 -4 a10 10 0 1 0 1 0 M20 0 a8 8 0 1 0 1 0" fill="#c6ff5a" {...L} strokeWidth={8} />} />
        <path d="M230 660 Q250 780 200 880 Q280 906 370 880 Q340 780 380 660 Z" fill="#5fb52a" {...L} />
        <path d={`M240 ${760 + pose.abre * 10} q60 20 116 0 M232 820 q70 22 124 0`} {...l} opacity={0.6} />
      </>
    ),
    Arriba: ({ pose }) => {
      const b = Math.sin(pose.f * 0.35) * 14 + pose.dolor * Math.sin(pose.f * 1.9) * 16;
      return (
        <>
          {[[230, 220, 90 + b, 130], [400, 168, 400 + b, 84]].map(([x, y, x2, y2]) => (
            <g key={x}><path d={`M${x} ${y} Q${x - 10} ${y2 + 50} ${x2} ${y2}`} {...l} strokeWidth={24} /><path d={`M${x} ${y} Q${x - 10} ${y2 + 50} ${x2} ${y2}`} fill="none" stroke="#8be04a" strokeWidth={9} strokeLinecap="round" /><circle cx={x2} cy={y2} r={36} fill={pose.animo === "esfuerzo" ? "#ff4d5e" : "#ff5fd2"} {...L} /><circle cx={x2 - 10} cy={y2 - 12} r={9} fill="#fff" /></g>
          ))}
          <path d="M340 690 Q90 640 78 390 Q90 140 370 136 Q640 150 668 400 Q676 470 726 520 Q754 570 716 606 H372 Z" fill="#8be04a" {...L} />
          <path d="M150 300 Q190 190 320 170 Q210 260 206 420 Q206 540 300 640 Q90 560 150 300" fill="#5fb52a" opacity={0.65} />
          <ellipse cx={300} cy={224} rx={56} ry={22} transform="rotate(-24 300 224)" fill="#d4ff9c" />
          {[[176, 470, 22], [236, 540, 15], [160, 390, 13]].map(([x, y, r]) => <circle key={y} cx={x} cy={y} r={r} fill="#5fb52a" stroke={TINTA} strokeWidth={6} />)}
          <Ojo x={340} y={390} r={46} iris="#ff5fd2" parpado="#5fb52a" pose={pose} semilla={2} />
          <Ojo x={556} y={398} r={52} iris="#ff5fd2" parpado="#5fb52a" pose={pose} semilla={1} />
          <Ojo x={448} y={336} r={70} iris="#ff5fd2" parpado="#5fb52a" pose={pose} />
          <path d="M694 530 q8 6 6 14 M664 530 q8 6 6 14" {...l} />
        </>
      );
    },
    Abajo: () => (
      <>
        <path d="M340 596 H704 Q726 626 690 672 Q620 744 480 736 Q360 724 322 660 Z" fill="#8be04a" {...L} />
        <path d="M352 672 Q520 742 694 660 Q620 736 480 728 Q390 718 352 672" fill="#5fb52a" />
      </>
    ),
  },
  robot: {
    morro: 740, piel: "#9fb2dc", boca: "#101c3d", punta: false, colorDiente: "#e8eefc", encia: "#5a6fa8", sudor: [480, 240],
    sup: fila(420, 5, 60, 58), inf: fila(420, 5, 60, 54),
    Cuerpo: () => (
      <>
        <path d="M-260 1300 V1000 Q-240 930 -140 920 H560 Q660 930 676 1000 V1300 Z" fill="#6f86bd" {...L} />
        <path d="M480 930 H560 Q650 934 664 1000 V1300 H540 Z" fill="#4a5e93" />
        {[-180, -110, 590].map((x) => <circle key={x} cx={x} cy={990} r={15} fill="#d6e0f7" {...L} strokeWidth={7} />)}
        <rect x={150} y={1010} width={300} height={170} rx={20} fill="#101c3d" {...L} />
        <path d="M170 1100 h60 l20 -50 l30 90 l26 -60 l16 20 h100" stroke="#58ffb0" strokeWidth={10} fill="none" strokeLinejoin="round" />
        <path d="M190 660 H400 V930 H190 Z" fill="#4a5e93" {...L} />{[720, 780, 840].map((y) => <path key={y} d={`M176 ${y} H414`} {...l} strokeWidth={26} stroke="#2c3a66" />)}
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M300 200 V110" {...l} strokeWidth={18} /><circle cx={300} cy={96} r={34} fill={pose.dolor > 0.3 && pose.f % 8 < 4 ? "#ff4d5e" : "#ffd23f"} {...L} />
        <path d="M130 240 Q130 196 176 196 H600 Q646 196 652 240 L690 470 L740 500 V606 H372 L320 700 H176 Q130 700 130 650 Z" fill="#9fb2dc" {...L} />
        <path d="M144 420 Q200 600 340 640 L316 688 H176 Q144 686 144 650 Z" fill="#6f86bd" />
        <path d="M180 226 H560" stroke="#dfe8fb" strokeWidth={18} strokeLinecap="round" />
        <rect x={326} y={286} width={300} height={176} rx={50} fill="#101c3d" {...L} />
        {pose.animo === "dolor" ? (
          <path d="M400 330 l70 84 m0 -84 l-70 84 M510 330 l70 84 m0 -84 l-70 84" stroke="#ff4d5e" strokeWidth={20} strokeLinecap="round" />
        ) : pose.animo === "feliz" ? (
          <path d="M392 392 q36 -60 72 0 M502 392 q36 -60 72 0" stroke="#58ffb0" strokeWidth={20} strokeLinecap="round" fill="none" />
        ) : (
          [430, 546].map((x) => <rect key={x} x={x - 32 + Math.sin(pose.f * 2.7) * 5 * pose.dolor} y={374 - 42 * (1 - pose.dolor * 0.6)} width={64} height={84 * (1 - pose.dolor * 0.6)} rx={16} fill={pose.dolor > 0.4 ? "#ff4d5e" : "#58ffb0"} />)
        )}
        <circle cx={236} cy={600} r={58} fill="#4a5e93" {...L} /><path d="M206 570 l60 60 m0 -60 l-60 60" {...l} strokeWidth={12} />
        {[[172, 240], [608, 236], [700, 566]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={11} fill="#dfe8fb" stroke={TINTA} strokeWidth={6} />)}
        {pose.dolor > 0.45 && [0, 1, 2].map((i) => { const a = random(`rb${Math.floor(pose.f / 3)}-${i}`); return <path key={i} transform={`translate(${200 + a * 380} ${170 + (i % 2) * 60}) rotate(${a * 180})`} d="M0 -34 L12 -6 L-4 -4 L8 30 L-18 0 L0 -4 Z" fill="#ffd23f" stroke={TINTA} strokeWidth={6} />; })}
      </>
    ),
    Abajo: () => (
      <>
        <path d="M322 596 H740 V680 Q736 744 670 750 H400 L300 676 Z" fill="#9fb2dc" {...L} />
        <path d="M340 690 H734 Q730 736 670 742 H404 Z" fill="#6f86bd" />
        {[440, 540, 640].map((x) => <path key={x} d={`M${x} 700 v34`} {...l} />)}
      </>
    ),
  },
  tiburon: {
    morro: 770, piel: "#5a35c8", boca: "#8c1046", punta: true, sudor: [430, 330],
    sup: [[420, 52, 62], [474, 52, 72], [528, 52, 78], [582, 52, 82], [636, 52, 78], [692, 52, 72]], inf: [[430, 50, 56], [482, 50, 64], [534, 50, 68], [586, 50, 66], [640, 50, 62]],
    Cuerpo: ({ pose }) => (
      <>
        <path d="M-300 1300 Q-300 700 120 560 L420 640 Q470 900 640 1300 Z" fill="#5a35c8" {...L} />
        <path d="M330 640 L420 640 Q470 900 640 1300 H330 Q240 960 330 640 Z" fill="#efe6ff" {...L} />
        {[[-130, 960, 9], [10, 840, 7], [-60, 1120, 12], [120, 1010, 8], [-190, 1130, 6], [90, 720, 8], [180, 1150, 10]].map(([x, y, r], i) => <path key={i} transform={`translate(${x} ${y}) scale(${(r / 8) * (0.8 + 0.4 * Math.abs(Math.sin(pose.f * 0.08 + i)))})`} d="M0 -14 Q2 -2 14 0 Q2 2 0 14 Q-2 2 -14 0 Q-2 -2 0 -14 Z" fill={i % 2 ? "#7df0ff" : "#ffe06b"} />)}
        <path d="M-40 800 q70 130 -10 260 q-120 -90 10 -260" fill="#3d1f96" {...L} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M120 330 Q60 160 170 20 Q240 180 380 230 Z" fill="#3d1f96" {...L} />
        <path d="M330 720 Q60 700 20 480 Q70 260 380 214 Q640 190 850 420 Q872 460 820 486 Q770 510 780 606 H372 Z" fill="#5a35c8" {...L} />
        <path d="M440 548 Q640 560 812 490 Q772 520 780 600 H380 Q390 560 440 548" fill="#efe6ff" />
        <path d="M372 604 H780" {...l} strokeWidth={12} />
        <path d="M120 360 Q220 260 420 236" stroke="#8f6cff" strokeWidth={24} strokeLinecap="round" fill="none" />
        {[[250, 380, 10], [340, 310, 7], [180, 480, 8], [660, 340, 7], [730, 420, 9], [460, 290, 8]].map(([x, y, r], i) => <path key={i} transform={`translate(${x} ${y}) scale(${(r / 8) * (0.8 + 0.5 * Math.abs(Math.sin(pose.f * 0.09 + i * 2)))})`} d="M0 -14 Q2 -2 14 0 Q2 2 0 14 Q-2 2 -14 0 Q-2 -2 0 -14 Z" fill={i % 2 ? "#7df0ff" : "#ffe06b"} />)}
        {[0, 1, 2].map((i) => <path key={i} d={`M${230 - i * 52} 470 q-34 60 4 128`} {...l} strokeWidth={13} />)}
        <Ojo x={560} y={410} r={52} iris="#ffd23f" parpado="#3d1f96" pose={pose} />
        <path d={pose.animo === "esfuerzo" ? "M480 338 L636 386" : "M484 330 Q560 320 634 364"} {...l} strokeWidth={24} />
        <path d="M772 424 q14 -4 20 8" {...l} strokeWidth={10} />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M330 596 H720 Q742 640 690 700 Q610 780 470 766 Q340 750 300 670 Z" fill="#efe6ff" {...L} />
        <path d="M340 690 Q520 776 700 680 Q610 770 470 758 Q380 744 340 690" fill="#c3b0ef" />
      </>
    ),
  },
};

const BIS = [360, 600] as const;

export const boca = (q: Quien) => (q === "agujero" ? 700 : FICHAS[q].morro);

// `children` = el objeto: queda dentro de la boca, por detrás de labios y dientes
export const Personaje: React.FC<{ quien: Exclude<Quien, "agujero">; pose: Pose; children?: React.ReactNode }> = ({ quien, pose, children }) => {
  const F = FICHAS[quien];
  const g = (pose.abre * 180) / Math.PI / 2;
  const a = pose.abre / 2;
  const [hx, hy] = BIS;
  const largo = F.morro - hx - 26;
  const U = [hx + Math.cos(a) * largo, hy - Math.sin(a) * largo];
  const D = [hx + Math.cos(a) * largo, hy + Math.sin(a) * largo];
  const k = 0.5;
  if (pose.muelas) {
    // boca con las dos hileras a la vista: cada mandíbula se separa lo que miden sus dientes más la encía
    const S = F.punta ? 56 : 64;
    const G = 24;
    const enc = F.encia ?? "#e8567a";
    const giro = (x: number, y: number, s: number) => [hx + (x - hx) * Math.cos(a) - (y - hy) * Math.sin(a) * s, hy + (x - hx) * Math.sin(a) * s + (y - hy) * Math.cos(a) + S * s];
    const [u0, u1, u2] = [380, 446, F.morro - 14].map((x) => giro(x, 600, -1).join(" "));
    const [d0, d1, d2] = [380, 446, F.morro - 60].map((x) => giro(x, 600, 1).join(" "));
    const encia = (lista: Diente[], s: number) => {
      const y = s > 0 ? 598 : 602;
      const x0 = lista[0][0] - 16;
      const x1 = lista[lista.length - 1][0] + lista[lista.length - 1][1] + 8;
      return <path d={`M${x0} ${y - 14 * s} V${y + G * 0.7 * s} ${lista.map(([x, w]) => `L${x} ${y + (G + 5) * s} Q${x + w / 2} ${y + (G - 11) * s} ${x + w} ${y + (G + 5) * s}`).join(" ")} L${x1} ${y + G * 0.7 * s} V${y - 14 * s} Z`} fill={enc} {...L} strokeWidth={7} />;
    };
    const baja = (lista: Diente[], extra: number): Diente[] => lista.map(([x, w, h]) => [x, w, h + extra]);
    return (
      <g>
        <F.Cuerpo pose={pose} />
        <ellipse cx={344} cy={hy + 6} rx={72} ry={S + 44} fill={F.piel} {...L} />
        <path d={`M${u0} L${u2} L${d2} L${d0} Q${hx - 26} ${hy} ${u0} Z`} fill={F.boca} {...L} strokeWidth={9} />
        <path d={`M${u0} L${u1} Q${hx + 74} ${hy} ${d1} L${d0} Q${hx - 26} ${hy} ${u0} Z`} fill={enc} opacity={0.55} stroke={TINTA} strokeWidth={7} />
        <g transform={`translate(0 ${S}) rotate(${g} ${hx} ${hy})`}>
          <path d={`M${hx + 60} 606 Q${hx + 90} 540 ${hx + largo * 0.5} 552 Q${hx + largo * 0.82} 556 ${hx + largo * 0.76} 606 Z`} fill={quien === "robot" ? "#ff8a1f" : quien === "marciano" ? "#ff5fd2" : "#ff7f9b"} {...L} strokeWidth={8} />
        </g>
        {children}
        <g transform={`translate(0 ${S}) rotate(${g} ${hx} ${hy})`}>
          <Dientes lista={baja(F.inf, 20)} arriba={false} punta={F.punta} color={F.colorDiente} pose={pose} y={602} />
          {encia(F.inf, -1)}
          <F.Abajo pose={pose} />
        </g>
        <g transform={`translate(0 ${-S}) rotate(${-g} ${hx} ${hy})`}>
          <Dientes lista={baja(F.sup, 18)} arriba punta={F.punta} color={F.colorDiente} pose={pose} y={598} />
          {encia(F.sup, 1)}
          <F.Arriba pose={pose} />
          <Sudor x={F.sudor[0]} y={F.sudor[1]} pose={pose} />
        </g>
      </g>
    );
  }
  return (
    <g>
      <F.Cuerpo pose={pose} />
      <path d={`M${hx - 30} ${hy} L${U[0]} ${U[1]} Q${hx + largo * k} ${hy} ${D[0]} ${D[1]} Z`} fill={F.boca} {...L} />
      <g transform={`rotate(${g} ${hx} ${hy})`}>
        <path d={`M${hx + 40} 640 Q${hx + 70} 552 ${hx + largo * 0.5} 566 Q${hx + largo * 0.78} 568 ${hx + largo * 0.72} 640 Z`} fill={quien === "robot" ? "#ff8a1f" : quien === "marciano" ? "#ff5fd2" : "#ff6f8d"} {...L} strokeWidth={9} />
      </g>
      {children}
      <g transform={`rotate(${g} ${hx} ${hy})`}>
        <Dientes lista={F.inf} arriba={false} punta={F.punta} color={F.colorDiente} pose={pose} y={602} />
        <F.Abajo pose={pose} />
      </g>
      <g transform={`rotate(${-g} ${hx} ${hy})`}>
        <Dientes lista={F.sup} arriba punta={F.punta} color={F.colorDiente} pose={pose} y={598} />
        <F.Arriba pose={pose} />
        <Sudor x={F.sudor[0]} y={F.sudor[1]} pose={pose} />
      </g>
    </g>
  );
};

// ---------- agujero negro ----------
// boca de frente con muelas arriba y abajo
const BocaMuelas: React.FC<{ come: number; f: number }> = ({ come, f }) => {
  const W = 118 + come * 14;
  const H = 52 + come * 84;
  const forma = `M${-W} ${-H * 0.62} Q0 ${-H * 1.12} ${W} ${-H * 0.62} Q${W * 1.16} 0 ${W * 0.9} ${H * 0.66} Q0 ${H * 1.22} ${-W * 0.9} ${H * 0.66} Q${-W * 1.16} 0 ${-W} ${-H * 0.62} Z`;
  return (
    <g transform="translate(40 62)">
      <clipPath id="bocaHoyo"><path d={forma} /></clipPath>
      <path d={forma} fill="#2a0f5e" stroke="#ff3f9e" strokeWidth={26} strokeLinejoin="round" />
      <g clipPath="url(#bocaHoyo)">
        {[0.8, 0.5, 0.22].map((q, i) => <ellipse key={q} rx={W * q} ry={H * q} fill="none" stroke={["#7b3ff2", "#ff3f9e", "#ffe06b"][i]} strokeWidth={8} strokeDasharray="60 26" strokeDashoffset={-f * (6 + i * 5)} />)}
        {[1, -1].map((s) => (
          <g key={s}>
            {[-2, -1, 0, 1, 2].map((i) => {
              const w = W * 0.42;
              const x = (i - 0.5) * w;
              const y0 = -s * (H * 0.99 - Math.abs(i) * H * 0.07);
              const h = 50 + (1 - Math.abs(i) / 3) * 6;
              return <path key={i} d={`M${x + 1} ${y0 - 30 * s} V${y0 + (h - 14) * s} q2 ${18 * s} ${w * 0.27} ${14 * s} q${w * 0.18} ${-11 * s} ${w * 0.38} 0 q${w * 0.26} ${4 * s} ${w * 0.3} ${-14 * s} V${y0 - 30 * s} Z`} fill="#fff" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" />;
            })}
          </g>
        ))}
      </g>
      <path d={forma} fill="none" stroke={TINTA} strokeWidth={7} />
    </g>
  );
};

export const AgujeroNegro: React.FC<{ f: number; come: number; feliz: boolean; mira: number; muelas?: boolean }> = ({ f, come, feliz, mira, muelas = false }) => {
  const r = 230 + come * 46 + Math.sin(f * 0.2) * 5;
  const anillo = (dy: number, op: number, frente: boolean) => (
    <g transform={`rotate(-14)`} opacity={op}>
      {[0, 1, 2, 3].map((i) => {
        const rx = r * (1.95 - i * 0.2);
        const ry = r * (0.46 - i * 0.07);
        return <path key={i} d={frente ? `M${-rx} ${dy} A${rx} ${ry} 0 0 0 ${rx} ${dy}` : `M${-rx} ${dy} A${rx} ${ry} 0 0 1 ${rx} ${dy}`} fill="none" stroke={["#7b3ff2", "#ff3f9e", "#ff8a1f", "#ffe06b"][i]} strokeWidth={r * 0.15} strokeDasharray={`${150 + i * 40} ${10 + i * 5}`} strokeDashoffset={-f * (9 + i * 5) * (frente ? -1 : 1)} strokeLinecap="round" />;
      })}
    </g>
  );
  const ojo = (x: number, s: number) =>
    feliz ? <path d={`M${x - 40} -78 Q${x} -138 ${x + 40} -78`} fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" /> : f % 83 < 4 ? <path d={`M${x - 38} -92 H${x + 38}`} stroke="#fff" strokeWidth={14} strokeLinecap="round" /> : (
      <g><circle cx={x} cy={-92} r={46 * s} fill="#fff" /><circle cx={x + 16 * mira} cy={-86} r={24 * s} fill="#7b3ff2" /><circle cx={x + 18 * mira} cy={-86} r={13 * s} fill="#0a0418" /><circle cx={x + 8 * mira} cy={-100} r={7} fill="#fff" /></g>
    );
  const b = 34 + come * 74;
  return (
    <g>
      {anillo(0, 1, false)}
      <circle r={r * 1.1} fill="none" stroke="#ffe06b" strokeWidth={14} opacity={0.9} />
      <circle r={r} fill="#0a0418" stroke="#ff8a1f" strokeWidth={9} />
      <path d={`M${-r * 0.7} ${-r * 0.45} A${r * 0.85} ${r * 0.85} 0 0 1 ${-r * 0.1} ${-r * 0.84}`} stroke="#4b2a9c" strokeWidth={16} fill="none" strokeLinecap="round" />
      {ojo(-20, 1)}{ojo(96, 1.12)}
      {anillo(18, 1, true)}
      {muelas && <BocaMuelas come={come} f={f} />}
      <g transform="translate(60 40)" opacity={muelas ? 0 : 1}>
        <ellipse rx={74 + come * 26} ry={b} fill="#2a0f5e" stroke="#ff3f9e" strokeWidth={13} />
        {[0.72, 0.46, 0.22].map((k, i) => <ellipse key={k} rx={(74 + come * 26) * k} ry={b * k} fill="none" stroke={["#7b3ff2", "#ff3f9e", "#ffe06b"][i]} strokeWidth={8} strokeDasharray="60 26" strokeDashoffset={-f * (6 + i * 5)} />)}
      </g>
    </g>
  );
};
