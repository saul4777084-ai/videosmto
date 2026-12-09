// «Tanjiro vs Zoro» — fondos anime animados y piezas de «Zenitsu vs Kizaru» (Fondo, Rayo, Chip, Encabezado…),
// Tanjiro = cuerpo de Zenitsu con su aspecto, Zoro dibujado en Zoro.tsx. Cada elemento entra en su palabra.
// Zonas: subtítulos arriba (y≈190–430), rótulos debajo (y≈450–640), avatar abajo a la DERECHA (x > 720, y > 1420).
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Cine, mover, Opcion, Plano } from "../Desierto/Ilustraciones";
import { MONTSERRAT } from "../comun/fuentes";
import { Dibujo } from "../comun/tipos";
import { clamp, muelle, ROJO, Sello, tramo, W, H } from "../Frio/Piezas";
import { Candado, Chip, CIAN, Encabezado, Estela, Fogonazo, Fondo, Motas, Nombre, ORO, Rayo, SUELO, Tajo, temblor, Titulo } from "../Zenitsu/Ilustraciones";
import { Zenitsu } from "../Zenitsu/Personajes";
import type { Escenario, Ilustracion } from "./escenas";
import { Zoro } from "./Zoro";

type Fabrica = (e: Escenario) => Dibujo;
const AGUA = "#4fb8ff";
const VERDE = "#5dff8a";
const FUEGO = "#ff8a2a";

// Tanjiro: el cuerpo de Zenitsu con su aspecto
const Tanjiro: React.FC<React.ComponentProps<typeof Zenitsu>> = (p) => <Zenitsu {...p} tanjiro />;

// ---------- respiración del agua: olas que giran alrededor de un punto ----------
const Olas: React.FC<{ f: number; x: number; y: number; fuerza: number; r?: number }> = ({ f, x, y, fuerza, r = 260 }) =>
  fuerza <= 0 ? null : (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: fuerza }}>
      {Array.from({ length: 4 }, (_, i) => {
        const rr = r + i * 55;
        const a0 = f * 0.09 + i * 1.6;
        const a1 = a0 + 3.6;
        const p = (a: number) => `${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr * 0.7}`;
        const d = `M ${p(a0)} A ${rr} ${rr * 0.7} 0 1 1 ${p(a1)}`;
        return (
          <g key={i}>
            <path d={d} stroke={AGUA} strokeWidth={46 - i * 6} fill="none" opacity={0.5} strokeLinecap="round" />
            <path d={d} stroke="#e8f8ff" strokeWidth={6} fill="none" opacity={0.9} strokeLinecap="round" />
            {/* rizo de espuma al final de la ola */}
            <circle cx={x + Math.cos(a1) * rr} cy={y + Math.sin(a1) * rr * 0.7} r={26 - i * 3} fill="none" stroke="#fff" strokeWidth={6} />
          </g>
        );
      })}
      {Array.from({ length: 24 }, (_, i) => {
        const a = f * 0.09 + i * 0.6;
        const rr = r + (i % 4) * 55;
        return <circle key={i} cx={x + Math.cos(a) * rr + Math.sin(i) * 20} cy={y + Math.sin(a) * rr * 0.7} r={5 + (i % 3) * 3} fill="#fff" opacity={0.8} />;
      })}
    </svg>
  );

// ---------- olfato: hilo rojo que lleva al punto débil ----------
const Hilo: React.FC<{ f: number; inicio: number; x1: number; y1: number; x2: number; y2: number }> = ({ f, inicio, x1, y1, x2, y2 }) => {
  if (f < inicio) return null;
  const p = tramo(f, inicio, inicio + 18);
  const n = 30;
  const d = Array.from({ length: Math.max(2, Math.round(n * p)) }, (_, i) => {
    const t = i / n;
    return `${i ? "L" : "M"} ${x1 + (x2 - x1) * t} ${y1 + (y2 - y1) * t + Math.sin(t * 12 + f / 5) * 30 * Math.sin(t * Math.PI)}`;
  }).join(" ");
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
      <path d={d} stroke="#ff4a4a" strokeWidth={18} fill="none" opacity={0.35} />
      <path d={d} stroke="#ffd0d0" strokeWidth={4} fill="none" />
      {p >= 1 && <circle cx={x2} cy={y2} r={22 + 6 * Math.sin(f / 3)} fill="none" stroke="#ff4a4a" strokeWidth={6} />}
    </svg>
  );
};

// ---------- tres cortes verdes de Zoro ----------
const TresCortes: React.FC<{ f: number; inicio: number; x: number; y: number }> = ({ f, inicio, x, y }) => (
  <>
    {[0, 1, 2].map((i) => (
      <Tajo key={i} f={f} inicio={inicio + i * 6} x={x} y={y - 110 + i * 110} ancho={820} color={VERDE} />
    ))}
  </>
);

