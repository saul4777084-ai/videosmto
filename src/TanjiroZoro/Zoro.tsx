// Zoro dibujado a mano en SVG (fan art), mismo sistema de luz que Zenitsu/Kizaru: volumen, luz de contorno y aura.
// Aspecto tras los dos años: abrigo verde oscuro abierto, faja roja, pecho con la cicatriz, ojo izquierdo cerrado
// con cicatriz, pelo verde corto, tres pendientes y tres espadas (Wado blanca, Kitetsu roja, Enma morada).
import React from "react";
import { pts, Puno, Volumen } from "../Zenitsu/Personajes";

export const Zoro: React.FC<{
  id: string;
  f: number;
  x: number;
  y: number;
  alto: number;
  pose?: "brazos" | "santoryu";
  haki?: number; // 0..1: hojas negras con rayos (haki)
  brillo?: number; // aura
  aura?: string;
  opacidad?: number;
  espejo?: boolean;
  luzBorde?: string;
  sonrisa?: boolean;
}> = ({ id, f, x, y, alto, pose = "brazos", haki = 0, brillo = 0, aura = "#5dff8a", opacidad = 1, espejo, luzBorde = "#ffd9a0", sonrisa }) => {
  const k = alto / 1400;
  const resp = Math.sin(f / 20) * 4;
  const ondea = Math.sin(f / 12) * 8;
  const u = (s: string) => `url(#${id}${s})`;
  const abrigoI = `M 196 360 Q 150 380 140 470 Q 120 760 ${96 + ondea} ${1080 + resp} L 250 ${1090 + resp} Q 262 760 268 360 Z`;
  const abrigoD = `M 404 360 Q 450 380 460 470 Q 480 760 ${504 + ondea} ${1080 + resp} L 350 ${1090 + resp} Q 338 760 332 360 Z`;
  const hoja = haki > 0 ? `rgb(${Math.round(225 - 205 * haki)},${Math.round(232 - 212 * haki)},${Math.round(242 - 210 * haki)})` : "#e1e8f2";
  const Espada = ({ x1, y1, x2, y2, mango, guarda, vaina }: { x1: number; y1: number; x2: number; y2: number; mango: string; guarda: string; vaina?: string }) => {
    // la empuñadura va de (x1,y1) a un 22 % del recorrido; el resto es hoja
    const mx = x1 + (x2 - x1) * 0.2;
    const my = y1 + (y2 - y1) * 0.2;
    if (vaina)
      return (
        <g>
          <path d={`M ${mx} ${my} L ${x2} ${y2}`} stroke={vaina} strokeWidth={22} strokeLinecap="round" />
          <path d={`M ${mx} ${my} L ${x2} ${y2}`} stroke="#fff" strokeWidth={4} opacity={0.3} />
          <path d={`M ${x1} ${y1} L ${mx} ${my}`} stroke={mango} strokeWidth={20} strokeLinecap="round" />
          <path d={`M ${x1} ${y1} L ${mx} ${my}`} stroke="#000" strokeWidth={20} strokeDasharray="6 10" opacity={0.35} />
          <circle cx={mx} cy={my} r={16} fill={guarda} stroke="#3a2a10" strokeWidth={3} />
        </g>
      );
    return (
      <g>
        {haki > 0 && <path d={`M ${mx} ${my} L ${x2} ${y2}`} stroke="#b03aff" strokeWidth={34} opacity={0.35 * haki} strokeLinecap="round" filter={u("glow")} />}
        <path d={`M ${mx} ${my} L ${x2} ${y2}`} stroke={hoja} strokeWidth={12} strokeLinecap="round" />
        <path d={`M ${mx} ${my} L ${x2} ${y2}`} stroke="#fff" strokeWidth={3} opacity={1 - haki * 0.7} />
        <path d={`M ${x1} ${y1} L ${mx} ${my}`} stroke={mango} strokeWidth={20} strokeLinecap="round" />
        <path d={`M ${x1} ${y1} L ${mx} ${my}`} stroke="#000" strokeWidth={20} strokeDasharray="6 10" opacity={0.35} />
        <circle cx={mx} cy={my} r={16} fill={guarda} stroke="#3a2a10" strokeWidth={3} />
      </g>
    );
  };
  return (
    <svg
      viewBox="0 0 600 1400"
      width={600 * k}
      height={alto}
      style={{ position: "absolute", left: x - 300 * k, top: y - alto, overflow: "visible", opacity: opacidad, transform: espejo ? "scaleX(-1)" : undefined }}
    >
      <defs>
        <radialGradient id={`${id}piel`} cx="42%" cy="34%" r="75%">
          <stop offset="0" stopColor="#f6cfa8" />
          <stop offset="0.55" stopColor="#dca178" />
          <stop offset="1" stopColor="#a46a48" />
        </radialGradient>
        <linearGradient id={`${id}pelo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9be27a" />
          <stop offset="0.5" stopColor="#4fa04a" />
          <stop offset="1" stopColor="#24602e" />
        </linearGradient>
        <linearGradient id={`${id}abrigo`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3f7a4e" />
          <stop offset="0.5" stopColor="#24503a" />
          <stop offset="1" stopColor="#12301f" />
        </linearGradient>
        <linearGradient id={`${id}negro`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a3d4f" />
          <stop offset="0.35" stopColor="#15161e" />
          <stop offset="1" stopColor="#262a3e" />
        </linearGradient>
        <linearGradient id={`${id}faja`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2463a" />
          <stop offset="1" stopColor="#8a1a16" />
        </linearGradient>
        <filter id={`${id}glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id={`${id}sua`}>
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={`${id}borde`} x="-10%" y="-10%" width="120%" height="120%">
          <feOffset in="SourceAlpha" dx="-7" dy="3" result="o" />
          <feComposite in="SourceAlpha" in2="o" operator="out" result="filo" />
          <feGaussianBlur in="filo" stdDeviation="2" result="fb" />
          <feFlood floodColor={luzBorde} />
          <feComposite in2="fb" operator="in" />
        </filter>
        <filter id={`${id}aura`} x="-40%" y="-30%" width="180%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="22" result="b" />
          <feFlood floodColor={aura} />
          <feComposite in2="b" operator="in" />
        </filter>
        <Volumen id={`${id}vol`} />
        <Volumen id={`${id}volC`} borde={7} fuerza={0.8} />
      </defs>

      <ellipse cx="300" cy="1385" rx="240" ry="26" fill="#000" opacity="0.5" filter={u("sua")} />
      {brillo > 0 && <use href={`#${id}cuerpo`} filter={u("aura")} opacity={1.4 * brillo * (0.75 + 0.25 * Math.sin(f / 3))} style={{ mixBlendMode: "screen" }} />}

      <g id={`${id}cuerpo`}>
        {/* piernas y botas */}
        <g filter={u("vol")}>
          <path d="M 215 760 L 385 760 Q 400 1000 410 1250 L 318 1255 L 300 920 L 282 1255 L 190 1250 Q 200 1000 215 760 Z" fill={u("negro")} />
          <path d="M 186 1240 L 286 1240 L 292 1340 Q 290 1376 240 1378 Q 176 1378 180 1340 Z" fill="#1c1410" />
          <path d="M 314 1240 L 414 1240 L 420 1340 Q 424 1378 360 1378 Q 310 1376 308 1340 Z" fill="#1c1410" />
        </g>
        {/* torso con la cicatriz */}
        <g filter={u("vol")}>
          <path d={`M 222 ${352 + resp / 2} Q 300 330 378 ${352 + resp / 2} Q 420 372 420 420 L 392 780 L 208 780 L 180 420 Q 180 372 222 ${352 + resp / 2} Z`} fill={u("piel")} />
        </g>
        <g fill="none" strokeLinecap="round">
          <path d="M 300 420 L 300 700" stroke="#a46a48" strokeWidth="4" opacity="0.5" />
          <path d="M 232 470 Q 270 500 296 480 M 368 470 Q 330 500 304 480" stroke="#a46a48" strokeWidth="5" opacity="0.6" />
          {[560, 620, 680].map((yy) => (
            <path key={yy} d={`M 262 ${yy} q 18 8 34 0 M 304 ${yy} q 18 8 34 0`} stroke="#a46a48" strokeWidth="4" opacity="0.5" />
          ))}
          {/* cicatriz diagonal del pecho */}
          <path d="M 228 400 L 372 700" stroke="#b25446" strokeWidth="10" opacity="0.85" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M ${236 + i * 24} ${418 + i * 50} l 14 -8`} stroke="#b25446" strokeWidth="4" />
          ))}
        </g>
        {/* faja roja y las tres espadas en la cadera */}
        <g filter={u("vol")}>
          <path d="M 200 720 Q 300 700 400 720 L 404 800 Q 300 780 196 800 Z" fill={u("faja")} />
          <path d="M 380 790 Q 400 860 386 940 L 360 936 Q 372 860 352 794 Z" fill={u("faja")} />
        </g>
        {pose === "brazos" && (
          <g>
            <Espada x1={330} y1={700} x2={540} y2={1110} mango="#f4f2ea" guarda="#d8b24a" vaina="#f2efe6" />
            <Espada x1={350} y1={690} x2={580} y2={1080} mango="#8a1f2a" guarda="#c9a23a" vaina="#b0242e" />
            <Espada x1={370} y1={680} x2={610} y2={1050} mango="#3a1a50" guarda="#d8b24a" vaina="#24122e" />
          </g>
        )}
        {/* abrigo abierto */}
        <g filter={u("vol")}>
          <path d={abrigoI} fill={u("abrigo")} />
          <path d={abrigoD} fill={u("abrigo")} />
        </g>
        <path d={`M 250 ${1090 + resp} L 268 360 M 350 ${1090 + resp} L 332 360`} stroke="#0a1e12" strokeWidth="6" opacity="0.7" />
        <path d={`M 170 520 Q 150 800 ${130 + ondea} ${1070 + resp} M 430 520 Q 450 800 ${470 + ondea} ${1070 + resp}`} stroke="#0e2818" strokeWidth="8" opacity="0.45" fill="none" />

        {/* brazos */}
        {pose === "brazos" ? (
          <g>
            {/* brazos cruzados: mangas hasta el codo y antebrazos cruzados sobre el pecho */}
            <path d="M 196 370 Q 150 420 160 600" stroke={u("abrigo")} strokeWidth="78" strokeLinecap="round" fill="none" />
            <path d="M 404 370 Q 450 420 440 600" stroke={u("abrigo")} strokeWidth="78" strokeLinecap="round" fill="none" />
            <path d="M 160 600 L 392 548" stroke={u("piel")} strokeWidth="58" strokeLinecap="round" filter={u("volC")} />
            <path d="M 440 600 L 208 552" stroke={u("piel")} strokeWidth="58" strokeLinecap="round" filter={u("volC")} />
            <path d="M 150 610 L 210 596 M 450 610 L 392 596" stroke="#2a5a3c" strokeWidth="64" strokeLinecap="round" />
            <Puno x={398} y={540} r={28} fill={u("piel")} giro={-80} />
            <Puno x={204} y={546} r={28} fill={u("piel")} giro={80} />
          </g>
        ) : (
          <g>
            <path d="M 196 370 Q 120 470 80 620" stroke={u("abrigo")} strokeWidth="74" strokeLinecap="round" fill="none" />
            <path d="M 404 370 Q 480 470 520 620" stroke={u("abrigo")} strokeWidth="74" strokeLinecap="round" fill="none" />
            <Espada x1={70} y1={650} x2={-260} y2={200} mango="#f4f2ea" guarda="#d8b24a" />
            <Espada x1={530} y1={650} x2={860} y2={200} mango="#3a1a50" guarda="#d8b24a" />
            <Puno x={74} y={644} r={30} fill={u("piel")} giro={30} filtro={u("volC")} />
            <Puno x={526} y={644} r={30} fill={u("piel")} giro={-30} filtro={u("volC")} />
          </g>
        )}
        {/* cuello alto del abrigo */}
        <path d="M 210 352 Q 236 330 268 340 L 262 400 Q 230 380 210 352 Z M 390 352 Q 364 330 332 340 L 338 400 Q 370 380 390 352 Z" fill="#2c5c40" />

        {/* cabeza */}
        <g transform={`translate(0 ${resp / 2})`}>
          <path d="M 262 270 L 338 270 L 344 345 Q 300 360 256 345 Z" fill="#c48a64" />
          <g filter={u("volC")}>
            <ellipse cx="226" cy="210" rx="14" ry="24" fill={u("piel")} />
            <ellipse cx="374" cy="210" rx="14" ry="24" fill={u("piel")} />
            <path d="M 228 140 C 226 230 246 284 300 306 C 354 284 374 230 372 140 Z" fill={u("piel")} />
          </g>
          {/* tres pendientes de oro (oreja izquierda de Zoro, derecha de la imagen) */}
          {[222, 234, 246].map((yy, i) => (
            <path key={yy} d={`M 384 ${yy} q 10 ${10 + Math.sin(f / 10 + i) * 2} 0 18`} stroke="#ffd34a" strokeWidth="4" fill="none" />
          ))}
          {/* ojo derecho abierto, afilado */}
          <path d="M 246 206 Q 266 196 288 204 Q 268 214 246 206 Z" fill="#fffdf6" />
          <ellipse cx="270" cy="206" rx="6" ry="7" fill="#2a2a2a" />
          <circle cx="268" cy="203" r="2" fill="#fff" />
          <path d="M 242 206 Q 266 192 292 200" stroke="#1a1a14" strokeWidth="6" fill="none" strokeLinecap="round" />
          {/* ojo izquierdo cerrado con la cicatriz vertical */}
          <path d="M 312 208 Q 332 214 352 206" stroke="#1a1a14" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 334 168 L 330 250" stroke="#a24a3c" strokeWidth="6" strokeLinecap="round" />
          {/* cejas fruncidas */}
          <path d="M 238 182 L 292 192 M 362 182 L 308 192" stroke="#2a5a2a" strokeWidth="9" strokeLinecap="round" />
          <path d="M 300 214 L 294 248 Q 302 254 308 248" stroke="#a46a48" strokeWidth="3.5" fill="none" />
          {pose === "santoryu" ? (
            <g>
              {/* tercera espada en la boca */}
              <path d="M 250 272 L 360 272" stroke="#8a1f2a" strokeWidth="16" strokeLinecap="round" />
              <Espada x1={360} y1={272} x2={-180} y2={262} mango="#8a1f2a" guarda="#c9a23a" />
              <path d="M 262 266 L 338 266 L 330 282 L 270 282 Z" fill="#fff" opacity="0.9" />
            </g>
          ) : sonrisa ? (
            <path d="M 268 270 Q 300 290 334 266" stroke="#5a2a1a" strokeWidth="5" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M 272 274 L 330 270" stroke="#5a2a1a" strokeWidth="5" strokeLinecap="round" />
          )}
          {/* pelo verde corto en punta */}
          <polygon
            points={pts([
              [220, 176],
              [214, 120],
              [232, 128],
              [236, 84],
              [258, 98],
              [270, 64],
              [290, 86],
              [306, 58],
              [320, 86],
              [342, 66],
              [348, 98],
              [372, 90],
              [366, 128],
              [384, 124],
              [380, 176],
              [364, 140],
              [300, 128],
              [236, 140],
            ])}
            fill={u("pelo")}
            filter={u("vol")}
          />
          <path d="M 250 110 Q 290 94 340 104" stroke="#c8f5a8" strokeWidth="5" opacity="0.6" fill="none" strokeLinecap="round" />
        </g>
      </g>
      <use href={`#${id}cuerpo`} filter={u("borde")} opacity="0.9" />

      {/* rayos negros y morados del haki alrededor */}
      {haki > 0.3 &&
        Array.from({ length: 5 }, (_, i) => {
          const s = Math.floor(f / 2) * 11 + i * 37;
          const r = (n: number) => ((Math.sin(s * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
          const x0 = 60 + r(1) * 480;
          const y0 = 150 + r(2) * 1000;
          const d = Array.from({ length: 6 }, (_, j) => `${j ? "L" : "M"} ${x0 + j * 26 + (r(3 + j) - 0.5) * 40} ${y0 + (r(9 + j) - 0.5) * 80}`).join(" ");
          return (
            <g key={i} opacity={haki}>
              <path d={d} stroke="#c060ff" strokeWidth="12" fill="none" opacity="0.35" />
              <path d={d} stroke="#1a0a24" strokeWidth="5" fill="none" />
            </g>
          );
        })}
    </svg>
  );
};
