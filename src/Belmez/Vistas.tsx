import React from "react";
import { random } from "remotion";
import { Caja, Hueco, Olivo, Tejado, Vista, iso, matrizParedDer, matrizParedIzq, matrizSuelo, pts, tono } from "../comun/Iso";
import { AccionPersona, PersonaRealista } from "../comun/Terror/PersonaRealista";

// Escenarios de "Las caras de Bélmez" en SVG 1080×1920 (dentro de <Lienzo>).

const CAL = "#ece6d8"; // fachada encalada
export const MARIA = { ropa: "#3a3a44", piel: "#d6a47e", pelo: "#3a2a20", falda: true, delantal: true };

// ------------------------------------------------------------------ cielo y colinas
export const Cielo: React.FC<{ noche?: number }> = ({ noche = 0 }) => (
  <g>
    <defs>
      <linearGradient id="cieloB" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={noche > 0.5 ? "#070a18" : "#2a2350"} />
        <stop offset="0.5" stopColor={noche > 0.5 ? "#141a33" : "#b05a4a"} />
        <stop offset="1" stopColor={noche > 0.5 ? "#1d2238" : "#f2a65a"} />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#cieloB)" />
    {noche > 0.5 && Array.from({ length: 70 }, (_, i) => <circle key={i} cx={random(`es${i}`) * 1080} cy={random(`ey${i}`) * 700} r={random(`er${i}`) * 1.8 + 0.4} fill="#fff" opacity={0.3 + random(`eo${i}`) * 0.6} />)}
    {/* sierra al fondo */}
    <path d="M0 640 L120 560 L260 610 L400 520 L560 600 L700 540 L860 610 L1000 550 L1080 590 L1080 900 L0 900 Z" fill={noche > 0.5 ? "#0e1222" : "#5b4060"} opacity="0.9" />
    <path d="M0 720 L180 650 L340 700 L520 640 L700 700 L880 650 L1080 700 L1080 950 L0 950 Z" fill={noche > 0.5 ? "#141a2c" : "#7a4f5a"} />
  </g>
);

// ------------------------------------------------------------------ casa encalada con tejado y ventanas
// textura de una pared (dibujo plano en metros: x a lo largo, y hacia abajo desde el alero)
const TexturaPared: React.FC<{ largo: number; alto: number; semilla: string }> = ({ largo, alto, semilla }) => (
  <g>
    {/* sombra bajo el alero */}
    <rect x="0" y="0" width={largo} height="0.35" fill="#000" opacity="0.18" />
    {/* encalado irregular */}
    {Array.from({ length: Math.round(largo * 3) }, (_, i) => (
      <ellipse key={i} cx={random(`${semilla}a${i}`) * largo} cy={0.3 + random(`${semilla}b${i}`) * (alto - 0.6)} rx={0.2 + random(`${semilla}c${i}`) * 0.5} ry={0.1 + random(`${semilla}d${i}`) * 0.25} fill={i % 3 ? "#fff" : "#c9bfa8"} opacity={0.18} />
    ))}
    {/* humedad que sube del suelo */}
    <rect x="0" y={alto - 0.9} width={largo} height="0.9" fill="#6a5a3a" opacity="0.14" />
    {Array.from({ length: Math.round(largo * 1.5) }, (_, i) => (
      <path key={`h${i}`} d={`M${random(`${semilla}e${i}`) * largo} ${alto - 0.5} q0.1 -0.3 0.25 -0.45 q0.12 0.2 0.25 0.45 Z`} fill="#5a4a2e" opacity="0.15" />
    ))}
    {/* grietas finas */}
    {Array.from({ length: 2 }, (_, i) => (
      <path key={`g${i}`} d={`M${0.4 + random(`${semilla}f${i}`) * (largo - 0.8)} 0.4 l0.08 0.25 l-0.05 0.2 l0.1 0.3`} stroke="#6a6252" strokeWidth="0.015" fill="none" opacity="0.6" />
    ))}
  </g>
);