// ---------- partir algo en dos (roca o placa de acero) ----------
const Partido: React.FC<{ f: number; corte: number; x: number; y: number; tipo: "roca" | "acero"; escala?: number }> = ({ f, corte, x, y, tipo, escala = 1 }) => {
  const s = interpolate(f, [corte, corte + 16], [0, 1], clamp);
  const mitad = (lado: -1 | 1) => (
    <g transform={`translate(${lado * 60 * s} ${lado === 1 ? 50 * s : -10 * s}) rotate(${lado * 8 * s} ${x} ${y})`}>
      <clipPath id={`cp${tipo}${lado}`}>
        <path d={lado === -1 ? `M ${x - 400} ${y - 400} L ${x + 120} ${y - 400} L ${x - 120} ${y + 400} L ${x - 400} ${y + 400} Z` : `M ${x + 120} ${y - 400} L ${x + 400} ${y - 400} L ${x + 400} ${y + 400} L ${x - 120} ${y + 400} Z`} />
      </clipPath>
      <g clipPath={`url(#cp${tipo}${lado})`}>
        {tipo === "roca" ? (
          <g>
            <path d={`M ${x - 210 * escala} ${y + 150 * escala} Q ${x - 240 * escala} ${y - 60 * escala} ${x - 90 * escala} ${y - 170 * escala} Q ${x + 60 * escala} ${y - 230 * escala} ${x + 200 * escala} ${y - 90 * escala} Q ${x + 260 * escala} ${y + 60 * escala} ${x + 190 * escala} ${y + 150 * escala} Z`} fill="url(#roca)" />
            <path d={`M ${x - 120 * escala} ${y - 80 * escala} l 40 50 l -20 40 M ${x + 90 * escala} ${y - 120 * escala} l -30 60 l 20 30`} stroke="#3a3a48" strokeWidth={6} fill="none" />
            <path d={`M ${x - 150 * escala} ${y - 100 * escala} Q ${x - 60 * escala} ${y - 170 * escala} ${x + 40 * escala} ${y - 170 * escala}`} stroke="#c8c8d8" strokeWidth={8} opacity={0.5} fill="none" />
          </g>
        ) : (
          <g>
            <rect x={x - 200 * escala} y={y - 170 * escala} width={400 * escala} height={340 * escala} rx={14} fill="url(#acero)" stroke="#5a6070" strokeWidth={6} />
            {[-1, 1].flatMap((a) => [-1, 1].map((b) => <circle key={`${a}${b}`} cx={x + a * 165 * escala} cy={y + b * 135 * escala} r={12} fill="#8a909e" stroke="#4a505e" strokeWidth={3} />))}
            <path d={`M ${x - 170 * escala} ${y - 140 * escala} L ${x + 60 * escala} ${y - 140 * escala}`} stroke="#fff" strokeWidth={8} opacity={0.5} />
          </g>
        )}
      </g>
    </g>
  );
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <radialGradient id="roca" cx="40%" cy="30%" r="80%">
          <stop offset="0" stopColor="#a8a8b8" />
          <stop offset="0.6" stopColor="#6a6a7a" />
          <stop offset="1" stopColor="#3a3a48" />
        </radialGradient>
        <linearGradient id="acero" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e8ecf4" />
          <stop offset="0.45" stopColor="#9aa2b2" />
          <stop offset="0.55" stopColor="#c8ceda" />
          <stop offset="1" stopColor="#6a7282" />
        </linearGradient>
      </defs>
      {mitad(-1)}
      {mitad(1)}
      {f >= corte && f < corte + 14 && <path d={`M ${x + 140} ${y - 420} L ${x - 140} ${y + 420}`} stroke="#fff" strokeWidth={10 * (1 - s)} />}
    </svg>
  );
};

