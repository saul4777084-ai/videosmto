import React, {useMemo} from 'react';
import * as THREE from 'three';
import {tuboVariable} from '../ayuno/anatomia';
import {Cam, Enjambre, entre, Haz, Higado, Intestinos, mano, orbita, Particulas, rnd, Rinones, ruta, suma, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {geoReceptor} from '../cola/hombre';
import {brillo, LienzoCola, Suelo} from '../cola/objetos';
import {PielCorte} from '../frio/objetos';
import {CerebroMovil, PINEAL} from '../movil/objetos';
import {geoBoton, geoDopamina, geoMelatonina, geoMembrana, geoVesicula} from '../movil/persona';
import {Atleta} from '../sentadillas/objetos';
import {CADERA, Pose, TRONCO} from '../sentadillas/persona';
import {articulaciones, enTronco, poseAB} from '../sentado/pose';
import {C_CALCIO, C_MELATONINA, C_NOCHE, C_QUEMA, C_RELOJ, C_SEROTONINA, C_SOL, C_UVB, C_VITD, Sol} from './objetos';

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si tomas el sol 15 minutos al día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 */
export type PropsToma = {t: number; d: number};

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** y local del tronco para una altura de pie (como en persona.ts). */
const u = (y: number) => y - CADERA;

/** De pie, relajado (los brazos cuelgan; respira un poco). */
const dePie = (t: number): Pose => poseAB(0, 0, 0.02 + 0.01 * Math.sin(t * 1.3), 1.4 + 0.02 * Math.sin(t * 1.3));
const SOL_P: V3 = [-2.6, 4.2, 5.5];

/** Luz de exterior soleado. */
const LucesSol: React.FC<{piel?: number; sol?: number}> = ({piel = 0, sol = 1}) => (
  <>
    <ambientLight intensity={0.1 + piel * 0.08} color="#6a7aaa" />
    <hemisphereLight args={['#ffe0b0', '#2a3a6a', 0.25 + sol * 0.25]} />
    <directionalLight position={[2.5, 2, -2]} intensity={1.0} color="#8a6aff" />
    <directionalLight position={[-2, 3, -3]} intensity={0.9} color="#5ab0ff" />
    <spotLight position={[-1, 3.5, 2]} angle={0.6} penumbra={0.8} intensity={piel * 2.5 * sol} distance={7} color="#fff0d0" />
  </>
);

/** Partículas que recorren una curva en bucle. */
const Flujo: React.FC<{curva: THREE.Curve<THREE.Vector3>; mat: THREE.Material; n: number; t: number; vel: number; tam: number; on: number; geo?: THREE.BufferGeometry}> = ({curva, mat, n, t, vel, tam, on, geo}) => {
  const g = useMemo(() => geo ?? new THREE.SphereGeometry(1, 8, 6), [geo]);
  return (
    <Enjambre
      geo={g}
      mat={mat}
      n={n}
      f={(i, o) => {
        const f = (((t * vel + i / n) % 1) + 1) % 1;
        o.position.copy(curva.getPointAt(f));
        o.rotation.set(t + i, t * 0.7, 0);
        o.scale.setScalar(tam * on * Math.sin(f * Math.PI) ** 0.5 * (0.7 + rnd(i) * 0.6));
      }}
    />
  );
};

const curvaDe = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
const matBrillo = (c: string, i = 2.2) => {
  const m = brillo(c, i);
  m.transparent = true;
  m.depthWrite = false;
  return m;
};

/* =================================================================== INTRODUCCIÓN */

/** Una persona al sol; la cámara gira y el cuerpo se vuelve holograma. */
export const TomaIntro: React.FC<PropsToma & {marcas: {sol: number; dentro: number}}> = ({t, d, marcas}) => {
  const ang = 0.55 - (t / d) * 0.5;
  const r = 3.4 - (t / d) * 0.8;
  const pos = orbita([0, 0, 0], r, ang, 1.2 - (t / d) * 0.2);
  const mira: V3 = [0, 0.95, 0];
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  const so = entre(t, marcas.sol - 0.6, marcas.sol + 0.6);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.8} niebla={0.06} fondo="#060a18" post={{bokeh: 2, bloom: 1.0}}>
      <Cam pos={suma(pos, mano(t))} mira={mira} fov={36} />
      <LucesSol piel={1 - x} sol={0.5 + so * 0.5} />
      <Sol p={SOL_P} r={0.7} int={0.5 + so * 0.6} />
      <Atleta t={t} pose={dePie(t)} piel={1 - x} holo={x * 0.65} organos={x} />
      <Suelo color={C_SOL} />
      <Particulas t={t} n={900} centro={[0, 1, 0]} tam={[4, 2.4, 4]} size={0.012} op={0.5} color="#ffe8c0" vel={0.04} />
      <Haz p={[-1.0, 3.2, 1.6]} r={[0.45, 0, 0.35]} largo={4} ancho={1.4} color="#ffd080" int={0.07} />
    </LienzoCola>
  );
};

/* =================================================================== 5 MINUTOS */

