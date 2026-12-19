import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from "remotion";
import { SANS } from "../comun/PiezasNapoleon";

// Animales dibujados en vectores (con degradados para dar volumen) y la tarjeta de fotos.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const aparece = (f: number, inicio: number, damping = 12) => spring({ frame: f - inicio, fps: 30, config: { damping } });

// ---------- pingüino rey / emperador (de pie, de frente y algo girado), alto ≈ 160 * s ----------
export const Pinguino: React.FC<{ x: number; y: number; s?: number; f: number; fase?: number; mira?: 1 | -1; opacidad?: number }> = ({ x, y, s = 1, f, fase = 0, mira = 1, opacidad = 1 }) => {
  const bal = Math.sin(f / 6 + fase) * 3;
  const id = `p${Math.round(x)}${Math.round(y)}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * mira} ${s}) rotate(${bal} 0 0)`} opacity={opacidad}>
      <defs>
        <radialGradient id={`${id}b`} cx="40%" cy="45%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#f3f0e6" />
          <stop offset="100%" stopColor="#c9c3b3" />
        </radialGradient>
        <linearGradient id={`${id}n`} x1="0" x2="1">
          <stop offset="0%" stopColor="#3a4250" />
          <stop offset="100%" stopColor="#0e1117" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={2} rx={34} ry={7} fill="rgba(0,0,0,0.3)" />
      {/* patas */}
      <ellipse cx={-11} cy={-2} rx={11} ry={5} fill="#e0892c" />
      <ellipse cx={13} cy={-2} rx={11} ry={5} fill="#e0892c" />
      {/* cuerpo */}
      <path d="M 0 -150 C 30 -150 40 -118 40 -95 C 46 -60 44 -20 26 -4 L -26 -4 C -44 -20 -46 -60 -40 -95 C -40 -118 -30 -150 0 -150 Z" fill={`url(#${id}n)`} />
      {/* barriga */}
      <path d="M 4 -112 C 26 -100 32 -60 28 -32 C 24 -12 14 -6 2 -6 C -14 -6 -22 -14 -24 -32 C -28 -62 -18 -100 4 -112 Z" fill={`url(#${id}b)`} />
      {/* pecho amarillo */}
      <path d="M 4 -112 C 18 -106 24 -96 24 -86 C 12 -92 -4 -92 -16 -86 C -14 -98 -6 -108 4 -112 Z" fill="#f6c445" opacity={0.85} />
      {/* aletas */}
      <path d="M -38 -96 C -52 -70 -54 -46 -46 -30 C -42 -50 -36 -70 -32 -90 Z" fill="#141820" />
      <path d="M 38 -96 C 52 -70 54 -46 46 -30 C 42 -50 36 -70 32 -90 Z" fill="#141820" />
      {/* mancha naranja de la oreja */}
      <path d="M 14 -134 C 24 -130 26 -118 20 -110 C 16 -118 12 -124 10 -130 Z" fill="#f59e0b" />
      <path d="M -14 -134 C -24 -130 -26 -118 -20 -110 C -16 -118 -12 -124 -10 -130 Z" fill="#f59e0b" opacity={0.7} />
      {/* pico y ojo */}
      <path d="M 12 -136 C 26 -136 38 -132 44 -128 C 36 -126 24 -126 12 -128 Z" fill="#20242c" />
      <path d="M 18 -129 C 26 -128 34 -128 40 -128 C 32 -126 24 -126 18 -127 Z" fill="#f08a3a" />
      <circle cx={8} cy={-138} r={2.6} fill="#000" />
      <circle cx={8.8} cy={-138.8} r={0.9} fill="#fff" />
    </g>
  );
};

