import React, { useMemo } from "react";
import * as THREE from "three";
import { geoEstomago, geoGlucosa } from "../ayuno/anatomia";
import { Enjambre, rnd } from "../ayuno/escena";
import { animarMat, matOrgano } from "../ayuno/shaders";
import {
  TomaAbstinencia as AbstinenciaCafe,
  TomaCerebro as CerebroCafe,
  TomaCerebroNoche as CerebroNocheCafe,
  TomaCorazon as CorazonCafe,
  TomaReceptores as ReceptoresCafe,
  TomaReceptoresLibres as LibresCafe,
  TomaSangreNoche as SangreNocheCafe,
  TomaTolerancia as ToleranciaCafe,
} from "../cafe/tomas";
import { TomaDientes as DientesAzucar } from "../azucar/tomas";
import { geoCafeina } from "../cola/hombre";
import { brillo } from "../cola/objetos";
import { TomaHigadoGraso as HigadoGrasoCola, TomaInsulina as InsulinaCola, TomaVasoAzucar } from "../cola/tomas";
import { Cam, entre, Haz, mano, orbita, Particulas, ruta, suma, V3 } from "../ayuno/escena";
import { LienzoCola, Suelo } from "../cola/objetos";
import { Atleta } from "../sentadillas/objetos";
import { Silla } from "../sentado/objetos";
import {
  Anillo,
  C_ACENTO,
  C_ACIDO,
  C_AZUCAR,
  C_CAFEINA,
  C_CALMA,
  C_CORAZON,
  C_DOLOR,
  C_NO,
  C_SANO,
  Chorro,
  Contador,
  Copa,
  Cubos,
  Dientes,
  Digestivo,
  Lata,
  Nube,
  Receptores,
  Reloj,
  Senal,
} from "./objetos";
import { boca, cerebro, corazon, estomago, lata, poseBeber, respira, sangre, sorbo } from "./pose";

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si tomas un Red Bull al día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 * Un solo personaje (el Atleta de las sentadillas), su silla y una lata genérica: nada más.
 */
export type PropsToma = { t: number; d: number };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Luces: `piel` más luz frontal cuando se ve la piel; `noche` tono azul oscuro. */
const Luces: React.FC<{ piel?: number; noche?: number }> = ({ piel = 0, noche = 0 }) => (
  <>
    <ambientLight intensity={0.1 + piel * 0.08 - noche * 0.04} color="#5a4a2a" />
    <directionalLight position={[-2, 3, -3]} intensity={1.4} color={noche > 0.5 ? "#3a5aff" : "#6a8aff"} />
    <directionalLight position={[2.5, 2, -2]} intensity={1.0 - noche * 0.6} color={C_ACENTO} />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.6 + piel * 1.0 - noche * 0.3} color="#fff4e8" />
    <spotLight position={[0.5, 2.6, 1.2]} angle={0.5} penumbra={0.8} intensity={piel * 3.0 + 1.0 - noche * 0.5} distance={6} color="#fff8e0" />
  </>
);

/** Suelo, silla y polvo flotando: lo mismo en todas las tomas. */
const Ambiente: React.FC<{ t: number; color?: string; centro?: V3 }> = ({ t, color = "#fff4d0", centro = [0, 1, 0] }) => (
  <>
    <Suelo color="#a8882a" />
    <Silla luz={0.6} />
    <Particulas t={t} n={600} centro={centro} tam={[3.4, 2.4, 3.4]} size={0.01} op={0.4} color={color} vel={0.025} />
  </>
);

/**
 * La persona sentada con su lata; cada `cada` segundos da un sorbo: la lata sube, la bebida
 * va a la boca y baja al estómago. `conLata` 0..1 hace desaparecer la lata (el día sin tomarla).
 */
