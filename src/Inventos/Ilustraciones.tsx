// «5 inventos que nacieron de un error» — planos de cine 2D (como «11 días sin dormir»): laboratorio con matraces que
// burbujean, cámara siempre en movimiento, viñeta y grano. Cada objeto entra en la palabra que lo nombra.
// Zonas: subtítulos arriba (y≈190–430), rótulos debajo (y≈450–660), avatar abajo a la IZQUIERDA (x < 380, y > 1420).
import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Cine, mover, Opcion, Plano, Yo } from "../Desierto/Ilustraciones";
import { Dibujo } from "../comun/tipos";
import { AMARILLO, clamp, H, Marca, muelle, ROJO, Rotulo, SANS, Sello, tramo, VERDE, W } from "../Frio/Piezas";
import type { Escenario, Ilustracion } from "./escenas";

type Fabrica = (e: Escenario) => Dibujo;
const AZUL = "#3d8bff";
const BATA = "#eef2f6";
const CHOCO = "#6b3a1e";

// ---------- fondo: laboratorio con estanterías y matraces que burbujean ----------
const Laboratorio: React.FC<{ f: number; pared?: string; suelo?: string; luz?: number }> = ({ f, pared = "#1d3550", suelo = "#122030", luz = 0.25 }) => (
  <>
    <AbsoluteFill style={{ background: `linear-gradient(${pared} 0%, ${pared} 62%, ${suelo} 62%, #0a121c 100%)` }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {/* azulejos */}
      {Array.from({ length: 12 }, (_, i) => (
        <line key={`v${i}`} x1={i * 100} y1={0} x2={i * 100} y2={1190} stroke="rgba(255,255,255,0.04)" strokeWidth={3} />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 100} x2={W} y2={i * 100} stroke="rgba(255,255,255,0.04)" strokeWidth={3} />
      ))}
      {/* baldas con matraces */}
      {[760, 980].map((y, k) => (
        <g key={y}>
          <rect x={-20} y={y} width={1120} height={22} fill="#3a2a1e" />
          {Array.from({ length: 7 }, (_, i) => {
            const x = 70 + i * 150 + k * 60;
            const c = ["#38e07b", "#ff4fa0", "#3d8bff", "#ffd23f", "#a05aff"][(i + k) % 5];
            const h = 70 + random(`m${i}${k}`) * 60;
            return (
              <g key={i}>
                <path d={`M ${x - 14} ${y - h} L ${x - 14} ${y - h * 0.55} L ${x - 44} ${y} L ${x + 44} ${y} L ${x + 14} ${y - h * 0.55} L ${x + 14} ${y - h} Z`} fill="rgba(200,230,255,0.18)" stroke="rgba(220,240,255,0.5)" strokeWidth={4} />
                <path d={`M ${x - 30} ${y - h * 0.3} L ${x - 44} ${y} L ${x + 44} ${y} L ${x + 30} ${y - h * 0.3} Z`} fill={c} opacity={0.75} />
                {[0, 1, 2].map((b) => {
                  const t = ((f + b * 13 + i * 7) % 40) / 40;
                  return <circle key={b} cx={x + Math.sin(b * 2 + i) * 12} cy={y - h * 0.3 - t * h * 0.7} r={4 + b} fill="#fff" opacity={(1 - t) * 0.7} />;
                })}
              </g>
            );
          })}
        </g>
      ))}
      {/* lámpara */}
      <ellipse cx={540} cy={0} rx={600} ry={420} fill="#fff6d0" opacity={luz * 0.25} />
    </svg>
  </>
);