// ---------- el herrero de Tanjiro con su máscara, persiguiéndolo con un cuchillo ----------
const Herrero: React.FC<{ f: number; x: number; y: number; alto: number }> = ({ f, x, y, alto }) => {
  const k = alto / 1300;
  const bote = Math.abs(Math.sin(f / 3)) * 30;
  return (
    <svg viewBox="0 0 600 1300" width={600 * k} height={alto} style={{ position: "absolute", left: x - 300 * k, top: y - alto - bote * k, overflow: "visible" }}>
      <ellipse cx="300" cy={1290 + bote} rx="200" ry="22" fill="#000" opacity="0.4" />
      {/* piernas corriendo */}
      <path d={`M 250 820 L ${200 + Math.sin(f / 3) * 60} 1280 M 350 820 L ${400 - Math.sin(f / 3) * 60} 1280`} stroke="#2a2a3a" strokeWidth="60" strokeLinecap="round" />
      {/* kimono azul oscuro */}
      <path d="M 180 360 Q 300 330 420 360 L 450 860 L 150 860 Z" fill="#2c3a5c" />
      <path d="M 300 360 L 250 600 L 300 860" stroke="#1a2440" strokeWidth="6" fill="none" />
      <path d="M 170 640 L 430 640 L 432 690 L 168 690 Z" fill="#c9a23a" />
      {/* brazo con el cuchillo en alto */}
      <path d={`M 400 400 L 520 ${260 + Math.sin(f / 2) * 30}`} stroke="#2c3a5c" strokeWidth="60" strokeLinecap="round" />
      <g transform={`translate(530 ${250 + Math.sin(f / 2) * 30}) rotate(${-30 + Math.sin(f / 2) * 20})`}>
        <rect x="-12" y="-10" width="24" height="70" rx="6" fill="#5a3a20" />
        <path d="M -14 -10 L 40 -150 Q 60 -60 14 -10 Z" fill="#e8eef6" stroke="#8a929e" strokeWidth="3" />
      </g>
      <path d="M 200 400 L 120 600" stroke="#2c3a5c" strokeWidth="60" strokeLinecap="round" />
      {/* sombrero con campanillas y máscara de hyottoko */}
      <ellipse cx="300" cy="150" rx="180" ry="34" fill="#c8a060" />
      {[180, 250, 350, 420].map((cx, i) => (
        <g key={cx}>
          <path d={`M ${cx} 170 L ${cx} ${215 + Math.sin(f / 4 + i) * 6}`} stroke="#5a4a3a" strokeWidth="3" />
          <circle cx={cx} cy={225 + Math.sin(f / 4 + i) * 6} r="10" fill="#d8b24a" />
        </g>
      ))}
      <ellipse cx="300" cy="260" rx="95" ry="115" fill="#f6f0e2" stroke="#b8a888" strokeWidth="4" />
      <path d="M 250 230 q 18 -14 34 0 M 316 222 q 18 -10 34 6" stroke="#2a2a2a" strokeWidth="7" fill="none" strokeLinecap="round" />
      <ellipse cx="318" cy="315" rx="18" ry="16" fill="#2a2a2a" />
      <ellipse cx="300" cy="290" rx="40" ry="10" fill="#f0a08a" opacity="0.5" />
      {/* venas de enfado */}
      <path d="M 410 120 l 20 -20 m -8 28 l 24 -10 m -36 -10 l 8 30" stroke={ROJO} strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
};

// ---------- silueta gigante de Kaido (cuernos y ojos encendidos) ----------
const Kaido: React.FC<{ f: number; opacidad: number; cicatriz: number }> = ({ f, opacidad, cicatriz }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: opacidad }}>
    <defs>
      <linearGradient id="kd" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1a1030" />
        <stop offset="1" stopColor="#05020c" />
      </linearGradient>
    </defs>
    <g transform={`translate(0 ${Math.sin(f / 20) * 8})`}>
      <path d="M -80 1920 L -40 1200 Q 60 900 300 860 L 360 760 Q 540 640 720 760 L 780 860 Q 1020 900 1120 1200 L 1160 1920 Z" fill="url(#kd)" />
      <path d="M 410 720 Q 330 560 250 470 Q 380 540 460 680 Z M 670 720 Q 750 560 830 470 Q 700 540 620 680 Z" fill="#2a1c40" />
      <ellipse cx="480" cy="800" rx="30" ry="14" fill="#ff3a2a" opacity={0.7 + 0.3 * Math.sin(f / 4)} />
      <ellipse cx="600" cy="800" rx="30" ry="14" fill="#ff3a2a" opacity={0.7 + 0.3 * Math.sin(f / 4)} />
      {cicatriz > 0 && (
        <g>
          <path d="M 260 1000 L 860 1500" stroke="#ff4a3a" strokeWidth={36} opacity={0.35 * cicatriz} strokeLinecap="round" />
          <path d="M 260 1000 L 860 1500" stroke="#ffd0c0" strokeWidth={10} strokeDasharray={1000} strokeDashoffset={1000 * (1 - cicatriz)} strokeLinecap="round" />
        </g>
      )}
    </g>
  </svg>
);

