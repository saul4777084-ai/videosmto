import React, {useMemo} from 'react';
import * as THREE from 'three';
import {molecula} from '../ayuno/anatomia';
import {Enjambre, rnd, V3} from '../ayuno/escena';
import {brillo} from '../cola/objetos';

/**
 * Piezas 3D propias del vídeo "¿Qué le pasa a tu cuerpo si dejas el alcohol durante 30 días?":
 * copa de vino, vaso de cerveza con espuma y burbujas, molécula de etanol y hormona antidiurética.
 */

type V = [number, number, number];
const memo = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};

/** Colores de la historia. */
export const C_ALCOHOL = '#ffb347';
export const C_AGUA = '#5ad8ff';
export const C_ADH = '#c08aff';
export const C_SANO = '#7dffb0';
export const C_VINO = '#c8183a';

const vidrio = () =>
  new THREE.MeshPhysicalMaterial({color: '#eef8ff', roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, emissive: '#0a1a2a'});

/* ------------------------------------------------------------------ copa de vino */
/** Perfil de la copa (altura 1, base en y = 0): pie, tallo y cáliz. */
const radioCaliz = (y: number) => {
  const u = (y - 0.46) / 0.54; // 0 en el fondo del cáliz, 1 en el borde
  return 0.03 + 0.3 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62) - 0.04 * u * u;
};
const perfilCopa = () => {
  const p: THREE.Vector2[] = [new THREE.Vector2(0.0001, 0), new THREE.Vector2(0.3, 0), new THREE.Vector2(0.3, 0.012), new THREE.Vector2(0.06, 0.03), new THREE.Vector2(0.025, 0.06), new THREE.Vector2(0.022, 0.42), new THREE.Vector2(0.03, 0.46)];
  for (let i = 1; i <= 30; i++) {
    const y = 0.46 + (i / 30) * 0.54;
    p.push(new THREE.Vector2(radioCaliz(y), y));
  }
  return p;
};
const perfilVino = (nivel: number) => {
  const tope = 0.47 + (0.82 - 0.47) * nivel;
  const p: THREE.Vector2[] = [new THREE.Vector2(0.0001, 0.47)];
  for (let i = 0; i <= 20; i++) {
    const y = 0.47 + (i / 20) * (tope - 0.47);
    p.push(new THREE.Vector2(radioCaliz(y) * 0.94, y));
  }
  p.push(new THREE.Vector2(0.0001, tope));
  return p;
};
const geoCopa = memo(() => new THREE.LatheGeometry(perfilCopa(), 64));
const cacheVino = new Map<number, THREE.BufferGeometry>();
const geoVino = (nivel: number) => {
  const k = Math.round(Math.max(0, Math.min(1, nivel)) * 40);
  if (!cacheVino.has(k)) cacheVino.set(k, new THREE.LatheGeometry(perfilVino(k / 40), 48));
  return cacheVino.get(k)!;
};

/** Copa de vino tinto. `s` = altura en metros; `nivel` = vino (0..1). */
export const Copa: React.FC<{t: number; p?: V3; r?: V3; s?: number; nivel?: number; op?: number; brillo?: number}> = ({t, p = [0, 0, 0], r = [0, 0, 0], s = 0.17, nivel = 0.7, op = 1, brillo: b = 1}) => {
  const mats = useMemo(
    () => ({
      vidrio: vidrio(),
      vino: new THREE.MeshPhysicalMaterial({color: '#6a0618', emissive: '#4a0410', emissiveIntensity: 1, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.88}),
      destello: brillo('#ffd8e0', 2),
    }),
    [],
  );
  mats.vidrio.opacity = 0.22 * op;
  mats.vino.opacity = 0.88 * op;
  mats.vino.emissiveIntensity = 0.6 + 0.6 * b;
  return (
    <group position={p} rotation={r} scale={s}>
      {nivel > 0.01 && <mesh geometry={geoVino(nivel)} material={mats.vino} renderOrder={1} />}
      <mesh geometry={geoCopa()} material={mats.vidrio} renderOrder={2} />
      <mesh material={mats.destello} position={[0.18, 0.78 + Math.sin(t) * 0.01, 0.14]} scale={0.012 * op}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ vaso de cerveza */
const perfilJarra = (k: number, desde: number, hasta: number, tapa: boolean) => {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0.0001, desde)];
  const N = 30;
  for (let i = 0; i <= N; i++) {
    const y = desde + (i / N) * (hasta - desde);
    pts.push(new THREE.Vector2((0.27 + y * 0.09 + 0.012 * Math.sin(y * 9)) * k, y));
  }
  if (tapa) pts.push(new THREE.Vector2(0.0001, hasta));
  return pts;
};
const geoJarra = memo(() => new THREE.LatheGeometry(perfilJarra(1, 0, 1, false), 56));
const geoBirra = memo(() => new THREE.LatheGeometry(perfilJarra(0.93, 0.07, 0.8, true), 48));
const geoEspuma = memo(() => {
  const g = new THREE.LatheGeometry(perfilJarra(0.95, 0.8, 0.93, true), 48);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > 0.9) pos.setY(i, y + 0.012 * Math.sin(pos.getX(i) * 40) * Math.cos(pos.getZ(i) * 37));
  }
  g.computeVertexNormals();
  return g;
});

