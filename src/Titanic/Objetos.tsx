import React, { useId } from "react";
import { interpolate, spring } from "remotion";
import { LonLat } from "../comun/Globo";
import { CamaraT } from "../comun/Tierra";
import { SANS, SERIF } from "../comun/PiezasNapoleon";
import { clamp, enRuta } from "../MarcoPolo/Piezas";

// Objetos dibujados (SVG) del vídeo del Titanic: el barco de perfil (se parte y se hunde), el Carpathia, el iceberg,
// el vigía en la cofa, el reloj, el termómetro, los botes y las personas.

const limpio = (s: string) => s.replace(/[^a-zA-Z0-9]/g, "");
const ent = (a: number, b: number, t: number) => interpolate(t, [a, b], [0, 1], clamp);

// ---------- ventana (viñeta con borde) para las escenas de perfil ----------
export const Panel: React.FC<{ f: number; inicio: number; y: number; alto: number; children: React.ReactNode; x?: number; ancho?: number }> = ({
  f,
  inicio,
  y,
  alto,
  children,
  x = 60,
  ancho = 960,
}) => {
  if (f < inicio) return null;
  const s = spring({ frame: f - inicio, fps: 30, config: { damping: 14 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: ancho,
        height: alto,
        borderRadius: 30,
        overflow: "hidden",
        border: "4px solid rgba(255,255,255,0.88)",
        boxShadow: "0 18px 40px rgba(0,0,0,0.6)",
        transform: `scale(${0.82 + 0.18 * s})`,
        opacity: Math.min(1, s * 1.4),
      }}
    >
      <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`}>
        {children}
      </svg>
    </div>
  );
};

// cielo nocturno sin luna (la noche del 14 de abril de 1912) y mar en calma; el agua se pinta encima
// (con <Agua>) para que lo que queda bajo la superficie se vea sumergido
const ESTRELLAS = Array.from({ length: 60 }, (_, i) => [(i * 157.3) % 960, ((i * 71.9) % 1) * 0 + ((i * 53.7) % 300), 0.6 + ((i * 37) % 10) / 10] as const);
export const Noche: React.FC<{ ancho?: number; alto: number; horizonte: number; f: number }> = ({ ancho = 960, alto, horizonte, f }) => {
  const id = limpio(useId());
  return (
    <>
      <defs>
        <linearGradient id={`c${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#050a1c" />
          <stop offset="1" stopColor="#1b2f55" />
        </linearGradient>
      </defs>
      <rect width={ancho} height={alto} fill={`url(#c${id})`} />
      {ESTRELLAS.filter(([, y]) => y < horizonte - 10).map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r * 1.4} fill="#fff" opacity={0.45 + 0.4 * Math.abs(Math.sin(f / 9 + i))} />
      ))}
    </>
  );
};

