import React, { useId } from "react";
import { random } from "remotion";
import { SANS } from "./PiezasNapoleon";

// Piezas para los vídeos de cohetes y bases de lanzamiento sobre el mapa realista (Cabo Cañaveral, Starbase):
// Starship, Saturno V, Estatua de la Libertad, torre con brazos, los 33 motores, cohetito que sigue una ruta,
// Marte, Luna, estrellas, pájaros, restos, explosión, barra de comparación y flash.

const sombra = { filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.6))" };

// llama del motor (largo en px), parpadea con f
const Llama: React.FC<{ x: number; y: number; ancho: number; largo: number; f: number }> = ({ x, y, ancho, largo, f }) => {
  if (largo <= 0) return null;
  const l = largo * (1 + 0.12 * Math.sin(f * 2.1) + 0.06 * Math.sin(f * 5.3));
  return (
    <g>
      <ellipse cx={x} cy={y + l * 0.5} rx={ancho * 0.75} ry={l * 0.55} fill="rgba(255,120,30,0.55)" />
      <ellipse cx={x} cy={y + l * 0.42} rx={ancho * 0.5} ry={l * 0.45} fill="rgba(255,200,60,0.85)" />
      <ellipse cx={x} cy={y + l * 0.25} rx={ancho * 0.28} ry={l * 0.27} fill="#fffbe6" />
    </g>
  );
};

// Starship completo (Super Heavy + nave), base en (x, y), escala en px por metro. 123 m de alto, 9 m de ancho.
export const Starship: React.FC<{ x: number; y: number; e: number; f: number; llama?: number; soloNave?: boolean; o?: number }> = ({
  x,
  y,
  e,
  f,
  llama = 0,
  soloNave = false,
  o = 1,
}) => {
  const id = useId().replace(/:/g, "");
  const w = 9 * e;
  const hB = soloNave ? 0 : 71 * e; // propulsor
  const hN = 50 * e; // nave (sin la punta)
  const yN = y - hB - (soloNave ? 0 : 1.5 * e); // base de la nave
  const top = yN - hN;
  return (
    <g opacity={o} style={sombra}>
      <defs>
        <linearGradient id={`acero${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#7b858e" />
          <stop offset="0.35" stopColor="#eef2f5" />
          <stop offset="0.6" stopColor="#c3cad0" />
          <stop offset="1" stopColor="#6d767f" />
        </linearGradient>
      </defs>
      <Llama x={x} y={y} ancho={w * 0.9} largo={llama * 60 * e} f={f} />
      {!soloNave && (
        <g>
          <rect x={x - w / 2} y={y - hB} width={w} height={hB} fill={`url(#acero${id})`} stroke="#4a5158" strokeWidth={Math.max(1, e * 0.3)} />
          {Array.from({ length: 16 }, (_, i) => (
            <line key={i} x1={x - w / 2} x2={x + w / 2} y1={y - hB + (i + 1) * (hB / 17)} y2={y - hB + (i + 1) * (hB / 17)} stroke="rgba(60,66,72,0.25)" strokeWidth={Math.max(1, e * 0.15)} />
          ))}
          {/* aletas de rejilla */}
          {[-1, 1].map((s) => (
            <rect key={s} x={s < 0 ? x - w / 2 - 2.6 * e : x + w / 2} y={y - hB + 2.5 * e} width={2.6 * e} height={4 * e} fill="#3b4148" stroke="#22272c" strokeWidth={Math.max(1, e * 0.2)} />
          ))}
          {/* anillo de separación en caliente */}
          <rect x={x - w / 2} y={y - hB - 1.5 * e} width={w} height={1.5 * e} fill="#2d3238" />
        </g>
      )}
      {/* nave: cuerpo, escudo térmico negro a la izquierda, punta y aletas */}
      <rect x={x - w / 2} y={top} width={w} height={hN} fill={`url(#acero${id})`} stroke="#4a5158" strokeWidth={Math.max(1, e * 0.3)} />
      <rect x={x - w / 2} y={top} width={w * 0.42} height={hN} fill="#1c1f23" />
      <path d={`M ${x - w / 2} ${top} C ${x - w / 2} ${top - 7 * e} ${x - w * 0.18} ${top - 12 * e} ${x} ${top - 13 * e} C ${x + w * 0.18} ${top - 12 * e} ${x + w / 2} ${top - 7 * e} ${x + w / 2} ${top} Z`} fill={`url(#acero${id})`} stroke="#4a5158" strokeWidth={Math.max(1, e * 0.3)} />
      <path d={`M ${x - w / 2} ${top} C ${x - w / 2} ${top - 7 * e} ${x - w * 0.18} ${top - 12 * e} ${x} ${top - 13 * e} L ${x - w * 0.08} ${top} Z`} fill="#1c1f23" />
      {[-1, 1].map((s) => (
        <g key={s} fill="#2a2e33" stroke="#15181b" strokeWidth={Math.max(1, e * 0.2)}>
          <path d={`M ${x + (s * w) / 2} ${yN - 1 * e} L ${x + s * (w / 2 + 3.2 * e)} ${yN - 2 * e} L ${x + s * (w / 2 + 3.2 * e)} ${yN - 9 * e} L ${x + (s * w) / 2} ${yN - 12 * e} Z`} />
          <path d={`M ${x + (s * w) / 2} ${top - 1 * e} L ${x + s * (w / 2 + 2 * e)} ${top + 1 * e} L ${x + s * (w / 2 + 2 * e)} ${top + 5 * e} L ${x + (s * w) / 2} ${top + 6 * e} Z`} />
        </g>
      ))}
    </g>
  );
};

