import React, {useMemo} from 'react';
import * as THREE from 'three';
import {geoFibra, geoGlucosa, geoNeurona, tuboVariable} from '../ayuno/anatomia';
import {Cam, Enjambre, entre, Haz, mano, orbita, Particulas, rnd, ruta, suma, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {brillo, LienzoCola, Suelo} from '../cola/objetos';
import {Escalera} from '../caminar/objetos';
import {Atleta, C_FUERZA, C_GLUCOSA, C_HUESO, C_MUSCULO, C_NERVIO, C_REPARA, Esterilla} from './objetos';
import {CADERA_X, MUSLO, PIERNA, Pose, poseEscalon, poseSentadilla, sentadilla, TOBILLO} from './persona';

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si haces 20 sentadillas al día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 */
export type PropsToma = {t: number; d: number};

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Tiempo "interno" de un ritmo que cambia: integra `ritmo(t)` desde 0 hasta t. */
const integrar = (t: number, ritmo: (x: number) => number) => {
  let tt = 0;
  const n = Math.max(1, Math.ceil(t * 30));
  for (let i = 0; i < n; i++) tt += ritmo(((i + 0.5) / n) * t) * (t / n);
  return tt;
};

/** Rodilla y tobillo (coordenadas del mundo) de una pierna para una pose. */
const articulaciones = (pose: Pose, s: 1 | -1) => {
  const k = s === 1 ? 0 : 1;
  const [px, py, pz] = pose.pelvis;
  const m = pose.muslo[k];
  const r = pose.rodilla[k];
  const cad: V3 = [px + s * CADERA_X, py, pz];
  const rod: V3 = [cad[0], py - MUSLO * Math.cos(m), pz + MUSLO * Math.sin(m)];
  const tob: V3 = [cad[0], rod[1] - PIERNA * Math.cos(r - m), rod[2] - PIERNA * Math.sin(r - m)];
  return {cad, rod, tob};
};

/** Luz de gimnasio virtual (fría, con un toque cálido de esfuerzo). */
const Luces: React.FC<{piel?: number; calido?: number}> = ({piel = 0, calido = 0}) => (
  <>
    <ambientLight intensity={0.08 + piel * 0.05} color="#4a6aaa" />
    <directionalLight position={[-2, 3, -3]} intensity={1.6} color="#5ab0ff" />
    <directionalLight position={[2.5, 2, -2]} intensity={1.0 + calido * 0.6} color={calido > 0.4 ? '#ff9a5a' : '#8a6aff'} />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.5 + piel * 0.9 + calido * 0.3} color="#ffe2cc" />
    <spotLight position={[0.2, 3, 1.2]} angle={0.55} penumbra={0.8} intensity={piel * 3.5} distance={6} color="#fff0e0" />
  </>
);

/** Luces naranjas que salen de los cuádriceps y glúteos al trabajar. */
const BrilloMusculos: React.FC<{pose: Pose; on: number}> = ({pose, on}) => (
  <>
    {([1, -1] as const).map((s) => {
      const {cad, rod} = articulaciones(pose, s);
      return (
        <pointLight key={s} position={[(cad[0] + rod[0]) / 2 + s * 0.05, (cad[1] + rod[1]) / 2, (cad[2] + rod[2]) / 2 + 0.15]} intensity={on * 0.5} distance={0.6} color={C_MUSCULO} />
      );
    })}
    <pointLight position={[0, pose.pelvis[1], pose.pelvis[2] - 0.25]} intensity={on * 0.4} distance={0.6} color={C_MUSCULO} />
  </>
);

/* =================================================================== INTRODUCCIÓN */

/** Una persona hace sentadillas en un estudio vacío; la cámara gira y el cuerpo se vuelve holograma. */
export const TomaIntro: React.FC<PropsToma & {marcas: {sentadillas: number; dentro: number}}> = ({t, d, marcas}) => {
  const ang = 1.05 - (t / d) * 0.75;
  const r = 3.4 - (t / d) * 0.8;
  const pos = orbita([0, 0, 0], r, ang, 1.15 - (t / d) * 0.25);
  const mira: V3 = [0, 0.78, 0];
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  const q = sentadilla(t, 2.4, 0.3);
  const pose = poseSentadilla(q);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.8} niebla={0.1} post={{bokeh: 2, bloom: 0.95}}>
      <Cam pos={suma(pos, mano(t))} mira={mira} fov={36} />
      <Luces piel={1 - x} />
      <Atleta t={t} pose={pose} piel={1 - x} holo={x * 0.65} musculos={x * 0.8} esfuerzo={q} organos={x} />
      <BrilloMusculos pose={pose} on={x * q} />
      <Esterilla />
      <Suelo color="#3a8aff" />
      <Particulas t={t} n={900} centro={[0, 1, 0]} tam={[4, 2.4, 4]} size={0.01} op={0.45} color="#d8e8ff" vel={0.04} />
      <Haz p={[0, 3, -0.6]} r={[0.3, 0, 0]} largo={3.4} ancho={1.2} color="#8ab8ff" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 1 SENTADILLA */

