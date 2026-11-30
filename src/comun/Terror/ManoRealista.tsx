import React from "react";

// Mano realista articulada en SVG (vista de lado / tres cuartos).
// Muñeca en (x, y); con giro 0 los dedos apuntan hacia arriba. Mide ~330 unidades de la muñeca a la punta
// del dedo corazón a escala 1. Cada dedo tiene tres falanges con sombreado cilíndrico, pliegues,
// uña con brillo y nudillos; la palma lleva volumen, tendones y (en la pálida) venas.
//
// pose:
//   "abierta"  dedos casi rectos, algo separados
//   "relajada" dedos un poco flexionados (colgando, apoyada)
//   "agarrar"  cerrada alrededor de algo (un auricular, un tirador)
//   "llamar"   índice que se dobla y se estira para decir «ven» (anima con `llamar` 0..1)
//   "apoyada"  plana sobre una mesa, vista desde arriba (dedos separados, sin flexión)
//   "senalar"  índice estirado (para pulsar un botón o una tecla), el resto recogido
export type PoseMano = "abierta" | "relajada" | "agarrar" | "llamar" | "apoyada" | "senalar";

type Props = {
  x: number;
  y: number;
  escala?: number;
  giro?: number; // grados
  espejo?: boolean; // mano izquierda
  pose?: PoseMano;
  llamar?: number; // 0..1, solo en "llamar"
  tono?: "normal" | "palida";
  manga?: string | null; // color de la manga (null = brazo desnudo)
  sombra?: boolean;
  temblor?: number; // px de temblor de los dedos
  f?: number;
  id: string; // único por mano en la escena (para los degradados)
};

const TONOS = {
  normal: { claro: "#e7b996", medio: "#cf9a75", oscuro: "#9c6a4b", pliegue: "#7d4f36", una: "#f1d3c4", vena: "#8b6a6a" },
  palida: { claro: "#d9ddd6", medio: "#b7bdb4", oscuro: "#7e857d", pliegue: "#5d635c", una: "#cfd4cc", vena: "#6f7f93" },
};

type Dedo = { x: number; y: number; ang: number; l: [number, number, number]; w: number };

const DEDOS: Dedo[] = [
  { x: -46, y: -168, ang: -9, l: [54, 33, 27], w: 30 }, // índice
  { x: -15, y: -176, ang: -2, l: [60, 37, 29], w: 31 }, // corazón
  { x: 16, y: -172, ang: 5, l: [56, 34, 27], w: 29 }, // anular
  { x: 45, y: -160, ang: 13, l: [44, 27, 23], w: 25 }, // meñique
];

// flexión (grados) de cada falange por pose: [base, media, punta]
const CURL: Record<PoseMano, [number, number, number][]> = {
  abierta: [
    [4, 4, 3],
    [3, 4, 3],
    [4, 5, 4],
    [6, 6, 5],
  ],
  relajada: [
    [14, 22, 14],
    [16, 26, 16],
    [20, 30, 18],
    [24, 32, 20],
  ],
  agarrar: [
    [62, 78, 50],
    [66, 82, 52],
    [70, 84, 54],
    [74, 86, 56],
  ],
  llamar: [
    [10, 20, 14], // el índice se anima aparte
    [70, 90, 60],
    [74, 92, 60],
    [78, 92, 60],
  ],
  senalar: [
    [2, 4, 3],
    [84, 96, 60],
    [86, 98, 60],
    [88, 98, 60],
  ],
  apoyada: [
    [0, 2, 2],
    [0, 2, 2],
    [0, 2, 2],
    [0, 2, 2],
  ],
};