export const Agua: React.FC<{ ancho?: number; alto: number; horizonte: number; f: number; opacidad?: number }> = ({ ancho = 960, alto, horizonte, f, opacidad = 0.72 }) => {
  const id = limpio(useId());
  const olas = Array.from({ length: 13 }, (_, i) => i * 80 - ((f * 1.2) % 80));
  return (
    <>
      <defs>
        <linearGradient id={`a${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#123c63" />
          <stop offset="1" stopColor="#020b16" />
        </linearGradient>
      </defs>
      <rect y={horizonte} width={ancho} height={alto - horizonte} fill={`url(#a${id})`} opacity={opacidad} />
      <line x1={0} x2={ancho} y1={horizonte} y2={horizonte} stroke="rgba(170,210,255,0.55)" strokeWidth={2} />
      {olas.map((x, i) => (
        <path key={i} d={`M ${x} ${horizonte + 18 + (i % 3) * 22} q 20 -7 40 0`} stroke="rgba(170,210,255,0.28)" strokeWidth={3} fill="none" />
      ))}
    </>
  );
};

// ---------- el Titanic de perfil: 600 de largo, línea de flotación en y=0, proa a la derecha ----------
const CHIMENEAS = [100, 30, -40, -110]; // de proa a popa (la cuarta era falsa: ventilación)

const Humo: React.FC<{ x: number; f: number; fuerza?: number }> = ({ x, f, fuerza = 1 }) => (
  <>
    {Array.from({ length: 6 }, (_, j) => {
      const fase = ((f * 0.9 + j * 10 + x) % 60) / 60;
      return (
        <circle key={j} cx={x - 18 - fase * 140} cy={-158 - fase * 70} r={(10 + fase * 26) * fuerza} fill="#3a3f47" opacity={0.55 * (1 - fase) * fuerza} />
      );
    })}
  </>
);

const Casco: React.FC<{ f: number; humo: boolean; luces: boolean }> = ({ f, humo, luces }) => (
  <>
    {/* mástiles y cables */}
    <line x1={-258} y1={-44} x2={-250} y2={-200} stroke="#2a2a2a" strokeWidth={5} />
    <line x1={236} y1={-46} x2={226} y2={-210} stroke="#2a2a2a" strokeWidth={5} />
    <line x1={-250} y1={-196} x2={226} y2={-206} stroke="#2a2a2a" strokeWidth={1.6} />
    <line x1={226} y1={-206} x2={300} y2={-50} stroke="#2a2a2a" strokeWidth={1.6} />
    <line x1={-250} y1={-196} x2={-296} y2={-44} stroke="#2a2a2a" strokeWidth={1.6} />
    {/* cofa del vigía */}
    <rect x={219} y={-160} width={16} height={12} rx={3} fill="#2a2a2a" />
    {humo && CHIMENEAS.slice(0, 3).map((x) => <Humo key={x} x={x} f={f} />)}
    {/* chimeneas color ante con la punta negra, inclinadas hacia popa */}
    {CHIMENEAS.map((x) => (
      <g key={x}>
        <path d={`M ${x - 15} -82 L ${x + 15} -82 L ${x + 3} -152 L ${x - 27} -152 Z`} fill="#e3a24c" stroke="#3b2a12" strokeWidth={2.5} />
        <path d={`M ${x - 24.5} -138 L ${x + 5.5} -138 L ${x + 3} -152 L ${x - 27} -152 Z`} fill="#141414" />
      </g>
    ))}
    {/* superestructura blanca */}
    <rect x={-218} y={-66} width={430} height={22} fill="#f4f1ea" stroke="#6b6b6b" strokeWidth={1.5} />
    <rect x={-184} y={-84} width={338} height={18} fill="#f4f1ea" stroke="#6b6b6b" strokeWidth={1.5} />
    <rect x={154} y={-92} width={26} height={26} fill="#f4f1ea" stroke="#6b6b6b" strokeWidth={1.5} />
    {Array.from({ length: 26 }, (_, i) => (
      <rect key={i} x={-210 + i * 16} y={-60} width={9} height={7} fill={luces ? "#ffd66b" : "#39424e"} />
    ))}
    {/* botes salvavidas en la cubierta */}
    {[-170, -140, -110, 60, 90, 120].map((x) => (
      <path key={x} d={`M ${x} -92 q 11 7 22 0 Z`} fill="#fff" stroke="#6b6b6b" strokeWidth={1.5} />
    ))}
    {/* casco: negro arriba, rojo bajo la línea de flotación */}
    <path d="M -296 -44 L 300 -50 L 291 0 L -283 0 Q -300 -14 -296 -44 Z" fill="#121212" />
    <path d="M -283 0 L 291 0 L 282 26 L -258 26 Q -278 16 -283 0 Z" fill="#8f1d1d" />
    <path d="M -296 -41 L 299 -47" stroke="#d8b25a" strokeWidth={2} />
    {Array.from({ length: 34 }, (_, i) => (
      <circle key={i} cx={-262 + i * 16} cy={-22} r={2.6} fill={luces ? "#ffd66b" : "#5c6670"} />
    ))}
  </>
);

// hundir: 0 = navega; 0..0.4 se inclina de proa; 0.4..0.55 se parte entre la 3.ª y la 4.ª chimenea; 0.55..1 se hunde
export const Titanic: React.FC<{ x: number; y: number; f: number; escala?: number; mira?: number; hundir?: number; humo?: boolean; luces?: boolean; vaiven?: boolean }> = ({
  x,
  y,
  f,
  escala = 1,
  mira = 1,
  hundir = 0,
  humo = true,
  luces = false,
  vaiven = true,
}) => {
  const id = limpio(useId());
  const bob = vaiven ? Math.sin(f / 7) * 2 : 0;
  const a = ent(0, 0.4, hundir);
  const b = ent(0.4, 0.58, hundir);
  const c = ent(0.55, 1, hundir);
  const humoVivo = humo && hundir < 0.3;
  const base = `translate(${x} ${y + bob}) scale(${escala * mira} ${escala})`;
  if (hundir <= 0) {
    return (
      <g transform={base}>
        <Casco f={f} humo={humoVivo} luces={luces} />
      </g>
    );
  }
  const CORTE = -72;
  const giro = 13 * a;
  const hundeA = 34 * a;
  // proa: sigue inclinándose y baja; popa: gira sobre el corte hasta ponerse casi vertical
  const proa = `translate(0 ${hundeA + 260 * b + 700 * c}) rotate(${giro + 32 * b + 20 * c})`;
  const popa = `translate(0 ${hundeA + 30 * b + 640 * c}) rotate(${giro}) translate(${CORTE} 0) rotate(${-82 * b} ) translate(${-CORTE} 0)`;
  const partido = b > 0;
  return (
    <g transform={base}>
      <defs>
        <clipPath id={`pr${id}`}>
          <rect x={CORTE} y={-400} width={500} height={600} />
        </clipPath>
        <clipPath id={`po${id}`}>
          <rect x={-500} y={-400} width={500 + CORTE} height={600} />
        </clipPath>
      </defs>
      {!partido ? (
        <g transform={`translate(0 ${hundeA}) rotate(${giro})`}>
          <Casco f={f} humo={humoVivo} luces={luces && hundir < 0.35} />
        </g>
      ) : (
        <>
          <g transform={proa}>
            <g clipPath={`url(#pr${id})`}>
              <Casco f={f} humo={false} luces={false} />
            </g>
          </g>
          <g transform={popa}>
            <g clipPath={`url(#po${id})`}>
              <Casco f={f} humo={false} luces={false} />
            </g>
          </g>
        </>
      )}
    </g>
  );
};

// ---------- el Carpathia (Cunard): una chimenea roja con la punta negra y cuatro mástiles ----------
export const Carpathia: React.FC<{ x: number; y: number; f: number; escala?: number; mira?: number }> = ({ x, y, f, escala = 1, mira = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(f / 7) * 2}) scale(${escala * mira} ${escala})`}>
    {[-160, -60, 60, 150].map((mx) => (
      <line key={mx} x1={mx} y1={-40} x2={mx - 4} y2={-170} stroke="#2a2a2a" strokeWidth={5} />
    ))}
    <Humo x={14} f={f} />
    <path d="M -2 -70 L 30 -70 L 22 -150 L -12 -150 Z" fill="#d2451f" stroke="#3b1a0a" strokeWidth={2.5} />
    <path d="M -10.5 -134 L 23.5 -134 L 22 -150 L -12 -150 Z" fill="#141414" />
    <rect x={-120} y={-70} width={220} height={30} fill="#f4f1ea" stroke="#6b6b6b" strokeWidth={1.5} />
    <path d="M -210 -40 L 210 -46 L 200 0 L -198 0 Q -214 -14 -210 -40 Z" fill="#121212" />
    <path d="M -198 0 L 200 0 L 192 22 L -178 22 Z" fill="#8f1d1d" />
  </g>
);

// ---------- en el mapa: el barco pequeño siguiendo la ruta, mirando hacia donde va ----------
export const BarcoMapa: React.FC<{ cam: CamaraT; ruta: LonLat[]; t: number; f: number; tipo?: "titanic" | "carpathia"; escala?: number; giro?: number }> = ({
  cam,
  ruta,
  t,
  f,
  tipo = "titanic",
  escala = 0.17,
  giro = 0,
}) => {
  const p = enRuta(cam, ruta, Math.max(0.0001, t));
  if (!p) return null;
  const mira = Math.abs(p.ang) > 90 ? -1 : 1;
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${giro})`} style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.7))" }}>
      <ellipse cx={0} cy={4} rx={60 * escala * 6} ry={9} fill="rgba(255,255,255,0.18)" />
      {tipo === "titanic" ? <Titanic x={0} y={0} f={f} escala={escala} mira={mira} /> : <Carpathia x={0} y={0} f={f} escala={escala * 1.15} mira={mira} />}
    </g>
  );
};

