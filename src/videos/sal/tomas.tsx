import React, {useMemo} from 'react';
import * as THREE from 'three';
import {geoGlobuloRojo, tuboVariable} from '../ayuno/anatomia';
import {Cam, Enjambre, entre, Haz, latido, mano, orbita, Particulas, Rinones, rnd, ruta, suma, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {geoGotaAgua} from '../alcohol/objetos';
import {Lengua, PAPILAS} from '../azucar/objetos';
import {brillo, LienzoCola, Suelo} from '../cola/objetos';
import {Atleta} from '../sentadillas/objetos';
import {CADERA, Pose, TRONCO} from '../sentadillas/persona';
import {articulaciones, enTronco, manos, poseAB} from '../sentado/pose';
import {C_ACENTO, C_AGUA, C_GUSTO, C_PRESION, C_SAL, C_SANO, geoCubo, matSal, Procesados, Salero} from './objetos';

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si reduces la sal durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 */
export type PropsToma = {t: number; d: number};

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** y local del tronco para una altura de pie (como en persona.ts). */
const u = (y: number) => y - CADERA;

/** De pie, relajado (los brazos cuelgan; respira un poco). */
const dePie = (t: number): Pose => poseAB(0, 0, 0.02 + 0.01 * Math.sin(t * 1.3), 1.4 + 0.02 * Math.sin(t * 1.3));

/** Luces de estudio frías (tono sal y agua). */
const Luces: React.FC<{piel?: number; alerta?: number; sano?: number}> = ({piel = 0, alerta = 0, sano = 0}) => (
  <>
    <ambientLight intensity={0.1 + piel * 0.08} color="#6a8aaa" />
    <hemisphereLight args={['#d0f0ff', '#1a2a4a', 0.35]} />
    <directionalLight position={[2.5, 2, -2]} intensity={1.0} color="#5a9aff" />
    <directionalLight position={[-2, 3, -3]} intensity={0.9} color="#5ae0ff" />
    <directionalLight position={[2, 1.5, 2]} intensity={alerta * 0.9} color={C_PRESION} />
    <directionalLight position={[-2, 1.5, 2]} intensity={sano * 0.9} color={C_SANO} />
    <spotLight position={[-1, 3.5, 2]} angle={0.6} penumbra={0.8} intensity={piel * 2.5} distance={7} color="#f0f8ff" />
    <directionalLight position={[0.6, 2.2, 3]} intensity={0.3 + piel * 0.9} color="#fff4ea" />
  </>
);

/* =================================================================== INTRODUCCIÓN */

/** La persona y un salero que echa sal; con "dentro" se vuelve transparente. */
export const TomaIntro: React.FC<PropsToma & {marcas: {sal: number; doble: number; dentro: number}}> = ({t, d, marcas}) => {
  const ang = 0.55 - (t / d) * 0.5;
  const r = 3.5 - (t / d) * 0.8;
  const pos = orbita([0, 0, 0], r, ang, 1.2 - (t / d) * 0.2);
  const mira: V3 = [0, 1.12, 0];
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  const sa = entre(t, marcas.sal - 0.8, marcas.sal + 0.2);
  const doble = entre(t, marcas.doble - 0.4, marcas.doble + 0.6);
  const fuera = entre(t, marcas.dentro - 1.0, marcas.dentro);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.8} niebla={0.06} fondo="#040a16" post={{bokeh: 2, bloom: 1.0}}>
      <Cam pos={suma(pos, mano(t))} mira={mira} fov={36} />
      <Luces piel={1 - x} />
      <Atleta t={t} pose={dePie(t)} piel={1 - x} holo={x * 0.65} organos={x} />
      <Salero t={t} p={[0.28, 1.94 + fuera * 1.2, 0.4]} s={0.26} inclina={2.3 * sa} caen={sa * (1 - fuera) * (0.6 + doble * 0.4)} />
      <Suelo color={C_ACENTO} />
      <Particulas t={t} n={900} centro={[0, 1, 0]} tam={[4, 2.4, 4]} size={0.012} op={0.5} color="#e0f4ff" vel={0.04} />
      <Haz p={[0.8, 3.2, 1.4]} r={[0.45, 0, -0.3]} largo={4} ancho={1.4} color="#bfe8ff" int={0.06} />
    </LienzoCola>
  );
};

