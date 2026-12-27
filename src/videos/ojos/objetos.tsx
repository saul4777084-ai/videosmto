import React, { useMemo } from "react";
import * as THREE from "three";
import { V3 } from "../ayuno/escena";
import { brillo } from "../cola/objetos";
import { Contador } from "../escaleras/objetos";
import { Anillo } from "../estirar/objetos";
import { Hilo } from "../leer/objetos";
import { Ojo } from "../movil/objetos";
import { pantalla } from "./pose";

/**
 * Objetos del vídeo "¿Qué le pasa a tus ojos si sigues la regla 20-20-20 durante 30 días?".
 * A propósito casi no hay: la persona (el Atleta de las sentadillas), su silla, una mesa con
 * pantalla, una ventana de luz a lo lejos, el ojo en primer plano y unos anillos y rayos de luz.
 */

export const C_ACENTO = "#4ad8ff";
export const C_PANTALLA = "#7ac8ff";
export const C_TENSO = "#ff5a4a";
export const C_RELAJA = "#5affb0";
export const C_LEJOS = "#ffd25a";
export const C_LAGRIMA = "#bfe8ff";
export const C_HABITO = "#ffb84a";
export const C_NO = "#ff5a6a";

export { Anillo, Contador, Hilo, Ojo };

/** Mesa con una pantalla (que se puede alejar: `lejos` 0..1) y un teclado. */
export const Puesto: React.FC<{ t: number; lejos?: number; luz?: number; op?: number }> = ({ t, lejos = 0, luz = 1, op = 1 }) => {
  const m = useMemo(
    () => ({
      tablero: new THREE.MeshPhysicalMaterial({ color: "#1c2632", roughness: 0.2, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true }),
      pata: new THREE.MeshPhysicalMaterial({ color: "#6a7488", roughness: 0.3, metalness: 0.85, transparent: true }),
      marco: new THREE.MeshPhysicalMaterial({ color: "#20242e", roughness: 0.3, metalness: 0.6, clearcoat: 1, transparent: true }),
      pantalla: (() => {
        const x = brillo(C_PANTALLA, 1.4);
        x.transparent = true;
        return x;
      })(),
      borde: (() => {
        const x = brillo("#3ab8ff", 1.2);
        x.transparent = true;
        return x;
      })(),
      tecla: new THREE.MeshPhysicalMaterial({ color: "#3a4252", roughness: 0.5, metalness: 0.3, transparent: true }),
    }),
    [],
  );
  for (const k of Object.values(m)) k.opacity = op;
  m.pantalla.emissiveIntensity = (1.1 + 0.12 * Math.sin(t * 2.3)) * luz;
  const alto = 0.72;
  const P = pantalla(lejos);
  return (
    <group>
      <mesh material={m.tablero} position={[0, alto, 0.33]}>
        <boxGeometry args={[1.3, 0.035, 0.66]} />
      </mesh>
      <mesh material={m.borde} position={[0, alto, 0.0]}>
        <boxGeometry args={[1.3, 0.012, 0.006]} />
      </mesh>
      {[-0.6, 0.6].flatMap((x) =>
        [0.06, 0.6].map((z) => (
          <mesh key={`${x}${z}`} material={m.pata} position={[x, alto / 2, z]}>
            <cylinderGeometry args={[0.016, 0.016, alto, 12]} />
          </mesh>
        )),
      )}
      {/* teclado */}
      <mesh material={m.tecla} position={[0, alto + 0.025, 0.1]}>
        <boxGeometry args={[0.36, 0.014, 0.12]} />
      </mesh>
      {/* pantalla con su pie */}
      <group position={[0, 0, P[2]]}>
        <mesh material={m.pata} position={[0, alto + 0.12, 0.03]}>
          <boxGeometry args={[0.04, 0.24, 0.02]} />
        </mesh>
        <mesh material={m.pata} position={[0, alto + 0.022, 0.03]}>
          <boxGeometry args={[0.18, 0.01, 0.12]} />
        </mesh>
        <mesh material={m.marco} position={[0, P[1], 0.012]}>
          <boxGeometry args={[0.54, 0.33, 0.02]} />
        </mesh>
        {[
          [0, 0.167, 0.545, 0.006],
          [0, -0.167, 0.545, 0.006],
          [0.272, 0, 0.006, 0.335],
          [-0.272, 0, 0.006, 0.335],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} material={m.borde} position={[x, P[1] + y, 0.023]}>
            <boxGeometry args={[w, h, 0.004]} />
          </mesh>
        ))}
        <mesh material={m.pantalla} position={[0, P[1], 0.0]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.51, 0.3]} />
        </mesh>
      </group>
      <pointLight position={[0, P[1], P[2] - 0.2]} intensity={0.5 * op * luz} distance={1.2} color={C_PANTALLA} />
    </group>
  );
};

