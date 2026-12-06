import React from "react";
import { random } from "remotion";

// Kit de montaña nevada realista (SVG 1080×1920, dentro de <Lienzo>) para "El Paso Dyatlov".

// ------------------------------------------------------------------ cielo
export const CieloNoche: React.FC<{ f: number; luna?: boolean; aurora?: number; dia?: boolean; id?: string }> = ({ f, luna = true, aurora = 0.5, dia = false, id = "c" }) => (
  <g>
    <defs>
      <linearGradient id={`cielo${id}`} x1="0" y1="0" x2="0" y2="1">
        {dia ? (
          <>
            <stop offset="0" stopColor="#8a96a6" />
            <stop offset="1" stopColor="#d7dde4" />
          </>
        ) : (
          <>
            <stop offset="0" stopColor="#02040c" />
            <stop offset="0.55" stopColor="#0b1530" />
            <stop offset="1" stopColor="#1d2b4a" />
          </>
        )}
      </linearGradient>
      <radialGradient id={`luna${id}`}>
        <stop offset="0" stopColor="#f4f6ff" stopOpacity="0.55" />
        <stop offset="1" stopColor="#f4f6ff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="1080" height="1920" fill={`url(#cielo${id})`} />
    {!dia &&
      Array.from({ length: 160 }, (_, i) => {
        const tw = 0.5 + 0.5 * Math.sin(f / (6 + (i % 7)) + i);
        return <circle key={i} cx={random(`st${i}`) * 1080} cy={random(`sy${i}`) * 1100} r={random(`sr${i}`) * 1.8 + 0.3} fill="#fff" opacity={(0.25 + random(`so${i}`) * 0.6) * (0.6 + 0.4 * tw)} />;
      })}
    {!dia && aurora > 0 && (
      <g opacity={aurora} style={{ mixBlendMode: "screen" }}>
        {[0, 1, 2].map((k) => (
          <path
            key={k}
            d={`M-100 ${420 + k * 70 + Math.sin(f / 40 + k) * 30} C200 ${300 + k * 60 + Math.sin(f / 33 + k) * 40} 500 ${520 + k * 50} 760 ${380 + k * 60 + Math.cos(f / 37 + k) * 30} S1100 ${460 + k * 40} 1200 ${400 + k * 70}`}
            stroke={k === 1 ? "#6dffb0" : "#3fd6a0"}
            strokeWidth={90 - k * 20}
            strokeOpacity={0.12}
            fill="none"
            style={{ filter: "blur(24px)" }}
          />
        ))}
      </g>
    )}
    {luna && !dia && (
      <g>
        <circle cx="820" cy="300" r="190" fill={`url(#luna${id})`} />
        <circle cx="820" cy="300" r="52" fill="#eef1fb" />
        <circle cx="806" cy="290" r="10" fill="#d4d9e6" />
        <circle cx="834" cy="318" r="7" fill="#d4d9e6" />
      </g>
    )}
  </g>
);

// ------------------------------------------------------------------ cordilleras por capas (perspectiva atmosférica)
// crestas irregulares por desplazamiento del punto medio; roca y nieve con relieve (iluminación difusa)
const cresta = (semilla: string, y0: number, alto: number) => {
  let ps: [number, number][] = [
    [-80, y0 - alto * 0.2],
    [1160, y0 - alto * 0.35],
  ];
  let amp = alto;
  for (let it = 0; it < 7; it++) {
    const nuevos: [number, number][] = [];
    for (let i = 0; i < ps.length - 1; i++) {
      const [x1, y1] = ps[i];
      const [x2, y2] = ps[i + 1];
      nuevos.push(ps[i], [(x1 + x2) / 2 + (random(`${semilla}x${it}-${i}`) - 0.5) * (x2 - x1) * 0.3, (y1 + y2) / 2 - (random(`${semilla}${it}-${i}`) - 0.3) * amp]);
    }
    nuevos.push(ps[ps.length - 1]);
    ps = nuevos;
    amp *= it < 3 ? 0.62 : 0.5;
  }
  return ps.map(([x, y]) => [x, Math.min(y, y0)] as [number, number]);
};