/** El cerebro manda la señal: baja por la médula y los nervios hasta las piernas, que se contraen. */
export const TomaSenal: React.FC<PropsToma & {marcas: {cerebro: number; senal: number; nervios: number; contraen: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.75, 1.75, 1.35], mira: [0, 1.6, 0], fov: 34},
    {t: marcas.nervios, pos: [1.35, 1.25, 1.9], mira: [0, 1.05, 0], fov: 34},
    {t: d, pos: [1.6, 0.75, 2.0], mira: [0, 0.55, 0], fov: 34},
  ]);
  const luz = entre(t, marcas.cerebro - 0.3, marcas.cerebro + 0.4);
  const nerv = entre(t, marcas.senal - 0.3, marcas.senal + 0.5);
  const con = entre(t, marcas.contraen - 0.5, marcas.contraen + 0.3);
  // una sola sentadilla lenta cuando llega la orden
  const q = t > marcas.contraen - 0.3 ? Math.sin(Math.min(1, (t - marcas.contraen + 0.3) / 3.2) * Math.PI) ** 2 : 0;
  const pose = poseSentadilla(q * 0.9);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.55} organos={1} luzCerebro={luz} nervios={nerv} velSenal={1.1} musculos={con} esfuerzo={q} huesos={0.15} />
      <BrilloMusculos pose={pose} on={con * (0.4 + q)} />
      <Esterilla />
      <Suelo color={C_NERVIO} />
      <Particulas t={t} n={800} centro={[0, 1, 0]} tam={[3, 2.4, 3]} size={0.01} op={0.45} color="#fff4d8" />
      <Haz p={[0, 3, -0.6]} r={[0.3, 0, 0]} largo={3.4} ancho={1.1} color="#ffe08a" int={0.04} />
    </LienzoCola>
  );
};

/** Cuádriceps y glúteos se encienden en cada sentadilla (vista lateral y trasera). */
export const TomaCuadriceps: React.FC<PropsToma & {marcas: {cuadriceps: number; gluteos: number; trabajo: number}}> = ({t, d, marcas}) => {
  const ang = 1.05 + (t / d) * 1.2;
  const pos = orbita([0, 0, 0], 2.9, ang, 0.85);
  const mira: V3 = [0, 0.62, 0];
  const q = sentadilla(t, 2.3, 0.6);
  const pose = poseSentadilla(q);
  const mu = entre(t, marcas.cuadriceps - 0.4, marcas.cuadriceps + 0.4);
  const tr = entre(t, marcas.trabajo - 0.4, marcas.trabajo + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.7} niebla={0.12} post={{bokeh: 2, bloom: 1.1}}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={34} />
      <Luces calido={0.5} />
      <Atleta t={t} pose={pose} holo={0.5} musculos={0.3 + mu * 0.7} esfuerzo={q * (0.6 + tr * 0.4)} huesos={0.2} />
      <BrilloMusculos pose={pose} on={mu * (0.3 + q)} />
      <Esterilla />
      <Suelo color={C_MUSCULO} />
      <Particulas t={t} n={800} centro={[0, 0.8, 0]} tam={[3, 2, 3]} size={0.01} op={0.45} color="#ffe0d0" />
      <Haz p={[0, 2.8, -0.6]} r={[0.3, 0, 0]} largo={3.2} ancho={1.1} color="#ff8a5a" int={0.045} />
    </LienzoCola>
  );
};

/* =================================================================== 20 SENTADILLAS */

/** El corazón se acelera y la sangre baja por las arterias de las piernas, cada vez más deprisa. */
export const TomaCorazon: React.FC<PropsToma & {marcas: {rapido: number; sangre: number; piernas: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [1.65, 1.45, 0.95], mira: [0, 1.15, 0], fov: 34},
    {t: marcas.sangre, pos: [2.0, 1.2, 1.25], mira: [0, 0.95, 0], fov: 34},
    {t: d, pos: [2.35, 0.9, 1.6], mira: [0, 0.6, 0], fov: 34},
  ]);
  const ritmo = (x: number) => 1 + 0.8 * entre(x, marcas.rapido - 0.5, marcas.rapido + 1.0);
  const tc = integrar(t, ritmo);
  const sg = entre(t, marcas.sangre - 0.6, marcas.sangre + 0.4);
  const pi = entre(t, marcas.piernas - 0.5, marcas.piernas + 0.5);
  const q = sentadilla(t, 1.7, 0.2);
  const pose = poseSentadilla(q);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces calido={0.3} />
      <Atleta t={t} pose={pose} holo={0.5} organos={1} tc={tc} sangre={sg} velSangre={0.5 + pi * 0.6} musculos={pi * 0.6} esfuerzo={q} />
      <pointLight position={[0.05, pose.pelvis[1] + 0.4, pose.pelvis[2] + 0.3]} intensity={0.5 + 0.4 * Math.max(0, Math.sin(tc * 7))} distance={0.6} color="#ff4a5a" />
      <BrilloMusculos pose={pose} on={pi * q} />
      <Esterilla />
      <Suelo color="#ff4a5a" />
      <Particulas t={t} n={800} centro={[0, 1, 0]} tam={[3, 2.4, 3]} size={0.01} op={0.45} color="#ffd8d8" />
      <Haz p={[0, 3, -0.6]} r={[0.3, 0, 0]} largo={3.4} ancho={1.1} color="#ff6a6a" int={0.04} />
    </LienzoCola>
  );
};

