import React, { useMemo } from "react";
import * as THREE from "three";
import { V3 } from "../ayuno/escena";
import { brillo } from "../cola/objetos";

/**
 * Objetos del vídeo "¿Qué le pasa a tu cuerpo si estiras 10 minutos al día durante 30 días?".
 * A propósito hay muy pocos: la persona (el Atleta de las sentadillas), su esterilla y unas marcas de
 * luz (hasta dónde llegan las manos y los anillos de las articulaciones).
 */

export const C_ACENTO = "#6affd0";
export const C_ESTIRA = "#ff7a6a";
export const C_CALMA = "#5ad8ff";
export const C_NERVIO = "#ffe07a";
export const C_SANO = "#5affb0";
export const C_DIA1 = "#8a9ab8";

/** Barra de luz horizontal a lo ancho del cuerpo: marca hasta dónde llegan las manos. */
export const Marca: React.FC<{
  p: V3;
  o?: number;
  color?: string;
  ancho?: number;
}> = ({ p, o = 1, color = C_SANO, ancho = 0.7 }) => {
  const mat = useMemo(() => {
    const m = brillo(color, 2.2);
    m.transparent = true;
    return m;
  }, [color]);
  mat.opacity = o;
  return (
    <group position={p} visible={o > 0.01}>
      <mesh material={mat} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, ancho * (0.4 + 0.6 * o), 10]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          material={mat}
          position={[(s * ancho * (0.4 + 0.6 * o)) / 2, 0, 0]}
        >
          <sphereGeometry args={[0.022, 12, 10]} />
        </mesh>
      ))}
    </group>
  );
};

/** Anillo de luz alrededor de una articulación (cadera, hombro…), que late con `pulso`. */
export const Anillo: React.FC<{
  p: V3;
  r?: number;
  o?: number;
  pulso?: number;
  color?: string;
  rot?: V3;
}> = ({ p, r = 0.1, o = 1, pulso = 0, color = C_ACENTO, rot = [0, Math.PI / 2, 0] }) => {
  const mat = useMemo(() => {
    const m = brillo(color, 2.0);
    m.transparent = true;
    m.depthWrite = false;
    return m;
  }, [color]);
  mat.opacity = o * 0.9;
  return (
    <mesh
      material={mat}
      position={p}
      rotation={rot}
      scale={(1 + pulso * 0.15) * (0.6 + 0.4 * o)}
      visible={o > 0.01}
    >
      <torusGeometry args={[r, 0.007, 8, 48]} />
    </mesh>
  );
};
