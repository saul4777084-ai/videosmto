import React from "react";
import { Cam, entre, Haz, mano, orbita, Particulas, ruta, suma, V3 } from "../ayuno/escena";
import { LienzoCola, Suelo } from "../cola/objetos";
import { Atleta } from "../sentadillas/objetos";
import { Silla } from "../sentado/objetos";
import {
  Anillo,
  Bol,
  Burbujas,
  C_ACENTO,
  C_AVISO,
  C_COMIDA,
  C_LLENO,
  C_NO,
  C_PRISA,
  C_SALIVA,
  C_SANO,
  Contador,
  Digestivo,
  Movil,
  Nube,
  Reloj,
  Senal,
  Tenedor,
  Vuelo,
} from "./objetos";
import { bocado, boca, bol, cerebro, cintura, estomago, intestino, poseComer, respira } from "./pose";

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si comes despacio durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 * Un solo personaje (el Atleta de las sentadillas), su silla y un bol de comida: nada más.
 */
export type PropsToma = { t: number; d: number };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Luces: `piel` más luz frontal cuando se ve la piel; `calma` tono azul. */
const Luces: React.FC<{ piel?: number; calma?: number }> = ({ piel = 0, calma = 0 }) => (
  <>
    <ambientLight intensity={0.1 + piel * 0.08} color="#4a5a3a" />
    <directionalLight position={[-2, 3, -3]} intensity={1.4} color={calma > 0.5 ? "#5a9aff" : "#6a8aff"} />
    <directionalLight position={[2.5, 2, -2]} intensity={1.0} color={C_ACENTO} />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.6 + piel * 1.0} color="#fff4e8" />
    <spotLight position={[0.5, 2.6, 1.2]} angle={0.5} penumbra={0.8} intensity={piel * 3.0 + 1.0} distance={6} color="#f0ffe0" />
  </>
);

/** Suelo, silla y polvo flotando: lo mismo en todas las tomas. */
const Ambiente: React.FC<{ t: number; color?: string; centro?: V3 }> = ({ t, color = "#f0ffe0", centro = [0, 1, 0] }) => (
  <>
    <Suelo color="#6aa83a" />
    <Silla luz={0.6} />
    <Particulas t={t} n={600} centro={centro} tam={[3.4, 2.4, 3.4]} size={0.01} op={0.4} color={color} vel={0.025} />
  </>
);

/**
 * La persona sentada con su bol; cada `cada` segundos se lleva un bocado a la boca y lo mastica
 * `masca` segundos (anillos en la boca a cada mordisco). Antes de `rapidoHasta` come deprisa.
 */
const Comensal: React.FC<{
  t: number;
  piel?: number;
  holo?: number;
  organos?: number;
  digestivo?: number;
  luzCerebro?: number;
  cada?: number;
  masca?: number;
  rapidoHasta?: number;
  luzBol?: number;
  lleno?: number;
  colorBolo?: string;
  anillos?: number;
  colorAnillo?: string;
  intestino?: boolean;
}> = ({
  t,
  piel = 0,
  holo = 0.55,
  organos = 1,
  digestivo = 0,
  luzCerebro = 0.2,
  cada = 5,
  masca = 2.2,
  rapidoHasta = -1,
  luzBol = 0,
  lleno = 0.8,
  colorBolo = C_COMIDA,
  anillos = 1,
  colorAnillo = C_ACENTO,
  intestino: conIntestino = true,
}) => {
  const rapido = t < rapidoHasta;
  const b = rapido ? bocado(t, 1.7, 0.3) : bocado(t - Math.max(0, rapidoHasta), cada, masca);
  const pose = poseComer(respira(t), b.sube * 0.6);
  const cu = bol(pose);
  const bo = boca(pose);
  return (
    <>
      <Atleta t={t} pose={pose} piel={piel} holo={holo} organos={organos} tc={t * 1.1} luzCerebro={luzCerebro} nervios={0} velSenal={0.8} musculos={0.15} esfuerzo={0} colorMusculo={C_ACENTO} />
      <Bol p={cu} luz={luzBol} lleno={lleno} />
      <Vuelo de={suma(cu, [0, 0.03, 0])} a={bo} vuelo={b.vuelo} t={t} />
      <Digestivo t={t} pose={pose} o={digestivo} baja={b.baja} colorBolo={colorBolo} intestino={conIntestino} />
      <Anillo p={suma(bo, [0, -0.01, 0.02])} r={0.035 + b.mastica * 0.015} o={b.masticando * anillos * (0.4 + b.mastica * 0.6)} color={rapido ? C_PRISA : colorAnillo} rot={[0, 0, 0]} />
      <pointLight position={suma(cu, [0, 0.2, 0.1])} intensity={0.2 + luzBol * 0.6} distance={0.8} color="#ffe0b0" />
    </>
  );
};

