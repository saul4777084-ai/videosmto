// «Si doblas un papel 42 veces, llegas a la Luna» — un viaje de cámara continuo: mesa → ciudad → cielo → espacio → Sol.
// La columna de papel (capas blancas con rayitas) es el hilo conductor y un marcador (dobleces + grosor) sigue la cuenta.
// Zona libre: el avatar ocupa la esquina inferior izquierda (x < 480, y > 1420) y los subtítulos la franja de arriba (y≈200–420).
import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Cine, mover, Plano } from "../Desierto/Ilustraciones";
import { Dibujo } from "../comun/tipos";
import { AMARILLO, clamp, H, muelle, ROJO, Rotulo, SANS, Sello, tramo, VERDE, W } from "../Frio/Piezas";
import type { Escenario, Ilustracion } from "./escenas";

type Fabrica = (e: Escenario) => Dibujo;
const AZUL = "#4fb4ff";
const PAPEL = "#fbfaf4";
const PAPEL_SOMBRA = "#d9d6c8";

// número con puntos de miles y coma decimal (es-ES), sin depender del navegador
const fmt = (v: number, dec = 0) => {
  const [ent, frac] = v.toFixed(dec).split(".");
  const conPuntos = ent.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return frac ? `${conPuntos},${frac}` : conPuntos;
};

// ---------- fondos ----------
const Mesa: React.FC<{ f: number }> = ({ f }) => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #c98d55 0%, #9a6233 55%, #5e3818 100%)" }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.25 }}>
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          d={`M -50 ${i * 130 + 40} C 300 ${i * 130 + 10 + Math.sin(i) * 30}, 700 ${i * 130 + 80}, 1130 ${i * 130 + 30}`}
          stroke="#4a2a10"
          strokeWidth={3 + (i % 3)}
          fill="none"
        />
      ))}
    </svg>
    {/* luz de flexo que respira */}
    <AbsoluteFill style={{ background: `radial-gradient(circle at 60% 45%, rgba(255,240,200,${0.22 + 0.04 * Math.sin(f / 20)}) 0%, rgba(0,0,0,0) 55%)` }} />
  </>
);

const Estrellas: React.FC<{ f: number; n?: number; op?: number; semilla?: string; deriva?: number }> = ({ f, n = 140, op = 1, semilla = "e", deriva = 0 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: op }}>
    {Array.from({ length: n }, (_, i) => {
      const y = (random(`${semilla}y${i}`) * H + f * deriva * (0.4 + random(`${semilla}v${i}`))) % H;
      return (
        <circle
          key={i}
          cx={random(`${semilla}x${i}`) * W}
          cy={y}
          r={0.8 + random(`${semilla}r${i}`) * 2.4}
          fill="#fff"
          opacity={0.35 + 0.6 * Math.abs(Math.sin(f / 14 + i * 1.7))}
        />
      );
    })}
  </svg>
);

const Espacio: React.FC<{ f: number; deriva?: number }> = ({ f, deriva = 0 }) => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 30%, #1d1a4a 0%, #0b0b22 55%, #04040d 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 80% 70%, rgba(140,60,200,0.18) 0%, rgba(0,0,0,0) 50%)" }} />
    <Estrellas f={f} deriva={deriva} />
  </>
);

const Tierra: React.FC<{ cx: number; cy: number; r: number; f: number }> = ({ cx, cy, r, f }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs>
      <radialGradient id={`tierra${r}`} cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#6fc3ff" />
        <stop offset="60%" stopColor="#1f6fd0" />
        <stop offset="100%" stopColor="#0a2a66" />
      </radialGradient>
      <clipPath id={`clipT${r}`}>
        <circle cx={cx} cy={cy} r={r} />
      </clipPath>
    </defs>
    <circle cx={cx} cy={cy} r={r * 1.08} fill="rgba(120,190,255,0.25)" />
    <circle cx={cx} cy={cy} r={r} fill={`url(#tierra${r})`} />
    <g clipPath={`url(#clipT${r})`} opacity={0.9}>
      {[
        [-0.5, -0.3, 0.38, 0.22],
        [0.2, -0.55, 0.3, 0.16],
        [0.35, 0.05, 0.25, 0.32],
        [-0.25, 0.35, 0.3, 0.18],
      ].map(([dx, dy, rx, ry], i) => (
        <ellipse key={i} cx={cx + (dx + ((f / 400) % 1) * 0.3) * r} cy={cy + dy * r} rx={rx * r} ry={ry * r} fill="#3fae5a" transform={`rotate(${i * 25} ${cx} ${cy})`} />
      ))}
      {[0, 1, 2].map((i) => (
        <ellipse key={`n${i}`} cx={cx + Math.sin(f / 50 + i * 2) * r * 0.5} cy={cy - r * 0.2 + i * r * 0.3} rx={r * 0.45} ry={r * 0.05} fill="rgba(255,255,255,0.55)" />
      ))}
    </g>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(180,230,255,0.6)" strokeWidth={Math.max(2, r * 0.02)} />
  </svg>
);

const Luna: React.FC<{ cx: number; cy: number; r: number; brillo?: number }> = ({ cx, cy, r, brillo = 0 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs>
      <radialGradient id={`luna${r}`} cx="35%" cy="30%" r="80%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="65%" stopColor="#c9c6bd" />
        <stop offset="100%" stopColor="#77746c" />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r * (1.3 + 0.3 * brillo)} fill={`rgba(255,250,220,${0.12 + 0.25 * brillo})`} />
    <circle cx={cx} cy={cy} r={r} fill={`url(#luna${r})`} />
    {[
      [-0.35, -0.2, 0.18],
      [0.3, 0.25, 0.22],
      [0.1, -0.45, 0.1],
      [-0.2, 0.45, 0.12],
      [0.45, -0.15, 0.09],
    ].map(([dx, dy, rr], i) => (
      <circle key={i} cx={cx + dx * r} cy={cy + dy * r} r={rr * r} fill="rgba(110,105,95,0.35)" />
    ))}
  </svg>
);

