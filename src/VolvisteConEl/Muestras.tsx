// Muestras de estilo de «Felicidades, volviste con él» (una por fotograma):
// 0 protagonista · 1 casino 2D · 2 cerebro 2D · 3 casino 3D · 4 pantalla de celular · 5 documental en broma
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Cabeza, Moneda2D, Reina, TINTA } from "./Reina";
import { Casino3D } from "./Casino3D";

const az = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

const useFuentes = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all([
      new FontFace("Anton", `url(${staticFile("fuentes/anton-400.woff2")}) format("woff2")`).load(),
      new FontFace("Mont", `url(${staticFile("fuentes/montserrat-latin-800-normal.woff2")}) format("woff2")`, { weight: "800" }).load(),
      new FontFace("Mont", `url(${staticFile("fuentes/montserrat-latin-700-normal.woff2")}) format("woff2")`, { weight: "700" }).load(),
    ]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(h); });
  }, [h]);
};

const Sub: React.FC<{ y?: number; children: React.ReactNode; tam?: number }> = ({ y = 1590, children, tam = 92 }) => (
  <div style={{ position: "absolute", left: 50, right: 50, top: y, textAlign: "center", font: `400 ${tam}px Anton`, color: "#fff", lineHeight: 1.12, WebkitTextStroke: "16px #1a0722", paintOrder: "stroke fill", textTransform: "uppercase" }}>{children}</div>
);
const Oro: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#ffd23f" }}>{children}</span>;

