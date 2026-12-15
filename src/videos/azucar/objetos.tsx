import React, {useMemo} from 'react';
import * as THREE from 'three';
import {deformar, fbm3, ruido3} from '../ayuno/anatomia';
import {Enjambre, rnd, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {brillo} from '../cola/objetos';

/**
 * Piezas 3D propias del vídeo "¿Qué le pasa a tu cuerpo si dejas el azúcar durante 30 días?":
 * terrones de azúcar, una muela con las bacterias de la caries, la superficie de la lengua con sus
 * papilas y una fresa. Todo generado por código, sin modelos externos.
 */

const memo = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};

/** Colores de la historia. */
export const C_AZUCAR = '#fff4e8';
export const C_GLUCOSA = '#9af0ff';
export const C_INSULINA = '#7dffa8';
export const C_DOPAMINA = '#ffd23a';
export const C_ANTOJO = '#ff4ab8';
export const C_ACIDO = '#c8ff3a';
export const C_GRASA = '#ffd868';
export const C_SANO = '#7dffb0';
export const C_DULCE = '#ff7ac8';

/* ------------------------------------------------------------------ terrón de azúcar */
/** Cubo de bordes redondeados con la superficie granulada del azúcar. */
export const geoTerron = memo(() => {
  const g = new THREE.BoxGeometry(1, 1, 1, 14, 14, 14);
  return deformar(g, (p) => {
    // redondea las aristas: lleva cada punto hacia una esfera redondeada
    const k = 0.42;
    const q = new THREE.Vector3(Math.max(-k, Math.min(k, p.x)), Math.max(-k, Math.min(k, p.y)), Math.max(-k, Math.min(k, p.z)));
    const d = p.clone().sub(q);
    if (d.lengthSq() > 1e-9) p.copy(q.add(d.normalize().multiplyScalar(0.08)));
    p.multiplyScalar(1 + ruido3(p.x * 22, p.y * 22, p.z * 22) * 0.025);
  });
});
export const matTerron = () =>
  new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.75, sheen: 0.8, sheenColor: new THREE.Color('#fff8f0'), emissive: '#fff0e0', emissiveIntensity: 0.12, transparent: true});

/* ------------------------------------------------------------------ muela */
/** Corona de una muela: caja redondeada con cuatro cúspides y el surco central. */
const geoCorona = memo(() => {
  const g = new THREE.SphereGeometry(1, 128, 96);
  return deformar(g, (p) => {
    const n = p.clone();
    // superelipsoide: más "cuadrada" en planta
    const e = 0.55;
    const s = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
    p.set(s(n.x) * 0.52, s(n.y) * 0.34, s(n.z) * 0.48);
    if (n.y > 0) {
      let cusp = 0;
      for (const [cx, cz] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) cusp += Math.exp(-((p.x - cx) ** 2 + (p.z - cz) ** 2) / 0.018);
      const surco = Math.exp(-(p.x * p.x) / 0.004) * 0.5 + Math.exp(-(p.z * p.z) / 0.004) * 0.5;
      p.y += (cusp * 0.09 - surco * 0.07) * Math.min(1, n.y * 2.5);
    } else {
      p.y *= 1.4;
    }
    p.addScaledVector(n, fbm3(n.x * 4, n.y * 4, n.z * 4, 3) * 0.012);
  });
});
/** Raíz: cono curvado que baja desde la corona. */
const geoRaiz = memo(() => {
  const g = new THREE.CylinderGeometry(0.13, 0.04, 0.9, 32, 24);
  return deformar(g, (p) => {
    const u = (0.45 - p.y) / 0.9;
    p.x += Math.sin(u * 1.6) * 0.06;
    p.addScaledVector(new THREE.Vector3(p.x, 0, p.z).normalize(), ruido3(p.x * 8, p.y * 8, p.z * 8) * 0.01);
  });
});

