import React, { useMemo } from "react";
import * as THREE from "three";
import { V3 } from "../ayuno/escena";
import { brillo } from "../cola/objetos";
import { Anillo } from "../estirar/objetos";

/**
 * Objetos del vídeo "¿Qué le pasa a tu cerebro si lees 20 minutos al día durante 30 días?".
 * A propósito casi no hay: la persona (el Atleta de las sentadillas), su silla, el libro abierto,
 * el móvil apartado y unas letras y anillos de luz.
 */

export const C_ACENTO = "#3ce0c0";
export const C_LETRAS = "#ffe8a8";
export const C_CEREBRO = "#ffd25a";
export const C_CALMA = "#5ad8ff";
export const C_MEMORIA = "#d08aff";
export const C_LUGAR = "#5affb0";
export const C_EMPATIA = "#ff7aa8";
export const C_MOVIL = "#ff5a6a";

export { Anillo };

const pagina = new THREE.BoxGeometry(1, 1, 1);

/**
 * Libro abierto (las páginas miran hacia +y local). `pasa` 0..1 pasa una hoja de derecha a
 * izquierda; `luz` el brillo de las páginas; `cerrado` 0..1 lo cierra (sin páginas).
 */
export const Libro: React.FC<{
  p: V3;
  r?: V3;
  s?: number;
  pasa?: number;
  luz?: number;
  color?: string;
}> = ({ p, r = [0, 0, 0], s = 1, pasa = 0, luz = 1, color = "#2a6a7a" }) => {
  const m = useMemo(
    () => ({
      tapa: new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.6, emissive: color, emissiveIntensity: 0.15 }),
      hoja: new THREE.MeshStandardMaterial({ color: "#fff6e4", emissive: "#fff0d0", emissiveIntensity: 0.6, roughness: 0.9 }),
      linea: (() => {
        const x = brillo("#3a4a6a", 0.4);
        x.toneMapped = true;
        return x;
      })(),
    }),
    [color],
  );
  m.hoja.emissiveIntensity = 0.2 + luz * 0.3;
  const A = 0.14; // ancho de una página
  const L = 0.2; // alto de la página (a lo largo de z)
  const V = 0.14; // apertura en V
  const lado = (sgn: 1 | -1) => (
    <group key={sgn} rotation={[0, 0, sgn * V]}>
      <mesh geometry={pagina} material={m.tapa} position={[(sgn * (A + 0.01)) / 2, -0.006, 0]} scale={[A + 0.012, 0.006, L + 0.014]} />
      <mesh geometry={pagina} material={m.hoja} position={[(sgn * A) / 2, 0.004, 0]} scale={[A, 0.014, L]} />
      {[...Array(7)].map((_, i) => (
        <mesh
          key={i}
          geometry={pagina}
          material={m.linea}
          position={[(sgn * A) / 2, 0.0115, -L / 2 + 0.035 + i * 0.022]}
          scale={[A * (i === 6 ? 0.45 : 0.72), 0.001, 0.006]}
        />
      ))}
    </group>
  );
  return (
    <group position={p} rotation={r} scale={s}>
      {lado(1)}
      {lado(-1)}
      {pasa > 0.001 && pasa < 0.999 && (
        <group rotation={[0, 0, V + pasa * (Math.PI - 2 * V)]}>
          <mesh geometry={pagina} material={m.hoja} position={[A / 2, 0.012, 0]} scale={[A, 0.003, L]} />
        </group>
      )}
    </group>
  );
};

/** Libro cerrado (para la pila de libros leídos). */
export const LibroCerrado: React.FC<{ p: V3; r?: V3; color?: string; o?: number }> = ({
  p,
  r = [0, 0, 0],
  color = C_ACENTO,
  o = 1,
}) => {
  const m = useMemo(
    () => ({
      tapa: new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.8, emissive: color, emissiveIntensity: 0.35, transparent: true }),
      hojas: new THREE.MeshStandardMaterial({ color: "#fff4e0", emissive: "#fff0d0", emissiveIntensity: 0.3, transparent: true }),
    }),
    [color],
  );
  m.tapa.opacity = o;
  m.hojas.opacity = o;
  return (
    <group position={p} rotation={r} scale={0.6 + 0.4 * o} visible={o > 0.01}>
      <mesh geometry={pagina} material={m.tapa} scale={[0.17, 0.045, 0.24]} />
      <mesh geometry={pagina} material={m.hojas} position={[0.008, 0, 0]} scale={[0.162, 0.034, 0.228]} />
    </group>
  );
};

/** Letras de luz que salen del libro y suben hasta el cerebro (`de` → `a`). */
export const Letras: React.FC<{
  t: number;
  de: V3;
  a: V3;
  n?: number;
  o?: number;
  vel?: number;
  color?: string;
}> = ({ t, de, a, n = 22, o = 1, vel = 0.45, color = C_LETRAS }) => {
  const mat = useMemo(() => {
    const x = brillo(color, 2.4);
    x.transparent = true;
    x.depthWrite = false;
    return x;
  }, [color]);
  mat.opacity = o;
  return (
    <group visible={o > 0.01}>
      {[...Array(n)].map((_, i) => {
        const f = (t * vel + i / n + Math.sin(i * 12.9898) * 0.08 + 1) % 1;
        const desv = Math.sin(i * 78.233) * 0.06;
        const x = de[0] + (a[0] - de[0]) * f + desv * Math.sin(f * Math.PI);
        const y = de[1] + (a[1] - de[1]) * f + Math.sin(f * Math.PI) * 0.08;
        const z = de[2] + (a[2] - de[2]) * f + Math.cos(i * 3.1) * 0.03 * Math.sin(f * Math.PI);
        const k = Math.sin(f * Math.PI);
        // cada letra: una rayita o un puntito, que gira
        const ancho = i % 3 === 0 ? 0.006 : 0.018;
        return (
          <mesh key={i} geometry={pagina} material={mat} position={[x, y, z]} rotation={[t * 2 + i, t * 1.5 + i * 0.7, 0]} scale={[ancho * k, 0.022 * k, 0.004]} />
        );
      })}
    </group>
  );
};

/** Hilo de luz entre dos puntos (corazón ↔ cerebro). */
export const Hilo: React.FC<{ a: V3; b: V3; o?: number; color?: string }> = ({ a, b, o = 1, color = C_EMPATIA }) => {
  const mat = useMemo(() => {
    const x = brillo(color, 2.2);
    x.transparent = true;
    x.depthWrite = false;
    return x;
  }, [color]);
  mat.opacity = o * 0.8;
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh material={mat} position={va.clone().add(vb).multiplyScalar(0.5)} quaternion={q} visible={o > 0.01}>
      <cylinderGeometry args={[0.005, 0.005, va.distanceTo(vb), 8]} />
    </mesh>
  );
};
