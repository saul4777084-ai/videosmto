import React, {useMemo} from 'react';
import * as THREE from 'three';
import {geoGlucosa} from '../ayuno/anatomia';
import {Cam, Cerebro, Enjambre, entre, Haz, mano, orbita, Particulas, rnd, ruta, suma, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {geoGota, geoInsulina} from '../cola/hombre';
import {brillo, CuerpoHombre, LienzoCola, Pancreas, Suelo} from '../cola/objetos';
import {Anillo, geoCelula, LucesCuerpo, TunelVaso} from '../cola/tomas';
import {ACCUMBENS, CerebroMovil, VTA} from '../movil/objetos';
import {geoDopamina} from '../movil/persona';
import {C_ACIDO, C_ANTOJO, C_AZUCAR, C_DOPAMINA, C_DULCE, C_GRASA, C_INSULINA, C_SANO, Fresa, geoTerron, Lengua, matTerron, Muela, PAPILAS, PUNTOS_MUELA} from './objetos';

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si dejas el azúcar durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 */
export type PropsToma = {t: number; d: number};

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const rotY = (p: V3, a: number): V3 => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];

/* =================================================================== INTRODUCCIÓN */

/** El cuerpo rodeado de terrones de azúcar: al dejarlo, caen y desaparecen; el cuerpo se vuelve transparente. */
export const TomaIntro: React.FC<PropsToma & {marcas: {dejas: number; azucar: number; dentro: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.7, 1.25, 3.7], mira: [0.05, 1.15, 0], fov: 36},
    {t: marcas.dentro - 0.4, pos: [0.5, 1.28, 2.6], mira: [0.04, 1.18, 0], fov: 35},
    {t: d, pos: [0.25, 1.3, 1.5], mira: [0.03, 1.2, 0], fov: 34},
  ]);
  const cae = entre(t, marcas.azucar - 0.2, marcas.azucar + 1.6);
  const piel = 1 - entre(t, marcas.dentro - 0.6, marcas.dentro + 2);
  const holo = entre(t, marcas.dentro - 0.4, marcas.dentro + 2.2) * 0.85;
  const mT = useMemo(() => matTerron(), []);
  mT.opacity = 1 - entre(t, marcas.azucar + 0.6, marcas.azucar + 2.2);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={t < 4 ? 1.6 : 0.5} niebla={0.1} post={{bokeh: 2, bloom: 0.9}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} />
      <pointLight position={[0.6, 1.6, 0.8]} intensity={0.8 * (1 - cae)} distance={2.4} color="#ff9ac8" />
      <CuerpoHombre t={t} piel={piel} holo={holo} esqueleto={holo * 0.4} vasos={holo} organos={holo} luzPancreas={holo * 0.3} giro={-0.12 + t * 0.012} />
      {/* terrones que flotan alrededor y, al dejar el azúcar, caen al suelo */}
      <Enjambre
        geo={geoTerron()}
        mat={mT}
        n={46}
        f={(i, o) => {
          const a = rnd(i) * Math.PI * 2 + t * (0.15 + rnd(i + 1) * 0.1);
          const r = 0.45 + rnd(i + 2) * 0.45;
          const y0 = 0.5 + rnd(i + 3) * 1.5 + Math.sin(t * 0.8 + i) * 0.03;
          const k = Math.max(0, cae * 1.4 - rnd(i + 4) * 0.4);
          const y = Math.max(0.03, y0 - k * k * y0);
          o.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
          o.rotation.set(t * 0.7 + i, t * 0.5 + i * 2, i);
          o.scale.setScalar(0.06 * (0.8 + rnd(i + 5) * 0.4));
        }}
      />
      <Suelo color={cae > 0.5 ? '#5ab0ff' : '#ff8ac0'} />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.5} color="#ffe0f0" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#ff9ad0" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 1 DÍA */

/** Dentro de un vaso: la glucosa sube y baja a oleadas y después se queda estable. */
export const TomaGlucosa: React.FC<PropsToma & {marcas: {subir: number; montana: number}}> = ({marcas, ...p}) => (
  <TunelVaso
    {...p}
    fructosa={false}
    tinte="#ffe0c8"
    densidad={(t) => {
      const calma = entre(t, marcas.subir - 0.3, marcas.montana + 1.2);
      const ola = 0.15 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.4 - 1), 2);
      return ola * (1 - calma) + 0.34 * calma;
    }}
  />
);