// ventana con marco, reja, alféizar y maceta con geranios (dibujo plano en la pared)
const Ventana: React.FC<{ x: number; y: number; luz: number; maceta: boolean }> = ({ x, y, luz, maceta }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-0.06" y="-0.06" width="0.82" height="1.02" fill="#5a3a22" />
    <rect x="0" y="0" width="0.7" height="0.9" fill={luz > 0 ? "#f3c779" : "#1e1a16"} />
    {luz > 0 && <rect x="0" y="0" width="0.7" height="0.9" fill="#ffd690" opacity={luz * 0.5} />}
    <path d="M0 0 L0.3 0 L0 0.5 Z" fill="#fff" opacity="0.1" />
    <rect x="0.34" y="0" width="0.03" height="0.9" fill="#3a2614" />
    {[0.12, 0.24, 0.46, 0.58].map((bx) => (
      <rect key={bx} x={bx} y="-0.04" width="0.025" height="0.98" fill="#141414" />
    ))}
    {[0.3, 0.6].map((by) => (
      <rect key={by} x="-0.04" y={by} width="0.78" height="0.025" fill="#141414" />
    ))}
    <rect x="-0.1" y="0.96" width="0.9" height="0.07" fill="#d8d0bd" />
    {maceta && (
      <g transform="translate(0.25 0.96)">
        <path d="M-0.1 -0.18 L0.12 -0.18 L0.09 0 L-0.07 0 Z" fill="#b5532f" />
        {[[-0.08, -0.3], [0, -0.36], [0.08, -0.28], [0.03, -0.24]].map(([fx, fy], i) => (
          <g key={i}>
            <circle cx={fx} cy={fy + 0.08} r="0.06" fill="#3f5a2a" />
            <circle cx={fx} cy={fy} r="0.045" fill="#d22a2a" />
          </g>
        ))}
      </g>
    )}
  </g>
);

// puerta de tablones con aldaba y escalón
const Puerta: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-0.08" y="-0.08" width="1.06" height="2.2" fill="#d8d0bd" />
    <rect x="0" y="0" width="0.9" height="2.1" fill="#5a361e" />
    {[0.18, 0.36, 0.54, 0.72].map((px) => (
      <rect key={px} x={px} y="0" width="0.015" height="2.1" fill="#2e1a0c" />
    ))}
    <rect x="0" y="0.5" width="0.9" height="0.04" fill="#2e1a0c" />
    <rect x="0" y="1.5" width="0.9" height="0.04" fill="#2e1a0c" />
    <circle cx="0.45" cy="1.0" r="0.06" fill="none" stroke="#9a8a5a" strokeWidth="0.02" />
    <circle cx="0.72" cy="1.15" r="0.03" fill="#9a8a5a" />
    <rect x="-0.15" y="2.1" width="1.2" height="0.1" fill="#9c958a" />
  </g>
);

