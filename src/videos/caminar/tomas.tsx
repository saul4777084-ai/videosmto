import React, {useMemo} from 'react';
import * as THREE from 'three';
import {geoAcidoGraso, geoCrestas, geoFibra, geoGlobuloRojo, geoGlucosa, geoMitocondria, geoNeurona} from '../ayuno/anatomia';
import {Cam, Cerebro, Corazon, Enjambre, entre, Haz, latido, mano, orbita, Particulas, rnd, ruta, suma, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {geoGota} from '../cola/hombre';
import {brillo, CuerpoHombre, LienzoCola} from '../cola/objetos';
import {geoO2} from '../fumar/objetos';
import {balanceo, C_ANIMO, C_GLUCOSA, C_GRASA, C_HUESO, C_OXIGENO, C_PASO, C_SANGRE, Cinta, Escalera, OndaPaso, PASOS_S} from './objetos';

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si caminas 30 minutos al día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 */
export type PropsToma = {t: number; d: number};

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Iluminación de quirófano virtual para el cuerpo completo. */
const LucesCuerpo: React.FC<{piel?: number; calido?: number; verde?: number}> = ({piel = 0, calido = 0, verde = 0}) => (
  <>
    <ambientLight intensity={0.07 + piel * 0.05} color="#4a6aaa" />
    <directionalLight position={[-2, 3, -3]} intensity={1.7} color="#5ab0ff" />
    <directionalLight position={[2.5, 2, -2]} intensity={1.1} color={verde > 0.5 ? '#4affb0' : '#8a6aff'} />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.5 + piel * 0.9 + calido * 0.6} color="#ffe2cc" />
    <spotLight position={[0.2, 3.2, 1.2]} angle={0.5} penumbra={0.8} intensity={piel * 4 + calido * 1.5} distance={6} color="#fff0e0" />
  </>
);

/** Cuerpo caminando en el sitio sobre la cinta (balanceo suave). */
const Caminante: React.FC<React.ComponentProps<typeof CuerpoHombre> & {vel?: number}> = ({vel = 1, ...o}) => <CuerpoHombre {...o} p={[0, balanceo(o.t, vel), 0]} />;

/** Recorrido de la arteria de cada pierna (de la aorta al pie), para la sangre que baja. */
const curvaPierna = (s: number) =>
  new THREE.CatmullRomCurve3(
    (
      [
        [0, 0.95, -0.03],
        [s * 0.06, 0.9, 0.0],
        [s * 0.095, 0.75, 0.02],
        [s * 0.1, 0.5, 0.01],
        [s * 0.11, 0.2, -0.005],
        [s * 0.115, 0.06, 0.02],
      ] as V3[]
    ).map((p) => new THREE.Vector3(...p)),
  );

/** Tiempo acelerado a partir de `a`: el ritmo pasa de 1 a `k` en `rampa` segundos. */
const acelera = (t: number, a: number, k: number, rampa = 2) => {
  const x = Math.max(0, t - a);
  const r = Math.min(x, rampa);
  return t + (k - 1) * ((r * r) / (2 * rampa) + Math.max(0, x - rampa));
};

/* =================================================================== INTRODUCCIÓN */

