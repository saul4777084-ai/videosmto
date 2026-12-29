import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, V3 } from "../ayuno/escena";
import { brillo } from "../cola/objetos";
import { Reloj, Senal } from "../despacio/objetos";
import { Contador } from "../escaleras/objetos";
import { Anillo } from "../estirar/objetos";
import { Digestivo, Nube } from "../frutos/objetos";
import { Hilo } from "../leer/objetos";

/**
 * Objetos del vídeo "¿Qué le pasa a tu cuerpo si tomas un Red Bull al día durante 30 días?".
 * A propósito casi no hay: la persona (el Atleta de las sentadillas), su silla, una lata genérica
 * (sin marca), sus órganos, receptores de cansancio alrededor del cerebro, unos dientes y anillos de luz.
 */

export const C_ACENTO = "#ffd23a";
export const C_CAFEINA = "#ffd23a";
export const C_CANSANCIO = "#6a8aff";
export const C_AZUCAR = "#ffffff";
export const C_CORAZON = "#ff5a7a";
export const C_ACIDO = "#c8ff3a";
export const C_DOLOR = "#ff4a4a";
export const C_CALMA = "#5ad8ff";
export const C_SANO = "#5affb0";
export const C_NO = "#ff5a6a";

export { Anillo, Contador, Digestivo, Hilo, Nube, Reloj, Senal };

const esfera = new THREE.SphereGeometry(1, 14, 10);
const caja = new THREE.BoxGeometry(1, 1, 1);

/** Lata genérica de 250 ml (sin logotipo): cuerpo grafito, franjas de luz y tapa metálica. `luz` hace brillar las franjas. */
export const Lata: React.FC<{ p: V3; r?: V3; s?: number; luz?: number; o?: number }> = ({ p, r = [0, 0, 0], s = 1, luz = 0, o = 1 }) => {
  const m = useMemo(
    () => ({
      cuerpo: new THREE.MeshPhysicalMaterial({ color: "#2a2e38", roughness: 0.25, metalness: 0.85, clearcoat: 1, emissive: "#1a1e2a", emissiveIntensity: 0.4, transparent: true }),
      tapa: new THREE.MeshPhysicalMaterial({ color: "#d8dce4", roughness: 0.2, metalness: 1, clearcoat: 1, emissive: "#8a90a0", emissiveIntensity: 0.25, transparent: true }),
      franja: (() => {
        const x = brillo(C_ACENTO, 1.6);
        x.transparent = true;
        return x;
      })(),
    }),
    [],
  );
  m.franja.emissiveIntensity = 0.8 + luz * 2.4;
  m.cuerpo.opacity = o;
  m.tapa.opacity = o;
  m.franja.opacity = o;
  const R = 0.0265;
  const H = 0.135;
  return (
    <group position={p} rotation={r} scale={s} visible={o > 0.01}>
      <mesh material={m.cuerpo}>
        <cylinderGeometry args={[R, R, H * 0.86, 32]} />
      </mesh>
      <mesh material={m.tapa} position={[0, H * 0.46, 0]}>
        <cylinderGeometry args={[R * 0.82, R, H * 0.06, 32]} />
      </mesh>
      <mesh material={m.tapa} position={[0, -H * 0.46, 0]}>
        <cylinderGeometry args={[R, R * 0.85, H * 0.06, 32]} />
      </mesh>
      {[-0.025, 0.0, 0.025].map((y, i) => (
        <mesh key={i} material={m.franja} position={[0, y, 0]}>
          <cylinderGeometry args={[R * 1.01, R * 1.01, i === 1 ? 0.012 : 0.003, 32, 1, true]} />
        </mesh>
      ))}
      <mesh material={m.tapa} position={[0.008, H * 0.495, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.006, 0.0015, 6, 16]} />
      </mesh>
    </group>
  );
};