// Saturno V (110,6 m de alto, 10,1 m de ancho), base en (x, y)
export const SaturnoV: React.FC<{ x: number; y: number; e: number; f: number; llama?: number; o?: number }> = ({ x, y, e, f, llama = 0, o = 1 }) => {
  const w = 10 * e;
  const w2 = 6.6 * e; // tercera etapa
  const tramo = (y0: number, alto: number, ancho: number, negro = false) => (
    <g>
      <rect x={x - ancho / 2} y={y0 - alto} width={ancho} height={alto} fill="#f5f5f2" stroke="#555" strokeWidth={Math.max(1, e * 0.25)} />
      {negro && <rect x={x - ancho / 2} y={y0 - alto} width={ancho * 0.5} height={alto * 0.25} fill="#1d1d1d" />}
      {negro && <rect x={x} y={y0 - alto * 0.5} width={ancho * 0.5} height={alto * 0.25} fill="#1d1d1d" />}
    </g>
  );
  const y1 = y - 42 * e;
  const y2 = y1 - 25 * e;
  const y3 = y2 - 4 * e;
  const y4 = y3 - 18 * e;
  return (
    <g opacity={o} style={sombra}>
      <Llama x={x} y={y} ancho={w} largo={llama * 55 * e} f={f} />
      {tramo(y, 42 * e, w, true)}
      <rect x={x - w / 2} y={y1 - 1.5 * e} width={w} height={1.5 * e} fill="#1d1d1d" />
      {tramo(y1, 25 * e, w)}
      <path d={`M ${x - w / 2} ${y2} L ${x - w2 / 2} ${y3} L ${x + w2 / 2} ${y3} L ${x + w / 2} ${y2} Z`} fill="#f5f5f2" stroke="#555" strokeWidth={Math.max(1, e * 0.25)} />
      {tramo(y3, 18 * e, w2)}
      <rect x={x - w2 / 2} y={y4 + 6 * e} width={w2} height={1.2 * e} fill="#1d1d1d" />
      <path d={`M ${x - w2 / 2} ${y4} L ${x - 2 * e} ${y4 - 9 * e} L ${x + 2 * e} ${y4 - 9 * e} L ${x + w2 / 2} ${y4} Z`} fill="#e8e8e4" stroke="#555" strokeWidth={Math.max(1, e * 0.25)} />
      <line x1={x} y1={y4 - 9 * e} x2={x} y2={y4 - 19 * e} stroke="#c62828" strokeWidth={Math.max(2, 0.8 * e)} />
      {[-1, 1].map((s) => (
        <path key={s} d={`M ${x + (s * w) / 2} ${y - 1 * e} L ${x + s * (w / 2 + 3 * e)} ${y + 1 * e} L ${x + (s * w) / 2} ${y - 9 * e} Z`} fill="#1d1d1d" />
      ))}
    </g>
  );
};

