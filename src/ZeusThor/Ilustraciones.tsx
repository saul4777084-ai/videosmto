// «Zeus vs Thor» — mismas piezas que los versus de anime (Nombre, Chip, Encabezado, Titulo, Fogonazo, Rayo…) con dos
// fondos nuevos (Olimpo y Asgard) y los personajes de Personajes.tsx. Cada elemento entra en su palabra.
// Zonas: subtítulos arriba (y≈190–430), rótulos debajo (y≈450–640), avatar abajo a la DERECHA (x > 720, y > 1420).
import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Cam, Cine, mover, Opcion, Plano } from "../Desierto/Ilustraciones";
import { MONTSERRAT } from "../comun/fuentes";
import { Dibujo } from "../comun/tipos";
import { clamp, H, muelle, ROJO, Sello, tramo, VERDE, W } from "../Frio/Piezas";
import { Chip, Encabezado, Fogonazo, Fondo, Motas, Nombre, ORO, Rayo, SUELO, temblor, Titulo } from "../Zenitsu/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";
import { Mjolnir, Thor, Zeus } from "./Personajes";

type Fabrica = (e: Escenario) => Dibujo;
const CELESTE = "#7ad8ff";
const ROJOT = "#ff5a3a";
const VENENO = "#7cff4a";

// ---------- fondos nuevos ----------
const Nubes: React.FC<{ f: number; y: number; color: string; op?: number; vel?: number; semilla?: string }> = ({ f, y, color, op = 0.9, vel = 0.5, semilla = "n" }) => (
  <g opacity={op}>
    {Array.from({ length: 6 }, (_, i) => {
      const x = ((i * 300 + f * vel * (1 + (i % 3) * 0.4) + random(`${semilla}${i}`) * 200) % 1700) - 300;
      const r = 70 + random(`${semilla}r${i}`) * 50;
      return (
        <g key={i}>
          <ellipse cx={x} cy={y + (i % 2) * 60} rx={r * 1.9} ry={r * 0.7} fill={color} />
          <circle cx={x - r * 0.6} cy={y - r * 0.3 + (i % 2) * 60} r={r * 0.6} fill={color} />
          <circle cx={x + r * 0.4} cy={y - r * 0.45 + (i % 2) * 60} r={r * 0.75} fill={color} />
        </g>
      );
    })}
  </g>
);

const Olimpo: React.FC<{ f: number; tormenta?: number }> = ({ f, tormenta = 0 }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(${interpolateHex(tormenta, "#ffd98a", "#2a2a4a")} 0%, ${interpolateHex(tormenta, "#ffeccc", "#4a4a6a")} 45%, ${interpolateHex(tormenta, "#bcd6ff", "#3a3a5a")} 100%)` }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <circle cx={760} cy={520} r={150} fill="#fff8d8" opacity={0.8 * (1 - tormenta)} />
      <circle cx={760} cy={520} r={320} fill="#fff8d8" opacity={0.25 * (1 - tormenta)} />
      <Nubes f={f} y={760} color={tormenta > 0.5 ? "#5a5a7a" : "#fff6ec"} op={0.7} semilla="o1" />
      {/* templo griego en la cima */}
      <g transform="translate(540 1260)">
        <path d="M -460 0 L 460 0 L 400 -60 L -400 -60 Z" fill="#e8e0d0" stroke="#8a7a60" strokeWidth={6} />
        {Array.from({ length: 8 }, (_, i) => {
          const cx = -350 + i * 100;
          return (
            <g key={i}>
              <rect x={cx - 28} y={-430} width={56} height={370} fill="#f4eee2" stroke="#8a7a60" strokeWidth={5} />
              {[-14, 0, 14].map((d) => (
                <line key={d} x1={cx + d} y1={-420} x2={cx + d} y2={-70} stroke="#c8bca4" strokeWidth={3} />
              ))}
              <rect x={cx - 36} y={-450} width={72} height={22} fill="#e8e0d0" stroke="#8a7a60" strokeWidth={4} />
            </g>
          );
        })}
        <path d="M -420 -450 L 420 -450 L 0 -620 Z" fill="#efe8da" stroke="#8a7a60" strokeWidth={6} />
        <rect x={-430} y={-470} width={860} height={26} fill="#d8ccb4" />
      </g>
      <Nubes f={f} y={1360} color={tormenta > 0.5 ? "#4a4a68" : "#ffffff"} op={0.95} vel={0.8} semilla="o2" />
      <rect x={0} y={1420} width={W} height={500} fill={tormenta > 0.5 ? "#3a3a58" : "#f8f6f2"} />
      <Nubes f={f} y={1500} color={tormenta > 0.5 ? "#4a4a68" : "#ffffff"} op={1} vel={1.1} semilla="o3" />
    </svg>
  </AbsoluteFill>
);

const Asgard: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(#0a1030 0%, #1a2a5a 50%, #3a5a8a 100%)" }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {/* aurora boreal */}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M -100 ${520 + i * 70} Q 300 ${380 + i * 60 + Math.sin(f / 30 + i) * 60} 600 ${520 + i * 40} T 1200 ${460 + i * 70}`}
          stroke={["#3affa0", "#5ad8ff", "#a06aff"][i]}
          strokeWidth={70 - i * 15}
          fill="none"
          opacity={0.22 + 0.1 * Math.sin(f / 20 + i)}
          style={{ filter: "blur(18px)" }}
        />
      ))}
      {Array.from({ length: 50 }, (_, i) => (
        <circle key={i} cx={random(`as${i}`) * W} cy={random(`ay${i}`) * 900} r={1 + random(`ar${i}`) * 2.5} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 15 + i))} />
      ))}
      {/* montañas nevadas */}
      <path d="M -50 1250 L 200 820 L 340 1000 L 520 760 L 720 1050 L 880 860 L 1130 1250 Z" fill="#2a3a5a" />
      <path d="M 200 820 L 250 900 L 220 890 L 180 860 Z M 520 760 L 580 860 L 540 850 L 490 820 Z M 880 860 L 930 940 L 890 930 L 850 900 Z" fill="#e8f0ff" />
      {/* salón vikingo de madera */}
      <g transform="translate(540 1290)">
        <path d="M -330 0 L 330 0 L 330 -200 L -330 -200 Z" fill="#5a3a22" stroke="#2a1a0e" strokeWidth={6} />
        <path d="M -380 -190 L 0 -400 L 380 -190 Z" fill="#3a2414" stroke="#2a1a0e" strokeWidth={6} />
        <path d="M -40 -400 L -90 -460 M 40 -400 L 90 -460" stroke="#8a5a2a" strokeWidth={14} strokeLinecap="round" />
        <rect x={-50} y={-130} width={100} height={130} fill="#ffb84a" opacity={0.8 + 0.15 * Math.sin(f / 4)} />
        {Array.from({ length: 6 }, (_, i) => (
          <line key={i} x1={-330} y1={-30 - i * 30} x2={330} y2={-30 - i * 30} stroke="#3a2414" strokeWidth={3} />
        ))}
      </g>
      <rect x={0} y={1290} width={W} height={700} fill="#d8e4f4" />
      <path d="M 0 1290 Q 540 1250 1080 1290 L 1080 1340 L 0 1340 Z" fill="#b8c8e0" />
      {/* nieve */}
      {Array.from({ length: 40 }, (_, i) => {
        const t = ((f * (0.6 + random(`ns${i}`) * 0.6) + random(`no${i}`) * 1900) % 1900);
        return <circle key={i} cx={(random(`nx${i}`) * W + Math.sin(f / 20 + i) * 30) % W} cy={t} r={2 + random(`nr${i}`) * 3} fill="#fff" opacity={0.8} />;
      })}
    </svg>
  </AbsoluteFill>
);

