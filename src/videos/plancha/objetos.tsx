import React, { useMemo } from "react";
import * as THREE from "three";
import { V3 } from "../ayuno/escena";
import { brillo } from "../cola/objetos";
import { Anillo } from "../estirar/objetos";
import { HOMBROS, Pose } from "../sentadillas/persona";

/**
 * Objetos del vídeo "¿Qué le pasa a tu cuerpo si haces 1 minuto de plancha al día durante 30 días?".
 * A propósito casi no hay: la persona (el Atleta de las sentadillas), su esterilla, los músculos del
 * tronco que se encienden y unas líneas y anillos de luz.
 */

export const C_ACENTO = "#ff9a3c";
export const C_FUERZA = "#ff7a3c";
export const C_TIEMBLA = "#ff4a5a";
export const C_NERVIO = "#ffe07a";
export const C_SANO = "#5affb0";
export const C_HUESO = "#e8f0ff";
export const C_CALMA = "#5ad8ff";
export const C_DOLOR = "#ff3a4a";

export { Anillo };

/**
 * Músculos del tronco que el Atleta no trae: abdomen (recto y oblicuos) y hombros (deltoides),
 * que se encienden por separado (`abdomen`, `hombros` 0..1). Siguen al tronco de la pose.
 */
export const Nucleo: React.FC<{
  pose: Pose;
  abdomen?: number;
  hombros?: number;
  color?: string;
  pulso?: number;
}> = ({ pose, abdomen = 0, hombros = 0, color = C_FUERZA, pulso = 0 }) => {
  const m = useMemo(() => {
    const a = brillo(color, 1.8);
    a.transparent = true;
    a.depthWrite = false;
    const b = brillo(color, 1.8);
    b.transparent = true;
    b.depthWrite = false;
    return { a, b };
  }, [color]);
  m.a.opacity = abdomen * (0.6 + pulso * 0.3);
  m.a.emissiveIntensity = 1.4 + pulso * 1.6;
  m.b.opacity = hombros * (0.6 + pulso * 0.3);
  m.b.emissiveIntensity = 1.4 + pulso * 1.6;
  const esf = useMemo(() => new THREE.SphereGeometry(1, 18, 14), []);
  return (
    <group position={pose.pelvis} rotation={[pose.tronco, 0, 0]}>
      {/* recto del abdomen y oblicuos */}
      <mesh geometry={esf} material={m.a} position={[0, 0.17, 0.085]} scale={[0.075, 0.15, 0.035]} visible={abdomen > 0.01} />
      {([1, -1] as const).map((s) => (
        <mesh key={s} geometry={esf} material={m.a} position={[s * 0.105, 0.17, 0.04]} scale={[0.035, 0.12, 0.06]} visible={abdomen > 0.01} />
      ))}
      {/* deltoides */}
      {([1, -1] as const).map((s) => (
        <mesh
          key={s}
          geometry={esf}
          material={m.b}
          position={[HOMBROS[0] + s * 0.195, HOMBROS[1] + 0.01, HOMBROS[2]]}
          scale={[0.06, 0.065, 0.065]}
          visible={hombros > 0.01}
        />
      ))}
    </group>
  );
};

/** Línea de luz entre dos puntos (la línea recta del cuerpo, de los hombros a los tobillos). */
export const Linea: React.FC<{ a: V3; b: V3; o?: number; color?: string; grosor?: number }> = ({
  a,
  b,
  o = 1,
  color = C_SANO,
  grosor = 0.008,
}) => {
  const mat = useMemo(() => {
    const x = brillo(color, 2.2);
    x.transparent = true;
    x.depthWrite = false;
    return x;
  }, [color]);
  mat.opacity = o;
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const largo = va.distanceTo(vb);
  const centro = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    vb.clone().sub(va).normalize(),
  );
  return (
    <group visible={o > 0.01}>
      <mesh material={mat} position={centro} quaternion={q}>
        <cylinderGeometry args={[grosor, grosor, largo, 10]} />
      </mesh>
      {[va, vb].map((v, i) => (
        <mesh key={i} material={mat} position={v}>
          <sphereGeometry args={[grosor * 2.6, 12, 10]} />
        </mesh>
      ))}
    </group>
  );
};

/** Esterilla larga para la plancha (de los pies a las manos). */
export const EsterillaLarga: React.FC<{ color?: string }> = ({ color = "#2a2440" }) => {
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.85,
        sheen: 1,
        sheenColor: new THREE.Color("#ff9a5a"),
        emissive: "#0a0605",
      }),
    [color],
  );
  return (
    <mesh material={mat} position={[0, 0.006, 0.05]}>
      <boxGeometry args={[0.7, 0.012, 1.9]} />
    </mesh>
  );
};
