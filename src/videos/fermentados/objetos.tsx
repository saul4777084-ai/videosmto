import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { rnd, V3 } from "../ayuno/escena";
import { brillo } from "../cola/objetos";

/**
 * Objetos del vídeo "¿Qué le pasa a tu cuerpo si comes alimentos fermentados cada día durante 30 días?":
 * vasito de yogur con cuchara, vaso de kéfir, tarro de kimchi o chucrut, lactosa, fibra, la pared del
 * intestino con sus vellosidades y células, el butirato y las señales de inflamación.
 * Las bacterias son los personajes con cara del vídeo del hilo dental (hilo/personajes.tsx).
 */

export const C_YOGUR = "#fff3dc";
export const C_LACTO = "#ffe9a8"; // bacterias del yogur (lactobacilos)
export const C_STREP = "#bff0ff"; // estreptococos del yogur
export const C_ACIDO = "#c8ff4a";
export const C_FIBRA = "#6aff8a";
export const C_BUTI = "#ffc23a";
export const C_INFLA = "#ff3a5a";
export const C_SANO = "#5affb0";
export const C_KIMCHI = "#ff5a2a";
export const C_ACENTO = "#ffd27a";
/** Bacterias propias del intestino (residentes), de muchos colores. */
export const C_RESIDENTES = [
  "#a07aff",
  "#4ac8ff",
  "#ffa04a",
  "#ff6ab0",
  "#9aff6a",
  "#5af0d0",
  "#ff8a8a",
  "#c0a0ff",
];

/* ------------------------------------------------------------------ yogur */
/** Vasito de yogur: envase de perfil curvo, etiqueta, tapa de aluminio medio abierta y el yogur dentro. */
export const Yogur: React.FC<{
  p?: V3;
  r?: V3;
  s?: number;
  tapa?: number;
  lleno?: number;
}> = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1, tapa = 1, lleno = 0.9 }) => {
  const g = useMemo(() => {
    const perfil = [
      new THREE.Vector2(0.0, 0),
      new THREE.Vector2(0.32, 0),
      new THREE.Vector2(0.34, 0.03),
      new THREE.Vector2(0.4, 0.62),
      new THREE.Vector2(0.44, 0.66),
      new THREE.Vector2(0.44, 0.68),
    ];
    return {
      envase: new THREE.LatheGeometry(perfil, 48),
      crema: new THREE.CylinderGeometry(0.39, 0.39, 0.02, 48),
      etiqueta: new THREE.CylinderGeometry(0.385, 0.35, 0.34, 48, 1, true),
    };
  }, []);
  useEffect(() => () => Object.values(g).forEach((x) => x.dispose()), [g]);
  const m = useMemo(
    () => ({
      envase: new THREE.MeshPhysicalMaterial({
        color: "#f6f8ff",
        roughness: 0.35,
        clearcoat: 1,
        side: THREE.DoubleSide,
        emissive: "#202838",
        emissiveIntensity: 0.3,
      }),
      etiqueta: new THREE.MeshPhysicalMaterial({
        color: "#5ab8ff",
        roughness: 0.4,
        clearcoat: 0.6,
        emissive: "#0a3060",
        emissiveIntensity: 0.4,
        side: THREE.DoubleSide,
      }),
      crema: new THREE.MeshPhysicalMaterial({
        color: C_YOGUR,
        roughness: 0.3,
        sheen: 1,
        sheenColor: new THREE.Color("#ffffff"),
        emissive: "#3a3020",
        emissiveIntensity: 0.4,
      }),
      tapa: new THREE.MeshPhysicalMaterial({
        color: "#c8d4e4",
        metalness: 0.6,
        roughness: 0.35,
        side: THREE.DoubleSide,
        emissive: "#0a3060",
        emissiveIntensity: 0.25,
      }),
    }),
    [],
  );
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh geometry={g.envase} material={m.envase} />
      <mesh
        geometry={g.etiqueta}
        material={m.etiqueta}
        position={[0, 0.3, 0]}
      />
      <mesh
        geometry={g.crema}
        material={m.crema}
        position={[0, 0.66 * lleno, 0]}
        scale={0.92 + lleno * 0.08}
      />
      {/* tapa de aluminio: gira sobre un borde */}
      <group position={[0, 0.69, -0.44]} rotation={[-tapa * 1.75, 0, 0]}>
        <mesh material={m.tapa} position={[0, 0, 0.44]} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.46, 0.46, 0.008, 48]} />
        </mesh>
      </group>
    </group>
  );
};

