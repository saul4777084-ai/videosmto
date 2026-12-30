// Episodio 5: animales de granja.
import { Ceja, Ficha, fila, L, l, Ojo } from "./Partes";
import { TINTA } from "./Tinta";

export const FICHAS5: Record<"gato" | "conejo" | "cabra" | "cerdo" | "toro", Ficha> = {
  gato: {
    morro: 710, piel: "#ff9d3b", boca: "#7a1535", punta: true, sudor: [440, 290],
    sup: [[424, 42, 42], [468, 42, 46], [512, 42, 46], [560, 46, 88], [612, 32, 38], [648, 32, 36]], inf: [[430, 42, 38], [474, 42, 42], [520, 44, 74], [570, 32, 34], [606, 32, 34]],
    Cuerpo: ({ pose }) => (
      <>
        <path d="M-260 1300 Q-240 880 110 650 H410 Q560 860 620 1300 Z" fill="#ff9d3b" {...L} /><path d="M320 760 Q470 800 540 1300 H330 Q270 1000 320 760 Z" fill="#fff3dd" />
        {[[30, 800], [-30, 910], [-70, 1030]].map(([x, y]) => <path key={x} d={`M${x - 60} ${y} q90 -20 150 40 q-80 20 -170 10 Z`} fill="#d96f14" />)}
        <path d="M120 830 Q290 910 440 820 V872 Q290 960 120 882 Z" fill="#3b6bff" {...L} /><g transform={`rotate(${Math.sin(pose.f * 0.4) * 10} 350 890)`}><circle cx={350} cy={930} r={38} fill="#ffd23f" {...L} strokeWidth={9} /><path d="M320 926 h60 M350 940 v22" {...l} /></g>
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M180 300 L150 90 L320 214 Z" fill="#ff9d3b" {...L} /><path d="M194 262 L182 144 L276 214 Z" fill="#ffb3c4" />
        <path d="M330 716 Q104 700 100 470 Q112 236 350 216 Q540 206 610 366 Q632 430 690 446 Q746 466 740 540 Q732 596 706 606 H372 Z" fill="#ff9d3b" {...L} />
        <path d="M400 250 L430 80 L540 270 Z" fill="#ff9d3b" {...L} /><path d="M426 240 L442 142 L504 256 Z" fill="#ffb3c4" />
        <path d="M440 604 Q440 510 550 500 Q640 480 690 456 Q738 478 732 540 Q726 592 702 602 Z" fill="#fff3dd" /><path d="M676 440 Q724 430 738 456 Q730 486 704 488 Q678 474 676 440 Z" fill="#ff6f8d" {...L} strokeWidth={8} />
        <path d="M130 420 q70 -10 110 30 q-60 10 -114 6 Z M126 520 q70 -14 110 24 q-54 14 -104 14 Z M290 250 q10 50 50 80 q14 -50 -4 -92 Z" fill="#d96f14" />
        <path d="M600 530 L440 500 M604 552 L430 560 M606 574 L450 614" {...l} strokeWidth={6} />
        <Ojo x={540} y={396} r={56} iris="#5fc24a" parpado="#d96f14" pose={pose} />
        <Ceja pose={pose} enfado="M462 322 L608 370" normal="M470 326 Q536 286 604 326" color="#d96f14" w={20} />
      </>
    ),
    Abajo: () => (<><path d="M330 596 H680 Q700 640 664 694 Q620 746 510 742 Q360 738 312 676 Z" fill="#fff3dd" {...L} /><path d="M344 684 Q510 750 664 682 Q610 736 510 734 Q390 728 344 684" fill="#e6cda5" /></>),
  },
  conejo: {
    morro: 720, piel: "#e9e4f2", boca: "#7a1535", punta: false, sudor: [430, 300],
    sup: [[424, 48, 46], [472, 48, 46], [520, 48, 46], [574, 60, 112], [636, 60, 116]], inf: [[424, 48, 44], [472, 48, 44], [520, 48, 44], [574, 48, 62], [624, 48, 62]],
    Cuerpo: () => (
      <>
        <path d="M-260 1300 Q-240 880 110 650 H410 Q560 860 620 1300 Z" fill="#e9e4f2" {...L} /><path d="M320 760 Q470 800 540 1300 H330 Q270 1000 320 760 Z" fill="#fff" />
        <path d="M-260 1300 Q-230 960 60 800 L140 850 Q290 920 430 830 L480 900 Q400 1000 330 1000 Q360 1140 350 1300 Z" fill="#2f9a8a" {...L} /><path d="M400 860 L300 800 V930 Z M410 860 L510 796 V926 Z" fill="#ffd23f" {...L} /><circle cx={404} cy={862} r={24} fill="#ffb020" {...L} strokeWidth={8} />
        {[1060, 1150].map((y) => <circle key={y} cx={300} cy={y} r={16} fill="#ffd23f" {...L} strokeWidth={8} />)}
      </>
    ),
    Arriba: ({ pose }) => {
      const o = Math.sin(pose.f * 0.25) * 4 + (pose.animo === "dolor" ? -20 : 0);
      return (
        <>
          <g transform={`rotate(${o} 300 280)`}><path d="M300 330 Q120 270 20 120 Q0 50 80 56 Q260 90 372 250 Z" fill="#cfc6de" {...L} /></g>
          <g transform={`rotate(${o * 1.6} 380 260)`}><path d="M350 280 Q230 170 210 40 Q230 -20 300 20 Q430 110 450 260 Z" fill="#e9e4f2" {...L} /><path d="M376 246 Q280 160 256 60 Q290 40 330 90 Q400 170 416 250 Z" fill="#ffb3c4" /></g>
          <path d="M330 716 Q104 700 100 470 Q112 246 350 226 Q540 216 612 376 Q640 436 700 450 Q756 470 750 546 Q742 598 716 606 H372 Z" fill="#e9e4f2" {...L} />
          <path d="M440 604 Q440 510 550 500 Q650 484 700 460 Q748 482 742 544 Q736 594 712 602 Z" fill="#fff" /><path d="M690 444 Q738 434 750 460 Q742 490 716 492 Q692 478 690 444 Z" fill="#ff7f9b" {...L} strokeWidth={8} />
          <ellipse cx={476} cy={520} rx={42} ry={24} fill="#ffb3c4" opacity={0.8} /><path d="M610 540 L460 560 M614 562 L470 600" {...l} strokeWidth={6} /><path d="M160 520 q30 24 60 6 M190 590 q30 22 60 4" {...l} stroke="#b5a9ca" strokeWidth={11} />
          <Ojo x={552} y={404} r={56} iris="#e0457a" parpado="#cfc6de" pose={pose} />
          <Ceja pose={pose} enfado="M474 330 L620 378" normal="M482 334 Q548 294 616 334" color="#a294bd" w={18} />
        </>
      );
    },
    Abajo: () => (<><path d="M330 596 H690 Q712 640 674 694 Q630 746 510 742 Q360 738 312 676 Z" fill="#fff" {...L} /><path d="M344 684 Q510 750 674 682 Q620 736 510 734 Q390 728 344 684" fill="#cfc6de" /></>),
  },
  cabra: {
    morro: 780, piel: "#fff6e3", boca: "#7a1535", punta: false, sudor: [440, 290], colorDiente: "#fffbe0",
    sup: fila(424, 6, 57, 58), inf: fila(424, 6, 54, 52),
    Cuerpo: () => (
      <>
        <path d="M-300 1300 Q-260 880 110 630 H410 Q470 860 620 1300 Z" fill="#fff6e3" {...L} /><path d="M330 680 L410 630 Q470 860 610 1290 H430 Q300 940 330 680 Z" fill="#e6d3ab" />
        <path d="M-40 860 q30 40 60 0 q30 40 60 0 M-100 1000 q30 40 60 0 q30 40 60 0 q30 40 60 0 M20 1110 q30 40 60 0 q30 40 60 0" {...l} stroke="#d1ba8b" strokeWidth={11} />
        <path d="M130 790 Q290 850 440 780 V826 Q290 900 130 840 Z" fill="#e0303f" {...L} /><path d="M320 860 Q324 830 364 830 Q404 830 408 860 L424 930 H304 Z" fill="#ffc21f" {...L} /><circle cx={364} cy={940} r={15} fill="#5b6480" {...L} strokeWidth={7} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M330 300 Q300 90 90 100 Q20 120 50 190 Q80 170 130 190 Q230 210 240 330 Z" fill="#c9a064" {...L} /><path d="M296 200 L236 236 M244 146 L196 204 M176 116 L150 188" {...l} strokeWidth={10} />
        <path d="M440 270 Q440 70 250 30 Q180 30 200 100 Q330 120 340 290 Z" fill="#e0bb7f" {...L} /><path d="M436 190 L344 200 M392 108 L318 150" {...l} strokeWidth={10} />
        <path d="M330 712 Q130 700 124 480 Q140 270 350 246 Q520 232 596 350 Q650 420 750 430 Q822 450 812 540 Q806 598 776 606 H372 Z" fill="#fff6e3" {...L} />
        <path d="M640 602 Q650 510 730 450 Q808 462 804 540 Q798 594 772 600 Z" fill="#ffd9c4" /><path d="M770 478 q18 6 14 26" {...l} strokeWidth={11} />
        <path d="M270 380 Q130 380 60 520 Q150 560 260 490 Q300 460 320 420 Z" fill="#e6d3ab" {...L} /><path d="M250 420 Q170 430 120 500" stroke="#ffc4b0" strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d="M330 250 Q380 200 440 230 Q480 200 520 260 Q540 320 500 330 Q470 300 440 320 Q400 280 330 250 Z" fill="#fff" {...L} />
        <Ojo x={556} y={410} r={52} iris="#e0a12e" parpado="#e6d3ab" pose={pose} />
        <Ceja pose={pose} enfado="M480 342 L624 384" normal="M484 350 Q550 306 618 346" color="#c9a064" w={20} />
      </>
    ),
    Abajo: () => (<><path d="M500 730 Q560 900 480 960 Q600 950 660 730 Z" fill="#fff" {...L} /><path d="M556 760 Q590 850 550 910 M600 750 Q620 820 600 860" {...l} stroke="#d1ba8b" strokeWidth={10} /><path d="M330 596 H750 Q774 640 730 700 Q680 756 520 750 Q360 744 312 676 Z" fill="#fff6e3" {...L} /><path d="M344 684 Q520 756 736 686 Q670 746 520 742 Q390 736 344 684" fill="#e6d3ab" /></>),
  },
  cerdo: {
    morro: 760, piel: "#ff9fb8", boca: "#7a1535", punta: false, sudor: [430, 270],
    sup: fila(424, 6, 54, 56), inf: [[424, 52, 50], [476, 52, 50], [528, 52, 50], [582, 46, 92, "p"], [632, 50, 48], [682, 44, 46]],
    Cuerpo: () => (
      <>
        <path d="M-300 1300 Q-320 780 90 640 H430 Q640 800 680 1300 Z" fill="#ff9fb8" {...L} />
        <path d="M130 1010 H590 L640 1300 H120 Z" fill="#3b6bff" {...L} /><path d="M-60 760 Q20 900 170 1040 L240 1016 Q110 880 60 700 Z" fill="#3b6bff" {...L} /><path d="M480 760 Q520 880 520 1020 L570 1014 Q590 880 540 800 Z" fill="#3b6bff" {...L} />
        <circle cx={204} cy={1060} r={23} fill="#ffd23f" {...L} strokeWidth={8} /><path d="M300 1070 H460 V1150 Q380 1190 300 1150 Z" fill="#2a4fd0" {...L} strokeWidth={8} /><path d="M330 880 q40 24 90 0" {...l} opacity={0.5} />
      </>
    ),
    Arriba: ({ pose }) => (
      <>
        <path d="M330 716 Q90 700 90 460 Q104 216 350 200 Q550 196 616 360 Q640 420 730 424 L770 410 Q800 500 770 606 H372 Z" fill="#ff9fb8" {...L} />
        <path d="M744 412 Q796 380 822 440 Q838 510 818 574 Q796 624 752 594 Q724 500 744 412 Z" fill="#ff7f9f" {...L} />{[466, 540].map((y) => <ellipse key={y} cx={788} cy={y} rx={13} ry={20} fill={TINTA} />)}
        <path d="M680 450 q-14 50 0 110 M650 462 q-10 40 0 80" {...l} stroke="#e0708f" strokeWidth={9} />
        <path d="M190 270 Q150 130 250 90 Q380 130 400 270 Q360 360 300 340 Q220 330 190 270 Z" fill="#ff7f9f" {...L} /><path d="M236 250 Q216 170 262 140 Q330 180 344 260" stroke="#ffc4d2" strokeWidth={17} fill="none" strokeLinecap="round" />
        <ellipse cx={476} cy={530} rx={46} ry={28} fill="#ff6f8d" opacity={0.6} /><path d="M150 520 q30 30 70 14" {...l} stroke="#e0708f" strokeWidth={11} />
        <Ojo x={552} y={400} r={50} iris="#3b6bff" parpado="#ff7f9f" pose={pose} />
        <Ceja pose={pose} enfado="M476 330 L616 374" normal="M480 336 Q546 300 612 334" color="#c9506f" w={20} />
      </>
    ),
    Abajo: () => (<><path d="M326 596 H732 Q758 640 720 706 Q660 772 510 764 Q340 754 296 680 Z" fill="#ff9fb8" {...L} /><path d="M330 690 Q510 776 722 698 Q650 762 510 756 Q380 750 330 690" fill="#e0708f" /></>),
  },
  toro: {
    morro: 790, piel: "#7a4330", boca: "#7a1535", punta: false, sudor: [430, 300],
    sup: fila(424, 6, 59, 60), inf: fila(424, 6, 56, 54),
    Cuerpo: () => (
      <>
        <path d="M-300 1300 Q-340 700 60 560 H430 Q660 760 700 1300 Z" fill="#7a4330" {...L} /><path d="M330 700 Q560 800 610 1300 H390 Q290 1000 330 700 Z" fill="#a8694a" /><path d="M-80 800 Q-20 720 80 690 M-140 980 Q-120 900 -70 860 M430 1000 Q450 1100 440 1200" stroke="#5a2c1e" strokeWidth={15} strokeLinecap="round" fill="none" />
        <path d="M150 850 Q300 990 510 880" fill="none" stroke={TINTA} strokeWidth={42} strokeLinecap="round" /><path d="M150 850 Q300 990 510 880" fill="none" stroke="#cfd8ea" strokeWidth={19} strokeDasharray="24 14" strokeLinecap="round" />
      </>
    ),
    Arriba: ({ pose }) => {
      const v = (pose.f % 24) / 24;
      return (
        <>
          <path d="M260 300 Q120 280 90 130 Q80 70 130 90 Q190 190 330 210 Z" fill="#fff3d6" {...L} /><path d="M92 138 Q80 70 130 90 Q140 114 156 134 Z" fill="#5b4a40" />
          <path d="M330 716 Q90 700 90 470 Q110 250 350 230 Q520 220 600 340 Q650 400 756 414 Q836 440 826 540 Q820 598 786 606 H372 Z" fill="#7a4330" {...L} />
          <path d="M600 602 Q600 500 700 440 Q824 430 818 540 Q812 594 782 600 Z" fill="#e0b08a" {...L} strokeWidth={8} /><ellipse cx={776} cy={478} rx={18} ry={14} fill={TINTA} />
          <path d="M770 500 Q730 560 780 570 Q826 566 806 506" fill="none" stroke={TINTA} strokeWidth={26} strokeLinecap="round" /><path d="M770 500 Q730 560 780 570 Q826 566 806 506" fill="none" stroke="#ffd23f" strokeWidth={11} strokeLinecap="round" />
          <path d="M230 380 Q100 360 40 450 Q120 520 230 470 Z" fill="#5a2c1e" {...L} />
          <path d="M400 250 Q440 90 600 60 Q650 60 630 110 Q540 160 520 290 Z" fill="#fff3d6" {...L} /><path d="M566 74 Q650 46 632 110 Q606 124 588 140 Z" fill="#5b4a40" />
          <path d="M340 240 Q380 170 440 220 Q500 190 520 270 Q540 340 490 350 Q460 310 420 330 Q400 280 340 240 Z" fill="#5a2c1e" {...L} />
          <Ojo x={560} y={410} r={50} iris="#e0303f" parpado="#5a2c1e" pose={pose} />
          <Ceja pose={pose} enfado="M474 340 L636 396" normal="M480 352 Q556 312 628 356" color="#5a2c1e" w={30} borde />
          {pose.animo === "esfuerzo" && [0, 1].map((k) => <circle key={k} cx={830 + v * 90 + k * 30} cy={470 - v * 60 - k * 26} r={16 + v * 26} fill="#fff" stroke={TINTA} strokeWidth={6} opacity={1 - v} />)}
        </>
      );
    },
    Abajo: () => (<><path d="M326 596 H762 Q790 640 744 708 Q690 768 520 762 Q350 752 300 680 Z" fill="#e0b08a" {...L} /><path d="M336 688 Q520 772 748 698 Q680 760 520 754 Q390 746 336 688" fill="#b98560" /></>),
  },
};