/** La bebida subiendo de la lata a la boca en un arco de gotas de luz (`chorro` 0..1). */
export const Chorro: React.FC<{ de: V3; a: V3; chorro: number; t: number; color?: string }> = ({ de, a, chorro, t, color = C_ACENTO }) => {
  const mat = useMemo(() => brillo(color, 2.6), [color]);
  if (chorro <= 0.001 || chorro >= 0.999) return null;
  return (
    <group>
      {[...Array(8)].map((_, i) => {
        const k = chorro - i * 0.06;
        if (k <= 0 || k >= 1) return null;
        const p: V3 = [
          de[0] + (a[0] - de[0]) * k,
          de[1] + (a[1] - de[1]) * k + Math.sin(k * Math.PI) * 0.08,
          de[2] + (a[2] - de[2]) * k + Math.sin(k * Math.PI) * 0.03,
        ];
        return <mesh key={i} geometry={esfera} material={mat} position={p} scale={0.007 * (1 - i * 0.08) * (1 + 0.15 * Math.sin(t * 9 + i))} />;
      })}
    </group>
  );
};

/** Sitios de los receptores alrededor del cerebro (repartidos en una esfera). */
const SITIOS = [...Array(36)].map((_, i) => {
  const y = 1 - ((i + 0.5) / 36) * 2;
  const rr = Math.sqrt(1 - y * y);
  const a = i * 2.399963;
  return [Math.cos(a) * rr, y * 0.8, Math.sin(a) * rr] as V3;
});

/**
 * Receptores de cansancio alrededor del cerebro: `n` copas visibles; en cada una entra la señal de
 * cansancio (bola azul, `cansancio` 0..1) o la cafeína la tapa (bola amarilla, `cafeina` 0..1 de los receptores).
 */
export const Receptores: React.FC<{ c: V3; t: number; n: number; cafeina?: number; cansancio?: number; radio?: number; o?: number }> = ({
  c,
  t,
  n,
  cafeina = 0,
  cansancio = 0,
  radio = 0.15,
  o = 1,
}) => {
  const m = useMemo(
    () => ({
      copa: (() => {
        const x = brillo("#a8b8ff", 1.2);
        x.transparent = true;
        return x;
      })(),
      caf: brillo(C_CAFEINA, 2.4),
      can: brillo(C_CANSANCIO, 2.2),
    }),
    [],
  );
  m.copa.opacity = 0.75 * o;
  return (
    <group position={c} visible={o > 0.01} rotation={[0, t * 0.15, 0]}>
      {SITIOS.slice(0, Math.round(n)).map((s, i) => {
        const p: V3 = [s[0] * radio, s[1] * radio, s[2] * radio];
        const dir = new THREE.Vector3(...s).normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        const e = new THREE.Euler().setFromQuaternion(q);
        const tapada = rnd(i * 7 + 3) < cafeina;
        const libre = !tapada && rnd(i * 5 + 1) < cansancio;
        const late = 1 + 0.15 * Math.sin(t * 4 + i);
        return (
          <group key={i} position={p} rotation={[e.x, e.y, e.z]}>
            <mesh material={m.copa}>
              <torusGeometry args={[0.009, 0.0022, 6, 14]} />
            </mesh>
            {tapada && <mesh geometry={esfera} material={m.caf} position={[0, 0.004, 0]} scale={0.0075 * late} />}
            {libre && <mesh geometry={esfera} material={m.can} position={[0, 0.004, 0]} scale={0.0065 * late} />}
          </group>
        );
      })}
    </group>
  );
};

/** Cubitos de azúcar (1 por gramo) apilados en una rejilla: `lleno` 0..1 de `n`; los que pasan de `limite` en rojo. */
export const Cubos: React.FC<{ p: V3; n: number; lleno: number; limite: number; aviso?: number; t: number; cols?: number; tam?: number }> = ({
  p,
  n,
  lleno,
  limite,
  aviso = 0,
  t,
  cols = 5,
  tam = 0.03,
}) => {
  const m = useMemo(
    () => ({
      blanco: new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.7, emissive: "#ffffff", emissiveIntensity: 0.35, clearcoat: 0.2 }),
      rojo: brillo(C_NO, 1.6),
    }),
    [],
  );
  m.rojo.emissiveIntensity = 1 + aviso * 1.5 * (0.6 + 0.4 * Math.sin(t * 8));
  const vis = Math.round(n * lleno);
  return (
    <group position={p}>
      {[...Array(n)].map((_, i) => {
        if (i >= vis) return null;
        const capa = Math.floor(i / (cols * 3));
        const j = i % (cols * 3);
        const x = (j % cols) - (cols - 1) / 2;
        const z = Math.floor(j / cols) - 1;
        const caida = Math.min(1, (lleno * n - i) / 1.5);
        const y = capa * tam * 1.15 + tam / 2 + (1 - caida) * 0.15;
        return <mesh key={i} geometry={caja} material={i >= limite ? m.rojo : m.blanco} position={[x * tam * 1.15, y, z * tam * 1.15]} rotation={[0, rnd(i) * 0.3, 0]} scale={tam} />;
      })}
    </group>
  );
};