/** Páncreas: libera menos insulina (puntos verdes). */
export const TomaPancreas: React.FC<PropsToma & {marcas: {insulina: number; bajones: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0.04, 0], 1.8 - (t / d) * 0.35, 0.5 - (t / d) * 0.7, 0.28);
  const menos = entre(t, marcas.insulina - 0.6, marcas.insulina + 0.8);
  const calma = entre(t, marcas.bajones - 0.4, marcas.bajones + 1);
  const mI = useMemo(() => brillo(C_INSULINA, 2.2), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.5} niebla={0.2} post={{bloom: 1.0, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, 0.04, 0]} fov={34} />
      <ambientLight intensity={0.15} color="#ffc8a0" />
      <directionalLight position={[2, 2, 2]} intensity={1.3} color="#ffe0c8" />
      <directionalLight position={[-2, 1, -2]} intensity={1.7} color="#3affa0" />
      <pointLight position={[0, 0.3, 0.7]} intensity={0.9 - menos * 0.4 + calma * 0.3} distance={2} color="#7dffb0" />
      <Pancreas t={t} s={1.1} brillo={1 - menos * 0.6} />
      <Enjambre
        geo={geoInsulina()}
        mat={mI}
        n={90}
        f={(i, o) => {
          const f = (t * 0.3 + rnd(i)) % 1;
          const u = rnd(i + 1);
          const x = -0.55 + u * 1.15;
          const y0 = -0.08 + u * 0.3;
          const a = rnd(i + 2) * Math.PI * 2;
          o.position.set(x + Math.cos(a) * f * 0.5, y0 + 0.05 + f * 0.55 + Math.sin(a) * f * 0.2, Math.sin(a) * f * 0.6 + 0.1);
          o.rotation.set(t + i, t * 0.5 + i, 0);
          const vis = rnd(i + 3) < 1 - menos * 0.7 ? 1 : 0;
          o.scale.setScalar(0.07 * Math.sin(Math.min(1, f * 1.2) * Math.PI) * vis);
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#a8ffd0" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#7dffb0" int={0.04} />
    </LienzoCola>
  );
};

/* =================================================================== 3 DÍAS */

/** Cerebro: el sistema de recompensa pide dulce (pulsos de antojo) y apenas llega dopamina. */
export const TomaAntojos: React.FC<PropsToma & {marcas: {antojos: number; dopamina: number; dulce: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 2.5 - (t / d) * 0.45, 0.9 - (t / d) * 0.55, 0.22);
  const antojo = entre(t, marcas.antojos - 0.4, marcas.antojos + 0.4);
  const pulso = Math.pow(0.5 + 0.5 * Math.sin(t * 5.5), 4) * antojo;
  const dop = entre(t, marcas.dopamina - 0.5, marcas.dopamina + 0.3);
  const fantasma = entre(t, marcas.dulce - 0.4, marcas.dulce + 0.5);
  const mD = useMemo(() => brillo(C_DOPAMINA, 2.4), []);
  const mA = useMemo(() => {
    const m = brillo(C_ANTOJO, 1.8);
    m.transparent = true;
    m.opacity = 0.7;
    return m;
  }, []);
  const mT = useMemo(() => {
    const m = matTerron();
    m.emissive.set(C_ANTOJO);
    m.emissiveIntensity = 0.6;
    return m;
  }, []);
  mT.opacity = fantasma * (0.35 + 0.25 * Math.sin(t * 3));
  const anillo = useMemo(() => new THREE.TorusGeometry(1, 0.01, 8, 80), []);
  const v = new THREE.Vector3();
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.7} niebla={0.2} fondo="#07030a" post={{bloom: 1.15, bokeh: 2.5}}>
      <Cam pos={suma(pos, mano(t, 3 + pulso * 3))} mira={[0, -0.02, 0.06]} fov={34} />
      <ambientLight intensity={0.16} color="#8a6aff" />
      <directionalLight position={[2, 2, 2]} intensity={1.2} color="#f0d8ff" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#ff4ab8" />
      <pointLight position={[0, -0.08, 0.3]} intensity={0.2 + pulso * 1.6} distance={1.2} color={C_ANTOJO} />
      <CerebroMovil t={t} op={0.26} recompensa={0.25 + pulso * 0.75} brillo={1 + pulso * 0.6} chispas={10 + pulso * 20} colorBorde="#ff8ad8" />
      {/* ondas de antojo que salen del centro de recompensa */}
      <Enjambre
        geo={anillo}
        mat={mA}
        n={6}
        f={(i, o) => {
          const f = (t * 0.6 + i / 6) % 1;
          o.position.set(i % 2 ? ACCUMBENS[0] : -ACCUMBENS[0], ACCUMBENS[1], ACCUMBENS[2]);
          o.rotation.set(Math.PI / 2 + Math.sin(i) * 0.3, 0, i);
          o.scale.setScalar((0.05 + f * 0.5) * antojo * (1 - f));
        }}
      />
      {/* apenas un hilo de dopamina */}
      <Enjambre
        geo={geoDopamina()}
        mat={mD}
        n={40}
        f={(i, o) => {
          const f = (t * (0.3 + rnd(i) * 0.2) + rnd(i + 1)) % 1;
          v.set(rnd(i + 2) - 0.5, rnd(i + 3) - 0.3, rnd(i + 4) - 0.2).normalize();
          const r = f * 0.3;
          o.position.set(VTA[0] + v.x * r, VTA[1] + v.y * r, VTA[2] + v.z * r);
          o.rotation.set(t * 2 + i, t + i, 0);
          o.scale.setScalar(0.02 * Math.sin(f * Math.PI) * (i < 10 ? 1 : 1 - dop * 0.9));
        }}
      />
      {/* el dulce que echa de menos: terrones fantasma alrededor */}
      <Enjambre
        geo={geoTerron()}
        mat={mT}
        n={14}
        f={(i, o) => {
          const a = (i / 14) * Math.PI * 2 + t * 0.25;
          o.position.set(Math.cos(a) * 0.75, Math.sin(a * 2 + t) * 0.15 + 0.05, Math.sin(a) * 0.75);
          o.rotation.set(t + i, t * 0.6, i);
          o.scale.setScalar(0.07 * fantasma);
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#ffc8e8" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#ff8ad0" int={0.04} />
    </LienzoCola>
  );
};

