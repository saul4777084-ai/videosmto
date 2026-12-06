import React from "react";
import { AbsoluteFill, random } from "remotion";
import { Grano, Iris, Lienzo, Mov, Vineta, lerp } from "../comun/Terror/Efectos";
import { ManoRealista } from "../comun/Terror/ManoRealista";
import { Dibujo } from "../comun/tipos";
import { ALUD, CORTE } from "./efectos";
import { dur, en, Ilustracion } from "./escenas";
import { Bosque, Cedro, CieloNoche, Copos, Huellas, Montanero, Montes, Nieve, Tienda } from "./Vistas";

// ------------------------------------------------------------------ acabado de cámara (frío, película)
const Acabado: React.FC<{ f: number; vineta?: number; frio?: number }> = ({ f, vineta = 0.8, frio = 1 }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(rgba(60,90,140,0.18), rgba(10,20,40,0.25))", mixBlendMode: "multiply", opacity: frio, pointerEvents: "none" }} />
    <Vineta fuerza={vineta} />
    <Grano f={f} opacidad={0.08} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 180px rgba(0,0,0,0.55), inset 6px 0 30px rgba(255,0,40,0.05), inset -6px 0 30px rgba(0,180,255,0.06)", pointerEvents: "none" }} />
  </>
);
// copos de primer plano, grandes y desenfocados, delante de todo
const CoposCerca: React.FC<{ f: number; n?: number; viento?: number }> = ({ f, n = 18, viento = 1.6 }) => (
  <AbsoluteFill style={{ filter: "blur(5px)", pointerEvents: "none" }}>
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
      {Array.from({ length: n }, (_, i) => {
        const v = 8 + random(`cc${i}`) * 6;
        const x = ((random(`cx${i}`) * 1400 + f * v * viento) % 1500) - 200;
        const y = ((random(`cy${i}`) * 2000 + f * v) % 2100) - 100;
        return <circle key={i} cx={x} cy={y} r={10 + random(`cr${i}`) * 14} fill="#f2f6ff" opacity="0.5" />;
      })}
    </svg>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ planos
const Urales: Dibujo = ({ f }) => {
  const D = dur("urales");
  return (
    <AbsoluteFill style={{ background: "#02040c" }}>
      <Mov f={f} rango={[0, D]} de={[0, -60, 1.15]} a={[0, 40, 1.0]}>
        <Lienzo fondo="#02040c">
          <CieloNoche f={f} aurora={0.8} id="u" />
          <Montes base={1350} capas={4} semilla="u" />
          <Nieve y={1500} semilla={2} />
          <Bosque y={1560} n={16} escala={0.22} semilla="u" />
          <Copos f={f} n={80} viento={1} fuerza={0.6} />
        </Lienzo>
      </Mov>
      <CoposCerca f={f} n={8} viento={1} />
      <Acabado f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// la tienda montada en la ladera al anochecer, con el farol encendido
const Acampan: Dibujo = ({ f }) => {
  const D = dur("acampan");
  return (
    <AbsoluteFill style={{ background: "#0b1530" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[-60, -40, 1.15]} temblor={1}>
        <Lienzo fondo="#0b1530">
          <CieloNoche f={f} aurora={0.3} id="a" />
          <Montes base={1100} capas={3} semilla="a" />
          <path d="M-100 1250 C300 1150 700 1200 1200 1080 L1200 1920 L-100 1920 Z" fill="#c6d2e6" />
          <Nieve y={1180} semilla={4} />
          <Tienda x={520} y={1400} escala={0.9} luz={1} f={f} id="a" />
          <Montanero x={140} y={1460} escala={0.62} paso={f / 30} />
          <Huellas x0={60} y0={1800} x1={420} y1={1430} n={14} calcetin={false} />
          <Copos f={f} n={110} viento={1.3} />
        </Lienzo>
      </Mov>
      <CoposCerca f={f} n={10} />
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// el décimo se aleja, de día, hacia el valle (recuerdo desaturado)
const Decimo: Dibujo = ({ f }) => {
  const D = dur("decimo");
  const t = en("decimo", "salvó");
  return (
    <AbsoluteFill style={{ background: "#c9d0d8" }}>
      <AbsoluteFill style={{ filter: `grayscale(${0.6}) sepia(0.25) brightness(1.02)` }}>
        <Mov f={f} rango={[0, D]} de={[0, 0, 1.05]} a={[0, -40, 1.15]}>
          <Lienzo fondo="#c9d0d8">
            <CieloNoche f={f} dia id="d" />
            <Montes base={1150} capas={3} dia semilla="d" />
            <Nieve y={1250} semilla={6} dia />
            <Bosque y={1300} n={12} escala={0.2} noche={false} semilla="d" />
            <Huellas x0={540} y0={1900} x1={600} y1={1420} n={18} hasta={lerp(f, [0, D], [0.4, 1])} calcetin={false} />
            <Montanero x={lerp(f, [0, D], [560, 610])} y={lerp(f, [0, D], [1620, 1450])} escala={lerp(f, [0, D], [0.85, 0.45])} paso={f / 22} color="#2a2a30" />
            <Copos f={f} n={50} viento={0.5} fuerza={0.4} />
          </Lienzo>
        </Mov>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 50% 50%, rgba(255,240,210,0) 55%, rgba(60,40,20,0.55) 100%)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: lerp(f, [t - 4, t + 2], [0, 0.15]) * lerp(f, [t + 2, t + 14], [1, 0]) }} />
      <Acabado f={f} vineta={0.6} frio={0.4} />
    </AbsoluteFill>
  );
};

// de noche, la tienda: sombras que se mueven deprisa dentro y la lona sacudida por el viento
const Huir: Dibujo = ({ f }) => {
  const D = dur("huir");
  const t = en("huir", "huir");
  return (
    <AbsoluteFill style={{ background: "#050812" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.15]} a={[0, 40, 1.35]} temblor={f > t ? 6 : 2}>
        <Lienzo fondo="#050812">
          <CieloNoche f={f} luna={false} aurora={0} id="h" />
          <path d="M-100 1250 C300 1150 700 1200 1200 1080 L1200 1920 L-100 1920 Z" fill="#8a9ab8" />
          <Nieve y={1180} semilla={4} />
          <g transform={`skewX(${Math.sin(f / 3) * 1.2})`}>
            <Tienda x={540} y={1420} escala={1.05} luz={1} sombras={lerp(f, [0, t], [0.3, 1])} f={f} id="h" />
          </g>
          <Copos f={f} n={160} viento={2} fuerza={1.3} />
        </Lienzo>
      </Mov>
      <CoposCerca f={f} n={14} viento={2.2} />
      <Acabado f={f} vineta={0.88} />
    </AbsoluteFill>
  );
};

// dentro de la tienda: la mano raja la lona con el cuchillo y entra la noche
const Rajan: Dibujo = ({ f }) => {
  const D = dur("rajan");
  const t0 = CORTE() + 8;
  const p = lerp(f, [t0, t0 + 26], [0, 1]);
  const x = 520;
  const y0 = 520;
  const y1 = 1500;
  const yc = y0 + (y1 - y0) * p;
  return (
    <AbsoluteFill style={{ background: "#1a0f06" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.05]} a={[0, 0, 1.15]} temblor={f > t0 ? 5 : 2}>
        <Lienzo fondo="#1a0f06">
          <defs>
            <filter id="tela">
              <feTurbulence type="fractalNoise" baseFrequency="0.5 0.02" numOctaves="3" seed="21" />
              <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.16  0 0 0 0.5 0" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
            <radialGradient id="farolIn" cx="0.3" cy="0.75" r="0.9">
              <stop offset="0" stopColor="#d9a35a" />
              <stop offset="0.6" stopColor="#7a5226" />
              <stop offset="1" stopColor="#2a1808" />
            </radialGradient>
            <clipPath id="abertura">
              <path d={`M${x} ${y0} C${x - 50 * p} ${(y0 + yc) / 2} ${x - 40 * p} ${yc - 40} ${x} ${yc} C${x + 50 * p} ${yc - 40} ${x + 40 * p} ${(y0 + yc) / 2} ${x} ${y0} Z`} />
            </clipPath>
          </defs>
          <rect width="1080" height="1920" fill="url(#farolIn)" />
          <rect width="1080" height="1920" filter="url(#tela)" />
          {/* costuras y arrugas de la lona */}
          {[200, 860].map((sx) => (
            <path key={sx} d={`M${sx} 0 C${sx + 20} 600 ${sx - 20} 1200 ${sx + 10} 1920`} stroke="#3a2410" strokeWidth="6" strokeDasharray="20 14" fill="none" opacity="0.6" />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M${100 + i * 120} 0 C${130 + i * 120} 500 ${80 + i * 120} 1300 ${120 + i * 120} 1920`} stroke="#000" strokeOpacity="0.12" strokeWidth="18" fill="none" style={{ filter: "blur(6px)" }} />
          ))}
          {/* fuera: la noche y la nieve por la raja */}
          <g clipPath="url(#abertura)">
            <rect width="1080" height="1920" fill="#0a1226" />
            <Copos f={f} n={60} viento={2} fuerza={1.3} semilla="raja" />
          </g>
          {p > 0 && <path d={`M${x} ${y0} C${x - 50 * p} ${(y0 + yc) / 2} ${x - 40 * p} ${yc - 40} ${x} ${yc}`} stroke="#c99a5a" strokeWidth="4" fill="none" />}
          {/* cuchillo y mano */}
          <g transform={`translate(${x} ${Math.max(y0, yc)})`}>
            <path d="M-12 -10 L12 -10 L4 150 L0 170 L-4 150 Z" fill="#c9cdd2" transform="rotate(180)" />
            <path d="M-10 -12 L-10 -150 L10 -150 L10 -12 Z" fill="#c9cdd2" />
            <path d="M-6 -150 L0 -175 L6 -150 Z" fill="#e2e5e9" />
            <rect x="-18" y="-12" width="36" height="16" rx="4" fill="#5a5a5a" />
            <rect x="-14" y="0" width="28" height="140" rx="10" fill="#4a2e16" />
            <ManoRealista id="mCuchillo" x={60} y={190} escala={1.15} giro={-20} pose="agarrar" manga="#6a3a2a" temblor={1} f={f} />
          </g>
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 50% at 40% 60%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.75) 100%)" }} />
      <Acabado f={f} vineta={0.85} frio={0.2} />
    </AbsoluteFill>
  );
};

// pies en calcetines de lana hundiéndose en la nieve
const Calcetin: React.FC<{ x: number; y: number; alza: number; espejo?: boolean }> = ({ x, y, alza, espejo = false }) => (
  <g transform={`translate(${x} ${y - alza}) scale(${espejo ? -1 : 1} 1)`}>
    <defs>
      <linearGradient id="lana" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#4a4038" />
        <stop offset="0.5" stopColor="#8a7a68" />
        <stop offset="1" stopColor="#4a4038" />
      </linearGradient>
    </defs>
    <path d="M-60 -520 L60 -520 L66 -120 C120 -100 170 -60 170 -10 C170 20 140 30 100 30 L-70 30 C-90 30 -96 10 -90 -20 Z" fill="url(#lana)" style={{ filter: "drop-shadow(0 20px 18px rgba(0,0,0,0.45))" }} />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M-58 ${-500 + i * 40} L62 ${-500 + i * 40}`} stroke="#3a3028" strokeWidth="4" opacity="0.5" />
    ))}
    <path d="M-60 -520 L60 -520 L60 -470 L-60 -470 Z" fill="#6a5a48" />
    <path d="M-80 0 C0 -16 100 -16 160 -6" stroke="#eef3fb" strokeWidth="18" opacity="0.7" fill="none" />
  </g>
);
const Descalzos: Dibujo = ({ f }) => {
  const D = dur("descalzos");
  const fase = (f / 22) * Math.PI;
  return (
    <AbsoluteFill style={{ background: "#0a1226" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.05]} a={[0, -30, 1.12]} temblor={4}>
        <Lienzo fondo="#0a1226">
          <rect width="1080" height="1920" fill="#16213e" />
          <Nieve y={900} semilla={8} />
          {/* huellas hundidas */}
          <Huellas x0={540} y0={1880} x1={560} y1={1000} n={12} />
          <Calcetin x={380} y={1560} alza={Math.max(0, Math.sin(fase)) * 160} />
          <Calcetin x={700} y={1640} alza={Math.max(0, -Math.sin(fase)) * 160} espejo />
          <Copos f={f} n={140} viento={2} fuerza={1.2} />
        </Lienzo>
      </Mov>
      <CoposCerca f={f} n={14} viento={2.2} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 50% at 50% 70%, rgba(150,180,230,0.08), rgba(0,0,0,0.6) 90%)" }} />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// semanas después: los rescatadores con esquís cruzan la ladera
const Rescate: Dibujo = ({ f }) => {
  const D = dur("rescate");
  return (
    <AbsoluteFill style={{ background: "#c9d0d8" }}>
      <Mov f={f} rango={[0, D]} de={[60, 0, 1.05]} a={[-60, -20, 1.12]}>
        <Lienzo fondo="#c9d0d8">
          <CieloNoche f={f} dia id="r" />
          <Montes base={1150} capas={3} dia semilla="r" />
          <Nieve y={1250} semilla={10} dia />
          {[0, 1, 2, 3, 4].map((i) => (
            <Montanero key={i} x={lerp(f, [0, D], [160 + i * 150, 260 + i * 150])} y={1420 + (i % 2) * 40} escala={0.5 - i * 0.02} paso={f / 20 + i * 0.3} esquis color="#2a2a30" />
          ))}
          <Copos f={f} n={40} viento={0.5} fuerza={0.4} />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.6} frio={0.5} />
    </AbsoluteFill>
  );
};

// la tienda medio enterrada, de día, con las rajas a la vista
const TiendaPlano: Dibujo = ({ f }) => {
  const D = dur("tienda");
  return (
    <AbsoluteFill style={{ background: "#c9d0d8" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[-40, -80, 1.25]} temblor={1}>
        <Lienzo fondo="#c9d0d8">
          <CieloNoche f={f} dia id="t" />
          <Montes base={1050} capas={3} dia semilla="t" />
          <path d="M-100 1200 C300 1110 700 1160 1200 1050 L1200 1920 L-100 1920 Z" fill="#eef2f7" />
          <Nieve y={1150} semilla={12} dia />
          <Tienda x={520} y={1440} escala={1.05} hundida={0.8} rajas={1} f={f} id="t2" />
          <Copos f={f} n={30} viento={0.4} fuerza={0.3} />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.6} frio={0.5} />
    </AbsoluteFill>
  );
};

// bodegón dentro de la tienda hundida: botas, latas, abrigos doblados, un hacha
const Dentro: Dibujo = ({ f }) => {
  const D = dur("dentro");
  return (
    <AbsoluteFill style={{ background: "#3a3a3a" }}>
      <Mov f={f} rango={[0, D]} de={[60, 0, 1.08]} a={[-60, -20, 1.18]}>
        <Lienzo fondo="#3a3a3a">
          <defs>
            <linearGradient id="techoLona" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c9c2ae" />
              <stop offset="1" stopColor="#6a6250" />
            </linearGradient>
          </defs>
          <rect width="1080" height="1920" fill="url(#techoLona)" />
          <path d="M0 0 C300 360 800 420 1080 120 L1080 0 Z" fill="#e0dacb" opacity="0.6" />
          <path d="M0 1200 L1080 1180 L1080 1920 L0 1920 Z" fill="#5a5444" />
          {/* botas de cuero en fila */}
          {[160, 330, 500].map((bx, i) => (
            <g key={bx} transform={`translate(${bx} ${1300 + i * 30})`}>
              <path d="M-50 -260 L40 -260 L46 -60 C110 -40 150 -10 150 30 L-60 30 Z" fill="#3a2414" style={{ filter: "drop-shadow(0 16px 12px rgba(0,0,0,0.5))" }} />
              <path d="M-50 -260 L40 -260 L40 -230 L-50 -230 Z" fill="#5a3a20" />
              <path d="M-44 -200 L36 -200 M-44 -150 L36 -150" stroke="#1a1008" strokeWidth="4" />
              <rect x="-62" y="20" width="214" height="16" rx="6" fill="#1a1008" />
            </g>
          ))}
          {/* abrigos doblados */}
          {[0, 1, 2].map((k) => (
            <g key={k} transform={`translate(780 ${1260 + k * 70})`}>
              <rect x="-180" y="-60" width="360" height="80" rx="20" fill={["#3a4a3a", "#4a3a2a", "#2a3240"][k]} style={{ filter: "drop-shadow(0 10px 10px rgba(0,0,0,0.5))" }} />
              <path d="M-170 -20 L170 -20" stroke="#000" strokeOpacity="0.25" strokeWidth="5" />
            </g>
          ))}
          {/* latas, taza y hacha */}
          {[[200, 1680], [290, 1700], [380, 1675]].map(([cx, cy], i) => (
            <g key={i}>
              <rect x={cx - 34} y={cy - 70} width="68" height="80" rx="6" fill="#8a8f96" />
              <rect x={cx - 34} y={cy - 70} width="68" height="14" fill="#b8bec6" />
              <rect x={cx - 34} y={cy - 40} width="68" height="24" fill="#a03020" opacity="0.8" />
            </g>
          ))}
          <g transform="translate(720 1700) rotate(-20)">
            <rect x="-200" y="-12" width="400" height="24" rx="10" fill="#7a5a3a" />
            <path d="M190 -60 L260 -60 L270 60 L190 30 Z" fill="#6a7078" />
          </g>
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "linear-gradient(rgba(200,220,255,0.15), rgba(0,0,0,0.35))", mixBlendMode: "multiply" }} />
      <Acabado f={f} vineta={0.8} frio={0.6} />
    </AbsoluteFill>
  );
};

// las huellas bajan por la ladera hacia el bosque
const HuellasPlano: Dibujo = ({ f }) => {
  const D = dur("huellas");
  return (
    <AbsoluteFill style={{ background: "#c9d0d8" }}>
      <Mov f={f} rango={[0, D]} de={[0, 120, 1.25]} a={[0, -180, 1.0]}>
        <Lienzo fondo="#c9d0d8">
          <CieloNoche f={f} dia id="hu" />
          <Montes base={900} capas={2} dia semilla="hu" />
          <path d="M-100 900 L1200 880 L1200 1920 L-100 1920 Z" fill="#eef2f7" />
          <Nieve y={900} semilla={14} dia />
          <Bosque y={1010} n={18} escala={0.16} noche={false} semilla="hu" />
          {[-90, 0, 90].map((dx, i) => (
            <Huellas key={i} x0={480 + dx * 2.4} y0={1900} x1={520 + dx * 0.3} y1={1030} n={15} hasta={lerp(f, [0, D * 0.8], [0.3, 1])} />
          ))}
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.6} frio={0.5} />
    </AbsoluteFill>
  );
};

