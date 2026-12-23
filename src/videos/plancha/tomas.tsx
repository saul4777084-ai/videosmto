import React from "react";
import {
  Cam as CamBase,
  entre,
  Haz,
  mano,
  orbita,
  Particulas,
  ruta,
  suma,
  V3,
} from "../ayuno/escena";
import { LienzoCola, Suelo } from "../cola/objetos";
import { Contador } from "../escaleras/objetos";
import { Atleta } from "../sentadillas/objetos";
import { Pose, TRONCO } from "../sentadillas/persona";
import { enTronco } from "../sentado/pose";
import {
  Anillo,
  C_ACENTO,
  C_CALMA,
  C_DOLOR,
  C_FUERZA,
  C_NERVIO,
  C_SANO,
  C_TIEMBLA,
  EsterillaLarga,
  Linea,
  Nucleo,
} from "./objetos";
import { posePlancha, respira, tobillos } from "./pose";

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si haces 1 minuto de plancha al día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 * Un solo personaje (el Atleta de las sentadillas) en plancha sobre su esterilla: nada más.
 */
export type PropsToma = { t: number; d: number };

const dist = (a: V3, b: V3) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Las cámaras se escriben cerca y se alejan este factor desde el punto al que miran. */
const K = 1.75;
const Cam: React.FC<{ pos: V3; mira: V3; fov?: number }> = ({ pos, mira, fov }) => (
  <CamBase
    pos={[mira[0] + (pos[0] - mira[0]) * K, mira[1] + (pos[1] - mira[1]) * K, mira[2] + (pos[2] - mira[2]) * K]}
    mira={mira}
    fov={fov}
  />
);
/** Centro del cuerpo en plancha (para la cámara). */
const CENTRO: V3 = [0, 0.32, 0.1];
/** Hombros (centro) en el mundo. */
const hombros = (p: Pose): V3 => enTronco(p, [0, 0.47, -0.01]);
/** Zona lumbar (en el mundo). */
const lumbar = (p: Pose): V3 => enTronco(p, [0, 0.1, -0.1]);

const Luces: React.FC<{ piel?: number; calido?: number }> = ({ piel = 0, calido = 0 }) => (
  <>
    <ambientLight intensity={0.1 + piel * 0.08} color="#5a4a8a" />
    <directionalLight position={[-2, 3, -3]} intensity={1.4} color="#6a8aff" />
    <directionalLight position={[2.5, 2, -2]} intensity={1.0 + calido * 0.5} color={C_ACENTO} />
    <directionalLight position={[1.4, 2.6, 3]} intensity={0.6 + piel * 1.0} color="#fff0e8" />
    <spotLight position={[0.3, 3, 0.8]} angle={0.6} penumbra={0.8} intensity={piel * 3.5} distance={7} color="#fff0e0" />
  </>
);

/** Suelo, esterilla y polvo flotando: lo mismo en todas las tomas. */
const Ambiente: React.FC<{ t: number; color?: string }> = ({ t, color = "#ffe8d8" }) => (
  <>
    <Suelo color="#ff7a3c" />
    <EsterillaLarga />
    <Particulas t={t} n={600} centro={[0, 0.8, 0.1]} tam={[3.4, 1.8, 3.4]} size={0.01} op={0.4} color={color} vel={0.025} />
  </>
);

