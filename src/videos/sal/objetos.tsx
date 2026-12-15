import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Enjambre, rnd, V3} from '../ayuno/escena';
import {brillo} from '../cola/objetos';

/**
 * Piezas 3D propias del vídeo "¿Qué le pasa a tu cuerpo si reduces la sal durante 30 días?":
 * el salero, los cristales de sal (cubos, como los de verdad), los alimentos procesados y los
 * colores de la historia. La persona es la del vídeo de las sentadillas.
 */

export const C_SAL = '#f4fbff';
export const C_AGUA = '#3ab0ff';
export const C_PRESION = '#ff4a3a';
export const C_SANO = '#5affb0';
export const C_GUSTO = '#ffd07a';
export const C_ACENTO = '#9ae8ff';

/** Cristal de sal: cubo con las aristas algo redondeadas. */
export const geoCubo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const b = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3);
    const p = b.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const r = v.clone().normalize().multiplyScalar(0.62);
      v.lerp(r, 0.18);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    b.computeVertexNormals();
    g = b;
    return g;
  };
})();

export const matSal = () => new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.15, transmission: 0.3, thickness: 0.5, clearcoat: 1, emissive: '#9ad8ff', emissiveIntensity: 0.35});

/** Salero de cristal con tapa metálica; `inclina` lo gira y deja caer granos (`caen` 0..1). */
export const Salero: React.FC<{t: number; p?: V3; s?: number; inclina?: number; caen?: number; lleno?: number}> = ({t, p = [0, 0, 0], s = 1, inclina = 0, caen = 0, lleno = 0.6}) => {
  const mats = useMemo(
    () => ({
      vidrio: new THREE.MeshPhysicalMaterial({color: '#e8f6ff', roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, emissive: '#0a1a2a'}),
      tapa: new THREE.MeshStandardMaterial({color: '#c8ccd8', metalness: 1, roughness: 0.25, emissive: '#1a1c24'}),
      agujero: new THREE.MeshBasicMaterial({color: '#05060a'}),
      sal: new THREE.MeshPhysicalMaterial({color: '#f4f8ff', roughness: 0.6, sheen: 1, sheenColor: new THREE.Color('#ffffff'), emissive: '#3a4a5a'}),
      grano: matSal(),
    }),
    [],
  );
  const sac = Math.sin(t * 14) * 0.12 * caen;
  return (
    <group position={p} scale={s}>
      <group rotation={[0, 0, inclina + sac]}>
        {/* de pie con inclina = 0; con inclina ≈ 2,4 rad queda boca abajo, echando sal */}
        <mesh material={mats.vidrio} position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.3, 0.34, 0.7, 40, 1, true]} />
        </mesh>
        <mesh material={mats.vidrio} position={[0, -0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.34, 40]} />
        </mesh>
        <mesh material={mats.sal} position={[0, -0.7 + (lleno * 0.6) / 2, 0]}>
          <cylinderGeometry args={[0.28, 0.31, lleno * 0.6, 32]} />
        </mesh>
        <mesh material={mats.tapa} position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.28, 0.31, 0.18, 40]} />
        </mesh>
        <mesh material={mats.tapa} position={[0, 0.17, 0]} scale={[1, 0.35, 1]}>
          <sphereGeometry args={[0.28, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {[...Array(7)].map((_, i) => {
          const a = (i / 6) * Math.PI * 2;
          const r = i === 6 ? 0 : 0.13;
          return (
            <mesh key={i} material={mats.agujero} position={[Math.cos(a) * r, 0.27, Math.sin(a) * r]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.022, 10]} />
            </mesh>
          );
        })}
      </group>
      {/* granos que caen */}
      {caen > 0.01 && (
        <Enjambre
          geo={geoCubo()}
          mat={mats.grano}
          n={70}
          f={(i, o) => {
            const f = (t * (0.9 + rnd(i) * 0.5) + rnd(i + 1)) % 1;
            const sx = -Math.sin(inclina) * 0.3;
            const sy = Math.cos(inclina) * 0.3;
            o.position.set(sx + (rnd(i + 2) - 0.5) * 0.12 + f * (rnd(i + 3) - 0.5) * 0.3, sy - f * f * 2.4, (rnd(i + 4) - 0.5) * 0.12);
            o.rotation.set(t * 3 + i, t * 2 + i, 0);
            o.scale.setScalar(0.03 * caen * (f < 0.96 ? 1 : 0));
          }}
        />
      )}
    </group>
  );
};

