// «11 días sin dormir» — versión cine, como la cueva, el mar y la selva: planos completos, cámara siempre en movimiento,
// habitación de noche con la luz azul del móvil, reloj que corre, viñeta y grano. Todo 2D. Cada elemento entra en su palabra.
// Zona libre: el avatar ocupa la esquina inferior derecha (x > 720, y > 1420) y los subtítulos la franja de arriba (y≈200–420).
import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Calima, Cine, mover, Opcion, Plano, Yo } from "../Desierto/Ilustraciones";
import { Dibujo } from "../comun/tipos";
import { AMARILLO, clamp, H, Marca, muelle, ROJO, Rotulo, SANS, Sello, tramo, VERDE, W } from "../Frio/Piezas";
import type { Escenario, Ilustracion } from "./escenas";

type Fabrica = (e: Escenario) => Dibujo;
const AZUL = "#4fb4ff";
const MORADO = "#8a5cff";

// ---------- el dormitorio de noche: ventana con luna, cama, mesilla con reloj digital ----------
const Cuarto: React.FC<{ f: number; luz?: number; hora?: string; cama?: boolean }> = ({ f, luz = 0.35, hora = "03:47", cama = true }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(#1a1c3a 0%, #2a2c55 55%, #1c1a33 56%, #121022 100%)" }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {/* ventana */}
      <rect x={600} y={480} width={380} height={460} rx={10} fill="#0a1030" stroke="#3a3c66" strokeWidth={16} />
      {Array.from({ length: 30 }, (_, i) => (
        <circle key={i} cx={615 + random(`ve${i}`) * 350} cy={495 + random(`vf${i}`) * 430} r={1.5 + random(`vr${i}`) * 2} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 12 + i))} />
      ))}
      <circle cx={880} cy={580} r={46} fill="#f4f1e4" />
      <circle cx={900} cy={570} r={40} fill="#0a1030" />
      <line x1={790} y1={480} x2={790} y2={940} stroke="#3a3c66" strokeWidth={10} />
      <line x1={600} y1={710} x2={980} y2={710} stroke="#3a3c66" strokeWidth={10} />
      {/* luz de la luna en el suelo */}
      <path d="M 600 1080 L 980 1080 L 1080 1500 L 520 1500 Z" fill="rgba(180,200,255,0.06)" />
      {cama && (
        <g>
          <rect x={60} y={1320} width={620} height={200} rx={20} fill="#3a2a5a" />
          <rect x={60} y={1260} width={620} height={90} rx={30} fill="#d8d4ec" />
          <rect x={80} y={1200} width={200} height={90} rx={40} fill="#fff" />
          <rect x={40} y={1100} width={40} height={460} rx={10} fill="#5a3a2a" />
        </g>
      )}
      {/* mesilla con reloj */}
      <rect x={720} y={1380} width={200} height={180} rx={12} fill="#5a3a2a" />
      <rect x={740} y={1310} width={160} height={70} rx={12} fill="#111" />
      <text x={820} y={1362} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={48} fill={ROJO}>
        {hora}
      </text>
    </svg>
    <AbsoluteFill style={{ background: `rgba(5,5,20,${0.55 - luz})` }} />
  </>
);