const Sol: React.FC<{ cx: number; cy: number; r: number; f: number }> = ({ cx, cy, r, f }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs>
      <radialGradient id="sol" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fffbe0" />
        <stop offset="45%" stopColor="#ffd23f" />
        <stop offset="85%" stopColor="#ff8a1f" />
        <stop offset="100%" stopColor="#e2470f" />
      </radialGradient>
      <radialGradient id="halo" cx="50%" cy="50%" r="50%">
        <stop offset="40%" stopColor="rgba(255,190,60,0.55)" />
        <stop offset="100%" stopColor="rgba(255,120,20,0)" />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r * (1.7 + 0.05 * Math.sin(f / 6))} fill="url(#halo)" />
    {Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2 + f / 90;
      const l = r * (1.1 + 0.12 * Math.sin(f / 5 + i * 2));
      return <line key={i} x1={cx + Math.cos(a) * r} y1={cy + Math.sin(a) * r} x2={cx + Math.cos(a) * l} y2={cy + Math.sin(a) * l} stroke="#ffb02e" strokeWidth={14} strokeLinecap="round" opacity={0.7} />;
    })}
    <circle cx={cx} cy={cy} r={r} fill="url(#sol)" />
  </svg>
);

// ---------- la columna de papel: capas blancas con una rayita cada `paso` px ----------
const Columna: React.FC<{ x: number; base: number; alto: number; ancho?: number; paso?: number; desliz?: number; brillo?: boolean }> = ({
  x,
  base,
  alto,
  ancho = 120,
  paso = 9,
  desliz = 0,
  brillo = true,
}) => {
  if (alto <= 0.5) return null;
  const n = Math.min(400, Math.ceil(alto / paso));
  const top = base - alto;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={`col${x}`} x1="0" x2="1">
          <stop offset="0%" stopColor={PAPEL_SOMBRA} />
          <stop offset="35%" stopColor={PAPEL} />
          <stop offset="100%" stopColor="#c4c0b0" />
        </linearGradient>
        <clipPath id={`clipcol${x}`}>
          <rect x={x - ancho / 2} y={top} width={ancho} height={alto} />
        </clipPath>
      </defs>
      {brillo && <rect x={x - ancho / 2 - 18} y={top - 10} width={ancho + 36} height={alto + 10} rx={20} fill="rgba(255,255,230,0.12)" />}
      <rect x={x - ancho / 2} y={top} width={ancho} height={alto} fill={`url(#col${x})`} />
      <g clipPath={`url(#clipcol${x})`}>
        {Array.from({ length: n + 1 }, (_, i) => {
          const y = base - ((i * paso + desliz) % (n * paso + paso));
          return <line key={i} x1={x - ancho / 2} x2={x + ancho / 2} y1={y} y2={y} stroke="#a9a493" strokeWidth={1.6} opacity={0.75} />;
        })}
      </g>
      {/* borde superior doblado */}
      <path d={`M ${x - ancho / 2} ${top} Q ${x} ${top - 14} ${x + ancho / 2} ${top}`} fill={PAPEL} stroke="#a9a493" strokeWidth={2} />
    </svg>
  );
};

// ---------- marcador fijo (abajo a la derecha): dobleces y grosor ----------
const Marcador: React.FC<{ f: number; inicio: number; dobleces: number; grosor: string; color?: string }> = ({ f, inicio, dobleces, grosor, color = AMARILLO }) => {
  const s = muelle(f, inicio, 12);
  return (
    <div
      style={{
        position: "absolute",
        right: 34,
        top: 1500,
        width: 470,
        padding: "18px 26px",
        borderRadius: 26,
        background: "rgba(8,10,30,0.78)",
        border: `4px solid ${color}`,
        boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
        fontFamily: SANS,
        color: "#fff",
        transform: `translateX(${(1 - s) * 520}px)`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontSize: 34, opacity: 0.8 }}>DOBLECES</span>
        <span style={{ fontSize: 70, color, fontVariantNumeric: "tabular-nums" }}>{dobleces}</span>
      </div>
      <div style={{ height: 3, background: "rgba(255,255,255,0.2)", margin: "6px 0 10px" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontSize: 34, opacity: 0.8 }}>GROSOR</span>
        <span style={{ fontSize: 46, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{grosor}</span>
      </div>
    </div>
  );
};

// grosor (en mm) de n dobleces, en la unidad que toque
const grosorDe = (n: number) => {
  const mm = 0.1 * Math.pow(2, n);
  if (mm < 10) return `${fmt(mm, 1)} mm`;
  if (mm < 1000) return `${fmt(mm / 10, 1)} cm`;
  if (mm < 1e6) return `${fmt(mm / 1000)} m`;
  if (mm < 1e12) return `${fmt(mm / 1e6)} km`;
  return `${fmt(mm / 1e12)} mill. km`;
};

// etiqueta con línea (para alturas y distancias)
const Etiqueta: React.FC<{ f: number; inicio: number; x: number; y: number; texto: string; color?: string; tam?: number; lado?: "izq" | "der" }> = ({
  f,
  inicio,
  x,
  y,
  texto,
  color = "#fff",
  tam = 40,
  lado = "der",
}) => {
  if (f < inicio) return null;
  const s = muelle(f, inicio, 12);
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        ...(lado === "der" ? { left: x } : { right: W - x }),
        transform: `translateY(-50%) scale(${0.5 + 0.5 * s})`,
        transformOrigin: lado === "der" ? "left center" : "right center",
        opacity: Math.min(1, s * 1.5),
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: tam,
        color,
        whiteSpace: "pre",
        textAlign: lado === "der" ? "left" : "right",
        lineHeight: 1.05,
        padding: "8px 18px",
        borderRadius: 14,
        background: "rgba(8,10,30,0.72)",
        border: `3px solid ${color}`,
      }}
    >
      {texto}
    </div>
  );
};