// bajo el gran cedro: las brasas de una hoguera en la nieve
const CedroPlano: Dibujo = ({ f }) => {
  const D = dur("cedro");
  return (
    <AbsoluteFill style={{ background: "#0b1428" }}>
      <Mov f={f} rango={[0, D]} de={[0, -200, 1.1]} a={[0, 120, 1.0]}>
        <Lienzo fondo="#0b1428">
          <CieloNoche f={f} luna={false} aurora={0.2} id="ce" />
          <Bosque y={1200} n={10} escala={0.5} semilla="ce" />
          <Nieve y={1250} semilla={16} />
          <Cedro x={560} y={1500} escala={1.1} rotas />
          {/* brasas y ramas quemadas */}
          <g transform="translate(520 1640)">
            <ellipse cx="0" cy="0" rx="160" ry="40" fill="#1a1410" />
            {[-60, -20, 30, 70].map((bx, i) => (
              <rect key={i} x={bx - 50} y={-10} width="110" height="16" rx="8" fill="#2a1a10" transform={`rotate(${(i - 1.5) * 25} ${bx} 0)`} />
            ))}
            {Array.from({ length: 10 }, (_, i) => (
              <circle key={i} cx={(random(`br${i}`) - 0.5) * 200} cy={(random(`bs${i}`) - 0.5) * 40} r={4 + random(`bt${i}`) * 5} fill="#ff6a20" opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 6 + i))} style={{ filter: "blur(2px)" }} />
            ))}
            <ellipse cx="0" cy="-10" rx="220" ry="90" fill="#ff8a3a" opacity={0.06 + 0.03 * Math.sin(f / 5)} style={{ filter: "blur(20px)" }} />
          </g>
          <Copos f={f} n={60} viento={1} fuerza={0.6} />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// respetuoso: dos montículos de nieve bajo el árbol y jirones de tela en las ramas rotas