/** Mats de fibra muscular compartidos por las tomas microscópicas. */
const useFibras = () =>
  useMemo(
    () => ({
      fibra: matOrgano({color: '#8a1a22', color2: '#c8403a', motas: 2, estrias: 30, borde: '#ff7a5a', bordeInt: 0.9, rug: 0.4, barniz: 0.8}),
      vaina: matOrgano({color: '#f0d8d0', color2: '#ffffff', motas: 2, borde: '#ffe8e0', bordeInt: 0.8, opacidad: 0.14, rug: 0.3}),
    }),
    [],
  );
const POS_FIBRAS: [number, number][] = (() => {
  const r: [number, number][] = [[0, 0]];
  for (let i = 0; i < 6; i++) r.push([Math.cos((i / 6) * Math.PI * 2) * 1.02, Math.sin((i / 6) * Math.PI * 2) * 1.02]);
  for (let i = 0; i < 6; i++) r.push([Math.cos((i / 6) * Math.PI * 2 + 0.5) * 1.95, Math.sin((i / 6) * Math.PI * 2 + 0.5) * 1.95]);
  return r;
})();

/** Fibras musculares: se abren "puertas" en su superficie y la glucosa entra sin insulina. */
export const TomaGlucosa: React.FC<PropsToma & {marcas: {absorben: number; insulina: number}}> = ({t, d, marcas}) => {
  const mats = useFibras();
  const extra = useMemo(() => ({glu: brillo(C_GLUCOSA, 2.4), puerta: brillo('#5affd8', 2.6)}), []);
  const contrae = Math.pow(Math.sin(t * Math.PI / 1.7), 2);
  animarMat(mats.fibra, t, 0.25 + contrae * 0.4);
  animarMat(mats.vaina, t);
  const entra = entre(t, marcas.absorben - 1.0, marcas.absorben + 0.4);
  const puertas = entre(t, marcas.absorben - 1.4, marcas.absorben - 0.4);
  const c = ruta(t, [
    {t: 0, pos: [7.0, 3.0, 8.4], mira: [0, 0, 0], fov: 38},
    {t: d, pos: [4.6, 1.6, 5.8], mira: [0, 0, -0.5], fov: 38},
  ]);
  const toro = useMemo(() => new THREE.TorusGeometry(1, 0.35, 8, 20), []);
  return (
    <LienzoCola foco={9} rango={4} niebla={0.035} fondo="#0a0204" post={{aberracion: 0.002, bloom: 1}}>
      <Cam pos={suma(c.pos, mano(t, 10))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.22} color="#ff8a7a" />
      <directionalLight position={[3, 3, 3]} intensity={1.12} color="#ffe8e0" />
      <directionalLight position={[-3, 1, -3]} intensity={1.61} color="#ff4a3a" />
      <pointLight position={[0, 0, 4]} intensity={1.2 + entra} distance={9} color={C_GLUCOSA} />
      <group rotation={[Math.PI / 2, 0, 0.3]}>
        {POS_FIBRAS.map(([x, z], i) => (
          <mesh key={i} geometry={geoFibra()} material={mats.fibra} position={[x, 0, z]} scale={[0.9 + contrae * 0.05, 1.2 - contrae * 0.04, 0.9 + contrae * 0.05]} />
        ))}
        {/* transportadores de glucosa que suben a la superficie de las fibras de fuera */}
        <Enjambre
          geo={toro}
          mat={extra.puerta}
          n={42}
          f={(i, o) => {
            const [x, z] = POS_FIBRAS[7 + (i % 6)];
            const a = Math.atan2(z, x) + (rnd(i) - 0.5) * 1.4;
            const y = (rnd(i + 3) - 0.5) * 6.2;
            o.position.set(x + Math.cos(a) * 0.47, y, z + Math.sin(a) * 0.47);
            o.lookAt(x + Math.cos(a) * 3, y, z + Math.sin(a) * 3);
            o.scale.setScalar(0.09 * puertas * (0.8 + 0.3 * Math.sin(t * 5 + i)));
          }}
        />
        <mesh material={mats.vaina}>
          <cylinderGeometry args={[2.6, 2.6, 7.2, 48, 1, true]} />
        </mesh>
      </group>
      {/* glucosa que llega desde fuera y se mete en las fibras */}
      <Enjambre
        geo={geoGlucosa()}
        mat={extra.glu}
        n={130}
        f={(i, o) => {
          const f = (t * (0.18 + rnd(i) * 0.1) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          const r = 4.2 - f * (4.2 - 0.6 - rnd(i + 3) * 1.4) * (0.25 + 0.75 * entra);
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

/* =================================================================== 1 DÍA */

/** Grietas: anillos rojos que parpadean en algunas fibras. Con `cura` se vuelven verdes y se cierran. */
const GRIETAS: [number, number][] = [
  [1, -1.2],
  [3, 0.8],
  [7, -0.2],
  [9, 1.6],
  [11, -1.9],
  [0, 1.1],
  [5, -2.2],
];
const Grietas: React.FC<{t: number; on: number; cura: number}> = ({t, on, cura}) => {
  const mR = useMemo(() => {
    const m = brillo('#ff3a3a', 3);
    m.transparent = true;
    return m;
  }, []);
  const mV = useMemo(() => {
    const m = brillo(C_REPARA, 2.6);
    m.transparent = true;
    return m;
  }, []);
  mR.opacity = on * (1 - cura);
  mV.opacity = on * cura;
  const anillo = useMemo(() => new THREE.TorusGeometry(0.52, 0.05, 8, 40), []);
  const anillos = (mat: THREE.Material, k: number) => (
    <Enjambre
      geo={anillo}
      mat={mat}
      n={GRIETAS.length * 2}
      f={(i, o) => {
        const [fi, y] = GRIETAS[i >> 1];
        const [x, z] = POS_FIBRAS[fi];
        const parp = 0.85 + 0.15 * Math.sin(t * 9 + i);
        o.position.set(x, y + (i & 1 ? 0.07 : -0.07) * (1 - cura), z);
        o.rotation.set(Math.PI / 2, 0, 0);
        o.scale.set(1 + (i & 1) * 0.03, 1, 1 + (i & 1) * 0.03);
        o.scale.multiplyScalar(on > 0.01 ? parp * (k ? 1 : 1) : 0);
      }}
    />
  );
  return (
    <>
      {anillos(mR, 0)}
      {anillos(mV, 1)}
    </>
  );
};

/** Fibras con pequeñas roturas (agujetas). */
export const TomaRoturas: React.FC<PropsToma & {marcas: {agujetas: number; roturas: number}}> = ({t, d, marcas}) => {
  const mats = useFibras();
  animarMat(mats.fibra, t, 0.2);
  animarMat(mats.vaina, t);
  const on = entre(t, marcas.roturas - 0.6, marcas.roturas + 0.2);
  const ag = entre(t, marcas.agujetas - 0.4, marcas.agujetas + 0.6);
  const c = ruta(t, [
    {t: 0, pos: [6.0, 2.6, 7.4], mira: [0, 0, 0], fov: 38},
    {t: d, pos: [3.4, 1.2, 4.4], mira: [0.5, 0, -0.3], fov: 38},
  ]);
  const deb = useMemo(() => brillo('#ff8a6a', 2.4), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={3} niebla={0.035} fondo="#0a0204" post={{aberracion: 0.002, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 10))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.22} color="#ff8a7a" />
      <directionalLight position={[3, 3, 3]} intensity={1.1} color="#ffe8e0" />
      <directionalLight position={[-3, 1, -3]} intensity={1.6} color="#ff4a3a" />
      <pointLight position={[1, 0, 3]} intensity={0.6 + ag * 1.2 * (0.8 + 0.2 * Math.sin(t * 6))} distance={8} color="#ff3a3a" />
      <group rotation={[Math.PI / 2, 0, 0.3]}>
        {POS_FIBRAS.map(([x, z], i) => (
          <mesh key={i} geometry={geoFibra()} material={mats.fibra} position={[x, 0, z]} scale={[0.9, 1.2, 0.9]} />
        ))}
        <Grietas t={t} on={on} cura={0} />
        {/* restos diminutos que flotan junto a las roturas */}
        <Enjambre
          geo={useMemo(() => new THREE.IcosahedronGeometry(1, 0), [])}
          mat={deb}
          n={70}
          f={(i, o) => {
            const [fi, y] = GRIETAS[i % GRIETAS.length];
            const [x, z] = POS_FIBRAS[fi];
            const a = rnd(i) * Math.PI * 2;
            const r = 0.5 + rnd(i + 1) * 0.35 + Math.sin(t * 0.8 + i) * 0.05;
            o.position.set(x + Math.cos(a) * r, y + (rnd(i + 2) - 0.5) * 0.4, z + Math.sin(a) * r);
            o.rotation.set(t + i, t * 1.3, 0);
            o.scale.setScalar(0.035 * on * rnd(i + 3));
          }}
        />
        <mesh material={mats.vaina}>
          <cylinderGeometry args={[2.6, 2.6, 7.2, 48, 1, true]} />
        </mesh>
      </group>
      <Particulas t={t} n={600} tam={[8, 6, 8]} size={0.03} op={0.45} color="#ffd0c8" />
    </LienzoCola>
  );
};

/** Células reparadoras (verdes) llegan a las roturas, las cierran y las fibras salen más gruesas. */
export const TomaRepara: React.FC<PropsToma & {marcas: {acido: number; reparando: number; fuertes: number}}> = ({t, d, marcas}) => {
  const mats = useFibras();
  const cura = entre(t, marcas.reparando - 0.2, marcas.reparando + 1.6);
  const fuerte = entre(t, marcas.fuertes - 0.4, marcas.fuertes + 0.8);
  animarMat(mats.fibra, t, 0.2 + fuerte * 0.3);
  animarMat(mats.vaina, t);
  const lact = 1 - entre(t, marcas.acido + 0.2, marcas.acido + 1.2);
  const c = ruta(t, [
    {t: 0, pos: [3.6, 1.4, 4.6], mira: [0.5, 0, -0.3], fov: 38},
    {t: d, pos: [5.6, 2.4, 6.8], mira: [0, 0, 0], fov: 38},
  ]);
  const mC = useMemo(() => {
    const m = matOrgano({color: '#2a9a6a', color2: '#7affc8', motas: 4, borde: C_REPARA, bordeInt: 1.2, rug: 0.4});
    return m;
  }, []);
  animarMat(mC, t, 0.4);
  const mL = useMemo(() => {
    const m = brillo('#ffd84a', 1.8);
    m.transparent = true;
    return m;
  }, []);
  mL.opacity = lact * 0.9;
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 3), []);
  const g = 1 + fuerte * 0.12;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={3} niebla={0.035} fondo="#04090a" post={{aberracion: 0.002, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 10))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.22} color="#ff8a7a" />
      <directionalLight position={[3, 3, 3]} intensity={1.1} color="#ffe8e0" />
      <directionalLight position={[-3, 1, -3]} intensity={1.4} color={cura > 0.5 ? '#3affa0' : '#ff4a3a'} />
      <pointLight position={[1, 0, 3]} intensity={0.5 + cura * 1.2} distance={8} color={C_REPARA} />
      <group rotation={[Math.PI / 2, 0, 0.3]}>
        {POS_FIBRAS.map(([x, z], i) => (
          <mesh key={i} geometry={geoFibra()} material={mats.fibra} position={[x * g, 0, z * g]} scale={[0.9 * g, 1.2, 0.9 * g]} />
        ))}
        <group scale={[g, 1, g]}>
          <Grietas t={t} on={1 - fuerte} cura={cura} />
        </group>
        {/* células reparadoras que nadan hacia cada rotura */}
        <Enjambre
          geo={esf}
          mat={mC}
          n={GRIETAS.length * 2}
          f={(i, o) => {
            const [fi, y] = GRIETAS[i % GRIETAS.length];
            const [x, z] = POS_FIBRAS[fi];
            const a = Math.atan2(z, x) + (i >= GRIETAS.length ? 0.6 : -0.6);
            const lejos = 1 - entre(t, marcas.reparando - 1.2 + rnd(i) * 0.6, marcas.reparando + 0.4 + rnd(i) * 0.6);
            const r = 0.55 + lejos * 2.2;
            o.position.set((x + Math.cos(a) * r) * g, y + Math.sin(t * 2 + i) * 0.05, (z + Math.sin(a) * r) * g);
            o.scale.set(0.16, 0.11, 0.13);
            o.scale.multiplyScalar(1 - fuerte * 0.8);
          }}
        />
        <mesh material={mats.vaina} scale={[g, 1, g]}>
          <cylinderGeometry args={[2.6, 2.6, 7.2, 48, 1, true]} />
        </mesh>
      </group>
      {/* "ácido láctico": moléculas amarillas que se van (no es la causa de las agujetas) */}
      <Enjambre
        geo={geoGlucosa()}
        mat={mL}
        n={40}
        f={(i, o) => {
          const a = rnd(i) * Math.PI * 2;
          const r = 3 + rnd(i + 1) * 1.5 + (1 - lact) * 3;
          o.position.set(Math.cos(a) * r, (rnd(i + 2) - 0.5) * 3, Math.sin(a) * r * 0.6);
          o.rotation.set(t + i, t, 0);
          o.scale.setScalar(0.16 * lact);
        }}
      />
      <Particulas t={t} n={600} tam={[8, 6, 8]} size={0.03} op={0.45} color="#d0ffe8" />
    </LienzoCola>
  );
};

