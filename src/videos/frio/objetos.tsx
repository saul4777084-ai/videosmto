import React, {useMemo} from 'react';
import * as THREE from 'three';
import {geoMitocondria} from '../ayuno/anatomia';
import {Enjambre, rnd, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {geoHombre} from '../cola/hombre';
import {brillo} from '../cola/objetos';

/**
 * Piezas 3D propias del vídeo "¿Qué le pasa a tu cuerpo si te duchas con agua fría cada día durante 30 días?":
 * la ducha (alcachofa y chorro), un corte de piel con sus sensores de frío y el nervio que avisa al
 * cerebro, células de grasa parda y la multitud de personas del estudio.
 */

const memo = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
const mezcla = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))).getHexString();

/** Colores de la historia. */
export const C_FRIO = '#5ad8ff';
export const C_HIELO = '#d8f6ff';
export const C_SANGRE = '#ff4a5a';
export const C_CALOR = '#ff7a3a';
export const C_NORA = '#ffd23a';
export const C_PARDA = '#c8642a';
export const C_CALMA = '#7dffb0';

/** Ducha: alcachofa en `p` y chorro que cae `alto` metros. `frio` 0..1 pasa el agua de templada a helada. */
export const Ducha: React.FC<{t: number; p?: V3; on?: number; frio?: number; alto?: number; ancho?: number; n?: number}> = ({t, p = [0, 2.05, 0.18], on = 1, frio = 1, alto = 2.05, ancho = 0.16, n = 420}) => {
  const mats = useMemo(
    () => ({
      metal: new THREE.MeshPhysicalMaterial({color: '#c8d4e0', metalness: 1, roughness: 0.18, clearcoat: 1}),
      cara: new THREE.MeshStandardMaterial({color: '#202a34', metalness: 0.6, roughness: 0.4}),
      agua: new THREE.MeshStandardMaterial({color: '#bfeaff', emissive: '#5ad8ff', emissiveIntensity: 1.2, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false}),
      gota: brillo('#e8faff', 1.6),
    }),
    [],
  );
  const c = new THREE.Color('#ffd8b0').lerp(new THREE.Color('#9ae8ff'), frio);
  mats.agua.color.copy(c);
  mats.agua.emissive.copy(new THREE.Color('#ff9a5a').lerp(new THREE.Color('#3ab8ff'), frio));
  const raya = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 5, 1), []);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 8, 6), []);
  return (
    <group>
      {/* brazo y alcachofa */}
      <mesh material={mats.metal} position={[p[0], p[1] + 0.06, p[2] - 0.2]} rotation={[Math.PI / 2 - 0.35, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.42, 16]} />
      </mesh>
      <group position={p} rotation={[0.18, 0, 0]}>
        <mesh material={mats.metal}>
          <cylinderGeometry args={[0.1, 0.06, 0.05, 40]} />
        </mesh>
        <mesh material={mats.cara} position={[0, -0.026, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.095, 40]} />
        </mesh>
      </group>
      {/* chorro: rayas finas que caen */}
      <Enjambre
        geo={raya}
        mat={mats.agua}
        n={n}
        f={(i, o) => {
          const v = 2.2 + rnd(i) * 0.8;
          const f = (t * v * 0.55 + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          const r0 = Math.sqrt(rnd(i + 3)) * 0.085;
          const r = r0 + f * ancho * (0.4 + rnd(i + 4) * 0.6);
          o.position.set(p[0] + Math.cos(a) * r, p[1] - 0.03 - f * alto, p[2] + Math.sin(a) * r + f * 0.05);
          o.scale.set(0.0018, 0.05 + rnd(i + 5) * 0.05, 0.0018);
          o.scale.multiplyScalar(on);
        }}
      />
      {/* salpicaduras en el suelo */}
      <Enjambre
        geo={esf}
        mat={mats.gota}
        n={80}
        f={(i, o) => {
          const f = (t * 1.6 + rnd(i)) % 1;
          const a = rnd(i + 1) * Math.PI * 2;
          const r = 0.05 + f * (0.15 + rnd(i + 2) * 0.2);
          o.position.set(p[0] + Math.cos(a) * r, p[1] - alto + Math.sin(f * Math.PI) * 0.06, p[2] + Math.sin(a) * r);
          o.scale.setScalar(0.004 * (1 - f) * on);
        }}
      />
    </group>
  );
};