export const Montes: React.FC<{ base?: number; capas?: number; dia?: boolean; semilla?: string }> = ({ base = 1150, capas = 4, dia = false, semilla = "m" }) => (
  <g>
    {Array.from({ length: capas }, (_, k) => {
      const lejos = capas - 1 - k; // 0 = la más cercana
      const y0 = base - lejos * 120;
      const alto = 330 + lejos * 60;
      const ps = cresta(`${semilla}${k}`, y0, alto);
      const d = `M-80 1920 L${ps.map((p) => p.join(" ")).join(" L")} L1160 1920 Z`;
      const id = `${semilla}${k}`;
      const niebla = dia ? "#dfe5ec" : "#16203a";
      return (
        <g key={k}>
          <defs>
            <clipPath id={`cm${id}`}>
              <path d={d} />
            </clipPath>
            <filter id={`rm${id}`} x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency={`${0.0035 + k * 0.0012} ${0.009 + k * 0.002}`} numOctaves="6" seed={k * 7 + 3} result="n" />
              <feDiffuseLighting in="n" surfaceScale={14 - lejos * 2} lightingColor={dia ? "#f6f8fb" : "#b8c8e8"} result="l">
                <feDistantLight azimuth="210" elevation={dia ? 50 : 34} />
              </feDiffuseLighting>
            </filter>
            <linearGradient id={`bm${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity={dia ? 0.35 : 0.22} />
              <stop offset="0.4" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`gm${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={niebla} stopOpacity={0.05 + lejos * 0.18} />
              <stop offset="1" stopColor={niebla} stopOpacity={0.55 + lejos * 0.12} />
            </linearGradient>
          </defs>
          <g clipPath={`url(#cm${id})`}>
            <rect y={y0 - alto * 1.6} width="1080" height={1920} filter={`url(#rm${id})`} />
            <rect y={y0 - alto * 1.1} width="1080" height={alto * 1.3} fill={`url(#bm${id})`} />
            <rect y={y0 - alto * 1.6} width="1080" height={1920} fill={`url(#gm${id})`} />
          </g>
          {/* filo de la cresta iluminado */}
          <polyline points={ps.map((p) => p.join(",")).join(" ")} fill="none" stroke={dia ? "#ffffff" : "#dfe8ff"} strokeOpacity={0.35 - lejos * 0.06} strokeWidth="2" />
        </g>
      );
    })}
  </g>
);

// ------------------------------------------------------------------ suelo de nieve con relieve
export const Nieve: React.FC<{ y: number; semilla?: number; dia?: boolean; noche?: boolean }> = ({ y, semilla = 2, dia = false }) => (
  <g>
    <defs>
      <filter id={`nv${semilla}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.02" numOctaves="4" seed={semilla} result="n" />
        <feDiffuseLighting in="n" surfaceScale="6" lightingColor={dia ? "#f4f7fb" : "#9fb2d6"} result="l">
          <feDistantLight azimuth="250" elevation="38" />
        </feDiffuseLighting>
      </filter>
      <linearGradient id={`nvg${semilla}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity="0.35" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect y={y} width="1080" height={1920 - y} filter={`url(#nv${semilla})`} />
    <rect y={y} width="1080" height="160" fill={`url(#nvg${semilla})`} />
  </g>
);

// ------------------------------------------------------------------ copos de nieve en tres profundidades y rachas de viento
export const Copos: React.FC<{ f: number; n?: number; viento?: number; fuerza?: number; semilla?: string }> = ({ f, n = 120, viento = 1, fuerza = 1, semilla = "cp" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const capa = i % 3; // 0 lejos, 2 cerca
      const v = (2 + capa * 3 + random(`${semilla}v${i}`) * 2) * fuerza;
      const x0 = random(`${semilla}x${i}`) * 1300 - 100;
      const y = ((random(`${semilla}y${i}`) * 2000 + f * v * 2) % 2000) - 40;
      const x = ((x0 + f * v * viento * 2.2 + Math.sin(f / 15 + i) * 12) % 1300) - 100;
      const r = 1.2 + capa * 2.2 + random(`${semilla}r${i}`);
      return <ellipse key={i} cx={x} cy={y} rx={r * (1 + viento * 0.6)} ry={r} fill="#f2f6ff" opacity={0.35 + capa * 0.2} style={capa === 2 ? { filter: "blur(2.5px)" } : undefined} />;
    })}
    {viento > 1.2 &&
      Array.from({ length: 14 }, (_, i) => {
        const y = (random(`${semilla}w${i}`) * 1920 + f * 8) % 1920;
        const x = ((random(`${semilla}wx${i}`) * 1400 + f * 40) % 1600) - 300;
        return <path key={`w${i}`} d={`M${x} ${y} q120 -20 260 10`} stroke="#e6eefc" strokeOpacity="0.12" strokeWidth="18" fill="none" style={{ filter: "blur(6px)" }} />;
      })}
  </g>
);

// ------------------------------------------------------------------ tienda de lona (vista 3/4)
// luz 0..1 farol dentro; sombras 0..1 siluetas moviéndose; rajas 0..1 cortes en el lateral; hundida 0..1 lona caída y nieve encima
export const Tienda: React.FC<{ x: number; y: number; escala?: number; luz?: number; sombras?: number; rajas?: number; hundida?: number; f: number; id?: string }> = ({
  x,
  y,
  escala = 1,
  luz = 0,
  sombras = 0,
  rajas = 0,
  hundida = 0,
  f,
  id = "t",
}) => {
  const cresta = -220 + hundida * 120;
  const pandeo = hundida * 60;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <defs>
        <linearGradient id={`lona${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9aa86" />
          <stop offset="1" stopColor="#7a6c50" />
        </linearGradient>
        <linearGradient id={`lonaF${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8f8162" />
          <stop offset="1" stopColor="#a89a78" />
        </linearGradient>
        <radialGradient id={`farol${id}`} cx="0.45" cy="0.6" r="0.6">
          <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ff9a3a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* sombra en la nieve */}
      <ellipse cx="60" cy="10" rx="520" ry="50" fill="#0a1020" opacity="0.4" style={{ filter: "blur(8px)" }} />
      {/* cuerdas tensoras y estacas */}
      {[[-420, -60, -560, 20], [420, -60, 600, 30], [-300, cresta + 20, -620, 0], [520, cresta + 40, 760, 10]].map(([a, b, c, d], i) => (
        <g key={i}>
          <line x1={a} y1={b} x2={c} y2={d} stroke="#3a3428" strokeWidth="3" opacity={1 - hundida * 0.6} />
          <rect x={c - 4} y={d - 18} width="8" height="22" fill="#4a3a2a" />
        </g>
      ))}
      {/* lateral largo (se ve en diagonal) */}
      <path d={`M-380 0 L-300 ${cresta} L520 ${cresta - 30 + pandeo} L640 -10 Z`} fill={`url(#lona${id})`} />
      {/* pliegues de la lona */}
      {Array.from({ length: 7 }, (_, i) => {
        const t = (i + 1) / 8;
        return <path key={i} d={`M${-380 + t * 1020} ${-5 * t} L${-300 + t * 820} ${cresta - 30 * t + pandeo * Math.sin(t * Math.PI)}`} stroke="#5a4e38" strokeOpacity="0.35" strokeWidth="4" fill="none" />;
      })}
      {/* luz del farol atravesando la lona */}
      {luz > 0 && <path d={`M-380 0 L-300 ${cresta} L520 ${cresta - 30 + pandeo} L640 -10 Z`} fill={`url(#farol${id})`} opacity={luz * (0.85 + 0.15 * Math.sin(f / 3))} style={{ mixBlendMode: "screen" }} />}
      {/* sombras de las personas dentro */}
      {sombras > 0 &&
        [0, 1, 2, 3].map((k) => {
          const px = -160 + k * 170 + Math.sin(f / 4 + k * 2) * 40 * sombras;
          const alza = Math.abs(Math.sin(f / 5 + k)) * 30 * sombras;
          return (
            <g key={k} opacity={0.55 * sombras} fill="#2a1a0a">
              <ellipse cx={px} cy={-110 - alza} rx="26" ry="30" />
              <path d={`M${px - 40} ${-80 - alza} Q${px} ${-100 - alza} ${px + 40} ${-80 - alza} L${px + 50} -10 L${px - 50} -10 Z`} />
            </g>
          );
        })}
      {/* rajas desde dentro */}
      {rajas > 0 &&
        [[-60, 0.0], [160, 0.2]].map(([rx, d0], i) => {
          const p = Math.max(0, Math.min(1, (rajas - d0) / (1 - d0)));
          return <path key={i} d={`M${rx} ${cresta + 30} L${rx + 30 * p} ${cresta + 30 + 170 * p}`} stroke="#0a0c12" strokeWidth={10 + 8 * p} strokeLinecap="round" />;
        })}
      {/* frente triangular */}
      <path d={`M-380 0 L-300 ${cresta} L-200 0 Z`} fill={`url(#lonaF${id})`} />
      <path d={`M-300 ${cresta} L-300 0`} stroke="#5a4e38" strokeWidth="3" />
      {/* nieve sobre la cresta y acumulada */}
      <path d={`M-300 ${cresta} L520 ${cresta - 30 + pandeo}`} stroke="#eef3fb" strokeWidth={10 + hundida * 20} strokeLinecap="round" />
      {hundida > 0 && <path d={`M-420 10 C-200 ${-60 - hundida * 80} 300 ${-90 - hundida * 60} 700 0 Z`} fill="#e8eef8" opacity={hundida} />}
      {/* esquís y bastones clavados */}
      {[[-520, 0], [-500, 6], [690, 0]].map(([sx, sy], i) => (
        <g key={i} opacity={1 - hundida * 0.7}>
          <rect x={sx} y={-320 + sy} width="10" height="330" rx="5" fill={i === 2 ? "#3a2a1a" : "#6a3a1e"} transform={`rotate(${i === 1 ? 6 : -4} ${sx} 0)`} />
        </g>
      ))}
    </g>
  );
};

// ------------------------------------------------------------------ abeto/cedro nevado (ramas dentadas y caídas)
const rama = (yy: number, w: number, k: string, lado: number) => {
  const n = 6;
  const pts: string[] = [`0 ${yy - 30}`];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const x = lado * w * t;
    const y = yy - 30 + t * 120 + (i % 2 ? 26 : -4) + (random(`${k}${i}`) - 0.5) * 18;
    pts.push(`${x} ${y}`);
  }
  pts.push(`${lado * w * 0.35} ${yy + 80}`, `0 ${yy + 96}`);
  return `M${pts.join(" L")} Z`;
};
export const Cedro: React.FC<{ x: number; y: number; escala?: number; rotas?: boolean; noche?: boolean }> = ({ x, y, escala = 1, rotas = false, noche = true }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <rect x="-20" y="-1000" width="40" height="1000" fill={noche ? "#1e1814" : "#3a2e24"} />
    <rect x="-20" y="-1000" width="12" height="1000" fill="#000" opacity="0.3" />
    {Array.from({ length: 12 }, (_, i) => {
      const yy = -1180 + i * 92;
      const w = 70 + i * 32;
      const roto = rotas && i > 6 && i < 10;
      if (roto) return <path key={i} d={`M10 ${yy + 40} l${30 + i * 4} -16 M-10 ${yy + 50} l${-26 - i * 3} -12`} stroke="#c9b48a" strokeWidth="6" />;
      return (
        <g key={i}>
          {[-1, 1].map((l) => (
            <g key={l}>
              <path d={rama(yy, w, `r${i}${l}`, l)} fill={noche ? "#11211a" : "#28452f"} />
              <path d={rama(yy - 8, w * 0.92, `n${i}${l}`, l)} fill={l < 0 ? "#eef3fb" : "#d6e0ee"} opacity={l < 0 ? 0.8 : 0.55} transform="scale(1 0.55)" style={{ transformOrigin: `0px ${yy - 30}px` }} />
            </g>
          ))}
        </g>
      );
    })}
  </g>
);

