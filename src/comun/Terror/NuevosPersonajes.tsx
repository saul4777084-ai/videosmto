import React from "react";
import { ManoRealista } from "./ManoRealista";

// Personajes nuevos para historias de terror: encapuchado, lobo y niña fantasma.
// Todos con los pies en (x, y) y ~640 unidades de alto a escala 1 (el lobo, ~420 de alto y 760 de largo).

// ------------------------------------------------------------------ el encapuchado
// capa larga que ondea con el viento, capucha con oscuridad dentro y dos ojos rojos; lleva un farol
export const Encapuchado: React.FC<{ x: number; y: number; escala?: number; f: number; ojos?: number; farol?: boolean; id?: string }> = ({ x, y, escala = 1, f, ojos = 1, farol = true, id = "enc" }) => {
  const ola = (k: number) => Math.sin(f / 7 + k) * 14;
  const bajo = Array.from({ length: 9 }, (_, i) => {
    const xx = -150 + i * 37.5;
    return `L${xx + ola(i) * 0.6} ${-6 + (i % 2 ? 26 : 0) + ola(i * 1.7) * 0.5}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <defs>
        <linearGradient id={`${id}Capa`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#050506" />
          <stop offset="0.45" stopColor="#24242c" />
          <stop offset="0.7" stopColor="#15151a" />
          <stop offset="1" stopColor="#040405" />
        </linearGradient>
        <radialGradient id={`${id}Ojo`}>
          <stop offset="0" stopColor="#ffd2c2" />
          <stop offset="0.35" stopColor="#ff2a1a" />
          <stop offset="1" stopColor="#ff2a1a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Farol`}>
          <stop offset="0" stopColor="#ffe2a0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff9a3a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="0" cy="0" rx="150" ry="20" fill="#000" opacity="0.5" />
      {/* capa */}
      <path d={`M-60 -560 C-110 -470 -140 -280 -150 -6 ${bajo} L150 -6 C140 -280 110 -470 60 -560 Z`} fill={`url(#${id}Capa)`} />
      {[-70, -20, 30, 80].map((px, i) => (
        <path key={i} d={`M${px * 0.4} -520 C${px * 0.8} -380 ${px + ola(i) * 0.3} -200 ${px * 1.3 + ola(i)} -10`} stroke="#000" strokeOpacity="0.5" strokeWidth="8" fill="none" />
      ))}
      {[-40, 50].map((px, i) => (
        <path key={`b${i}`} d={`M${px * 0.4} -500 C${px * 0.8} -360 ${px + ola(i + 3) * 0.3} -200 ${px * 1.3 + ola(i + 3)} -20`} stroke="#3a3a46" strokeOpacity="0.35" strokeWidth="4" fill="none" />
      ))}
      {/* capucha */}
      <path d="M-78 -560 C-96 -640 -60 -710 0 -716 C60 -710 96 -640 78 -560 C60 -540 -60 -540 -78 -560 Z" fill={`url(#${id}Capa)`} />
      <ellipse cx="0" cy="-600" rx="46" ry="56" fill="#000" />
      {ojos > 0 &&
        [-16, 16].map((ex) => (
          <g key={ex} opacity={ojos * (0.85 + 0.15 * Math.sin(f / 4))}>
            <circle cx={ex} cy="-605" r="16" fill={`url(#${id}Ojo)`} />
            <circle cx={ex} cy="-605" r="3.5" fill="#fff2ea" />
          </g>
        ))}
      {/* mano huesuda con farol */}
      {farol && (
        <g>
          <circle cx="150" cy="-260" r="170" fill={`url(#${id}Farol)`} opacity={0.5 + 0.1 * Math.sin(f / 3)} />
          <path d="M60 -430 C110 -400 130 -340 140 -300" stroke={`url(#${id}Capa)`} strokeWidth="44" strokeLinecap="round" fill="none" />
          <line x1="150" y1="-300" x2="150" y2="-262" stroke="#2a2a2a" strokeWidth="4" />
          <rect x="122" y="-262" width="56" height="74" rx="8" fill="#1a1612" stroke="#4a3a20" strokeWidth="5" />
          <rect x="130" y="-252" width="40" height="54" fill="#ffc76a" opacity={0.85 + 0.15 * Math.sin(f / 2.3)} />
          <ManoRealista id={`${id}M`} x={150} y={-290} escala={0.22} giro={180} pose="agarrar" tono="palida" sombra={false} f={f} />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ el lobo (de lado, andando)
// paso: fase del ciclo de andar (0..1, cíclico); ojos amarillos; vaho al respirar
export const Lobo: React.FC<{ x: number; y: number; escala?: number; paso: number; f: number; gruñe?: number; id?: string }> = ({ x, y, escala = 1, paso, f, gruñe = 0, id = "lobo" }) => {
  const p = paso * Math.PI * 2;
  const pata = (bx: number, fase: number, delante: boolean) => {
    const a = Math.sin(p + fase);
    const alza = Math.max(0, Math.cos(p + fase)) * 26;
    const muslo = a * 22;
    return (
      <g transform={`translate(${bx} -230) rotate(${muslo})`}>
        <path d={`M-44 -20 C-48 40 -30 100 -16 ${150} L14 ${150} C26 100 44 40 40 -20 Z`} fill={delante ? `url(#${id}Pelo)` : "#2e2e30"} />
        <path d="M-30 10 C-26 60 -18 100 -10 140" stroke="#000" strokeOpacity="0.2" strokeWidth="6" fill="none" />
        <circle cx="0" cy="150" r="16" fill={delante ? "#5a5a60" : "#2a2a2c"} />
        <g transform={`translate(0 150) rotate(${-muslo * 1.4 + (delante ? -6 : 10)})`}>
          <path d={`M-14 0 L-10 ${70 - alza} L16 ${70 - alza} L16 0 Z`} fill={delante ? "#4a4a4e" : "#262628"} />
          <path d={`M-16 ${64 - alza} C-16 ${84 - alza} 40 ${88 - alza} 44 ${76 - alza} C40 ${66 - alza} 20 ${62 - alza} -16 ${64 - alza} Z`} fill={delante ? "#2a2a2c" : "#1a1a1c"} />
        </g>
      </g>
    );
  };
  const bob = Math.abs(Math.sin(p)) * 6;
  const vaho = (f % 60) / 60;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <defs>
        <linearGradient id={`${id}Pelo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a8a90" />
          <stop offset="0.5" stopColor="#5a5a60" />
          <stop offset="1" stopColor="#3a3a3e" />
        </linearGradient>
        <radialGradient id={`${id}Ojo`}>
          <stop offset="0" stopColor="#fff4b0" />
          <stop offset="0.5" stopColor="#ffc21a" />
          <stop offset="1" stopColor="#ffc21a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="0" cy="4" rx="360" ry="22" fill="#000" opacity="0.45" />
      {/* patas del lado lejano */}
      {pata(-210, Math.PI, false)}
      {pata(190, 0, false)}
      <g transform={`translate(0 ${-bob})`}>
        {/* cola */}
        <path d={`M-280 -300 C-360 -300 -400 ${-240 + Math.sin(f / 9) * 14} -410 ${-170 + Math.sin(f / 9) * 20} C-380 -210 -330 -250 -280 -260 Z`} fill={`url(#${id}Pelo)`} />
        {/* cuerpo con pelaje */}
        <path d="M-300 -310 C-290 -380 -120 -400 60 -390 C200 -385 270 -360 300 -320 C300 -260 270 -220 220 -210 L-240 -210 C-290 -220 -310 -260 -300 -310 Z" fill={`url(#${id}Pelo)`} />
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} d={`M${-270 + i * 24} ${-380 + (i % 3) * 6} l14 ${30 + (i % 4) * 6}`} stroke="#3a3a3e" strokeWidth="3" opacity="0.6" />
        ))}
        <path d="M-260 -230 C-100 -200 100 -200 220 -225" stroke="#bdbdc2" strokeWidth="10" opacity="0.35" fill="none" />
        {/* cuello y cabeza */}
        <path d="M200 -380 C260 -420 310 -440 350 -430 L390 -340 C350 -300 290 -270 240 -260 Z" fill={`url(#${id}Pelo)`} />
        <g transform={`translate(360 -430) rotate(${Math.sin(f / 14) * 3})`}>
          <path d="M-30 -10 C-10 -60 60 -70 100 -40 L170 -10 C180 0 178 16 168 22 L90 40 C40 50 -10 40 -30 10 Z" fill={`url(#${id}Pelo)`} />
          <path d="M-10 -40 L4 -100 L30 -50 Z M30 -52 L52 -104 L70 -50 Z" fill="#5a5a60" />
          <path d="M0 -50 L8 -88 L22 -54 Z" fill="#2a2a2c" />
          <ellipse cx="170" cy="4" rx="10" ry="8" fill="#141414" />
          <circle cx="62" cy="-22" r="14" fill={`url(#${id}Ojo)`} />
          <circle cx="62" cy="-22" r="3" fill="#1a1400" />
          {gruñe > 0 && (
            <g>
              <path d={`M100 26 L168 18 L164 ${30 + gruñe * 14} L104 ${40 + gruñe * 10} Z`} fill="#3a0e0a" />
              {[110, 125, 140, 155].map((tx) => (
                <path key={tx} d={`M${tx} ${22 - (tx - 100) * 0.1} l4 ${10 * gruñe} l4 ${-10 * gruñe}`} fill="#f2ead8" />
              ))}
            </g>
          )}
          {/* vaho de la respiración */}
          <ellipse cx={190 + vaho * 70} cy={10 - vaho * 30} rx={14 + vaho * 40} ry={10 + vaho * 24} fill="#e9eef6" opacity={0.35 * (1 - vaho)} style={{ filter: "blur(6px)" }} />
        </g>
      </g>
      {/* patas del lado cercano */}
      {pata(-180, 0, true)}
      {pata(220, Math.PI, true)}
    </g>
  );
};

// ------------------------------------------------------------------ niña fantasma con osito
export const NinaFantasma: React.FC<{ x: number; y: number; escala?: number; f: number; ladea?: number; ojos?: number; id?: string }> = ({ x, y, escala = 1, f, ladea = 0, ojos = 0, id = "nina" }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <defs>
      <linearGradient id={`${id}Vest`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#9d9c94" />
        <stop offset="0.45" stopColor="#ecebe4" />
        <stop offset="1" stopColor="#8e8d86" />
      </linearGradient>
      <radialGradient id={`${id}Cara`} cx="0.45" cy="0.4" r="0.7">
        <stop offset="0" stopColor="#e3e6e0" />
        <stop offset="0.6" stopColor="#bcc2ba" />
        <stop offset="1" stopColor="#7a8079" />
      </radialGradient>
      <radialGradient id={`${id}Osito`} cx="0.4" cy="0.35" r="0.7">
        <stop offset="0" stopColor="#a87a4a" />
        <stop offset="1" stopColor="#5a3a1e" />
      </radialGradient>
    </defs>
    <ellipse cx="0" cy="0" rx="70" ry="11" fill="#000" opacity="0.4" />
    <path d="M-18 -70 L-16 -6 L-4 -6 L-4 -70 Z M4 -70 L4 -6 L16 -6 L18 -70 Z" fill="#a9afa7" />
    {/* camisón con volantes */}
    <path d="M-40 -330 C-56 -260 -66 -160 -74 -64 L74 -64 C66 -160 56 -260 40 -330 C20 -340 -20 -340 -40 -330 Z" fill={`url(#${id}Vest)`} />
    <path d="M-74 -64 Q-56 -50 -37 -64 Q-18 -50 0 -64 Q18 -50 37 -64 Q56 -50 74 -64" stroke="#8e8d86" strokeWidth="4" fill="none" />
    {/* brazos abrazando el osito */}
    <g transform="translate(0 -230)">
      <circle cx="0" cy="0" r="38" fill={`url(#${id}Osito)`} />
      <circle cx="-26" cy="-28" r="13" fill="#6a4a2a" />
      <circle cx="26" cy="-28" r="13" fill="#6a4a2a" />
      <circle cx="-12" cy="-6" r="4" fill="#111" />
      <circle cx="12" cy="-6" r="4" fill="#111" />
      <ellipse cx="0" cy="8" rx="10" ry="7" fill="#c9a47a" />
      <ellipse cx="0" cy="48" rx="34" ry="30" fill={`url(#${id}Osito)`} />
      <path d="M-46 -40 C-60 0 -40 40 -10 44 M46 -40 C60 0 40 40 10 44" stroke="#c4c9c1" strokeWidth="16" strokeLinecap="round" fill="none" />
    </g>
    {/* cabeza ladeada con pelo negro largo */}
    <g transform={`translate(0 -380) rotate(${ladea + Math.sin(f / 30) * 2})`}>
      <path d="M-44 -10 C-50 -64 50 -64 44 -10 L50 120 L30 90 L14 130 L-10 92 L-30 128 L-50 96 Z" fill="#08090b" />
      <ellipse cx="0" cy="0" rx="34" ry="40" fill={`url(#${id}Cara)`} />
      {[-12, 12].map((ex) => (
        <g key={ex}>
          <ellipse cx={ex} cy="-2" rx="8" ry="7" fill="#151816" />
          <circle cx={ex} cy="-2" r="2" fill="#e9ece6" opacity={0.4 + ojos * 0.6} />
        </g>
      ))}
      <ellipse cx="0" cy="22" rx="5" ry="3" fill="#2a1a1a" />
      <path d="M-38 -10 C-30 -44 30 -44 38 -10 C26 -26 10 -30 2 -28 L0 4 L-2 -28 C-10 -30 -26 -26 -38 -10 Z" fill="#08090b" />
    </g>
  </g>
);