/** Muela completa con la encía. `limpia` (0..1) aclara el esmalte; `brillo` resalta el borde. */
export const Muela: React.FC<{t: number; p?: V3; s?: number; r?: V3; limpia?: number}> = ({t, p = [0, 0, 0], s = 1, r = [0, 0, 0], limpia = 0}) => {
  const mats = useMemo(
    () => ({
      esmalte: new THREE.MeshPhysicalMaterial({color: '#f4ecd8', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4, sheenColor: new THREE.Color('#fff8e8'), emissive: '#3a3020', emissiveIntensity: 0.2}),
      raiz: new THREE.MeshPhysicalMaterial({color: '#e8d4b0', roughness: 0.45, clearcoat: 0.4, transparent: true, opacity: 0.85}),
      encia: matOrgano({color: '#c8505a', color2: '#ff8a8a', vasos: '#a01a2a', vasosEsc: 4, motas: 6, borde: '#ffb0b8', bordeInt: 0.6, rug: 0.35, barniz: 1, opacidad: 0.78}),
    }),
    [],
  );
  mats.esmalte.color.set(new THREE.Color('#d8c89a').lerp(new THREE.Color('#fbf6ea'), limpia));
  mats.esmalte.emissiveIntensity = 0.12 + limpia * 0.25;
  animarMat(mats.encia, t);
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh geometry={geoCorona()} material={mats.esmalte} position={[0, 0.3, 0]} />
      {[
        [-0.2, -0.12, 0.1, 0.12],
        [0.2, -0.12, 0.1, -0.12],
        [0, -0.12, -0.15, 0],
      ].map(([x, y, z, rz], i) => (
        <mesh key={i} geometry={geoRaiz()} material={mats.raiz} position={[x, y - 0.25, z]} rotation={[z * 0.8, 0, rz]} />
      ))}
      {/* encía que abraza el cuello de la muela */}
      <mesh material={mats.encia} position={[0, -0.02, 0]} scale={[1.25, 0.55, 1.15]}>
        <sphereGeometry args={[0.5, 64, 32, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65]} />
      </mesh>
    </group>
  );
};
/** Puntos de la superficie de la corona (para las bacterias), en coordenadas de la muela (s = 1). */
export const PUNTOS_MUELA: V3[] = Array.from({length: 120}, (_, i) => {
  const a = rnd(i + 3) * Math.PI * 2;
  const rr = Math.sqrt(rnd(i + 4));
  const x = Math.cos(a) * rr * 0.42;
  const z = Math.sin(a) * rr * 0.38;
  const lado = rnd(i + 5) < 0.35;
  return lado ? [Math.cos(a) * 0.5, 0.2 + rnd(i + 6) * 0.2, Math.sin(a) * 0.46] : [x, 0.62 + Math.exp(-(x * x) / 0.004) * -0.04, z];
});

/* ------------------------------------------------------------------ lengua y papilas */
/** Superficie de la lengua (vista de cerca): plano ondulado con el surco central. */
const geoLengua = memo(() => {
  const g = new THREE.PlaneGeometry(5, 4, 220, 180);
  g.rotateX(-Math.PI / 2);
  return deformar(g, (p) => {
    p.y += -Math.exp(-(p.x * p.x) / 0.08) * 0.08 + fbm3(p.x * 1.2, 0, p.z * 1.2, 3) * 0.12 - (p.x * p.x) * 0.03;
  });
});
export const alturaLengua = (x: number, z: number) => -Math.exp(-(x * x) / 0.08) * 0.08 + fbm3(x * 1.2, 0, z * 1.2, 3) * 0.12 - x * x * 0.03;
/** Papilas fungiformes (en forma de seta) repartidas por la lengua. */
export const PAPILAS: V3[] = (() => {
  const r: V3[] = [];
  for (let i = 0; r.length < 260 && i < 2000; i++) {
    const x = (rnd(i * 2 + 1) - 0.5) * 4.2;
    const z = (rnd(i * 2 + 2) - 0.5) * 3.4;
    if (Math.abs(x) < 0.12) continue;
    r.push([x, alturaLengua(x, z), z]);
  }
  return r;
})();
const geoPapila = memo(() => {
  const g = new THREE.SphereGeometry(1, 24, 16);
  return deformar(g, (p) => {
    if (p.y < 0) p.multiplyScalar(0.55);
    p.y = p.y * 0.8 + 0.6;
  });
});