/** Empieza en los pies que caminan; sube por el cuerpo, que se vuelve holograma. */
export const TomaIntro: React.FC<PropsToma & {marcas: {paso: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.55, 0.22, 0.95], mira: [0.0, 0.1, 0.05], fov: 32},
    {t: 2.6, pos: [0.85, 0.85, 2.4], mira: [0.0, 0.85, 0], fov: 34},
    {t: d, pos: [0.55, 1.05, 3.1], mira: [0, 0.98, 0], fov: 34},
  ]);
  const piel = 1 - entre(t, 3.0, 5.8);
  const holo = entre(t, 3.2, 6) * 0.85;
  const paso = entre(t, marcas.paso - 0.3, marcas.paso + 0.6);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={t < 2.5 ? 0.35 : 0.7} niebla={0.12} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} />
      <Caminante t={t} piel={piel} holo={holo} esqueleto={entre(t, 3.4, 6)} vasos={entre(t, 3.6, 6.2)} organos={entre(t, 3.2, 5.6)} luzCorazon={paso * 0.4} musculos={paso * 0.35} giro={0.25 - t * 0.012} />
      <Cinta t={t} />
      <Particulas t={t} n={900} centro={[0, 1.0, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#c8fff0" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#6affd0" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 10 MINUTOS */

/** El corazón acelera y bombea más sangre: glóbulos que salen disparados con cada latido. */
export const TomaCorazon: React.FC<PropsToma & {marcas: {rapido: number; sangre: number}}> = ({t, d, marcas}) => {
  const tt = acelera(t, marcas.rapido - 0.3, 1.55, 1.6);
  const lat = latido(tt, 0);
  const bombea = entre(t, marcas.sangre - 0.4, marcas.sangre + 0.6);
  const pos = orbita([0, 0.05, 0], 5.2 - (t / d) * 0.9, 0.5 - (t / d) * 0.7, 0.25);
  const mats = useMemo(() => ({rojo: new THREE.MeshPhysicalMaterial({color: '#c0141e', roughness: 0.35, clearcoat: 0.8, sheen: 0.6, sheenColor: new THREE.Color('#ff6a5a'), emissive: '#3a0004'})}), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.6} niebla={0.2} post={{bloom: 1.0 + lat * 0.35, bokeh: 3}}>
      <Cam pos={suma(pos, suma(mano(t, 3), [0, lat * 0.006, 0]))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.15} color="#ff8a7a" />
      <directionalLight position={[2, 2, 2]} intensity={1.3} color="#ffe0d0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.8} color="#ff3a4a" />
      <directionalLight position={[-2, -1, 2]} intensity={0.7} color={C_PASO} />
      <pointLight position={[0, 0.2, 0.7]} intensity={0.6 + lat * 1.6} distance={2} color="#ff4a3a" />
      <Corazon t={tt} s={1.15} brillo={1.3} desfase={0} />
      {/* glóbulos rojos que salen por la aorta y se reparten: más y más rápidos al bombear */}
      <Enjambre
        geo={geoGlobuloRojo()}
        mat={mats.rojo}
        n={120}
        f={(i, o) => {
          const v = 0.22 + bombea * 0.3;
          const f = (tt * v + rnd(i)) % 1;
          const a = rnd(i + 1) * Math.PI * 2;
          const sube = new THREE.Vector3(0.05, 0.75, -0.05);
          const dir = new THREE.Vector3(Math.cos(a), (rnd(i + 2) - 0.3) * 0.8, Math.sin(a)).normalize();
          const p = sube.clone().multiplyScalar(Math.min(f, 0.25) * 4).add(dir.multiplyScalar(Math.max(0, f - 0.25) * 2.6));
          o.position.copy(p);
          o.rotation.set(t * (0.6 + rnd(i + 4)) + i, t * 0.4 + i, 0);
          o.scale.setScalar(0.06 * Math.sin(f * Math.PI) * (rnd(i + 5) < 0.45 + bombea * 0.55 ? 1 : 0));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#ffb0a0" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#ff6a5a" int={0.04} />
    </LienzoCola>
  );
};

/** Los músculos de las piernas se encienden y toman el azúcar que baja por la sangre. */
export const TomaPiernas: React.FC<PropsToma & {marcas: {piernas: number; azucar: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.9, 1.05, 2.4], mira: [0, 0.85, 0], fov: 34},
    {t: d, pos: [0.65, 0.55, 1.35], mira: [0, 0.5, 0], fov: 34},
  ]);
  const musc = entre(t, marcas.piernas - 0.4, marcas.piernas + 0.8);
  const azucar = entre(t, marcas.azucar - 0.6, marcas.azucar + 0.4);
  const curvas = useMemo(() => [curvaPierna(1), curvaPierna(-1)], []);
  const mats = useMemo(() => ({glu: brillo(C_GLUCOSA, 2.4), chispa: brillo('#e8ffff', 3.5)}), []);
  const pulso = 0.6 + 0.4 * Math.abs(Math.sin(t * PASOS_S * Math.PI));
  const b = balanceo(t);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.6} niebla={0.12} post={{bokeh: 2, bloom: 1}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo />
      <Caminante t={t} piel={0} holo={0.65} esqueleto={0.3} vasos={0.9} musculos={0.15 + musc * 0.4} organos={0.8} />
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <pointLight position={[s * 0.16, 0.7 + b, 0.25]} intensity={musc * pulso * 0.55} distance={0.6} color="#ff6a3a" />
          <pointLight position={[s * 0.15, 0.32 + b, 0.2]} intensity={musc * pulso * 0.4} distance={0.5} color="#ff6a3a" />
        </group>
      ))}
      {/* azúcar que baja por las arterias de las piernas y entra en el músculo */}
      <Enjambre
        geo={geoGlucosa()}
        mat={mats.glu}
        n={70}
        f={(i, o) => {
          const cv = curvas[i % 2];
          const f = (t * 0.28 + rnd(i)) % 1;
          const p = cv.getPointAt(Math.min(0.98, 0.05 + f * 0.85));
          const sale = Math.max(0, f - 0.55) / 0.45;
          const lado = i % 2 ? 1 : -1;
          o.position.set(p.x + lado * sale * 0.05 * (rnd(i + 1) - 0.2), p.y + b, p.z + sale * 0.04 * (rnd(i + 2) - 0.5));
          o.rotation.set(t + i, t * 0.7, 0);
          o.scale.setScalar(0.012 * (1 - sale * 0.9) * azucar);
        }}
      />
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 8, 6), [])}
        mat={mats.chispa}
        n={50}
        f={(i, o) => {
          const lado = i % 2 ? 1 : -1;
          const f = (t * 0.6 + rnd(i)) % 1;
          o.position.set(lado * (0.1 + (rnd(i + 1) - 0.5) * 0.08), 0.25 + rnd(i + 2) * 0.55 + b, 0.03 + (rnd(i + 3) - 0.5) * 0.08);
          o.scale.setScalar(0.004 * Math.sin(f * Math.PI) * azucar * musc);
        }}
      />
      <Cinta t={t} />
      <Particulas t={t} n={800} centro={[0, 0.8, 0]} tam={[3, 2.4, 3]} size={0.01} op={0.45} color="#d0f8ff" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#ff8a6a" int={0.04} />
    </LienzoCola>
  );
};