// reloj digital grande que corre (horas despierto)
const horaDe = (minutos: number) => {
  const m = Math.floor(minutos) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

// ---------- 1 · gancho: tú con los ojos como platos y el reloj volando ----------
const gancho: Fabrica = ({ en, dur }) => ({ f }) => {
  const t11 = en("11");
  const tdo = en("dormir");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.25, x: 60, y: -60 });
  const horas = interpolate(f, [0, dur], [0, 264], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cuarto f={f} hora={horaDe(23 * 60 + horas * 60)} />
        <Yo f={f} x={380} y={1300} escala={0.65} acciones={[[0, "reposo"], [tdo, "alarma"]]} cara="sorpresa" sudadera={MORADO} sombra={false} />
      </Plano>
      <Cine f={f} vineta={0.65} tinte="rgba(60,80,200,0.25)" />
      <Rotulo f={f} inicio={0} texto={"¿QUÉ LE PASA\nA TU CUERPO…"} y={220} tam={100} color="#fff" />
      <Rotulo f={f} inicio={t11} texto="11 DÍAS" y={480} tam={110} color="#1a1000" fondo={AMARILLO} giro={-2} />
      <Rotulo f={f} inicio={tdo} texto="SIN DORMIR" y={650} tam={84} color="#fff" />
      {f > t11 && (
        <div style={{ position: "absolute", left: 100, top: 1580, fontFamily: SANS, fontWeight: 900, fontSize: 46, color: "#fff", textShadow: "0 4px 14px #000" }}>
          DESPIERTO: <span style={{ color: ROJO }}>{Math.round(horas)} h</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 2 · tras un día despierto, el cerebro va como si hubieras bebido ----------
const bebido: Fabrica = ({ en, dur }) => ({ f }) => {
  const tdi = en("dia");
  const tce = en("cerebro");
  const tbe = en("bebido");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  const mareo = f > tbe ? Math.sin(f / 8) * 5 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={{ ...cam, r: mareo * 0.3 }} prof={1} filtro={f > tbe ? "blur(1.2px)" : undefined}>
        <Cuarto f={f} luz={0.45} cama={false} hora="23:00" />
        <div style={{ position: "absolute", inset: 0, transform: `rotate(${mareo}deg)`, transformOrigin: "320px 1700px" }}>
          <Yo f={f} x={320} y={1700} escala={0.85} acciones={[[0, "reposo"], [tbe, "andar"]]} cara="preocupado" sudadera={MORADO} sombra={false} />
        </div>
      </Plano>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {f > tce && (
          <g transform={`translate(760 1000) scale(${muelle(f, tce, 10)})`}>
            <text x={-170} y={20} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={80} fill="#fff">
              24 h
            </text>
            <text x={-40} y={20} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={80} fill={AMARILLO}>
              =
            </text>
          </g>
        )}
        {f > tbe && (
          <g transform={`translate(840 1010) scale(${muelle(f, tbe, 10)}) rotate(${Math.sin(f / 6) * 8})`}>
            <path d="M -60 -110 L 60 -110 L 50 70 L -50 70 Z" fill="rgba(255,200,60,0.85)" stroke="#fff" strokeWidth={6} />
            <ellipse cx={0} cy={-110} rx={64} ry={22} fill="#fff" />
            <path d="M 60 -70 Q 110 -60 100 0 Q 95 30 55 30" stroke="#fff" strokeWidth={10} fill="none" />
          </g>
        )}
      </svg>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tdi} texto="1 DÍA DESPIERTO" y={470} tam={66} fondo="#fff" color="#222" giro={-2} />
      <Rotulo f={f} inicio={tbe} texto="COMO SI HUBIERAS BEBIDO" y={600} tam={50} fondo={AMARILLO} color="#1a1000" giro={2} />
    </AbsoluteFill>
  );
};

// ---------- 3 · microsueños: la pantalla se va a negro unos segundos ----------
const microsueno: Fabrica = ({ en, dur }) => ({ f }) => {
  const tmi = en("microsuenos");
  const tse = en("segundos");
  const tab = en("abiertos");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.12, x: 0, y: -30 });
  // apagones: negro total a ratos
  const apagon = f > tmi && ((f - tmi) % 34 < 7 || (f > tse && (f - tse) % 22 < 5)) ? 1 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <AbsoluteFill style={{ background: "linear-gradient(#1b1f3a, #0e1022)" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* escritorio y portátil con luz azul */}
          <rect x={0} y={1440} width={W} height={60} fill="#5a3a2a" />
          <rect x={430} y={1120} width={480} height={300} rx={20} fill="#222" />
          <rect x={450} y={1140} width={440} height={260} rx={10} fill="#9fd0ff" opacity={0.9} />
          <rect x={390} y={1420} width={560} height={26} rx={10} fill="#333" />
          <path d="M 450 1400 L 0 1940 L 1080 1940 L 890 1400 Z" fill="rgba(140,200,255,0.06)" />
        </svg>
        <Yo f={f} x={250} y={1700} escala={0.8} acciones={[[0, "pulsar"], [tab, "reposo"]]} cara="serio" sudadera={MORADO} mirar="derecha" sombra={false} />
      </Plano>
      <AbsoluteFill style={{ background: "#000", opacity: apagon }} />
      {apagon > 0 && (
        <div style={{ position: "absolute", left: 0, top: 900, width: W, textAlign: "center", fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 60, color: "#555" }}>
          zzz…
        </div>
      )}
      <Cine f={f} vineta={0.65} />
      <Rotulo f={f} inicio={tmi} texto="MICROSUEÑOS" y={470} tam={80} fondo={MORADO} color="#fff" giro={-2} />
      <Rotulo f={f} inicio={tse} texto="TE APAGAS UNOS SEGUNDOS" y={620} tam={48} color="#fff" />
      <Rotulo f={f} inicio={tab} texto="¡CON LOS OJOS ABIERTOS!" y={720} tam={48} fondo={AMARILLO} color="#1a1000" giro={2} />
    </AbsoluteFill>
  );
};