const Ropa: Dibujo = ({ f }) => {
  const D = dur("ropa");
  return (
    <AbsoluteFill style={{ background: "#0b1428" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.2]} a={[0, -60, 1.35]} temblor={1}>
        <Lienzo fondo="#0b1428">
          <rect width="1080" height="1920" fill="#0e1830" />
          <Nieve y={1250} semilla={18} />
          <rect x="460" y="0" width="120" height="1500" fill="#1e1814" />
          <rect x="460" y="0" width="40" height="1500" fill="#000" opacity="0.3" />
          {[300, 520, 760].map((by, i) => (
            <g key={by}>
              <path d={`M${i % 2 ? 580 : 460} ${by} l${i % 2 ? 90 : -90} -30`} stroke="#c9b48a" strokeWidth="14" strokeLinecap="round" />
              <path d={`M${i % 2 ? 640 : 400} ${by - 20} l${i % 2 ? 20 : -20} 60 l-10 30`} stroke="#8a5a4a" strokeWidth="10" opacity="0.8" fill="none" />
            </g>
          ))}
          {[[330, 1520], [760, 1560]].map(([mx, my], i) => (
            <g key={i}>
              <ellipse cx={mx} cy={my} rx="200" ry="60" fill="#dbe4f2" opacity="0.92" />
              <ellipse cx={mx - 30} cy={my - 18} rx="120" ry="30" fill="#f2f6fc" opacity="0.8" />
            </g>
          ))}
          <Copos f={f} n={80} viento={1.2} fuerza={0.8} />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// la ladera con banderines rojos de los rescatadores marcando dónde cayeron, camino de la tienda
const Volver: Dibujo = ({ f }) => {
  const D = dur("volver");
  return (
    <AbsoluteFill style={{ background: "#c9d0d8" }}>
      <Mov f={f} rango={[0, D]} de={[0, 160, 1.15]} a={[0, -100, 1.0]}>
        <Lienzo fondo="#c9d0d8">
          <CieloNoche f={f} dia id="v" />
          <Montes base={900} capas={2} dia semilla="v" />
          <path d="M-100 950 C300 900 700 860 1200 800 L1200 1920 L-100 1920 Z" fill="#eef2f7" />
          <Nieve y={860} semilla={20} dia />
          <Tienda x={760} y={900} escala={0.18} hundida={0.8} f={f} id="v" />
          {[[340, 1700, 1], [480, 1380, 0.75], [600, 1120, 0.5]].map(([bx, by, s], i) => (
            <g key={i} transform={`translate(${bx} ${by}) scale(${s})`} opacity={lerp(f, [i * 18, i * 18 + 10], [0, 1])}>
              <rect x="-4" y="-200" width="8" height="200" fill="#3a3a3a" />
              <path d={`M4 -200 L${90 + Math.sin(f / 4 + i) * 10} -170 L4 -140 Z`} fill="#c0262c" />
              <ellipse cx="0" cy="0" rx="40" ry="10" fill="#9aa7bd" opacity="0.6" />
            </g>
          ))}
          <Huellas x0={300} y0={1880} x1={700} y1={960} n={22} />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.6} frio={0.5} />
    </AbsoluteFill>
  );
};

// mayo: el barranco con la nieve derritiéndose y el agua corriendo
const Barranco: Dibujo = ({ f }) => {
  const D = dur("barranco");
  return (
    <AbsoluteFill style={{ background: "#8a96a6" }}>
      <Mov f={f} rango={[0, D]} de={[0, -160, 1.1]} a={[0, 120, 1.0]}>
        <Lienzo fondo="#8a96a6">
          <CieloNoche f={f} dia id="b" />
          <Bosque y={800} n={12} escala={0.4} noche={false} semilla="ba" />
          <path d="M420 1250 L660 1250 L640 1920 L440 1920 Z" fill="#3e4858" />
          <path d={`M-100 860 ${Array.from({ length: 12 }, (_, i) => `L${80 + i * 30 + random(`oi${i}`) * 30} ${980 + i * 80}`).join(" ")} L460 1920 L-100 1920 Z`} fill="#dfe6ee" />
          <path d={`M1180 860 ${Array.from({ length: 12 }, (_, i) => `L${1000 - i * 30 - random(`od${i}`) * 30} ${980 + i * 80}`).join(" ")} L620 1920 L1180 1920 Z`} fill="#cfd7e1" />
          <path d={`M${Array.from({ length: 12 }, (_, i) => `${80 + i * 30 + random(`oi${i}`) * 30} ${980 + i * 80}`).join(" L")}`} stroke="#8a96a8" strokeWidth="14" fill="none" opacity="0.5" />
          <path d={`M${Array.from({ length: 12 }, (_, i) => `${1000 - i * 30 - random(`od${i}`) * 30} ${980 + i * 80}`).join(" L")}`} stroke="#7a8698" strokeWidth="14" fill="none" opacity="0.5" />
          {Array.from({ length: 16 }, (_, i) => {
            const y = 1260 + ((i * 40 + f * 6) % 660);
            return <path key={i} d={`M${470 + random(`ag${i}`) * 120} ${y} q20 6 40 0`} stroke="#cfe0f2" strokeWidth="3" opacity="0.7" fill="none" />;
          })}
          {Array.from({ length: 30 }, (_, i) => (
            <ellipse key={i} cx={random(`rx${i}`) < 0.5 ? random(`ra${i}`) * 420 : 660 + random(`rb${i}`) * 420} cy={1000 + random(`ry${i}`) * 900} rx={10 + random(`rr${i}`) * 30} ry={6 + random(`rr${i}`) * 14} fill="#4a4036" opacity="0.6" />
          ))}
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.7} frio={0.4} />
    </AbsoluteFill>
  );
};