/** Haz de fibras musculares: la glucosa de la sangre entra en ellas (baja el pico tras comer). */
export const TomaFibras: React.FC<PropsToma & {marcas: {glucosa: number}}> = ({t, d, marcas}) => {
  const mats = useMemo(
    () => ({
      fibra: matOrgano({color: '#8a1a22', color2: '#c8403a', motas: 2, estrias: 30, borde: '#ff7a5a', bordeInt: 0.9, rug: 0.4, barniz: 0.8}),
      vaina: matOrgano({color: '#f0d8d0', color2: '#ffffff', motas: 2, borde: '#ffe8e0', bordeInt: 0.8, opacidad: 0.16, rug: 0.3}),
      glu: brillo(C_GLUCOSA, 2.4),
    }),
    [],
  );
  const contrae = 0.5 + 0.5 * Math.sin(t * PASOS_S * Math.PI * 2);
  animarMat(mats.fibra, t, 0.25 + contrae * 0.35);
  animarMat(mats.vaina, t);
  const fibras = useMemo(() => {
    const r: [number, number][] = [[0, 0]];
    for (let i = 0; i < 6; i++) r.push([Math.cos((i / 6) * Math.PI * 2) * 1.02, Math.sin((i / 6) * Math.PI * 2) * 1.02]);
    for (let i = 0; i < 6; i++) r.push([Math.cos((i / 6) * Math.PI * 2 + 0.5) * 1.95, Math.sin((i / 6) * Math.PI * 2 + 0.5) * 1.95]);
    return r;
  }, []);
  const entra = entre(t, marcas.glucosa - 2.2, marcas.glucosa);
  const c = ruta(t, [
    {t: 0, pos: [7.2, 3.0, 8.2], mira: [0, 0, 0], fov: 38},
    {t: d, pos: [5.0, 1.8, 6.0], mira: [0, 0, -0.5], fov: 38},
  ]);
  return (
    <LienzoCola foco={9} rango={4} niebla={0.035} fondo="#0a0204" post={{aberracion: 0.002, bloom: 1}}>
      <Cam pos={suma(c.pos, mano(t, 10))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.22} color="#ff8a7a" />
      <directionalLight position={[3, 3, 3]} intensity={1.12} color="#ffe8e0" />
      <directionalLight position={[-3, 1, -3]} intensity={1.61} color="#ff4a3a" />
      <pointLight position={[0, 0, 4]} intensity={1.2} distance={9} color={C_GLUCOSA} />
      <group rotation={[Math.PI / 2, 0, 0.3]}>
        {fibras.map(([x, z], i) => (
          <mesh key={i} geometry={geoFibra()} material={mats.fibra} position={[x, 0, z]} scale={[0.9 + contrae * 0.04, 1.2 - contrae * 0.03, 0.9 + contrae * 0.04]} />
        ))}
        <mesh material={mats.vaina}>
          <cylinderGeometry args={[2.6, 2.6, 7.2, 48, 1, true]} />
        </mesh>
      </group>
      {/* glucosa que llega desde fuera y se mete en las fibras */}
      <Enjambre
        geo={geoGlucosa()}
        mat={mats.glu}
        n={120}
        f={(i, o) => {
          const f = (t * (0.18 + rnd(i) * 0.1) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          const r = 4.0 - f * (4.0 - 0.6 - rnd(i + 3) * 1.4) * (0.3 + 0.7 * entra);
          const z = (rnd(i + 4) - 0.5) * 6;
          o.position.set(Math.cos(a + 0.3) * r, Math.sin(a + 0.3) * r * 0.9, z);
          o.rotation.set(t + i, t * 0.8, 0);
          const dentro = f > 0.85 ? 1 - (f - 0.85) / 0.15 : 1;
          o.scale.setScalar(0.2 * Math.min(1, f * 6) * (entra > 0.3 ? dentro : 1));
        }}
      />
      <Particulas t={t} n={600} tam={[8, 6, 8]} size={0.03} op={0.45} color="#ffd0c8" />
    </LienzoCola>
  );
};

/* =================================================================== 30 MINUTOS */

/** El cerebro recibe más sangre (rojo) y más oxígeno (azul). */
export const TomaCerebro: React.FC<PropsToma & {marcas: {sangre: number; oxigeno: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.2 - (t / d) * 0.6, -0.6 + (t / d) * 0.7, 0.4);
  const sangre = entre(t, marcas.sangre - 0.5, marcas.sangre + 0.6);
  const ox = entre(t, marcas.oxigeno - 0.5, marcas.oxigeno + 0.6);
  const mats = useMemo(() => ({rojo: brillo(C_SANGRE, 1.8), o2: brillo(C_OXIGENO, 2.4)}), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.7} post={{bloom: 1}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.15} color="#8a6aff" />
      <directionalLight position={[2, 2, 2]} intensity={1.6} color="#f0d8ff" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#9a5aff" />
      <pointLight position={[0, 0.3, 0.9]} intensity={0.4 + sangre * 0.5 + ox * 0.6} distance={2.2} color={ox > 0.5 ? C_OXIGENO : '#ff7a8a'} />
      <Cerebro t={t} s={1.2} brillo={1 + sangre * 0.3 + ox * 0.4} chispas={12 + ox * 30} />
      {/* sangre que sube por las carótidas y se reparte por la corteza */}
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 8, 6), [])}
        mat={mats.rojo}
        n={140}
        f={(i, o) => {
          const f = (t * 0.32 + rnd(i)) % 1;
          const lado = i % 2 ? 1 : -1;
          const a = rnd(i + 1) * Math.PI - Math.PI / 2;
          const b = rnd(i + 2) * Math.PI * 2;
          const sube = new THREE.Vector3(lado * 0.12, -1.3 + Math.min(f, 0.4) * 2.5, 0.05);
          const sup = new THREE.Vector3(Math.cos(a) * Math.cos(b) * 0.62, 0.1 + Math.sin(a) * 0.45, Math.cos(a) * Math.sin(b) * 0.55);
          o.position.copy(f < 0.4 ? sube : sube.lerp(sup, Math.min(1, (f - 0.4) / 0.4)));
          o.scale.setScalar(0.014 * Math.sin(f * Math.PI) * (rnd(i + 3) < 0.35 + sangre * 0.65 ? 1 : 0));
        }}
      />
      {/* moléculas de oxígeno que llegan */}
      <Enjambre
        geo={geoO2()}
        mat={mats.o2}
        n={60}
        f={(i, o) => {
          const f = (t * 0.3 + rnd(i + 20)) % 1;
          const dir = new THREE.Vector3(rnd(i + 21) - 0.5, rnd(i + 22) - 0.35, rnd(i + 23) - 0.5).normalize();
          const r = 1.6 * (1 - f) + 0.55;
          o.position.set(dir.x * r, dir.y * r, dir.z * r);
          o.rotation.set(t + i, t * 0.6, 0);
          o.scale.setScalar(0.06 * Math.min(1, (1 - f) * 4) * ox);
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#e0c0ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#b08aff" int={0.045} />
    </LienzoCola>
  );
};