const Bebedor: React.FC<{
  t: number;
  piel?: number;
  holo?: number;
  organos?: number;
  digestivo?: number;
  luzCerebro?: number;
  cada?: number;
  luzLata?: number;
  conLata?: number;
  latido?: number;
}> = ({ t, piel = 0, holo = 0.55, organos = 1, digestivo = 0, luzCerebro = 0.2, cada = 6, luzLata = 0, conLata = 1, latido = 1.1 }) => {
  const s = sorbo(t, cada);
  const sube = s.sube * 0.6 * conLata;
  const pose = poseBeber(respira(t), sube);
  const la = lata(pose);
  const bo = boca(pose);
  const bebe = conLata > 0.5;
  return (
    <>
      <Atleta t={t} pose={pose} piel={piel} holo={holo} organos={organos} tc={t * latido} luzCerebro={luzCerebro} nervios={0} velSenal={0.8} musculos={0.15} esfuerzo={0} colorMusculo={C_ACENTO} />
      <Lata p={la} luz={luzLata} o={conLata} />
      {bebe && <Chorro de={suma(la, [0, 0.07, 0])} a={bo} chorro={s.chorro} t={t} />}
      <Digestivo t={t} pose={pose} o={digestivo} baja={bebe ? s.baja : 0} colorBolo={C_CAFEINA} intestino={false} />
      <pointLight position={suma(la, [0, 0.15, 0.1])} intensity={(0.2 + luzLata * 0.6) * conLata} distance={0.8} color="#ffe8a0" />
    </>
  );
};

const POSE = poseBeber();
const CABEZA = cerebro(POSE);
const BOCA = boca(POSE);
const ESTOMAGO = estomago(POSE);
const CORAZON = corazon(POSE);
const SANGRE = sangre(POSE);
const LATA = lata(POSE);

/** Anillos que se abren desde un punto (`f` de 0 a 1 en cada ciclo). */
const Ondas: React.FC<{ p: V3; t: number; o: number; color: string; vel?: number; r0?: number; r1?: number }> = ({ p, t, o, color, vel = 0.4, r0 = 0.1, r1 = 0.2 }) => (
  <>
    {[0, 1, 2].map((i) => {
      const f = (t * vel + i / 3) % 1;
      return <Anillo key={i} p={p} r={r0 + f * r1} o={o * (1 - f) * 0.8} color={color} rot={[0, 0, 0]} />;
    })}
  </>
);