/** Cerebro con pinchazos rojos (dolor de cabeza, irritabilidad) que se apagan: es pasajero. */
export const TomaDolor: React.FC<PropsToma & {marcas: {irritabilidad: number; dolor: number; pasajero: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.1 - (t / d) * 0.5, -0.5 + (t / d) * 0.7, 0.3);
  const irr = entre(t, marcas.irritabilidad - 0.5, marcas.irritabilidad + 0.3);
  const dolor = entre(t, marcas.dolor - 0.4, marcas.dolor + 0.3);
  const pasa = entre(t, marcas.pasajero - 0.2, marcas.pasajero + 1.2);
  const mal = Math.max(irr * 0.6, dolor) * (1 - pasa);
  const golpe = Math.pow(0.5 + 0.5 * Math.sin(t * 7), 6) * mal;
  const mR = useMemo(() => brillo('#ff3a3a', 3), []);
  const pincho = useMemo(() => new THREE.ConeGeometry(0.5, 1, 6), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.7} post={{bloom: 1.05 + golpe * 0.3}}>
      <Cam pos={suma(pos, mano(t, 3 + golpe * 6))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.15} color="#6a8aff" />
      <directionalLight position={[2, 2, 2]} intensity={1.5} color="#fff0e8" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color={pasa > 0.5 ? '#3ab8ff' : '#ff4a4a'} />
      <pointLight position={[0.5, 0.3, 0.4]} intensity={golpe * 2.5} distance={1.5} color="#ff3a3a" />
      <pointLight position={[-0.5, 0.3, 0.4]} intensity={golpe * 2.5} distance={1.5} color="#ff3a3a" />
      <pointLight position={[0, 0.6, 0.8]} intensity={pasa * 1.2} distance={2.4} color="#8ad8ff" />
      <Cerebro t={t} s={1.2} alerta={mal * 0.8} brillo={1 + pasa * 0.4} chispas={6 + pasa * 20} />
      {/* pinchazos en las sienes y la frente */}
      <Enjambre
        geo={pincho}
        mat={mR}
        n={24}
        f={(i, o) => {
          const lado = i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : -1;
          const base = new THREE.Vector3(lado * 0.62, 0.15 + (rnd(i) - 0.5) * 0.3, lado === 0 ? 0.62 : 0.15 + (rnd(i + 1) - 0.5) * 0.3);
          const n = base.clone().normalize();
          const k = Math.pow(0.5 + 0.5 * Math.sin(t * 7 + rnd(i + 2) * 6), 3);
          o.position.copy(base.addScaledVector(n, 0.05 + k * 0.05));
          o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
          o.scale.set(0.03, 0.12 * k + 0.02, 0.03);
          o.scale.multiplyScalar(mal);
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color={pasa > 0.5 ? '#c8ecff' : '#ffc8c8'} />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color={pasa > 0.5 ? '#8ad8ff' : '#ff8a8a'} int={0.045} />
    </LienzoCola>
  );
};

/* =================================================================== 1 SEMANA */

/** El cuerpo con una energía estable: chispas que suben a ritmo constante. */
export const TomaEstable: React.FC<PropsToma & {marcas: {bajar: number; estable: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [-0.9, 1.15, 2.9], mira: [0, 1.05, 0], fov: 34},
    {t: d, pos: [-0.45, 1.3, 2.0], mira: [0, 1.2, 0], fov: 34},
  ]);
  const est = entre(t, marcas.estable - 0.5, marcas.estable + 0.6);
  const baja = entre(t, marcas.bajar - 0.4, marcas.bajar + 0.8);
  const mO = useMemo(() => brillo('#ffd86a', 2.4), []);
  const mA = useMemo(() => {
    const m = matTerron();
    m.emissive.set(C_ANTOJO);
    m.emissiveIntensity = 0.5;
    return m;
  }, []);
  mA.opacity = 0.5 * (1 - baja);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.8} niebla={0.1} post={{bokeh: 2, bloom: 0.95}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.12} color="#8a7aaa" />
      <directionalLight position={[-3, 2.2, 1.5]} intensity={1.6 + est * 0.6} color="#ffc88a" />
      <directionalLight position={[2.5, 2, -2]} intensity={1.2} color="#5ab0ff" />
      <directionalLight position={[0.5, 2, 3]} intensity={0.9} color="#ffe8d0" />
      <pointLight position={[0, 1.4, 0.5]} intensity={0.3 + est * 0.6} distance={1.6} color="#ffd86a" />
      <CuerpoHombre t={t} piel={1} holo={0} esqueleto={0} vasos={0} organos={0} giro={0.25 - t * 0.02} />
      {/* energía constante: anillo de chispas que sube sin parar */}
      <Enjambre
        geo={esf}
        mat={mO}
        n={130}
        f={(i, o) => {
          const f = (t * 0.22 + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2 + t * 0.3;
          const r = 0.35 + rnd(i + 3) * 0.3;
          o.position.set(Math.cos(a) * r, 0.2 + f * 1.9, Math.sin(a) * r);
          o.scale.setScalar(0.008 * Math.sin(f * Math.PI) * (0.5 + est * 0.7));
        }}
      />
      {/* los antojos (terrones rosados) se desvanecen */}
      <Enjambre
        geo={geoTerron()}
        mat={mA}
        n={10}
        f={(i, o) => {
          const a = (i / 10) * Math.PI * 2 + t * 0.2;
          o.position.set(Math.cos(a) * 0.6, 1.55 + Math.sin(a * 3 + t) * 0.08, Math.sin(a) * 0.6);
          o.rotation.set(t + i, t * 0.5, 0);
          o.scale.setScalar(0.05 * (1 - baja * 0.7));
        }}
      />
      <Suelo color="#ffc070" />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#ffe8c0" />
      <Haz p={[-1.2, 2.8, 0.4]} r={[0.2, 0, 0.45]} largo={3.4} ancho={1.3} color="#ffc070" int={0.06} />
    </LienzoCola>
  );
};