/* ------------------------------------------------------------------ intro */
/** En plancha sobre la esterilla; se vuelve holograma al decir «dentro». */
export const TomaIntro: React.FC<
  PropsToma & { marcas: { plancha: number; pesas: number; dentro: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(CENTRO, 3.6 - (t / d) * 0.9, 0.95 - (t / d) * 0.35, 1.1 - (t / d) * 0.2);
  const mira: V3 = [0, 0.3, 0.15];
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  const pl = entre(t, marcas.plancha - 0.4, marcas.plancha + 0.4);
  const pose = posePlancha(0, 0, t, respira(t));
  return (
    <LienzoCola foco={K * dist(pos, mira)} rango={1.3} niebla={0.07} post={{ bokeh: 1.6, bloom: 0.9 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={1 - x} />
      <Atleta t={t} pose={pose} piel={1 - x} holo={x * 0.65} organos={x} tc={t * 1.2} />
      <Linea a={hombros(pose)} b={tobillos(pose)} o={pl * (1 - x) * 0.8} color={C_ACENTO} />
      <Ambiente t={t} />
      <Haz p={[0, 3.2, 0.1]} r={[0.2, 0, 0]} largo={3.4} ancho={1.4} color="#ffb07a" int={0.04} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Abdomen, glúteos y hombros se encienden uno tras otro; el cuerpo, recto como una línea. */
export const TomaTrabaja: React.FC<
  PropsToma & { marcas: { abdomen: number; gluteos: number; hombros: number; recto: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [1.9, 1.15, 2.4], mira: [0, 0.32, 0.2], fov: 36 },
    { t: d, pos: [2.5, 1.0, 1.7], mira: [0, 0.3, 0.05], fov: 36 },
  ]);
  const ab = entre(t, marcas.abdomen - 0.4, marcas.abdomen + 0.4);
  const gl = entre(t, marcas.gluteos - 0.4, marcas.gluteos + 0.4);
  const ho = entre(t, marcas.hombros - 0.4, marcas.hombros + 0.4);
  const re = entre(t, marcas.recto - 0.5, marcas.recto + 0.5);
  const pose = posePlancha(0, 0, t, respira(t));
  const pulso = 0.5 + 0.5 * Math.sin(t * 3);
  return (
    <LienzoCola foco={K * dist(c.pos, c.mira)} rango={1.1} niebla={0.07} post={{ bokeh: 1.6, bloom: 1.05 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.55} organos={1} tc={t * 1.3} musculos={gl * 0.8} esfuerzo={0.4} colorMusculo={C_FUERZA} />
      <Nucleo pose={pose} abdomen={ab} hombros={ho} pulso={pulso * 0.5} />
      <Linea a={hombros(pose)} b={tobillos(pose)} o={re * 0.9} color={C_SANO} />
      <pointLight position={[0, 0.15, 0.2]} intensity={ab * 0.8} distance={1.0} color={C_FUERZA} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Al rato, los músculos tiemblan: el cuerpo vibra y el naranja pasa a rojo. */
export const TomaTiembla: React.FC<
  PropsToma & { marcas: { rato: number; temblar: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(CENTRO, 2.5 - (t / d) * 0.3, 2.3 + (t / d) * 0.25, 0.55);
  const mira: V3 = [0, 0.3, 0.1];
  const ti = entre(t, marcas.temblar - 0.8, marcas.temblar + 0.4);
  const ra = entre(t, marcas.rato - 0.5, marcas.rato + 0.6);
  const pose = posePlancha(-0.12 * ti, 0.3 * ra + ti, t, respira(t, 2.4));
  const pulso = 0.5 + 0.5 * Math.sin(t * 9);
  return (
    <LienzoCola foco={K * dist(pos, mira)} rango={1.0} niebla={0.08} post={{ bokeh: 1.8, bloom: 1.1 }}>
      <Cam pos={suma(pos, mano(t, 1.5 + ti * 3))} mira={mira} fov={36} />
      <Luces calido={ti} />
      <Atleta t={t} pose={pose} holo={0.55} organos={1} tc={t * 1.6} musculos={0.85} esfuerzo={0.5 + ti * 0.5} colorMusculo={ti > 0.5 ? C_TIEMBLA : C_FUERZA} />
      <Nucleo pose={pose} abdomen={1} hombros={1} color={ti > 0.5 ? C_TIEMBLA : C_FUERZA} pulso={ti * pulso} />
      <pointLight position={[0, 0.2, 0.2]} intensity={0.4 + ti * pulso * 0.9} distance={1.2} color={C_TIEMBLA} />
      <Ambiente t={t} color="#ffd8c8" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 semana */
/** El cerebro aprende a activar esos músculos: señales que bajan por la médula hasta el tronco. */
export const TomaActiva: React.FC<
  PropsToma & { marcas: { cerebro: number; activar: number; musculos: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [0.9, 1.05, 2.1], mira: [0, 0.45, 0.6], fov: 36 },
    { t: d, pos: [1.6, 1.25, 1.6], mira: [0, 0.38, 0.3], fov: 36 },
  ]);
  const ce = entre(t, marcas.cerebro - 0.5, marcas.cerebro + 0.5);
  const ac = entre(t, marcas.activar - 0.5, marcas.activar + 0.5);
  const mu = entre(t, marcas.musculos - 0.5, marcas.musculos + 0.5);
  const pose = posePlancha(0, 0, t, respira(t));
  const cabeza = enTronco(pose, TRONCO.cerebro);
  const pulso = 0.5 + 0.5 * Math.sin(t * 5);
  return (
    <LienzoCola foco={K * dist(c.pos, c.mira)} rango={0.9} niebla={0.08} fondo="#05040a" post={{ bokeh: 1.8, bloom: 1.1 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.5} organos={1} tc={t * 1.2} luzCerebro={ce} nervios={ac} velSenal={1.6} musculos={0.2 + mu * 0.5} esfuerzo={0.3} colorMusculo={C_FUERZA} />
      <Nucleo pose={pose} abdomen={0.25 + mu * 0.75} hombros={0.25 + mu * 0.75} pulso={mu * pulso} />
      <pointLight position={[cabeza[0], cabeza[1] + 0.25, cabeza[2]]} intensity={ce * 1.2} distance={1.2} color={C_NERVIO} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Ya aguanta unos segundos más: el reloj del primer día (gris) y el de hoy (naranja), que llega más lejos. */
export const TomaAguanta: React.FC<
  PropsToma & { marcas: { aguantas: number; segundos: number; primer: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(CENTRO, 3.4 - (t / d) * 0.4, -0.7 + (t / d) * 0.5, 1.9);
  const mira: V3 = [0, 0.25, 0.1];
  const hoy = entre(t, marcas.aguantas - 0.6, marcas.segundos + 0.6);
  const pr = entre(t, marcas.primer - 0.4, marcas.primer + 0.4);
  const pose = posePlancha(0, 0.15, t, respira(t));
  return (
    <LienzoCola foco={K * dist(pos, mira)} rango={1.4} niebla={0.06} post={{ bokeh: 1.4, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.55} organos={1} tc={t * 1.3} musculos={0.6} esfuerzo={0.4} colorMusculo={C_FUERZA} />
      <Nucleo pose={pose} abdomen={0.7} hombros={0.7} />
      <Contador p={[0, 0.012, 0.1]} r={1.05} n={60} lleno={0.5 * Math.max(pr, entre(t, 0.2, 1.4))} color="#8a90a8" />
      <Contador p={[0, 0.012, 0.1]} r={1.22} n={60} lleno={0.5 + hoy * 0.15} color={C_ACENTO} />
      <pointLight position={[0, 0.5, 0.6]} intensity={hoy * 0.8} distance={2.0} color={C_ACENTO} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** Los músculos del tronco sujetan la columna: se ve el esqueleto y unos anillos rodean la cintura. */
export const TomaColumna: React.FC<
  PropsToma & { marcas: { tronco: number; sujetan: number; columna: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [2.0, 1.55, -1.1], mira: [0, 0.38, 0.1], fov: 36 },
    { t: d, pos: [2.5, 1.3, 0.3], mira: [0, 0.36, 0.1], fov: 36 },
  ]);
  const tr = entre(t, marcas.tronco - 0.5, marcas.tronco + 0.5);
  const su = entre(t, marcas.sujetan - 0.5, marcas.sujetan + 0.6);
  const co = entre(t, marcas.columna - 0.5, marcas.columna + 0.5);
  const pose = posePlancha(0, 0, t, respira(t));
  return (
    <LienzoCola foco={K * dist(c.pos, c.mira)} rango={1.0} niebla={0.07} post={{ bokeh: 1.6, bloom: 1.05 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.45} organos={0.6} tc={t * 1.2} huesos={0.3 + co * 0.7} musculos={0.2} esfuerzo={0.2} colorMusculo={C_FUERZA} />
      <Nucleo pose={pose} abdomen={tr} pulso={su * 0.5} />
      {[0, 1, 2].map((i) => (
        <Anillo
          key={i}
          p={enTronco(pose, [0, 0.06 + i * 0.1, -0.005])}
          r={0.19 - i * 0.012}
          o={entre(su, i / 3, (i + 1) / 3)}
          pulso={0.5 + 0.5 * Math.sin(t * 3 + i)}
          color={C_ACENTO}
          rot={[pose.tronco + Math.PI / 2, 0, 0]}
        />
      ))}
      <pointLight position={suma(lumbar(pose), [0, 0.3, 0])} intensity={co * 0.8} distance={1.0} color="#e8f0ff" />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Mantener la espalda recta cuesta menos: la cadera hundida (rojo) sube hasta la línea recta (verde). */
export const TomaEspalda: React.FC<
  PropsToma & { marcas: { mantener: number; recta: number; menos: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(CENTRO, 3.9, Math.PI / 2 - 0.15 + (t / d) * 0.1, 0.25);
  const mira: V3 = [0, 0.32, 0.1];
  const re = entre(t, marcas.recta - 0.6, marcas.recta + 0.6);
  const me = entre(t, marcas.menos - 0.5, marcas.menos + 0.5);
  const cad = -0.8 * (1 - re);
  const pose = posePlancha(cad, 0, t, respira(t));
  const col = re > 0.5 ? C_SANO : C_TIEMBLA;
  return (
    <LienzoCola foco={K * dist(pos, mira)} rango={1.4} niebla={0.06} post={{ bokeh: 1.4, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={36} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.55} organos={0.6} tc={t * 1.1} huesos={0.4} musculos={0.4} esfuerzo={0.2 + me * 0.2} colorMusculo={col} />
      <Nucleo pose={pose} abdomen={0.5 + re * 0.4} hombros={0.4} color={col} />
      <Linea a={hombros(posePlancha(0))} b={tobillos(posePlancha(0))} o={0.35 + re * 0.55} color={C_SANO} />
      <pointLight position={suma(lumbar(pose), [0, 0.3, 0])} intensity={(1 - re) * 0.9} distance={1.0} color={C_TIEMBLA} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** Dolor lumbar: la zona de la espalda baja brilla en rojo y se calma a verde. */
export const TomaEstudio: React.FC<
  PropsToma & { marcas: { lumbar: number; ayudan: number; reducir: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(CENTRO, 3.0 - (t / d) * 0.5, -1.0 - (t / d) * 0.5, 1.5);
  const mira: V3 = [0, 0.35, 0.05];
  const lu = entre(t, marcas.lumbar - 0.5, marcas.lumbar + 0.5);
  const ay = entre(t, marcas.ayudan - 0.4, marcas.ayudan + 0.6);
  const rd = entre(t, marcas.reducir - 0.4, marcas.reducir + 1.0);
  const pose = posePlancha(0, 0, t, respira(t));
  const lb = lumbar(pose);
  const dolor = lu * (1 - rd);
  const pulso = 0.5 + 0.5 * Math.sin(t * 6);
  return (
    <LienzoCola foco={K * dist(pos, mira)} rango={1.2} niebla={0.07} post={{ bokeh: 1.6, bloom: 1.05 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.5} organos={0.6} tc={t * 1.1} huesos={0.5} musculos={0.3} esfuerzo={0.2} colorMusculo={rd > 0.5 ? C_SANO : C_FUERZA} />
      <Nucleo pose={pose} abdomen={ay} color={C_SANO} pulso={ay * 0.4} />
      {[0, 1].map((i) => (
        <Anillo key={i} p={suma(lb, [0, 0.03, 0])} r={0.08 + i * 0.05} o={dolor * (0.6 + 0.4 * pulso)} color={C_DOLOR} rot={[Math.PI / 2, 0, 0]} />
      ))}
      <Anillo p={suma(lb, [0, 0.03, 0])} r={0.12} o={rd} pulso={pulso * 0.4} color={C_SANO} rot={[Math.PI / 2, 0, 0]} />
      <pointLight position={suma(lb, [0, 0.25, 0])} intensity={dolor * (0.6 + 0.6 * pulso) + rd * 0.5} distance={0.9} color={rd > 0.5 ? C_SANO : C_DOLOR} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Solo 30 minutos en todo el mes: 30 marcas de un minuto que se llenan alrededor. */
export const TomaTreinta: React.FC<
  PropsToma & { marcas: { conseguido: number; treinta: number; mes: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(CENTRO, 4.2 - (t / d) * 0.6, 0.4 + (t / d) * 0.6, 2.4);
  const mira: V3 = [0, 0.2, 0.1];
  const ll = entre(t, marcas.conseguido - 0.3, marcas.treinta + 0.5);
  const me = entre(t, marcas.mes - 0.4, marcas.mes + 0.4);
  const pose = posePlancha(0, 0, t, respira(t));
  return (
    <LienzoCola foco={K * dist(pos, mira)} rango={1.5} niebla={0.06} post={{ bokeh: 1.4, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces calido={me * 0.5} />
      <Atleta t={t} pose={pose} holo={0.55} organos={1} tc={t * 1.2} luzCerebro={me * 0.6} musculos={0.4 + me * 0.3} esfuerzo={0.3} colorMusculo={C_SANO} />
      <Nucleo pose={pose} abdomen={0.6} hombros={0.6} color={C_SANO} />
      <Contador p={[0, 0.012, 0.1]} r={1.15} n={30} lleno={ll} color={C_ACENTO} />
      <pointLight position={[0, 0.6, 0.4]} intensity={me * 1.0} distance={2.0} color={C_ACENTO} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ final */
/** La cadera sube y baja hasta alinearse; al decir «respiración», el pecho respira con anillos. */
export const TomaConsejos: React.FC<
  PropsToma & { marcas: { cadera: number; alineada: number; respiracion: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(CENTRO, 3.9, Math.PI / 2 + 0.12 - (t / d) * 0.1, 0.35);
  const mira: V3 = [0, 0.32, 0.1];
  const ca = entre(t, marcas.cadera - 0.6, marcas.cadera + 0.2);
  const al = entre(t, marcas.alineada - 0.3, marcas.alineada + 0.6);
  const rs = entre(t, marcas.respiracion - 0.4, marcas.respiracion + 0.4);
  const cad = ca * (1 - al) * 0.8 * Math.sin((t - marcas.cadera + 0.6) * 4.2);
  const r = respira(t, 2.6);
  const pose = posePlancha(cad, 0, t, r * rs);
  const pecho = enTronco(pose, TRONCO.pulmones);
  return (
    <LienzoCola foco={K * dist(pos, mira)} rango={1.4} niebla={0.06} post={{ bokeh: 1.4, bloom: 0.95 }}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={36} />
      <Luces piel={0.3} />
      <Atleta t={t} pose={pose} holo={0.55} piel={0.15} organos={0.6} tc={t * 1.1} musculos={0.4} esfuerzo={0.2} colorMusculo={al > 0.5 ? C_SANO : C_FUERZA} />
      <Linea a={hombros(posePlancha(0))} b={tobillos(posePlancha(0))} o={0.3 + al * 0.6} color={al > 0.5 ? C_SANO : C_ACENTO} />
      {[0, 1, 2].map((i) => {
        const f = (t * 0.38 + i / 3) % 1;
        return (
          <Anillo key={i} p={pecho} r={0.16 + f * 0.2} o={rs * (1 - f) * 0.8} color={C_CALMA} rot={[pose.tronco + Math.PI / 2, 0, 0]} />
        );
      })}
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Cierre: la plancha aguanta mientras el reloj de 60 segundos se llena y la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma & { marcas: { aguantas: number } }> = ({ t, d, marcas }) => {
  const pos = orbita(CENTRO, 3.2 + (t / d) * 1.2, 0.8 - (t / d) * 0.3, 1.3 + (t / d) * 0.5);
  const mira: V3 = [0, 0.3, 0.1];
  const ll = entre(t, 0.2, d);
  const ag = entre(t, marcas.aguantas - 0.4, marcas.aguantas + 0.4);
  const pose = posePlancha(0, 0.2 + ll * 0.5, t, respira(t));
  return (
    <LienzoCola foco={K * dist(pos, mira)} rango={1.5} niebla={0.06} post={{ bokeh: 1.4, bloom: 0.9 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={0.5} />
      <Atleta t={t} pose={pose} holo={0.5} piel={0.5} musculos={0.4} esfuerzo={0.3} organos={0.6} colorMusculo={C_FUERZA} />
      <Contador p={[0, 0.012, 0.1]} r={1.15} n={60} lleno={ll} color={C_ACENTO} />
      <pointLight position={[0, 1.2, 0.6]} intensity={ag * 1.0} distance={2.5} color={C_ACENTO} />
      <Ambiente t={t} />
      <Haz p={[0, 3.2, 0.1]} r={[0.2, 0, 0]} largo={3.4} ancho={1.4} color="#ffb07a" int={0.04} />
    </LienzoCola>
  );
};