const FondoCasino: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="fc" cx="50%" cy="36%" r="80%"><stop offset="0" stopColor="#7a1f8f" /><stop offset=".5" stopColor="#3b0f5c" /><stop offset="1" stopColor="#14062b" /></radialGradient>
      <filter id="b8"><feGaussianBlur stdDeviation="8" /></filter>
      <filter id="b22"><feGaussianBlur stdDeviation="22" /></filter>
      <filter id="neon" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    </defs>
    <rect width={1080} height={1920} fill="url(#fc)" />
    <g opacity={0.55} filter="url(#b8)">
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${-40 + i * 250},${620 + (i % 2) * 30})`}>
          <rect width={190} height={620} rx={36} fill={["#2f1c8a", "#8a1c5e", "#1c5a8a"][i % 3]} />
          <rect x={24} y={150} width={142} height={110} rx={14} fill={["#7ff0ff", "#ffd23f", "#ff8bd0"][i % 3]} />
          <circle cx={95} cy={70} r={44} fill={["#ff4fa0", "#5fe0ff", "#ffd23f"][i % 3]} />
        </g>
      ))}
    </g>
    <g filter="url(#neon)" fill="none" strokeWidth={9} strokeLinecap="round">
      <path d="M-20,250 L300,130 L300,130 M1100,250 L780,130" stroke="#5fe0ff" />
      <path d="M-20,320 L320,190 M1100,320 L760,190" stroke="#ff4fa0" />
    </g>
    <path d="M0,1330 L1080,1330 L1080,1920 L0,1920 Z" fill="#4a0d3f" />
    <g fill="#ffb13d" opacity={0.28}>{Array.from({ length: 40 }, (_, i) => <path key={i} transform={`translate(${(i % 8) * 150 + (Math.floor(i / 8) % 2) * 75 - 20},${1390 + Math.floor(i / 8) * 115}) scale(1,.55)`} d="M0,-34 L30,0 L0,34 L-30,0 Z" />)}</g>
    {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={az(i) * 1080} cy={az(i + 50) * 1250} r={10 + az(i + 90) * 34} fill={["#ff4fa0", "#ffd23f", "#5fe0ff"][i % 3]} opacity={0.13} filter="url(#b8)" />)}
  </g>
);

const Confeti: React.FC<{ n?: number; y1?: number }> = ({ n = 46, y1 = 1300 }) => (
  <g>{Array.from({ length: n }, (_, i) => <rect key={i} x={-11} y={-6} width={22} height={12} rx={3} fill={["#ff4fa0", "#ffd23f", "#5fe0ff", "#9dff7a", "#fff"][i % 5]} transform={`translate(${az(i * 3) * 1080},${az(i * 7) * y1}) rotate(${az(i * 11) * 360}) scale(1,${0.4 + az(i) * 0.8})`} />)}</g>
);

// burbuja de chat para los rodillos
const Visto: React.FC<{ y: number; op?: number }> = ({ y, op = 1 }) => (
  <g transform={`translate(0,${y})`} opacity={op}>
    <path d="M-58,-34 h116 a18,18 0 0 1 18,18 v32 a18,18 0 0 1 -18,18 h-84 l-24,24 v-24 h-8 a18,18 0 0 1 -18,-18 v-32 a18,18 0 0 1 18,-18 Z" fill="#c9cdd8" stroke={TINTA} strokeWidth={5} />
    <text textAnchor="middle" y={-1} style={{ font: "800 29px Mont" }} fill={TINTA}>visto</text>
    <path d="M-18,14 l8,9 l16,-17 M0,20 l4,3 l16,-17" fill="none" stroke="#2f8dff" strokeWidth={5} strokeLinecap="round" />
  </g>
);

const Tragamonedas: React.FC = () => (
  <g strokeLinejoin="round">
    <defs>
      <linearGradient id="cu" x1="0" x2="1"><stop offset="0" stopColor="#ff4b8b" /><stop offset=".5" stopColor="#d81e6a" /><stop offset="1" stopColor="#7d0f52" /></linearGradient>
      <linearGradient id="ro" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8f7fa8" /><stop offset=".25" stopColor="#fff" /><stop offset=".75" stopColor="#fff" /><stop offset="1" stopColor="#8f7fa8" /></linearGradient>
    </defs>
    <ellipse cx={740} cy={1470} rx={360} ry={46} fill="#12031c" opacity={0.6} />
    {/* palanca a la izquierda, junto a ella */}
    <path d="M474,1130 L450,1130 L470,1010" fill="none" stroke={TINTA} strokeWidth={40} strokeLinecap="round" />
    <path d="M474,1130 L450,1130 L470,1010" fill="none" stroke="#d9dbe8" strokeWidth={24} strokeLinecap="round" />
    <circle cx={474} cy={985} r={46} fill="#ffcf2e" stroke={TINTA} strokeWidth={8} /><circle cx={460} cy={970} r={12} fill="#fff" opacity={0.85} />
    {/* mueble */}
    <path d="M480,1470 L480,640 C480,470 1010,470 1010,640 L1010,1470 Z" fill="url(#cu)" stroke={TINTA} strokeWidth={10} />
    <path d="M505,1450 L505,650 C505,520 640,504 700,502" fill="none" stroke="#ff9fc4" strokeWidth={12} strokeLinecap="round" opacity={0.8} />
    {/* letrero */}
    <g transform="translate(745,470)">
      <path d="M-250,100 C-262,-70 -150,-140 0,-140 C150,-140 262,-70 250,100 Z" fill="#2a0b45" stroke={TINTA} strokeWidth={10} />
      <path d="M-222,82 C-230,-52 -136,-112 0,-112 C136,-112 230,-52 222,82 Z" fill="none" stroke="#ffcf2e" strokeWidth={8} />
      {Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i / 12) * Math.PI; return <circle key={i} cx={Math.cos(a) * 236} cy={88 + Math.sin(a) * 214} r={13} fill={i % 2 ? "#fff6c9" : "#ff9b2e"} stroke={TINTA} strokeWidth={5} />; })}
      <text textAnchor="middle" y={56} style={{ font: "400 138px Anton", letterSpacing: 4 }} fill="#ff5fb0" filter="url(#neon)">MI EX</text>
      <text textAnchor="middle" y={56} style={{ font: "400 138px Anton", letterSpacing: 4 }} fill="#fff0f8">MI EX</text>
    </g>
    {/* rodillos */}
    <rect x={512} y={610} width={466} height={330} rx={34} fill="#ffcf2e" stroke={TINTA} strokeWidth={10} />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <clipPath id={`r${i}`}><rect x={532 + i * 144} y={632} width={138} height={286} rx={16} /></clipPath>
        <rect x={532 + i * 144} y={632} width={138} height={286} rx={16} fill="url(#ro)" stroke={TINTA} strokeWidth={7} />
        <g clipPath={`url(#r${i})`}>
          <g transform={`translate(${601 + i * 144},775) scale(.82)`}>
            {i < 2 ? (<><Visto y={-164} op={0.45} /><Visto y={0} /><Visto y={164} op={0.45} /></>) : (
              <g>
                <Visto y={-176} op={0.45} />
                <path d="M0,78 C-124,-10 -70,-112 0,-50 C70,-112 124,-10 0,78 Z" fill="#ff2f6e" stroke={TINTA} strokeWidth={7} />
                <text textAnchor="middle" y={-14} style={{ font: "800 24px Mont" }} fill="#fff">mi vida,</text>
                <text textAnchor="middle" y={14} style={{ font: "800 21px Mont" }} fill="#fff">te extraño</text>
                <Visto y={176} op={0.45} />
              </g>
            )}
          </g>
        </g>
      </g>
    ))}
    <path d="M500,775 l34,-20 v40 Z M990,775 l-34,-20 v40 Z" fill="#ff2f4e" stroke={TINTA} strokeWidth={6} />
    {/* panel */}
    <path d="M480,985 L1010,985 L1040,1110 L450,1110 Z" fill="#3a1266" stroke={TINTA} strokeWidth={10} />
    {["#5fe0ff", "#9dff7a", "#ffcf2e"].map((c, i) => <g key={i}><ellipse cx={560 + i * 92} cy={1052} rx={34} ry={22} fill={TINTA} /><ellipse cx={560 + i * 92} cy={1042} rx={34} ry={22} fill={c} stroke={TINTA} strokeWidth={6} /></g>)}
    <rect x={840} y={1008} width={136} height={80} rx={14} fill="#ffcf2e" stroke={TINTA} strokeWidth={7} /><rect x={900} y={1024} width={14} height={48} rx={7} fill={TINTA} />
    <g transform="translate(745,1192)"><rect x={-218} y={-54} width={436} height={104} rx={18} fill="#fff3c9" stroke={TINTA} strokeWidth={8} /><text textAnchor="middle" y={-10} style={{ font: "800 31px Mont" }} fill={TINTA}>INSERTE AQUÍ SU</text><text textAnchor="middle" y={35} style={{ font: "400 44px Anton", letterSpacing: 2 }} fill="#d81e5b">DIGNIDAD</text></g>
    <rect x={540} y={1280} width={410} height={130} rx={28} fill="#1c0730" stroke={TINTA} strokeWidth={9} />
    {Array.from({ length: 15 }, (_, i) => <Moneda2D key={i} x={572 + (i % 8) * 49} y={1398 - Math.floor(i / 8) * 34 - az(i) * 10} r={33} giro={az(i) * 60 - 30} aplasta={0.7 + az(i + 4) * 0.3} />)}
  </g>
);