/** Alimentos procesados: bolsa de patatas, caja, lata, pan de molde y pizza; `sal` enciende la sal escondida. */
export const Procesados: React.FC<{t: number; sal?: number; p?: V3}> = ({t, sal = 0, p = [0, 0, 0]}) => {
  const m = useMemo(
    () => ({
      bolsa: new THREE.MeshPhysicalMaterial({color: '#ff4a5a', roughness: 0.25, metalness: 0.5, clearcoat: 1, emissive: '#2a0408'}),
      caja: new THREE.MeshPhysicalMaterial({color: '#ffb02a', roughness: 0.6, emissive: '#2a1400'}),
      lata: new THREE.MeshStandardMaterial({color: '#c8d0e0', metalness: 1, roughness: 0.2, emissive: '#10121a'}),
      etiquetaLata: new THREE.MeshPhysicalMaterial({color: '#2a7aff', roughness: 0.4, emissive: '#04102a'}),
      pan: new THREE.MeshPhysicalMaterial({color: '#e8b070', roughness: 0.8, sheen: 1, sheenColor: new THREE.Color('#ffe0b0'), emissive: '#1a0c00'}),
      bolsaPan: new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.1, transparent: true, opacity: 0.3, depthWrite: false, clearcoat: 1}),
      pizza: new THREE.MeshPhysicalMaterial({color: '#e02a2a', roughness: 0.5, emissive: '#200000'}),
      etiqueta: new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.15}),
      brilloSal: brillo(C_SAL, 2.4),
    }),
    [],
  );
  m.etiqueta.emissiveIntensity = 0.15 + sal * 0.9;
  const items: {p: V3; c: V3}[] = [
    {p: [-0.75, 0.32, 0], c: [-0.75, 0.32, 0.0]},
    {p: [-0.2, 0.4, -0.25], c: [-0.2, 0.4, -0.25]},
    {p: [0.35, 0.2, 0.15], c: [0.35, 0.2, 0.15]},
    {p: [0.85, 0.22, -0.2], c: [0.85, 0.22, -0.2]},
  ];
  return (
    <group position={p}>
      {/* bolsa de patatas */}
      <mesh material={m.bolsa} position={[-0.75, 0.32, 0]} scale={[0.32, 0.36, 0.1]}>
        <sphereGeometry args={[1, 32, 20]} />
      </mesh>
      <mesh material={m.etiqueta} position={[-0.75, 0.25, 0.1]} scale={[0.16, 0.1, 1]}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      {/* caja de cereales / galletas saladas */}
      <mesh material={m.caja} position={[-0.2, 0.4, -0.25]} rotation={[0, 0.25, 0]}>
        <boxGeometry args={[0.42, 0.8, 0.14]} />
      </mesh>
      <mesh material={m.etiqueta} position={[-0.18, 0.22, -0.17]} rotation={[0, 0.25, 0]} scale={[0.22, 0.22, 1]}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      {/* lata de conserva */}
      <mesh material={m.lata} position={[0.35, 0.2, 0.15]}>
        <cylinderGeometry args={[0.17, 0.17, 0.4, 40]} />
      </mesh>
      <mesh material={m.etiquetaLata} position={[0.35, 0.2, 0.15]}>
        <cylinderGeometry args={[0.172, 0.172, 0.26, 40, 1, true]} />
      </mesh>
      {/* pan de molde */}
      <mesh material={m.pan} position={[0.85, 0.22, -0.2]} scale={[0.24, 0.2, 0.42]}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh material={m.pan} position={[0.85, 0.32, -0.2]} rotation={[Math.PI / 2, 0, 0]} scale={[0.13, 0.21, 0.08]}>
        <cylinderGeometry args={[1, 1, 1, 24]} />
      </mesh>
      <mesh material={m.bolsaPan} position={[0.85, 0.24, -0.2]} scale={[0.27, 0.27, 0.48]}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {/* nube de sal escondida dentro de cada alimento */}
      <Enjambre
        geo={geoCubo()}
        mat={m.brilloSal}
        n={120}
        f={(i, o) => {
          const it = items[i % items.length];
          const a = rnd(i) * Math.PI * 2;
          const r = 0.05 + rnd(i + 1) * 0.16;
          const sube = ((t * 0.25 + rnd(i + 2)) % 1) * 0.35;
          o.position.set(it.c[0] + Math.cos(a) * r, it.c[1] - 0.1 + sube + (rnd(i + 3) - 0.5) * 0.2, it.c[2] + Math.sin(a) * r * 0.6 + 0.05);
          o.rotation.set(t + i, t * 0.6 + i, 0);
          o.scale.setScalar(0.022 * sal * (0.6 + rnd(i + 4) * 0.6));
        }}
      />
    </group>
  );
};
