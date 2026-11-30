import React from "react";
import { ManoRealista } from "./ManoRealista";

// El conserje (el protagonista de "Planta 13"): jersey azul marino sobre camisa blanca, pantalón gris,
// pelo castaño corto y barba de un día. Pies en (x, y); mide ~640 unidades a escala 1, como la Mujer.
// cabeza: inclinación (grados); mira: -1 abajo … 1 arriba; susto: 0..1 abre los ojos y la boca.
type Props = { x: number; y: number; escala?: number; cabeza?: number; mira?: number; susto?: number; f?: number; id?: string };

export const Conserje: React.FC<Props> = ({ x, y, escala = 1, cabeza = 0, mira = 0, susto = 0, f = 0, id = "c" }) => {
  const respira = Math.sin(f / 18) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <defs>
        <linearGradient id={`${id}Jersey`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#141a26" />
          <stop offset="0.4" stopColor="#33405a" />
          <stop offset="0.7" stopColor="#2b3650" />
          <stop offset="1" stopColor="#111621" />
        </linearGradient>
        <linearGradient id={`${id}Pantalon`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1f2124" />
          <stop offset="0.5" stopColor="#45484d" />
          <stop offset="1" stopColor="#1c1e21" />
        </linearGradient>
        <radialGradient id={`${id}Cara`} cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#efc4a2" />
          <stop offset="0.6" stopColor="#cf9b78" />
          <stop offset="1" stopColor="#8f5f43" />
        </radialGradient>
      </defs>
      <ellipse cx="0" cy="0" rx="100" ry="15" fill="#000" opacity="0.45" />
      {/* piernas y zapatos */}
      <path d="M-50 -300 L-46 -12 L-8 -12 L-4 -300 Z" fill={`url(#${id}Pantalon)`} />
      <path d="M4 -300 L8 -12 L46 -12 L50 -300 Z" fill={`url(#${id}Pantalon)`} />
      <path d="M-60 0 Q-60 -18 -44 -20 L-6 -20 L-6 0 Z M6 0 L6 -20 L44 -20 Q60 -18 60 0 Z" fill="#0b0b0c" />
      <path d="M-58 -4 L-8 -4 M8 -4 L58 -4" stroke="#fff" strokeOpacity="0.12" strokeWidth="3" />
      {/* jersey */}
      <path d={`M-78 ${-500 + respira} C-96 -420 -92 -320 -84 -284 L84 -284 C92 -320 96 -420 78 ${-500 + respira} C46 -520 -46 -520 -78 ${-500 + respira} Z`} fill={`url(#${id}Jersey)`} />
      <path d="M-84 -300 L84 -300 L84 -282 L-84 -282 Z" fill="#000" opacity="0.3" />
      {[-40, 0, 40].map((px, i) => (
        <path key={i} d={`M${px * 0.8} -480 C${px} -420 ${px * 1.1} -360 ${px * 1.05} -300`} stroke="#000" strokeOpacity="0.15" strokeWidth="4" fill="none" />
      ))}
      {/* cuello de la camisa en pico */}
      <path d="M-30 -512 L0 -462 L30 -512 L18 -516 L0 -484 L-18 -516 Z" fill="#e9ecef" />
      {/* placa con el nombre */}
      <rect x="28" y="-450" width="36" height="14" rx="2" fill="#c9ccd1" />
      {/* brazos y manos */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 76} -498 C${s * 104} -470 ${s * 110} -390 ${s * 106} -310 L${s * 102} -262 L${s * 74} -262 L${s * 76} -310 C${s * 80} -390 ${s * 76} -450 ${s * 60} -482 Z`} fill={`url(#${id}Jersey)`} />
          <ManoRealista id={`${id}M${s > 0 ? "D" : "I"}`} x={s * 88} y={-262} escala={0.26} giro={180} espejo={s < 0} pose="relajada" sombra={false} f={f} temblor={susto * 2} />
        </g>
      ))}
      {/* cuello y cabeza */}
      <path d="M-16 -540 L16 -540 L18 -506 L-18 -506 Z" fill="#b98262" />
      <g transform={`translate(0 -578) rotate(${cabeza})`}>
        <ellipse cx="-44" cy="4" rx="8" ry="14" fill="#c48d6b" />
        <ellipse cx="44" cy="4" rx="8" ry="14" fill="#c48d6b" />
        <ellipse cx="0" cy="0" rx="44" ry="54" fill={`url(#${id}Cara)`} />
        {/* barba de un día */}
        <path d="M-38 14 C-34 50 -16 60 0 60 C16 60 34 50 38 14 C26 34 -26 34 -38 14 Z" fill="#3b2a20" opacity="0.18" />
        {/* pelo corto castaño */}
        <path d="M-46 -6 C-50 -50 -24 -66 0 -64 C26 -66 52 -48 46 -6 C40 -30 28 -40 6 -42 C-12 -42 -34 -36 -46 -6 Z" fill="#3a2618" />
        <path d="M-30 -50 C-10 -60 14 -60 34 -48" stroke="#5a3d28" strokeWidth="3" fill="none" opacity="0.6" />
        {/* cejas, ojos y boca */}
        <g transform={`translate(0 ${-mira * 4})`}>
          <path d={`M-28 ${-16 - susto * 6} Q-16 ${-22 - susto * 6} -6 ${-17 - susto * 4}`} stroke="#3a2618" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <path d={`M28 ${-16 - susto * 6} Q16 ${-22 - susto * 6} 6 ${-17 - susto * 4}`} stroke="#3a2618" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          {[-16, 16].map((ex) => (
            <g key={ex}>
              <ellipse cx={ex} cy="-3" rx={7 + susto * 1.5} ry={4.5 + susto * 2.5} fill="#f1ece4" />
              <circle cx={ex} cy={-3 - mira * 1.5} r="3.2" fill="#2a1d14" />
            </g>
          ))}
          <path d="M-24 6 Q-16 10 -8 6 M24 6 Q16 10 8 6" stroke="#000" strokeOpacity="0.15" strokeWidth="2.5" fill="none" />
          <path d="M-2 0 L-5 16 L4 17" stroke="#000" strokeOpacity="0.22" strokeWidth="2.5" fill="none" />
          <ellipse cx="0" cy="32" rx={9 + susto * 2} ry={2 + susto * 6} fill="#5a2f24" />
        </g>
      </g>
    </g>
  );
};
