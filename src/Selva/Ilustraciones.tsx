// «Perdido en la selva amazónica» — versión cine, como la cueva y el mar: planos completos, cámara siempre en movimiento,
// selva en capas (troncos, lianas, hojas que se mecen, haces de luz, niebla), viñeta y grano. Todo 2D.
// Cada elemento entra en su palabra (en("palabra")).
// Zona libre: el avatar ocupa la esquina inferior derecha (x > 720, y > 1420) y los subtítulos la franja de arriba (y≈200–420).
import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, random } from "remotion";
import { Calima, Cine, mover, Opcion, Plano, T, temblor, Yo } from "../Desierto/Ilustraciones";
import { Dibujo } from "../comun/tipos";
import { AMARILLO, clamp, H, Marca, muelle, ROJO, Rotulo, SANS, Sello, tramo, VERDE, W } from "../Frio/Piezas";
import type { Escenario, Ilustracion } from "./escenas";

type Fabrica = (e: Escenario) => Dibujo;
const AZUL = "#4fb4ff";
const LIMA = "#b6f04a";

// hoja alargada que sale de (0,0) hacia arriba
const hoja = (largo: number, ancho: number) => `M 0 0 Q ${ancho} ${-largo * 0.45} 0 ${-largo} Q ${-ancho} ${-largo * 0.45} 0 0 Z`;

// ---------- la selva: capas de troncos, lianas, haces de luz, niebla, suelo y hojas en primer plano ----------
const Selva: React.FC<{ f: number; semilla?: string; luz?: number; noche?: number; suelo?: number; rio?: boolean; niebla?: number }> = ({
  f,
  semilla = "s",
  luz = 1,
  noche = 0,
  suelo = 1500,
  rio = false,
  niebla = 0.6,
}) => {
  const r = (k: string) => random(semilla + k);
  const capas = [
    { n: 9, color: "#5d8a62", ancho: [30, 60], op: 0.55 },
    { n: 7, color: "#2f5a35", ancho: [50, 90], op: 0.9 },
    { n: 5, color: "#16321b", ancho: [80, 150], op: 1 },
  ];
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(#0a2010 0%, #2c5a34 38%, #7fae78 52%, #2a4f2c 70%, #0d2111 100%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id={`haz${semilla}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff8c8" stopOpacity={0.55} />
            <stop offset="1" stopColor="#fff8c8" stopOpacity={0} />
          </linearGradient>
        </defs>
        {capas.map((c, k) => (
          <g key={k} opacity={c.op}>
            {Array.from({ length: c.n }, (_, i) => {
              const x = (i + 0.5) * (W / c.n) + (r(`tx${k}${i}`) - 0.5) * 90;
              const a = c.ancho[0] + r(`ta${k}${i}`) * (c.ancho[1] - c.ancho[0]);
              const inc = (r(`ti${k}${i}`) - 0.5) * 60;
              return (
                <g key={i}>
                  <path d={`M ${x - a / 2} ${suelo + 80} Q ${x - a / 2 + inc} ${suelo / 2} ${x - a / 3 + inc * 1.5} -20 L ${x + a / 3 + inc * 1.5} -20 Q ${x + a / 2 + inc} ${suelo / 2} ${x + a / 2} ${suelo + 80} Z`} fill={c.color} />
                  {k === 2 && <path d={`M ${x - a / 2} ${suelo + 80} q -60 0 -90 30 M ${x + a / 2} ${suelo + 80} q 60 0 90 30`} stroke={c.color} strokeWidth={24} fill="none" />}
                </g>
              );
            })}
          </g>
        ))}
        {/* haces de luz que atraviesan el dosel */}
        {luz > 0 &&
          [0, 1, 2, 3].map((i) => {
            const x = 140 + i * 260 + r(`hx${i}`) * 80;
            const op = luz * (0.55 + 0.25 * Math.sin(f / 30 + i * 2));
            return <path key={i} d={`M ${x} -20 L ${x + 60} -20 L ${x + 300} ${suelo + 60} L ${x + 120} ${suelo + 60} Z`} fill={`url(#haz${semilla})`} opacity={op} />;
          })}
        {/* lianas */}
        {Array.from({ length: 7 }, (_, i) => {
          const x = 60 + i * 160 + r(`lx${i}`) * 60;
          const largo = 500 + r(`ll${i}`) * 700;
          const balanceo = Math.sin(f / 40 + i) * 30;
          return <path key={i} d={`M ${x} -20 Q ${x + 40 + balanceo} ${largo / 2} ${x + balanceo * 1.5} ${largo}`} stroke="#203d1f" strokeWidth={8 + r(`lg${i}`) * 6} fill="none" />;
        })}
        {/* suelo con helechos */}
        <path d={`M -20 ${H + 20} L -20 ${suelo} ${Array.from({ length: 30 }, (_, i) => `L ${i * 40} ${suelo + Math.sin(i * 1.3) * 16}`).join(" ")} L ${W + 20} ${suelo} L ${W + 20} ${H + 20} Z`} fill="#1a2a14" />
        {rio && (
          <g>
            <path d={`M -20 ${suelo + 120} Q 540 ${suelo + 60} 1100 ${suelo + 140} L 1100 ${suelo + 280} Q 540 ${suelo + 210} -20 ${suelo + 270} Z`} fill="#4c7a6a" />
            {Array.from({ length: 12 }, (_, i) => {
              const x = ((f * 4 + i * 110) % 1300) - 100;
              return <path key={i} d={`M ${x} ${suelo + 170 + (i % 3) * 30} q 30 -8 60 0`} stroke="rgba(220,255,240,0.6)" strokeWidth={5} fill="none" strokeLinecap="round" />;
            })}
          </g>
        )}
        {Array.from({ length: 14 }, (_, i) => {
          const x = r(`hfx${i}`) * W;
          const y = suelo + 40 + r(`hfy${i}`) * 260;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(f / 25 + i) * 4})`}>
              {[-50, -25, 0, 25, 50].map((a) => (
                <path key={a} d={hoja(120 + r(`hl${i}`) * 80, 22)} fill={i % 2 ? "#2f6a2a" : "#245a22"} transform={`rotate(${a})`} />
              ))}
            </g>
          );
        })}
      </svg>
      {/* niebla baja */}
      <AbsoluteFill style={{ background: `linear-gradient(transparent 45%, rgba(200,230,200,${0.22 * niebla}) 62%, transparent 80%)` }} />
      {noche > 0 && (
        <>
          <AbsoluteFill style={{ background: `rgba(2,8,20,${0.78 * noche})` }} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: noche }}>
            {Array.from({ length: 26 }, (_, i) => (
              <circle key={i} cx={(r(`lu${i}`) * W + Math.sin(f / 20 + i) * 40) % W} cy={500 + r(`lv${i}`) * 1200 + Math.cos(f / 17 + i) * 30} r={4} fill="#e8ff8a" opacity={0.3 + 0.7 * Math.max(0, Math.sin(f / 9 + i * 2))} />
            ))}
          </svg>
        </>
      )}
    </>
  );
};

// hojas enormes en los bordes, en primer plano (se mueven más que el resto con la cámara)
const HojasDelante: React.FC<{ f: number; oscuras?: boolean }> = ({ f, oscuras }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {[
      [-40, 300, 120, 600],
      [-60, 1100, 60, 700],
      [1120, 200, -130, 650],
      [1130, 900, -70, 700],
    ].map(([x, y, giro, largo], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${giro + Math.sin(f / 22 + i) * 4})`}>
        <path d={hoja(largo, 140)} fill={oscuras ? "#06120a" : "#0e2a12"} />
        <path d={`M 0 0 L 0 ${-largo * 0.95}`} stroke={oscuras ? "#0c1e10" : "#1d4a22"} strokeWidth={6} />
      </g>
    ))}
  </svg>
);