// documento con el informe forense mecanografiado
const Documento: React.FC<{ f: number; lineas: string[]; titulo: string; resalta?: number; foto?: boolean; sello?: number }> = ({ f, lineas, titulo, resalta = -1, foto = false, sello = 0 }) => (
  <g transform="translate(110 300) rotate(-1.5 430 640)">
    <rect width="860" height="1260" fill="#e9e1cc" style={{ filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.6))" }} />
    <rect width="860" height="1260" fill="url(#papelD)" />
    <text x="60" y="110" fontFamily="'DejaVu Sans Mono', monospace" fontSize="26" fill="#3a332a">Дело № 1959 / Свердловск</text>
    <text x="60" y="170" fontFamily="'DejaVu Sans Mono', monospace" fontWeight="700" fontSize="40" fill="#1a1712">{titulo}</text>
    <rect x="60" y="190" width="740" height="3" fill="#1a1712" />
    {lineas.map((l, i) => (
      <g key={i}>
        {i === resalta && <rect x="52" y={252 + i * 62} width={Math.min(760, l.length * 22 + 20)} height="44" fill="#f2d24a" opacity="0.6" />}
        <text x="60" y={284 + i * 62} fontFamily="'DejaVu Sans Mono', monospace" fontSize="32" fill="#22222a">
          {l}
        </text>
      </g>
    ))}
    {/* tachones de censura */}
    {[0, 1].map((k) => (
      <rect key={k} x="60" y={258 + (lineas.length + k) * 62} width={k ? 420 : 620} height="34" fill="#141414" />
    ))}
    {foto && (
      <g transform="translate(470 820) rotate(4)">
        <rect width="320" height="250" fill="#f2efe6" />
        <rect x="14" y="14" width="292" height="200" fill="#9aa0a6" />
        <path d="M40 190 L120 90 L280 110 L300 190 Z" fill="#5a5a5a" />
        <path d="M14 190 L306 190 L306 214 L14 214 Z" fill="#d8dce0" />
      </g>
    )}
    {sello > 0 && (
      <g transform="translate(200 1080) rotate(-10)" opacity={0.8 * sello}>
        <rect x="-150" y="-50" width="300" height="100" fill="none" stroke="#8a1a1a" strokeWidth="8" />
        <text y="18" textAnchor="middle" fontFamily="'DejaVu Sans', sans-serif" fontWeight="700" fontSize="48" fill="#8a1a1a">СЕКРЕТНО</text>
      </g>
    )}
  </g>
);
const DefsPapel: React.FC = () => (
  <defs>
    <filter id="papelD">
      <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" seed="7" />
      <feColorMatrix type="matrix" values="0 0 0 0 0.85  0 0 0 0 0.8  0 0 0 0 0.68  0 0 0 0.2 0" />
      <feComposite in2="SourceGraphic" operator="in" />
    </filter>
  </defs>
);
const Mesa: React.FC = () => (
  <g>
    <rect width="1080" height="1920" fill="#2a1a10" />
    {Array.from({ length: 24 }, (_, i) => (
      <path key={i} d={`M0 ${i * 82} C400 ${i * 82 + 30} 700 ${i * 82 - 20} 1080 ${i * 82 + 10}`} stroke="#000" strokeOpacity="0.15" strokeWidth="3" fill="none" />
    ))}
  </g>
);