/* =================================================================== 1 SEMANA */

/** Las sentadillas salen fluidas: piel con un toque de holograma y luz cálida. */
export const TomaFacil: React.FC<PropsToma & {marcas: {menos: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [-1.7, 1.1, 2.9], mira: [0, 0.72, 0], fov: 34},
    {t: d, pos: [-1.1, 1.0, 2.5], mira: [0, 0.7, 0], fov: 34},
  ]);
  const q = sentadilla(t, 2.1, 0.4);
  const pose = poseSentadilla(q);
  const fa = entre(t, marcas.menos - 0.5, marcas.menos + 0.5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.1} post={{bokeh: 2, bloom: 0.95}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <Luces piel={1} calido={0.6} />
      <Atleta t={t} pose={pose} piel={1} holo={0} />
      <Esterilla color="#3a2a4a" />
      <Suelo color={fa > 0.5 ? C_REPARA : '#ffb070'} />
      <Particulas t={t} n={900} centro={[0, 1, 0]} tam={[4, 2.4, 4]} size={0.01} op={0.45} color="#fff0d8" vel={0.04} />
      <Haz p={[-1.2, 3, 0.3]} r={[0.2, 0, 0.4]} largo={3.4} ancho={1.2} color="#ffc070" int={0.06} />
    </LienzoCola>
  );
};

