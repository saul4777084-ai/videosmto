// «Zenitsu vs Kizaru» — fondos anime animados (Fondos.tsx) + personajes dibujados en SVG (Personajes.tsx),
// cámara siempre en movimiento, rayos procedurales, luz, viñeta y grano. Cada elemento entra en su palabra.
// Zonas: subtítulos arriba (y≈190–430), rótulos debajo (y≈450–640), avatar abajo a la izquierda (x < 380, y > 1420).
import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Cam, Cine, mover, Opcion, Plano } from "../Desierto/Ilustraciones";
import { MONTSERRAT } from "../comun/fuentes";
import { Dibujo } from "../comun/tipos";
import { clamp, H, muelle, ROJO, Sello, tramo, W } from "../Frio/Piezas";
import { FondoAnime, TipoFondo } from "./Fondos";
import { Kizaru, Zenitsu } from "./Personajes";
import type { Escenario, Ilustracion } from "./escenas";

type Fabrica = (e: Escenario) => Dibujo;
export const ORO = "#ffc83d";
export const CIAN = "#4fd2ff";
export const LUZ = "#fff3b8";
export const KANJI = "'WenQuanYi Zen Hei', 'Noto Sans CJK JP', sans-serif";
export const SUELO = 1800; // pies de los personajes

// ---------- fondo anime animado con paralaje (Fondos.tsx) ----------
export const Fondo: React.FC<{ tipo: TipoFondo; f: number; cam: Cam; x?: number; filtro?: string }> = ({ tipo, f, cam, x = 0, filtro }) => (
  <Plano cam={cam} prof={0.55}>
    {/* se agranda lo que haga falta para que el desplazamiento y la cámara nunca dejen ver bordes negros */}
    <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${1.08 + (Math.abs(x) + Math.abs(cam.x) * 0.55) / 540 + (Math.abs(cam.y) * 0.55) / 960})`, filter: filtro }}>
      <FondoAnime tipo={tipo} f={f} />
    </AbsoluteFill>
  </Plano>
);

// ---------- rayo procedural (cambia de forma cada 2 fotogramas) ----------
const trazo = (semilla: string, x1: number, y1: number, x2: number, y2: number, n: number, amp: number) => {
  const nx = -(y2 - y1);
  const ny = x2 - x1;
  const l = Math.hypot(nx, ny) || 1;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const d = i === 0 || i === n ? 0 : (random(`${semilla}-${i}`) - 0.5) * 2 * amp;
    return `${i ? "L" : "M"} ${(x1 + (x2 - x1) * t + (nx / l) * d).toFixed(1)} ${(y1 + (y2 - y1) * t + (ny / l) * d).toFixed(1)}`;
  }).join(" ");
};
export const Rayo: React.FC<{ f: number; x1: number; y1: number; x2: number; y2: number; semilla: string; color?: string; grosor?: number; n?: number; amp?: number; opacidad?: number }> = ({
  f,
  x1,
  y1,
  x2,
  y2,
  semilla,
  color = "#ffe066",
  grosor = 6,
  n = 12,
  amp = 40,
  opacidad = 1,
}) => {
  const s = `${semilla}${Math.floor(f / 2)}`;
  const d = trazo(s, x1, y1, x2, y2, n, amp);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const rama = trazo(s + "r", mx, my, mx + (random(s + "a") - 0.5) * 300, my + 160 + random(s + "b") * 200, 6, amp * 0.6);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: opacidad, mixBlendMode: "screen" }}>
      <path d={d} stroke={color} strokeWidth={grosor * 6} fill="none" opacity={0.18} strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={grosor * 2.2} fill="none" opacity={0.55} strokeLinejoin="round" />
      <path d={d} stroke="#fff" strokeWidth={grosor} fill="none" strokeLinejoin="round" />
      <path d={rama} stroke={color} strokeWidth={grosor * 0.9} fill="none" opacity={0.8} />
    </svg>
  );
};

// destello blanco que se apaga
export const Fogonazo: React.FC<{ f: number; en: number; color?: string; fuerza?: number }> = ({ f, en, color = "#fff", fuerza = 0.85 }) => {
  const o = interpolate(f, [en - 1, en + 1, en + 12], [0, fuerza, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, mixBlendMode: "screen" }} /> : null;
};
export const temblor = (f: number, en: number, fuerza = 30) => {
  const k = interpolate(f, [en, en + 22], [1, 0], clamp) * (f >= en ? 1 : 0);
  return { x: (random(`tx${f}`) - 0.5) * fuerza * k, y: (random(`ty${f}`) - 0.5) * fuerza * k };
};

// ---------- rótulos ----------
export const Nombre: React.FC<{ f: number; inicio: number; kanji: string; texto: string; sub: string; color: string; y?: number; tam?: number }> = ({ f, inicio, kanji, texto, sub, color, y = 450, tam = 104 }) => {
  if (f < inicio) return null;
  const s = muelle(f, inicio, 12);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * -40}px)` }}>
      <div style={{ fontFamily: KANJI, fontSize: 34, letterSpacing: 14, color, textShadow: "0 0 12px rgba(0,0,0,0.9)" }}>{kanji}</div>
      <div
        style={{
          fontFamily: MONTSERRAT,
          fontWeight: 900,
          fontSize: tam,
          lineHeight: 1,
          whiteSpace: "nowrap",
          letterSpacing: 4,
          color: "#fff",
          textShadow: `0 0 26px ${color}, 0 6px 0 rgba(0,0,0,0.5)`,
        }}
      >
        {texto}
      </div>
      <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 30, letterSpacing: 8, color: "rgba(255,255,255,0.9)", marginTop: 6, textShadow: "0 0 10px #000, 0 2px 4px #000" }}>{sub}</div>
    </div>
  );
};