/** Neuronas: se liberan sustancias del ánimo (destellos rosas y dorados) y el estrés (rojo) se apaga. */
export const TomaAnimo: React.FC<PropsToma & {marcas: {animo: number; estres: number}}> = ({t, d, marcas}) => {
  const neuronas = useMemo(
    () =>
      [
        [0, 0, 0],
        [-1.6, 0.9, -1.2],
        [1.7, 0.6, -1.0],
        [-0.9, -1.3, -0.8],
        [1.2, -1.2, -1.6],
        [0.3, 1.6, -2.2],
      ].map((p, i) => ({p: p as V3, geo: geoNeurona(i + 3)})),
    [],
  );
  const mats = useMemo(
    () => ({
      neurona: matOrgano({color: '#5a3aa8', color2: '#8a6ae8', motas: 3, borde: '#c8aaff', bordeInt: 1.3, rug: 0.35, barniz: 0.8, emisivo: '#1a0a3a'}),
      animo: brillo(C_ANIMO, 3),
      oro: brillo('#ffd86a', 3),
      estres: brillo('#ff4a3a', 2.4),
    }),
    [],
  );
  const animo = entre(t, marcas.animo - 0.5, marcas.animo + 0.8);
  const calma = entre(t, marcas.estres - 0.2, marcas.estres + 1.4);
  animarMat(mats.neurona, t, 0.25 + animo * 0.35, (1 - calma) * 0.25);
  const pos = orbita([0, 0, -0.5], 3.2 - (t / d) * 0.9, -0.4 + (t / d) * 0.6, 0.3);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  const pincho = useMemo(() => new THREE.TetrahedronGeometry(1, 0), []);
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1], pos[2] + 0.5)} rango={1.2} niebla={0.12} fondo="#06030c" post={{bloom: 1.2, aberracion: 0.002}}>
      <Cam pos={suma(pos, mano(t, 10 - calma * 4))} mira={[0, 0, -0.5]} fov={38} />
      <ambientLight intensity={0.2} color="#8a7aff" />
      <directionalLight position={[2, 2, 3]} intensity={0.87} color="#ffe0f0" />
      <directionalLight position={[-3, 1, -2]} intensity={1.49} color={calma > 0.5 ? '#ff7ad0' : '#ff4a4a'} />
      <pointLight position={[0, 0.5, 1.5]} intensity={animo * 1.2} distance={4} color={C_ANIMO} />
      {neuronas.map((n, i) => (
        <mesh key={i} geometry={n.geo} material={mats.neurona} position={n.p} rotation={[i, i * 2, 0]} />
      ))}
      {/* sustancias del ánimo: nubes de destellos que salen de cada neurona y llegan a la vecina */}
      {[mats.animo, mats.oro].map((m, j) => (
        <Enjambre
          key={j}
          geo={esf}
          mat={m}
          n={90}
          f={(i, o) => {
            const a = neuronas[(i + j) % neuronas.length].p;
            const b = neuronas[(i * 5 + 2 + j) % neuronas.length].p;
            const f = (t * (0.25 + rnd(i + j * 40) * 0.2) + rnd(i + 3 + j * 40)) % 1;
            const desv = (rnd(i + 7 + j * 40) - 0.5) * 0.5;
            o.position.set(a[0] + (b[0] - a[0]) * f + desv, a[1] + (b[1] - a[1]) * f + Math.sin(f * Math.PI) * 0.35, a[2] + (b[2] - a[2]) * f - desv);
            o.scale.setScalar(0.03 * Math.sin(f * Math.PI) * animo);
          }}
        />
      ))}
      {/* estrés: puntas rojas que vibran y se apagan */}
      <Enjambre
        geo={pincho}
        mat={mats.estres}
        n={50}
        f={(i, o) => {
          const n = neuronas[i % neuronas.length].p;
          const dir = new THREE.Vector3(rnd(i + 1) - 0.5, rnd(i + 2) - 0.5, rnd(i + 3) - 0.5).normalize();
          const r = 0.45 + rnd(i + 4) * 0.5 + Math.sin(t * 9 + i) * 0.03;
          o.position.set(n[0] + dir.x * r, n[1] + dir.y * r, n[2] + dir.z * r);
          o.rotation.set(t * 3 + i, t * 2, i);
          o.scale.setScalar(0.06 * Math.max(0, 1 - calma * 1.2 + rnd(i + 5) * 0.2));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, -0.5]} tam={[6, 5, 5]} size={0.025} op={0.45} color="#ffc8f0" />
    </LienzoCola>
  );
};