/** Vaso de cerveza con espuma y burbujas. `s` = altura en metros. */
export const Cerveza: React.FC<{t: number; p?: V3; r?: V3; s?: number; op?: number}> = ({t, p = [0, 0, 0], r = [0, 0, 0], s = 0.16, op = 1}) => {
  const mats = useMemo(
    () => ({
      vidrio: vidrio(),
      birra: new THREE.MeshPhysicalMaterial({color: '#e8a020', emissive: '#a05a08', emissiveIntensity: 0.9, roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.8}),
      espuma: new THREE.MeshPhysicalMaterial({color: '#fff6e0', emissive: '#6a5a40', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#ffffff'), transparent: true, opacity: 0.97}),
      burbuja: brillo('#fff0c0', 1.6),
    }),
    [],
  );
  mats.vidrio.opacity = 0.22 * op;
  mats.birra.opacity = 0.8 * op;
  mats.espuma.opacity = 0.97 * op;
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh geometry={geoBirra()} material={mats.birra} renderOrder={1} />
      <mesh geometry={geoEspuma()} material={mats.espuma} renderOrder={1} />
      <mesh geometry={geoJarra()} material={mats.vidrio} renderOrder={2} />
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 8, 6), [])}
        mat={mats.burbuja}
        n={40}
        f={(i, o) => {
          const f = (t * (0.25 + rnd(i) * 0.2) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          const rr = 0.22 * Math.sqrt(rnd(i + 3));
          o.position.set(Math.cos(a) * rr, 0.1 + f * 0.68, Math.sin(a) * rr);
          o.scale.setScalar((0.006 + rnd(i + 4) * 0.008) * op);
        }}
      />
    </group>
  );
};

/* ------------------------------------------------------------------ moléculas */
/** Etanol (CH₃–CH₂–OH): dos carbonos, un oxígeno y sus hidrógenos. */
export const geoEtanol = memo(() => {
  const at: [V, number][] = [
    [[-0.42, 0, 0], 0.2], // C1
    [[0.12, 0.2, 0], 0.2], // C2
    [[0.62, -0.08, 0], 0.19], // O
    [[0.98, 0.14, 0], 0.11], // H del OH
    [[-0.5, -0.38, 0.22], 0.11],
    [[-0.78, 0.22, 0.08], 0.11],
    [[-0.44, -0.12, -0.42], 0.11],
    [[0.16, 0.42, 0.36], 0.11],
    [[0.1, 0.5, -0.32], 0.11],
  ];
  const en: [number, number][] = [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [1, 7], [1, 8]];
  const g = molecula(at, en);
  g.center();
  return g;
});

/** Hormona antidiurética (vasopresina): anillo de seis aminoácidos y una cola de tres. */
export const geoADH = memo(() => {
  const at: [V, number][] = [];
  const en: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    at.push([[Math.cos(a) * 0.45, Math.sin(a) * 0.45, i % 2 ? 0.08 : -0.08], 0.17]);
    en.push([i, (i + 1) % 6]);
  }
  for (let i = 0; i < 3; i++) {
    at.push([[0.75 + i * 0.38, -0.1 - (i % 2) * 0.2, 0.05], 0.15]);
    en.push([i === 0 ? 0 : at.length - 2, at.length - 1]);
  }
  const g = molecula(at, en);
  g.center();
  return g;
});

/** Molécula de agua algo más gorda que la de geoAgua, para verse de lejos. */
export const geoGotaAgua = memo(() => {
  const g = molecula([[[0, 0, 0], 0.24], [[0.26, 0.19, 0], 0.14], [[-0.26, 0.19, 0], 0.14]], [[0, 1], [0, 2]]);
  g.center();
  return g;
});
