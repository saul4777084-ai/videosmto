import React from "react";
import { ManoRealista } from "./ManoRealista";

// La mujer del ascensor: camisón blanco sucio, pelo negro larguísimo, piel gris, descalza.
// Pies en (x, y); mide ~640 unidades a escala 1.
// giro: 0 = de espaldas, 0.5 = de perfil, 1 = de frente (continuo: la cara "entra" en la cabeza al girar).
// ojos: 0..1 brillo de las pupilas; cabeza: inclinación en grados; mira: -1..1 hacia dónde inclina la cara (arriba = 1).
type Props = { x: number; y: number; escala?: number; giro?: number; ojos?: number; cabeza?: number; mira?: number; f?: number; id?: string };

const PIEL = "#b9beb6";
const PELO = "#07080a";

export const Mujer: React.FC<Props> = ({ x, y, escala = 1, giro = 0, ojos = 0, cabeza = 0, mira = 0, f = 0, id = "m" }) => {
  const g = Math.max(0, Math.min(1, giro));
  const espalda = g < 0.5;
  const sway = Math.sin(f / 23) * 2; // el pelo se mece apenas
  const dx = (1 - g) * 95; // la cara se desplaza fuera de la cabeza cuando está de espaldas
  const lado = g < 1 ? 1 : 0;
  // pelo largo de detrás: tapa la espalda hasta la cintura
  const peloLargo = (
    <path
      d={`M-52 -600 C-78 -560 -84 -470 -86 -380 C-88 -330 -80 -290 -70 -262 L-40 -300 L-22 -258 L0 -296 L22 -256 L42 -298 L70 -262 C82 -292 90 -340 88 -390 C86 -480 80 -560 52 -600 Z`}
      fill={PELO}
      transform={`translate(${sway} 0)`}
    />
  );
  const mechones = (
    <g transform={`translate(${sway} 0)`} fill="none" strokeLinecap="round">
      {Array.from({ length: 16 }, (_, i) => {
        const x0 = -70 + i * 9.3;
        return <path key={i} d={`M${x0 * 0.6} -600 C${x0 * 1.05} -520 ${x0 * 1.15} -400 ${x0 * 1.1 + Math.sin(i) * 6} ${-270 - (i % 3) * 12}`} stroke={i % 4 === 0 ? "#3a414b" : "#15181c"} strokeOpacity={i % 4 === 0 ? 0.55 : 0.8} strokeWidth={i % 4 === 0 ? 1.6 : 2.4} />;
      })}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <defs>
        <linearGradient id={`${id}Vestido`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9c9a90" />
          <stop offset="0.35" stopColor="#dedbd0" />
          <stop offset="0.7" stopColor="#cfccc0" />
          <stop offset="1" stopColor="#8a887f" />
        </linearGradient>
        <linearGradient id={`${id}Sucio`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b3a33" stopOpacity="0" />
          <stop offset="1" stopColor="#3b3a33" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={`${id}Halo`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}Brazo`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7e857d" />
          <stop offset="0.45" stopColor="#d2d6cf" />
          <stop offset="1" stopColor="#7a8079" />
        </linearGradient>
        <radialGradient id={`${id}Cara`} cx="0.45" cy="0.38" r="0.7">
          <stop offset="0" stopColor="#dfe2dc" />
          <stop offset="0.55" stopColor="#b7bdb4" />
          <stop offset="1" stopColor="#6f766e" />
        </radialGradient>
        <linearGradient id={`${id}Pierna`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6f766e" />
          <stop offset="0.5" stopColor="#b7bdb4" />
          <stop offset="1" stopColor="#6f766e" />
        </linearGradient>
        <clipPath id={`${id}Cabeza`}>
          <ellipse cx="0" cy="0" rx="40" ry="52" />
        </clipPath>
      </defs>
      <ellipse cx="0" cy="0" rx="90" ry="14" fill="#000" opacity="0.45" />
      {/* piernas delgadas y pies descalzos */}
      <path d="M-26 -90 L-22 -10 L-8 -10 L-6 -90 Z" fill={`url(#${id}Pierna)`} />
      <path d="M8 -90 L10 -10 L24 -10 L26 -90 Z" fill={`url(#${id}Pierna)`} />
      <path d="M-30 -2 C-30 -14 -20 -16 -6 -14 L-4 0 Z M6 0 L8 -14 C22 -16 32 -14 32 -2 Z" fill={PIEL} />
      {/* pelo detrás del cuerpo cuando está de frente */}
      {!espalda && peloLargo}
      {!espalda && mechones}
      {/* camisón */}
      <path d="M-50 -500 C-70 -420 -80 -260 -92 -80 L92 -80 C80 -260 70 -420 50 -500 C30 -514 -30 -514 -50 -500 Z" fill={`url(#${id}Vestido)`} />
      <path d="M-92 -80 L92 -80 C80 -250 70 -380 60 -440 L-60 -440 C-70 -380 -80 -250 -92 -80 Z" fill={`url(#${id}Sucio)`} />
      {[-40, -10, 22, 50].map((px, i) => (
        <path key={i} d={`M${px * 0.6} -470 C${px * 0.8} -350 ${px} -220 ${px * 1.15} -84`} stroke="#000" strokeOpacity="0.12" strokeWidth="5" fill="none" />
      ))}
      <path d="M-92 -80 L-70 -96 L-46 -78 L-20 -98 L10 -78 L36 -96 L62 -80 L92 -80" stroke="#6e6c63" strokeWidth="4" fill="none" />
      {/* brazos larguísimos colgando, con manos realistas (dedos relajados hacia abajo) */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 48} -498 C${s * 70} -470 ${s * 78} -400 ${s * 80} -330 L${s * 82} -250 L${s * 66} -250 L${s * 62} -330 C${s * 60} -400 ${s * 52} -450 ${s * 36} -480 Z`} fill={`url(#${id}Brazo)`} />
          <ManoRealista id={`${id}Mano${s > 0 ? "D" : "I"}`} x={s * 74} y={-254} escala={0.24} giro={180} espejo={s < 0} pose="relajada" tono="palida" sombra={false} f={f} temblor={0.6} />
        </g>
      ))}
      {/* cuello */}
      <path d="M-13 -530 L13 -530 L15 -496 L-15 -496 Z" fill={`url(#${id}Pierna)`} />
      {/* cabeza */}
      <g transform={`translate(0 -560) rotate(${cabeza})`}>
        <ellipse cx="0" cy="0" rx="40" ry="52" fill={PELO} />
        <g clipPath={`url(#${id}Cabeza)`}>
          <g transform={`translate(${dx * lado} ${-mira * 6})`}>
            <ellipse cx="0" cy="6" rx="34" ry="46" fill={`url(#${id}Cara)`} />
            {/* pómulos hundidos, ojeras y labios agrietados */}
            <path d="M-26 10 Q-20 26 -10 30" stroke="#000" strokeOpacity="0.16" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M26 10 Q20 26 10 30" stroke="#000" strokeOpacity="0.16" strokeWidth="5" fill="none" strokeLinecap="round" />
            <ellipse cx="-14" cy="9" rx="11" ry="4" fill="#4b3f4a" opacity="0.35" />
            <ellipse cx="14" cy="9" rx="11" ry="4" fill="#4b3f4a" opacity="0.35" />
            <ellipse cx="0" cy="18" rx="30" ry="30" fill="#000" opacity="0.06" />
            {/* cuencas hundidas y pupilas diminutas */}
            {[-14, 14].map((ex) => (
              <g key={ex}>
                <ellipse cx={ex} cy="0" rx="10" ry="8" fill="#141614" />
                <circle cx={ex} cy={-mira * 2} r="2.6" fill="#e9ece6" opacity={0.5 + ojos * 0.5} />
                {ojos > 0 && <circle cx={ex} cy={-mira * 2} r="9" fill={`url(#${id}Halo)`} opacity={ojos * 0.8} />}
              </g>
            ))}
            <path d="M-2 6 L-5 20 L3 21" stroke="#000" strokeOpacity="0.25" strokeWidth="2.5" fill="none" />
            <ellipse cx="0" cy="33" rx="8" ry="5" fill="#1a1110" />
            <path d="M-9 30 Q0 27 9 30" stroke="#6b5a5c" strokeWidth="2" fill="none" />
            {/* raya del pelo y mechones que caen por la cara */}
            <path d="M-36 -18 C-24 -50 -6 -54 0 -52 C6 -54 24 -50 36 -18 C24 -36 8 -42 2 -40 L0 -10 L-2 -40 C-8 -42 -24 -36 -36 -18 Z" fill={PELO} />
          </g>
        </g>
        {/* cortinas de pelo delante de la cara (de frente) */}
        {g > 0.35 && (
          <g opacity={Math.min(1, (g - 0.35) * 3)} transform={`translate(${sway * 0.5} 0)`}>
            <path d="M-40 -14 C-48 30 -46 90 -40 150 L-26 154 C-22 100 -20 50 -22 18 Z" fill={PELO} />
            <path d="M40 -14 C48 30 46 90 40 150 L26 154 C22 100 20 50 22 18 Z" fill={PELO} />
          </g>
        )}
      </g>
      {/* de espaldas el pelo va delante de todo */}
      {espalda && peloLargo}
      {espalda && mechones}
    </g>
  );
};