// mosquito (punto con alas) que zumba alrededor de un punto
const Mosquitos: React.FC<{ f: number; x: number; y: number; n: number; radio: number }> = ({ f, x, y, n, radio }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n }, (_, i) => {
      const a = f / (6 + (i % 5)) + i * 2.1;
      const px = x + Math.cos(a) * radio * (0.4 + random(`mq${i}`) * 0.8) + Math.sin(f * 0.9 + i) * 10;
      const py = y + Math.sin(a * 1.3) * radio * 0.7 * (0.4 + random(`mr${i}`) * 0.8);
      const ala = Math.sin(f * 3 + i) * 6;
      return (
        <g key={i} transform={`translate(${px} ${py})`}>
          <ellipse cx={-6} cy={-4 - ala} rx={8} ry={4} fill="rgba(220,230,255,0.6)" />
          <ellipse cx={6} cy={-4 + ala} rx={8} ry={4} fill="rgba(220,230,255,0.6)" />
          <ellipse cx={0} cy={0} rx={7} ry={3} fill="#111" />
        </g>
      );
    })}
  </svg>
);

// ---------- 1 · gancho: tú, diminuto entre árboles gigantes ----------
const gancho: Fabrica = ({ en, dur }) => ({ f }) => {
  const tpi = en("pierdes");
  const tse = en("selva");
  const tco = en("comida");
  const tma = en("mapa");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.4, x: 40, y: -200 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Selva f={f} semilla="gan" />
        <Yo f={f} x={interpolate(f, [0, dur], [380, 520])} y={1560} escala={0.34} acciones={[[0, "andar"], [tma, "alarma"]]} cara={f > tco ? "preocupado" : "serio"} sombra={false} />
      </Plano>
      <Plano cam={cam} prof={1.6}>
        <HojasDelante f={f} />
      </Plano>
      <Cine f={f} vineta={0.6} tinte="rgba(40,120,40,0.25)" />
      <Rotulo f={f} inicio={0} texto={"¿QUÉ LE PASA\nA TU CUERPO…"} y={220} tam={100} color="#fff" />
      <Rotulo f={f} inicio={tpi} texto="PERDIDO" y={480} tam={96} color="#1a1000" fondo={AMARILLO} giro={-2} />
      <Rotulo f={f} inicio={tse} texto="EN LA SELVA" y={630} tam={76} color="#fff" />
      <Rotulo f={f} inicio={tco} texto="SIN COMIDA" y={1640} x={300} tam={58} fondo={ROJO} color="#fff" giro={-3} />
      <Rotulo f={f} inicio={tma} texto="SIN MAPA" y={1760} x={330} tam={58} fondo="#fff" color="#111" giro={2} />
    </AbsoluteFill>
  );
};

