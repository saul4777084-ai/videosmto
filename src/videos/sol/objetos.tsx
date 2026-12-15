import React, {useMemo} from 'react';
import * as THREE from 'three';
import {V3} from '../ayuno/escena';
import {brillo} from '../cola/objetos';

/**
 * Piezas 3D propias del vídeo "¿Qué le pasa a tu cuerpo si tomas el sol 15 minutos al día durante 30 días?":
 * el sol (disco con halo y su luz) y los colores de la historia. La persona es la del vídeo de las sentadillas.
 */

export const C_SOL = '#ffc23a';
export const C_UVB = '#b07aff';
export const C_VITD = '#ffe04a';
export const C_MELATONINA = '#ffb050';
export const C_SEROTONINA = '#ff7ab8';
export const C_CALCIO = '#f4f4ff';
export const C_RELOJ = '#7ae8ff';
export const C_QUEMA = '#ff4a3a';
export const C_NOCHE = '#6a7aff';

/** Sol: disco brillante con halos, y una luz direccional cálida que sale de él. */
export const Sol: React.FC<{p: V3; r?: number; int?: number; color?: string}> = ({p, r = 0.6, int = 1, color = C_SOL}) => {
  const m = useMemo(
    () => ({
      disco: brillo('#fff2c0', 6),
      halo: (() => {
        const x = brillo(color, 2.5);
        x.transparent = true;
        x.depthWrite = false;
        return x;
      })(),
      halo2: (() => {
        const x = brillo(color, 1.5);
        x.transparent = true;
        x.depthWrite = false;
        return x;
      })(),
    }),
    [color],
  );
  m.disco.emissiveIntensity = 5 * int;
  m.halo.opacity = 0.35 * int;
  m.halo2.opacity = 0.12 * int;
  return (
    <group>
      <group position={p}>
        <mesh material={m.disco} scale={r}>
          <sphereGeometry args={[1, 32, 24]} />
        </mesh>
        <mesh material={m.halo} scale={r * 1.5}>
          <sphereGeometry args={[1, 32, 24]} />
        </mesh>
        <mesh material={m.halo2} scale={r * 2.6}>
          <sphereGeometry args={[1, 32, 24]} />
        </mesh>
      </group>
      <directionalLight position={p} intensity={2.2 * int} color="#ffe2b0" />
    </group>
  );
};