// ---------- iceberg ----------
export const Iceberg: React.FC<{ x: number; y: number; escala?: number; sumergido?: boolean }> = ({ x, y, escala = 1, sumergido = true }) => {
  const id = limpio(useId());
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <defs>
        <linearGradient id={`i${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#a9d6f0" />
        </linearGradient>
      </defs>
      {sumergido && <path d="M -150 0 L -190 90 L -120 200 L 40 240 L 170 170 L 210 60 L 150 0 Z" fill="rgba(120,190,230,0.28)" />}
      <path d="M -120 0 L -96 -60 L -60 -84 L -40 -150 L -6 -120 L 20 -176 L 52 -110 L 90 -96 L 120 -40 L 140 0 Z" fill={`url(#i${id})`} stroke="#e6f6ff" strokeWidth={3} />
      <path d="M 20 -176 L 52 -110 L 90 -96 L 120 -40 L 140 0 L 60 0 L 40 -80 Z" fill="rgba(70,120,160,0.35)" />
    </g>
  );
};

// icebergs pequeños sobre el mapa (vista desde arriba)
export const IcebergMapa: React.FC<{ x: number; y: number; s: number; tam?: number }> = ({ x, y, s, tam = 1 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * tam})`} style={{ filter: "drop-shadow(0 0 8px rgba(190,230,255,0.9))" }}>
      <path d="M -14 -4 L -6 -13 L 8 -11 L 15 -1 L 9 10 L -7 11 Z" fill="#f2fbff" stroke="#8cc7ec" strokeWidth={2} />
      <path d="M 8 -11 L 15 -1 L 9 10 L 2 0 Z" fill="#b5dcf3" />
    </g>
  );

// ---------- el vigía (Frederick Fleet) en la cofa, señalando ----------
export const Vigia: React.FC<{ x: number; y: number; f: number; senala: number; escala?: number }> = ({ x, y, f, senala, escala = 1 }) => {
  const brazo = interpolate(f, [senala, senala + 6], [70, -8], clamp);
  const susto = f >= senala ? Math.sin(f * 1.3) * 1.5 : 0;
  return (
    <g transform={`translate(${x + susto} ${y}) scale(${escala})`}>
      {/* mástil */}
      <rect x={-8} y={60} width={16} height={400} fill="#3b2a1a" />
      {/* cuerpo (abrigo y gorra) */}
      <path d="M -34 60 Q -36 0 0 -6 Q 36 0 34 60 Z" fill="#1f2a44" stroke="#0c1222" strokeWidth={3} />
      {[12, 30, 48].map((b) => (
        <circle key={b} cx={0} cy={b} r={3} fill="#d8b25a" />
      ))}
      <circle cx={0} cy={-32} r={26} fill="#f1c9a5" stroke="#6b4a32" strokeWidth={3} />
      <path d="M -28 -40 Q 0 -70 28 -40 L 34 -36 L -28 -36 Z" fill="#1f2a44" />
      <rect x={-30} y={-40} width={62} height={7} rx={3} fill="#0c1222" />
      <circle cx={9} cy={-30} r={3.5} fill="#1a1a1a" />
      <path d={f >= senala ? "M 4 -16 q 6 8 12 0" : "M 4 -16 q 6 3 12 0"} stroke="#6b3a2a" strokeWidth={3} fill={f >= senala ? "#5a1f1f" : "none"} />
      {/* brazo que señala hacia delante */}
      <g transform={`translate(20 4) rotate(${brazo})`}>
        <rect x={0} y={-8} width={70} height={16} rx={8} fill="#1f2a44" />
        <circle cx={74} cy={0} r={10} fill="#f1c9a5" />
        <rect x={78} y={-3} width={18} height={6} rx={3} fill="#f1c9a5" />
      </g>
      {/* la cofa: barril de madera */}
      <path d="M -60 40 L 60 40 L 52 110 L -52 110 Z" fill="#7a4a24" stroke="#3b2210" strokeWidth={4} />
      {[58, 76, 94].map((yy) => (
        <line key={yy} x1={-56} x2={56} y1={yy} y2={yy} stroke="#3b2210" strokeWidth={3} />
      ))}
      {/* campana */}
      <g transform={`translate(-78 24) rotate(${f >= senala ? Math.sin(f * 0.9) * 25 : 0})`}>
        <line x1={0} y1={-24} x2={0} y2={-6} stroke="#3b2a1a" strokeWidth={3} />
        <path d="M -14 14 Q -14 -8 0 -8 Q 14 -8 14 14 Z" fill="#e0b04a" stroke="#7a5a1a" strokeWidth={2.5} />
      </g>
    </g>
  );
};

// bocadillo de cómic
export const Bocadillo: React.FC<{ x: number; y: number; texto: string; f: number; inicio: number; tam?: number; ancho: number; cola?: "izq" | "der" }> = ({
  x,
  y,
  texto,
  f,
  inicio,
  tam = 34,
  ancho,
  cola = "izq",
}) => {
  if (f < inicio) return null;
  const s = spring({ frame: f - inicio, fps: 30, config: { damping: 9 } });
  const lineas = texto.split("\n");
  const alto = lineas.length * tam * 1.15 + tam * 0.9;
  const cx = cola === "izq" ? -ancho / 2 + 40 : ancho / 2 - 40;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M ${cx - 18} ${alto / 2 - 4} L ${cx + (cola === "izq" ? -46 : 46)} ${alto / 2 + 44} L ${cx + 22} ${alto / 2 - 4} Z`} fill="#fff" stroke="#111" strokeWidth={4} />
      <rect x={-ancho / 2} y={-alto / 2} width={ancho} height={alto} rx={26} fill="#fff" stroke="#111" strokeWidth={4} />
      <rect x={cx - 16} y={alto / 2 - 8} width={34} height={10} fill="#fff" />
      {lineas.map((l, i) => (
        <text key={i} x={0} y={-alto / 2 + tam * 1.05 + i * tam * 1.15} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={tam} fill="#111">
          {l}
        </text>
      ))}
    </g>
  );
};

