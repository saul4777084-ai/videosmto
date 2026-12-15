import React, {useMemo} from 'react';
import * as THREE from 'three';
import {V3} from '../ayuno/escena';
import {brillo} from '../cola/objetos';
import {ASIENTO, ASIENTO_Z} from './pose';

/**
 * Piezas 3D propias del vídeo "¿Qué le pasa a tu cuerpo si pasas 10 horas sentado al día durante 30 días?":
 * silla de oficina, escritorio con portátil y móvil. La persona es la del vídeo de las sentadillas.
 */

export const C_QUIETO = '#5a7aff';
export const C_SANGRE = '#ff3a4a';
export const C_LENTO = '#8a2a5a';
export const C_GLUCOSA = '#9af0ff';
export const C_CARGA = '#ff5a3a';
export const C_GRASA = '#ffd04a';
export const C_MUEVE = '#5affb0';
export const C_PANTALLA = '#7ac8ff';

/** Silla de oficina: asiento, respaldo, columna y base con ruedas. */
export const Silla: React.FC<{p?: V3; op?: number; luz?: number}> = ({p = [0, 0, 0], op = 1, luz = 1}) => {
  const m = useMemo(
    () => ({
      tela: new THREE.MeshPhysicalMaterial({color: '#232838', roughness: 0.75, sheen: 1, sheenColor: new THREE.Color('#5a7aff'), transparent: true}),
      metal: new THREE.MeshPhysicalMaterial({color: '#8a94a8', roughness: 0.25, metalness: 0.9, clearcoat: 1, transparent: true}),
      borde: (() => {
        const x = brillo(C_PANTALLA, 1.2);
        x.transparent = true;
        return x;
      })(),
    }),
    [],
  );
  m.tela.opacity = op;
  m.metal.opacity = op;
  m.borde.opacity = op * luz;
  const z = ASIENTO_Z;
  return (
    <group position={p}>
      <mesh material={m.tela} position={[0, ASIENTO - 0.035, z]}>
        <boxGeometry args={[0.5, 0.07, 0.48]} />
      </mesh>
      <mesh material={m.borde} position={[0, ASIENTO - 0.035, z + 0.241]}>
        <boxGeometry args={[0.5, 0.01, 0.004]} />
      </mesh>
      <mesh material={m.tela} position={[0, ASIENTO + 0.3, z - 0.27]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.46, 0.5, 0.06]} />
      </mesh>
      <mesh material={m.metal} position={[0, ASIENTO + 0.05, z - 0.26]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.05, 0.12, 0.03]} />
      </mesh>
      <mesh material={m.metal} position={[0, (ASIENTO - 0.07) / 2 + 0.04, z]}>
        <cylinderGeometry args={[0.025, 0.025, ASIENTO - 0.1, 16]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i} position={[0, 0.045, z]} rotation={[0, a, 0]}>
            <mesh material={m.metal} position={[0.15, 0, 0]}>
              <boxGeometry args={[0.3, 0.03, 0.04]} />
            </mesh>
            <mesh material={m.tela} position={[0.29, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.03, 12]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Escritorio con un portátil abierto (pantalla que brilla). */
export const Escritorio: React.FC<{t: number; op?: number}> = ({t, op = 1}) => {
  const m = useMemo(
    () => ({
      tablero: new THREE.MeshPhysicalMaterial({color: '#1c2632', roughness: 0.2, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true}),
      pata: new THREE.MeshPhysicalMaterial({color: '#6a7488', roughness: 0.3, metalness: 0.85, transparent: true}),
      borde: (() => {
        const x = brillo('#3ab8ff', 1.2);
        x.transparent = true;
        return x;
      })(),
      portatil: new THREE.MeshPhysicalMaterial({color: '#9aa4b8', roughness: 0.3, metalness: 0.8, clearcoat: 1, transparent: true}),
      pantalla: (() => {
        const x = brillo(C_PANTALLA, 1.4);
        x.transparent = true;
        return x;
      })(),
    }),
    [],
  );
  for (const k of Object.values(m)) k.opacity = op;
  m.pantalla.emissiveIntensity = 1.2 + 0.15 * Math.sin(t * 2.3);
  const alto = 0.72;
  return (
    <group>
      <mesh material={m.tablero} position={[0, alto, 0.33]}>
        <boxGeometry args={[1.3, 0.035, 0.66]} />
      </mesh>
      <mesh material={m.borde} position={[0, alto, 0.0]}>
        <boxGeometry args={[1.3, 0.012, 0.006]} />
      </mesh>
      {[-0.6, 0.6].flatMap((x) =>
        [0.06, 0.6].map((z) => (
          <mesh key={`${x}${z}`} material={m.pata} position={[x, alto / 2, z]}>
            <cylinderGeometry args={[0.016, 0.016, alto, 12]} />
          </mesh>
        )),
      )}
      {/* portátil: base y pantalla */}
      <mesh material={m.portatil} position={[0, alto + 0.028, 0.2]}>
        <boxGeometry args={[0.36, 0.018, 0.25]} />
      </mesh>
      <group position={[0, alto + 0.037, 0.325]} rotation={[0.3, 0, 0]}>
        <mesh material={m.portatil} position={[0, 0.12, 0]}>
          <boxGeometry args={[0.36, 0.24, 0.01]} />
        </mesh>
        <mesh material={m.pantalla} position={[0, 0.12, -0.006]}>
          <planeGeometry args={[0.33, 0.21]} />
        </mesh>
      </group>
      <pointLight position={[0, alto + 0.15, 0.2]} intensity={0.35 * op} distance={0.9} color={C_PANTALLA} />
    </group>
  );
};

/** Móvil sencillo con la pantalla encendida (mirando hacia `r`). */
export const Movil: React.FC<{p: V3; r?: V3; t: number}> = ({p, r = [0, 0, 0], t}) => {
  const m = useMemo(() => ({caja: new THREE.MeshPhysicalMaterial({color: '#20232c', roughness: 0.25, metalness: 0.6, clearcoat: 1}), pant: brillo(C_PANTALLA, 1.6)}), []);
  m.pant.emissiveIntensity = 1.4 + 0.2 * Math.sin(t * 3);
  return (
    <group position={p} rotation={r}>
      <mesh material={m.caja}>
        <boxGeometry args={[0.075, 0.155, 0.009]} />
      </mesh>
      <mesh material={m.pant} position={[0, 0, 0.0052]}>
        <planeGeometry args={[0.067, 0.142]} />
      </mesh>
      <pointLight position={[0, 0, 0.08]} intensity={0.25} distance={0.45} color={C_PANTALLA} />
    </group>
  );
};
