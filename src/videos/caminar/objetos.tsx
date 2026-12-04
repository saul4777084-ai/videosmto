import React, {useMemo} from 'react';
import * as THREE from 'three';
import {V3} from '../ayuno/escena';

/**
 * Piezas 3D propias del vídeo "¿Qué le pasa a tu cuerpo si caminas 30 minutos al día durante 30 días?":
 * cinta de suelo que avanza bajo los pies con huellas luminosas (sensación de caminar) y escalera.
 */

/** Colores de la historia. */
export const C_PASO = '#5affc8';
export const C_GLUCOSA = '#9af0ff';
export const C_GRASA = '#ffc84a';
export const C_SANGRE = '#ff4a5a';
export const C_OXIGENO = '#5ad8ff';
export const C_ANIMO = '#ff9ae0';
export const C_HUESO = '#fff2d0';

/** Ritmo de los pasos (pasos por segundo) y avance del suelo por paso (m). */
export const PASOS_S = 1.8;
export const ZANCADA = 0.36;
/** Pequeño balanceo vertical del cuerpo al caminar (m). */
export const balanceo = (t: number, k = 1) => Math.abs(Math.sin(t * PASOS_S * Math.PI)) * 0.012 * k;

/**
 * Suelo de rejilla que se desplaza hacia atrás (el cuerpo camina en el sitio) y huellas que se
 * encienden al apoyar cada pie. `vel` 0..1 controla el avance (0 = parado).
 */
export const Cinta: React.FC<{t: number; color?: string; vel?: number; op?: number}> = ({t, color = C_PASO, vel = 1, op = 1}) => {
  const avance = t * PASOS_S * ZANCADA * vel;
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {uC: {value: new THREE.Color(color)}, uZ: {value: 0}, uOp: {value: 1}},
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `uniform vec3 uC; uniform float uZ; uniform float uOp; varying vec2 vUv;
          void main(){
            vec2 p = (vUv - 0.5) * vec2(3.0, 8.0);
            float z = p.y + uZ;
            float lx = abs(fract(p.x * 2.5) - 0.5);
            float lz = abs(fract(z * 2.5) - 0.5);
            float rej = smoothstep(0.47, 0.5, max(lx, lz)) * 0.55;
            float cen = smoothstep(0.08, 0.0, abs(p.x)) * 0.25;
            float halo = exp(-dot(vUv - 0.5, (vUv - 0.5) * vec2(6.0, 1.0)) * 6.0);
            float fade = smoothstep(4.0, 0.6, abs(p.y));
            float a = (rej + cen) * fade * (0.35 + 0.65 * halo) + halo * 0.22;
            gl_FragColor = vec4(uC * a, a * uOp);
          }`,
      }),
    [color],
  );
  (mat.uniforms.uZ as {value: number}).value = avance;
  (mat.uniforms.uOp as {value: number}).value = op;
  // huellas: una por paso, alternando pie izquierdo y derecho; nacen bajo el pie y se alejan hacia atrás
  const pasoActual = Math.floor(t * PASOS_S * vel);
  const huellas = [];
  for (let k = 0; k < 8; k++) {
    const n = pasoActual - k;
    if (n < 0) break;
    const edad = t * PASOS_S * vel - n; // pasos desde que se apoyó
    const z = 0.12 - edad * ZANCADA;
    const lado = n % 2 ? 1 : -1;
    const o = Math.exp(-edad * 0.45) * Math.min(1, edad * 6) * op;
    huellas.push(
      <mesh key={n} position={[lado * 0.09, 0.002, z]} rotation={[-Math.PI / 2, 0, lado * 0.06]} scale={[0.045, 0.11, 1]}>
        <circleGeometry args={[1, 24]} />
        <meshBasicMaterial color={color} transparent opacity={o * 0.85} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>,
    );
  }
  return (
    <group>
      <mesh material={mat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, -0.6]}>
        <planeGeometry args={[3, 8]} />
      </mesh>
      {huellas}
    </group>
  );
};

/**
 * Escalera holográfica que baja hacia la cámara mientras el cuerpo "sube" (el cuerpo queda en el
 * sitio y los peldaños se desplazan en diagonal). `p` es la posición del peldaño bajo los pies.
 */
export const Escalera: React.FC<{t: number; color?: string; vel?: number}> = ({t, color = C_PASO, vel = 1}) => {
  const ALTO = 0.17;
  const HUELLA = 0.28;
  const mats = useMemo(
    () => ({
      peldano: new THREE.MeshPhysicalMaterial({color: '#0a1a2a', emissive: color, emissiveIntensity: 0.35, roughness: 0.3, clearcoat: 1, transparent: true, opacity: 0.55}),
      borde: new THREE.MeshBasicMaterial({color, transparent: true, opacity: 0.9, toneMapped: false}),
    }),
    [color],
  );
  const f = (t * vel * 0.9) % 1; // avance dentro de un peldaño
  const peldanos = [];
  for (let k = -5; k < 5; k++) {
    const i = k - f;
    // peldaños que suben por delante del cuerpo y bajan hacia atrás al "subir"
    const y = i * ALTO - ALTO / 2;
    const z = i * HUELLA;
    peldanos.push(
      <group key={k} position={[0, y, z]}>
        <mesh material={mats.peldano}>
          <boxGeometry args={[0.9, ALTO, HUELLA]} />
        </mesh>
        <mesh material={mats.borde} position={[0, ALTO / 2 + 0.001, HUELLA / 2 - 0.004]}>
          <boxGeometry args={[0.9, 0.006, 0.008]} />
        </mesh>
      </group>,
    );
  }
  return <group>{peldanos}</group>;
};

/** Anillo de onda que sale del suelo al apoyar el pie (impacto del paso sobre el hueso). */
export const OndaPaso: React.FC<{t: number; p: V3; color?: string; k?: number}> = ({t, p, color = C_HUESO, k = 1}) => {
  const f = (t * PASOS_S) % 1;
  return (
    <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} scale={0.03 + f * 0.25}>
      <ringGeometry args={[0.85, 1, 48]} />
      <meshBasicMaterial color={color} transparent opacity={(1 - f) * 0.7 * k} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
};