// ---------- 2 · bajo el dosel: solo llega el 2 % de la luz ----------
const oscuridad: Fabrica = ({ en, dur }) => ({ f }) => {
  const tar = en("arboles");
  const tno = en("noche");
  const t2 = en("2");
  const tlu = en("luz");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: -60 }, { z: 1.15, x: 0, y: 40 });
  const luz = interpolate(f, [tar, t2 + 10], [100, 2], clamp);
  const sombra = tramo(f, tar, t2 + 10);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Selva f={f} semilla="osc" luz={1 - sombra * 0.6} />
        <Yo f={f} x={360} y={1620} escala={0.6} acciones={[[0, "reposo"], [tno, "pensar"]]} cara="preocupado" sombra={false} />
      </Plano>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 55% 30%, rgba(0,0,0,${sombra * 0.2}) 0%, rgba(0,6,2,${sombra * 0.75}) 80%)` }} />
      <Plano cam={cam} prof={1.6}>
        <HojasDelante f={f} oscuras />
      </Plano>
      <Cine f={f} vineta={0.75} />
      <Rotulo f={f} inicio={tno} texto="CASI DE NOCHE" y={470} tam={70} color="#fff" />
      {f > tar && (
        <div style={{ position: "absolute", left: 300, top: 640, width: 480, padding: "18px 0 24px", textAlign: "center", borderRadius: 30, background: "rgba(0,10,4,0.75)", border: `4px solid ${AMARILLO}`, fontFamily: SANS, fontWeight: 900, transform: `scale(${muelle(f, tar, 10)})` }}>
          <div style={{ fontSize: 32, color: "#fff4c0" }}>LUZ QUE LLEGA AL SUELO</div>
          <div style={{ fontSize: 140, color: AMARILLO, lineHeight: 1 }}>{Math.round(luz)} %</div>
        </div>
      )}
      <Rotulo f={f} inicio={tlu} texto="EL DOSEL TAPA EL 98 %" y={960} tam={46} fondo="#fff" color="#123" giro={2} />
    </AbsoluteFill>
  );
};

// ---------- 3 · humedad al 100 %: el sudor no se evapora y te recalientas ----------
const calor: Fabrica = ({ en, dur }) => ({ f }) => {
  const thu = en("humedad");
  const t100 = en("100");
  const tsu = en("sudor");
  const tev = en("evapora");
  const ten = en("enfriarse");
  const cam = mover(f, 0, dur, { z: 1.0, x: -20, y: 0 }, { z: 1.2, x: 30, y: -50 });
  const temp = interpolate(f, [tev, ten + 25], [37, 38.6], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Calima id="calima-selva" f={f} fuerza={8 + tramo(f, tsu, ten) * 16} />
      <Plano cam={cam} prof={1} filtro="url(#calima-selva)">
        <Selva f={f} semilla="cal" niebla={1.4} />
        <Yo f={f} x={380} y={1700} escala={0.85} acciones={[[0, "reposo"], [tsu, "triste"]]} cara={f > tsu ? "preocupado" : "serio"} calor={tramo(f, tev, ten + 20)} sombra={false} />
      </Plano>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {/* gotas de sudor que se quedan pegadas (no se evaporan) y resbalan */}
        {f > tsu &&
          Array.from({ length: 14 }, (_, i) => {
            const t = ((f - tsu + i * 9) % 70) / 70;
            const x = 300 + random(`gs${i}`) * 170;
            const y = 1180 + random(`gt${i}`) * 140 + t * 120;
            return <ellipse key={i} cx={x} cy={y} rx={7} ry={11} fill="rgba(210,240,255,0.9)" stroke="#fff" strokeWidth={2} opacity={tramo(f, tsu + i * 2, tsu + i * 2 + 6)} />;
          })}
        {/* flechas de vapor que intentan salir y se quedan atascadas */}
        {f > tev &&
          [0, 1, 2].map((i) => {
            const t = ((f - tev + i * 12) % 36) / 36;
            return (
              <g key={i} opacity={1 - t}>
                <path d={`M ${330 + i * 60} ${1100 - t * 90} q 12 -20 0 -40 q -12 -20 0 -40`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
                {t > 0.6 && <line x1={300 + i * 60} y1={980} x2={360 + i * 60} y2={1040} stroke={ROJO} strokeWidth={10} strokeLinecap="round" />}
              </g>
            );
          })}
      </svg>
      <Cine f={f} vineta={0.6} tinte="rgba(200,160,40,0.25)" />
      <div style={{ position: "absolute", left: 90, top: 470, width: 900, height: 130, borderRadius: 30, background: "rgba(5,25,10,0.7)", border: "3px solid rgba(255,255,255,0.3)", opacity: tramo(f, thu - 6, thu + 4) }}>
        <T x={30} y={20} tam={30} color="#d6ffd6">HUMEDAD</T>
        <T x={640} y={18} tam={56} color={AZUL}>{`${Math.round(interpolate(f, [thu, t100 + 6], [70, 100], clamp))} %`}</T>
        <div style={{ position: "absolute", left: 30, top: 78, width: 560, height: 24, borderRadius: 12, background: "rgba(255,255,255,0.15)" }}>
          <div style={{ width: `${interpolate(f, [thu, t100 + 6], [70, 100], clamp)}%`, height: "100%", borderRadius: 12, background: AZUL }} />
        </div>
      </div>
      <Rotulo f={f} inicio={tev} texto={"EL SUDOR\nNO SE EVAPORA"} y={700} x={780} tam={46} fondo="#fff" color="#123" giro={3} />
      {f > ten - 4 && (
        <div style={{ position: "absolute", left: 640, top: 940, width: 320, padding: "14px 0", textAlign: "center", borderRadius: 26, background: "rgba(40,5,0,0.82)", border: `4px solid ${ROJO}`, fontFamily: SANS, fontWeight: 900, transform: `scale(${muelle(f, ten - 4, 10)})` }}>
          <div style={{ fontSize: 28, color: "#ffd0c8" }}>TU CUERPO</div>
          <div style={{ fontSize: 84, color: ROJO, lineHeight: 1 }}>{temp.toFixed(1).replace(".", ",")}°</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 4 · pies siempre mojados: la piel se ablanda, se agrieta y se infecta ----------
const pies: Fabrica = ({ en, dur }) => ({ f }) => {
  const tpi = en("pies");
  const tse = en("secan");
  const tdi = en("dias");
  const tab = en("ablanda");
  const tag = en("agrieta");
  const tin = en("infecta");
  const cam = mover(f, 0, dur, { z: 1.05, x: 0, y: 0 }, { z: 1.2, x: 0, y: -40 });
  const dia = Math.min(5, 1 + Math.floor(interpolate(f, [tdi, tin], [0, 4.99], clamp)));
  const piel = interpolateColors(tramo(f, tab, tag), [0, 1], ["#f0bf98", "#e4e0d2"]);
  const infeccion = tramo(f, tin, tin + 14);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Selva f={f} semilla="pie" suelo={900} luz={0.6} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* charco de barro */}
          <ellipse cx={540} cy={1420} rx={480} ry={140} fill="#3b2f1c" />
          <ellipse cx={540} cy={1410} rx={420} ry={110} fill="#5a6a4a" opacity={0.75} />
          {Array.from({ length: 4 }, (_, i) => {
            const t = ((f + i * 20) % 80) / 80;
            return <ellipse key={i} cx={540 + (i - 1.5) * 120} cy={1410} rx={40 + t * 120} ry={10 + t * 30} fill="none" stroke="rgba(220,240,220,0.5)" strokeWidth={3} opacity={1 - t} />;
          })}
          {/* el pie: primer plano */}
          <g transform="translate(540 1330)">
            <path d="M -120 -380 L -60 -380 L -50 -60 Q 60 -70 190 -30 Q 250 0 230 40 Q 200 70 100 60 L -110 50 Q -150 30 -140 -60 Z" fill={piel} stroke="#7a5a40" strokeWidth={5} />
            {[0, 1, 2, 3, 4].map((k) => (
              <ellipse key={k} cx={150 + k * 18} cy={-10 + k * 8} rx={20 - k * 2} ry={16 - k * 1.5} fill={piel} stroke="#7a5a40" strokeWidth={4} />
            ))}
            {/* arrugas de piel ablandada */}
            {f > tab &&
              Array.from({ length: 9 }, (_, i) => (
                <path key={i} d={`M ${-80 + i * 30} ${-20 + (i % 2) * 14} q 10 -10 20 0 t 20 0`} stroke="#a89a88" strokeWidth={4} fill="none" opacity={tramo(f, tab + i, tab + i + 8)} />
              ))}
            {/* grietas */}
            {f > tag &&
              [[-40, 10, 30, -20], [40, 20, 90, 0], [120, 30, 170, 10]].map(([a, b, c, d], i) => (
                <path key={i} d={`M ${a} ${b} L ${(a + c) / 2} ${b - 14} L ${c} ${d}`} stroke="#9a2a2a" strokeWidth={6} fill="none" opacity={tramo(f, tag + i * 3, tag + i * 3 + 6)} />
              ))}
            {/* infección: manchas rojas que se extienden */}
            {infeccion > 0 && <ellipse cx={60} cy={10} rx={150 * infeccion} ry={60 * infeccion} fill="rgba(200,40,40,0.35)" />}
          </g>
        </svg>
      </Plano>
      <Cine f={f} vineta={0.65} tinte="rgba(60,120,60,0.2)" />
      <Rotulo f={f} inicio={tpi} texto="TUS PIES…" y={470} x={360} tam={70} color="#fff" />
      <Rotulo f={f} inicio={tse} texto="NUNCA SE SECAN" y={580} x={540} tam={56} fondo={AZUL} color="#002" giro={-2} />
      {f > tdi && (
        <div style={{ position: "absolute", left: 700, top: 700, width: 260, height: 220, borderRadius: 24, background: "#fff", overflow: "hidden", fontFamily: SANS, fontWeight: 900, textAlign: "center", boxShadow: "0 14px 34px rgba(0,0,0,0.45)", transform: `rotate(3deg) scale(${muelle(f, tdi, 10)})` }}>
          <div style={{ background: ROJO, color: "#fff", fontSize: 32, padding: "10px 0" }}>DÍA</div>
          <div style={{ fontSize: 120, color: "#111", lineHeight: 1.1 }}>{dia}</div>
        </div>
      )}
      <Rotulo f={f} inicio={tab} texto="SE ABLANDA" y={1000} x={230} tam={44} fondo="#fff" color="#333" giro={-3} />
      <Rotulo f={f} inicio={tag} texto="SE AGRIETA" y={1000} x={620} tam={44} fondo="#fff" color="#9a2a2a" giro={2} />
      <Sello f={f} inicio={tin} x={420} y={1700} texto="SE INFECTA" color={ROJO} tam={80} giro={-6} />
    </AbsoluteFill>
  );
};

// ---------- 5 · de noche, nube de mosquitos: malaria y dengue ----------
const bichos: Fabrica = ({ en, dur }) => ({ f }) => {
  const tno = en("noche");
  const tmo = en("mosquitos");
  const tpi = en("picadura");
  const tma = en("malaria");
  const tde = en("dengue");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.25, x: -30, y: -80 });
  const n = Math.round(interpolate(f, [tmo - 6, tmo + 30], [0, 60], clamp));
  const rasca = f > tpi ? temblor(f, 0.25) : { x: 0, y: 0 };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Selva f={f} semilla="bic" noche={tramo(f, 0, tno + 6) * 0.9 + 0.1} luz={0} />
        <div style={{ position: "absolute", inset: 0, transform: `translate(${rasca.x}px, ${rasca.y}px)` }}>
          <Yo f={f} x={400} y={1640} escala={0.8} acciones={[[0, "reposo"], [tmo, "alarma"]]} cara={f > tmo ? "preocupado" : "serio"} sombra={false} />
        </div>
        <Mosquitos f={f} x={400} y={1180} n={n} radio={300} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {f > tpi &&
            [[340, 1250], [470, 1300], [380, 1380], [450, 1180], [320, 1450]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={12 * muelle(f, tpi + i * 4, 10)} fill="#e04a4a" stroke="#ffc0b0" strokeWidth={4} />
            ))}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.7} tinte="rgba(30,60,140,0.3)" />
      <Rotulo f={f} inicio={tno} texto="DE NOCHE" y={470} tam={80} color="#d6e6ff" />
      <Rotulo f={f} inicio={tmo} texto="MOSQUITOS" y={590} tam={66} fondo={AMARILLO} color="#1a1000" giro={-3} />
      <Rotulo f={f} inicio={tma} texto="MALARIA" y={820} x={790} tam={56} fondo={ROJO} color="#fff" giro={3} />
      <Rotulo f={f} inicio={tde} texto="DENGUE" y={940} x={780} tam={56} fondo="#fff" color={ROJO} giro={-2} />
    </AbsoluteFill>
  );
};

// ---------- 6 · agua por todas partes, pero el charco trae diarrea ----------
const agua: Fabrica = ({ en, dur }) => ({ f }) => {
  const tag = en("agua");
  const tch = en("charco");
  const tdi = en("diarrea");
  const tse = en("seca");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.12, x: 0, y: -30 });
  const bateria = interpolate(f, [tdi, tse + 24], [0.85, 0.15], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Selva f={f} semilla="agu" rio />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* lluvia fina: agua por todas partes */}
          {Array.from({ length: 70 }, (_, i) => {
            const y = ((f * (30 + random(`ry${i}`) * 14) + random(`rz${i}`) * H) % (H + 100)) - 50;
            const x = random(`rx${i}`) * W;
            return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 40} stroke="rgba(220,240,255,0.4)" strokeWidth={3} opacity={tramo(f, tag - 6, tag + 6)} />;
          })}
          {/* lupa sobre el charco: bichitos verdes */}
          {f > tch && (
            <g transform={`translate(560 1160) scale(${muelle(f, tch, 11)})`}>
              <circle r={220} fill="rgba(120,140,80,0.9)" stroke="#e8f0e8" strokeWidth={16} />
              <line x1={160} y1={160} x2={300} y2={300} stroke="#e8f0e8" strokeWidth={34} strokeLinecap="round" />
              {Array.from({ length: 14 }, (_, i) => {
                const a = f / 14 + i * 2.4;
                const rr = 40 + random(`bc${i}`) * 140;
                return <path key={i} d={`M ${Math.cos(a) * rr} ${Math.sin(a * 1.2) * rr} q 14 -18 28 0 t 28 0`} stroke={LIMA} strokeWidth={10} fill="none" strokeLinecap="round" transform={`rotate(${(a * 40) % 360} ${Math.cos(a) * rr} ${Math.sin(a * 1.2) * rr})`} />;
              })}
            </g>
          )}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tag} texto="AGUA POR TODAS PARTES…" y={470} tam={54} color="#fff" />
      <Rotulo f={f} inicio={tch} texto="…PERO NO SE BEBE" y={570} tam={60} fondo={ROJO} color="#fff" giro={-2} />
      <Rotulo f={f} inicio={tdi} texto="DIARREA" y={1450} x={300} tam={60} fondo={LIMA} color="#122" giro={-3} />
      {f > tdi && (
        <div style={{ position: "absolute", left: 340, top: 700, width: 400, height: 130, borderRadius: 24, border: "6px solid #fff", opacity: tramo(f, tdi, tdi + 6) }}>
          <div style={{ position: "absolute", left: 8, top: 8, bottom: 8, width: `${bateria * 94}%`, borderRadius: 14, background: bateria < 0.3 ? ROJO : bateria < 0.6 ? AMARILLO : VERDE }} />
          <div style={{ position: "absolute", right: -26, top: 36, width: 20, height: 46, borderRadius: 6, background: "#fff" }} />
          <T x={200} y={34} tam={50} alinear="center" ancho={400}>{`${Math.round(bateria * 100)} %`}</T>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 7 · Juliane Koepcke: cae del avión atada a su asiento ----------
const juliane: Fabrica = ({ en, dur }) => ({ f }) => {
  const t71 = en("1971");
  const tju = en("juliane");
  const t17 = en("17");
  const tca = en("cayo");
  const tav = en("avion");
  const tpe = en("peru");
  const tas = en("asiento");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: -100 }, { z: 1.0, x: 0, y: 100 });
  const caida = tramo(f, tca, tas + 20);
  const alt = Math.round(interpolate(caida, [0, 1], [3000, 0]) / 10) * 10;
  const rayo = f > t71 && random(`ry${Math.floor(f / 3)}`) > 0.92;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <AbsoluteFill style={{ background: `linear-gradient(${rayo ? "#9aa4c0" : "#1a2236"} 0%, #3a4660 50%, #2a4a30 ${interpolate(caida, [0, 1], [100, 60])}%, #0e2412 100%)` }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* nubes de tormenta */}
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={i} cx={((i * 170 + f * (1 + i * 0.2)) % 1400) - 150} cy={200 + (i % 3) * 120 - caida * 600} rx={220} ry={70} fill="#2b3348" opacity={0.85} />
          ))}
          {/* copas de los árboles que se acercan desde abajo */}
          {Array.from({ length: 16 }, (_, i) => (
            <circle key={i} cx={(i % 8) * 150 + (i > 7 ? 75 : 0)} cy={interpolate(caida, [0, 1], [2300, 1500]) + (i > 7 ? 90 : 0)} r={110 + random(`cp${i}`) * 50} fill={i > 7 ? "#1f4a22" : "#2e6a2e"} />
          ))}
          {/* el avión se parte */}
          {f < tca + 40 && (
            <g transform={`translate(${interpolate(f, [0, tca + 40], [200, 900])} 330) rotate(${interpolate(f, [tav, tca + 40], [0, 25], clamp)})`} opacity={1 - tramo(f, tca + 20, tca + 40)}>
              <path d="M -180 0 L 160 -10 Q 200 0 160 14 L -180 20 Z" fill="#dfe4ea" />
              <path d="M -40 0 L -100 -70 L -60 -70 L 20 0 Z" fill="#c4cad2" />
              <path d="M -170 0 L -200 -50 L -170 -50 L -140 0 Z" fill="#c4cad2" />
              {f > tav && <path d="M 0 -20 L 20 40" stroke="#ffb030" strokeWidth={10} />}
            </g>
          )}
          {/* la fila de asientos que cae girando */}
          {f > tca && (
            <g transform={`translate(${540 + Math.sin(f / 9) * 60} ${interpolate(caida, [0, 1], [380, 1250])}) rotate(${f * 4})`}>
              <rect x={-120} y={-40} width={240} height={50} rx={10} fill="#2a5bd6" />
              {[-80, 0, 80].map((dx) => (
                <rect key={dx} x={dx - 34} y={-120} width={68} height={90} rx={12} fill="#3a6cf0" />
              ))}
              <circle cx={0} cy={-150} r={22} fill="#f0bf98" />
            </g>
          )}
          {/* viento de la caída */}
          {f > tca &&
            Array.from({ length: 10 }, (_, i) => {
              const y = ((f * 30 + i * 200) % 2000) - 100;
              return <line key={i} x1={100 + i * 95} y1={H - y} x2={100 + i * 95} y2={H - y - 120} stroke="rgba(255,255,255,0.35)" strokeWidth={4} />;
            })}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.65} />
      <Rotulo f={f} inicio={t71} texto="1971" y={460} x={250} tam={90} fondo={AMARILLO} color="#1a1000" giro={-3} />
      <Rotulo f={f} inicio={tju} texto="JULIANE KOEPCKE" y={480} x={700} tam={44} fondo="#fff" color="#111" giro={2} />
      <Rotulo f={f} inicio={t17} texto="17 AÑOS" y={570} x={760} tam={44} color="#fff" />
      <Rotulo f={f} inicio={tpe} texto="PERÚ" y={1560} x={300} tam={60} fondo="#d91023" color="#fff" giro={-2} />
      {f > tca && (
        <div style={{ position: "absolute", left: 640, top: 700, width: 320, padding: "12px 0", textAlign: "center", borderRadius: 24, background: "rgba(0,0,0,0.75)", border: "3px solid rgba(255,255,255,0.4)", fontFamily: SANS, fontWeight: 900 }}>
          <div style={{ fontSize: 26, color: "#cfe0ff" }}>ALTURA</div>
          <div style={{ fontSize: 70, color: "#fff", lineHeight: 1 }}>{alt.toLocaleString("es-ES")} m</div>
        </div>
      )}
      <Rotulo f={f} inicio={tas} texto="ATADA A SU ASIENTO" y={1000} tam={56} fondo={ROJO} color="#fff" giro={3} />
    </AbsoluteFill>
  );
};