/** Cuchara con un poco de yogur. */
export const Cuchara: React.FC<{
  p?: V3;
  r?: V3;
  s?: number;
  carga?: number;
}> = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1, carga = 1 }) => {
  const m = useMemo(
    () => ({
      metal: new THREE.MeshPhysicalMaterial({
        color: "#e8eef8",
        metalness: 1,
        roughness: 0.18,
        clearcoat: 1,
      }),
      crema: new THREE.MeshPhysicalMaterial({
        color: C_YOGUR,
        roughness: 0.3,
        sheen: 1,
        emissive: "#3a3020",
        emissiveIntensity: 0.4,
      }),
    }),
    [],
  );
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh material={m.metal} scale={[0.2, 0.05, 0.28]}>
        <sphereGeometry
          args={[1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]}
        />
      </mesh>
      <mesh
        material={m.metal}
        position={[0, 0.02, -0.65]}
        rotation={[Math.PI / 2 - 0.12, 0, 0]}
      >
        <cylinderGeometry args={[0.035, 0.05, 0.8, 12]} />
      </mesh>
      <mesh
        material={m.crema}
        position={[0, 0.0, 0]}
        scale={[0.18 * carga, 0.11 * carga, 0.25 * carga]}
        visible={carga > 0.02}
      >
        <sphereGeometry args={[1, 32, 16]} />
      </mesh>
    </group>
  );
};

/** Vaso de kéfir (cristal con bebida blanca y burbujitas). */
export const Kefir: React.FC<{ t: number; p?: V3; s?: number }> = ({
  t,
  p = [0, 0, 0],
  s = 1,
}) => {
  const m = useMemo(
    () => ({
      vaso: new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        roughness: 0.05,
        transmission: 0.9,
        thickness: 0.2,
        transparent: true,
        opacity: 0.45,
        clearcoat: 1,
        side: THREE.DoubleSide,
      }),
      liquido: new THREE.MeshPhysicalMaterial({
        color: "#fbf7ee",
        roughness: 0.25,
        sheen: 1,
        emissive: "#302a20",
        emissiveIntensity: 0.45,
      }),
      burbuja: brillo("#ffffff", 1.2),
    }),
    [],
  );
  return (
    <group position={p} scale={s}>
      <mesh material={m.vaso} position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.32, 0.27, 1.0, 40, 1, true]} />
      </mesh>
      <mesh material={m.liquido} position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.3, 0.26, 0.78, 40]} />
      </mesh>
      {[...Array(10)].map((_, i) => {
        const f = (t * 0.25 + rnd(i)) % 1;
        const a = rnd(i + 5) * Math.PI * 2;
        return (
          <mesh
            key={i}
            material={m.burbuja}
            position={[Math.cos(a) * 0.22, 0.79, Math.sin(a) * 0.22]}
            scale={0.018 * Math.sin(f * Math.PI)}
          >
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Tarro de cristal con kimchi (o chucrut si `chucrut`): hojas arrugadas dentro y tapa metálica. */
export const Tarro: React.FC<{
  t: number;
  p?: V3;
  s?: number;
  chucrut?: boolean;
}> = ({ t, p = [0, 0, 0], s = 1, chucrut = false }) => {
  const hojas = useMemo(() => {
    const out: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 3; k++) {
      const g = new THREE.IcosahedronGeometry(1, 3);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const v = new THREE.Vector3().fromBufferAttribute(pos, i);
        const n =
          Math.sin(v.x * 9 + k) *
          Math.sin(v.y * 8 + k * 2) *
          Math.sin(v.z * 10) *
          0.25;
        v.multiplyScalar(1 + n);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeVertexNormals();
      out.push(g);
    }
    return out;
  }, []);
  useEffect(() => () => hojas.forEach((g) => g.dispose()), [hojas]);
  const m = useMemo(
    () => ({
      vidrio: new THREE.MeshPhysicalMaterial({
        color: "#e8fff8",
        roughness: 0.05,
        transmission: 0.9,
        thickness: 0.3,
        transparent: true,
        opacity: 0.35,
        clearcoat: 1,
        side: THREE.DoubleSide,
      }),
      tapa: new THREE.MeshPhysicalMaterial({
        color: "#c83a2a",
        metalness: 0.7,
        roughness: 0.3,
        clearcoat: 1,
      }),
      hoja: new THREE.MeshPhysicalMaterial({
        color: chucrut ? "#f0e6a8" : C_KIMCHI,
        roughness: 0.45,
        sheen: 1,
        sheenColor: new THREE.Color("#ffffff"),
        emissive: chucrut ? "#3a3010" : "#4a0a00",
        emissiveIntensity: 0.4,
      }),
      hoja2: new THREE.MeshPhysicalMaterial({
        color: chucrut ? "#d8e8a0" : "#ff9a3a",
        roughness: 0.45,
        sheen: 1,
        emissive: chucrut ? "#303a10" : "#401800",
        emissiveIntensity: 0.4,
      }),
    }),
    [chucrut],
  );
  return (
    <group position={p} scale={s}>
      <mesh material={m.vidrio} position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.38, 0.38, 1.0, 40, 1, true]} />
      </mesh>
      <mesh material={m.tapa} position={[0, 1.04, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.1, 40]} />
      </mesh>
      {[...Array(14)].map((_, i) => (
        <mesh
          key={i}
          geometry={hojas[i % 3]}
          material={i % 3 === 0 ? m.hoja2 : m.hoja}
          position={[
            (rnd(i) - 0.5) * 0.42,
            0.12 + (i / 14) * 0.72,
            (rnd(i + 3) - 0.5) * 0.42,
          ]}
          rotation={[rnd(i + 1) * 3, rnd(i + 2) * 3 + t * 0.02, 0]}
          scale={[0.16, 0.08, 0.14]}
        />
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ moléculas */
/** Lactosa: dos anillos hexagonales unidos (glucosa + galactosa). `corta` (0..1) los separa. */
export const Lactosa: React.FC<{
  p: V3;
  s?: number;
  corta?: number;
  r?: V3;
}> = ({ p, s = 1, corta = 0, r = [0, 0, 0] }) => {
  const m = useMemo(
    () => ({
      a: brillo("#bfe8ff", 0.9),
      b: brillo("#ffd05a", 0.9),
      enlace: brillo("#ffffff", 0.7),
    }),
    [],
  );
  const sep = corta * 0.6;
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh material={m.a} position={[-0.32 - sep, 0, 0]}>
        <torusGeometry args={[0.22, 0.05, 6, 6]} />
      </mesh>
      <mesh
        material={m.b}
        position={[0.32 + sep, 0, 0]}
        rotation={[0, 0, Math.PI / 6]}
      >
        <torusGeometry args={[0.22, 0.05, 6, 6]} />
      </mesh>
      <mesh
        material={m.enlace}
        rotation={[0, 0, Math.PI / 2]}
        visible={corta < 0.15}
        scale={[1, 1 - corta * 4, 1]}
      >
        <cylinderGeometry args={[0.035, 0.035, 0.24, 8]} />
      </mesh>
    </group>
  );
};

/** Hebra de fibra (tubo verde enrollado). `come` (0..1) la acorta desde un extremo. */
export const Fibra: React.FC<{
  t: number;
  p: V3;
  s?: number;
  r?: V3;
  come?: number;
  semilla?: number;
}> = ({ t, p, s = 1, r = [0, 0, 0], come = 0, semilla = 0 }) => {
  const g = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      pts.push(
        new THREE.Vector3(
          -1 + u * 2,
          Math.sin(u * 7 + semilla) * 0.12,
          Math.cos(u * 9 + semilla) * 0.1,
        ),
      );
    }
    return new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts),
      80,
      0.06,
      8,
      false,
    );
  }, [semilla]);
  useEffect(() => () => g.dispose(), [g]);
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: C_FIBRA,
        roughness: 0.4,
        sheen: 1,
        emissive: "#0a5a20",
        emissiveIntensity: 0.6,
      }),
    [],
  );
  const queda = Math.max(0.001, 1 - come);
  return (
    <group
      position={p}
      rotation={[r[0], r[1], r[2] + Math.sin(t * 0.6 + semilla) * 0.1]}
      scale={s}
    >
      <group position={[1 - queda, 0, 0]} scale={[queda, 1, 1]}>
        <mesh geometry={g} material={mat} />
      </group>
    </group>
  );
};

