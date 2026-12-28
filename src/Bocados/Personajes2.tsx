// Personajes del episodio 2. Mismas reglas que Personajes.tsx: bisagra en (360,600), labios en y = 600, miran a la derecha.
import React from "react";
import { TINTA } from "./Objetos";
import { BocaMuelas, Ficha, fila, L, l, Ojo, Traje } from "./Partes";

type Bola = [number, number, number];
// nube: unión de círculos con un solo contorno (pelo, lana, llamas)
const Nube: React.FC<{ b: Bola[]; color: string }> = ({ b, color }) => (
  <g>
    {b.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={color} stroke={TINTA} strokeWidth={13} />)}
    {b.map(([x, y, r], i) => <circle key={`f${i}`} cx={x} cy={y} r={r - 5} fill={color} />)}
  </g>
);
const ceja = (enfado: boolean, a: string, b: string) => (enfado ? a : b);

export const FICHAS2: Record<"abuela" | "perro" | "unicornio" | "yeti" | "trex", Ficha> = {
  abuela: {
    morro: 700, piel: "#ffd0b0", boca: "#7a1535", punta: false, sudor: [470, 300],
    sup: fila(424, 5, 52, 56), inf: fila(424, 5, 50, 50),
    Cuerpo: () => (
      <>
        <path d="M-260 1300 Q-230 970 60 900 H470 Q640 940 690 1300 Z" fill="#ff5fa2" {...L} />
        <path d="M430 915 Q600 960 640 1300 H500 Q500 1040 380 925 Z" fill="#d13a80" />
        <path d="M250 900 L330 1300 M-60 970 Q-120 1100 -110 1300" {...l} />
        {[1010, 1110, 1210].map((y, i) => <circle key={y} cx={330 + i * 20} cy={y} r={17} fill="#ffd23f" {...L} strokeWidth={8} />)}
        <path d="M160 640 H420 V880 Q290 930 160 880 Z" fill="#f3b48f" {...L} />
        <path d="M190 760 q90 30 190 0 M200 810 q90 28 180 0" {...l} strokeWidth={6} opacity={0.5} />
        {[-3, -2, -1, 0, 1, 2, 3].map((k) => <circle key={k} cx={290 + k * 46} cy={918 - k * k * 6} r={24} fill="#fff" {...L} strokeWidth={8} />)}
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <Nube color="#cbb8f2" b={[[215, 170, 78], [150, 330, 80], [120, 450, 74], [140, 570, 72], [200, 660, 62], [220, 250, 90], [340, 210, 88], [460, 200, 74], [560, 230, 60]]} />
        <path d="M150 140 q60 -56 130 0 M170 190 q46 -40 90 4" stroke="#a78fdb" strokeWidth={13} strokeLinecap="round" fill="none" />
        <path d="M320 690 Q226 680 216 520 Q196 300 400 270 Q600 262 646 370 Q658 408 662 432 Q762 424 770 496 Q764 548 700 548 Q712 592 694 606 H372 Z" fill="#ffd0b0" {...L} />
        <Nube color="#cbb8f2" b={[[300, 320, 50], [390, 280, 52], [480, 270, 46], [566, 286, 40]]} />
        <path d="M300 300 q30 -30 66 -8 M420 262 q34 -26 66 0 M150 420 q-20 40 6 80" stroke="#a78fdb" strokeWidth={12} strokeLinecap="round" fill="none" />
        <circle cx={286} cy={506} r={42} fill="#ffd0b0" {...L} /><path d="M272 492 q24 0 18 30" {...l} /><circle cx={284} cy={572} r={20} fill="#53d8ff" {...L} strokeWidth={8} />
        <ellipse cx={476} cy={556} rx={42} ry={24} fill="#ff8f9d" opacity={0.75} />
        <path d="M664 566 q-14 -16 -30 -12 M430 480 q-22 10 -26 28 M436 502 q-20 10 -20 26" {...l} strokeWidth={6} opacity={0.6} />
        <Ojo x={562} y={438} r={54} iris="#4a7dff" parpado="#f3b48f" pose={pose} />
        <circle cx={562} cy={438} r={80} fill="none" stroke={TINTA} strokeWidth={30} /><circle cx={562} cy={438} r={80} fill="#fff" fillOpacity={0.12} stroke="#ff4d7e" strokeWidth={15} />
        <path d="M482 440 L306 480" stroke={TINTA} strokeWidth={26} strokeLinecap="round" /><path d="M482 440 L306 480" stroke="#ff4d7e" strokeWidth={11} strokeLinecap="round" />
        <path d={ceja(pose.animo === "esfuerzo", "M492 334 Q560 334 632 366", "M494 340 Q560 296 632 334")} stroke="#a78fdb" strokeWidth={22} strokeLinecap="round" fill="none" />
        <circle cx={732} cy={478} r={9} fill="#fff" opacity={0.8} />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M336 596 H680 Q710 640 680 700 Q640 760 520 760 Q370 754 322 676 Z" fill="#ffd0b0" {...L} />
        <path d="M352 684 Q500 766 682 684 Q640 754 520 752 Q400 748 352 684" fill="#f3b48f" />
        <path d="M600 700 q18 16 40 2 M440 640 q-16 22 -8 46" {...l} strokeWidth={6} opacity={0.6} /><circle cx={560} cy={704} r={9} fill="#8a4a2f" />
      </>
    ),
  },
  perro: {
    morro: 780, piel: "#e8953f", boca: "#7a1535", punta: true, sudor: [440, 270],
    sup: [[424, 46, 46], [472, 46, 50], [520, 46, 54], [568, 46, 54], [618, 50, 88], [672, 38, 44], [712, 38, 44]], inf: [[432, 46, 42], [480, 46, 46], [528, 46, 48], [578, 46, 78], [630, 38, 40], [670, 38, 40]],
    Cuerpo: () => (
      <>
        <Traje color="#fff" sombra="#cdd5ec" aro="#3b6bff" parche={<><circle r={54} fill="#ffd23f" {...L} strokeWidth={9} /><path d="M-22 -8 H22 M-26 -16 a12 12 0 1 1 6 8 M-26 0 a12 12 0 1 0 8 -8 M26 -16 a12 12 0 1 0 -6 8 M26 0 a12 12 0 1 1 -8 -8" stroke={TINTA} strokeWidth={13} fill={TINTA} strokeLinecap="round" /></>} />
        <path d="M130 620 H430 V880 Q280 912 130 880 Z" fill="#c9772a" {...L} />
        <path d="M112 800 Q280 868 446 800 V858 Q280 926 112 858 Z" fill="#ff3d54" {...L} />
        <circle cx={372} cy={896} r={36} fill="#ffd23f" {...L} strokeWidth={9} /><path d="M356 896 h32 M372 880 v32" {...l} />
      </>
    ),
    Arriba: ({ pose }) => {
      const o = Math.sin(pose.f * 0.3) * 6 + (pose.animo === "dolor" ? -46 : 0);
      return (
        <>
          <path d="M330 712 Q110 700 100 470 Q112 236 350 216 Q540 210 606 366 Q636 436 730 446 Q812 462 802 546 Q796 600 772 606 H372 Z" fill="#e8953f" {...L} />
          <path d="M420 600 Q440 500 560 486 Q640 480 690 452 Q800 456 796 540 Q790 594 770 600 Z" fill="#fff3dd" />
          <path d="M474 236 Q558 262 594 352 Q560 330 520 330 Q474 300 474 236" fill="#fff3dd" />
          <ellipse cx={770} cy={456} rx={48} ry={36} fill={TINTA} /><ellipse cx={758} cy={444} rx={15} ry={9} fill="#fff" opacity={0.9} />
          {[[620, 540], [664, 560], [636, 580]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={6} fill={TINTA} />)}
          <Ojo x={536} y={386} r={54} iris="#8a4a1f" parpado="#c9772a" pose={pose} />
          <path d={ceja(pose.animo === "esfuerzo", "M462 322 L598 366", "M470 322 Q530 280 600 316")} {...l} strokeWidth={20} />
          <g transform={`rotate(${o} 290 270)`}><path d="M340 236 Q170 176 84 320 Q30 480 112 616 Q196 650 236 520 Q250 400 352 330 Z" fill="#8a4a1f" {...L} /><path d="M296 262 Q180 240 128 344 Q96 450 130 550" stroke="#b56a34" strokeWidth={16} fill="none" strokeLinecap="round" /></g>
        </>
      );
    },
    Abajo: () => (
      <>
        <path d="M330 596 H744 Q766 636 730 694 Q680 752 520 748 Q360 742 312 676 Z" fill="#fff3dd" {...L} />
        <path d="M344 684 Q530 754 728 680 Q680 744 520 740 Q390 734 344 684" fill="#e6cda5" />
      </>
    ),
  },
  unicornio: {
    morro: 800, piel: "#ffffff", boca: "#8c1046", punta: false, sudor: [420, 290],
    sup: fila(424, 6, 60, 62), inf: fila(424, 6, 57, 56),
    Cuerpo: ({ pose }) => (
      <>
        <path d="M-300 1300 Q-260 900 110 620 H420 Q450 840 660 1300 Z" fill="#fff" {...L} />
        <path d="M330 660 H420 Q450 840 640 1290 H430 Q300 940 330 660 Z" fill="#dccffb" />
        {[["#ff5fa2", 0], ["#ffb020", 62], ["#58e07a", 124], ["#53a8ff", 186]].map(([c, d], i) => <path key={i} d={`M${70 - Number(d) * 0.4} ${560 + Number(d) * 0.6} Q${-120 - Number(d)} ${760 + Math.sin(pose.f * 0.12 + i) * 16} ${-90 - Number(d) * 0.7} 1300 H${70 - Number(d)} Q${10 - Number(d) * 0.5} 900 ${150 - Number(d) * 0.4} 640 Z`} fill={String(c)} {...L} />)}
        <path d="M210 1010 Q420 1070 540 1010 V1072 Q410 1134 224 1072 Z" fill="#7b3ff2" {...L} />
        <path transform="translate(410 1072) scale(2.6)" d="M0 -22 l6.5 13.5 15 1.5 -11 10 3 15 -13.5 -8 -13.5 8 3 -15 -11 -10 15 -1.5 Z" fill="#ffd23f" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M450 262 L586 84 L546 288 Z" fill="#ffd23f" {...L} /><path d="M480 222 L558 238 M514 178 L568 190 M548 134 L578 141" {...l} strokeWidth={10} />
        <path d="M250 260 L228 96 Q330 130 356 236 Z" fill="#fff" {...L} /><path d="M266 230 L256 144 Q306 170 322 224 Z" fill="#ffb3d3" />
        <path d="M330 712 Q140 700 130 470 Q150 250 340 222 Q510 206 590 330 Q650 404 756 414 Q846 432 836 536 Q830 598 800 606 H372 Z" fill="#fff" {...L} />
        <path d="M620 600 Q640 500 740 440 Q830 440 828 536 Q822 594 796 600 Z" fill="#ffd3e6" />
        <path d="M150 560 Q230 660 330 690 Q180 690 150 560" fill="#dccffb" />
        <ellipse cx={782} cy={486} rx={13} ry={19} fill={TINTA} transform="rotate(20 782 486)" />
        {[["#ff5fa2", 380, 176, 62], ["#ffb020", 300, 214, 66], ["#58e07a", 226, 286, 68], ["#53a8ff", 176, 380, 70], ["#b07bff", 150, 484, 68], ["#ff5fa2", 154, 590, 62]].map(([c, x, y, r], i) => <circle key={i} cx={Number(x) + Math.sin(pose.f * 0.14 + i) * 5} cy={Number(y)} r={Number(r)} fill={String(c)} {...L} />)}
        <path d="M400 200 Q500 190 530 300 Q440 300 392 240 Z" fill="#53a8ff" {...L} />
        <ellipse cx={490} cy={534} rx={46} ry={26} fill="#ff9ec6" opacity={0.75} />
        <Ojo x={548} y={404} r={56} iris="#b14bff" parpado="#dccffb" pose={pose} />
        <path d="M494 366 l-34 -18 M506 348 l-24 -30" {...l} strokeWidth={11} />
        {pose.animo === "esfuerzo" && <path d="M478 336 L616 376" {...l} strokeWidth={20} />}
      </>
    ),
    Abajo: () => (
      <>
        <path d="M330 596 H776 Q800 640 760 704 Q700 764 530 756 Q360 748 312 676 Z" fill="#fff" {...L} />
        <path d="M640 604 H772 Q790 640 754 696 Q720 736 660 746 Q690 670 640 604" fill="#ffd3e6" />
        <path d="M344 688 Q520 764 660 746 Q520 756 344 688" fill="#dccffb" />
      </>
    ),
  },
  yeti: {
    morro: 750, piel: "#4f7fd0", boca: "#3a1050", punta: false, sudor: [450, 250],
    sup: fila(424, 5, 60, 58), inf: fila(424, 5, 56, 52),
    Cuerpo: () => (
      <>
        <Nube color="#c9f1ff" b={[[-130, 1130, 150], [20, 1000, 150], [200, 960, 150], [380, 990, 140], [520, 1110, 140], [560, 1260, 130], [200, 1200, 260], [-60, 1270, 180], [280, 740, 140], [180, 780, 130]]} />
        {[[40, 1060], [170, 1110], [320, 1060], [440, 1150], [100, 1200], [280, 1190], [240, 830]].map(([x, y]) => <path key={x} d={`M${x} ${y} q22 34 44 0 q22 34 44 0`} {...l} stroke="#84cbe8" strokeWidth={11} />)}
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M260 210 Q150 190 130 60 Q240 60 340 170 Z" fill="#ffe9b8" {...L} /><path d="M166 104 q34 6 50 -20 M200 150 q36 0 56 -34" {...l} />
        <path d="M470 190 Q480 90 590 50 Q610 150 560 220 Z" fill="#ffe9b8" {...L} /><path d="M520 110 q26 22 56 12" {...l} />
        <Nube color="#c9f1ff" b={[[160, 360, 92], [120, 480, 92], [150, 600, 86], [240, 660, 74], [230, 260, 92], [340, 220, 92], [460, 220, 86], [570, 260, 74], [280, 440, 150], [400, 330, 110]]} />
        <path d="M372 606 Q336 480 400 396 Q460 318 570 324 Q684 334 700 430 Q776 462 768 556 Q764 600 744 606 Z" fill="#4f7fd0" {...L} />
        <path d="M400 570 Q560 606 766 560 Q762 598 742 600 H376 Q376 582 400 570" fill="#3a62ab" />
        <path d="M690 452 Q744 430 760 480 Q748 512 700 500 Z" fill="#2c4a86" {...L} strokeWidth={9} />
        <Ojo x={556} y={432} r={56} iris="#ffb020" parpado="#3a62ab" pose={pose} />
        <g transform={pose.animo === "esfuerzo" ? "translate(0 6) rotate(13 552 350)" : "translate(0 -22)"}><Nube color="#f2fcff" b={[[470, 362, 27], [512, 342, 31], [560, 338, 32], [606, 348, 29], [642, 366, 24]]} /></g>
        {[[180, 440], [240, 560], [300, 300], [120, 540]].map(([x, y]) => <path key={x} d={`M${x} ${y} q18 28 36 0 q18 28 36 0`} {...l} stroke="#84cbe8" strokeWidth={10} />)}
      </>
    ),
    Abajo: () => (
      <>
        <path d="M634 606 Q640 520 676 480 Q706 540 694 606 Z" fill="#fffdf2" {...L} strokeWidth={9} />
        <path d="M334 596 H720 Q744 640 710 690 H330 Z" fill="#4f7fd0" {...L} />
        <Nube color="#c9f1ff" b={[[360, 706, 48], [430, 730, 52], [510, 742, 54], [590, 736, 50], [660, 714, 44]]} />
        <path d="M440 740 q18 26 36 0 M560 750 q18 26 36 0" {...l} stroke="#84cbe8" strokeWidth={10} />
      </>
    ),
  },
  trex: {
    morro: 790, piel: "#ff7a3d", boca: "#6b0f2e", punta: true, sudor: [450, 250],
    sup: [[420, 50, 58], [472, 50, 68], [524, 50, 78], [576, 50, 84], [628, 50, 78], [680, 48, 66], [730, 42, 54]], inf: [[428, 50, 50], [480, 50, 60], [532, 50, 66], [584, 50, 66], [636, 48, 60], [686, 42, 52]],
    Cuerpo: ({ pose }) => (
      <>
        <path d="M-300 1300 Q-300 760 100 560 L430 640 Q480 900 640 1300 Z" fill="#ff7a3d" {...L} />
        <path d="M330 650 L430 640 Q480 900 640 1300 H360 Q250 960 330 650 Z" fill="#ffe3b0" {...L} />
        {[760, 850, 940, 1030, 1120].map((y, i) => <path key={y} d={`M${318 + i * 8} ${y} Q${390 + i * 14} ${y + 34} ${450 + i * 32} ${y - 6}`} {...l} stroke="#e0a95e" strokeWidth={9} />)}
        {[[-40, 760], [-110, 900], [-150, 1050], [60, 660]].map(([x, y]) => <path key={x} d={`M${x} ${y} q70 10 110 70 q-90 0 -110 -70`} fill="#c94418" />)}
        <g transform={`rotate(${Math.sin(pose.f * 0.5) * (pose.animo === "dolor" ? 26 : 9)} 270 1010)`}><path d="M230 980 Q330 960 400 1030 L486 1000 Q500 1030 470 1040 L496 1062 Q478 1090 446 1072 L430 1098 Q390 1104 380 1080 Q290 1090 236 1056 Z" fill="#ff7a3d" {...L} /></g>
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        {[[330, 190], [230, 220], [140, 300], [84, 410], [76, 530]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${-i * 24})`} d="M-44 20 Q-20 -60 6 -74 Q24 -30 50 20 Z" fill="#ffd23f" {...L} />)}
        <path d="M330 716 Q84 700 70 460 Q90 226 330 196 Q520 184 590 280 Q650 322 736 326 Q838 340 834 470 Q830 586 790 606 H372 Z" fill="#ff7a3d" {...L} />
        <path d="M420 560 Q640 580 828 500 Q822 584 788 600 H376 Q380 566 420 560" fill="#ffe3b0" />
        {[[200, 300, 20], [150, 420, -8], [170, 540, -30], [300, 250, 40]].map(([x, y, a]) => <path key={x} transform={`translate(${x} ${y}) rotate(${a})`} d="M-50 -16 Q20 -26 64 6 Q10 24 -50 16 Z" fill="#c94418" />)}
        <ellipse cx={778} cy={398} rx={18} ry={13} fill={TINTA} transform="rotate(-20 778 398)" />
        {[[660, 440, 9], [706, 470, 7], [640, 490, 7]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#c94418" />)}
        <Ojo x={530} y={366} r={54} iris="#ffd23f" parpado="#c94418" pose={pose} />
        <path d={ceja(pose.animo === "esfuerzo", "M440 292 L616 348", "M446 296 Q530 250 616 312")} stroke={TINTA} strokeWidth={48} strokeLinecap="round" fill="none" /><path d={ceja(pose.animo === "esfuerzo", "M440 292 L616 348", "M446 296 Q530 250 616 312")} stroke="#c94418" strokeWidth={25} strokeLinecap="round" fill="none" />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M330 596 H752 Q780 640 736 706 Q660 772 500 762 Q350 750 306 676 Z" fill="#ffe3b0" {...L} />
        <path d="M344 690 Q540 770 740 684 Q660 762 500 754 Q390 744 344 690" fill="#e6b871" />
      </>
    ),
  },
};

// ---------- el Sol ----------
export const Sol: React.FC<{ f: number; come: number; feliz: boolean; mira: number; gafas?: number }> = ({ f, come, feliz, mira, gafas = 0 }) => {
  const r = 232 + come * 40 + Math.sin(f * 0.2) * 5;
  const rayos = (n: number, R: number, ancho: number, color: string, v: number) => (
    <g transform={`rotate(${f * v})`}>
      {Array.from({ length: n }, (_, i) => {
        const largo = R * (1 + 0.09 * Math.sin(f * 0.35 + i * 2.4));
        return <path key={i} transform={`rotate(${(i * 360) / n})`} d={`M${-ancho} ${-r * 0.9} Q${-ancho * 0.5} ${-largo * 0.86} ${ancho * 0.3} ${-largo} Q${ancho * 0.75} ${-largo * 0.8} ${ancho} ${-r * 0.9} Z`} fill={color} stroke={TINTA} strokeWidth={11} strokeLinejoin="round" />;
      })}
    </g>
  );
  const ojo = (x: number, s: number) =>
    feliz ? <path d={`M${x - 42} -78 Q${x} -142 ${x + 42} -78`} fill="none" stroke={TINTA} strokeWidth={17} strokeLinecap="round" /> : f % 83 < 4 ? <path d={`M${x - 38} -92 H${x + 38}`} stroke={TINTA} strokeWidth={15} strokeLinecap="round" /> : (
      <g><circle cx={x} cy={-92} r={46 * s} fill="#fff" stroke={TINTA} strokeWidth={10} /><circle cx={x + 15 * mira} cy={-86} r={24 * s} fill="#e0431b" /><circle cx={x + 17 * mira} cy={-86} r={13 * s} fill={TINTA} /><circle cx={x + 8 * mira} cy={-99} r={7} fill="#fff" /></g>
    );
  return (
    <g>
      {rayos(12, r * 1.72, 62, "#ff5a2b", 0.5)}
      {rayos(12, r * 1.42, 58, "#ffa51f", -0.7)}
      <circle r={r} fill="#ffd23f" stroke={TINTA} strokeWidth={13} />
      <path d={`M${-r * 0.8} ${r * 0.5} A${r * 0.95} ${r * 0.95} 0 0 0 ${r * 0.86} ${r * 0.4} Q0 ${r * 1.02} ${-r * 0.8} ${r * 0.5} Z`} fill="#ffa51f" />
      <path d={`M${-r * 0.72} ${-r * 0.45} A${r * 0.85} ${r * 0.85} 0 0 1 ${-r * 0.12} ${-r * 0.84}`} stroke="#fff6c9" strokeWidth={20} fill="none" strokeLinecap="round" />
      <circle cx={-r * 0.6} cy={20} r={30} fill="#ff8a4a" opacity={0.8} /><circle cx={r * 0.74} cy={10} r={28} fill="#ff8a4a" opacity={0.8} />
      {ojo(-20, 1)}{ojo(96, 1.08)}
      {gafas > 0 && <g transform={`translate(38 ${-92 - (1 - gafas) * 900}) rotate(${(1 - gafas) * 50})`}><path d="M-160 -50 H160 V-22 H142 Q138 52 78 54 Q26 52 18 -12 H-14 Q-22 52 -76 54 Q-134 52 -142 -22 H-160 Z" fill={TINTA} stroke="#fff" strokeWidth={9} strokeLinejoin="round" /><path d="M-112 -20 l28 0 l-24 44 z M52 -20 l28 0 l-24 44 z" fill="#fff" opacity={0.85} /></g>}
      <BocaMuelas come={come} f={f} fondo="#8c1424" borde="#e0431b" anillos={["#ff5a2b", "#ffa51f", "#ffe06b"]} />
    </g>
  );
};