// ---------- 4 · sin dormir, el cerebro no se limpia y la basura se acumula ----------
const basura: Fabrica = ({ en, dur }) => ({ f }) => {
  const tce = en("cerebro");
  const tli = en("limpia");
  const tba = en("basura");
  const tac = en("acumula");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.12, x: 0, y: -20 });
  const n = Math.round(interpolate(f, [tba - 6, tac + 20], [4, 60], clamp));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "radial-gradient(ellipse at 50% 50%, #241a40 0%, #0b0818 75%)" }}>
      <Plano cam={cam} prof={1}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(540 1050)" opacity={tramo(f, tce - 6, tce + 4)}>
            <path d="M -330 40 Q -380 -230 -120 -300 Q 0 -390 160 -300 Q 400 -230 350 30 Q 380 230 120 270 Q 0 330 -160 270 Q -380 260 -330 40 Z" fill="#f2a0b0" stroke="#b05a70" strokeWidth={10} />
            {[-160, -40, 80, 200].map((x, i) => (
              <path key={i} d={`M ${x - 80} ${-120 + i * 60} q 40 -50 80 0 t 80 0`} stroke="#b05a70" strokeWidth={9} fill="none" />
            ))}
            {/* la basura (proteínas de desecho) que se va acumulando */}
            {Array.from({ length: n }, (_, i) => {
              const a = random(`ba${i}`) * Math.PI * 2;
              const rr = random(`bb${i}`) * 260;
              return <circle key={i} cx={Math.cos(a) * rr} cy={Math.sin(a) * rr * 0.75 + Math.sin(f / 10 + i) * 4} r={10 + random(`bc${i}`) * 12} fill="#6b5a2a" stroke="#3a2e10" strokeWidth={3} />;
            })}
          </g>
          {/* el «camión de limpieza» que no llega a pasar */}
          {f > tli && (
            <g transform={`translate(${interpolate(f, [tli, tli + 30], [-200, 140], clamp)} 1480)`}>
              <rect x={-90} y={-70} width={150} height={80} rx={10} fill={AZUL} />
              <rect x={60} y={-50} width={60} height={60} rx={8} fill="#2a7ad8" />
              <circle cx={-50} cy={16} r={20} fill="#222" />
              <circle cx={80} cy={16} r={20} fill="#222" />
              <line x1={-120} y1={-110} x2={140} y2={50} stroke={ROJO} strokeWidth={16} strokeLinecap="round" opacity={tramo(f, tli + 20, tli + 26)} />
            </g>
          )}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tli} texto="EL CEREBRO NO SE LIMPIA" y={470} tam={56} fondo="#fff" color="#222" giro={-2} />
      <Rotulo f={f} inicio={tba} texto="LA BASURA SE ACUMULA" y={1460} x={640} tam={44} fondo="#6b5a2a" color="#fff" giro={2} />
    </AbsoluteFill>
  );
};