/** La luz entra por los ojos y viaja hasta el reloj interno del cerebro, que se enciende. */
export const TomaOjo: React.FC<PropsToma & {marcas: {luz: number; ojos: number; reloj: number}}> = ({t, d, marcas}) => {
  const pose = useMemo(() => dePie(0), []);
  const lu = entre(t, marcas.luz - 0.5, marcas.luz + 0.4);
  const oj = entre(t, marcas.ojos - 0.4, marcas.ojos + 0.6);
  const re = entre(t, marcas.reloj - 0.5, marcas.reloj + 0.5);
  const {ojoL, ojoR, reloj} = useMemo(() => ({ojoL: enTronco(pose, [0.032, u(1.675), 0.09]), ojoR: enTronco(pose, [-0.032, u(1.675), 0.09]), reloj: enTronco(pose, [0, u(1.635), 0.025])}), [pose]);
  const c = ruta(t, [
    {t: 0, pos: [0.75, 1.75, 0.95], mira: [0, 1.64, 0.03], fov: 32},
    {t: d, pos: [0.45, 1.68, 0.6], mira: [0, 1.63, 0.02], fov: 32},
  ]);
  const mats = useMemo(() => ({luz: brillo('#fff0b0', 3), reloj: matBrillo(C_RELOJ, 2.6), via: matBrillo(C_RELOJ, 1.4)}), []);
  const vias = useMemo(() => [ojoL, ojoR].map((o) => curvaDe([o, lerp3(o, reloj, 0.5).map((v, i) => (i === 1 ? v - 0.01 : v)) as V3, reloj])), [ojoL, ojoR, reloj]);
  const geosVia = useMemo(() => vias.map((cv) => new THREE.TubeGeometry(cv, 30, 0.0025, 6, false)), [vias]);
  mats.via.opacity = oj * 0.8;
  mats.reloj.opacity = re * 0.85;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.3} niebla={0.1} fondo="#060a18" post={{bokeh: 2, bloom: 1.1}}>
      <Cam pos={suma(c.pos, mano(t, 0.8))} mira={c.mira} fov={c.fov} />
      <LucesSol />
      <Sol p={[1.5, 2.4, 3.5]} r={0.3} int={0.9} />
      <Atleta t={t} pose={pose} holo={0.5} organos={1} luzCerebro={re} />
      {/* rayos de luz que llegan a los ojos */}
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 8, 6), [])}
        mat={mats.luz}
        n={60}
        f={(i, o) => {
          const f = (t * (0.7 + rnd(i) * 0.3) + rnd(i + 1)) % 1;
          const dest = i % 2 ? ojoL : ojoR;
          const ini: V3 = [dest[0] + 0.5 + (rnd(i + 2) - 0.5) * 0.15, dest[1] + 0.32 + (rnd(i + 3) - 0.5) * 0.15, dest[2] + 0.9];
          o.position.set(...lerp3(ini, dest, f));
          o.scale.setScalar(0.0045 * lu * Math.sin(f * Math.PI) ** 0.4);
        }}
      />
      {geosVia.map((g, i) => (
        <mesh key={i} geometry={g} material={mats.via} visible={oj > 0.01} />
      ))}
      {vias.map((cv, i) => (
        <Flujo key={i} curva={cv} mat={mats.luz} n={8} t={t} vel={0.9} tam={0.004} on={oj} />
      ))}
      <group position={reloj}>
        <mesh material={mats.reloj} scale={0.012 + re * 0.006} visible={re > 0.01}>
          <sphereGeometry args={[1, 20, 14]} />
        </mesh>
        <mesh material={mats.reloj} rotation={[0, 0, t * 2]} scale={0.03 * re} visible={re > 0.01}>
          <torusGeometry args={[1, 0.06, 8, 40]} />
        </mesh>
        <pointLight intensity={re * 0.5} distance={0.25} color={C_RELOJ} />
      </group>
      <Particulas t={t} n={600} centro={[0, 1.65, 0]} tam={[1.2, 0.8, 1.2]} size={0.004} op={0.45} color="#fff0d0" />
    </LienzoCola>
  );
};

/** La glándula pineal deja de soltar melatonina con la luz del día. */
export const TomaMelatonina: React.FC<PropsToma & {marcas: {dia: number; melatonina: number; despejas: number}}> = ({t, d, marcas}) => {
  const di = entre(t, marcas.dia - 0.5, marcas.dia + 0.5);
  const ap = entre(t, marcas.melatonina - 0.3, marcas.melatonina + 1.2);
  const de = entre(t, marcas.despejas - 0.4, marcas.despejas + 0.6);
  const act = 1 - 0.85 * ap;
  const pos = orbita([0, 0, 0], 1.75 - (t / d) * 0.3, 1.25 - (t / d) * 0.25, 0.2);
  const mats = useMemo(() => ({mel: brillo(C_MELATONINA, 2.4), sol: brillo('#fff0b0', 3)}), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.6} niebla={0.18} fondo="#0a0a14" post={{bloom: 1.1, bokeh: 2.5}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, -0.02, 0]} fov={34} />
      <ambientLight intensity={0.16 + de * 0.15} color="#ffd8a0" />
      <directionalLight position={[2, 2, 2]} intensity={1.0 + di * 0.8} color="#fff0d0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.2} color="#ffb06a" />
      <pointLight position={[0.5, 0.3, 0.8]} intensity={di * 1.4} distance={2.5} color={C_SOL} />
      <CerebroMovil t={t} op={0.25} pineal={act} brillo={1 + de * 0.6} chispas={18 + de * 30} colorBorde="#ffc070" />
      <Enjambre
        geo={geoMelatonina()}
        mat={mats.mel}
        n={60}
        f={(i, o) => {
          const f = (t * (0.25 + rnd(i) * 0.15) + rnd(i + 1)) % 1;
          const v = new THREE.Vector3(rnd(i + 2) - 0.5, rnd(i + 3) - 0.35, rnd(i + 4) - 0.5).normalize();
          const r = 0.04 + f * 0.55;
          o.position.set(PINEAL[0] + v.x * r, PINEAL[1] + v.y * r, PINEAL[2] + v.z * r);
          o.rotation.set(t + i, t * 0.7 + i, 0);
          const vis = rnd(i + 5) < act ? 1 : 0;
          o.scale.setScalar(0.022 * vis * Math.sin(f * Math.PI));
        }}
      />
      {/* luz del sol que llega desde los ojos */}
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 8, 6), [])}
        mat={mats.sol}
        n={90}
        f={(i, o) => {
          const f = (t * (0.6 + rnd(i) * 0.4) + rnd(i + 1)) % 1;
          const p = lerp3([0.9 * (i % 2 ? 1 : -1) * 0.3, 0.05, 1.2], [PINEAL[0] + (rnd(i + 2) - 0.5) * 0.3, PINEAL[1] + (rnd(i + 3) - 0.5) * 0.25, PINEAL[2] + 0.1], f);
          o.position.set(...p);
          o.scale.setScalar(0.006 * di * Math.sin(f * Math.PI));
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.45} color="#ffe0b0" />
    </LienzoCola>
  );
};