const POSE = poseComer();
const CABEZA = cerebro(POSE);
const BOCA = boca(POSE);
const ESTOMAGO = estomago(POSE);
const INTESTINO = intestino(POSE);
const BOL = bol(POSE);
const CINTURA = cintura(POSE);

/* ------------------------------------------------------------------ intro */
/** Come deprisa; al decir «sin prisa» pasa a comer despacio, y al decir «dentro» se vuelve holograma. */
export const TomaIntro: React.FC<PropsToma & { marcas: { despacio: number; masticar: number; prisa: number; dentro: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.6 - (t / d) * 1.6, 0.7 - (t / d) * 0.35, 1.35 - (t / d) * 0.25);
  const mira: V3 = [0, 0.85, 0.0];
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  const de = entre(t, marcas.despacio - 0.4, marcas.despacio + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.3} niebla={0.07} post={{ bokeh: 1.6, bloom: 0.9 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={1 - x} />
      <Comensal t={t} piel={1 - x} holo={x * 0.65} organos={x} digestivo={x} rapidoHasta={marcas.masticar - 0.3} luzBol={de * 0.5} lleno={0.95} />
      <Reloj p={suma(CABEZA, [0.32, 0.12, 0.05])} t={t} o={de * (1 - x)} vel={t < marcas.masticar ? 3 : 0.6} color={C_ACENTO} s={1.2} />
      <Ambiente t={t} />
      <Haz p={[0, 3.4, -0.4]} r={[0.3, 0, 0]} largo={3.6} ancho={1.3} color="#e8ffd0" int={0.04} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Al masticar, la saliva (gotitas azules) empieza a digerir el bocado en la boca. */
export const TomaSaliva: React.FC<PropsToma & { marcas: { masticar: number; saliva: number; boca: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [1.75, 1.6, 2.3], mira: [0, 1.25, 0.0], fov: 34 },
    { t: d, pos: [1.45, 1.55, 1.95], mira: [0, 1.28, 0.02], fov: 34 },
  ]);
  const sa = entre(t, marcas.saliva - 0.4, marcas.saliva + 0.5);
  const bo = entre(t, marcas.boca - 0.4, marcas.boca + 0.5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.08} fondo="#030a06" post={{ bokeh: 1.8, bloom: 1.1 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Comensal t={t} digestivo={0.6} intestino={false} cada={4.2} masca={2.6} />
      <Nube t={t} c={suma(BOCA, [0, -0.01, -0.01])} color={C_SALIVA} n={Math.round(sa * 22)} max={22} radio={[0.035, 0.02, 0.03]} tam={0.004} vel={1.6} semilla={11} />
      <pointLight position={suma(BOCA, [0, 0, 0.25])} intensity={0.3 + bo * 0.8} distance={0.7} color={C_SALIVA} />
      <Ambiente t={t} color="#e0f4ff" />
    </LienzoCola>
  );
};

/** Llega al estómago en trozos pequeños: los trozos grandes se deshacen en muchos pequeños. */
export const TomaTrozos: React.FC<PropsToma & { marcas: { estomago: number; trozos: number; faciles: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [-2.0, 1.4, 2.7], mira: [0, 0.95, 0.1], fov: 36 },
    { t: d, pos: [-1.7, 1.3, 2.35], mira: [0.02, 0.95, 0.1], fov: 36 },
  ]);
  const es = entre(t, marcas.estomago - 0.5, marcas.estomago + 0.4);
  const tr = entre(t, marcas.trozos - 0.4, marcas.trozos + 0.8);
  const fa = entre(t, marcas.faciles - 0.4, marcas.faciles + 0.6);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.8} niebla={0.08} fondo="#0a0603" post={{ bokeh: 1.8, bloom: 1.1 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Comensal t={t} digestivo={1} intestino={false} cada={4.5} />
      <Nube t={t} c={ESTOMAGO} color={C_PRISA} n={7} max={7} radio={[0.07, 0.05, 0.05]} tam={0.018} vel={0.5} semilla={3} o={1 - tr} />
      <Nube t={t} c={ESTOMAGO} color={C_COMIDA} n={Math.round(tr * 36)} max={36} radio={[0.08, 0.06, 0.06]} tam={0.006} vel={0.7 + fa * 0.5} semilla={60} />
      <pointLight position={suma(ESTOMAGO, [0, 0, 0.3])} intensity={0.3 + es * 0.5 + fa * 0.5} distance={0.9} color={fa > 0.5 ? C_SANO : C_COMIDA} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 semana */
/** El intestino avisa al cerebro de que ya estás lleno: una señal sube del intestino a la cabeza. */
export const TomaAviso: React.FC<PropsToma & { marcas: { intestino: number; cerebro: number; lleno: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 3.7 - (t / d) * 0.4, -0.7 + (t / d) * 0.4, 1.55);
  const mira: V3 = [0, 1.0, 0.05];
  const it = entre(t, marcas.intestino - 0.5, marcas.intestino + 0.5);
  const ce = entre(t, marcas.cerebro - 0.4, marcas.cerebro + 0.6);
  const ll = entre(t, marcas.lleno - 0.4, marcas.lleno + 0.5);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.0} niebla={0.07} post={{ bokeh: 1.6, bloom: 1.05 }}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={36} />
      <Luces calma={ll} />
      <Comensal t={t} digestivo={1} luzCerebro={0.2 + ce * 0.6} cada={5} />
      <pointLight position={suma(INTESTINO, [0, 0, 0.3])} intensity={it * 0.8} distance={0.8} color={C_AVISO} />
      <Senal a={INTESTINO} b={CABEZA} o={Math.max(it * 0.5, ce)} t={t} />
      {[0, 1, 2].map((i) => {
        const f = (t * 0.4 + i / 3) % 1;
        return <Anillo key={i} p={CABEZA} r={0.1 + f * 0.2} o={ll * (1 - f) * 0.8} color={C_LLENO} rot={[0, 0, 0]} />;
      })}
      <Ambiente t={t} color="#d8f0ff" />
    </LienzoCola>
  );
};

