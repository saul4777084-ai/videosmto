// «Everest sin oxígeno» — versión cine, como la cueva, el mar y la selva: planos completos, cámara siempre en movimiento,
// montañas nevadas en capas, viento con nieve, viñeta y grano. Todo 2D. Cada elemento entra en su palabra (en("palabra")).
// Zona libre: el avatar ocupa la esquina inferior derecha (x > 720, y > 1420) y los subtítulos la franja de arriba (y≈200–420).
import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Cine, mover, Opcion, Plano, temblor, Yo } from "../Desierto/Ilustraciones";
import { Dibujo } from "../comun/tipos";
import { AMARILLO, clamp, H, Marca, muelle, Nieve, ROJO, Rotulo, SANS, Sello, tramo, VERDE, W } from "../Frio/Piezas";
import type { Escenario, Ilustracion } from "./escenas";

type Fabrica = (e: Escenario) => Dibujo;
const AZUL = "#4fb4ff";
const PLUMAS = "#ff7a1a"; // el traje de plumas del escalador

// ---------- cordillera: cielo de altura (azul oscuro), picos nevados en capas y nubes por debajo ----------
const Cordillera: React.FC<{ f: number; semilla?: string; cielo?: [string, string]; nubes?: number; cima?: boolean }> = ({ f, semilla = "c", cielo = ["#0b1f4a", "#6fa3d8"], nubes = 1, cima = true }) => {
  const r = (k: string) => random(semilla + k);
  const pico = (base: number, n: number, alto: number, k: number) => {
    let d = `M -40 ${H + 20} L -40 ${base}`;
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * (W + 80) - 40;
      const y = base - (i % 2 ? alto * (0.6 + r(`p${k}${i}`) * 0.5) : alto * 0.15 * r(`q${k}${i}`));
      d += ` L ${x} ${y}`;
    }
    return d + ` L ${W + 40} ${H + 20} Z`;
  };
  return (
    <>
      <AbsoluteFill style={{ background: `linear-gradient(${cielo[0]} 0%, ${cielo[1]} 60%, #dfeaf5 100%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={pico(1250, 9, 380, 0)} fill="#9fb8d2" />
        <path d={pico(1400, 7, 320, 1)} fill="#c9d8e8" />
        {/* el gran pico (el Everest) con su penacho de nieve */}
        {cima && (
          <g>
            <path d="M 160 1500 L 560 640 L 640 700 L 980 1500 Z" fill="#eef4fb" />
            <path d="M 560 640 L 640 700 L 700 900 L 620 860 L 590 1050 L 520 900 Z" fill="#8aa0b8" />
            <path d="M 560 640 L 360 1100 L 420 1110 L 500 900 Z" fill="#b8c9dc" />
            {Array.from({ length: 6 }, (_, i) => {
              const t = ((f + i * 14) % 84) / 84;
              return <ellipse key={i} cx={600 + t * 380} cy={660 - t * 40} rx={40 + t * 140} ry={14 + t * 30} fill="#fff" opacity={0.55 * (1 - t)} />;
            })}
          </g>
        )}
        {nubes > 0 &&
          Array.from({ length: 7 }, (_, i) => (
            <ellipse key={i} cx={((i * 190 + f * (0.6 + i * 0.1)) % 1400) - 160} cy={1380 + (i % 3) * 50} rx={230} ry={50} fill="#fff" opacity={0.75 * nubes} />
          ))}
        <path d={pico(1700, 5, 220, 2)} fill="#f4f8fc" />
      </svg>
    </>
  );
};

// escalador con traje de plumas (personaje 2D con la sudadera naranja y gafas)
const Escalador: React.FC<{ f: number; x: number; y: number; escala: number; acciones: Parameters<typeof Yo>[0]["acciones"]; cara?: Parameters<typeof Yo>[0]["cara"]; mirar?: "derecha" | "izquierda"; piel?: string }> = (p) => (
  <Yo f={p.f} x={p.x} y={p.y} escala={p.escala} acciones={p.acciones} cara={p.cara} mirar={p.mirar} sudadera={PLUMAS} piel={p.piel} sombra={false} />
);

// botella de oxígeno
const Botella: React.FC<{ x: number; y: number; s?: number; tachada?: number }> = ({ x, y, s = 1, tachada = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-50} y={-200} width={100} height={260} rx={46} fill="#e8e8e8" stroke="#666" strokeWidth={6} />
    <rect x={-50} y={-120} width={100} height={60} fill="#2b6cd9" />
    <text x={0} y={-78} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={40} fill="#fff">
      O₂
    </text>
    <rect x={-20} y={-240} width={40} height={44} fill="#555" />
    {tachada > 0 && <line x1={-110} y1={-260} x2={110 * tachada - 110 + 110} y2={-260 + 380 * tachada} stroke={ROJO} strokeWidth={22} strokeLinecap="round" />}
  </g>
);

// ---------- 1 · gancho: el Everest y un escalador diminuto, sin botellas ----------
const gancho: Fabrica = ({ en, dur }) => ({ f }) => {
  const tsu = en("subes");
  const tev = en("everest");
  const tsi = en("sin");
  const tox = en("oxigeno");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.35, x: -40, y: 160 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cordillera f={f} semilla="gan" />
        <Escalador f={f} x={460} y={1110} escala={0.22} acciones={[[0, "andar"]]} cara="serio" />
      </Plano>
      <Nieve f={f} n={80} viento={2.2} semilla="gn" />
      {f > tsi && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(830 1300) scale(${muelle(f, tsi, 10)})`}>
            <Botella x={0} y={0} s={0.9} tachada={tramo(f, tox, tox + 8)} />
          </g>
        </svg>
      )}
      <Cine f={f} vineta={0.55} tinte="rgba(60,110,200,0.2)" />
      <Rotulo f={f} inicio={0} texto={"¿QUÉ LE PASA\nA TU CUERPO…"} y={220} tam={100} color="#fff" />
      <Rotulo f={f} inicio={tsu} texto="EN EL EVEREST" y={480} tam={84} color="#1a1000" fondo={AMARILLO} giro={-2} />
      <Rotulo f={f} inicio={tox} texto="SIN OXÍGENO" y={1560} x={360} tam={70} fondo={ROJO} color="#fff" giro={-3} />
      <Rotulo f={f} inicio={tev} texto="8.849 m" y={630} tam={60} color="#fff" />
    </AbsoluteFill>
  );
};