export const Casa: React.FC<{ v: Vista; x: number; y: number; w: number; d: number; h?: number; luz?: number; puerta?: boolean; semilla?: string; detalle?: boolean }> = ({
  v,
  x,
  y,
  w,
  d,
  h = 3,
  luz = 0,
  puerta = true,
  semilla = "c",
  detalle = true,
}) => (
  <g>
    <Caja v={v} x={x} y={y} w={w} d={d} h={h} color={CAL} sinTapa />
    {detalle ? (
      <g>
        {/* fachada izquierda (mira a +y) */}
        <g transform={matrizParedIzq(v, x, y + d, h)}>
          <TexturaPared largo={w} alto={h} semilla={`${semilla}i`} />
          <rect x="0" y={h - 0.5} width={w} height="0.5" fill="#8a6a50" opacity="0.55" />
          {Array.from({ length: Math.max(1, Math.floor((w - (puerta ? 1.4 : 0)) / 1.6)) }, (_, i) => (
            <Ventana key={i} x={0.5 + i * 1.6} y={h - 2.4} luz={random(`${semilla}l${i}`) < 0.5 ? luz : 0} maceta={random(`${semilla}p${i}`) < 0.7} />
          ))}
          {puerta && <Puerta x={w - 1.3} y={h - 2.1} />}
        </g>
        {/* fachada derecha (mira a +x) */}
        <g transform={matrizParedDer(v, x + w, y, h)}>
          <TexturaPared largo={d} alto={h} semilla={`${semilla}d`} />
          <rect x="0" y={h - 0.5} width={d} height="0.5" fill="#6a5040" opacity="0.6" />
          {Array.from({ length: Math.max(1, Math.floor(d / 1.6)) }, (_, i) => (
            <Ventana key={i} x={0.45 + i * 1.6} y={h - 2.4} luz={random(`${semilla}m${i}`) < 0.5 ? luz : 0} maceta={random(`${semilla}q${i}`) < 0.5} />
          ))}
        </g>
      </g>
    ) : (
      <g>
        {Array.from({ length: Math.max(1, Math.floor(w / 1.8)) }, (_, i) => (
          <Hueco key={`i${i}`} v={v} lado="izq" x={x + 0.6 + i * 1.8} y={y + d} z={1.4} ancho={0.7} alto={0.9} reja luz={random(`${semilla}l${i}`) < 0.4 ? luz : 0} />
        ))}
        {puerta && <Hueco v={v} lado="izq" x={x + w - 1.3} y={y + d} z={0} ancho={0.9} alto={2.1} color="#4a2e1c" />}
      </g>
    )}
    <Tejado v={v} x={x} y={y} z={h} w={w} d={d} alto={1} />
    {/* chimenea */}
    {detalle && (
      <g>
        <Caja v={v} x={x + w * 0.25} y={y + d * 0.3} z={h + 0.6} w={0.5} d={0.5} h={0.9} color="#e2dccd" />
        <Caja v={v} x={x + w * 0.25 - 0.06} y={y + d * 0.3 - 0.06} z={h + 1.5} w={0.62} d={0.62} h={0.1} color="#b4553a" />
      </g>
    )}
  </g>
);

// iglesia con campanario
export const Iglesia: React.FC<{ v: Vista; x: number; y: number }> = ({ v, x, y }) => (
  <g>
    <Caja v={v} x={x} y={y} w={7} d={4} h={5} color="#d9cdb4" sinTapa />
    <Tejado v={v} x={x} y={y} z={5} w={7} d={4} alto={1.6} color="#9e4b35" />
    <Caja v={v} x={x + 7} y={y + 0.5} w={2.6} d={2.6} h={11} color="#d2c3a6" />
    <Hueco v={v} lado="izq" x={x + 7.7} y={y + 3.1} z={8.6} ancho={1.1} alto={1.6} color="#1d1712" />
    <Hueco v={v} lado="der" x={x + 9.6} y={y + 1.2} z={8.6} ancho={1.1} alto={1.6} color="#1d1712" />
    <polygon points={pts(v, [[x + 7, y + 3.1, 11], [x + 9.6, y + 3.1, 11], [x + 8.3, y + 1.8, 13.2]])} fill="#9e4b35" />
    <polygon points={pts(v, [[x + 9.6, y + 0.5, 11], [x + 9.6, y + 3.1, 11], [x + 8.3, y + 1.8, 13.2]])} fill="#7a3a28" />
    <Hueco v={v} lado="izq" x={x + 2.5} y={y + 4} z={0} ancho={1.4} alto={2.8} color="#3a2416" />
  </g>
);