/** El aviso tarda unos minutos: el reloj gira y, comiendo despacio, la señal llega con el bol a medias. */
export const TomaAtiempo: React.FC<PropsToma & { marcas: { minutos: number; despacio: number; tiempo: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [2.2, 1.55, 2.6], mira: [0.1, 1.05, 0.05], fov: 36 },
    { t: d, pos: [1.9, 1.45, 2.2], mira: [0.1, 1.05, 0.05], fov: 36 },
  ]);
  const mi = entre(t, marcas.minutos - 0.5, marcas.minutos + 0.4);
  const de = entre(t, marcas.despacio - 0.4, marcas.despacio + 0.4);
  const ti = entre(t, marcas.tiempo - 0.5, marcas.tiempo + 0.4);
  const RELOJ = suma(CABEZA, [-0.33, 0.05, 0.1]);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.0} niebla={0.07} post={{ bokeh: 1.6, bloom: 1.05 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces calma={ti} />
      <Comensal t={t} digestivo={1} luzCerebro={0.2 + ti * 0.6} cada={5.5} lleno={0.8 - de * 0.3} luzBol={ti * 0.6} />
      <Reloj p={RELOJ} t={t} o={mi} vel={1.2} />
      <Senal a={INTESTINO} b={CABEZA} o={mi} t={t} vel={0.35} color={ti > 0.5 ? C_LLENO : C_AVISO} />
      <Anillo p={CABEZA} r={0.14} o={ti} pulso={0.5 + 0.5 * Math.sin(t * 3)} color={C_LLENO} rot={[0, 0, 0]} />
      <Anillo p={suma(BOL, [0, 0.01, 0])} r={0.11} o={ti * 0.9} color={C_SANO} rot={[Math.PI / 2, 0, 0]} />
      <Ambiente t={t} color="#d8f0ff" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** 22 estudios: el anillo de 22 marcas se llena y en el bol queda comida (comes menos). */
export const TomaEstudio: React.FC<PropsToma & { marcas: { analisis: number; n22: number; menos: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.4 - (t / d) * 0.8, -0.6 + (t / d) * 0.9, 2.1);
  const mira: V3 = [0, 0.85, 0.0];
  const ll = entre(t, marcas.analisis - 0.3, marcas.n22 + 0.5);
  const me = entre(t, marcas.menos - 0.4, marcas.menos + 0.6);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.5} niebla={0.06} post={{ bokeh: 1.4, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Comensal t={t} digestivo={0.6} cada={5} lleno={0.75} luzBol={me} />
      <Contador p={[0, 0.012, 0.0]} r={1.0} n={22} lleno={ll} color={C_ACENTO} />
      <Anillo p={suma(BOL, [0, 0.01, 0])} r={0.11} o={me * 0.9} pulso={0.5 + 0.5 * Math.sin(t * 3)} color={C_SANO} rot={[Math.PI / 2, 0, 0]} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Y no te quedas con más hambre: estómago y cerebro en calma (azul), conectados. */
export const TomaHambre: React.FC<PropsToma & { marcas: { hambre: number; despues: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [2.0, 1.45, 2.4], mira: [0.1, 1.0, 0.1], fov: 36 },
    { t: d, pos: [2.3, 1.35, 1.8], mira: [0.1, 1.0, 0.1], fov: 36 },
  ]);
  const ha = entre(t, marcas.hambre - 0.4, marcas.hambre + 0.5);
  const de = entre(t, marcas.despues - 0.5, marcas.despues + 0.6);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.0} niebla={0.07} post={{ bokeh: 1.7, bloom: 1.05 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces calma={ha} />
      <Comensal t={t} digestivo={1} intestino={false} luzCerebro={0.2 + ha * 0.5} cada={6} />
      <Senal a={ESTOMAGO} b={CABEZA} o={ha} t={t} vel={0.3} color={C_LLENO} />
      {[0, 1, 2].map((i) => {
        const f = (t * 0.3 + i / 3) % 1;
        return <Anillo key={i} p={ESTOMAGO} r={0.1 + f * 0.25} o={de * (1 - f) * 0.8} color={C_LLENO} rot={[0, 0, 0]} />;
      })}
      <Ambiente t={t} color="#d8f0ff" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** 60.000 personas: la cintura (anillo) pasa de rojo a verde al decir «la mitad». */
export const TomaObesidad: React.FC<PropsToma & { marcas: { personas: number; despacio: number; mitad: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.4 - (t / d) * 0.5, -0.5 + (t / d) * 0.5, 1.5);
  const mira: V3 = [0, 0.8, 0.05];
  const pe = entre(t, marcas.personas - 0.5, marcas.personas + 0.5);
  const mi = entre(t, marcas.mitad - 0.4, marcas.mitad + 0.6);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.2} niebla={0.07} post={{ bokeh: 1.6, bloom: 1.05 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Comensal t={t} digestivo={0.5} cada={5} />
      <Particulas t={t} n={400} centro={[0, 0.05, 0]} tam={[3.2, 0.06, 3.2]} size={0.012} op={pe * 0.6} color={C_ACENTO} vel={0.01} semilla={5} />
      <Anillo p={CINTURA} r={0.2 + (1 - mi) * 0.03} o={pe} pulso={0.5 + 0.5 * Math.sin(t * 2.5)} color={mi > 0.5 ? C_SANO : C_PRISA} rot={[Math.PI / 2 + POSE.tronco, 0, 0]} />
      <pointLight position={suma(CINTURA, [0, 0, 0.5])} intensity={mi * 0.8} distance={1.4} color={C_SANO} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Tragas menos aire: las burbujas del estómago se van y te sientes menos hinchado. */
export const TomaAire: React.FC<PropsToma & { marcas: { aire: number; hinchado: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [1.8, 1.35, 2.6], mira: [0.04, 0.95, 0.1], fov: 36 },
    { t: d, pos: [1.5, 1.25, 2.25], mira: [0.04, 0.95, 0.1], fov: 36 },
  ]);
  const ai = entre(t, marcas.aire - 0.3, marcas.hinchado + 0.6);
  const hi = entre(t, marcas.hinchado - 0.4, marcas.hinchado + 0.6);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.8} niebla={0.08} fondo="#03070a" post={{ bokeh: 1.8, bloom: 1.1 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces calma={hi} />
      <Comensal t={t} digestivo={1} intestino={false} cada={5.5} />
      <Burbujas c={ESTOMAGO} n={Math.round(14 - ai * 12)} t={t} max={14} />
      <pointLight position={suma(ESTOMAGO, [0, 0, 0.3])} intensity={0.3 + hi * 0.7} distance={0.9} color={hi > 0.5 ? C_SANO : "#cfe8ff"} />
      <Ambiente t={t} color="#e0f0ff" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ final */
/** Deja el tenedor entre bocados y sin pantallas: aparece el tenedor en el bol y el móvil se tacha. */
export const TomaConsejos: React.FC<PropsToma & { marcas: { tenedor: number; bocados: number; pantallas: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [2.0, 1.45, 2.6], mira: [0, 0.85, 0.25], fov: 36 },
    { t: d, pos: [1.7, 1.35, 2.25], mira: [0, 0.85, 0.25], fov: 36 },
  ]);
  const te = entre(t, marcas.tenedor - 0.4, marcas.tenedor + 0.4);
  const pa = entre(t, marcas.pantallas - 0.5, marcas.pantallas + 0.2);
  const fuera = entre(t, marcas.pantallas + 0.4, marcas.pantallas + 1.2);
  const MOV: V3 = [0.38, 0.95 + Math.sin(t * 1.2) * 0.02, 0.45];
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.07} post={{ bokeh: 1.7, bloom: 1.0 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces piel={0.3} />
      <Comensal t={t} piel={0.15} cada={5.5} luzBol={te * 0.5} />
      <Tenedor p={suma(BOL, [0.1, 0.0, 0.05])} r={[0, 0.6, 0]} o={te} />
      <Anillo p={suma(BOL, [0.1, 0.0, 0.05])} r={0.07} o={te * (1 - pa) * 0.9} pulso={0.5 + 0.5 * Math.sin(t * 3)} color={C_SANO} rot={[Math.PI / 2, 0, 0]} />
      <group visible={pa * (1 - fuera) > 0.01}>
        <Movil p={MOV} r={[0, -0.7, 0]} t={t} />
      </group>
      <Anillo p={MOV} r={0.12} o={pa * (1 - fuera) * 0.95} color={C_NO} rot={[0, -0.7, 0]} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Unos 20 minutos por comida (20 marcas en el suelo) y «¿tú comes rápido o despacio?». */
export const TomaFinal: React.FC<PropsToma & { marcas: { minutos: number; rapido: number; despacio: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.4 + (t / d) * 1.4, 0.75 - (t / d) * 0.3, 1.4 + (t / d) * 0.3);
  const mira: V3 = [0, 0.9, 0.0];
  const mi = entre(t, marcas.minutos - 1.0, marcas.minutos + 1.5);
  const ra = entre(t, marcas.rapido - 0.3, marcas.rapido + 0.3) * (1 - entre(t, marcas.despacio - 0.3, marcas.despacio + 0.2));
  const de = entre(t, marcas.despacio - 0.3, marcas.despacio + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.5} niebla={0.06} post={{ bokeh: 1.4, bloom: 0.9 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={0.5} />
      <Comensal t={t} piel={0.5} holo={0.5} organos={0.6} digestivo={0.4} cada={5} luzBol={0.3 + de * 0.8} />
      <Contador p={[0, 0.012, 0.0]} r={1.0} n={20} lleno={mi} color={C_ACENTO} />
      <Reloj p={suma(CABEZA, [0.35, 0.1, 0.05])} t={t} o={Math.max(ra, de)} vel={ra > de ? 4 : 0.6} color={ra > de ? C_PRISA : C_ACENTO} s={1.3} />
      <Ambiente t={t} centro={[0, 1.2, 0]} />
      <Haz p={[0, 3.4, -0.4]} r={[0.3, 0, 0]} largo={3.6} ancho={1.3} color="#e8ffd0" int={0.04} />
    </LienzoCola>
  );
};
