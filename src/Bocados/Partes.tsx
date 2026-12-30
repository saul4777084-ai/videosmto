// Piezas comunes de los personajes (ojos, sudor, dientes, traje, boca de frente).
import React from "react";
import { TINTA } from "./Tinta";

export const L = { stroke: TINTA, strokeWidth: 13, strokeLinejoin: "round", strokeLinecap: "round" } as const;
export const l = { stroke: TINTA, strokeWidth: 8, strokeLinejoin: "round", strokeLinecap: "round", fill: "none" } as const;

export type Animo = "normal" | "goloso" | "esfuerzo" | "dolor" | "feliz";
export type Pose = { abre: number; animo: Animo; dolor: number; rotos: boolean; grietas: number; f: number; muelas?: boolean; sinDientes?: boolean };

// ---------- ojo ----------
export const Ojo: React.FC<{ x: number; y: number; r: number; iris: string; pose: Pose; parpado?: string; semilla?: number }> = ({ x, y, r, iris, pose, parpado = "#0000", semilla = 0 }) => {
  const { animo, dolor, f } = pose;
  const parpadea = (f + semilla * 17) % 78 < 4;
  if (animo === "dolor") return <path d={`M${x - r * 0.7} ${y - r * 0.6} L${x + r * 0.6} ${y} L${x - r * 0.7} ${y + r * 0.6}`} {...l} strokeWidth={15} />;
  if (animo === "feliz" || parpadea) return <path d={`M${x - r * 0.8} ${y + r * 0.2} Q${x} ${y - r * 0.9} ${x + r * 0.8} ${y + r * 0.2}`} {...l} strokeWidth={14} />;
  const tiembla = animo === "esfuerzo" ? Math.sin(f * 2.7) * 4 * dolor : 0;
  const pr = r * (animo === "goloso" ? 0.62 : animo === "esfuerzo" ? 0.5 - dolor * 0.24 : 0.5);
  const px = x + r * 0.26 + tiembla;
  const py = y + r * (animo === "goloso" ? 0.18 : 0.1);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff" {...L} />
      {animo === "esfuerzo" && dolor > 0.35 && (
        <g stroke="#ff4d5e" strokeWidth={5} fill="none" strokeLinecap="round" opacity={Math.min(1, (dolor - 0.35) * 3)}>
          {[0.5, 1.6, 2.8, 3.9, 5.2].map((a) => <path key={a} d={`M${x + Math.cos(a) * r * 0.9} ${y + Math.sin(a) * r * 0.9} l${-Math.cos(a) * r * 0.2 + 5} ${-Math.sin(a) * r * 0.2} l${-Math.cos(a) * r * 0.2 - 5} ${-Math.sin(a) * r * 0.2 + 4}`} />)}
        </g>
      )}
      <circle cx={px} cy={py} r={pr} fill={iris} stroke={TINTA} strokeWidth={6} />
      <circle cx={px + 2} cy={py} r={pr * 0.55} fill={TINTA} />
      <circle cx={px - pr * 0.3} cy={py - pr * 0.4} r={pr * 0.3} fill="#fff" />
      {animo === "esfuerzo" && <path d={`M${x - r} ${y - r * 0.15} Q${x} ${y - r * 1.5} ${x + r} ${y - r * 0.15 + r * 0.2 * dolor} Z`} fill={parpado} {...L} strokeWidth={9} />}
    </g>
  );
};

export const Sudor: React.FC<{ x: number; y: number; pose: Pose }> = ({ x, y, pose }) => {
  if (!(pose.animo === "esfuerzo" || (pose.muelas && pose.animo === "dolor")) || pose.dolor < 0.2) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const t = ((pose.f + i * 9) % 26) / 26;
        return <path key={i} transform={`translate(${x - i * 46 - t * 34} ${y - i * 26 + t * 110 - 40}) rotate(18) scale(${0.8 + 0.3 * pose.dolor})`} d="M0 -26 Q22 6 0 18 Q-22 6 0 -26 Z" fill="#6fe3ff" stroke={TINTA} strokeWidth={6} opacity={1 - t * t} />;
      })}
    </>
  );
};