/* ------------------------------------------------------------------ intro */
/** Sentada con la lata; brillan cafeína y azúcar al nombrarlos y, al decir «dentro», se vuelve holograma. */
export const TomaIntro: React.FC<PropsToma & { marcas: { redbull: number; cafeina: number; azucar: number; dentro: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.6 - (t / d) * 1.6, 0.7 - (t / d) * 0.35, 1.35 - (t / d) * 0.25);
  const mira: V3 = [0, 0.85, 0.0];
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  const rb = entre(t, marcas.redbull - 0.3, marcas.redbull + 0.4);
  const ca = entre(t, marcas.cafeina - 0.4, marcas.cafeina + 0.5);
  const az = entre(t, marcas.azucar - 0.4, marcas.azucar + 0.5);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.3} niebla={0.07} post={{ bokeh: 1.6, bloom: 0.9 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={1 - x} />
      <Bebedor t={t} piel={1 - x} holo={x * 0.65} organos={x} digestivo={x} luzLata={rb * 0.6 + ca * 0.4} cada={5} />
      <Nube t={t} c={suma(LATA, [0, 0.02, 0])} color={C_CAFEINA} n={Math.round(ca * 18)} max={18} radio={[0.08, 0.08, 0.08]} tam={0.006} vel={1.4} semilla={4} o={1 - x * 0.7} />
      <Nube t={t} c={suma(LATA, [0, 0.02, 0])} color={C_AZUCAR} n={Math.round(az * 27)} max={27} radio={[0.11, 0.1, 0.11]} tam={0.005} vel={1.0} semilla={40} o={1 - x * 0.7} />
      <Ambiente t={t} />
      <Haz p={[0, 3.4, -0.4]} r={[0.3, 0, 0]} largo={3.6} ancho={1.3} color="#fff0c0" int={0.04} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 día */
/** La cafeína sube de la sangre al cerebro y tapa los receptores: la señal de cansancio (azul) ya no entra. */
export const TomaCafeina: React.FC<PropsToma & { marcas: { minutos: number; cerebro: number; bloquea: number; cansancio: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [1.6, 1.55, 2.2], mira: [0, 1.15, 0.0], fov: 34 },
    { t: d, pos: [1.0, 1.5, 1.6], mira: [0, 1.22, 0.0], fov: 34 },
  ]);
  const mi = entre(t, marcas.minutos - 0.5, marcas.minutos + 0.5);
  const ce = entre(t, marcas.cerebro - 0.4, marcas.cerebro + 0.5);
  const bl = entre(t, marcas.bloquea - 0.3, marcas.cansancio + 0.4);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.8} niebla={0.08} fondo="#0a0803" post={{ bokeh: 1.8, bloom: 1.1 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Bebedor t={t} digestivo={0.7} luzCerebro={0.2 + bl * 0.7} cada={6} />
      <Senal a={ESTOMAGO} b={CABEZA} o={mi * (1 - bl * 0.5)} t={t} vel={0.5} color={C_CAFEINA} />
      <Receptores c={CABEZA} t={t} n={24} cafeina={bl * 0.9} cansancio={1} o={ce} radio={0.15} />
      <pointLight position={suma(CABEZA, [0, 0.05, 0.3])} intensity={0.3 + bl * 0.9} distance={0.8} color={bl > 0.5 ? C_CAFEINA : "#8aa0ff"} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** El corazón late más rápido (anillos más seguidos) y la tensión sube (anillo rojo en el pecho). */
export const TomaCorazon: React.FC<PropsToma & { marcas: { corazon: number; rapido: number; tension: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [-1.95, 1.45, 2.6], mira: [0.02, 1.0, 0.05], fov: 34 },
    { t: d, pos: [-1.65, 1.4, 2.25], mira: [0.02, 1.02, 0.05], fov: 34 },
  ]);
  const co = entre(t, marcas.corazon - 0.5, marcas.corazon + 0.4);
  const ra = entre(t, marcas.rapido - 0.4, marcas.rapido + 0.6);
  const te = entre(t, marcas.tension - 0.4, marcas.tension + 0.6);
  const ritmo = 1.1 + ra * 0.7;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.8} niebla={0.08} fondo="#0a0304" post={{ bokeh: 1.8, bloom: 1.15 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Bebedor t={t} digestivo={0.3} cada={7} latido={ritmo} />
      <Ondas p={CORAZON} t={t} o={co} color={C_CORAZON} vel={ritmo} r0={0.05} r1={0.12} />
      <Anillo p={suma(CORAZON, [-0.02, 0, -0.03])} r={0.2 + te * 0.03} o={te * 0.9} pulso={0.5 + 0.5 * Math.sin(t * ritmo * Math.PI * 2)} color={C_NO} rot={[Math.PI / 2 + POSE.tronco, 0, 0]} />
      <pointLight position={suma(CORAZON, [0, 0, 0.3])} intensity={0.3 + co * 0.6 * (0.6 + 0.4 * Math.sin(t * ritmo * Math.PI * 2))} distance={0.8} color={C_CORAZON} />
      <Ambiente t={t} color="#ffe0e0" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 semana */
/** El cerebro crea más receptores: la misma cafeína tapa menos y la señal de cansancio vuelve a entrar. */
export const TomaTolerancia: React.FC<PropsToma & { marcas: { acostumbra: number; receptores: number; menos: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 1.2, 0], 1.35 - (t / d) * 0.2, 0.5 - (t / d) * 0.5, 0.25);
  const mira: V3 = suma(CABEZA, [0, -0.02, 0]);
  const ac = entre(t, marcas.acostumbra - 0.5, marcas.acostumbra + 0.5);
  const re = entre(t, marcas.receptores - 0.4, marcas.receptores + 1.4);
  const me = entre(t, marcas.menos - 0.4, marcas.menos + 0.6);
  const n = 18 + re * 18;
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.6} niebla={0.08} fondo="#05060c" post={{ bokeh: 2.0, bloom: 1.1 }}>
      <Cam pos={suma(pos, mano(t, 1.2))} mira={mira} fov={34} />
      <Luces noche={me * 0.4} />
      <Bebedor t={t} digestivo={0.3} luzCerebro={0.8 - me * 0.55} cada={7} luzLata={0.3} />
      <Receptores c={CABEZA} t={t} n={n} cafeina={(18 / n) * 0.9} cansancio={1} radio={0.15 + ac * 0.01} />
      <pointLight position={suma(CABEZA, [0, 0.05, 0.3])} intensity={0.9 - me * 0.5} distance={0.8} color={me > 0.5 ? "#8aa0ff" : C_CAFEINA} />
      <Ambiente t={t} color="#e0e4ff" centro={[0, 1.2, 0]} />
    </LienzoCola>
  );
};