// ---------- anillo de fuego de la Danza del Dios del Fuego ----------
const AnilloFuego: React.FC<{ f: number; x: number; y: number; fuerza: number }> = ({ f, x, y, fuerza }) =>
  fuerza <= 0 ? null : (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: fuerza, mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id="llama">
          <stop offset="0" stopColor="#fff6c0" />
          <stop offset="0.4" stopColor="#ffb02a" />
          <stop offset="1" stopColor="#ff3a00" stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2 + f / 14;
        const r = 330 + Math.sin(f / 3 + i * 2) * 20;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r * 0.85;
        return <ellipse key={i} cx={px} cy={py} rx={50} ry={90 + 20 * Math.sin(f / 2 + i)} fill="url(#llama)" transform={`rotate(${(a * 180) / Math.PI + 90} ${px} ${py})`} />;
      })}
    </svg>
  );

// ---------- 1 · gancho: pantalla partida en diagonal ----------
const gancho: Fabrica = ({ en, dur }) => ({ f }) => {
  const tz = en("Zoro:");
  const tq = en("¿Quién");
  const cam = mover(f, 0, dur, { z: 1.1, x: 0, y: 0 }, { z: 1.0, x: 0, y: -20 });
  const entraZ = muelle(f, tz - 4, 14);
  return (
    <AbsoluteFill style={{ background: "#05060f" }}>
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 620px 0, 470px 1920px, 0 1920px)" }}>
        <Fondo tipo="bambu" f={f} cam={cam} x={150} />
        <Plano cam={cam} prof={1}>
          <Tanjiro id="g1t" f={f} x={290} y={SUELO} alto={1060} brillo={0.5} luzBorde="#9ad8ff" ojos="decidido" />
        </Plano>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: "polygon(620px 0, 1080px 0, 1080px 1920px, 470px 1920px)" }}>
        <Fondo tipo="barco" f={f} cam={cam} x={-120} />
        <Plano cam={cam} prof={1}>
          <Zoro id="g1z" f={f} x={790 + (1 - entraZ) * 400} y={SUELO} alto={1120} brillo={0.4} cara="sonrisa" />
        </Plano>
      </AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d="M 640 -40 L 450 1960" stroke="#fff" strokeWidth={10} />
        <path d="M 640 -40 L 450 1960" stroke={VERDE} strokeWidth={30} opacity={0.35} />
      </svg>
      <Nombre f={f} inicio={0} kanji="炭治郎 × ゾロ" texto="TANJIRO VS ZORO" sub="DEMON SLAYER · ONE PIECE" color={ORO} tam={86} />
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

