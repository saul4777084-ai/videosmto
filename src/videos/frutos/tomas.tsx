import React from "react";
import { Cam, entre, Haz, mano, orbita, Particulas, ruta, suma, V3 } from "../ayuno/escena";
import { LienzoCola, Suelo } from "../cola/objetos";
import { Contador } from "../escaleras/objetos";
import { Hilo } from "../leer/objetos";
import { Atleta } from "../sentadillas/objetos";
import { Silla } from "../sentado/objetos";
import {
  Anillo,
  C_ACENTO,
  C_BACTERIA,
  C_CORAZON,
  C_FIBRA,
  C_GRASA,
  C_LDL,
  C_MAGNESIO,
  C_NO,
  C_PROTEINA,
  C_SACIA,
  C_SANO,
  Cuenco,
  Digestivo,
  Galleta,
  Granos,
  Nube,
  Vuelo,
} from "./objetos";
import { bocado, boca, cerebro, corazon, cuenco, estomago, intestino, poseComer, respira } from "./pose";
import { L_CINTURA } from "./pose";
import { enTronco } from "../sentado/pose";

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si comes un puñado de frutos secos al día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 * Un solo personaje (el Atleta de las sentadillas), su silla y un cuenco de frutos secos: nada más.
 */
export type PropsToma = { t: number; d: number };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Luces: `piel` más luz frontal cuando se ve la piel; `calma` tono azul. */
const Luces: React.FC<{ piel?: number; calma?: number }> = ({ piel = 0, calma = 0 }) => (
  <>
    <ambientLight intensity={0.1 + piel * 0.08} color="#5a4a3a" />
    <directionalLight position={[-2, 3, -3]} intensity={1.4} color={calma > 0.5 ? "#5a9aff" : "#6a8aff"} />
    <directionalLight position={[2.5, 2, -2]} intensity={1.0} color={C_ACENTO} />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.6 + piel * 1.0} color="#fff4e8" />
    <spotLight position={[0.5, 2.6, 1.2]} angle={0.5} penumbra={0.8} intensity={piel * 3.0 + 1.0} distance={6} color="#ffe8c8" />
  </>
);

/** Suelo, silla y polvo flotando: lo mismo en todas las tomas. */
const Ambiente: React.FC<{ t: number; color?: string; centro?: V3 }> = ({ t, color = "#fff0d8", centro = [0, 1, 0] }) => (
  <>
    <Suelo color="#c88a3a" />
    <Silla luz={0.6} />
    <Particulas t={t} n={600} centro={centro} tam={[3.4, 2.4, 3.4]} size={0.01} op={0.4} color={color} vel={0.025} />
  </>
);

/** La persona sentada con su cuenco; cada `cada` segundos se lleva un fruto seco a la boca. */
const Comensal: React.FC<{
  t: number;
  piel?: number;
  holo?: number;
  organos?: number;
  digestivo?: number;
  luzCerebro?: number;
  tc?: number;
  nervios?: number;
  musculos?: number;
  colorMusculo?: string;
  luzCuenco?: number;
  cada?: number;
  colorBolo?: string;
  intestino?: boolean;
}> = ({
  t,
  piel = 0,
  holo = 0.55,
  organos = 1,
  digestivo = 0,
  luzCerebro = 0,
  tc,
  nervios = 0,
  musculos = 0.15,
  colorMusculo = C_ACENTO,
  luzCuenco = 0,
  cada = 3.6,
  colorBolo,
  intestino: conIntestino = true,
}) => {
  const b = bocado(t, cada);
  const pose = poseComer(respira(t), b.sube * 0.6);
  const cu = cuenco(pose);
  return (
    <>
      <Atleta t={t} pose={pose} piel={piel} holo={holo} organos={organos} tc={tc ?? t * 1.1} luzCerebro={luzCerebro} nervios={nervios} velSenal={0.8} musculos={musculos} esfuerzo={0} colorMusculo={colorMusculo} />
      <Cuenco p={cu} luz={luzCuenco} />
      <Vuelo de={suma(cu, [0, 0.03, 0])} a={boca(pose)} vuelo={b.vuelo} tipo={b.n} t={t} />
      <Digestivo t={t} pose={pose} o={digestivo} baja={b.baja} colorBolo={colorBolo} intestino={conIntestino} />
      <pointLight position={suma(cu, [0, 0.2, 0.1])} intensity={0.2 + luzCuenco * 0.6} distance={0.8} color="#ffe0b0" />
    </>
  );
};

