import React from "react";
import { interpolate } from "remotion";
import { SANS } from "../comun/PiezasNapoleon";
import { clamp } from "../MarcoPolo/Piezas";
import { Bocanada } from "../Pompeya/Objetos";

// Objetos dibujados (SVG) del vídeo de Chernóbil (solo los imprescindibles, el mapa manda): el trébol radiactivo,
// la central con su chimenea a rayas y el reactor 4 que explota y arde, el sarcófago y el arco de acero.

const azar = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- trébol radiactivo ----------
export const Trebol: React.FC<{ x: number; y: number; r: number; giro?: number; o?: number }> = ({ x, y, r, giro = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`} opacity={o}>
    <circle r={r} fill="#ffd400" stroke="#111" strokeWidth={r * 0.08} />
    {[0, 120, 240].map((a) => (
      <path
        key={a}
        transform={`rotate(${a})`}
        d={`M ${r * 0.22 * Math.cos(-1.57 - 0.52)} ${r * 0.22 * Math.sin(-1.57 - 0.52)} L ${r * 0.82 * Math.cos(-1.57 - 0.52)} ${r * 0.82 * Math.sin(-1.57 - 0.52)} A ${r * 0.82} ${r * 0.82} 0 0 1 ${r * 0.82 * Math.cos(-1.57 + 0.52)} ${r * 0.82 * Math.sin(-1.57 + 0.52)} L ${r * 0.22 * Math.cos(-1.57 + 0.52)} ${r * 0.22 * Math.sin(-1.57 + 0.52)} A ${r * 0.22} ${r * 0.22} 0 0 0 ${r * 0.22 * Math.cos(-1.57 - 0.52)} ${r * 0.22 * Math.sin(-1.57 - 0.52)} Z`}
        fill="#111"
      />
    ))}
    <circle r={r * 0.14} fill="#111" />
  </g>
);

// ---------- la central de perfil: bloques de los reactores 1-4 y la chimenea a rayas (entre el 3 y el 4) ----------
// explota: 0..1 (vuela la tapa y salen llamas); arde: 0..1 (humo y brillo del grafito)
export const Central: React.FC<{ x: number; y: number; f: number; escala?: number; explota?: number; arde?: number; noche?: boolean }> = ({
  x,
  y,
  f,
  escala = 1,
  explota = 0,
  arde = 0,
  noche = true,
}) => {
  const tapaY = -230 - explota * 420 - explota * explota * 80;
  const tapaGiro = explota * 260;
  const ventana = noche ? "#ffd66b" : "#3c4650";
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      {/* sala de turbinas (larga y baja) */}
      <rect x={-430} y={-110} width={860} height={110} fill="#c9ccd0" stroke="#4a5058" strokeWidth={3} />
      {Array.from({ length: 26 }, (_, i) => (
        <rect key={i} x={-416 + i * 32} y={-90} width={18} height={10} fill={i % 3 ? ventana : "#3c4650"} opacity={noche ? 0.9 : 1} />
      ))}
      {/* bloques de los reactores 3 y 4 (el 4 a la derecha) */}
      <rect x={-260} y={-230} width={230} height={120} fill="#e4e6e8" stroke="#4a5058" strokeWidth={3} />
      <text x={-145} y={-150} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={40} fill="#4a5058">3</text>
      {/* el reactor 4: si explota, el techo se rompe */}
      <path
        d={explota > 0 ? "M 80 -110 L 80 -230 L 130 -230 L 150 -205 L 175 -240 L 205 -210 L 240 -235 L 290 -230 L 290 -110 Z" : "M 80 -110 L 80 -230 L 290 -230 L 290 -110 Z"}
        fill={explota > 0 ? "#9aa0a6" : "#e4e6e8"}
        stroke="#4a5058"
        strokeWidth={3}
      />
      <text x={185} y={-150} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={40} fill="#4a5058">4</text>
      {/* chimenea a rayas rojas y blancas, con su estructura de celosía */}
      <g transform="translate(25 -110)">
        <path d="M -26 0 L -14 -360 L 14 -360 L 26 0 Z" fill="#f2f2f2" stroke="#4a5058" strokeWidth={2.5} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M ${-26 + i * 2} ${-i * 60} L ${-26 + (i + 0.5) * 2} ${-(i + 0.5) * 60} L ${26 - (i + 0.5) * 2} ${-(i + 0.5) * 60} L ${26 - i * 2} ${-i * 60} Z`} fill="#c62828" />
        ))}
        <path d="M -60 0 L -20 -340 M 60 0 L 20 -340 M -54 -40 L 54 -100 M 54 -40 L -54 -100 M -46 -120 L 46 -180 M 46 -120 L -46 -180 M -38 -200 L 38 -260 M 38 -200 L -38 -260 M -30 -280 L 30 -330 M 30 -280 L -30 -330" stroke="#6b7178" strokeWidth={3} fill="none" />
      </g>
      {/* fuego y humo del grafito */}
      {arde > 0 && (
        <g>
          {Array.from({ length: 10 }, (_, i) => {
            const u = i / 9;
            const yy = -240 - u * 520 * arde;
            return <Bocanada key={i} x={185 - u * 120 + Math.sin(f / 9 + i) * 10} y={yy} r={40 + u * 50} f={f} semilla={i} color={`rgb(${60 + u * 30},${58 + u * 28},${56 + u * 26})`} o={0.92} />;
          })}
          <ellipse cx={185} cy={-232} rx={110} ry={34} fill="#ff6a00" opacity={0.75 + Math.sin(f / 2) * 0.15} style={{ filter: "blur(8px)" }} />
          <ellipse cx={185} cy={-236} rx={60} ry={16} fill="#ffe07a" opacity={0.9} />
        </g>
      )}
      {/* explosión: destello, cascotes y la tapa de acero volando */}
      {explota > 0 && explota < 1 && (
        <>
          <circle cx={185} cy={-240} r={60 + explota * 260} fill="#ffb347" opacity={0.6 * (1 - explota)} style={{ filter: "blur(10px)" }} />
          {Array.from({ length: 14 }, (_, i) => {
            const a = -Math.PI / 2 + ((i - 6.5) / 6.5) * 1.3;
            const d = explota * (160 + azar(i) * 280);
            return <rect key={i} x={185 + Math.cos(a) * d} y={-240 + Math.sin(a) * d + d * d * 0.002} width={10 + azar(i + 4) * 14} height={8 + azar(i + 8) * 10} fill={i % 3 ? "#5a5f66" : "#ff7a1a"} transform={`rotate(${i * 40 + explota * 300} ${185 + Math.cos(a) * d} ${-240 + Math.sin(a) * d})`} />;
          })}
        </>
      )}
      {explota > 0 && (
        <g transform={`translate(185 ${tapaY}) rotate(${tapaGiro})`} opacity={explota < 1 ? 1 : 0.95}>
          <ellipse rx={92} ry={20} fill="#7d848c" stroke="#2f343a" strokeWidth={4} />
          <ellipse rx={60} ry={10} fill="#5f666e" />
        </g>
      )}
    </g>
  );
};