export const ManoRealista: React.FC<Props> = ({
  x,
  y,
  escala = 1,
  giro = 0,
  espejo = false,
  pose = "relajada",
  llamar = 0,
  tono = "normal",
  manga = null,
  sombra = true,
  temblor = 0,
  f = 0,
  id,
}) => {
  const c = TONOS[tono];
  const separa = pose === "apoyada" ? 1.2 : pose === "abierta" ? 1.25 : 1;
  const falange = (w: number, l: number, k: number, punta: boolean) => (
    <g>
      <rect x={-w / 2} y={-l - w * 0.15} width={w} height={l + w * 0.45} rx={w / 2} fill={`url(#${id}Cil)`} />
      {/* pliegue de la articulación */}
      {k > 0 && <path d={`M${-w * 0.32} ${w * 0.05} Q0 ${w * 0.18} ${w * 0.32} ${w * 0.05}`} stroke={c.pliegue} strokeOpacity="0.45" strokeWidth="2" fill="none" />}
      {k > 0 && <path d={`M${-w * 0.22} ${w * 0.16} Q0 ${w * 0.26} ${w * 0.22} ${w * 0.16}`} stroke={c.pliegue} strokeOpacity="0.25" strokeWidth="1.5" fill="none" />}
      {/* nudillo con brillo */}
      <ellipse cx={-w * 0.12} cy={-w * 0.05} rx={w * 0.18} ry={w * 0.12} fill="#fff" opacity="0.12" />
      {punta && (
        <g>
          <rect x={-w * 0.3} y={-l - w * 0.05} width={w * 0.6} height={l * 0.62} rx={w * 0.26} fill={`url(#${id}Una)`} />
          <rect x={-w * 0.3} y={-l - w * 0.05} width={w * 0.6} height={l * 0.62} rx={w * 0.26} fill="none" stroke={c.pliegue} strokeOpacity="0.35" strokeWidth="1.5" />
          <path d={`M${-w * 0.14} ${-l + w * 0.08} L${-w * 0.14} ${-l + l * 0.42}`} stroke="#fff" strokeOpacity="0.55" strokeWidth={w * 0.08} strokeLinecap="round" />
          <path d={`M${-w * 0.26} ${-l + l * 0.52} Q0 ${-l + l * 0.6} ${w * 0.26} ${-l + l * 0.52}`} stroke="#fff" strokeOpacity="0.35" strokeWidth="2" fill="none" />
        </g>
      )}
    </g>
  );

  const dedo = (d: Dedo, i: number) => {
    let curl = CURL[pose][i];
    if (pose === "llamar" && i === 0) {
      const k = llamar;
      curl = [10 + k * 50, 20 + k * 80, 14 + k * 60];
    }
    const tiembla = temblor ? Math.sin(f * 1.7 + i * 2.1) * temblor : 0;
    const w1 = d.w;
    const w2 = d.w * 0.92;
    const w3 = d.w * 0.84;
    return (
      <g key={i} transform={`translate(${d.x * (pose === "apoyada" ? 1.15 : 1)} ${d.y}) rotate(${d.ang * separa + tiembla})`}>
        <g transform={`rotate(${curl[0]})`}>
          <g transform={`translate(0 ${-d.l[0]}) rotate(${curl[1]})`}>
            <g transform={`translate(0 ${-d.l[1]}) rotate(${curl[2]})`}>{falange(w3, d.l[2], 2, true)}</g>
            {falange(w2, d.l[1], 1, false)}
          </g>
          {falange(w1, d.l[0], 0, false)}
        </g>
      </g>
    );
  };

  // pulgar: dos falanges desde el lateral de la palma
  const pulgarAng = pose === "agarrar" || pose === "senalar" ? -18 : pose === "apoyada" ? -62 : pose === "llamar" ? -10 : -44;
  const pulgarCurl = pose === "agarrar" || pose === "senalar" ? [30, 40] : pose === "llamar" ? [34, 30] : [8, 12];
  const pulgar = (
    <g transform={`translate(-62 -78) rotate(${pulgarAng})`}>
      <g transform={`rotate(${pulgarCurl[0]})`}>
        <g transform={`translate(0 -52) rotate(${pulgarCurl[1]})`}>{falange(31, 40, 1, true)}</g>
        {falange(36, 52, 0, false)}
      </g>
    </g>
  );

  // orden de dibujo: si la mano agarra, los dedos quedan por delante de la palma; si no, detrás de los nudillos
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${espejo ? -escala : escala} ${escala})`}>
      <defs>
        <linearGradient id={`${id}Cil`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={c.oscuro} />
          <stop offset="0.28" stopColor={c.medio} />
          <stop offset="0.55" stopColor={c.claro} />
          <stop offset="0.85" stopColor={c.medio} />
          <stop offset="1" stopColor={c.oscuro} />
        </linearGradient>
        <radialGradient id={`${id}Palma`} cx="0.42" cy="0.4" r="0.7">
          <stop offset="0" stopColor={c.claro} />
          <stop offset="0.6" stopColor={c.medio} />
          <stop offset="1" stopColor={c.oscuro} />
        </radialGradient>
        <linearGradient id={`${id}Una`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="0.4" stopColor={c.una} />
          <stop offset="1" stopColor={c.medio} />
        </linearGradient>
        <linearGradient id={`${id}Brazo`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={c.oscuro} />
          <stop offset="0.4" stopColor={c.claro} />
          <stop offset="1" stopColor={c.oscuro} />
        </linearGradient>
        <linearGradient id={`${id}Manga`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <g style={sombra ? { filter: "drop-shadow(0px 14px 16px rgba(0,0,0,0.5))" } : undefined}>
        {/* antebrazo */}
        <path d="M-56 -10 C-60 120 -66 260 -70 420 L70 420 C66 260 60 120 54 -10 Z" fill={`url(#${id}Brazo)`} />
        {tono === "palida" && (
          <g stroke={c.vena} strokeOpacity="0.4" fill="none" strokeWidth="3">
            <path d="M-10 400 C-14 300 6 200 -6 100 C-12 60 -4 20 -16 -30" />
            <path d="M24 380 C30 280 14 180 22 90" strokeWidth="2.2" />
          </g>
        )}
        {manga && (
          <g>
            <path d="M-78 70 C-84 200 -88 320 -92 440 L92 440 C88 320 84 200 78 70 C40 52 -40 52 -78 70 Z" fill={manga} />
            <path d="M-78 70 C-84 200 -88 320 -92 440 L92 440 C88 320 84 200 78 70 C40 52 -40 52 -78 70 Z" fill={`url(#${id}Manga)`} />
            <path d="M-78 70 C-40 52 40 52 78 70 L80 92 C40 74 -40 74 -80 92 Z" fill="#000" opacity="0.25" />
          </g>
        )}
        {pose !== "agarrar" && DEDOS.map(dedo)}
        {/* palma / dorso */}
        <path d="M-56 -4 C-74 -40 -82 -110 -72 -160 C-60 -186 -20 -192 18 -186 C50 -182 70 -170 74 -140 C80 -100 72 -40 54 -4 C30 8 -30 8 -56 -4 Z" fill={`url(#${id}Palma)`} />
        {/* tendones y nudillos del dorso */}
        {DEDOS.map((d, i) => (
          <g key={i}>
            <path d={`M${d.x * 0.4} -20 C${d.x * 0.6} -80 ${d.x * 0.85} -130 ${d.x} ${d.y + 8}`} stroke="#fff" strokeOpacity="0.08" strokeWidth="7" fill="none" strokeLinecap="round" />
            <ellipse cx={d.x} cy={d.y + 6} rx={d.w * 0.42} ry={d.w * 0.26} fill="#fff" opacity="0.1" />
            <path d={`M${d.x - d.w * 0.3} ${d.y + 14} Q${d.x} ${d.y + 20} ${d.x + d.w * 0.3} ${d.y + 14}`} stroke={c.pliegue} strokeOpacity="0.25" strokeWidth="2" fill="none" />
          </g>
        ))}
        {tono === "palida" && (
          <g stroke={c.vena} strokeOpacity="0.45" fill="none" strokeWidth="2.4">
            <path d="M-16 -20 C-22 -60 -30 -100 -42 -150" />
            <path d="M-16 -60 C0 -90 6 -120 14 -160" />
            <path d="M8 -30 C24 -70 34 -110 42 -146" strokeWidth="1.8" />
          </g>
        )}
        {/* eminencia del pulgar */}
        <path d="M-56 -4 C-80 -30 -86 -80 -70 -110 C-60 -70 -40 -30 -20 -6 Z" fill={c.oscuro} opacity="0.35" />
        {pulgar}
        {pose === "agarrar" && DEDOS.map(dedo)}
        {/* pliegues de la muñeca */}
        <path d="M-50 4 Q0 18 48 4" stroke={c.pliegue} strokeOpacity="0.3" strokeWidth="2.5" fill="none" />
      </g>
    </g>
  );
};