/** Ventana de luz a lo lejos (el sitio a «6 metros» al que se mira). `o` brillo 0..1. */
export const Ventana: React.FC<{ p: V3; o?: number; t: number }> = ({ p, o = 1, t }) => {
  const m = useMemo(() => {
    const marco = brillo(C_LEJOS, 2.0);
    marco.transparent = true;
    const cielo = new THREE.MeshBasicMaterial({ color: "#6ab8ff", transparent: true, toneMapped: false });
    const sol = brillo("#fff0b0", 3);
    sol.transparent = true;
    const monte = new THREE.MeshBasicMaterial({ color: "#2a6a4a", transparent: true, toneMapped: false });
    return { marco, cielo, sol, monte };
  }, []);
  m.marco.opacity = 0.3 + o * 0.7;
  m.cielo.opacity = 0.15 + o * 0.6;
  m.sol.opacity = 0.2 + o * 0.8;
  m.monte.opacity = 0.15 + o * 0.7;
  const W = 1.4;
  const H = 1.0;
  return (
    <group position={p} rotation={[0, Math.PI, 0]}>
      <mesh material={m.cielo}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <mesh material={m.sol} position={[0.3, 0.18 + Math.sin(t * 0.3) * 0.01, 0.01]}>
        <circleGeometry args={[0.12, 32]} />
      </mesh>
      <mesh material={m.monte} position={[-0.2, -0.38, 0.02]} rotation={[0, 0, 0.25]}>
        <planeGeometry args={[1.1, 0.4]} />
      </mesh>
      <mesh material={m.monte} position={[0.35, -0.4, 0.02]} rotation={[0, 0, -0.3]}>
        <planeGeometry args={[0.9, 0.35]} />
      </mesh>
      {[
        [0, H / 2, W, 0.03],
        [0, -H / 2, W, 0.03],
        [W / 2, 0, 0.03, H],
        [-W / 2, 0, 0.03, H],
        [0, 0, 0.02, H],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} material={m.marco} position={[x, y, 0.03]}>
          <boxGeometry args={[w, h, 0.02]} />
        </mesh>
      ))}
      <pointLight position={[0, 0, 0.6]} intensity={o * 1.2} distance={4} color={C_LEJOS} />
    </group>
  );
};

/** Rayo de la mirada de los ojos `a` al punto `b`, con pulsos de luz que viajan. `o` 0..1. */
export const Mirada: React.FC<{ a: V3; b: V3; o?: number; color?: string; t: number }> = ({ a, b, o = 1, color = C_LEJOS, t }) => {
  const mat = useMemo(() => brillo(color, 2.6), [color]);
  if (o < 0.01) return null;
  return (
    <>
      <Hilo a={a} b={b} o={o * 0.7} color={color} />
      {[0, 1, 2, 3].map((i) => {
        const f = (t * 0.8 + i / 4) % 1;
        const p: V3 = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
        return (
          <mesh key={i} material={mat} position={p} scale={0.012 * o * (1 - f * 0.3)}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        );
      })}
    </>
  );
};

/**
 * El músculo que enfoca (el ciliar), dibujado como un anillo grueso alrededor del iris del ojo
 * en primer plano (ojo de diámetro 1 en el origen). `tension` 0..1: rojo, apretado y temblando;
 * 0: verde, ancho y en calma.
 */
export const Musculo: React.FC<{ t: number; tension: number; o?: number }> = ({ t, tension, o = 1 }) => {
  const mat = useMemo(() => {
    const x = brillo(C_RELAJA, 2.2);
    x.transparent = true;
    x.depthWrite = false;
    return x;
  }, []);
  const c = new THREE.Color(C_RELAJA).lerp(new THREE.Color(C_TENSO), tension);
  mat.color.copy(c);
  mat.emissive.copy(c);
  mat.opacity = o * 0.85;
  const tiembla = tension * 0.012 * Math.sin(t * 31);
  const r = 0.29 - tension * 0.035 + tiembla + (1 - tension) * 0.015 * Math.sin(t * 1.4);
  return (
    <group position={[0, 0, 0.47]} visible={o > 0.01}>
      <mesh material={mat}>
        <torusGeometry args={[r, 0.018 + tension * 0.01, 10, 72]} />
      </mesh>
      {[...Array(24)].map((_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return (
          <mesh key={i} material={mat} position={[Math.cos(a) * (r + 0.035), Math.sin(a) * (r + 0.035), 0]} rotation={[0, 0, a]}>
            <boxGeometry args={[0.035 + tension * 0.025, 0.007, 0.007]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Gotitas de lágrima que cubren el ojo al parpadear (ojo de diámetro 1 en el origen). */
export const Lagrimas: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => {
  const mat = useMemo(() => {
    const x = brillo(C_LAGRIMA, 2.4);
    x.transparent = true;
    x.depthWrite = false;
    return x;
  }, []);
  mat.opacity = o * 0.8;
  return (
    <group visible={o > 0.01}>
      {[...Array(30)].map((_, i) => {
        const a = (i / 30) * Math.PI * 2 + t * 0.2;
        const rr = 0.12 + ((i * 7) % 10) * 0.025;
        const z = Math.sqrt(Math.max(0, 0.56 * 0.56 - rr * rr)) + 0.01;
        return (
          <mesh key={i} material={mat} position={[Math.cos(a) * rr, Math.sin(a) * rr * 0.75, z]} scale={0.008 * (0.6 + 0.4 * Math.sin(t * 2 + i))}>
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Alarma/aviso (campanita de luz) que aparece sobre la pantalla: `o` 0..1, vibra con `t`. */
export const Aviso: React.FC<{ p: V3; o?: number; t: number }> = ({ p, o = 1, t }) => {
  const mat = useMemo(() => {
    const x = brillo(C_HABITO, 2.2);
    x.transparent = true;
    return x;
  }, []);
  mat.opacity = o;
  return (
    <group position={p} rotation={[0, 0, Math.sin(t * 18) * 0.15 * o]} scale={0.6 + o * 0.4} visible={o > 0.01}>
      <mesh material={mat} position={[0, 0.02, 0]}>
        <sphereGeometry args={[0.045, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh material={mat} position={[0, 0.0, 0]}>
        <cylinderGeometry args={[0.045, 0.06, 0.04, 20, 1, true]} />
      </mesh>
      <mesh material={mat} position={[0, -0.03, 0]}>
        <sphereGeometry args={[0.012, 10, 8]} />
      </mesh>
    </group>
  );
};