/** Lengua con papilas; `sensible` (0..1) enciende los receptores del sabor dulce. */
export const Lengua: React.FC<{t: number; sensible?: number; color?: string}> = ({t, sensible = 0, color = C_DULCE}) => {
  const mats = useMemo(
    () => ({
      lengua: matOrgano({color: '#c0505e', color2: '#ff8a96', vasos: '#8a1a2a', vasosEsc: 3, motas: 22, borde: '#ffb0c0', bordeInt: 0.5, rug: 0.5, barniz: 0.9, ondula: 0.01}),
      papila: matOrgano({color: '#e8707e', color2: '#ffb0b8', motas: 6, borde: '#ffd0e0', bordeInt: 1.0, rug: 0.35, barniz: 1}),
      receptor: brillo(color, 2.6),
    }),
    [color],
  );
  animarMat(mats.lengua, t);
  animarMat(mats.papila, t, sensible * 0.6);
  return (
    <group>
      <mesh geometry={geoLengua()} material={mats.lengua} />
      <Enjambre
        geo={geoPapila()}
        mat={mats.papila}
        n={PAPILAS.length}
        f={(i, o) => {
          const p = PAPILAS[i];
          o.position.set(p[0], p[1] - 0.02, p[2]);
          o.scale.setScalar(0.045 + rnd(i + 7) * 0.02);
        }}
      />
      {/* poros gustativos: puntos que brillan en lo alto de cada papila */}
      <Enjambre
        geo={geoPapila()}
        mat={mats.receptor}
        n={PAPILAS.length}
        f={(i, o) => {
          const p = PAPILAS[i];
          const s = 0.045 + rnd(i + 7) * 0.02;
          const parpadeo = 0.7 + 0.3 * Math.sin(t * (2 + rnd(i) * 3) + i);
          o.position.set(p[0], p[1] - 0.02 + s * 1.35, p[2]);
          o.scale.set(s * 0.4, s * 0.12, s * 0.4);
          o.scale.multiplyScalar((0.25 + sensible * 0.9) * parpadeo);
        }}
      />
    </group>
  );
};

/* ------------------------------------------------------------------ fresa */
const geoFresaCuerpo = memo(() => {
  const perfil: THREE.Vector2[] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40; // 0 = punta, 1 = arriba
    const r = Math.sin(Math.pow(u, 0.7) * Math.PI * 0.62) * 0.5 * (1 - Math.pow(u, 6) * 0.35);
    perfil.push(new THREE.Vector2(Math.max(0.001, r * 0.85), -0.7 + u * 1.25));
  }
  const g = new THREE.LatheGeometry(perfil, 96);
  return deformar(g, (p) => {
    p.addScaledVector(new THREE.Vector3(p.x, 0, p.z).normalize(), fbm3(p.x * 5, p.y * 5, p.z * 5, 2) * 0.02);
  });
});
/** Semillas sobre la superficie de la fresa (posición y normal aproximada). */
const SEMILLAS = (() => {
  const r: {p: V3; a: number}[] = [];
  for (let i = 0; i < 160; i++) {
    const u = 0.06 + (i / 160) * 0.86;
    const a = i * 2.399;
    const rad = Math.sin(Math.pow(u, 0.7) * Math.PI * 0.62) * 0.5 * (1 - Math.pow(u, 6) * 0.35);
    r.push({p: [Math.cos(a) * rad * 0.86, -0.7 + u * 1.25, Math.sin(a) * rad * 0.86], a});
  }
  return r;
})();
export const Fresa: React.FC<{t: number; p?: V3; s?: number; r?: V3; brillo?: number}> = ({t, p = [0, 0, 0], s = 1, r = [0, 0, 0], brillo: b = 0}) => {
  const mats = useMemo(
    () => ({
      cuerpo: new THREE.MeshPhysicalMaterial({color: '#d8102a', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.6, sheenColor: new THREE.Color('#ff6a7a'), emissive: '#5a0010', emissiveIntensity: 0.3}),
      semilla: new THREE.MeshPhysicalMaterial({color: '#ffd84a', roughness: 0.4, emissive: '#8a6a10', emissiveIntensity: 0.4}),
      hoja: new THREE.MeshPhysicalMaterial({color: '#2a9a3a', roughness: 0.5, sheen: 0.5, sheenColor: new THREE.Color('#8aff8a'), side: THREE.DoubleSide}),
    }),
    [],
  );
  mats.cuerpo.emissiveIntensity = 0.3 + b * 0.5;
  const semilla = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  const hoja = useMemo(() => {
    const g = new THREE.ConeGeometry(0.09, 0.32, 8, 4, true);
    g.translate(0, 0.16, 0);
    return g;
  }, []);
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh geometry={geoFresaCuerpo()} material={mats.cuerpo} />
      <Enjambre
        geo={semilla}
        mat={mats.semilla}
        n={SEMILLAS.length}
        f={(i, o) => {
          const sm = SEMILLAS[i];
          o.position.set(...sm.p);
          o.rotation.set(0, -sm.a, 0.3);
          o.scale.set(0.012, 0.02, 0.012);
        }}
      />
      {[...Array(7)].map((_, i) => (
        <mesh key={i} geometry={hoja} material={mats.hoja} position={[0, 0.53, 0]} rotation={[1.25, (i / 7) * Math.PI * 2 + t * 0.02, 0]} scale={[1.3, 1, 0.25]} />
      ))}
      <mesh material={mats.hoja} position={[0, 0.62, 0]} rotation={[0.15, 0, 0.1]}>
        <cylinderGeometry args={[0.015, 0.02, 0.18, 8]} />
      </mesh>
    </group>
  );
};