// mesa de trabajo
const Mesa: React.FC<{ y?: number }> = ({ y = 1330 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <rect x={-20} y={y} width={1120} height={40} rx={8} fill="#8a5a36" />
    <rect x={-20} y={y + 40} width={1120} height={16} fill="#5a3a22" />
    <rect x={80} y={y + 56} width={30} height={600} fill="#4a2e1a" />
    <rect x={970} y={y + 56} width={30} height={600} fill="#4a2e1a" />
  </svg>
);

// año grande que entra girando (estilo documental)
const Ano: React.FC<{ f: number; inicio: number; texto: string; x?: number; y?: number }> = ({ f, inicio, texto, x = 540, y = 470 }) => {
  if (f < inicio) return null;
  const s = muelle(f, inicio, 10);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,0) scale(${0.5 + 0.5 * s}) rotate(${(1 - s) * -8}deg)`, opacity: Math.min(1, s * 1.6), fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 900, fontSize: 120, color: AMARILLO, letterSpacing: 6, textShadow: "0 8px 0 #7a4a00, 0 14px 30px rgba(0,0,0,0.7)" }}>
      {texto}
    </div>
  );
};

// ---------- objetos ----------
const Microondas: React.FC<{ x: number; y: number; esc?: number; f: number; encendido?: boolean }> = ({ x, y, esc = 1, f, encendido = true }) => (
  <g transform={`translate(${x} ${y}) scale(${esc})`}>
    <rect x={-200} y={-130} width={400} height={260} rx={26} fill="#dfe6ee" stroke="#1a2230" strokeWidth={8} />
    <rect x={-170} y={-100} width={250} height={200} rx={14} fill={encendido ? "#ffcf6a" : "#2a3442"} stroke="#1a2230" strokeWidth={6} />
    {encendido && <rect x={-170} y={-100} width={250} height={200} rx={14} fill="#fff" opacity={0.15 + 0.1 * Math.sin(f / 3)} />}
    {encendido && <ellipse cx={-45} cy={60} rx={80} ry={14} fill="#c08a30" transform={`rotate(${0})`} />}
    <rect x={105} y={-95} width={70} height={36} rx={6} fill="#10202c" />
    <text x={140} y={-68} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={26} fill={VERDE}>
      {encendido ? `0:${String(59 - (Math.floor(f / 30) % 60)).padStart(2, "0")}` : "0:00"}
    </text>
    {[-20, 30, 80].map((cy) => (
      <circle key={cy} cx={140} cy={cy} r={16} fill="#9aa8b8" stroke="#1a2230" strokeWidth={4} />
    ))}
  </g>
);

const Palomita: React.FC<{ x: number; y: number; r: number; giro?: number }> = ({ x, y, r, giro = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    {[
      [0, 0],
      [r * 0.7, -r * 0.3],
      [-r * 0.6, -r * 0.4],
      [0, -r * 0.8],
      [r * 0.3, r * 0.5],
    ].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={r * 0.62} fill="#fff8e6" stroke="#d9b870" strokeWidth={3} />
    ))}
    <circle cx={r * 0.1} cy={r * 0.1} r={r * 0.25} fill="#f2c25a" />
  </g>
);

const Chocolatina: React.FC<{ x: number; y: number; derrite: number; f: number; giro?: number }> = ({ x, y, derrite, f, giro = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <rect x={-70} y={-110} width={140} height={220} rx={10} fill="#c8102e" stroke="#1a0a0a" strokeWidth={6} />
    <text x={0} y={10} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={34} fill="#fff" transform="rotate(-90)">
      CHOCO
    </text>
    {/* chocolate que gotea por abajo */}
    <path d={`M -70 100 Q -70 ${110 + derrite * 60} -40 ${110 + derrite * 90} Q -20 ${120 + derrite * 40} 0 ${110 + derrite * 130} Q 25 ${115 + derrite * 50} 45 ${110 + derrite * 80} Q 70 ${105 + derrite * 30} 70 100 Z`} fill={CHOCO} />
    {derrite > 0.3 && <circle cx={0} cy={140 + derrite * 130 + ((f * 4) % 120)} r={10} fill={CHOCO} opacity={0.9} />}
  </g>
);

// placa de Petri vista desde arriba
const Petri: React.FC<{ x: number; y: number; r: number; f: number; moho: number; limpio: number; semilla?: string }> = ({ x, y, r, f, moho, limpio, semilla = "p" }) => (
  <g>
    <circle cx={x} cy={y} r={r + 18} fill="rgba(210,235,255,0.25)" stroke="rgba(230,245,255,0.8)" strokeWidth={8} />
    <circle cx={x} cy={y} r={r} fill="#f3e2a0" />
    {/* colonias de bacterias */}
    {Array.from({ length: 70 }, (_, i) => {
      const a = random(`${semilla}a${i}`) * Math.PI * 2;
      const d = Math.sqrt(random(`${semilla}d${i}`)) * r * 0.92;
      const bx = x + Math.cos(a) * d;
      const by = y + Math.sin(a) * d;
      const dm = Math.hypot(bx - (x - r * 0.25), by - (y - r * 0.2));
      const muere = limpio > 0 && dm < r * (0.25 + 0.55 * limpio);
      return <circle key={i} cx={bx} cy={by} r={(7 + random(`${semilla}r${i}`) * 9) * (muere ? Math.max(0, 1 - limpio * 1.6) : 1)} fill="#e8b64a" stroke="#b07a1a" strokeWidth={2} />;
    })}
    {/* moho */}
    {moho > 0 && (
      <g>
        {limpio > 0 && <circle cx={x - r * 0.25} cy={y - r * 0.2} r={r * (0.25 + 0.55 * limpio)} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="12 10" opacity={0.7} />}
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2 + f / 120;
          return <circle key={i} cx={x - r * 0.25 + Math.cos(a) * r * 0.13 * moho} cy={y - r * 0.2 + Math.sin(a) * r * 0.13 * moho} r={r * 0.11 * moho} fill="#3f8f5a" />;
        })}
        <circle cx={x - r * 0.25} cy={y - r * 0.2} r={r * 0.14 * moho} fill="#5fb878" />
        <circle cx={x - r * 0.25} cy={y - r * 0.2} r={r * 0.06 * moho} fill="#e8f5d0" />
      </g>
    )}
  </g>
);

const Posit: React.FC<{ x: number; y: number; tam?: number; color?: string; giro?: number; texto?: string }> = ({ x, y, tam = 160, color = "#ffe45c", giro = 0, texto }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <rect x={-tam / 2 + 6} y={-tam / 2 + 10} width={tam} height={tam} fill="rgba(0,0,0,0.3)" />
    <rect x={-tam / 2} y={-tam / 2} width={tam} height={tam} fill={color} />
    <rect x={-tam / 2} y={-tam / 2} width={tam} height={tam * 0.18} fill="rgba(0,0,0,0.08)" />
    {texto && (
      <text x={0} y={tam * 0.1} textAnchor="middle" fontFamily="'Comic Sans MS', 'Marker Felt', cursive" fontWeight={700} fontSize={tam * 0.2} fill="#333">
        {texto}
      </text>
    )}
  </g>
);

// ---------- 1 · gancho: los cinco inventos alrededor del título ----------
const gancho: Fabrica = ({ en, dur }) => ({ f }) => {
  const terr = en("error.");
  const tul = en("último");
  const tmi = en("millones");
  const cam = mover(f, 0, dur, { z: 1.08, x: 0, y: 0 }, { z: 1.0, x: 0, y: -20 });
  const iconos: [number, number, string][] = [
    [230, 1060, "🍿"],
    [850, 1060, "🍬"],
    [200, 1330, "🎨"],
    [880, 1330, "📒"],
    [540, 1420, "🧫"],
  ];
  const foco = f >= tul;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Laboratorio f={f} />
      </Plano>
      <AbsoluteFill style={{ background: "rgba(5,10,25,0.45)" }} />
      <Rotulo f={f} inicio={0} texto={"5 INVENTOS"} y={250} tam={130} color="#fff" />
      <Rotulo f={f} inicio={6} texto={"QUE NACIERON"} y={400} tam={84} color="#fff" />
      <Rotulo f={f} inicio={terr - 6} texto="DE UN ERROR" y={520} tam={110} color="#fff" fondo={ROJO} giro={-3} />
      {iconos.map(([x, y, ico], i) => {
        const ini = 10 + i * 7;
        if (f < ini) return null;
        const s = muelle(f, ini, 9);
        const ultimo = i === 4;
        const apaga = foco && !ultimo ? 0.3 : 1;
        const grande = foco && ultimo ? 1.5 : 1;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin(f / 12 + i) * 10, transform: `translate(-50%,-50%) scale(${s * grande})`, opacity: apaga, fontSize: 150, filter: foco && ultimo ? "drop-shadow(0 0 30px #7fffa0)" : "drop-shadow(0 10px 20px rgba(0,0,0,0.6))" }}>
            {ico}
          </div>
        );
      })}
      <Rotulo f={f} inicio={tmi} texto="SALVÓ MILLONES DE VIDAS" y={1560} x={600} tam={50} fondo={VERDE} color="#062010" giro={2} />
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 2 · 1945: Percy Spencer, el radar y la chocolatina derretida ----------
const radar: Fabrica = ({ en, dur }) => ({ f }) => {
  const tano = en("1945,");
  const tpe = en("Percy");
  const tra = en("radares");
  const tch = en("chocolatina");
  const tde = en("derretido.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.12, x: -40, y: -40 });
  const derrite = tramo(f, tch, tde + 20);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Laboratorio f={f} pared="#24323e" suelo="#141c24" />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* magnetrón / radar */}
          <g transform="translate(270 1150)">
            <rect x={-150} y={-60} width={300} height={260} rx={20} fill="#56606c" stroke="#1a2026" strokeWidth={8} />
            <rect x={-120} y={-30} width={240} height={60} rx={8} fill="#2a3036" />
            {[-80, -40, 0, 40, 80].map((x) => (
              <rect key={x} x={x - 8} y={50} width={16} height={120} rx={4} fill="#c0763a" />
            ))}
            <path d="M -40 -60 L -40 -260 L 40 -260 L 40 -60" fill="#6a7480" stroke="#1a2026" strokeWidth={8} />
            <path d="M -170 -300 Q 0 -180 170 -300" fill="none" stroke="#9aa6b2" strokeWidth={22} strokeLinecap="round" />
            <circle cx={0} cy={-6} r={14} fill={f > tra ? ROJO : "#600"} />
          </g>
          {/* ondas que salen del radar */}
          {f > tra &&
            Array.from({ length: 6 }, (_, i) => {
              const t = ((f - tra + i * 8) % 48) / 48;
              return <path key={i} d={`M ${420 + t * 380} ${980 - t * 120} Q ${470 + t * 420} ${1150} ${420 + t * 380} ${1320 + t * 120}`} fill="none" stroke="#7ad8ff" strokeWidth={8 - t * 6} opacity={1 - t} />;
            })}
        </svg>
        <Yo f={f} x={760} y={1700} escala={0.9} acciones={[[0, "reposo"], [tde, "sorpresa"]]} cara={f > tde ? "sorpresa" : "serio"} sudadera={BATA} mirar="izquierda" sombra={false} />
        {f > tch && (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <Chocolatina x={830} y={1290} derrite={derrite} f={f} giro={8} />
          </svg>
        )}
      </Plano>
      <Cine f={f} vineta={0.65} tinte="rgba(255,170,60,0.12)" />
      <Ano f={f} inicio={tano} texto="1945" />
      <Rotulo f={f} inicio={tpe} texto="PERCY SPENCER" y={620} tam={60} fondo="#fff" color="#111" giro={-2} />
      {f > tch && (
        <div style={{ position: "absolute", left: 660, top: 1030, transform: `scale(${muelle(f, tch, 9)})`, fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#fff", background: CHOCO, padding: "8px 24px", borderRadius: 18 }}>
          {f > tde ? "¡DERRETIDA!" : "CHOCOLATINA"}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 3 · maíz → palomitas → microondas ----------
const palomitas: Fabrica = ({ en, dur }) => ({ f }) => {
  const tma = en("maíz");
  const tpa = en("palomitas.");
  const tmi = en("microondas.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: -30 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Laboratorio f={f} pared="#3a2a40" suelo="#1c1420" />
        <Mesa y={1360} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {f >= tma && (
            <g transform={`translate(620 1300) scale(${muelle(f, tma, 10)})`}>
              <path d="M -170 -60 L 170 -60 L 130 60 L -130 60 Z" fill="#d84a3a" stroke="#1a0a0a" strokeWidth={7} />
              {[-120, -60, 0, 60, 120].map((x) => (
                <rect key={x} x={x - 14} y={-60} width={28} height={120} fill="#fff" opacity={0.85} />
              ))}
              {/* granos de maíz */}
              {f < tpa &&
                Array.from({ length: 14 }, (_, i) => (
                  <ellipse key={i} cx={-140 + i * 20} cy={-66 + Math.sin(i) * 6 + (f > tma + 10 ? Math.sin(f * 1.3 + i) * 3 : 0)} rx={11} ry={14} fill="#f2c040" stroke="#a87810" strokeWidth={2} />
                ))}
            </g>
          )}
          {/* palomitas saltando */}
          {f >= tpa &&
            Array.from({ length: 26 }, (_, i) => {
              const ini = tpa + i * 1.5;
              if (f < ini) return null;
              const t = (f - ini) / 30;
              const vx = (random(`px${i}`) - 0.5) * 500;
              const vy = -700 - random(`py${i}`) * 500;
              const px = 620 + vx * t;
              const py = 1240 + vy * t + 900 * t * t;
              return <Palomita key={i} x={px} y={Math.min(py, 1330)} r={22 + random(`pr${i}`) * 10} giro={f * 6 + i * 40} />;
            })}
          {f >= tmi && <Microondas x={620} y={900} esc={muelle(f, tmi, 10) * 1.05} f={f} />}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tma} texto="MAÍZ" y={480} x={300} tam={70} fondo={AMARILLO} color="#1a1000" giro={-4} />
      <Rotulo f={f} inicio={tpa} texto="¡PALOMITAS!" y={480} x={700} tam={70} fondo="#fff" color="#111" giro={3} />
      <Rotulo f={f} inicio={tmi} texto="EL MICROONDAS" y={1500} x={620} tam={76} color="#fff" fondo={AZUL} />
    </AbsoluteFill>
  );
};

// ---------- 4 · 1879: el químico que no se lavó las manos ----------
const sacarina: Fabrica = ({ en, dur }) => ({ f }) => {
  const tano = en("1879,");
  const tma = en("manos");
  const tpa = en("pan");
  const tdu = en("dulcísimo.");
  const tsa = en("sacarina.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 30, y: -40 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <AbsoluteFill style={{ background: "linear-gradient(#4a3020 0%, #6a4428 60%, #2a1a10 61%, #1a1008 100%)" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* cuadro y vela del siglo XIX */}
          <rect x={120} y={700} width={260} height={200} fill="#2a1a10" stroke="#c09040" strokeWidth={14} />
          <path d="M 150 870 L 230 770 L 290 830 L 350 760 L 350 870 Z" fill="#5a7040" />
          <rect x={790} y={990} width={40} height={180} fill="#f4ead0" />
          <path d={`M 810 ${975 + Math.sin(f / 3) * 4} q -16 -30 0 -60 q 16 30 0 60 Z`} fill="#ffb030" />
          <ellipse cx={810} cy={950} rx={130} ry={130} fill="#ffcf6a" opacity={0.12 + 0.03 * Math.sin(f / 4)} />
        </svg>
        <Mesa y={1300} />
        <Yo f={f} x={640} y={1700} escala={0.9} acciones={[[0, "reposo"], [tpa, "telefono"], [tdu, "celebrar"]]} cara={f > tdu ? "euforico" : f > tma ? "picaro" : "serio"} sudadera="#3a3a5a" sombra={false} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* pan sobre la mesa */}
          <g transform="translate(860 1290)">
            <ellipse cx={0} cy={0} rx={110} ry={44} fill="#d89a50" stroke="#5a3010" strokeWidth={6} />
            {[-50, 0, 50].map((x) => (
              <path key={x} d={`M ${x - 18} -28 q 18 -14 36 0`} stroke="#8a5020" strokeWidth={6} fill="none" />
            ))}
          </g>
        </svg>
        {/* manos sucias: restos químicos que brillan */}
        {f > tma &&
          [0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + f / 20;
            return <div key={i} style={{ position: "absolute", left: 690 + Math.cos(a) * 70, top: 1250 + Math.sin(a) * 50, width: 18, height: 18, borderRadius: 9, background: VERDE, opacity: 0.8, boxShadow: `0 0 14px ${VERDE}` }} />;
          })}
        {/* cristales dulces */}
        {f > tdu &&
          Array.from({ length: 16 }, (_, i) => {
            const t = ((f - tdu + i * 5) % 50) / 50;
            return <div key={i} style={{ position: "absolute", left: 540 + (random(`s${i}`) - 0.5) * 600, top: 900 - t * 300, width: 20, height: 20, background: "#fff", transform: `rotate(45deg) scale(${1 - t})`, boxShadow: "0 0 12px #fff" }} />;
          })}
      </Plano>
      <Cine f={f} vineta={0.65} tinte="rgba(255,150,40,0.15)" />
      <Ano f={f} inicio={tano} texto="1879" />
      {f > tma && <Marca f={f} inicio={tma + 4} x={880} y={700} tam={110} tipo="x" />}
      <Rotulo f={f} inicio={tma} texto="SIN LAVARSE LAS MANOS" y={620} tam={50} fondo="#fff" color="#111" giro={-2} />
      <Rotulo f={f} inicio={tdu} texto="¡DULCÍSIMO!" y={1480} x={640} tam={74} color={AMARILLO} />
      <Sello f={f} inicio={tsa} x={640} y={1640} texto="SACARINA" color={VERDE} tam={80} giro={-6} />
    </AbsoluteFill>
  );
};

// ---------- 5 · Play-Doh: de limpiar hollín a juguete ----------
const playdoh: Fabrica = ({ en, dur }) => ({ f }) => {
  const tpl = en("Play-Doh");
  const tho = en("hollín");
  const tde = en("dejó");
  const tju = en("juguete.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: -30 });
  const limpia = tramo(f, tho, tde);
  const juguete = f >= tju;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <AbsoluteFill style={{ background: juguete ? "linear-gradient(#ffd6f0, #c8e8ff)" : "linear-gradient(#e8dcc0, #c8b890)" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* papel pintado con flores */}
          {!juguete &&
            Array.from({ length: 40 }, (_, i) => (
              <circle key={i} cx={(i % 8) * 140 + 60} cy={Math.floor(i / 8) * 260 + 700} r={18} fill="#b89870" opacity={0.6} />
            ))}
          {/* manchas de hollín que se borran por donde pasa la masa */}
          {!juguete &&
            Array.from({ length: 9 }, (_, i) => {
              const x = 300 + (i % 3) * 230;
              const y = 820 + Math.floor(i / 3) * 210;
              const borrada = limpia > (i + 1) / 10;
              return <ellipse key={i} cx={x} cy={y} rx={110} ry={80} fill="#3a3430" opacity={borrada ? 0 : 0.75} />;
            })}
          {/* bola de masa que limpia */}
          {f >= tpl && !juguete && (
            <g transform={`translate(${300 + ((limpia * 9) % 3) * 230} ${820 + Math.floor(Math.min(8.9, limpia * 9) / 3) * 210})`}>
              <ellipse cx={0} cy={0} rx={80} ry={70} fill="#f0e6c8" stroke="#8a7a50" strokeWidth={6} />
              <ellipse cx={-20} cy={-20} rx={20} ry={14} fill="#fff" opacity={0.6} />
            </g>
          )}
          {/* botes de colores */}
          {juguete &&
            [
              [300, "#e8433a"],
              [540, "#ffd23f"],
              [780, "#3d8bff"],
            ].map(([x, c], i) => {
              const s = muelle(f, tju + i * 4, 9);
              return (
                <g key={i} transform={`translate(${x} ${1250 - s * 60 + Math.sin(f / 8 + i) * 8}) scale(${s})`}>
                  <rect x={-90} y={-130} width={180} height={230} rx={20} fill="#ffcf2a" stroke="#1a1a1a" strokeWidth={6} />
                  <ellipse cx={0} cy={-130} rx={90} ry={24} fill={c as string} stroke="#1a1a1a" strokeWidth={6} />
                  <ellipse cx={0} cy={-160} rx={70} ry={40} fill={c as string} />
                  <text x={0} y={0} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={40} fill={c as string} stroke="#fff" strokeWidth={2}>
                    MASA
                  </text>
                </g>
              );
            })}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.5} />
      <Rotulo f={f} inicio={tpl} texto="PLAY-DOH" y={480} tam={96} color="#fff" fondo="#e8433a" giro={-3} />
      {!juguete && <Rotulo f={f} inicio={tho} texto="LIMPIADOR DE HOLLÍN" y={640} tam={52} fondo="#2a2420" color="#fff" />}
      {f > tde && !juguete && <Marca f={f} inicio={tde} x={860} y={1500} tam={120} tipo="x" />}
      {juguete && <Rotulo f={f} inicio={tju} texto="¡JUGUETE!" y={1500} x={640} tam={96} color="#fff" fondo={AZUL} giro={2} />}
    </AbsoluteFill>
  );
};

// ---------- 6 · 1968: el pegamento que apenas pegaba ----------
const pegamento: Fabrica = ({ en, dur }) => ({ f }) => {
  const tano = en("1968,");
  const tsp = en("Spencer");
  const tsu = en("superfuerte");
  const tap = en("apenas");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  const cae = tramo(f, tap + 6, tap + 30);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Laboratorio f={f} pared="#1e3a3a" suelo="#0e1e1e" />
        <Mesa y={1420} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* tubo de pegamento */}
          {f >= tsu && (
            <g transform={`translate(400 1230) rotate(-20) scale(${muelle(f, tsu, 9)})`}>
              <path d="M -60 -170 L 60 -170 L 70 130 L -70 130 Z" fill="#e8e8f0" stroke="#1a1a1a" strokeWidth={7} />
              <rect x={-70} y={120} width={140} height={30} fill="#9aa" stroke="#1a1a1a" strokeWidth={5} />
              <path d="M -24 -170 L -12 -230 L 12 -230 L 24 -170 Z" fill={ROJO} stroke="#1a1a1a" strokeWidth={5} />
              <text x={0} y={-30} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={30} fill={ROJO} transform="rotate(-90 0 -30)">
                SÚPER
              </text>
            </g>
          )}
          {/* dos papeles que se despegan */}
          <g transform={`translate(760 1100)`}>
            <rect x={-110} y={-140} width={220} height={150} fill="#fff" stroke="#888" strokeWidth={4} transform={`rotate(${-4})`} />
            <g transform={`translate(0 ${cae * 260}) rotate(${cae * 35})`}>
              <rect x={-110} y={0} width={220} height={150} fill="#cfe6ff" stroke="#888" strokeWidth={4} />
            </g>
            {f >= tap && cae < 0.2 && <path d="M -90 4 Q 0 14 90 4" stroke="#ffd" strokeWidth={6} fill="none" opacity={0.8} />}
          </g>
        </svg>
        <Yo f={f} x={560} y={1760} escala={0.75} acciones={[[0, "reposo"], [tsu, "senalarArriba"], [tap + 10, "triste"]]} cara={f > tap + 10 ? "triste" : "feliz"} sudadera={BATA} sombra={false} />
      </Plano>
      <Cine f={f} vineta={0.6} />
      <Ano f={f} inicio={tano} texto="1968" />
      <Rotulo f={f} inicio={tsp} texto="SPENCER SILVER" y={620} tam={58} fondo="#fff" color="#111" giro={-2} />
      <Rotulo f={f} inicio={tsu} texto="BUSCABA: SUPERFUERTE" y={760} x={560} tam={46} color={AMARILLO} />
      <Rotulo f={f} inicio={tap} texto="APENAS PEGABA" y={1500} x={700} tam={64} fondo={ROJO} color="#fff" giro={3} />
    </AbsoluteFill>
  );
};

// ---------- 7 · Art Fry, los marcapáginas y los pósits ----------
const posit: Fabrica = ({ en, dur }) => ({ f }) => {
  const tar = en("Art");
  const tma = en("marcapáginas.");
  const tpo = en("pósits.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: -30 });
  const COL = ["#ffe45c", "#ff8fc8", "#7ee0ff", "#9cf28a", "#ffb35c"];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <AbsoluteFill style={{ background: "linear-gradient(#2a3a5a, #1a2236)" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* libro abierto (himnario) */}
          <g transform="translate(600 1180)">
            <path d="M -300 -160 Q -150 -200 0 -150 L 0 170 Q -150 120 -300 160 Z" fill="#f6efdc" stroke="#3a2a1a" strokeWidth={7} />
            <path d="M 300 -160 Q 150 -200 0 -150 L 0 170 Q 150 120 300 160 Z" fill="#fbf5e6" stroke="#3a2a1a" strokeWidth={7} />
            {Array.from({ length: 6 }, (_, i) => (
              <g key={i}>
                <line x1={-260} y1={-110 + i * 42} x2={-40} y2={-100 + i * 42} stroke="#b8a888" strokeWidth={5} />
                <line x1={40} y1={-100 + i * 42} x2={260} y2={-110 + i * 42} stroke="#b8a888" strokeWidth={5} />
              </g>
            ))}
            {/* marcapáginas de papel que se caen */}
            {f < tma + 30 &&
              [-180, -60, 120].map((x, i) => {
                const t = tramo(f, tar + 4 + i * 5, tar + 24 + i * 5);
                return <rect key={x} x={x} y={-260 + t * 520} width={40} height={140} fill="#fff" stroke="#999" strokeWidth={3} transform={`rotate(${t * (i - 1) * 60} ${x + 20} ${-190 + t * 520})`} opacity={1 - tramo(f, tma, tma + 30)} />;
              })}
            {/* pósits que sí se quedan */}
            {f >= tma &&
              [-200, -40, 140].map((x, i) => (
                <g key={x} transform={`translate(0 ${(1 - muelle(f, tma + i * 4, 10)) * -200})`}>
                  <rect x={x} y={-230} width={60} height={90} fill={COL[i]} stroke="rgba(0,0,0,0.2)" strokeWidth={2} />
                </g>
              ))}
          </g>
          {/* lluvia de pósits */}
          {f >= tpo &&
            Array.from({ length: 18 }, (_, i) => {
              const s = muelle(f, tpo + i * 1.5, 10);
              const x = 120 + (i % 6) * 170 + (random(`px${i}`) - 0.5) * 40;
              const y = 700 + Math.floor(i / 6) * 200 + (random(`py${i}`) - 0.5) * 40;
              if (y > 1350 && x < 400) return null;
              return s > 0.01 ? <Posit key={i} x={x} y={y} tam={140 * s} color={COL[i % 5]} giro={(random(`pg${i}`) - 0.5) * 24} /> : null;
            })}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tar} texto="ART FRY · 1974" y={500} tam={62} fondo="#fff" color="#111" giro={-2} />
      {f < tpo && <Rotulo f={f} inicio={tma} texto="MARCAPÁGINAS QUE NO SE CAEN" y={1460} x={600} tam={42} color={AMARILLO} />}
      <Sello f={f} inicio={tpo} x={600} y={1520} texto="PÓSITS" color="#e09a00" tam={110} giro={-5} />
    </AbsoluteFill>
  );
};

// ---------- 8 · 1928: Fleming se va de vacaciones ----------
const fleming: Fabrica = ({ en, dur }) => ({ f }) => {
  const tano = en("1928,");
  const tal = en("Alexander");
  const tva = en("vacaciones");
  const tli = en("limpiar.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 40, y: -30 });
  const sale = tramo(f, tva, tva + 40);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Laboratorio f={f} pared="#2a3a2a" suelo="#141e14" luz={0.15} />
        <Mesa y={1300} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* pila de placas sin limpiar */}
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${780 + (i % 2) * 20} ${1280 - i * 34})`}>
              <ellipse cx={0} cy={0} rx={120} ry={30} fill="rgba(220,240,255,0.35)" stroke="rgba(230,245,255,0.8)" strokeWidth={5} />
              <ellipse cx={0} cy={-4} rx={100} ry={22} fill="#f3e2a0" opacity={0.85} />
            </g>
          ))}
          {/* calendario que pasa de hoja */}
          <g transform="translate(830 820)">
            <rect x={-90} y={-90} width={180} height={190} rx={12} fill="#fff" stroke="#333" strokeWidth={5} />
            <rect x={-90} y={-90} width={180} height={50} rx={12} fill={ROJO} />
            <text x={0} y={-52} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={30} fill="#fff">
              AGOSTO
            </text>
            <text x={0} y={60} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={90} fill="#222">
              {f > tva ? Math.min(31, 1 + Math.floor((f - tva) / 2)) : 1}
            </text>
          </g>
        </svg>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${-sale * 700}px)` }}>
          <Yo f={f} x={520} y={1720} escala={0.85} acciones={[[0, "reposo"], [tva, "andar"]]} cara="feliz" sudadera="#4a5a7a" mirar="izquierda" sombra={false} />
          {f > tva && (
            <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
              <g transform="translate(420 1560)">
                <rect x={-80} y={-60} width={160} height={120} rx={14} fill="#a0522d" stroke="#3a1a0a" strokeWidth={6} />
                <rect x={-30} y={-84} width={60} height={28} rx={8} fill="none" stroke="#3a1a0a" strokeWidth={8} />
              </g>
            </svg>
          )}
        </div>
      </Plano>
      <Cine f={f} vineta={0.65} />
      <Ano f={f} inicio={tano} texto="1928" />
      <Rotulo f={f} inicio={tal} texto="ALEXANDER FLEMING" y={620} tam={56} fondo="#fff" color="#111" giro={-2} />
      <Rotulo f={f} inicio={tva} texto="DE VACACIONES 🏖️" y={760} x={420} tam={50} color={AMARILLO} />
      <Rotulo f={f} inicio={tli} texto="PLACAS SIN LIMPIAR" y={1440} x={780} tam={44} fondo={ROJO} color="#fff" giro={3} />
    </AbsoluteFill>
  );
};

// ---------- 9 · el moho mata a las bacterias: penicilina ----------
const moho: Fabrica = ({ en, dur }) => ({ f }) => {
  const tmo = en("moho");
  const tba = en("bacterias");
  const tpe = en("penicilina,");
  const tan = en("antibiótico.");
  const cam = mover(f, 0, dur, { z: 0.95, x: 0, y: 0 }, { z: 1.1, x: 0, y: 0 });
  const crece = tramo(f, tmo, tmo + 25);
  const limpio = tramo(f, tba, tba + 30);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "radial-gradient(circle at 50% 55%, #1e3a2a, #050a08)" }}>
      <Plano cam={{ ...cam, r: f / 20 }} prof={1}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <Petri x={560} y={1060} r={360} f={f} moho={crece} limpio={limpio} />
        </svg>
      </Plano>
      {/* lupa */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <circle cx={560} cy={1060} r={420} fill="none" stroke="#c0c8d0" strokeWidth={18} opacity={0.8} />
      </svg>
      <Cine f={f} vineta={0.75} />
      <Rotulo f={f} inicio={tmo} texto="MOHO" y={480} x={320} tam={74} fondo="#3f8f5a" color="#fff" giro={-4} />
      <Rotulo f={f} inicio={tba} texto="BACTERIAS: ✗" y={480} x={720} tam={60} fondo="#e8b64a" color="#3a2000" giro={3} />
      <Sello f={f} inicio={tpe} x={560} y={1060} texto="PENICILINA" color={VERDE} tam={92} giro={-8} />
      <Rotulo f={f} inicio={tan} texto="EL 1.er ANTIBIÓTICO" y={1520} x={620} tam={56} color="#fff" />
    </AbsoluteFill>
  );
};

// ---------- 10 · millones de vidas ----------
const vidas: Fabrica = ({ en, dur }) => ({ f }) => {
  const tan = en("antibióticos");
  const tmi = en("millones");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: -20 });
  const llenas = Math.floor(interpolate(f, [tmi - 10, dur - 10], [0, 48], clamp));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(#0e2a3a, #06121c)" }}>
      <Plano cam={cam} prof={1}>
        {/* cápsulas cayendo */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {f > tan &&
            Array.from({ length: 22 }, (_, i) => {
              const t = ((f - tan) * (0.8 + random(`v${i}`) * 0.6) + random(`o${i}`) * 400) % 1300;
              const x = random(`x${i}`) * W;
              return (
                <g key={i} transform={`translate(${x} ${t + 300}) rotate(${f * 3 + i * 30})`} opacity={0.75}>
                  <rect x={-40} y={-16} width={80} height={32} rx={16} fill="#fff" />
                  <rect x={0} y={-16} width={40} height={32} rx={16} fill={ROJO} />
                  <rect x={0} y={-16} width={16} height={32} fill={ROJO} />
                </g>
              );
            })}
        </svg>
      </Plano>
      {/* personitas que se iluminan */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 48 }, (_, i) => {
          const x = 470 + (i % 8) * 72;
          const y = 900 + Math.floor(i / 8) * 110;
          const on = i < llenas;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${on ? 1 + 0.15 * Math.max(0, 1 - (llenas - i) / 4) : 1})`}>
              <circle cx={0} cy={-30} r={16} fill={on ? VERDE : "#2a3a48"} />
              <path d="M -22 20 Q -22 -8 0 -8 Q 22 -8 22 20 Z" fill={on ? VERDE : "#2a3a48"} />
            </g>
          );
        })}
      </svg>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tan} texto="ANTIBIÓTICOS" y={480} tam={80} color="#fff" />
      <Rotulo f={f} inicio={tmi} texto="MILLONES" y={590} tam={130} color={VERDE} />
      <Rotulo f={f} inicio={tmi + 6} texto="DE VIDAS SALVADAS" y={760} tam={52} fondo={VERDE} color="#062010" />
    </AbsoluteFill>
  );
};