// ---------- reloj de agujas con la hora en dígitos ----------
export const Reloj: React.FC<{ x: number; y: number; f: number; inicio: number; h: number; m: number; r?: number; texto?: string }> = ({ x, y, f, inicio, h, m, r = 92, texto }) => {
  if (f < inicio) return null;
  const s = spring({ frame: f - inicio, fps: 30, config: { damping: 11 } });
  const t = interpolate(f, [inicio, inicio + 22], [0, 1], { ...clamp });
  const minutos = (h * 60 + m) * t + (1 - t) * (h * 60 + m - 90);
  const aM = ((minutos % 60) / 60) * 360;
  const aH = (((minutos / 60) % 12) / 12) * 360;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.6))" }}>
      <circle r={r} fill="#f7f2e6" stroke="#0d1b2a" strokeWidth={10} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={0} y1={-r + 12} x2={0} y2={-r + (i % 3 === 0 ? 30 : 22)} stroke="#0d1b2a" strokeWidth={i % 3 === 0 ? 6 : 3} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={8} x2={0} y2={-r * 0.5} stroke="#0d1b2a" strokeWidth={9} strokeLinecap="round" transform={`rotate(${aH})`} />
      <line x1={0} y1={10} x2={0} y2={-r * 0.78} stroke="#c62828" strokeWidth={6} strokeLinecap="round" transform={`rotate(${aM})`} />
      <circle r={8} fill="#0d1b2a" />
      <g transform={`translate(0 ${r + 44})`}>
        <rect x={-92} y={-34} width={184} height={58} rx={14} fill="#0d1b2a" stroke="rgba(255,255,255,0.85)" strokeWidth={3} />
        <text x={0} y={10} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={40} fill="#fff">
          {texto ?? `${h}:${String(m).padStart(2, "0")}`}
        </text>
      </g>
    </g>
  );
};

