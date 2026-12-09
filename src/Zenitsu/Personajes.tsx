// Zenitsu y Kizaru dibujados a mano en SVG (fan art), con sombreado suave, luz de borde y brillo para que se vean
// semirrealistas. Cada uno se coloca por el punto entre los pies (x, y) y su altura en píxeles (alto).
import React from "react";

export const pts = (p: number[][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

// contorno de pelo en punta alrededor de (cx, cy); las puntas crecen hacia abajo y hacia fuera
export const puntas = (cx: number, cy: number, rx: number, ry: number, n: number, largo: number, f: number, desde = -200, hasta = 20) => {
  const p: number[][] = [];
  for (let i = 0; i <= n * 2; i++) {
    const a = ((desde + ((hasta - desde) * i) / (n * 2)) * Math.PI) / 180;
    const punta = i % 2 === 1;
    const baja = Math.max(0, Math.sin(a)); // 0 arriba, 1 en los lados bajos
    const r = punta ? 1 + (largo * (0.45 + 0.9 * baja)) / rx : 0.93;
    const vaiven = punta ? Math.sin(f / 14 + i) * 3 : 0;
    p.push([cx + Math.cos(a) * rx * r + vaiven, cy + Math.sin(a) * ry * r + (punta ? 10 * baja : 0)]);
  }
  return p;
};


const CEL = "0.55 0.55 0.55 0.55 0.55 0.55 0.77 0.77 0.77 0.86";
const CEL_B = "0.62 0.62 0.62 0.62 0.62 0.62 0.77 0.77 0.77 0.86"; // la sombra tira un poco a azul, como en el anime

// tinta de anime: contorno oscuro en todas las formas rellenas del personaje (las líneas, brillos y capas
// semitransparentes no llevan) y una silueta exterior más gruesa
export const Tinta: React.FC<{ id: string; grosor?: number }> = ({ id, grosor = 5 }) => (
  <>
    <style>{`#${id}cuerpo :is(path,ellipse,polygon,rect,circle):not([stroke]):not([opacity]):not([fill="#fff"]):not(.sin){stroke:#1a0e0b;stroke-width:${grosor}px;stroke-linejoin:round;paint-order:stroke}`}</style>
    <filter id={`${id}tinta`} x="-10%" y="-10%" width="120%" height="120%">
      <feMorphology in="SourceAlpha" operator="dilate" radius={grosor * 0.7} result="g" />
      <feFlood floodColor="#140a08" />
      <feComposite in2="g" operator="in" result="c" />
      <feMerge>
        <feMergeNode in="c" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </>
);

// iluminación de volumen: relieve a partir de la silueta (luz arriba a la izquierda) + brillo especular
export const Volumen: React.FC<{ id: string; fuerza?: number; borde?: number }> = ({ id, fuerza = 1, borde = 12 }) => (
  <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation={borde} result="b" />
    <feDiffuseLighting in="b" surfaceScale={5 * fuerza} diffuseConstant="1" lightingColor="#fff" result="d0">
      <feDistantLight azimuth="225" elevation="48" />
    </feDiffuseLighting>
    {/* sombreado de anime (cel shading): la luz se reduce a tres tonos de corte duro */}
    <feComponentTransfer in="d0" result="d">
      <feFuncR type="discrete" tableValues={CEL} />
      <feFuncG type="discrete" tableValues={CEL} />
      <feFuncB type="discrete" tableValues={CEL_B} />
    </feComponentTransfer>
    <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.3" k2="0" k3="0" k4="0" result="m" />
    <feSpecularLighting in="b" surfaceScale={5 * fuerza} specularConstant="0.55" specularExponent="22" lightingColor="#fff" result="s0">
      <feDistantLight azimuth="225" elevation="48" />
    </feSpecularLighting>
    <feComponentTransfer in="s0" result="s">
      <feFuncA type="discrete" tableValues="0 0 0 0.7" />
    </feComponentTransfer>
    <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
    <feComposite in="m" in2="s2" operator="arithmetic" k1="0" k2="1" k3="0.55" k4="0" result="t" />
    <feComposite in="t" in2="SourceAlpha" operator="in" />
  </filter>
);

// puño cerrado: palma + cuatro nudillos + pulgar
export const Puno: React.FC<{ x: number; y: number; r: number; fill: string; giro?: number; filtro?: string }> = ({ x, y, r, fill, giro = 0, filtro }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`} filter={filtro}>
    <rect x={-r} y={-r * 0.8} width={r * 2} height={r * 1.7} rx={r * 0.6} fill={fill} />
    {[-0.7, -0.23, 0.23, 0.7].map((d) => (
      <ellipse key={d} cx={d * r} cy={-r * 0.72} rx={r * 0.27} ry={r * 0.24} fill={fill} />
    ))}
    {[-0.47, 0, 0.47].map((d) => (
      <path key={d} d={`M ${d * r} ${-r * 0.75} l 0 ${r * 0.5}`} stroke="#a86a50" strokeWidth={r * 0.08} />
    ))}
    <path d={`M ${-r * 0.95} ${r * 0.1} Q ${-r * 0.2} ${r * 0.2} ${r * 0.1} ${-r * 0.1}`} stroke="#a86a50" strokeWidth={r * 0.1} fill="none" strokeLinecap="round" />
  </g>
);

export type Ojos = "serio" | "cerrados" | "llorando" | "susto" | "decidido" | "contento" | "sorpresa";

// cabeza detallada de Tanjiro: ojos granate en capas, cicatriz en llama, pelo oscuro con puntas rojas y pendientes hanafuda
const CabezaTanjiro: React.FC<{ id: string; f: number; ojos: Ojos }> = ({ id, f, ojos }) => {
  const u = (s: string) => `url(#${id}${s})`;
  const cerrados = ojos === "cerrados" || ((ojos === "serio" || ojos === "decidido") && f % 97 < 3); // parpadeo
  const asustado = ojos === "susto" || ojos === "llorando" || ojos === "sorpresa"; // iris pequeño
  const feliz = ojos === "contento";
  const a = ojos === "decidido" ? 1 : ojos === "sorpresa" || ojos === "susto" ? -0.6 : 0; // >0 párpado más bajo, <0 ojo más abierto
  // s = -1 ojo izquierdo de la imagen, +1 derecho; d = distancia al centro de la cara (290)
  const X = (s: number, d: number) => (290 + s * d).toFixed(1);
  const ojo = (s: number) =>
    `M ${X(s, 60)} 216 C ${X(s, 54)} ${200 + 8 * a} ${X(s, 30)} ${194 + 12 * a} ${X(s, 12)} ${204 + 5 * a} C ${X(s, 7)} 212 ${X(s, 9)} 222 ${X(s, 18)} 228 C ${X(s, 32)} 234 ${X(s, 50)} 228 ${X(s, 60)} 216 Z`;
  const espiga = (x0: number, y0: number, tx: number, ty: number, w: number) =>
    `M ${x0 - w} ${y0} Q ${(x0 - w + tx) / 2 - 5} ${(y0 + ty) / 2} ${tx} ${ty} Q ${(x0 + w + tx) / 2 + 5} ${(y0 + ty) / 2} ${x0 + w} ${y0} Z`;
  const v = (i: number) => Math.sin(f / 15 + i) * 2; // vaivén de los mechones
  const flequillo: [number, number, number, number, number][] = [
    [220, 130, 200 + v(1), 216, 18],
    [236, 118, 220 + v(2), 200, 22],
    [256, 110, 246 + v(3), 146, 20],
    [280, 104, 278 + v(4), 192, 26],
    [306, 104, 302 + v(5), 198, 24],
    [330, 108, 342 + v(6), 186, 22],
    [350, 118, 364 + v(7), 202, 20],
    [362, 130, 382 + v(8), 218, 16],
  ];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}tpelo`} gradientUnits="userSpaceOnUse" cx="290" cy="166" r="160">
          <stop offset="0" stopColor="#140605" />
          <stop offset="0.55" stopColor="#260a08" />
          <stop offset="0.8" stopColor="#401210" />
          <stop offset="0.92" stopColor="#8e2818" />
          <stop offset="1" stopColor="#d4462a" />
        </radialGradient>
        <linearGradient id={`${id}tiris`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#220405" />
          <stop offset="0.38" stopColor="#6e1520" />
          <stop offset="0.75" stopColor="#c03a3e" />
          <stop offset="1" stopColor="#f2906e" />
        </linearGradient>
        <linearGradient id={`${id}tcic`} x1="0" y1="1" x2="0.4" y2="0">
          <stop offset="0" stopColor="#7a1210" />
          <stop offset="1" stopColor="#c8452e" />
        </linearGradient>
        {[-1, 1].map((s) => (
          <clipPath key={s} id={`${id}tojo${s}`}>
            <path d={ojo(s)} />
          </clipPath>
        ))}
      </defs>
      {/* cuello con la sombra de la barbilla */}
      <path d="M 262 258 L 318 258 L 322 318 Q 290 330 258 318 Z" fill="#d9a284" />
      <path d="M 260 266 Q 290 314 320 266 L 321 296 Q 290 320 259 296 Z" fill="#8a4a36" opacity="0.45" />
      {/* melena de atrás en punta */}
      <polygon
        points={pts(
          // puntas de largo irregular para que no parezca un sol
          puntas(290, 158, 112, 108, 13, 40, f, -212, 32).map(([px, py], i) => {
            const e = i % 2 ? 1 + 0.22 * Math.sin(i * 2.3) : 1;
            return [290 + (px - 290) * e, 160 + (py - 160) * e];
          }),
        )}
        fill={u("tpelo")}
        filter={u("vol")}
      />
      {/* orejas */}
      <g filter={u("volC")}>
        <ellipse cx="221" cy="212" rx="13" ry="22" fill={u("piel")} />
        <ellipse cx="359" cy="212" rx="13" ry="22" fill={u("piel")} />
      </g>
      <path d="M 218 200 q -5 12 2 24 M 362 200 q 5 12 -2 24" stroke="#b0705a" strokeWidth="2.5" fill="none" />
      {/* cara */}
      <path
        d="M 222 150 C 220 200 226 236 244 262 C 258 284 274 298 290 302 C 306 298 322 284 336 262 C 354 236 360 200 358 150 C 356 110 326 86 290 86 C 254 86 224 110 222 150 Z"
        fill={u("piel")}
        filter={u("volC")}
      />
      <path d="M 344 150 C 358 200 352 238 336 262 C 322 284 306 298 290 302 C 314 280 336 240 344 150 Z" fill="#b0684e" opacity="0.32" />
      <ellipse cx="244" cy="246" rx="16" ry="8" fill="#ff8a78" opacity="0.3" />
      <ellipse cx="336" cy="246" rx="16" ry="8" fill="#ff8a78" opacity="0.3" />
      {/* ojos */}
      {[-1, 1].map((s) =>
        feliz ? (
          <path key={s} d={`M ${X(s, 58)} 222 Q ${X(s, 34)} 200 ${X(s, 10)} 222`} stroke="#1e0c08" strokeWidth="6" fill="none" strokeLinecap="round" />
        ) : cerrados ? (
          <path key={s} d={`M ${X(s, 58)} 214 Q ${X(s, 34)} 228 ${X(s, 10)} 214`} stroke="#1e0c08" strokeWidth="5.5" fill="none" strokeLinecap="round" />
        ) : (
          <g key={s}>
            <path d={ojo(s)} fill="#fffaf4" />
            <g clipPath={`url(#${id}tojo${s})`}>
              <ellipse cx={X(s, 31)} cy="216" rx={asustado ? 9 : 14.5} ry={asustado ? 11 : 17} fill={u("tiris")} />
              <ellipse cx={X(s, 31)} cy="216" rx={asustado ? 9 : 14.5} ry={asustado ? 11 : 17} fill="none" stroke="#2a0506" strokeWidth="2" />
              <ellipse cx={X(s, 31)} cy="217" rx={asustado ? 3.5 : 5.5} ry={asustado ? 4.5 : 7.5} fill="#160304" />
              <path d={`M ${X(s, 62)} 186 L ${X(s, 6)} 186 L ${X(s, 6)} ${207 + 6 * a} Q ${X(s, 32)} ${200 + 10 * a} ${X(s, 62)} ${210 + 6 * a} Z`} fill="#6a2a20" opacity="0.35" />
              <circle cx={X(s, 31 + 5 * s)} cy="209" r={asustado ? 3 : 4.5} fill="#fff" />
              <circle cx={X(s, 31 - 5 * s)} cy="224" r="2" fill="#fff" opacity="0.85" />
            </g>
            {/* línea de pestañas superior con el rabillo y pestañas inferiores */}
            <path d={`M ${X(s, 63)} 218 C ${X(s, 56)} ${198 + 8 * a} ${X(s, 30)} ${190 + 12 * a} ${X(s, 9)} ${203 + 5 * a}`} stroke="#1e0c08" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d={`M ${X(s, 64)} 219 L ${X(s, 70)} 208 L ${X(s, 58)} 210 Z`} fill="#1e0c08" />
            <path d={`M ${X(s, 52)} 225 Q ${X(s, 36)} 235 ${X(s, 20)} 230`} stroke="#5a2a20" strokeWidth="2.2" fill="none" />
            <path d={`M ${X(s, 54)} 195 Q ${X(s, 32)} 184 ${X(s, 12)} 194`} stroke="#9a5a46" strokeWidth="2" fill="none" opacity="0.6" />
          </g>
        ),
      )}
      {ojos === "llorando" && (
        <g fill="#c4ecff" opacity="0.85">
          <path d={`M 238 228 q -8 ${30 + (f % 20)} 4 ${44 + (f % 20)} q 10 -10 0 -44 Z`} />
          <path d={`M 342 228 q 8 ${30 + ((f + 9) % 20)} -4 ${44 + ((f + 9) % 20)} q -10 -10 0 -44 Z`} />
        </g>
      )}
      {/* cejas */}
      {[-1, 1].map((s) => (
        <path
          key={s}
          d={
            ojos === "sorpresa"
              ? `M ${X(s, 60)} 180 Q ${X(s, 36)} 162 ${X(s, 12)} 172 L ${X(s, 14)} 179 Q ${X(s, 36)} 170 ${X(s, 58)} 187 Z`
              : asustado
                ? `M ${X(s, 60)} 188 Q ${X(s, 36)} 172 ${X(s, 12)} 170 L ${X(s, 14)} 177 Q ${X(s, 36)} 180 ${X(s, 58)} 194 Z`
                : ojos === "decidido"
                  ? `M ${X(s, 62)} 180 Q ${X(s, 38)} 182 ${X(s, 12)} 197 L ${X(s, 16)} 204 Q ${X(s, 38)} 191 ${X(s, 60)} 188 Z`
                  : feliz
                    ? `M ${X(s, 60)} 184 Q ${X(s, 36)} 171 ${X(s, 12)} 181 L ${X(s, 14)} 187 Q ${X(s, 36)} 179 ${X(s, 58)} 191 Z`
                    : `M ${X(s, 60)} 186 Q ${X(s, 36)} 175 ${X(s, 12)} 188 L ${X(s, 14)} 195 Q ${X(s, 36)} 184 ${X(s, 58)} 193 Z`
          }
          fill="#3a0e0a"
        />
      ))}
      {/* nariz y boca */}
      <path d="M 296 230 Q 300 244 292 250" stroke="#b0705a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="287" cy="244" r="2" fill="#fff" opacity="0.6" />
      {ojos === "sorpresa" ? (
        <ellipse cx="290" cy="277" rx="7" ry="9" fill="#4a1414" />
      ) : feliz ? (
        <g>
          <path d="M 270 265 Q 290 271 310 265 Q 306 292 290 294 Q 274 292 270 265 Z" fill="#5a1414" />
          <path d="M 272 266 Q 290 271 308 266 L 306 272 Q 290 276 274 272 Z" fill="#fff" />
          <ellipse cx="290" cy="287" rx="9" ry="4" fill="#d0605a" />
        </g>
      ) : ojos === "decidido" ? (
        <g>
          <path d="M 273 268 Q 290 264 307 268 L 305 281 Q 290 284 275 281 Z" fill="#fbf8f0" stroke="#3a1410" strokeWidth="2.5" />
          <path d="M 275 274.5 L 305 274.5 M 283 266 v 16 M 290 265 v 18 M 297 266 v 16" stroke="#a89890" strokeWidth="1.5" />
        </g>
      ) : asustado ? (
        <g>
          <path d="M 272 268 Q 290 260 308 268 Q 302 290 290 292 Q 278 290 272 268 Z" fill="#4a1414" />
          <path d="M 275 268 Q 290 263 305 268 L 304 272 Q 290 268 276 272 Z" fill="#fff" />
          <ellipse cx="290" cy="285" rx="9" ry="4" fill="#c0504a" />
        </g>
      ) : (
        <g>
          <path d="M 277 272 Q 290 269 303 272" stroke="#7a3a2e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M 282 279 Q 290 282 298 279" stroke="#c88070" strokeWidth="2" fill="none" opacity="0.7" />
        </g>
      )}
      {(ojos === "susto" || ojos === "sorpresa") && (
        <path d="M 366 150 q -11 20 0 29 q 11 -9 0 -29 Z" fill="#bfe8ff" stroke="#3a6a9a" strokeWidth="2.5" opacity="0.95" />
      )}
      {feliz && (
        <g opacity="0.5">
          <ellipse cx="244" cy="246" rx="18" ry="9" fill="#ff7a6a" />
          <ellipse cx="336" cy="246" rx="18" ry="9" fill="#ff7a6a" />
        </g>
      )}
      {/* cicatriz en forma de llama en la frente */}
      <path d="M 236 170 Q 232 152 246 140 Q 246 152 256 150 Q 254 140 268 134 Q 266 150 276 158 Q 262 174 236 170 Z" fill={u("tcic")} opacity="0.92" />
      <path d="M 244 162 Q 252 156 262 160" stroke="#e8705a" strokeWidth="2" fill="none" opacity="0.7" />
      {/* sombra del flequillo sobre la frente */}
      <path d="M 224 150 Q 290 120 356 150 L 356 172 Q 330 158 304 196 Q 292 170 278 192 Q 262 158 224 176 Z" fill="#6a2a20" opacity="0.28" filter={u("sua")} />
      {/* casquete y flequillo en punta */}
      <g filter={u("vol")}>
        <path className="sin" d="M 214 170 Q 208 92 290 72 Q 372 92 366 170 Q 340 136 290 132 Q 240 136 214 170 Z" fill={u("tpelo")} />
        {flequillo.map(([x0, y0, tx, ty, w], i) => (
          <path key={i} d={espiga(x0, y0, tx, ty, w)} fill={u("tpelo")} />
        ))}
      </g>
      <g fill="none" strokeLinecap="round">
        <path d="M 252 96 Q 262 88 274 86 M 300 82 Q 312 84 322 90 M 336 100 Q 342 106 346 114" stroke="#ff8a60" strokeWidth="4" opacity="0.35" />
        {flequillo.map(([x0, y0, tx, ty], i) => (
          <path key={i} d={`M ${x0} ${y0 + 6} Q ${(x0 + tx) / 2 + 3} ${(y0 + ty) / 2} ${tx + (x0 - tx) * 0.2} ${ty - (ty - y0) * 0.2}`} stroke="#d0462c" strokeWidth="1.8" opacity="0.4" />
        ))}
        <path d="M 244 110 Q 252 96 266 92 M 290 90 L 292 104 M 320 96 Q 330 102 334 112" stroke="#7a2416" strokeWidth="2.5" opacity="0.6" />
      </g>
      {/* pendientes hanafuda: tablilla con el sol rojo y franjas */}
      {[221, 359].map((ex, i) => (
        <g key={ex} transform={`rotate(${Math.sin(f / 16 + i) * 6} ${ex} 232)`}>
          <path d={`M ${ex} 232 L ${ex} 242`} stroke="#3a2a1a" strokeWidth="2" />
          <rect x={ex - 12} y="242" width="24" height="40" rx="2.5" fill="#f8f4e8" stroke="#5a4a3a" strokeWidth="1.5" />
          <circle cx={ex} cy="255" r="8" fill="#d8322a" stroke="#8a1a14" strokeWidth="1" />
          <path d={`M ${ex - 10} 268 Q ${ex} 264 ${ex + 10} 268 M ${ex - 10} 274 Q ${ex} 270 ${ex + 10} 274`} stroke="#2a2a2a" strokeWidth="2" fill="none" />
          <rect x={ex - 12} y="242" width="6" height="40" fill="#fff" opacity="0.35" />
        </g>
      ))}
    </g>
  );
};

