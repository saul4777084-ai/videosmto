// Campeones de los episodios 4 a 6: comen de frente y nadie les gana.
import React from "react";
import { BocaMuelas, L, l, Nube, OjosFrente } from "./Partes";
import { TINTA } from "./Tinta";

export type Campeon = React.FC<{ f: number; come: number; feliz: boolean; mira: number; gala?: number }>;
const cae = (g: number) => `translate(0 ${-(1 - g) * 900}) rotate(${(1 - g) * 40})`;

export const Calabaza: Campeon = ({ f, come, feliz, mira, gala = 0 }) => {
  const luz = 0.75 + 0.25 * Math.sin(f * 0.6) * Math.sin(f * 0.23);
  return (
    <g transform={`rotate(${Math.sin(f * 1.7) * come * 2.5})`}>
      <path d="M20 -230 Q0 -330 -70 -350 Q-50 -390 0 -384 Q90 -350 84 -230 Z" fill="#5fa544" {...L} /><path d="M80 -260 Q180 -330 230 -260 Q260 -200 200 -190 Q170 -200 186 -226" fill="none" stroke={TINTA} strokeWidth={30} strokeLinecap="round" /><path d="M80 -260 Q180 -330 230 -260 Q260 -200 200 -190 Q170 -200 186 -226" fill="none" stroke="#5fa544" strokeWidth={13} strokeLinecap="round" />
      {[[-160, 158, 226], [240, 158, 226], [-70, 160, 256], [150, 160, 256], [40, 170, 268]].map(([x, rx, ry]) => <ellipse key={x} cx={x} cy={40} rx={rx} ry={ry + come * 12} fill="#ff8a1f" {...L} />)}
      {[[-160, 145, 214], [240, 145, 214], [-70, 148, 244], [150, 148, 244], [40, 158, 256]].map(([x, rx, ry]) => <ellipse key={x} cx={x} cy={40} rx={rx} ry={ry + come * 12} fill="#ff8a1f" />)}
      <path d="M-300 120 Q-240 270 -120 270 Q0 320 200 272 Q340 260 380 110 Q330 200 200 220 Q30 262 -130 220 Q-240 200 -300 120" fill="#d9600a" opacity={0.85} />
      <path d="M-100 -170 Q-150 40 -110 240 M180 -170 Q230 40 190 240 M-230 -110 Q-270 40 -230 190 M310 -110 Q350 40 310 190" {...l} stroke="#c9500a" strokeWidth={11} /><path d="M-270 -40 Q-250 -110 -200 -140" stroke="#ffc98a" strokeWidth={17} fill="none" strokeLinecap="round" />
      {[[-26, 1], [102, -1]].map(([x, s]) => <path key={x} d={`M${x - 74} -52 Q${x - 60} -170 ${x + (s > 0 ? -20 : 20)} -196 Q${x + 66} -160 ${x + 74} -52 Z`} fill="#5a1400" {...L} />)}
      <g opacity={luz}>{[-26, 102].map((x) => <circle key={x} cx={x} cy={-104} r={62} fill="#ffd23f" opacity={0.35} />)}</g>
      <OjosFrente f={f} feliz={feliz} mira={mira} iris="#ff7a1f" y={-106} />
      {feliz && [-26, 102].map((x) => <path key={x} d={`M${x - 42} -92 Q${x} -156 ${x + 42} -92`} stroke="#ffd23f" strokeWidth={17} fill="none" strokeLinecap="round" />)}
      <BocaMuelas come={come} f={f} fondo="#5a1400" borde="#ffb020" anillos={["#ff8a1f", "#ffd23f", "#fff3c0"]} />
      {gala > 0 && <g transform={cae(gala)}><path d="M-90 -230 Q-20 -330 -60 -430 Q-90 -470 -140 -440 Q-90 -530 0 -500 Q110 -440 180 -240 Z" fill="#4a2a8a" {...L} /><path d="M-84 -238 Q50 -290 176 -246 L160 -290 Q50 -330 -62 -284 Z" fill="#58e07a" {...L} strokeWidth={9} /><path d="M-190 -200 Q-120 -262 50 -264 Q220 -262 280 -206 Q40 -170 -190 -200 Z" fill="#5d38a8" {...L} /></g>}
    </g>
  );
};