export const Bosque: React.FC<{ y: number; n?: number; escala?: number; noche?: boolean; semilla?: string }> = ({ y, n = 14, escala = 0.3, noche = true, semilla = "b" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <Cedro key={i} x={(i / (n - 1)) * 1200 - 60 + (random(`${semilla}${i}`) - 0.5) * 50} y={y + random(`${semilla}y${i}`) * 30} escala={escala * (0.8 + random(`${semilla}s${i}`) * 0.4)} noche={noche} />
    ))}
  </g>
);

// ------------------------------------------------------------------ huellas en la nieve en perspectiva (de cerca a lejos)
export const Huellas: React.FC<{ x0: number; y0: number; x1: number; y1: number; n?: number; hasta?: number; calcetin?: boolean }> = ({ x0, y0, x1, y1, n = 24, hasta = 1, calcetin = true }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1);
      if (t > hasta) return null;
      const s = 1 - t * 0.85;
      const x = x0 + (x1 - x0) * t + (i % 2 ? 22 : -22) * s;
      const y = y0 + (y1 - y0) * t;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <ellipse cx="0" cy="0" rx="24" ry="40" fill="#4a5a7a" opacity="0.32" />
          <ellipse cx="2" cy="-4" rx="20" ry="36" fill="#6a7c9c" opacity="0.4" />
          {!calcetin && <ellipse cx="0" cy="-30" rx="14" ry="10" fill="#3a4a6a" opacity="0.4" />}
        </g>
      );
    })}
  </g>
);