// ---------- 5 · bajan las defensas y te entra hambre de dulce ----------
const defensas: Fabrica = ({ en, dur }) => ({ f }) => {
  const tde = en("defensas");
  const tha = en("hambre");
  const tdu = en("dulce");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  const escudo = interpolate(f, [tde, tde + 30], [100, 30], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cuarto f={f} luz={0.4} cama={false} hora="04:12" />
        <Yo f={f} x={330} y={1700} escala={0.85} acciones={[[0, "reposo"], [tdu, "contento"]]} cara={f > tdu ? "picaro" : "triste"} sudadera={MORADO} sombra={false} />
      </Plano>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {/* escudo que se resquebraja */}
        {f > tde && (
          <g transform={`translate(780 960) scale(${muelle(f, tde, 10)})`}>
            <path d="M 0 -150 L 130 -100 Q 130 80 0 160 Q -130 80 -130 -100 Z" fill={escudo > 50 ? VERDE : ROJO} opacity={0.4 + escudo / 200} stroke="#fff" strokeWidth={8} />
            {escudo < 80 && <path d="M -20 -150 L 10 -60 L -30 10 L 20 90" stroke="#fff" strokeWidth={8} fill="none" />}
            <text y={30} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={64} fill="#fff">
              {Math.round(escudo)}%
            </text>
          </g>
        )}
        {/* dulces que llueven */}
        {f > tha &&
          Array.from({ length: 10 }, (_, i) => {
            const t0 = tha + i * 3;
            if (f < t0) return null;
            const y = interpolate(f, [t0, t0 + 20], [-100, 1150 + (i % 3) * 120], clamp);
            const x = 160 + i * 80;
            return i % 2 ? (
              <g key={i} transform={`translate(${x} ${y})`}>
                <circle r={38} fill="#e8a060" />
                <circle r={14} fill="#2a1a3a" />
                <circle r={34} fill="none" stroke="#ff7ab0" strokeWidth={12} strokeDasharray="10 8" />
              </g>
            ) : (
              <g key={i} transform={`translate(${x} ${y}) rotate(${i * 30})`}>
                <rect x={-40} y={-16} width={80} height={32} rx={12} fill="#ff4f8a" />
                <path d="M -40 0 l -22 -16 l 0 32 Z M 40 0 l 22 -16 l 0 32 Z" fill="#ff9ac0" />
              </g>
            );
          })}
      </svg>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tde} texto="DEFENSAS BAJO MÍNIMOS" y={470} tam={56} fondo={ROJO} color="#fff" giro={-2} />
      <Rotulo f={f} inicio={tdu} texto="HAMBRE DE DULCE" y={600} tam={60} fondo="#ff9ac0" color="#3a0a20" giro={2} />
    </AbsoluteFill>
  );
};

// ---------- 6 · al tercer día, alucinaciones ----------
const alucina: Fabrica = ({ en, dur }) => ({ f }) => {
  const tte = en("tercer");
  const tal = en("alucinaciones");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.15, x: 0, y: -40 });
  const fuerza = tramo(f, tal - 6, tal + 20);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Calima id="calima-insomnio" f={f} fuerza={fuerza * 40} />
      <Plano cam={cam} prof={1} filtro={fuerza > 0 ? "url(#calima-insomnio)" : undefined}>
        <Cuarto f={f} luz={0.3} hora="DÍA 3" />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* sombras que parecen figuras */}
          {[[220, 1000], [880, 1100], [560, 860]].map(([x, y], i) => (
            <g key={i} opacity={fuerza * (0.4 + 0.4 * Math.sin(f / 5 + i * 2))} transform={`translate(${x} ${y})`}>
              <ellipse cx={0} cy={0} rx={60} ry={180} fill="#000" />
              <circle cx={0} cy={-200} r={50} fill="#000" />
              <circle cx={-16} cy={-206} r={7} fill={ROJO} />
              <circle cx={16} cy={-206} r={7} fill={ROJO} />
            </g>
          ))}
          {/* colores que no existen */}
          {fuerza > 0 &&
            Array.from({ length: 8 }, (_, i) => (
              <circle key={i} cx={random(`hx${i}`) * W} cy={600 + random(`hy${i}`) * 1000} r={30 + 20 * Math.sin(f / 6 + i)} fill={["#ff4fd8", "#4fffe0", "#ffe04f"][i % 3]} opacity={0.25 * fuerza} />
            ))}
        </svg>
        <Yo f={f} x={380} y={1300} escala={0.6} acciones={[[0, "reposo"], [tal, "alarma"]]} cara="sorpresa" sudadera={MORADO} sombra={false} />
      </Plano>
      <Cine f={f} vineta={0.75} tinte="rgba(140,60,200,0.3)" />
      <Rotulo f={f} inicio={tte} texto="DÍA 3" y={470} tam={100} fondo={AMARILLO} color="#1a1000" giro={-3} />
      <Rotulo f={f} inicio={tal} texto="ALUCINACIONES" y={640} tam={74} color="#fff" />
    </AbsoluteFill>
  );
};

