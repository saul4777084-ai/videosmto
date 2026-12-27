import React, { useMemo } from "react";
import * as THREE from "three";
import { Estomago, Intestinos, rnd, V3 } from "../ayuno/escena";
import { brillo } from "../cola/objetos";
import { Anillo } from "../estirar/objetos";
import { Pose } from "../sentadillas/persona";
import { L_ESTOMAGO, L_INTESTINO } from "./pose";

/**
 * Objetos del vídeo "¿Qué le pasa a tu cuerpo si comes un puñado de frutos secos al día durante 30 días?".
 * A propósito casi no hay: la persona (el Atleta de las sentadillas), su silla, un cuenco con
 * frutos secos, su estómago e intestino y unas partículas y anillos de luz.
 */

export const C_ACENTO = "#ffb84a";
export const C_GRASA = "#ffd25a";
export const C_FIBRA = "#6aff8a";
export const C_PROTEINA = "#5ac8ff";
export const C_SACIA = "#5ad8ff";
export const C_BACTERIA = "#5affb0";
export const C_MAGNESIO = "#c88aff";
export const C_LDL = "#ffcf3a";
export const C_SANO = "#5affb0";
export const C_CORAZON = "#ff5a7a";
export const C_NO = "#ff5a6a";

export { Anillo };

const esfera = new THREE.SphereGeometry(1, 18, 12);
const esferaBaja = new THREE.SphereGeometry(1, 10, 8);

/** Materiales de los frutos secos (tonos tostados, con un poco de brillo propio para el fondo oscuro). */
const matsFrutos = (() => {
  let m: THREE.MeshPhysicalMaterial[] | null = null;
  return () => {
    if (!m) {
      m = ["#c8834a", "#a8643a", "#d8a868", "#e8c890"].map(
        (c) =>
          new THREE.MeshPhysicalMaterial({
            color: c,
            roughness: 0.55,
            clearcoat: 0.4,
            emissive: c,
            emissiveIntensity: 0.12,
          }),
      );
    }
    return m;
  };
})();

/** Un fruto seco: 0 almendra, 1 nuez, 2 avellana, 3 anacardo. Tamaño real (unos 2 cm). */
export const Fruto: React.FC<{ tipo: number; p: V3; r?: V3; s?: number; brilla?: number }> = ({
  tipo,
  p,
  r = [0, 0, 0],
  s = 1,
  brilla = 0,
}) => {
  const mats = matsFrutos();
  const m = mats[tipo % 4];
  const k = s * (1 + brilla * 0.15);
  return (
    <group position={p} rotation={r} scale={k}>
      {tipo % 4 === 0 && <mesh geometry={esfera} material={m} scale={[0.0075, 0.005, 0.012]} />}
      {tipo % 4 === 1 && (
        <>
          <mesh geometry={esfera} material={m} position={[0.0045, 0, 0]} scale={[0.006, 0.007, 0.009]} />
          <mesh geometry={esfera} material={m} position={[-0.0045, 0, 0]} scale={[0.006, 0.007, 0.009]} />
        </>
      )}
      {tipo % 4 === 2 && <mesh geometry={esfera} material={m} scale={[0.0085, 0.008, 0.0085]} />}
      {tipo % 4 === 3 && (
        <mesh material={m} rotation={[0, 0, Math.PI / 2]} scale={0.85}>
          <torusGeometry args={[0.008, 0.0048, 8, 14, Math.PI * 1.15]} />
        </mesh>
      )}
    </group>
  );
};

/** Sitio de cada fruto dentro del cuenco (montón un poco abombado). */
const MONTON = [...Array(26)].map((_, i) => {
  const a = rnd(i * 3 + 1) * Math.PI * 2;
  const rr = Math.sqrt(rnd(i * 3 + 2)) * 0.05;
  return {
    p: [Math.cos(a) * rr, 0.012 + (0.05 - rr) * 0.35 + rnd(i * 3 + 3) * 0.008, Math.sin(a) * rr] as V3,
    r: [rnd(i + 7) * 6, rnd(i + 9) * 6, rnd(i + 11) * 6] as V3,
    tipo: i % 4,
  };
});