// ---------- 8 · caminó días siguiendo un arroyo, herida y sin gafas ----------
const caminar: Fabrica = ({ en, dur }) => ({ f }) => {
  const tcl = en("clavicula");
  const tga = en("gafas");
  const tca = en("camino");
  const tar = en("arroyo");
  const cam = mover(f, 0, dur, { z: 1.0, x: 60, y: 0 }, { z: 1.12, x: -60, y: -30 });
  const borroso = tramo(f, tga, tga + 8) * (1 - tramo(f, tca + 10, tca + 20));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1} filtro={borroso > 0.02 ? `blur(${borroso * 6}px)` : undefined}>
        <Selva f={f} semilla="cam" rio={f > tar - 10} suelo={1420} />
        <Yo f={f} x={interpolate(f, [tca, dur], [200, 560], clamp)} y={1560} escala={0.62} acciones={[[0, "reposo"], [tca, "andar"]]} cara="serio" sudadera="#d9d2c0" sombra={false} />
      </Plano>
      <Plano cam={cam} prof={1.6}>
        <HojasDelante f={f} />
      </Plano>
      <Cine f={f} vineta={0.65} />
      <Rotulo f={f} inicio={tcl} texto="CLAVÍCULA ROTA" y={480} x={330} tam={50} fondo={ROJO} color="#fff" giro={-3} />
      <Rotulo f={f} inicio={tga} texto="SIN GAFAS" y={480} x={780} tam={50} fondo="#fff" color="#111" giro={2} />
      <Rotulo f={f} inicio={tca} texto="CAMINÓ DÍAS…" y={640} tam={70} color="#fff" />
      <Rotulo f={f} inicio={tar} texto="SIGUIENDO UN ARROYO" y={1730} x={380} tam={46} fondo={AZUL} color="#002" giro={-2} />
    </AbsoluteFill>
  );
};

