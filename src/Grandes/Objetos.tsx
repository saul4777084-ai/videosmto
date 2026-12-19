import React from "react";
import { spring } from "remotion";

// Objetos de «Los 5 países más grandes», solo donde el guion los nombra: árboles de la selva amazónica y el
// fajo de billetes de la compra de Alaska (el reloj de la hora de Pekín es el de src/Titanic/Objetos.tsx).
const sale = (f: number, inicio: number, damping = 11) => (f < inicio ? 0 : spring({ frame: f - inicio, fps: 30, config: { damping } }));
const sombra = { filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.55))" };

// árbol tropical (copa redonda) que brota
const Arbol: React.FC<{ x: number; y: number; s: number; tono: number }> = ({ x, y, s, tono }) => {
  const verdes = ["#2e7d32", "#388e3c", "#1b5e20", "#43a047"];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-7} y={-40} width={14} height={60} rx={4} fill="#6d4c33" />
      <circle cx={0} cy={-70} r={42} fill={verdes[tono % 4]} stroke="#123d16" strokeWidth={3} />
      <circle cx={-30} cy={-50} r={28} fill={verdes[(tono + 1) % 4]} stroke="#123d16" strokeWidth={3} />
      <circle cx={30} cy={-52} r={30} fill={verdes[(tono + 2) % 4]} stroke="#123d16" strokeWidth={3} />
    </g>
  );
};

export const Selva: React.FC<{ x: number; y: number; f: number; inicio: number; s?: number }> = ({ x, y, f, inicio, s: e = 1 }) => {
  if (f < inicio) return null;
  const pos: [number, number, number][] = [
    [-110, 10, 0.8],
    [0, -10, 1.05],
    [110, 12, 0.85],
    [-55, 40, 0.7],
    [60, 44, 0.75],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`} style={sombra}>
      {pos.map(([dx, dy, t], i) => (
        <Arbol key={i} x={dx} y={dy} s={sale(f, inicio + i * 3, 9) * t} tono={i} />
      ))}
    </g>
  );
};

// fajo de billetes que cae sobre la mesa con su cantidad
export const Billetes: React.FC<{ x: number; y: number; f: number; inicio: number; texto: string; s?: number }> = ({ x, y, f, inicio, texto, s: e = 1 }) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-8)`} style={sombra}>
      {[3, 2, 1, 0].map((i) => (
        <g key={i} transform={`translate(${i * 6} ${-i * 10})`}>
          <rect x={-110} y={-50} width={220} height={100} rx={8} fill="#7cb342" stroke="#33691e" strokeWidth={4} />
          <rect x={-96} y={-38} width={192} height={76} rx={6} fill="none" stroke="#33691e" strokeWidth={2} />
          <circle cx={0} cy={0} r={26} fill="#aed581" stroke="#33691e" strokeWidth={3} />
          <text x={0} y={11} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={32} fill="#33691e">
            $
          </text>
        </g>
      ))}
      <rect x={-22} y={-90} width={44} height={110} fill="#f2c230" stroke="#8a6a10" strokeWidth={3} />
      <g transform="rotate(8) translate(0 100)">
        <rect x={-120} y={-30} width={240} height={56} rx={14} fill="#0d1b2a" stroke="#fff" strokeWidth={3} />
        <text x={0} y={10} textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight={900} fontSize={34} fill="#fff">
          {texto}
        </text>
      </g>
    </g>
  );
};
