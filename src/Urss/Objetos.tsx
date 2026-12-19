import React from "react";
import { interpolate, spring } from "remotion";
import { clamp } from "../MarcoPolo/Piezas";

// Objetos de la URSS (SVG), solo donde el guion los nombra: la corona del zar que cae, la estrella roja,
// la estantería vacía, el muro que se rompe, la bandera de Lituania y la bandera roja que se arría.
const sale = (f: number, inicio: number, damping = 11) => (f < inicio ? 0 : spring({ frame: f - inicio, fps: 30, config: { damping } }));
const sombra = { filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.55))" };

// corona del zar: aparece y luego cae girando (cae > 0)
export const Corona: React.FC<{ x: number; y: number; f: number; inicio: number; cae: number; s?: number }> = ({ x, y, f, inicio, cae, s: e = 1 }) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  const t = interpolate(f, [cae, cae + 22], [0, 1], clamp);
  const dy = t * t * 260;
  const giro = t * 70;
  return (
    <g transform={`translate(${x} ${y + dy}) rotate(${giro}) scale(${s})`} opacity={1 - Math.max(0, t - 0.75) * 4} style={sombra}>
      <path d="M -70 30 L -80 -40 L -40 -5 L 0 -60 L 40 -5 L 80 -40 L 70 30 Z" fill="#f2c230" stroke="#8a6a10" strokeWidth={5} strokeLinejoin="round" />
      <rect x={-72} y={26} width={144} height={26} rx={6} fill="#d9a520" stroke="#8a6a10" strokeWidth={5} />
      <circle cx={0} cy={-62} r={10} fill="#c62828" stroke="#fff" strokeWidth={3} />
      <circle cx={-80} cy={-42} r={8} fill="#1565c0" stroke="#fff" strokeWidth={3} />
      <circle cx={80} cy={-42} r={8} fill="#1565c0" stroke="#fff" strokeWidth={3} />
      {[-40, 0, 40].map((cx) => (
        <circle key={cx} cx={cx} cy={39} r={7} fill="#c62828" />
      ))}
    </g>
  );
};

// estrella roja de cinco puntas con borde dorado
export const Estrella: React.FC<{ x: number; y: number; f: number; inicio: number; r?: number }> = ({ x, y, f, inicio, r = 60 }) => {
  const s = sale(f, inicio, 9);
  if (s <= 0) return null;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.42 : r;
    return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${(1 - Math.min(1, s)) * 90})`} style={sombra}>
      <polygon points={pts} fill="#d32f2f" stroke="#f2c230" strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

// estantería de una tienda que se queda vacía (vacia de 0 a 1)
export const Estanteria: React.FC<{ x: number; y: number; f: number; inicio: number; vacia: number }> = ({ x, y, f, inicio, vacia }) => {
  const s = sale(f, inicio);
  if (s <= 0) return null;
  const W = 380;
  const baldas = [0, 1, 2];
  const productos = Array.from({ length: 21 }, (_, i) => i);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
      <rect x={-W / 2 - 16} y={-150} width={W + 32} height={300} rx={10} fill="#6d4c33" />
      <rect x={-W / 2} y={-136} width={W} height={272} fill="#efe6d4" />
      {baldas.map((b) => (
        <rect key={b} x={-W / 2} y={-46 + b * 90} width={W} height={10} fill="#8d6748" />
      ))}
      {productos.map((i) => {
        const fila = Math.floor(i / 7);
        const col = i % 7;
        // cada producto desaparece en un momento distinto
        const umbral = ((i * 37) % 21) / 21;
        if (vacia > umbral) return null;
        const colores = ["#c62828", "#1565c0", "#2e7d32", "#f9a825", "#6a1b9a"];
        return <rect key={i} x={-W / 2 + 16 + col * 52} y={-46 + fila * 90 - 62} width={36} height={62} rx={5} fill={colores[i % 5]} stroke="rgba(0,0,0,0.35)" strokeWidth={2} />;
      })}
    </g>
  );
};

// trozo de muro de hormigón que se agrieta y se parte (rompe de 0 a 1)
export const TrozoMuro: React.FC<{ x: number; y: number; f: number; inicio: number; rompe: number; s?: number }> = ({ x, y, f, inicio, rompe, s: e = 1 }) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  const bloques = [-150, -50, 50, 150];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
      {bloques.map((bx, i) => {
        const sep = rompe * (i < 2 ? -1 : 1) * (i === 1 || i === 2 ? 60 : 30);
        const caida = rompe * rompe * (i === 1 ? 120 : i === 2 ? 90 : 0);
        const gira = rompe * (i === 1 ? -25 : i === 2 ? 30 : 0);
        return (
          <g key={i} transform={`translate(${bx + sep} ${caida}) rotate(${gira})`}>
            <rect x={-48} y={-120} width={96} height={240} fill="#d9d9d4" stroke="#6b6b66" strokeWidth={4} />
            <rect x={-48} y={-120} width={96} height={30} rx={14} fill="#bdbdb7" stroke="#6b6b66" strokeWidth={4} />
            {/* grafitis */}
            <path d={`M -36 ${-40 + i * 8} q 18 -24 36 0 t 30 0`} stroke={["#e53935", "#1e88e5", "#43a047", "#fdd835"][i]} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d={`M -30 ${40 - i * 6} l 24 18 l 18 -26 l 20 22`} stroke={["#fdd835", "#e53935", "#8e24aa", "#1e88e5"][i]} strokeWidth={7} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      {rompe > 0 && rompe < 1 && (
        <g opacity={1 - rompe}>
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={-10 + Math.cos(i) * 80 * rompe} y={-20 + Math.sin(i * 1.7) * 60 * rompe + rompe * 120} width={14} height={12} fill="#a8a8a2" transform={`rotate(${i * 40})`} />
          ))}
        </g>
      )}
    </g>
  );
};

// bandera ondeando (franjas horizontales); sube por el mástil con «sube» de 0 a 1 o se arría con «baja»
export const Bandera: React.FC<{ x: number; y: number; f: number; inicio: number; franjas: string[]; estrella?: boolean; alto?: number; baja?: number; s?: number }> = ({
  x,
  y,
  f,
  inicio,
  franjas,
  estrella,
  alto = 320,
  baja = 0,
  s: e = 1,
}) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  const W = 190;
  const H = 120;
  const arriba = -alto + 10 + baja * (alto - H - 20);
  const onda = (u: number) => Math.sin(u * 5 + f * 0.25) * 8 * u;
  const tira = (i: number) => {
    const h = H / franjas.length;
    const y0 = i * h;
    const n = 12;
    const top = Array.from({ length: n + 1 }, (_, j) => `${(j / n) * W},${y0 + onda(j / n)}`);
    const bot = Array.from({ length: n + 1 }, (_, j) => `${((n - j) / n) * W},${y0 + h + onda((n - j) / n)}`);
    return `M ${top.join(" L ")} L ${bot.join(" L ")} Z`;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
      <rect x={-5} y={-alto} width={10} height={alto} rx={4} fill="#d7d7d7" stroke="#555" strokeWidth={2} />
      <circle cx={0} cy={-alto} r={10} fill="#f2c230" />
      <g transform={`translate(5 ${arriba})`}>
        {franjas.map((c, i) => (
          <path key={i} d={tira(i)} fill={c} />
        ))}
        {estrella && <polygon points="34,14 38,26 50,26 40,33 44,45 34,38 24,45 28,33 18,26 30,26" fill="#f2c230" transform={`translate(0 ${onda(0.17)})`} />}
      </g>
    </g>
  );
};