// ---------- el sarcófago de hormigón (1986) y el Nuevo Confinamiento Seguro (arco de acero, 2016) ----------
export const Sarcofago: React.FC<{ x: number; y: number; t: number; escala?: number }> = ({ x, y, t, escala = 1 }) =>
  t <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${escala})`} opacity={Math.min(1, t * 2)}>
      <path d="M 60 0 L 60 -250 L 120 -290 L 320 -290 L 320 0 Z" fill="#7b7f84" stroke="#3a3e43" strokeWidth={4} />
      {Array.from({ length: 6 }, (_, i) => (
        <line key={i} x1={60 + i * 44} y1={-0} x2={60 + i * 44} y2={-250 - Math.min(40, i * 10)} stroke="#5d6166" strokeWidth={3} />
      ))}
      <path d="M 70 -260 L 120 -290 L 320 -290" stroke="#5d6166" strokeWidth={8} fill="none" />
    </g>
  );

export const Arco: React.FC<{ x: number; y: number; t: number; escala?: number }> = ({ x, y, t, escala = 1 }) => {
  if (t <= 0) return null;
  const dx = interpolate(t, [0, 1], [700, 0], clamp);
  return (
    <g transform={`translate(${x + dx} ${y}) scale(${escala})`}>
      <path d="M -60 0 Q -60 -400 190 -400 Q 440 -400 440 0 L 400 0 Q 400 -360 190 -360 Q -20 -360 -20 0 Z" fill="#cfd6dd" stroke="#6b7682" strokeWidth={4} />
      <path d="M -20 0 Q -20 -360 190 -360 Q 400 -360 400 0" fill="rgba(200,210,220,0.35)" />
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI - (i / 8) * Math.PI;
        return <line key={i} x1={190 + Math.cos(a) * 210} y1={-Math.sin(a) * 380} x2={190 + Math.cos(a) * 250} y2={-Math.sin(a) * 400} stroke="#6b7682" strokeWidth={3} />;
      })}
      <text x={190} y={-410} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={30} fill="#fff" stroke="#000" strokeWidth={5} paintOrder="stroke">
        108 m de alto
      </text>
    </g>
  );
};