// el pueblo: manzanas de casas blancas, la iglesia, calles y olivos
export const CASA_MARIA = { x: 6, y: 9, w: 5, d: 4 };
export const Pueblo: React.FC<{ v: Vista; f: number; luz?: number; resalta?: number }> = ({ v, f, luz = 0.6, resalta = 0 }) => {
  const casas: [number, number, number, number, number][] = [
    [-14, -6, 5, 4, 3],
    [-8, -6, 4, 4, 3.4],
    [-3, -6, 5, 4, 3],
    [-14, 0, 4, 5, 3.2],
    [-9, 0, 5, 4, 3],
    [12, -8, 4, 5, 3],
    [17, -8, 5, 4, 3.4],
    [12, -1, 5, 4, 3],
    [18, -1, 4, 4, 3.2],
    [-14, 9, 5, 4, 3],
    [-8, 9, 4, 4, 3.4],
    [-2, 9, 5, 4, 3],
    [12, 9, 4, 5, 3],
    [17, 9, 5, 4, 3.2],
    [0, 16, 5, 4, 3],
    [6, 16, 4, 4, 3.4],
    [11, 16, 5, 4, 3],
    [-8, 16, 5, 4, 3],
  ];
  return (
    <g>
      {/* campo de olivos alrededor */}
      <polygon points={pts(v, [[-70, -60, 0], [80, -60, 0], [80, 80, 0], [-70, 80, 0]])} fill="#8a7d52" />
      {Array.from({ length: 16 }, (_, i) =>
        Array.from({ length: 16 }, (_, j) => {
          const x = -60 + i * 8;
          const y = -50 + j * 8;
          if (x > -24 && x < 30 && y > -18 && y < 28) return null;
          const [sx, sy] = iso(v, x, y, 0);
          return <ellipse key={`${i}-${j}`} cx={sx} cy={sy} rx={v.u * 0.9} ry={v.u * 0.5} fill="#55623a" opacity="0.85" />;
        }),
      )}
      {/* suelo del pueblo */}
      <polygon points={pts(v, [[-22, -16, 0], [28, -16, 0], [28, 26, 0], [-22, 26, 0]])} fill="#b9a585" />
      {/* calles empedradas */}
      <polygon points={pts(v, [[-22, 5, 0], [28, 5, 0], [28, 8, 0], [-22, 8, 0]])} fill="#9c8a6c" />
      <polygon points={pts(v, [[3, -16, 0], [5.5, -16, 0], [5.5, 26, 0], [3, 26, 0]])} fill="#9c8a6c" />
      {Array.from({ length: 30 }, (_, i) => (
        <circle key={i} cx={iso(v, -20 + i * 1.6, 6.5, 0)[0]} cy={iso(v, -20 + i * 1.6, 6.5, 0)[1]} r={1.5} fill="#7f6f55" opacity="0.6" />
      ))}
      {[[-18, 20], [24, 20], [-19, -12], [25, -12], [24, 4], [-20, 3]].map(([x, y], i) => (
        <Olivo key={i} v={v} x={x} y={y} s={1.2} />
      ))}
      <Iglesia v={v} x={-2} y={-14} />
      {casas.map(([x, y, w, d, h], i) => (
        <Casa key={i} v={v} x={x} y={y} w={w} d={d} h={h} luz={luz} semilla={`p${i}`} detalle={false} />
      ))}
      {/* la casa de María, resaltada */}
      <Casa v={v} x={CASA_MARIA.x} y={CASA_MARIA.y} w={CASA_MARIA.w} d={CASA_MARIA.d} h={3} luz={luz} semilla="maria" />
      {resalta > 0 && (
        <polygon
          points={pts(v, [[CASA_MARIA.x - 0.4, CASA_MARIA.y - 0.4, 0], [CASA_MARIA.x + CASA_MARIA.w + 0.4, CASA_MARIA.y - 0.4, 0], [CASA_MARIA.x + CASA_MARIA.w + 0.4, CASA_MARIA.y + CASA_MARIA.d + 0.4, 0], [CASA_MARIA.x - 0.4, CASA_MARIA.y + CASA_MARIA.d + 0.4, 0]])}
          fill="none"
          stroke="#ffd27a"
          strokeWidth="4"
          opacity={resalta * (0.6 + 0.4 * Math.sin(f / 5))}
          style={{ filter: "drop-shadow(0 0 8px #ffb84a)" }}
        />
      )}
    </g>
  );
};