/** Arcada de dientes vista de frente (ampliada delante de la boca): `desgaste` 0..1 los vuelve amarillentos y más pequeños. */
export const Dientes: React.FC<{ p: V3; s?: number; desgaste?: number; o?: number; t: number }> = ({ p, s = 1, desgaste = 0, o = 1, t }) => {
  const m = useMemo(
    () => ({
      esmalte: new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.15, clearcoat: 1, emissive: "#e8f4ff", emissiveIntensity: 0.35, transparent: true }),
      encia: new THREE.MeshPhysicalMaterial({ color: "#ff7a8a", roughness: 0.5, emissive: "#ff5a6a", emissiveIntensity: 0.25, transparent: true }),
    }),
    [],
  );
  const c = new THREE.Color("#ffffff").lerp(new THREE.Color("#e8d08a"), desgaste);
  m.esmalte.color.copy(c);
  m.esmalte.emissive.copy(new THREE.Color("#e8f4ff").lerp(new THREE.Color("#a89040"), desgaste));
  m.esmalte.clearcoat = 1 - desgaste * 0.8;
  m.esmalte.roughness = 0.15 + desgaste * 0.5;
  m.esmalte.opacity = o;
  m.encia.opacity = o * 0.9;
  return (
    <group position={p} scale={s} visible={o > 0.01} rotation={[0.15, Math.sin(t * 0.4) * 0.15, 0]}>
      <mesh material={m.encia} position={[0, 0.03, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.08, 0.018, 8, 32, Math.PI]} />
      </mesh>
      {[...Array(10)].map((_, i) => {
        const a = ((i + 0.5) / 10) * Math.PI;
        const ancho = i === 4 || i === 5 ? 0.022 : i === 3 || i === 6 ? 0.018 : 0.016;
        const k = 1 - desgaste * 0.12;
        return (
          <mesh key={i} material={m.esmalte} position={[Math.cos(a) * 0.08, 0.008, -Math.sin(a) * 0.08 + 0.06]} rotation={[0, -a + Math.PI / 2, 0]} scale={[ancho * k, 0.032 * k, 0.014 * k]}>
            <sphereGeometry args={[1, 14, 10]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Una copa (para «nunca con alcohol»): `o` 0..1. */
export const Copa: React.FC<{ p: V3; o?: number; s?: number }> = ({ p, o = 1, s = 1 }) => {
  const m = useMemo(
    () => ({
      vidrio: new THREE.MeshPhysicalMaterial({ color: "#e8f0ff", roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.5, emissive: "#a8c8ff", emissiveIntensity: 0.4, clearcoat: 1, side: THREE.DoubleSide }),
      vino: brillo("#c81a4a", 1.0),
    }),
    [],
  );
  const perfil = useMemo(
    () =>
      [
        [0.0, 0],
        [0.03, 0],
        [0.03, 0.004],
        [0.004, 0.008],
        [0.004, 0.07],
        [0.02, 0.085],
        [0.034, 0.11],
        [0.036, 0.14],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
    [],
  );
  m.vidrio.opacity = 0.5 * o;
  return (
    <group position={p} scale={s * (0.8 + o * 0.2)} visible={o > 0.01}>
      <mesh material={m.vidrio}>
        <latheGeometry args={[perfil, 28]} />
      </mesh>
      <mesh material={m.vino} position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.031, 0.022, 0.025, 24]} />
      </mesh>
    </group>
  );
};
