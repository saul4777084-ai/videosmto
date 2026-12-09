// «Naruto vs Gojo» — mismas piezas y fondos anime de «Tanjiro vs Zoro» (Fondo, Nombre, Chip, Encabezado…) y
// personajes de Personajes.tsx. Cada elemento entra en su palabra.
// Zonas: subtítulos arriba (y≈190–430), rótulos debajo (y≈450–640), avatar abajo a la DERECHA (x > 720, y > 1420).
import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Cine, mover, Opcion, Plano } from "../Desierto/Ilustraciones";
import { MONTSERRAT } from "../comun/fuentes";
import { Dibujo } from "../comun/tipos";
import { muelle, ROJO, Sello, tramo, W, H } from "../Frio/Piezas";
import { Candado, Chip, CIAN, Encabezado, Fogonazo, Fondo, Motas, Nombre, ORO, SUELO, temblor, Titulo } from "../Zenitsu/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";
import { Gojo, Naruto } from "./Personajes";

type Fabrica = (e: Escenario) => Dibujo;
const NARANJA = "#ff9a2a";
const AZUL = "#3a8aff";
const ROJOG = "#ff3a3a";
const MORADO = "#a04aff";
const CELESTE = "#7ad8ff";

// nube de humo de los clones de sombra
const Humo: React.FC<{ f: number; inicio: number; x: number; y: number; tam?: number }> = ({ f, inicio, x, y, tam = 1 }) => {
  const t = tramo(f, inicio, inicio + 16);
  if (f < inicio || t >= 1) return null;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - t }}>
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        const r = (40 + t * 90) * tam;
        return <circle key={i} cx={x + Math.cos(a) * r * 0.8} cy={y + Math.sin(a) * r * 0.5} r={(50 + t * 50) * tam} fill="#f4f4f8" stroke="#9aa0b0" strokeWidth={4} />;
      })}
    </svg>
  );
};

// el Infinito: ondas concéntricas en el punto donde el golpe se frena
const Ondas: React.FC<{ f: number; x: number; y: number; fuerza: number; color?: string }> = ({ f, x, y, fuerza, color = CELESTE }) =>
  fuerza <= 0 ? null : (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: fuerza }}>
      {Array.from({ length: 5 }, (_, i) => {
        const t = ((f + i * 6) % 30) / 30;
        return <ellipse key={i} cx={x} cy={y} rx={30 + t * 170} ry={50 + t * 260} fill="none" stroke={color} strokeWidth={5 - t * 4} opacity={1 - t} />;
      })}
      <circle cx={x} cy={y} r={26} fill="#fff" opacity={0.6} />
    </svg>
  );

// ---------- 1 · gancho: pantalla partida en diagonal ----------
const gancho: Fabrica = ({ en, dur }) => ({ f }) => {
  const tg = en("Gojo:");
  const tq = en("¿Quién");
  const cam = mover(f, 0, dur, { z: 1.1, x: 0, y: 0 }, { z: 1.0, x: 0, y: -20 });
  const entraG = muelle(f, tg - 4, 14);
  return (
    <AbsoluteFill style={{ background: "#05060f" }}>
      <AbsoluteFill style={{ clipPath: "polygon(0 0, 620px 0, 470px 1920px, 0 1920px)" }}>
        <Fondo tipo="aldea" f={f} cam={cam} x={150} />
        <Plano cam={cam} prof={1}>
          <Naruto id="g1n" f={f} x={290} y={SUELO} alto={1040} brillo={0.4} cara="decidido" aura={NARANJA} />
        </Plano>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: "polygon(620px 0, 1080px 0, 1080px 1920px, 470px 1920px)" }}>
        <Fondo tipo="ciudad" f={f} cam={cam} x={-120} />
        <Plano cam={cam} prof={1}>
          <Gojo id="g1g" f={f} x={800 + (1 - entraG) * 400} y={SUELO} alto={1180} brillo={0.4} cara="sonrisa" />
        </Plano>
      </AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d="M 640 -40 L 450 1960" stroke="#fff" strokeWidth={10} />
        <path d="M 640 -40 L 450 1960" stroke={MORADO} strokeWidth={30} opacity={0.35} />
      </svg>
      <Nombre f={f} inicio={0} kanji="ナルト × 五条" texto="NARUTO VS GOJO" sub="NARUTO · JUJUTSU KAISEN" color={ORO} tam={86} />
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

