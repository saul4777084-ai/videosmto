import * as THREE from 'three';
import {MarchingCubes} from 'three/examples/jsm/objects/MarchingCubes.js';
import {tuboVariable} from '../ayuno/anatomia';

/**
 * Geometría del vídeo "¿Qué le pasa a tu cuerpo si haces 20 sentadillas al día durante 30 días?":
 * una persona ARTICULADA (tronco con cabeza, brazos aparte, muslos, piernas y pies) para poder
 * animar la sentadilla. Cada pieza es un campo de distancias convertido en malla con marching cubes
 * (el mismo método que el hombre del vídeo de la Coca-Cola), en coordenadas locales de su
 * articulación. Unidades en metros: el suelo en y = 0, mira hacia +z, su lado izquierdo en +x.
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
type Prim = {f: (x: number, y: number, z: number) => number; k: number};
const par = (f: (s: number) => (x: number, y: number, z: number) => number, k: number): Prim[] => [f(1), f(-1)].map((g) => ({f: g, k}));

/* ------------------------------------------------------------------ medidas */

/** Altura de la articulación de la cadera de pie (pivote del tronco). */
export const CADERA = 0.94;
/** Separación lateral de las caderas. */
export const CADERA_X = 0.092;
/** Largo del muslo (cadera → rodilla) y de la pierna (rodilla → tobillo). */
export const MUSLO = 0.43;
export const PIERNA = 0.43;
/** Altura del tobillo sobre el suelo. */
export const TOBILLO = 0.08;
/** Hombros respecto a la cadera (pivote de los brazos). */
export const HOMBROS: V = [0, 1.41 - CADERA, -0.01];

/** y de pie → y local del tronco */
const u = (y: number) => y - CADERA;

/** Puntos clave en coordenadas locales del tronco (para órganos, médula y luces). */
export const TRONCO = {
  cabeza: [0, u(1.668), 0.004] as V,
  cerebro: [0, u(1.685), -0.005] as V,
  corazon: [0.022, u(1.3), 0.035] as V,
  pulmones: [0, u(1.33), -0.005] as V,
};

/* ------------------------------------------------------------------ piezas */

const P_TRONCO: Prim[] = [
  // cabeza, mandíbula, mentón, nariz, orejas
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, u(1.668), 0.004], [0.08, 0.106, 0.097]), k: 0.02},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, u(1.597), 0.03], [0.064, 0.052, 0.068]), k: 0.035},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, u(1.565), 0.07], [0.03, 0.022, 0.026]), k: 0.03},
  {f: (x, y, z) => sdCapsula(x, y, z, [0, u(1.668), 0.1], [0, u(1.626), 0.116], 0.009, 0.015), k: 0.015},
  ...par((s) => (x, y, z) => sdElipsoide(x, y, z, [0.081 * s, u(1.655), -0.005], [0.012, 0.03, 0.02]), 0.01),
  // cuello y trapecios
  {f: (x, y, z) => sdCapsula(x, y, z, [0, u(1.46), -0.01], [0, u(1.6), 0.0], 0.06, 0.052), k: 0.035},
  {f: (x, y, z) => sdCapsula(x, y, z, [-0.16, u(1.44), -0.03], [0.16, u(1.44), -0.03], 0.052, 0.052), k: 0.07},
  // tórax, pectorales, abdomen y pelvis
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, u(1.31), 0.0], [0.18, 0.19, 0.11]), k: 0.06},
  ...par((s) => (x, y, z) => sdElipsoide(x, y, z, [0.085 * s, u(1.355), 0.052], [0.092, 0.056, 0.046]), 0.04),
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, u(1.1), 0.014], [0.136, 0.165, 0.098]), k: 0.08},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, u(0.95), 0.0], [0.155, 0.1, 0.11]), k: 0.07},
  // glúteos (tapan la unión con los muslos)
  ...par((s) => (x, y, z) => sdElipsoide(x, y, z, [0.075 * s, u(0.9), -0.045], [0.08, 0.085, 0.075]), 0.05),
  // hombros
  ...par((s) => (x, y, z) => sdElipsoide(x, y, z, [0.2 * s, u(1.415), -0.01], [0.066, 0.06, 0.062]), 0.05),
];
const C_TRONCO = {c: [0, u(1.3), 0] as V, m: [0.27, 0.53, 0.2] as V};