/** Neurona motora: al principio enciende pocas fibras y a destiempo; después muchas y a la vez. */
export const TomaNeuronas: React.FC<PropsToma & {marcas: {aprende: number; fibras: number; coordinacion: number}}> = ({t, d, marcas}) => {
  const mats = useMemo(
    () => ({
      neurona: matOrgano({color: '#c8a040', color2: '#ffe08a', motas: 4, borde: C_NERVIO, bordeInt: 1.2, rug: 0.4}),
      axon: brillo(C_NERVIO, 0.6),
      fibra: matOrgano({color: '#7a1a22', color2: '#b8383a', motas: 2, estrias: 30, borde: '#ff7a5a', bordeInt: 0.7, rug: 0.4, barniz: 0.8}),
      on: (() => {
        const m = brillo(C_MUSCULO, 1.1);
        m.transparent = true;
        return m;
      })(),
      senal: brillo('#fff6d0', 4),
    }),
    [],
  );
  animarMat(mats.neurona, t, 0.4 + entre(t, marcas.aprende - 0.4, marcas.aprende + 0.4) * 0.6);
  animarMat(mats.fibra, t, 0.2);
  const geoN = useMemo(() => geoNeurona(3), []);
  const N = 9;
  // fibras en fila, horizontales; la neurona arriba con un axón que se ramifica hacia cada una
  const fibraY = (i: number) => -1.2 + (i - (N - 1) / 2) * 0.0;
  const fibraZ = (i: number) => (i - (N - 1) / 2) * 0.55;
  const ramas = useMemo(
    () =>
      [...Array(N)].map((_, i) => {
        const pts: [number, number, number][] = [
          [0, 1.2, 0],
          [0, 0.4, fibraZ(i) * 0.4],
          [0.2 * Math.sin(i), -0.5, fibraZ(i) * 0.9],
          [0.4 * Math.sin(i * 2), fibraY(i) + 0.32, fibraZ(i)],
        ];
        return {geo: tuboVariable(pts, (u) => 0.022 * (1 - u * 0.5), 40, 6).geo, curva: new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))};
      }),
    [],
  );
  const coord = entre(t, marcas.coordinacion - 0.6, marcas.coordinacion + 0.4);
  const mas = entre(t, marcas.fibras - 0.6, marcas.fibras + 0.4);
  // antes: unas pocas fibras al azar y desfasadas; después: casi todas a la vez
  const activa = (i: number) => {
    const elegida = rnd(i * 7) < 0.35 + mas * 0.6;
    const desf = rnd(i * 3) * (1 - coord);
    const f = (((t * 0.9 + desf) % 1) + 1) % 1;
    return elegida ? Math.exp(-(((f - 0.55) / 0.12) ** 2)) : 0;
  };
  const c = ruta(t, [
    {t: 0, pos: [4.3, 1.9, 4.4], mira: [0, 0.1, 0], fov: 38},
    {t: d, pos: [5.2, 0.9, 3.2], mira: [0, -0.2, 0], fov: 38},
  ]);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={2} niebla={0.05} fondo="#070407" post={{bokeh: 1.2, bloom: 1.1}}>
      <Cam pos={suma(c.pos, mano(t, 6))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.2} color="#ffd8a0" />
      <directionalLight position={[3, 3, 3]} intensity={1.1} color="#fff0e0" />
      <directionalLight position={[-3, 1, -3]} intensity={1.4} color="#ff7a4a" />
      <pointLight position={[0, 1.4, 0.6]} intensity={1.2} distance={3} color={C_NERVIO} />
      <mesh geometry={geoN} material={mats.neurona} position={[0, 1.35, 0]} scale={0.9} />
      {ramas.map((r, i) => (
        <mesh key={i} geometry={r.geo} material={mats.axon} />
      ))}
      {/* señales por cada rama, que llegan justo cuando la fibra se enciende */}
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 8, 6), [])}
        mat={mats.senal}
        n={N}
        f={(i, o) => {
          const elegida = rnd(i * 7) < 0.35 + mas * 0.6;
          const desf = rnd(i * 3) * (1 - coord);
          const f = (((t * 0.9 + desf) % 1) + 1) % 1;
          o.position.copy(ramas[i].curva.getPointAt(Math.min(1, f / 0.55)));
          o.scale.setScalar(elegida && f < 0.55 ? 0.05 : 0);
        }}
      />
      {[...Array(N)].map((_, i) => {
        const a = activa(i);
        return (
          <group key={i} position={[0, fibraY(i), fibraZ(i)]} rotation={[0, 0, Math.PI / 2]}>
            <mesh geometry={geoFibra()} material={mats.fibra} scale={[0.42, 0.75 - a * 0.04, 0.42]} />
            <mesh geometry={geoFibra()} material={mats.on} scale={[0.44 + a * 0.02, 0.751, 0.44 + a * 0.02]} visible={a > 0.02} />
          </group>
        );
      })}
      <ActivaMats mat={mats.on} t={t} />
      <Particulas t={t} n={600} tam={[8, 6, 8]} size={0.025} op={0.4} color="#ffe8c8" />
    </LienzoCola>
  );
};
/** La capa encendida de las fibras se ve semitransparente. */
const ActivaMats: React.FC<{mat: THREE.MeshStandardMaterial; t: number}> = ({mat}) => {
  mat.opacity = 0.55;
  return null;
};