/** Por la tarde: anochece, el reloj corre 5 horas y la cafeína de la sangre solo baja a la mitad. */
export const TomaTarde: React.FC<PropsToma & { marcas: { tarde: number; horas: number; mitad: number; sangre: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 3.4 - (t / d) * 0.4, 0.55 - (t / d) * 0.25, 1.45);
  const mira: V3 = [0, 1.0, 0.05];
  const ta = entre(t, marcas.tarde - 0.5, marcas.tarde + 0.6);
  const ho = entre(t, marcas.horas - 0.6, marcas.horas + 0.6);
  const mi = entre(t, marcas.mitad - 0.4, marcas.mitad + 0.8);
  const sa = entre(t, marcas.sangre - 0.4, marcas.sangre + 0.5);
  const tiempo = t + entre(t, marcas.tarde, marcas.mitad) * 25;
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.0} niebla={0.07} fondo="#020308" post={{ bokeh: 1.6, bloom: 1.1 }}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={36} />
      <Luces noche={ta} />
      <Bebedor t={t} digestivo={0.4} luzCerebro={0.5} cada={8} />
      <Reloj p={suma(CABEZA, [-0.34, 0.08, 0.05])} t={tiempo} o={ta} vel={1.4} color={C_CALMA} s={1.2} />
      <Nube t={t} c={SANGRE} color={C_CAFEINA} n={Math.round(30 - mi * 15)} max={30} radio={[0.16, 0.3, 0.1]} tam={0.007} vel={0.8} semilla={21} o={Math.max(ho, 0.4)} />
      <Anillo p={SANGRE} r={0.24} o={sa * 0.8} pulso={0.5 + 0.5 * Math.sin(t * 3)} color={C_CAFEINA} rot={[Math.PI / 2 + POSE.tronco, 0, 0]} />
      <Ambiente t={t} color="#c8d0ff" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** 27 cubitos de azúcar caen al suelo uno a uno; al decir «25», los 2 que sobran se encienden en rojo. */
