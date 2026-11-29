import React, {useMemo} from 'react';
import * as THREE from 'three';
import {geoBronquios, geoPulmon, molecula} from '../ayuno/anatomia';
import {Enjambre, respira, rnd, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {geoHombre} from '../cola/hombre';

/**
 * Piezas 3D propias del vídeo "¿Qué le pasa a tu cuerpo si dejas de fumar hoy?": cigarrillo con
 * brasa y humo, pulmones que pasan de grises a rosados, moléculas de nicotina, monóxido de carbono
 * y oxígeno, y puntos repartidos por dentro del cuerpo (para el oxígeno y la nicotina que se va).
 */

type V = [number, number, number];
const memo = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};

/** Colores de la historia. */
export const C_NICOTINA = '#c8e05a';
export const C_CO = '#9aa0b8';
export const C_OXIGENO = '#5ad8ff';
export const C_SANO = '#ff8aa8';

/* ------------------------------------------------------------------ cigarrillo */
/** Cigarrillo a lo largo de +x (longitud 1, base del filtro en x = 0). */
const R_CIG = 0.055;
export const FILTRO = 0.3;

const texPapel = (() => {
  let tx: THREE.CanvasTexture | null = null;
  return () => {
    if (tx) return tx;
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 64;
    const g = cv.getContext('2d')!;
    g.fillStyle = '#d89a58';
    g.fillRect(0, 0, 512, 64);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(${rnd(i) > 0.5 ? '120,60,20' : '250,200,140'},0.35)`;
      g.beginPath();
      g.arc(rnd(i + 1) * 512, rnd(i + 2) * 64, 1 + rnd(i + 3) * 2.5, 0, Math.PI * 2);
      g.fill();
    }
    tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  };
})();

/** Humo: esferas instanciadas cuyo borde se difumina (sin contorno de burbuja). */
const matHumo = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {uC: {value: new THREE.Color('#c4c8d4')}, uOp: {value: 0.16}},
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uC; uniform float uOp; varying vec3 vN; varying vec3 vV;
      void main(){ float a = pow(abs(dot(normalize(vN), normalize(vV))), 2.2) * uOp; gl_FragColor = vec4(uC, a); }`,
  });

/**
 * `largo` = longitud total en metros; `consumo` = parte del tabaco ya fumada (0..1);
 * `brasa` = intensidad de la brasa (0 = apagado); `humo` = cantidad de humo.
 */
export const Cigarrillo: React.FC<{t: number; p?: V3; r?: V3; largo?: number; consumo?: number; brasa?: number; humo?: number}> = ({
  t,
  p = [0, 0, 0],
  r = [0, 0, 0],
  largo = 0.085,
  consumo = 0.25,
  brasa = 1,
  humo = 1,
}) => {
  const mats = useMemo(
    () => ({
      papel: new THREE.MeshPhysicalMaterial({color: '#f4f0ea', roughness: 0.6, sheen: 0.4, emissive: '#1a1814'}),
      filtro: new THREE.MeshPhysicalMaterial({map: texPapel(), roughness: 0.55, sheen: 0.3}),
      ceniza: new THREE.MeshStandardMaterial({color: '#6a6660', roughness: 1}),
      brasa: new THREE.MeshStandardMaterial({color: '#ff5a1a', emissive: '#ff3a0a', emissiveIntensity: 3, toneMapped: false}),
      humo: matHumo(),
    }),
    [],
  );
  const parp = 0.75 + 0.25 * Math.sin(t * 2.3) * Math.sin(t * 5.1 + 1);
  mats.brasa.emissiveIntensity = 0.2 + 3.2 * brasa * parp;
  mats.brasa.color.set(brasa > 0.1 ? '#ff5a1a' : '#4a4440');
  const esfera = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  const fin = FILTRO + (1 - FILTRO) * (1 - consumo);
  const tab = fin - FILTRO;
  // humo en coordenadas del cigarrillo (escalado por `largo`): sube en -y del mundo aproximadamente
  return (
    <group position={p} rotation={r}>
      <group scale={largo}>
        <mesh material={mats.filtro} position={[FILTRO / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[R_CIG, R_CIG, FILTRO, 24]} />
        </mesh>
        <mesh material={mats.papel} position={[FILTRO + tab / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[R_CIG, R_CIG, tab, 24]} />
        </mesh>
        <mesh material={mats.brasa} position={[fin + 0.012, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[R_CIG * 0.96, R_CIG * 0.9, 0.025, 24]} />
        </mesh>
        <mesh material={mats.ceniza} position={[fin + 0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[R_CIG * 0.8, R_CIG * 0.92, 0.035, 16]} />
        </mesh>
        {brasa > 0.1 && <pointLight position={[fin + 0.05, 0, 0]} intensity={0.08 * brasa * parp} distance={0.25} color="#ff6a2a" />}
      </group>
      {humo > 0.01 && (
        <Enjambre
          geo={esfera}
          mat={mats.humo}
          n={80}
          f={(i, o) => {
            const f = (t * (0.16 + rnd(i) * 0.08) + rnd(i + 1)) % 1;
            const a = rnd(i + 2) * Math.PI * 2;
            const ond = Math.sin(t * 1.1 + f * 7 + i * 0.3) * 0.025 * f;
            o.position.set((fin + 0.05) * largo + Math.cos(a) * f * 0.03 + ond, f * 0.32, Math.sin(a) * f * 0.03 + ond * 0.6);
            o.scale.setScalar((0.004 + f * 0.035) * Math.sin(Math.PI * Math.min(1, f * 1.1)) * humo);
          }}
        />
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ pulmones (de fumador a sanos) */
const GRIS = {c: new THREE.Color('#3e3a3a'), c2: new THREE.Color('#6a6462'), v: new THREE.Color('#0e0a08'), b: new THREE.Color('#8a90a0')};
const ROSA = {c: new THREE.Color('#d8828a'), c2: new THREE.Color('#f4b4b4'), v: new THREE.Color('#9a3048'), b: new THREE.Color('#ffc0d0')};
/**
 * Pulmones con bronquios. `sano` 0 = grises y moteados de hollín, 1 = rosados y luminosos.
 * `aire` amplía la respiración (0..1).
 */
export const PulmonesF: React.FC<{t: number; p?: V3; s?: number | V3; r?: V3; op?: number; sano?: number; aire?: number; brillo?: number}> = ({
  t,
  p = [0, 0, 0],
  s = 1,
  r = [0, 0, 0],
  op = 0.95,
  sano = 0,
  aire = 0,
  brillo = 1,
}) => {
  const mats = useMemo(
    () => ({
      tejido: matOrgano({color: '#c87a80', color2: '#e8a8a8', vasos: '#7a2a40', vasosEsc: 7, motas: 9, borde: '#9ad8ff', bordeInt: 1.1, ondula: 0.003, rug: 0.6, barniz: 0.4, opacidad: op}),
      bronquio: matOrgano({color: '#e8d8d0', color2: '#f8ece4', motas: 4, borde: '#bfe8ff', bordeInt: 0.6, rug: 0.5}),
    }),
    [op],
  );
  const u = mats.tejido.userData.u as Record<string, {value: THREE.Color | number}>;
  mats.tejido.color.lerpColors(GRIS.c, ROSA.c, sano);
  (u.uColor2.value as THREE.Color).lerpColors(GRIS.c2, ROSA.c2, sano);
  (u.uVasos.value as THREE.Color).lerpColors(GRIS.v, ROSA.v, sano);
  (u.uBorde.value as THREE.Color).lerpColors(GRIS.b, ROSA.b, sano);
  mats.tejido.sheenColor.lerpColors(GRIS.c2, ROSA.c2, sano).multiplyScalar(0.6 + 0.6 * sano);
  mats.tejido.sheen = 0.15 + 0.2 * sano;
  u.uVasosEsc.value = 7 + (1 - sano) * 11;
  u.uBordeInt.value = (0.45 + sano * 0.85) * brillo;
  const resp = respira(t) * (1 + aire * 1.2);
  animarMat(mats.tejido, t, resp * 0.2 * (0.4 + sano));
  animarMat(mats.bronquio, t);
  const k = 1 + resp * 0.055;
  const izq = useMemo(() => geoPulmon(1), []);
  const der = useMemo(() => geoPulmon(-1), []);
  return (
    <group position={p} rotation={r} scale={s as never}>
      <group scale={[k, 1 + resp * 0.03, k]}>
        <mesh geometry={izq} material={mats.tejido} position={[0.3, 0, 0]} />
        <mesh geometry={der} material={mats.tejido} position={[-0.3, 0, 0]} scale={[1.05, 1, 1]} />
        <group position={[0, 0.0, -0.02]}>
          {geoBronquios().map((g, i) => (
            <mesh key={i} geometry={g} material={mats.bronquio} />
          ))}
        </group>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ moléculas */
/** Nicotina: anillo de piridina (6) unido a un anillo de pirrolidina (5) con un metilo. */
export const geoNicotina = memo(() => {
  const at: [V, number][] = [];
  const en: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    at.push([[Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0], i === 3 ? 0.17 : 0.15]);
    en.push([i, (i + 1) % 6]);
  }
  const c: V = [1.18, 0.05, 0.12];
  const ini = at.length;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI;
    at.push([[c[0] + Math.cos(a) * 0.36, c[1] + Math.sin(a) * 0.36, c[2] + (i % 2 ? 0.1 : -0.1)], i === 1 ? 0.17 : 0.15]);
    en.push([ini + i, ini + ((i + 1) % 5)]);
  }
  en.push([0, ini]);
  at.push([[c[0] - 0.05, c[1] - 0.78, c[2]], 0.13]);
  en.push([ini + 1, at.length - 1]);
  const g = molecula(at, en);
  g.center();
  return g;
});

/** Monóxido de carbono: dos átomos. */
export const geoCO = memo(() => {
  const g = molecula([[[-0.2, 0, 0], 0.26], [[0.2, 0, 0], 0.22]], [[0, 1]]);
  g.center();
  return g;
});
/** Oxígeno (O₂). */
export const geoO2 = memo(() => {
  const g = molecula([[[-0.2, 0, 0], 0.24], [[0.2, 0, 0], 0.24]], [[0, 1]]);
  g.center();
  return g;
});

/* ------------------------------------------------------------------ puntos dentro del cuerpo */
/** Puntos repartidos por el interior del hombre (unos milímetros por debajo de la piel hacia dentro). */
export const puntosCuerpo = memo(() => {
  const g = geoHombre();
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const out: THREE.Vector3[] = [];
  const n = pos.count;
  for (let i = 0; out.length < 1400 && i < 40000; i++) {
    const k = Math.floor(rnd(i * 3 + 11) * n);
    const v = new THREE.Vector3().fromBufferAttribute(pos, k);
    const m = new THREE.Vector3().fromBufferAttribute(nor, k);
    if (v.y < 0.08) continue;
    v.addScaledVector(m, -(0.006 + rnd(i * 3 + 12) * 0.03));
    out.push(v);
  }
  return out;
});

/** Pulso de luz que viaja (para "llega el oxígeno"): 0..1 según la distancia al foco y al frente. */
export const frente = (d: number, radio: number, ancho = 0.12) => Math.max(0, Math.min(1, (radio - d) / ancho));