/* =================================================================== 1 MES */

/** Subir escaleras: piernas fuertes que empujan sin esfuerzo. */
export const TomaEscaleras: React.FC<PropsToma & {marcas: {fuerza: number; escaleras: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [2.7, 1.25, 1.3], mira: [0, 0.78, 0], fov: 34},
    {t: d, pos: [2.5, 1.05, 2.3], mira: [0, 0.7, 0.1], fov: 34},
  ]);
  const fu = entre(t, marcas.fuerza - 0.5, marcas.fuerza + 0.5);
  const es = entre(t, marcas.escaleras - 0.8, marcas.escaleras);
  const fase = t * 3.1;
  const pose = poseEscalon(fase);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.1} post={{bokeh: 2, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces calido={0.4} />
      <Atleta t={t} pose={pose} holo={0.55} musculos={0.4 + fu * 0.6} esfuerzo={0.3 + fu * 0.4} huesos={0.15} p={[0, 0.07, 0.02]} />
      <BrilloMusculos pose={pose} on={fu * 0.7} />
      <group position={[0, 0.07 + 0.12, 0.1]} scale={[1, 1, 1]}>
        <Escalera t={t * (0.6 + es * 0.4) * 0.55} color={C_FUERZA} />
      </group>
      <Particulas t={t} n={800} centro={[0, 1, 0]} tam={[3, 2.4, 3]} size={0.01} op={0.45} color="#fff0d0" />
      <Haz p={[0, 3, -0.6]} r={[0.3, 0, 0]} largo={3.4} ancho={1.1} color="#ffc06a" int={0.045} />
    </LienzoCola>
  );
};