// ---------- 1 · gancho: de la Tierra a la Luna con un papel ----------
const gancho: Fabrica = ({ en, dur }) => ({ f }) => {
  const t42 = en("42");
  const tve = en("veces");
  const tlu = en("luna");
  const cam = mover(f, 0, dur, { z: 1.12, x: 0, y: 60 }, { z: 1.0, x: 0, y: 0 });
  const n = Math.floor(interpolate(f, [t42, tlu], [0, 42], clamp));
  const k = interpolate(f, [t42, tlu], [0, 1], clamp);
  const alto = 1040 * Math.pow(k, 2.6);
  const llega = tramo(f, tlu - 4, tlu + 6);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Espacio f={f} />
        <Luna cx={800} cy={600} r={110} brillo={llega} />
        <Tierra cx={800} cy={2180} r={520} f={f} />
        <Columna x={800} base={1700} alto={alto} ancho={70} paso={6} />
      </Plano>
      <Cine f={f} vineta={0.55} />
      <Rotulo f={f} inicio={0} texto={"SI DOBLAS\nUN PAPEL"} y={110} tam={92} color="#fff" />
      <Rotulo f={f} inicio={t42} texto="42 VECES" y={340} tam={120} color="#1a1000" fondo={AMARILLO} giro={-3} />
      {f >= t42 && (
        <div style={{ position: "absolute", left: 60, top: 760, fontFamily: SANS, fontWeight: 900, color: "#fff", textShadow: "0 6px 20px #000" }}>
          <div style={{ fontSize: 44, opacity: 0.85 }}>DOBLECES</div>
          <div style={{ fontSize: 170, color: AMARILLO, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{n}</div>
        </div>
      )}
      {f >= tve && <Rotulo f={f} inicio={tlu} texto={"LLEGAS A\nLA LUNA"} y={1080} x={330} tam={78} color="#fff" fondo="rgba(30,40,120,0.85)" giro={2} />}
    </AbsoluteFill>
  );
};

// ---------- 2 · un folio mide 0,1 mm ----------
const grosor: Fabrica = ({ en, dur }) => ({ f }) => {
  const tfo = en("folio");
  const tde = en("decima");
  const tmi = en("milimetro");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: -20, y: -20 });
  const entra = muelle(f, tfo - 4, 13);
  const lupa = muelle(f, tde - 2, 11);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Mesa f={f} />
        {/* el folio, en perspectiva */}
        <div
          style={{
            position: "absolute",
            left: 230,
            top: 640,
            width: 560,
            height: 760,
            background: PAPEL,
            borderRadius: 6,
            boxShadow: "0 30px 60px rgba(40,20,0,0.5)",
            transform: `translateY(${(1 - entra) * 900}px) rotate(${-8 + 4 * entra}deg)`,
          }}
        >
          {Array.from({ length: 14 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: 60, right: 60 + (i % 4) * 40, top: 90 + i * 44, height: 8, borderRadius: 4, background: "#e4e1d6" }} />
          ))}
          <div style={{ position: "absolute", right: 30, bottom: 20, fontFamily: SANS, fontSize: 48, color: "#c9c5b6" }}>A4</div>
        </div>
      </Plano>
      {/* lupa sobre el canto */}
      {f >= tde - 2 && (
        <div style={{ position: "absolute", left: 560, top: 980, transform: `scale(${lupa})`, transformOrigin: "200px 200px" }}>
          <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: "#3a2410", border: "22px solid #222", boxShadow: "0 20px 50px rgba(0,0,0,0.6)", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: -40, right: -40, top: 160, height: 40, background: PAPEL, boxShadow: "0 0 30px rgba(255,255,230,0.6)" }} />
            {/* flechas de cota */}
            <svg width={400} height={400} style={{ position: "absolute", left: -22, top: -22 }}>
              <line x1={260} y1={70} x2={260} y2={182} stroke={AMARILLO} strokeWidth={8} />
              <line x1={260} y1={240} x2={260} y2={330} stroke={AMARILLO} strokeWidth={8} />
              <path d="M 240 160 L 260 182 L 280 160" stroke={AMARILLO} strokeWidth={8} fill="none" />
              <path d="M 240 262 L 260 240 L 280 262" stroke={AMARILLO} strokeWidth={8} fill="none" />
            </svg>
          </div>
          <div style={{ position: "absolute", left: 330, top: 360, width: 60, height: 200, background: "#222", borderRadius: 20, transform: "rotate(-40deg)", transformOrigin: "top center" }} />
        </div>
      )}
      <Cine f={f} vineta={0.5} />
      <Rotulo f={f} inicio={tfo} texto="1 FOLIO" y={460} tam={100} color="#222" fondo="#fff" giro={-2} />
      <Rotulo f={f} inicio={tmi} texto="0,1 mm" y={800} x={760} tam={110} color="#1a1000" fondo={AMARILLO} giro={3} />
    </AbsoluteFill>
  );
};