// ---------- 2 · cada respiración: 1/3 del oxígeno de la playa ----------
const aire: Fabrica = ({ en, dur }) => ({ f }) => {
  const tci = en("cima");
  const t88 = en("8849");
  const tre = en("respiras");
  const tte = en("tercio");
    const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: -20 });
  const alt = Math.round(interpolate(f, [tci, t88 + 16], [0, 8849], clamp));
  const Pulmon = ({ x, n, t0, titulo, color }: { x: number; n: number; t0: number; titulo: string; color: string }) =>
    f < t0 ? null : (
      <g transform={`translate(${x} 1120) scale(${muelle(f, t0, 11)})`}>
        <circle r={220} fill="rgba(255,255,255,0.12)" stroke="#fff" strokeWidth={6} />
        {Array.from({ length: n }, (_, i) => {
          const a = i * 2.4 + f / 40;
          const rr = 30 + ((i * 53) % 170);
          return (
            <g key={i} transform={`translate(${Math.cos(a) * rr} ${Math.sin(a) * rr})`}>
              <circle r={16} fill={color} />
              <text y={6} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={14} fill="#fff">
                O₂
              </text>
            </g>
          );
        })}
        <text y={290} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={46} fill="#fff">
          {titulo}
        </text>
      </g>
    );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cordillera f={f} semilla="air" cielo={["#081738", "#3d6fa8"]} nubes={0.4} />
        <AbsoluteFill style={{ background: "rgba(5,15,40,0.45)" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <Pulmon x={290} n={30} t0={tte} titulo="PLAYA" color="#2fbf71" />
          <Pulmon x={790} n={10} t0={tre} titulo="CIMA" color={ROJO} />
        </svg>
      </Plano>
      <Cine f={f} vineta={0.6} />
      {f > tci && (
        <div style={{ position: "absolute", left: 340, top: 470, width: 400, padding: "10px 0", textAlign: "center", borderRadius: 24, background: "rgba(0,0,0,0.6)", border: "3px solid rgba(255,255,255,0.35)", fontFamily: SANS, fontWeight: 900 }}>
          <div style={{ fontSize: 26, color: "#cfe0ff" }}>ALTITUD</div>
          <div style={{ fontSize: 76, color: "#fff", lineHeight: 1 }}>{String(alt).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} m</div>
        </div>
      )}
      <Rotulo f={f} inicio={tte} texto="SOLO 1/3 DEL OXÍGENO" y={700} tam={60} fondo={AMARILLO} color="#1a1000" giro={-2} />
    </AbsoluteFill>
  );
};

// ---------- 3 · por encima de 8.000 m: la zona de la muerte ----------
const muerte: Fabrica = ({ en, dur }) => ({ f }) => {
  const t8 = en("8000");
  const tzo = en("zona");
  const tmu = en("muerte");
  const tad = en("adapta");
  const tag = en("aguanta");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 40 }, { z: 1.15, x: 0, y: -60 });
  const zona = tramo(f, tzo, tmu + 6);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cordillera f={f} semilla="mue" cielo={["#060f2a", "#355f94"]} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* línea de los 8.000 m y la franja roja por encima */}
          <rect x={0} y={0} width={W} height={850} fill="rgba(220,30,50,0.28)" opacity={zona} />
          <line x1={0} y1={850} x2={W * tramo(f, t8, t8 + 12)} y2={850} stroke="#fff" strokeWidth={6} strokeDasharray="22 14" />
        </svg>
        <Escalador f={f / 2} x={interpolate(f, [0, dur], [440, 500])} y={interpolate(f, [0, dur], [920, 840])} escala={0.22} acciones={[[0, "andar"]]} cara="preocupado" />
      </Plano>
      <Nieve f={f} n={90} viento={2.6} semilla="mn" />
      <Cine f={f} vineta={0.7} tinte={`rgba(200,30,60,${0.2 * zona})`} />
      <Rotulo f={f} inicio={t8} texto="8.000 m" y={870} x={200} tam={50} fondo="#fff" color="#111" giro={-2} />
      <Rotulo f={f} inicio={tzo} texto="ZONA DE LA MUERTE" y={480} tam={70} fondo={ROJO} color="#fff" giro={-2} />
      <Rotulo f={f} inicio={tad} texto="YA NO TE ADAPTAS…" y={1180} x={420} tam={48} color="#fff" />
      <Rotulo f={f} inicio={tag} texto="…SOLO AGUANTAS" y={1270} x={460} tam={56} fondo={AMARILLO} color="#1a1000" giro={2} />
    </AbsoluteFill>
  );
};

