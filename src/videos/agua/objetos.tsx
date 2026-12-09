import React, {useMemo} from 'react';
import * as THREE from 'three';
import {deformar, fbm3} from '../ayuno/anatomia';
import {Enjambre, rnd, V3} from '../ayuno/escena';
import {matOrgano} from '../ayuno/shaders';
import {geoHombre} from '../cola/hombre';
import {brillo} from '../cola/objetos';

/**
 * Piezas 3D propias del vídeo "¿Qué le pasa a tu cuerpo si bebes suficiente agua cada día durante 30 días?":
 * tubo de ensayo con la orina (de oscura a clara), articulación de la rodilla con su cartílago,
 * cristales de las piedras del riñón y puntos sobre la piel para el sudor.
 */

const memo = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};

/** Colores de la historia. */
export const C_AGUA = '#5ad8ff';
export const C_AGUA2 = '#b8f0ff';
export const C_SANGRE = '#ff4a5a';
export const C_DESECHO = '#ffc84a';
export const C_CALOR = '#ff7a3a';
export const C_HUESO = '#fff2d0';
export const C_PIEDRA = '#ffb347';
export const C_AZUCAR = '#ffffff';

/** Color de la orina según la hidratación (0 = deshidratado, 1 = bien hidratado). */
export const colorOrina = (k: number) => new THREE.Color('#c8780a').lerp(new THREE.Color('#f4ec9a'), Math.max(0, Math.min(1, k)));