/* =================================================================== 15 MINUTOS */

/** Rayos UVB que atraviesan la epidermis: allí se forma vitamina D, que baja a los capilares. */
export const TomaPiel: React.FC<PropsToma & {marcas: {rayos: number; piel: number; vitamina: number}}> = ({t, d, marcas}) => {
  const ra = entre(t, marcas.rayos - 0.6, marcas.rayos + 0.3);
  const vi = entre(t, marcas.vitamina - 0.6, marcas.vitamina + 0.6);
  const c = ruta(t, [
    {t: 0, pos: [1.9, 1.2, 2.2], mira: [0, -0.2, 0], fov: 36},
    {t: d, pos: [1.3, 0.55, 1.6], mira: [0, -0.25, 0], fov: 36},
  ]);
  const mats = useMemo(() => ({uv: brillo(C_UVB, 3), vitd: brillo(C_VITD, 2.6)}), []);
  const rayo = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 6), []);
  const mol = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.2} niebla={0.08} fondo="#0a0610" post={{bloom: 1.1, bokeh: 1.6}}>
      <Cam pos={suma(c.pos, mano(t, 4))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.25} color="#ffd8c8" />
      <directionalLight position={[2, 3, 2]} intensity={1.4} color="#fff0e0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.0} color={C_UVB} />
      <pointLight position={[0, 0.4, 0.3]} intensity={ra * 1.2} distance={2.5} color={C_UVB} />
      <pointLight position={[0, -0.1, 0.4]} intensity={vi * 1.2} distance={2} color={C_VITD} />
      <PielCorte t={t} vasos={0.8} />
      {/* rayos UVB que caen y se paran en la epidermis */}
      <Enjambre
        geo={rayo}
        mat={mats.uv}
        n={40}
        f={(i, o) => {
          const f = (t * (0.9 + rnd(i) * 0.4) + rnd(i + 1)) % 1;
          const x = (rnd(i + 2) - 0.5) * 2.2;
          const z = (rnd(i + 3) - 0.5) * 0.9;
          const y = 1.6 - f * 1.68;
          o.position.set(x + (1.6 - y) * 0.25, Math.max(-0.07, y), z);
          o.rotation.set(0, 0, 0.24);
          o.scale.set(0.008 * ra, 0.22 * (y > -0.07 ? 1 : 0.2), 0.008 * ra);
        }}
      />
      {/* vitamina D que se forma en la piel y baja hacia los capilares */}
      <Enjambre
        geo={mol}
        mat={mats.vitd}
        n={70}
        f={(i, o) => {
          const f = (t * (0.18 + rnd(i) * 0.1) + rnd(i + 1)) % 1;
          const x = (rnd(i + 2) - 0.5) * 2.2;
          const z = (rnd(i + 3) - 0.5) * 0.9;
          o.position.set(x, -0.05 - f * 0.22, z);
          o.rotation.set(t + i, t * 0.6, 0);
          o.scale.setScalar(0.018 * vi * Math.min(1, f * 5));
        }}
      />
      <Particulas t={t} n={500} centro={[0, 0.4, 0]} tam={[3, 2, 2]} size={0.012} op={0.4} color="#e0c8ff" />
    </LienzoCola>
  );
};