// ---------- 9 · el truco de su padre: arroyo → río → gente ----------
const truco: Fabrica = ({ en, dur }) => ({ f }) => {
  const ttr = en("truco");
  const tba = en("baja");
  const tri = en("rios");
  const tge = en("gente");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: -20 });
  const flujo = tramo(f, tba - 6, tri + 20);
  // vista cenital: arroyos que se juntan en un río que acaba en un pueblo
  const arroyos = ["M 150 560 Q 260 760 380 900", "M 940 600 Q 820 760 680 900", "M 540 540 Q 520 720 540 900"];
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#173d1c" }}>
      <Plano cam={cam} prof={1}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 70 }, (_, i) => (
            <circle key={i} cx={random(`cc${i}`) * W} cy={random(`cd${i}`) * H} r={50 + random(`ce${i}`) * 70} fill={i % 3 ? "#245a26" : "#2f6e2e"} />
          ))}
          {arroyos.map((d, i) => (
            <path key={i} d={d} stroke="#5fb4d8" strokeWidth={14} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - flujo} />
          ))}
          <path d="M 540 900 Q 560 1100 520 1250 Q 480 1400 560 1560" stroke="#5fb4d8" strokeWidth={46} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - tramo(f, tri - 6, tri + 18)} />
          {/* corriente */}
          {f > tri &&
            Array.from({ length: 8 }, (_, i) => {
              const t = ((f - tri) / 60 + i / 8) % 1;
              const y = 900 + t * 660;
              const x = 540 + Math.sin(t * 5) * 30;
              return <circle key={i} cx={x} cy={y} r={7} fill="#e8fbff" />;
            })}
          {/* pueblo */}
          {f > tge &&
            [[430, 1600], [520, 1650], [640, 1610], [600, 1700], [460, 1700]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y}) scale(${muelle(f, tge + i * 3, 10)})`}>
                <rect x={-30} y={-24} width={60} height={44} fill="#e9d6b0" />
                <path d="M -40 -22 L 0 -56 L 40 -22 Z" fill="#a8452a" />
              </g>
            ))}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.55} />
      <Rotulo f={f} inicio={ttr} texto="EL TRUCO DE SU PADRE" y={460} tam={54} fondo={VERDE} color="#00240f" giro={-2} />
      <Rotulo f={f} inicio={tba} texto="ARROYO" y={620} x={220} tam={40} color="#fff" />
      <Rotulo f={f} inicio={tri} texto="RÍO" y={1180} x={760} tam={56} fondo={AZUL} color="#002" giro={3} />
      <Rotulo f={f} inicio={tge} texto="GENTE" y={1450} x={300} tam={60} fondo={AMARILLO} color="#1a1000" giro={-3} />
    </AbsoluteFill>
  );
};

// ---------- 10 · cabaña, gasolina en la herida con gusanos, rescate el día 11 ----------
const gusanos: Fabrica = ({ en, dur }) => ({ f }) => {
  const tcab = en("cabana");
  const tgas = en("gasolina");
  const therida = en("herida");
  const tgu = en("gusanos");
  const t11 = en("11");
  const tres = en("rescataron");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.12, x: 0, y: -30 });
  const echa = tramo(f, tgas + 4, tgas + 20);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Selva f={f} semilla="gus" suelo={1350} rio />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: tramo(f, tcab - 6, tcab + 6) }}>
          {/* cabaña de leñadores */}
          <path d="M 520 1360 L 520 1080 L 960 1080 L 960 1360 Z" fill="#6b4a2a" />
          <path d="M 480 1090 L 740 900 L 1000 1090 Z" fill="#c9a66a" />
          {Array.from({ length: 6 }, (_, i) => (
            <line key={i} x1={520} y1={1110 + i * 42} x2={960} y2={1110 + i * 42} stroke="#4a3018" strokeWidth={4} />
          ))}
          <rect x={700} y={1200} width={90} height={160} fill="#2a1a0c" />
        </svg>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* brazo con la herida, en primer plano */}
          {f > therida - 10 && (
            <g transform={`translate(300 ${1300 + (1 - muelle(f, therida - 10, 12)) * 600})`}>
              <path d="M -320 60 L 260 -40 Q 320 -40 330 20 Q 320 80 260 80 L -320 180 Z" fill="#f0bf98" stroke="#a07050" strokeWidth={5} />
              <ellipse cx={20} cy={30} rx={90} ry={34} fill="#9a2a2a" />
              {f > tgu &&
                Array.from({ length: 9 }, (_, i) => {
                  const sale = tramo(f, tgas + 10, tgas + 30);
                  const x = -50 + (i % 5) * 30;
                  const y = 22 + Math.floor(i / 5) * 18 - sale * (40 + i * 12);
                  return <path key={i} d={`M ${x} ${y} q 6 ${-8 + Math.sin(f / 2 + i) * 6} 12 0 t 12 0`} stroke="#f2ead0" strokeWidth={8} fill="none" strokeLinecap="round" opacity={1 - sale * 0.8} />;
                })}
            </g>
          )}
          {/* lata de gasolina que se vuelca */}
          {f > tgas && (
            <g transform={`translate(${380 + echa * 20} ${1040}) rotate(${echa * -70})`}>
              <rect x={-60} y={-90} width={120} height={160} rx={14} fill="#d62f2f" />
              <rect x={20} y={-120} width={30} height={40} fill="#999" />
              <text x={0} y={10} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={26} fill="#fff">
                GAS
              </text>
            </g>
          )}
          {echa > 0.4 &&
            Array.from({ length: 6 }, (_, i) => {
              const t = ((f + i * 5) % 24) / 24;
              return <ellipse key={i} cx={300 + t * 10} cy={1100 + t * 200} rx={6} ry={10} fill="#e8c860" opacity={1 - t} />;
            })}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tcab} texto="UNA CABAÑA" y={470} tam={66} color="#fff" />
      <Rotulo f={f} inicio={tgas} texto="GASOLINA" y={590} x={330} tam={56} fondo={AMARILLO} color="#1a1000" giro={-3} />
      <Rotulo f={f} inicio={tgu} texto="GUSANOS" y={590} x={760} tam={56} fondo="#fff" color="#7a1a1a" giro={2} />
      <Rotulo f={f} inicio={t11} texto="DÍA 11" y={760} tam={100} color="#fff" />
      <Sello f={f} inicio={tres} x={540} y={1000} texto="RESCATADA" color="#12a052" tam={86} giro={-5} />
    </AbsoluteFill>
  );
};

// ---------- 11 · mito 1: lo que come el mono es seguro ----------
const Mono: React.FC<{ f: number; x: number; y: number; s?: number }> = ({ f, x, y, s = 1 }) => {
  const brazo = Math.sin(f / 6) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M 40 40 Q 140 ${120 + Math.sin(f / 10) * 20} 90 220`} stroke="#5a3a1e" strokeWidth={18} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={40} rx={70} ry={90} fill="#6b4524" />
      <ellipse cx={0} cy={60} rx={42} ry={60} fill="#c9a07a" />
      <circle cx={0} cy={-70} r={60} fill="#6b4524" />
      <circle cx={-58} cy={-74} r={20} fill="#c9a07a" />
      <circle cx={58} cy={-74} r={20} fill="#c9a07a" />
      <ellipse cx={0} cy={-56} rx={40} ry={34} fill="#c9a07a" />
      <circle cx={-16} cy={-76} r={7} fill="#111" />
      <circle cx={16} cy={-76} r={7} fill="#111" />
      <path d="M -14 -44 Q 0 -34 14 -44" stroke="#5a3a1e" strokeWidth={5} fill="none" />
      <path d={`M 50 10 Q 80 ${-40 + brazo} 30 ${-40 + brazo}`} stroke="#6b4524" strokeWidth={22} fill="none" strokeLinecap="round" />
      <circle cx={30} cy={-46 + brazo} r={22} fill="#9b2fb0" />
    </g>
  );
};
const mito1: Fabrica = ({ en, dur }) => ({ f }) => {
  const tmi = en("mito");
  const tmo = en("mono");
  const tfa = en("falso");
  const tfr = en("frutas");
  const tve = en("envenenan");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Selva f={f} semilla="mon" />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d="M -20 920 Q 400 880 900 960" stroke="#3a2a14" strokeWidth={40} fill="none" />
          {f > tmo - 10 && <Mono f={f} x={interpolate(muelle(f, tmo - 10, 14), [0, 1], [-200, 560])} y={830} s={1.2} />}
          {/* frutas: una «para monos», otra con calavera */}
          {f > tfr &&
            [[260, 1260, "#9b2fb0"], [440, 1300, "#e8a020"], [620, 1250, "#9b2fb0"]].map(([x, y, c], i) => (
              <g key={i} transform={`translate(${x} ${y}) scale(${muelle(f, tfr + i * 3, 10)})`}>
                <circle r={50} fill={c as string} />
                <path d="M 0 -50 q 10 -30 30 -36" stroke="#2a5a20" strokeWidth={8} fill="none" />
                {f > tve && (
                  <g>
                    <circle r={26} cx={0} cy={-4} fill="#fff" />
                    <circle cx={-9} cy={-8} r={6} fill="#111" />
                    <circle cx={9} cy={-8} r={6} fill="#111" />
                    <rect x={-10} y={10} width={20} height={10} fill="#fff" />
                  </g>
                )}
              </g>
            ))}
        </svg>
        <Yo f={f} x={200} y={1650} escala={0.55} acciones={[[0, "senalarArriba"], [tfa, "sorpresa"]]} cara={f > tfa ? "sorpresa" : "feliz"} sombra={false} />
      </Plano>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={tmi} texto="MITO Nº 1" y={460} tam={80} fondo={ROJO} color="#fff" giro={-3} />
      <Rotulo f={f} inicio={tmo} texto={"«SI EL MONO LO COME,\nTÚ TAMBIÉN»"} y={590} tam={46} color="#fff" />
      {f > tfa && <Marca f={f} inicio={tfa} x={560} y={900} tam={240} tipo="x" />}
      <Sello f={f} inicio={tfa} x={540} y={1120} texto="FALSO" color={ROJO} tam={90} giro={-8} />
      <Rotulo f={f} inicio={tve} texto="A TI TE ENVENENAN" y={1400} x={440} tam={46} fondo="#111" color={LIMA} giro={2} />
    </AbsoluteFill>
  );
};