/* =================================================================== CON MUCHA SAL */

/** Interior de un vaso sanguíneo: cristales de sal que atraen agua; el vaso se llena de líquido. */
export const TomaRetiene: React.FC<PropsToma & {marcas: {sal: number; agua: number; diluirla: number}}> = ({t, marcas}) => {
  const sal = entre(t, marcas.sal - 0.6, marcas.sal + 0.6);
  const agua = entre(t, marcas.agua - 0.4, marcas.diluirla + 0.6);
  const {geo, curva} = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 16; i++) pts.push([Math.sin(i * 0.7) * 2.2, Math.cos(i * 0.5) * 1.4, -i * 5]);
    return tuboVariable(pts, (v) => 1.25 + Math.sin(v * 40) * 0.05, 400, 48);
  }, []);
  const mats = useMemo(() => {
    const pared = matOrgano({color: '#6a0a12', color2: '#c0303a', vasos: '#ff6a5a', vasosEsc: 1.2, motas: 0.8, borde: '#5ad8ff', bordeInt: 0.5, rug: 0.3, barniz: 1, opacidad: 0.85});
    pared.side = THREE.BackSide;
    return {
      pared,
      rojo: new THREE.MeshPhysicalMaterial({color: '#b0101a', roughness: 0.35, clearcoat: 0.8, sheen: 0.6, sheenColor: new THREE.Color('#ff6a5a'), emissive: '#3a0004'}),
      agua: brillo(C_AGUA, 1.1),
      sal: brillo(C_SAL, 1.6),
    };
  }, []);
  animarMat(mats.pared, t, 0.15 * Math.max(0, Math.sin(t * 1.4 * Math.PI * 2)));
  const L = curva.getLength();
  const u0 = 0.06 + (t * 1.4) / L;
  const cp = curva.getPointAt(Math.min(0.95, u0));
  const ca = curva.getPointAt(Math.min(0.97, u0 + 0.025));
  const ref = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const lado = new THREE.Vector3();
  const arriba = new THREE.Vector3();
  const situar = (v: number, ang: number, rad: number, o: THREE.Object3D) => {
    const uu = Math.min(0.999, Math.max(0, v));
    curva.getPointAt(uu, ref);
    curva.getTangentAt(uu, tan);
    lado.set(0, 1, 0).cross(tan).normalize();
    arriba.copy(tan).cross(lado).normalize();
    o.position.copy(ref).addScaledVector(lado, Math.cos(ang) * rad).addScaledVector(arriba, Math.sin(ang) * rad);
  };
  const N_SAL = 60;
  const velSal = 1.6;
  const posSal = (i: number) => (((rnd(i + 200) + (t * velSal) / L) % 1) + 1) % 1;
  return (
    <LienzoCola foco={1.2} rango={1.0} niebla={0.09} fondo="#12030a" post={{bloom: 1.1, aberracion: 0.0025}}>
      <Cam pos={[cp.x, cp.y, cp.z]} mira={[ca.x, ca.y, ca.z]} fov={58} rollo={Math.sin(t * 0.4) * 0.08} />
      <ambientLight intensity={0.25} color="#ff6a5a" />
      <pointLight position={[cp.x, cp.y + 0.3, cp.z]} intensity={3.5} distance={9} color="#ffd0c0" />
      <pointLight position={[ca.x, ca.y, ca.z - 4]} intensity={2 + agua * 4} distance={10} color={C_AGUA} />
      <mesh geometry={geo} material={mats.pared} />
      <Enjambre
        geo={geoGlobuloRojo()}
        mat={mats.rojo}
        n={200}
        f={(i, o) => {
          const v = (((rnd(i) + (t * 2.0) / L) % 1) + 1) % 1;
          situar(v, rnd(i + 1) * Math.PI * 2, 0.15 + rnd(i + 2) * 0.85, o);
          o.rotation.set(t * (0.5 + rnd(i + 3)) + i, t * 0.3 + i * 2, rnd(i) * 3);
          o.scale.setScalar(0.42 + rnd(i + 4) * 0.08);
        }}
      />
      {/* cristales de sal: viajan con la sangre */}
      <Enjambre
        geo={geoCubo()}
        mat={mats.sal}
        n={N_SAL}
        f={(i, o) => {
          situar(posSal(i), rnd(i + 201) * Math.PI * 2, 0.3 + rnd(i + 202) * 0.6, o);
          o.rotation.set(t * 0.7 + i, t * 0.5 + i, 0);
          o.scale.setScalar(0.13 * sal);
        }}
      />
      {/* agua que se acerca a cada cristal y lo rodea (para diluirlo) */}
      <Enjambre
        geo={geoGotaAgua()}
        mat={mats.agua}
        n={N_SAL * 6}
        f={(i, o) => {
          const k = i % N_SAL;
          situar(posSal(k), rnd(k + 201) * Math.PI * 2, 0.3 + rnd(k + 202) * 0.6, o);
          const a = rnd(i + 7) * Math.PI * 2;
          const b = (rnd(i + 8) - 0.5) * Math.PI;
          const rr = 0.18 + (1 - agua) * 0.9 + Math.sin(t * 2 + i) * 0.02;
          o.position.x += Math.cos(a) * Math.cos(b) * rr;
          o.position.y += Math.sin(b) * rr;
          o.position.z += Math.sin(a) * Math.cos(b) * rr;
          o.rotation.set(t + i, t * 0.6 + i, 0);
          o.scale.setScalar(0.07 * sal * (0.3 + agua * 0.7));
        }}
      />
      <Particulas t={t} n={600} centro={[cp.x, cp.y, cp.z - 4]} tam={[3, 3, 10]} size={0.03} op={0.5} color="#bfe8ff" vel={0.03} />
    </LienzoCola>
  );
};