// ---------- 3 · cada doblez duplica el grosor: 1 → 2 → 4 → 8 → 16 ----------
const duplica: Fabrica = ({ en, dur }) => ({ f }) => {
  const marcas = [en("cada"), en("doblas"), en("grosor"), en("duplica")];
  const k = marcas.filter((m) => f >= m).length; // dobleces hechos
  const ult = k > 0 ? marcas[k - 1] : 0;
  const capas = Math.pow(2, k);
  const pliegue = k > 0 ? muelle(f, ult, 12) : 1;
  const ancho = 760 / Math.pow(1.35, k);
  const grueso = 18;
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: 30 });
  const base = 1260;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Mesa f={f} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <ellipse cx={540} cy={base + 14} rx={ancho / 2 + 60} ry={24} fill="rgba(40,20,0,0.35)" />
          {Array.from({ length: capas }, (_, i) => {
            // las capas de arriba (las recién dobladas) bajan girando
            const nuevas = i >= capas / 2 && k > 0;
            const y = base - (i + 1) * grueso;
            const caida = nuevas ? (1 - pliegue) * (capas / 2) * grueso * 2 : 0;
            return (
              <rect
                key={i}
                x={540 - ancho / 2}
                y={y - caida}
                width={ancho}
                height={grueso - 2}
                rx={4}
                fill={i % 2 ? PAPEL : "#f0eee4"}
                stroke="#b9b4a2"
                strokeWidth={1.5}
                transform={nuevas ? `rotate(${(1 - pliegue) * -25} ${540 + ancho / 2} ${y})` : undefined}
              />
            );
          })}
        </svg>
      </Plano>
      {/* cadena 1 → 2 → 4 → 8 → 16 */}
      <div style={{ position: "absolute", top: 1330, left: 0, width: W, display: "flex", justifyContent: "center", gap: 14, fontFamily: SANS, fontWeight: 900 }}>
        {[1, 2, 4, 8, 16].map((v, i) => {
          const visible = i === 0 || f >= marcas[i - 1];
          const s = i === 0 ? 1 : muelle(f, marcas[i - 1], 10);
          return (
            <div
              key={v}
              style={{
                opacity: visible ? 1 : 0.18,
                transform: `scale(${visible ? 0.7 + 0.3 * s : 0.8})`,
                fontSize: 64,
                minWidth: 120,
                textAlign: "center",
                padding: "6px 10px",
                borderRadius: 18,
                color: i === k ? "#1a1000" : "#fff",
                background: i === k ? AMARILLO : "rgba(20,10,0,0.55)",
              }}
            >
              {v}
            </div>
          );
        })}
      </div>
      {k > 0 && <Sello f={f} inicio={ult} x={800} y={880} texto="×2" color={ROJO} tam={170} giro={-8} />}
      <Cine f={f} vineta={0.5} />
      <Rotulo f={f} inicio={marcas[1]} texto="CAPAS" y={1460} x={760} tam={54} color="#fff" />
      <Rotulo f={f} inicio={marcas[3]} texto="SE DUPLICA" y={470} tam={104} color="#1a1000" fondo={AMARILLO} giro={-2} />
    </AbsoluteFill>
  );
};

// ---------- 4 · 10 dobleces = 10 cm ----------
const diez: Fabrica = ({ en, dur }) => ({ f }) => {
  const t10 = en("10");
  const tdo = en("dobleces");
  const tce = en("centimetros");
  const cam = mover(f, 0, dur, { z: 1.06, x: 0, y: 40 }, { z: 1.0, x: 0, y: 0 });
  const k = interpolate(f, [t10, tce], [0, 1], clamp);
  const n = Math.floor(10 * k);
  const pxCm = 66;
  const base = 1340;
  const alto = pxCm * 10 * Math.pow(2, 10 * k - 10);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Mesa f={f} />
        {/* regla */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <rect x={700} y={base - pxCm * 10.6} width={120} height={pxCm * 10.6 + 30} rx={10} fill="#ffe28a" stroke="#c9a530" strokeWidth={4} />
          {Array.from({ length: 101 }, (_, i) => (
            <line key={i} x1={700} x2={700 + (i % 10 === 0 ? 60 : i % 5 === 0 ? 40 : 22)} y1={base - (i * pxCm) / 10} y2={base - (i * pxCm) / 10} stroke="#3a2a00" strokeWidth={i % 10 === 0 ? 4 : 2} />
          ))}
          {Array.from({ length: 11 }, (_, i) => (
            <text key={i} x={790} y={base - i * pxCm + 12} fontFamily={SANS} fontWeight={900} fontSize={30} fill="#3a2a00" textAnchor="middle">
              {i}
            </text>
          ))}
        </svg>
        <Columna x={560} base={base} alto={alto} ancho={180} paso={5} brillo={false} />
      </Plano>
      <Cine f={f} vineta={0.5} />
      <Rotulo f={f} inicio={t10} texto="10 DOBLECES" y={460} tam={92} color="#fff" fondo="rgba(20,10,0,0.7)" giro={-2} />
      <Etiqueta f={f} inicio={tdo} x={340} y={1000} texto={`${fmt(Math.pow(2, n))}\nCAPAS`} lado="izq" color="#fff" tam={52} />
      <Rotulo f={f} inicio={tce} texto="= 10 cm" y={590} x={760} tam={96} color="#1a1000" fondo={AMARILLO} giro={3} />
    </AbsoluteFill>
  );
};

