// Zeus y Thor dibujados en SVG con el mismo acabado que los versus de anime (tinta, sombreado cel, luz de contorno,
// aura y expresiones). Versión mitológica, no la de Marvel. Lienzo 600 × 1400, se colocan por los pies (x, y).
import React from "react";
import { interpolateColors } from "remotion";
import { Filtros, OjoAnime } from "../NarutoGojo/Personajes";
import { Puno } from "../Zenitsu/Personajes";

export type CaraDios = "serio" | "sonrisa" | "enfadado" | "sorpresa" | "dolor";

type Comun = {
  id: string;
  f: number;
  x: number;
  y: number;
  alto: number;
  cara?: CaraDios;
  brillo?: number;
  aura?: string;
  opacidad?: number;
  espejo?: boolean;
};

// lienzo común: sombra, aura, cuerpo con tinta y luz de contorno
const Lienzo: React.FC<Comun & { luzBorde: string; auraDef: string; defs: React.ReactNode; detras?: React.ReactNode; delante?: React.ReactNode; children: React.ReactNode }> = ({
  id,
  f,
  x,
  y,
  alto,
  brillo = 0,
  aura,
  opacidad = 1,
  espejo,
  luzBorde,
  auraDef,
  defs,
  detras,
  delante,
  children,
}) => {
  const k = alto / 1400;
  const u = (s: string) => `url(#${id}${s})`;
  return (
    <svg viewBox="0 0 600 1400" width={600 * k} height={alto} style={{ position: "absolute", left: x - 300 * k, top: y - alto, overflow: "visible", opacity: opacidad, transform: espejo ? "scaleX(-1)" : undefined }}>
      <defs>
        <radialGradient id={`${id}piel`} cx="42%" cy="36%" r="72%">
          <stop offset="0" stopColor="#ffe2c4" />
          <stop offset="0.55" stopColor="#e8b48a" />
          <stop offset="1" stopColor="#b47850" />
        </radialGradient>
        <linearGradient id={`${id}oro`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff2a0" />
          <stop offset="0.5" stopColor="#ffc83d" />
          <stop offset="1" stopColor="#b47a10" />
        </linearGradient>
        <linearGradient id={`${id}hierro`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c8d0dc" />
          <stop offset="0.5" stopColor="#7a8494" />
          <stop offset="1" stopColor="#3a4250" />
        </linearGradient>
        {defs}
        <Filtros id={id} luzBorde={luzBorde} aura={aura ?? auraDef} />
      </defs>
      <ellipse cx="300" cy="1385" rx="230" ry="24" fill="#000" opacity="0.45" filter={u("sua")} />
      {brillo > 0 && <use href={`#${id}cuerpo`} filter={u("aura")} opacity={1.4 * brillo * (0.75 + 0.25 * Math.sin(f / 3))} style={{ mixBlendMode: "screen" }} />}
      {detras}
      <g id={`${id}cuerpo`} filter={u("tinta")}>
        {children}
      </g>
      <use href={`#${id}cuerpo`} filter={u("borde")} opacity="0.9" />
      {delante}
    </svg>
  );
};

// ojos, cejas y boca (la boca asoma entre el bigote y la barba)
const Cara: React.FC<{ id: string; f: number; cara: CaraDios; ceja: string; iris: string; ojosLuz?: number }> = ({ id, f, cara, ceja, iris, ojosLuz = 0 }) => {
  const X = (s: number, d: number) => 300 + s * d;
  const cerrados = cara === "dolor" || (cara === "serio" && f % 97 < 3);
  const a = cara === "enfadado" ? 1 : cara === "sorpresa" ? -0.6 : 0;
  const cejaD = (s: number) => {
    const P = (d: number) => X(s, d);
    if (cara === "enfadado") return `M ${P(70)} 166 Q ${P(40)} 170 ${P(8)} 190 L ${P(12)} 202 Q ${P(40)} 186 ${P(68)} 180 Z`;
    if (cara === "sorpresa") return `M ${P(68)} 168 Q ${P(38)} 146 ${P(8)} 160 L ${P(10)} 172 Q ${P(38)} 160 ${P(66)} 180 Z`;
    if (cara === "dolor") return `M ${P(68)} 180 Q ${P(40)} 164 ${P(10)} 166 L ${P(12)} 178 Q ${P(40)} 176 ${P(66)} 192 Z`;
    return `M ${P(70)} 176 Q ${P(40)} 162 ${P(8)} 176 L ${P(10)} 188 Q ${P(40)} 176 ${P(68)} 188 Z`;
  };
  return (
    <g>
      {[-1, 1].map((s) =>
        cerrados ? (
          <path key={s} d={`M ${X(s, 58)} 208 Q ${X(s, 34)} ${cara === "dolor" ? 198 : 220} ${X(s, 10)} 208`} stroke="#1a0e0b" strokeWidth="6" fill="none" strokeLinecap="round" />
        ) : (
          <OjoAnime key={s} id={id} s={s} cx={300} y={208} a={a} iris={iris} irisR={cara === "sorpresa" ? 9 : 13} />
        ),
      )}
      {ojosLuz > 0 &&
        [-1, 1].map((s) => <ellipse key={s} cx={X(s, 32)} cy={208} rx={30} ry={16} fill="#e8f8ff" opacity={ojosLuz} filter={`url(#${id}glow)`} style={{ mixBlendMode: "screen" }} />)}
      {[-1, 1].map((s) => (
        <path key={s} d={cejaD(s)} fill={ceja} />
      ))}
      <path d="M 304 222 Q 312 246 300 256" stroke="#9a5a3a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </g>
  );
};

const Boca: React.FC<{ cara: CaraDios; y: number }> = ({ cara, y }) =>
  cara === "sonrisa" ? (
    <g>
      <path d={`M 270 ${y} Q 300 ${y + 26} 330 ${y} Q 300 ${y + 10} 270 ${y} Z`} fill="#5a1414" />
      <path d={`M 274 ${y + 1} Q 300 ${y + 10} 326 ${y + 1} L 322 ${y + 7} Q 300 ${y + 14} 278 ${y + 7} Z`} fill="#fff" />
    </g>
  ) : cara === "enfadado" ? (
    <g>
      <path d={`M 270 ${y - 4} Q 300 ${y - 10} 330 ${y - 4} Q 324 ${y + 24} 300 ${y + 26} Q 276 ${y + 24} 270 ${y - 4} Z`} fill="#3a1010" />
      <path d={`M 273 ${y - 3} Q 300 ${y - 8} 327 ${y - 3} L 325 ${y + 5} Q 300 ${y} 275 ${y + 5} Z`} fill="#fff" />
    </g>
  ) : cara === "sorpresa" ? (
    <ellipse cx="300" cy={y + 6} rx="11" ry="14" fill="#4a1414" />
  ) : cara === "dolor" ? (
    <path d={`M 276 ${y + 6} q 8 -8 16 0 t 16 0 t 16 0`} stroke="#4a1414" strokeWidth="5" fill="none" strokeLinecap="round" />
  ) : (
    <path d={`M 282 ${y + 4} Q 300 ${y} 318 ${y + 4}`} stroke="#5a2a20" strokeWidth="4" fill="none" strokeLinecap="round" />
  );

// rayo de Zeus en la mano (zigzag dorado con halo)
export const RayoZeus: React.FC<{ id: string; f: number; x: number; y: number; giro?: number; tam?: number }> = ({ id, f, x, y, giro = 0, tam = 1 }) => {
  const d = "M 0 -170 L 26 -60 L 6 -56 L 34 40 L 12 42 L 40 170 L -26 20 L -4 18 L -34 -70 L -12 -72 Z";
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${tam})`}>
      <path d={d} fill="#fff3a0" filter={`url(#${id}glow)`} opacity={0.8 + 0.2 * Math.sin(f / 2)} />
      <path d={d} fill={`url(#${id}oro)`} stroke="#fff" strokeWidth="5" />
    </g>
  );
};

// ======================= ZEUS =======================
export const Zeus: React.FC<Comun & { pose?: "reposo" | "rayo" | "senalar"; furia?: number }> = (p) => {
  const { id, f, cara = "serio", pose = "reposo", furia = 0 } = p;
  const u = (s: string) => `url(#${id}${s})`;
  const resp = Math.sin(f / 18) * 4;
  const X = (s: number, d: number) => 300 + s * d;
  const v = (i: number) => Math.sin(f / 16 + i) * 5;
  const brazo = (s: number, mano: [number, number]) => {
    const hx = X(s, 118);
    const hy = 400;
    const mx = (hx + mano[0]) / 2 + s * 30;
    const my = (hy + mano[1]) / 2;
    return (
      <g>
        <path d={`M ${hx} ${hy} Q ${mx} ${my} ${mano[0]} ${mano[1]}`} stroke={u("piel")} strokeWidth="78" strokeLinecap="round" fill="none" filter={u("vol")} />
        <path d={`M ${(mx + mano[0]) / 2} ${(my + mano[1]) / 2 - 30} L ${(mx + mano[0]) / 2} ${(my + mano[1]) / 2 + 30}`} stroke={u("oro")} strokeWidth="70" strokeLinecap="butt" />
        <Puno x={mano[0]} y={mano[1] + 20} r={32} fill={u("piel")} giro={s * -90} filtro={u("volC")} />
      </g>
    );
  };
  const manoDer: [number, number] = pose === "rayo" ? [470, 80] : pose === "senalar" ? [590, 420] : [X(1, 140), 730];
  return (
    <Lienzo
      {...p}
      luzBorde="#d8f0ff"
      auraDef="#7ad8ff"
      defs={
        <>
          <linearGradient id={`${id}tela`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.6" stopColor="#e6ecf4" />
            <stop offset="1" stopColor="#a8b4c8" />
          </linearGradient>
          <radialGradient id={`${id}canas`} gradientUnits="userSpaceOnUse" cx="300" cy="200" r="260">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.7" stopColor="#e4e8f0" />
            <stop offset="1" stopColor="#9aa4b8" />
          </radialGradient>
          <linearGradient id={`${id}iris`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a3a6a" />
            <stop offset="0.5" stopColor="#3ab0ff" />
            <stop offset="1" stopColor="#d8f4ff" />
          </linearGradient>
        </>
      }
      detras={
        // melena blanca que cae por la espalda
        <path d={`M 196 160 Q 170 330 ${190 + v(1)} 520 L ${410 + v(2)} 520 Q 430 330 404 160 Z`} fill={u("canas")} opacity={0.98} />
      }
      delante={
        <>
          {pose === "rayo" && <RayoZeus id={id} f={f} x={470} y={-60} giro={10} tam={1.1} />}
          {furia > 0 &&
            Array.from({ length: 5 }, (_, i) => {
              const a = (i / 5) * Math.PI * 2 + Math.floor(f / 2);
              return <path key={i} d={`M ${300 + Math.cos(a) * 200} ${700 + Math.sin(a) * 500} l ${18 * Math.cos(a + 1)} 40 l -24 10 l 30 50`} stroke="#bff0ff" strokeWidth="5" fill="none" opacity={furia * 0.8} style={{ mixBlendMode: "screen" }} />;
            })}
        </>
      }
    >
      {/* túnica larga hasta los pies y sandalias */}
      <g filter={u("vol")}>
        <path d="M 200 760 L 400 760 Q 440 1050 470 1340 L 130 1340 Q 160 1050 200 760 Z" fill={u("tela")} />
        <path d="M 168 1320 L 290 1320 L 292 1372 Q 230 1384 166 1372 Z M 310 1320 L 434 1320 L 436 1372 Q 372 1384 308 1372 Z" fill="#8a5a2a" />
      </g>
      <g fill="none" stroke="#9aa8bc" strokeWidth="5" opacity="0.7">
        <path d="M 250 790 Q 230 1050 200 1320 M 300 790 L 300 1320 M 350 790 Q 370 1050 400 1320" />
      </g>
      <path d="M 140 1310 L 460 1310" stroke={u("oro")} strokeWidth="14" />
      {/* torso musculoso con la tela cruzada sobre el hombro */}
      <g filter={u("vol")}>
        <path d={`M 200 ${370 + resp / 2} Q 300 350 400 ${370 + resp / 2} Q 436 392 432 450 L 404 780 L 196 780 L 168 450 Q 164 392 200 ${370 + resp / 2} Z`} fill={u("piel")} />
        <path d={`M 168 420 Q 200 370 250 372 L 420 760 L 196 780 L 180 560 Z`} fill={u("tela")} />
      </g>
      <path d="M 300 470 Q 340 500 380 470 M 320 560 L 380 556 M 324 620 L 378 616" stroke="#a86a46" strokeWidth="5" fill="none" opacity="0.7" />
      <path d="M 196 760 L 404 760 L 406 796 L 194 796 Z" fill={u("oro")} />
      <circle cx="300" cy="778" r="20" fill={u("oro")} stroke="#7a5000" strokeWidth="4" />
      {/* brazos */}
      {brazo(-1, [X(-1, 140), 730])}
      {brazo(1, manoDer)}
      {/* cabeza */}
      <g transform={`translate(0 ${resp / 2})`}>
        <path d="M 262 280 L 338 280 L 346 360 Q 300 372 254 360 Z" fill="#c88a60" />
        <path d="M 226 150 C 224 205 232 240 250 266 C 266 290 282 302 300 304 C 318 302 334 290 350 266 C 368 240 376 205 374 150 C 372 106 340 86 300 86 C 260 86 228 106 226 150 Z" fill={u("piel")} filter={u("volC")} />
        <path d="M 252 128 Q 270 120 288 126 M 312 126 Q 330 120 348 128" stroke="#b07a58" strokeWidth="3" fill="none" opacity="0.7" />
        <Cara id={id} f={f} cara={cara} ceja="#f4f6fa" iris={`${id}iris`} ojosLuz={furia} />
        {/* barba blanca enorme en mechones */}
        <path
          d={`M 222 200 Q 214 300 240 380 Q ${262 + v(3)} 470 ${300 + v(4)} 500 Q ${338 + v(5)} 470 360 380 Q 386 300 378 200 Q 364 262 340 282 Q 300 300 260 282 Q 236 262 222 200 Z`}
          fill={u("canas")}
          filter={u("vol")}
        />
        <path d="M 260 320 Q 270 400 290 470 M 300 310 L 300 490 M 340 320 Q 330 400 310 470" stroke="#b8c2d2" strokeWidth="4" fill="none" />
        {/* bigote y boca */}
        <path d="M 300 262 Q 270 256 248 284 Q 276 276 300 276 Q 324 276 352 284 Q 330 256 300 262 Z" fill="#f4f6fa" />
        <Boca cara={cara} y={284} />
        {/* pelo blanco por arriba y corona de laurel dorada */}
        <path className="sin" d="M 214 170 Q 206 70 300 58 Q 394 70 386 170 Q 370 110 300 104 Q 230 110 214 170 Z" fill={u("canas")} filter={u("vol")} />
        <path d="M 216 140 Q 300 100 384 140" stroke={u("oro")} strokeWidth="10" fill="none" />
        {Array.from({ length: 7 }, (_, i) => {
          const t = i / 6;
          const lx = 222 + t * 156;
          const ly = 136 - Math.sin(t * Math.PI) * 30;
          return (
            <g key={i}>
              <ellipse cx={lx - 10} cy={ly - 10} rx={8} ry={18} transform={`rotate(-30 ${lx - 10} ${ly - 10})`} fill={u("oro")} />
              <ellipse cx={lx + 10} cy={ly - 10} rx={8} ry={18} transform={`rotate(30 ${lx + 10} ${ly - 10})`} fill={u("oro")} />
            </g>
          );
        })}
      </g>
    </Lienzo>
  );
};

// ======================= MJÖLNIR =======================
export const Mjolnir: React.FC<{ x: number; y: number; giro?: number; tam?: number; brillo?: number }> = ({ x, y, giro = 0, tam = 1, brillo = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${tam})`}>
    {brillo > 0 && <rect x={-100} y={-200} width={200} height={130} rx={20} fill="#9ad8ff" opacity={brillo * 0.5} style={{ filter: "blur(18px)" }} />}
    {/* mango corto con cuero y cordón */}
    <rect x={-14} y={-80} width={28} height={150} rx={8} fill="#6a4020" stroke="#1a0e0b" strokeWidth={5} />
    {[-50, -20, 10, 40].map((yy) => (
      <path key={yy} d={`M -14 ${yy} L 14 ${yy + 14}`} stroke="#3a2010" strokeWidth={4} />
    ))}
    <circle cx={0} cy={80} r={14} fill="#8a8a96" stroke="#1a0e0b" strokeWidth={4} />
    {/* cabeza del martillo con nudos grabados */}
    <path d="M -88 -190 L 88 -190 L 96 -80 L -96 -80 Z" fill="#8c96a6" stroke="#1a0e0b" strokeWidth={6} />
    <path d="M -88 -190 L 88 -190 L 90 -170 L -90 -170 Z" fill="#c8d0dc" />
    <path d="M -40 -150 q 40 -24 80 0 q -40 24 -80 0 Z M -40 -120 q 40 24 80 0" stroke="#4a5262" strokeWidth={5} fill="none" />
    <circle cx={0} cy={-135} r={10} fill="none" stroke="#4a5262" strokeWidth={5} />
  </g>
);

// ======================= THOR =======================
export const Thor: React.FC<Comun & { pose?: "reposo" | "alzar" | "golpe" | "sinMartillo" | "lucha"; canas?: number; cinturon?: number; rayos?: number }> = (p) => {
  const { id, f, cara = "serio", pose = "reposo", canas = 0, cinturon = 0, rayos = 0 } = p;
  const u = (s: string) => `url(#${id}${s})`;
  const resp = Math.sin(f / 18) * 4;
  const X = (s: number, d: number) => 300 + s * d;
  const v = (i: number) => Math.sin(f / 15 + i) * 5;
  const pelo = interpolateColors(canas, [0, 1], ["#d8501e", "#e8eaee"]);
  const peloOsc = interpolateColors(canas, [0, 1], ["#8a2a0e", "#9aa0aa"]);
  const brazo = (s: number, mano: [number, number]) => {
    const hx = X(s, 120);
    const hy = 400;
    const mx = (hx + mano[0]) / 2 + s * 30;
    const my = (hy + mano[1]) / 2;
    return (
      <g>
        <path d={`M ${hx} ${hy} Q ${mx} ${my} ${mano[0]} ${mano[1]}`} stroke={u("piel")} strokeWidth="84" strokeLinecap="round" fill="none" filter={u("vol")} />
        <path d={`M ${hx} ${hy} Q ${(hx + mx) / 2} ${(hy + my) / 2} ${(hx + mx) / 2 + s * 6} ${(hy + my) / 2 + 30}`} stroke="#3a4a62" strokeWidth="92" strokeLinecap="round" fill="none" />
        {/* guante de hierro Járngreipr */}
        <Puno x={mano[0]} y={mano[1] + 20} r={36} fill={u("hierro")} giro={s * -90} filtro={u("volC")} />
      </g>
    );
  };
  const manoDer: [number, number] = pose === "alzar" ? [440, 90] : pose === "golpe" ? [580, 520] : pose === "lucha" ? [470, 520] : [X(1, 146), 720];
  const manoIzq: [number, number] = pose === "lucha" ? [130, 520] : [X(-1, 146), 720];
  const martillo =
    pose === "sinMartillo" ? null : pose === "alzar" ? (
      <Mjolnir x={440} y={110} giro={0} brillo={rayos} />
    ) : pose === "golpe" ? (
      <Mjolnir x={590} y={540} giro={70} brillo={rayos} />
    ) : pose === "lucha" ? null : (
      <Mjolnir x={X(1, 146)} y={740} giro={180} tam={0.95} brillo={rayos} />
    );
  return (
    <Lienzo
      {...p}
      luzBorde="#ffe0b0"
      auraDef="#9ad8ff"
      defs={
        <>
          <linearGradient id={`${id}capa`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e8342a" />
            <stop offset="1" stopColor="#7a0e0e" />
          </linearGradient>
          <linearGradient id={`${id}malla`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7a8a9e" />
            <stop offset="1" stopColor="#3a4658" />
          </linearGradient>
          <pattern id={`${id}escamas`} width="24" height="18" patternUnits="userSpaceOnUse">
            <path d="M 0 0 Q 12 18 24 0" fill="none" stroke="#2a3446" strokeWidth="3" />
          </pattern>
          <linearGradient id={`${id}iris`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a2a5a" />
            <stop offset="0.5" stopColor="#4a90e8" />
            <stop offset="1" stopColor="#c8e8ff" />
          </linearGradient>
        </>
      }
      detras={
        <>
          {/* capa roja ondeando */}
          <path d={`M 190 380 Q 120 800 ${90 + v(1) * 3} 1290 L ${520 + v(2) * 3} 1290 Q 480 800 410 380 Z`} fill={u("capa")} />
          {/* melena larga por detrás */}
          <path d={`M 200 170 Q 176 330 ${200 + v(3)} 480 L ${400 + v(4)} 480 Q 424 330 400 170 Z`} fill={pelo} />
        </>
      }
      delante={
        <>
          {martillo}
          {rayos > 0 &&
            pose === "alzar" &&
            Array.from({ length: 4 }, (_, i) => {
              const a = -Math.PI / 2 + (i - 1.5) * 0.6 + Math.sin(Math.floor(f / 2) * 3 + i) * 0.2;
              return <path key={i} d={`M 440 -40 l ${Math.cos(a) * 60} ${Math.sin(a) * 60} l 20 -14 l ${Math.cos(a) * 80} ${Math.sin(a) * 80}`} stroke="#d8f4ff" strokeWidth="6" fill="none" opacity={rayos} style={{ mixBlendMode: "screen" }} />;
            })}
        </>
      }
    >
      {/* piernas, botas de piel */}
      <g filter={u("vol")}>
        <path d="M 210 780 L 390 780 Q 404 1000 410 1230 L 316 1236 L 300 960 L 284 1236 L 190 1230 Q 196 1000 210 780 Z" fill="#5a3a24" />
        <path d="M 182 1200 L 290 1204 L 296 1350 Q 290 1384 236 1384 Q 172 1384 176 1350 Z M 310 1204 L 418 1200 L 424 1350 Q 428 1384 364 1384 Q 304 1384 304 1350 Z" fill="#3a2414" />
        <path d="M 176 1196 Q 236 1180 296 1196 L 294 1226 Q 236 1214 178 1226 Z M 304 1196 Q 364 1180 424 1196 L 422 1226 Q 364 1214 306 1226 Z" fill="#c8b090" />
      </g>
      {/* túnica con cota de malla */}
      <g filter={u("vol")}>
        <path d={`M 196 ${370 + resp / 2} Q 300 350 404 ${370 + resp / 2} Q 444 392 440 450 L 420 900 L 180 900 L 160 450 Q 156 392 196 ${370 + resp / 2} Z`} fill={u("malla")} />
      </g>
      <path className="sin" d={`M 196 ${370 + resp / 2} Q 300 350 404 ${370 + resp / 2} Q 444 392 440 450 L 420 900 L 180 900 L 160 450 Q 156 392 196 ${370 + resp / 2} Z`} fill={u("escamas")} opacity="0.6" />
      {/* cinturón Megingjörð */}
      <path d="M 176 760 L 424 760 L 428 812 L 172 812 Z" fill="#6a4020" />
      <rect x="262" y="752" width="76" height="68" rx="10" fill={u("oro")} />
      <path d="M 280 770 L 320 802 M 320 770 L 280 802" stroke="#7a5000" strokeWidth="5" />
      {cinturon > 0 && <path d="M 176 760 L 424 760 L 428 812 L 172 812 Z" fill="#ffe680" opacity={cinturon * (0.6 + 0.3 * Math.sin(f / 2))} filter={u("glow")} style={{ mixBlendMode: "screen" }} />}
      {/* broches de la capa */}
      <circle cx="210" cy="392" r="18" fill={u("oro")} />
      <circle cx="390" cy="392" r="18" fill={u("oro")} />
      {/* brazos */}
      {brazo(-1, manoIzq)}
      {brazo(1, manoDer)}
      {/* cabeza */}
      <g transform={`translate(0 ${resp / 2})`}>
        <path d="M 262 280 L 338 280 L 346 360 Q 300 372 254 360 Z" fill="#c88a60" />
        <path d="M 226 150 C 224 205 232 240 250 266 C 266 290 282 302 300 304 C 318 302 334 290 350 266 C 368 240 376 205 374 150 C 372 106 340 86 300 86 C 260 86 228 106 226 150 Z" fill={u("piel")} filter={u("volC")} />
        <Cara id={id} f={f} cara={cara} ceja={peloOsc} iris={`${id}iris`} />
        {/* barba roja con dos trenzas */}
        <path d={`M 224 200 Q 220 290 250 340 Q 276 380 300 384 Q 324 380 350 340 Q 380 290 376 200 Q 362 262 340 282 Q 300 300 260 282 Q 238 262 224 200 Z`} fill={pelo} filter={u("vol")} />
        {[-1, 1].map((s) => (
          <g key={s}>
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={X(s, 26) + v(i + s) * 0.4} cy={392 + i * 30} rx={16 - i * 2} ry={18} fill={pelo} />
            ))}
            <rect x={X(s, 26) - 10} y={500} width={20} height={14} rx={4} fill={u("oro")} />
          </g>
        ))}
        <path d="M 300 262 Q 272 256 252 282 Q 278 274 300 276 Q 322 274 348 282 Q 328 256 300 262 Z" fill={peloOsc} />
        <Boca cara={cara} y={284} />
        {/* pelo por arriba */}
        <path className="sin" d="M 212 176 Q 200 66 300 54 Q 400 66 388 176 Q 376 112 300 100 Q 224 112 212 176 Z" fill={pelo} filter={u("vol")} />
        <path d="M 240 90 Q 270 76 300 80 M 316 80 Q 344 84 364 100" stroke="#fff0d0" strokeWidth="5" fill="none" strokeLinecap="round" opacity={0.5 - canas * 0.3} />
      </g>
    </Lienzo>
  );
};