const Heridas: Dibujo = ({ f }) => {
  const D = dur("heridas");
  return (
    <AbsoluteFill style={{ background: "#1a1008" }}>
      <Mov f={f} rango={[0, D]} de={[0, 120, 1.2]} a={[0, -120, 1.05]}>
        <Lienzo fondo="#1a1008">
          <DefsPapel />
          <Mesa />
          <Documento f={f} titulo="INFORME FORENSE" lineas={["Hallados en mayo de 1959,", "en el barranco, bajo la nieve.", "Lesiones internas graves:", "fracturas de cráneo y costillas.", "Sin heridas externas", "que las expliquen.", ""]} resalta={4} />
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 40%, rgba(255,220,160,0.14), rgba(0,0,0,0) 70%)" }} />
      <Acabado f={f} vineta={0.8} frio={0.3} />
    </AbsoluteFill>
  );
};

const Informe: Dibujo = ({ f }) => {
  const D = dur("informe");
  const t = en("informe", "irresistible».");
  return (
    <AbsoluteFill style={{ background: "#1a1008" }}>
      <Mov f={f} rango={[0, D]} de={[0, -40, 1.05]} a={[0, 60, 1.18]} temblor={f >= t && f < t + 4 ? 6 : 1}>
        <Lienzo fondo="#1a1008">
          <DefsPapel />
          <Mesa />
          <Documento f={f} titulo="CONCLUSIÓN" lineas={["Causa de la muerte:", "una fuerza natural", "irresistible que los", "montañeros no pudieron", "superar.", "Caso cerrado: mayo de 1959."]} resalta={f > t - 30 ? 1 : -1} foto sello={lerp(f, [t, t + 3], [0, 1])} />
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 40%, rgba(255,220,160,0.14), rgba(0,0,0,0) 70%)" }} />
      <Acabado f={f} vineta={0.8} frio={0.3} />
    </AbsoluteFill>
  );
};