// Estatua de la Libertad con su pedestal (93 m del suelo a la antorcha), base en (x, y)
export const Estatua: React.FC<{ x: number; y: number; e: number; o?: number }> = ({ x, y, e, o = 1 }) => {
  const verde = "#6fae99";
  const oscuro = "#3f7a68";
  const yP = y - 47 * e; // arriba del pedestal
  return (
    <g opacity={o} style={sombra}>
      <path d={`M ${x - 26 * e} ${y} L ${x - 20 * e} ${y - 12 * e} L ${x + 20 * e} ${y - 12 * e} L ${x + 26 * e} ${y} Z`} fill="#b9a98d" stroke="#6d5f4b" strokeWidth={Math.max(1, e * 0.3)} />
      <rect x={x - 10 * e} y={yP} width={20 * e} height={35 * e} fill="#d6c7aa" stroke="#6d5f4b" strokeWidth={Math.max(1, e * 0.3)} />
      <rect x={x - 11.5 * e} y={yP} width={23 * e} height={3 * e} fill="#c4b493" stroke="#6d5f4b" strokeWidth={Math.max(1, e * 0.3)} />
      {/* túnica */}
      <path d={`M ${x - 6 * e} ${yP} L ${x - 3.2 * e} ${yP - 31 * e} L ${x + 3.2 * e} ${yP - 31 * e} L ${x + 6.5 * e} ${yP} Z`} fill={verde} stroke={oscuro} strokeWidth={Math.max(1, e * 0.3)} />
      <path d={`M ${x - 2 * e} ${yP} L ${x - 0.6 * e} ${yP - 28 * e} M ${x + 2.5 * e} ${yP} L ${x + 1.2 * e} ${yP - 26 * e}`} stroke={oscuro} strokeWidth={Math.max(1, e * 0.3)} />
      {/* tablilla */}
      <rect x={x - 6.8 * e} y={yP - 24 * e} width={3 * e} height={6 * e} fill={oscuro} transform={`rotate(-12 ${x - 5 * e} ${yP - 21 * e})`} />
      {/* brazo levantado y antorcha */}
      <path d={`M ${x + 2.4 * e} ${yP - 30 * e} L ${x + 3.4 * e} ${yP - 42 * e}`} stroke={verde} strokeWidth={2.2 * e} strokeLinecap="round" />
      <rect x={x + 2.4 * e} y={yP - 44.5 * e} width={2 * e} height={2.6 * e} fill={oscuro} />
      <path d={`M ${x + 3.4 * e} ${yP - 46 * e} c ${-1.6 * e} ${1 * e} ${-1.6 * e} ${2 * e} 0 ${1.6 * e} c ${1.6 * e} ${0.4 * e} ${1.6 * e} ${-0.6 * e} 0 ${-1.6 * e} Z`} fill="#ffc107" stroke="#c77800" strokeWidth={Math.max(1, e * 0.2)} />
      {/* cabeza y corona */}
      <circle cx={x} cy={yP - 33.2 * e} r={2.3 * e} fill={verde} stroke={oscuro} strokeWidth={Math.max(1, e * 0.3)} />
      {[-60, -30, 0, 30, 60].map((a) => (
        <line key={a} x1={x} y1={yP - 34 * e} x2={x + Math.sin((a * Math.PI) / 180) * 4.6 * e} y2={yP - 34 * e - Math.cos((a * Math.PI) / 180) * 4.6 * e} stroke={verde} strokeWidth={Math.max(1.5, 0.7 * e)} strokeLinecap="round" />
      ))}
    </g>
  );
};