// ---------- 2 · Naruto: el zorro de nueve colas y los clones ----------
const naruto: Fabrica = ({ en, dur }) => ({ f }) => {
  const tz = en("zorro");
  const tc = en("clones");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 40 });
  const kurama = f >= tz && f < tc;
  const clones = f >= tc - 4;
  return (
    <AbsoluteFill>
      <Fondo tipo="aldea" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        {clones &&
          [
            [170, 0.78, 0],
            [880, 0.78, 3],
            [330, 0.86, 6],
            [720, 0.86, 9],
          ].map(([cx, e, d]) => <Naruto key={cx} id={`n2c${cx}`} f={f + d * 7} x={cx} y={SUELO - 60} alto={1000 * e} cara="sonrisa" pose="sello" opacidad={tramo(f, tc + d, tc + d + 4)} />)}
        <Naruto id="n2" f={f} x={540} y={SUELO} alto={1060} cara={kurama ? "decidido" : "sonrisa"} pose={clones ? "sello" : "reposo"} modo={kurama ? "kurama" : "normal"} />
      </Plano>
      {clones && [0, 3, 6, 9].map((d, i) => <Humo key={i} f={f} inicio={tc + d - 2} x={[170, 880, 330, 720][i]} y={1100} tam={0.9} />)}
      <Fogonazo f={f} en={tz} fuerza={0.4} color={NARANJA} />
      <Nombre f={f} inicio={0} kanji="ナルト" texto="NARUTO" sub="NARUTO SHIPPUDEN" color={NARANJA} />
      <Chip f={f} inicio={tz} texto="KURAMA: EL ZORRO DE 9 COLAS" y={1440} x={470} color={NARANJA} />
      <Chip f={f} inicio={tc} texto="MILES DE CLONES DE SOMBRA" y={1550} x={470} color={CIAN} />
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 3 · Gojo: los Seis Ojos y el Infinito ----------
const gojo: Fabrica = ({ en, dur }) => ({ f }) => {
  const ts = en("Seis");
  const ti = en("Infinito,");
  const tf = en("fuerte.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.1, x: 0, y: 40 });
  const ojos = f >= ts;
  return (
    <AbsoluteFill>
      <Fondo tipo="ciudad" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <Gojo id="g3" f={f} x={520} y={SUELO} alto={1200} venda={!ojos} cara={f >= tf ? "contento" : "sonrisa"} brillo={ojos ? 0.35 : 0} />
      </Plano>
      <Ondas f={f} x={520} y={1150} fuerza={tramo(f, ti - 2, ti + 8) * 0.8} />
      <Fogonazo f={f} en={ts} fuerza={0.45} color={CELESTE} />
      <Nombre f={f} inicio={0} kanji="五条悟" texto="GOJO" sub="JUJUTSU KAISEN" color={CELESTE} />
      <Chip f={f} inicio={ts} texto="LOS SEIS OJOS" y={1440} x={470} color={CELESTE} />
      <Chip f={f} inicio={ti} texto="EL INFINITO" y={1550} x={470} color={MORADO} />
      <Titulo f={f} inicio={tf} texto="«EL MÁS FUERTE»" y={650} tam={80} brillo={CELESTE} />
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
    ["EL INFINITO", CELESTE],
    ["VACÍO INFINITO", MORADO],
    ["EL PÚRPURA", ROJOG],
  ];
  const pulso = f >= tp ? 0.5 + 0.5 * Math.sin((f - tp) / 3) : 0;
  return (
    <AbsoluteFill>
      <Fondo tipo="noche" f={f} cam={cam} filtro="brightness(0.55) blur(4px)" />
      <Plano cam={cam} prof={1}>
        <Naruto id="n4" f={f} x={260} y={SUELO + 20} alto={820} cara={f >= tp ? "susto" : "serio"} />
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
            <span style={{ fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 56, color: "#fff", letterSpacing: 3, flex: 1 }}>{t}</span>
            <Candado color={c} />
          </div>
        );
      })}
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 5 · problema 1: el Infinito (el golpe se frena y nunca llega) ----------
const infinito: Fabrica = ({ en, dur }) => ({ f }) => {
  const tg = en("golpe");
  const tn = en("nunca");
  const tt = en("tocarlo.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 30, y: 20 });
  // el golpe avanza cada vez más despacio: se acerca a la barrera pero nunca la alcanza
  const avance = f < tg ? 0 : 1 - Math.exp(-(f - tg) / 14);
  const xN = 260 + avance * 150;
  const choque = f >= tg + 8;
  return (
    <AbsoluteFill>
      <Fondo tipo="ciudad" f={f} cam={cam} filtro="brightness(0.7)" />
      <Plano cam={cam} prof={1}>
        <Gojo id="g5" f={f} x={790} y={SUELO} alto={1160} cara="sonrisa" />
        <Naruto id="n5" f={f} x={xN} y={SUELO} alto={1000} espejo pose={f >= tg ? "golpe" : "reposo"} cara={f >= tn ? "sorpresa" : "enfadado"} brillo={0.3} aura={NARANJA} />
      </Plano>
      {/* el puño (x=-40, y=400 del lienzo, reflejado) queda en xN + 243 */}
      <Ondas f={f} x={xN + 275} y={1086} fuerza={choque ? 0.9 : 0} />
      {choque && (
        <div style={{ position: "absolute", left: 120, top: 1480, fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 70, color: "#fff", textShadow: `0 0 20px ${CELESTE}, 0 0 8px #000` }}>
          {(Math.exp(-(f - tg) / 14) * 10).toFixed(3).replace(".", ",")} cm
        </div>
      )}
      <Encabezado f={f} n={1} nombre="EL INFINITO" color={CELESTE} />
      <Titulo f={f} inicio={tt} texto="NUNCA LO TOCA" y={650} tam={88} brillo={CELESTE} />
      <Cine f={f} vineta={0.65} />
    </AbsoluteFill>
  );
};

// ---------- 6 · problema 2: el Vacío Infinito ----------
const vacio: Fabrica = ({ en, dur }) => ({ f }) => {
  const td = en("dominio");
  const ti = en("información");
  const tp = en("paralizado.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 30 });
  const dominio = f >= td;
  const sacude = temblor(f, td, 30);
  return (
    <AbsoluteFill style={{ transform: `translate(${sacude.x}px, ${sacude.y}px)` }}>
      <Fondo tipo={dominio ? "vacio" : "ciudad"} f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <Gojo id="g6" f={f} x={680} y={SUELO} alto={1180} pose="dedos" venda={false} cara="serio" brillo={dominio ? 0.6 : 0.2} aura={MORADO} />
        <div style={{ position: "absolute", inset: 0, filter: f >= tp ? "grayscale(0.7) brightness(0.8)" : undefined }}>
          <Naruto id="n6" f={f >= tp ? tp : f} x={230} y={SUELO + 30} alto={820} cara={f >= ti ? "sorpresa" : "decidido"} />
        </div>
      </Plano>
      {/* información infinita: símbolos que entran en la cabeza de Naruto */}
      {f >= ti && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 40 }, (_, i) => {
            const r = (k: string) => random(`inf${i}${k}`);
            const t = ((f - ti) * (0.03 + r("v") * 0.03) + r("t")) % 1;
            const x0 = r("x") * W;
            const y0 = r("y") * H;
            const x = x0 + (230 - x0) * t;
            const y = y0 + (1230 - y0) * t;
            return (
              <text key={i} x={x} y={y} fontFamily={MONTSERRAT} fontWeight={900} fontSize={34 * (1 - t) + 10} fill="#e8dcff" opacity={0.8 * (1 - t)}>
                {["∞", "01", "∑", "π", "∫", "∆", "√", "≠"][i % 8]}
              </text>
            );
          })}
        </svg>
      )}
      <Fogonazo f={f} en={td} fuerza={0.7} color="#e0d0ff" />
      <Encabezado f={f} n={2} nombre="VACÍO INFINITO" color={MORADO} />
      <Chip f={f} inicio={td} texto="EXPANSIÓN DE DOMINIO" y={650} x={W / 2} color={MORADO} />
      <Sello f={f} inicio={tp} x={330} y={1060} texto="PARALIZADO" tam={70} />
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 7 · Naruto suspendió el examen de clones… y hoy hace miles ----------
const academia: Fabrica = ({ en, dur }) => ({ f }) => {
  const ts = en("suspendió");
  const tc = en("clones.");
  const tm = en("miles.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.06, x: 0, y: 0 });
  const miles = f >= tm - 4;
  return (
    <AbsoluteFill>
      <Fondo tipo="aldea" f={f} cam={cam} filtro={miles ? undefined : "saturate(0.7) brightness(0.85)"} />
      <Plano cam={cam} prof={1}>
        {miles &&
          Array.from({ length: 14 }, (_, i) => {
            const fila = Math.floor(i / 5);
            const cx = 120 + (i % 5) * 210 + (fila % 2) * 100;
            const d = (i * 2) % 9;
            return <Naruto key={i} id={`n7c${i}`} f={f + i * 5} x={cx} y={1300 + fila * 130} alto={560 + fila * 120} cara={i % 3 ? "contento" : "sonrisa"} pose={i % 2 ? "sello" : "reposo"} opacidad={tramo(f, tm + d, tm + d + 3)} />;
          })}
        {!miles && (
          <>
            <Naruto id="n7" f={f} x={330} y={SUELO} alto={960} cara={f >= ts ? "susto" : "serio"} pose="sello" />
            {/* el clon que le salió mal: pálido y tirado en el suelo */}
            {f >= tc && (
              <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `translate(${560}px, ${1640}px) rotate(-90deg) translate(-540px, -1700px)`, filter: "grayscale(1) brightness(1.6) contrast(0.6)", opacity: tramo(f, tc, tc + 6) }}>
                <Naruto id="n7m" f={tc} x={540} y={1700} alto={560} cara="susto" />
              </div>
            )}
          </>
        )}
      </Plano>
      {miles && Array.from({ length: 6 }, (_, i) => <Humo key={i} f={f} inicio={tm + i * 2 - 2} x={120 + i * 170} y={1150 + (i % 2) * 120} tam={0.8} />)}
      {f >= ts && !miles && (
        <div style={{ position: "absolute", left: 600, top: 760, width: 330, height: 420, background: "#f8f4e8", borderRadius: 8, boxShadow: "0 10px 30px #0008", transform: `rotate(6deg) scale(${muelle(f, ts, 10)})`, padding: 24, boxSizing: "border-box" }}>
          <div style={{ fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 30, color: "#333" }}>EXAMEN: CLONES</div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ height: 8, background: "#c8c2b4", borderRadius: 4, margin: "22px 0", width: `${90 - i * 9}%` }} />
          ))}
          <div style={{ position: "absolute", left: 40, top: 230, fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 64, color: ROJO, border: `6px solid ${ROJO}`, borderRadius: 10, padding: "4px 14px", transform: "rotate(-14deg)" }}>
            SUSPENSO ×3
          </div>
        </div>
      )}
      <Titulo f={f} inicio={tm} texto="¡HOY HACE MILES!" y={560} tam={84} brillo={NARANJA} />
      <Cine f={f} vineta={0.6} />
    </AbsoluteFill>
  );
};