const interpolateHex = (t: number, a: string, b: string) => {
  const h = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * t)).join(",")})`;
};

// fondo con paralaje para los dos fondos nuevos
const FondoD: React.FC<{ tipo: "olimpo" | "asgard"; f: number; cam: Cam; tormenta?: number }> = ({ tipo, f, cam, tormenta }) => (
  <Plano cam={cam} prof={0.55}>
    <AbsoluteFill style={{ transform: `scale(${1.1 + Math.abs(cam.x) / 900 + Math.abs(cam.y) / 1500})` }}>{tipo === "olimpo" ? <Olimpo f={f} tormenta={tormenta} /> : <Asgard f={f} />}</AbsoluteFill>
  </Plano>
);

// retrato redondo con la cabeza del dios
const Retrato: React.FC<{ quien: "z" | "t"; f: number; x: number; y: number; color: string; canas?: number; cara?: "serio" | "sonrisa" | "dolor" }> = ({ quien, f, x, y, color, canas, cara = "serio" }) => (
  <div style={{ position: "absolute", left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: 90, overflow: "hidden", border: `6px solid ${color}`, background: "#141428", boxShadow: `0 0 26px ${color}` }}>
    {quien === "z" ? <Zeus id={`rz${x}${y}`} f={f} x={90} y={1050} alto={1100} cara={cara} /> : <Thor id={`rt${x}${y}`} f={f} x={90} y={1040} alto={1100} canas={canas} cara={cara} pose="sinMartillo" />}
  </div>
);

// ---------- 1 · gancho: pantalla partida ----------
const gancho: Fabrica = ({ en, dur }) => ({ f }) => {
  const tt = en("Thor:");
  const tq = en("¿Quién");
  const cam = mover(f, 0, dur, { z: 1.1, x: 0, y: 0 }, { z: 1.0, x: 0, y: -20 });
  const entraT = muelle(f, tt - 4, 14);
  return (
    <AbsoluteFill style={{ background: "#05060f" }}>
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 620px 0, 470px 1920px, 0 1920px)" }}>
        <FondoD tipo="olimpo" f={f} cam={cam} />
        <Plano cam={cam} prof={1}>
          <Zeus id="g1z" f={f} x={290} y={SUELO} alto={1180} pose="rayo" cara="enfadado" brillo={0.4} />
        </Plano>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: "polygon(620px 0, 1080px 0, 1080px 1920px, 470px 1920px)" }}>
        <FondoD tipo="asgard" f={f} cam={cam} />
        <Plano cam={cam} prof={1}>
          <Thor id="g1t" f={f} x={800 + (1 - entraT) * 400} y={SUELO} alto={1180} pose="alzar" cara="sonrisa" rayos={0.8} brillo={0.3} />
        </Plano>
      </AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d="M 640 -40 L 450 1960" stroke="#fff" strokeWidth={10} />
        <path d="M 640 -40 L 450 1960" stroke={CELESTE} strokeWidth={30} opacity={0.35} />
      </svg>
      <Rayo f={f} x1={360} y1={0} x2={330} y2={520} semilla="g1a" color={ORO} grosor={5} opacidad={f % 20 < 6 ? 1 : 0} />
      <Rayo f={f} x1={900} y1={0} x2={850} y2={560} semilla="g1b" color={CELESTE} grosor={5} opacidad={f >= tt && (f + 9) % 22 < 6 ? 1 : 0} />
      <Nombre f={f} inicio={0} kanji="ΖΕΥΣ × ᚦᛟᚱ" texto="ZEUS VS THOR" sub="OLIMPO · ASGARD" color={ORO} tam={96} />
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

// ---------- 2 · Zeus: rayos de los cíclopes y la Titanomaquia ----------
const zeus: Fabrica = ({ en, dur }) => ({ f }) => {
  const tr = en("rayos");
  const tc = en("cíclopes");
  const tt = en("titanes.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 40 });
  const sacude = temblor(f, tt, 26);
  return (
    <AbsoluteFill>
      <FondoD tipo="olimpo" f={f} cam={cam} tormenta={tramo(f, tr - 10, tr + 10) * 0.85} />
      {f >= tt &&
        [0, 1, 2].map((i) => {
          // titanes de piedra que caen derrotados
          const t = tramo(f, tt + i * 4, tt + i * 4 + 26);
          return (
            <svg key={i} width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 1 - t * 0.6 }}>
              <g transform={`translate(${170 + i * 360} ${1000 + t * 700}) rotate(${t * (i - 1) * 50})`}>
                <ellipse cx={0} cy={0} rx={90} ry={130} fill="#5a4a3e" stroke="#2a1e16" strokeWidth={6} />
                <circle cx={0} cy={-150} r={55} fill="#6a5a4a" stroke="#2a1e16" strokeWidth={6} />
                <path d="M -20 -160 l 14 8 M 20 -160 l -14 8" stroke="#ff5a1a" strokeWidth={8} />
              </g>
            </svg>
          );
        })}
      <Plano cam={{ ...cam, x: cam.x + sacude.x, y: cam.y + sacude.y }} prof={1}>
        <Zeus id="z2" f={f} x={420} y={SUELO} alto={1120} pose={f >= tr ? "rayo" : "reposo"} cara={f >= tr ? "enfadado" : "serio"} brillo={f >= tr ? 0.5 : 0} furia={f >= tr ? 0.6 : 0} />
      </Plano>
      {f >= tr && <Rayo f={f} x1={560} y1={560} x2={900} y2={1300} semilla="z2a" color={ORO} grosor={7} opacidad={(f - tr) % 16 < 8 ? 1 : 0.3} />}
      {f >= tt && <Rayo f={f + 3} x1={560} y1={560} x2={180} y2={1350} semilla="z2b" color={ORO} grosor={6} />}
      <Fogonazo f={f} en={tr} fuerza={0.5} color="#fff3a0" />
      <Fogonazo f={f} en={tt} fuerza={0.4} color="#fff3a0" />
      <Nombre f={f} inicio={0} kanji="ΖΕΥΣ" texto="ZEUS" sub="REY DEL OLIMPO" color={ORO} />
      <Chip f={f} inicio={tc} texto="RAYOS FORJADOS POR LOS CÍCLOPES" y={1400} x={430} color={ORO} tam={34} />
      <Chip f={f} inicio={tt} texto="VENCIÓ A LOS TITANES" y={1510} x={400} color={CELESTE} />
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 3 · Thor: Mjölnir vuelve a su mano y el cinturón le duplica la fuerza ----------
const thor: Fabrica = ({ en, dur }) => ({ f }) => {
  const tm = en("Mjölnir");
  const tv = en("vuelve");
  const tci = en("cinturón");
  const tfu = en("fuerza.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 40 });
  // el martillo sale volando y vuelve en arco
  const vuelo = f >= tm && f < tv + 24;
  const p = tramo(f, tm, tv + 24);
  const mx = 640 + Math.sin(p * Math.PI) * 300;
  const my = 1100 - Math.sin(p * Math.PI) * 600;
  const fuerza = f >= tci ? tramo(f, tci, tci + 12) : 0;
  return (
    <AbsoluteFill>
      <FondoD tipo="asgard" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <Thor id="t3" f={f} x={430} y={SUELO} alto={1120} pose={vuelo ? "sinMartillo" : f >= tci ? "alzar" : "reposo"} cara={f >= tfu ? "sonrisa" : "serio"} cinturon={fuerza} rayos={f >= tfu ? 1 : 0} brillo={fuerza * 0.6} />
      </Plano>
      {vuelo && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d={`M 640 1100 Q 940 500 ${mx} ${my}`} stroke={CELESTE} strokeWidth={10} fill="none" opacity={0.25} strokeDasharray="20 20" />
          <Mjolnir x={mx} y={my} giro={f * 24} tam={0.8} brillo={1} />
        </svg>
      )}
      {f >= tfu && <Rayo f={f} x1={600} y1={0} x2={600} y2={640} semilla="t3a" color={CELESTE} grosor={6} />}
      <Fogonazo f={f} en={tfu} fuerza={0.4} color={CELESTE} />
      <Nombre f={f} inicio={0} kanji="ᚦᛟᚱ" texto="THOR" sub="DIOS NÓRDICO DEL TRUENO" color={ROJOT} />
      <Chip f={f} inicio={tv} texto="MJÖLNIR: SIEMPRE VUELVE" y={1400} x={430} color={CELESTE} />
      <Chip f={f} inicio={tci} texto="CINTURÓN: FUERZA ×2" y={1510} x={400} color={ORO} />
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 4 · tres problemas ----------
const tres: Fabrica = ({ en, dur }) => ({ f }) => {
  const tg = en("ganar,");
  const t3 = en("tres");
  const tp = en("problemas.");
  const cam = mover(f, 0, dur, { z: 1.05, x: 0, y: 0 }, { z: 1.15, x: 0, y: 60 });
  return (
    <AbsoluteFill>
      <Fondo tipo="tormenta" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <Thor id="t4" f={f} x={430} y={SUELO + 80} alto={1150} cara="serio" />
      </Plano>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => {
          if (f < t3 + i * 3) return null;
          const s = muelle(f, t3 + i * 3, 9);
          return (
            <g key={i} transform={`translate(${260 + i * 280} 760) scale(${s})`}>
              <circle r={100} fill="rgba(8,8,20,0.85)" stroke={ROJO} strokeWidth={8} />
              <text y={42} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={120} fill="#fff">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <Titulo f={f} inicio={tg} texto="PARA GANAR, THOR…" y={470} tam={64} />
      <Titulo f={f} inicio={tp} texto={"3 PROBLEMAS"} y={900} tam={92} brillo={ROJO} />
      <Cine f={f} vineta={0.65} />
    </AbsoluteFill>
  );
};

// ---------- 5 · problema 1: Zeus se transforma (toro, cisne, lluvia de oro) ----------
const Toro: React.FC = () => (
  <g>
    <ellipse cx={0} cy={0} rx={230} ry={120} fill="#f4f0e8" stroke="#1a0e0b" strokeWidth={7} />
    <ellipse cx={-230} cy={-60} rx={90} ry={70} fill="#f4f0e8" stroke="#1a0e0b" strokeWidth={7} />
    <path d="M -270 -120 Q -320 -200 -260 -220 M -190 -120 Q -150 -200 -210 -220" stroke="#e8c870" strokeWidth={18} fill="none" strokeLinecap="round" />
    {[-150, -60, 80, 170].map((x) => (
      <rect key={x} x={x - 22} y={90} width={44} height={150} rx={14} fill="#f4f0e8" stroke="#1a0e0b" strokeWidth={6} />
    ))}
    <circle cx={-250} cy={-70} r={10} fill="#1a0e0b" />
    <path d="M 220 -20 Q 290 40 260 120" stroke="#1a0e0b" strokeWidth={10} fill="none" />
  </g>
);
const Cisne: React.FC = () => (
  <g>
    <path d="M -200 40 Q -160 -80 60 -60 Q 220 -40 240 60 Q 120 140 -80 120 Q -200 110 -200 40 Z" fill="#fff" stroke="#1a0e0b" strokeWidth={7} />
    <path d="M -150 30 Q -260 -60 -200 -220 Q -170 -300 -110 -270" stroke="#fff" strokeWidth={46} fill="none" strokeLinecap="round" />
    <path d="M -150 30 Q -260 -60 -200 -220 Q -170 -300 -110 -270" stroke="#1a0e0b" strokeWidth={56} fill="none" strokeLinecap="round" opacity={0.0} />
    <path d="M -110 -270 L -60 -255 L -105 -240 Z" fill="#ff8a1a" stroke="#1a0e0b" strokeWidth={5} />
    <circle cx={-125} cy={-268} r={7} fill="#1a0e0b" />
    <path d="M -40 -20 Q 60 -100 180 -10" stroke="#c8d0dc" strokeWidth={8} fill="none" />
  </g>
);
const transforma: Fabrica = ({ en, dur }) => ({ f }) => {
  const ttr = en("transforma");
  const tto = en("toro,");
  const tci = en("cisne");
  const tor = en("oro.");
  const tco = en("¿Cómo");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: 30 });
  const fase = f >= tor ? 3 : f >= tci ? 2 : f >= tto ? 1 : 0;
  const cambio = [tto, tci, tor].map((t) => t);
  return (
    <AbsoluteFill>
      <FondoD tipo="olimpo" f={f} cam={cam} tormenta={0.45} />
      <Plano cam={cam} prof={1}>
        {fase === 0 && <Zeus id="z5" f={f} x={430} y={SUELO} alto={1100} cara="sonrisa" brillo={f >= ttr ? 0.6 : 0} />}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {fase === 1 && (
            <g transform={`translate(520 1450) scale(${1.1 * muelle(f, tto, 10)})`}>
              <Toro />
            </g>
          )}
          {fase === 2 && (
            <g transform={`translate(560 1300) scale(${1.3 * muelle(f, tci, 10)}) translate(0 ${Math.sin(f / 10) * 10})`}>
              <Cisne />
            </g>
          )}
          {fase === 3 &&
            Array.from({ length: 70 }, (_, i) => {
              const t = ((f - tor) * (14 + random(`lo${i}`) * 10) + random(`ly${i}`) * 1400) % 1400;
              return <rect key={i} x={160 + random(`lx${i}`) * 640} y={500 + t} width={8} height={40} rx={4} fill={ORO} opacity={0.9} style={{ filter: "drop-shadow(0 0 6px #ffd84a)" }} />;
            })}
        </svg>
      </Plano>
      {/* humo en cada transformación */}
      {cambio.map((t, i) =>
        f >= t - 2 && f < t + 14 ? (
          <svg key={i} width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 1 - tramo(f, t, t + 14) }}>
            {Array.from({ length: 8 }, (_, k) => {
              const a = (k / 8) * Math.PI * 2;
              const r = 80 + tramo(f, t - 2, t + 14) * 200;
              return <circle key={k} cx={520 + Math.cos(a) * r} cy={1250 + Math.sin(a) * r * 0.6} r={90} fill="#fff" stroke="#c8d0dc" strokeWidth={4} />;
            })}
          </svg>
        ) : null,
      )}
      {f >= tco && <Retrato quien="t" f={f} x={190} y={1640} color={ROJOT} cara="serio" />}
      {f >= tco && (
        <div style={{ position: "absolute", left: 260, top: 1460, fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 120, color: "#fff", textShadow: `0 0 20px ${ROJOT}`, transform: `scale(${muelle(f, tco, 8)}) rotate(${Math.sin(f / 5) * 8}deg)` }}>?</div>
      )}
      <Encabezado f={f} n={1} nombre="SE TRANSFORMA" color={ORO} />
      <Chip f={f} inicio={tto} texto="TORO" y={700} x={260} color={ORO} tam={42} />
      <Chip f={f} inicio={tci} texto="CISNE" y={700} x={540} color={CELESTE} tam={42} />
      <Chip f={f} inicio={tor} texto="LLUVIA DE ORO" y={700} x={820} color={ORO} tam={36} />
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 6 · problema 2: Zeus es inmortal y Thor no ----------
const inmortal: Fabrica = ({ en, dur }) => ({ f }) => {
  const tin = en("inmortal.");
  const tma = en("manzanas");
  const tra = en("Ragnarok,");
  const tmu = en("muere.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.06, x: 0, y: 20 });
  const canas = tramo(f, en("envejecen"), tma + 20);
  const muere = tramo(f, tmu, tmu + 20);
  return (
    <AbsoluteFill>
      <Fondo tipo="vacio" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <Zeus id="z6" f={f} x={260} y={SUELO} alto={980} cara="sonrisa" brillo={f >= tin ? 0.7 : 0} />
        <Thor id="t6" f={f} x={760} y={SUELO + muere * 40} alto={980} cara={f >= tmu ? "dolor" : "serio"} canas={canas} opacidad={1 - muere * 0.65} pose="sinMartillo" />
      </Plano>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {f >= tin && (
          <g transform={`translate(260 760) scale(${muelle(f, tin, 9)})`}>
            <text textAnchor="middle" y={50} fontFamily={MONTSERRAT} fontWeight={900} fontSize={170} fill={ORO} style={{ filter: "drop-shadow(0 0 20px #ffd84a)" }}>
              ∞
            </text>
          </g>
        )}
        {f >= tma &&
          [0, 1, 2].map((i) => {
            const s = muelle(f, tma + i * 4, 9);
            const cae = tramo(f, tma + 14, tma + 40);
            return (
              <g key={i} transform={`translate(${680 + i * 80} ${720 + cae * 120}) scale(${s})`} opacity={1 - cae}>
                <circle r={34} fill={ORO} stroke="#7a5000" strokeWidth={5} />
                <path d="M 0 -34 q 4 -18 16 -22" stroke="#5a3a10" strokeWidth={6} fill="none" />
                <ellipse cx={16} cy={-44} rx={14} ry={7} fill={VERDE} />
              </g>
            );
          })}
      </svg>
      <Encabezado f={f} n={2} nombre="ZEUS ES INMORTAL" color={ORO} />
      <Chip f={f} inicio={tma} texto="SIN LAS MANZANAS DE IDUN: ENVEJECEN" y={640} x={540} color={VERDE} tam={32} />
      {f >= tra && <Chip f={f} inicio={tra} texto="RAGNARÖK" y={1400} x={600} color={ROJO} tam={40} />}
      <Sello f={f} inicio={tmu} x={560} y={1150} texto="THOR MUERE" color={ROJO} tam={86} giro={-8} />
      <Cine f={f} vineta={0.65} tinte={f >= tmu ? "rgba(120,0,0,0.25)" : undefined} />
    </AbsoluteFill>
  );
};

// ---------- 7 · Thor pierde contra una anciana: la Vejez ----------
const Anciana: React.FC<{ f: number; x: number; y: number; esc?: number; brillo?: number }> = ({ f, x, y, esc = 1, brillo = 0 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <g transform={`translate(${x} ${y}) scale(${esc})`}>
      {brillo > 0 && <ellipse cx={0} cy={-300} rx={260} ry={380} fill="#c8a0ff" opacity={brillo * 0.35} style={{ filter: "blur(30px)" }} />}
      {/* vestido y manto */}
      <path d="M -150 0 L -110 -420 Q 0 -470 110 -420 L 150 0 Z" fill="#5a4a6a" stroke="#1a0e0b" strokeWidth={7} />
      <path d="M -120 -400 Q 0 -480 120 -400 L 90 -300 Q 0 -340 -90 -300 Z" fill="#7a6a8a" stroke="#1a0e0b" strokeWidth={6} />
      {/* cara arrugada */}
      <circle cx={0} cy={-520} r={78} fill="#e8c4a4" stroke="#1a0e0b" strokeWidth={6} />
      <circle cx={0} cy={-612} r={40} fill="#b8bcc8" stroke="#1a0e0b" strokeWidth={5} />
      <path d="M -84 -510 Q -96 -600 0 -604 Q 96 -600 84 -510 Q 70 -570 0 -574 Q -70 -570 -84 -510 Z" fill="#b8bcc8" stroke="#1a0e0b" strokeWidth={5} />
      <path d="M -40 -520 q 14 -8 28 0 M 12 -520 q 14 -8 28 0" stroke="#1a0e0b" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M -30 -470 Q 0 -456 30 -470" stroke="#1a0e0b" strokeWidth={5} fill="none" />
      <path d="M -54 -496 l 14 6 M 54 -496 l -14 6 M -20 -580 q 20 -6 40 0" stroke="#b08060" strokeWidth={3} fill="none" />
      {/* bastón */}
      <path d={`M 150 -360 L 190 0`} stroke="#6a4020" strokeWidth={16} strokeLinecap="round" />
      <path d="M 150 -360 q 10 -40 50 -30" stroke="#6a4020" strokeWidth={16} fill="none" strokeLinecap="round" />
      {/* brazos que agarran */}
      <path d={`M -100 -380 Q -200 ${-330 + Math.sin(f / 4) * 6} -260 -300`} stroke="#5a4a6a" strokeWidth={46} strokeLinecap="round" fill="none" />
      <circle cx={-262} cy={-298} r={24} fill="#e8c4a4" stroke="#1a0e0b" strokeWidth={5} />
    </g>
  </svg>
);
const anciana: Fabrica = ({ en, dur }) => ({ f }) => {
  const tlu = en("lucha");
  const tan = en("anciana.");
  const tve = en("Vejez");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: -20, y: 30 });
  const cae = tramo(f, tan + 4, tan + 20);
  return (
    <AbsoluteFill>
      <Fondo tipo="fortaleza" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <div style={{ position: "absolute", inset: 0, transform: `rotate(${-cae * 18}deg)`, transformOrigin: "300px 1800px" }}>
          <Thor id="t7" f={f} x={330} y={SUELO + cae * 60} alto={1000} pose={f >= tlu ? "lucha" : "reposo"} cara={f >= tan ? "sorpresa" : "enfadado"} />
        </div>
        <Anciana f={f} x={760} y={SUELO} esc={1.1} brillo={f >= tve ? tramo(f, tve, tve + 12) : 0} />
      </Plano>
      {f >= tan && cae < 1 && <Fogonazo f={f} en={tan + 4} fuerza={0.3} />}
      <Titulo f={f} inicio={tlu} texto={"THOR PERDIÓ\nCONTRA UNA ANCIANA"} y={470} tam={66} />
      <Chip f={f} inicio={tve} texto="ERA ELLI: LA VEJEZ" y={1050} x={700} color="#c8a0ff" />
      <Cine f={f} vineta={0.65} />
    </AbsoluteFill>
  );
};

// ---------- 8 · problema 3: Tifón, enterrado bajo un volcán ----------
const Tifon: React.FC<{ f: number; x: number; y: number; esc: number; hundido: number }> = ({ f, x, y, esc, hundido }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <g transform={`translate(${x} ${y + hundido * 900}) scale(${esc})`}>
      {/* cuellos de serpiente (cien, se ven una docena) */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = -Math.PI + (i / 11) * Math.PI;
        const l = 420 + (i % 3) * 60;
        const ox = Math.cos(a) * l + Math.sin(f / 9 + i) * 30;
        const oy = -280 + Math.sin(a) * l * 0.9 + Math.cos(f / 8 + i) * 20;
        return (
          <g key={i}>
            <path d={`M 0 -200 Q ${ox * 0.4} ${oy * 0.4 - 140} ${ox} ${oy}`} stroke="#2a5a3a" strokeWidth={44} fill="none" strokeLinecap="round" />
            <path d={`M 0 -200 Q ${ox * 0.4} ${oy * 0.4 - 140} ${ox} ${oy}`} stroke="#4a8a5a" strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.6} />
            <ellipse cx={ox} cy={oy} rx={48} ry={32} fill="#2a5a3a" stroke="#0a1a10" strokeWidth={6} transform={`rotate(${(a * 180) / Math.PI + 90} ${ox} ${oy})`} />
            <circle cx={ox + 12} cy={oy - 8} r={8} fill="#ffdd2a" />
            <path d={`M ${ox} ${oy + 30} l -6 30 l 6 -10 l 6 10 Z`} fill={ROJO} />
          </g>
        );
      })}
      {/* cuerpo */}
      <ellipse cx={0} cy={0} rx={300} ry={260} fill="#1e3a28" stroke="#0a1a10" strokeWidth={8} />
      <ellipse cx={0} cy={80} rx={170} ry={150} fill="#6a8a4a" opacity={0.8} />
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={`M -150 ${10 + i * 40} Q 0 ${30 + i * 40} 150 ${10 + i * 40}`} stroke="#3a5a2a" strokeWidth={6} fill="none" />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <path key={`e${i}`} d={`M ${-260 + i * 40} ${-150 - Math.sin((i / 13) * Math.PI) * 90} l 20 -50 l 20 50`} fill="#2a5a3a" stroke="#0a1a10" strokeWidth={4} />
      ))}
      <path d="M -140 -40 l 40 20 M 140 -40 l -40 20" stroke="#ff5a1a" strokeWidth={14} />
    </g>
  </svg>
);
const tifon: Fabrica = ({ en, dur }) => ({ f }) => {
  const tti = en("Tifón.");
  const tci = en("cien");
  const tve = en("venció");
  const tvo = en("volcán.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 20 });
  const sacude = temblor(f, tvo, 40);
  const hundido = tramo(f, en("enterró"), tvo + 6);
  const volcan = muelle(f, en("enterró"), 12);
  return (
    <AbsoluteFill>
      <Fondo tipo="tormenta" f={f} cam={cam} />
      <Plano cam={{ ...cam, x: cam.x + sacude.x, y: cam.y + sacude.y }} prof={1}>
        {f >= tti && <Tifon f={f} x={560} y={1350} esc={0.95 * muelle(f, tti, 12)} hundido={hundido} />}
        {f >= en("enterró") && (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(560 ${1920 - volcan * 640})`}>
              <path d="M -560 700 L -150 0 L 150 0 L 560 700 Z" fill="#4a3428" stroke="#1a0e0b" strokeWidth={8} />
              <path d="M -150 0 L -90 60 L -40 20 L 20 80 L 80 20 L 150 0 Z" fill="#ff6a1a" />
              {f >= tvo &&
                Array.from({ length: 16 }, (_, i) => {
                  const t = ((f - tvo) * 2 + i * 9) % 60 / 60;
                  return <circle key={i} cx={(random(`lv${i}`) - 0.5) * 300 * t * 2} cy={-t * 500 + t * t * 300} r={14 + random(`lr${i}`) * 14} fill={i % 2 ? "#ff8a1a" : "#ffd23a"} opacity={1 - t} />;
                })}
              {f >= tvo && <ellipse cx={0} cy={-200} rx={240} ry={140} fill="#5a5a5a" opacity={0.6} />}
            </g>
          </svg>
        )}
      </Plano>
      {f >= tve && f < tvo && <Rayo f={f} x1={300} y1={0} x2={520} y2={1100} semilla="t8" color={ORO} grosor={8} />}
      {f >= tve && <Retrato quien="z" f={f} x={190} y={1640} color={ORO} cara="serio" />}
      <Fogonazo f={f} en={tve} fuerza={0.6} color="#fff3a0" />
      <Fogonazo f={f} en={tvo} fuerza={0.4} color="#ff8a1a" />
      <Encabezado f={f} n={3} nombre="TIFÓN" color={ORO} />
      <Chip f={f} inicio={tci} texto="100 CABEZAS DE SERPIENTE" y={630} x={540} color={VERDE} />
      <Chip f={f} inicio={tvo} texto="ENTERRADO BAJO EL ETNA" y={1400} x={600} color={ROJOT} />
      <Cine f={f} vineta={0.65} />
    </AbsoluteFill>
  );
};