/** Brazos estirados hacia delante (local: pivote en el centro de los hombros). */
const P_BRAZOS: Prim[] = [
  ...par((s) => (x, y, z) => sdCapsula(x, y, z, [0.2 * s, 0, 0], [0.19 * s, -0.01, 0.28], 0.05, 0.04), 0.03),
  ...par((s) => (x, y, z) => sdCapsula(x, y, z, [0.19 * s, -0.01, 0.28], [0.165 * s, -0.015, 0.52], 0.04, 0.03), 0.025),
  ...par((s) => (x, y, z) => sdElipsoide(x, y, z, [0.16 * s, -0.02, 0.585], [0.025, 0.045, 0.06]), 0.02),
];
const C_BRAZOS = {c: [0, -0.01, 0.3] as V, m: [0.27, 0.08, 0.37] as V};

/** Muslo (local: pivote en la cadera, hacia −y). */
const P_MUSLO: Prim[] = [
  {f: (x, y, z) => sdCapsula(x, y, z, [0, 0, -0.005], [0, -MUSLO, 0], 0.088, 0.054), k: 0.04},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0.005, -0.2, 0.03], [0.07, 0.17, 0.065]), k: 0.04},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, -0.19, -0.035], [0.065, 0.16, 0.06]), k: 0.04},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, -MUSLO, 0.012], [0.056, 0.058, 0.058]), k: 0.03},
];
const C_MUSLO = {c: [0, -0.21, 0] as V, m: [0.12, 0.3, 0.12] as V};

/** Pierna (local: pivote en la rodilla, hacia −y). */
const P_PIERNA: Prim[] = [
  {f: (x, y, z) => sdCapsula(x, y, z, [0, 0.01, 0.005], [0, -PIERNA, 0], 0.054, 0.034), k: 0.03},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, -0.13, -0.03], [0.054, 0.12, 0.05]), k: 0.035},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, -PIERNA, 0], [0.036, 0.035, 0.038]), k: 0.02},
];
const C_PIERNA = {c: [0, -0.21, 0] as V, m: [0.09, 0.28, 0.1] as V};

/** Pie (local: pivote en el tobillo). */
const P_PIE: Prim[] = [
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, -0.04, 0.06], [0.046, 0.034, 0.115]), k: 0.03},
  {f: (x, y, z) => sdElipsoide(x, y, z, [0, -0.035, -0.03], [0.036, 0.038, 0.04]), k: 0.03},
];
const C_PIE = {c: [0, -0.03, 0.05] as V, m: [0.07, 0.06, 0.14] as V};