// ---------- 8 · problema 3: el Púrpura (azul + rojo = borrar) ----------
const purpura: Fabrica = ({ en, dur }) => ({ f }) => {
  const ta = en("azul");
  const tr = en("rojo");
  const tb = en("borra");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 30 });
  const color = f >= tb - 6 ? MORADO : f >= tr ? ROJOG : AZUL;
  const rayo = tramo(f, tb, tb + 10);
  const sacude = temblor(f, tb, 40);
  return (
    <AbsoluteFill style={{ transform: `translate(${sacude.x}px, ${sacude.y}px)` }}>
      <Fondo tipo="ciudad" f={f} cam={cam} filtro={`brightness(${0.7 - rayo * 0.2}) hue-rotate(${rayo * 30}deg)`} />
      <Plano cam={cam} prof={1}>
        <Gojo id="g8" f={f} x={760} y={SUELO} alto={1160} pose={f >= ta ? "orbe" : "bolsillos"} orbe={color} venda={f < tb - 6} cara={f >= tb ? "serio" : "sonrisa"} brillo={0.5} aura={color} />
      </Plano>
      {/* el rayo morado que borra todo a su paso */}
      {rayo > 0 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="rayoP" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={MORADO} stopOpacity={0} />
              <stop offset="0.3" stopColor={MORADO} />
              <stop offset="0.5" stopColor="#fff" />
              <stop offset="0.7" stopColor={MORADO} />
              <stop offset="1" stopColor={MORADO} stopOpacity={0} />
            </linearGradient>
          </defs>
          <rect x={-20} y={1000} width={760 * rayo} height={320} fill="url(#rayoP)" opacity={0.9} />
          {Array.from({ length: 20 }, (_, i) => (
            <circle key={i} cx={random(`pp${i}`) * 760 * rayo} cy={1010 + random(`py${i}`) * 300} r={6 + random(`pr${i}`) * 10} fill="#fff" opacity={0.7} />
          ))}
        </svg>
      )}
      <Chip f={f} inicio={ta} texto="AZUL: ATRAE" y={1440} x={470} color={AZUL} />
      <Chip f={f} inicio={tr} texto="ROJO: REPELE" y={1550} x={470} color={ROJOG} />
      <Fogonazo f={f} en={tb} fuerza={0.7} color="#e8c8ff" />
      <Encabezado f={f} n={3} nombre="EL PÚRPURA" color={MORADO} />
      <Sello f={f} inicio={tb + 6} x={330} y={880} texto="¡BORRADO!" tam={90} />
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 9 · su mejor carta: el Modo Barión ----------
const carta: Fabrica = ({ en, dur }) => ({ f }) => {
  const tb = en("Barión:");
  const tv = en("vida");
  const tt = en("tocarlo,");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 30 });
  const vida = 1 - tramo(f, tv, tv + 40) * 0.85;
  return (
    <AbsoluteFill>
      <Fondo tipo="tormenta" f={f} cam={cam} filtro="hue-rotate(-40deg) saturate(1.3)" />
      <Motas f={f} n={34} color="#ffb05a" semilla="bar" sube={1.5} />
      <Plano cam={cam} prof={1}>
        <Naruto id="n9" f={f} x={480} y={SUELO} alto={1100} modo={f >= tb - 4 ? "barion" : "normal"} pose={f >= tt ? "golpe" : "reposo"} cara="decidido" />
      </Plano>
      {/* barra de vida del rival que se consume */}
      {f >= tv && (
        <div style={{ position: "absolute", left: 140, top: 1440, width: 560, opacity: tramo(f, tv, tv + 6) }}>
          <div style={{ fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 34, color: "#fff", marginBottom: 10, textShadow: "0 0 10px #000" }}>VIDA DEL RIVAL</div>
          <div style={{ height: 40, borderRadius: 20, background: "rgba(10,10,20,0.85)", border: "4px solid #fff", overflow: "hidden" }}>
            <div style={{ width: `${vida * 100}%`, height: "100%", background: vida > 0.4 ? "#4ade80" : ROJO }} />
          </div>
        </div>
      )}
      <Fogonazo f={f} en={tb} fuerza={0.5} color={NARANJA} />
      <Nombre f={f} inicio={tb - 10} kanji="重粒子モード" texto="MODO BARIÓN" sub="SU MEJOR CARTA" color={NARANJA} tam={92} />
      <Titulo f={f} inicio={tt} texto="SI LO TOCA, GANA" y={700} tam={80} brillo={NARANJA} />
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 10 · pero los Seis Ojos encuentran al Naruto de verdad ----------
const seisojos: Fabrica = ({ en, dur }) => ({ f }) => {
  const te = en("energía");
  const tv = en("verdad");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: 0, y: 30 });
  const escaneo = f >= te;
  const real = 3;
  const posiciones: [number, number, number][] = [
    [110, 1180, 520],
    [300, 1220, 560],
    [500, 1180, 520],
    [210, 1420, 640],
    [420, 1440, 660],
    [620, 1400, 620],
  ];
  return (
    <AbsoluteFill>
      <Fondo tipo="ciudad" f={f} cam={cam} filtro={escaneo ? "brightness(0.55) hue-rotate(160deg)" : "brightness(0.7)"} />
      <Plano cam={cam} prof={1}>
        <Gojo id="g10" f={f} x={860} y={SUELO - 40} alto={1000} venda={false} cara="sonrisa" brillo={escaneo ? 0.5 : 0.2} />
        {posiciones.map(([cx, cy, al], i) => (
          <div key={i} style={{ position: "absolute", inset: 0, filter: escaneo && i !== real ? "grayscale(0.8) brightness(0.7)" : undefined }}>
            <Naruto id={`n10c${i}`} f={f + i * 6} x={cx} y={cy} alto={al} cara={f >= tv && i === real ? "sorpresa" : "decidido"} pose={i % 2 ? "sello" : "reposo"} />
          </div>
        ))}
      </Plano>
      {escaneo && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <rect x={0} y={700 + ((f - te) * 28) % 900} width={W} height={10} fill={CELESTE} opacity={0.7} />
          {f >= tv && (
            <g transform={`translate(${posiciones[real][0]} ${posiciones[real][1] - posiciones[real][2] * 0.78})`}>
              <circle r={110 - 30 * muelle(f, tv, 10)} fill="none" stroke={ROJOG} strokeWidth={8} />
              <path d="M -110 0 h 50 M 60 0 h 50 M 0 -110 v 50 M 0 60 v 50" stroke={ROJOG} strokeWidth={8} />
            </g>
          )}
        </svg>
      )}
      <Chip f={f} inicio={te} texto="VE LA ENERGÍA DE TODO" y={650} x={W / 2} color={CELESTE} />
      <Titulo f={f} inicio={tv} texto="¡ESE ES EL REAL!" y={760} tam={72} brillo={ROJOG} />
      <Cine f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// ---------- 11 · veredicto: gana Gojo ----------