const Casino2D: React.FC = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <FondoCasino /><Confeti n={40} y1={1000} />
      <Tragamonedas />
      {[[620, 1470, 20], [560, 1530, -30], [900, 1500, 10], [980, 1560, 40], [700, 1545, 0]].map(([x, y, g], i) => <Moneda2D key={i} x={x} y={y} r={38} giro={g} aplasta={0.8} />)}
      <Reina cara="ilusion" x={246} y={800} escala={1} giroCabeza={5} palanca={[474, 1000]} />
    </svg>
    <Sub y={90} tam={78}>Miércoles:<br /><Oro>«mi vida, te extraño»</Oro></Sub>
    <Sub y={1620}>¡Premio! <Oro>Y ahí vas tú</Oro></Sub>
  </AbsoluteFill>
);

const Protagonista: React.FC = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <FondoCasino />
      <g transform="translate(540,900)" opacity={0.5}>{Array.from({ length: 18 }, (_, i) => <path key={i} d="M0,0 L-70,-1300 L70,-1300 Z" fill={i % 2 ? "#ff4fa0" : "#ffb13d"} opacity={0.4} transform={`rotate(${i * 20})`} />)}</g>
      <Confeti />
      <Reina cara="sarcasmo" x={540} y={800} escala={1.62} giroCabeza={-5} moneda={false} />
      {(["ilusion", "llanto"] as const).map((c, i) => (
        <g key={c} transform={`translate(${i ? 872 : 208},1430)`}>
          <circle r={168} fill={i ? "#234a9c" : "#ff9b2e"} stroke="#fff" strokeWidth={12} />
          <g transform="translate(0,42) scale(.62)"><Cabeza cara={c} /></g>
        </g>
      ))}
    </svg>
    <Sub y={80} tam={104}>Felicidades, <Oro>reina</Oro></Sub>
    <Sub y={1690} tam={76}>Volviste con él. <Oro>Por quinta vez.</Oro></Sub>
  </AbsoluteFill>
);