/** El estudio: primero se enciende el nervio (fuerza "nerviosa"); después la fibra engorda. */
export const TomaEstudio: React.FC<PropsToma & {marcas: {estudio: number; nervioso: number; crecer: number}}> = ({t, d, marcas}) => {
  const mats = useMemo(
    () => ({
      fibra: matOrgano({color: '#8a1a22', color2: '#c8403a', motas: 2, estrias: 30, borde: '#ff7a5a', bordeInt: 0.9, rug: 0.4, barniz: 0.8}),
      nervio: brillo(C_NERVIO, 0.8),
      senal: brillo('#fff6d0', 4),
    }),
    [],
  );
  const nv = entre(t, marcas.nervioso - 0.6, marcas.nervioso + 0.4);
  const cr = entre(t, marcas.crecer - 0.6, marcas.crecer + 1.2);
  animarMat(mats.fibra, t, 0.2 + nv * 0.4);
  const ruta1 = useMemo(() => {
    const pts: [number, number, number][] = [
      [-3.2, 1.4, 0.4],
      [-1.6, 1.2, 0.5],
      [0, 0.95, 0.6],
      [1.6, 0.85, 0.55],
      [3.2, 0.9, 0.4],
    ];
    return {geo: tuboVariable(pts, () => 0.035, 80, 8).geo, curva: new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))};
  }, []);
  const c = ruta(t, [
    {t: 0, pos: [0.6, 1.2, 7.2], mira: [0, 0.2, 0], fov: 38},
    {t: d, pos: [2.3, 0.9, 5.8], mira: [0, 0.1, 0], fov: 38},
  ]);
  const g = 1 + cr * 0.22;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={2.5} niebla={0.04} fondo="#08040a" post={{bokeh: 1.2, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 6))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.22} color="#ffb8a0" />
      <directionalLight position={[3, 3, 3]} intensity={1.1} color="#fff0e0" />
      <directionalLight position={[-3, 1, -3]} intensity={1.4} color="#ff6a4a" />
      <pointLight position={[0, 1.4, 1.2]} intensity={0.3 + nv * 1.2} distance={4} color={C_NERVIO} />
      <pointLight position={[0, -0.6, 1.6]} intensity={0.3 + cr * 1.2} distance={4} color={C_MUSCULO} />
      <mesh geometry={ruta1.geo} material={mats.nervio} />
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 8, 6), [])}
        mat={mats.senal}
        n={14}
        f={(i, o) => {
          const f = (t * (0.4 + nv * 0.5) + i / 14) % 1;
          o.position.copy(ruta1.curva.getPointAt(f));
          o.scale.setScalar(0.07 * (0.3 + nv * 0.9));
        }}
      />
      {[-1, 0, 1].map((k) => (
        <mesh key={k} geometry={geoFibra()} material={mats.fibra} position={[0, -0.45 + k * 0.62 * g * 0.5, -k * 0.5]} rotation={[0, 0, Math.PI / 2]} scale={[0.55 * g, 1.1, 0.55 * g]} />
      ))}
      <Particulas t={t} n={600} tam={[8, 6, 8]} size={0.025} op={0.4} color="#ffe8c8" />
    </LienzoCola>
  );
};

