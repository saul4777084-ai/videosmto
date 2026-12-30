// Episodio 6: personajes de fiesta.
import React from "react";
import { Ceja, Ficha, fila, L, l, Nube, Ojo, Torso } from "./Partes";
import { TINTA } from "./Tinta";

const CARAH = "M320 690 Q226 680 216 520 Q196 300 400 270 Q600 262 646 370 Q658 408 662 432 Q762 424 770 496 Q764 548 700 548 Q712 592 694 606 H372 Z";
const MANDH = "M336 596 H680 Q710 640 680 700 Q640 760 520 760 Q370 754 322 676 Z";
const Oreja: React.FC<{ c: string }> = ({ c }) => <><circle cx={286} cy={516} r={42} fill={c} {...L} /><path d="M272 502 q24 0 18 30" {...l} /></>;

export const FICHAS6: Record<"payaso" | "chef" | "rey" | "luchador" | "vikingo", Ficha> = {
  payaso: {
    morro: 700, piel: "#fff", boca: "#7a1535", punta: false, sudor: [450, 300],
    sup: fila(424, 5, 52, 56), inf: fila(424, 5, 50, 50),
    Cuerpo: () => (
      <>
        <Torso color="#ffd23f" sombra="#e09a1f" cuello="#e6e0f2" />
        {[[40, 1000, "#e0303f"], [190, 1090, "#3b6bff"], [-60, 1120, "#58c25a"], [470, 1040, "#e0303f"], [560, 1130, "#3b6bff"]].map(([x, y, c]) => <circle key={`${x}`} cx={Number(x)} cy={Number(y)} r={34} fill={String(c)} {...L} strokeWidth={8} />)}
        {[0, 1, 2, 3, 4, 5, 6].map((k) => <path key={k} transform={`translate(290 850) rotate(${(k - 3) * 24})`} d="M0 0 Q-60 70 -40 130 Q0 160 40 130 Q60 70 0 0 Z" fill={k % 2 ? "#ff5fa2" : "#53d8ff"} {...L} strokeWidth={9} />)}
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <Nube color="#ff4d5e" b={[[230, 330, 84], [150, 420, 86], [130, 530, 80], [190, 630, 74], [260, 440, 90]]} />
        <path d="M110 440 q20 -50 60 -56 M120 560 q30 30 70 20 M200 300 q30 -30 60 -10" stroke="#b71f3a" strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d={CARAH} fill="#fff" {...L} /><Oreja c="#ffe3e8" />
        <path d="M430 604 Q420 552 500 556 Q620 566 700 556 Q706 590 692 604 Z" fill="#e0303f" />
        <path d="M560 346 L600 440 L560 540 L520 440 Z" fill="#53b8ff" {...L} strokeWidth={7} />
        <Ojo x={560} y={442} r={50} iris="#7b3ff2" parpado="#53b8ff" pose={pose} />
        <Ceja pose={pose} enfado="M486 340 L640 392" normal="M500 322 Q560 270 628 322" color={TINTA} w={16} />
        {pose.animo !== "dolor" && <><circle cx={738} cy={486} r={58} fill="#e0303f" {...L} /><circle cx={720} cy={466} r={15} fill="#fff" opacity={0.85} /></>}
        <path d="M300 268 L370 70 L480 252 Z" fill="#7b3ff2" {...L} /><path d="M330 184 L426 172 M312 236 L466 224" stroke="#ffd23f" strokeWidth={17} strokeLinecap="round" /><Nube color="#ffd23f" b={[[370, 68, 24]]} borde={10} />
        <path d="M280 268 Q390 220 500 256" stroke={TINTA} strokeWidth={34} strokeLinecap="round" fill="none" /><path d="M280 268 Q390 220 500 256" stroke="#53d8ff" strokeWidth={14} strokeLinecap="round" fill="none" />
      </>
    ),
    Abajo: () => (<><path d={MANDH} fill="#fff" {...L} /><path d="M400 602 H680 Q700 630 688 660 Q560 690 420 650 Z" fill="#e0303f" /><path d="M352 684 Q500 766 682 684 Q640 754 520 752 Q400 748 352 684" fill="#d8d0ea" /></>),
  },
  chef: {
    morro: 700, piel: "#f2b48a", boca: "#7a1535", punta: false, sudor: [330, 430],
    sup: fila(424, 5, 52, 56), inf: fila(424, 5, 50, 50),
    Cuerpo: () => (
      <>
        <Torso color="#fff" sombra="#d3dbea" cuello="#d18f64" />
        <path d="M250 940 L330 1300 M470 960 L500 1300" {...l} />{[1010, 1100].map((y) => <g key={y}><circle cx={320} cy={y} r={18} fill={TINTA} /><circle cx={450} cy={y} r={18} fill={TINTA} /></g>)}
        <path d="M130 860 Q290 940 450 860 L470 920 Q300 1000 110 920 Z" fill="#e0303f" {...L} /><path d="M360 930 L320 1040 L390 1000 L430 1050 L420 930 Z" fill="#e0303f" {...L} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M250 340 Q160 470 220 640 Q270 680 310 640 Q290 460 360 340 Z" fill="#4a2a1a" {...L} />
        <path d={CARAH} fill="#f2b48a" {...L} /><Oreja c="#f2b48a" /><path d="M250 380 Q230 450 256 480 Q300 440 340 330 Z" fill="#4a2a1a" {...L} strokeWidth={8} />
        <ellipse cx={476} cy={530} rx={42} ry={24} fill="#ff8f7d" opacity={0.75} />
        <path d="M690 560 Q600 530 540 570 Q490 600 450 560 Q440 530 470 520 Q430 510 424 556 Q430 610 510 606 Q600 604 690 580 Q730 566 760 590 Q770 560 740 548 Z" fill="#4a2a1a" {...L} strokeWidth={8} />
        <Ojo x={562} y={438} r={52} iris="#7a4a1a" parpado="#d18f64" pose={pose} />
        <Ceja pose={pose} enfado="M486 354 L640 402" normal="M494 368 Q560 320 638 362" color="#4a2a1a" w={24} />
        <Nube color="#fff" b={[[220, 200, 76], [310, 130, 84], [430, 110, 84], [540, 160, 74], [380, 200, 110]]} />
        <path d="M206 350 L190 230 Q400 160 590 226 L606 322 Q400 260 206 350 Z" fill="#fff" {...L} /><path d="M290 220 L300 290 M390 204 L394 268 M490 212 L496 280" {...l} stroke="#b5c2d9" strokeWidth={10} />
      </>
    ),
    Abajo: () => (<><path d={MANDH} fill="#f2b48a" {...L} /><path d="M352 684 Q500 766 682 684 Q640 754 520 752 Q400 748 352 684" fill="#d18f64" /><path d="M600 700 q24 16 48 -4" {...l} strokeWidth={6} opacity={0.6} /></>),
  },
  rey: {
    morro: 700, piel: "#ffd0b0", boca: "#7a1535", punta: false, sudor: [330, 430],
    sup: [[424, 52, 56], [476, 52, 56], [528, 52, 56], [580, 52, 56, "oro"], [632, 52, 56]], inf: fila(424, 5, 50, 50),
    Cuerpo: () => (
      <>
        <Torso color="#c9203f" sombra="#93122c" cuello="#f3b48f" />
        <Nube color="#fff" b={[[20, 960, 70], [110, 930, 74], [220, 950, 76], [330, 960, 76], [430, 940, 70], [510, 970, 62]]} />{[[20, 960], [110, 940], [220, 970], [330, 970], [430, 950], [510, 980]].map(([x, y]) => <path key={x} d={`M${x} ${y} l-10 26 h20 Z`} fill={TINTA} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />)}
        <path d="M330 1040 L372 1090 L330 1140 L288 1090 Z" fill="#58e07a" {...L} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <Nube color="#f4f4fb" b={[[220, 420, 66], [190, 510, 70], [200, 610, 66], [260, 670, 54]]} />
        <path d={CARAH} fill="#ffd0b0" {...L} /><Oreja c="#ffd0b0" /><path d="M240 400 Q300 420 340 340 L300 300 L230 340 Z" fill="#f4f4fb" {...L} strokeWidth={8} />
        <ellipse cx={476} cy={520} rx={42} ry={22} fill="#ff8f9d" opacity={0.75} />
        <path d="M700 556 Q610 526 550 560 Q480 600 420 550 Q400 610 480 620 Q600 624 700 580 Q760 560 776 580 Q780 550 740 546 Z" fill="#f4f4fb" {...L} strokeWidth={9} />
        <Ojo x={562} y={438} r={52} iris="#3b6bff" parpado="#f3b48f" pose={pose} />
        <Ceja pose={pose} enfado="M484 356 L642 402" normal="M490 372 Q556 318 640 362" color="#d9d9ea" w={26} />
        {pose.animo !== "dolor" && (
          <><path d="M196 350 L170 130 L270 220 L330 80 L410 200 L500 80 L540 210 L640 140 L616 320 Q400 250 196 350 Z" fill="#ffc92e" {...L} /><path d="M200 346 Q400 250 616 318 L622 270 Q400 200 194 296 Z" fill="#e09a1f" {...L} strokeWidth={9} />{[[290, 288, "#e0303f"], [404, 262, "#53d8ff"], [520, 268, "#58e07a"]].map(([x, y, c]) => <circle key={`${x}`} cx={Number(x)} cy={Number(y)} r={20} fill={String(c)} {...L} strokeWidth={7} />)}{[[170, 126], [330, 76], [500, 76], [640, 136]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={18} fill="#fff" {...L} strokeWidth={8} />)}</>
        )}
      </>
    ),
    Abajo: () => (<><path d="M326 596 H680 Q700 612 696 640 Q730 700 676 730 Q680 800 610 790 Q580 860 520 800 Q440 830 420 760 Q320 750 306 676 Z" fill="#f4f4fb" {...L} /><path d="M430 602 H680 Q692 620 686 644 Q560 664 430 632 Z" fill="#ffd0b0" /><path d="M430 700 q20 36 56 50 M530 700 q10 34 40 50 M610 690 q0 30 24 44" {...l} stroke="#b9b9d1" strokeWidth={11} /></>),
  },
  luchador: {
    morro: 720, piel: "#d98f5c", boca: "#7a1535", punta: false, sudor: [330, 330],
    sup: fila(424, 5, 55, 58), inf: fila(424, 5, 53, 52),
    Cuerpo: () => (
      <>
        <path d="M-300 1300 Q-300 760 -60 760 L100 900 L80 1300 Z" fill="#3b2fc9" {...L} />
        <path d="M-200 1300 Q-230 960 30 860 H480 Q690 900 720 1300 Z" fill="#d98f5c" {...L} /><path d="M300 960 Q330 1080 540 1060 M300 960 Q250 1090 90 1070 M320 1100 V1300" {...l} strokeWidth={11} /><circle cx={480} cy={1020} r={12} fill="#a8623a" /><circle cx={150} cy={1030} r={12} fill="#a8623a" />
        <path d="M130 640 H440 V880 Q290 930 130 880 Z" fill="#b87244" {...L} /><path d="M80 830 Q290 930 480 830 L500 900 Q300 990 60 900 Z" fill="#3b2fc9" {...L} /><circle cx={330} cy={926} r={30} fill="#ffd23f" {...L} strokeWidth={9} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M320 696 Q200 680 196 510 Q180 260 400 240 Q606 236 656 370 Q664 408 670 430 Q768 424 776 494 Q770 552 716 552 Q734 592 714 606 H372 Z" fill="#e0203f" {...L} />
        <path d="M400 244 Q460 340 440 470 Q430 560 470 606 H372 L320 692 Q230 684 206 590 Q330 480 300 260 Q340 244 400 244 Z" fill="#a3122e" />
        <path d="M470 440 Q500 340 640 380 L662 436 Q650 520 560 524 Q480 520 470 440 Z" fill="#fff" {...L} />
        <path d="M676 560 Q560 520 440 560 Q420 600 440 606 H712 Q730 590 714 556 Z" fill="#fff" {...L} strokeWidth={9} />
        <path d="M330 250 L400 170 L420 250 L500 160 L510 252 L590 200 L590 290 Q460 230 330 290 Z" fill="#ffd23f" {...L} /><path d="M250 420 l40 -60 l10 70 l60 20 l-60 30 l-6 70 l-44 -54 l-66 12 l34 -58 l-34 -54 Z" fill="#ffd23f" {...L} strokeWidth={8} />
        <Ojo x={562} y={446} r={48} iris="#2f9a5b" parpado="#d98f5c" pose={pose} />
        <Ceja pose={pose} enfado="M476 380 L650 424" normal="M484 384 Q560 340 640 384" color={TINTA} w={18} />
      </>
    ),
    Abajo: () => (<><path d="M330 596 H700 Q730 640 706 720 Q680 786 560 782 Q360 770 306 676 Z" fill="#e0203f" {...L} /><path d="M440 602 H694 Q706 640 690 668 Q560 690 450 650 Z" fill="#fff" {...L} strokeWidth={8} /><path d="M330 690 Q380 750 500 764 L520 690 Q420 690 330 640 Z" fill="#a3122e" /><path d="M650 736 q26 0 40 -20" {...l} strokeWidth={7} /></>),
  },
  vikingo: {
    morro: 720, piel: "#f5b98f", boca: "#7a1535", punta: false, sudor: [330, 460],
    sup: [[424, 56, 60], [480, 56, 60], [536, 56, 60], [592, 56, 60], [648, 52, 34]], inf: fila(424, 5, 54, 54),
    Cuerpo: () => (
      <>
        <path d="M-300 1300 Q-300 880 30 860 H490 Q690 900 720 1300 Z" fill="#6f7fae" {...L} /><path d="M220 960 H520 L540 1300 H200 Z" fill="#8a5630" {...L} />{[1010, 1090].map((y) => [260, 340, 420, 490].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r={13} fill="#ffd23f" {...L} strokeWidth={6} />))}
        <Nube color="#a8764a" b={[[-60, 930, 80], [40, 880, 84], [150, 900, 84], [270, 920, 84], [390, 900, 80], [490, 900, 74], [570, 950, 64]]} /><path d="M0 900 q14 30 30 0 M120 920 q14 30 30 0 M260 950 q14 30 30 0 M400 930 q14 30 30 0 M510 930 q14 30 30 0" {...l} stroke="#7a4f2a" strokeWidth={11} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M250 440 Q150 560 190 760 Q240 820 290 760 Q270 640 340 560 Z" fill="#ffb52e" {...L} /><path d="M196 600 L290 620 M190 680 L280 690" {...l} strokeWidth={10} />
        <path d="M250 300 Q90 310 50 160 Q40 70 100 60 Q130 180 280 200 Z" fill="#fff3d6" {...L} /><path d="M50 160 Q40 70 100 60 Q106 90 120 116 Z" fill="#c9a064" />
        <path d="M320 690 Q226 680 216 520 Q206 400 300 350 H640 Q656 400 662 432 Q772 420 782 496 Q776 552 712 552 Q732 592 714 606 H372 Z" fill="#f5b98f" {...L} />
        <path d="M720 560 Q620 520 550 560 Q480 610 400 560 Q360 560 340 500 Q300 560 330 640 Q400 670 500 630 Q640 640 730 590 Q770 570 720 560 Z" fill="#ffb52e" {...L} strokeWidth={9} /><path d="M440 590 q50 20 100 -14 M600 570 q50 -10 90 6" {...l} stroke="#d98412" strokeWidth={9} />
        <Ojo x={566} y={450} r={50} iris="#2a8fd0" parpado="#d9936a" pose={pose} />
        <Ceja pose={pose} enfado="M480 388 L650 424" normal="M484 396 Q560 356 650 392" color="#ffb52e" w={26} borde />
        <path d="M196 390 Q180 130 420 120 Q640 124 668 372 Q420 300 196 390 Z" fill="#9fb0cc" {...L} /><path d="M400 124 Q470 200 480 330 L560 336 Q540 190 460 126 Z" fill="#ffc92e" {...L} strokeWidth={9} />
        <path d="M184 402 Q420 300 680 384 L690 334 Q420 250 176 350 Z" fill="#ffc92e" {...L} />{[[240, 358], [340, 328], [450, 318], [560, 328], [650, 350]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={11} fill="#fff3c0" stroke={TINTA} strokeWidth={5} />)}
        <path d="M250 220 Q270 170 330 150" stroke="#fff" strokeWidth={15} fill="none" strokeLinecap="round" />
        <path d="M400 250 Q330 60 190 20 Q150 20 160 60 Q260 110 290 270 Z" fill="#fff3d6" {...L} /><path d="M226 36 Q150 0 160 60 Q190 76 214 100 Z" fill="#c9a064" />
      </>
    ),
    Abajo: () => (<><path d="M326 596 H704 Q732 640 704 700 Q730 760 660 770 Q650 860 580 850 Q560 960 510 850 Q430 860 420 780 Q310 760 300 676 Z" fill="#ffb52e" {...L} /><path d="M440 602 H700 Q712 624 702 652 Q570 670 440 634 Z" fill="#f5b98f" /><path d="M420 700 q30 50 80 60 M540 700 q0 50 30 80 M630 690 q0 40 30 50" {...l} stroke="#d98412" strokeWidth={12} /><path d="M480 860 h60" stroke={TINTA} strokeWidth={34} strokeLinecap="round" /><path d="M480 860 h60" stroke="#cfd8ea" strokeWidth={14} strokeLinecap="round" /></>),
  },
};