// cota vertical con su texto (para comparar alturas)
export const Cota: React.FC<{ x: number; y0: number; y1: number; texto: string; o: number; lado?: 1 | -1 }> = ({ x, y0, y1, texto, o, lado = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <line x1={x} x2={x} y1={y0} y2={y1} stroke="#ffd54f" strokeWidth={5} strokeDasharray="14 8" />
      <line x1={x - 18} x2={x + 18} y1={y1} y2={y1} stroke="#ffd54f" strokeWidth={5} />
      <line x1={x - 18} x2={x + 18} y1={y0} y2={y0} stroke="#ffd54f" strokeWidth={5} />
      <text x={x + lado * 26} y={y1 + 18} textAnchor={lado > 0 ? "start" : "end"} fill="#ffd54f" fontFamily={SANS} fontWeight={900} fontSize={56} stroke="#000" strokeWidth={8} style={{ paintOrder: "stroke" }}>
        {texto}
      </text>
    </g>
  );

// los 33 motores Raptor del Super Heavy vistos desde abajo (3 + 10 + 20), se encienden de uno en uno hasta n
export const Motores33: React.FC<{ x: number; y: number; r: number; n: number; f: number }> = ({ x, y, r, n, f }) => {
  const pos: [number, number, number][] = [];
  for (let i = 0; i < 3; i++) pos.push([0.13 * r, (i / 3) * 360 + 90, 0.11 * r]);
  for (let i = 0; i < 10; i++) pos.push([0.44 * r, (i / 10) * 360 + 18, 0.11 * r]);
  for (let i = 0; i < 20; i++) pos.push([0.8 * r, (i / 20) * 360 + 9, 0.095 * r]);
  return (
    <g style={sombra}>
      <circle cx={x} cy={y} r={r} fill="#2b3036" stroke="#cfd6dc" strokeWidth={8} />
      <circle cx={x} cy={y} r={r * 0.97} fill="none" stroke="#5b636b" strokeWidth={3} />
      {pos.map(([d, a, rr], i) => {
        const cx = x + d * Math.cos((a * Math.PI) / 180);
        const cy = y + d * Math.sin((a * Math.PI) / 180);
        const on = i < n;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={rr} fill={on ? "#ff9800" : "#111"} stroke="#9aa3ab" strokeWidth={3} />
            {on && <circle cx={cx} cy={cy} r={rr * (0.55 + 0.08 * Math.sin(f * 1.7 + i))} fill="#fff3c4" />}
          </g>
        );
      })}
    </g>
  );
};

// torre de lanzamiento con los dos brazos («palillos»): cierre 0 = abiertos, 1 = cerrados
export const Torre: React.FC<{ x: number; y: number; alto: number; brazos: number; yBrazos: number; cierre: number }> = ({ x, y, alto, brazos, yBrazos, cierre }) => {
  const w = alto * 0.09;
  const n = 14;
  const paso = alto / n;
  const giro = 38 * (1 - cierre);
  return (
    <g style={sombra}>
      <rect x={x} y={y - alto} width={w} height={alto} fill="rgba(40,44,50,0.25)" stroke="#2f343a" strokeWidth={6} />
      {Array.from({ length: n }, (_, i) => (
        <g key={i} stroke="#3a4047" strokeWidth={4}>
          <line x1={x} y1={y - i * paso} x2={x + w} y2={y - (i + 1) * paso} />
          <line x1={x + w} y1={y - i * paso} x2={x} y2={y - (i + 1) * paso} />
          <line x1={x} y1={y - i * paso} x2={x + w} y2={y - i * paso} />
        </g>
      ))}
      {[-1, 1].map((s) => (
        <g key={s} transform={`rotate(${s * giro} ${x} ${yBrazos})`}>
          <rect x={x - brazos} y={yBrazos - 14 + s * 30} width={brazos} height={22} rx={6} fill="#c9d0d6" stroke="#2f343a" strokeWidth={4} />
        </g>
      ))}
      <rect x={x - 10} y={yBrazos - 50} width={w + 20} height={100} rx={8} fill="#3a4047" />
    </g>
  );
};