/** Huesos que reciben la carga (ondas que suben por fémur y tibia) y rodillas sujetas por el muslo. */
export const TomaHuesos: React.FC<PropsToma & {marcas: {huesos: number; muslos: number; rodillas: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [1.5, 1.05, 2.3], mira: [0, 0.66, 0], fov: 34},
    {t: d, pos: [1.15, 0.7, 1.9], mira: [0, 0.5, 0.1], fov: 34},
  ]);
  const hu = entre(t, marcas.huesos - 0.6, marcas.huesos + 0.4);
  const mu = entre(t, marcas.muslos - 0.4, marcas.muslos + 0.4);
  const ro = entre(t, marcas.rodillas - 0.5, marcas.rodillas + 0.3);
  const per = 2.3;
  const q = sentadilla(t, per, 0.5);
  const pose = poseSentadilla(q);
  const mH = useMemo(() => brillo(C_HUESO, 3), []);
  const mR = useMemo(() => {
    const m = brillo('#7affd8', 2);
    m.transparent = true;
    return m;
  }, []);
  mR.opacity = ro * 0.9;
  // onda de carga: sale del suelo al subir y recorre tibia y fémur
  const f = ((((t + 0.5) / per) % 1) + 1) % 1;
  const lados = ([1, -1] as const).map((s) => articulaciones(pose, s));
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.6} niebla={0.12} post={{bokeh: 2, bloom: 1.1}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.45} huesos={0.55 + hu * 0.45} musculos={mu * 0.8} esfuerzo={q * mu} />
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 10, 8), [])}
        mat={mH}
        n={80}
        f={(i, o) => {
          const {cad, rod, tob} = lados[i % 2];
          const u = rnd(i) * 0.98;
          const p = u < 0.5 ? new THREE.Vector3(...tob).lerp(new THREE.Vector3(...rod), u / 0.5) : new THREE.Vector3(...rod).lerp(new THREE.Vector3(...cad), (u - 0.5) / 0.5);
          const frente = Math.max(0, 1 - Math.abs(u - f * 1.2) * 6);
          o.position.copy(p);
          o.scale.setScalar(0.012 * frente * hu);
        }}
      />
      {/* anillo que sujeta cada rodilla */}
      {lados.map(({rod}, i) => (
        <group key={i} position={[rod[0], rod[1], rod[2]]}>
          <mesh material={mR} rotation={[Math.PI / 2, 0, 0]} scale={1 + 0.06 * Math.sin(t * 5)}>
            <torusGeometry args={[0.075, 0.006, 8, 40]} />
          </mesh>
          <pointLight intensity={ro * 0.35} distance={0.35} color="#7affd8" />
        </group>
      ))}
      <Esterilla />
      <Suelo color={C_HUESO} />
      <Particulas t={t} n={800} centro={[0, 0.7, 0]} tam={[3, 2, 3]} size={0.01} op={0.45} color="#fff4d8" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#fff0c8" int={0.045} />
    </LienzoCola>
  );
};

/* =================================================================== FINAL */

/** Sentadillas lentas y con buena técnica; la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma> = ({t, d}) => {
  const ang = 0.9 - (t / d) * 0.5;
  const r = 2.8 + (t / d) * 1.0;
  const pos = orbita([0, 0, 0], r, ang, 0.95 + (t / d) * 0.25);
  const mira: V3 = [0, 0.75, 0];
  const q = sentadilla(t, 3.0, 0.4) * (1 - entre(t, d - 4, d - 2));
  const pose = poseSentadilla(q);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.8} niebla={0.1} post={{bokeh: 2, bloom: 0.95}}>
      <Cam pos={suma(pos, mano(t))} mira={mira} fov={36} />
      <Luces piel={1} calido={0.3} />
      <Atleta t={t} pose={pose} piel={1} holo={0} />
      <Esterilla />
      <Suelo color="#5affb0" />
      <Particulas t={t} n={900} centro={[0, 1, 0]} tam={[4, 2.4, 4]} size={0.01} op={0.45} color="#e0fff0" vel={0.04} />
      <Haz p={[0, 3, -0.6]} r={[0.3, 0, 0]} largo={3.4} ancho={1.2} color="#8affc8" int={0.05} />
    </LienzoCola>
  );
};

void TOBILLO;