// ---------- 4 · pulsioxímetro: del 98 % a menos del 70 %, el corazón se dispara ----------
const sangre: Fabrica = ({ en, dur }) => ({ f }) => {
  const tox = en("oxigeno");
  const t98 = en("98");
  const t70 = en("70");
  const tco = en("corazon");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  const spo2 = Math.round(interpolate(f, [t98, t70 + 10], [98, 68], clamp));
  const ppm = Math.round(interpolate(f, [tco, tco + 30], [72, 140], clamp));
  const vel = interpolate(f, [tco, tco + 30], [1, 2.2], clamp);
  const ecg = Array.from({ length: 60 }, (_, i) => {
    const x = 120 + i * 14;
    const fase = ((i * 14 + f * 8 * vel) % 220) / 220;
    const y = fase > 0.45 && fase < 0.5 ? -90 : fase > 0.5 && fase < 0.55 ? 50 : Math.sin(fase * 12) * 6;
    return `${x},${1520 + y}`;
  }).join(" ");
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "radial-gradient(ellipse at 50% 45%, #13284a 0%, #061224 75%)" }}>
      <Plano cam={cam} prof={1}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* dedo con pulsioxímetro */}
          <path d="M 120 1180 L 560 1100 Q 640 1100 650 1160 Q 640 1220 560 1220 L 120 1300 Z" fill="#e8a77e" stroke="#9a6a4a" strokeWidth={6} />
          <rect x={430} y={1030} width={300} height={240} rx={40} fill="#2a2f3a" stroke="#888" strokeWidth={6} />
          <rect x={460} y={1060} width={240} height={140} rx={16} fill="#000" />
          <text x={580} y={1160} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={96} fill={spo2 < 85 ? ROJO : VERDE}>
            {f > t98 - 6 ? spo2 : "--"}
          </text>
          <polyline points={ecg} stroke={VERDE} strokeWidth={6} fill="none" opacity={tramo(f, tco - 6, tco)} />
        </svg>
      </Plano>
      <Cine f={f} vineta={0.55} />
      <Rotulo f={f} inicio={tox} texto="OXÍGENO EN SANGRE" y={470} tam={56} color="#fff" />
      <Rotulo f={f} inicio={t98} texto="98 % EN LA PLAYA" y={580} x={540} tam={42} fondo={VERDE} color="#00240f" giro={-2} />
      <Rotulo f={f} inicio={t70} texto="< 70 % EN LA CIMA" y={670} x={540} tam={42} fondo={ROJO} color="#fff" giro={2} />
      {f > tco && (
        <div style={{ position: "absolute", left: 120, top: 1620, fontFamily: SANS, fontWeight: 900, color: "#fff", fontSize: 54 }}>
          <span style={{ color: ROJO, fontSize: 60, display: "inline-block", transform: `scale(${1 + 0.15 * Math.max(0, Math.sin(f * 0.6 * vel))})` }}>♥</span> {ppm} ppm
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 5 · más glóbulos rojos: sangre espesa como jarabe, trombos ----------
const espesa: Fabrica = ({ en, dur }) => ({ f }) => {
  const tgl = en("globulos");
  const tes = en("espesa");
  const tja = en("jarabe");
  const ttr = en("trombos");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.12, x: 0, y: -20 });
  const n = Math.round(interpolate(f, [tgl, tes + 12], [18, 70], clamp));
  const vel = interpolate(f, [tes, tja + 10], [6, 1.6], clamp);
  const trombo = tramo(f, ttr, ttr + 16);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#2a0610" }}>
      <Plano cam={cam} prof={1}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* vaso sanguíneo */}
          <path d="M -40 860 Q 540 760 1120 860 L 1120 1360 Q 540 1460 -40 1360 Z" fill="#6e1020" />
          <path d="M -40 900 Q 540 800 1120 900 L 1120 1320 Q 540 1420 -40 1320 Z" fill="#9a1a2c" />
          {Array.from({ length: n }, (_, i) => {
            const x = ((random(`gx${i}`) * 1300 + f * vel * (0.8 + random(`gv${i}`) * 0.4)) % 1300) - 110;
            const y = 940 + random(`gy${i}`) * 340;
            const atasco = trombo > 0 && x > 560 && x < 760 ? trombo : 0;
            return <ellipse key={i} cx={x - atasco * 40} cy={y} rx={34} ry={22} fill={atasco > 0 ? "#5a0812" : "#e0303e"} stroke="#ff8a8a" strokeWidth={3} transform={`rotate(${random(`gr${i}`) * 60 - 30} ${x} ${y})`} />;
          })}
          {trombo > 0 && <ellipse cx={680} cy={1110} rx={140 * trombo} ry={180 * trombo} fill="rgba(60,0,10,0.75)" />}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tgl} texto="+ GLÓBULOS ROJOS" y={470} tam={64} fondo="#fff" color="#9a1a2c" giro={-2} />
      <Rotulo f={f} inicio={tes} texto="SANGRE ESPESA" y={600} tam={56} color="#fff" />
      <Rotulo f={f} inicio={tja} texto="COMO UN JARABE" y={1500} x={380} tam={50} fondo={AMARILLO} color="#1a1000" giro={2} />
      <Sello f={f} inicio={ttr} x={680} y={760} texto="TROMBO" color={ROJO} tam={70} giro={-6} />
    </AbsoluteFill>
  );
};

