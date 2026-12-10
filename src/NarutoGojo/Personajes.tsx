// Naruto y Gojo dibujados a mano en SVG (fan art) con el mismo acabado que Tanjiro/Zoro: contorno de tinta,
// sombreado cel (Volumen), luz de contorno, aura y expresiones. Lienzo 600 × 1400, se colocan por los pies (x, y).
import React from "react";
import { pts, Puno, puntas, Tinta, Volumen } from "../Zenitsu/Personajes";

const rnd = (n: number) => ((Math.sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;

// filtros comunes: brillo, sombra suave, luz de contorno y aura
export const Filtros: React.FC<{ id: string; luzBorde: string; aura: string }> = ({ id, luzBorde, aura }) => (
  <>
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
    <filter id={`${id}tinte`} x="-5%" y="-5%" width="110%" height="110%">
      <feFlood floodColor={aura} />
      <feComposite in2="SourceAlpha" operator="in" />
    </filter>
    <Volumen id={`${id}vol`} />
    <Volumen id={`${id}volC`} borde={7} fuerza={0.8} />
    <Tinta id={id} />
  </>
);

// ojo de anime en capas (iris con degradado, pupila, sombra del párpado, brillos y pestañas)
export const OjoAnime: React.FC<{
  id: string;
  s: number; // -1 izquierdo de la imagen, +1 derecho
  cx: number; // centro de la cara
  y: number;
  a: number; // >0 más cerrado, <0 más abierto
  iris: string; // id del degradado
  irisR: number;
  pupila?: "redonda" | "raja";
  pestana?: string;
}> = ({ id, s, cx, y, a, iris, irisR, pupila = "redonda", pestana = "#1a0e0b" }) => {
  const X = (d: number) => (cx + s * d).toFixed(1);
  const forma = `M ${X(60)} ${y} C ${X(54)} ${y - 16 + 8 * a} ${X(30)} ${y - 22 + 12 * a} ${X(12)} ${y - 12 + 5 * a} C ${X(7)} ${y - 4} ${X(9)} ${y + 6} ${X(18)} ${y + 12} C ${X(32)} ${y + 18} ${X(50)} ${y + 12} ${X(60)} ${y} Z`;
  return (
    <g>
      <clipPath id={`${id}o${s}`}>
        <path d={forma} />
      </clipPath>
      <path d={forma} fill="#fffaf4" />
      <g clipPath={`url(#${id}o${s})`}>
        <ellipse cx={X(31)} cy={y} rx={irisR} ry={irisR * 1.18} fill={`url(#${iris})`} />
        <ellipse cx={X(31)} cy={y} rx={irisR} ry={irisR * 1.18} fill="none" stroke="#10141e" strokeWidth="2" />
        {pupila === "raja" ? (
          <rect x={Number(X(31)) - irisR * 0.8} y={y - 2.5} width={irisR * 1.6} height={5} rx={2.5} fill="#140404" />
        ) : (
          <ellipse cx={X(31)} cy={y + 1} rx={irisR * 0.38} ry={irisR * 0.5} fill="#08101e" />
        )}
        <path d={`M ${X(64)} ${y - 32} L ${X(4)} ${y - 32} L ${X(4)} ${y - 9 + 6 * a} Q ${X(32)} ${y - 16 + 10 * a} ${X(64)} ${y - 6 + 6 * a} Z`} fill="#2a2a50" opacity="0.3" />
        <circle cx={X(31 + 5 * s)} cy={y - 7} r={irisR * 0.3} fill="#fff" />
        <circle cx={X(31 - 5 * s)} cy={y + 8} r={2} fill="#fff" opacity="0.85" />
      </g>
      {pestana !== "#1a0e0b" && (
        <path d={`M ${X(63)} ${y + 2} C ${X(56)} ${y - 18 + 8 * a} ${X(30)} ${y - 26 + 12 * a} ${X(9)} ${y - 13 + 5 * a}`} stroke="#2a3040" strokeWidth="9" fill="none" strokeLinecap="round" />
      )}
      <path d={`M ${X(63)} ${y + 2} C ${X(56)} ${y - 18 + 8 * a} ${X(30)} ${y - 26 + 12 * a} ${X(9)} ${y - 13 + 5 * a}`} stroke={pestana} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d={`M ${X(64)} ${y + 3} L ${X(71)} ${y - 8} L ${X(58)} ${y - 6} Z`} fill={pestana} stroke="#2a3040" strokeWidth="2" />
      <path d={`M ${X(52)} ${y + 9} Q ${X(36)} ${y + 19} ${X(20)} ${y + 14}`} stroke="#5a3a30" strokeWidth="2.2" fill="none" />
    </g>
  );
};

const Gota: React.FC<{ x: number; y: number }> = ({ x, y }) => <path d={`M ${x} ${y} q -11 20 0 29 q 11 -9 0 -29 Z`} fill="#bfe8ff" stroke="#3a6a9a" strokeWidth="2.5" />;

// ======================= NARUTO =======================
export type CaraNaruto = "serio" | "sonrisa" | "contento" | "decidido" | "sorpresa" | "enfadado" | "susto";

export const Naruto: React.FC<{
  id: string;
  f: number;
  x: number;
  y: number;
  alto: number;
  pose?: "reposo" | "rasengan" | "sello" | "golpe";
  cara?: CaraNaruto;
  modo?: "normal" | "kurama" | "barion";
  brillo?: number;
  aura?: string;
  opacidad?: number;
  espejo?: boolean;
  luzBorde?: string;
}> = ({ id, f, x, y, alto, pose = "reposo", cara = "serio", modo = "normal", brillo = 0, aura, opacidad = 1, espejo, luzBorde = "#ffd9a0" }) => {
  const k = alto / 1400;
  const resp = Math.sin(f / 18) * 4;
  const u = (s: string) => `url(#${id}${s})`;
  const AURA = aura ?? (modo === "barion" ? "#ff5a1a" : "#ffc81a");
  const zorro = modo !== "normal";
  const cerrados = cara === "contento" || (cara === "serio" && f % 89 < 3);
  const a = cara === "decidido" || cara === "enfadado" ? 1 : cara === "sorpresa" || cara === "susto" ? -0.6 : 0;
  const irisR = cara === "sorpresa" || cara === "susto" ? 9 : 14;
  const X = (s: number, d: number) => 300 + s * d;
  const v = (i: number) => Math.sin(f / 14 + i) * 2;
  const flequillo: [number, number, number, number, number][] = [
    [226, 128, 200 + v(1), 238, 12],
    [244, 120, 230 + v(2), 200, 12],
    [356, 120, 370 + v(3), 200, 12],
    [374, 128, 400 + v(4), 238, 12],
  ];
  const espiga = (x0: number, y0: number, tx: number, ty: number, w: number) =>
    `M ${x0 - w} ${y0} Q ${(x0 - w + tx) / 2 - 5} ${(y0 + ty) / 2} ${tx} ${ty} Q ${(x0 + w + tx) / 2 + 5} ${(y0 + ty) / 2} ${x0 + w} ${y0} Z`;
  const ceja = (s: number) => {
    const P = (d: number) => X(s, d);
    if (cara === "sorpresa") return `M ${P(62)} 176 Q ${P(36)} 158 ${P(12)} 168 L ${P(14)} 175 Q ${P(36)} 166 ${P(60)} 183 Z`;
    if (cara === "susto") return `M ${P(62)} 184 Q ${P(36)} 168 ${P(12)} 166 L ${P(14)} 173 Q ${P(36)} 176 ${P(60)} 190 Z`;
    if (cara === "decidido" || cara === "enfadado") return `M ${P(64)} 176 Q ${P(38)} 178 ${P(12)} 194 L ${P(16)} 201 Q ${P(38)} 188 ${P(62)} 184 Z`;
    if (cara === "contento" || cara === "sonrisa") return `M ${P(62)} 180 Q ${P(36)} 166 ${P(12)} 176 L ${P(14)} 182 Q ${P(36)} 174 ${P(60)} 187 Z`;
    return `M ${P(62)} 182 Q ${P(36)} 171 ${P(12)} 184 L ${P(14)} 191 Q ${P(36)} 180 ${P(60)} 189 Z`;
  };
  const brazoReposo = (s: number) => (
    <g>
      <path d={`M ${X(s, 100)} 384 Q ${X(s, 146)} 540 ${X(s, 132)} 700`} stroke={u("naranja")} strokeWidth="70" strokeLinecap="round" fill="none" />
      <path d={`M ${X(s, 100)} 384 Q ${X(s, 128)} 420 ${X(s, 138)} 470`} stroke={u("negro")} strokeWidth="74" strokeLinecap="round" fill="none" />
      <path d={`M ${X(s, 118)} 690 L ${X(s, 146)} 690`} stroke="#c45008" strokeWidth="10" />
      <Puno x={X(s, 132)} y={728} r={28} fill={u("piel")} giro={s * -90} filtro={u("volC")} />
    </g>
  );
  return (
    <svg
      viewBox="0 0 600 1400"
      width={600 * k}
      height={alto}
      style={{ position: "absolute", left: x - 300 * k, top: y - alto, overflow: "visible", opacity: opacidad, transform: espejo ? "scaleX(-1)" : undefined }}
    >
      <defs>
        <radialGradient id={`${id}piel`} cx="42%" cy="36%" r="72%">
          <stop offset="0" stopColor="#ffe6cf" />
          <stop offset="0.55" stopColor="#f2bf96" />
          <stop offset="1" stopColor="#c8865e" />
        </radialGradient>
        <radialGradient id={`${id}pelo`} gradientUnits="userSpaceOnUse" cx="300" cy="150" r="190">
          <stop offset="0" stopColor="#fff7b0" />
          <stop offset="0.55" stopColor="#ffd83a" />
          <stop offset="0.85" stopColor="#f6b51c" />
          <stop offset="1" stopColor="#e8900e" />
        </radialGradient>
        <linearGradient id={`${id}naranja`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffa448" />
          <stop offset="0.5" stopColor="#f47a14" />
          <stop offset="1" stopColor="#c45208" />
        </linearGradient>
        <linearGradient id={`${id}negro`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a3d4f" />
          <stop offset="0.4" stopColor="#15161e" />
          <stop offset="1" stopColor="#262a3e" />
        </linearGradient>
        <linearGradient id={`${id}metal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f8ff" />
          <stop offset="0.5" stopColor="#b8c2d2" />
          <stop offset="1" stopColor="#7a8496" />
        </linearGradient>
        <linearGradient id={`${id}iris`} x1="0" y1="0" x2="0" y2="1">
          {zorro ? (
            <>
              <stop offset="0" stopColor="#7a2a04" />
              <stop offset="0.45" stopColor="#f07a10" />
              <stop offset="1" stopColor="#ffe060" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#0a2a6a" />
              <stop offset="0.45" stopColor="#2a8ae8" />
              <stop offset="1" stopColor="#a8e4ff" />
            </>
          )}
        </linearGradient>
        <radialGradient id={`${id}ras`}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor="#bff0ff" />
          <stop offset="0.75" stopColor="#3ab0ff" />
          <stop offset="1" stopColor="#1a5aff" stopOpacity="0" />
        </radialGradient>
        <Filtros id={id} luzBorde={luzBorde} aura={AURA} />
      </defs>

      <ellipse cx="300" cy="1385" rx="230" ry="24" fill="#000" opacity="0.45" filter={u("sua")} />
      {(brillo > 0 || zorro) && (
        <use href={`#${id}cuerpo`} filter={u("aura")} opacity={(zorro ? 1.2 : 1.4 * brillo) * (0.75 + 0.25 * Math.sin(f / 3))} style={{ mixBlendMode: "screen" }} />
      )}
      {/* cintas de la bandana ondeando detrás de la cabeza */}
      <g transform={`translate(0 ${resp / 2})`}>
        <path d={`M 372 150 Q 430 ${150 + Math.sin(f / 7) * 14} ${492} ${178 + Math.sin(f / 6) * 20} L ${488} ${200 + Math.sin(f / 6) * 20} Q 430 ${172 + Math.sin(f / 7) * 14} 370 166 Z`} fill="#16161e" />
        <path d={`M 372 156 Q 420 ${190 + Math.sin(f / 8) * 12} ${470} ${236 + Math.sin(f / 7) * 18} L ${458} ${252 + Math.sin(f / 7) * 18} Q 412 ${204 + Math.sin(f / 8) * 12} 370 170 Z`} fill="#16161e" />
      </g>

      <g id={`${id}cuerpo`} filter={u("tinta")}>
        {/* piernas: pantalón naranja, bajos negros, sandalias y la venda con el portakunai */}
        <g filter={u("vol")}>
          <path d="M 212 770 L 388 770 Q 404 1000 412 1250 L 318 1255 L 300 940 L 282 1255 L 188 1250 Q 196 1000 212 770 Z" fill={u("naranja")} />
          <path d="M 186 1236 L 288 1240 L 290 1268 L 184 1266 Z M 314 1240 L 414 1236 L 416 1266 L 312 1268 Z" fill="#1c1c26" />
          <path d="M 184 1266 L 290 1268 L 294 1346 Q 292 1380 240 1380 Q 174 1380 178 1346 Z" fill="#2a2a36" />
          <path d="M 312 1268 L 416 1266 L 422 1346 Q 426 1380 360 1380 Q 308 1380 306 1346 Z" fill="#2a2a36" />
          <path d="M 196 880 L 286 884 L 286 940 L 194 936 Z" fill="#f4f2ea" />
          <rect x="204" y="902" width="56" height="62" rx="8" fill="#1c1c26" />
        </g>
        <g fill="none" strokeLinecap="round" opacity="0.5">
          <path d="M 250 800 Q 228 1000 214 1230 M 350 800 Q 372 1000 386 1230" stroke="#a84006" strokeWidth="6" />
          <path d="M 202 1310 Q 236 1300 270 1312 M 330 1312 Q 364 1300 398 1310" stroke="#ffe6cf" strokeWidth="4" />
        </g>
        <path d="M 200 892 L 284 896 M 198 922 L 284 926" stroke="#c8c2b4" strokeWidth="3" />
        {/* chaqueta naranja con la parte de arriba negra */}
        <g filter={u("vol")}>
          <path d={`M 212 ${364 + resp / 2} Q 300 344 388 ${364 + resp / 2} Q 426 384 424 434 L 404 804 L 196 804 L 176 434 Q 174 384 212 ${364 + resp / 2} Z`} fill={u("naranja")} />
          <path d={`M 212 ${364 + resp / 2} Q 300 344 388 ${364 + resp / 2} Q 426 384 424 434 L 422 476 Q 300 526 178 476 L 176 434 Q 174 384 212 ${364 + resp / 2} Z`} fill={u("negro")} />
          <path d="M 196 776 L 404 776 L 406 808 L 194 808 Z" fill="#d85e0c" />
        </g>
        <path d="M 300 360 L 300 804" stroke="#2a1a10" strokeWidth="4" />
        <path d="M 296 360 L 296 804" stroke="#ffd0a0" strokeWidth="2" opacity="0.6" />
        <path d="M 226 640 Q 250 660 276 652 M 324 652 Q 350 660 374 640" stroke="#a84006" strokeWidth="5" fill="none" />
        {/* remolino rojo del clan Uzumaki en el hombro */}
        <path d="M 404 420 m -16 0 a 16 16 0 1 1 16 16 a 10 10 0 1 1 -10 -10 a 5 5 0 1 1 5 5" stroke="#d8281e" strokeWidth="5" fill="none" />
        {/* cuello alto con la cremallera */}
        <path d="M 246 320 L 354 320 L 362 382 Q 300 398 238 382 Z" fill={u("naranja")} />
        <path d="M 246 320 L 354 320 L 356 338 Q 300 350 244 338 Z" fill="#1c1c26" />
        <rect x="292" y="350" width="16" height="30" rx="4" fill="#e8e8f0" />
        <circle cx="300" cy="374" r="5" fill="#9aa4b4" />

        {/* brazos */}
        {pose === "reposo" && (
          <>
            {brazoReposo(-1)}
            {brazoReposo(1)}
          </>
        )}
        {pose === "rasengan" && (
          <>
            {brazoReposo(1)}
            <path d="M 200 384 Q 120 450 40 540" stroke={u("naranja")} strokeWidth="70" strokeLinecap="round" fill="none" />
            <path d="M 200 384 Q 170 410 150 440" stroke={u("negro")} strokeWidth="74" strokeLinecap="round" fill="none" />
            <Puno x={30} y={556} r={30} fill={u("piel")} giro={60} filtro={u("volC")} />
          </>
        )}
        {pose === "golpe" && (
          <>
            {brazoReposo(1)}
            <path d="M 200 384 Q 100 400 -10 400" stroke={u("naranja")} strokeWidth="72" strokeLinecap="round" fill="none" />
            <path d="M 200 384 Q 170 388 140 392" stroke={u("negro")} strokeWidth="76" strokeLinecap="round" fill="none" />
            <Puno x={-40} y={400} r={34} fill={u("piel")} giro={90} filtro={u("volC")} />
          </>
        )}
        {pose === "sello" && (
          <>
            {/* sello de los clones: los dos índices cruzados delante del pecho */}
            {[-1, 1].map((s) => (
              <g key={s}>
                <path d={`M ${X(s, 100)} 384 Q ${X(s, 140)} 520 ${X(s, 110)} 610 L ${X(s, 24)} 570`} stroke={u("naranja")} strokeWidth="64" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <path d={`M ${X(s, 100)} 384 Q ${X(s, 128)} 420 ${X(s, 136)} 466`} stroke={u("negro")} strokeWidth="70" strokeLinecap="round" fill="none" />
              </g>
            ))}
            <Puno x={282} y={560} r={28} fill={u("piel")} giro={-90} filtro={u("volC")} />
            <Puno x={318} y={568} r={28} fill={u("piel")} giro={90} filtro={u("volC")} />
            <path d="M 300 560 L 300 500 M 280 520 L 320 520" stroke="#f2bf96" strokeWidth="13" strokeLinecap="round" />
            <path d="M 300 560 L 300 500 M 280 520 L 320 520" stroke="#1a0e0b" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          </>
        )}
        {/* marcas negras del manto del zorro */}
        {zorro && (
          <g stroke="#14100c" strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.85">
            <path d="M 214 520 Q 260 540 300 520 Q 340 540 386 520" />
            <circle cx="300" cy="610" r="22" />
            <path d="M 300 588 L 300 470 M 230 700 l 40 20 M 370 700 l -40 20" />
          </g>
        )}

        {/* cabeza */}
        <g transform={`translate(0 ${resp / 2})`}>
          <path d="M 264 266 L 336 266 L 342 340 Q 300 354 258 340 Z" fill="#e0a678" />
          <path d="M 262 274 Q 300 322 338 274 L 340 304 Q 300 330 260 304 Z" fill="#8a4a2a" opacity="0.45" />
          {/* melena de atrás en punta */}
          <polygon
            points={pts(
              puntas(300, 150, 120, 110, 12, 66, f, -212, 32).map(([px, py], i) => {
                const e = i % 2 ? 1 + 0.2 * Math.sin(i * 1.9) : 1;
                return [300 + (px - 300) * e, 150 + (py - 150) * e];
              }),
            )}
            fill={u("pelo")}
            filter={u("vol")}
          />
          {/* orejas */}
          <g filter={u("volC")}>
            <ellipse cx="226" cy="212" rx="14" ry="23" fill={u("piel")} />
            <ellipse cx="374" cy="212" rx="14" ry="23" fill={u("piel")} />
          </g>
          {/* cara redonda */}
          <path d="M 226 150 C 224 205 232 240 250 266 C 266 290 282 302 300 304 C 318 302 334 290 350 266 C 368 240 376 205 374 150 C 372 106 340 86 300 86 C 260 86 228 106 226 150 Z" fill={u("piel")} filter={u("volC")} />
          <path d="M 360 150 C 374 205 366 242 350 266 C 334 290 318 302 300 304 C 326 280 352 240 360 150 Z" fill="#b8704a" opacity="0.3" />
          {zorro && <path d="M 234 206 Q 270 182 290 214 M 366 206 Q 330 182 310 214" stroke="#e85a1a" strokeWidth="10" opacity="0.55" fill="none" />}
          {/* bigotes de zorro: tres en cada mejilla */}
          {[-1, 1].map((s) => (
            <g key={s} stroke="#5a3018" strokeWidth={zorro ? 4.5 : 3} strokeLinecap="round">
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M ${X(s, 62)} ${234 + i * 10} L ${X(s, 40)} ${237 + i * 8}`} />
              ))}
            </g>
          ))}
          {/* ojos */}
          {[-1, 1].map((s) =>
            cerrados ? (
              <path key={s} d={cara === "contento" ? `M ${X(s, 58)} 214 Q ${X(s, 34)} 192 ${X(s, 10)} 214` : `M ${X(s, 58)} 206 Q ${X(s, 34)} 220 ${X(s, 10)} 206`} stroke="#1a0e0b" strokeWidth="6" fill="none" strokeLinecap="round" />
            ) : (
              <OjoAnime key={s} id={id} s={s} cx={300} y={208} a={a} iris={`${id}iris`} irisR={irisR} pupila={zorro ? "raja" : "redonda"} />
            ),
          )}
          {[-1, 1].map((s) => (
            <path key={s} d={ceja(s)} fill="#c8861a" />
          ))}
          {/* nariz y boca */}
          <path d="M 304 226 Q 308 240 300 246" stroke="#b0704a" strokeWidth="3" fill="none" strokeLinecap="round" />
          {cara === "contento" ? (
            <g>
              <path d="M 254 260 Q 300 318 346 260 Q 300 274 254 260 Z" fill="#5a1414" />
              <path d="M 258 261 Q 300 274 342 261 L 336 272 Q 300 282 264 272 Z" fill="#fff" />
              <ellipse cx="300" cy="294" rx="16" ry="7" fill="#d0605a" />
            </g>
          ) : cara === "sonrisa" ? (
            <g>
              <path d="M 264 266 Q 300 300 336 266 Q 300 280 264 266 Z" fill="#5a1414" />
              <path d="M 268 267 Q 300 280 332 267 L 328 275 Q 300 284 272 275 Z" fill="#fff" />
            </g>
          ) : cara === "decidido" ? (
            <g>
              <path d="M 270 264 Q 300 258 330 264 L 326 282 Q 300 286 274 282 Z" fill="#fbf8f0" stroke="#3a1410" strokeWidth="2.5" />
              <path d="M 272 273 L 328 273 M 284 262 v 22 M 300 260 v 24 M 316 262 v 22" stroke="#a89890" strokeWidth="1.5" />
            </g>
          ) : cara === "enfadado" ? (
            <g>
              <path d="M 266 260 Q 300 252 334 260 Q 326 302 300 304 Q 274 302 266 260 Z" fill="#3a1010" />
              <path d="M 269 261 Q 300 255 331 261 L 329 270 Q 300 265 271 270 Z" fill="#fff" />
              <path d="M 274 268 l 5 9 l 5 -8 M 316 268 l 5 9 l 5 -8" fill="#fff" />
              <ellipse cx="300" cy="292" rx="13" ry="5" fill="#b04848" />
            </g>
          ) : cara === "sorpresa" ? (
            <ellipse cx="300" cy="274" rx="9" ry="12" fill="#4a1414" />
          ) : cara === "susto" ? (
            <path d="M 276 274 q 8 -6 16 0 t 16 0 t 16 0" stroke="#5a2a1a" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M 284 270 Q 300 266 316 270" stroke="#7a3a2e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          )}
          {cara === "susto" && <Gota x={372} y={150} />}
          {/* casquete de pelo, bandana con la placa de la Hoja y mechones por delante */}
          <path className="sin" d="M 214 152 Q 210 66 300 54 Q 390 66 386 152 Z" fill={u("pelo")} filter={u("vol")} />
          <path d="M 220 130 Q 300 112 380 130 L 380 164 Q 300 148 220 164 Z" fill="#16161e" />
          <rect x="246" y="116" width="108" height="50" rx="10" fill={u("metal")} />
          {[[254, 124], [346, 124], [254, 158], [346, 158]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={3} fill="#5a6476" />
          ))}
          <path d="M 304 156 q -16 -2 -16 -16 q 0 -12 12 -12 q 10 0 10 9 q 0 7 -7 7 q -5 0 -5 -5 M 304 156 l 18 -20" stroke="#3a4250" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M 252 122 L 346 122" stroke="#fff" strokeWidth="3" opacity="0.7" />
          <g filter={u("vol")}>
            {flequillo.map(([x0, y0, tx, ty, w], i) => (
              <path key={i} d={espiga(x0, y0, tx, ty, w)} fill={u("pelo")} />
            ))}
          </g>
          <path d="M 250 74 Q 270 64 290 64 M 316 66 Q 336 70 350 82" stroke="#fffbe0" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
          {/* orejas de fuego del modo Barión */}
          {modo === "barion" &&
            [-1, 1].map((s) => (
              <path key={s} d={`M ${X(s, 70)} 70 Q ${X(s, 110)} ${-10 + Math.sin(f / 3 + s) * 8} ${X(s, 96)} ${-60 + Math.sin(f / 4) * 10} Q ${X(s, 70)} 0 ${X(s, 40)} 60 Z`} fill="#ff7a1a" opacity="0.9" />
            ))}
        </g>
      </g>
      <use href={`#${id}cuerpo`} filter={u("borde")} opacity="0.9" />
      {zorro && <use href={`#${id}cuerpo`} filter={u("tinte")} opacity={modo === "barion" ? 0.32 : 0.28} style={{ mixBlendMode: "screen" }} />}

      {/* rasengan: esfera azul con remolinos y destello */}
      {pose === "rasengan" && (
        <g>
          <circle cx="-30" cy="530" r={110 + Math.sin(f / 2) * 6} fill={u("ras")} filter={u("glow")} />
          <circle cx="-30" cy="530" r="72" fill={u("ras")} />
          {Array.from({ length: 5 }, (_, i) => (
            <path
              key={i}
              d={`M -30 530 m -64 0 a 64 ${30 + i * 6} ${f * 25 + i * 36} 1 1 128 0`}
              transform={`rotate(${f * 30 + i * 72} -30 530)`}
              stroke="#fff"
              strokeWidth="3"
              fill="none"
              opacity="0.75"
            />
          ))}
        </g>
      )}
      {/* llamas que suben en los modos del zorro */}
      {zorro &&
        Array.from({ length: 16 }, (_, i) => {
          const vida = ((f * (0.8 + rnd(i) * 0.6) + rnd(i + 9) * 100) % 50) / 50;
          return <ellipse key={i} cx={140 + rnd(i + 3) * 320 + Math.sin(f / 6 + i) * 10} cy={1300 - vida * 1250} rx={8 + rnd(i + 5) * 10} ry={18 + rnd(i + 7) * 16} fill={AURA} opacity={(1 - vida) * 0.7} style={{ mixBlendMode: "screen" }} />;
        })}
    </svg>
  );
};

// ======================= GOJO =======================
export type CaraGojo = "serio" | "sonrisa" | "contento" | "sorpresa";

export const Gojo: React.FC<{
  id: string;
  f: number;
  x: number;
  y: number;
  alto: number;
  pose?: "bolsillos" | "dedos" | "orbe";
  orbe?: string; // color del orbe (azul, rojo o morado)
  venda?: boolean; // con la venda puesta o mostrando los Seis Ojos
  cara?: CaraGojo;
  brillo?: number;
  aura?: string;
  opacidad?: number;
  espejo?: boolean;
  luzBorde?: string;
}> = ({ id, f, x, y, alto, pose = "bolsillos", orbe = "#3a8aff", venda = true, cara = "sonrisa", brillo = 0, aura = "#7ad8ff", opacidad = 1, espejo, luzBorde = "#cfe4ff" }) => {
  const k = alto / 1400;
  const resp = Math.sin(f / 22) * 3;
  const u = (s: string) => `url(#${id}${s})`;
  const X = (s: number, d: number) => 300 + s * d;
  const a = cara === "sorpresa" ? -0.6 : cara === "serio" ? 0.5 : 0.2;
  return (
    <svg
      viewBox="0 0 600 1400"
      width={600 * k}
      height={alto}
      style={{ position: "absolute", left: x - 300 * k, top: y - alto, overflow: "visible", opacity: opacidad, transform: espejo ? "scaleX(-1)" : undefined }}
    >
      <defs>
        <radialGradient id={`${id}piel`} cx="42%" cy="36%" r="72%">
          <stop offset="0" stopColor="#fff2e6" />
          <stop offset="0.55" stopColor="#f6d6c0" />
          <stop offset="1" stopColor="#d4a48a" />
        </radialGradient>
        <radialGradient id={`${id}pelo`} gradientUnits="userSpaceOnUse" cx="290" cy="110" r="190">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#eef2fa" />
          <stop offset="1" stopColor="#b4c0d6" />
        </radialGradient>
        <linearGradient id={`${id}traje`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a3f62" />
          <stop offset="0.35" stopColor="#1a1c30" />
          <stop offset="0.75" stopColor="#11121f" />
          <stop offset="1" stopColor="#2c3050" />
        </linearGradient>
        <linearGradient id={`${id}iris`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a6ac8" />
          <stop offset="0.5" stopColor="#5ad0ff" />
          <stop offset="1" stopColor="#e8fbff" />
        </linearGradient>
        <radialGradient id={`${id}orbe`}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.4" stopColor={orbe} />
          <stop offset="1" stopColor={orbe} stopOpacity="0" />
        </radialGradient>
        <Filtros id={id} luzBorde={luzBorde} aura={aura} />
      </defs>

      <ellipse cx="300" cy="1385" rx="210" ry="22" fill="#000" opacity="0.45" filter={u("sua")} />
      {brillo > 0 && <use href={`#${id}cuerpo`} filter={u("aura")} opacity={1.3 * brillo * (0.75 + 0.25 * Math.sin(f / 3))} style={{ mixBlendMode: "screen" }} />}

      <g id={`${id}cuerpo`} filter={u("tinta")}>
        {/* piernas largas y zapatos */}
        <g filter={u("vol")}>
          <path d="M 222 900 L 378 900 Q 388 1100 392 1330 L 312 1334 L 300 1000 L 288 1334 L 208 1330 Q 212 1100 222 900 Z" fill={u("traje")} />
          <path d="M 200 1326 L 292 1328 L 294 1352 Q 292 1382 240 1382 Q 186 1382 190 1352 Z" fill="#0c0c12" />
          <path d="M 308 1328 L 400 1326 L 410 1352 Q 414 1382 360 1382 Q 306 1382 306 1352 Z" fill="#0c0c12" />
        </g>
        <path d="M 206 1340 Q 236 1334 266 1342 M 334 1342 Q 364 1334 394 1340" stroke="#8a90b0" strokeWidth="3" opacity="0.6" />
        {/* chaqueta larga del uniforme */}
        <g filter={u("vol")}>
          <path d={`M 208 ${352 + resp / 2} Q 300 332 392 ${352 + resp / 2} Q 428 372 426 424 L 422 1000 L 178 1000 L 174 424 Q 172 372 208 ${352 + resp / 2} Z`} fill={u("traje")} />
        </g>
        <path d="M 300 360 L 300 1000" stroke="#05060c" strokeWidth="5" opacity="0.8" />
        <path d="M 304 360 L 304 1000" stroke="#5a6090" strokeWidth="2" opacity="0.5" />
        <path d="M 300 900 L 300 1000" stroke="#000" strokeWidth="9" />
        <path d="M 196 520 Q 186 760 190 990 M 404 520 Q 414 760 410 990" stroke="#05060c" strokeWidth="6" opacity="0.45" fill="none" />
        {/* cuello altísimo que le tapa el cuello hasta la barbilla */}
        <path d="M 246 270 L 354 270 L 366 372 Q 300 388 234 372 Z" fill={u("traje")} />
        <path d="M 246 270 L 354 270 L 350 284 L 250 284 Z" fill="#454a72" />
        <path d="M 352 300 m -9 0 a 9 9 0 1 1 9 9 a 5 5 0 1 1 -5 -5" stroke="#e8c45a" strokeWidth="3.5" fill="none" />

        {/* brazos */}
        {pose === "bolsillos" &&
          [-1, 1].map((s) => (
            <g key={s}>
              <path d={`M ${X(s, 96)} 378 Q ${X(s, 140)} 560 ${X(s, 108)} 770`} stroke={u("traje")} strokeWidth="64" strokeLinecap="round" fill="none" />
              <path d={`M ${X(s, 84)} 760 L ${X(s, 124)} 780`} stroke="#05060c" strokeWidth="8" strokeLinecap="round" />
            </g>
          ))}
        {pose === "dedos" && (
          <>
            <path d={`M ${X(1, 96)} 378 Q ${X(1, 140)} 560 ${X(1, 108)} 770`} stroke={u("traje")} strokeWidth="64" strokeLinecap="round" fill="none" />
            <path d={`M ${X(1, 84)} 760 L ${X(1, 124)} 780`} stroke="#05060c" strokeWidth="8" strokeLinecap="round" />
            {/* expansión de dominio: mano a la altura de la cara con índice y corazón cruzados */}
            <path d="M 204 378 Q 140 520 170 600 L 246 430" stroke={u("traje")} strokeWidth="62" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Puno x={248} y={418} r={26} fill={u("piel")} giro={-10} filtro={u("volC")} />
            <path d="M 240 398 L 262 326" stroke="#f6d6c0" strokeWidth="13" strokeLinecap="round" />
            <path d="M 258 398 L 236 330" stroke="#f6d6c0" strokeWidth="13" strokeLinecap="round" />
            <path d="M 240 398 L 262 326 M 258 398 L 236 330" stroke="#1a0e0b" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          </>
        )}
        {pose === "orbe" && (
          <>
            <path d={`M ${X(1, 96)} 378 Q ${X(1, 140)} 560 ${X(1, 108)} 770`} stroke={u("traje")} strokeWidth="64" strokeLinecap="round" fill="none" />
            <path d={`M ${X(1, 84)} 760 L ${X(1, 124)} 780`} stroke="#05060c" strokeWidth="8" strokeLinecap="round" />
            <path d="M 204 378 Q 120 440 50 500" stroke={u("traje")} strokeWidth="62" strokeLinecap="round" fill="none" />
            <Puno x={34} y={512} r={28} fill={u("piel")} giro={70} filtro={u("volC")} />
          </>
        )}

        {/* cabeza */}
        <g transform={`translate(0 ${resp / 2})`}>
          {/* pelo blanco de punta hacia arriba (detrás) */}
          <polygon
            points={pts(
              puntas(300, 132, 112, 100, 11, 74, f * 0.5, -205, 25).map(([px, py], i) => {
                const e = i % 2 ? 1 + 0.18 * Math.sin(i * 2.7) : 1;
                return [300 + (px - 300) * e, 132 + (py - 132) * e - (i % 2 ? 18 : 0)];
              }),
            )}
            fill={u("pelo")}
            filter={u("vol")}
          />
          <g filter={u("volC")}>
            <ellipse cx="234" cy="206" rx="12" ry="22" fill={u("piel")} />
            <ellipse cx="366" cy="206" rx="12" ry="22" fill={u("piel")} />
          </g>
          {/* cara fina */}
          <path d="M 234 140 C 232 200 240 240 256 266 C 270 290 284 302 300 304 C 316 302 330 290 344 266 C 360 240 368 200 366 140 C 364 100 336 80 300 80 C 264 80 236 100 234 140 Z" fill={u("piel")} filter={u("volC")} />
          <path d="M 352 140 C 366 200 358 240 344 266 C 330 290 316 302 300 304 C 324 280 346 240 352 140 Z" fill="#c09080" opacity="0.28" />
          {venda ? (
            <g>
              {/* venda negra sobre los ojos */}
              <path d="M 226 180 Q 300 170 374 180 L 376 226 Q 300 216 224 226 Z" fill="#101014" />
              <path d="M 232 186 Q 300 178 368 186" stroke="#3a3a48" strokeWidth="3" fill="none" />
            </g>
          ) : (
            <g>
              {/* los Seis Ojos: azul brillante con pestañas blancas */}
              <circle cx="266" cy="206" r="34" fill="#7ad8ff" opacity="0.18" filter={u("glow")} />
              <circle cx="334" cy="206" r="34" fill="#7ad8ff" opacity="0.18" filter={u("glow")} />
              {[-1, 1].map((s) => (
                <OjoAnime key={s} id={id} s={s} cx={300} y={208} a={a} iris={`${id}iris`} irisR={cara === "sorpresa" ? 10 : 14} pestana="#eef4ff" />
              ))}
              {[-1, 1].map((s) => (
                <path key={s} d={`M ${X(s, 58)} 172 Q ${X(s, 36)} ${cara === "sorpresa" ? 154 : 162} ${X(s, 14)} 170 L ${X(s, 15)} 174 Q ${X(s, 36)} ${cara === "sorpresa" ? 159 : 167} ${X(s, 57)} 176 Z`} fill="#f4f6fb" />
              ))}
            </g>
          )}
          <path d="M 304 226 Q 308 240 300 246" stroke="#c09080" strokeWidth="3" fill="none" strokeLinecap="round" />
          {cara === "contento" ? (
            <g>
              <path d="M 266 264 Q 300 300 334 264 Q 300 276 266 264 Z" fill="#5a1414" />
              <path d="M 270 265 Q 300 276 330 265 L 326 273 Q 300 282 274 273 Z" fill="#fff" />
            </g>
          ) : cara === "sonrisa" ? (
            <path d="M 276 272 Q 304 284 328 262" stroke="#7a3a2e" strokeWidth="4" fill="none" strokeLinecap="round" />
          ) : cara === "sorpresa" ? (
            <ellipse cx="300" cy="274" rx="7" ry="9" fill="#4a1414" />
          ) : (
            <path d="M 284 272 L 316 270" stroke="#7a3a2e" strokeWidth="3.5" strokeLinecap="round" />
          )}
          {/* mechones blancos por delante: hacia arriba con la venda, caídos sobre la frente sin ella */}
          <g filter={u("vol")}>
            {(venda
              ? [
                  [236, 150, 220, 70, 20],
                  [262, 130, 254, 40, 22],
                  [300, 124, 302, 26, 24],
                  [338, 130, 350, 40, 22],
                  [364, 150, 384, 70, 20],
                  [232, 170, 212, 196, 14],
                  [368, 170, 390, 196, 14],
                ]
              : [
                  [230, 124, 212, 214, 13],
                  [248, 114, 236, 196, 13],
                  [266, 108, 262, 176, 12],
                  [284, 104, 280, 196, 13],
                  [302, 104, 306, 170, 12],
                  [320, 106, 326, 194, 13],
                  [338, 110, 350, 178, 12],
                  [354, 116, 370, 200, 13],
                  [370, 126, 390, 214, 12],
                ]
            ).map(([x0, y0, tx, ty, w], i) => (
              <path key={i} d={`M ${x0 - w} ${y0} Q ${(x0 - w + tx) / 2 - 4} ${(y0 + ty) / 2} ${tx + Math.sin(f / 16 + i) * 2} ${ty} Q ${(x0 + w + tx) / 2 + 4} ${(y0 + ty) / 2} ${x0 + w} ${y0} Z`} fill={u("pelo")} />
            ))}
            <path className="sin" d="M 226 170 Q 222 84 300 76 Q 378 84 374 170 Q 340 130 300 128 Q 260 130 226 170 Z" fill={u("pelo")} />
          </g>
          <g fill="none" strokeLinecap="round">
            <path d="M 250 120 Q 262 98 284 90 M 300 86 L 302 112 M 318 90 Q 336 100 346 120 M 262 140 Q 270 120 286 112 M 326 114 Q 338 126 342 142" stroke="#a8b6d0" strokeWidth="3" />
            <path d="M 256 104 Q 276 90 296 92" stroke="#ffffff" strokeWidth="5" opacity="0.9" />
          </g>
        </g>
      </g>
      <use href={`#${id}cuerpo`} filter={u("borde")} opacity="0.9" />

      {/* orbe de energía en la mano */}
      {pose === "orbe" && (
        <g>
          <circle cx="-10" cy="500" r={(orbe === "#a04aff" ? 150 : 95) + Math.sin(f / 2) * 6} fill={u("orbe")} filter={u("glow")} />
          <circle cx="-10" cy="500" r={orbe === "#a04aff" ? 90 : 55} fill={u("orbe")} />
          {Array.from({ length: 8 }, (_, i) => {
            const an = f / 5 + (i * Math.PI) / 4;
            const r = (orbe === "#a04aff" ? 130 : 80) + Math.sin(f / 3 + i) * 10;
            return <circle key={i} cx={-10 + Math.cos(an) * r} cy={500 + Math.sin(an) * r} r={4} fill="#fff" opacity="0.8" />;
          })}
        </g>
      )}
    </svg>
  );
};