const Cerebro2D: React.FC = () => {
  const lob: [number, number, number][] = [[-240, -40, 150], [-130, -160, 160], [40, -190, 165], [200, -120, 155], [270, 20, 130], [170, 110, 140], [0, 90, 160], [-170, 90, 140]];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs>
          <radialGradient id="fb" cx="50%" cy="42%" r="75%"><stop offset="0" stopColor="#2d56c9" /><stop offset=".55" stopColor="#1b1a63" /><stop offset="1" stopColor="#0b0628" /></radialGradient>
          <radialGradient id="zo"><stop offset="0" stopColor="#fff7b0" /><stop offset=".35" stopColor="#ffb52e" stopOpacity=".95" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0" /></radialGradient>
          <filter id="b8"><feGaussianBlur stdDeviation="8" /></filter>
        </defs>
        <rect width={1080} height={1920} fill="url(#fb)" />
        <g transform="translate(540,800)">{Array.from({ length: 24 }, (_, i) => <path key={i} d="M0,-430 L-9,-560 L9,-560 Z" fill="#ffd23f" transform={`rotate(${i * 15}) translate(0,${i % 2 ? -30 : 0})`} />)}</g>
        <g transform="translate(540,800) scale(1.08)" strokeLinejoin="round" strokeLinecap="round">
          <path d="M60,180 C70,270 40,320 60,380 L150,380 C150,310 170,270 170,190 Z" fill="#e8789c" stroke={TINTA} strokeWidth={10} />
          <ellipse cx={215} cy={185} rx={120} ry={78} fill="#d95f8c" stroke={TINTA} strokeWidth={10} />
          <path d="M120,170 C170,150 260,150 316,176 M118,200 C180,186 260,186 322,204 M140,228 C190,218 250,220 298,232" fill="none" stroke="#9e2f62" strokeWidth={8} />
          {lob.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r + 6} fill={TINTA} />)}
          {lob.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r - 4} fill="#ff9dbb" />)}
          <g fill="none" stroke="#d4557f" strokeWidth={15}>
            <path d="M-330,-60 C-270,-120 -230,-30 -180,-90 C-150,-130 -210,-170 -170,-220" /><path d="M-90,-290 C-120,-220 -40,-230 -60,-160 C-80,-110 -10,-110 0,-170 C10,-230 70,-210 60,-280" />
            <path d="M130,-310 C100,-240 180,-250 160,-190 C140,-140 220,-130 230,-190 C240,-230 290,-210 300,-170" /><path d="M360,-40 C300,-60 290,0 330,30 M250,-60 C200,-60 220,10 270,20 C310,40 280,100 240,90" />
            <path d="M-300,60 C-250,30 -240,110 -190,90" /><path d="M150,190 C130,150 190,140 180,100" />
          </g>
          <path d="M-300,-130 C-270,-210 -200,-270 -130,-286" fill="none" stroke="#ffd9e6" strokeWidth={20} opacity={0.9} />
          <circle cx={215} cy={-60} r={150} fill="url(#zo)" /><circle cx={-215} cy={-150} r={120} fill="url(#zo)" />
          {/* cara hipnotizada */}
          {[-112, 40].map((x, i) => (
            <g key={i} transform={`translate(${x},-20)`}>
              <ellipse rx={66} ry={78} fill="#fff" stroke={TINTA} strokeWidth={9} />
              <path d="M0,50 C-66,-4 -38,-62 0,-24 C38,-62 66,-4 0,50 Z" fill="#ff2f6e" stroke={TINTA} strokeWidth={6} /><circle cx={-18} cy={-22} r={9} fill="#fff" />
            </g>
          ))}
          <path d="M-170,-126 C-140,-150 -100,-150 -76,-130 M0,-130 C24,-150 66,-150 92,-126" fill="none" stroke={TINTA} strokeWidth={13} />
          <path d="M-106,86 C-60,106 0,106 40,82 C36,150 0,172 -34,172 C-76,172 -104,140 -106,86 Z" fill="#6d1030" stroke={TINTA} strokeWidth={9} />
          <path d="M-60,150 C-50,190 -56,220 -36,226 C-10,230 -8,190 -4,146 C-20,134 -44,134 -60,150 Z" fill="#ff5f86" stroke={TINTA} strokeWidth={7} />
          <path d="M14,120 C20,160 -2,196 16,214 C40,218 44,180 32,104 Z" fill="#9fe6ff" stroke={TINTA} strokeWidth={5} />
        </g>
        {/* foto del ex */}
        <g transform="translate(300,1330) rotate(-9)" strokeLinejoin="round">
          <rect x={-165} y={-190} width={330} height={400} rx={12} fill="#fff" stroke={TINTA} strokeWidth={9} />
          <rect x={-138} y={-162} width={276} height={270} fill="#59b7d9" />
          <path d="M-110,108 C-110,40 -60,22 0,22 C60,22 110,40 110,108 Z" fill="#30343f" stroke={TINTA} strokeWidth={7} />
          <path d="M-56,-70 C-60,20 -30,46 0,46 C30,46 60,20 56,-70 Z" fill="#c98a5f" stroke={TINTA} strokeWidth={7} />
          <path d="M-66,-60 C-74,-140 74,-140 66,-60 C40,-84 -40,-84 -66,-60 Z" fill="#1d1420" stroke={TINTA} strokeWidth={7} />
          <path d="M-56,-46 H56 V-30 C50,-6 12,-6 6,-34 H-6 C-12,-6 -50,-6 -56,-30 Z" fill="#111" /><path d="M-46,-40 l20,0 M14,-40 l20,0" stroke="#8fd3ff" strokeWidth={6} />
          <path d="M-18,20 C0,28 20,22 30,8" fill="none" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
          <text textAnchor="middle" y={170} style={{ font: "800 44px Mont" }} fill={TINTA}>mi ex</text>
          <g transform="translate(102,140)"><path d="M0,40 V-34" stroke={TINTA} strokeWidth={8} /><path d="M0,-34 L52,-16 L0,4 Z" fill="#ff2f4e" stroke={TINTA} strokeWidth={6} /></g>
        </g>
        <g stroke="#ffd23f" strokeWidth={9} fill="none" strokeDasharray="4 22" strokeLinecap="round"><path d="M430,1200 C480,1150 470,1090 480,1030" /></g>
        <g transform="translate(770,1340)"><rect x={-240} y={-92} width={480} height={184} rx={26} fill="#0b0628" stroke="#ffd23f" strokeWidth={7} /><text textAnchor="middle" y={-20} style={{ font: "400 62px Anton", letterSpacing: 2 }} fill="#ffd23f">ZONA DE PREMIO</text><text textAnchor="middle" y={44} style={{ font: "800 36px Mont" }} fill="#fff">encendida al 100 %</text></g>
        <path d="M800,1240 C830,1100 830,900 790,770" fill="none" stroke="#ffd23f" strokeWidth={8} /><circle cx={790} cy={768} r={13} fill="#ffd23f" />
      </svg>
      <Sub y={90} tam={84}>Al ver la foto de <Oro>un ex…</Oro></Sub>
      <Sub y={1640} tam={88}>Casi casi estás en <Oro>rehabilitación</Oro></Sub>
    </AbsoluteFill>
  );
};