/** Muela: las bacterias de la caries se quedan sin azúcar y dejan de fabricar ácido. */
export const TomaDientes: React.FC<PropsToma & {marcas: {dientes: number; bacterias: number; menos: number; acido: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0.3, 0], 3.9 - (t / d) * 0.7, 0.65 - (t / d) * 0.6, 1.3 - (t / d) * 0.35);
  const bac = entre(t, marcas.bacterias - 0.5, marcas.bacterias + 0.3);
  const menos = entre(t, marcas.menos - 0.3, marcas.acido + 1.0);
  const mats = useMemo(
    () => ({
      bacteria: matOrgano({color: '#6a3ab8', color2: '#b08aff', motas: 5, borde: '#d0b0ff', bordeInt: 1.2, rug: 0.35, barniz: 1}),
      acido: brillo(C_ACIDO, 2.4),
      azucar: brillo(C_AZUCAR, 1.6),
    }),
    [],
  );
  animarMat(mats.bacteria, t, (1 - menos) * 0.8);
  const capsula = useMemo(() => new THREE.CapsuleGeometry(0.5, 1.2, 6, 12), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const cubo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  return (
    <LienzoCola foco={dist(pos, [0, 0.3, 0])} rango={0.7} niebla={0.14} fondo="#05060c" post={{bloom: 1.0, bokeh: 2.5}}>
      <Cam pos={suma(pos, mano(t, 2.5))} mira={[0, 0.3, 0]} fov={36} />
      <ambientLight intensity={0.2} color="#c8d0ff" />
      <directionalLight position={[2, 3, 2]} intensity={1.6} color="#fff8f0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.5} color={menos > 0.5 ? '#5affc8' : '#a85aff'} />
      <pointLight position={[0, 1.0, 0.4]} intensity={0.4 + menos * 0.8} distance={2} color={menos > 0.5 ? C_SANO : '#c8a0ff'} />
      <Muela t={t} limpia={menos} />
      {/* bacterias sobre el esmalte */}
      <Enjambre
        geo={capsula}
        mat={mats.bacteria}
        n={70}
        f={(i, o) => {
          const p = PUNTOS_MUELA[i];
          o.position.set(p[0] + Math.sin(t * 2 + i) * 0.006, p[1] + 0.02, p[2] + Math.cos(t * 1.7 + i) * 0.006);
          o.rotation.set(Math.PI / 2, rnd(i) * Math.PI * 2 + Math.sin(t + i) * 0.3, 0);
          const vis = rnd(i + 1) < 1 - menos * 0.65 ? 1 : 0;
          o.scale.setScalar(0.036 * bac * vis);
        }}
      />
      {/* ácido que sueltan las bacterias (se apaga sin azúcar) */}
      <Enjambre
        geo={esf}
        mat={mats.acido}
        n={160}
        f={(i, o) => {
          const p = PUNTOS_MUELA[i % 70];
          const f = (t * (0.5 + rnd(i) * 0.3) + rnd(i + 2)) % 1;
          o.position.set(p[0] + (rnd(i + 3) - 0.5) * 0.12 * f, p[1] + 0.03 + f * 0.18, p[2] + (rnd(i + 4) - 0.5) * 0.12 * f);
          o.scale.setScalar(0.013 * Math.sin(f * Math.PI) * bac * (1 - menos));
        }}
      />
      {/* granos de azúcar que llueven sobre la muela, cada vez menos */}
      <Enjambre
        geo={cubo}
        mat={mats.azucar}
        n={60}
        f={(i, o) => {
          const f = (t * (0.35 + rnd(i) * 0.2) + rnd(i + 1)) % 1;
          o.position.set((rnd(i + 2) - 0.5) * 1.2, 1.6 - f * 1.0, (rnd(i + 3) - 0.5) * 1.0);
          o.rotation.set(t + i, t * 0.7 + i, 0);
          o.scale.setScalar(0.022 * (rnd(i + 4) < 1 - menos ? 1 : 0));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0.4, 0]} tam={[3, 2.5, 3]} size={0.012} op={0.45} color="#e0e8ff" />
      <Haz p={[0, 2.4, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color={menos > 0.5 ? '#8affd0' : '#b08aff'} int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 2 SEMANAS */

/** Células del hígado: las gotas de grasa se encogen hasta casi la mitad y la grasa sale de ellas. */
export const TomaHigado: React.FC<PropsToma & {marcas: {grasa: number; estudio: number; mitad: number}}> = ({t, d, marcas}) => {
  const mats = useMemo(
    () => ({
      membrana: matOrgano({color: '#c86a6a', color2: '#e89a8a', motas: 3, borde: '#ffb0a0', bordeInt: 1.1, rug: 0.35, barniz: 0.8, opacidad: 0.4, ondula: 0.02}),
      nucleo: matOrgano({color: '#5a2a8a', color2: '#8a4ab8', motas: 6, borde: '#c08aff', bordeInt: 0.8, rug: 0.4}),
      gota: new THREE.MeshPhysicalMaterial({color: C_GRASA, emissive: '#c88a18', emissiveIntensity: 0.8, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.88}),
      sale: brillo(C_GRASA, 2),
    }),
    [],
  );
  animarMat(mats.membrana, t);
  animarMat(mats.nucleo, t);
  const celdas = useMemo(() => {
    const r: V3[] = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) r.push([(j - 1.5) * 1.02 + (i % 2) * 0.5, (i - 1.5) * 0.9, (rnd(i * 4 + j) - 0.5) * 0.3]);
    return r;
  }, []);
  // volumen de grasa: 1 → 0.53 (de 7,2 % a 3,8 %)
  const suelta = entre(t, marcas.grasa - 0.4, marcas.mitad + 0.6);
  const vol = 1 - suelta * 0.47;
  const esc = Math.cbrt(vol);
  const c = ruta(t, [
    {t: 0, pos: [-0.2, 0.15, 1.8], mira: [-0.15, 0, 0], fov: 36},
    {t: d, pos: [0.9, 0.5, 2.9], mira: [0, 0, 0], fov: 36},
  ]);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.15} fondo="#08050a" post={{aberracion: 0.002, bloom: 0.9}}>
      <Cam pos={suma(c.pos, mano(t, 10))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.2} color="#ff9a8a" />
      <directionalLight position={[2, 2, 3]} intensity={1.0} color="#ffe0d0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.5} color={suelta > 0.5 ? '#ff8a6a' : '#ffb04a'} />
      <pointLight position={[0, 0, 1.5]} intensity={0.3 + suelta * 0.6} distance={3} color="#ffc8a0" />
      {celdas.map((p, i) => (
        <group key={i} position={p} scale={[1, 0.9, 0.8]}>
          <mesh geometry={geoCelula()} material={mats.membrana} />
          <mesh material={mats.nucleo} position={[0.2 - suelta * 0.06, 0.08, 0]} scale={0.12}>
            <sphereGeometry args={[1, 32, 24]} />
          </mesh>
        </group>
      ))}
      <Enjambre
        geo={geoGota()}
        mat={mats.gota}
        n={celdas.length * 5}
        f={(i, o) => {
          const p = celdas[Math.floor(i / 5)];
          const k = i % 5;
          const grande = k === 0;
          const a = rnd(i) * Math.PI * 2;
          const r = grande ? 0.04 : 0.18 + rnd(i + 1) * 0.08;
          o.position.set(p[0] - 0.06 + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.8, p[2] + 0.05);
          o.scale.setScalar((grande ? 0.42 : 0.12) * esc * (0.8 + rnd(i + 3) * 0.4));
        }}
      />
      {/* grasa que sale de las células y se va con la sangre */}
      <Enjambre
        geo={esf}
        mat={mats.sale}
        n={120}
        f={(i, o) => {
          const p = celdas[i % celdas.length];
          const f = (t * (0.25 + rnd(i) * 0.15) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          o.position.set(p[0] + Math.cos(a) * (0.1 + f * 0.6), p[1] + Math.sin(a) * (0.1 + f * 0.5), p[2] + 0.1 + f * 0.4);
          o.scale.setScalar(0.018 * Math.sin(f * Math.PI) * suelta);
        }}
      />
      <Particulas t={t} n={500} tam={[5, 4, 4]} size={0.02} op={0.45} color="#ffd8a0" />
    </LienzoCola>
  );
};

/** Cuerpo transparente: el hígado se limpia mientras los terrones se cambian por otros alimentos. */
export const TomaCambio: React.FC<PropsToma & {marcas: {menos: number; cambiando: number; alimentos: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.85, 1.2, 2.6], mira: [0, 1.08, 0], fov: 34},
    {t: d, pos: [0.35, 1.2, 1.55], mira: [-0.02, 1.15, 0], fov: 34},
  ]);
  const giro = 0.18 - t * 0.02;
  const cambio = entre(t, marcas.cambiando - 0.3, marcas.alimentos + 0.5);
  const sano = entre(t, 0.4, d - 0.5);
  const mT = useMemo(() => matTerron(), []);
  const mats = useMemo(
    () => ({
      grano: new THREE.MeshPhysicalMaterial({color: '#e8b070', roughness: 0.5, sheen: 0.6, sheenColor: new THREE.Color('#ffe0a0'), emissive: '#6a3a10', emissiveIntensity: 0.35}),
      verde: new THREE.MeshPhysicalMaterial({color: '#5ac85a', roughness: 0.45, clearcoat: 0.6, emissive: '#1a4a1a', emissiveIntensity: 0.4}),
    }),
    [],
  );
  const cubo = geoTerron();
  const esf = useMemo(() => new THREE.SphereGeometry(1, 16, 12), []);
  const lugar = (i: number): V3 => {
    const a = (i / 12) * Math.PI * 2 + t * 0.15;
    return [Math.cos(a) * 0.55, 1.12 + Math.sin(a * 2) * 0.12, Math.sin(a) * 0.55];
  };
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.0} niebla={0.12} post={{bokeh: 2, bloom: 1.0}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo />
      <CuerpoHombre t={t} piel={0} holo={0.55} esqueleto={0.3} luzHigado={0.4 + sano * 0.6} higadoGraso={1 - sano * 0.6} giro={giro} />
      <Anillo p={rotY([-0.05, 1.17, 0.07], giro)} cam={c.pos} color={C_SANO} on={0.8} r={0.085} t={t} />
      {/* terrones que se encogen… */}
      <Enjambre
        geo={cubo}
        mat={mT}
        n={12}
        f={(i, o) => {
          o.position.set(...lugar(i));
          o.rotation.set(t + i, t * 0.6 + i, 0);
          o.scale.setScalar(0.05 * (1 - cambio));
        }}
      />
      {/* …y en su lugar, otros alimentos (cereales y verduras) */}
      {[mats.grano, mats.verde].map((m, j) => (
        <Enjambre
          key={j}
          geo={esf}
          mat={m}
          n={6}
          f={(i, o) => {
            const k = i * 2 + j;
            o.position.set(...lugar(k));
            o.rotation.set(t + k, t * 0.4, 0);
            o.scale.set(j ? 0.022 : 0.016, j ? 0.022 : 0.028, j ? 0.022 : 0.016);
            o.scale.multiplyScalar(cambio);
          }}
        />
      ))}
      <Suelo color={C_SANO} />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.5} color="#d8ffe8" />
    </LienzoCola>
  );
};