/** La vitamina D viaja al hígado y a los riñones, que la activan. */
export const TomaOrganos: React.FC<PropsToma & {marcas: {higado: number; rinones: number; activa: number}}> = ({t, d, marcas}) => {
  const pose = useMemo(() => dePie(0), []);
  const hi = entre(t, marcas.higado - 0.4, marcas.higado + 0.4);
  const ri = entre(t, marcas.rinones - 0.4, marcas.rinones + 0.4);
  const ac = entre(t, marcas.activa - 0.5, marcas.activa + 0.5);
  const {pH, pR, piel} = useMemo(() => ({pH: enTronco(pose, [-0.055, u(1.2), 0.03]), pR: enTronco(pose, [0, u(1.1), -0.05]), piel: enTronco(pose, [0.16, u(1.25), 0.06])}), [pose]);
  const c = ruta(t, [
    {t: 0, pos: [0.95, 1.4, 1.1], mira: [0, 1.15, 0], fov: 34},
    {t: d, pos: [0.75, 1.25, 0.85], mira: [0, 1.12, -0.02], fov: 34},
  ]);
  const mats = useMemo(() => ({vitd: brillo(C_VITD, 2.6), activa: brillo('#ffffff', 3.5)}), []);
  const v1 = useMemo(() => curvaDe([piel, lerp3(piel, pH, 0.5).map((v, i) => (i === 2 ? v + 0.05 : v)) as V3, pH]), [piel, pH]);
  const v2 = useMemo(() => curvaDe([pH, lerp3(pH, pR, 0.5).map((v, i) => (i === 2 ? v + 0.03 : v)) as V3, pR]), [pH, pR]);
  const v3 = useMemo(() => curvaDe([pR, [pR[0] + 0.1, pR[1] + 0.25, pR[2] + 0.05], [pR[0] + 0.05, pR[1] + 0.5, pR[2] + 0.02]]), [pR]);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.5} niebla={0.1} post={{bokeh: 2, bloom: 1.1}}>
      <Cam pos={suma(c.pos, mano(t, 1.2))} mira={c.mira} fov={c.fov} />
      <LucesSol />
      <Atleta t={t} pose={pose} holo={0.4} organos={1} />
      <Higado t={t} p={pH} s={0.09} r={[0, 0.3, 0]} borde={hi > 0.5 ? C_VITD : '#ffb050'} op={0.85} alerta={0} />
      <Rinones t={t} p={pR} s={0.075} />
      <pointLight position={pH} intensity={hi * 0.6} distance={0.3} color={C_VITD} />
      <pointLight position={pR} intensity={ri * 0.6} distance={0.3} color={C_VITD} />
      <Flujo curva={v1} mat={mats.vitd} n={14} t={t} vel={0.4} tam={0.009} on={1} />
      <Flujo curva={v2} mat={mats.vitd} n={10} t={t} vel={0.4} tam={0.009} on={hi} />
      <Flujo curva={v3} mat={mats.activa} n={12} t={t} vel={0.5} tam={0.009} on={ac} />
      <Particulas t={t} n={600} centro={[0, 1.15, 0]} tam={[1.4, 1, 1.4]} size={0.006} op={0.45} color="#fff0c0" />
    </LienzoCola>
  );
};

/* =================================================================== 1 NOCHE */

/** De noche, en la cama: la melatonina llega antes y el sueño también. */
export const TomaNoche: React.FC<PropsToma & {marcas: {reloj: number; melatonina: number; dormirte: number}}> = ({t, d, marcas}) => {
  const me = entre(t, marcas.melatonina - 0.6, marcas.melatonina + 0.6);
  const du = entre(t, marcas.dormirte - 0.5, marcas.dormirte + 1.0);
  const c = ruta(t, [
    {t: 0, pos: [1.5, 1.65, -3.1], mira: [0, 0.45, -0.75], fov: 40},
    {t: d, pos: [1.0, 1.35, -2.75], mira: [0, 0.48, -0.95], fov: 40},
  ]);
  const cama = useMemo(() => ({base: new THREE.MeshPhysicalMaterial({color: '#1c2238', roughness: 0.8, sheen: 1, sheenColor: new THREE.Color('#6a7aff')}), almohada: new THREE.MeshPhysicalMaterial({color: '#c8d0f0', roughness: 0.7, sheen: 1, sheenColor: new THREE.Color('#ffffff')})}), []);
  const mats = useMemo(() => ({mel: brillo(C_MELATONINA, 2.4), luna: brillo('#e8f0ff', 3)}), []);
  const cabeza: V3 = [0, 0.5, -1.42];
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.1} fondo="#03040c" post={{bokeh: 2, bloom: 1.0}}>
      <Cam pos={suma(c.pos, mano(t, 1.2))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.08} color="#4a5aaa" />
      <directionalLight position={[-2, 3, -2]} intensity={1.2} color={C_NOCHE} />
      <directionalLight position={[2, 2, 2]} intensity={0.4} color="#a8b8ff" />
      <mesh material={mats.luna} position={[-2.2, 3.0, -3.5]} scale={0.25}>
        <sphereGeometry args={[1, 32, 24]} />
      </mesh>
      <group position={[0, 0.42, 0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <Atleta t={t} pose={poseAB(0, 0, 0, 1.4)} holo={0.55} organos={1} luzCerebro={me * 0.5} />
      </group>
      <mesh material={cama.base} position={[0, 0.15, -0.5]}>
        <boxGeometry args={[0.9, 0.3, 2.1]} />
      </mesh>
      <mesh material={cama.almohada} position={[0, 0.34, -1.42]}>
        <boxGeometry args={[0.55, 0.08, 0.32]} />
      </mesh>
      {/* melatonina que sube desde la cabeza */}
      <Enjambre
        geo={geoMelatonina()}
        mat={mats.mel}
        n={50}
        f={(i, o) => {
          const f = (t * (0.15 + rnd(i) * 0.1) + rnd(i + 1)) % 1;
          o.position.set(cabeza[0] + (rnd(i + 2) - 0.5) * 0.5, cabeza[1] + 0.1 + f * 0.6, cabeza[2] + 0.3 + (rnd(i + 3) - 0.5) * 0.6);
          o.rotation.set(t + i, t * 0.7, 0);
          o.scale.setScalar(0.012 * me * Math.sin(f * Math.PI));
        }}
      />
      <pointLight position={[0, 0.8, -0.5]} intensity={me * 0.6 + du * 0.3} distance={1.6} color={C_MELATONINA} />
      <Particulas t={t} n={900} centro={[0, 1, -0.5]} tam={[4, 2.4, 4]} size={0.01} op={0.5} color="#c8d0ff" vel={0.015} />
    </LienzoCola>
  );
};