// ---------- termómetro: el mercurio baja hasta -2 °C ----------
export const Termometro: React.FC<{ x: number; y: number; f: number; inicio: number; grados: number }> = ({ x, y, f, inicio, grados }) => {
  if (f < inicio) return null;
  const s = spring({ frame: f - inicio, fps: 30, config: { damping: 12 } });
  const t = interpolate(f, [inicio + 4, inicio + 34], [0, 1], clamp);
  const valor = interpolate(t, [0, 1], [20, grados]);
  const Y = (g: number) => 120 - (g + 10) * 11; // de -10 (y=120) a 25 (y=-265)
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.6))" }}>
      <rect x={-30} y={-290} width={60} height={430} rx={30} fill="#f7f2e6" stroke="#0d1b2a" strokeWidth={8} />
      <circle cx={0} cy={170} r={52} fill="#f7f2e6" stroke="#0d1b2a" strokeWidth={8} />
      <circle cx={0} cy={170} r={38} fill="#1e88e5" />
      <rect x={-13} y={Y(valor)} width={26} height={170 - Y(valor)} fill="#1e88e5" />
      {[20, 10, 0, -10].map((g) => (
        <g key={g}>
          <line x1={30} x2={50} y1={Y(g)} y2={Y(g)} stroke="#fff" strokeWidth={4} />
          <text x={58} y={Y(g) + 12} fontFamily={SANS} fontWeight={900} fontSize={34} fill="#fff" stroke="#000" strokeWidth={5} paintOrder="stroke">
            {g}°
          </text>
        </g>
      ))}
      <line x1={-30} x2={30} y1={Y(0)} y2={Y(0)} stroke="#c62828" strokeWidth={3} strokeDasharray="6 5" />
    </g>
  );
};

