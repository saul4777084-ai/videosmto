import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, V3 } from "../ayuno/escena";
import { brillo } from "../cola/objetos";
import { Contador } from "../escaleras/objetos";
import { Anillo } from "../estirar/objetos";
import { Digestivo, Nube } from "../frutos/objetos";
import { Hilo } from "../leer/objetos";
import { Movil } from "../sentado/objetos";

/**
 * Objetos del vídeo "¿Qué le pasa a tu cuerpo si comes despacio durante 30 días?".
 * A propósito casi no hay: la persona (el Atleta de las sentadillas), su silla, un bol de comida,
 * su estómago e intestino (los del vídeo de los frutos secos), un reloj y anillos de luz.
 */

export const C_ACENTO = "#a8ff5a";
export const C_SALIVA = "#8ad8ff";
export const C_COMIDA = "#ffc85a";
export const C_AVISO = "#5ad8ff";
export const C_LLENO = "#5affb0";
export const C_PRISA = "#ff5a4a";
export const C_AIRE = "#cfe8ff";
export const C_SANO = "#5affb0";
export const C_NO = "#ff5a6a";

export { Anillo, Contador, Digestivo, Hilo, Movil, Nube };

const esfera = new THREE.SphereGeometry(1, 14, 10);
const caja = new THREE.BoxGeometry(1, 1, 1);
const capsula = new THREE.CapsuleGeometry(1, 2, 3, 6);

/** Materiales de la comida: arroz, brócoli, zanahoria (con un poco de brillo para el fondo oscuro). */
const matsComida = (() => {
  let m: THREE.MeshPhysicalMaterial[] | null = null;
  return () => {
    if (!m) {
      m = ["#f4f0e4", "#4ab83a", "#ff8a2a"].map(
        (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.6, clearcoat: 0.3, emissive: c, emissiveIntensity: 0.15 }),
      );
    }
    return m;
  };
})();

/** Un trocito de comida: 0 arroz, 1 brócoli, 2 zanahoria. */
export const Trocito: React.FC<{ tipo: number; p: V3; r?: V3; s?: number; brilla?: number }> = ({ tipo, p, r = [0, 0, 0], s = 1, brilla = 0 }) => {
  const m = matsComida()[tipo % 3];
  const k = s * (1 + brilla * 0.15);
  return (
    <group position={p} rotation={r} scale={k}>
      {tipo % 3 === 0 && <mesh geometry={capsula} material={m} scale={[0.0025, 0.003, 0.0025]} />}
      {tipo % 3 === 1 && (
        <>
          <mesh geometry={esfera} material={m} position={[0, 0.004, 0]} scale={0.007} />
          <mesh geometry={esfera} material={m} position={[0.005, 0.002, 0]} scale={0.005} />
          <mesh geometry={esfera} material={m} position={[-0.004, 0.002, 0.003]} scale={0.005} />
        </>
      )}
      {tipo % 3 === 2 && <mesh geometry={caja} material={m} scale={0.009} />}
    </group>
  );
};

/** Sitio de cada trocito en el bol (montón un poco abombado). */
const MONTON = [...Array(40)].map((_, i) => {
  const a = rnd(i * 3 + 1) * Math.PI * 2;
  const rr = Math.sqrt(rnd(i * 3 + 2)) * 0.058;
  return {
    p: [Math.cos(a) * rr, 0.014 + (0.058 - rr) * 0.3 + rnd(i * 3 + 3) * 0.008, Math.sin(a) * rr] as V3,
    r: [rnd(i + 7) * 6, rnd(i + 9) * 6, rnd(i + 11) * 6] as V3,
    tipo: i % 5 < 2 ? 0 : i % 5 < 4 ? 1 : 2,
  };
});

/** Bol con comida. `luz` hace brillar el borde; `lleno` 0..1 cuánta comida queda. */
export const Bol: React.FC<{ p: V3; s?: number; luz?: number; lleno?: number; color?: string }> = ({ p, s = 1, luz = 0, lleno = 1, color = C_ACENTO }) => {
  const m = useMemo(
    () => ({
      bol: new THREE.MeshPhysicalMaterial({ color: "#e8e4dc", roughness: 0.35, clearcoat: 1, side: THREE.DoubleSide, emissive: "#fff4e0", emissiveIntensity: 0.08 }),
      borde: brillo(color, 1.6),
    }),
    [color],
  );
  m.borde.emissiveIntensity = 0.4 + luz * 2.2;
  const n = Math.round(MONTON.length * lleno);
  return (
    <group position={p} scale={s}>
      <mesh material={m.bol} rotation={[Math.PI, 0, 0]} position={[0, 0.045, 0]}>
        <sphereGeometry args={[0.08, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
      </mesh>
      <mesh material={m.borde} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.045 - 0.08 * Math.cos(Math.PI / 2.4), 0]}>
        <torusGeometry args={[0.08 * Math.sin(Math.PI / 2.4), 0.0025, 6, 40]} />
      </mesh>
      {MONTON.slice(0, n).map((f, i) => (
        <Trocito key={i} tipo={f.tipo} p={f.p} r={f.r} />
      ))}
    </group>
  );
};