// ---------- 6 · el cerebro se hincha: dolor, mareo, caminas como borracho ----------
const cerebro: Fabrica = ({ en, dur }) => ({ f }) => {
  const thi = en("hincha");
  const tca = en("cabeza");
  const tma = en("mareas");
  const tbo = en("borracho");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.12, x: 0, y: -30 });
  const hincha = 1 + tramo(f, thi, thi + 20) * 0.18 + (f > thi ? Math.sin(f / 5) * 0.02 : 0);
  const mareo = f > tma ? Math.sin(f / 9) * 8 * tramo(f, tma, tma + 10) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={{ ...cam, r: mareo * 0.4 }} prof={1} filtro={f > tma ? `blur(${1.5 * tramo(f, tma, tma + 10)}px)` : undefined}>
        <Cordillera f={f} semilla="cer" cima={false} />
        <div style={{ position: "absolute", inset: 0, transform: `rotate(${mareo}deg)`, transformOrigin: "360px 1700px" }}>
          <Escalador f={f} x={360 + (f > tbo ? Math.sin(f / 7) * 40 : 0)} y={1700} escala={0.8} acciones={[[0, "reposo"], [tca, "sorpresa"], [tbo, "andar"]]} cara="preocupado" />
        </div>
      </Plano>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {/* el cerebro, en una burbuja, que se hincha contra el cráneo */}
        {f > thi - 6 && (
          <g transform={`translate(780 900) scale(${muelle(f, thi - 6, 11)})`}>
            <circle r={190} fill="rgba(255,255,255,0.92)" stroke="#555" strokeWidth={8} />
            <g transform={`scale(${hincha})`}>
              <path d="M -120 20 Q -140 -90 -40 -110 Q 0 -150 60 -110 Q 150 -90 130 10 Q 140 90 40 100 Q 0 130 -60 100 Q -140 100 -120 20 Z" fill="#f2a0b0" stroke="#b05a70" strokeWidth={6} />
              <path d="M -80 -40 q 30 -30 60 0 t 60 0 M -90 30 q 30 -30 60 0 t 60 0" stroke="#b05a70" strokeWidth={6} fill="none" />
            </g>
            {f > tca &&
              [0, 1, 2, 3].map((i) => (
                <path key={i} d={`M ${Math.cos(i * 1.6) * 210} ${Math.sin(i * 1.6) * 210} l ${Math.cos(i * 1.6) * 40} ${Math.sin(i * 1.6) * 40}`} stroke={ROJO} strokeWidth={10} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f / 3 + i)} />
              ))}
          </g>
        )}
      </svg>
      <Cine f={f} vineta={0.65} />
      <Rotulo f={f} inicio={thi} texto="EL CEREBRO SE HINCHA" y={470} tam={60} fondo={ROJO} color="#fff" giro={-2} />
      <Rotulo f={f} inicio={tca} texto="DOLOR DE CABEZA" y={1150} x={780} tam={40} color="#fff" />
      <Rotulo f={f} inicio={tbo} texto="CAMINAS COMO BORRACHO" y={620} tam={48} fondo={AMARILLO} color="#1a1000" giro={2} />
    </AbsoluteFill>
  );
};