/** Cuenco con un puñado de frutos secos (unos 30 g). `luz` hace brillar el borde; `lleno` 0..1. */
export const Cuenco: React.FC<{ p: V3; s?: number; luz?: number; lleno?: number; color?: string }> = ({
  p,
  s = 1,
  luz = 0,
  lleno = 1,
  color = C_ACENTO,
}) => {
  const m = useMemo(
    () => ({
      cuenco: new THREE.MeshPhysicalMaterial({
        color: "#e8e4dc",
        roughness: 0.35,
        clearcoat: 1,
        side: THREE.DoubleSide,
        emissive: "#fff4e0",
        emissiveIntensity: 0.08,
      }),
      borde: brillo(color, 1.6),
    }),
    [color],
  );
  m.borde.emissiveIntensity = 0.4 + luz * 2.2;
  const n = Math.round(MONTON.length * lleno);
  return (
    <group position={p} scale={s}>
      <mesh material={m.cuenco} rotation={[Math.PI, 0, 0]} position={[0, 0.045, 0]}>
        <sphereGeometry args={[0.075, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
      </mesh>
      <mesh material={m.borde} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.045 - 0.075 * Math.cos(Math.PI / 2.4) + 0.0, 0]}>
        <torusGeometry args={[0.075 * Math.sin(Math.PI / 2.4), 0.0025, 6, 40]} />
      </mesh>
      {MONTON.slice(0, n).map((f, i) => (
        <Fruto key={i} tipo={f.tipo} p={f.p} r={f.r} />
      ))}
    </group>
  );
};

/** Un fruto seco que sube en arco del cuenco a la boca (`vuelo` 0..1). */
export const Vuelo: React.FC<{ de: V3; a: V3; vuelo: number; tipo?: number; t: number }> = ({ de, a, vuelo, tipo = 0, t }) => {
  if (vuelo <= 0.001 || vuelo >= 0.999) return null;
  const k = vuelo;
  const p: V3 = [
    de[0] + (a[0] - de[0]) * k,
    de[1] + (a[1] - de[1]) * k + Math.sin(k * Math.PI) * 0.12,
    de[2] + (a[2] - de[2]) * k + Math.sin(k * Math.PI) * 0.05,
  ];
  return <Fruto tipo={tipo} p={p} r={[t * 5, t * 3, 0]} s={1.2 * (1 - k * 0.3)} brilla={1} />;
};

/**
 * Bocado de luz que baja de la boca al estómago (coordenadas locales del tronco), dentro del
 * grupo del tronco. `baja` 0..1.
 */
const curvaEsofago = new THREE.CatmullRomCurve3(
  [
    [0, 0.64, 0.07],
    [0, 0.58, 0.02],
    [0, 0.5, -0.01],
    [0.0, 0.38, -0.015],
    [0.02, 0.28, 0.0],
    [L_ESTOMAGO[0] - 0.01, L_ESTOMAGO[1] + 0.03, L_ESTOMAGO[2]],
  ].map((v) => new THREE.Vector3(...(v as V3))),
);

/** Tubo tenue del esófago y el bocado que baja. */
export const Bajada: React.FC<{ baja: number; o?: number; color?: string }> = ({ baja, o = 1, color = C_ACENTO }) => {
  const m = useMemo(() => {
    const tubo = brillo("#ffb090", 0.5);
    tubo.transparent = true;
    tubo.depthWrite = false;
    const bolo = brillo(color, 2.6);
    return { tubo, bolo, geo: new THREE.TubeGeometry(curvaEsofago, 40, 0.009, 8, false) };
  }, [color]);
  m.tubo.opacity = 0.25 * o;
  const v = curvaEsofago.getPointAt(Math.min(1, Math.max(0, baja)));
  const vis = baja > 0.001 && baja < 0.999;
  return (
    <group visible={o > 0.01}>
      <mesh geometry={m.geo} material={m.tubo} />
      {vis && <mesh geometry={esferaBaja} material={m.bolo} position={v} scale={0.012} />}
      {vis && <pointLight position={v} intensity={0.25} distance={0.3} color={color} />}
    </group>
  );
};

/**
 * Estómago e intestino dentro del tronco del Atleta: va en el mismo grupo que el tronco
 * (posición de la pelvis y giro del tronco). `o` los muestra.
 */
export const Digestivo: React.FC<{ t: number; pose: Pose; o?: number; baja?: number; colorBolo?: string; estomago?: boolean; intestino?: boolean }> = ({
  t,
  pose,
  o = 1,
  baja = 0,
  colorBolo,
  estomago = true,
  intestino = true,
}) => (
  <group position={pose.pelvis} rotation={[pose.tronco, 0, 0]} visible={o > 0.01}>
    {estomago && <Estomago t={t} p={L_ESTOMAGO} s={0.19} />}
    {intestino && <Intestinos t={t} p={L_INTESTINO} s={0.82} />}
    <Bajada baja={baja} o={o} color={colorBolo} />
  </group>
);

