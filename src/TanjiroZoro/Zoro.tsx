// Zoro dibujado a mano en SVG (fan art), mismo sistema de luz que Zenitsu/Kizaru: volumen, luz de contorno y aura.
// Aspecto tras los dos años: túnica verde abierta en V y cerrada con faja roja, pañuelo negro en el brazo izquierdo,
// cicatriz de Mihawk en el pecho, ojo izquierdo cerrado con cicatriz, pelo verde corto, tres pendientes de oro y
// tres espadas (Wado blanca en la boca, Kitetsu roja, Enma morada).
import React from "react";
import { Puno, Tinta, Volumen } from "../Zenitsu/Personajes";

export type CaraZoro = "serio" | "sonrisa" | "enfadado" | "sorpresa" | "perdido";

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
  cara?: CaraZoro;
}> = ({ id, f, x, y, alto, pose = "brazos", haki = 0, brillo = 0, aura = "#5dff8a", opacidad = 1, espejo, luzBorde = "#ffd9a0", sonrisa, cara }) => {
  const c: CaraZoro = cara ?? (sonrisa ? "sonrisa" : "serio");
  const a = c === "enfadado" ? 1 : c === "sorpresa" ? -1.2 : 0; // >0 ojo más cerrado, <0 más abierto
  const ojoZ = `M 240 213 Q 256 ${204 + 3 * a} 278 ${205 + 3 * a} Q 290 ${208 + 2 * a} 293 213 Q 276 ${220 - a} 256 ${219 - a} Q 246 217 240 213 Z`;
  const irisX = c === "perdido" ? 262 : 273;
  const irisR = c === "sorpresa" ? 5.5 : 8;
  const k = alto / 1400;
  const resp = Math.sin(f / 20) * 4;
  const ondea = Math.sin(f / 12) * 8;
  const u = (s: string) => `url(#${id}${s})`;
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
          <stop offset="0" stopColor="#8fd66e" />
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
        <Tinta id={id} />
      </defs>

      <ellipse cx="300" cy="1385" rx="240" ry="26" fill="#000" opacity="0.5" filter={u("sua")} />
      {brillo > 0 && <use href={`#${id}cuerpo`} filter={u("aura")} opacity={1.4 * brillo * (0.75 + 0.25 * Math.sin(f / 3))} style={{ mixBlendMode: "screen" }} />}

      <g id={`${id}cuerpo`} filter={u("tinta")}>
        {/* piernas y botas (asoman bajo la túnica) */}
        <g filter={u("vol")}>
          <path d="M 215 760 L 385 760 Q 400 1000 410 1250 L 318 1255 L 300 920 L 282 1255 L 190 1250 Q 200 1000 215 760 Z" fill={u("negro")} />
          <path d="M 186 1240 L 286 1240 L 292 1340 Q 290 1376 240 1378 Q 176 1378 180 1340 Z" fill="#1c1410" />
          <path d="M 314 1240 L 414 1240 L 420 1340 Q 424 1378 360 1378 Q 310 1376 308 1340 Z" fill="#1c1410" />
        </g>
        <path d="M 192 1262 L 284 1262 M 316 1262 L 412 1262" stroke="#4a3a30" strokeWidth="5" opacity="0.7" />
        {/* torso musculoso */}
        <g filter={u("vol")}>
          <path d={`M 222 ${352 + resp / 2} Q 300 330 378 ${352 + resp / 2} Q 420 372 420 420 L 392 780 L 208 780 L 180 420 Q 180 372 222 ${352 + resp / 2} Z`} fill={u("piel")} />
        </g>
        <g fill="none" strokeLinecap="round">
          {/* pectorales: sombra inferior y brillo superior */}
          <path d="M 214 482 Q 256 512 298 490 M 386 482 Q 344 512 302 490" stroke="#7a4428" strokeWidth="9" opacity="0.5" />
          <path d="M 226 420 Q 258 404 290 414 M 374 420 Q 342 404 310 414" stroke="#ffe2c4" strokeWidth="6" opacity="0.45" />
          <path d="M 300 420 L 300 712" stroke="#8a5434" strokeWidth="5" opacity="0.55" />
          {/* abdominales */}
          {[548, 604, 660].map((yy) => (
            <g key={yy}>
              <path d={`M 262 ${yy} q 18 9 34 1 M 304 ${yy + 1} q 16 8 34 -1`} stroke="#7a4428" strokeWidth="5" opacity="0.5" />
              <path d={`M 268 ${yy + 14} q 14 -4 26 0 M 306 ${yy + 14} q 14 -4 26 0`} stroke="#ffe2c4" strokeWidth="3" opacity="0.35" />
            </g>
          ))}
          <path d="M 250 520 Q 244 620 262 700 M 350 520 Q 356 620 338 700" stroke="#7a4428" strokeWidth="5" opacity="0.4" />
          <ellipse cx="300" cy="700" rx="5" ry="7" fill="#7a4428" opacity="0.6" />
          {/* cicatriz de Mihawk: del hombro izquierdo de Zoro (derecha de la imagen) a la cadera contraria */}
          <path d="M 378 396 L 222 706" stroke="#9c4234" strokeWidth="12" />
          <path d="M 376 398 L 222 704" stroke="#e3907c" strokeWidth="3.5" opacity="0.9" />
          {Array.from({ length: 9 }, (_, i) => {
            const t = (i + 0.5) / 9;
            const cx = 378 - 156 * t;
            const cy = 396 + 310 * t;
            return <path key={i} d={`M ${cx - 9} ${cy - 4.5} L ${cx + 9} ${cy + 4.5}`} stroke="#9c4234" strokeWidth="3.5" />;
          })}
        </g>

        {/* túnica verde: cerrada bajo la faja, abierta en V sobre el pecho */}
        <g filter={u("vol")}>
          <path d={`M 404 360 Q 450 380 460 470 Q 478 780 ${494 + ondea} ${1150 + resp} L 300 ${1160 + resp} L 300 714 Q 378 500 348 350 Z`} fill={u("abrigo")} />
          <path d={`M 196 360 Q 150 380 140 470 Q 122 780 ${106 + ondea} ${1150 + resp} L 314 ${1162 + resp} L 304 790 L 300 714 Q 222 500 252 350 Z`} fill={u("abrigo")} />
        </g>
        {/* solapas con ribete oscuro */}
        <path d="M 252 350 Q 222 500 300 714 Q 378 500 348 350" stroke="#143222" strokeWidth="16" fill="none" />
        <path d="M 246 352 Q 214 500 294 712 M 354 352 Q 386 500 306 712" stroke="#5a9a6c" strokeWidth="3" opacity="0.6" fill="none" />
        {/* pliegues de la tela */}
        <g fill="none" strokeLinecap="round" opacity="0.45">
          <path d={`M 170 520 Q 150 820 ${136 + ondea} ${1130 + resp}`} stroke="#0c2416" strokeWidth="9" />
          <path d={`M 430 520 Q 450 820 ${466 + ondea} ${1130 + resp}`} stroke="#0c2416" strokeWidth="9" />
          <path d={`M 232 820 Q 226 980 ${220 + ondea / 2} ${1140 + resp} M 368 820 Q 380 980 ${392 + ondea / 2} ${1140 + resp}`} stroke="#0c2416" strokeWidth="6" />
          <path d={`M 312 800 L 314 ${1160 + resp}`} stroke="#0a1e12" strokeWidth="6" />
          <path d={`M 196 560 Q 180 800 ${170 + ondea} ${1100 + resp}`} stroke="#6fb488" strokeWidth="4" />
        </g>
        <path d={`M ${106 + ondea} ${1150 + resp} L 314 ${1162 + resp} L ${494 + ondea} ${1150 + resp}`} stroke="#0e2a1a" strokeWidth="7" fill="none" />

        {/* faja roja con el nudo y las puntas colgando */}
        <g filter={u("vol")}>
          <path d="M 192 716 Q 300 694 408 716 L 412 796 Q 300 774 188 796 Z" fill={u("faja")} />
          <path d={`M 236 770 Q 212 860 ${200 + ondea / 2} ${950 + resp} L ${232 + ondea / 2} ${956 + resp} Q 246 870 262 778 Z`} fill={u("faja")} />
          <path d={`M 254 772 Q 260 850 ${262 + ondea / 3} ${920 + resp} L ${290 + ondea / 3} ${916 + resp} Q 284 846 278 774 Z`} fill={u("faja")} />
          <ellipse cx="252" cy="760" rx="30" ry="24" fill={u("faja")} />
        </g>
        <path d="M 196 740 Q 300 720 404 740 M 194 770 Q 300 750 408 770" stroke="#6a1010" strokeWidth="4" opacity="0.5" fill="none" />
        <path d="M 230 750 Q 252 740 274 752" stroke="#ff8a7a" strokeWidth="3" opacity="0.6" fill="none" />

        {/* las tres espadas metidas en la faja (lado izquierdo de Zoro) */}
        {pose === "brazos" && (
          <g>
            <Espada x1={330} y1={712} x2={540} y2={1120} mango="#f4f2ea" guarda="#d8b24a" vaina="#f2efe6" />
            <Espada x1={350} y1={702} x2={580} y2={1090} mango="#8a1f2a" guarda="#c9a23a" vaina="#7a1420" />
            <Espada x1={370} y1={692} x2={610} y2={1060} mango="#3a1a50" guarda="#d8b24a" vaina="#18101e" />
          </g>
        )}

        {/* brazos */}
        {pose === "brazos" ? (
          <g>
            {/* brazos cruzados: mangas hasta el codo y antebrazos cruzados sobre el pecho */}
            <path d="M 196 370 Q 150 420 160 600" stroke={u("abrigo")} strokeWidth="78" strokeLinecap="round" fill="none" />
            <path d="M 404 370 Q 450 420 440 600" stroke={u("abrigo")} strokeWidth="78" strokeLinecap="round" fill="none" />
            {/* pañuelo negro atado al brazo izquierdo */}
            <path d="M 404 440 Q 444 428 482 446 L 478 488 Q 442 472 400 482 Z" fill="#141416" />
            <path d="M 476 452 l 22 -8 l -4 22 Z M 478 470 l 20 14 l -22 4 Z" fill="#141416" />
            <path d="M 410 448 Q 444 438 478 452" stroke="#4a4a56" strokeWidth="3" fill="none" />
            <path d="M 160 600 L 392 548" stroke={u("piel")} strokeWidth="58" strokeLinecap="round" filter={u("volC")} />
            <path d="M 440 600 L 208 552" stroke={u("piel")} strokeWidth="58" strokeLinecap="round" filter={u("volC")} />
            <path d="M 196 606 L 380 566 M 404 606 L 222 570" stroke="#7a4428" strokeWidth="5" opacity="0.35" />
            <path d="M 150 610 L 210 596 M 450 610 L 392 596" stroke="#24503a" strokeWidth="64" strokeLinecap="round" />
            <path d="M 150 584 L 206 572 M 450 584 L 394 572" stroke="#5a9a6c" strokeWidth="4" opacity="0.6" strokeLinecap="round" />
            <Puno x={398} y={540} r={28} fill={u("piel")} giro={-80} />
            <Puno x={204} y={546} r={28} fill={u("piel")} giro={80} />
          </g>
        ) : (
          <g>
            <path d="M 196 370 Q 120 470 80 620" stroke={u("abrigo")} strokeWidth="74" strokeLinecap="round" fill="none" />
            <path d="M 404 370 Q 480 470 520 620" stroke={u("abrigo")} strokeWidth="74" strokeLinecap="round" fill="none" />
            <rect x="410" y="452" width="90" height="32" rx="6" fill="#141416" transform="rotate(-28 455 468)" />
            <path d="M 486 440 l 26 -14 l 0 26 Z" fill="#141416" />
            {/* Kitetsu (roja) y Enma (morada) en las manos; Wado va en la boca */}
            <Espada x1={70} y1={650} x2={-260} y2={200} mango="#8a1f2a" guarda="#c9a23a" />
            <Espada x1={530} y1={650} x2={860} y2={200} mango="#3a1a50" guarda="#d8b24a" />
            <Puno x={74} y={644} r={30} fill={u("piel")} giro={30} filtro={u("volC")} />
            <Puno x={526} y={644} r={30} fill={u("piel")} giro={-30} filtro={u("volC")} />
          </g>
        )}

        {/* cabeza */}
        <g transform={`translate(0 ${resp / 2})`}>
          {/* cuello ancho con los tendones marcados */}
          <path d="M 252 262 L 348 262 L 358 352 Q 300 368 242 352 Z" fill="#cf946c" />
          <path d="M 252 270 Q 300 326 348 270 L 350 304 Q 300 336 250 304 Z" fill="#7a4428" opacity="0.45" />
          <path d="M 262 300 L 280 354 M 338 300 L 320 354" stroke="#8a5434" strokeWidth="4" opacity="0.5" />
          <path d="M 300 318 q -6 10 0 18" stroke="#8a5434" strokeWidth="3" opacity="0.5" fill="none" />
          {/* orejas */}
          <g filter={u("volC")}>
            <ellipse cx="229" cy="212" rx="14" ry="25" fill={u("piel")} />
            <ellipse cx="371" cy="212" rx="14" ry="25" fill={u("piel")} />
          </g>
          <path d="M 226 198 q -6 14 2 28 M 374 198 q 6 14 -2 28" stroke="#9a5e40" strokeWidth="3" fill="none" />
          {/* cara de mandíbula marcada */}
          <path d="M 230 146 C 228 196 232 236 248 266 L 276 300 Q 300 314 324 300 L 352 266 C 368 236 372 196 370 146 C 368 104 336 84 300 84 C 264 84 232 104 230 146 Z" fill={u("piel")} filter={u("volC")} />
          {/* sombras de la cara: lado derecho, pómulos, ojeras */}
          <path d="M 352 150 C 368 200 362 240 350 266 L 324 300 Q 312 308 300 310 Q 334 280 346 236 Q 354 196 352 150 Z" fill="#8a5434" opacity="0.35" />
          <path d="M 244 238 Q 254 262 272 276 M 356 238 Q 346 262 328 276" stroke="#9a5e40" strokeWidth="4" opacity="0.4" fill="none" strokeLinecap="round" />
          <path d="M 248 226 Q 266 234 286 228 M 314 228 Q 334 234 352 226" stroke="#9a5e40" strokeWidth="3" opacity="0.4" fill="none" />
          {/* tres pendientes de oro en la oreja izquierda (derecha de la imagen) */}
          {[222, 234, 246].map((yy, i) => (
            <g key={yy} transform={`rotate(${Math.sin(f / 10 + i) * 8} ${381} ${yy})`}>
              <circle cx="381" cy={yy} r="3" fill="none" stroke="#c99a1a" strokeWidth="2" />
              <path d={`M 381 ${yy + 3} q 7 9 0 17 q -7 -8 0 -17 Z`} fill="#ffd24a" stroke="#a87a10" strokeWidth="1.5" />
              <circle cx="379" cy={yy + 12} r="1.6" fill="#fff8d0" />
            </g>
          ))}
          {/* ojo derecho abierto, afilado (izquierda de la imagen), con parpadeo */}
          {f % 113 < 3 ? (
            <path d="M 240 212 Q 264 222 292 212" stroke="#141410" strokeWidth="5" fill="none" strokeLinecap="round" />
          ) : (
            <g>
              <clipPath id={`${id}ojo`}>
                <path d={ojoZ} />
              </clipPath>
              <path d={ojoZ} fill="#f4efe6" />
              <g clipPath={`url(#${id}ojo)`}>
                <circle cx={irisX} cy="209" r={irisR} fill="#3a3c36" />
                <circle cx={irisX} cy="209" r={irisR} fill="none" stroke="#141412" strokeWidth="2" />
                <circle cx={irisX} cy="210" r={irisR * 0.48} fill="#0a0a0a" />
                <circle cx={irisX - 3} cy="211" r="2" fill="#fff" />
                <path d="M 238 200 Q 266 196 294 204 L 294 208 Q 266 202 238 208 Z" fill="#5a3a2a" opacity="0.4" />
              </g>
              <path d={`M 237 214 Q 254 ${201 + 3 * a} 280 ${202 + 3 * a} Q 292 ${205 + 2 * a} 296 211`} stroke="#141410" strokeWidth="6.5" fill="none" strokeLinecap="round" />
              <path d="M 252 219 Q 270 223 288 214" stroke="#6a4030" strokeWidth="2" fill="none" />
              <path d="M 246 196 Q 268 188 290 196" stroke="#9a5e40" strokeWidth="2" opacity="0.6" fill="none" />
            </g>
          )}
          {/* ojo izquierdo cerrado, atravesado por la cicatriz vertical */}
          <path d="M 308 212 Q 330 221 356 209" stroke="#141410" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          <path d="M 346 214 l 6 6 M 338 217 l 4 7" stroke="#141410" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 335 166 Q 331 210 329 256" stroke="#a4584a" strokeWidth="6.5" fill="none" strokeLinecap="round" />
          <path d="M 334 168 Q 330 210 328 254" stroke="#e8a090" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.9" />
          {/* cejas gruesas y fruncidas */}
          {(() => {
            // cejas según la expresión: enfadado = más bajas y en pico; sorpresa = arqueadas arriba; perdido = una arriba y otra abajo
            const fruncida = "M 234 184 Q 262 184 294 198 L 290 208 Q 262 194 238 192 Z";
            const furiosa = "M 234 178 Q 262 186 296 205 L 290 213 Q 262 198 238 188 Z";
            const alta = "M 234 176 Q 262 166 292 180 L 290 188 Q 262 176 238 184 Z";
            const izq = c === "enfadado" ? furiosa : c === "sorpresa" || c === "perdido" ? alta : fruncida;
            const der = c === "enfadado" ? furiosa : c === "sorpresa" ? alta : fruncida;
            return (
              <>
                <path d={izq} fill="#1d4620" />
                <path d={der} fill="#1d4620" transform="translate(600 0) scale(-1 1)" />
              </>
            );
          })()}
          <path d="M 296 192 l 2 12 M 304 192 l -2 12" stroke="#9a5e40" strokeWidth="2.5" opacity="0.6" />
          {/* nariz con puente y brillo */}
          <path d="M 304 208 L 300 246 Q 306 254 314 248" stroke="#8a5434" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M 296 214 L 294 238" stroke="#ffe2c4" strokeWidth="3" opacity="0.5" strokeLinecap="round" />
          <path d="M 288 250 q 4 3 8 1" stroke="#8a5434" strokeWidth="2.5" fill="none" />
          {pose === "santoryu" ? (
            <g>
              {/* Wado Ichimonji en la boca, dientes apretados */}
              <path d="M 250 272 L 360 272" stroke="#f4f2ea" strokeWidth="16" strokeLinecap="round" />
              <path d="M 250 272 L 360 272" stroke="#000" strokeWidth="16" strokeDasharray="6 10" opacity="0.25" />
              <Espada x1={360} y1={272} x2={-180} y2={262} mango="#f4f2ea" guarda="#d8b24a" />
              <path d="M 266 264 L 336 264 L 330 282 L 272 282 Z" fill="#fbf8f0" stroke="#5a2a1a" strokeWidth="2.5" />
              <path d="M 280 264 v 18 M 292 264 v 18 M 304 264 v 18 M 316 264 v 18 M 268 273 h 64" stroke="#b8a898" strokeWidth="1.5" />
            </g>
          ) : c === "enfadado" ? (
            <g>
              {/* grito con los dientes */}
              <path d="M 266 264 Q 300 256 334 264 Q 328 302 300 304 Q 272 302 266 264 Z" fill="#3a1010" />
              <path d="M 269 265 Q 300 259 331 265 L 329 274 Q 300 269 271 274 Z" fill="#fbf8f0" />
              <path d="M 280 297 Q 300 290 320 297 L 318 301 Q 300 305 282 301 Z" fill="#fbf8f0" />
              <ellipse cx="300" cy="292" rx="13" ry="5" fill="#b04848" />
            </g>
          ) : c === "sorpresa" ? (
            <ellipse cx="300" cy="280" rx="9" ry="12" fill="#3a1010" />
          ) : c === "perdido" ? (
            <path d="M 274 278 q 9 -7 17 0 t 17 0 t 17 0" stroke="#4a2414" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          ) : c === "sonrisa" ? (
            <g>
              <path d="M 270 276 Q 300 286 332 266" stroke="#4a2414" strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d="M 330 262 q 6 4 4 10" stroke="#8a5434" strokeWidth="2.5" fill="none" />
              <path d="M 284 286 Q 300 290 316 284" stroke="#b07050" strokeWidth="2.5" fill="none" opacity="0.7" />
            </g>
          ) : (
            <g>
              <path d="M 272 276 L 328 272" stroke="#4a2414" strokeWidth="5" strokeLinecap="round" />
              <path d="M 284 286 Q 300 290 316 286" stroke="#b07050" strokeWidth="2.5" fill="none" opacity="0.7" />
            </g>
          )}
          {c === "enfadado" && (
            // vena de enfado de anime en la frente
            <g stroke="#d8202a" strokeWidth="4" fill="none" strokeLinecap="round">
              <path d="M 248 170 q 6 6 12 0 M 248 182 q 6 -6 12 0 M 246 172 q 6 6 0 12 M 262 172 q -6 6 0 12" />
            </g>
          )}
          {(c === "perdido" || c === "sorpresa") && <path d="M 380 150 q -11 20 0 29 q 11 -9 0 -29 Z" fill="#bfe8ff" stroke="#3a6a9a" strokeWidth="2.5" />}
          {/* sombra del pelo sobre la frente */}
          <path d="M 238 154 L 248 170 L 258 148 L 270 166 L 282 144 L 294 162 L 306 142 L 318 164 L 330 144 L 340 166 L 350 150 L 358 170 L 366 154 L 366 176 Q 300 186 238 176 Z" fill="#6a3a20" opacity="0.3" />
          {/* pelo verde corto, rapado a los lados, con mechones */}
          <path
            d="M 222 186 Q 210 128 232 100 Q 258 66 300 62 Q 344 62 368 98 Q 390 128 378 186 Q 374 164 366 150 L 358 166 L 350 146 L 340 162 L 330 140 L 318 160 L 306 138 L 294 158 L 282 140 L 270 162 L 258 144 L 248 166 L 238 150 Q 226 164 222 186 Z"
            fill={u("pelo")}
            filter={u("vol")}
          />
          <g fill="none" strokeLinecap="round">
            {Array.from({ length: 14 }, (_, i) => {
              const t = (i + 0.5 * Math.sin(i * 3.7)) / 13;
              const x0 = 236 + t * 128;
              const y0 = 74 + Math.abs(t - 0.5) * 50;
              const dx = (t - 0.5) * 34;
              return (
                <path key={i} d={`M ${x0} ${y0} Q ${x0 + dx * 0.6} ${y0 + 34} ${x0 + dx} ${y0 + 44 + ((i * 5) % 4) * 9}`} stroke={i % 4 === 1 ? "#b8ee96" : "#22602a"} strokeWidth={i % 4 === 1 ? 2.5 : 3} opacity={i % 4 === 1 ? 0.5 : 0.4} />
              );
            })}
            <path d="M 252 98 Q 290 80 340 94" stroke="#d4ffb8" strokeWidth="5" opacity="0.45" />
          </g>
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