// ---------- 7 · los pulmones se encharcan; la tos suena a burbujas ----------
const pulmones: Fabrica = ({ en, dur }) => ({ f }) => {
  const tpu = en("pulmones");
  const ten = en("encharcan");
  const tto = en("toses");
  const tbu = en("burbujas");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  const agua = tramo(f, ten, tto + 10);
  const tos = f > tto ? temblor(f, 0.4) : { x: 0, y: 0 };
  const Pulmon = ({ lado }: { lado: number }) => (
    <g transform={`translate(${540 + lado * 170} 1080) scale(${lado} 1)`}>
      <clipPath id={`pl${lado}`}>
        <path d="M 0 -280 Q 160 -280 190 -40 Q 210 180 120 260 Q 40 300 0 240 Z" />
      </clipPath>
      <path d="M 0 -280 Q 160 -280 190 -40 Q 210 180 120 260 Q 40 300 0 240 Z" fill="#f2a0b0" stroke="#b05a70" strokeWidth={8} />
      <g clipPath={`url(#pl${lado})`}>
        <rect x={-20} y={300 - agua * 380 + Math.sin(f / 6) * 6} width={260} height={600} fill="rgba(70,140,220,0.75)" />
        {f > tbu &&
          Array.from({ length: 8 }, (_, i) => {
            const t = ((f - tbu + i * 7) % 40) / 40;
            return <circle key={i} cx={40 + (i % 4) * 40} cy={260 - t * 200} r={8 + (i % 3) * 4} fill="none" stroke="#e8f6ff" strokeWidth={4} opacity={1 - t} />;
          })}
      </g>
    </g>
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "radial-gradient(ellipse at 50% 45%, #1d2f4f 0%, #07101f 75%)" }}>
      <Plano cam={{ ...cam, x: cam.x + tos.x, y: cam.y + tos.y }} prof={1}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: tramo(f, tpu - 6, tpu + 4) }}>
          <path d="M 540 700 L 540 860 M 540 860 L 420 940 M 540 860 L 660 940" stroke="#d98a9a" strokeWidth={30} strokeLinecap="round" />
          <Pulmon lado={-1} />
          <Pulmon lado={1} />
        </svg>
      </Plano>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tpu} texto="LOS PULMONES…" y={470} tam={64} color="#fff" />
      <Rotulo f={f} inicio={ten} texto="SE ENCHARCAN" y={580} tam={60} fondo={AZUL} color="#002" giro={-2} />
      <Rotulo f={f} inicio={tbu} texto="«COF… GLUP GLUP»" y={1440} x={400} tam={50} fondo="#fff" color="#123" giro={2} />
    </AbsoluteFill>
  );
};

// ---------- 8 · sin hambre, duermes fatal y el agua hierve a 70 °C ----------
const hambre: Fabrica = ({ en, dur }) => ({ f }) => {
  const tha = en("hambre");
  const tdu = en("fatal");
  const thi = en("hierve");
  const t70 = en("70");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  const temp = Math.round(interpolate(f, [thi, t70 + 10], [20, 70], clamp));
  const Tarjeta = ({ t0, x, y, texto, children }: { t0: number; x: number; y: number; texto: string; children: React.ReactNode }) =>
    f < t0 ? null : (
      <div style={{ position: "absolute", left: x - 170, top: y - 170, width: 340, height: 360, borderRadius: 40, background: "rgba(5,15,35,0.85)", border: "4px solid rgba(255,255,255,0.35)", transform: `scale(${muelle(f, t0, 10)})` }}>
        <svg width={340} height={260} style={{ position: "absolute", left: 0, top: 10 }}>
          {children}
        </svg>
        <div style={{ position: "absolute", left: 0, bottom: 24, width: 340, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 36, color: "#fff", lineHeight: 1.1 }}>{texto}</div>
      </div>
    );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cordillera f={f} semilla="ham" cielo={["#071433", "#2f5f97"]} />
        <AbsoluteFill style={{ background: "rgba(0,8,25,0.4)" }} />
      </Plano>
      <Nieve f={f} n={50} viento={1} semilla="hn" />
      <Cine f={f} vineta={0.6} />
      <Tarjeta t0={tha} x={290} y={760} texto="SIN HAMBRE">
        <ellipse cx={170} cy={140} rx={120} ry={50} fill="#eee" />
        <ellipse cx={170} cy={132} rx={80} ry={30} fill="#c98a4a" />
        <line x1={70} y1={40} x2={270} y2={220} stroke={ROJO} strokeWidth={16} strokeLinecap="round" />
      </Tarjeta>
      <Tarjeta t0={tdu} x={790} y={760} texto="DUERMES FATAL">
        <path d="M 60 220 L 170 60 L 280 220 Z" fill={PLUMAS} />
        <circle cx={260} cy={50} r={26} fill="#f4f1e4" />
        <text x={170} y={140} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={60} fill="#fff">
          {Math.floor(f / 10) % 2 ? "Z?" : "Z!"}
        </text>
      </Tarjeta>
      <Tarjeta t0={thi} x={540} y={1240} texto={`EL AGUA HIERVE A ${temp} °C`}>
        <rect x={80} y={110} width={180} height={110} rx={14} fill="#888" />
        <rect x={60} y={100} width={220} height={20} rx={8} fill="#aaa" />
        {Array.from({ length: 6 }, (_, i) => {
          const t = ((f + i * 9) % 54) / 54;
          return <circle key={i} cx={110 + i * 24} cy={100 - t * 80} r={6 + t * 8} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - t} />;
        })}
      </Tarjeta>
      <Rotulo f={f} inicio={t70} texto="(EN CASA, A 100 °C)" y={1460} tam={36} color="#cfe0ff" />
    </AbsoluteFill>
  );
};

