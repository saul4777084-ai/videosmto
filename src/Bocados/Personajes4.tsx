// Episodio 4: monstruos. Bisagra en (360,600), labios en y = 600, miran a la derecha.
import { Ceja, Ficha, fila, L, l, Nube, Ojo, Torso, TORSO } from "./Partes";
import { TINTA } from "./Tinta";

const CARA_MOMIA = "M320 690 Q206 680 206 510 Q190 260 400 240 Q610 236 650 366 Q660 410 664 432 Q750 426 758 494 Q752 548 700 548 Q712 592 694 606 H372 Z";
const MAND_MOMIA = "M336 596 H680 Q710 640 680 700 Q640 764 520 764 Q370 756 322 676 Z";

export const FICHAS4: Record<"zombi" | "momia" | "bruja" | "frank" | "lobo", Ficha> = {
  zombi: {
    morro: 700, piel: "#a9cf8f", boca: "#5a1030", punta: false, sudor: [330, 470], colorDiente: "#f0e6a8", encia: "#a8486e",
    sup: [[424, 52, 56], [476, 50, 44], [528, 52, 60], [582, 48, 40], [632, 50, 62]], inf: [[424, 50, 50], [474, 50, 38], [526, 50, 52], [578, 48, 44], [628, 44, 30]],
    Cuerpo: ({ pose }) => (
      <>
        <Torso color="#4f7fc4" sombra="#38609c" cuello="#86ad6d" />
        <path d="M230 896 L290 1010 L340 940 L400 1020 L440 896 Z" fill="#86ad6d" {...L} /><path d="M-20 1040 l60 40 l-50 30 l70 40 M480 1060 l-50 30 l40 40" {...l} strokeWidth={11} />
        <path d="M280 1090 q60 -26 120 0 M286 1126 q56 -22 110 0" stroke="#fff3dd" strokeWidth={19} strokeLinecap="round" fill="none" />
        <g transform={`rotate(${Math.sin(pose.f * 0.2) * 6} 560 1200)`}><path d="M470 1240 L500 1040 H620 L640 1240 Z" fill="#4f7fc4" {...L} /><path d="M508 1044 V960 Q506 936 526 936 Q540 936 542 960 V900 Q544 878 562 880 Q578 882 578 906 V960 Q580 912 598 914 Q616 918 612 950 V1044 Z" fill="#a9cf8f" {...L} /></g>
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <Nube color="#ff9ec6" b={[[280, 330, 62], [340, 270, 66], [430, 246, 68], [520, 262, 64], [590, 310, 52], [440, 320, 90]]} />
        <path d="M290 300 q30 -34 66 -8 q-10 40 -50 34 M400 230 q34 -20 60 10 q30 -20 54 10 M470 300 q20 -30 54 -10" stroke="#d9598f" strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d="M320 690 Q226 680 214 540 Q206 450 226 386 L276 412 L326 358 L382 392 L438 338 L500 368 L560 318 L640 352 Q656 400 662 432 Q750 424 758 484 L716 500 L752 520 Q740 552 700 548 Q712 592 694 606 H372 Z" fill="#a9cf8f" {...L} />
        <circle cx={286} cy={520} r={40} fill="#a9cf8f" {...L} /><path d="M272 506 q24 0 18 30" {...l} />
        <path d="M450 520 Q500 500 540 530 Q530 572 480 570 Q444 556 450 520 Z" fill="#5a1030" {...L} strokeWidth={8} /><path d="M474 526 v36 M500 520 v44 M524 530 v30" stroke="#f0e6a8" strokeWidth={13} strokeLinecap="round" />
        <path d="M350 440 L420 470 M366 430 l-10 34 M392 440 l-10 34 M416 452 l-10 34" {...l} strokeWidth={8} />
        <circle cx={560} cy={440} r={74} fill="#6b8f58" />
        <Ojo x={560} y={440} r={60} iris="#ffd23f" parpado="#86ad6d" pose={pose} />
        <Ceja pose={pose} enfado="M486 372 L640 398" normal="M486 384 Q560 336 636 372" color="#4f6b3d" w={20} />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M336 596 H680 Q704 640 680 700 Q640 760 520 760 Q370 754 322 676 Z" fill="#a9cf8f" {...L} /><path d="M352 684 Q500 766 682 684 Q640 754 520 752 Q400 748 352 684" fill="#86ad6d" />
        <path d="M560 650 L640 690 M572 640 l-8 34 M600 654 l-8 34 M628 668 l-8 34" {...l} strokeWidth={8} />
      </>
    ),
  },
  momia: {
    morro: 700, piel: "#f3e7c6", boca: "#5a1030", punta: false, sudor: [470, 280], colorDiente: "#fff6d8",
    sup: fila(424, 5, 52, 56), inf: fila(424, 5, 50, 50),
    Cuerpo: ({ pose }) => (
      <>
        <path d="M160 640 H420 V884 H160 Z" fill="#dcc994" {...L} /><path d="M160 700 L420 740 M160 780 L420 760 M160 830 L420 860" {...l} strokeWidth={9} />
        <path d={TORSO} fill="#f3e7c6" {...L} /><clipPath id="momC"><path d={TORSO} /></clipPath>
        <g clipPath="url(#momC)"><path d="M-300 1000 L700 940 M-300 1060 L720 1030 M-300 1110 L720 1130 M-100 880 L760 1100" {...l} strokeWidth={10} /><path d="M430 900 Q600 960 640 1300 H500 Q500 1040 380 900 Z" fill="#c9b274" opacity={0.5} /></g>
        <path d={`M20 940 Q${-30 + Math.sin(pose.f * 0.15) * 20} 1000 ${20 + Math.sin(pose.f * 0.15) * 26} 1090 L${64 + Math.sin(pose.f * 0.15) * 26} 1080 Q30 1000 66 940 Z`} fill="#fff9e6" {...L} strokeWidth={9} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d={`M230 330 Q120 ${330 + Math.sin(pose.f * 0.2) * 18} 60 ${250 + Math.sin(pose.f * 0.2 + 1) * 24} L40 ${296 + Math.sin(pose.f * 0.2 + 1) * 24} Q120 390 230 390 Z`} fill="#fff9e6" {...L} />
        <path d={CARA_MOMIA} fill="#f3e7c6" {...L} /><clipPath id="momA"><path d={CARA_MOMIA} /></clipPath>
        <g clipPath="url(#momA)">
          <path d="M440 376 Q560 340 690 400 L690 500 Q560 540 420 480 Z" fill="#3a2540" />
          <path d="M180 330 Q420 230 680 330 M180 400 Q380 300 670 390 M190 470 Q300 420 440 440 M190 560 Q400 480 780 520 M200 640 Q420 540 760 570 M330 230 Q300 440 380 620 M560 220 Q540 300 580 370" {...l} strokeWidth={10} />
          <path d="M200 690 Q300 560 420 606 H300 Z" fill="#c9b274" opacity={0.6} />
        </g>
        <path d={CARA_MOMIA} fill="none" {...L} />
        <Ojo x={562} y={440} r={48} iris="#7ee04a" parpado="#3a2540" pose={pose} />
        <path d={pose.animo === "esfuerzo" ? "M430 356 L690 420 L684 380 L440 316 Z" : "M420 380 Q560 310 690 390 L684 346 Q560 280 424 336 Z"} fill="#fff9e6" {...L} strokeWidth={9} />
      </>
    ),
    Abajo: () => (
      <>
        <path d={MAND_MOMIA} fill="#f3e7c6" {...L} /><clipPath id="momB"><path d={MAND_MOMIA} /></clipPath>
        <g clipPath="url(#momB)"><path d="M300 660 Q500 700 720 640 M320 720 Q500 750 700 690 M460 590 Q440 680 480 780 M600 590 Q640 680 610 780" {...l} strokeWidth={10} /></g><path d={MAND_MOMIA} fill="none" {...L} />
      </>
    ),
  },
  bruja: {
    morro: 700, piel: "#9bd66a", boca: "#5a1030", punta: false, sudor: [380, 420],
    sup: [[424, 52, 56], [476, 52, 56], [528, 52, 56], [580, 52, 34], [632, 50, 60]], inf: [[424, 50, 50], [474, 50, 50], [524, 50, 30], [574, 50, 52], [624, 48, 50]],
    Cuerpo: () => (
      <>
        <path d="M230 560 Q60 620 40 800 Q20 960 90 1080 Q200 1060 260 900 Z" fill="#ff7a2f" {...L} />
        <Torso color="#4a2a8a" sombra="#331a66" cuello="#6fae44" />
        <path d="M150 880 L70 960 L170 950 L200 1030 L280 950 L350 1036 L400 950 L500 980 L440 880 Q290 930 150 880 Z" fill="#7b4fd6" {...L} />
        <circle cx={300} cy={930} r={30} fill="#58e07a" {...L} strokeWidth={9} /><circle cx={291} cy={920} r={8} fill="#fff" />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M250 340 Q110 440 130 620 Q100 700 60 740 Q200 780 300 690 Q240 560 330 420 Z" fill="#ff7a2f" {...L} /><path d="M200 440 Q160 560 190 690 M250 440 Q210 560 250 680" stroke="#c94f12" strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M320 690 Q226 680 216 520 Q196 320 400 290 Q600 282 646 370 Q654 396 664 416 L776 476 Q812 512 780 556 Q764 530 724 530 L700 550 Q712 592 694 606 H372 Z" fill="#9bd66a" {...L} />
        <circle cx={724} cy={466} r={15} fill="#6fae44" {...L} strokeWidth={7} /><path d="M724 452 l6 -20" {...l} strokeWidth={5} />
        <path d="M340 330 Q280 440 330 560 Q380 480 380 400 Q420 370 450 320 Z" fill="#ff7a2f" {...L} />
        <path d="M470 540 Q510 516 550 540 M440 480 q-18 10 -22 26" {...l} strokeWidth={7} opacity={0.6} />
        <Ojo x={562} y={436} r={52} iris="#b14bff" parpado="#6fae44" pose={pose} />
        <Ceja pose={pose} enfado="M482 354 L642 400" normal="M486 376 Q540 316 640 362" color="#c94f12" w={20} />
        <path d="M200 330 Q250 200 180 110 Q130 60 70 110 Q100 30 210 24 Q330 30 430 130 Q540 220 610 316 Q400 260 200 330 Z" fill="#4a2a8a" {...L} />
        <path d="M206 316 Q400 236 606 308 L570 262 Q390 206 224 270 Z" fill="#ffb020" {...L} strokeWidth={9} /><rect x={400} y={222} width={64} height={58} rx={8} fill="none" stroke="#fff" strokeWidth={12} transform="rotate(4 430 250)" />
        <path d="M60 396 Q120 290 400 270 Q660 262 760 356 Q700 366 640 344 Q400 290 170 380 Q100 410 60 396 Z" fill="#5d38a8" {...L} />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M336 596 H680 Q704 640 706 690 Q742 730 716 772 Q680 790 640 756 Q380 770 322 676 Z" fill="#9bd66a" {...L} /><path d="M352 684 Q500 766 650 730 Q500 770 420 740 Q380 726 352 684" fill="#6fae44" />
        <circle cx={600} cy={700} r={12} fill="#6fae44" {...L} strokeWidth={6} />
      </>
    ),
  },
  frank: {
    morro: 740, piel: "#8cc27a", boca: "#5a1030", punta: false, sudor: [330, 420],
    sup: fila(424, 5, 59, 58), inf: fila(424, 5, 57, 52),
    Cuerpo: () => (
      <>
        <path d="M-300 1300 Q-300 900 20 870 H500 Q690 900 720 1300 Z" fill="#3b3550" {...L} /><path d="M440 880 Q640 930 670 1300 H520 Q520 1040 400 890 Z" fill="#282238" />
        <path d="M200 880 H470 L480 1300 H260 Z" fill="#c9b48f" {...L} /><path d="M180 870 L70 900 L190 1090 L262 940 Z M470 870 L560 900 L500 1080 L440 940 Z" fill="#544c70" {...L} />
        <path d="M140 640 H430 V884 Q290 930 140 884 Z" fill="#6a9e5a" {...L} />
        <path d="M150 760 H70" stroke={TINTA} strokeWidth={50} strokeLinecap="round" /><path d="M150 760 H70" stroke="#cfd8ea" strokeWidth={27} strokeLinecap="round" /><rect x={36} y={716} width={42} height={88} rx={12} fill="#8fa0c4" {...L} />
        <path d="M240 800 L330 840 M256 790 l-8 40 M286 804 l-8 40 M316 818 l-8 40" {...l} strokeWidth={9} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M320 700 Q214 690 210 560 V220 H620 Q650 224 650 270 V380 Q658 410 664 434 Q754 428 762 496 Q758 552 716 552 Q744 590 734 606 H372 Z" fill="#8cc27a" {...L} />
        <path d="M180 520 V210 Q180 150 250 150 H620 Q690 152 686 250 L650 330 L606 280 L560 336 L512 284 L460 340 L404 286 L350 350 L316 320 V480 L250 560 Z" fill="#2b2440" {...L} /><path d="M240 210 Q260 190 320 190 H480" stroke="#6a5c99" strokeWidth={15} fill="none" strokeLinecap="round" />
        <circle cx={286} cy={530} r={42} fill="#8cc27a" {...L} /><path d="M272 516 q24 0 18 30" {...l} />
        <path d="M380 420 L450 510 M376 448 l34 -18 M398 478 l34 -18 M422 506 l34 -18" {...l} strokeWidth={9} />
        <ellipse cx={476} cy={562} rx={40} ry={20} fill="#6a9e5a" />
        <Ojo x={566} y={446} r={50} iris="#e0703f" parpado="#6a9e5a" pose={pose} />
        <Ceja pose={pose} enfado="M474 366 L652 410" normal="M474 384 Q560 340 652 376" color="#6a9e5a" w={32} borde />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M330 596 H720 Q750 640 742 730 Q730 800 640 800 H440 Q330 780 300 676 Z" fill="#8cc27a" {...L} /><path d="M326 690 Q360 770 450 780 H640 Q710 780 726 730 Q700 750 620 750 H440 Q370 744 326 690" fill="#6a9e5a" />
        <path d="M620 716 V790" {...l} strokeWidth={9} />
      </>
    ),
  },
  lobo: {
    morro: 780, piel: "#8a7a70", boca: "#7a1535", punta: true, sudor: [420, 290],
    sup: [[424, 46, 48], [470, 46, 54], [516, 46, 56], [562, 46, 56], [612, 50, 92], [666, 38, 48], [708, 38, 46]], inf: [[430, 46, 44], [476, 46, 48], [522, 46, 50], [574, 46, 80], [626, 38, 42], [666, 38, 42]],
    Cuerpo: () => (
      <>
        <path d="M-300 1300 Q-280 860 90 640 H430 Q600 800 690 1300 Z" fill="#8a7a70" {...L} />
        <path d="M330 700 L380 790 L420 740 L460 850 L500 800 L530 930 L560 900 Q590 1100 600 1300 H360 Q290 960 330 700 Z" fill="#d9c9b8" {...L} />
        <path d="M-300 1300 Q-290 940 10 800 L60 900 L110 850 L170 1000 L220 950 L260 1090 L300 1040 L340 1300 Z" fill="#d13a3a" {...L} /><path d="M-60 850 L40 1300 M-160 930 L-80 1300 M-240 1030 L180 1010 M-280 1150 L290 1130" stroke="#7a1a24" strokeWidth={22} opacity={0.6} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M330 290 L300 90 L200 190 Q150 260 180 340 Z" fill="#8a7a70" {...L} /><path d="M290 260 L284 146 L226 212 Q200 260 210 310 Z" fill="#ffb3a0" />
        <path d="M330 716 L250 760 L240 690 L150 710 L170 630 L80 610 L130 540 L60 480 L130 440 L90 350 L180 350 L190 250 L280 280 Q340 210 440 226 Q560 236 612 372 Q640 436 736 448 Q816 464 806 546 Q800 598 776 606 H372 Z" fill="#8a7a70" {...L} />
        <path d="M430 602 Q440 520 560 500 Q650 488 700 456 Q800 462 798 544 Q792 594 772 600 Z" fill="#d9c9b8" /><path d="M170 420 q40 10 60 -10 M160 530 q44 14 70 -10 M220 620 q40 6 60 -20 M250 340 q30 10 50 -10" {...l} stroke="#5c5049" strokeWidth={12} />
        <ellipse cx={776} cy={458} rx={48} ry={35} fill={TINTA} /><ellipse cx={764} cy={446} rx={15} ry={9} fill="#fff" opacity={0.9} />{[[620, 540], [664, 560], [636, 580]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={6} fill={TINTA} />)}
        <Ojo x={544} y={394} r={52} iris="#ffc21f" parpado="#5c5049" pose={pose} />
        <Ceja pose={pose} enfado="M462 316 L622 376" normal="M470 322 Q540 286 614 332" color="#5c5049" w={27} />
        <path d="M400 236 L360 130 L440 190 L470 110 L510 220 Q560 260 560 300 Q480 250 400 236 Z" fill="#5c5049" {...L} />
      </>
    ),
    Abajo: () => (
      <>
        <path d="M330 596 H744 Q766 636 730 694 L690 730 L660 716 L620 768 L580 736 L530 784 L490 744 L430 772 L410 726 L340 730 L306 676 Z" fill="#d9c9b8" {...L} /><path d="M344 672 Q530 730 728 680 Q600 736 460 726 Q380 716 344 672" fill="#b7a592" />
      </>
    ),
  },
};