const Mensaje: React.FC<{ mio?: boolean; visto?: boolean; hora: string; children: React.ReactNode }> = ({ mio, visto, hora, children }) => (
  <div style={{ alignSelf: mio ? "flex-end" : "flex-start", maxWidth: 620, padding: "20px 28px", borderRadius: 34, borderBottomRightRadius: mio ? 8 : 34, borderBottomLeftRadius: mio ? 34 : 8, background: mio ? "linear-gradient(135deg,#8b3df0,#d63fb0)" : "#2c2838", color: "#fff", font: "700 40px Mont", lineHeight: 1.25 }}>
    {children}<div style={{ font: "700 23px Mont", opacity: 0.75, textAlign: "right", marginTop: 6 }}>{hora}{visto && <span style={{ color: "#7fd4ff" }}>  ✓✓ visto</span>}</div>
  </div>
);
const Dia: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ alignSelf: "center", background: "#ffffff1a", color: "#d9cfe8", font: "800 26px Mont", padding: "8px 26px", borderRadius: 20, letterSpacing: 2 }}>{children}</div>;

const Celular: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 20%,#7a2a9c,#2a1050 55%,#0e0620)" }}>
    <div style={{ position: "absolute", left: 90, top: 120, width: 900, height: 1690, borderRadius: 110, background: "#0b0a10", border: "6px solid #55506a", boxShadow: "0 60px 120px #000a, inset 0 0 0 14px #000", transform: "rotate(-2.2deg)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 20, borderRadius: 92, overflow: "hidden", background: "linear-gradient(#15111f,#1c1430)", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "30px 64px 6px", color: "#fff", font: "800 32px Mont" }}><span>2:07</span><span>▂▄▆ 4 %</span></div>
        <div style={{ position: "absolute", left: 320, top: 24, width: 220, height: 50, borderRadius: 30, background: "#000" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "26px 40px", background: "#251c3b" }}>
          <div style={{ font: "800 60px Mont", color: "#c18cff" }}>‹</div>
          <div style={{ width: 104, height: 104, borderRadius: 60, background: "#59b7d9", fontSize: 72, display: "grid", placeItems: "center" }}>😎</div>
          <div><div style={{ font: "800 44px Mont", color: "#fff" }}>NO CONTESTAR 🚩🚩🚩</div><div style={{ font: "700 28px Mont", color: "#9dff7a" }}>escribiendo…</div></div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20, padding: "28px 34px" }}>
          <Dia>LUNES</Dia>
          <Mensaje mio visto hora="8:15 p. m.">¿Llegaste bien? 🥰</Mensaje>
          <Dia>MARTES</Dia>
          <Mensaje mio visto hora="1:32 p. m.">Te guardé comida ❤️</Mensaje>
          <Mensaje mio visto hora="9:50 p. m.">¿Hola?</Mensaje>
          <Dia>MIÉRCOLES</Dia>
          <Mensaje hora="2:07 a. m.">mi vida, te extraño 🥺</Mensaje>
        </div>
        <div style={{ display: "flex", gap: 20, alignItems: "center", padding: "26px 34px 60px", background: "#251c3b" }}>
          <div style={{ flex: 1, background: "#120d20", borderRadius: 50, padding: "24px 36px", font: "700 40px Mont", color: "#fff" }}>yo más 😭❤️<span style={{ color: "#ff5fb0" }}>|</span></div>
          <div style={{ width: 100, height: 100, borderRadius: 60, background: "#d63fb0", display: "grid", placeItems: "center", color: "#fff", font: "800 52px Mont" }}>➤</div>
        </div>
      </div>
    </div>
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform="translate(640,1330) rotate(-7)">
        <path d={Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2, r = i % 2 ? 176 : 226; return `${i ? "L" : "M"}${Math.cos(a) * r * 1.12},${Math.sin(a) * r * 0.72}`; }).join(" ") + "Z"} fill="#ffcf2e" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
        <text textAnchor="middle" y={34} style={{ font: "400 104px Anton" }} fill="#d81e5b" stroke={TINTA} strokeWidth={3}>¡PREMIO!</text>
      </g>
      {Array.from({ length: 12 }, (_, i) => <Moneda2D key={i} x={[150, 235, 320, 190, 270, 370, 930, 880, 965, 905, 480, 800][i]} y={[1290, 1250, 1400, 1430, 1340, 1500, 1240, 1450, 1360, 1530, 1530, 1520][i]} r={26 + az(i) * 24} giro={az(i) * 90 - 45} aplasta={0.5 + az(i + 1) * 0.5} />)}
    </svg>
  </AbsoluteFill>
);