/** Arteria por fuera: más líquido dentro, se ensancha y cada latido empuja contra más presión. */
const Arteria: React.FC<PropsToma & {presion: number; sano?: number; vel?: number}> = ({t, d, presion, sano = 0, vel = 1}) => {
  const ritmo = 1.05 + presion * 0.25;
  const lat = latido(t * ritmo, 0);
  const k = 0.82 + presion * 0.12 + lat * (0.04 + presion * 0.06);
  const mats = useMemo(() => {
    const pared = matOrgano({color: '#8a1a22', color2: '#c8505a', vasos: '#ff8a7a', vasosEsc: 2.5, motas: 2, estrias: 24, borde: '#ff7a6a', bordeInt: 1.0, rug: 0.35, barniz: 1, opacidad: 0.42});
    pared.side = THREE.DoubleSide;
    pared.depthWrite = false;
    pared.opacity = 0.3;
    return {
      pared,
      rojo: new THREE.MeshPhysicalMaterial({color: '#c0141e', roughness: 0.35, clearcoat: 0.8, sheen: 0.6, sheenColor: new THREE.Color('#ff6a5a'), emissive: '#3a0004'}),
      anillo: matOrgano({color: '#c84a50', color2: '#ff8a7a', motas: 4, borde: '#ffb0a0', bordeInt: 1.2, rug: 0.4, opacidad: 0.7}),
      agua: brillo(C_AGUA, 1.4),
      flecha: brillo(C_PRESION, 2.2),
      sano: brillo(C_SANO, 2.2),
      cono: new THREE.ConeGeometry(0.5, 1.4, 12),
    };
  }, []);
  animarMat(mats.pared, t, lat * 0.4, presion * 0.5);
  animarMat(mats.anillo, t, lat * 0.8, presion * 0.6);
  const c = ruta(t, [
    {t: 0, pos: [3.6, 1.3, 2.9], mira: [-0.3, 0, 0], fov: 38},
    {t: d, pos: [3.0, 1.0, 2.4], mira: [-0.5, 0, 0], fov: 38},
  ]);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.12} fondo="#100205" post={{bloom: 1.0, bokeh: 2.5}}>
      <Cam pos={suma(c.pos, mano(t, 4))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.2} color="#ff8a7a" />
      <directionalLight position={[2, 3, 2]} intensity={1.4} color="#ffe0d0" />
      <directionalLight position={[-3, -1, -2]} intensity={1.4} color="#ff3a5a" />
      <directionalLight position={[-2, 2, 3]} intensity={sano * 0.9} color={C_SANO} />
      <pointLight position={[0, 0, 0]} intensity={1.2 + presion * 0.8} distance={2.5} color={presion > 0.5 ? C_PRESION : '#ff5a4a'} />
      <group rotation={[0, 0, Math.PI / 2]}>
        <mesh material={mats.pared} scale={[0.5 * k, 1, 0.5 * k]}>
          <cylinderGeometry args={[1, 1, 9, 72, 1, true]} />
        </mesh>
        {[...Array(15)].map((_, i) => {
          const ola = latido(t * ritmo - i * 0.025, 0);
          const ki = 0.82 + presion * 0.12 + ola * (0.04 + presion * 0.06);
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
      {/* agua de más que llena el vaso */}
      <Enjambre
        geo={geoGotaAgua()}
        mat={mats.agua}
        n={160}
        f={(i, o) => {
          const x = ((((rnd(i + 30) * 7 + t * vel * 0.9) % 7) + 7) % 7) - 3.5;
          const a = rnd(i + 31) * Math.PI * 2;
          const r = Math.sqrt(rnd(i + 32)) * 0.36 * k;
          o.position.set(x, Math.cos(a) * r, Math.sin(a) * r);
          o.rotation.set(t + i, t * 0.6, 0);
          o.scale.setScalar(0.045 * presion);
        }}
      />
      {/* flechas de presión contra la pared, con cada latido */}
      <Enjambre
        geo={mats.cono}
        mat={sano > 0.5 ? mats.sano : mats.flecha}
        n={16}
        f={(i, o) => {
          const x = -3.2 + (i % 8) * 0.9;
          const arriba = i < 8 ? 1 : -1;
          const y = arriba * (0.3 * k + 0.08);
          o.position.set(x, y, 0.05);
          o.rotation.set(0, 0, arriba > 0 ? 0 : Math.PI);
          o.scale.setScalar(0.07 * (0.3 + lat * 0.7) * Math.max(presion, sano * 0.5));
        }}
      />
      <Particulas t={t} n={500} centro={[0, 0, 0]} tam={[6, 3, 3]} size={0.015} op={0.45} color={sano > 0.5 ? '#c0ffe0' : '#ffb0a0'} />
    </LienzoCola>
  );
};

/** Con mucha sal: más líquido en los vasos y más presión. */
export const TomaPresion: React.FC<PropsToma & {marcas: {liquido: number; presion: number}}> = ({t, d, marcas}) => {
  const p = entre(t, marcas.liquido - 0.6, marcas.presion + 0.4);
  return <Arteria t={t} d={d} presion={0.25 + p * 0.75} vel={1.1} />;
};

/* =================================================================== 1 DÍA */

/** Riñones: con menos sal, eliminan el agua que sobraba (y la sal) hacia abajo. */
export const TomaRinones: React.FC<PropsToma & {marcas: {rinones: number; agua: number; sed: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, -0.05, 0], 3.9 - (t / d) * 0.6, -0.35 + (t / d) * 0.55, 0.25);
  const mats = useMemo(() => ({agua: brillo(C_AGUA, 1.8), sangre: brillo('#ff3a4a', 1.8), sal: brillo(C_SAL, 2.2)}), []);
  const filtra = entre(t, marcas.rinones - 0.4, marcas.rinones + 0.6);
  const sale = entre(t, marcas.agua - 0.5, marcas.agua + 0.6);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 8, 6), []);
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1] + 0.05, pos[2])} rango={0.7} niebla={0.18} post={{bloom: 1, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, -0.1, 0]} fov={36} />
      <ambientLight intensity={0.2} color="#8ab0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.24} color="#ffe0c0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#3a9aff" />
      <pointLight position={[0, 0.1, 0.9]} intensity={0.3 + filtra * 0.9} distance={2.2} color={C_AGUA} />
      <Rinones t={t} s={0.62} />
      {/* sangre que llega por la arteria y entra en cada riñón */}
      <Enjambre
        geo={esf}
        mat={mats.sangre}
        n={90}
        f={(i, o) => {
          const l = i % 2 ? 1 : -1;
          const f = (t * 0.35 + rnd(i)) % 1;
          const y = 1.1 - Math.min(f, 0.5) * 2.2;
          const x = f < 0.5 ? 0.012 : l * (f - 0.5) * 2 * 0.36;
          o.position.set(x + (rnd(i + 1) - 0.5) * 0.03, f < 0.5 ? y : 0.0 + (rnd(i + 2) - 0.5) * 0.04, -0.05 + (rnd(i + 3) - 0.5) * 0.03);
          o.scale.setScalar(0.018 * (f < 0.95 ? 1 : 0));
        }}
      />
      {/* agua que sobraba: baja por los uréteres y sale */}
      <Enjambre
        geo={geoGotaAgua()}
        mat={mats.agua}
        n={110}
        f={(i, o) => {
          const f = (t * 0.32 + rnd(i)) % 1;
          const l = i % 2 ? 1 : -1;
          o.position.set(l * 0.28 + (rnd(i + 1) - 0.5) * 0.06 - l * f * 0.12, -0.2 - f * 1.3, (rnd(i + 2) - 0.5) * 0.08);
          o.rotation.set(t + i, t, 0);
          o.scale.setScalar(0.04 * Math.sin(f * Math.PI) * (0.3 + sale * 0.7) * filtra);
        }}
      />
      {/* y con ella, la sal de más */}
      <Enjambre
        geo={geoCubo()}
        mat={mats.sal}
        n={40}
        f={(i, o) => {
          const f = (t * 0.3 + rnd(i + 70)) % 1;
          const l = i % 2 ? 1 : -1;
          o.position.set(l * 0.28 + (rnd(i + 71) - 0.5) * 0.05 - l * f * 0.12, -0.2 - f * 1.3, (rnd(i + 72) - 0.5) * 0.06);
          o.rotation.set(t + i, t * 0.7, 0);
          o.scale.setScalar(0.03 * Math.sin(f * Math.PI) * sale);
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#a8d8ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#7ac8ff" int={0.04} />
    </LienzoCola>
  );
};