// ---------- alca gigante (Pinguinus impennis), de perfil mirando a la derecha; alto ≈ 160 * s ----------
export const Alca: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const bal = Math.sin(f / 7) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${bal})`}>
      <defs>
        <linearGradient id="alcaN" x1="0" x2="1">
          <stop offset="0%" stopColor="#1b1a1f" />
          <stop offset="100%" stopColor="#3b3640" />
        </linearGradient>
        <radialGradient id="alcaB" cx="60%" cy="45%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d9d4c8" />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={2} rx={38} ry={7} fill="rgba(0,0,0,0.3)" />
      <ellipse cx={-6} cy={-2} rx={12} ry={5} fill="#16151a" />
      <ellipse cx={14} cy={-2} rx={12} ry={5} fill="#16151a" />
      {/* cuerpo */}
      <path d="M -6 -150 C 22 -152 34 -126 34 -100 C 40 -64 36 -22 16 -4 L -30 -4 C -46 -30 -50 -74 -40 -104 C -34 -128 -26 -148 -6 -150 Z" fill="url(#alcaN)" />
      {/* barriga blanca */}
      <path d="M 26 -100 C 36 -70 34 -32 16 -8 C 2 -6 -6 -10 -8 -24 C -4 -50 6 -82 26 -100 Z" fill="url(#alcaB)" />
      {/* ala pequeña */}
      <path d="M -30 -100 C -46 -76 -48 -50 -40 -34 C -30 -56 -26 -78 -24 -96 Z" fill="#0d0c10" />
      {/* pico grande con surcos */}
      <path d="M 18 -146 C 40 -150 58 -142 66 -128 C 56 -124 40 -122 22 -126 Z" fill="#111" />
      <path d="M 34 -144 C 38 -138 38 -132 36 -126" stroke="#e8e4da" strokeWidth={2} fill="none" />
      <path d="M 42 -142 C 46 -136 46 -130 44 -125" stroke="#e8e4da" strokeWidth={2} fill="none" />
      <path d="M 50 -139 C 53 -134 53 -129 52 -125" stroke="#e8e4da" strokeWidth={2} fill="none" />
      {/* mancha blanca delante del ojo */}
      <ellipse cx={10} cy={-136} rx={8} ry={5.5} fill="#fff" transform="rotate(-15 10 -136)" />
      <circle cx={0} cy={-136} r={2.8} fill="#000" />
    </g>
  );
};

// ---------- oso polar caminando, de perfil mirando a la derecha; ancho ≈ 260 * s, alto ≈ 150 * s ----------
export const OsoPolar: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const p = Math.sin(f / 5) * 10;
  const pata = (px: number, ang: number, claro: boolean) => (
    <g transform={`translate(${px} -70) rotate(${ang})`}>
      <path d="M -16 0 L 16 0 L 14 62 C 14 70 -14 70 -16 62 Z" fill={claro ? "#efe9da" : "#d8cfba"} />
      <ellipse cx={0} cy={66} rx={20} ry={8} fill={claro ? "#e6dfcc" : "#cfc5ae"} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id="osoC" cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fffdf6" />
          <stop offset="70%" stopColor="#efe8d6" />
          <stop offset="100%" stopColor="#c8bea6" />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={4} rx={130} ry={12} fill="rgba(0,0,0,0.28)" />
      {pata(-70, -p, false)}
      {pata(60, p, false)}
      {/* cuerpo */}
      <path d="M -120 -80 C -126 -130 -60 -150 0 -146 C 60 -146 96 -130 104 -100 C 110 -80 100 -62 80 -58 L -100 -58 C -116 -60 -118 -70 -120 -80 Z" fill="url(#osoC)" />
      {/* cuello y cabeza */}
      <path d="M 70 -120 C 96 -132 122 -122 136 -104 C 150 -98 164 -94 168 -86 C 168 -78 158 -74 146 -74 C 130 -72 112 -76 96 -70 C 84 -82 74 -98 70 -120 Z" fill="url(#osoC)" />
      <ellipse cx={116} cy={-118} rx={8} ry={7} fill="#e3dac4" />
      <circle cx={140} cy={-98} r={3.4} fill="#111" />
      <ellipse cx={166} cy={-86} rx={6} ry={5} fill="#111" />
      <path d="M 148 -76 C 154 -74 160 -76 164 -78" stroke="#555" strokeWidth={2} fill="none" />
      {pata(-90, p, true)}
      {pata(40, -p, true)}
      <path d="M -122 -96 C -132 -98 -136 -90 -130 -84" fill="#e6dfcc" />
    </g>
  );
};

// ---------- tarjeta con foto (realista, recreación IA) y lento acercamiento ----------
export const Foto: React.FC<{ f: number; inicio: number; src: string; y: number; ancho?: number; etiqueta?: string; foco?: string; salida?: number }> = ({
  f,
  inicio,
  src,
  y,
  ancho = 900,
  etiqueta,
  foco = "50% 50%",
  salida,
}) => {
  if (f < inicio) return null;
  const s = aparece(f, inicio, 13);
  const zoom = interpolate(f, [inicio, inicio + 240], [1.12, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const o = salida !== undefined ? interpolate(f, [salida, salida + 8], [1, 0], clamp) : 1;
  const alto = (ancho * 9) / 16;
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - ancho / 2,
        top: y,
        width: ancho,
        height: alto,
        borderRadius: 28,
        overflow: "hidden",
        border: "6px solid #fff",
        boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
        transform: `scale(${interpolate(s, [0, 1], [0.7, 1])}) rotate(${interpolate(s, [0, 1], [-4, -1])}deg)`,
        opacity: Math.min(1, s * 1.6) * o,
      }}
    >
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`, transformOrigin: foco }} />
      {etiqueta && (
        <div
          style={{
            position: "absolute",
            left: 22,
            bottom: 20,
            background: "#0d1b2a",
            color: "#fff",
            border: "3px solid rgba(255,255,255,0.85)",
            borderRadius: 999,
            padding: "6px 22px",
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 34,
            textTransform: "uppercase",
          }}
        >
          {etiqueta}
        </div>
      )}
      <div style={{ position: "absolute", right: 16, top: 12, fontFamily: SANS, fontWeight: 700, fontSize: 18, color: "rgba(255,255,255,0.8)", textShadow: "0 1px 3px #000" }}>
        Recreación IA
      </div>
    </div>
  );
};