/* ------------------------------------------------------------------ corte de piel */

/** Sensores de frío dentro de la dermis y el recorrido de su fibra nerviosa hasta el nervio principal. */
export const SENSORES: {p: V3; curva: THREE.CatmullRomCurve3}[] = (() => {
  const r: {p: V3; curva: THREE.CatmullRomCurve3}[] = [];
  for (let i = 0; i < 16; i++) {
    const x = -0.95 + (i % 8) * 0.25 + (rnd(i + 70) - 0.5) * 0.1;
    const z = (Math.floor(i / 8) - 0.5) * 0.45 + (rnd(i + 71) - 0.5) * 0.12;
    const p: V3 = [x, -0.13 - rnd(i + 72) * 0.05, z];
    const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(...p), new THREE.Vector3(x, -0.32, z * 0.7), new THREE.Vector3(x * 0.6 + 0.4, -0.46, z * 0.25), new THREE.Vector3(1.6, -0.5, 0)], false, 'centripetal');
    r.push({p, curva});
  }
  return r;
})();

const geoGrasaPiel = memo(() => {
  const g = new THREE.SphereGeometry(1, 20, 14);
  return g;
});

/**
 * Bloque de piel en corte (epidermis, dermis con vasos y grasa debajo) de 2.4 × 1.0 m, con la
 * superficie en y = 0. `sensores` 0..1 enciende los receptores de frío; `vasos` 0..1 es el calibre
 * de los vasos de la dermis (1 = abiertos, rojos; 0 = cerrados).
 */
export const PielCorte: React.FC<{t: number; sensores?: number; vasos?: number; helada?: number}> = ({t, sensores = 0, vasos = 1, helada = 0}) => {
  const mats = useMemo(
    () => ({
      epi: matOrgano({color: '#e8b49a', color2: '#f8d4c0', motas: 9, borde: '#bfefff', bordeInt: 0.9, rug: 0.55, barniz: 0.6}),
      dermis: matOrgano({color: '#d8807a', color2: '#f0a8a0', vasos: '#a8203a', vasosEsc: 5, motas: 6, borde: '#ffb0a0', bordeInt: 0.5, rug: 0.5, barniz: 0.4, opacidad: 0.88}),
      grasa: matOrgano({color: '#e8c060', color2: '#f8e0a0', motas: 3, borde: '#ffe0a0', bordeInt: 0.8, rug: 0.25, barniz: 1, opacidad: 0.9}),
      vaso: matOrgano({color: '#b0101e', color2: '#ff5a5a', motas: 2, borde: '#ff8a7a', bordeInt: 1.1, rug: 0.3, barniz: 1}),
      nervio: matOrgano({color: '#e8e0b0', color2: '#fff8d8', motas: 3, borde: '#ffffff', bordeInt: 0.7, rug: 0.4}),
      sensor: new THREE.MeshStandardMaterial({color: '#7ad8ff', emissive: C_FRIO, emissiveIntensity: 0.2, roughness: 0.3, toneMapped: false}),
    }),
    [],
  );
  animarMat(mats.epi, t, 0, helada * 0.2);
  animarMat(mats.dermis, t, 0.1 * vasos);
  animarMat(mats.grasa, t);
  animarMat(mats.vaso, t, 0.2 * vasos);
  animarMat(mats.nervio, t, sensores * 0.4);
  mats.sensor.emissiveIntensity = 0.3 + sensores * 3.5 * (0.8 + 0.2 * Math.sin(t * 9));
  mats.epi.color.set(mezcla('#e8b49a', '#c8d8ec', helada * 0.6));
  const nervios = useMemo(() => SENSORES.map((s) => new THREE.TubeGeometry(s.curva, 40, 0.008, 6, false)), []);
  const troncal = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.2, -0.47, 0), new THREE.Vector3(1.0, -0.49, 0), new THREE.Vector3(1.8, -0.5, 0)]), 30, 0.03, 10, false), []);
  // capilares de la dermis: tubos horizontales ondulados
  const capilares = useMemo(
    () =>
      [-0.3, 0, 0.3].map((z, j) => {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 12; i++) pts.push(new THREE.Vector3(-1.2 + i * 0.2, -0.22 - Math.sin(i * 1.3 + j) * 0.05, z + Math.cos(i * 0.9 + j) * 0.05));
        return new THREE.CatmullRomCurve3(pts);
      }),
    [],
  );
  const cal = 0.012 + vasos * 0.022;
  return (
    <group>
      <mesh material={mats.epi} position={[0, -0.04, 0]}>
        <boxGeometry args={[2.4, 0.08, 1.0, 60, 2, 30]} />
      </mesh>
      <mesh material={mats.dermis} position={[0, -0.3, 0]}>
        <boxGeometry args={[2.4, 0.44, 1.0, 40, 8, 20]} />
      </mesh>
      {/* lóbulos de grasa */}
      <Enjambre
        geo={geoGrasaPiel()}
        mat={mats.grasa}
        n={48}
        f={(i, o) => {
          o.position.set(-1.05 + (i % 12) * 0.19 + (rnd(i) - 0.5) * 0.04, -0.66 - Math.floor(i / 24) * 0.15, (Math.floor(i / 12) % 2 - 0.5) * 0.48 + (rnd(i + 1) - 0.5) * 0.06);
          o.scale.set(0.1, 0.08 + rnd(i + 2) * 0.02, 0.22);
        }}
      />
      <TubosCalibre curvas={capilares} radio={cal} mat={mats.vaso} />
      {nervios.map((g, i) => (
        <mesh key={i} geometry={g} material={mats.nervio} />
      ))}
      <mesh geometry={troncal} material={mats.nervio} />
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 16, 12), [])}
        mat={mats.sensor}
        n={SENSORES.length}
        f={(i, o) => {
          o.position.set(...SENSORES[i].p);
          o.scale.setScalar(0.03 * (1 + sensores * 0.25 * Math.sin(t * 8 + i)));
        }}
      />
    </group>
  );
};