// ---------- 5 · 23 dobleces: más alto que el rascacielos más alto ----------
const Ciudad: React.FC<{ f: number }> = ({ f }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {/* edificios del fondo */}
    {Array.from({ length: 14 }, (_, i) => {
      const h = 160 + random(`cb${i}`) * 260;
      const x = i * 82 - 20;
      return <rect key={`b${i}`} x={x} y={1500 - h} width={76} height={h + 420} fill="#2a2350" />;
    })}
    {Array.from({ length: 10 }, (_, i) => {
      const h = 240 + random(`cf${i}`) * 330;
      const x = i * 115 - 30;
      return (
        <g key={`f${i}`}>
          <rect x={x} y={1560 - h} width={100} height={h + 400} fill="#16123a" />
          {Array.from({ length: Math.floor(h / 50) }, (_, j) =>
            [0, 1, 2].map((c) => (
              <rect key={`${j}-${c}`} x={x + 14 + c * 28} y={1580 - h + j * 50} width={16} height={22} fill={random(`w${i}${j}${c}`) > 0.45 ? "#ffd98a" : "#2e2860"} opacity={0.8 + 0.2 * Math.sin(f / 9 + i + j)} />
            )),
          )}
        </g>
      );
    })}
    {/* el rascacielos más alto (828 m), escalonado con aguja */}
    <g transform="translate(0 90)">
      <path d="M 820 1600 L 820 1060 L 845 1060 L 845 860 L 865 860 L 865 720 L 880 720 L 880 640 L 888 640 L 888 1600 Z" fill="#9ab4d8" />
      <path d="M 888 1600 L 888 640 L 896 640 L 896 720 L 911 720 L 911 860 L 931 860 L 931 1060 L 956 1060 L 956 1600 Z" fill="#6c86b0" />
      <line x1={888} y1={640} x2={888} y2={540} stroke="#cfe0ff" strokeWidth={6} />
      <circle cx={888} cy={540} r={7} fill={ROJO} opacity={0.5 + 0.5 * Math.sin(f / 4)} />
    </g>
    <rect x={0} y={1590} width={W} height={400} fill="#0d0b25" />
  </svg>
);

const torre: Fabrica = ({ en, dur }) => ({ f }) => {
  const t23 = en("23");
  const tal = en("alto");
  const tra = en("rascacielos");
  const tmu = en("alto", 2);
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: -30, y: 40 });
  const k = interpolate(f, [t23, tmu], [0, 1], clamp);
  const base = 1595;
  const metros = 838.9 * Math.pow(2, 23 * k - 23);
  const alto = (metros / 838.9) * (base - 610);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <AbsoluteFill style={{ background: "linear-gradient(#1b1650 0%, #6a3a8a 45%, #f08a5d 75%, #ffc27a 100%)" }} />
        <Estrellas f={f} n={40} op={0.5} semilla="ciudad" />
        <Ciudad f={f} />
        <Columna x={690} base={base} alto={alto} ancho={90} paso={7} />
      </Plano>
      <Cine f={f} vineta={0.5} />
      <Rotulo f={f} inicio={t23} texto="23 DOBLECES" y={450} tam={92} color="#fff" fondo="rgba(20,10,50,0.75)" giro={-2} />
      <Etiqueta f={f} inicio={tra} x={1000} y={860} texto={"828 m\nRASCACIELOS"} lado="izq" color={AZUL} tam={38} />
      <Etiqueta f={f} inicio={tal} x={620} y={base - alto + 50} texto={`${fmt(metros)} m`} lado="izq" color={AMARILLO} tam={58} />
      {f >= tmu && <Sello f={f} inicio={tmu} x={540} y={1180} texto="¡MÁS ALTO!" color={VERDE} tam={80} giro={-6} />}
    </AbsoluteFill>
  );
};

// ---------- 6 · 30 dobleces: atraviesa la atmósfera ----------
const espacio: Fabrica = ({ en, dur }) => ({ f }) => {
  const t30 = en("30");
  const tat = en("atmosfera");
  const tes = en("espacio");
  const sube = interpolate(f, [0, dur], [0, 1], clamp);
  const km = interpolate(f, [t30, tes], [0.84, 107], { ...clamp, easing: (x) => x * x });
  // la línea de Kármán baja hasta su sitio cuando se nombra el espacio
  const yKarman = interpolate(f, [tat, tes + 4], [-100, 820], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `linear-gradient(${["#04040d", "#0b1240", "#2a6fd0", "#8fd0ff"].map((c, i) => `${c} ${i * 33 - sube * 70}%`).join(", ")})` }} />
      <Estrellas f={f} op={interpolate(sube, [0.3, 0.8], [0, 1], clamp)} deriva={3} semilla="esp" />
      {/* nubes y un avión que caen (estamos subiendo) */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 7 }, (_, i) => {
          const y = ((random(`ny${i}`) * 1400 + f * 22) % 2400) - 300;
          const x = random(`nx${i}`) * 900;
          return (
            <g key={i} opacity={interpolate(sube, [0, 0.6], [0.9, 0], clamp)}>
              <ellipse cx={x} cy={y} rx={150} ry={46} fill="#fff" />
              <ellipse cx={x + 80} cy={y - 30} rx={90} ry={50} fill="#fff" />
              <ellipse cx={x - 70} cy={y - 18} rx={70} ry={38} fill="#fff" />
            </g>
          );
        })}
        <g transform={`translate(${200 + f * 4} ${interpolate(f, [0, dur], [700, 1900])})`} opacity={interpolate(sube, [0, 0.5], [1, 0], clamp)}>
          <path d="M 0 0 L 120 -10 L 140 0 L 120 10 Z" fill="#eee" />
          <path d="M 50 0 L 30 -50 L 50 -50 L 80 0 Z M 50 0 L 30 50 L 50 50 L 80 0 Z" fill="#ccc" />
        </g>
        {f >= tat && (
          <g>
            <line x1={0} x2={W} y1={yKarman} y2={yKarman} stroke={AMARILLO} strokeWidth={6} strokeDasharray="30 18" />
          </g>
        )}
      </svg>
      <Columna x={540} base={1950} alto={1950 - 640} ancho={110} paso={10} desliz={f * 26} />
      <Cine f={f} vineta={0.45} />
      <Rotulo f={f} inicio={t30} texto="30 DOBLECES" y={450} tam={92} color="#fff" fondo="rgba(10,20,70,0.75)" giro={-2} />
      {f >= tes && <Etiqueta f={f} inicio={tes} x={1040} y={yKarman + 60} texto={"100 km\nESPACIO"} lado="izq" color={AMARILLO} tam={40} />}
      <Etiqueta f={f} inicio={t30} x={60} y={1000} texto={`${fmt(km, km < 10 ? 1 : 0)} km`} lado="der" color="#fff" tam={64} />
      <Marcador f={f} inicio={t30} dobleces={Math.round(interpolate(f, [t30, tes], [23, 30], clamp))} grosor={`${fmt(km, km < 10 ? 1 : 0)} km`} />
    </AbsoluteFill>
  );
};