/** Una célula de grasa suelta ácidos grasos que viajan a las mitocondrias del músculo y se queman. */
export const TomaGrasa: React.FC<PropsToma & {marcas: {grasa: number}}> = ({t, d, marcas}) => {
  const mats = useMemo(
    () => ({
      adipo: new THREE.MeshPhysicalMaterial({color: '#ffd060', emissive: '#c88a10', emissiveIntensity: 0.55, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.8}),
      membrana: matOrgano({color: '#d86a3a', color2: '#ffa060', motas: 3, borde: '#ffb070', bordeInt: 1.2, rug: 0.3, barniz: 1, opacidad: 0.55, ondula: 0.01}),
      crestas: matOrgano({color: '#ff8a4a', color2: '#ffc080', motas: 4, borde: '#ffd0a0', bordeInt: 0.8}),
      acido: brillo(C_GRASA, 2.2),
      chispa: brillo('#fff2c0', 4),
    }),
    [],
  );
  animarMat(mats.membrana, t, 0.3);
  animarMat(mats.crestas, t, 0.3);
  const usa = entre(t, marcas.grasa - 1.0, marcas.grasa + 0.8);
  const ADIPO: V3 = [0.3, 0.45, -1.0];
  const mitos: {p: V3; r: V3}[] = [
    {p: [-0.5, -0.55, 0.1], r: [0.2, 0, 1.2]},
    {p: [0.65, -0.75, -0.5], r: [0.5, 0.3, 0.4]},
    {p: [0.0, -1.35, -1.1], r: [-0.3, 0.5, -0.8]},
  ];
  const encoge = 1 - usa * 0.18;
  const pos = orbita([0, -0.1, -0.4], 3.8 - (t / d) * 0.5, 0.4 - (t / d) * 0.6, 0.3);
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1] + 0.1, pos[2] + 0.4)} rango={1.2} niebla={0.1} fondo="#0a0502" post={{bloom: 1, aberracion: 0.002}}>
      <Cam pos={suma(pos, mano(t, 8))} mira={[0, -0.1, -0.4]} fov={38} />
      <ambientLight intensity={0.22} color="#ff9a5a" />
      <directionalLight position={[2, 2, 3]} intensity={1.0} color="#fff0e0" />
      <directionalLight position={[-3, 1, -2]} intensity={1.4} color="#ffaa3a" />
      <pointLight position={[1, 0, 1]} intensity={0.6 + usa * 0.9} distance={3} color="#ffd060" />
      <mesh geometry={geoGota()} material={mats.adipo} position={ADIPO} scale={0.65 * encoge} rotation={[0, t * 0.1, 0]} />
      {mitos.map((m, i) => (
        <group key={i} position={m.p} rotation={[m.r[0] + Math.sin(t * 0.5 + i) * 0.05, m.r[1] + t * 0.08, m.r[2]]} scale={0.6}>
          <mesh geometry={geoMitocondria()} material={mats.membrana} />
          <mesh geometry={geoCrestas()} material={mats.crestas} />
        </group>
      ))}
      {/* ácidos grasos: de la célula de grasa a las mitocondrias */}
      <Enjambre
        geo={geoAcidoGraso()}
        mat={mats.acido}
        n={60}
        f={(i, o) => {
          const m = mitos[i % mitos.length].p;
          const f = (t * (0.22 + rnd(i) * 0.1) + rnd(i + 1)) % 1;
          const ini = new THREE.Vector3(ADIPO[0] + (rnd(i + 2) - 0.5) * 0.6, ADIPO[1] + (rnd(i + 3) - 0.5) * 0.6, ADIPO[2] + (rnd(i + 4) - 0.5) * 0.6);
          const fin = new THREE.Vector3(...m);
          const p = ini.lerp(fin, f);
          p.y += Math.sin(f * Math.PI) * 0.4 * (rnd(i + 5) - 0.3);
          o.position.copy(p);
          o.rotation.set(t * 1.2 + i, t * 0.6, i);
          const vis = rnd(i + 6) < 0.3 + usa * 0.7 ? 1 : 0;
          o.scale.setScalar(0.06 * Math.min(1, f * 5, (1 - f) * 8) * vis);
        }}
      />
      {/* chispas de energía al quemarse en las mitocondrias */}
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 8, 6), [])}
        mat={mats.chispa}
        n={60}
        f={(i, o) => {
          const m = mitos[i % mitos.length].p;
          const f = (t * 0.7 + rnd(i + 9)) % 1;
          const dir = new THREE.Vector3(rnd(i + 10) - 0.5, rnd(i + 11) - 0.5, rnd(i + 12) - 0.5).normalize();
          o.position.set(m[0] + dir.x * (0.2 + f * 0.6), m[1] + dir.y * (0.2 + f * 0.6), m[2] + dir.z * (0.2 + f * 0.6));
          o.scale.setScalar(0.02 * (1 - f) * (0.3 + usa * 0.7));
        }}
      />
      <Particulas t={t} n={500} tam={[6, 5, 5]} size={0.025} op={0.45} color="#ffd8a0" />
    </LienzoCola>
  );
};