/* =================================================================== 1 MES */

/** La lengua de cerca: las papilas se vuelven más sensibles y el dulce las enciende con más fuerza. */
export const TomaLengua: React.FC<PropsToma & {marcas: {papilas: number; sensibles: number; dulce: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.3, 0.9, 2.2], mira: [0, 0, 0], fov: 38},
    {t: d, pos: [-0.2, 0.5, 1.2], mira: [0.05, 0.0, 0], fov: 38},
  ]);
  const sens = entre(t, marcas.sensibles - 0.5, marcas.sensibles + 0.6);
  const dulce = entre(t, marcas.dulce - 0.4, marcas.dulce + 0.3);
  const mG = useMemo(() => brillo(C_DULCE, 2.2), []);
  const mF = useMemo(() => brillo('#ffffff', 3), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.16} fondo="#0a0306" post={{bloom: 1.1, bokeh: 2.5}}>
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.22} color="#ffb0c0" />
      <directionalLight position={[1, 3, 2]} intensity={1.3} color="#fff0f0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.4} color="#ff5aa8" />
      <pointLight position={[0, 0.5, 0.3]} intensity={0.3 + sens * 0.8 + dulce * 0.6} distance={2.5} color={C_DULCE} />
      <Lengua t={t} sensible={sens} />
      {/* moléculas dulces que caen sobre las papilas */}
      <Enjambre
        geo={geoGlucosa()}
        mat={mG}
        n={50}
        f={(i, o) => {
          const p = PAPILAS[(i * 5) % PAPILAS.length];
          const f = (t * (0.4 + rnd(i) * 0.2) + rnd(i + 1)) % 1;
          o.position.set(p[0], p[1] + 0.1 + (1 - f) * 1.0, p[2]);
          o.rotation.set(t + i, t * 0.7, 0);
          o.scale.setScalar(0.035 * (f < 0.95 ? 1 : 0) * dulce);
        }}
      />
      {/* destellos al tocar la papila: más fuertes cuanto más sensible */}
      <Enjambre
        geo={esf}
        mat={mF}
        n={50}
        f={(i, o) => {
          const p = PAPILAS[(i * 5) % PAPILAS.length];
          const f = (t * (0.4 + rnd(i) * 0.2) + rnd(i + 1)) % 1;
          const fl = f > 0.85 ? Math.sin(((f - 0.85) / 0.15) * Math.PI) : 0;
          o.position.set(p[0], p[1] + 0.09, p[2]);
          o.scale.setScalar(0.03 * fl * (0.3 + sens * 1.2) * dulce);
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0.5, 0]} tam={[4, 1.5, 3]} size={0.015} op={0.45} color="#ffd0e0" />
    </LienzoCola>
  );
};