// ---------- personas (iconos) ----------
export const Persona: React.FC<{ x: number; y: number; color: string; s?: number }> = ({ x, y, color, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-26} r={10} fill={color} />
    <path d="M -14 16 L -14 -6 Q -14 -14 -6 -14 L 6 -14 Q 14 -14 14 -6 L 14 16 Z" fill={color} />
  </g>
);

// ---------- bote salvavidas de madera (de perfil) ----------
export const Bote: React.FC<{ x: number; y: number; s?: number; lleno?: number; f: number }> = ({ x, y, s = 1, lleno = 0, f }) => (
  <g transform={`translate(${x} ${y + Math.sin(f / 6 + x) * 2}) scale(${s})`}>
    {Array.from({ length: Math.round(lleno * 6) }, (_, i) => (
      <Persona key={i} x={-40 + i * 16} y={-8} color="#f3d2a4" s={0.55} />
    ))}
    <path d="M -62 -6 L 62 -6 Q 52 22 0 24 Q -52 22 -62 -6 Z" fill="#f4f1ea" stroke="#5a3a1a" strokeWidth={4} />
    <path d="M -60 -2 L 60 -2" stroke="#8a5a2b" strokeWidth={5} />
  </g>
);

// texto grande en SVG con contorno
export const TextoSVG: React.FC<{ x: number; y: number; texto: string; tam: number; color?: string; serif?: boolean; anchor?: "start" | "middle" | "end" }> = ({
  x,
  y,
  texto,
  tam,
  color = "#fff",
  serif,
  anchor = "middle",
}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={serif ? SERIF : SANS} fontWeight={900} fontSize={tam} fill={color} stroke="rgba(0,0,0,0.85)" strokeWidth={tam * 0.16} paintOrder="stroke" letterSpacing={1}>
    {texto}
  </text>
);