// ---------- 7 · 1964: Randy Gardner, 17 años, 11 días sin dormir ----------
const randy: Fabrica = ({ en, dur }) => ({ f }) => {
  const t64 = en("1964");
  const tra = en("randy");
  const t17 = en("17");
  const t11 = en("11");
  const cam = mover(f, 0, dur, { z: 1.12, x: 0, y: -30 }, { z: 1.0, x: 0, y: 20 });
  const dias = Math.round(interpolate(f, [t11 - 8, t11 + 24], [1, 11], clamp));
  const sepia = "sepia(0.6) saturate(0.8)";
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1} filtro={sepia}>
        <AbsoluteFill style={{ background: "linear-gradient(#5a6a7a 0%, #8a9aaa 55%, #6a5a4a 56%, #3a2e22 100%)" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* pizarra de la feria de ciencias */}
          <rect x={540} y={880} width={460} height={340} rx={10} fill="#1e3a2a" stroke="#8a6a3a" strokeWidth={14} />
          <text x={770} y={960} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={34} fill="#e8e8d8">
            FERIA DE CIENCIAS
          </text>
          <text x={770} y={1020} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={30} fill="#e8e8d8">
            ¿Cuánto aguanta
          </text>
          <text x={770} y={1060} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={900} fontSize={30} fill="#e8e8d8">
            sin dormir?
          </text>
          {/* rayitas de los días en la pizarra */}
          {Array.from({ length: Math.max(0, dias) }, (_, i) => (
            <line key={i} x1={600 + i * 34} y1={1110} x2={600 + i * 34} y2={1180} stroke="#fff" strokeWidth={6} />
          ))}
        </svg>
        <Yo f={f} x={300} y={1700} escala={0.85} acciones={[[0, "reposo"], [t11, "contento"]]} cara="serio" sudadera="#c0392b" sombra={false} />
      </Plano>
      <Cine f={f} vineta={0.65} />
      <Rotulo f={f} inicio={t64} texto="1964" y={460} x={250} tam={90} fondo={AMARILLO} color="#1a1000" giro={-3} />
      <Rotulo f={f} inicio={tra} texto="RANDY GARDNER" y={480} x={700} tam={48} fondo="#fff" color="#111" giro={2} />
      <Rotulo f={f} inicio={t17} texto="17 AÑOS" y={580} x={720} tam={46} color="#fff" />
      {f > t11 - 8 && (
        <div style={{ position: "absolute", left: 0, top: 640, width: W, textAlign: "center", fontFamily: SANS, fontWeight: 900, transform: `scale(${0.7 + 0.3 * muelle(f, t11 - 8, 10)})` }}>
          <div style={{ fontSize: 170, color: "#fff", lineHeight: 1, textShadow: "0 10px 30px rgba(0,0,0,0.8)" }}>{dias}</div>
          <div style={{ fontSize: 46, color: AMARILLO, textShadow: "0 4px 14px rgba(0,0,0,0.8)" }}>DÍAS SIN DORMIR</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 8 · al final hablaba con dificultad; luego durmió 14 horas ----------
const horas: Fabrica = ({ en, dur }) => ({ f }) => {
  const tdi = en("dificultad");
  const tve = en("veia");
  const tlu = en("luego");
  const t14 = en("14");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  const duerme = f > tlu;
  const h = Math.round(interpolate(f, [tlu, t14 + 20], [0, 14], clamp));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cuarto f={f} luz={duerme ? 0.2 : 0.45} hora={duerme ? horaDe(22 * 60 + h * 60) : "DÍA 11"} />
        {!duerme && <Yo f={f} x={380} y={1700} escala={0.85} acciones={[[0, "hablar"], [tve, "sorpresa"]]} cara="preocupado" sudadera="#c0392b" sombra={false} />}
        {duerme && (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            {/* dormido en la cama, bajo la manta */}
            <circle cx={200} cy={1230} r={56} fill="#f0bf98" />
            <path d="M 170 1226 q 12 8 24 0 M 214 1226 q 12 8 24 0" stroke="#5a3a2a" strokeWidth={5} fill="none" />
            <path d="M 150 1260 Q 400 1180 680 1270 L 680 1360 L 150 1360 Z" fill="#c0392b" />
            {[0, 1, 2].map((i) => {
              const t = ((f + i * 14) % 42) / 42;
              return (
                <text key={i} x={260 + t * 120} y={1150 - t * 200} fontFamily={SANS} fontWeight={900} fontSize={40 + i * 16} fill="#fff" opacity={1 - t}>
                  Z
                </text>
              );
            })}
          </svg>
        )}
      </Plano>
      {!duerme && f > tdi && (
        <div style={{ position: "absolute", left: 360, top: 860, padding: "18px 30px", borderRadius: 30, background: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 42, whiteSpace: "nowrap", color: "#222", transform: `scale(${muelle(f, tdi, 10)}) rotate(${Math.sin(f / 3) * 2}deg)` }}>
          «Eh… yo… ¿qué decía?»
        </div>
      )}
      <Cine f={f} vineta={0.65} />
      <Rotulo f={f} inicio={tdi} texto="HABLABA CON DIFICULTAD" y={470} tam={52} fondo="#fff" color="#222" giro={-2} />
      <Rotulo f={f} inicio={tve} texto="VEÍA COSAS QUE NO ESTABAN" y={590} tam={44} color="#fff" />
      {duerme && (
        <div style={{ position: "absolute", left: 0, top: 700, width: W, textAlign: "center", fontFamily: SANS, fontWeight: 900, transform: `scale(${muelle(f, tlu, 10)})` }}>
          <div style={{ fontSize: 40, color: "#cfd8ff" }}>DURMIÓ</div>
          <div style={{ fontSize: 170, color: "#fff", lineHeight: 1, textShadow: "0 10px 30px rgba(0,0,0,0.8)" }}>{h} h</div>
          <div style={{ fontSize: 40, color: "#cfd8ff" }}>SEGUIDAS</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 9 · tan peligroso que el libro Guinness ya no da ese récord ----------
const guinness: Fabrica = ({ en, dur }) => ({ f }) => {
  const tpe = en("peligroso");
  const tgu = en("guinness");
  const tre = en("record");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -20 });
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "radial-gradient(ellipse at 50% 45%, #2a2440 0%, #0c0a18 75%)" }}>
      <Plano cam={cam} prof={1}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {f > tgu - 6 && (
            <g transform={`translate(540 1080) rotate(-6) scale(${muelle(f, tgu - 6, 11)})`}>
              <rect x={-230} y={-300} width={460} height={600} rx={20} fill="#1c3f8a" stroke="#d4af37" strokeWidth={12} />
              <rect x={-200} y={-270} width={20} height={540} fill="#d4af37" />
              <text x={20} y={-140} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={56} fill="#d4af37">
                LIBRO DE
              </text>
              <text x={20} y={-70} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={60} fill="#d4af37">
                RÉCORDS
              </text>
              <circle cx={20} cy={80} r={90} fill="none" stroke="#d4af37" strokeWidth={10} />
              <text x={20} y={100} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={60} fill="#d4af37">
                ★
              </text>
            </g>
          )}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tpe} texto="DEMASIADO PELIGROSO" y={470} tam={62} fondo={ROJO} color="#fff" giro={-2} />
      <Sello f={f} inicio={tre} x={540} y={1100} texto="RÉCORD RETIRADO" color={ROJO} tam={70} giro={-10} />
    </AbsoluteFill>
  );
};