// ---------- 9 · 1978: Messner y Habeler, en la cima sin oxígeno ----------
const messner: Fabrica = ({ en, dur }) => ({ f }) => {
  const t78 = en("1978");
  const tme = en("messner");
  const tha = en("habeler");
  const tci = en("cima");
  const tim = en("imposible");
  const cam = mover(f, 0, dur, { z: 1.15, x: 0, y: 60 }, { z: 1.0, x: 0, y: 0 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <AbsoluteFill style={{ background: "linear-gradient(#0a1c46 0%, #4f86c6 55%, #e8f0f8 100%)" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 7 }, (_, i) => (
            <ellipse key={i} cx={((i * 190 + f * 0.6) % 1400) - 160} cy={1400 + (i % 3) * 60} rx={240} ry={60} fill="#fff" opacity={0.8} />
          ))}
          {/* la cima vista de cerca */}
          <path d="M -40 1940 L -40 1500 L 540 1180 L 1120 1520 L 1120 1940 Z" fill="#f2f6fb" />
          <path d="M 540 1180 L 700 1300 L 640 1500 L 560 1340 Z" fill="#c9d6e4" />
          {f > tci && (
            <g>
              <line x1={540} y1={1180} x2={540} y2={1040} stroke="#333" strokeWidth={6} />
              {["#ff3b4e", "#ffd23f", "#38e07b", "#4fb4ff", "#fff"].map((c, i) => (
                <path key={i} d={`M ${540 + i * 34} ${1060 + Math.sin(f / 5 + i) * 6} l 30 ${8 + Math.sin(f / 4 + i) * 4} l -2 30 l -30 -8 Z`} fill={c} />
              ))}
            </g>
          )}
        </svg>
        {f > tme && <Escalador f={f} x={430} y={1250} escala={0.42} acciones={[[0, "reposo"], [tci, "celebrar"]]} cara="feliz" />}
        {f > tha && <Yo f={f + 9} x={660} y={1270} escala={0.42} acciones={[[0, "reposo"], [tci, "celebrar"]]} cara="euforico" sudadera="#2b6cd9" sombra={false} />}
      </Plano>
      <Nieve f={f} n={40} viento={1.6} semilla="msn" />
      <Cine f={f} vineta={0.5} />
      <Rotulo f={f} inicio={t78} texto="1978" y={460} x={250} tam={90} fondo={AMARILLO} color="#1a1000" giro={-3} />
      <Rotulo f={f} inicio={tme} texto="REINHOLD MESSNER" y={470} x={700} tam={40} fondo={PLUMAS} color="#fff" giro={2} />
      <Rotulo f={f} inicio={tha} texto="PETER HABELER" y={560} x={720} tam={40} fondo="#2b6cd9" color="#fff" giro={-1} />
      <Rotulo f={f} inicio={tci} texto="¡SIN OXÍGENO!" y={700} tam={80} color="#fff" />
      {f > tim && (
        <div style={{ position: "absolute", left: 540, top: 900, transform: `translate(-50%, 0) rotate(-6deg) scale(${muelle(f, tim, 9)})`, padding: "8px 34px", border: `8px solid ${ROJO}`, borderRadius: 20, background: "rgba(255,255,255,0.92)", fontFamily: SANS, fontWeight: 900, fontSize: 72, color: ROJO }}>
          <span style={{ textDecoration: f > tim + 12 ? "line-through" : "none", textDecorationThickness: 10 }}>«IMPOSIBLE»</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 10 · 1980: Messner, otra vez sin oxígeno y completamente solo ----------
const solo: Fabrica = ({ en, dur }) => ({ f }) => {
  const tdo = en("dos");
  const tme = en("messner");
  const tso = en("solo");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.3, x: 0, y: 180 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cordillera f={f} semilla="sol" cielo={["#040a1e", "#28508a"]} />
        <Escalador f={f} x={540} y={700} escala={0.16} acciones={[[0, "andar"], [tso, "celebrar"]]} cara="feliz" />
      </Plano>
      <Nieve f={f} n={90} viento={2.4} semilla="sn" />
      <Cine f={f} vineta={0.7} />
      <Rotulo f={f} inicio={tdo} texto="1980" y={460} tam={90} fondo={AMARILLO} color="#1a1000" giro={-3} />
      <Rotulo f={f} inicio={tme} texto="MESSNER, OTRA VEZ" y={610} tam={50} color="#fff" />
      {f > tso && (
        <div style={{ position: "absolute", left: 0, top: 1080, width: W, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 200, color: "#fff", letterSpacing: 10, textShadow: "0 10px 40px rgba(0,0,0,0.8)", transform: `scale(${muelle(f, tso, 10)})` }}>
          SOLO
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 11 · los sherpas: miles de años en las alturas ----------
const sherpas: Fabrica = ({ en, dur }) => ({ f }) => {
  const tsh = en("sherpas");
  const tmi = en("miles");
  const tal = en("alturas");
  const tox = en("oxigeno");
  const cam = mover(f, 0, dur, { z: 1.0, x: -20, y: 0 }, { z: 1.12, x: 20, y: -30 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cordillera f={f} semilla="she" cima={false} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* banderas de oración */}
          <path d="M -20 1100 Q 540 1240 1100 1080" stroke="#555" strokeWidth={4} fill="none" />
          {Array.from({ length: 14 }, (_, i) => {
            const x = 30 + i * 76;
            const y = 1100 + Math.sin((i / 13) * Math.PI) * 120 - 10;
            return <rect key={i} x={x} y={y} width={50} height={60} fill={["#4fb4ff", "#fff", "#ff3b4e", "#38e07b", "#ffd23f"][i % 5]} transform={`rotate(${Math.sin(f / 6 + i) * 8} ${x + 25} ${y})`} />;
          })}
        </svg>
        <Yo f={f} x={380} y={1700} escala={0.8} acciones={[[0, "reposo"], [tox, "contento"]]} cara="feliz" sudadera="#b8322a" piel="#c98a5e" sombra={false} />
      </Plano>
      <Cine f={f} vineta={0.55} />
      <Rotulo f={f} inicio={tsh} texto="LOS SHERPAS" y={470} tam={80} fondo={AMARILLO} color="#1a1000" giro={-2} />
      <Rotulo f={f} inicio={tmi} texto="MILES DE AÑOS" y={620} x={360} tam={50} color="#fff" />
      <Rotulo f={f} inicio={tal} texto="EN LAS ALTURAS" y={700} x={640} tam={50} color="#fff" />
      {f > tox && (
        <div style={{ position: "absolute", left: 600, top: 900, width: 380, padding: "16px 0", textAlign: "center", borderRadius: 26, background: "rgba(0,30,10,0.8)", border: `4px solid ${VERDE}`, fontFamily: SANS, fontWeight: 900, transform: `scale(${muelle(f, tox, 10)})` }}>
          <div style={{ fontSize: 30, color: "#cfffdc" }}>APROVECHAN MEJOR</div>
          <div style={{ fontSize: 80, color: VERDE, lineHeight: 1 }}>EL O₂</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 12 · mito 1: «si estás en forma no te afecta» ----------
const mito1: Fabrica = ({ en, dur }) => ({ f }) => {
  const tmi = en("mito");
  const tfo = en("forma");
  const tfa = en("falso");
  const tat = en("atletas");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cordillera f={f} semilla="mi1" cima={false} />
        <Yo f={f} x={400} y={1680} escala={0.85} acciones={[[0, "contento"], [tfa, "triste"]]} cara={f > tfa ? "preocupado" : "picaro"} sudadera="#2b6cd9" piel={f > tat ? "#c8d0e0" : undefined} sombra={false} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* medalla de atleta */}
          {f > tfo && (
            <g transform={`translate(400 1300) scale(${muelle(f, tfo, 10)})`}>
              <path d="M -30 -80 L 0 0 L 30 -80" stroke={ROJO} strokeWidth={16} fill="none" />
              <circle r={36} fill={AMARILLO} stroke="#b08a00" strokeWidth={6} />
            </g>
          )}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tmi} texto="MITO Nº 1" y={460} tam={80} fondo={ROJO} color="#fff" giro={-3} />
      <Rotulo f={f} inicio={tfo} texto={"«SI ESTÁS EN FORMA,\nNO TE AFECTA»"} y={590} tam={48} color="#fff" />
      {f > tfa && <Marca f={f} inicio={tfa} x={760} y={1000} tam={240} tipo="x" />}
      <Sello f={f} inicio={tfa} x={760} y={1250} texto="FALSO" color={ROJO} tam={80} giro={-8} />
      <Rotulo f={f} inicio={tat} texto="TAMBIÉN A LOS ATLETAS" y={830} tam={44} fondo="#fff" color="#123" giro={2} />
    </AbsoluteFill>
  );
};

// ---------- 13 · mito 2: «subir del tirón» → subir y bajar durante semanas ----------
const mito2: Fabrica = ({ en, dur }) => ({ f }) => {
  const tmi = en("mito");
  const tti = en("tiron");
  const tfa = en("falso");
  const tsu = en("suben");
  const tse = en("semanas");
  const tac = en("acostumbre");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.06, x: 0, y: -20 });
  // perfil de aclimatación: campos base y rotaciones (sube, baja, sube más…)
  const zig: [number, number][] = [[120, 1560], [260, 1260], [330, 1440], [470, 1080], [540, 1300], [690, 900], [760, 1120], [920, 700]];
  const avance = tramo(f, tsu, tac + 10);
  const n = Math.max(1, Math.round(avance * (zig.length - 1)));
  const tramoZig = zig.slice(0, n + 1);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(#0b1f4a, #2c5a8e)" }}>
      <Plano cam={cam} prof={1}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {[1560, 1260, 960, 700].map((y, i) => (
            <g key={i}>
              <line x1={80} y1={y} x2={1000} y2={y} stroke="rgba(255,255,255,0.15)" strokeWidth={2} />
              <text x={90} y={y - 10} fontFamily={SANS} fontWeight={900} fontSize={26} fill="rgba(255,255,255,0.5)">
                {["5.300 m", "6.400 m", "7.400 m", "8.849 m"][i]}
              </text>
            </g>
          ))}
          {/* lo que no hay que hacer: del tirón */}
          {f > tti && <line x1={120} y1={1560} x2={120 + tramo(f, tti, tti + 12) * 800} y2={1560 - tramo(f, tti, tti + 12) * 860} stroke="rgba(255,255,255,0.5)" strokeWidth={10} strokeDasharray="20 16" />}
          {f > tfa && <line x1={400} y1={1060} x2={600} y2={1260} stroke={ROJO} strokeWidth={18} strokeLinecap="round" opacity={tramo(f, tfa, tfa + 6)} />}
          {/* lo que sí: subir y bajar */}
          {f > tsu && <polyline points={tramoZig.map((p) => p.join(",")).join(" ")} stroke={AMARILLO} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
          {f > tsu && <circle cx={tramoZig[tramoZig.length - 1][0]} cy={tramoZig[tramoZig.length - 1][1]} r={18} fill={PLUMAS} stroke="#fff" strokeWidth={5} />}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.55} />
      <Rotulo f={f} inicio={tmi} texto="MITO Nº 2" y={460} tam={80} fondo={ROJO} color="#fff" giro={-3} />
      <Rotulo f={f} inicio={tti} texto="«SUBE DEL TIRÓN»" y={590} tam={52} color="#fff" />
      <Rotulo f={f} inicio={tse} texto="SUBIR Y BAJAR DURANTE SEMANAS" y={1640} x={460} tam={38} fondo={AMARILLO} color="#1a1000" giro={-2} />
    </AbsoluteFill>
  );
};

// ---------- 14 · el único remedio: bajar ----------
const bajar: Fabrica = ({ en, dur }) => ({ f }) => {
  const tma = en("marea");
  const tre = en("remedio");
  const tba = en("bajar");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: -60 }, { z: 1.1, x: 0, y: 60 });
  const baja = tramo(f, tba, dur);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cordillera f={f} semilla="baj" />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {f > tba && <path d="M 560 700 Q 420 1000 320 1400" stroke={VERDE} strokeWidth={22} fill="none" strokeDasharray="40 24" strokeDashoffset={-f * 4} strokeLinecap="round" />}
          {f > tba && <path d="M 280 1360 L 320 1440 L 380 1380" stroke={VERDE} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
        <Escalador f={f} x={interpolate(baja, [0, 1], [540, 360])} y={interpolate(baja, [0, 1], [760, 1360])} escala={0.24} acciones={[[0, "reposo"], [tma, "triste"], [tba, "andar"]]} cara="preocupado" mirar="izquierda" />
      </Plano>
      <Nieve f={f} n={60} viento={1.8} semilla="bn" />
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tma} texto="¿SE MAREA? ¿SE TAMBALEA?" y={470} tam={50} color="#fff" />
      <Rotulo f={f} inicio={tre} texto="EL ÚNICO REMEDIO:" y={600} tam={54} fondo="#fff" color="#123" giro={-2} />
      {f > tba && (
        <div style={{ position: "absolute", left: 0, top: 780, width: W, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 150, color: VERDE, textShadow: "0 10px 30px rgba(0,0,0,0.6)", transform: `scale(${muelle(f, tba, 10)})` }}>
          ¡BAJAR! ⬇
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 15 · final: a 200 m de la cima, ¿sigues o das la vuelta? ----------
const final: Fabrica = ({ en, dur }) => ({ f }) => {
  const t200 = en("200");
  const tq = en("haces");
  const ta = en("a", 2); // la 1ª «a» es la de «a 200 metros»
  const tb = en("b");
  const tco = en("comenta");
  const ts = en("sigueme");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cordillera f={f} semilla="fin" cielo={["#1a0f3a", "#e0866a"]} />
        <Escalador f={f} x={250} y={1720} escala={0.5} acciones={[[0, "reposo"], [tq, "pensar"]]} cara="preocupado" />
      </Plano>
      <Nieve f={f} n={60} viento={2} semilla="fn" />
      <Cine f={f} vineta={0.7} />
      <Rotulo f={f} inicio={t200} texto="A 200 m DE LA CIMA" y={500} tam={56} fondo={AMARILLO} color="#1a1000" giro={-2} />
      <Rotulo f={f} inicio={tq} texto="¿QUÉ HACES?" y={620} tam={100} color="#fff" />
      <Opcion f={f} inicio={ta} letra="A" texto={"Sigues hasta la cima"} color={ROJO} y={820} marcada={f > tco && Math.floor(f / 12) % 2 === 0} />
      <Opcion f={f} inicio={tb} letra="B" texto={"Das la vuelta"} color="#2b6cd9" y={980} marcada={f > tco && Math.floor(f / 12) % 2 === 1} />
      <Rotulo f={f} inicio={tco} texto="COMENTA A o B" y={1140} x={440} tam={60} color={AMARILLO} />
      {f > ts && (
        <div style={{ position: "absolute", left: 600, top: 1260, transform: `translateX(-50%) scale(${muelle(f, ts, 9)})`, padding: "18px 44px", borderRadius: 60, background: f > ts + 8 ? "#2a3550" : ROJO, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 52, whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.5)" }}>
          {f > ts + 8 ? "SIGUIENDO ✓" : "SEGUIR"}
        </div>
      )}
    </AbsoluteFill>
  );
};

const FABRICAS: Record<Ilustracion, Fabrica> = { gancho, aire, muerte, sangre, espesa, cerebro, pulmones, hambre, messner, solo, sherpas, mito1, mito2, bajar, final };

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> =>
  Object.fromEntries((Object.keys(FABRICAS) as Ilustracion[]).map((k) => [k, FABRICAS[k](esc[k])])) as Record<Ilustracion, Dibujo>;