/**
 * Nube de partículas de un color que gira alrededor de un punto (nutrientes en el estómago,
 * bacterias en el intestino, colesterol en la sangre…). `n` visibles de `max`.
 */
export const Nube: React.FC<{
  t: number;
  c: V3;
  color: string;
  n?: number;
  max?: number;
  radio?: V3;
  tam?: number;
  vel?: number;
  semilla?: number;
  o?: number;
  forma?: "esfera" | "bacilo";
}> = ({ t, c, color, n = 20, max = 40, radio = [0.08, 0.06, 0.06], tam = 0.008, vel = 1, semilla = 0, o = 1, forma = "esfera" }) => {
  const mat = useMemo(() => {
    const x = brillo(color, 2.2);
    x.transparent = true;
    return x;
  }, [color]);
  mat.opacity = o;
  const geo = useMemo(() => (forma === "bacilo" ? new THREE.CapsuleGeometry(1, 2.2, 4, 8) : esferaBaja), [forma]);
  return (
    <group visible={o > 0.01}>
      {[...Array(max)].map((_, i) => {
        const vis = i < n;
        const a = rnd(i + semilla) * Math.PI * 2 + t * vel * (0.4 + rnd(i + semilla + 50) * 0.6);
        const b = (rnd(i + semilla + 100) - 0.5) * Math.PI;
        const p: V3 = [
          c[0] + Math.cos(a) * Math.cos(b) * radio[0],
          c[1] + Math.sin(b) * radio[1] + Math.sin(t * 1.3 + i) * 0.005,
          c[2] + Math.sin(a) * Math.cos(b) * radio[2],
        ];
        const k = tam * (0.7 + rnd(i + semilla + 200) * 0.6);
        return (
          <mesh
            key={i}
            geometry={geo}
            material={mat}
            position={p}
            rotation={[a, b, t * 0.5 + i]}
            scale={vis ? (forma === "bacilo" ? [k * 0.45, k * 0.45, k * 0.45] : k) : 0.00001}
          />
        );
      })}
    </group>
  );
};

/** Una galleta o dulce (el picoteo que se deja de comer): `o` 0..1 aparece / se va. */
export const Galleta: React.FC<{ p: V3; o?: number; t: number }> = ({ p, o = 1, t }) => {
  const m = useMemo(
    () => ({
      masa: new THREE.MeshPhysicalMaterial({ color: "#c8884a", roughness: 0.7, emissive: "#c8884a", emissiveIntensity: 0.15, transparent: true }),
      choco: new THREE.MeshStandardMaterial({ color: "#4a2a1a", roughness: 0.6, transparent: true }),
    }),
    [],
  );
  m.masa.opacity = o;
  m.choco.opacity = o;
  return (
    <group position={p} rotation={[0.3, t * 0.4, 0]} scale={(0.6 + o * 0.4) * 1.8} visible={o > 0.01}>
      <mesh material={m.masa}>
        <cylinderGeometry args={[0.05, 0.05, 0.014, 28]} />
      </mesh>
      {[...Array(7)].map((_, i) => (
        <mesh key={i} geometry={esferaBaja} material={m.choco} position={[Math.cos(i * 2.4) * 0.03 * rnd(i + 3), 0.008, Math.sin(i * 2.4) * 0.03 * rnd(i + 5)]} scale={[0.007, 0.004, 0.007]} />
      ))}
    </group>
  );
};

/** Granitos de sal o azúcar sobre el cuenco (se tachan en los consejos). */
export const Granos: React.FC<{ c: V3; o?: number; t: number; color?: string }> = ({ c, o = 1, t, color = "#ffffff" }) => {
  const mat = useMemo(() => {
    const x = brillo(color, 1.4);
    x.transparent = true;
    return x;
  }, [color]);
  mat.opacity = o;
  return (
    <group visible={o > 0.01}>
      {[...Array(24)].map((_, i) => {
        const f = (t * 0.5 + rnd(i)) % 1;
        const p: V3 = [c[0] + (rnd(i + 1) - 0.5) * 0.1, c[1] + 0.2 - f * 0.18, c[2] + (rnd(i + 2) - 0.5) * 0.1];
        return (
          <mesh key={i} position={p} rotation={[i, i * 2, 0]} material={mat} scale={0.004}>
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
        );
      })}
    </group>
  );
};