/** Capilares cuyo radio cambia: tubo de radio 1 escalado por anillos (se reconstruye solo si cambia mucho). */
const TubosCalibre: React.FC<{curvas: THREE.CatmullRomCurve3[]; radio: number; mat: THREE.Material}> = ({curvas, radio, mat}) => {
  const r = Math.round(radio * 400) / 400;
  const geos = useMemo(() => curvas.map((c) => new THREE.TubeGeometry(c, 80, r, 10, false)), [curvas, r]);
  return (
    <>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} material={mat} />
      ))}
    </>
  );
};

/* ------------------------------------------------------------------ grasa parda */

/** Centros de las células de grasa parda (racimo). */
export const CELULAS_PARDAS: V3[] = (() => {
  const r: V3[] = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r.push([(j - 1.5) * 1.15 + (i % 2) * 0.55, (i - 1) * 1.0, -0.4 + (rnd(i * 4 + j + 40) - 0.5) * 0.6]);
  return r;
})();

/**
 * Racimo de células de grasa parda: muchas gotitas de grasa y muchas mitocondrias que, al activarse
 * (`activa` 0..1), se encienden de naranja y desprenden calor.
 */
export const GrasaParda: React.FC<{t: number; activa?: number}> = ({t, activa = 0}) => {
  const mats = useMemo(
    () => ({
      celula: matOrgano({color: '#a0502a', color2: '#d88050', motas: 3, borde: '#ffb070', bordeInt: 1.1, rug: 0.25, barniz: 1, opacidad: 0.42, ondula: 0.012}),
      gota: matOrgano({color: '#e8c050', color2: '#ffe090', motas: 2, borde: '#fff0a0', bordeInt: 0.8, rug: 0.15, barniz: 1}),
      mito: new THREE.MeshStandardMaterial({color: '#d86a3a', emissive: '#ff6a1a', emissiveIntensity: 0.2, roughness: 0.4, toneMapped: false}),
      nucleo: matOrgano({color: '#6a3a8a', color2: '#9a5ab8', motas: 5, borde: '#c89aff', bordeInt: 0.6}),
    }),
    [],
  );
  mats.celula.depthWrite = false;
  animarMat(mats.celula, t, activa * 0.3);
  animarMat(mats.gota, t);
  animarMat(mats.nucleo, t);
  mats.mito.emissiveIntensity = 0.2 + activa * 2.6 * (0.85 + 0.15 * Math.sin(t * 5));
  const esf = useMemo(() => new THREE.SphereGeometry(1, 20, 14), []);
  const N = CELULAS_PARDAS.length;
  return (
    <group>
      {CELULAS_PARDAS.map((p, i) => (
        <group key={i} position={p}>
          <mesh material={mats.celula} scale={[0.52, 0.46, 0.48]} renderOrder={2}>
            <sphereGeometry args={[1, 40, 28]} />
          </mesh>
          <mesh material={mats.nucleo} position={[0.2, 0.12, 0.18]} scale={0.09}>
            <sphereGeometry args={[1, 20, 14]} />
          </mesh>
        </group>
      ))}
      {/* gotitas de grasa: varias pequeñas por célula (en la grasa blanca sería una sola grande) */}
      <Enjambre
        geo={esf}
        mat={mats.gota}
        n={N * 7}
        f={(i, o) => {
          const c = CELULAS_PARDAS[i % N];
          const k = Math.floor(i / N);
          const a = rnd(i + 5) * Math.PI * 2;
          const b = (rnd(i + 6) - 0.5) * 2;
          const r = 0.12 + rnd(i + 7) * 0.18;
          o.position.set(c[0] + Math.cos(a) * r * Math.sqrt(1 - b * b), c[1] + b * r * 0.8, c[2] + Math.sin(a) * r * Math.sqrt(1 - b * b));
          o.scale.setScalar((0.07 + rnd(i + k) * 0.05) * (1 - activa * 0.25));
        }}
      />
      <Enjambre
        geo={geoMitocondria()}
        mat={mats.mito}
        n={N * 10}
        f={(i, o) => {
          const c = CELULAS_PARDAS[i % N];
          const a = rnd(i + 15) * Math.PI * 2 + t * 0.1;
          const b = (rnd(i + 16) - 0.5) * 1.6;
          const r = 0.3 + rnd(i + 17) * 0.1;
          o.position.set(c[0] + Math.cos(a) * r * 0.9, c[1] + b * 0.25, c[2] + Math.sin(a) * r * 0.85);
          o.rotation.set(i, a, t * 0.3 + i);
          o.scale.setScalar(0.07);
        }}
      />
    </group>
  );
};