/** Una fresa que brilla como un postre. */
export const TomaFruta: React.FC<PropsToma & {marcas: {fruta: number; postre: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0.02, 0], 3.7 - (t / d) * 0.4, 0.4 + t * 0.12, 0.35);
  const ap = entre(t, marcas.fruta - 0.6, marcas.fruta + 0.3);
  const postre = entre(t, marcas.postre - 0.4, marcas.postre + 0.5);
  const mO = useMemo(() => brillo('#ffd86a', 2.6), []);
  const mR = useMemo(() => {
    const m = brillo(C_DULCE, 1.6);
    m.transparent = true;
    m.opacity = 0.6;
    return m;
  }, []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const anillo = useMemo(() => new THREE.TorusGeometry(1, 0.008, 8, 80), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.5} niebla={0.15} fondo="#0a0306" post={{bloom: 1.05 + postre * 0.2, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 2))} mira={[0, 0.02, 0]} fov={34} />
      <ambientLight intensity={0.2} color="#ffb0c0" />
      <directionalLight position={[2, 2.5, 2]} intensity={1.7} color="#fff4e8" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#ff5aa8" />
      <pointLight position={[0, 0.3, 0.8]} intensity={0.4 + postre * 1.2} distance={2} color="#ffd86a" />
      <Fresa t={t} s={0.8 * (0.85 + ap * 0.15)} r={[0.25, t * 0.35, -0.2]} brillo={postre} />
      {/* chispas doradas de "postre" */}
      <Enjambre
        geo={esf}
        mat={mO}
        n={120}
        f={(i, o) => {
          const f = (t * (0.2 + rnd(i) * 0.15) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2 + t * 0.4;
          const r = 0.45 + rnd(i + 3) * 0.4;
          o.position.set(Math.cos(a) * r, -0.5 + f * 1.2, Math.sin(a) * r);
          o.scale.setScalar(0.009 * Math.sin(f * Math.PI) * (0.3 + postre));
        }}
      />
      <Enjambre
        geo={anillo}
        mat={mR}
        n={4}
        f={(i, o) => {
          const f = (t * 0.4 + i / 4) % 1;
          o.rotation.set(Math.PI / 2, 0, 0);
          o.position.set(0, -0.05, 0);
          o.scale.setScalar((0.5 + f * 0.6) * postre * (1 - f));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.45} color="#ffd8e8" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#ff9ad0" int={0.05} />
    </LienzoCola>
  );
};

