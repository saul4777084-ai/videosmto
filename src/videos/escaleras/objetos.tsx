import React, { useMemo } from "react";
import * as THREE from "three";
import { V3 } from "../ayuno/escena";
import { brillo } from "../cola/objetos";

/**
 * Objetos del vídeo "¿Qué le pasa a tu cuerpo si subes escaleras en vez de usar el ascensor durante 30 días?":
 * el ascensor (puertas, botonera y pantalla), la escalera fija con su barandilla, flechas de carga,
 * moléculas de oxígeno y el contador de escalones. La persona es el Atleta del vídeo de las sentadillas.
 */

export const C_ESCALON = "#ffb83a";
export const C_ASCENSOR = "#7a8aa8";
export const C_ENERGIA = "#ff7a3a";
export const C_O2 = "#5ad8ff";
export const C_GLUCOSA = "#9af0ff";
export const C_SANO = "#5affb0";
export const C_CORAZON = "#ff3a4a";
export const C_HUESO = "#fff2d0";
export const C_ACENTO = "#ffb83a";

/** Medidas de un escalón (iguales que la escalera mecánica de caminar/objetos). */
export const ALTO = 0.17;
export const HUELLA = 0.28;

/* ------------------------------------------------------------------ ascensor */
/**
 * Ascensor empotrado en una pared: marco metálico, dos puertas correderas (`abre` 0..1), pantalla con
 * el piso (`piso`) y botón de llamada que se enciende (`boton` 0..1). La cabina por dentro está iluminada.
 */
export const Ascensor: React.FC<{
  t: number;
  p?: V3;
  s?: number;
  r?: V3;
  abre?: number;
  boton?: number;
  piso?: number;
}> = ({
  t,
  p = [0, 0, 0],
  s = 1,
  r = [0, 0, 0],
  abre = 0,
  boton = 0,
  piso = 3,
}) => {
  const m = useMemo(
    () => ({
      pared: new THREE.MeshPhysicalMaterial({
        color: "#2a3446",
        roughness: 0.6,
        metalness: 0.1,
        emissive: "#0a1220",
        emissiveIntensity: 0.5,
      }),
      marco: new THREE.MeshPhysicalMaterial({
        color: "#b8c4d8",
        metalness: 0.45,
        roughness: 0.3,
        clearcoat: 1,
        emissive: "#2a3448",
        emissiveIntensity: 0.5,
      }),
      puerta: new THREE.MeshPhysicalMaterial({
        color: "#9aa8c0",
        metalness: 0.4,
        roughness: 0.3,
        clearcoat: 1,
        emissive: "#3a4860",
        emissiveIntensity: 0.6,
      }),
      cabina: new THREE.MeshPhysicalMaterial({
        color: "#fff4dc",
        roughness: 0.5,
        emissive: "#ffe8b0",
        emissiveIntensity: 0.6,
        side: THREE.BackSide,
      }),
      pantalla: new THREE.MeshBasicMaterial({ color: "#05070c" }),
      led: brillo("#ff5a3a", 2.0),
      boton: new THREE.MeshPhysicalMaterial({
        color: "#e8eef8",
        metalness: 0.6,
        roughness: 0.3,
        emissive: "#ff5a3a",
        emissiveIntensity: 0,
      }),
    }),
    [],
  );
  m.boton.emissiveIntensity = boton * 2.2;
  const A = 0.9; // ancho del hueco
  const H = 2.05;
  const des = abre * (A / 2) * 0.96;
  // dígito del piso dibujado con 7 segmentos
  const SEG: Record<number, string> = {
    0: "abcdef",
    1: "bc",
    2: "abdeg",
    3: "abcdg",
    4: "bcfg",
    5: "acdfg",
    6: "acdefg",
    7: "abc",
    8: "abcdefg",
    9: "abcdfg",
  };
  const seg = SEG[Math.max(0, Math.min(9, Math.round(piso)))];
  const segs: Record<string, [number, number, boolean]> = {
    a: [0, 0.06, true],
    b: [0.03, 0.03, false],
    c: [0.03, -0.03, false],
    d: [0, -0.06, true],
    e: [-0.03, -0.03, false],
    f: [-0.03, 0.03, false],
    g: [0, 0, true],
  };
  return (
    <group position={p} rotation={r} scale={s}>
      {/* pared con el hueco */}
      <mesh material={m.pared} position={[-(A / 2 + 0.6), H / 2 + 0.2, -0.06]}>
        <boxGeometry args={[1.2, H + 0.4, 0.1]} />
      </mesh>
      <mesh material={m.pared} position={[A / 2 + 0.6, H / 2 + 0.2, -0.06]}>
        <boxGeometry args={[1.2, H + 0.4, 0.1]} />
      </mesh>
      <mesh material={m.pared} position={[0, H + 0.2 + 0.0, -0.06]}>
        <boxGeometry args={[A, 0.4, 0.1]} />
      </mesh>
      {/* cabina iluminada detrás */}
      <mesh material={m.cabina} position={[0, H / 2, -0.62]}>
        <boxGeometry args={[A + 0.1, H, 1.1]} />
      </mesh>
      {/* marco */}
      {[-1, 1].map((l) => (
        <mesh
          key={l}
          material={m.marco}
          position={[l * (A / 2 + 0.04), H / 2, 0]}
        >
          <boxGeometry args={[0.08, H + 0.08, 0.06]} />
        </mesh>
      ))}
      <mesh material={m.marco} position={[0, H + 0.04, 0]}>
        <boxGeometry args={[A + 0.16, 0.08, 0.06]} />
      </mesh>
      {/* puertas correderas */}
      {[-1, 1].map((l) => (
        <mesh
          key={l}
          material={m.puerta}
          position={[l * (A / 4 + des), H / 2, -0.02]}
        >
          <boxGeometry args={[A / 2 - 0.006, H, 0.03]} />
        </mesh>
      ))}
      {/* pantalla con flecha y piso */}
      <group position={[0, H + 0.22, 0.0]}>
        <mesh material={m.pantalla}>
          <boxGeometry args={[0.34, 0.2, 0.02]} />
        </mesh>
        <group position={[0.06, 0, 0.012]}>
          {Object.entries(segs).map(([k, [x, y, h]]) => (
            <mesh
              key={k}
              material={m.led}
              position={[x, y, 0]}
              visible={seg.includes(k)}
            >
              <boxGeometry
                args={h ? [0.05, 0.01, 0.004] : [0.01, 0.05, 0.004]}
              />
            </mesh>
          ))}
        </group>
        <mesh
          material={m.led}
          position={[-0.08, 0.005 + Math.sin(t * 4) * 0.01, 0.012]}
          rotation={[0, 0, piso > 0 ? Math.PI : 0]}
        >
          <coneGeometry args={[0.03, 0.05, 3]} />
        </mesh>
      </group>
      {/* botonera */}
      <group position={[A / 2 + 0.2, 1.05, 0.0]}>
        <mesh material={m.marco}>
          <boxGeometry args={[0.12, 0.26, 0.02]} />
        </mesh>
        <mesh
          material={m.boton}
          position={[0, 0.05, 0.015]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.03, 0.03, 0.015, 20]} />
        </mesh>
        <mesh
          material={m.boton}
          position={[0, -0.05, 0.015]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.03, 0.03, 0.015, 20]} />
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ escalera fija */
/**
 * Tramo de escalera fija que sube hacia +x (`n` peldaños) con barandilla a un lado. `brilla` (0..1)
 * enciende los bordes; `hasta` (0..1) enciende sólo los peldaños ya subidos.
 */