const Acacia: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill="#2e1a1c"><path d="M-14,0 C-6,-90 -30,-150 -90,-210 L-74,-218 C-30,-180 -6,-160 0,-130 C10,-170 50,-200 90,-226 L104,-214 C50,-170 22,-120 18,0 Z" /><ellipse cx={-90} cy={-226} rx={130} ry={34} /><ellipse cx={90} cy={-240} rx={140} ry={36} /><ellipse cx={0} cy={-268} rx={150} ry={34} /></g>
);
const Hierba: React.FC<{ y: number; n: number; alto: number; c: string; s?: number }> = ({ y, n, alto, c, s = 0 }) => (
  <g fill={c}>{Array.from({ length: n }, (_, i) => { const x = (i / n) * 1120 - 20 + az(i + s) * 20, h = alto * (0.5 + az(i * 3 + s)), k = (az(i * 5 + s) - 0.5) * 60; return <path key={i} d={`M${x - 8},${y} Q${x + k * 0.3},${y - h * 0.6} ${x + k},${y - h} Q${x + 10 + k * 0.2},${y - h * 0.5} ${x + 9},${y} Z`} />; })}</g>
);

const Documental: React.FC = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <defs>
        <linearGradient id="so" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#5b2350" /><stop offset=".3" stopColor="#d6573f" /><stop offset=".55" stopColor="#ffb04a" /><stop offset=".62" stopColor="#ffd98a" /></linearGradient>
        <radialGradient id="luz"><stop offset="0" stopColor="#bfe9ff" stopOpacity=".9" /><stop offset="1" stopColor="#bfe9ff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#so)" />
      <circle cx={760} cy={800} r={170} fill="#fff0b8" /><circle cx={760} cy={800} r={240} fill="#fff0b8" opacity={0.3} />
      <path d="M0,1010 C200,960 340,990 520,960 C720,930 900,980 1080,950 V1200 H0 Z" fill="#a8553a" />
      <Acacia x={190} y={1040} s={1.25} /><Acacia x={930} y={1020} s={0.7} />
      <rect y={1040} width={1080} height={880} fill="#c98a35" />
      <Hierba y={1130} n={90} alto={90} c="#b2762c" /><Hierba y={1240} n={80} alto={110} c="#96601f" s={40} />
      {/* sofá */}
      <g stroke={TINTA} strokeWidth={9} strokeLinejoin="round">
        <ellipse cx={540} cy={1500} rx={440} ry={40} fill="#4a2a12" stroke="none" opacity={0.5} />
        <path d="M170,1180 C160,1020 240,1000 330,1000 H750 C840,1000 920,1020 910,1180 V1400 H170 Z" fill="#4e7a5a" />
        <path d="M110,1200 C110,1130 230,1130 230,1200 V1440 H850 V1200 C850,1130 970,1130 970,1200 V1480 H110 Z" fill="#5f946d" />
        <rect x={228} y={1300} width={624} height={110} rx={30} fill="#74ac82" /><path d="M540,1302 V1408" />
        <path d="M700,1140 l60,-14 l10,46 l-58,14 Z" fill="#d9a441" /><path d="M708,1150 l44,20 M716,1172 l36,-32" stroke="#8a5a1a" strokeWidth={4} />
      </g>
      {/* lobo tirado en el sofá */}
      <g stroke={TINTA} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
        <path d="M640,1290 C760,1260 850,1330 930,1430 L870,1480 C800,1410 730,1390 640,1390 Z" fill="#33435f" />
        <path d="M870,1480 l60,-50 l52,34 c14,24 -20,44 -60,38 Z" fill="#8d8f9c" />
        <path d="M340,1370 C300,1200 380,1130 480,1130 C600,1130 690,1210 680,1390 C580,1430 420,1430 340,1370 Z" fill="#b9474a" />
        <path d="M450,1250 q40,20 90,0" fill="none" stroke="#7e2a30" strokeWidth={7} /><path d="M440,1200 v70 M548,1200 v62" stroke="#ffe3c9" strokeWidth={8} />
        <path d="M640,1230 C720,1240 740,1180 700,1110" fill="none" strokeWidth={76} /><path d="M640,1230 C720,1240 740,1180 700,1110" fill="none" stroke="#b9474a" strokeWidth={60} />
        <circle cx={690} cy={1075} r={210} fill="url(#luz)" stroke="none" />
        <g transform="translate(690,1070) rotate(-14)"><rect x={-44} y={-78} width={88} height={150} rx={16} fill="#15131c" /><rect x={-34} y={-64} width={68} height={122} rx={6} fill="#d8f3ff" stroke="none" /><path d="M0,24 C-26,2 -14,-18 0,-6 C14,-18 26,2 0,24 Z" fill="#ff4f7f" stroke="none" /></g>
        <path d="M668,1118 q30,20 66,2" fill="none" stroke="#8d8f9c" strokeWidth={34} />
        {/* cabeza */}
        <g transform="translate(470,1000) rotate(4)">
          <path d="M-128,-96 L-156,-236 L-46,-160 Z M128,-96 L156,-236 L46,-160 Z" fill="#8d8f9c" /><path d="M-122,-118 L-136,-196 L-76,-152 Z M122,-118 L136,-196 L76,-152 Z" fill="#e3a3a5" stroke="none" />
          <path d="M-150,-40 C-150,-190 150,-190 150,-40 C186,0 170,40 190,70 C150,72 130,90 118,120 C70,170 -70,170 -118,120 C-130,90 -150,72 -190,70 C-170,40 -186,0 -150,-40 Z" fill="#8d8f9c" />
          <path d="M-110,40 C-90,-20 -40,-10 0,10 C40,-10 90,-20 110,40 C110,120 60,160 0,160 C-60,160 -110,120 -110,40 Z" fill="#e6e3e2" />
          <path d="M-36,38 C-20,22 20,22 36,38 C30,62 12,72 0,74 C-12,72 -30,62 -36,38 Z" fill="#241a22" /><path d="M0,74 V92 M0,92 C-20,116 -52,112 -64,96 M0,92 C22,120 62,112 80,78" fill="none" strokeWidth={8} />
          <path d="M40,104 l10,24 l14,-28 Z" fill="#fff" strokeWidth={5} />
          {[-62, 62].map((x) => <g key={x}><ellipse cx={x} cy={-34} rx={36} ry={32} fill="#fff" /><circle cx={x + 16} cy={-24} r={14} fill="#241a22" stroke="none" /><path d={`M${x - 40},-34 C${x - 34},-76 ${x + 34},-76 ${x + 40},-34 Z`} fill="#6f7180" /></g>)}
          <path d="M-160,-92 C-150,-220 150,-220 160,-92 C60,-126 -60,-126 -160,-92 Z" fill="#2458c9" /><path d="M-160,-92 C-230,-92 -250,-60 -236,-44 C-196,-66 -150,-76 -110,-104 Z" fill="#1b429a" /><circle cx={0} cy={-190} r={13} fill="#1b429a" />
        </g>
      </g>
      <Hierba y={1960} n={64} alto={420} c="#6b3f16" s={7} /><Hierba y={1990} n={46} alto={300} c="#3f230f" s={21} />
      {/* marco de documental */}
      <g fill="none" stroke="#fff" strokeWidth={7} opacity={0.9}><path d="M60,160 V80 H140 M940,80 H1020 V160" /></g>
      <circle cx={92} cy={210} r={13} fill="#ff3b3b" /><text x={118} y={222} style={{ font: "800 34px Mont" }} fill="#fff">REC 02:07:14</text>
      <g transform="translate(60,330)"><rect width={12} height={150} fill="#ffd23f" /><text x={36} y={66} style={{ font: "400 84px Anton", letterSpacing: 1 }} fill="#fff">EX COMÚN</text><text x={38} y={126} style={{ font: "italic 700 42px Georgia, 'Liberation Serif', serif" }} fill="#ffe9c0">Exnovius irresponsabilis</text></g>
    </svg>
    <Sub y={1600} tam={74}>Obsérvenlo en su hábitat:<br /><Oro>el sofá de su mamá</Oro></Sub>
  </AbsoluteFill>
);

const TresD: React.FC = () => (
  <AbsoluteFill><Casino3D /><Sub y={90} tam={78}>Miércoles:<br /><Oro>«mi vida, te extraño»</Oro></Sub><Sub y={1620}>¡Premio! <Oro>Y ahí vas tú</Oro></Sub></AbsoluteFill>
);

export const MuestrasVolviste: React.FC = () => {
  const f = useCurrentFrame();
  useFuentes();
  return [<Protagonista key={0} />, <Casino2D key={1} />, <Cerebro2D key={2} />, <TresD key={3} />, <Celular key={4} />, <Documental key={5} />][Math.min(5, f)];
};
