import React from "react";
import { ManoRealista } from "./ManoRealista";

// Persona realista (mismo estilo que el Conserje y la Mujer de "Planta 13"): volumen con degradados,
// cara con rasgos, arrugas si es mayor, manos articuladas. Pies en (x, y); mide ~640 unidades a escala 1.
// accion: "quieta" | "mirar" (se inclina mirando al suelo) | "pico" (golpe, fase 0..1) | "pala" (cava, fase cíclica)
export type AccionPersona = "quieta" | "mirar" | "pico" | "pala";

type Props = {
  x: number;
  y: number;
  escala?: number;
  ropa?: string;
  pantalon?: string;
  piel?: string;
  pelo?: string;
  falda?: boolean;
  delantal?: boolean;
  mayor?: boolean; // arrugas y moño canoso
  bigote?: boolean;
  accion?: AccionPersona;
  fase?: number;
  susto?: number;
  f?: number;
  id: string;
};

const oscurece = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 - k))));
  return `#${((c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).padStart(6, "0")}`;
};

export const PersonaRealista: React.FC<Props> = ({
  x,
  y,
  escala = 1,
  ropa = "#3a3a44",
  pantalon = "#2a2c30",
  piel = "#d6a47e",
  pelo = "#2a1c12",
  falda = false,
  delantal = false,
  mayor = false,
  bigote = false,
  accion = "quieta",
  fase = 0,
  susto = 0,
  f = 0,
  id,
}) => {
  const respira = Math.sin(f / 18) * 2;
  const inclina = accion === "mirar" ? 16 : accion === "pala" ? 10 + Math.sin(fase * Math.PI * 2) * 6 : accion === "pico" ? (fase < 0.7 ? -6 : 12) : 0;
  // ángulo de los brazos con el pico: arriba (-160°) → impacto (-10°)
  const brazoPico = fase < 0.7 ? -160 + (fase / 0.7) * 20 : -140 + ((fase - 0.7) / 0.3) * 130;
  const brazoPala = 20 + Math.sin(fase * Math.PI * 2) * 22;
  const tonoPiel = mayor ? oscurece(piel, 0.04) : piel;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <defs>
        <linearGradient id={`${id}Ropa`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={oscurece(ropa, 0.45)} />
          <stop offset="0.4" stopColor={ropa} />
          <stop offset="0.7" stopColor={oscurece(ropa, 0.12)} />
          <stop offset="1" stopColor={oscurece(ropa, 0.5)} />
        </linearGradient>
        <linearGradient id={`${id}Pant`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={oscurece(pantalon, 0.4)} />
          <stop offset="0.5" stopColor={pantalon} />
          <stop offset="1" stopColor={oscurece(pantalon, 0.45)} />
        </linearGradient>
        <radialGradient id={`${id}Cara`} cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor={tonoPiel} />
          <stop offset="0.65" stopColor={oscurece(tonoPiel, 0.12)} />
          <stop offset="1" stopColor={oscurece(tonoPiel, 0.35)} />
        </radialGradient>
        <linearGradient id={`${id}Delantal`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9b2a0" />
          <stop offset="0.45" stopColor="#ece6d6" />
          <stop offset="1" stopColor="#aaa392" />
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="0" rx="100" ry="15" fill="#000" opacity="0.45" />
      {/* piernas y zapatos (o falda larga) */}
      {falda ? (
        <g>
          <path d="M-34 -120 L-30 -14 L-12 -14 L-10 -120 Z" fill={oscurece(tonoPiel, 0.25)} />
          <path d="M10 -120 L12 -14 L30 -14 L34 -120 Z" fill={oscurece(tonoPiel, 0.3)} />
          <path d="M-44 0 Q-44 -16 -30 -18 L-8 -18 L-8 0 Z M8 0 L8 -18 L30 -18 Q44 -16 44 0 Z" fill="#141414" />
        </g>
      ) : (
        <g>
          <path d="M-50 -300 L-46 -12 L-8 -12 L-4 -300 Z" fill={`url(#${id}Pant)`} />
          <path d="M4 -300 L8 -12 L46 -12 L50 -300 Z" fill={`url(#${id}Pant)`} />
          <path d="M-60 0 Q-60 -18 -44 -20 L-6 -20 L-6 0 Z M6 0 L6 -20 L44 -20 Q60 -18 60 0 Z" fill="#1a1410" />
        </g>
      )}
      <g transform={`rotate(${inclina} 0 -300)`}>
        {/* torso (vestido o camisa) */}
        {falda ? (
          <path d={`M-74 ${-500 + respira} C-92 -420 -98 -260 -104 -110 L104 -110 C98 -260 92 -420 74 ${-500 + respira} C44 -520 -44 -520 -74 ${-500 + respira} Z`} fill={`url(#${id}Ropa)`} />
        ) : (
          <path d={`M-78 ${-500 + respira} C-96 -420 -92 -320 -84 -284 L84 -284 C92 -320 96 -420 78 ${-500 + respira} C46 -520 -46 -520 -78 ${-500 + respira} Z`} fill={`url(#${id}Ropa)`} />
        )}
        {[-36, 0, 36].map((px, i) => (
          <path key={i} d={`M${px * 0.8} -480 C${px} -400 ${px * 1.15} -300 ${px * 1.25} ${falda ? -120 : -290}`} stroke="#000" strokeOpacity="0.14" strokeWidth="4" fill="none" />
        ))}
        {delantal && (
          <g>
            <path d="M-60 -400 L60 -400 L70 -140 L-70 -140 Z" fill={`url(#${id}Delantal)`} />
            <path d="M-60 -400 L-40 -470 M60 -400 L40 -470" stroke="#d6cfbd" strokeWidth="8" />
            <path d="M-30 -330 L30 -330" stroke="#a49c8a" strokeWidth="3" />
          </g>
        )}
        {!falda && <path d="M-26 -512 L0 -470 L26 -512 L16 -516 L0 -488 L-16 -516 Z" fill="#e2ddd2" />}
        {/* brazos y manos según la acción */}
        {accion === "pico" ? (
          <g transform={`translate(0 -470) rotate(${brazoPico})`}>
            <path d="M-26 0 L-22 190 L22 190 L26 0 Z" fill={`url(#${id}Ropa)`} />
            <rect x="-9" y="150" width="18" height="290" rx="6" fill="#6b4a2c" />
            <rect x="-9" y="150" width="6" height="290" fill="#8a6440" />
            <path d="M-110 440 C-50 420 50 420 110 440 L104 458 C50 444 -50 444 -104 458 Z" fill="#7d838c" />
            <path d="M-110 440 L-130 452 L-104 458 Z M110 440 L130 452 L104 458 Z" fill="#9aa1aa" />
            <ManoRealista id={`${id}MP1`} x={0} y={170} escala={0.3} giro={0} pose="agarrar" sombra={false} f={f} />
            <ManoRealista id={`${id}MP2`} x={0} y={230} escala={0.3} giro={0} espejo pose="agarrar" sombra={false} f={f} />
          </g>
        ) : accion === "pala" ? (
          <g transform={`translate(20 -460) rotate(${brazoPala})`}>
            <path d="M-26 0 L-22 170 L22 170 L26 0 Z" fill={`url(#${id}Ropa)`} />
            <rect x="-8" y="120" width="16" height="320" rx="6" fill="#6b4a2c" />
            <path d="M-46 430 L46 430 L40 520 L0 540 L-40 520 Z" fill="#8a8f96" />
            <path d="M-46 430 L46 430 L44 446 L-44 446 Z" fill="#b8bec6" />
            <ManoRealista id={`${id}MS1`} x={0} y={150} escala={0.3} pose="agarrar" sombra={false} f={f} />
            <ManoRealista id={`${id}MS2`} x={0} y={260} escala={0.3} espejo pose="agarrar" sombra={false} f={f} />
          </g>
        ) : (
          [-1, 1].map((s) => (
            <g key={s}>
              <path d={`M${s * 74} -498 C${s * 102} -470 ${s * 108} -390 ${s * 104} -310 L${s * 100} -262 L${s * 72} -262 L${s * 74} -310 C${s * 78} -390 ${s * 74} -450 ${s * 58} -482 Z`} fill={`url(#${id}Ropa)`} />
              <ManoRealista id={`${id}M${s > 0 ? "D" : "I"}`} x={s * 86} y={-262} escala={0.26} giro={180} espejo={s < 0} pose="relajada" sombra={false} f={f} temblor={susto * 2} />
            </g>
          ))
        )}
        {/* cuello y cabeza */}
        <path d="M-16 -540 L16 -540 L18 -506 L-18 -506 Z" fill={oscurece(tonoPiel, 0.15)} />
        <g transform={`translate(0 -578) rotate(${accion === "mirar" ? 14 : 0})`}>
          <ellipse cx="-43" cy="4" rx="8" ry="14" fill={oscurece(tonoPiel, 0.08)} />
          <ellipse cx="43" cy="4" rx="8" ry="14" fill={oscurece(tonoPiel, 0.08)} />
          <ellipse cx="0" cy="0" rx="43" ry="53" fill={`url(#${id}Cara)`} />
          {/* pelo: moño canoso (mayor + falda) o corto */}
          {falda ? (
            <g>
              <path d="M-46 4 C-52 -52 -22 -66 0 -64 C22 -66 52 -52 46 4 C40 -24 26 -40 0 -42 C-26 -40 -40 -24 -46 4 Z" fill={mayor ? "#8d8a85" : pelo} />
              <circle cx="0" cy="-66" r="20" fill={mayor ? "#7f7c77" : pelo} />
              <path d="M-30 -50 C-10 -58 10 -58 30 -50" stroke="#fff" strokeOpacity="0.25" strokeWidth="2" fill="none" />
            </g>
          ) : (
            <path d="M-45 -6 C-49 -50 -24 -66 0 -64 C26 -66 51 -48 45 -6 C39 -30 27 -40 6 -42 C-12 -42 -33 -36 -45 -6 Z" fill={pelo} />
          )}
          {/* rasgos */}
          <g transform={`translate(0 ${accion === "mirar" ? 4 : 0})`}>
            <path d={`M-27 ${-16 - susto * 6} Q-16 ${-22 - susto * 6} -6 ${-17 - susto * 4}`} stroke={mayor ? "#6a625a" : "#3a2618"} strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d={`M27 ${-16 - susto * 6} Q16 ${-22 - susto * 6} 6 ${-17 - susto * 4}`} stroke={mayor ? "#6a625a" : "#3a2618"} strokeWidth="4" fill="none" strokeLinecap="round" />
            {[-16, 16].map((ex) => (
              <g key={ex}>
                <ellipse cx={ex} cy="-3" rx={6.5 + susto * 1.5} ry={4 + susto * 2.5} fill="#efe9df" />
                <circle cx={ex} cy={accion === "mirar" ? -1 : -3} r="3" fill="#2a1d14" />
              </g>
            ))}
            <path d="M-2 0 L-5 16 L4 17" stroke="#000" strokeOpacity="0.22" strokeWidth="2.5" fill="none" />
            {mayor && (
              <g stroke="#000" strokeOpacity="0.16" strokeWidth="2" fill="none">
                <path d="M-30 4 Q-22 9 -12 6 M30 4 Q22 9 12 6" />
                <path d="M-22 22 Q-18 34 -12 40 M22 22 Q18 34 12 40" />
                <path d="M-14 -30 L14 -30 M-12 -36 L12 -36" strokeOpacity="0.1" />
              </g>
            )}
            {bigote && <path d="M-18 26 C-10 20 -2 22 0 25 C2 22 10 20 18 26 C10 28 -10 28 -18 26 Z" fill="#2a1c12" />}
            <ellipse cx="0" cy="32" rx={8 + susto * 2} ry={2 + susto * 6} fill="#5a2f24" />
          </g>
        </g>
      </g>
    </g>
  );
};