/* =================================================================== 1 SEMANA */

/** Serotonina que sale del cerebro por la vena del cuello (donde la midió el estudio). */
export const TomaSerotonina: React.FC<PropsToma & {marcas: {serotonina: number; sale: number; sol: number}}> = ({t, d, marcas}) => {
  const pose = useMemo(() => dePie(0), []);
  const se = entre(t, marcas.serotonina - 0.5, marcas.serotonina + 0.5);
  const sa = entre(t, marcas.sale - 0.4, marcas.sale + 0.5);
  const so = entre(t, marcas.sol - 0.6, marcas.sol + 0.6);
  const vena = useMemo(
    () =>
      [1, -1].map((s) =>
        curvaDe([enTronco(pose, [0.02 * s, u(1.66), -0.02]), enTronco(pose, [0.045 * s, u(1.58), -0.01]), enTronco(pose, [0.05 * s, u(1.5), 0.01]), enTronco(pose, [0.06 * s, u(1.4), 0.02])]),
      ),
    [pose],
  );
  const geosV = useMemo(() => vena.map((cv) => tuboVariable(cv.points.map((p) => [p.x, p.y, p.z] as V3), () => 0.006, 40, 8).geo), [vena]);
  const mats = useMemo(() => ({ser: brillo(C_SEROTONINA, 2.8), vena: matBrillo('#5a6aff', 1.2)}), []);
  mats.vena.opacity = sa * 0.7;
  const c = ruta(t, [
    {t: 0, pos: [0.7, 1.75, 0.8], mira: [0, 1.6, 0], fov: 32},
    {t: d, pos: [0.65, 1.55, 0.65], mira: [0, 1.52, 0], fov: 32},
  ]);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.35} niebla={0.1} post={{bokeh: 2, bloom: 1.1}}>
      <Cam pos={suma(c.pos, mano(t, 0.8))} mira={c.mira} fov={c.fov} />
      <LucesSol />
      <Sol p={[2.2, 3.0, 3.5]} r={0.4} int={0.4 + so * 0.6} />
      <Atleta t={t} pose={pose} holo={0.45} organos={1} luzCerebro={se * 0.8} />
      <pointLight position={enTronco(pose, TRONCO.cerebro)} intensity={se * 0.6} distance={0.4} color={C_SEROTONINA} />
      {geosV.map((g, i) => (
        <mesh key={i} geometry={g} material={mats.vena} visible={sa > 0.01} />
      ))}
      {vena.map((cv, i) => (
        <Flujo key={i} curva={cv} mat={mats.ser} n={10 + Math.round(so * 8)} t={t} vel={0.35} tam={0.006} on={sa} />
      ))}
      <Enjambre
        geo={useMemo(() => new THREE.IcosahedronGeometry(1, 1), [])}
        mat={mats.ser}
        n={40}
        f={(i, o) => {
          const cb = enTronco(pose, TRONCO.cerebro);
          const a = rnd(i) * Math.PI * 2;
          const b = (rnd(i + 1) - 0.5) * Math.PI;
          const r = 0.03 + 0.05 * rnd(i + 2) + 0.01 * Math.sin(t * 2 + i);
          o.position.set(cb[0] + Math.cos(a) * Math.cos(b) * r, cb[1] + Math.sin(b) * r * 0.8, cb[2] + Math.sin(a) * Math.cos(b) * r);
          o.scale.setScalar(0.004 * se * (0.6 + 0.4 * Math.sin(t * 4 + i)));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 1.6, 0]} tam={[1.2, 0.8, 1.2]} size={0.004} op={0.45} color="#ffd8ec" />
    </LienzoCola>
  );
};