/** Tubo de ensayo con un líquido cuyo color cambia (`clara` 0..1). `s` = altura en m; base en el origen. */
export const Probeta: React.FC<{t: number; p?: V3; r?: V3; s?: number; clara?: number; nivel?: number}> = ({t, p = [0, 0, 0], r = [0, 0, 0], s = 1, clara = 0, nivel = 0.62}) => {
  const mats = useMemo(
    () => ({
      vidrio: new THREE.MeshPhysicalMaterial({color: '#e8f6ff', roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, emissive: '#0a2030'}),
      liquido: new THREE.MeshPhysicalMaterial({color: '#c8780a', emissive: '#c8780a', emissiveIntensity: 0.55, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.85}),
      borde: brillo('#c8f4ff', 1.6),
      burbuja: brillo('#fff8d0', 1.6),
    }),
    [],
  );
  const c = colorOrina(clara);
  mats.liquido.color.copy(c);
  mats.liquido.emissive.copy(c);
  mats.liquido.opacity = 0.9 - clara * 0.25;
  const R = 0.11;
  const H = 1;
  const alto = H * nivel;
  return (
    <group position={p} rotation={r} scale={s}>
      {/* líquido: fondo redondeado + columna */}
      <mesh material={mats.liquido} position={[0, R, 0]} renderOrder={1}>
        <sphereGeometry args={[R * 0.93, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      </mesh>
      <mesh material={mats.liquido} position={[0, R + (alto - R) / 2, 0]} renderOrder={1}>
        <cylinderGeometry args={[R * 0.93, R * 0.93, alto - R, 40, 1, false]} />
      </mesh>
      {/* menisco brillante */}
      <mesh material={mats.borde} position={[0, alto + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
        <ringGeometry args={[R * 0.86, R * 0.93, 48]} />
      </mesh>
      {/* vidrio */}
      <mesh material={mats.vidrio} position={[0, R, 0]} renderOrder={2}>
        <sphereGeometry args={[R, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      </mesh>
      <mesh material={mats.vidrio} position={[0, R + (H - R) / 2, 0]} renderOrder={2}>
        <cylinderGeometry args={[R, R, H - R, 48, 1, true]} />
      </mesh>
      <mesh material={mats.borde} position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[R * 1.02, 0.008, 8, 48]} />
      </mesh>
      {/* marcas de graduación */}
      {[0.25, 0.4, 0.55, 0.7, 0.85].map((y) => (
        <mesh key={y} material={mats.borde} position={[0, y, R * 1.005]}>
          <boxGeometry args={[0.05, 0.004, 0.002]} />
        </mesh>
      ))}
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 8, 6), [])}
        mat={mats.burbuja}
        n={24}
        f={(i, o) => {
          const f = (t * (0.12 + rnd(i) * 0.1) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          const rr = rnd(i + 3) * R * 0.75;
          o.position.set(Math.cos(a) * rr, 0.04 + f * (alto - 0.06), Math.sin(a) * rr);
          o.scale.setScalar(0.005 + rnd(i + 4) * 0.005);
        }}
      />
    </group>
  );
};

/** Hueso largo con cabeza redondeada (fémur o tibia), unidad = m. */
const geoHueso = memo(() => {
  const g = new THREE.CapsuleGeometry(0.11, 1.2, 16, 40);
  return deformar(g, (p) => {
    // epífisis más ancha en los extremos
    const e = Math.max(0, Math.abs(p.y) - 0.45) / 0.3;
    p.x *= 1 + e * 0.9;
    p.z *= 1 + e * 0.6;
    p.addScaledVector(p.clone().setY(0).normalize(), fbm3(p.x * 6, p.y * 6, p.z * 6, 3) * 0.012);
  });
});

/**
 * Articulación de la rodilla esquemática: fémur arriba, tibia abajo y el cartílago (azul, lleno de
 * agua) entre ambos. `flex` 0..1 dobla la pierna; `agua` 0..1 hincha y enciende el cartílago.
 */
export const Rodilla: React.FC<{t: number; flex?: number; agua?: number}> = ({t, flex = 0, agua = 1}) => {
  const mats = useMemo(
    () => ({
      hueso: matOrgano({color: '#d8cbb0', color2: '#f2e8d2', motas: 8, borde: '#fff2d0', bordeInt: 0.8, rug: 0.5, barniz: 0.5}),
      cartilago: new THREE.MeshPhysicalMaterial({color: '#9ae8ff', emissive: C_AGUA, emissiveIntensity: 0.6, roughness: 0.1, clearcoat: 1, transmission: 0, transparent: true, opacity: 0.75}),
      liquido: new THREE.MeshPhysicalMaterial({color: '#bff4ff', emissive: '#3ab8ff', emissiveIntensity: 0.35, roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide}),
    }),
    [],
  );
  mats.cartilago.emissiveIntensity = 0.25 + agua * 0.7;
  const ang = flex * 0.7;
  const grosor = 0.035 + agua * 0.025;
  return (
    <group>
      {/* fémur: gira alrededor de la rodilla */}
      <group rotation={[ang * 0.5, 0, 0]}>
        <mesh geometry={geoHueso()} material={mats.hueso} position={[0, 0.82, 0]} />
        <mesh material={mats.cartilago} position={[0, 0.115, 0.0]} scale={[0.3, grosor * 2.2, 0.24]}>
          <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        </mesh>
      </group>
      {/* tibia */}
      <group rotation={[-ang * 0.5, 0, 0]}>
        <mesh geometry={geoHueso()} material={mats.hueso} position={[0, -0.82, 0]} />
        <mesh material={mats.cartilago} position={[0, -0.115, 0]} scale={[0.3, grosor * 2.2, 0.24]} rotation={[Math.PI, 0, 0]}>
          <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        </mesh>
      </group>
      {/* cápsula articular con líquido sinovial */}
      <mesh material={mats.liquido} scale={[0.4, 0.3 + Math.sin(t * 1.2) * 0.005, 0.34]}>
        <sphereGeometry args={[1, 40, 24]} />
      </mesh>
    </group>
  );
};

/** Cristal irregular de una piedra del riñón. */
export const geoCristal = memo(() => deformar(new THREE.OctahedronGeometry(0.5, 1), (p) => p.multiplyScalar(0.8 + fbm3(p.x * 4, p.y * 4, p.z * 4, 2) * 0.9)));

/** Puntos sobre la superficie del cuerpo (para el sudor): posición y normal, sin la cabeza ni los pies. */
export const puntosPiel = memo(() => {
  const g = geoHombre();
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nor = g.attributes.normal as THREE.BufferAttribute;
  const lista: {p: THREE.Vector3; n: THREE.Vector3}[] = [];
  for (let i = 0; i < pos.count && lista.length < 400; i += 37) {
    const y = pos.getY(i);
    if (y < 0.45 || y > 1.62) continue;
    if (nor.getZ(i) < -0.2) continue; // solo la parte que mira a la cámara
    lista.push({p: new THREE.Vector3(pos.getX(i), y, pos.getZ(i)), n: new THREE.Vector3(nor.getX(i), nor.getY(i), nor.getZ(i))});
  }
  return lista;
});