/* ------------------------------------------------------------------ multitud del estudio */

export const FILAS = 6;
export const COLUMNAS = 8;
/** Dos grupos de personas (izquierda: ducha caliente; derecha: final con agua fría). */
export const PERSONAS: {p: V3; grupo: 0 | 1; k: number}[] = (() => {
  const r: {p: V3; grupo: 0 | 1; k: number}[] = [];
  for (const g of [0, 1] as const)
    for (let f = 0; f < FILAS; f++)
      for (let c = 0; c < COLUMNAS / 2; c++) {
        const x = (g === 0 ? -1 : 1) * (0.55 + c * 0.42) + (rnd(f * 9 + c + g * 50) - 0.5) * 0.06;
        r.push({p: [x, 0, -f * 0.5], grupo: g, k: rnd(f * 13 + c * 7 + g * 101)});
      }
  return r;
})();

/**
 * Personas como siluetas holográficas instanciadas. `color(i)` decide el color de cada una.
 */
export const Multitud: React.FC<{t: number; color: (i: number) => string; s?: number}> = ({t, color, s = 0.32}) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.5, metalness: 0.1, toneMapped: false}), []);
  return (
    <Enjambre
      geo={geoHombre()}
      mat={mat}
      n={PERSONAS.length}
      color={color}
      f={(i, o) => {
        const q = PERSONAS[i];
        o.position.set(q.p[0], q.p[1] + Math.sin(t * 1.5 + i) * 0.004, q.p[2]);
        o.rotation.set(0, (q.grupo === 0 ? 0.12 : -0.12) + Math.sin(t * 0.7 + i) * 0.05, 0);
        o.scale.setScalar(s);
      }}
    />
  );
};