/* =================================================================== 3 DÍAS */

/** Manos y tobillos hinchados (agua en azul) que se deshinchan. */
export const TomaHinchazon: React.FC<PropsToma & {marcas: {hinchazon: number; manos: number; tobillos: number}}> = ({t, d, marcas}) => {
  const pose = useMemo(() => dePie(0), []);
  const baja = entre(t, marcas.hinchazon - 0.3, marcas.tobillos + 1.2);
  const ma = entre(t, marcas.manos - 0.4, marcas.manos + 0.3);
  const to = entre(t, marcas.tobillos - 0.4, marcas.tobillos + 0.3);
  const puntos = useMemo(() => {
    const m = manos(pose);
    const tob = ([1, -1] as const).map((s) => articulaciones(pose, s).tob);
    return {manos: [[0.18, m[1] - 0.02, m[2]] as V3, [-0.18, m[1] - 0.02, m[2]] as V3], tob: tob.map((p) => [p[0], p[1] + 0.02, p[2] + 0.02] as V3)};
  }, [pose]);
  const mats = useMemo(() => ({agua: (() => {
    const m = brillo(C_AGUA, 1.6);
    m.transparent = true;
    m.opacity = 0.35;
    m.depthWrite = false;
    return m;
  })(), gota: brillo(C_AGUA, 2)}), []);
  const ang = 1.05 - (t / d) * 0.35;
  const pos = orbita([0, 0, 0], 3.6, ang, 0.85);
  const mira: V3 = [0, 0.82, 0];
  const halo = (p: V3, on: number, k: number) => (
    <group key={k} position={p}>
      <mesh material={mats.agua} scale={0.065 * (1.35 - baja * 0.7) * (0.85 + on * 0.25)}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>
      <pointLight intensity={0.4 * (1 - baja * 0.7) + on * 0.4} distance={0.6} color={C_AGUA} />
    </group>
  );
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.8} niebla={0.08} post={{bokeh: 2, bloom: 1.05}}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={36} />
      <Luces piel={0.3} />
      <Atleta t={t} pose={pose} holo={0.5} piel={0.3} />
      {puntos.manos.map((p, i) => halo(p, ma, i))}
      {puntos.tob.map((p, i) => halo(p, to, i + 2))}
      {/* el agua que sobraba se va */}
      <Enjambre
        geo={geoGotaAgua()}
        mat={mats.gota}
        n={60}
        f={(i, o) => {
          const src = i % 4 < 2 ? puntos.manos[i % 2] : puntos.tob[i % 2];
          const f = (t * 0.4 + rnd(i)) % 1;
          o.position.set(src[0] + (rnd(i + 1) - 0.5) * 0.15, src[1] + (rnd(i + 2) - 0.5) * 0.1 - f * 0.2, src[2] + (rnd(i + 3) - 0.5) * 0.15);
          o.rotation.set(t + i, t, 0);
          o.scale.setScalar(0.02 * Math.sin(f * Math.PI) * baja);
        }}
      />
      <Suelo color={C_AGUA} />
      <Particulas t={t} n={700} centro={[0, 1, 0]} tam={[3, 2, 3]} size={0.01} op={0.45} color="#c8ecff" vel={0.03} />
    </LienzoCola>
  );
};