// ---------- 9 · su mejor carta: mata a la serpiente del mundo ----------
const carta: Fabrica = ({ en, dur }) => ({ f }) => {
  const tca = en("carta:");
  const tse = en("serpiente");
  const tma = en("martillazo.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.12, x: 0, y: 20 });
  const golpe = f >= tma;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #1a2a5a, #02040a)" }}>
      <Motas f={f} n={40} color="#fff" semilla="c9" sube={0.3} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {/* el mundo (Midgard) y la serpiente Jörmungandr rodeándolo */}
        <g transform={`translate(540 1150) scale(${1 + (golpe ? Math.sin((f - tma) / 2) * 0.02 * Math.max(0, 1 - (f - tma) / 20) : 0)})`}>
          <circle r={260} fill="#2a6aa8" />
          <path d="M -150 -120 q 60 -40 110 10 q 40 50 -20 90 q -70 10 -90 -100 Z M 60 40 q 80 -20 110 40 q -30 80 -110 40 Z" fill="#4a9a5a" />
          {f >= tse && (
            <g opacity={golpe ? 1 - tramo(f, tma + 10, tma + 30) : 1}>
              <ellipse rx={360} ry={150} fill="none" stroke="#1e4a2a" strokeWidth={70} strokeDasharray={`${tramo(f, tse, tse + 20) * 1700} 3000`} transform={`rotate(${-15 + f / 4})`} />
              <ellipse rx={360} ry={150} fill="none" stroke="#5aa86a" strokeWidth={24} strokeDasharray="30 30" opacity={0.5} transform={`rotate(${-15 + f / 4})`} />
              <g transform={`rotate(${-15 + f / 4}) translate(360 0)`}>
                <ellipse rx={80} ry={50} fill="#1e4a2a" stroke="#0a1a10" strokeWidth={6} />
                <circle cx={30} cy={-16} r={10} fill="#ffdd2a" />
              </g>
            </g>
          )}
        </g>
      </svg>
      <Plano cam={cam} prof={1}>
        <Thor id="t9" f={f} x={330} y={SUELO} alto={1000} pose={golpe ? "golpe" : "alzar"} cara="enfadado" rayos={1} brillo={0.5} />
      </Plano>
      {golpe && <Rayo f={f} x1={560} y1={1300} x2={880} y2={1060} semilla="c9a" color={CELESTE} grosor={8} />}
      <Fogonazo f={f} en={tma} fuerza={0.7} color={CELESTE} />
      <Titulo f={f} inicio={tca} texto="SU MEJOR CARTA" y={470} tam={74} brillo={CELESTE} />
      <Chip f={f} inicio={tse} texto="JÖRMUNGANDR: RODEA EL MUNDO" y={620} x={540} color={VERDE} tam={36} />
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 10 · nueve pasos y muere por el veneno; Zeus sobrevivió ----------
const veneno: Fabrica = ({ en, dur }) => ({ f }) => {
  const tnu = en("nueve");
  const tve = en("veneno.");
  const tze = en("Zeus,");
  const tso = en("sobrevivió.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 20 });
  const pasos = Math.min(9, Math.max(0, Math.floor(interpolate(f, [tnu, tve], [1, 9.99], clamp))));
  const cae = tramo(f, tve, tve + 16);
  const avance = (pasos / 9) * 260;
  return (
    <AbsoluteFill>
      <Fondo tipo="noche" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <div style={{ position: "absolute", inset: 0, transform: `rotate(${cae * 80}deg)`, transformOrigin: `${360 + avance}px 1800px`, opacity: f >= tze ? 0.45 : 1 }}>
          <Thor id="t10" f={f} x={300 + avance} y={SUELO} alto={950} cara={f >= tve ? "dolor" : "serio"} pose="sinMartillo" />
        </div>
      </Plano>
      {/* veneno verde que sube por el cuerpo */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
        {f >= tnu &&
          Array.from({ length: 16 }, (_, i) => {
            const t = ((f + i * 7) % 40) / 40;
            return <circle key={i} cx={260 + avance + random(`v${i}`) * 200} cy={1750 - t * 800} r={10 + random(`vr${i}`) * 12} fill={VENENO} opacity={(1 - t) * 0.6 * (f >= tze ? 0.4 : 1)} />;
          })}
      </svg>
      {f >= tnu && f < tze && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 220, color: VENENO, textShadow: "0 0 30px #2a8a1a, 0 10px 0 rgba(0,0,0,0.5)" }}>
          {pasos}
        </div>
      )}
      <Titulo f={f} inicio={tnu} texto="9 PASOS" y={470} tam={80} brillo={VENENO} />
      {f >= tve && f < tze && <Sello f={f} inicio={tve} x={540} y={1100} texto="VENENO" color="#2a9a1a" tam={90} giro={-8} />}
      {f >= tze && <Retrato quien="z" f={f} x={540} y={1060} color={ORO} cara="sonrisa" />}
      <Chip f={f} inicio={tso} texto="ZEUS CONTRA TIFÓN: SOBREVIVIÓ ✓" y={1210} x={540} color={ORO} tam={34} />
      <Cine f={f} vineta={0.65} />
    </AbsoluteFill>
  );
};

// ---------- 11 · veredicto: gana Zeus ----------
const veredicto: Fabrica = ({ en, dur }) => ({ f }) => {
  const tv = en("Veredicto:");
  const tz = en("Zeus.");
  const tf = en("fuerte,");
  const tm = en("morir.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: 40 });
  return (
    <AbsoluteFill>
      <FondoD tipo="olimpo" f={f} cam={cam} tormenta={0.7} />
      <Plano cam={cam} prof={1}>
        <Zeus id="z11" f={f} x={430} y={SUELO + 40} alto={1000} pose={f >= tz ? "rayo" : "reposo"} cara={f >= tz ? "sonrisa" : "serio"} brillo={f >= tz ? 0.7 : 0.2} furia={f >= tm ? 0.5 : 0} />
      </Plano>
      {f >= tz && <Rayo f={f} x1={580} y1={0} x2={590} y2={560} semilla="v11" color={ORO} grosor={8} />}
      <Fogonazo f={f} en={tz} fuerza={0.6} color="#fff3a0" />
      <Titulo f={f} inicio={tv} texto="VEREDICTO" y={470} tam={70} />
      <Sello f={f} inicio={tz} x={540} y={680} texto="GANA ZEUS" color={ORO} tam={110} giro={-6} />
      <Chip f={f} inicio={tf} texto="THOR PEGA MÁS FUERTE…" y={1400} x={420} color={ROJOT} tam={36} />
      <Chip f={f} inicio={tm} texto="…PERO ZEUS NO PUEDE MORIR" y={1510} x={420} color={ORO} tam={36} />
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 12 · final: A o B ----------
const final: Fabrica = ({ en, dur }) => ({ f }) => {
  const ta = en("A:");
  const tb = en("B:");
  const tco = en("Comenta");
  const ts = en("sígueme.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: -20 });
  return (
    <AbsoluteFill style={{ background: "#05060f" }}>
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 620px 0, 470px 1920px, 0 1920px)" }}>
        <FondoD tipo="olimpo" f={f} cam={cam} tormenta={0.5} />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: "polygon(620px 0, 1080px 0, 1080px 1920px, 470px 1920px)" }}>
        <FondoD tipo="asgard" f={f} cam={cam} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(5,6,18,0.55)" }} />
      <Titulo f={f} inicio={0} texto="¿TÚ QUÉ CREES?" y={480} tam={90} />
      <Opcion f={f} inicio={ta} letra="A" texto="Gana Zeus" color="#d8a010" y={820} marcada={f > tco && Math.floor(f / 12) % 2 === 0} />
      <Opcion f={f} inicio={tb} letra="B" texto="Gana Thor de un martillazo" color={ROJO} y={990} marcada={f > tco && Math.floor(f / 12) % 2 === 1} />
      <Titulo f={f} inicio={tco} texto="COMENTA A o B" y={1180} tam={70} brillo={ORO} />
      {f > ts && (
        <div style={{ position: "absolute", left: 440, top: 1320, transform: `translateX(-50%) scale(${muelle(f, ts, 9)})`, padding: "18px 44px", borderRadius: 60, background: f > ts + 8 ? "#2a3550" : ROJO, color: "#fff", fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 52, whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.5)" }}>
          {f > ts + 8 ? "SIGUIENDO ✓" : "SEGUIR"}
        </div>
      )}
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

const FABRICAS: Record<Ilustracion, Fabrica> = { gancho, zeus, thor, tres, transforma, inmortal, anciana, tifon, carta, veneno, veredicto, final };

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> =>
  Object.fromEntries(Object.entries(FABRICAS).map(([k, fab]) => [k, (fab as Fabrica)(esc[k as Ilustracion])])) as Record<Ilustracion, Dibujo>;