// el alud: una placa de nieve se rompe sobre la tienda y se desliza
const Alud: Dibujo = ({ f }) => {
  const D = dur("alud");
  const t = ALUD();
  const p = lerp(f, [t, t + 30], [0, 1], (k) => k * k);
  const grieta = lerp(f, [t - 10, t], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#050812" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.05]} a={[0, 0, 1.15]} temblor={p > 0 && p < 1 ? 10 : 1}>
        <Lienzo fondo="#050812">
          <CieloNoche f={f} aurora={0.3} id="al" />
          <path d="M-100 700 L1200 1300 L1200 1920 L-100 1920 Z" fill="#a9b7d0" />
          <Nieve y={700} semilla={22} />
          <path d="M-100 700 L1200 1300 L1200 1920 L-100 1920 Z" fill="#000" opacity="0.15" />
          <Tienda x={700} y={1340} escala={0.55} luz={p < 0.5 ? 1 : 0} f={f} id="al" />
          {/* línea de rotura de la placa */}
          <path d={`M-100 ${760} L${-100 + 1300 * grieta} ${760 + 600 * grieta}`} stroke="#141c2e" strokeWidth="12" fill="none" />
          {/* placa de nieve: un bloque grueso que se separa y resbala ladera abajo */}
          <g transform={`translate(${p * 260} ${p * 120})`} opacity={grieta > 0 ? 1 : 0}>
            <path d="M-100 760 L1200 1360 L1200 1300 L-100 700 Z" fill="#c9d6ea" />
            <path d="M-100 760 L1200 1360" stroke="#f4f8ff" strokeWidth="8" />
            <path d="M-100 700 L1200 1300" stroke="#eef3fb" strokeWidth="4" opacity="0.7" />
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d={`M${-60 + i * 110} ${720 + i * 51} l30 46`} stroke="#8a9ab8" strokeWidth="4" opacity={grieta} />
            ))}
          </g>
          {/* nube de nieve en polvo */}
          {p > 0 &&
            Array.from({ length: 36 }, (_, i) => (
              <circle key={i} cx={200 + random(`pa${i}`) * 900 + p * 200} cy={1050 + random(`pb${i}`) * 300 - p * 160 * random(`pd${i}`)} r={(30 + random(`pc${i}`) * 70) * p} fill="#eef3fb" opacity={0.55 * (1 - p * 0.4)} style={{ filter: "blur(10px)" }} />
            ))}
          <Copos f={f} n={80} viento={1.4} fuerza={0.8} />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// final: el paso de noche con la aurora y la cámara alejándose