/* =================================================================== 2 SEMANAS */

/** Dentro del músculo: aparecen nuevas mitocondrias (se dividen) y producen más energía. */
export const TomaMitocondrias: React.FC<PropsToma & {marcas: {fabricar: number}}> = ({t, d, marcas}) => {
  const mats = useMemo(
    () => ({
      membrana: matOrgano({color: '#d86a3a', color2: '#ffa060', motas: 3, borde: '#ffb070', bordeInt: 1.2, rug: 0.3, barniz: 1, opacidad: 0.55, ondula: 0.01}),
      crestas: matOrgano({color: '#ff8a4a', color2: '#ffc080', motas: 4, borde: '#ffd0a0', bordeInt: 0.8}),
      energia: brillo('#ffe86a', 3),
    }),
    [],
  );
  const nuevas = entre(t, marcas.fabricar - 0.2, marcas.fabricar + 3.5);
  animarMat(mats.membrana, t, 0.2 + nuevas * 0.4);
  animarMat(mats.crestas, t, 0.2 + nuevas * 0.4);
  // 4 mitocondrias de partida; cada una "da a luz" a otra que se separa de ella
  const base: {p: V3; r: V3}[] = [
    {p: [0, 0, 0], r: [0.2, 0, 1.2]},
    {p: [-1.5, 0.8, -1.1], r: [0.5, 0.3, 0.4]},
    {p: [1.5, -0.6, -0.9], r: [-0.3, 0.5, -0.8]},
    {p: [-0.9, -1.2, -1.7], r: [0.1, 0.4, 1.6]},
  ];
  const hijas = base.map((m, i) => {
    const k = entre(nuevas, i * 0.18, i * 0.18 + 0.5);
    const dir: V3 = [Math.cos(i * 2.1) * 0.9, Math.sin(i * 1.7) * 0.7, 0.5];
    return {p: [m.p[0] + dir[0] * k, m.p[1] + dir[1] * k, m.p[2] + dir[2] * k] as V3, r: [m.r[0] + 0.6, m.r[1], m.r[2] - 0.5] as V3, s: 0.15 + 0.6 * k, k};
  });
  const todas = [...base.map((m) => ({...m, s: 0.75, k: 1})), ...hijas];
  const pos = orbita([0, -0.1, -0.5], 3.4 - (t / d) * 0.6, 0.6 - (t / d) * 0.8, 0.4);
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1] + 0.1, pos[2] + 0.5)} rango={1.4} niebla={0.1} fondo="#0a0402" post={{bloom: 1, aberracion: 0.002}}>
      <Cam pos={suma(pos, mano(t, 10))} mira={[0, -0.1, -0.5]} fov={38} />
      <ambientLight intensity={0.25} color="#ff9a5a" />
      <directionalLight position={[2, 2, 3]} intensity={0.99} color="#fff0e0" />
      <directionalLight position={[-3, 1, -2]} intensity={1.49} color="#ff7a2a" />
      <pointLight position={[0, 0, 1.5]} intensity={0.6 + nuevas * 1.0} distance={4} color="#ffe86a" />
      {todas.map((m, i) =>
        m.k > 0.01 ? (
          <group key={i} position={m.p} rotation={[m.r[0] + Math.sin(t * 0.5 + i) * 0.05, m.r[1] + t * 0.08, m.r[2]]} scale={m.s}>
            <mesh geometry={geoMitocondria()} material={mats.membrana} />
            <mesh geometry={geoCrestas()} material={mats.crestas} />
          </group>
        ) : null,
      )}
      {/* energía (ATP) que sale de cada mitocondria */}
      <Enjambre
        geo={useMemo(() => new THREE.IcosahedronGeometry(1, 1), [])}
        mat={mats.energia}
        n={140}
        f={(i, o) => {
          const m = todas[i % todas.length];
          const f = (t * 0.45 + rnd(i)) % 1;
          const dir = new THREE.Vector3(rnd(i + 1) - 0.5, rnd(i + 2) - 0.5, rnd(i + 3) - 0.3).normalize();
          o.position.set(m.p[0] + dir.x * f * 1.8, m.p[1] + dir.y * f * 1.8, m.p[2] + dir.z * f * 1.8);
          o.scale.setScalar(0.035 * Math.sin(Math.min(1, f * 1.3) * Math.PI) * m.k);
        }}
      />
      <Particulas t={t} n={500} tam={[6, 5, 5]} size={0.025} op={0.45} color="#ffc8a0" />
    </LienzoCola>
  );
};