/* =================================================================== 2 SEMANAS */

/** La lengua se adapta: cae menos sal y aun así las papilas la notan más. */
export const TomaLengua: React.FC<PropsToma & {marcas: {lengua: number; adaptarse: number; mejor: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.3, 0.9, 2.2], mira: [0, 0, 0], fov: 38},
    {t: d, pos: [-0.2, 0.5, 1.2], mira: [0.05, 0.0, 0], fov: 38},
  ]);
  const sens = entre(t, marcas.adaptarse - 0.5, marcas.mejor + 0.5);
  const mS = useMemo(() => matSal(), []);
  const mF = useMemo(() => brillo('#ffffff', 3), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.16} fondo="#0a0306" post={{bloom: 1.1, bokeh: 2.5}}>
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.22} color="#ffb0c0" />
      <directionalLight position={[1, 3, 2]} intensity={1.3} color="#fff0f0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.4} color="#5ab0ff" />
      <pointLight position={[0, 0.5, 0.3]} intensity={0.3 + sens * 1.0} distance={2.5} color={C_GUSTO} />
      <Lengua t={t} sensible={sens} color={C_GUSTO} />
      {/* granos de sal que caen (cada vez menos) */}
      <Enjambre
        geo={geoCubo()}
        mat={mS}
        n={50}
        f={(i, o) => {
          const p = PAPILAS[(i * 5) % PAPILAS.length];
          const f = (t * (0.4 + rnd(i) * 0.2) + rnd(i + 1)) % 1;
          o.position.set(p[0], p[1] + 0.1 + (1 - f) * 1.0, p[2]);
          o.rotation.set(t + i, t * 0.7, 0);
          o.scale.setScalar(0.04 * (f < 0.95 ? 1 : 0) * (rnd(i + 9) < 1 - sens * 0.55 ? 1 : 0));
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
          o.scale.setScalar(0.03 * fl * (0.3 + sens * 1.2) * (rnd(i + 9) < 1 - sens * 0.55 ? 1 : 0));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0.5, 0]} tam={[4, 1.5, 3]} size={0.015} op={0.45} color="#ffe8d0" />
    </LienzoCola>
  );
};