// ------------------------------------------------------------------ montañero (silueta realista con mochila, de espaldas o de lado)
export const Montanero: React.FC<{ x: number; y: number; escala?: number; paso?: number; esquis?: boolean; color?: string }> = ({ x, y, escala = 1, paso = 0, esquis = false, color = "#1c2230" }) => {
  const a = Math.sin(paso * Math.PI * 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <ellipse cx="0" cy="0" rx="70" ry="14" fill="#0a1020" opacity="0.35" />
      <path d={`M-22 -230 L${-26 + a * 18} -4 L${-6 + a * 18} -4 L-2 -230 Z M2 -230 L${6 - a * 18} -4 L${26 - a * 18} -4 L22 -230 Z`} fill={color} />
      <path d="M-46 -420 C-56 -360 -54 -280 -48 -220 L48 -220 C54 -280 56 -360 46 -420 C26 -436 -26 -436 -46 -420 Z" fill={color} />
      <path d="M-40 -430 L40 -430 L46 -280 L-46 -280 Z" fill="#3a3324" opacity="0.9" />
      <path d={`M-48 -400 L${-70 - a * 10} -270 M48 -400 L${70 + a * 10} -270`} stroke={color} strokeWidth="22" strokeLinecap="round" />
      <ellipse cx="0" cy="-468" rx="30" ry="34" fill={color} />
      <path d="M-30 -480 C-30 -520 30 -520 30 -480 Z" fill="#3a2a2a" />
      {esquis && (
        <g>
          <line x1={-70 - a * 10} y1="-270" x2={-90 - a * 10} y2="0" stroke="#2a2a2a" strokeWidth="5" />
          <line x1={70 + a * 10} y1="-270" x2={90 + a * 10} y2="0" stroke="#2a2a2a" strokeWidth="5" />
          <rect x="-90" y="-6" width="180" height="8" rx="4" fill="#5a2a14" />
        </g>
      )}
    </g>
  );
};