/** Subiendo escaleras: corazón tranquilo y piernas con energía. */
export const TomaEscaleras: React.FC<PropsToma & {marcas: {cansas: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [3.1, 1.0, 0.7], mira: [0, 0.85, 0.3], fov: 36},
    {t: d, pos: [2.8, 1.1, 1.5], mira: [0, 0.9, 0.3], fov: 36},
  ]);
  const facil = entre(t, marcas.cansas - 0.6, marcas.cansas + 0.6);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.8} niebla={0.1} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo verde={facil} />
      <group>
        <CuerpoHombre t={t} piel={0} holo={0.7} esqueleto={0.3} vasos={0.9} musculos={0.45} luzCorazon={0.3 * (1 - facil)} p={[0, balanceo(t, 1.4), 0]} />
        <Escalera t={t} color={C_PASO} />
      </group>
      <pointLight position={[0, 1.3, 0.6]} intensity={facil * 0.6} distance={1.5} color={C_PASO} />
      <Particulas t={t} n={800} centro={[0, 1.0, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#c8fff0" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#6affd0" int={0.045} />
    </LienzoCola>
  );
};

/* =================================================================== 1 MES */

/** Arteria por fuera: rígida al principio; después se ensancha y se recoge con cada latido (flexible). */
export const TomaArteria: React.FC<PropsToma & {marcas: {flexibles: number; tension: number}}> = ({t, d, marcas}) => {
  const flex = entre(t, marcas.flexibles - 0.4, marcas.flexibles + 1.2);
  const lat = latido(t * 1.05, 0);
  const k = 0.82 + lat * (0.03 + flex * 0.14);
  const mats = useMemo(() => {
    const pared = matOrgano({color: '#8a1a22', color2: '#c8505a', vasos: '#ff8a7a', vasosEsc: 2.5, motas: 2, estrias: 24, borde: '#ff7a6a', bordeInt: 1.0, rug: 0.35, barniz: 1, opacidad: 0.42});
    pared.side = THREE.DoubleSide;
    pared.depthWrite = false;
    pared.opacity = 0.3;
    return {
      pared,
      rojo: new THREE.MeshPhysicalMaterial({color: '#c0141e', roughness: 0.35, clearcoat: 0.8, sheen: 0.6, sheenColor: new THREE.Color('#ff6a5a'), emissive: '#3a0004'}),
      anillo: matOrgano({color: '#c84a50', color2: '#ff8a7a', motas: 4, borde: '#ffb0a0', bordeInt: 1.2, rug: 0.4, opacidad: 0.7}),
    };
  }, []);
  animarMat(mats.pared, t, lat * 0.4 * flex, (1 - flex) * 0.4);
  animarMat(mats.anillo, t, lat * 0.8 * flex, (1 - flex) * 0.5);
  const vel = 0.9 + flex * 0.4;
  const c = ruta(t, [
    {t: 0, pos: [2.6, 1.0, 2.0], mira: [-0.3, 0, 0], fov: 38},
    {t: d, pos: [2.0, 0.7, 1.6], mira: [-0.5, 0, 0], fov: 38},
  ]);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.12} fondo="#100205" post={{bloom: 1.0, bokeh: 2.5}}>
      <Cam pos={suma(c.pos, mano(t, 4))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.2} color="#ff8a7a" />
      <directionalLight position={[2, 3, 2]} intensity={1.4} color="#ffe0d0" />
      <directionalLight position={[-3, -1, -2]} intensity={1.4} color="#ff3a5a" />
      <directionalLight position={[-2, 2, 3]} intensity={flex * 0.9} color={C_PASO} />
      <pointLight position={[0, 0, 0]} intensity={1.2} distance={2.5} color="#ff5a4a" />
      <group rotation={[0, 0, Math.PI / 2]}>
        <mesh material={mats.pared} scale={[0.5 * k, 1, 0.5 * k]}>
          <cylinderGeometry args={[1, 1, 9, 72, 1, true]} />
        </mesh>
        {[...Array(15)].map((_, i) => {
          // la onda del pulso recorre la arteria
          const ola = latido(t * 1.05 - i * 0.025, 0);
          const ki = 0.82 + ola * (0.03 + flex * 0.14);
          return (
            <mesh key={i} material={mats.anillo} position={[0, -4.2 + i * 0.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.5 * ki, 0.5 * ki, 1]}>
              <torusGeometry args={[1, 0.035, 10, 64]} />
            </mesh>
          );
        })}
      </group>
      <Enjambre
        geo={geoGlobuloRojo()}
        mat={mats.rojo}
        n={110}
        f={(i, o) => {
          const x = ((((rnd(i) * 7 + t * vel * (0.8 + rnd(i + 1) * 0.4)) % 7) + 7) % 7) - 3.5;
          const a = rnd(i + 2) * Math.PI * 2;
          const r = Math.sqrt(rnd(i + 3)) * 0.34 * k;
          o.position.set(x, Math.cos(a) * r, Math.sin(a) * r);
          o.rotation.set(t * (0.6 + rnd(i + 4)) + i, t * 0.4 + i, 0);
          o.scale.setScalar(0.2);
        }}
      />
      <Particulas t={t} n={500} centro={[0, 0, 0]} tam={[6, 3, 3]} size={0.015} op={0.45} color="#ffb0a0" />
    </LienzoCola>
  );
};

