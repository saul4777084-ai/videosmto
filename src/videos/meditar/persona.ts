import * as THREE from 'three';
import {MarchingCubes} from 'three/examples/jsm/objects/MarchingCubes.js';
import {tuboVariable} from '../ayuno/anatomia';

/**
 * Geometría del vídeo "¿Qué le pasa a tu cuerpo si meditas 10 minutos al día durante 30 días?":
 * una persona sentada con las piernas cruzadas, la espalda recta y las manos sobre las rodillas
 * (mismo método que el hombre del vídeo de la Coca-Cola: campo de distancias + marching cubes).
 * Unidades en metros: el suelo en y = 0, mira hacia +z, su lado izquierdo en +x.
 */

type V = [number, number, number];
const memo = <T,>(f: () => T) => {
  let v: T | undefined;
  return () => (v ??= f());
};

const sdCapsula = (px: number, py: number, pz: number, a: V, b: V, ra: number, rb: number) => {
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const pax = px - a[0], pay = py - a[1], paz = pz - a[2];
  const h = Math.min(1, Math.max(0, (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz)));
  const dx = pax - bax * h, dy = pay - bay * h, dz = paz - baz * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * h);
};
const sdElipsoide = (px: number, py: number, pz: number, c: V, r: V) => {
  const x = (px - c[0]) / r[0], y = (py - c[1]) / r[1], z = (pz - c[2]) / r[2];
  const k0 = Math.sqrt(x * x + y * y + z * z);
  const x1 = x / r[0], y1 = y / r[1], z1 = z / r[2];
  const k1 = Math.sqrt(x1 * x1 + y1 * y1 + z1 * z1);
  return k1 > 0 ? (k0 * (k0 - 1)) / k1 : -Math.min(r[0], r[1], r[2]);
};
const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
type Prim = (x: number, y: number, z: number) => number;
const par = (f: (s: number) => Prim, k: number) => [f(1), f(-1)].map((g) => ({f: g, k}));

/** Altura que baja el tronco al sentarse (la pelvis del hombre de pie está en y ≈ 0.935). */
const BAJA = 0.72;
const b = (y: number) => y - BAJA;

/** Puntos clave (para colocar órganos, nervio y luces). */
export const MED = {
  cabeza: [0, b(1.668), 0.004] as V,
  cerebro: [0, b(1.685), -0.005] as V,
  tronco: [0, b(1.6), -0.02] as V,
  corazon: [0.022, b(1.3), 0.035] as V,
  pulmones: [0, b(1.33), -0.005] as V,
  abdomen: [0, b(1.1), 0.02] as V,
  manoI: [0.33, 0.2, 0.3] as V,
  manoD: [-0.33, 0.2, 0.3] as V,
};

const PRIMS: {f: Prim; k: number}[] = [
  // cabeza (ligeramente inclinada hacia delante), mandíbula, mentón, nariz, orejas
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, b(1.668), 0.004], [0.08, 0.106, 0.097]), k: 0.02},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, b(1.597), 0.03], [0.064, 0.052, 0.068]), k: 0.035},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, b(1.565), 0.07], [0.03, 0.022, 0.026]), k: 0.03},
  {f: (x, y, z) => sdCapsula(x, y, z, [0, b(1.668), 0.1], [0, b(1.626), 0.116], 0.009, 0.015), k: 0.015},
  ...par((s) => (x, y, z) => sdElipsoide(x, y, z, [0.081 * s, b(1.655), -0.005], [0.012, 0.03, 0.02]), 0.01),
  // cuello y trapecios relajados
  {f: (x, y, z) => sdCapsula(x, y, z, [0, b(1.46), -0.01], [0, b(1.6), 0.0], 0.06, 0.052), k: 0.035},
  {f: (x, y, z) => sdCapsula(x, y, z, [-0.16, b(1.44), -0.03], [0.16, b(1.44), -0.03], 0.052, 0.052), k: 0.07},
  // tórax, pectorales, abdomen y pelvis
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, b(1.31), 0.0], [0.18, 0.19, 0.11]), k: 0.06},
  ...par((s) => (x, y, z) => sdElipsoide(x, y, z, [0.085 * s, b(1.355), 0.052], [0.092, 0.056, 0.046]), 0.04),
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, b(1.1), 0.014], [0.136, 0.165, 0.098]), k: 0.08},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, b(0.94), 0.0], [0.155, 0.1, 0.11]), k: 0.07},
  ...par((s) => (x, y, z) => sdElipsoide(x, y, z, [0.07 * s, b(0.9), -0.05], [0.07, 0.065, 0.065]), 0.05),
  // hombros
  ...par((s) => (x, y, z) => sdElipsoide(x, y, z, [0.2 * s, b(1.415), -0.01], [0.066, 0.06, 0.062]), 0.05),
  // brazos: el codo cae junto al cuerpo y el antebrazo descansa hacia la rodilla
  ...par((s) => (x, y, z) => sdCapsula(x, y, z, [0.205 * s, b(1.41), -0.01], [0.255 * s, 0.4, 0.04], 0.05, 0.04), 0.03),
  ...par((s) => (x, y, z) => sdCapsula(x, y, z, [0.255 * s, 0.4, 0.04], [0.32 * s, 0.215, 0.26], 0.04, 0.029), 0.025),
  // manos sobre las rodillas (palma hacia arriba) y el pulgar tocando el índice
  ...par((s) => (x, y, z) => sdElipsoide(x, y, z, [0.33 * s, 0.2, 0.31], [0.04, 0.02, 0.06]), 0.02),
  ...par((s) => (x, y, z) => sdCapsula(x, y, z, [0.305 * s, 0.21, 0.31], [0.315 * s, 0.225, 0.35], 0.011, 0.01), 0.01),
  // muslos hacia fuera y hacia delante
  ...par((s) => (x, y, z) => sdCapsula(x, y, z, [0.085 * s, 0.17, -0.01], [0.34 * s, 0.13, 0.25], 0.085, 0.056), 0.05),
  // espinillas cruzadas: una delante de la otra
  {f: (x, y, z) => sdCapsula(x, y, z, [0.34, 0.12, 0.26], [-0.12, 0.085, 0.33], 0.052, 0.034), k: 0.03},
  {f: (x, y, z) => sdCapsula(x, y, z, [-0.34, 0.12, 0.25], [0.12, 0.055, 0.17], 0.052, 0.034), k: 0.03},
  // pies, de lado bajo la rodilla contraria
  {f: (x, y, z) => sdElipsoide(x, y, z, [-0.2, 0.075, 0.32], [0.11, 0.035, 0.045]), k: 0.03},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0.2, 0.045, 0.16], [0.11, 0.035, 0.045]), k: 0.03},
];
const sdPersona = (x: number, y: number, z: number, grosor = 0) => {
  let d = 1e9;
  for (const p of PRIMS) d = smin(d, p.f(x, y, z), p.k);
  return d - grosor;
};