// ---------- 7 · 42 dobleces: más allá de la Luna ----------
const luna: Fabrica = ({ en, dur }) => ({ f }) => {
  const t42 = en("42");
  const tsu = en("supera");
  const tlu = en("luna");
  const tkm = en("kilometros");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 30 }, { z: 1.0, x: 0, y: 0 });
  const k = interpolate(f, [t42, tlu + 6], [0, 1], { ...clamp, easing: (x) => Math.pow(x, 2.2) });
  const base = 1560;
  const yLuna = 640;
  const alto = k * (base - yLuna + 130);
  const km = interpolate(f, [t42, tkm], [107, 439805], { ...clamp, easing: (x) => Math.pow(x, 3) });
  const n = Math.round(interpolate(f, [t42, tlu], [30, 42], clamp));
  const pasa = f > tlu;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Espacio f={f} />
        <Tierra cx={760} cy={2000} r={470} f={f} />
        {/* la Luna detrás de la columna hasta que esta la supera */}
        <Luna cx={760} cy={yLuna} r={115} brillo={pasa ? 1 : 0} />
        <Columna x={760} base={base} alto={alto} ancho={64} paso={6} />
      </Plano>
      <Cine f={f} vineta={0.55} />
      <Rotulo f={f} inicio={t42} texto="42 DOBLECES" y={450} tam={92} color="#1a1000" fondo={AMARILLO} giro={-2} />
      <Etiqueta f={f} inicio={tsu} x={600} y={yLuna} texto={"LUNA\n384.400 km"} lado="izq" color="#fff" tam={44} />
      {f >= tlu && (
        <div style={{ position: "absolute", left: 90, top: 860, fontFamily: SANS, fontWeight: 900, color: "#fff", textShadow: "0 6px 20px #000", transform: `scale(${muelle(f, tlu, 11)})`, transformOrigin: "left center" }}>
          <div style={{ fontSize: 40, opacity: 0.8 }}>GROSOR</div>
          <div style={{ fontSize: 96, color: AMARILLO, fontVariantNumeric: "tabular-nums" }}>{fmt(km)}</div>
          <div style={{ fontSize: 56 }}>km</div>
        </div>
      )}
      <Marcador f={f} inicio={0} dobleces={n} grosor={grosorDe(n)} />
    </AbsoluteFill>
  );
};

// ---------- 8 · 51 dobleces: más allá del Sol ----------
const sol: Fabrica = ({ en, dur }) => ({ f }) => {
  const t51 = en("51");
  const tll = en("llegaria");
  const tso = en("sol");
  const cam = mover(f, 0, dur, { z: 1.05, x: 40, y: 0 }, { z: 1.0, x: -20, y: 0 });
  const k = interpolate(f, [t51, tso + 4], [0, 1], { ...clamp, easing: (x) => Math.pow(x, 2) });
  const x0 = 150;
  const largo = k * (W + 60 - x0);
  const n = Math.round(interpolate(f, [t51 - 6, tso], [42, 51], clamp));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Espacio f={f} />
        <Sol cx={1180} cy={1020} r={380} f={f} />
        <Tierra cx={x0} cy={1020} r={34} f={f} />
        <Luna cx={x0 + 60} cy={970} r={9} />
        {/* la tira de papel tumbada */}
        {largo > 1 && (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <rect x={x0 + 34} y={1000} width={largo} height={40} fill={PAPEL} stroke="#a9a493" strokeWidth={2} />
            {Array.from({ length: Math.floor(largo / 9) }, (_, i) => (
              <line key={i} x1={x0 + 34 + i * 9} x2={x0 + 34 + i * 9} y1={1000} y2={1040} stroke="#b9b4a2" strokeWidth={1.2} />
            ))}
          </svg>
        )}
      </Plano>
      <Cine f={f} vineta={0.5} />
      <Rotulo f={f} inicio={t51} texto="51 DOBLECES" y={450} tam={92} color="#fff" fondo="rgba(120,40,0,0.8)" giro={-2} />
      <Etiqueta f={f} inicio={t51} x={x0 - 20} y={1110} texto="TIERRA" lado="der" color={AZUL} tam={36} />
      <Etiqueta f={f} inicio={tll} x={1040} y={700} texto={"SOL\n150 mill. km"} lado="izq" color={AMARILLO} tam={44} />
      {f >= tso && <Sello f={f} inicio={tso} x={480} y={1250} texto="225 MILL. KM" color={ROJO} tam={64} giro={-5} />}
      <Marcador f={f} inicio={0} dobleces={n} grosor={grosorDe(n)} color={ROJO} />
    </AbsoluteFill>
  );
};