/** Arterias más tranquilas: menos presión en cada latido. */
export const TomaArterias: React.FC<PropsToma & {marcas: {arterias: number; latido: number}}> = ({t, d, marcas}) => {
  const k = entre(t, marcas.arterias - 0.6, marcas.latido + 0.4);
  return <Arteria t={t} d={d} presion={0.9 - k * 0.75} sano={k} vel={0.9} />;
};

/* =================================================================== 1 MES */

/** El estudio: un manguito mide la tensión en el brazo; el corazón pasa de rojo a verde. */
export const TomaEstudio: React.FC<PropsToma & {marcas: {estudio: number; bajo: number; alta: number}}> = ({t, d, marcas}) => {
  const pose = useMemo(() => dePie(0), []);
  const mide = entre(t, marcas.estudio - 0.5, marcas.estudio + 0.6);
  const baja = entre(t, marcas.bajo - 0.6, marcas.bajo + 0.6);
  const alta = entre(t, marcas.alta - 0.5, marcas.alta + 0.6);
  const c = ruta(t, [
    {t: 0, pos: [-1.05, 1.45, 1.45], mira: [0.05, 1.22, 0], fov: 34},
    {t: d, pos: [-0.75, 1.38, 1.15], mira: [0.05, 1.22, 0], fov: 34},
  ]);
  const {brazo, cor} = useMemo(() => {
    const m = manos(pose);
    const hom = enTronco(pose, [0.2, u(1.41), -0.01]);
    return {brazo: [hom[0] + (0.16 - hom[0]) * 0.35, hom[1] + (m[1] - hom[1]) * 0.35, hom[2] + (m[2] - hom[2]) * 0.35] as V3, cor: enTronco(pose, TRONCO.corazon)};
  }, [pose]);
  const mats = useMemo(() => ({manguito: new THREE.MeshPhysicalMaterial({color: '#4a7ad0', roughness: 0.6, sheen: 1, sheenColor: new THREE.Color('#bfe0ff'), emissive: '#0a2040', transparent: true, opacity: 0.85})}), []);
  const infla = mide * (0.85 + 0.15 * Math.sin(t * 3));
  const col = new THREE.Color(C_PRESION).lerp(new THREE.Color(C_SANO), baja);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.5} niebla={0.1} post={{bokeh: 2, bloom: 1.1}}>
      <Cam pos={suma(c.pos, mano(t, 1.2))} mira={c.mira} fov={c.fov} />
      <Luces piel={0.2} alerta={1 - baja} sano={baja} />
      <Atleta t={t} pose={pose} holo={0.45} organos={1} tc={t * (1.15 - baja * 0.2)} />
      <mesh material={mats.manguito} position={brazo} scale={[1 + infla * 0.25, 1, 1 + infla * 0.25]}>
        <cylinderGeometry args={[0.055, 0.052, 0.12, 32]} />
      </mesh>
      <pointLight position={cor} intensity={0.6 + alta * 0.4} distance={0.5} color={'#' + col.getHexString()} />
      <mesh position={cor} scale={0.11 + 0.01 * latido(t * 1.1, 0)}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial color={col} transparent opacity={0.12} depthWrite={false} />
      </mesh>
      <Particulas t={t} n={600} centro={[0, 1.2, 0]} tam={[1.4, 1, 1.4]} size={0.006} op={0.45} color="#e0f0ff" />
    </LienzoCola>
  );
};