// ---------- dientes ----------
export type Diente = [number, number, number, ("p" | "oro" | "miel")?]; // x, ancho, alto y tipo (colmillo, de oro, de castor)
export const Dientes: React.FC<{ lista: Diente[]; arriba: boolean; punta: boolean; color?: string; pose: Pose; y: number }> = ({ lista, arriba, punta: picos, color: base = "#fff", pose, y }) => (
  <>
    {lista.map(([x, w, h, tipo], i) => {
      const punta = picos || tipo === "p";
      const color = tipo === "oro" ? "#ffd23f" : tipo === "miel" ? "#ffe9b0" : base;
      const s = arriba ? 1 : -1;
      const roto = pose.rotos && i >= lista.length - (arriba ? 2 : 1);
      const delante = i >= lista.length - 3;
      if (roto) return <path key={i} d={`M${x} ${y - 4 * s} V${y + h * 0.34 * s} l${w * 0.25} ${-h * 0.18 * s} l${w * 0.22} ${h * 0.24 * s} l${w * 0.25} ${-h * 0.24 * s} L${x + w} ${y + h * 0.2 * s} V${y - 4 * s} Z`} fill={color} {...L} strokeWidth={7} />;
      if (pose.muelas && !punta && i < lista.length - 2)
        return (
          <g key={i}>
            <path d={`M${x} ${y - 6 * s} V${y + (h - 16) * s} q${w * 0.05} ${20 * s} ${w * 0.27} ${16 * s} q${w * 0.18} ${-13 * s} ${w * 0.36} 0 q${w * 0.22} ${4 * s} ${w * 0.27} ${-16 * s} L${x + w} ${y - 6 * s} Z`} fill={color} {...L} strokeWidth={8} />
            <path d={`M${x + w * 0.5} ${y + (h - 16) * s} v${-13 * s}`} {...l} strokeWidth={5} />
            <path d={`M${x + w * 0.24} ${y + 14 * s} v${(h - 38) * s}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          </g>
        );
      const d = punta ? `M${x} ${y - 5 * s} L${x + w * 0.62} ${y + h * s} L${x + w} ${y - 5 * s} Z` : `M${x} ${y - 5 * s} V${y + (h - 13) * s} q0 ${13 * s} 13 ${13 * s} h${w - 26} q13 0 13 ${-13 * s} V${y - 5 * s} Z`;
      return (
        <g key={i}>
          <path d={d} fill={color} {...L} strokeWidth={8} />
          {delante && pose.grietas > 0.15 && <path d={`M${x + w * 0.5} ${y} l${-w * 0.16} ${h * 0.28 * s} l${w * 0.24} ${h * 0.2 * s}${pose.grietas > 0.6 ? ` l${-w * 0.2} ${h * 0.26 * s}` : ""}`} {...l} strokeWidth={5} />}
        </g>
      );
    })}
  </>
);

export const fila = (x0: number, n: number, w: number, h: number, hueco = 0, crece = 0): Diente[] => Array.from({ length: n }, (_, i) => [x0 + i * (w + hueco), w, h + i * crece]);

// ---------- personajes ----------
// Bisagra en (360, 600). La línea de los labios es y = 600; miran a la derecha.
export type Ficha = {
  morro: number; // x de la punta de los labios
  piel: string;
  boca: string;
  Cuerpo: React.FC<{ pose: Pose }>;
  Arriba: React.FC<{ pose: Pose }>;
  Abajo: React.FC<{ pose: Pose }>;
  sup: Diente[];
  inf: Diente[];
  punta: boolean;
  colorDiente?: string;
  sudor: [number, number];
  encia?: string;
};

export const Traje: React.FC<{ color: string; sombra: string; aro: string; parche: React.ReactNode }> = ({ color, sombra, aro, parche }) => (
  <g>
    <path d="M-260 1300 Q-230 960 60 900 H470 Q640 940 690 1300 Z" fill={color} {...L} />
    <path d="M430 910 Q600 960 640 1300 H500 Q500 1040 380 920 Z" fill={sombra} />
    <path d="M-60 960 Q-120 1100 -110 1300 M520 985 Q560 1120 556 1300" {...l} />
    <ellipse cx={270} cy={890} rx={236} ry={52} fill={aro} {...L} />
    <ellipse cx={270} cy={874} rx={190} ry={34} fill={TINTA} />
    <g transform="translate(330 1040)">{parche}</g>
  </g>
);

// boca de frente con muelas arriba y abajo
export const BocaMuelas: React.FC<{ come: number; f: number; fondo?: string; borde?: string; anillos?: string[] }> = ({ come, f, fondo = "#2a0f5e", borde = "#ff3f9e", anillos = ["#7b3ff2", "#ff3f9e", "#ffe06b"] }) => {
  const W = 118 + come * 14;
  const H = 52 + come * 84;
  const forma = `M${-W} ${-H * 0.62} Q0 ${-H * 1.12} ${W} ${-H * 0.62} Q${W * 1.16} 0 ${W * 0.9} ${H * 0.66} Q0 ${H * 1.22} ${-W * 0.9} ${H * 0.66} Q${-W * 1.16} 0 ${-W} ${-H * 0.62} Z`;
  return (
    <g transform="translate(40 62)">
      <clipPath id="bocaHoyo"><path d={forma} /></clipPath>
      <path d={forma} fill="none" stroke={TINTA} strokeWidth={40} strokeLinejoin="round" />
      <path d={forma} fill={fondo} stroke={borde} strokeWidth={26} strokeLinejoin="round" />
      <g clipPath="url(#bocaHoyo)">
        {[0.8, 0.5, 0.22].map((q, i) => <ellipse key={q} rx={W * q} ry={H * q} fill="none" stroke={anillos[i]} strokeWidth={8} strokeDasharray="60 26" strokeDashoffset={-f * (6 + i * 5)} />)}
        {[1, -1].map((s) => (
          <g key={s}>
            {[-2, -1, 0, 1, 2].map((i) => {
              const w = W * 0.42;
              const x = (i - 0.5) * w;
              const y0 = -s * (H * 0.99 - Math.abs(i) * H * 0.07);
              const h = 50 + (1 - Math.abs(i) / 3) * 6;
              return <path key={i} d={`M${x + 1} ${y0 - 30 * s} V${y0 + (h - 14) * s} q2 ${18 * s} ${w * 0.27} ${14 * s} q${w * 0.18} ${-11 * s} ${w * 0.38} 0 q${w * 0.26} ${4 * s} ${w * 0.3} ${-14 * s} V${y0 - 30 * s} Z`} fill="#fff" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" />;
            })}
          </g>
        ))}
      </g>
      <path d={forma} fill="none" stroke={TINTA} strokeWidth={7} />
    </g>
  );
};

// ---------- piezas de los episodios 4 a 6 ----------
export type Bola = [number, number, number];
// unión de círculos con un solo contorno (pelo, lana, humo, llamas)
export const Nube: React.FC<{ b: Bola[]; color: string; borde?: number }> = ({ b, color, borde = 13 }) => (
  <g>
    {b.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={color} stroke={TINTA} strokeWidth={borde} />)}
    {b.map(([x, y, r], i) => <circle key={`f${i}`} cx={x} cy={y} r={r - borde * 0.4} fill={color} />)}
  </g>
);
export const Ceja: React.FC<{ pose: Pose; enfado: string; normal: string; color: string; w?: number; borde?: boolean }> = ({ pose, enfado, normal, color, w = 24, borde }) => {
  const d = pose.animo === "esfuerzo" ? enfado : normal;
  return <>{borde && <path d={d} stroke={TINTA} strokeWidth={w + 23} strokeLinecap="round" fill="none" />}<path d={d} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" /></>;
};
export const TORSO = "M-260 1300 Q-230 960 60 900 H470 Q640 940 690 1300 Z";
export const Torso: React.FC<{ color: string; sombra: string; cuello?: string }> = ({ color, sombra, cuello }) => (
  <>
    <path d={TORSO} fill={color} {...L} /><path d="M430 915 Q600 960 640 1300 H500 Q500 1040 380 925 Z" fill={sombra} />
    {cuello && <path d="M160 640 H420 V884 Q290 930 160 884 Z" fill={cuello} {...L} />}
  </>
);
// ojos de los campeones que comen de frente
export const OjosFrente: React.FC<{ f: number; feliz: boolean; mira: number; iris: string; y: number }> = ({ f, feliz, mira, iris, y }) => (
  <g transform={`translate(0 ${y})`}>
    {[[-26, 1], [102, 1.08]].map(([x, s]) =>
      feliz ? <path key={x} d={`M${x - 42} 14 Q${x} -50 ${x + 42} 14`} {...l} strokeWidth={17} /> : f % 83 < 4 ? <path key={x} d={`M${x - 38} 0 H${x + 38}`} {...l} strokeWidth={15} /> : (
        <g key={x}><circle cx={x} r={48 * s} fill="#fff" stroke={TINTA} strokeWidth={11} /><circle cx={x + 15 * mira} cy={6} r={25 * s} fill={iris} /><circle cx={x + 17 * mira} cy={6} r={14 * s} fill={TINTA} /><circle cx={x + 8 * mira} cy={-8} r={7} fill="#fff" /></g>
      ),
    )}
  </g>
);