export const TomaAzucar: React.FC<PropsToma & { marcas: { gramos: number; ideal: number; n25: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.5 - (t / d) * 0.5, -0.45 + (t / d) * 0.2, 1.55);
  const mira: V3 = [0.2, 1.0, 0.3];
  const ll = entre(t, marcas.gramos - 0.8, marcas.gramos + 1.4);
  const id = entre(t, marcas.ideal - 0.4, marcas.ideal + 0.5);
  const av = entre(t, marcas.n25 - 0.3, marcas.n25 + 0.5);
  const PILA: V3 = [0.42, 0.0, 0.62];
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.2} niebla={0.06} post={{ bokeh: 1.4, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Bebedor t={t} digestivo={0.6} cada={6} luzLata={ll * 0.6} />
      <Cubos p={PILA} n={27} lleno={ll} limite={25} aviso={av} t={t} tam={0.045} />
      <Anillo p={suma(PILA, [0, 0.01, 0])} r={0.24} o={id * 0.9} pulso={0.5 + 0.5 * Math.sin(t * 3)} color={av > 0.5 ? C_NO : C_SANO} rot={[Math.PI / 2, 0, 0]} />
      <Nube t={t} c={SANGRE} color={C_AZUCAR} n={Math.round(ll * 24)} max={24} radio={[0.16, 0.3, 0.1]} tam={0.006} vel={0.8} semilla={33} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Unos dientes ampliados delante de la boca: el ácido (gotas verdes) les quita brillo poco a poco. */
export const TomaDientes: React.FC<PropsToma & { marcas: { acidez: number; esmalte: number; dientes: number } }> = ({ t, d, marcas }) => {
  const ac = entre(t, marcas.acidez - 0.4, marcas.acidez + 0.5);
  const es = entre(t, marcas.esmalte - 0.4, marcas.dientes + 1.0);
  const DI: V3 = suma(BOCA, [0, -0.02, 0.32]);
  const c = ruta(t, [
    { t: 0, pos: suma(DI, [0.5, 0.3, 0.95]), mira: suma(DI, [-0.08, 0.02, -0.1]), fov: 34 },
    { t: d, pos: suma(DI, [0.38, 0.24, 0.75]), mira: suma(DI, [-0.08, 0.02, -0.1]), fov: 34 },
  ]);
  return (
    <LienzoCola foco={dist(c.pos, DI)} rango={0.6} niebla={0.08} fondo="#060a03" post={{ bokeh: 1.8, bloom: 1.05 }}>
      <Cam pos={suma(c.pos, mano(t, 1.2))} mira={c.mira} fov={c.fov} />
      <Luces piel={0.4} />
      <Bebedor t={t} digestivo={0.2} cada={8} />
      <Dientes p={DI} s={0.9} desgaste={es} t={t} />
      <Nube t={t} c={suma(DI, [0, 0.0, 0.02])} color={C_ACIDO} n={Math.round(ac * 26)} max={26} radio={[0.1, 0.05, 0.06]} tam={0.0045} vel={1.4} semilla={70} />
      <Anillo p={DI} r={0.13} o={ac * (1 - es * 0.3) * 0.7} color={C_ACIDO} rot={[0, 0, 0]} />
      <pointLight position={suma(DI, [0, 0.05, 0.25])} intensity={0.6 + ac * 0.4} distance={0.8} color="#f4ffe8" />
      <Ambiente t={t} color="#f0ffe0" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** Un día sin lata: desaparece, la cabeza late en rojo (dolor) y la señal de cansancio llena los receptores. */
export const TomaAbstinencia: React.FC<PropsToma & { marcas: { dia: number; cabeza: number; cansancio: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 3.6 - (t / d) * 0.6, -0.6 + (t / d) * 0.4, 1.55);
  const mira: V3 = [0, 1.05, 0.05];
  const di = entre(t, marcas.dia - 0.4, marcas.dia + 0.6);
  const ca = entre(t, marcas.cabeza - 0.4, marcas.cabeza + 0.4);
  const cn = entre(t, marcas.cansancio - 0.4, marcas.cansancio + 0.6);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.0} niebla={0.07} fondo="#080303" post={{ bokeh: 1.6, bloom: 1.1 }}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={36} />
      <Luces noche={cn * 0.6} />
      <Bebedor t={t} digestivo={0.2} luzCerebro={0.3 + ca * 0.5} conLata={1 - di} cada={6} />
      <Ondas p={CABEZA} t={t} o={ca} color={C_DOLOR} vel={0.9} r0={0.12} r1={0.12} />
      <pointLight position={suma(CABEZA, [0, 0.05, 0.3])} intensity={ca * (0.6 + 0.4 * Math.sin(t * 6))} distance={0.9} color={C_DOLOR} />
      <Receptores c={CABEZA} t={t} n={30} cafeina={0} cansancio={cn} o={Math.max(cn, 0.001)} radio={0.17} />
      <Ambiente t={t} color="#ffe0d8" />
    </LienzoCola>
  );
};

/** Dura de 2 a 9 días: 9 marcas en el suelo se encienden y, al final, la cabeza se calma (verde). */
export const TomaDias: React.FC<PropsToma & { marcas: { abstinencia: number; n2: number; n9: number; dias: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.0 - (t / d) * 0.6, 0.4 - (t / d) * 0.5, 2.1);
  const mira: V3 = [0, 1.0, 0.0];
  const ab = entre(t, marcas.abstinencia - 0.5, marcas.abstinencia + 0.4);
  const ll = entre(t, marcas.n2 - 0.6, marcas.n9 + 0.3);
  const ok = entre(t, marcas.dias - 0.2, marcas.dias + 0.8);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.5} niebla={0.06} post={{ bokeh: 1.4, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces noche={0.3 * (1 - ok)} />
      <Bebedor t={t} digestivo={0.2} luzCerebro={0.3 + ok * 0.4} conLata={0} />
      <Contador p={[0, 0.012, 0.0]} r={1.0} n={9} lleno={ll} color={ok > 0.5 ? C_SANO : C_DOLOR} />
      <Ondas p={CABEZA} t={t} o={ab * (1 - ok)} color={C_DOLOR} vel={0.7} r0={0.12} r1={0.12} />
      <Ondas p={CABEZA} t={t} o={ok} color={C_SANO} vel={0.35} r0={0.12} r1={0.18} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ final */
/** Que no sea por la tarde (reloj tachado) y nunca con alcohol (copa tachada). */
export const TomaConsejos: React.FC<PropsToma & { marcas: { tarde: number; alcohol: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [2.0, 1.45, 2.6], mira: [0.1, 0.95, 0.25], fov: 36 },
    { t: d, pos: [1.7, 1.35, 2.25], mira: [0.1, 0.95, 0.25], fov: 36 },
  ]);
  const ta = entre(t, marcas.tarde - 0.5, marcas.tarde + 0.3);
  const al = entre(t, marcas.alcohol - 0.5, marcas.alcohol + 0.3);
  const RELOJ = suma(CABEZA, [-0.4, -0.32, 0.12]);
  const COPA: V3 = [0.48, 0.78, 0.55];
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.07} post={{ bokeh: 1.7, bloom: 1.0 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces piel={0.3} />
      <Bebedor t={t} piel={0.15} cada={7} luzLata={0.4} />
      <Reloj p={RELOJ} t={t} o={ta} vel={1.2} color={C_CALMA} />
      <Anillo p={RELOJ} r={0.13} o={ta * 0.95} color={C_NO} rot={[0, 0, 0]} />
      <Copa p={COPA} o={al} s={1.6} />
      <Anillo p={suma(COPA, [0, 0.12, 0])} r={0.17} o={al * 0.95} color={C_NO} rot={[0, -0.5, 0]} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** No es para niños, embarazadas ni problemas de corazón; «¿cuántas latas a la semana?» (7 marcas). */
export const TomaFinal: React.FC<PropsToma & { marcas: { ninos: number; corazon: number; latas: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.4 + (t / d) * 1.4, 0.75 - (t / d) * 0.3, 1.4 + (t / d) * 0.3);
  const mira: V3 = [0, 0.9, 0.0];
  const co = entre(t, marcas.corazon - 0.4, marcas.corazon + 0.5) * (1 - entre(t, marcas.latas - 0.6, marcas.latas));
  const la = entre(t, marcas.latas - 0.4, marcas.latas + 1.2);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.5} niebla={0.06} post={{ bokeh: 1.4, bloom: 0.9 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={0.5} />
      <Bebedor t={t} piel={0.5} holo={0.5} organos={0.6} digestivo={0.3} cada={6} luzLata={0.3 + la * 0.8} />
      <Ondas p={CORAZON} t={t} o={co} color={C_CORAZON} vel={1.1} r0={0.05} r1={0.12} />
      <Contador p={[0, 0.012, 0.0]} r={1.0} n={7} lleno={la} color={C_ACENTO} />
      <Ambiente t={t} centro={[0, 1.2, 0]} />
      <Haz p={[0, 3.4, -0.4]} r={[0.3, 0, 0]} largo={3.6} ancho={1.3} color="#fff0c0" int={0.04} />
    </LienzoCola>
  );
};

/* ================================================================== versión «por dentro» */
/* Tomas interiores, como en los vídeos del café y del agua: estómago, sangre, páncreas,
 * neuronas, corazón, hígado y dientes. Las de órganos y células vienen de esos vídeos. */

/** Diez minutos: un sorbo; la bebida baja por el esófago (cámara de la boca al estómago). */
export const TomaTrago: React.FC<PropsToma & { marcas: { esofago: number; estomago: number } }> = ({ t, d, marcas }) => {
  const k = entre(t, 0.4, Math.max(1.2, Math.min(d - 0.3, marcas.estomago)));
  const mira: V3 = [BOCA[0] + (ESTOMAGO[0] - BOCA[0]) * k, BOCA[1] + (ESTOMAGO[1] - BOCA[1]) * k, BOCA[2] + (ESTOMAGO[2] - BOCA[2]) * k];
  const pos = suma(mira, [0.62, 0.08, 0.95 - k * 0.15]);
  const es = entre(t, marcas.esofago - 0.5, marcas.esofago + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.4} niebla={0.1} fondo="#0a0803" post={{ bokeh: 2.2, bloom: 1.1 }}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={34} />
      <Luces />
      <Bebedor t={t + 0.2} digestivo={0.6 + es * 0.4} luzCerebro={0.15} cada={8} />
      <pointLight position={suma(ESTOMAGO, [0, 0, 0.25])} intensity={0.2 + k * 0.8} distance={0.7} color={C_CAFEINA} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Estómago con la bebida: burbujas, azúcar que se disuelve y cafeína que sale hacia la sangre. */
export const TomaEstomago: React.FC<PropsToma & { marcas: { sangre: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0.05, 0], 2.2 - (t / d) * 0.55, -0.55 + (t / d) * 0.75, 0.25);
  const nivel = -0.22 + entre(t, 0, Math.min(d, 3) * 0.7) * 0.32;
  const sale = entre(t, marcas.sangre - 0.6, marcas.sangre + 0.8);
  const mats = useMemo(() => {
    const pared = matOrgano({ color: "#d8907a", color2: "#f0bca0", vasos: "#a8384a", vasosEsc: 4.5, motas: 5, borde: "#ffb070", bordeInt: 1.2, ondula: 0.006, rug: 0.4, barniz: 1, opacidad: 0.38 });
    pared.side = THREE.DoubleSide;
    pared.depthWrite = false;
    const plano = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    const liquido = new THREE.MeshPhysicalMaterial({ color: "#5a3a04", emissive: "#c08a10", emissiveIntensity: 0.7, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.9, clippingPlanes: [plano], side: THREE.DoubleSide });
    return { pared, liquido, plano, burbuja: brillo("#fff0b0", 1.8), azucar: brillo("#ffffff", 2.2), glucosa: brillo("#9af0ff", 2.2), cafeina: brillo(C_CAFEINA, 2.6) };
  }, []);
  animarMat(mats.pared, t);
  mats.plano.constant = nivel;
  const { geo } = geoEstomago();
  const ola = 1 + Math.sin(t * 1.4) * 0.015;
  const cubo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.6} niebla={0.22} post={{ bloom: 0.9, bokeh: 3 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={[-0.04, 0.02, 0]} fov={34} />
      <ambientLight intensity={0.12} color="#ffc880" />
      <directionalLight position={[2, 2, 2]} intensity={1.3} color="#ffe2a8" />
      <directionalLight position={[-2, 1, -2]} intensity={1.9} color="#ffa840" />
      <pointLight position={[0, -0.05, 0.6]} intensity={1.0} distance={1.6} color="#ffc83a" />
      <group scale={[ola, 1, ola]}>
        <mesh geometry={geo} material={mats.liquido} scale={0.92} renderOrder={1} />
        <mesh geometry={geo} material={mats.pared} renderOrder={2} />
      </group>
      {/* burbujas del gas */}
      <Enjambre
        geo={esf}
        mat={mats.burbuja}
        n={80}
        f={(i, o) => {
          const f = (t * (0.3 + rnd(i) * 0.3) + rnd(i + 1)) % 1;
          const y = -0.2 + f * (nivel + 0.2);
          o.position.set(-0.28 + rnd(i + 2) * 0.46 + Math.sin(t * 4 + i) * 0.01, y, 0.03 + (rnd(i + 3) - 0.5) * 0.12);
          o.scale.setScalar(y < nivel ? 0.006 + rnd(i + 4) * 0.008 : 0);
        }}
      />
      {/* azúcar que cae y se disuelve */}
      <Enjambre
        geo={cubo}
        mat={mats.azucar}
        n={27}
        f={(i, o) => {
          const f = (t * 0.22 + rnd(i + 7)) % 1;
          o.position.set(-0.3 + rnd(i + 8) * 0.5, 0.45 - f * 0.6, 0.04 + (rnd(i + 9) - 0.5) * 0.1);
          o.rotation.set(t + i, t * 0.7 + i, 0);
          o.scale.setScalar(0.03 * Math.max(0, 1 - f * 1.3));
        }}
      />
      {/* glucosa y cafeína que salen de la pared hacia la sangre */}
      {(["glucosa", "cafeina"] as const).map((tipo, j) => (
        <Enjambre
          key={tipo}
          geo={j ? geoCafeina() : geoGlucosa()}
          mat={mats[tipo]}
          n={30}
          f={(i, o) => {
            const f = (t * 0.28 + rnd(i + j * 40)) % 1;
            const a = rnd(i + 1 + j * 40) * Math.PI * 2;
            o.position.set(-0.05 + Math.cos(a) * (0.15 + f * 0.6), -0.1 + f * 0.25, Math.sin(a) * (0.12 + f * 0.5));
            o.rotation.set(t + i, t * 0.6 + i, 0);
            o.scale.setScalar((j ? 0.045 : 0.03) * Math.sin(f * Math.PI) * sale);
          }}
        />
      ))}
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#ffd070" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#ffd070" int={0.045} />
    </LienzoCola>
  );
};

type MarcasLibres = { marcas: Record<string, number> };
/** El azúcar (glucosa y fructosa) viaja por la sangre. */
export const TomaVaso: React.FC<PropsToma & MarcasLibres> = ({ t, d }) => <TomaVasoAzucar t={t} d={d} />;
/** El páncreas suelta insulina y la glucosa entra en las células. */
export const TomaInsulina: React.FC<PropsToma & MarcasLibres> = ({ t, d }) => <InsulinaCola t={t} d={d} />;
/** La cafeína sube por la sangre hasta el cerebro. */
export const TomaCerebro: React.FC<PropsToma & MarcasLibres> = ({ t, d }) => <CerebroCafe t={t} d={d} />;
/** Superficie de una neurona: la cafeína ocupa los receptores y la adenosina sale despedida. */
export const TomaReceptores: React.FC<PropsToma & { marcas: { ocupa: number; notas: number } }> = ({ t, d, marcas }) => (
  <ReceptoresCafe t={t} d={d} marcas={{ a: marcas.ocupa, b: marcas.ocupa, c: marcas.notas }} />
);
/** La adrenalina llega al corazón y lo acelera. */
export const TomaLatido: React.FC<PropsToma & { marcas: { adrenalina: number; rapido: number } }> = ({ t, d, marcas }) => (
  <CorazonCafe t={t} d={d} marcas={{ adrenalina: marcas.adrenalina, corazon: marcas.rapido }} />
);
/** Brotan receptores nuevos y la adenosina vuelve a encajar. */
export const TomaNeuronas: React.FC<PropsToma & { marcas: { fabrica: number; encajar: number; menos: number } }> = ({ t, d, marcas }) => (
  <ToleranciaCafe t={t} d={d} marcas={{ a: marcas.fabrica, b: marcas.encajar, c: marcas.menos }} />
);
/** Por la tarde: horas después aún queda cafeína en la sangre. */
export const TomaNoche: React.FC<PropsToma & MarcasLibres> = ({ t, d }) => <SangreNocheCafe t={t} d={d} />;
/** Cerebro de noche: el sueño profundo se interrumpe. */
export const TomaSueno: React.FC<PropsToma & MarcasLibres> = ({ t, d }) => <CerebroNocheCafe t={t} d={d} />;
/** Hígado: el azúcar que sobra se guarda como gotas de grasa. */
export const TomaHigado: React.FC<PropsToma & MarcasLibres> = ({ t, d }) => <HigadoGrasoCola t={t} d={d} />;
/** Muela: bacterias que comen azúcar y sueltan ácido sobre el esmalte (no se limpia). */
export const TomaBoca: React.FC<PropsToma & { marcas: { bacterias: number; acido: number } }> = ({ t, d, marcas }) => (
  <DientesAzucar t={t} d={d} marcas={{ dientes: 0, bacterias: marcas.bacterias, menos: 1e6, acido: 2e6 + marcas.acido }} />
);
/** Un día sin lata: la adenosina encaja en todos los receptores. */
export const TomaLibres: React.FC<PropsToma & { marcas: { no: number; libres: number } }> = ({ t, d, marcas }) => (
  <LibresCafe t={t} d={d} marcas={{ a: -10, b: marcas.no, c: marcas.libres + 0.8 }} />
);
/** Abstinencia: dolor de cabeza, cansancio y mal humor. */
export const TomaCabeza: React.FC<PropsToma & { marcas: { dolor: number; cansancio: number; humor: number } }> = ({ t, d, marcas }) => (
  <AbstinenciaCafe t={t} d={d} marcas={{ dolor: marcas.dolor, cansancio: marcas.cansancio, irrita: marcas.humor }} />
);