/** Señal de inflamación: bolita roja con pinchos. */
export const geoPincho = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const base = new THREE.IcosahedronGeometry(1, 2);
    const pos = base.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, i);
      const d = v.clone().normalize();
      const pico =
        Math.max(Math.abs(d.x), Math.abs(d.y), Math.abs(d.z)) > 0.93 ? 1.6 : 1;
      const n = Math.pow(
        Math.abs(Math.sin(d.x * 6) * Math.sin(d.y * 6) * Math.sin(d.z * 6)),
        0.5,
      );
      v.multiplyScalar(Math.max(pico, 1 + n * 0.7));
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    base.computeVertexNormals();
    g = base;
    return g;
  };
})();

/* ------------------------------------------------------------------ intestino */
/**
 * Pared del intestino vista por dentro: un suelo curvo (como un medio tubo) cubierto de vellosidades.
 * `fuerza` (0..1) hace que la capa de células brille y se vea más compacta (la barrera).
 */
export const Pared: React.FC<{
  t: number;
  s?: number;
  fuerza?: number;
  inflama?: number;
}> = ({ t, s = 1, fuerza = 0, inflama = 0 }) => {
  const vello = useMemo(() => new THREE.CapsuleGeometry(0.12, 0.55, 6, 14), []);
  const suelo = useMemo(
    () =>
      new THREE.CylinderGeometry(
        3,
        3,
        8,
        64,
        1,
        true,
        Math.PI * 0.6,
        Math.PI * 0.8,
      ),
    [],
  );
  useEffect(
    () => () => {
      vello.dispose();
      suelo.dispose();
    },
    [vello, suelo],
  );
  const m = useMemo(
    () => ({
      tejido: new THREE.MeshPhysicalMaterial({
        color: "#e8909a",
        roughness: 0.45,
        sheen: 1,
        sheenColor: new THREE.Color("#ffd0d8"),
        emissive: "#4a0a18",
        emissiveIntensity: 0.4,
        side: THREE.DoubleSide,
      }),
      vello: new THREE.MeshPhysicalMaterial({
        color: "#f4a8b0",
        roughness: 0.4,
        sheen: 1,
        sheenColor: new THREE.Color("#ffe0e8"),
        clearcoat: 0.6,
        emissive: "#5a1020",
        emissiveIntensity: 0.35,
      }),
    }),
    [],
  );
  m.vello.emissive.set(
    new THREE.Color("#5a1020")
      .lerp(new THREE.Color("#5a3a10"), fuerza)
      .lerp(new THREE.Color("#8a0a10"), inflama),
  );
  m.vello.emissiveIntensity = 0.35 + fuerza * 0.35 + inflama * 0.4;
  const N = 90;
  return (
    <group scale={s}>
      <mesh
        geometry={suelo}
        material={m.tejido}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 2.6, 0]}
      />
      {[...Array(N)].map((_, i) => {
        const fila = Math.floor(i / 10);
        const col = i % 10;
        const z = -3.2 + fila * 0.65 + (col % 2) * 0.3;
        const ang = -0.62 + (col / 9) * 1.24 + (rnd(i) - 0.5) * 0.05;
        const R = 3;
        const x = Math.sin(ang) * R;
        const y = 2.6 - Math.cos(ang) * R;
        const ond = Math.sin(t * 1.4 + i * 0.7) * 0.06;
        const alto = 1 + fuerza * 0.12 - inflama * 0.1;
        return (
          <mesh
            key={i}
            geometry={vello}
            material={m.vello}
            position={[x * 0.97, y + 0.38 * Math.cos(ang), z]}
            rotation={[ond, 0, ang + ond]}
            scale={[1 + inflama * 0.25, alto, 1 + inflama * 0.25]}
          />
        );
      })}
    </group>
  );
};