// ---------- 2 · Tanjiro: respiración del agua y olfato ----------
const tanjiro: Fabrica = ({ en, dur }) => ({ f }) => {
  const ta = en("Agua");
  const to = en("olfato");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: 50 });
  const agua = tramo(f, ta - 4, ta + 8);
  return (
    <AbsoluteFill>
      <Fondo tipo="bambu" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <Tanjiro id="t2" f={f} x={500} y={SUELO} alto={1080} espada={f >= ta ? "fuera" : "envainada"} espejo={f >= ta} brillo={agua * 0.7} luzBorde={agua > 0.5 ? "#9ad8ff" : "#9fc8ff"} ojos={f >= ta - 4 ? "decidido" : "serio"} />
      </Plano>
      <Olas f={f} x={500} y={1250} fuerza={agua * (1 - tramo(f, to + 10, to + 30) * 0.6)} />
      <Hilo f={f} inicio={to} x1={520} y1={980} x2={980} y2={1180} />
      <Fogonazo f={f} en={ta} fuerza={0.35} color={AGUA} />
      <Nombre f={f} inicio={0} kanji="炭治郎" texto="TANJIRO" sub="DEMON SLAYER" color={AGUA} />
      <Chip f={f} inicio={ta} texto="RESPIRACIÓN DEL AGUA" y={1440} x={470} color={AGUA} />
      <Chip f={f} inicio={to} texto="OLFATO: HUELE EL PUNTO DÉBIL" y={1550} x={470} color="#ff6a6a" />
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 3 · Zoro: tres espadas y su sueño ----------
const zoro: Fabrica = ({ en, dur }) => ({ f }) => {
  const tt = en("tres");
  const tm = en("mejor");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: 40 });
  const santo = f >= tt;
  return (
    <AbsoluteFill>
      <Fondo tipo="barco" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <Zoro id="z3" f={f} x={520} y={SUELO} alto={1160} pose={santo ? "santoryu" : "brazos"} brillo={tramo(f, tm, tm + 12) * 0.8} cara={santo && f < tm ? "enfadado" : "sonrisa"} />
      </Plano>
      <TresCortes f={f} inicio={tt + 2} x={520} y={1150} />
      <Fogonazo f={f} en={tt} fuerza={0.4} color={VERDE} />
      <Nombre f={f} inicio={0} kanji="ゾロ" texto="ZORO" sub="ONE PIECE" color={VERDE} />
      <Chip f={f} inicio={tt} texto="SANTORYU · 3 ESPADAS" y={1440} x={470} color={VERDE} />
      <Chip f={f} inicio={tm} texto="SUEÑO: EL MEJOR ESPADACHÍN" y={1550} x={470} />
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 4 · tres problemas ----------
const tres: Fabrica = ({ en, dur }) => ({ f }) => {
  const tt = en("tres");
  const tp = en("problemas.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.06, x: 0, y: 0 });
  const filas: [string, string][] = [
    ["LA FUERZA", CIAN],
    ["TRES ESPADAS", ORO],
    ["EL HAKI", ROJO],
  ];
  const pulso = f >= tp ? 0.5 + 0.5 * Math.sin((f - tp) / 3) : 0;
  return (
    <AbsoluteFill>
      <Fondo tipo="noche" f={f} cam={cam} filtro="brightness(0.55) blur(4px)" />
      <Plano cam={cam} prof={1}>
        <Tanjiro id="t4" f={f} x={260} y={SUELO + 20} alto={820} ojos={f >= tp ? "susto" : "serio"} />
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

// ---------- 5 · problema 1: la fuerza (roca en año y medio contra acero como papel) ----------
const fuerza: Fabrica = ({ en, dur }) => ({ f }) => {
  const tt = en("Tanjiro");
  const tr = en("roca.");
  const tz = en("Zoro");
  const ta = en("acero");
  const tpa = en("papel.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.05, x: 0, y: 0 });
  const anios = interpolate(f, [tt, tr], [0, 1.5], clamp);
  const zoro = f >= tz;
  return (
    <AbsoluteFill>
      <Fondo tipo={zoro ? "barco" : "bambu"} f={f} cam={cam} filtro="brightness(0.55)" />
      {!zoro ? (
        <>
          <Plano cam={cam} prof={1}>
            <Tanjiro id="t5" f={f} x={300} y={SUELO} alto={900} espada={f >= tr ? "fuera" : "envainada"} espejo={f >= tr} ojos={f < tr ? "decidido" : "contento"} />
          </Plano>
          <Partido f={f} corte={tr} x={700} y={1350} tipo="roca" />
          <div style={{ position: "absolute", left: 470, top: 700, fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 120, color: "#fff", textShadow: `0 0 30px ${CIAN}` }}>
            {anios.toFixed(1).replace(".", ",")}
            <span style={{ fontSize: 50 }}> AÑOS</span>
          </div>
        </>
      ) : (
        <>
          <Plano cam={cam} prof={1}>
            <Zoro id="z5" f={f} x={300} y={SUELO} alto={1000} pose={f >= ta ? "santoryu" : "brazos"} cara={f >= tpa ? "sonrisa" : f >= ta ? "enfadado" : "serio"} />
          </Plano>
          <Partido f={f} corte={ta + 3} x={720} y={1250} tipo="acero" escala={0.85} />
          <Tajo f={f} inicio={ta} x={720} y={1250} ancho={700} color={VERDE} />
          <Fogonazo f={f} en={tz} fuerza={0.4} color={VERDE} />
        </>
      )}
      <Encabezado f={f} n={1} nombre="LA FUERZA" color={CIAN} />
      <Titulo f={f} inicio={tpa} texto="ACERO = PAPEL" y={650} tam={96} brillo={VERDE} />
      <Cine f={f} vineta={0.65} />
    </AbsoluteFill>
  );
};

// ---------- 6 · problema 2: tres espadas contra una ----------
const espadas: Fabrica = ({ en, dur }) => ({ f }) => {
  const ts = en("Santoryu,");
  const tat = en("ataca");
  const tu = en("una", 2);
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 30 });
  return (
    <AbsoluteFill>
      <Fondo tipo="barco" f={f} cam={cam} filtro="brightness(0.6) saturate(1.1)" />
      <Plano cam={cam} prof={1}>
        <Zoro id="z6" f={f} x={600} y={SUELO} alto={1160} pose={f >= ts ? "santoryu" : "brazos"} brillo={f >= ts ? 0.5 : 0} cara={f >= tat ? "enfadado" : "sonrisa"} />
        {f >= tu - 6 && <Tanjiro id="t6" f={f} x={210} y={SUELO + 30} alto={760} espada="fuera" espejo ojos={f < tu + 14 ? "sorpresa" : "susto"} opacidad={tramo(f, tu - 6, tu)} />}
      </Plano>
      <TresCortes f={f} inicio={tat} x={560} y={1150} />
      <Encabezado f={f} n={2} nombre="TRES ESPADAS" color={ORO} />
      {f >= ts &&
        [0, 1, 2].map((i) => {
          const s = muelle(f, ts + i * 5, 10);
          return (
            <svg key={i} width={90} height={160} viewBox="0 0 90 160" style={{ position: "absolute", left: 360 + i * 120, top: 600, transform: `scale(${s})`, filter: `drop-shadow(0 0 10px ${ORO})` }}>
              <path d="M 45 0 L 55 110 L 35 110 Z" fill="#e8eef6" />
              <rect x="25" y="108" width="40" height="10" rx="4" fill="#d8b24a" />
              <rect x="38" y="118" width="14" height="40" rx="5" fill={["#f4f2ea", "#8a1f2a", "#3a1a50"][i]} />
            </svg>
          );
        })}
      <Titulo f={f} inicio={tu} texto="3 CONTRA 1" y={800} tam={90} brillo={ROJO} />
      <Cine f={f} vineta={0.65} />
    </AbsoluteFill>
  );
};

// ---------- 7 · Tanjiro rompe espadas y su herrero lo persigue ----------
const herrero: Fabrica = ({ en, dur }) => ({ f }) => {
  const tr = en("rompe");
  const th = en("herrero");
  const tc = en("cuchillo.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.06, x: 0, y: 0 });
  const corre = f >= th;
  const xT = corre ? 280 - (f - th) * 4 : 420;
  const xH = 1300 - interpolate(f, [th, th + 20], [0, 500], clamp) - (corre ? (f - th) * 3 : 0);
  return (
    <AbsoluteFill>
      <Fondo tipo="bambu" f={f} cam={{ ...cam, x: corre ? (f - th) * 3 : 0 }} />
      <Plano cam={cam} prof={1}>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${corre ? -Math.abs(Math.sin(f / 3)) * 30 : 0}px)` }}>
          <Tanjiro id="t7" f={f} x={xT} y={SUELO} alto={950} ojos={corre ? "llorando" : f >= tr ? "sorpresa" : "serio"} espada="envainada" />
        </div>
        {corre && <Herrero f={f} x={xH} y={SUELO} alto={1000} />}
      </Plano>
      {/* espada rota */}
      {f >= tr && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {[0, 1].map((i) => {
            const s = tramo(f, tr, tr + 20);
            return <path key={i} d="M -110 0 L 110 0" stroke="#1c1c24" strokeWidth={14} strokeLinecap="round" transform={`translate(${560 + (i ? 160 : -60) * s} ${740 + s * 60 * (i ? 1 : -0.5)}) rotate(${-20 + (i ? 70 : -40) * s})`} />;
          })}
          <path d="M 640 700 l 20 30 l -18 14 l 22 30" stroke="#fff" strokeWidth={6} fill="none" opacity={1 - tramo(f, tr + 10, tr + 30)} />
        </svg>
      )}
      <Chip f={f} inicio={th} texto="HAGANEZUKA, SU HERRERO" y={1440} x={470} color={ROJO} />
      <Titulo f={f} inicio={tc} texto="¡CORRE, TANJIRO!" y={560} tam={66} brillo={ROJO} />
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 8 · problema 3: el haki (hojas negras) ----------
const haki: Fabrica = ({ en, dur }) => ({ f }) => {
  const te = en("endurece");
  const tp = en("partirse");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 30 });
  const nivel = tramo(f, te - 4, te + 14);
  const rota = f >= tp;
  const sacude = temblor(f, tp, 30);
  return (
    <AbsoluteFill style={{ transform: `translate(${sacude.x}px, ${sacude.y}px)` }}>
      <Fondo tipo="tormenta" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <Zoro id="z8" f={f} x={640} y={SUELO} alto={1120} pose="santoryu" haki={nivel} brillo={nivel * 0.6} aura="#b03aff" luzBorde="#d8a8ff" cara={nivel > 0.4 ? "enfadado" : "serio"} />
        <Tanjiro id="t8" f={f} x={230} y={SUELO + 30} alto={800} espada={rota ? "envainada" : "fuera"} espejo={!rota} ojos={rota ? (f < tp + 18 ? "sorpresa" : "llorando") : "decidido"} />
      </Plano>
      {rota && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((i) => {
            const s = tramo(f, tp, tp + 26);
            return <path key={i} d="M -60 0 L 60 0" stroke="#1c1c24" strokeWidth={12} strokeLinecap="round" transform={`translate(${470 + i * 50 + s * (i - 1) * 140} ${1260 - s * 200 + s * s * 500}) rotate(${s * (i + 1) * 160})`} />;
          })}
        </svg>
      )}
      <Rayo f={f} x1={640} y1={700} x2={560} y2={1500} semilla="hk" color="#c060ff" amp={50} grosor={4} opacidad={nivel * 0.8} />
      <Encabezado f={f} n={3} nombre="EL HAKI" color={ROJO} />
      <Chip f={f} inicio={te} texto="HAKI DE ARMADURA" y={650} x={W / 2} color="#c060ff" />
      <Sello f={f} inicio={tp} x={360} y={1150} texto="¡CRACK!" tam={100} />
      <Fogonazo f={f} en={tp} fuerza={0.5} />
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 9 · su mejor carta: Danza del Dios del Fuego y Mundo Transparente ----------
const carta: Fabrica = ({ en, dur }) => ({ f }) => {
  const tf = en("Fuego");
  const tt = en("Transparente,");
  const tm = en("músculos");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 30 });
  const fuego = tramo(f, tf - 4, tf + 8);
  const rayosX = tramo(f, tt - 2, tt + 8);
  const barrido = ((f - tt) * 26) % 1300;
  return (
    <AbsoluteFill>
      <Fondo tipo="tormenta" f={f} cam={cam} filtro="hue-rotate(-25deg) saturate(1.2)" />
      <Motas f={f} n={30} color="#ffb05a" semilla="fue" sube={1.4} />
      <Plano cam={cam} prof={1}>
        {f >= tt - 4 && (
          <div style={{ position: "absolute", inset: 0, opacity: tramo(f, tt - 4, tt + 4), filter: rayosX > 0.5 ? "grayscale(0.6) brightness(0.8) sepia(0.3) hue-rotate(150deg)" : undefined }}>
            <Zoro id="z9" f={f} x={760} y={SUELO} alto={1080} cara={f >= tm ? "sorpresa" : "sonrisa"} opacidad={1 - 0.45 * rayosX} />
          </div>
        )}
        <Tanjiro id="t9" f={f} x={f >= tt ? 300 : 500} y={SUELO} alto={1080} espada="fuera" espejo brillo={fuego} aura={FUEGO} luzBorde="#ffb03a" ojos="decidido" />
      </Plano>
      <AnilloFuego f={f} x={f >= tt ? 300 : 500} y={1250} fuerza={fuego * (1 - 0.5 * rayosX)} />
      {/* rayos X: se ven los músculos del rival por dentro */}
      {rayosX > 0 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: rayosX }}>
          {f >= tm &&
            [
              [760, 1060, 70, 50],
              [680, 1150, 40, 90],
              [840, 1150, 40, 90],
              [720, 1500, 40, 120],
              [800, 1500, 40, 120],
              [760, 1240, 60, 60],
            ].map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="#ff4a5a" opacity={0.45 + 0.25 * Math.sin(f / 3 + i)} />)}
          <rect x={520} y={700 + barrido} width={480} height={12} fill="#7af0ff" opacity={0.8} />
          <rect x={520} y={700} width={480} height={1150} fill="none" stroke="#7af0ff" strokeWidth={4} strokeDasharray="20 14" />
        </svg>
      )}
      <Fogonazo f={f} en={tf} fuerza={0.45} color={FUEGO} />
      <Nombre f={f} inicio={tf - 10} kanji="ヒノカミ神楽" texto="DIOS DEL FUEGO" sub="SU MEJOR CARTA" color={FUEGO} tam={92} />
      <Chip f={f} inicio={tt} texto="MUNDO TRANSPARENTE" y={1440} x={470} color="#7af0ff" />
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 10 · pero Zoro le hizo una cicatriz a Kaido ----------
const kaido: Fabrica = ({ en, dur }) => ({ f }) => {
  const tc = en("cicatriz");
  const tk = en("Kaido,");
  const th = en("herir.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: 40 });
  const cicatriz = tramo(f, tc + 2, tc + 8);
  const sacude = temblor(f, tc + 4, 36);
  return (
    <AbsoluteFill style={{ transform: `translate(${sacude.x}px, ${sacude.y}px)` }}>
      <Fondo tipo="tormenta" f={f} cam={cam} />
      <Plano cam={cam} prof={0.7}>
        <Kaido f={f} opacidad={tramo(f, 0, 14)} cicatriz={cicatriz} />
      </Plano>
      <Plano cam={cam} prof={1}>
        <Zoro id="z10" f={f} x={430} y={SUELO + 40} alto={1000} pose="santoryu" haki={0.8} brillo={0.7} aura={VERDE} cara="enfadado" />
      </Plano>
      <TresCortes f={f} inicio={tc} x={560} y={1150} />
      <Estela f={f} inicio={tc - 4} x1={-100} x2={760} y={1200} dur={5} />
      <Fogonazo f={f} en={tc + 2} fuerza={0.7} color="#ffd0c0" />
      <Nombre f={f} inicio={tk} kanji="カイドウ" texto="KAIDO" sub="CASI NADIE LO HABÍA HERIDO" color={ROJO} />
      <Titulo f={f} inicio={th} texto="¡HERIDO!" y={680} tam={90} brillo={ROJO} />
      <Cine f={f} vineta={0.75} />
    </AbsoluteFill>
  );
};

// ---------- 11 · veredicto: gana Zoro ----------
const veredicto: Fabrica = ({ en, dur }) => ({ f }) => {
  const tz = en("Zoro.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: -10, y: 30 });
  return (
    <AbsoluteFill>
      <Fondo tipo="barco" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <Tanjiro id="t11" f={f} x={230} y={1600} alto={760} ojos={f >= tz ? "llorando" : "serio"} opacidad={0.9} luzBorde="#ffcf9a" />
        <Zoro id="z11" f={f} x={600} y={SUELO} alto={1160} cara="sonrisa" brillo={0.6 * tramo(f, tz - 3, tz + 10)} />
      </Plano>
      {f >= tz && <Motas f={f} n={40} color="#d8ffd0" semilla="ver" sube={1.2} />}
      <Nombre f={f} inicio={0} kanji="判決" texto="VEREDICTO" sub="" color={ORO} />
      <Titulo f={f} inicio={tz} texto="GANA ZORO" y={640} tam={104} color={VERDE} brillo="#000" />
      <Chip f={f} inicio={en("demonios;")} texto="TANJIRO: CAZAR DEMONIOS" y={1400} x={470} color={AGUA} />
      <Chip f={f} inicio={en("mundo.")} texto="ZORO: EL MEJOR DEL MUNDO" y={1510} x={470} color={VERDE} />
      <Fogonazo f={f} en={tz} fuerza={0.5} color="#e8ffe0" />
      <Cine f={f} vineta={0.55} />
    </AbsoluteFill>
  );
};

// ---------- 12 · final A/B: ¿o Zoro se pierde por el camino? ----------
const final: Fabrica = ({ en, dur }) => ({ f }) => {
  const ta = en("A:");
  const tb = en("B:");
  const tpi = en("pierde");
  const tc = en("Comenta");
  const tsg = en("sígueme.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.06, x: 0, y: 20 });
  const s = muelle(f, tsg, 8);
  const perdido = f >= tpi;
  return (
    <AbsoluteFill>
      <Fondo tipo="noche" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <Zoro id="z12" f={f} x={perdido ? 660 + Math.sin(f / 10) * 40 : 660} y={SUELO} alto={1050} espejo={perdido && Math.floor(f / 20) % 2 === 0} cara={perdido ? "perdido" : "sonrisa"} />
      </Plano>
      {perdido &&
        ["?", "?", "?"].map((q, i) => {
          const t = ((f + i * 14) % 42) / 42;
          return (
            <div key={i} style={{ position: "absolute", left: 600 + i * 90, top: 820 - t * 140, fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 90 - i * 10, color: ORO, opacity: Math.sin(t * Math.PI), textShadow: "0 0 14px #000" }}>
              {q}
            </div>
          );
        })}
      {perdido && (
        <svg width={160} height={160} viewBox="-80 -80 160 160" style={{ position: "absolute", left: 860, top: 640 }}>
          <circle r={70} fill="#f4ecd8" stroke="#8a6a3a" strokeWidth={8} />
          <g transform={`rotate(${f * 23})`}>
            <path d="M 0 -55 L 12 0 L -12 0 Z" fill={ROJO} />
            <path d="M 0 55 L 12 0 L -12 0 Z" fill="#3a3a4a" />
          </g>
        </svg>
      )}
      <Titulo f={f} inicio={0} texto="¿TÚ QUÉ CREES?" y={470} tam={84} />
      <Opcion f={f} inicio={ta} letra="A" texto="GANA ZORO" color="#2fb85a" y={980} />
      <Opcion f={f} inicio={tb} letra="B" texto="ZORO SE PIERDE Y NO LLEGA" color="#ff7a1a" y={1140} />
      <Titulo f={f} inicio={tc} texto="COMENTA A o B" y={1320} tam={60} />
      {f >= tsg && (
        <div style={{ position: "absolute", left: 70, top: 1430 }}>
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
  tanjiro: tanjiro(e.tanjiro),
  zoro: zoro(e.zoro),
  tres: tres(e.tres),
  fuerza: fuerza(e.fuerza),
  espadas: espadas(e.espadas),
  herrero: herrero(e.herrero),
  haki: haki(e.haki),
  carta: carta(e.carta),
  kaido: kaido(e.kaido),
  veredicto: veredicto(e.veredicto),
  final: final(e.final),
});