/** Un bocado (tres trocitos juntos) que sube en arco del bol a la boca (`vuelo` 0..1). */
export const Vuelo: React.FC<{ de: V3; a: V3; vuelo: number; t: number }> = ({ de, a, vuelo, t }) => {
  if (vuelo <= 0.001 || vuelo >= 0.999) return null;
  const k = vuelo;
  const p: V3 = [
    de[0] + (a[0] - de[0]) * k,
    de[1] + (a[1] - de[1]) * k + Math.sin(k * Math.PI) * 0.12,
    de[2] + (a[2] - de[2]) * k + Math.sin(k * Math.PI) * 0.05,
  ];
  return (
    <group position={p} rotation={[t * 4, t * 3, 0]} scale={1.3 * (1 - k * 0.3)}>
      <Trocito tipo={0} p={[0.004, 0, 0]} brilla={1} />
      <Trocito tipo={1} p={[-0.004, 0.002, 0]} brilla={1} />
      <Trocito tipo={2} p={[0, -0.004, 0.003]} brilla={1} s={0.7} />
    </group>
  );
};

/** Reloj de luz (esfera con 12 marcas y una aguja que da vueltas a `vel`). `o` 0..1. */
export const Reloj: React.FC<{ p: V3; t: number; o?: number; vel?: number; color?: string; s?: number }> = ({ p, t, o = 1, vel = 1, color = C_AVISO, s = 1 }) => {
  const mat = useMemo(() => {
    const x = brillo(color, 2.0);
    x.transparent = true;
    x.depthWrite = false;
    return x;
  }, [color]);
  mat.opacity = o * 0.9;
  const a = -t * vel;
  return (
    <group position={p} scale={s * (0.7 + o * 0.3)} visible={o > 0.01}>
      <mesh material={mat}>
        <torusGeometry args={[0.1, 0.005, 8, 48]} />
      </mesh>
      {[...Array(12)].map((_, i) => {
        const b = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} material={mat} position={[Math.sin(b) * 0.085, Math.cos(b) * 0.085, 0]} rotation={[0, 0, -b]}>
            <boxGeometry args={[0.004, i % 3 === 0 ? 0.018 : 0.01, 0.003]} />
          </mesh>
        );
      })}
      <group rotation={[0, 0, a]}>
        <mesh material={mat} position={[0, 0.035, 0]}>
          <boxGeometry args={[0.006, 0.07, 0.003]} />
        </mesh>
      </group>
      <mesh material={mat}>
        <sphereGeometry args={[0.008, 10, 8]} />
      </mesh>
    </group>
  );
};

/** Señal que viaja de `a` a `b` (intestino → cerebro): hilo tenue y pulsos de luz. `llega` 0..1. */
export const Senal: React.FC<{ a: V3; b: V3; o?: number; color?: string; t: number; vel?: number }> = ({ a, b, o = 1, color = C_AVISO, t, vel = 0.6 }) => {
  const mat = useMemo(() => brillo(color, 2.6), [color]);
  if (o < 0.01) return null;
  return (
    <>
      <Hilo a={a} b={b} o={o * 0.6} color={color} />
      {[0, 1, 2].map((i) => {
        const f = (t * vel + i / 3) % 1;
        const p: V3 = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + Math.sin(f * Math.PI) * 0.03];
        return (
          <mesh key={i} material={mat} position={p} scale={0.012 * o}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        );
      })}
    </>
  );
};

/** Tenedor (para los consejos: dejarlo entre bocados). */
export const Tenedor: React.FC<{ p: V3; r?: V3; o?: number }> = ({ p, r = [0, 0, 0], o = 1 }) => {
  const mat = useMemo(() => {
    const x = new THREE.MeshPhysicalMaterial({ color: "#d8dce8", roughness: 0.2, metalness: 0.9, clearcoat: 1, emissive: "#8a9ab8", emissiveIntensity: 0.25, transparent: true });
    return x;
  }, []);
  mat.opacity = o;
  return (
    <group position={p} rotation={r} visible={o > 0.01} scale={0.8 + o * 0.2}>
      <mesh material={mat} position={[0, 0, -0.04]}>
        <boxGeometry args={[0.009, 0.003, 0.11]} />
      </mesh>
      <mesh material={mat} position={[0, 0, 0.02]}>
        <boxGeometry args={[0.02, 0.003, 0.012]} />
      </mesh>
      {[-0.0075, -0.0025, 0.0025, 0.0075].map((x) => (
        <mesh key={x} material={mat} position={[x, 0, 0.04]}>
          <boxGeometry args={[0.0025, 0.003, 0.03]} />
        </mesh>
      ))}
    </group>
  );
};

/** Burbujas de aire en el estómago (las que se tragan al comer deprisa). */
export const Burbujas: React.FC<{ c: V3; n: number; t: number; max?: number; tam?: number }> = ({ c, n, t, max = 16, tam = 0.012 }) => {
  const mat = useMemo(() => {
    const x = new THREE.MeshPhysicalMaterial({ color: C_AIRE, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.55, emissive: C_AIRE, emissiveIntensity: 0.5, clearcoat: 1 });
    return x;
  }, []);
  return (
    <group>
      {[...Array(max)].map((_, i) => {
        const a = rnd(i + 3) * Math.PI * 2 + t * 0.3;
        const rr = 0.03 + rnd(i + 5) * 0.05;
        const y = ((t * 0.08 + rnd(i + 9)) % 1) * 0.09 - 0.03;
        return (
          <mesh key={i} material={mat} position={[c[0] + Math.cos(a) * rr, c[1] + y, c[2] + Math.sin(a) * rr * 0.7 + 0.02]} scale={i < n ? tam * (0.6 + rnd(i + 1) * 0.6) : 0.00001}>
            <sphereGeometry args={[1, 14, 10]} />
          </mesh>
        );
      })}
    </group>
  );
};