const CAJA = {c: [0, 0.5, 0.1] as V, m: [0.5, 0.52, 0.36] as V};
const crear = (grosor: number, res: number) => {
  const mc = new MarchingCubes(res, new THREE.MeshBasicMaterial(), false, false, 400000);
  const f = mc.field;
  const h = res / 2;
  for (let z = 0; z < res; z++) {
    const wz = CAJA.c[2] + ((z - h) / h) * CAJA.m[2];
    for (let y = 0; y < res; y++) {
      const wy = CAJA.c[1] + ((y - h) / h) * CAJA.m[1];
      for (let x = 0; x < res; x++) {
        const wx = CAJA.c[0] + ((x - h) / h) * CAJA.m[0];
        f[x + y * res + z * res * res] = -sdPersona(wx, wy, wz, grosor);
      }
    }
  }
  mc.isolation = 0;
  mc.update();
  const n = mc.count;
  const src = (mc.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
  const pos = new Float32Array(n * 3);
  const nor = new Float32Array(n * 3);
  const e = 0.0015;
  for (let i = 0; i < n; i++) {
    const x = CAJA.c[0] + src[i * 3] * CAJA.m[0];
    const y = CAJA.c[1] + src[i * 3 + 1] * CAJA.m[1];
    const z = CAJA.c[2] + src[i * 3 + 2] * CAJA.m[2];
    pos.set([x, y, z], i * 3);
    const gx = sdPersona(x + e, y, z, grosor) - sdPersona(x - e, y, z, grosor);
    const gy = sdPersona(x, y + e, z, grosor) - sdPersona(x, y - e, z, grosor);
    const gz = sdPersona(x, y, z + e, grosor) - sdPersona(x, y, z - e, grosor);
    const l = Math.hypot(gx, gy, gz) || 1;
    nor.set([gx / l, gy / l, gz / l], i * 3);
  }
  mc.geometry.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.computeBoundingSphere();
  return g;
};
export const geoMeditador = memo(() => crear(0, 150));

/** Nervio vago: del tronco del encéfalo baja por el cuello hasta el corazón y el abdomen. */
export const RUTA_VAGO: V[] = [
  [0.012, b(1.62), -0.03],
  [0.03, b(1.52), -0.01],
  [0.035, b(1.43), 0.0],
  [0.03, b(1.36), 0.02],
  [0.022, b(1.3), 0.04],
  [0.0, b(1.2), 0.03],
  [-0.02, b(1.1), 0.03],
];
export const geoVago = memo(() => tuboVariable(RUTA_VAGO, () => 0.006, 120, 10).geo);
export const curvaVago = memo(() => new THREE.CatmullRomCurve3(RUTA_VAGO.map((p) => new THREE.Vector3(...p))));