// ---------- 10 · mito: el café sustituye al sueño ----------
const mito1: Fabrica = ({ en, dur }) => ({ f }) => {
  const tmi = en("mito");
  const tca = en("cafe");
  const tfa = en("falso");
  const tta = en("tapa");
  const tho = en("horas");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  // batería: sube con el café y vuelve a caer de golpe
  const bat = f < tca ? 0.15 : f < tho ? interpolate(f, [tca, tca + 14], [0.15, 0.85], clamp) : interpolate(f, [tho, tho + 10], [0.85, 0.05], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Cuarto f={f} luz={0.45} cama={false} hora="07:30" />
        <Yo f={f} x={300} y={1700} escala={0.8} acciones={[[0, "reposo"], [tca, "contento"], [tho, "triste"]]} cara={f > tho ? "triste" : f > tca ? "feliz" : "serio"} sudadera={MORADO} sombra={false} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {f > tca && (
            <g transform={`translate(560 1380) scale(${muelle(f, tca, 10)})`}>
              <path d="M -70 -90 L 70 -90 L 56 40 Q 0 70 -56 40 Z" fill="#fff" />
              <path d="M 70 -60 Q 120 -50 110 0 Q 100 30 60 20" stroke="#fff" strokeWidth={14} fill="none" />
              <ellipse cx={0} cy={-90} rx={70} ry={18} fill="#5a3010" />
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M ${-30 + i * 30} -120 q 14 -30 0 -60 q -14 -30 0 -60`} stroke="rgba(255,255,255,0.5)" strokeWidth={8} fill="none" transform={`translate(0 ${Math.sin(f / 8 + i) * 6})`} />
              ))}
            </g>
          )}
        </svg>
      </Plano>
      {f > tca && (
        <div style={{ position: "absolute", left: 600, top: 780, width: 360, height: 120, borderRadius: 24, border: "6px solid #fff" }}>
          <div style={{ position: "absolute", left: 8, top: 8, bottom: 8, width: `${bat * 94}%`, borderRadius: 14, background: bat < 0.3 ? ROJO : bat < 0.6 ? AMARILLO : VERDE }} />
          <div style={{ position: "absolute", right: -26, top: 32, width: 20, height: 46, borderRadius: 6, background: "#fff" }} />
        </div>
      )}
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tmi} texto="MITO Nº 1" y={460} tam={80} fondo={ROJO} color="#fff" giro={-3} />
      <Rotulo f={f} inicio={tca} texto="«EL CAFÉ SUSTITUYE AL SUEÑO»" y={590} tam={44} color="#fff" />
      <Sello f={f} inicio={tfa} x={780} y={1000} texto="FALSO" color={ROJO} tam={80} giro={-8} />
      <Rotulo f={f} inicio={tta} texto="SOLO TAPA EL CANSANCIO" y={1120} x={760} tam={36} fondo="#fff" color="#222" giro={2} />
    </AbsoluteFill>
  );
};

// ---------- 11 · mito 2: el fin de semana lo recuperas todo ----------
const mito2: Fabrica = ({ en, dur }) => ({ f }) => {
  const tmi = en("mito");
  const tse = en("semana");
  const tfa = en("falso");
  const tpa = en("parte");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.06, x: 0, y: -20 });
  const dias = ["L", "M", "X", "J", "V", "S", "D"];
  const sueno = [5, 5, 4.5, 5, 4, 10, 9];
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(#1a1c3a, #0c0b1c)" }}>
      <Plano cam={cam} prof={1}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* línea de las 8 horas recomendadas */}
          <line x1={90} y1={1500 - 8 * 70} x2={1000} y2={1500 - 8 * 70} stroke="rgba(255,255,255,0.4)" strokeWidth={4} strokeDasharray="16 12" />
          <text x={980} y={1500 - 8 * 70 - 14} textAnchor="end" fontFamily={SANS} fontWeight={900} fontSize={28} fill="rgba(255,255,255,0.6)">
            8 h
          </text>
          {dias.map((d, i) => {
            const t0 = i < 5 ? tse - 20 + i * 3 : tse + (i - 5) * 6;
            const alto = sueno[i] * 70 * tramo(f, t0, t0 + 10);
            return (
              <g key={d}>
                <rect x={110 + i * 125} y={1500 - alto} width={90} height={alto} rx={12} fill={i < 5 ? ROJO : AZUL} />
                <text x={155 + i * 125} y={1550} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={40} fill="#fff">
                  {d}
                </text>
              </g>
            );
          })}
          {/* la deuda que queda sin pagar */}
          {f > tpa && (
            <g opacity={tramo(f, tpa, tpa + 8)}>
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={110 + i * 125} y={1500 - 8 * 70} width={90} height={(8 - sueno[i]) * 70} rx={10} fill="none" stroke={AMARILLO} strokeWidth={5} strokeDasharray="10 8" />
              ))}
            </g>
          )}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.55} />
      <Rotulo f={f} inicio={tmi} texto="MITO Nº 2" y={460} tam={80} fondo={ROJO} color="#fff" giro={-3} />
      <Rotulo f={f} inicio={tse} texto="«EL FINDE LO RECUPERAS TODO»" y={590} tam={44} color="#fff" />
      {f > tfa && <Marca f={f} inicio={tfa} x={780} y={760} tam={160} tipo="x" />}
      <Rotulo f={f} inicio={tpa} texto="SOLO RECUPERAS UNA PARTE" y={1640} x={460} tam={40} fondo={AMARILLO} color="#1a1000" giro={-2} />
    </AbsoluteFill>
  );
};

// ---------- 12 · final: llevas un día sin dormir y tienes que conducir ----------
const final: Fabrica = ({ en, dur }) => ({ f }) => {
  const tco0 = en("conducir");
  const tq = en("haces");
  const ta = en("a");
  const tb = en("b");
  const tco = en("comenta");
  const ts = en("sigueme");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  const parpadeo = f > tq && Math.floor(f / 18) % 5 === 0 ? 0.85 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <AbsoluteFill style={{ background: "linear-gradient(#05071a 0%, #15183a 55%, #1a1a22 56%, #0a0a10 100%)" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* carretera de noche vista desde el coche */}
          <path d="M 470 1070 L 610 1070 L 1080 1940 L 0 1940 Z" fill="#2a2a32" />
          {Array.from({ length: 6 }, (_, i) => {
            const t = ((f / 30 + i / 6) % 1);
            const y = 1080 + t * t * 860;
            const w = 4 + t * 26;
            return <rect key={i} x={540 - w / 2} y={y} width={w} height={20 + t * 80} fill="#f2f2f2" />;
          })}
          {/* salpicadero y volante */}
          <path d="M -20 1500 Q 540 1380 1100 1500 L 1100 1940 L -20 1940 Z" fill="#141418" />
          <circle cx={360} cy={1720} r={230} fill="none" stroke="#222" strokeWidth={44} />
          <circle cx={360} cy={1720} r={60} fill="#222" />
        </svg>
      </Plano>
      <AbsoluteFill style={{ background: "#000", opacity: parpadeo }} />
      <Cine f={f} vineta={0.75} />
      <Rotulo f={f} inicio={tco0} texto="24 h SIN DORMIR… Y AL VOLANTE" y={500} tam={46} fondo={AMARILLO} color="#1a1000" giro={-2} />
      <Rotulo f={f} inicio={tq} texto="¿QUÉ HACES?" y={620} tam={100} color="#fff" />
      <Opcion f={f} inicio={ta} letra="A" texto={"Un café y adelante"} color={ROJO} y={820} marcada={f > tco && Math.floor(f / 12) % 2 === 0} />
      <Opcion f={f} inicio={tb} letra="B" texto={"Siesta de 20 minutos"} color="#2b6cd9" y={980} marcada={f > tco && Math.floor(f / 12) % 2 === 1} />
      <Rotulo f={f} inicio={tco} texto="COMENTA A o B" y={1140} x={440} tam={60} color={AMARILLO} />
      {f > ts && (
        <div style={{ position: "absolute", left: 600, top: 1260, transform: `translateX(-50%) scale(${muelle(f, ts, 9)})`, padding: "18px 44px", borderRadius: 60, background: f > ts + 8 ? "#2a3550" : ROJO, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 52, whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.5)" }}>
          {f > ts + 8 ? "SIGUIENDO ✓" : "SEGUIR"}
        </div>
      )}
    </AbsoluteFill>
  );
};

const FABRICAS: Record<Ilustracion, Fabrica> = { gancho, bebido, microsueno, basura, defensas, alucina, randy, horas, guinness, mito1, mito2, final };

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> =>
  Object.fromEntries((Object.keys(FABRICAS) as Ilustracion[]).map((k) => [k, FABRICAS[k](esc[k])])) as Record<Ilustracion, Dibujo>;