const POSE = poseComer();
const CABEZA = cerebro(POSE);
const ESTOMAGO = estomago(POSE);
const INTESTINO = intestino(POSE);
const CORAZON = corazon(POSE);
const CUENCO = cuenco(POSE);
const CINTURA = enTronco(POSE, L_CINTURA);

/* ------------------------------------------------------------------ intro */
/** Sentada con su cuenco; brilla al decir «puñado» y se vuelve holograma al decir «dentro». */
export const TomaIntro: React.FC<PropsToma & { marcas: { punado: number; gramos: number; dentro: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.6 - (t / d) * 1.6, 0.7 - (t / d) * 0.35, 1.35 - (t / d) * 0.25);
  const mira: V3 = [0, 0.85, 0.0];
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  const pu = entre(t, marcas.punado - 0.4, marcas.punado + 0.4);
  const gr = entre(t, marcas.gramos - 0.4, marcas.gramos + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.3} niebla={0.07} post={{ bokeh: 1.6, bloom: 0.9 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={1 - x} />
      <Comensal t={t} piel={1 - x} holo={x * 0.65} organos={x} digestivo={x} luzCuenco={pu * 0.6 + gr * 0.4} />
      <Anillo p={suma(CUENCO, [0, 0.01, 0])} r={0.12 + gr * 0.03} o={gr * 0.8} pulso={0.5 + 0.5 * Math.sin(t * 3)} color={C_ACENTO} rot={[Math.PI / 2, 0, 0]} />
      <Ambiente t={t} />
      <Haz p={[0, 3.4, -0.4]} r={[0.3, 0, 0]} largo={3.6} ancho={1.3} color="#ffd8a0" int={0.04} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Grasas buenas, fibra y proteína llegan al estómago: tres nubes de color alrededor. */
export const TomaNutrientes: React.FC<
  PropsToma & { marcas: { grasas: number; fibra: number; proteina: number; estomago: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [2.3, 1.5, 3.1], mira: [0, 1.0, 0.1], fov: 36 },
    { t: d, pos: [1.9, 1.35, 2.7], mira: [0.02, 0.95, 0.1], fov: 36 },
  ]);
  const ks = [
    entre(t, marcas.grasas - 0.4, marcas.grasas + 0.4),
    entre(t, marcas.fibra - 0.4, marcas.fibra + 0.4),
    entre(t, marcas.proteina - 0.4, marcas.proteina + 0.4),
  ];
  const es = entre(t, marcas.estomago - 0.5, marcas.estomago + 0.4);
  const cols = [C_GRASA, C_FIBRA, C_PROTEINA];
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.8} niebla={0.08} fondo="#0a0603" post={{ bokeh: 1.8, bloom: 1.1 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Comensal t={t} digestivo={1} intestino={false} cada={3.0} />
      {ks.map((k, i) => (
        <Nube key={i} t={t} c={ESTOMAGO} color={cols[i]} n={Math.round(k * 14)} max={14} radio={[0.09 - i * 0.01, 0.07, 0.07]} tam={0.008} vel={0.8 + i * 0.3} semilla={i * 40} />
      ))}
      <pointLight position={suma(ESTOMAGO, [0, 0, 0.3])} intensity={0.3 + es * 0.8} distance={0.9} color={C_GRASA} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Se digieren despacio: el estómago brilla en calma y avisa al cerebro de que está lleno. */
export const TomaLleno: React.FC<PropsToma & { marcas: { despacio: number; lleno: number; tiempo: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 3.6 - (t / d) * 0.4, -0.7 + (t / d) * 0.4, 1.6);
  const mira: V3 = [0, 1.05, 0.05];
  const de = entre(t, marcas.despacio - 0.5, marcas.despacio + 0.5);
  const ll = entre(t, marcas.lleno - 0.4, marcas.lleno + 0.5);
  const ti = entre(t, marcas.tiempo - 0.5, marcas.tiempo + 0.8);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.0} niebla={0.07} post={{ bokeh: 1.6, bloom: 1.05 }}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={36} />
      <Luces calma={ll} />
      <Comensal t={t} digestivo={1} intestino={false} luzCerebro={0.2 + ll * 0.5} cada={6} />
      {[C_GRASA, C_FIBRA, C_PROTEINA].map((col, i) => (
        <Nube key={i} t={t} c={ESTOMAGO} color={col} n={12} max={12} radio={[0.08, 0.06, 0.06]} vel={(1 - de * 0.8) * (0.8 + i * 0.3)} semilla={i * 40} />
      ))}
      <Hilo a={ESTOMAGO} b={CABEZA} o={ll} color={C_SACIA} />
      {[0, 1, 2].map((i) => {
        const f = (t * 0.3 + i / 3) % 1;
        return <Anillo key={i} p={ESTOMAGO} r={0.1 + f * 0.25} o={(ll * 0.6 + ti * 0.4) * (1 - f) * 0.8} color={C_SACIA} rot={[0, 0, 0]} />;
      })}
      <pointLight position={[CABEZA[0], CABEZA[1] + 0.1, CABEZA[2] + 0.3]} intensity={ll * 0.8} distance={1.2} color={C_SACIA} />
      <Ambiente t={t} color="#d8f0ff" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 semana */
/** La fibra llega al intestino y alimenta a las bacterias buenas (bacilos verdes que se multiplican). */
export const TomaFibra: React.FC<PropsToma & { marcas: { fibra: number; intestino: number; bacterias: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [-2.3, 1.35, 3.0], mira: [0, 0.85, 0.15], fov: 36 },
    { t: d, pos: [-1.9, 1.2, 2.6], mira: [0, 0.82, 0.15], fov: 36 },
  ]);
  const fi = entre(t, marcas.fibra - 0.4, marcas.fibra + 0.4);
  const it = entre(t, marcas.intestino - 0.5, marcas.intestino + 0.6);
  const ba = entre(t, marcas.bacterias - 0.5, d);
  // la fibra baja del estómago al intestino
  const caida = [...Array(14)].map((_, i) => {
    const f = (t * 0.35 + i / 14) % 1;
    return suma(ESTOMAGO, [(INTESTINO[0] - ESTOMAGO[0]) * f + Math.sin(i * 2.1) * 0.05, (INTESTINO[1] - ESTOMAGO[1]) * f, (INTESTINO[2] - ESTOMAGO[2]) * f + 0.03]);
  });
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.8} niebla={0.08} fondo="#030a05" post={{ bokeh: 1.8, bloom: 1.1 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Comensal t={t} digestivo={1} cada={5} colorBolo={C_FIBRA} />
      {caida.map((p, i) => (
        <mesh key={i} position={p} scale={0.007 * fi} visible={fi > 0.01}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color={C_FIBRA} emissive={C_FIBRA} emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
      ))}
      <Nube t={t} c={INTESTINO} color={C_FIBRA} n={Math.round(it * 18)} max={18} radio={[0.13, 0.08, 0.09]} tam={0.006} vel={0.5} semilla={7} />
      <Nube t={t} c={INTESTINO} color={C_BACTERIA} n={Math.round(4 + ba * 34)} max={38} radio={[0.14, 0.09, 0.1]} tam={0.009} vel={0.35} semilla={90} forma="bacilo" />
      <pointLight position={suma(INTESTINO, [0, 0.05, 0.35])} intensity={0.3 + ba * 0.9} distance={1.0} color={C_BACTERIA} />
      <Ambiente t={t} color="#e0ffe8" />
    </LienzoCola>
  );
};

/** El magnesio ayuda a músculos y nervios: se encienden en violeta. */
export const TomaMagnesio: React.FC<PropsToma & { marcas: { magnesio: number; musculos: number; nervios: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.2 - (t / d) * 0.4, 0.5 + (t / d) * 0.4, 1.5);
  const mira: V3 = [0, 0.9, 0.05];
  const mg = entre(t, marcas.magnesio - 0.5, marcas.magnesio + 0.5);
  const mu = entre(t, marcas.musculos - 0.4, marcas.musculos + 0.5);
  const ne = entre(t, marcas.nervios - 0.4, marcas.nervios + 0.5);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.2} niebla={0.07} post={{ bokeh: 1.6, bloom: 1.05 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Comensal t={t} digestivo={0.6} intestino={false} musculos={0.15 + mu * 0.6} colorMusculo={C_MAGNESIO} nervios={ne} luzCerebro={0.2 + ne * 0.5} cada={5} colorBolo={C_MAGNESIO} />
      <Nube t={t} c={[0, 0.95, 0.1]} color={C_MAGNESIO} n={Math.round(mg * 40)} max={40} radio={[0.45, 0.55, 0.4]} tam={0.007} vel={0.3} semilla={300} />
      <pointLight position={[0, 1.0, 0.8]} intensity={mg * 0.4 + mu * 0.6} distance={2.0} color={C_MAGNESIO} />
      <Ambiente t={t} color="#f0e0ff" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** Muchas calorías, pero un puñado al día no suele engordar: la cinta de la cintura no cambia. */
export const TomaCalorias: React.FC<PropsToma & { marcas: { calorias: number; punado: number; engordar: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.4 - (t / d) * 0.5, -0.5 + (t / d) * 0.5, 1.5);
  const mira: V3 = [0, 0.8, 0.05];
  const ca = entre(t, marcas.calorias - 0.5, marcas.calorias + 0.4);
  const pu = entre(t, marcas.punado - 0.4, marcas.punado + 0.4);
  const en = entre(t, marcas.engordar - 0.5, marcas.engordar + 0.5);
  const fuego = ca * (1 - en * 0.7);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.2} niebla={0.07} post={{ bokeh: 1.6, bloom: 1.05 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Comensal t={t} digestivo={0.5} luzCuenco={ca * 0.6 + pu * 0.4} cada={4} />
      {[0, 1, 2].map((i) => {
        const f = (t * 0.9 + i / 3) % 1;
        return <Anillo key={i} p={CUENCO} r={0.09 + f * 0.18} o={fuego * (1 - f)} color={C_ACENTO} rot={[Math.PI / 2, 0, 0]} />;
      })}
      <Anillo p={CINTURA} r={0.2} o={en} pulso={0.5 + 0.5 * Math.sin(t * 2.5)} color={C_SANO} rot={[Math.PI / 2 + POSE.tronco, 0, 0]} />
      <pointLight position={suma(CINTURA, [0, 0, 0.5])} intensity={en * 0.8} distance={1.4} color={C_SANO} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Te sacian y comes menos de otras cosas: la galleta de al lado se desvanece. */
export const TomaSacian: React.FC<PropsToma & { marcas: { sacian: number; menos: number; otras: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [2.3, 1.45, 2.6], mira: [0.15, 0.95, 0.1], fov: 36 },
    { t: d, pos: [2.6, 1.35, 1.9], mira: [0.15, 0.95, 0.1], fov: 36 },
  ]);
  const sa = entre(t, marcas.sacian - 0.4, marcas.sacian + 0.5);
  const se_va = entre(t, marcas.menos - 0.2, marcas.otras + 0.6);
  const GAL: V3 = [0.42, 0.95 + Math.sin(t * 1.2) * 0.02, 0.45];
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.0} niebla={0.07} post={{ bokeh: 1.7, bloom: 1.05 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces calma={sa} />
      <Comensal t={t} digestivo={1} intestino={false} luzCerebro={0.2 + sa * 0.5} cada={5} />
      <Hilo a={ESTOMAGO} b={CABEZA} o={sa} color={C_SACIA} />
      <Galleta p={GAL} o={1 - se_va} t={t} />
      <Anillo p={GAL} r={0.13} o={(1 - se_va) * sa * 0.9} color={C_NO} rot={[0, -0.6, 0]} />
      <pointLight position={suma(GAL, [0, 0.1, 0.2])} intensity={(1 - se_va) * 0.5} distance={0.8} color="#ffc890" />
      <Ambiente t={t} color="#d8f0ff" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** 61 ensayos: el anillo de 61 marcas se llena; al decir «colesterol», el colesterol de la sangre baja. */
export const TomaEstudio: React.FC<
  PropsToma & { marcas: { analisis: number; n61: number; punado: number; colesterol: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.4 - (t / d) * 0.8, -0.6 + (t / d) * 0.9, 2.1);
  const mira: V3 = [0, 0.85, 0.0];
  const ll = entre(t, marcas.analisis - 0.3, marcas.n61 + 0.5);
  const pu = entre(t, marcas.punado - 0.4, marcas.punado + 0.4);
  const co = entre(t, marcas.colesterol - 0.3, marcas.colesterol + 1.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.5} niebla={0.06} post={{ bokeh: 1.4, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Comensal t={t} luzCuenco={pu} cada={4} />
      <Contador p={[0, 0.012, 0.0]} r={1.0} n={61} lleno={ll} color={C_ACENTO} />
      <Nube t={t} c={CORAZON} color={C_LDL} n={Math.round(34 - co * 18)} max={34} radio={[0.2, 0.22, 0.16]} tam={0.01} vel={0.5} semilla={500} />
      <pointLight position={suma(CORAZON, [0, 0, 0.5])} intensity={0.3 + co * 0.5} distance={1.4} color={co > 0.5 ? C_SANO : C_LDL} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Con menos colesterol en la sangre, el corazón sale ganando: late en verde. */
export const TomaCorazon: React.FC<PropsToma & { marcas: { colesterol: number; sangre: number; corazon: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [1.9, 1.65, 2.8], mira: [0.02, 1.15, 0.1], fov: 36 },
    { t: d, pos: [1.5, 1.5, 2.4], mira: [0.02, 1.15, 0.1], fov: 36 },
  ]);
  const sa = entre(t, marcas.sangre - 0.5, marcas.sangre + 0.6);
  const co = entre(t, marcas.corazon - 0.4, marcas.corazon + 0.5);
  const lat = Math.max(0, Math.sin(t * 1.15 * Math.PI * 2)) ** 6;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.8} niebla={0.08} fondo="#0a0305" post={{ bokeh: 1.8, bloom: 1.1 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Comensal t={t} digestivo={0.4} intestino={false} tc={t * 1.15} cada={5} />
      <Nube t={t} c={CORAZON} color={C_LDL} n={Math.round(16 - sa * 10)} max={16} radio={[0.17, 0.19, 0.14]} tam={0.01} vel={0.5} semilla={500} />
      <Nube t={t} c={CORAZON} color={C_CORAZON} n={24} max={24} radio={[0.19, 0.21, 0.15]} tam={0.007} vel={0.9} semilla={700} o={0.8} />
      {[0, 1, 2].map((i) => {
        const f = (t * 0.45 + i / 3) % 1;
        return <Anillo key={i} p={CORAZON} r={0.07 + f * 0.28} o={co * (1 - f) * 0.85} color={C_SANO} rot={[0, 0, 0]} />;
      })}
      <pointLight position={suma(CORAZON, [0, 0, 0.3])} intensity={0.3 + co * (0.5 + lat * 1.0)} distance={1.0} color={co > 0.4 ? C_SANO : C_CORAZON} />
      <Ambiente t={t} color="#ffe0e8" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ final */
/** Naturales o tostados, sin sal ni azúcar: caen granitos de sal y azúcar y se tachan. */
export const TomaConsejos: React.FC<
  PropsToma & { marcas: { naturales: number; tostados: number; sal: number; azucar: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [2.4, 1.6, 3.0], mira: [0, 0.85, 0.25], fov: 36 },
    { t: d, pos: [2.0, 1.45, 2.6], mira: [0, 0.85, 0.25], fov: 36 },
  ]);
  const na = entre(t, marcas.naturales - 0.4, marcas.naturales + 0.4);
  const to = entre(t, marcas.tostados - 0.4, marcas.tostados + 0.4);
  const sa = entre(t, marcas.sal - 0.4, marcas.sal + 0.3);
  const az = entre(t, marcas.azucar - 0.4, marcas.azucar + 0.3);
  const fuera = entre(t, marcas.azucar + 0.3, marcas.azucar + 1.2);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.07} post={{ bokeh: 1.7, bloom: 1.0 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces piel={0.3} />
      <Comensal t={t} piel={0.15} luzCuenco={na * 0.5 + to * 0.5} cada={4.5} />
      <Granos c={suma(CUENCO, [-0.04, 0, 0])} o={sa * (1 - fuera)} t={t} />
      <Granos c={suma(CUENCO, [0.04, 0, 0])} o={az * (1 - fuera)} t={t + 0.5} color="#fff4e0" />
      <Anillo p={suma(CUENCO, [0, 0.12, 0])} r={0.12} o={Math.max(sa, az) * (1 - fuera) * 0.9} color={C_NO} rot={[Math.PI / 2, 0, 0]} />
      <Anillo p={suma(CUENCO, [0, 0.01, 0])} r={0.11} o={fuera * 0.9} pulso={0.5 + 0.5 * Math.sin(t * 3)} color={C_SANO} rot={[Math.PI / 2, 0, 0]} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Cierre: alergia (aviso rojo) y «¿cuál es tu favorito?», el cuenco brilla mientras la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma & { marcas: { alergia: number; favorito: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.4 + (t / d) * 1.4, 0.75 - (t / d) * 0.3, 1.4 + (t / d) * 0.3);
  const mira: V3 = [0, 0.9, 0.0];
  const al = entre(t, marcas.alergia - 0.4, marcas.alergia + 0.4) * (1 - entre(t, marcas.alergia + 1.4, marcas.alergia + 2.2));
  const fa = entre(t, marcas.favorito - 0.4, marcas.favorito + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.5} niebla={0.06} post={{ bokeh: 1.4, bloom: 0.9 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={0.5} />
      <Comensal t={t} piel={0.5} holo={0.5} organos={0.6} digestivo={0.4} luzCuenco={0.3 + fa * 0.8} cada={4} />
      <Anillo p={suma(CUENCO, [0, 0.01, 0])} r={0.14} o={al} pulso={0.5 + 0.5 * Math.sin(t * 5)} color={C_NO} rot={[Math.PI / 2, 0, 0]} />
      <pointLight position={suma(CUENCO, [0, 0.3, 0.2])} intensity={fa * 1.2} distance={1.5} color={C_ACENTO} />
      <Ambiente t={t} centro={[0, 1.2, 0]} />
      <Haz p={[0, 3.4, -0.4]} r={[0.3, 0, 0]} largo={3.6} ancho={1.3} color="#ffd8a0" int={0.04} />
    </LienzoCola>
  );
};