/**
 * Corte de la pared: fila de células (ladrillos redondeados) unidas. `fuerza` (0..1) las junta y
 * hace brillar las uniones; `hueco` (0..1) las separa (barrera débil).
 */
export const Celulas: React.FC<{
  t: number;
  p?: V3;
  s?: number;
  fuerza?: number;
  hueco?: number;
  n?: number;
}> = ({ t, p = [0, 0, 0], s = 1, fuerza = 0, hueco = 0, n = 9 }) => {
  const g = useMemo(() => new THREE.CapsuleGeometry(0.16, 0.42, 6, 16), []);
  useEffect(() => () => g.dispose(), [g]);
  const m = useMemo(
    () => ({
      celula: new THREE.MeshPhysicalMaterial({
        color: "#f4b0b8",
        roughness: 0.35,
        clearcoat: 0.8,
        sheen: 1,
        emissive: "#5a1828",
        emissiveIntensity: 0.4,
      }),
      nucleo: new THREE.MeshPhysicalMaterial({
        color: "#a05aff",
        roughness: 0.3,
        emissive: "#3a1a6a",
        emissiveIntensity: 0.6,
      }),
      union: brillo(C_BUTI, 2.2),
    }),
    [],
  );
  const sep = 0.36 + hueco * 0.14 - fuerza * 0.02;
  return (
    <group position={p} scale={s}>
      {[...Array(n)].map((_, i) => {
        const x = (i - (n - 1) / 2) * sep;
        const late = 1 + Math.sin(t * 2 + i) * 0.02;
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh geometry={g} material={m.celula} scale={[late, 1, late]} />
            <mesh material={m.nucleo} position={[0, -0.08, 0.05]} scale={0.09}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
            {i < n - 1 && (
              <mesh
                material={m.union}
                position={[sep / 2, 0.22, 0]}
                scale={[
                  0.03 * fuerza + 0.001,
                  0.28 * fuerza + 0.001,
                  0.2 * fuerza + 0.001,
                ]}
                visible={fuerza > 0.02}
              >
                <boxGeometry args={[1, 1, 1]} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

/** Escudo translúcido (la barrera que protege). */
export const Escudo: React.FC<{
  p?: V3;
  s?: number;
  o?: number;
  color?: string;
}> = ({ p = [0, 0, 0], s = 1, o = 1, color = C_SANO }) => {
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [color],
  );
  mat.opacity = 0.22 * o;
  return (
    <mesh material={mat} position={p} scale={s} visible={o > 0.01}>
      <sphereGeometry args={[1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
    </mesh>
  );
};