export const Lavadora: Campeon = ({ f, come, feliz, mira, gala = 0 }) => {
  const v = (0.6 + come * 4) * Math.sin(f * 2.1);
  return (
    <g transform={`translate(${v} ${Math.abs(v) * -0.6}) rotate(${Math.sin(f * 1.9) * come * 1.6})`}>
      <path d="M-190 480 h70 v52 h-70 z M200 480 h70 v52 h-70 z" fill="#3b4260" {...L} />
      <rect x={-250} y={-340} width={580} height={836} rx={46} fill="#f4f8ff" {...L} /><path d="M270 -330 Q324 -330 324 -290 V440 Q324 490 280 490 H200 Q270 480 270 420 Z" fill="#c3d2ea" />
      <path d="M-244 -230 H324" {...l} strokeWidth={11} />
      <rect x={-216} y={-312} width={150} height={56} rx={14} fill="#53d8ff" {...L} strokeWidth={9} /><path d="M-196 -284 h110" {...l} />
      {[30, 116].map((x, i) => <g key={x} transform={`rotate(${f * (3 + come * 14) * (i ? 1 : -1)} ${x} -284)`}><circle cx={x} cy={-284} r={29} fill="#ff6f8d" {...L} strokeWidth={9} /><path d={`M${x} -286 V-308`} {...l} /></g>)}
      <rect x={186} y={-314} width={108} height={58} rx={12} fill="#1c3a2e" {...L} strokeWidth={9} /><text x={240} y={-272} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={38} fill="#4dffa8">{f % 30 < 20 ? "88" : ""}</text>
      <circle cx={40} cy={90} r={216} fill="#9fb4d6" {...L} /><circle cx={40} cy={90} r={186} fill="#dbe9fb" {...L} strokeWidth={9} /><path d="M-116 30 Q-90 -40 -40 -66" stroke="#fff" strokeWidth={17} fill="none" strokeLinecap="round" /><path d="M-172 60 h-26 v64 h26" {...L} fill="#5b6a92" strokeWidth={9} />
      <OjosFrente f={f} feliz={feliz} mira={mira} iris="#1fa7d8" y={-148} />
      <BocaMuelas come={come} f={f * 1.6} fondo="#0b5a94" borde="#ff6f8d" anillos={["#1fa7d8", "#6fe3ff", "#e6fbff"]} />
      {feliz && [0, 1, 2, 3, 4].map((k) => { const t = ((f * 5 + k * 47) % 230) / 230; return <circle key={k} cx={-90 + k * 66} cy={10 - t * 260} r={15 + (k % 3) * 8} fill="#fff" fillOpacity={0.6} stroke={TINTA} strokeWidth={6} opacity={1 - t} />; })}
      {gala > 0 && <g transform={cae(gala)}><g transform="translate(20 -400)"><path d="M-110 10 Q-130 70 -40 66 H60 Q140 60 136 -20 Q100 0 60 -14 Q80 -50 60 -84 Q20 -120 -24 -90 Q-50 -60 -30 -20 Q-90 -30 -110 10 Z" fill="#ffd23f" {...L} /><path d="M-40 -66 Q-90 -80 -96 -52 Q-70 -36 -38 -42 Z" fill="#ff8a1f" {...L} strokeWidth={9} /><circle cx={2} cy={-66} r={11} fill={TINTA} /><path d="M20 20 Q60 44 96 14" {...l} strokeWidth={10} /></g></g>}
    </g>
  );
};

export const Volcan: Campeon = ({ f, come, feliz, mira, gala = 0 }) => {
  const furia = Math.max(come, feliz ? 0.8 : 0.15);
  return (
    <g transform={`rotate(${Math.sin(f * 2) * come * 2})`}>
      {Array.from({ length: 9 }, (_, k) => {
        const t = ((f * 1.3 + k * 11) % 40) / 40;
        const dx = (((k * 37) % 9) - 4) * 40 * t;
        return <circle key={k} cx={40 + dx} cy={-270 - furia * (420 * t - 330 * t * t)} r={(24 - 14 * t) * (0.4 + 0.6 * furia)} fill={["#ff5a2b", "#ffa51f", "#ffe06b"][k % 3]} stroke={TINTA} strokeWidth={8} />;
      })}
      <path d="M-330 530 Q-250 300 -170 20 Q-130 -160 -90 -280 H170 Q210 -160 250 20 Q330 300 410 530 Z" fill="#a87058" {...L} /><path d="M170 -280 Q210 -160 250 20 Q330 300 404 524 H250 Q220 200 110 -270 Z" fill="#845040" />
      <path d="M-200 180 l50 -20 M-250 330 l60 -26 M-180 420 l50 -14 M270 260 l40 20 M300 400 l40 20 M-60 450 l60 -10 M120 440 l50 14" stroke="#5a342a" strokeWidth={15} strokeLinecap="round" />
      <g transform="translate(0 -128) scale(1 0.55)"><path d="M-100 -284 Q-120 -200 -140 -130 q10 34 40 10 q10 -50 34 -44 q22 10 14 56 q14 40 44 4 q-6 -80 30 -84 q34 2 26 62 q20 36 48 0 q-2 -60 30 -56 q26 10 34 60 q24 24 40 -10 Q190 -200 180 -284 Z" fill="#ff5a2b" {...L} /></g><ellipse cx={40} cy={-280} rx={140} ry={34} fill="#ffd23f" {...L} />
      <OjosFrente f={f} feliz={feliz} mira={mira} iris="#e0431b" y={-88} />
      {[-130, 214].map((x) => <circle key={x} cx={x} cy={10} r={28} fill="#ff8a5c" opacity={0.75} />)}
      <BocaMuelas come={come} f={f} fondo="#8c1414" borde="#ff8a1f" anillos={["#ff5a2b", "#ffa51f", "#ffe06b"]} />
      <Nube color="#5fc24a" b={[[-290, 520, 40], [-230, 500, 46], [-160, 522, 38], [250, 520, 38], [320, 500, 46], [380, 524, 36]]} />
      {gala > 0 && <g transform={cae(gala)}><path d="M-76 -270 Q-80 -400 40 -404 Q160 -400 156 -270 Z" fill="#ffe08a" {...L} /><path d="M-76 -296 Q40 -330 156 -296 V-262 Q40 -294 -76 -262 Z" fill="#ff5fa2" {...L} strokeWidth={9} /><path d="M-190 -262 Q-120 -300 40 -302 Q200 -300 270 -262 Q200 -226 40 -230 Q-120 -226 -190 -262 Z" fill="#ffd05c" {...L} /><path d="M-130 -262 H210 M-50 -370 Q40 -390 130 -370" {...l} stroke="#c98a1a" /></g>}
    </g>
  );
};
