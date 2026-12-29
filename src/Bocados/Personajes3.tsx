// Personajes del episodio 3 (sin nada de espacio). Mismas reglas: bisagra en (360,600), labios en y = 600, miran a la derecha.
import React from "react";
import { TINTA } from "./Objetos";
import { BocaMuelas, Ficha, fila, L, l, Ojo } from "./Partes";

const ceja = (enfado: boolean, a: string, b: string) => (enfado ? a : b);

export const FICHAS3: Record<"vampiro" | "pirata" | "castor" | "gorila" | "cocodrilo", Ficha> = {
  vampiro: {
    morro: 700, piel: "#dcd3f5", boca: "#6b0f2e", punta: false, sudor: [470, 290],
    sup: [[424, 52, 56], [476, 52, 56], [528, 52, 56], [580, 46, 104, "p"], [628, 52, 54]], inf: fila(424, 5, 50, 50),
    Cuerpo: () => (
      <>
        <path d="M-260 1300 Q-230 960 60 900 H470 Q640 940 690 1300 Z" fill="#2b2440" {...L} />
        <path d="M160 640 H420 V900 H160 Z" fill="#b9acdf" {...L} />
        <path d="M200 900 H440 L500 1300 H250 Z" fill="#fff" {...L} />
        <path d="M190 960 L-30 520 Q30 560 70 610 Q180 720 330 960 Z" fill="#e0203f" {...L} />
        <path d="M430 960 L560 700 Q610 800 580 900 Q540 960 470 990 Z" fill="#e0203f" {...L} />
        <path d="M330 990 L230 940 V1046 Z M350 990 L450 940 V1046 Z" fill="#e0203f" {...L} /><circle cx={340} cy={992} r={24} fill="#ffd23f" {...L} strokeWidth={9} />
        <path d="M352 1090 v30 M362 1170 v30" {...l} strokeWidth={12} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M320 690 Q226 680 216 520 Q196 300 400 270 Q600 262 642 366 Q652 400 668 424 L764 488 Q776 514 746 526 L700 540 Q712 592 694 606 H372 Z" fill="#dcd3f5" {...L} />
        <path d="M280 700 Q140 650 130 460 Q130 240 320 190 Q540 150 634 290 L664 392 Q610 336 556 346 Q500 356 466 446 L436 366 Q400 430 392 520 L352 470 Q316 600 336 696 Z" fill="#2b2440" {...L} />
        <path d="M210 330 Q300 230 450 240 M196 430 Q230 350 300 310" stroke="#6a5c99" strokeWidth={15} strokeLinecap="round" fill="none" />
        <path d="M316 590 Q262 500 222 392 Q330 424 372 492 Q390 560 344 598 Z" fill="#dcd3f5" {...L} /><path d="M272 440 Q330 480 336 552" {...l} />
        <path d="M480 540 Q520 516 560 540 M650 566 q-12 -14 -28 -10" {...l} strokeWidth={6} opacity={0.6} />
        <path d="M498 494 Q560 520 616 490" stroke="#a58fd6" strokeWidth={13} strokeLinecap="round" fill="none" />
        <Ojo x={560} y={436} r={52} iris="#e0203f" parpado="#b9acdf" pose={pose} />
        <path d={ceja(pose.animo === "esfuerzo", "M482 360 L634 408", "M488 384 Q540 316 634 366")} {...l} strokeWidth={24} />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M336 596 H680 Q704 640 690 700 Q664 772 540 756 Q380 748 322 676 Z" fill="#dcd3f5" {...L} />
        <path d="M352 684 Q500 760 688 696 Q650 758 540 748 Q400 742 352 684" fill="#b9acdf" />
        <path d="M622 748 Q650 790 676 740 Z" fill="#2b2440" {...L} strokeWidth={9} />
      </>
    ),
  },
  pirata: {
    morro: 710, piel: "#e8a06a", boca: "#6b1230", punta: false, sudor: [330, 420],
    sup: [[424, 54, 58], [478, 54, 58], [532, 54, 58], [586, 50, 58, "oro"], [636, 54, 56]], inf: [[424, 52, 52], [476, 52, 52], [528, 52, 52], [580, 52, 52], [634, 46, 48, "oro"]],
    Cuerpo: ({ pose }) => (
      <>
        <path d="M-260 1300 Q-230 960 60 900 H470 Q640 940 690 1300 Z" fill="#fff" {...L} />
        <clipPath id="camisaP"><path d="M-260 1300 Q-230 960 60 900 H470 Q640 940 690 1300 Z" /></clipPath>
        <g clipPath="url(#camisaP)">{[960, 1050, 1140].map((y) => <path key={y} d={`M-300 ${y + 40} Q200 ${y - 30} 800 ${y + 50} V${y + 92} Q200 ${y + 12} -300 ${y + 82} Z`} fill="#e0303f" />)}</g>
        <path d="M-260 1300 Q-230 960 60 900 H230 Q150 1060 170 1300 Z" fill="#243b7a" {...L} />
        {[990, 1070].map((y) => <circle key={y} cx={118} cy={y} r={18} fill="#ffd23f" {...L} strokeWidth={8} />)}
        <path d="M160 640 H420 V880 Q290 930 160 880 Z" fill="#c47c48" {...L} />
        <g transform={`rotate(${Math.sin(pose.f * 0.4) * (pose.animo === "dolor" ? 16 : 5)} 520 1150)`}>
          <path d="M470 1200 L510 1030 L640 1050 L650 1240 Z" fill="#243b7a" {...L} /><rect x={500} y={1006} width={150} height={48} rx={18} fill="#ffd23f" {...L} />
          <path d="M576 1004 V956 Q576 900 632 900 Q690 902 686 954 Q680 990 648 986" fill="none" stroke={TINTA} strokeWidth={42} strokeLinecap="round" /><path d="M576 1000 V956 Q576 900 632 900 Q690 902 686 954 Q680 990 648 986" fill="none" stroke="#cfd8ea" strokeWidth={19} strokeLinecap="round" />
        </g>
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M250 560 Q170 640 190 740 Q250 760 300 690 Z" fill="#3a2520" {...L} />
        <path d="M320 690 Q206 680 206 520 Q196 320 400 290 Q600 282 646 380 Q656 416 662 438 Q774 420 786 498 Q782 556 712 552 Q722 592 704 606 H372 Z" fill="#e8a06a" {...L} />
        <circle cx={286} cy={530} r={42} fill="#e8a06a" {...L} /><path d="M272 516 q24 0 18 30" {...l} /><circle cx={280} cy={606} r={30} fill="none" stroke={TINTA} strokeWidth={24} /><circle cx={280} cy={606} r={30} fill="none" stroke="#ffd23f" strokeWidth={10} />
        <path d="M330 480 Q330 580 420 606 H376 Q300 600 300 480 Z" fill="#3a2520" />
        <path d="M640 556 Q580 520 520 560 Q470 584 440 548 Q450 610 520 606 Q600 604 700 566 Q716 548 640 556 Z" fill="#3a2520" {...L} strokeWidth={9} />
        <path d="M470 420 l40 90 M484 470 l28 -12" stroke="#a85a34" strokeWidth={9} strokeLinecap="round" fill="none" />
        <Ojo x={572} y={448} r={52} iris="#2f9a5b" parpado="#c47c48" pose={pose} />
        <path d={ceja(pose.animo === "esfuerzo", "M494 372 L650 416", "M500 392 Q572 340 646 382")} stroke="#3a2520" strokeWidth={27} strokeLinecap="round" fill="none" />
        <path d="M168 372 Q420 270 668 356 L676 310 Q420 220 160 318 Z" fill="#e0303f" {...L} />
        <path d="M60 346 Q130 330 170 240 Q250 90 420 100 Q590 110 650 220 Q700 300 792 290 Q740 372 640 330 Q420 250 200 340 Q110 390 60 346 Z" fill="#2b2440" {...L} />
        <path d="M70 344 Q140 334 190 296 Q420 210 650 286 Q720 316 784 294" stroke="#ffd23f" strokeWidth={12} fill="none" strokeLinecap="round" />
        <g transform="translate(424 176)"><path d="M-46 38 L46 66 M46 38 L-46 66" stroke="#fff" strokeWidth={13} strokeLinecap="round" /><path d="M-40 -6 Q-40 -46 0 -46 Q40 -46 40 -6 Q40 14 22 18 V36 H-22 V18 Q-40 14 -40 -6 Z" fill="#fff" stroke={TINTA} strokeWidth={6} /><circle cx={-15} cy={-6} r={10} fill={TINTA} /><circle cx={15} cy={-6} r={10} fill={TINTA} /></g>
      </>
    ),
    Abajo: () => (
      <>
        <path d="M330 596 H690 Q716 636 700 690 Q720 730 660 748 Q664 812 596 806 Q560 868 510 806 Q440 840 420 770 Q330 760 306 676 Z" fill="#3a2520" {...L} />
        <path d="M350 604 H690 Q706 630 696 660 Q560 690 350 640 Z" fill="#e8a06a" />
        <path d="M440 700 q20 40 60 50 M540 706 q10 34 50 40 M630 700 q0 20 20 24" stroke="#6b4636" strokeWidth={10} fill="none" strokeLinecap="round" />
        <circle cx={552} cy={826} r={14} fill="#ffd23f" {...L} strokeWidth={7} />
      </>
    ),
  },
  castor: {
    morro: 740, piel: "#9a5a2c", boca: "#7a1535", punta: false, sudor: [330, 380],
    sup: [[424, 50, 50], [474, 50, 50], [524, 50, 50], [576, 66, 118, "miel"], [644, 66, 122, "miel"]], inf: [[424, 50, 46], [474, 50, 46], [524, 50, 46], [580, 50, 66, "miel"], [632, 50, 66, "miel"]],
    Cuerpo: () => (
      <>
        <path d="M-260 1300 Q-240 900 110 700 H420 Q560 900 620 1300 Z" fill="#9a5a2c" {...L} />
        <path d="M330 760 Q470 780 540 1000 Q570 1120 580 1300 H330 Q270 1000 330 760 Z" fill="#e0ab72" />
        <path d="M200 1050 H560 L590 1300 H190 Z" fill="#3b6bff" {...L} /><path d="M20 730 Q90 900 230 1070 L300 1056 Q180 900 130 700 Z" fill="#3b6bff" {...L} />
        <circle cx={262} cy={1090} r={24} fill="#ffd23f" {...L} strokeWidth={8} /><path d="M360 1110 H500 V1180 Q430 1220 360 1180 Z" fill="#2a4fd0" {...L} strokeWidth={8} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <circle cx={196} cy={330} r={64} fill="#9a5a2c" {...L} /><circle cx={196} cy={330} r={32} fill="#e0ab72" />
        <path d="M330 716 Q110 700 106 470 Q126 250 350 236 Q540 230 610 380 Q650 434 716 446 Q776 470 764 548 Q758 596 734 606 H372 Z" fill="#9a5a2c" {...L} />
        <path d="M430 604 Q420 500 540 480 Q650 450 706 462 Q764 480 756 550 Q750 596 732 602 Z" fill="#e0ab72" />
        <path d="M700 408 Q776 396 784 446 Q776 492 728 486 Q684 462 700 408 Z" fill={TINTA} /><ellipse cx={738} cy={428} rx={16} ry={9} fill="#fff" opacity={0.9} />
        {[[560, 540], [604, 566], [620, 526]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={7} fill="#7a4420" />)}
        <path d="M520 560 L400 540 M524 584 L410 590" {...l} strokeWidth={6} />
        <path d="M160 520 q30 24 60 6 M180 580 q34 26 66 6" {...l} stroke="#6f3d1a" strokeWidth={11} />
        <Ojo x={556} y={404} r={52} iris="#6f3d1a" parpado="#7a4420" pose={pose} />
        <path d={ceja(pose.animo === "esfuerzo", "M482 340 L622 382", "M488 346 Q546 300 616 338")} stroke="#5a3014" strokeWidth={24} strokeLinecap="round" fill="none" />
        <path d="M120 330 Q150 110 380 104 Q570 110 600 296 Z" fill="#ffc21f" {...L} /><path d="M330 108 Q360 60 410 106 L440 300 H320 Z" fill="#ffdc6b" {...L} strokeWidth={9} />
        <path d="M92 340 Q360 262 680 300 Q700 330 670 336 Q380 306 110 382 Q76 372 92 340 Z" fill="#ffc21f" {...L} /><path d="M176 264 Q200 170 280 140" stroke="#fff3c0" strokeWidth={17} fill="none" strokeLinecap="round" />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M330 596 H706 Q730 640 694 696 Q640 756 520 750 Q360 744 312 676 Z" fill="#e0ab72" {...L} />
        <path d="M344 684 Q520 756 690 682 Q640 746 520 742 Q390 736 344 684" fill="#b9834c" />
      </>
    ),
  },
  gorila: {
    morro: 770, piel: "#6d6a80", boca: "#7a1535", punta: false, sudor: [380, 290],
    sup: [[424, 58, 62], [482, 58, 62], [540, 58, 62], [600, 50, 100, "p"], [654, 58, 58], [712, 44, 54]], inf: [[424, 56, 56], [480, 56, 56], [536, 56, 56], [594, 48, 84, "p"], [646, 54, 52], [700, 42, 48]],
    Cuerpo: ({ pose }) => (
      <>
        <path d="M-300 1300 Q-300 800 90 620 H420 Q640 780 700 1300 Z" fill="#35324a" {...L} />
        <path d="M330 800 Q520 800 600 1000 Q560 1130 400 1110 Q300 1000 330 800 Z" fill="#6d6a80" {...L} /><path d="M430 850 Q420 980 480 1096" {...l} />
        <path d="M150 880 Q300 1060 520 920" fill="none" stroke={TINTA} strokeWidth={44} strokeLinecap="round" /><path d="M150 880 Q300 1060 520 920" fill="none" stroke="#ffd23f" strokeWidth={21} strokeDasharray="26 13" strokeLinecap="round" />
        <g transform={`translate(0 ${pose.animo === "feliz" ? Math.sin(pose.f * 0.9) * 26 : 0})`}><path d="M-60 1300 Q40 1020 260 1050 Q360 1080 350 1160 Q340 1230 240 1220 Q180 1230 170 1300 Z" fill="#35324a" {...L} /><path d="M262 1056 Q372 1070 356 1166 Q330 1226 262 1210 Q214 1130 262 1056" fill="#6d6a80" {...L} /><path d="M290 1100 h56 M284 1140 h70 M290 1180 h52" {...l} /></g>
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M330 716 Q70 700 76 440 Q110 130 350 130 Q520 130 620 300 Q650 420 560 560 L480 640 Z" fill="#35324a" {...L} />
        <path d="M150 400 Q180 250 290 200 M130 520 q10 50 50 90" stroke="#5a5678" strokeWidth={15} strokeLinecap="round" fill="none" />
        <circle cx={300} cy={470} r={48} fill="#6d6a80" {...L} /><path d="M284 452 q30 2 22 40" {...l} />
        <path d="M396 606 Q380 500 440 440 Q430 340 530 316 Q640 306 660 400 Q664 440 720 452 Q800 480 794 556 Q788 598 764 606 Z" fill="#6d6a80" {...L} />
        <path d="M470 520 Q600 470 780 520 Q800 580 764 602 H420 Q420 556 470 520 Z" fill="#8f8ca3" />
        <path d="M676 452 Q720 420 752 462 Q756 500 706 500 Q672 490 676 452 Z" fill="#4a475e" {...L} strokeWidth={8} /><ellipse cx={728} cy={474} rx={12} ry={9} fill={TINTA} />
        <path d="M520 560 q26 -14 50 0" {...l} strokeWidth={6} opacity={0.6} />
        <Ojo x={568} y={418} r={48} iris="#c9702a" parpado="#4a475e" pose={pose} />
        <path d={ceja(pose.animo === "esfuerzo", "M462 346 L648 396", "M462 366 Q560 300 646 366")} stroke={TINTA} strokeWidth={58} strokeLinecap="round" fill="none" /><path d={ceja(pose.animo === "esfuerzo", "M462 346 L648 396", "M462 366 Q560 300 646 366")} stroke="#4a475e" strokeWidth={34} strokeLinecap="round" fill="none" />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M326 596 H738 Q776 650 730 720 Q660 790 510 776 Q350 764 296 680 Z" fill="#6d6a80" {...L} />
        <path d="M326 640 Q420 760 560 770 Q350 780 296 680 Z" fill="#35324a" />
        <path d="M600 724 q40 20 80 -8" {...l} strokeWidth={6} opacity={0.6} />
      </>
    ),
  },
  cocodrilo: {
    morro: 800, piel: "#4fb34a", boca: "#8c1f3a", punta: true, sudor: [340, 330],
    sup: [[424, 44, 48], [468, 44, 60], [512, 44, 52], [556, 48, 84], [604, 44, 56], [648, 44, 52], [692, 48, 80], [742, 42, 50]], inf: [[436, 44, 46], [480, 44, 58], [524, 44, 48], [570, 44, 50], [616, 46, 74], [662, 44, 48], [708, 42, 58]],
    Cuerpo: () => (
      <>
        <path d="M-300 1300 Q-300 800 80 600 L430 650 Q500 900 630 1300 Z" fill="#4fb34a" {...L} />
        <path d="M330 670 L430 650 Q500 900 630 1300 H380 Q270 980 330 670 Z" fill="#f4e6a2" {...L} />
        {[780, 870, 960, 1050, 1140].map((y, i) => <path key={y} d={`M${318 + i * 10} ${y} Q${400 + i * 14} ${y + 32} ${458 + i * 30} ${y - 6}`} {...l} stroke="#cdb566" strokeWidth={9} />)}
        {[[60, 740], [-10, 860], [130, 880], [60, 990], [180, 1030], [-20, 1100]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y} q34 -34 68 0 q-34 26 -68 0`} fill="#2f7f3a" />)}
        <path d="M390 860 L270 800 V930 Z M400 860 L520 796 V930 Z" fill="#e0303f" {...L} /><circle cx={396} cy={862} r={27} fill="#ff6f7d" {...L} strokeWidth={9} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        {[[300, 236], [214, 290], [150, 372], [112, 470], [108, 576]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${-14 - i * 20})`} d="M-40 22 Q-20 -40 4 -52 Q24 -20 46 22 Z" fill="#2f7f3a" {...L} />)}
        <path d="M330 716 Q110 700 106 480 Q126 290 330 260 Q360 190 450 190 Q540 200 552 300 Q590 400 690 420 Q712 372 768 376 Q838 392 836 490 Q834 590 798 606 H372 Z" fill="#4fb34a" {...L} />
        <path d="M420 566 Q640 580 832 520 Q826 590 796 600 H376 Q382 570 420 566" fill="#8fd76a" />
        {[[190, 420], [240, 520], [170, 540], [290, 380]].map(([x, y]) => <path key={x} d={`M${x} ${y} q34 -34 68 0 q-34 26 -68 0`} fill="#2f7f3a" />)}
        {[[600, 470], [660, 480], [630, 516]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={9} fill="#2f7f3a" />)}
        <ellipse cx={778} cy={420} rx={20} ry={13} fill={TINTA} transform="rotate(-16 778 420)" />
        <Ojo x={462} y={300} r={58} iris="#ffd23f" parpado="#2f7f3a" pose={pose} />
        <path d={ceja(pose.animo === "esfuerzo", "M376 226 L550 278", "M380 222 Q460 170 540 232")} stroke={TINTA} strokeWidth={46} strokeLinecap="round" fill="none" /><path d={ceja(pose.animo === "esfuerzo", "M376 226 L550 278", "M380 222 Q460 170 540 232")} stroke="#2f7f3a" strokeWidth={24} strokeLinecap="round" fill="none" />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M330 596 H766 Q796 634 756 690 Q690 744 520 744 Q360 744 306 676 Z" fill="#f4e6a2" {...L} />
        <path d="M344 684 Q540 750 756 674 Q680 738 520 736 Q390 732 344 684" fill="#cdb566" />
      </>
    ),
  },
};

