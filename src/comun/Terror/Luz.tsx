import React from "react";
import { random } from "remotion";

// Kit de luz realista (SVG): destellos de lente, reflejos en suelo mojado y lluvia iluminada dentro de un haz.

// destello de una fuente de luz: núcleo, halo, raya anamórfica y fantasmas de lente
export const Destello: React.FC<{ x: number; y: number; r?: number; color?: string; intensidad?: number; raya?: boolean; id: string }> = ({ x, y, r = 40, color = "#fff2cc", intensidad = 1, raya = true, id }) => (
  <g style={{ mixBlendMode: "screen" }} opacity={intensidad}>
    <defs>
      <radialGradient id={`dh${id}`}>
        <stop offset="0" stopColor={color} stopOpacity="0.9" />
        <stop offset="0.25" stopColor={color} stopOpacity="0.35" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`dr${id}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={color} stopOpacity="0" />
        <stop offset="0.5" stopColor={color} stopOpacity="0.55" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient>
    </defs>
    <circle cx={x} cy={y} r={r * 6} fill={`url(#dh${id})`} />
    <circle cx={x} cy={y} r={r * 0.45} fill="#ffffff" />
    {raya && <rect x={x - r * 14} y={y - r * 0.12} width={r * 28} height={r * 0.24} fill={`url(#dr${id})`} style={{ filter: "blur(2px)" }} />}
    {/* fantasmas de lente hacia el centro de la imagen */}
    {[0.35, 0.6, 0.85].map((k, i) => {
      const gx = x + (540 - x) * k * 2;
      const gy = y + (960 - y) * k * 2;
      return <circle key={i} cx={gx} cy={gy} r={r * (0.5 + i * 0.4)} fill={color} opacity={0.05 + i * 0.02} />;
    })}
  </g>
);

// reflejo alargado de una luz en el suelo mojado (raya vertical que tiembla)
export const ReflejoMojado: React.FC<{ x: number; y0: number; y1: number; ancho?: number; color?: string; intensidad?: number; f: number; id: string }> = ({ x, y0, y1, ancho = 40, color = "#fff2cc", intensidad = 1, f, id }) => (
  <g style={{ mixBlendMode: "screen" }} opacity={intensidad}>
    <defs>
      <linearGradient id={`rm${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity="0.55" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient>
    </defs>
    {Array.from({ length: 8 }, (_, i) => {
      const t = i / 8;
      const y = y0 + (y1 - y0) * t;
      const w = ancho * (1 - t * 0.5) * (0.7 + 0.3 * Math.sin(f / 3 + i * 1.7));
      return <rect key={i} x={x - w / 2 + Math.sin(f / 5 + i) * 4} y={y} width={w} height={(y1 - y0) / 8 + 2} fill={`url(#rm${id})`} opacity={1 - t * 0.6} style={{ filter: "blur(3px)" }} />;
    })}
  </g>
);

// lluvia iluminada dentro de un cono de luz (polígono de puntos "x,y x,y …")
export const LluviaEnHaz: React.FC<{ puntos: string; f: number; n?: number; color?: string; id: string }> = ({ puntos, f, n = 70, color = "#fff6dc", id }) => (
  <g>
    <defs>
      <clipPath id={`lh${id}`}>
        <polygon points={puntos} />
      </clipPath>
    </defs>
    <g clipPath={`url(#lh${id})`} style={{ mixBlendMode: "screen" }}>
      <polygon points={puntos} fill={color} opacity="0.07" />
      {Array.from({ length: n }, (_, i) => {
        const x = random(`${id}x${i}`) * 1080;
        const y = ((random(`${id}y${i}`) * 2000 + f * (36 + random(`${id}v${i}`) * 20)) % 2000) - 40;
        return <line key={i} x1={x} y1={y} x2={x + 5} y2={y + 34} stroke={color} strokeOpacity={0.55} strokeWidth="2.2" />;
      })}
    </g>
  </g>
);
