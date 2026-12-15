import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { rnd, V3 } from "../ayuno/escena";
import { Muela } from "../azucar/objetos";
import { brillo } from "../cola/objetos";

/**
 * Objetos del vídeo "¿Qué le pasa a tu boca si usas hilo dental cada día durante 30 días?":
 * arcada de muelas con una encía que se inflama, el hilo dental (un tubo que sigue cualquier curva),
 * el cepillo, la caja del hilo, la placa, el sarro y el raspador del dentista.
 */

export const C_BACT = "#a07aff";
export const C_BACT2 = "#4ac8ff";
export const C_BACT3 = "#ffa04a";
export const C_PLACA = "#f0d27a";
export const C_SANGRE = "#ff2a3a";
export const C_SANO = "#5affb0";
export const C_HILO = "#eafcff";
export const C_SARRO = "#c8a050";
export const C_ACENTO = "#5af0d0";

/** Centros de las muelas de una arcada (en fila, con algo de curva). */
export const centrosArcada = (n: number, sep = 1.06, curva = 0.06): V3[] =>
  [...Array(n)].map((_, i) => {
    const x = (i - (n - 1) / 2) * sep;
    return [x, 0, -curva * x * x];
  });

/** Encía que rodea el cuello de las muelas: rosa y firme, o roja e hinchada (`inflama` 0..1). */
export const Encia: React.FC<{
  t: number;
  centros: V3[];
  inflama?: number;
  s?: number;
}> = ({ t, centros, inflama = 0, s = 1 }) => {
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#ff8a9a",
        roughness: 0.4,
        clearcoat: 0.8,
        sheen: 1,
        sheenColor: new THREE.Color("#ffd0d8"),
        emissive: "#3a0a10",
        emissiveIntensity: 0.3,
      }),
    [],
  );
  mat.color.set(
    new THREE.Color("#ff9aa8").lerp(new THREE.Color("#d0182a"), inflama),
  );
  mat.emissive.set(
    new THREE.Color("#3a0a10").lerp(new THREE.Color("#6a0008"), inflama),
  );
  const pulso = 1 + inflama * 0.05 * Math.sin(t * 5);
  return (
    <>
      {centros.map((c, i) => (
        <mesh
          key={i}
          material={mat}
          position={[c[0], 0.08 * s, c[2]]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[
            s * (1 + inflama * 0.08) * pulso,
            s * (1 + inflama * 0.08) * pulso,
            s * (1 + inflama * 0.9),
          ]}
        >
          <torusGeometry args={[0.5, 0.09, 16, 48]} />
        </mesh>
      ))}
      {/* papilas entre los dientes: el triángulo de encía que se hincha primero */}
      {centros.slice(0, -1).map((c, i) => {
        const d = centros[i + 1];
        return (
          <mesh
            key={"p" + i}
            material={mat}
            position={[
              (c[0] + d[0]) / 2,
              (0.12 + inflama * 0.06) * s,
              (c[2] + d[2]) / 2 + 0.25 * s,
            ]}
            scale={[
              0.1 * s * (1 + inflama * 0.5),
              0.14 * s * (1 + inflama * 0.6),
              0.12 * s * (1 + inflama * 0.5),
            ]}
          >
            <sphereGeometry args={[1, 20, 14]} />
          </mesh>
        );
      })}
    </>
  );
};

/** Fila de muelas con su encía. */
export const Arcada: React.FC<{
  t: number;
  n?: number;
  inflama?: number;
  limpia?: number;
  s?: number;
}> = ({ t, n = 5, inflama = 0, limpia = 0.6, s = 1 }) => {
  const centros = useMemo(() => centrosArcada(n), [n]);
  return (
    <group scale={s}>
      {centros.map((c, i) => (
        <Muela
          key={i}
          t={t}
          p={c}
          r={[0, (i - (n - 1) / 2) * -0.1, 0]}
          limpia={limpia}
        />
      ))}
      <Encia t={t} centros={centros} inflama={inflama} />
    </group>
  );
};

/** Hilo dental: tubo fino que sigue los puntos dados (se rehace cada fotograma). */
export const Hilo: React.FC<{ pts: V3[]; r?: number; color?: string }> = ({
  pts,
  r = 0.012,
  color = C_HILO,
}) => {
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.3,
        sheen: 1,
        sheenColor: new THREE.Color("#ffffff"),
        emissive: color,
        emissiveIntensity: 0.35,
      }),
    [color],
  );
  const clave = pts.map((p) => p.map((v) => v.toFixed(4)).join(",")).join(";");
  const g = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(
      pts.map((p) => new THREE.Vector3(...p)),
    );
    return new THREE.TubeGeometry(
      c,
      Math.max(24, pts.length * 12),
      r,
      8,
      false,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, r]);
  useEffect(() => () => g.dispose(), [g]);
  return <mesh geometry={g} material={mat} />;
};