/** Con los años: corazón, riñones y cerebro, protegidos (brillan en verde). */
export const TomaProteccion: React.FC<PropsToma & {marcas: {corazon: number; rinones: number; cerebro: number}}> = ({t, d, marcas}) => {
  const pose = useMemo(() => dePie(0), []);
  const co = entre(t, marcas.corazon - 0.4, marcas.corazon + 0.4);
  const ri = entre(t, marcas.rinones - 0.4, marcas.rinones + 0.4);
  const ce = entre(t, marcas.cerebro - 0.4, marcas.cerebro + 0.4);
  const {pC, pR, pB} = useMemo(() => ({pC: enTronco(pose, TRONCO.corazon), pR: enTronco(pose, [0, u(1.1), -0.05]), pB: enTronco(pose, TRONCO.cerebro)}), [pose]);
  const ang = 0.5 - (t / d) * 0.35;
  const pos = orbita([0, 0, 0], 2.5 - (t / d) * 0.3, ang, 1.25);
  const mira: V3 = [0, 1.28, 0];
  const escudo = useMemo(() => {
    const m = brillo(C_SANO, 1.4);
    m.transparent = true;
    m.opacity = 0.18;
    m.depthWrite = false;
    return m;
  }, []);
  const aura = (p: V3, on: number, r: number) => (
    <group position={p}>
      <mesh material={escudo} scale={r * (0.6 + on * 0.4) * on}>
        <icosahedronGeometry args={[1, 2]} />
      </mesh>
      <pointLight intensity={on * 0.7} distance={0.45} color={C_SANO} />
    </group>
  );
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.6} niebla={0.08} post={{bokeh: 2, bloom: 1.1}}>
      <Cam pos={suma(pos, mano(t, 1.2))} mira={mira} fov={34} />
      <Luces piel={0.15} sano={Math.max(co, ri, ce)} />
      <Atleta t={t} pose={pose} holo={0.45} organos={1} luzCerebro={ce} />
      <Rinones t={t} p={pR} s={0.075} />
      {aura(pC, co, 0.12)}
      {aura(pR, ri, 0.14)}
      {aura(pB, ce, 0.15)}
      <Particulas t={t} n={600} centro={[0, 1.25, 0]} tam={[1.6, 1.2, 1.6]} size={0.006} op={0.45} color="#d0ffe8" />
    </LienzoCola>
  );
};