const veredicto: Fabrica = ({ en, dur }) => ({ f }) => {
  const tg = en("Gojo.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.08, x: -10, y: 30 });
  return (
    <AbsoluteFill>
      <Fondo tipo="ciudad" f={f} cam={cam} />
      <Plano cam={cam} prof={1}>
        <Naruto id="n11" f={f} x={230} y={1620} alto={760} cara={f >= tg ? "susto" : "decidido"} opacidad={0.92} />
        <Gojo id="g11" f={f} x={620} y={SUELO} alto={1200} cara={f >= tg ? "contento" : "sonrisa"} brillo={0.6 * tramo(f, tg - 3, tg + 10)} />
      </Plano>
      {f >= tg && <Motas f={f} n={40} color="#d8f0ff" semilla="ver" sube={1.2} />}
      <Nombre f={f} inicio={0} kanji="判決" texto="VEREDICTO" sub="" color={ORO} />
      <Titulo f={f} inicio={tg} texto="GANA GOJO" y={640} tam={104} color={CELESTE} brillo="#000" />
      <Chip f={f} inicio={en("fuerte,")} texto="NARUTO: PEGA MÁS FUERTE" y={1400} x={470} color={NARANJA} />
      <Chip f={f} inicio={en("tocar.")} texto="GOJO: NO SE LE PUEDE TOCAR" y={1510} x={470} color={CELESTE} />
      <Fogonazo f={f} en={tg} fuerza={0.5} color="#e0f4ff" />
      <Cine f={f} vineta={0.55} />
    </AbsoluteFill>
  );
};

// ---------- 12 · final A/B: ¿o Naruto lo convence hablando? ----------
const final: Fabrica = ({ en, dur }) => ({ f }) => {
  const ta = en("A:");
  const tb = en("B:");
  const th = en("hablando,");
  const tc = en("Comenta");
  const tsg = en("sígueme.");
  const cam = mover(f, 0, dur, { z: 1.0, x: 0, y: 0 }, { z: 1.06, x: 0, y: 20 });
  const s = muelle(f, tsg, 8);
  const habla = f >= th;
  return (
    <AbsoluteFill>
      <Fondo tipo="aldea" f={f} cam={cam} filtro="brightness(0.8)" />
      <Plano cam={cam} prof={1}>
        <Naruto id="n12" f={f} x={300} y={SUELO + 20} alto={900} cara={habla ? (Math.floor(f / 6) % 2 ? "contento" : "sonrisa") : "serio"} pose="reposo" />
        <Gojo id="g12" f={f} x={790} y={SUELO + 20} alto={1020} venda={!habla} cara={habla ? "sorpresa" : "sonrisa"} />
      </Plano>
      {habla && (
        <div style={{ position: "absolute", left: 90, top: 800, padding: "18px 26px", background: "#fff", borderRadius: 30, fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 34, color: "#222", transform: `scale(${muelle(f, th, 9)})`, boxShadow: "0 8px 20px #0006" }}>
          …¡y por eso, dattebayo!
        </div>
      )}
      {habla && <Motas f={f} n={10} color="#ffd0e0" semilla="cor" sube={0.8} />}
      <Titulo f={f} inicio={0} texto="¿TÚ QUÉ CREES?" y={470} tam={84} />
      <Opcion f={f} inicio={ta} letra="A" texto="GANA GOJO" color="#3a8aff" y={980} />
      <Opcion f={f} inicio={tb} letra="B" texto="NARUTO LO CONVENCE HABLANDO" color="#ff7a1a" y={1140} />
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
  naruto: naruto(e.naruto),
  gojo: gojo(e.gojo),
  tres: tres(e.tres),
  infinito: infinito(e.infinito),
  vacio: vacio(e.vacio),
  academia: academia(e.academia),
  purpura: purpura(e.purpura),
  carta: carta(e.carta),
  seisojos: seisojos(e.seisojos),
  veredicto: veredicto(e.veredicto),
  final: final(e.final),
});