/** Sinapsis: la serotonina, un mensajero químico, cruza de una neurona a otra. */
export const TomaAnimo: React.FC<PropsToma & {marcas: {animo: number}}> = ({t, d, marcas}) => {
  const Y_POST = -1.55;
  const mats = useMemo(
    () => ({
      boton: (() => {
        const m = matOrgano({color: '#a83a7a', color2: '#e86ab8', motas: 1.2, borde: '#ffaad8', bordeInt: 1.2, rug: 0.35, barniz: 0.8, opacidad: 0.5, emisivo: '#280818'});
        m.side = THREE.DoubleSide;
        return m;
      })(),
      membrana: matOrgano({color: '#7a2a5a', color2: '#b84a8a', motas: 0.8, vasos: '#ff7ab8', vasosEsc: 0.6, borde: '#ff8ac8', bordeInt: 0.8, rug: 0.35, barniz: 0.8, ondula: 0.03}),
      receptor: matOrgano({color: '#3a6ab8', color2: '#7aa8ff', motas: 4, borde: '#bfe0ff', bordeInt: 1.2, rug: 0.35}),
      vesicula: new THREE.MeshPhysicalMaterial({color: '#ffa0d0', roughness: 0.2, clearcoat: 1, transparent: true, opacity: 0.5, emissive: '#8a1a5a', emissiveIntensity: 0.6, depthWrite: false}),
      ser: brillo(C_SEROTONINA, 2.6),
    }),
    [],
  );
  const an = entre(t, marcas.animo - 0.6, marcas.animo + 0.6);
  animarMat(mats.boton, t, 0.3 + an * 0.4);
  animarMat(mats.membrana, t);
  animarMat(mats.receptor, t, 0.3 + an * 0.5 * (0.5 + 0.5 * Math.sin(t * 7)));
  const sitios = useMemo(() => {
    const r: V3[] = [];
    for (let i = 0; i < 22; i++) {
      const a = rnd(i + 30) * Math.PI * 2;
      const rr = Math.sqrt(rnd(i + 31)) * 1.15;
      const x = Math.cos(a) * rr;
      const z = Math.sin(a) * rr;
      r.push([x, Y_POST - Math.hypot(x, z) ** 2 * 0.035, z]);
    }
    return r;
  }, []);
  const c = ruta(t, [
    {t: 0, pos: [2.5, -0.95, 3.0], mira: [0, -1.15, 0], fov: 36},
    {t: d, pos: [1.5, -1.2, 2.2], mira: [0, -1.25, 0], fov: 36},
  ]);
  const ritmo = 0.6 + an * 0.3;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.3} niebla={0.09} fondo="#0c030a" post={{bloom: 1.1, aberracion: 0.002}}>
      <Cam pos={suma(c.pos, mano(t, 10))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.25} color="#ff8ac8" />
      <directionalLight position={[3, 4, 3]} intensity={1.0} color="#fff0f8" />
      <directionalLight position={[-3, 1, -2]} intensity={1.4} color="#ff4aa8" />
      <pointLight position={[0, -1.25, 0.4]} intensity={1.0 + an * 1.2} distance={3} color={C_SEROTONINA} />
      <mesh geometry={geoBoton()} material={mats.boton} renderOrder={3} />
      <mesh geometry={geoMembrana()} material={mats.membrana} position={[0, Y_POST - 0.05, 0]} />
      {sitios.map((s, i) => (
        <mesh key={i} geometry={geoReceptor()} material={mats.receptor} position={s} scale={0.42} rotation={[0, rnd(i) * 6, 0]} />
      ))}
      <Enjambre
        geo={geoVesicula()}
        mat={mats.vesicula}
        n={26}
        f={(i, o) => {
          const f = (t * ritmo * (0.6 + rnd(i) * 0.4) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          const rr = 0.2 + rnd(i + 3) * 0.6;
          o.position.set(Math.cos(a) * rr * (1 - f * 0.4), 0.3 - f * 1.18, Math.sin(a) * rr * (1 - f * 0.4));
          o.scale.setScalar(0.2 * (f < 0.88 ? 1 : Math.max(0, 1 - (f - 0.88) / 0.12)));
        }}
      />
      <Enjambre
        geo={geoDopamina()}
        mat={mats.ser}
        n={140}
        f={(i, o) => {
          const f = (t * ritmo * 1.3 * (0.7 + rnd(i + 5) * 0.5) + rnd(i + 6)) % 1;
          const dest = sitios[i % sitios.length];
          const a = rnd(i + 7) * Math.PI * 2;
          const rr = rnd(i + 8) * 0.7;
          const ini: V3 = [Math.cos(a) * rr, -0.92, Math.sin(a) * rr];
          const fin: V3 = [dest[0], dest[1] + 0.42, dest[2]];
          const k = Math.min(1, f / 0.55);
          const p = lerp3(ini, fin, k * k * (3 - 2 * k));
          o.position.set(p[0] + Math.sin(t * 3 + i) * 0.04 * (1 - k), p[1], p[2] + Math.cos(t * 2.6 + i) * 0.04 * (1 - k));
          o.rotation.set(t * 2.5 + i, t * 1.3 + i, 0);
          o.scale.setScalar(0.065 * (f < 0.85 ? Math.min(1, f * 8) : Math.max(0, 1 - (f - 0.85) / 0.15)));
        }}
      />
      <Particulas t={t} n={600} centro={[0, -1, 0]} tam={[4, 3, 4]} size={0.02} op={0.4} color="#ffd0e8" />
    </LienzoCola>
  );
};

/* =================================================================== 1 MES */