// ---------- tarjeta con un dibujo (paisaje + animal), mismo marco que las fotos ----------
export const Escena: React.FC<{ f: number; inicio: number; y: number; ancho?: number; cielo: [string, string]; suelo: string; etiqueta?: string; children: React.ReactNode }> = ({
  f,
  inicio,
  y,
  ancho = 900,
  cielo,
  suelo,
  etiqueta,
  children,
}) => {
  if (f < inicio) return null;
  const s = aparece(f, inicio, 13);
  const alto = (ancho * 9) / 16;
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - ancho / 2,
        top: y,
        width: ancho,
        height: alto,
        borderRadius: 28,
        overflow: "hidden",
        border: "6px solid #fff",
        boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
        transform: `scale(${interpolate(s, [0, 1], [0.7, 1])}) rotate(${interpolate(s, [0, 1], [4, 1])}deg)`,
        opacity: Math.min(1, s * 1.6),
      }}
    >
      <AbsoluteFill style={{ background: `linear-gradient(${cielo[0]}, ${cielo[1]})` }} />
      <svg width={ancho} height={alto} viewBox={`0 0 900 506`} style={{ position: "absolute", inset: 0 }}>
        <path d={`M 0 340 C 200 320 420 350 600 330 C 760 316 840 330 900 324 L 900 506 L 0 506 Z`} fill={suelo} />
        {children}
      </svg>
      {etiqueta && (
        <div
          style={{
            position: "absolute",
            left: 22,
            bottom: 20,
            background: "#0d1b2a",
            color: "#fff",
            border: "3px solid rgba(255,255,255,0.85)",
            borderRadius: 999,
            padding: "6px 22px",
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 34,
            textTransform: "uppercase",
          }}
        >
          {etiqueta}
        </div>
      )}
    </div>
  );
};

// copos de nieve que caen (para las escenas del Ártico)
export const Nieve: React.FC<{ f: number; n?: number; ancho?: number; alto?: number }> = ({ f, n = 40, ancho = 900, alto = 506 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const x = ((i * 137.5) % ancho) + Math.sin(f / 20 + i) * 12;
      const y = ((i * 71 + f * (1.5 + (i % 4) * 0.5)) % (alto + 20)) - 10;
      return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#fff" opacity={0.75} />;
    })}
  </>
);