export const EscaleraFija: React.FC<{
  p?: V3;
  r?: V3;
  n?: number;
  ancho?: number;
  brilla?: number;
  hasta?: number;
  color?: string;
  barandilla?: boolean;
}> = ({
  p = [0, 0, 0],
  r = [0, 0, 0],
  n = 12,
  ancho = 1.0,
  brilla = 0,
  hasta = 1,
  color = C_ESCALON,
  barandilla = true,
}) => {
  const m = useMemo(
    () => ({
      peldano: new THREE.MeshPhysicalMaterial({
        color: "#2a3242",
        roughness: 0.4,
        clearcoat: 0.8,
        emissive: "#0a1220",
        emissiveIntensity: 0.4,
      }),
      borde: new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.9,
        toneMapped: false,
      }),
      metal: new THREE.MeshPhysicalMaterial({
        color: "#c8d4e8",
        metalness: 0.5,
        roughness: 0.25,
        clearcoat: 1,
        emissive: "#3a4860",
        emissiveIntensity: 0.5,
      }),
    }),
    [color],
  );
  m.borde.opacity = 0.15 + brilla * 0.85;
  const rail = useMemo(() => {
    const a = new THREE.Vector3(-0.1, 0.92, 0);
    const b = new THREE.Vector3(n * HUELLA + 0.1, n * ALTO + 0.92, 0);
    const c = new THREE.LineCurve3(a, b);
    return new THREE.TubeGeometry(c, 8, 0.025, 10, false);
  }, [n]);
  return (
    <group position={p} rotation={r}>
      {[...Array(n)].map((_, i) => (
        <group
          key={i}
          position={[i * HUELLA + HUELLA / 2, (i * ALTO) / 2 + ALTO / 2, 0]}
        >
          <mesh material={m.peldano}>
            <boxGeometry args={[HUELLA, (i + 1) * ALTO, ancho]} />
          </mesh>
          <mesh
            material={m.borde}
            position={[-HUELLA / 2 + 0.004, ((i + 1) * ALTO) / 2 + 0.002, 0]}
            visible={i / n <= hasta}
          >
            <boxGeometry args={[0.01, 0.006, ancho]} />
          </mesh>
        </group>
      ))}
      {barandilla && (
        <group position={[0, 0, -ancho / 2 + 0.06]}>
          <mesh geometry={rail} material={m.metal} />
          {[...Array(Math.ceil(n / 3) + 1)].map((_, k) => {
            const i = Math.min(n - 1, k * 3);
            return (
              <mesh
                key={k}
                material={m.metal}
                position={[i * HUELLA + HUELLA / 2, (i + 1) * ALTO + 0.46, 0]}
              >
                <cylinderGeometry args={[0.012, 0.012, 0.92, 8]} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/**
 * Barandilla paralela a la escalera mecánica virtual (que sube hacia +z): un tubo inclinado con postes.
 * Va a un lado de la persona (x = `lado`).
 */
export const Barandilla: React.FC<{ lado?: number; brilla?: number }> = ({
  lado = 0.42,
  brilla = 0,
}) => {
  const m = useMemo(
    () => ({
      metal: new THREE.MeshPhysicalMaterial({
        color: "#c8d4e8",
        metalness: 0.5,
        roughness: 0.25,
        clearcoat: 1,
        emissive: C_SANO,
        emissiveIntensity: 0,
      }),
    }),
    [],
  );
  m.metal.emissiveIntensity = 0.15 + brilla * 0.6;
  const g = useMemo(() => {
    const a = new THREE.Vector3(0, -5 * ALTO + 0.95, -5 * HUELLA);
    const b = new THREE.Vector3(0, 5 * ALTO + 0.95, 5 * HUELLA);
    return new THREE.TubeGeometry(
      new THREE.LineCurve3(a, b),
      8,
      0.022,
      10,
      false,
    );
  }, []);
  return (
    <group position={[lado, 0, 0]}>
      <mesh geometry={g} material={m.metal} />
      {[-4, -2, 0, 2, 4].map((k) => (
        <mesh
          key={k}
          material={m.metal}
          position={[0, k * ALTO + 0.95 / 2, k * HUELLA]}
        >
          <cylinderGeometry args={[0.012, 0.012, 0.95, 8]} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ símbolos */
/** Flecha 3D (cuerpo y punta) que apunta hacia abajo por defecto. */
export const Flecha: React.FC<{
  p: V3;
  s?: number;
  r?: V3;
  color?: string;
  o?: number;
}> = ({ p, s = 1, r = [0, 0, 0], color = C_ENERGIA, o = 1 }) => {
  const mat = useMemo(() => brillo(color, 1.6), [color]);
  return (
    <group position={p} rotation={r} scale={s * o} visible={o > 0.01}>
      <mesh material={mat} position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.5, 14]} />
      </mesh>
      <mesh material={mat} position={[0, -0.08, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.12, 0.18, 18]} />
      </mesh>
    </group>
  );
};

/** Molécula de oxígeno (O₂): dos esferas unidas. */
export const geoO2 = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const a = new THREE.SphereGeometry(0.55, 14, 10).translate(-0.4, 0, 0);
    const b = new THREE.SphereGeometry(0.55, 14, 10).translate(0.4, 0, 0);
    const pos = new Float32Array([
      ...(a.attributes.position.array as Float32Array),
      ...(b.attributes.position.array as Float32Array),
    ]);
    const nor = new Float32Array([
      ...(a.attributes.normal.array as Float32Array),
      ...(b.attributes.normal.array as Float32Array),
    ]);
    const ia = a.index!.array as ArrayLike<number>;
    const ib = b.index!.array as ArrayLike<number>;
    const off = a.attributes.position.count;
    const idx = [...Array.from(ia), ...Array.from(ib).map((v) => v + off)];
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    out.setIndex(idx);
    a.dispose();
    b.dispose();
    g = out;
    return g;
  };
})();

/** Anillo de `n` segmentos en el suelo que se van encendiendo (`lleno` 0..1): el contador de escalones. */
export const Contador: React.FC<{
  p?: V3;
  r?: number;
  n?: number;
  lleno?: number;
  color?: string;
}> = ({ p = [0, 0, 0], r = 0.9, n = 60, lleno = 0, color = C_ESCALON }) => {
  const m = useMemo(
    () => ({
      on: brillo(color, 1.8),
      off: new THREE.MeshBasicMaterial({
        color: "#2a3040",
        transparent: true,
        opacity: 0.6,
      }),
    }),
    [color],
  );
  return (
    <group position={p}>
      {[...Array(n)].map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        const on = i < Math.round(lleno * n);
        return (
          <mesh
            key={i}
            material={on ? m.on : m.off}
            position={[Math.sin(a) * r, 0.005, Math.cos(a) * r]}
            rotation={[0, a, 0]}
          >
            <boxGeometry args={[0.03, 0.01, 0.09]} />
          </mesh>
        );
      })}
    </group>
  );
};