// ---------- el inodoro ----------
export const Inodoro: React.FC<{ f: number; come: number; feliz: boolean; mira: number; corona?: number }> = ({ f, come, feliz, mira, corona = 0 }) => {
  const t = Math.sin(f * 1.7) * come * 5;
  const ojo = (x: number, s: number) =>
    feliz ? <path d={`M${x - 42} -122 Q${x} -186 ${x + 42} -122`} {...l} strokeWidth={17} /> : f % 83 < 4 ? <path d={`M${x - 38} -136 H${x + 38}`} {...l} strokeWidth={15} /> : (
      <g><circle cx={x} cy={-136} r={48 * s} fill="#fff" stroke={TINTA} strokeWidth={11} /><circle cx={x + 15 * mira} cy={-130} r={25 * s} fill="#1fa7d8" /><circle cx={x + 17 * mira} cy={-130} r={14 * s} fill={TINTA} /><circle cx={x + 8 * mira} cy={-144} r={7} fill="#fff" /></g>
    );
  return (
    <g transform={`rotate(${t * 0.5})`}>
      {/* cisterna, palanca y papel */}
      <path d="M-190 -330 H270 L250 -40 H-170 Z" fill="#e3ecf8" {...L} /><path d="M-184 -180 L-170 -40 H250 L258 -160 Z" fill="#b9c8e0" opacity={0.7} />
      <rect x={-216} y={-376} width={512} height={62} rx={24} fill="#fff" {...L} />
      <g transform={`rotate(${come * 46 + t} 232 -262)`}><path d="M232 -262 H326" stroke={TINTA} strokeWidth={42} strokeLinecap="round" /><path d="M232 -262 H326" stroke="#ffd23f" strokeWidth={19} strokeLinecap="round" /></g>
      {/* tapa levantada con los ojos */}
      <path d="M-160 20 Q-190 -270 40 -272 Q270 -270 240 20 Z" fill="#fff" {...L} /><path d="M-128 -40 Q-140 -238 40 -240" stroke="#dbe6f5" strokeWidth={15} fill="none" strokeLinecap="round" />
      {/* taza */}
      <path d="M-70 330 Q-60 430 -110 500 H190 Q140 430 150 330 Z" fill="#e3ecf8" {...L} /><path d="M-140 500 H220 V536 H-140 Z" fill="#fff" {...L} />
      <path d="M-218 60 Q-216 300 -40 372 H120 Q296 300 298 60 Z" fill="#fff" {...L} /><path d="M160 350 Q286 280 290 90 Q250 260 100 330 Z" fill="#b9c8e0" /><path d="M-176 200 Q-150 280 -90 318" stroke="#dbe6f5" strokeWidth={17} fill="none" strokeLinecap="round" />
      <ellipse cx={40} cy={62} rx={264} ry={176 + come * 14} fill="#fff" {...L} /><ellipse cx={40} cy={62} rx={222} ry={146 + come * 14} fill="#dbe6f5" {...L} strokeWidth={8} />
      <BocaMuelas come={come} f={f} fondo="#0b5a94" borde="#ff6f8d" anillos={["#1fa7d8", "#6fe3ff", "#e6fbff"]} />
      {[-150, 230].map((x) => <circle key={x} cx={x} cy={-54} r={27} fill="#ff9ec6" opacity={0.85} />)}
      <g transform="translate(0 -38)">{ojo(-26, 1)}{ojo(102, 1.08)}</g>
      {feliz && [0, 1, 2, 3].map((k) => <circle key={k} cx={-70 + k * 74} cy={-20 - ((f * 5 + k * 47) % 190)} r={13 + (k % 3) * 6} fill="#d8f7ff" stroke={TINTA} strokeWidth={6} opacity={1 - ((f * 5 + k * 47) % 190) / 200} />)}
      {/* corona-desatascador */}
      {corona > 0 && (
        <g transform={`translate(40 ${-376 - (1 - corona) * 900}) rotate(${(1 - corona) * 40 - 6})`}>
          <rect x={-15} y={-150} width={30} height={110} rx={12} fill="#c98a4b" {...L} strokeWidth={10} /><path d="M-92 8 Q-88 -62 0 -64 Q88 -62 92 8 Z" fill="#e0303f" {...L} /><path d="M-104 -6 H104 V24 H-104 Z" fill="#ffd23f" {...L} /><path d="M-58 -22 Q-48 -44 -24 -48" stroke="#ff9aa6" strokeWidth={11} fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};