/** Intestino: con vitamina D, el calcio cruza su pared hacia la sangre. */
export const TomaIntestino: React.FC<PropsToma & {marcas: {intestino: number; calcio: number}}> = ({t, d, marcas}) => {
  const it = entre(t, marcas.intestino - 0.5, marcas.intestino + 0.4);
  const ca = entre(t, marcas.calcio - 0.6, marcas.calcio + 0.6);
  const c = ruta(t, [
    {t: 0, pos: [0, 0.45, 2.3], mira: [0, 0, 0], fov: 36},
    {t: d, pos: [0.6, 0.3, 1.8], mira: [0, -0.02, 0], fov: 36},
  ]);
  const mats = useMemo(() => ({ca: brillo(C_CALCIO, 2.6), vitd: brillo(C_VITD, 2.4)}), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.5} niebla={0.08} fondo="#0c0606" post={{bloom: 1.05, bokeh: 1.6}}>
      <Cam pos={suma(c.pos, mano(t, 4))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.3} color="#ffd0c0" />
      <directionalLight position={[2, 3, 3]} intensity={1.4} color="#fff0e0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.0} color="#ff8a6a" />
      <pointLight position={[0, 0, 1.2]} intensity={0.4 + ca * 1.2} distance={3.5} color={C_CALCIO} />
      <Intestinos t={t} s={1.25} />
      {/* vitamina D que llega y calcio que sale del intestino hacia la sangre */}
      <Enjambre
        geo={esf}
        mat={mats.vitd}
        n={30}
        f={(i, o) => {
          const f = (t * 0.25 + rnd(i)) % 1;
          const a = rnd(i + 1) * Math.PI * 2;
          const r = 1.9 - f * 1.0;
          o.position.set(Math.cos(a) * r, (rnd(i + 2) - 0.5) * 1.4, Math.sin(a) * r * 0.4 + 0.4);
          o.scale.setScalar(0.03 * it * Math.sin(f * Math.PI));
        }}
      />
      <Enjambre
        geo={esf}
        mat={mats.ca}
        n={110}
        f={(i, o) => {
          const f = (t * (0.22 + rnd(i) * 0.12) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          const r = 0.35 + f * 1.6;
          o.position.set(Math.cos(a) * r, (rnd(i + 3) - 0.5) * 1.3 + f * 0.3, Math.sin(a) * r * 0.45 + 0.35);
          o.scale.setScalar(0.022 * ca * Math.sin(f * Math.PI) ** 0.6);
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[4, 3, 3]} size={0.015} op={0.4} color="#ffe0d0" />
    </LienzoCola>
  );
};

/** Calcio que se deposita en los huesos, que brillan. */
export const TomaHuesos: React.FC<PropsToma & {marcas: {huesos: number}}> = ({t, d, marcas}) => {
  const hu = entre(t, marcas.huesos - 0.8, marcas.huesos + 0.5);
  const pose = dePie(t);
  const ang = 0.6 + (t / d) * 0.6;
  const pos = orbita([0, 0, 0], 3.7, ang, 1.0);
  const mira: V3 = [0, 0.92, 0];
  const mats = useMemo(() => ({ca: brillo(C_CALCIO, 3)}), []);
  const lados = ([1, -1] as const).map((s) => articulaciones(pose, s));
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.8} niebla={0.1} post={{bokeh: 2, bloom: 1.1}}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={34} />
      <LucesSol />
      <Atleta t={t} pose={pose} holo={0.45} huesos={0.55 + hu * 0.45} />
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 8, 6), [])}
        mat={mats.ca}
        n={120}
        f={(i, o) => {
          const {cad, rod, tob} = lados[i % 2];
          const k = rnd(i);
          const dest = k < 0.5 ? lerp3(tob, rod, k * 2) : lerp3(rod, cad, (k - 0.5) * 2);
          const f = (t * (0.3 + rnd(i + 1) * 0.2) + rnd(i + 2)) % 1;
          const ini: V3 = [dest[0] + (rnd(i + 3) - 0.5) * 0.6, dest[1] + 0.3, dest[2] + (rnd(i + 4) - 0.5) * 0.6];
          o.position.set(...lerp3(ini, dest, Math.min(1, f * 1.3)));
          o.scale.setScalar(0.008 * hu * (f < 0.77 ? 1 : 1 - (f - 0.77) / 0.23));
        }}
      />
      <Suelo color={C_CALCIO} />
      <Particulas t={t} n={800} centro={[0, 0.9, 0]} tam={[3, 2.2, 3]} size={0.01} op={0.45} color="#f0f0ff" />
      <Haz p={[0, 3, -0.6]} r={[0.3, 0, 0]} largo={3.4} ancho={1.1} color="#f0f0ff" int={0.045} />
    </LienzoCola>
  );
};

/** El sol recorre el cielo: la hora y la estación cambian cuánta vitamina D se fabrica. */
export const TomaFactores: React.FC<PropsToma & {marcas: {hora: number; estacion: number; piel: number}}> = ({t, d, marcas}) => {
  const ho = entre(t, marcas.hora - 0.5, marcas.estacion);
  const es = entre(t, marcas.estacion - 0.3, marcas.estacion + 1.2);
  const a = -1.2 + ho * 2.4;
  const alto = 2.0 + Math.cos(a) * 2.6 * (1 - es * 0.45);
  const sol: V3 = [Math.sin(a) * 4.5, alto, -4.5];
  const pos = orbita([0, 0, 0], 3.6, 0.35 + (t / d) * 0.25, 1.1);
  const mira: V3 = [0, 1.1, -0.6];
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1} niebla={0.05} fondo="#060a18" post={{bokeh: 1.5, bloom: 1.0}}>
      <Cam pos={suma(pos, mano(t))} mira={mira} fov={40} />
      <LucesSol piel={1} sol={0.6 + 0.4 * Math.cos(a)} />
      <Sol p={sol} r={0.45} int={0.7 + 0.3 * Math.cos(a)} />
      <Atleta t={t} pose={dePie(t)} piel={1} holo={0} />
      <Suelo color={C_SOL} />
      <Particulas t={t} n={900} centro={[0, 1, 0]} tam={[4, 2.4, 4]} size={0.012} op={0.45} color="#ffe8c0" vel={0.04} />
    </LienzoCola>
  );
};

/* =================================================================== FINAL */