// cohetito que viaja por una ruta (ang en grados de pantalla: 0 = hacia la derecha)
export const Cohetito: React.FC<{ x: number; y: number; ang: number; f: number; s?: number }> = ({ x, y, ang, f, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang + 90}) scale(${s})`} style={sombra}>
    <path d={`M -7 26 Q 0 ${26 + 34 * (1 + 0.2 * Math.sin(f * 2.3))} 7 26 Z`} fill="#ffb02e" />
    <path d={`M -4 26 Q 0 ${26 + 18 * (1 + 0.2 * Math.sin(f * 2.3))} 4 26 Z`} fill="#fff3b0" />
    <rect x={-8} y={-20} width={16} height={46} rx={3} fill="#eceff1" stroke="#455a64" strokeWidth={2.5} />
    <path d="M -8 -20 Q 0 -44 8 -20 Z" fill="#cfd8dc" stroke="#455a64" strokeWidth={2.5} />
    <path d="M -8 12 L -16 30 L -8 26 Z M 8 12 L 16 30 L 8 26 Z" fill="#37474f" />
  </g>
);

// Marte en dibujo realista sencillo
export const Marte: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) => {
  const id = useId().replace(/:/g, "");
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={`marte${id}`} cx="0.38" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#f0905c" />
          <stop offset="0.6" stopColor="#c2502a" />
          <stop offset="1" stopColor="#5a1d0c" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r * 1.12} fill="rgba(255,120,60,0.18)" />
      <circle cx={x} cy={y} r={r} fill={`url(#marte${id})`} />
      <ellipse cx={x - r * 0.2} cy={y + r * 0.1} rx={r * 0.45} ry={r * 0.12} fill="rgba(90,30,12,0.45)" transform={`rotate(-12 ${x} ${y})`} />
      <ellipse cx={x + r * 0.3} cy={y - r * 0.35} rx={r * 0.2} ry={r * 0.1} fill="rgba(90,30,12,0.35)" />
      <ellipse cx={x - r * 0.05} cy={y - r * 0.88} rx={r * 0.28} ry={r * 0.08} fill="rgba(255,255,255,0.75)" />
    </g>
  );
};

// la Luna con cráteres
export const Luna: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) => {
  const id = useId().replace(/:/g, "");
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={`luna${id}`} cx="0.36" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#f1f1ee" />
          <stop offset="0.65" stopColor="#a9a9a4" />
          <stop offset="1" stopColor="#4b4b48" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#luna${id})`} />
      {[
        [-0.3, -0.2, 0.18],
        [0.25, 0.1, 0.14],
        [-0.05, 0.42, 0.1],
        [0.4, -0.38, 0.08],
        [-0.5, 0.25, 0.07],
        [0.05, -0.55, 0.06],
      ].map(([dx, dy, rr], i) => (
        <circle key={i} cx={x + dx * r} cy={y + dy * r} r={rr * r} fill="rgba(80,80,76,0.35)" stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
      ))}
    </g>
  );
};

// cielo estrellado fijo
export const Estrellas: React.FC<{ n?: number; o?: number }> = ({ n = 160, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: n }, (_, i) => (
      <circle key={i} cx={random(`ex${i}`) * 1080} cy={random(`ey${i}`) * 1920} r={0.8 + random(`er${i}`) * 2.2} fill="#fff" opacity={0.35 + random(`eo${i}`) * 0.65} />
    ))}
  </g>
);