/* =================================================================== FINAL */

/** Alimentos procesados en la mesa: la sal escondida se enciende; el salero, pequeño, a un lado. */
export const TomaEtiquetas: React.FC<PropsToma & {marcas: {etiquetas: number; procesados: number; salero: number}}> = ({t, d, marcas}) => {
  const sal = entre(t, marcas.procesados - 0.8, marcas.procesados + 0.4);
  const sa = entre(t, marcas.salero - 0.4, marcas.salero + 0.3);
  const pos = orbita([0, 0.2, 0], 4.0 - (t / d) * 0.4, -0.25 + (t / d) * 0.4, 0.75);
  const mira: V3 = [0.05, 0.2, 0];
  const mesa = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#1a2438', roughness: 0.35, clearcoat: 1, emissive: '#04070e'}), []);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.8} niebla={0.08} fondo="#050a14" post={{bokeh: 2.5, bloom: 1.05}}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <ambientLight intensity={0.25} color="#8ab0d0" />
      <hemisphereLight args={['#e0f0ff', '#1a2030', 0.4]} />
      <directionalLight position={[2, 3, 2]} intensity={1.6} color="#fff4e8" />
      <directionalLight position={[-2, 1.5, -2]} intensity={1.2} color="#5ab0ff" />
      <pointLight position={[0, 0.8, 0.6]} intensity={sal * 1.2} distance={2.5} color={C_SAL} />
      <mesh material={mesa} position={[0, -0.02, 0]}>
        <boxGeometry args={[3.2, 0.04, 1.6]} />
      </mesh>
      <group scale={0.55}>
        <Procesados t={t} sal={sal} />
      </group>
      <Salero t={t} p={[0.52, 0.112, 0.45]} s={0.16 * (1 + sa * 0.1)} />
      <pointLight position={[0.52, 0.3, 0.6]} intensity={sa * 0.5} distance={0.6} color={C_ACENTO} />
      <Particulas t={t} n={700} centro={[0, 0.4, 0]} tam={[2, 1.2, 2]} size={0.01} op={0.45} color="#e8f4ff" vel={0.03} />
    </LienzoCola>
  );
};

/** La persona, con el corazón tranquilo; la cámara se aleja para el cierre. */
export const TomaFinal: React.FC<PropsToma & {marcas: {medico: number}}> = ({t, d, marcas}) => {
  const ang = 0.4 - (t / d) * 0.4;
  const r = 3.0 + (t / d) * 1.1;
  const pos = orbita([0, 0, 0], r, ang, 1.1 + (t / d) * 0.3);
  const mira: V3 = [0, 1.0, 0];
  const me = entre(t, marcas.medico - 0.5, marcas.medico + 0.6);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.9} niebla={0.06} fondo="#040a16" post={{bokeh: 2, bloom: 1.0}}>
      <Cam pos={suma(pos, mano(t))} mira={mira} fov={36} />
      <Luces piel={1} sano={0.2 + me * 0.3} />
      <Atleta t={t} pose={dePie(t)} piel={1} holo={0} />
      <Suelo color={C_SANO} />
      <Particulas t={t} n={900} centro={[0, 1, 0]} tam={[4, 2.4, 4]} size={0.012} op={0.45} color="#e0fff0" vel={0.04} />
    </LienzoCola>
  );
};