// ---------- 9 · crecimiento exponencial: un céntimo duplicado 30 días ----------
const centimo: Fabrica = ({ en, dur }) => ({ f }) => {
  const tex = en("exponencial");
  const tce = en("centimo");
  const tdu = en("duplica");
  const tdi = en("dias");
  const tmi = en("millones");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.06, x: 0, y: -20 });
  const dia = interpolate(f, [tdu, tmi], [1, 30], { ...clamp, easing: (x) => Math.pow(x, 0.8) });
  const euros = 0.01 * Math.pow(2, dia - 1);
  // gráfica
  const gx = 140;
  const gy = 1340;
  const gw = 820;
  const gh = 620;
  const max = 0.01 * Math.pow(2, 29);
  const pts = Array.from({ length: 120 }, (_, i) => {
    const d = 1 + (29 * i) / 119;
    if (d > dia) return null;
    return `${gx + ((d - 1) / 29) * gw},${gy - (0.01 * Math.pow(2, d - 1) / max) * gh}`;
  }).filter(Boolean);
  const moneda = muelle(f, tce, 9);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #1f5a3c 0%, #0e2d1f 60%, #061510 100%)" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* rejilla */}
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`h${i}`} x1={gx} x2={gx + gw} y1={gy - (i * gh) / 6} y2={gy - (i * gh) / 6} stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`v${i}`} y1={gy} y2={gy - gh} x1={gx + (i * gw) / 6} x2={gx + (i * gw) / 6} stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
          ))}
          <line x1={gx} y1={gy} x2={gx + gw} y2={gy} stroke="#fff" strokeWidth={5} />
          <line x1={gx} y1={gy} x2={gx} y2={gy - gh - 20} stroke="#fff" strokeWidth={5} />
          {pts.length > 1 && <polyline points={pts.join(" ")} fill="none" stroke={VERDE} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />}
          {pts.length > 0 && (
            <circle cx={Number(pts[pts.length - 1]!.split(",")[0])} cy={Number(pts[pts.length - 1]!.split(",")[1])} r={20} fill={AMARILLO} stroke="#fff" strokeWidth={5} />
          )}
          <text x={gx + gw} y={gy + 56} textAnchor="end" fontFamily={SANS} fontWeight={900} fontSize={36} fill="#fff" opacity={0.8}>
            DÍA 30
          </text>
          <text x={gx + 6} y={gy + 56} fontFamily={SANS} fontWeight={900} fontSize={36} fill="#fff" opacity={0.8}>
            DÍA 1
          </text>
        </svg>
      </Plano>
      {/* la moneda de un céntimo */}
      {f >= tce && (
        <div
          style={{
            position: "absolute",
            left: 170,
            top: 760,
            width: 170,
            height: 170,
            borderRadius: "50%",
            background: "radial-gradient(circle at 35% 30%, #ffd9a8, #c8742e 60%, #8a4a17)",
            border: "8px solid #a85f22",
            boxShadow: "0 14px 30px rgba(0,0,0,0.5)",
            transform: `scale(${moneda}) rotateY(${(1 - moneda) * 180}deg)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 52,
            color: "#5a2a08",
          }}
        >
          1 c
        </div>
      )}
      {f >= tdu && (
        <div style={{ position: "absolute", right: 70, top: 760, textAlign: "right", fontFamily: SANS, fontWeight: 900, color: "#fff", textShadow: "0 6px 20px #000" }}>
          <div style={{ fontSize: 44, opacity: 0.85 }}>DÍA {Math.floor(dia)}</div>
          <div style={{ fontSize: dia > 25 ? 78 : 92, color: f >= tmi ? AMARILLO : "#fff", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{fmt(euros, euros < 100 ? 2 : 0)} €</div>
        </div>
      )}
      <Cine f={f} vineta={0.5} />
      <Rotulo f={f} inicio={tex} texto="EXPONENCIAL" y={450} tam={100} color="#062a14" fondo={VERDE} giro={-2} />
      {f >= tdi && <Etiqueta f={f} inicio={tdi} x={980} y={1450} texto="×2 CADA DÍA" lado="izq" color={VERDE} tam={42} />}
      {f >= tmi && <Sello f={f} inicio={tmi} x={600} y={1110} texto="+5 MILLONES" color={AMARILLO} tam={74} giro={-6} />}
    </AbsoluteFill>
  );
};

// ---------- 10 · en la vida real: récord de 12 dobleces con 1,2 km de papel ----------
const record: Fabrica = ({ en, dur }) => ({ f }) => {
  const tre = en("real");
  const trc = en("record");
  const t12 = en("12");
  const tpa = en("papel");
  const tkm = en("kilometro");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.12, x: 0, y: 60 });
  const tira = tramo(f, tpa - 4, tkm + 6);
  const horizonte = 980;
  // la tira se aleja hasta el horizonte
  const lejos = horizonte + (1920 - horizonte) * (1 - tira);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <AbsoluteFill style={{ background: `linear-gradient(#5fb8ff 0%, #bfe6ff ${(horizonte / H) * 100}%, #6fbf5a ${(horizonte / H) * 100}%, #3f8f3a 100%)` }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* nubes */}
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${((i * 420 + f * 1.5) % 1400) - 200} ${560 + i * 110})`} opacity={0.9}>
              <ellipse cx={0} cy={0} rx={120} ry={36} fill="#fff" />
              <ellipse cx={60} cy={-24} rx={70} ry={40} fill="#fff" />
            </g>
          ))}
          {/* tira de papel en perspectiva */}
          {tira > 0 && <path d={`M 420 1920 L 660 1920 L ${545 + 6} ${lejos} L ${535 - 6} ${lejos} Z`} fill={PAPEL} stroke="#cfcab8" strokeWidth={3} />}
          {tira > 0 &&
            Array.from({ length: 12 }, (_, i) => {
              const t = Math.pow(i / 12, 1.8);
              const y = 1920 - (1920 - lejos) * t;
              const w = 120 * (1 - t) + 6;
              return <line key={i} x1={540 - w} x2={540 + w} y1={y} y2={y} stroke="#d8d3c2" strokeWidth={3} />;
            })}
        </svg>
        {/* el taco doblado 12 veces */}
        {f >= t12 && (
          <div style={{ position: "absolute", left: 640, top: 1180, transform: `scale(${muelle(f, t12, 10)})`, transformOrigin: "bottom center" }}>
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} style={{ width: 168 + i * 12, height: 18, marginLeft: (11 - i) * 6, background: i % 2 ? PAPEL : "#ecebe2", border: "2px solid #b9b4a2", borderRadius: 6 }} />
            ))}
          </div>
        )}
      </Plano>
      <Cine f={f} vineta={0.4} />
      <Rotulo f={f} inicio={0} texto={"¿Y EN LA\nVIDA REAL?"} y={450} tam={88} color="#fff" fondo="rgba(20,40,80,0.8)" giro={-2} />
      {f >= trc && <Sello f={f} inicio={t12} x={790} y={1070} texto="RÉCORD: 12" color={ROJO} tam={76} giro={-7} />}
      {f >= tre && f < trc && <Rotulo f={f} inicio={tre} texto="?" y={760} tam={220} color={AMARILLO} />}
      <Etiqueta f={f} inicio={tkm} x={500} y={1330} texto={"1,2 km\nDE PAPEL"} lado="izq" color="#fff" tam={50} />
    </AbsoluteFill>
  );
};

// ---------- 11 · final: ¿cuántas veces consigues tú? comenta tu número ----------
const final: Fabrica = ({ en, dur }) => ({ f }) => {
  const tcu = en("cuantas");
  const ttu = en("tu");
  const tpr = en("pruebalo");
  const tco = en("comenta");
  const tnu = en("numero");
  const tsi = en("sigueme");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.06, x: 0, y: -20 });
  // un folio que se dobla una y otra vez
  const pliegues = Math.min(4, Math.floor(Math.max(0, f - tpr) / 9));
  const ancho = 420 / Math.pow(1.35, pliegues);
  const alto = 560 / Math.pow(1.35, pliegues);
  const numeros = ["6", "7", "8", "9"];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #ffe680 0%, #ffc93a 55%, #f0a020 100%)" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.18 }}>
          {Array.from({ length: 24 }, (_, i) => (
            <text key={i} x={random(`fx${i}`) * W} y={random(`fy${i}`) * H} fontFamily={SANS} fontWeight={900} fontSize={60 + random(`fs${i}`) * 60} fill="#7a4a00" transform={`rotate(${random(`fr${i}`) * 40 - 20})`}>
              {["×2", "2ⁿ", "42", "∞"][i % 4]}
            </text>
          ))}
        </svg>
        <div
          style={{
            position: "absolute",
            left: 540 - ancho / 2,
            top: 1000 - alto / 2,
            width: ancho,
            height: alto,
            background: PAPEL,
            border: "3px solid #cfcab8",
            borderRadius: 8,
            boxShadow: `0 ${10 + pliegues * 4}px 30px rgba(90,50,0,0.4)`,
            transform: `rotate(${Math.sin(f / 10) * 3}deg)`,
          }}
        />
      </Plano>
      <Rotulo f={f} inicio={tcu} texto={"¿CUÁNTAS VECES\nPUEDES TÚ?"} y={450} tam={80} color="#fff" fondo="#1a1a2e" giro={-2} />
      {numeros.map((num, i) => {
        const ini = ttu + i * 5;
        if (f < ini) return null;
        const s = muelle(f, ini, 9);
        const pos = [
          [180, 820],
          [880, 860],
          [170, 1180],
          [900, 1220],
        ][i];
        return (
          <div
            key={num}
            style={{
              position: "absolute",
              left: pos[0] - 70,
              top: pos[1] - 70 + Math.sin(f / 8 + i) * 12,
              width: 140,
              height: 140,
              borderRadius: "50%",
              background: "#fff",
              border: "6px solid #1a1a2e",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 80,
              color: "#1a1a2e",
              transform: `scale(${s})`,
            }}
          >
            {num}
          </div>
        );
      })}
      {/* caja de comentario */}
      {f >= tco && (
        <div
          style={{
            position: "absolute",
            left: 520,
            top: 1370,
            width: 520,
            padding: "22px 28px",
            borderRadius: 30,
            background: "#fff",
            boxShadow: "0 16px 40px rgba(90,50,0,0.4)",
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 44,
            color: "#1a1a2e",
            transform: `scale(${muelle(f, tco, 10)})`,
            transformOrigin: "left center",
          }}
        >
          COMENTA TU <span style={{ color: ROJO }}>NÚMERO</span>
          {f >= tnu && <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0.2 }}> |</span>}
        </div>
      )}
      {f >= tsi && (
        <div
          style={{
            position: "absolute",
            left: 580,
            top: 1580,
            padding: "18px 50px",
            borderRadius: 60,
            background: ROJO,
            color: "#fff",
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 56,
            boxShadow: "0 14px 34px rgba(120,0,0,0.45)",
            transform: `scale(${muelle(f, tsi, 8) * (1 + 0.04 * Math.sin(f / 4))})`,
          }}
        >
          SÍGUEME
        </div>
      )}
    </AbsoluteFill>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => {
  const fabricas: Record<Ilustracion, Fabrica> = { gancho, grosor, duplica, diez, torre, espacio, luna, sol, centimo, record, final };
  return Object.fromEntries(Object.entries(fabricas).map(([k, fab]) => [k, (fab as Fabrica)(esc[k as Ilustracion])])) as Record<Ilustracion, Dibujo>;
};