const crear = (prims: Prim[], caja: {c: V; m: V}, res: number, grosor = 0) => {
  const sd = (x: number, y: number, z: number) => {
    let d = 1e9;
    for (const p of prims) d = smin(d, p.f(x, y, z), p.k);
    return d - grosor;
  };
  const mc = new MarchingCubes(res, new THREE.MeshBasicMaterial(), false, false, 300000);
  const f = mc.field;
  const h = res / 2;
  for (let z = 0; z < res; z++) {
    const wz = caja.c[2] + ((z - h) / h) * caja.m[2];
    for (let y = 0; y < res; y++) {
      const wy = caja.c[1] + ((y - h) / h) * caja.m[1];
      for (let x = 0; x < res; x++) {
        const wx = caja.c[0] + ((x - h) / h) * caja.m[0];
        f[x + y * res + z * res * res] = -sd(wx, wy, wz);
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
    const x = caja.c[0] + src[i * 3] * caja.m[0];
    const y = caja.c[1] + src[i * 3 + 1] * caja.m[1];
    const z = caja.c[2] + src[i * 3 + 2] * caja.m[2];
    pos.set([x, y, z], i * 3);
    const gx = sd(x + e, y, z) - sd(x - e, y, z);
    const gy = sd(x, y + e, z) - sd(x, y - e, z);
    const gz = sd(x, y, z + e) - sd(x, y, z - e);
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

export const geoTronco = memo(() => crear(P_TRONCO, C_TRONCO, 130));
export const geoBrazos = memo(() => crear(P_BRAZOS, C_BRAZOS, 110));
export const geoMuslo = memo(() => crear(P_MUSLO, C_MUSLO, 80));
export const geoPierna = memo(() => crear(P_PIERNA, C_PIERNA, 80));
export const geoPie = memo(() => crear(P_PIE, C_PIE, 60));

/* ------------------------------------------------------------------ nervios y vasos (locales) */

/** Médula espinal en el tronco: del cerebro a la pelvis, pegada a la espalda. */
export const RUTA_MEDULA: V[] = [
  [0, u(1.62), -0.03],
  [0, u(1.48), -0.06],
  [0, u(1.3), -0.085],
  [0, u(1.1), -0.07],
  [0, u(0.98), -0.06],
  [0, u(0.94), -0.03],
];
/** Nervio del muslo (del pivote de la cadera a la rodilla) y de la pierna. */
export const RUTA_NERVIO_MUSLO: V[] = [
  [0, 0, -0.02],
  [0.005, -0.12, -0.01],
  [0.008, -0.28, 0.0],
  [0, -MUSLO + 0.01, -0.01],
];
export const RUTA_NERVIO_PIERNA: V[] = [
  [0, 0, -0.015],
  [0.004, -0.15, -0.02],
  [0, -PIERNA + 0.02, -0.005],
];

const tubo = (r: V[], radio: number) => tuboVariable(r, () => radio, 80, 8).geo;
const curva = (r: V[]) => new THREE.CatmullRomCurve3(r.map((p) => new THREE.Vector3(...p)));
export const geoMedula = memo(() => tubo(RUTA_MEDULA, 0.007));
export const geoNervioMuslo = memo(() => tubo(RUTA_NERVIO_MUSLO, 0.004));
export const geoNervioPierna = memo(() => tubo(RUTA_NERVIO_PIERNA, 0.0035));
export const curvaMedula = memo(() => curva(RUTA_MEDULA));
export const curvaNervioMuslo = memo(() => curva(RUTA_NERVIO_MUSLO));
export const curvaNervioPierna = memo(() => curva(RUTA_NERVIO_PIERNA));

/** Arteria femoral (muslo) y tibial (pierna), algo por delante del nervio. */
export const RUTA_ARTERIA_MUSLO: V[] = [
  [0.0, 0.02, 0.02],
  [-0.01, -0.15, 0.025],
  [-0.005, -0.3, 0.0],
  [0, -MUSLO + 0.01, -0.025],
];
export const RUTA_ARTERIA_PIERNA: V[] = [
  [0, 0, -0.025],
  [0.006, -0.18, -0.01],
  [0.004, -PIERNA + 0.02, 0.01],
];
export const geoArteriaMuslo = memo(() => tubo(RUTA_ARTERIA_MUSLO, 0.006));
export const geoArteriaPierna = memo(() => tubo(RUTA_ARTERIA_PIERNA, 0.0045));
export const curvaArteriaMuslo = memo(() => curva(RUTA_ARTERIA_MUSLO));
export const curvaArteriaPierna = memo(() => curva(RUTA_ARTERIA_PIERNA));

/* ------------------------------------------------------------------ cinemática */

export type Pose = {
  /** posición del pivote de la cadera */
  pelvis: V;
  /** inclinación del tronco hacia delante (rad) */
  tronco: number;
  /** brazos respecto al tronco (rad, + hacia abajo) */
  brazos: number;
  /** por pierna [izquierda, derecha]: muslo hacia delante (rad) y flexión de rodilla (rad) */
  muslo: [number, number];
  rodilla: [number, number];
  /** ángulo del pie respecto al suelo (rad, + puntas hacia abajo); por defecto, plano */
  pie?: number;
};

/**
 * Pose de una sentadilla de profundidad q (0 de pie, 1 abajo) con los pies quietos en el suelo:
 * la pierna se inclina hacia delante, el muslo baja casi a horizontal y el tronco se inclina.
 */
export const poseSentadilla = (q: number): Pose => {
  const a = q * 0.6; // pierna respecto a la vertical
  const b = q * 1.5; // muslo respecto a la vertical
  const y = TOBILLO + PIERNA * Math.cos(a) + MUSLO * Math.cos(b);
  const z = PIERNA * Math.sin(a) - MUSLO * Math.sin(b);
  const tr = q * 0.62;
  // los brazos cuelgan de pie y se levantan al bajar
  const sube = Math.min(1, q / 0.35);
  const s = sube * sube * (3 - 2 * sube);
  return {pelvis: [0, y, z], tronco: tr, brazos: (1 - s) * 1.4 - tr * 0.85, muslo: [b, b], rodilla: [a + b, a + b]};
};

/** Profundidad de la sentadilla en el tiempo (`periodo` s por repetición, con pausa arriba). */
export const sentadilla = (t: number, periodo = 2.2, fase = 0) => {
  const f = ((((t + fase) / periodo) % 1) + 1) % 1;
  const x = Math.min(1, f / 0.85);
  return Math.pow(Math.sin(Math.PI * x), 2) * (f < 0.85 ? 1 : 0);
};

/** Paso en una escalera mecánica: las piernas suben y bajan alternándose (pelvis quieta). */
export const poseEscalon = (fase: number): Pose => {
  const e = 0.5 + 0.5 * Math.cos(fase);
  const pierna = (k: number) => ({m: 0.95 * k, r: 1.45 * k});
  const p0 = pierna(e);
  const p1 = pierna(1 - e);
  return {pelvis: [0, CADERA, 0], tronco: 0.12, brazos: 1.3, muslo: [p0.m, p1.m], rodilla: [p0.r, p1.r]};
};