// ------------------------------------------------------------------ cara en el suelo (dibujo plano en metros, centro 0,0, ~0.7 m)
export const CaraPlano: React.FC<{ o: number; id: string; s?: number; giro?: number }> = ({ o, id, s = 1, giro = 0 }) => (
  <g opacity={o} transform={`rotate(${giro}) scale(${s})`} style={{ mixBlendMode: "multiply" }}>
    <defs>
      <filter id={`bc${id}`} x="-1" y="-1" width="3" height="3">
        <feGaussianBlur stdDeviation="0.025" />
      </filter>
    </defs>
    <g filter={`url(#bc${id})`} fill="#3a2a22">
      <ellipse cx="0" cy="0" rx="0.26" ry="0.34" fill="#5a4436" opacity="0.35" />
      <ellipse cx="-0.1" cy="-0.06" rx="0.07" ry="0.05" opacity="0.9" />
      <ellipse cx="0.1" cy="-0.06" rx="0.07" ry="0.05" opacity="0.9" />
      <path d="M0 -0.02 L-0.03 0.08 L0.03 0.08 Z" opacity="0.6" />
      <ellipse cx="0" cy="0.17" rx="0.08" ry="0.045" opacity="0.85" />
    </g>
  </g>
);

// ------------------------------------------------------------------ casa en corte con la cocina (isométrico)
// muestra paredes del fondo, suelo de la cocina y mobiliario; sin paredes delanteras ni tejado
export const CasaCorte: React.FC<{ v: Vista; f: number; caras?: { x: number; y: number; o: number; s?: number; giro?: number }[]; mancha?: number; sinSuelo?: boolean; children?: React.ReactNode; antes?: React.ReactNode }> = ({
  v,
  f,
  caras = [],
  mancha = 0,
  sinSuelo = false,
  children,
  antes,
}) => {
  const W = 8;
  const D = 6;
  const H = 2.8;
  return (
    <g>
      {antes}
      {/* suelo: cocina (cemento) y salón (baldosas) */}
      {!sinSuelo && (
        <g>
          <polygon points={pts(v, [[0, 0, 0], [4.5, 0, 0], [4.5, D, 0], [0, D, 0]])} fill="#a39d90" />
          <g transform={matrizSuelo(v, 0, 0, 0)}>
            {Array.from({ length: 40 }, (_, i) => (
              <circle key={i} cx={random(`sx${i}`) * 4.5} cy={random(`sy${i}`) * D} r={0.05 + random(`sr${i}`) * 0.15} fill="#000" opacity={0.05} />
            ))}
            {mancha > 0 && <g transform="translate(2.4 3.2)"><CaraPlano o={mancha} id="mancha" s={2.2} /></g>}
            {caras.map((c, i) => (
              <g key={i} transform={`translate(${c.x} ${c.y})`}>
                <CaraPlano o={c.o} id={`c${i}`} s={(c.s ?? 1) * 1.9} giro={c.giro ?? 0} />
              </g>
            ))}
          </g>
          <polygon points={pts(v, [[4.5, 0, 0], [W, 0, 0], [W, D, 0], [4.5, D, 0]])} fill="#b5654a" />
          <g transform={matrizSuelo(v, 4.5, 0, 0)}>
            {Array.from({ length: 7 }, (_, i) => Array.from({ length: 12 }, (_, j) => ((i + j) % 2 ? <rect key={`${i}-${j}`} x={i * 0.5} y={j * 0.5} width="0.5" height="0.5" fill="#9a523b" /> : null)))}
          </g>
        </g>
      )}
      {/* paredes del fondo (grosor 0.2) */}
      <Caja v={v} x={0} y={-0.2} w={W} d={0.2} h={H} color={CAL} />
      <Caja v={v} x={-0.2} y={-0.2} w={0.2} d={D + 0.2} h={H} color={CAL} />
      {/* azulejos de la cocina en la pared del fondo */}
      <g>
        {Array.from({ length: 9 }, (_, i) =>
          Array.from({ length: 3 }, (_, j) => (
            <polygon key={`${i}-${j}`} points={pts(v, [[0.1 + i * 0.48, 0, 0.9 + j * 0.3], [0.55 + i * 0.48, 0, 0.9 + j * 0.3], [0.55 + i * 0.48, 0, 1.17 + j * 0.3], [0.1 + i * 0.48, 0, 1.17 + j * 0.3]])} fill={(i + j) % 2 ? "#6f9cbf" : "#e9eef2"} opacity="0.85" />
          )),
        )}
      </g>
      {/* cuadros, calendario y estante con platos en la pared del fondo */}
      <g transform={matrizParedIzq(v, 4.6, 0, H)}>
        <rect x="0.2" y="0.6" width="0.7" height="0.9" fill="#4a3220" />
        <rect x="0.26" y="0.66" width="0.58" height="0.78" fill="#c9b48a" />
        <ellipse cx="0.55" cy="0.95" rx="0.14" ry="0.18" fill="#5a4636" opacity="0.7" />
        <rect x="1.3" y="0.8" width="0.5" height="0.62" fill="#efe9dc" />
        <rect x="1.3" y="0.8" width="0.5" height="0.14" fill="#b01c1c" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={1.34 + (i % 4) * 0.11} y={1.0 + Math.floor(i / 4) * 0.12} width="0.07" height="0.07" fill="#9a948a" />
        ))}
        <rect x="2.2" y="0.7" width="1" height="0.05" fill="#5a3a22" />
        {[2.3, 2.55, 2.8, 3.05].map((px) => (
          <ellipse key={px} cx={px} cy="0.56" rx="0.11" ry="0.13" fill="#e9eef2" stroke="#6f9cbf" strokeWidth="0.02" />
        ))}
      </g>
      <g transform={matrizParedIzq(v, 0, 0, H)}>
        <rect x="0.1" y="1.75" width="4.3" height="1.05" fill="#000" opacity="0.06" />
      </g>
      {/* ventana con luz en la pared lateral */}
      <polygon points={pts(v, [[0, 2.2, 1.2], [0, 3.4, 1.2], [0, 3.4, 2.2], [0, 2.2, 2.2]])} fill="#ffe2a6" opacity="0.85" />
      <polygon points={pts(v, [[0, 2.15, 1.15], [0, 2.55, 1.15], [0, 2.45, 2.3], [0, 2.15, 2.3]])} fill="#c9a26a" opacity="0.9" />
      <polygon points={pts(v, [[0, 3.05, 1.15], [0, 3.45, 1.15], [0, 3.45, 2.3], [0, 3.15, 2.3]])} fill="#b8915a" opacity="0.9" />
      {/* cocina de carbón, alacena y mesa */}
      <Caja v={v} x={0.2} y={0.1} w={1.4} d={0.7} h={0.9} color="#4a4a4a" />
      <Caja v={v} x={0.25} y={0.1} w={1.3} d={0.6} h={0.05} z={0.9} color="#2a2a2a" />
      <Caja v={v} x={2.2} y={0.1} w={1.6} d={0.5} h={0.85} color="#7a5a3a" />
      <Caja v={v} x={5.4} y={2.2} w={1.6} d={1} h={0.06} z={0.74} color="#8a6440" />
      {[[5.5, 2.3], [6.9, 2.3], [5.5, 3.1], [6.9, 3.1]].map(([x, y], i) => (
        <Caja key={i} v={v} x={x} y={y} w={0.06} d={0.06} h={0.74} color="#5a4028" borde={false} />
      ))}
      {children}
      {/* sillas de anea alrededor de la mesa */}
      {[[5.1, 2.5], [7.1, 2.9], [6.0, 3.4]].map(([cx, cy], i) => (
        <g key={`s${i}`}>
          <Caja v={v} x={cx} y={cy} w={0.45} d={0.45} h={0.05} z={0.45} color="#b8995a" />
          <Caja v={v} x={cx} y={cy} w={0.45} d={0.06} h={0.9} color="#6b4a2c" />
          {[[0, 0], [0.4, 0], [0, 0.4], [0.4, 0.4]].map(([lx, ly], k) => (
            <Caja key={k} v={v} x={cx + lx} y={cy + ly} w={0.05} d={0.05} h={0.45} color="#5a3a22" borde={false} />
          ))}
        </g>
      ))}
      {/* oclusión ambiental en las esquinas */}
      <polygon points={pts(v, [[0, 0, 0], [W, 0, 0], [W, 0.5, 0], [0, 0.5, 0]])} fill="#000" opacity="0.12" />
      <polygon points={pts(v, [[0, 0, 0], [0.5, 0, 0], [0.5, D, 0], [0, D, 0]])} fill="#000" opacity="0.12" />
      {/* bordes del corte (grosor de los muros cortados) */}
      <polygon points={pts(v, [[W, -0.2, 0], [W, 0, 0], [W, 0, H], [W, -0.2, H]])} fill="#c9c2b2" />
      <polygon points={pts(v, [[-0.2, D, 0], [0, D, 0], [0, D, H], [-0.2, D, H]])} fill="#c9c2b2" />
      {/* luz de la bombilla */}
      <circle cx={iso(v, 2.4, 2.6, 2.6)[0]} cy={iso(v, 2.4, 2.6, 2.6)[1]} r={6} fill="#fff4cf" />
      <ellipse cx={iso(v, 2.4, 2.8, 0)[0]} cy={iso(v, 2.4, 2.8, 0)[1]} rx={v.u * 3} ry={v.u * 1.6} fill="#ffe6a8" opacity={0.1 + 0.02 * Math.sin(f / 7)} />
    </g>
  );
};