// ---------- 12 · mito 2: «en línea recta» → acabas en círculos ----------
const mito2: Fabrica = ({ en, dur }) => ({ f }) => {
  const tmi = en("mito");
  const tre = en("recta");
  const tfa = en("falso");
  const tci = en("circulos");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: -20 });
  // camino real: empieza recto y se curva hasta cerrar un bucle
  const pasos = 90;
  const avance = tramo(f, tre, tci + 20);
  const puntos = Array.from({ length: Math.max(2, Math.round(pasos * avance)) }, (_, i) => {
    const t = i / pasos;
    const a = -Math.PI / 2 + t * Math.PI * 2.1 * Math.min(1, t * 1.6);
    const r = 330;
    return [540 + Math.cos(a) * r * Math.min(1, t * 3) + (1 - Math.min(1, t * 3)) * 0, 1150 + Math.sin(a) * r + 330 * (1 - Math.min(1, t * 3))];
  });
  const fin = puntos[puntos.length - 1];
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#173d1c" }}>
      <Plano cam={cam} prof={1}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 80 }, (_, i) => (
            <circle key={i} cx={random(`mc${i}`) * W} cy={random(`md${i}`) * H} r={40 + random(`me${i}`) * 60} fill={i % 3 ? "#245a26" : "#2f6e2e"} />
          ))}
          {/* lo que crees que haces: línea recta */}
          {f > tre && <line x1={540} y1={1480} x2={540} y2={1480 - tramo(f, tre, tre + 20) * 900} stroke="#fff" strokeWidth={8} strokeDasharray="20 18" opacity={0.6} />}
          {/* lo que haces de verdad */}
          {f > tfa && <polyline points={puntos.map((p) => p.join(",")).join(" ")} stroke={AMARILLO} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          {f > tfa && <circle cx={fin[0]} cy={fin[1]} r={20} fill={ROJO} stroke="#fff" strokeWidth={5} />}
          <circle cx={540} cy={1480} r={16} fill="#fff" />
        </svg>
      </Plano>
      <Cine f={f} vineta={0.55} />
      <Rotulo f={f} inicio={tmi} texto="MITO Nº 2" y={460} tam={80} fondo={ROJO} color="#fff" giro={-3} />
      <Rotulo f={f} inicio={tre} texto="«SIEMPRE EN LÍNEA RECTA»" y={590} tam={48} color="#fff" />
      <Sello f={f} inicio={tfa} x={790} y={760} texto="FALSO" color={ROJO} tam={70} giro={8} />
      <Rotulo f={f} inicio={tci} texto="ANDAS EN CÍRCULOS" y={1560} x={420} tam={56} fondo={AMARILLO} color="#1a1000" giro={-2} />
    </AbsoluteFill>
  );
};