/** Cuerpo: con menos azúcar es más fácil controlar el peso y el corazón trabaja más tranquilo. */
export const TomaCorazon: React.FC<PropsToma & {marcas: {peso: number; corazon: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.9, 1.15, 3.3], mira: [0, 1.0, 0], fov: 34},
    {t: d, pos: [0.3, 1.3, 1.6], mira: [0, 1.25, 0], fov: 34},
  ]);
  const peso = entre(t, marcas.peso - 0.5, marcas.peso + 1.2);
  const cz = entre(t, marcas.corazon - 0.4, marcas.corazon + 0.4);
  const giro = 0.18 - t * 0.02;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.1} niebla={0.12} post={{bokeh: 2, bloom: 1.0}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo />
      <CuerpoHombre t={t} piel={0} holo={0.55} grasa={0.45 * (1 - peso)} esqueleto={0.35} luzCorazon={cz} luzHigado={0.3} giro={giro} />
      <Anillo p={rotY([0.022, 1.3, 0.08], giro)} cam={c.pos} color="#ff6a7a" on={cz} r={0.07} t={t} />
      <Suelo color={C_SANO} />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.5} color="#ffd8e0" />
    </LienzoCola>
  );
};

/* =================================================================== FINAL */

/** El cuerpo recupera la piel y una fresa flota delante; la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.3, 1.35, 1.6], mira: [0.04, 1.2, 0], fov: 33},
    {t: d, pos: [0.75, 1.2, 3.8], mira: [0.04, 1.05, 0], fov: 35},
  ]);
  const piel = entre(t, 1.5, 4.5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2, bloom: 0.9}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} />
      <CuerpoHombre t={t} piel={piel} holo={(1 - piel) * 0.8} esqueleto={(1 - piel) * 0.35} vasos={1 - piel} organos={1 - piel} giro={-0.15 + t * 0.012} />
      <Fresa t={t} p={[0.42, 1.25 + Math.sin(t * 0.8) * 0.02, 0.35]} s={0.09} r={[0.2, t * 0.5, -0.2]} brillo={0.4} />
      <pointLight position={[0.42, 1.3, 0.6]} intensity={0.5} distance={0.8} color="#ff7ac8" />
      <Suelo color="#ff8ac0" />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#ffe0f0" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#ff9ad0" int={0.05} />
    </LienzoCola>
  );
};