// bandada de pájaros que aletean
export const Pajaros: React.FC<{ x: number; y: number; f: number; n?: number; o?: number }> = ({ x, y, f, n = 7, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const px = x + (random(`px${i}`) - 0.5) * 360 + f * (1.4 + random(`pv${i}`));
        const py = y + (random(`py${i}`) - 0.5) * 220 + Math.sin(f / 9 + i) * 8;
        const a = 10 + 9 * Math.sin(f / 3 + i * 1.7);
        return <path key={i} d={`M ${px - 20} ${py - a} Q ${px - 9} ${py - 4} ${px} ${py} Q ${px + 9} ${py - 4} ${px + 20} ${py - a}`} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />;
      })}
    </g>
  );

// trozo de chatarra (restos de un cohete)
export const Resto: React.FC<{ x: number; y: number; s: number; giro: number }> = ({ x, y, s, giro }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`} style={{ filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.7))" }}>
      <path d="M -16 -6 L -4 -14 L 14 -9 L 18 4 L 4 12 L -12 8 Z" fill="#b0bec5" stroke="#37474f" strokeWidth={3} />
      <path d="M -4 -14 L 2 0 L 18 4" fill="none" stroke="#546e7a" strokeWidth={2} />
    </g>
  );

// explosión: bola de fuego que crece y se apaga, con humo
export const Explosion: React.FC<{ x: number; y: number; f: number; inicio: number; s?: number }> = ({ x, y, f, inicio, s = 1 }) => {
  const t = (f - inicio) / 20;
  if (t < 0 || t > 4) return null;
  const fuego = t < 1 ? 1 : Math.max(0, 1 - (t - 1) / 1.2);
  const humo = Math.min(1, t) * Math.max(0, 1 - (t - 2) / 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-40 * t} r={50 + 50 * t} fill="rgba(55,55,55,0.45)" opacity={humo} />
      <g opacity={fuego}>
        <circle r={30 + 110 * Math.min(1, t)} fill="rgba(255,87,34,0.4)" />
        <circle r={16 + 70 * Math.min(1, t)} fill="rgba(255,193,7,0.8)" />
        <circle r={8 + 30 * Math.min(1, t)} fill="#fff8e1" />
      </g>
    </g>
  );
};

// barra de comparación horizontal con su cifra
export const Barra: React.FC<{ y: number; t: number; ancho: number; color: string; etiqueta: string; valor: string }> = ({ y, t, ancho, color, etiqueta, valor }) =>
  t <= 0 ? null : (
    <g opacity={Math.min(1, t * 3)}>
      <text x={110} y={y - 18} fill="#fff" fontFamily={SANS} fontWeight={800} fontSize={42} style={{ paintOrder: "stroke" }} stroke="#000" strokeWidth={6}>
        {etiqueta}
      </text>
      <rect x={110} y={y} width={860} height={64} rx={14} fill="rgba(0,0,0,0.45)" />
      <rect x={110} y={y} width={Math.max(14, ancho * t)} height={64} rx={14} fill={color} stroke="#fff" strokeWidth={3} />
      <text x={970} y={y - 18} textAnchor="end" fill="#ffd54f" fontFamily={SANS} fontWeight={900} fontSize={48} style={{ paintOrder: "stroke" }} stroke="#000" strokeWidth={6}>
        {valor}
      </text>
    </g>
  );

// destello blanco en un corte fuerte
export const Destello: React.FC<{ f: number; en: number }> = ({ f, en }) => {
  const t = (f - en) / 8;
  if (t < 0 || t > 1) return null;
  return <rect x={0} y={0} width={1080} height={1920} fill="#fff" opacity={0.75 * (1 - t)} />;
};