/** Exceso de sol: la epidermis se enrojece y se daña. */
export const TomaQuemadura: React.FC<PropsToma & {marcas: {quemes: number; dana: number; cancer: number}}> = ({t, d, marcas}) => {
  const qu = entre(t, marcas.quemes - 0.6, marcas.quemes + 0.8);
  const da = entre(t, marcas.dana - 0.4, marcas.dana + 0.6);
  const ca = entre(t, marcas.cancer - 0.5, marcas.cancer + 0.5);
  const c = ruta(t, [
    {t: 0, pos: [1.3, 0.6, 1.7], mira: [0, -0.2, 0], fov: 36},
    {t: d, pos: [1.9, 1.1, 2.3], mira: [0, -0.2, 0], fov: 36},
  ]);
  const mats = useMemo(() => ({uv: brillo(C_UVB, 3), rojo: matBrillo(C_QUEMA, 1.6), chispa: brillo('#ffe0d0', 3)}), []);
  mats.rojo.opacity = qu * 0.45 * (0.85 + 0.15 * Math.sin(t * 3));
  const rayo = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 6), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.2} niebla={0.08} fondo="#100406" post={{bloom: 1.1, bokeh: 1.6, aberracion: 0.002 + ca * 0.003}}>
      <Cam pos={suma(c.pos, mano(t, 4 + da * 6))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.25} color="#ffd0c8" />
      <directionalLight position={[2, 3, 2]} intensity={1.4} color="#fff0e0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.0} color={C_UVB} />
      <pointLight position={[0, 0.3, 0.4]} intensity={qu * 1.8} distance={2.5} color={C_QUEMA} />
      <PielCorte t={t} vasos={1 + qu * 0.6} />
      <mesh material={mats.rojo} position={[0, -0.1, 0]}>
        <boxGeometry args={[2.42, 0.22, 1.02]} />
      </mesh>
      <Enjambre
        geo={rayo}
        mat={mats.uv}
        n={110}
        f={(i, o) => {
          const f = (t * (1.2 + rnd(i) * 0.5) + rnd(i + 1)) % 1;
          const x = (rnd(i + 2) - 0.5) * 2.2;
          const z = (rnd(i + 3) - 0.5) * 0.9;
          const y = 1.6 - f * 1.9;
          o.position.set(x + (1.6 - y) * 0.25, Math.max(-0.25, y), z);
          o.rotation.set(0, 0, 0.24);
          o.scale.set(0.009, 0.22, 0.009);
        }}
      />
      {/* chispas de daño en las células */}
      <Enjambre
        geo={useMemo(() => new THREE.IcosahedronGeometry(1, 0), [])}
        mat={mats.chispa}
        n={50}
        f={(i, o) => {
          const p = (t * 1.5 + rnd(i)) % 1;
          o.position.set((rnd(i + 1) - 0.5) * 2.2, -0.04 - rnd(i + 2) * 0.12, (rnd(i + 3) - 0.5) * 0.9);
          o.rotation.set(t * 3 + i, t * 2, 0);
          o.scale.setScalar(0.02 * da * Math.max(0, 1 - p * 3));
        }}
      />
      <Particulas t={t} n={500} centro={[0, 0.4, 0]} tam={[3, 2, 2]} size={0.012} op={0.4} color="#ffd0c8" />
    </LienzoCola>
  );
};

/** Final: a la sombra de un árbol (sencillo), el sol baja; la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma & {marcas: {mires: number; protegete: number}}> = ({t, d, marcas}) => {
  const ang = 0.4 - (t / d) * 0.4;
  const r = 3.0 + (t / d) * 1.1;
  const pos = orbita([0, 0, 0], r, ang, 1.1 + (t / d) * 0.3);
  const mira: V3 = [0, 1.0, 0];
  const pr = entre(t, marcas.protegete - 0.5, marcas.protegete + 1.0);
  const baja = entre(t, 0, d);
  const sol: V3 = [-2.6, 4.2 - baja * 2.6, -5.5];
  const sombra = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({color: '#1a3a2a', roughness: 0.8, sheen: 1, sheenColor: new THREE.Color('#5affb0'), transparent: true});
    return m;
  }, []);
  sombra.opacity = pr * 0.9;
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.9} niebla={0.06} fondo="#0a0818" post={{bokeh: 2, bloom: 1.0}}>
      <Cam pos={suma(pos, mano(t))} mira={mira} fov={36} />
      <LucesSol piel={1} sol={1 - baja * 0.4} />
      <Sol p={sol} r={0.7} int={1 - baja * 0.3} color={baja > 0.5 ? '#ff9a4a' : C_SOL} />
      <Atleta t={t} pose={dePie(t)} piel={1} holo={0} />
      {/* sombrilla que aparece con "protégete" */}
      <group position={[0, 0, -0.1]} visible={pr > 0.01}>
        <mesh material={sombra} position={[0, 2.15, 0]} scale={[1, pr, 1]}>
          <coneGeometry args={[0.9, 0.35, 32, 1, true]} />
        </mesh>
        <mesh material={sombra} position={[0.0, 1.05, -0.35]}>
          <cylinderGeometry args={[0.015, 0.015, 2.1, 10]} />
        </mesh>
      </group>
      <Suelo color={baja > 0.5 ? '#ff9a4a' : C_SOL} />
      <Particulas t={t} n={900} centro={[0, 1, 0]} tam={[4, 2.4, 4]} size={0.012} op={0.45} color="#ffe8c0" vel={0.04} />
    </LienzoCola>
  );
};