/** Cepillo de dientes (mango menta, cabezal y penachos de cerdas). */
export const Cepillo: React.FC<{ p?: V3; r?: V3; s?: number }> = ({
  p = [0, 0, 0],
  r = [0, 0, 0],
  s = 1,
}) => {
  const m = useMemo(
    () => ({
      mango: new THREE.MeshPhysicalMaterial({
        color: "#3ae0c0",
        roughness: 0.2,
        clearcoat: 1,
        transmission: 0.2,
        emissive: "#04302a",
      }),
      cerda: new THREE.MeshPhysicalMaterial({
        color: "#f4fbff",
        roughness: 0.5,
        sheen: 1,
        emissive: "#203040",
      }),
      cerda2: new THREE.MeshPhysicalMaterial({
        color: "#5ab0ff",
        roughness: 0.5,
        sheen: 1,
        emissive: "#0a2040",
      }),
    }),
    [],
  );
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh
        material={m.mango}
        position={[0, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <capsuleGeometry args={[0.06, 1.6, 8, 16]} />
      </mesh>
      <mesh
        material={m.mango}
        position={[1.0, 0.02, 0]}
        scale={[0.32, 0.05, 0.1]}
      >
        <sphereGeometry args={[1, 20, 12]} />
      </mesh>
      {[...Array(18)].map((_, i) => {
        const fx = i % 6;
        const fz = Math.floor(i / 6);
        return (
          <mesh
            key={i}
            material={(fx + fz) % 3 === 0 ? m.cerda2 : m.cerda}
            position={[0.8 + fx * 0.075, 0.12, (fz - 1) * 0.06]}
          >
            <cylinderGeometry args={[0.024, 0.02, 0.16, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Caja de hilo dental con un trozo de hilo saliendo. */
export const CajaHilo: React.FC<{ t: number; p?: V3; r?: V3; s?: number }> = ({
  t,
  p = [0, 0, 0],
  r = [0, 0, 0],
  s = 1,
}) => {
  const m = useMemo(
    () => ({
      caja: new THREE.MeshPhysicalMaterial({
        color: "#f4fbff",
        roughness: 0.25,
        clearcoat: 1,
        emissive: "#1a2a30",
      }),
      tapa: new THREE.MeshPhysicalMaterial({
        color: "#3ae0c0",
        roughness: 0.2,
        clearcoat: 1,
        emissive: "#04302a",
      }),
    }),
    [],
  );
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh material={m.caja} scale={[0.5, 0.22, 0.5]}>
        <cylinderGeometry args={[1, 1, 1, 40]} />
      </mesh>
      <mesh material={m.tapa} position={[0, 0.14, 0]} scale={[0.5, 0.08, 0.5]}>
        <cylinderGeometry args={[1, 1, 1, 40]} />
      </mesh>
      <Hilo
        pts={[
          [0.38, 0.17, 0.1],
          [0.62, 0.22 + Math.sin(t * 2) * 0.02, 0.2],
          [0.85, 0.1, 0.32],
          [1.0, -0.06, 0.38],
        ]}
        r={0.012}
      />
    </group>
  );
};

/** Placa: película amarillenta y blanda en las caras que dan al hueco entre dientes. */
export const puntosPlaca = (centros: V3[], n = 90): { p: V3; k: number }[] => {
  const r: { p: V3; k: number }[] = [];
  for (let i = 0; i < n; i++) {
    const k = i % centros.length;
    const c = centros[k];
    const lado =
      k === 0 ? 1 : k === centros.length - 1 ? -1 : rnd(i) < 0.5 ? 1 : -1;
    const a = (rnd(i + 1) - 0.5) * 1.5;
    r.push({
      p: [
        c[0] + lado * Math.cos(a) * 0.5,
        0.16 + rnd(i + 2) * 0.32,
        c[2] + Math.sin(a) * 0.46,
      ],
      k,
    });
  }
  return r;
};

/** Sarro: costra dura y rugosa en el cuello de una muela. `queda` 0..1 (lo que queda tras rasparlo). */
export const Sarro: React.FC<{ p: V3; queda?: number }> = ({
  p,
  queda = 1,
}) => {
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: C_SARRO,
        roughness: 0.95,
        sheen: 0.3,
        emissive: "#2a1a04",
      }),
    [],
  );
  const g = useMemo(() => {
    const t = new THREE.TorusGeometry(0.5, 0.07, 10, 60, Math.PI * 1.1);
    const pos = t.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      v.multiplyScalar(1 + (rnd(i * 3) - 0.5) * 0.06);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    t.computeVertexNormals();
    return t;
  }, []);
  return (
    <mesh
      geometry={g}
      material={mat}
      position={[p[0], p[1] + 0.13, p[2]]}
      rotation={[Math.PI / 2, 0, -Math.PI * 0.05 - (1 - queda) * Math.PI * 0.9]}
      scale={[1.12, 1.12, 1.6]}
      visible={queda > 0.02}
    />
  );
};

/** Raspador del dentista: mango metálico y punta curva. */
export const Raspador: React.FC<{ p: V3; r?: V3; s?: number }> = ({
  p,
  r = [0, 0, 0],
  s = 1,
}) => {
  const m = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#dfe6f0",
        metalness: 1,
        roughness: 0.18,
        emissive: "#151a22",
      }),
    [],
  );
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh material={m} position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 1.4, 16]} />
      </mesh>
      <mesh material={m} position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.035, 0.012, 0.3, 12]} />
      </mesh>
      <mesh
        material={m}
        position={[0.06, 0.0, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <torusGeometry args={[0.06, 0.012, 8, 20, Math.PI]} />
      </mesh>
    </group>
  );
};

/** Gotitas de sangre que asoman del borde de la encía. */
export const matSangre = () => brillo(C_SANGRE, 1.6);