/** Cada paso: una onda sube por los huesos de las piernas, que brillan. */
export const TomaHuesos: React.FC<PropsToma & {marcas: {estimula: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.8, 0.75, 1.9], mira: [0, 0.6, 0], fov: 34},
    {t: d, pos: [0.5, 0.42, 1.25], mira: [0, 0.42, 0], fov: 34},
  ]);
  const on = entre(t, marcas.estimula - 0.5, marcas.estimula + 0.6);
  const f = (t * PASOS_S) % 1;
  const mH = useMemo(() => brillo(C_HUESO, 3), []);
  const b = balanceo(t);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.6} niebla={0.12} post={{bokeh: 2, bloom: 1.1}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo />
      <Caminante t={t} piel={0} holo={0.55} esqueleto={0.6 + on * 0.4} vasos={0.4} organos={0.7} />
      {/* pulso de luz que sube por fémur y tibia del pie que apoya */}
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 10, 8), [])}
        mat={mH}
        n={60}
        f={(i, o) => {
          const lado = Math.floor(t * PASOS_S) % 2 ? 1 : -1;
          const s = i % 2 ? lado : -lado;
          const u = rnd(i) * 0.95;
          const y = 0.09 + u * 0.8;
          const x = s * (0.11 - u * 0.02);
          const frente = Math.max(0, 1 - Math.abs(u - f) * 6);
          o.position.set(x, y + b, (rnd(i + 1) - 0.5) * 0.02);
          o.scale.setScalar(0.012 * frente * on * (s === lado ? 1 : 0.35));
        }}
      />
      {([1, -1] as const).map((s) => (
        <pointLight key={s} position={[s * 0.12, 0.3 + f * 0.5 + b, 0.15]} intensity={on * 0.4} distance={0.4} color={C_HUESO} />
      ))}
      <OndaPaso t={t} p={[(Math.floor(t * PASOS_S) % 2 ? 1 : -1) * 0.1, 0.004, 0.06]} k={on} />
      <Cinta t={t} color={C_HUESO} />
      <Particulas t={t} n={800} centro={[0, 0.7, 0]} tam={[3, 2, 3]} size={0.01} op={0.45} color="#fff4d8" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#fff0c8" int={0.045} />
    </LienzoCola>
  );
};

/** Cuerpo completo caminando: corazón (infartos) y páncreas (diabetes), sincronizados con la voz. */
export const TomaCuerpoMes: React.FC<PropsToma & {marcas: {infartos: number; diabetes: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.9, 1.15, 3.2], mira: [0, 1.0, 0], fov: 34},
    {t: marcas.infartos + 0.5, pos: [0.45, 1.3, 1.6], mira: [0.02, 1.25, 0], fov: 34},
    {t: d, pos: [0.3, 1.15, 1.25], mira: [0.01, 1.12, 0], fov: 34},
  ]);
  const corazon = entre(t, marcas.infartos - 0.3, marcas.infartos + 0.6) * (1 - entre(t, marcas.diabetes - 0.3, marcas.diabetes + 0.5) * 0.6);
  const pancreas = entre(t, marcas.diabetes - 0.3, marcas.diabetes + 0.5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo verde={1} />
      <Caminante t={t} piel={0} holo={0.7} esqueleto={0.35} vasos={1} luzCorazon={corazon * 0.7} luzPancreas={pancreas} giro={-0.1 + t * 0.02} />
      <Cinta t={t} />
      <Particulas t={t} n={800} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#c8ffe0" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#8affc0" int={0.045} />
    </LienzoCola>
  );
};

/* =================================================================== FINAL */

/** El cuerpo sigue caminando, vuelve la piel y la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.35, 1.3, 1.4], mira: [0.0, 1.15, 0], fov: 33},
    {t: d, pos: [0.9, 1.1, 3.6], mira: [0, 0.95, 0], fov: 34},
  ]);
  const piel = entre(t, 1.5, 4.5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} calido={0.5} verde={1} />
      <Caminante t={t} piel={piel} holo={(1 - piel) * 0.8} esqueleto={(1 - piel) * 0.35} vasos={1 - piel} organos={1 - piel} luzCorazon={(1 - piel) * 0.3} musculos={(1 - piel) * 0.3} giro={-0.15 + t * 0.012} />
      <Cinta t={t} />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#c8ffe0" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#8affc0" int={0.05} />
    </LienzoCola>
  );
};