// ---------- 13 · Colombia 2023: cuatro hermanos, 40 días tras el accidente de la avioneta ----------
const ninos: Fabrica = ({ en, dur }) => ({ f }) => {
  const t23 = en("2023");
  const tcu = en("cuatro");
  const tco = en("colombianos");
  const t40 = en("40");
  const tav = en("avioneta");
  const cam = mover(f, 0, dur, { z: 1.12, x: 0, y: -30 }, { z: 1.0, x: 0, y: 20 });
  const dias = Math.round(interpolate(f, [t40 - 6, t40 + 24], [1, 40], clamp));
  const ninosPos: [number, number, number, string][] = [
    [200, 1640, 0.5, "#e8433a"],
    [310, 1660, 0.42, "#2b6cd9"],
    [400, 1670, 0.32, "#f0a020"],
  ];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Selva f={f} semilla="nin" />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: tramo(f, tav - 10, tav + 4) }}>
          {/* avioneta estrellada entre los árboles */}
          <g transform="translate(680 1250) rotate(-24)">
            <path d="M -200 0 L 160 -16 Q 210 0 160 22 L -200 30 Z" fill="#e9eef2" />
            <path d="M -40 -6 L -10 -150 L 30 -150 L 30 -6 Z" fill="#cfd6dc" />
            <path d="M -180 0 L -210 -60 L -180 -60 L -150 0 Z" fill="#cfd6dc" />
            <circle cx={170} cy={4} r={14} fill="#555" />
          </g>
        </svg>
        {ninosPos.map(([x, y, s, c], i) => (
          <React.Fragment key={i}>{f > tcu + i * 3 && <Yo f={f + i * 13} x={x} y={y} escala={s} acciones={[[0, "reposo"]]} cara="serio" sudadera={c} sombra={false} />}</React.Fragment>
        ))}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {/* el bebé, en brazos de la mayor */}
          {f > tcu + 9 && <ellipse cx={226} cy={1500} rx={26} ry={18} fill="#f6e6c8" stroke="#c9b08a" strokeWidth={3} />}
        </svg>
      </Plano>
      <Plano cam={cam} prof={1.6}>
        <HojasDelante f={f} />
      </Plano>
      <Cine f={f} vineta={0.6} />
      <Rotulo f={f} inicio={t23} texto="2023" y={460} x={260} tam={90} fondo={AMARILLO} color="#1a1000" giro={-3} />
      {f > tco && (
        <div style={{ position: "absolute", left: 520, top: 470, width: 440, height: 96, borderRadius: 14, overflow: "hidden", display: "flex", flexDirection: "column", transform: `rotate(2deg) scale(${muelle(f, tco, 10)})`, boxShadow: "0 10px 24px rgba(0,0,0,0.4)" }}>
          <div style={{ flex: 2, background: "#fcd116", fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "#1a1000", textAlign: "center", lineHeight: "48px" }}>COLOMBIA</div>
          <div style={{ flex: 1, background: "#003893" }} />
          <div style={{ flex: 1, background: "#ce1126" }} />
        </div>
      )}
      <Rotulo f={f} inicio={tcu} texto="4 HERMANOS" y={1240} x={300} tam={56} fondo="#fff" color="#111" giro={-2} />
      {f > t40 - 6 && (
        <div style={{ position: "absolute", left: 0, top: 640, width: W, textAlign: "center", fontFamily: SANS, fontWeight: 900, transform: `scale(${0.7 + 0.3 * muelle(f, t40 - 6, 10)})` }}>
          <div style={{ fontSize: 190, color: "#fff", lineHeight: 1, textShadow: "0 10px 40px rgba(0,0,0,0.85)" }}>{dias}</div>
          <div style={{ fontSize: 50, color: AMARILLO, textShadow: "0 4px 14px rgba(0,0,0,0.85)" }}>DÍAS SOLOS EN LA SELVA</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 14 · Lesly, 13 años, cuidó de los demás con harina de yuca y frutas ----------
const lesly: Fabrica = ({ en, dur }) => ({ f }) => {
  const tle = en("lesly");
  const t13 = en("13");
  const tcu = en("cuido");
  const tbe = en("bebe");
  const tyu = en("yuca");
  const tfr = en("frutas");
  const cam = mover(f, 0, dur, { z: 1.0, x: -20, y: 0 }, { z: 1.15, x: 20, y: -40 });
  const Ficha = ({ t0, x, y, texto, color }: { t0: number; x: number; y: number; texto: string; color: string }) =>
    f < t0 ? null : (
      <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, 0) scale(${muelle(f, t0, 10)})`, padding: "12px 30px", borderRadius: 40, background: color, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: "#1a1000", whiteSpace: "nowrap", boxShadow: "0 10px 26px rgba(0,0,0,0.45)" }}>
        {texto}
      </div>
    );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Selva f={f} semilla="les" luz={0.8} />
        {/* refugio de hojas */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d="M 80 1640 L 360 1240 L 640 1640 Z" fill="#2a5a20" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={hoja(260, 50)} fill={i % 2 ? "#3d7a2e" : "#336a28"} transform={`translate(${130 + i * 62} 1640) rotate(${-40 + i * 11})`} />
          ))}
        </svg>
        <Yo f={f} x={300} y={1680} escala={0.62} acciones={[[0, "reposo"], [tcu, "contento"]]} cara={f > tcu ? "feliz" : "serio"} sudadera="#e8433a" sombra={false} />
        {[[430, 0.48, "#2b6cd9"], [530, 0.36, "#f0a020"]].map(([x, s, c], i) => (
          <React.Fragment key={i}>{f > tcu + i * 4 && <Yo f={f + i * 11} x={x as number} y={1690} escala={s as number} acciones={[[0, "reposo"]]} cara="feliz" sudadera={c as string} sombra={false} />}</React.Fragment>
        ))}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {f > tbe && (
            <g transform={`translate(330 1460) scale(${muelle(f, tbe, 10)})`}>
              <ellipse rx={44} ry={30} fill="#f6e6c8" stroke="#c9b08a" strokeWidth={4} />
              <circle cx={30} cy={-16} r={18} fill="#e8b48a" />
            </g>
          )}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.55} tinte="rgba(255,200,100,0.15)" />
      <Rotulo f={f} inicio={tle} texto="LESLY" y={460} x={330} tam={90} color="#fff" />
      <Rotulo f={f} inicio={t13} texto="13 AÑOS" y={480} x={760} tam={58} fondo={AMARILLO} color="#1a1000" giro={3} />
      <Rotulo f={f} inicio={tcu} texto="CUIDÓ DE SUS HERMANOS" y={640} tam={50} fondo="#fff" color="#111" giro={-2} />
      <Rotulo f={f} inicio={tbe} texto="BEBÉ DE 11 MESES" y={1120} x={330} tam={40} color="#fff" />
      <Ficha t0={tyu} x={780} y={860} texto="HARINA DE YUCA" color="#f2e2a8" />
      <Ficha t0={tfr} x={780} y={980} texto="FRUTAS" color={LIMA} />
    </AbsoluteFill>
  );
};

// ---------- 15 · final: oyes un río a lo lejos; ¿vas o esperas? ----------
const final: Fabrica = ({ en, dur }) => ({ f }) => {
  const tri = en("rio");
  const tq = en("haces");
  const ta = en("a", 2); // la 1ª «a» es la de «a lo lejos»
  const tb = en("b");
  const tco = en("comenta");
  const ts = en("sigueme");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: -30 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plano cam={cam} prof={1}>
        <Selva f={f} semilla="fin" noche={0.25} />
        <Yo f={f} x={230} y={1720} escala={0.5} acciones={[[0, "reposo"], [tri, "senalar"], [tq, "pensar"]]} cara="pensativo" sombra={false} />
        {/* ondas de sonido del río, a lo lejos */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {f > tri &&
            [0, 1, 2].map((i) => {
              const t = ((f - tri + i * 12) % 36) / 36;
              return <path key={i} d={`M ${900 - t * 200} ${1340 - 60 - t * 40} q ${-30 - t * 20} ${60 + t * 40} 0 ${120 + t * 80}`} stroke={AZUL} strokeWidth={8} fill="none" opacity={1 - t} strokeLinecap="round" />;
            })}
        </svg>
      </Plano>
      <Cine f={f} vineta={0.7} />
      <Rotulo f={f} inicio={tri} texto="OYES UN RÍO A LO LEJOS" y={500} tam={52} fondo={AZUL} color="#002" giro={-2} />
      <Rotulo f={f} inicio={tq} texto="¿QUÉ HACES?" y={620} tam={100} color="#fff" />
      <Opcion f={f} inicio={ta} letra="A" texto={"Vas hacia el río"} color={ROJO} y={820} marcada={f > tco && Math.floor(f / 12) % 2 === 0} />
      <Opcion f={f} inicio={tb} letra="B" texto={"Esperas donde estás"} color="#2b6cd9" y={980} marcada={f > tco && Math.floor(f / 12) % 2 === 1} />
      <Rotulo f={f} inicio={tco} texto="COMENTA A o B" y={1140} x={440} tam={60} color={AMARILLO} />
      {f > ts && (
        <div style={{ position: "absolute", left: 600, top: 1260, transform: `translateX(-50%) scale(${muelle(f, ts, 9)})`, padding: "18px 44px", borderRadius: 60, background: f > ts + 8 ? "#2a3550" : ROJO, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 52, whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.5)" }}>
          {f > ts + 8 ? "SIGUIENDO ✓" : "SEGUIR"}
        </div>
      )}
    </AbsoluteFill>
  );
};

const FABRICAS: Record<Ilustracion, Fabrica> = { gancho, oscuridad, calor, pies, bichos, agua, juliane, caminar, truco, gusanos, mito1, mito2, ninos, lesly, final };

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> =>
  Object.fromEntries((Object.keys(FABRICAS) as Ilustracion[]).map((k) => [k, FABRICAS[k](esc[k])])) as Record<Ilustracion, Dibujo>;