// suelo de tierra en corte: bloque bajo la casa con estratos y el hoyo de la excavación
export const Subsuelo: React.FC<{ v: Vista; prof: number; hoyo?: { x: number; y: number; w: number; d: number }; tumbas?: number; f: number }> = ({ v, prof, hoyo, tumbas = 0, f }) => {
  const W = 8;
  const D = 6;
  const P = 5; // profundidad del bloque
  const estratos = ["#7a5a3c", "#6a4c32", "#5a4029", "#4d3622"];
  return (
    <g>
      {/* caras del bloque de tierra (izquierda y derecha) con estratos */}
      {estratos.map((c, i) => {
        const z0 = -((i + 1) * P) / estratos.length;
        const z1 = -(i * P) / estratos.length;
        return (
          <g key={i}>
            <polygon points={pts(v, [[-0.2, D, z0], [W, D, z0], [W, D, z1], [-0.2, D, z1]])} fill={tono(c, -0.05)} />
            <polygon points={pts(v, [[W, -0.2, z0], [W, D, z0], [W, D, z1], [W, -0.2, z1]])} fill={tono(c, -0.3)} />
          </g>
        );
      })}
      {/* piedras en el corte */}
      {Array.from({ length: 40 }, (_, i) => {
        const x = random(`px${i}`) * W;
        const z = -random(`pz${i}`) * P;
        const [sx, sy] = iso(v, x, D, z);
        return <ellipse key={i} cx={sx} cy={sy} rx={2 + random(`pr${i}`) * 5} ry={1.5 + random(`pr${i}`) * 3} fill="#3a2a1c" opacity="0.5" />;
      })}
      {/* tumbas y huesos fantasmales en el corte (cementerio) */}
      {tumbas > 0 &&
        [0.8, 2.6, 4.4, 6.2].map((x, i) => {
          const z = -2.6 - (i % 2) * 1.2;
          const [sx, sy] = iso(v, x, D, z);
          return (
            <g key={i} opacity={tumbas * (0.65 + 0.35 * Math.sin(f / 9 + i))}>
              <ellipse cx={sx + 26} cy={sy + 6} rx={46} ry={12} fill="#9fd0ff" opacity="0.18" style={{ filter: "blur(6px)" }} />
              <path d={`M${sx} ${sy} l60 18`} stroke="#d9e6f2" strokeWidth="5" strokeLinecap="round" />
              <circle cx={sx - 6} cy={sy - 2} r="8" fill="#d9e6f2" />
              <circle cx={sx - 8} cy={sy - 3} r="2" fill="#2a3a4a" />
              {[14, 26, 38].map((dx) => (
                <path key={dx} d={`M${sx + dx} ${sy + dx * 0.3 - 7} q4 7 0 14`} stroke="#d9e6f2" strokeWidth="2.5" fill="none" />
              ))}
            </g>
          );
        })}
      {/* hoyo: paredes interiores visibles (la del fondo y la izquierda) y el fondo */}
      {hoyo && prof > 0 && (
        <g>
          <polygon points={pts(v, [[hoyo.x, hoyo.y, 0], [hoyo.x + hoyo.w, hoyo.y, 0], [hoyo.x + hoyo.w, hoyo.y, -prof], [hoyo.x, hoyo.y, -prof]])} fill="#4a3220" />
          <polygon points={pts(v, [[hoyo.x, hoyo.y, 0], [hoyo.x, hoyo.y + hoyo.d, 0], [hoyo.x, hoyo.y + hoyo.d, -prof], [hoyo.x, hoyo.y, -prof]])} fill="#3a2618" />
          <polygon points={pts(v, [[hoyo.x, hoyo.y, -prof], [hoyo.x + hoyo.w, hoyo.y, -prof], [hoyo.x + hoyo.w, hoyo.y + hoyo.d, -prof], [hoyo.x, hoyo.y + hoyo.d, -prof]])} fill="#5a3e28" />
        </g>
      )}
    </g>
  );
};