export const Chip: React.FC<{ f: number; inicio: number; texto: string; y: number; x?: number; color?: string; tam?: number }> = ({ f, inicio, texto, y, x = W / 2 + 120, color = ORO, tam = 38 }) => {
  if (f < inicio) return null;
  const s = muelle(f, inicio, 12);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, 0) scale(${0.6 + 0.4 * s})`,
        opacity: Math.min(1, s * 1.6),
        padding: "14px 30px",
        borderRadius: 18,
        background: "linear-gradient(rgba(20,22,40,0.92), rgba(8,8,18,0.92))",
        border: `3px solid ${color}`,
        boxShadow: `0 0 30px ${color}66, 0 12px 30px rgba(0,0,0,0.6)`,
        fontFamily: MONTSERRAT,
        fontWeight: 900,
        fontSize: tam,
        letterSpacing: 2,
        color: "#fff",
        whiteSpace: "nowrap",
      }}
    >
      {texto}
    </div>
  );
};

export const Titulo: React.FC<{ f: number; inicio: number; texto: string; y: number; tam?: number; color?: string; brillo?: string }> = ({ f, inicio, texto, y, tam = 90, color = "#fff", brillo = ORO }) => {
  if (f < inicio) return null;
  const s = muelle(f, inicio, 9);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        textAlign: "center",
        fontFamily: MONTSERRAT,
        fontWeight: 900,
        fontSize: tam,
        lineHeight: 1.02,
        letterSpacing: 3,
        color,
        whiteSpace: "pre",
        transform: `scale(${interpolate(s, [0, 1], [1.6, 1])})`,
        opacity: Math.min(1, s * 1.8),
        textShadow: `0 0 30px ${brillo}, 0 8px 0 rgba(0,0,0,0.45)`,
      }}
    >
      {texto}
    </div>
  );
};

// icono de rayo para el marcador de problemas
const Icono: React.FC<{ x: number; y: number; encendido: boolean; color: string }> = ({ x, y, encendido, color }) => (
  <svg width={70} height={70} viewBox="0 0 70 70" style={{ position: "absolute", left: x - 35, top: y - 35, filter: encendido ? `drop-shadow(0 0 12px ${color})` : undefined }}>
    <path d="M 40 4 L 14 40 L 32 40 L 26 66 L 56 26 L 38 26 Z" fill={encendido ? color : "rgba(255,255,255,0.12)"} stroke={encendido ? "#fff" : "rgba(255,255,255,0.35)"} strokeWidth={3} strokeLinejoin="round" />
  </svg>
);
export const Encabezado: React.FC<{ f: number; n: 1 | 2 | 3; nombre: string; color: string }> = ({ f, n, nombre, color }) => {
  const s = muelle(f, 0, 12);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, opacity: s, transform: `translateY(${(1 - s) * -30}px)` }}>
      {[0, 1, 2].map((i) => (
        <Icono key={i} x={W / 2 + (i - 1) * 84} y={482} encendido={i < n} color={color} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 524, textAlign: "center", fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 40, letterSpacing: 6, color: "#fff", textShadow: `0 0 18px ${color}` }}>
        PROBLEMA {n} · {nombre}
      </div>
    </div>
  );
};

// retrato redondo (la cabeza del personaje dentro de un círculo)
const Retrato: React.FC<{ quien: "z" | "k"; f: number; x: number; y: number; color: string }> = ({ quien, f, x, y, color }) => (
  <div style={{ position: "absolute", left: x - 80, top: y - 80, width: 160, height: 160, borderRadius: 80, overflow: "hidden", border: `5px solid ${color}`, background: "#141428", boxShadow: `0 0 26px ${color}` }}>
    {quien === "z" ? <Zenitsu id={`rz${x}${y}`} f={f} x={80} y={80 - 180 * 0.75 + 990} alto={990} /> : <Kizaru id={`rk${x}${y}`} f={f} x={80} y={80 - 200 * 0.7 + 980} alto={980} />}
  </div>
);

// rayos de luz que salen del cuerpo de Kizaru
export const RayosLuz: React.FC<{ f: number; x: number; y: number; fuerza: number }> = ({ f, x, y, fuerza }) =>
  fuerza <= 0 ? null : (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: fuerza }}>
      <defs>
        <radialGradient id="rl" cx={x} cy={y} r="1100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fffbe0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffd66b" stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + f / 90;
        const b = a + 0.07 + 0.04 * Math.sin(i * 3);
        return <path key={i} d={`M ${x} ${y} L ${x + Math.cos(a) * 1600} ${y + Math.sin(a) * 1600} L ${x + Math.cos(b) * 1600} ${y + Math.sin(b) * 1600} Z`} fill="url(#rl)" opacity={0.35 + 0.25 * Math.sin(f / 7 + i)} />;
      })}
    </svg>
  );

// partículas que flotan (luciérnagas, chispas o brasas)
export const Motas: React.FC<{ f: number; n?: number; color?: string; semilla?: string; sube?: number }> = ({ f, n = 30, color = "#ffe9a0", semilla = "m", sube = 1 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, i) => {
      const r = (k: string) => random(`${semilla}${i}${k}`);
      const vida = ((f * (0.4 + r("v")) * sube + r("o") * 400) % 400) / 400;
      return <circle key={i} cx={r("x") * W + Math.sin(f / 25 + i) * 30} cy={H * (1 - vida) + r("y") * 200} r={2 + r("r") * 5} fill={color} opacity={Math.sin(vida * Math.PI) * 0.9} />;
    })}
  </svg>
);

// estela de rayo horizontal (Zenitsu cruzando)
export const Estela: React.FC<{ f: number; inicio: number; x1: number; x2: number; y: number; dur?: number }> = ({ f, inicio, x1, x2, y, dur = 6 }) => {
  if (f < inicio || f > inicio + dur + 14) return null;
  const p = tramo(f, inicio, inicio + dur);
  const o = interpolate(f, [inicio + dur, inicio + dur + 14], [1, 0], clamp);
  const xa = x1 + (x2 - x1) * p;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", left: Math.min(x1, xa), width: Math.abs(xa - x1), top: y - 70, height: 140, background: "linear-gradient(90deg, rgba(255,214,60,0), rgba(255,230,120,0.75), rgba(255,255,255,0.95))", filter: "blur(10px)", transform: x2 < x1 ? "scaleX(-1)" : undefined, transformOrigin: `${(x1 + xa) / 2 - Math.min(x1, xa)}px 50%` }} />
      <Rayo f={f} x1={x1} y1={y} x2={xa} y2={y + 10} semilla={`es${inicio}`} amp={50} grosor={7} />
      <Rayo f={f + 1} x1={x1} y1={y - 60} x2={xa} y2={y - 40} semilla={`es2${inicio}`} amp={40} grosor={4} />
    </AbsoluteFill>
  );
};

// corte luminoso en arco
export const Tajo: React.FC<{ f: number; inicio: number; x: number; y: number; ancho?: number; color?: string }> = ({ f, inicio, x, y, ancho = 760, color = "#ffe066" }) => {
  if (f < inicio || f > inicio + 20) return null;
  const p = tramo(f, inicio, inicio + 5);
  const o = interpolate(f, [inicio + 5, inicio + 20], [1, 0], clamp);
  const d = `M ${x - ancho / 2} ${y + 90} Q ${x} ${y - 120} ${x + ancho / 2} ${y - 40}`;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: o, mixBlendMode: "screen" }}>
      <path d={d} stroke={color} strokeWidth={60} fill="none" opacity={0.35} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} strokeLinecap="round" />
      <path d={d} stroke="#fff" strokeWidth={14} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} strokeLinecap="round" />
    </svg>
  );
};

// ---------- 1 · gancho: pantalla partida en diagonal ----------
const gancho: Fabrica = ({ en, dur }) => ({ f }) => {
  const tk = en("Kizaru:");
  const tq = en("¿Quién");
  const cam = mover(f, 0, dur, { z: 1.1, x: 0, y: 0 }, { z: 1.0, x: 0, y: -20 });
  const entraK = muelle(f, tk - 4, 14);
  return (
    <AbsoluteFill style={{ background: "#05060f" }}>
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 620px 0, 470px 1920px, 0 1920px)" }}>
        <Fondo tipo="bambu" f={f} cam={cam} x={150} />
        <Plano cam={cam} prof={1}>
          <Zenitsu id="g1z" f={f} x={300} y={SUELO} alto={1060} brillo={0.6} luzBorde="#ffe066" />
        </Plano>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: "polygon(620px 0, 1080px 0, 1080px 1920px, 470px 1920px)" }}>
        <Fondo tipo="fortaleza" f={f} cam={cam} x={-180} />
        <Plano cam={cam} prof={1}>
          <Kizaru id="g1k" f={f} x={810 + (1 - entraK) * 400} y={SUELO} alto={1120} luz={0.35} />
        </Plano>
      </AbsoluteFill>
      <Rayo f={f} x1={640} y1={-40} x2={450} y2={1960} semilla="g1" n={18} amp={34} grosor={7} color="#fff1a0" />
      <Nombre f={f} inicio={0} kanji="善逸 × 黄猿" texto="ZENITSU VS KIZARU" sub="DEMON SLAYER · ONE PIECE" color={ORO} tam={82} />
      {f >= tq && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center" }}>
          <span
            style={{
              display: "inline-block",
              padding: "14px 40px",
              borderRadius: 24,
              background: "rgba(5,6,18,0.85)",
              border: `5px solid ${ORO}`,
              fontFamily: MONTSERRAT,
              fontWeight: 900,
              fontSize: 96,
              color: "#fff",
              transform: `scale(${interpolate(muelle(f, tq, 8), [0, 1], [1.8, 1])}) rotate(-3deg)`,
              boxShadow: `0 0 40px ${ORO}`,
            }}
          >
            ¿QUIÉN GANA?
          </span>
        </div>
      )}
      <Fogonazo f={f} en={0} fuerza={0.6} />
      <Fogonazo f={f} en={tq} fuerza={0.5} color={ORO} />
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 2 · Zenitsu: presentación y cruce del bosque en un parpadeo ----------
const zenitsu: Fabrica = ({ en, dur }) => ({ f }) => {
  const tt = en("Trueno");
  const tc = en("cruza");
  const tp = en("parpadeo.");
  const vuelve = Math.min(tp, tc + 12);
  const cam = mover(f, 0, tc, { z: 1.0, x: 0, y: 0 }, { z: 1.12, x: 0, y: 60 });
  const camB = f < tc ? cam : mover(f, tc, dur, { z: 1.05, x: 60, y: 0 }, { z: 1.0, x: 0, y: 0 });
  const brillo = tramo(f, tt - 6, tt + 4);
  return (
    <AbsoluteFill>
      <Fondo tipo="bambu" f={f} cam={camB} />
      <Motas f={f} n={24} color="#d8ff9a" semilla="luc" sube={0.4} />
      <Plano cam={camB} prof={1}>
        {f < tc && <Zenitsu id="z2" f={f} x={570} y={SUELO} alto={1080} brillo={brillo} luzBorde={brillo > 0.5 ? "#ffe066" : "#9fc8ff"} />}
        {f >= tc && f < vuelve && [0.25, 0.5, 0.75].map((k) => <Zenitsu key={k} id={`z2f${k}`} f={f} x={570 - 300 * k} y={SUELO} alto={1080} opacidad={0.25 * (1 - tramo(f, tc, vuelve))} />)}
        {f >= vuelve && <Zenitsu id="z2b" f={f} x={360} y={SUELO} alto={1080} espada="fuera" brillo={1 - tramo(f, vuelve, vuelve + 40) * 0.5} luzBorde="#ffe066" />}
      </Plano>
      {brillo > 0 && f < tc && (
        <>
          <Rayo f={f} x1={380} y1={900} x2={300} y2={1500} semilla="z2a" amp={30} grosor={4} opacidad={brillo} />
          <Rayo f={f + 3} x1={760} y1={800} x2={840} y2={1400} semilla="z2b" amp={30} grosor={4} opacidad={brillo} />
        </>
      )}
      <Estela f={f} inicio={tc} x1={1180} x2={-120} y={1250} dur={7} />
      <Fogonazo f={f} en={tc} color="#fff4b0" />
      <Fogonazo f={f} en={vuelve} fuerza={0.4} color="#ffe066" />
      <Nombre f={f} inicio={0} kanji="善逸" texto="ZENITSU" sub="DEMON SLAYER" color={ORO} />
      <Chip f={f} inicio={en("Respiración")} texto="RESPIRACIÓN DEL TRUENO · 1.ª" y={1460} x={470} />
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3 · Kizaru: almirante, fruta Pika Pika, cuerpo de luz ----------
const kizaru: Fabrica = ({ en, dur }) => ({ f }) => {
  const tl = en("luz.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.12, x: -20, y: 40 });
  const luz = 0.08 + 0.9 * tramo(f, tl - 4, tl + 8);
  return (
    <AbsoluteFill>
      <Fondo tipo="fortaleza" f={f} cam={cam} filtro={`brightness(${0.95 + 0.2 * luz})`} />
      <RayosLuz f={f} x={600} y={1150} fuerza={tramo(f, tl - 2, tl + 10)} />
      <Plano cam={cam} prof={1}>
        <Kizaru id="k3" f={f} x={600} y={SUELO} alto={1160} luz={luz} />
      </Plano>
      {luz > 0.5 && <Motas f={f} n={40} color={LUZ} semilla="kl" sube={1.4} />}
      <Fogonazo f={f} en={tl} color="#fff6c8" />
      <Nombre f={f} inicio={0} kanji="黄猿" texto="KIZARU" sub="ONE PIECE" color="#ffe8a0" />
      <Chip f={f} inicio={en("almirante")} texto="ALMIRANTE DE LA MARINA" y={1420} x={470} color="#e8eefc" />
      <Chip f={f} inicio={en("Pika")} texto="LOGIA · PIKA PIKA NO MI" y={1530} x={470} />
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 4 · tres problemas ----------
export const Candado: React.FC<{ color: string }> = ({ color }) => (
  <svg width={44} height={52} viewBox="0 0 44 52">
    <path d="M 10 24 L 10 15 Q 10 4 22 4 Q 34 4 34 15 L 34 24" stroke={color} strokeWidth={6} fill="none" />
    <rect x={4} y={22} width={36} height={28} rx={6} fill={color} />
  </svg>
);
const tres: Fabrica = ({ en, dur }) => ({ f }) => {
  const tt = en("tres");
  const tp = en("problemas.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.06, x: 0, y: 0 });
  const filas: [string, string][] = [
    ["VELOCIDAD", CIAN],
    ["CORTARLO", ORO],
    ["AGUANTAR", ROJO],
  ];
  const pulso = f >= tp ? 0.5 + 0.5 * Math.sin((f - tp) / 3) : 0;
  return (
    <AbsoluteFill>
      <Fondo tipo="noche" f={f} cam={cam} filtro="brightness(0.55) blur(4px)" />
      <Plano cam={cam} prof={1}>
        <Zenitsu id="z4" f={f} x={830} y={SUELO + 20} alto={820} ojos="susto" />
      </Plano>
      <Titulo f={f} inicio={0} texto="PARA GANAR…" y={470} tam={64} />
      {filas.map(([t, c], i) => {
        const ini = tt + i * 6;
        if (f < ini) return null;
        const s = muelle(f, ini, 12);
        return (
          <div
            key={t}
            style={{
              position: "absolute",
              left: 150,
              width: 780,
              top: 640 + i * 150,
              height: 120,
              borderRadius: 18,
              background: "rgba(8,10,24,0.85)",
              border: `4px solid ${c}`,
              boxShadow: `0 0 ${20 + 30 * pulso}px ${c}`,
              display: "flex",
              alignItems: "center",
              gap: 28,
              padding: "0 34px",
              transform: `translateX(${(1 - s) * -300}px)`,
              opacity: Math.min(1, s * 1.5),
            }}
          >
            <span style={{ fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 70, color: c, width: 50 }}>{i + 1}</span>
            <span style={{ fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 60, color: "#fff", letterSpacing: 3, flex: 1 }}>{t}</span>
            <Candado color={c} />
          </div>
        );
      })}
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 5 · problema 1: la velocidad (carrera rayo contra luz) ----------
const velocidad: Fabrica = ({ en, dur }) => ({ f }) => {
  const tr = en("rayo");
  const tl = en("luz", 1);
  const tu = en("universo.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.05, x: 0, y: 0 });
  const p1 = interpolate(f, [tr, dur], [0, 0.42], clamp);
  const p2 = tramo(f, tl, tl + 3);
  const carril = (y: number, p: number, color: string, etiqueta: string, quien: "z" | "k", sem: string) => {
    const x0 = 230;
    const x1 = 1010;
    const xp = x0 + (x1 - x0) * p;
    return (
      <>
        <div style={{ position: "absolute", left: x0, width: x1 - x0, top: y - 6, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.12)" }} />
        <div style={{ position: "absolute", left: x0, width: xp - x0, top: y - 9, height: 18, borderRadius: 9, background: `linear-gradient(90deg, ${color}00, ${color})`, boxShadow: `0 0 24px ${color}` }} />
        {p > 0 && <Rayo f={f} x1={x0} y1={y} x2={xp} y2={y} semilla={sem} amp={18} grosor={3} color={color} />}
        <div style={{ position: "absolute", left: xp - 30, top: y - 30, width: 60, height: 60, borderRadius: 30, background: "#fff", boxShadow: `0 0 40px 14px ${color}` }} />
        <div style={{ position: "absolute", left: x0, top: y - 90, fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 42, letterSpacing: 4, color }}>{etiqueta}</div>
        <Retrato quien={quien} f={f} x={120} y={y} color={color} />
      </>
    );
  };
  return (
    <AbsoluteFill>
      <Fondo tipo="noche" f={f} cam={cam} filtro="brightness(0.6)" />
      <Motas f={f} n={30} color="#9fd8ff" semilla="vel" sube={2} />
      <Encabezado f={f} n={1} nombre="VELOCIDAD" color={CIAN} />
      {/* meta */}
      <div style={{ position: "absolute", left: 1010, top: 760, width: 10, height: 640, background: "repeating-linear-gradient(#fff 0 20px, #111 20px 40px)", opacity: 0.8 }} />
      {carril(880, p1, ORO, "RAYO", "z", "c1")}
      {carril(1240, p2, "#fffbe0", "LUZ", "k", "c2")}
      {f >= tl && <Chip f={f} inicio={tl + 3} texto="300.000 km/s" y={1310} x={760} color="#fffbe0" />}
      <Fogonazo f={f} en={tl} fuerza={0.55} color="#fffbe0" />
      <Titulo f={f} inicio={tu} texto={"LO MÁS RÁPIDO\nDEL UNIVERSO"} y={1450} tam={64} brillo="#fffbe0" />
      <Cine f={f} vineta={0.65} />
    </AbsoluteFill>
  );
};

// ---------- 6 · patada a la velocidad de la luz = meteorito ----------
const patada: Fabrica = ({ en, dur }) => ({ f }) => {
  const tpr = en("primero,");
  const tpa = en("patada");
  const tm = en("meteorito.");
  const sacude = temblor(f, tm, 50);
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: 30 });
  const cerca = f >= tpr;
  const orbe = interpolate(f, [tpa, tpa + 10, tpa + 18], [0, 1, 0], clamp);
  const pm = tramo(f, tm - 12, tm);
  const mx = 1250 - 700 * pm;
  const my = -250 + 1700 * pm;
  const onda = tramo(f, tm, tm + 24);
  return (
    <AbsoluteFill style={{ transform: `translate(${sacude.x}px, ${sacude.y}px)` }}>
      <Fondo tipo="fortaleza" f={f} cam={cam} filtro="brightness(0.5) saturate(1.2) hue-rotate(-15deg)" />
      <Plano cam={cam} prof={1}>
        <Kizaru id="k6" f={f} x={cerca ? 560 : 760} y={cerca ? SUELO + 40 : 1620} alto={cerca ? 1250 : 820} luz={0.75} />
      </Plano>
      <Motas f={f} n={30} color={LUZ} semilla="pat" sube={1.5} />
      {orbe > 0 && <div style={{ position: "absolute", left: 560 - 900 * orbe, top: 1000 - 900 * orbe, width: 1800 * orbe, height: 1800 * orbe, borderRadius: "50%", background: "radial-gradient(circle, #fff 0%, #fff4c0 35%, rgba(255,220,120,0) 70%)", mixBlendMode: "screen" }} />}
      {/* meteorito de luz */}
      {f >= tm - 12 && f < tm && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
          <path d={`M ${mx + 420} ${my - 1020} L ${mx} ${my}`} stroke="#ffd36b" strokeWidth={90} opacity={0.35} strokeLinecap="round" />
          <path d={`M ${mx + 260} ${my - 630} L ${mx} ${my}`} stroke="#fff" strokeWidth={30} strokeLinecap="round" />
          <circle cx={mx} cy={my} r={70} fill="#fff" />
          <circle cx={mx} cy={my} r={130} fill="#ffe08a" opacity={0.45} />
        </svg>
      )}
      {f >= tm && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
          <ellipse cx={550} cy={1520} rx={100 + 900 * onda} ry={30 + 260 * onda} stroke="#fff4c0" strokeWidth={30 * (1 - onda) + 2} fill="none" opacity={1 - onda} />
          <circle cx={550} cy={1450} r={140 + 300 * onda} fill="#fff1b0" opacity={0.8 * (1 - onda)} />
          {Array.from({ length: 14 }, (_, i) => {
            const a = Math.PI + (i / 13) * Math.PI;
            const l = 200 + 600 * onda;
            return <path key={i} d={`M 550 1500 L ${550 + Math.cos(a) * l} ${1500 + Math.sin(a) * l * 0.7}`} stroke="#ffd36b" strokeWidth={8} opacity={1 - onda} />;
          })}
        </svg>
      )}
      <Fogonazo f={f} en={tpr} fuerza={0.5} color="#fff6c8" />
      <Fogonazo f={f} en={tm} fuerza={0.95} />
      <Chip f={f} inicio={tpa} texto="LA VELOCIDAD ES PESO" y={1430} x={470} />
      <Titulo f={f} inicio={tm + 2} texto="= METEORITO" y={560} tam={92} brillo="#ff9a3c" />
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 7 · problema 2: cortarlo (la espada atraviesa la luz) ----------
const cortar: Fabrica = ({ en, dur }) => ({ f }) => {
  const tc = en("cortarlo.");
  const ta = en("atraviesan");
  const th = en("humo.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 20, y: 30 });
  const pulso = (t: number) => interpolate(f, [t, t + 3, t + 34], [0, 1, 0], clamp);
  const hueco = Math.max(pulso(tc + 2), pulso(ta + 2), pulso(th) * 0.8);
  return (
    <AbsoluteFill>
      <Fondo tipo="bambu" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <Kizaru id="k7" f={f} x={730} y={SUELO} alto={1100} luz={0.45 + 0.4 * hueco} hueco={hueco} />
        {f >= tc && <Zenitsu id="z7" f={f} x={300} y={SUELO} alto={1050} espada="fuera" espejo brillo={0.7} luzBorde="#ffe066" />}
      </Plano>
      <Estela f={f} inicio={tc - 6} x1={-150} x2={320} y={1200} dur={5} />
      <Tajo f={f} inicio={tc + 1} x={730} y={1190} />
      <Tajo f={f} inicio={ta} x={730} y={1160} color="#fff1a0" />
      {f >= th && <Motas f={f} n={30} color={LUZ} semilla="humo" sube={2} />}
      <Encabezado f={f} n={2} nombre="CORTARLO" color={ORO} />
      <Chip f={f} inicio={en("logia:")} texto="LOGIA: CUERPO DE LUZ" y={1450} x={470} />
      <Titulo f={f} inicio={th} texto="0 DAÑO" y={620} tam={96} brillo={ROJO} />
      <Cine f={f} vineta={0.65} />
    </AbsoluteFill>
  );
};

// ---------- 8 · hace falta haki y Zenitsu no lo tiene ----------
const Puno: React.FC = () => (
  <svg width={150} height={150} viewBox="0 0 150 150">
    <defs>
      <linearGradient id="hk" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#5a5a70" />
        <stop offset="0.4" stopColor="#14141c" />
        <stop offset="1" stopColor="#000" />
      </linearGradient>
    </defs>
    <rect x={30} y={40} width={90} height={80} rx={26} fill="url(#hk)" />
    {[0, 1, 2, 3].map((i) => (
      <ellipse key={i} cx={42 + i * 22} cy={44} rx={13} ry={12} fill="url(#hk)" />
    ))}
    <path d="M 30 80 Q 60 88 80 70" stroke="#3a3a4a" strokeWidth={8} fill="none" />
    <path d="M 44 50 q 30 -14 60 -4" stroke="#b9b9d0" strokeWidth={5} opacity={0.6} fill="none" strokeLinecap="round" />
    <rect x={44} y={118} width={62} height={32} fill="url(#hk)" />
  </svg>
);
const haki: Fabrica = ({ en, dur }) => ({ f }) => {
  const th = en("haki,");
  const tn = en("no");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 40 });
  const s = muelle(f, th, 12);
  return (
    <AbsoluteFill>
      <Fondo tipo="noche" f={f} cam={cam} filtro="brightness(0.8)" />
      <Plano cam={cam} prof={1}>
        <Zenitsu id="z8" f={f} x={600} y={SUELO} alto={1080} ojos={f >= tn ? "llorando" : "susto"} />
      </Plano>
      {f >= th && (
        <div
          style={{
            position: "absolute",
            left: 140,
            width: 800,
            top: 460,
            height: 200,
            borderRadius: 26,
            background: "rgba(6,6,14,0.88)",
            border: "4px solid #8a8aa8",
            boxShadow: "0 0 40px rgba(140,140,200,0.5)",
            display: "flex",
            alignItems: "center",
            gap: 24,
            padding: "0 30px",
            transform: `scale(${0.6 + 0.4 * s})`,
            opacity: Math.min(1, s * 1.5),
          }}
        >
          <Puno />
          <div>
            <div style={{ fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 84, color: "#fff", letterSpacing: 6, lineHeight: 1 }}>HAKI</div>
            <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 32, color: "#c8c8e0", marginTop: 8 }}>para tocar a una logia</div>
          </div>
        </div>
      )}
      <Sello f={f} inicio={tn} x={W / 2 + 60} y={1250} texto="SIN HAKI" tam={110} />
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 9 · problema 3: aguantar (piernas rotas y lluvia de luz) ----------
const aguantar: Fabrica = ({ en, dur }) => ({ f }) => {
  const tpi = en("piernas,");
  const tk = en("Kizaru");
  const tb = en("bombardearlo");
  const tc = en("cansarse.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.07, x: -20, y: 20 });
  const heridas = tramo(f, tpi - 8, tpi + 6);
  const piernas = interpolate(f, [en("destroza"), tpi + 10], [100, 15], clamp);
  const entraK = muelle(f, tk - 3, 14);
  const dedo = { x: 900 + (-70 - 300) * (900 / 1400), y: SUELO - 900 + 355 * (900 / 1400) };
  const disparos = f >= tb ? Math.floor((f - tb) / 4) + 1 : 0;
  const sacude = temblor(f, tb + 10, 16);
  return (
    <AbsoluteFill style={{ transform: `translate(${sacude.x}px, ${sacude.y}px)` }}>
      <Fondo tipo="tormenta" f={f} cam={cam} />
      <Motas f={f} n={34} color="#ff9a5a" semilla="brasa" sube={1.2} />
      <Plano cam={cam} prof={1}>
        <Zenitsu id="z9" f={f} x={420} y={SUELO} alto={1060} rodilla ojos={f >= tpi ? "llorando" : "susto"} heridas={heridas} luzBorde="#ff9a6a" />
        {f >= tk - 3 && <Kizaru id="k9" f={f} x={900 + (1 - entraK) * 300} y={SUELO} alto={900} pose="dedo" luz={0.5} opacidad={Math.min(1, entraK * 1.4)} />}
      </Plano>
      {/* ráfagas de luz desde el dedo de Kizaru */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
        {Array.from({ length: disparos }, (_, i) => {
          const t0 = tb + i * 4;
          const p = tramo(f, t0, t0 + 5);
          const vida = f - t0;
          if (vida > 18) return null;
          const tx = 200 + random(`b${i}x`) * 460;
          const ty = 1250 + random(`b${i}y`) * 500;
          const x = dedo.x + (tx - dedo.x) * p;
          const y = dedo.y + (ty - dedo.y) * p;
          const o = interpolate(vida, [5, 18], [1, 0], clamp);
          return (
            <g key={i} opacity={o}>
              {p < 1 && (
                <>
                  <path d={`M ${dedo.x + (tx - dedo.x) * Math.max(0, p - 0.35)} ${dedo.y + (ty - dedo.y) * Math.max(0, p - 0.35)} L ${x} ${y}`} stroke="#ffd36b" strokeWidth={40} opacity={0.35} strokeLinecap="round" />
                  <path d={`M ${dedo.x + (tx - dedo.x) * Math.max(0, p - 0.35)} ${dedo.y + (ty - dedo.y) * Math.max(0, p - 0.35)} L ${x} ${y}`} stroke="#fff6c0" strokeWidth={14} strokeLinecap="round" />
                  <circle cx={x} cy={y} r={16} fill="#fff" />
                </>
              )}
              {p >= 1 && <circle cx={tx} cy={ty} r={20 + vida * 6} fill="#fff1b0" opacity={0.7} />}
            </g>
          );
        })}
      </svg>
      <Encabezado f={f} n={3} nombre="AGUANTAR" color={ROJO} />
      {/* barra de las piernas */}
      <div style={{ position: "absolute", left: 470, top: 640, width: 520 }}>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 34, color: "#fff", letterSpacing: 4, display: "flex", justifyContent: "space-between" }}>
          <span>PIERNAS</span>
          <span style={{ color: piernas < 40 ? ROJO : "#fff" }}>{Math.round(piernas)}%</span>
        </div>
        <div style={{ height: 22, borderRadius: 11, background: "rgba(255,255,255,0.15)", marginTop: 8 }}>
          <div style={{ width: `${piernas}%`, height: "100%", borderRadius: 11, background: piernas < 40 ? ROJO : "#38e07b", boxShadow: `0 0 18px ${piernas < 40 ? ROJO : "#38e07b"}` }} />
        </div>
      </div>
      <Chip f={f} inicio={tc} texto="ENERGÍA DE KIZARU: ∞" y={1440} x={470} color="#fff1b0" />
      <Cine f={f} vineta={0.75} />
    </AbsoluteFill>
  );
};

// ---------- 10 · su mejor carta: el séptimo movimiento (dragón de fuego y trueno) ----------
const Dragon: React.FC<{ f: number; inicio: number; x0: number; y0: number; largo: number; semilla: string }> = ({ f, inicio, x0, y0, largo, semilla }) => {
  if (f < inicio || f > inicio + 40) return null;
  const p = tramo(f, inicio, inicio + 16);
  const o = interpolate(f, [inicio + 24, inicio + 40], [1, 0], clamp);
  const cabeza = x0 + largo * p;
  const n = 34;
  const cuerpo = Array.from({ length: n }, (_, i) => {
    const x = cabeza - i * 34;
    return { x, y: y0 + Math.sin(x / 120 + f / 3) * 90, r: 70 - i * 1.7 };
  }).filter((q) => q.x > x0 - 20);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o, mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id={`dr${semilla}`}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.35" stopColor="#ffd23a" />
          <stop offset="0.75" stopColor="#ff6a10" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ff3a00" stopOpacity="0" />
        </radialGradient>
      </defs>
      {cuerpo.map((q, i) => (
        <circle key={i} cx={q.x} cy={q.y} r={Math.max(10, q.r * 1.6)} fill={`url(#dr${semilla})`} />
      ))}
      {cuerpo.length > 0 && (
        <g transform={`translate(${cuerpo[0].x} ${cuerpo[0].y})`}>
          <path d="M 0 -60 L 120 -20 L 60 0 L 130 30 L 0 50 Z" fill="#fff4b0" opacity={0.9} />
          <path d="M 10 -70 L -30 -130 L 40 -80 M 10 50 L -30 110 L 40 60" stroke="#ffd23a" strokeWidth={14} strokeLinecap="round" />
        </g>
      )}
      <Rayo f={f} x1={x0} y1={y0} x2={cabeza} y2={y0 + 20} semilla={`dr${semilla}`} amp={60} grosor={5} color="#ffb03a" />
    </svg>
  );
};
const carta: Fabrica = ({ en, dur }) => ({ f }) => {
  const ts = en("séptimo");
  const tll = en("Llameante,");
  const tpe = en("Pero");
  const ta = en("atraviesa");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 30 });
  const hueco = interpolate(f, [ta + 6, ta + 10, ta + 40], [0, 1, 0], clamp);
  const entraK = muelle(f, tpe - 3, 14);
  return (
    <AbsoluteFill>
      <Fondo tipo="tormenta" f={f} cam={cam} filtro="hue-rotate(-25deg) saturate(1.2)" />
      <Motas f={f} n={30} color="#ffb05a" semilla="fue" sube={1.4} />
      <Plano cam={cam} prof={1}>
        {f >= tpe - 3 && <Kizaru id="k10" f={f} x={840} y={SUELO} alto={1080} luz={0.55 + 0.4 * hueco} hueco={hueco} opacidad={Math.min(1, entraK * 1.4)} />}
        <Zenitsu id="z10" f={f} x={f >= tpe ? 300 : 520} y={SUELO} alto={1080} espada={f >= tll ? "fuera" : "envainada"} espejo={f >= tll} brillo={tramo(f, ts - 4, ts + 6)} luzBorde="#ffb03a" />
      </Plano>
      <Dragon f={f} inicio={tll} x0={520} y0={1150} largo={900} semilla="a" />
      <Dragon f={f} inicio={ta} x0={300} y0={1180} largo={1000} semilla="b" />
      <Fogonazo f={f} en={tll} fuerza={0.5} color="#ffb03a" />
      <Nombre f={f} inicio={ts} kanji="漆ノ型 · 火雷神" texto="7.º MOVIMIENTO" sub="DIOS DEL TRUENO LLAMEANTE" color="#ff8a2a" tam={92} />
      <Chip f={f} inicio={en("inventó.")} texto="TÉCNICA PROPIA" y={1450} x={470} color="#ff8a2a" />
      <Sello f={f} inicio={en("luz.")} x={840} y={1150} texto="SIN EFECTO" tam={92} />
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 11 · veredicto: gana Kizaru ----------
const veredicto: Fabrica = ({ en, dur }) => ({ f }) => {
  const tk = en("Kizaru.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: -10, y: 30 });
  return (
    <AbsoluteFill>
      <Fondo tipo="fortaleza" f={f} cam={cam} />
      <RayosLuz f={f} x={660} y={1150} fuerza={0.6 * tramo(f, tk - 3, tk + 10)} />
      <Plano cam={cam} prof={1}>
        <Zenitsu id="z11" f={f} x={300} y={1560} alto={760} ojos="llorando" opacidad={0.85} luzBorde="#ffcf9a" />
        <Kizaru id="k11" f={f} x={680} y={SUELO} alto={1160} luz={0.15 + 0.35 * tramo(f, tk - 3, tk + 10)} />
      </Plano>
      {f >= tk && <Motas f={f} n={40} color={LUZ} semilla="ver" sube={1.2} />}
      <Nombre f={f} inicio={0} kanji="判決" texto="VEREDICTO" sub="" color={ORO} />
      <Titulo f={f} inicio={tk} texto="GANA KIZARU" y={640} tam={100} color={ORO} brillo="#000" />
      <Chip f={f} inicio={en("demonios,")} texto="ENTRENÓ PARA: DEMONIOS" y={1400} x={470} color="#38e07b" />
      <Chip f={f} inicio={en("luz.")} texto="NO PARA: CORTAR LA LUZ" y={1510} x={470} color={ROJO} />
      <Fogonazo f={f} en={tk} fuerza={0.5} color="#fff6c8" />
      <Cine f={f} vineta={0.55} />
    </AbsoluteFill>
  );
};

// ---------- 12 · final A/B ----------
const final: Fabrica = ({ en, dur }) => ({ f }) => {
  const ta = en("A:");
  const tb = en("B:");
  const td = en("dormido.");
  const tc = en("Comenta");
  const tsg = en("sígueme.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.06, x: 0, y: 20 });
  const s = muelle(f, tsg, 8);
  return (
    <AbsoluteFill>
      <Fondo tipo="noche" f={f} cam={cam} />
      <Motas f={f} n={24} color="#d8ff9a" semilla="fin" sube={0.4} />
      <Plano cam={cam} prof={1}>
        <Zenitsu id="z12" f={f} x={860} y={SUELO} alto={1050} ojos="cerrados" brillo={f >= td ? 0.5 + 0.3 * Math.sin(f / 6) : 0} luzBorde="#ffe066" />
      </Plano>
      {/* Zzz */}
      {["Z", "z", "z"].map((z, i) => {
        const t = ((f + i * 18) % 54) / 54;
        return (
          <div key={i} style={{ position: "absolute", left: 930 + t * 80, top: 800 - t * 160, fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 70 - i * 14, color: "#fff", opacity: Math.sin(t * Math.PI), textShadow: "0 0 14px #000" }}>
            {z}
          </div>
        );
      })}
      <Titulo f={f} inicio={0} texto="¿TÚ QUÉ CREES?" y={470} tam={84} />
      <Opcion f={f} inicio={ta} letra="A" texto="GANA KIZARU" color="#e8b21c" y={980} />
      <Opcion f={f} inicio={tb} letra="B" texto="ZENITSU LO SORPRENDE DORMIDO" color="#ff7a1a" y={1140} />
      <Titulo f={f} inicio={tc} texto="COMENTA A o B" y={1320} tam={60} />
      {f >= tsg && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1430, textAlign: "center" }}>
          <span style={{ display: "inline-block", padding: "16px 56px", borderRadius: 50, background: ROJO, fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 56, color: "#fff", transform: `scale(${0.5 + 0.5 * s})`, boxShadow: `0 0 40px ${ROJO}` }}>
            SÍGUEME
          </span>
        </div>
      )}
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

export const crearIlustraciones = (e: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: gancho(e.gancho),
  zenitsu: zenitsu(e.zenitsu),
  kizaru: kizaru(e.kizaru),
  tres: tres(e.tres),
  velocidad: velocidad(e.velocidad),
  patada: patada(e.patada),
  cortar: cortar(e.cortar),
  haki: haki(e.haki),
  aguantar: aguantar(e.aguantar),
  carta: carta(e.carta),
  veredicto: veredicto(e.veredicto),
  final: final(e.final),
});