// ---------------- ZENITSU (580 × 1320) ----------------
export const Zenitsu: React.FC<{
  id: string;
  f: number;
  x: number;
  y: number;
  alto: number;
  ojos?: Ojos;
  espada?: "envainada" | "fuera";
  rodilla?: boolean; // de rodillas, agotado
  brillo?: number; // 0..1 electricidad sobre el cuerpo
  heridas?: number; // 0..1 piernas rojas
  opacidad?: number;
  espejo?: boolean;
  luzBorde?: string; // color de la luz de contorno (luna, rayo…)
  tanjiro?: boolean; // mismo cuerpo con el aspecto de Tanjiro (pelo granate, cicatriz, pendientes, haori de cuadros)
  aura?: string;
}> = ({ id, f, x, y, alto, ojos = "serio", espada = "envainada", rodilla = false, brillo = 0, heridas = 0, opacidad = 1, espejo, luzBorde = "#9fc8ff", tanjiro = false, aura }) => {
  const T = tanjiro;
  const k = alto / 1320;
  const AURA = aura ?? (T ? "#5ab8ff" : "#ffd84a");
  const resp = Math.sin(f / 18) * 4; // respiración
  const ondea = Math.sin(f / 11) * 6; // las mangas y el haori se mueven
  const caida = rodilla ? 250 : 0;
  const u = (s: string) => `url(#${id}${s})`;
  // haori: paneles delanteros abiertos
  const panelI = `M 252 318 Q 236 600 232 ${905 + resp} L ${132 + ondea} ${912 + resp} Q 150 640 186 352 Z`;
  const panelD = `M 328 318 Q 344 600 348 ${905 + resp} L ${448 + ondea} ${912 + resp} Q 430 640 394 352 Z`;
  // mangas anchas que cuelgan
  const mangaI = `M 186 346 Q 140 360 118 430 Q 98 600 ${92 + ondea} ${770 + resp} Q 150 ${800 + resp} ${214 + ondea / 2} ${784 + resp} Q 222 560 236 410 Z`;
  const mangaD = `M 394 346 Q 440 360 462 430 Q 482 600 ${488 + ondea} ${770 + resp} Q 430 ${800 + resp} ${366 + ondea / 2} ${784 + resp} Q 358 560 344 410 Z`;
  // brazo doblado hacia la empuñadura: la manga cuelga por debajo del antebrazo
  const mangaCruzada = `M 186 346 Q 136 380 140 520 Q 150 600 ${170 + ondea / 2} ${720 + resp} Q 250 ${738 + resp} ${330 + ondea / 2} ${690 + resp} Q 330 620 312 568 Q 262 556 236 520 Q 238 440 236 410 Z`;
  const Haori = ({ d }: { d: string }) => (
    <>
      <path d={d} fill={u("haori")} />
      <path d={d} fill={u("esc")} />
      <path d={d} fill={u("sombraH")} />
    </>
  );
  return (
    <svg
      viewBox="0 0 580 1320"
      width={580 * k}
      height={alto}
      style={{ position: "absolute", left: x - 290 * k, top: y - alto, overflow: "visible", opacity: opacidad, transform: espejo ? "scaleX(-1)" : undefined }}
    >
      <defs>
        <radialGradient id={`${id}piel`} cx="42%" cy="36%" r="72%">
          <stop offset="0" stopColor="#ffeadb" />
          <stop offset="0.55" stopColor="#f6c9aa" />
          <stop offset="1" stopColor="#c7896b" />
        </radialGradient>
        <linearGradient id={`${id}pelo`} x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" stopColor={T ? "#8a3428" : "#fff5b8"} />
          <stop offset="0.3" stopColor={T ? "#4e1610" : "#ffd83e"} />
          <stop offset="0.7" stopColor={T ? "#2e0a08" : "#f5a41e"} />
          <stop offset="1" stopColor={T ? "#b8361f" : "#df600d"} />
        </linearGradient>
        <linearGradient id={`${id}haori`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={T ? "#3cb879" : "#ffd94c"} />
          <stop offset="0.55" stopColor={T ? "#26935c" : "#f7a826"} />
          <stop offset="1" stopColor={T ? "#176a40" : "#ea7012"} />
        </linearGradient>
        {/* sombra general del haori: luz arriba a la izquierda, sombra abajo a la derecha */}
        <linearGradient id={`${id}sombraH`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor={T ? "#00200e" : "#5a1a00"} stopOpacity="0.4" />
        </linearGradient>
        <pattern id={`${id}esc`} width="34" height="30" patternUnits="userSpaceOnUse">
          {T ? (
            <>
              <rect width="17" height="15" fill="#101014" />
              <rect x="17" y="15" width="17" height="15" fill="#101014" />
            </>
          ) : (
            <polygon points="1,29 17,2 33,29" fill="#fffbec" opacity="0.88" />
          )}
        </pattern>
        <linearGradient id={`${id}negro`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3c4058" />
          <stop offset="0.3" stopColor="#171822" />
          <stop offset="0.7" stopColor="#0b0b11" />
          <stop offset="1" stopColor="#262a3e" />
        </linearGradient>
        <radialGradient id={`${id}iris`} cx="50%" cy="30%" r="70%">
          <stop offset="0" stopColor={T ? "#ffb0a0" : "#fff0a8"} />
          <stop offset="0.45" stopColor={T ? "#c43a32" : "#f0a828"} />
          <stop offset="1" stopColor={T ? "#3a0808" : "#6a3006"} />
        </radialGradient>
        <filter id={`${id}glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id={`${id}sua`}>
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={`${id}borde`} x="-10%" y="-10%" width="120%" height="120%">
          {/* luz de contorno: la silueta desplazada recorta un filo de color en el lado derecho */}
          <feOffset in="SourceAlpha" dx="-7" dy="3" result="o" />
          <feComposite in="SourceAlpha" in2="o" operator="out" result="filo" />
          <feGaussianBlur in="filo" stdDeviation="2" result="fb" />
          <feFlood floodColor={luzBorde} />
          <feComposite in2="fb" operator="in" />
        </filter>
        <filter id={`${id}aura`} x="-40%" y="-30%" width="180%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="22" result="b" />
          <feFlood floodColor={AURA} />
          <feComposite in2="b" operator="in" />
        </filter>
        <Volumen id={`${id}vol`} />
        <Volumen id={`${id}volC`} borde={7} fuerza={0.8} />
        <Tinta id={id} />
      </defs>

      <ellipse cx="290" cy="1300" rx="240" ry="26" fill="#000" opacity="0.5" filter={u("sua")} />

      {brillo > 0 && <use href={`#${id}cuerpo`} filter={u("aura")} opacity={1.4 * brillo * (0.75 + 0.25 * Math.sin(f / 2))} style={{ mixBlendMode: "screen" }} />}
      <g id={`${id}cuerpo`} filter={u("tinta")}>
        {/* ---- piernas ---- */}
        <g filter={u("vol")}>
          {!rodilla ? (
            <g>
              <path d="M 208 630 L 372 630 Q 420 880 462 1150 L 342 1162 Q 318 960 290 840 Q 262 960 238 1162 L 118 1150 Q 160 880 208 630 Z" fill={u("negro")} />
              <path d="M 120 1150 L 240 1160 L 230 1262 L 138 1262 Z" fill="#efeee9" />
              <path d="M 340 1160 L 460 1150 L 442 1262 L 350 1262 Z" fill="#efeee9" />
              <path d="M 108 1262 Q 110 1292 190 1294 Q 250 1292 246 1262 Z" fill="#2a1a12" />
              <path d="M 334 1262 Q 330 1292 390 1294 Q 470 1292 472 1262 Z" fill="#2a1a12" />
            </g>
          ) : (
            <g>
              <path d="M 208 880 L 372 880 Q 440 960 476 1080 L 470 1200 L 362 1200 L 360 1110 Q 320 1060 290 1040 Q 262 1120 246 1236 L 100 1246 Q 130 1100 208 880 Z" fill={u("negro")} />
              <path d="M 362 1160 L 470 1160 L 468 1268 L 366 1268 Z" fill="#efeee9" />
              <path d="M 352 1268 Q 352 1296 420 1296 Q 482 1294 480 1268 Z" fill="#2a1a12" />
              <path d="M 96 1244 L 250 1236 L 254 1292 L 90 1294 Z" fill="#efeee9" />
            </g>
          )}
        </g>
        {/* pliegues de la tela */}
        {!rodilla && (
          <g fill="none" strokeLinecap="round">
            <path d="M 250 690 Q 210 900 178 1140 M 334 690 Q 372 900 404 1140" stroke="#000" strokeWidth="7" opacity="0.45" />
            <path d="M 222 680 Q 180 900 142 1140" stroke="#7b84ad" strokeWidth="4" opacity="0.45" />
            {[1185, 1215, 1243].map((yy) => (
              <path key={yy} d={`M 126 ${yy - 6} Q 180 ${yy + 8} 236 ${yy + 4} M 344 ${yy + 4} Q 400 ${yy + 8} 454 ${yy - 6}`} stroke="#b8b4aa" strokeWidth="4" />
            ))}
          </g>
        )}
        {heridas > 0 && (
          <path
            d={rodilla ? "M 208 880 L 372 880 Q 440 960 476 1080 L 470 1200 L 362 1200 L 360 1110 Q 320 1060 290 1040 Q 262 1120 246 1236 L 100 1246 Q 130 1100 208 880 Z" : "M 208 630 L 372 630 Q 420 880 462 1150 L 342 1162 Q 318 960 290 840 Q 262 960 238 1162 L 118 1150 Q 160 880 208 630 Z"}
            fill="#ff2a2a"
            opacity={heridas * (0.42 + 0.18 * Math.sin(f / 3))}
            style={{ mixBlendMode: "screen" }}
          />
        )}

        <g transform={`translate(0 ${caida})`}>
          {/* ---- torso con el uniforme negro ---- */}
          <g filter={u("vol")}>
            <path d={`M 232 316 Q 290 300 348 316 Q 392 336 396 360 L 382 640 L 198 640 L 184 360 Q 188 336 232 316 Z`} fill={u("negro")} />
            <path d="M 196 616 L 384 616 L 386 648 L 194 648 Z" fill="#f2f0ea" />
          </g>
          <path d="M 290 332 L 290 616" stroke="#000" strokeWidth="5" opacity="0.6" />
          {[388, 446, 504, 562].map((yy) => (
            <g key={yy}>
              <circle cx="290" cy={yy} r="9" fill="#e9c35a" stroke="#7a5a10" strokeWidth="2" />
              <circle cx="287" cy={yy - 3} r="3" fill="#fff6c8" />
            </g>
          ))}
          <path d="M 250 298 L 330 298 L 342 340 Q 290 352 238 340 Z" fill="#0f0f15" />

          {/* ---- katana envainada en la cadera ---- */}
          {espada === "envainada" && (
            <g>
              <path d="M 352 606 L 560 870" stroke="#16121a" strokeWidth="26" strokeLinecap="round" />
              <path d="M 356 600 L 556 858" stroke="#6a5a80" strokeWidth="5" opacity="0.6" />
              <ellipse cx="346" cy="594" rx="30" ry="14" fill={T ? "#1a1a1e" : "#d8b24a"} stroke={T ? "#55555e" : "#6a4a0a"} strokeWidth="4" transform="rotate(-38 346 594)" />
              <path d="M 338 586 L 262 492" stroke={T ? "#1c1c26" : "#f4f1e6"} strokeWidth="22" strokeLinecap="round" />
              {[0, 1, 2, 3].map((i) => (
                <path key={i} d={`M ${272 + i * 16} ${506 + i * 20 - 8} l 12 12 m -12 0 l 12 -12`} stroke={T ? "#8a8a9a" : "#3a2a14"} strokeWidth="4" />
              ))}
            </g>
          )}

          {/* ---- haori ---- */}
          <g filter={u("vol")}>
            <Haori d={panelI} />
            <Haori d={panelD} />
            {espada === "envainada" ? <Haori d={mangaCruzada} /> : <Haori d={mangaI} />}
            <Haori d={mangaD} />
          </g>
          {/* pliegues */}
          <g fill="none" strokeLinecap="round" opacity="0.4" stroke="#a54a06" strokeWidth="9">
            <path d={`M 200 380 Q 176 560 ${160 + ondea} ${760 + resp}`} />
            <path d={`M 418 420 Q 440 600 ${448 + ondea} ${760 + resp}`} />
            <path d={`M 300 640 Q 330 780 ${372 + ondea} ${900 + resp}`} />
          </g>
          <path d={`M ${132 + ondea} ${912 + resp} L 232 ${905 + resp} M 348 ${905 + resp} L ${448 + ondea} ${912 + resp}`} stroke="#b9500a" strokeWidth="6" />

          {/* ---- manos ---- */}
          {espada === "envainada" ? (
            <g filter={u("volC")}>
              <Puno x={300} y={552} r={30} fill={u("piel")} giro={-38} />
              <Puno x={390} y={652} r={25} fill={u("piel")} giro={20} />
            </g>
          ) : (
            <g>
              <path d="M 160 640 L -420 520" stroke={T ? "#9ad8ff" : "#fff8cc"} strokeWidth="20" strokeLinecap="round" opacity="0.55" filter={u("glow")} />
              <path d="M 156 640 L -420 520" stroke={T ? "#1c1c24" : "#dfe7f2"} strokeWidth="11" strokeLinecap="round" />
              <path d="M 156 636 L -420 516" stroke="#ffffff" strokeWidth="3" />
              <path d="M 156 644 L -420 524" stroke={T ? "#7ad0ff" : "#ffd23a"} strokeWidth="2.5" opacity="0.9" />
              <rect x="150" y="620" width="16" height="44" rx="6" fill={T ? "#1a1a1e" : "#d8b24a"} transform="rotate(12 158 642)" />
              <path d="M 168 645 L 232 658" stroke={T ? "#1c1c26" : "#f4f1e6"} strokeWidth="22" strokeLinecap="round" />
              <Puno x={196} y={648} r={28} fill={u("piel")} giro={100} filtro={u("volC")} />
            </g>
          )}

          {/* ---- cabeza ---- */}
          <g transform={`translate(0 ${resp / 2}) rotate(${rodilla ? 9 : 0} 290 300)`}>
            {T ? (
              <CabezaTanjiro id={id} f={f} ojos={ojos} />
            ) : (
              <>
            <polygon points={pts(puntas(290, 172, 112, 118, 13, 36, f, -212, 32))} fill={u("pelo")} filter={u("vol")} />
            <path d="M 262 258 L 318 258 L 322 312 Q 290 322 258 312 Z" fill="#d49c80" />
            <path d="M 262 280 Q 290 300 318 280 L 318 300 Q 290 312 262 300 Z" fill="#a86c52" opacity="0.5" />
            <g filter={u("volC")}>
              <ellipse cx="221" cy="208" rx="14" ry="22" fill={u("piel")} />
              <ellipse cx="359" cy="208" rx="14" ry="22" fill={u("piel")} />
              <path d="M 222 138 C 220 214 244 270 290 298 C 336 270 360 214 358 138 Z" fill={u("piel")} />
            </g>
            <path d="M 222 150 Q 290 200 358 150 L 358 178 Q 290 226 222 178 Z" fill="#9a5a44" opacity="0.25" />
            <ellipse cx="246" cy="240" rx="17" ry="8" fill="#ff8f7a" opacity="0.28" />
            <ellipse cx="334" cy="240" rx="17" ry="8" fill="#ff8f7a" opacity="0.28" />
            {ojos === "cerrados" ? (
              <g stroke="#3a2210" strokeWidth="5" fill="none" strokeLinecap="round">
                <path d="M 236 210 q 20 12 40 0" />
                <path d="M 304 210 q 20 12 40 0" />
              </g>
            ) : (
              <g>
                {[256, 324].map((cx, i) => {
                  const ix = cx + (i === 0 ? 3 : -3);
                  const susto = ojos === "susto";
                  return (
                    <g key={cx}>
                      <path d={`M ${cx - 25} 207 Q ${cx} ${susto ? 180 : 190} ${cx + 25} 207 Q ${cx} 228 ${cx - 25} 207 Z`} fill="#fffdf8" />
                      <ellipse cx={ix} cy="208" rx={susto ? 7 : 12} ry={susto ? 8 : 15} fill={u("iris")} />
                      <ellipse cx={ix} cy="210" rx="4.5" ry="6.5" fill="#2a1406" />
                      <circle cx={ix - 5} cy="202" r="3.6" fill="#fff" />
                      <circle cx={ix + 4} cy="215" r="1.8" fill="#fff" opacity="0.8" />
                      <path d={`M ${cx - 28} 209 Q ${cx} ${susto ? 178 : 186} ${cx + 28} ${ojos === "serio" ? (i === 0 ? 203 : 211) : 207}`} stroke="#2e1a0c" strokeWidth="6.5" fill="none" strokeLinecap="round" />
                      <path d={`M ${cx - 18} 224 Q ${cx} 230 ${cx + 18} 224`} stroke="#a0644c" strokeWidth="2.5" fill="none" />
                    </g>
                  );
                })}
              </g>
            )}
            {ojos === "llorando" && (
              <g fill="#c4ecff" opacity="0.85">
                <path d={`M 236 222 q -8 ${30 + (f % 20)} 4 ${44 + (f % 20)} q 10 -10 0 -44 Z`} />
                <path d={`M 344 222 q 8 ${30 + ((f + 9) % 20)} -4 ${44 + ((f + 9) % 20)} q -10 -10 0 -44 Z`} />
              </g>
            )}
            <path d={ojos === "serio" ? "M 230 178 L 278 188" : "M 230 182 Q 254 166 278 178"} stroke={T ? "#4a1410" : "#c0761a"} strokeWidth="7" strokeLinecap="round" />
            <path d={ojos === "serio" ? "M 350 178 L 302 188" : "M 350 182 Q 326 166 302 178"} stroke={T ? "#4a1410" : "#c0761a"} strokeWidth="7" strokeLinecap="round" />
            <path d="M 293 226 q 6 12 -4 17" stroke="#a8684e" strokeWidth="3" fill="none" />
            {ojos === "llorando" || ojos === "susto" ? (
              <path d="M 268 262 Q 290 248 312 262 Q 290 286 268 262 Z" fill="#5a1818" />
            ) : ojos === "cerrados" ? (
              <path d="M 278 266 q 12 6 24 0" stroke="#8a4a3a" strokeWidth="4" fill="none" />
            ) : (
              <path d="M 274 266 Q 290 262 306 264" stroke="#8a4a3a" strokeWidth="4" strokeLinecap="round" fill="none" />
            )}
            <g filter={u("vol")}>
              <path
                d="M 212 168 Q 222 66 290 58 Q 358 66 368 168 L 354 200 L 346 150 L 330 206 L 318 152 L 302 198 L 290 150 L 276 206 L 264 152 L 248 200 L 236 150 L 226 198 Z"
                fill={u("pelo")}
              />
            </g>
            <path d="M 244 92 Q 280 72 322 86 M 236 118 Q 270 102 302 108 M 330 104 Q 348 114 356 134" stroke={T ? "#c0605a" : "#fffbe0"} strokeWidth="5" opacity="0.7" fill="none" strokeLinecap="round" />
              </>
            )}
          </g>
        </g>
      </g>
      {/* luz de contorno sobre todo el cuerpo */}
      <use href={`#${id}cuerpo`} filter={u("borde")} opacity="0.9" />

      {brillo > 0 &&
        Array.from({ length: 6 }, (_, i) => {
          const s = Math.floor(f / 2) * 7 + i * 31;
          const r = (n: number) => ((Math.sin(s * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
          const x0 = 110 + r(1) * 360;
          const y0 = 280 + caida + r(2) * 820;
          const d = Array.from({ length: 6 }, (_, j) => `${j ? "L" : "M"} ${x0 + j * 20 + (r(3 + j) - 0.5) * 34} ${y0 + (r(9 + j) - 0.5) * 70}`).join(" ");
          return (
            <g key={i} opacity={brillo}>
              <path d={d} stroke={AURA} strokeWidth="12" fill="none" opacity="0.35" />
              <path d={d} stroke="#fffbe0" strokeWidth="4" fill="none" />
            </g>
          );
        })}
    </svg>
  );
};

// ---------------- KIZARU (600 × 1400) ----------------
export const Kizaru: React.FC<{
  id: string;
  f: number;
  x: number;
  y: number;
  alto: number;
  pose?: "bolsillos" | "dedo";
  luz?: number; // 0..1: el cuerpo se vuelve luz
  hueco?: number; // 0..1: franja del corte que lo atraviesa (se deshace en luz)
  opacidad?: number;
  espejo?: boolean;
  luzBorde?: string;
}> = ({ id, f, x, y, alto, pose = "bolsillos", luz = 0, hueco = 0, opacidad = 1, espejo, luzBorde = "#ffd9a0" }) => {
  const ondea = Math.sin(f / 13) * 7;
  const k = alto / 1400;
  const AURA = "#fff3b8";
  const resp = Math.sin(f / 22) * 3;
  const u = (s: string) => `url(#${id}${s})`;
  return (
    <svg
      viewBox="0 0 600 1400"
      width={600 * k}
      height={alto}
      style={{ position: "absolute", left: x - 300 * k, top: y - alto, overflow: "visible", opacity: opacidad, transform: espejo ? "scaleX(-1)" : undefined }}
    >
      <defs>
        <radialGradient id={`${id}piel`} cx="45%" cy="35%" r="75%">
          <stop offset="0" stopColor="#f6d0ac" />
          <stop offset="0.6" stopColor="#e2a982" />
          <stop offset="1" stopColor="#b07656" />
        </radialGradient>
        <linearGradient id={`${id}traje`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c99a14" />
          <stop offset="0.3" stopColor="#f5cb3c" />
          <stop offset="0.65" stopColor="#efc02c" />
          <stop offset="1" stopColor="#a87c0c" />
        </linearGradient>
        <pattern id={`${id}rayas`} width="22" height="40" patternUnits="userSpaceOnUse">
          <rect x="10" width="2.5" height="40" fill="#fff6d0" opacity="0.75" />
        </pattern>
        <linearGradient id={`${id}abrigo`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9c4d6" />
          <stop offset="0.25" stopColor="#f4f6fa" />
          <stop offset="0.75" stopColor="#ffffff" />
          <stop offset="1" stopColor="#aab4c8" />
        </linearGradient>
        <linearGradient id={`${id}gafas`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a2a10" />
          <stop offset="1" stopColor="#c46a1a" />
        </linearGradient>
        <linearGradient id={`${id}pelo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a3a30" />
          <stop offset="1" stopColor="#15100c" />
        </linearGradient>
        <filter id={`${id}glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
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
          <feFlood floodColor={AURA} />
          <feComposite in2="b" operator="in" />
        </filter>
        <Volumen id={`${id}vol`} />
        <Volumen id={`${id}volC`} borde={7} fuerza={0.8} />
        {hueco > 0 && (
          <mask id={`${id}corte`}>
            <rect x="-200" y="-100" width="1000" height="1600" fill="#fff" />
            <rect x="-200" y={600} width="1000" height={90 * hueco} fill="#000" transform="rotate(-8 300 640)" />
          </mask>
        )}
      </defs>

      <ellipse cx="300" cy="1385" rx="220" ry="24" fill="#000" opacity={0.45 * (1 - luz * 0.6)} filter={u("sua")} />

      <g mask={hueco > 0 ? u("corte") : undefined}>
      <g id={`${id}cuerpo`} filter={u("tinta")}>
        {/* abrigo de la Marina sobre los hombros (detrás) */}
        <path d={`M 160 352 Q 112 420 104 560 Q 80 900 ${44 + ondea} ${1190 + resp} Q 130 ${1212 + resp} 210 ${1176 + resp} L 390 ${1176 + resp} Q 470 ${1212 + resp} ${556 + ondea} ${1190 + resp} Q 520 900 496 560 Q 488 420 440 352 Z`} fill={u("abrigo")} filter={u("vol")} />
        <path d={`M 130 700 Q 110 950 96 ${1180 + resp} M 470 700 Q 490 950 504 ${1180 + resp} M 160 820 Q 160 1000 170 ${1176 + resp}`} stroke="#8a96ac" strokeWidth="6" opacity="0.4" fill="none" />

        {/* piernas y zapatos */}
        <path d="M 215 760 L 385 760 L 395 1340 L 312 1340 L 300 900 L 288 1340 L 205 1340 Z" fill={u("traje")} filter={u("vol")} />
        <path d="M 215 760 L 385 760 L 395 1340 L 312 1340 L 300 900 L 288 1340 L 205 1340 Z" fill={u("rayas")} />
        <path d="M 300 900 L 300 860" stroke="#7a5a08" strokeWidth="4" />
        <path d="M 196 1336 Q 190 1372 250 1374 L 292 1372 L 290 1336 Z" fill="#141418" />
        <path d="M 404 1336 Q 410 1372 350 1374 L 308 1372 L 310 1336 Z" fill="#141418" />

        {/* chaqueta */}
        <path d={`M 190 ${370 + resp / 2} Q 300 345 410 ${370 + resp / 2} L 405 800 L 195 800 Z`} fill={u("traje")} filter={u("vol")} />
        <path d={`M 190 ${370 + resp / 2} Q 300 345 410 ${370 + resp / 2} L 405 800 L 195 800 Z`} fill={u("rayas")} />
        {/* camisa, corbata y solapas */}
        <path d="M 262 345 L 338 345 L 300 520 Z" fill="#f8f8f4" />
        <path d="M 292 372 L 308 372 L 316 500 L 300 530 L 284 500 Z" fill="#2a2440" />
        <path d="M 255 345 L 300 545 L 232 440 L 246 352 Z" fill="#e2b324" stroke="#9a720a" strokeWidth="3" />
        <path d="M 345 345 L 300 545 L 368 440 L 354 352 Z" fill="#e2b324" stroke="#9a720a" strokeWidth="3" />
        <circle cx="300" cy="610" r="8" fill="#6a4a08" />
        <circle cx="300" cy="680" r="8" fill="#6a4a08" />

        {/* brazos */}
        {pose === "bolsillos" ? (
          <g>
            <path d="M 192 380 Q 170 560 205 760 L 250 755 Q 230 580 240 420 Z" fill={u("traje")} />
            <path d="M 192 380 Q 170 560 205 760 L 250 755 Q 230 580 240 420 Z" fill={u("rayas")} />
            <path d="M 408 380 Q 430 560 395 760 L 350 755 Q 370 580 360 420 Z" fill={u("traje")} />
            <path d="M 408 380 Q 430 560 395 760 L 350 755 Q 370 580 360 420 Z" fill={u("rayas")} />
            <path d="M 205 760 L 250 755 M 395 760 L 350 755" stroke="#7a5a08" strokeWidth="6" />
          </g>
        ) : (
          <g>
            {/* brazo izquierdo de la imagen extendido señalando, con una bola de luz en el dedo */}
            <path d="M 200 385 Q 120 380 20 350 L 14 395 Q 120 430 215 440 Z" fill={u("traje")} />
            <path d="M 200 385 Q 120 380 20 350 L 14 395 Q 120 430 215 440 Z" fill={u("rayas")} />
            <ellipse cx="0" cy="372" rx="26" ry="22" fill={u("piel")} />
            <path d="M -18 366 L -62 356" stroke={u("piel")} strokeWidth="12" strokeLinecap="round" />
            <circle cx="-70" cy="355" r={22 + 6 * Math.sin(f / 2)} fill="#fffbe0" filter={u("glow")} />
            <circle cx="-70" cy="355" r="12" fill="#ffffff" />
            <path d="M 408 380 Q 430 560 395 760 L 350 755 Q 370 580 360 420 Z" fill={u("traje")} />
            <path d="M 408 380 Q 430 560 395 760 L 350 755 Q 370 580 360 420 Z" fill={u("rayas")} />
          </g>
        )}

        {/* hombros del abrigo por delante */}
        <path d="M 160 352 Q 180 336 250 345 L 238 430 Q 190 420 140 480 Z" fill={u("abrigo")} filter={u("volC")} />
        <path d="M 440 352 Q 420 336 350 345 L 362 430 Q 410 420 460 480 Z" fill={u("abrigo")} filter={u("volC")} />

        {/* cabeza */}
        <g transform={`translate(0 ${resp / 2})`}>
          <path d="M 270 280 L 330 280 L 334 350 L 266 350 Z" fill="#c98e6a" />
          <ellipse cx="226" cy="215" rx="13" ry="24" fill={u("piel")} />
          <ellipse cx="374" cy="215" rx="13" ry="24" fill={u("piel")} />
          {/* cara alargada */}
          <path d="M 228 140 C 226 240 250 300 300 318 C 350 300 374 240 372 140 Z" fill={u("piel")} filter={u("volC")} />
          <path d="M 240 250 Q 300 300 360 250" stroke="#a86a4a" strokeWidth="3" opacity="0.4" fill="none" />
          {/* patillas */}
          <path d="M 228 150 L 238 150 L 236 238 L 228 230 Z" fill="#2a1e18" />
          <path d="M 372 150 L 362 150 L 364 238 L 372 230 Z" fill="#2a1e18" />
          {/* gafas de sol tintadas */}
          <rect x="238" y="188" width="56" height="36" rx="12" fill={u("gafas")} opacity="0.92" stroke="#2a1a0a" strokeWidth="3" />
          <rect x="306" y="188" width="56" height="36" rx="12" fill={u("gafas")} opacity="0.92" stroke="#2a1a0a" strokeWidth="3" />
          <path d="M 294 200 L 306 200" stroke="#2a1a0a" strokeWidth="4" />
          <path d="M 246 196 l 18 0 M 314 196 l 18 0" stroke="#ffe2b0" strokeWidth="4" opacity="0.7" strokeLinecap="round" />
          {/* cejas, nariz, bigote fino y sonrisa tranquila */}
          <path d="M 240 180 Q 266 170 292 180 M 308 180 Q 334 170 360 180" stroke="#2a1e18" strokeWidth="5" fill="none" />
          <path d="M 300 205 L 296 248 Q 304 254 310 248" stroke="#a86a4a" strokeWidth="3.5" fill="none" />
          <path d="M 272 266 Q 300 256 328 266" stroke="#2a1e18" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 280 282 Q 302 294 324 280" stroke="#7a3a2a" strokeWidth="4" fill="none" strokeLinecap="round" />
          {/* pelo oscuro ondulado peinado hacia atrás */}
          <path
            d="M 222 170 Q 214 92 262 70 Q 300 52 340 68 Q 388 88 378 170 Q 368 128 350 120 Q 330 104 310 116 Q 290 100 268 114 Q 246 118 232 140 Z"
            fill={u("pelo")}
            filter={u("vol")}
          />
          <path d="M 250 90 Q 280 72 320 80 M 262 104 Q 290 92 330 100" stroke="#7a6658" strokeWidth="4" opacity="0.6" fill="none" />
        </g>
      </g>
      </g>
      <use href={`#${id}cuerpo`} filter={u("borde")} opacity="0.9" mask={hueco > 0 ? u("corte") : undefined} />

      {/* convertido en luz: capa brillante encima y partículas que suben */}
      {luz > 0 && (
        <g>
          <use href={`#${id}cuerpo`} filter={u("aura")} opacity={luz * (0.85 + 0.15 * Math.sin(f / 3))} style={{ mixBlendMode: "screen" }} />
          <use href={`#${id}cuerpo`} opacity={luz * 0.45} style={{ mixBlendMode: "screen" }} />
          {Array.from({ length: 26 }, (_, i) => {
            const s = (n: number) => ((Math.sin((i + 1) * 91.7 + n * 13.1) * 43758.5) % 1 + 1) % 1;
            const vida = ((f * (0.6 + s(1) * 0.8) + s(2) * 200) % 120) / 120;
            return <circle key={i} cx={120 + s(3) * 360 + Math.sin(f / 10 + i) * 14} cy={1300 - vida * 1300} r={3 + s(4) * 7} fill="#fffbe6" opacity={luz * (1 - vida)} />;
          })}
        </g>
      )}
      {hueco > 0 && (
        <g>
          {Array.from({ length: 18 }, (_, i) => {
            const s = (n: number) => ((Math.sin((i + 3) * 51.3 + n * 7.7) * 43758.5) % 1 + 1) % 1;
            return <circle key={i} cx={100 + s(1) * 400} cy={600 + s(2) * 90 * hueco + Math.sin(f / 4 + i) * 10} r={4 + s(3) * 8} fill="#fffbe0" opacity={hueco} />;
          })}
        </g>
      )}
    </svg>
  );
};