// montón de tierra
export const Monton: React.FC<{ v: Vista; x: number; y: number; s: number }> = ({ v, x, y, s }) => {
  if (s <= 0) return null;
  const [cx, cy] = iso(v, x, y, 0);
  const r = v.u * s;
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={r * 1.1} ry={r * 0.55} fill="#5a3e28" />
      <path d={`M${cx - r} ${cy} Q${cx} ${cy - r * 1.1} ${cx + r} ${cy} Z`} fill="#6e4c30" />
      <path d={`M${cx - r * 0.3} ${cy - r * 0.5} Q${cx} ${cy - r * 0.9} ${cx + r * 0.6} ${cy - r * 0.2}`} stroke="#8a6440" strokeWidth="3" fill="none" />
    </g>
  );
};

// persona realista colocada en un punto del mundo isométrico (escala según el tamaño de la vista)
export const PersonaEnIso: React.FC<Omit<React.ComponentProps<typeof PersonaRealista>, "x" | "y" | "escala"> & { v: Vista; wx: number; wy: number; wz?: number }> = ({ v, wx, wy, wz = 0, ...p }) => {
  const [sx, sy] = iso(v, wx, wy, wz);
  return <PersonaRealista {...p} x={sx} y={sy} escala={(1.7 * v.u) / 640} />;
};

export const Maria: React.FC<{ v: Vista; x: number; y: number; accion?: AccionPersona; f?: number; susto?: number }> = ({ v, x, y, accion = "quieta", f = 0, susto = 0 }) => (
  <PersonaEnIso v={v} wx={x} wy={y} id="maria" ropa="#2e2e36" piel={MARIA.piel} falda delantal mayor accion={accion} f={f} susto={susto} />
);
export const Hijo: React.FC<{ v: Vista; x: number; y: number; z?: number; accion?: AccionPersona; fase?: number; f?: number }> = ({ v, x, y, z = 0, accion = "quieta", fase = 0, f = 0 }) => (
  <PersonaEnIso v={v} wx={x} wy={y} wz={z} id="hijo" ropa="#6a5a3a" pantalon="#2e3440" piel="#d0a07a" pelo="#1e1610" bigote accion={accion} fase={fase} f={f} />
);