const Final: Dibujo = ({ f }) => {
  const D = dur("final");
  return (
    <AbsoluteFill style={{ background: "#02040c" }}>
      <Mov f={f} rango={[0, D]} de={[0, 60, 1.3]} a={[0, -40, 1.0]}>
        <Lienzo fondo="#02040c">
          <CieloNoche f={f} aurora={1} id="fi" />
          <Montes base={1300} capas={4} semilla="fi" />
          <Nieve y={1460} semilla={24} />
          {/* monolito conmemorativo */}
          <g transform="translate(540 1640)">
            <path d="M-70 0 L-60 -260 L60 -280 L74 0 Z" fill="#2a2e38" />
            <path d="M-60 -260 L60 -280 L64 -240 L-58 -222 Z" fill="#eef3fb" opacity="0.8" />
            <rect x="-40" y="-200" width="80" height="60" fill="#8a7a50" opacity="0.8" />
            <ellipse cx="0" cy="0" rx="140" ry="20" fill="#0a1020" opacity="0.5" />
          </g>
          <Copos f={f} n={70} viento={1} fuerza={0.6} />
        </Lienzo>
      </Mov>
      <CoposCerca f={f} n={8} viento={1} />
      <Acabado f={f} vineta={0.75} />
      <Iris f={f} rango={[D - 50, D - 4]} x={50} y={78} />
    </AbsoluteFill>
  );
};

export const DIBUJOS: Record<Ilustracion, Dibujo> = {
  urales: Urales,
  acampan: Acampan,
  decimo: Decimo,
  huir: Huir,
  rajan: Rajan,
  descalzos: Descalzos,
  rescate: Rescate,
  tienda: TiendaPlano,
  dentro: Dentro,
  huellas: HuellasPlano,
  cedro: CedroPlano,
  ropa: Ropa,
  volver: Volver,
  barranco: Barranco,
  heridas: Heridas,
  informe: Informe,
  alud: Alud,
  final: Final,
};