// ---------- 11 · final: A microondas o B pósits ----------
const final: Fabrica = ({ en, dur }) => ({ f }) => {
  const ta = en("A:");
  const tb = en("B:");
  const tco = en("Comenta");
  const ts = en("sígueme");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Laboratorio f={f} />
      </Plano>
      <AbsoluteFill style={{ background: "rgba(5,10,25,0.55)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {f > ta && <Microondas x={930} y={930} esc={0.4 * muelle(f, ta, 10)} f={f} />}
        {f > tb && <Posit x={930} y={1100} tam={130 * muelle(f, tb, 10)} giro={6} texto="¡B!" />}
      </svg>
      <Rotulo f={f} inicio={0} texto="¿CUÁL TE HA SORPRENDIDO MÁS?" y={500} tam={50} color="#fff" fondo={ROJO} giro={-2} />
      <Opcion f={f} inicio={ta} letra="A" texto="El microondas" color={ROJO} y={860} marcada={f > tco && Math.floor(f / 12) % 2 === 0} />
      <Opcion f={f} inicio={tb} letra="B" texto="Los pósits" color="#2b6cd9" y={1030} marcada={f > tco && Math.floor(f / 12) % 2 === 1} />
      <Rotulo f={f} inicio={tco} texto="COMENTA A o B" y={1210} x={600} tam={64} color={AMARILLO} />
      {f > ts && (
        <div style={{ position: "absolute", left: 640, top: 1340, transform: `translateX(-50%) scale(${muelle(f, ts, 9)})`, padding: "18px 44px", borderRadius: 60, background: f > ts + 8 ? "#2a3550" : ROJO, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 52, whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.5)" }}>
          {f > ts + 8 ? "SIGUIENDO ✓" : "SEGUIR"}
        </div>
      )}
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

const FABRICAS: Record<Ilustracion, Fabrica> = { gancho, radar, palomitas, sacarina, playdoh, pegamento, posit, fleming, moho, vidas, final };

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> =>
  Object.fromEntries(Object.entries(FABRICAS).map(([k, fab]) => [k, (fab as Fabrica)(esc[k as Ilustracion])])) as Record<Ilustracion, Dibujo>;
