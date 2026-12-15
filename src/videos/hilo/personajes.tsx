import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, V3 } from "../ayuno/escena";

/**
 * Personajes de dibujos animados para los vídeos de la boca y del intestino: bacterias y microbios con
 * cara (ojos que parpadean y miran, cejas, boca que sonríe o se asusta, mejillas y pelitos que se mueven).
 * Todo se calcula a partir de `t`, así que cada fotograma es reproducible.
 */

export type Forma = "bacilo" | "coco" | "espiral" | "levadura";

export type PropsBichito = {
  t: number;
  p: V3;
  s?: number;
  color: string;
  forma?: Forma;
  /** −1 asustado o enfadado · 0 neutro · 1 contento */
  animo?: number;
  /** punto al que mira (normalmente la cámara): el personaje gira hacia él */
  mira?: V3;
  /** semilla para que cada uno se mueva distinto */
  id?: number;
  /** pelitos (flagelos) */
  pelos?: boolean;
  /** 0..1: se aplasta y estira como si saltara */
  salta?: number;
  /** brillo propio (para que se lea sobre fondos oscuros) */
  luz?: number;
  /** inclinación extra (rad) */
  rollo?: number;
};

const geo = {
  esfera: new THREE.SphereGeometry(1, 28, 20),
  esferaB: new THREE.SphereGeometry(1, 14, 10),
  capsula: new THREE.CapsuleGeometry(0.5, 0.9, 10, 20),
  pelo: new THREE.CapsuleGeometry(0.06, 0.7, 4, 6),
  boca: new THREE.TorusGeometry(0.2, 0.045, 8, 20, Math.PI),
  ceja: new THREE.CapsuleGeometry(0.035, 0.16, 4, 6),
  toro: new THREE.TorusGeometry(0.42, 0.2, 14, 36),
};

const cache = new Map<string, THREE.Material>();
const matCuerpo = (color: string) => {
  const k = "c" + color;
  if (!cache.has(k)) {
    const c = new THREE.Color(color);
    cache.set(
      k,
      new THREE.MeshPhysicalMaterial({
        color: c,
        roughness: 0.35,
        clearcoat: 1,
        clearcoatRoughness: 0.2,
        sheen: 1,
        sheenColor: c.clone().lerp(new THREE.Color("#ffffff"), 0.5),
        emissive: c,
        emissiveIntensity: 0.25,
      }),
    );
  }
  return cache.get(k) as THREE.MeshPhysicalMaterial;
};
const matPelo = (color: string) => {
  const k = "p" + color;
  if (!cache.has(k))
    cache.set(
      k,
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(color).multiplyScalar(0.75),
        roughness: 0.5,
        emissive: color,
        emissiveIntensity: 0.15,
      }),
    );
  return cache.get(k)!;
};
const mats = {
  ojo: new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: 0.15,
    clearcoat: 1,
    emissive: "#ffffff",
    emissiveIntensity: 0.25,
  }),
  pupila: new THREE.MeshPhysicalMaterial({
    color: "#0a0a14",
    roughness: 0.1,
    clearcoat: 1,
  }),
  brillo: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
  boca: new THREE.MeshStandardMaterial({ color: "#2a0a14", roughness: 0.6 }),
  mejilla: new THREE.MeshBasicMaterial({
    color: "#ff7a9a",
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  }),
  ceja: new THREE.MeshStandardMaterial({ color: "#1a0a14", roughness: 0.6 }),
};

/** Ángulos para que un objeto en `p` mire hacia `obj` (orden YXZ). */
const orientar = (p: V3, obj: V3): [number, number] => {
  const dx = obj[0] - p[0];
  const dy = obj[1] - p[1];
  const dz = obj[2] - p[2];
  return [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz)];
};

/** Una bacteria o microbio con cara. */
export const Bichito: React.FC<PropsBichito> = ({
  t,
  p,
  s = 1,
  color,
  forma = "bacilo",
  animo = 0,
  mira,
  id = 0,
  pelos = false,
  salta = 0,
  luz = 0.25,
  rollo = 0,
}) => {
  const cuerpo = matCuerpo(color);
  cuerpo.emissiveIntensity = luz;
  const fase = rnd(id + 1) * 10;
  const bote = Math.sin(t * (3 + rnd(id + 2) * 2) + fase);
  const aplasta = 1 + bote * (0.04 + salta * 0.12);
  const [pitch, yaw] = mira ? orientar(p, mira) : [0, 0];
  // parpadeo: cada 2-4 s, cierra los ojos 0,12 s
  const per = 2.2 + rnd(id + 3) * 1.8;
  const ft = ((t + fase) % per) / per;
  const parpado = ft > 0.96 ? 0.12 : 1;
  const asustado = Math.max(0, -animo);
  const contento = Math.max(0, animo);
  // mirada que se mueve un poco
  const mx = Math.sin(t * 0.9 + fase) * 0.04;
  const my = Math.cos(t * 0.7 + fase) * 0.03;
  const largo = forma === "bacilo" ? 1.45 : 1;
  const ancho = forma === "bacilo" ? 0.5 : forma === "levadura" ? 0.55 : 0.5;
  const zc = ancho * 0.92; // cara: delante del cuerpo
  const yc = forma === "bacilo" ? 0.18 : 0.08;
  const ojoR = 0.13 * (1 + asustado * 0.25);
  return (
    <group
      position={[p[0], p[1] + Math.abs(bote) * salta * 0.25 * s, p[2]]}
      rotation={
        new THREE.Euler(
          pitch,
          yaw,
          rollo + Math.sin(t * 1.3 + fase) * 0.08,
          "YXZ",
        )
      }
      scale={s}
    >
      <group>
        {/* cuerpo */}
        {forma === "bacilo" && (
          <mesh
            geometry={geo.capsula}
            material={cuerpo}
            scale={[aplasta * 1.0, (1 / aplasta) * 1.0, aplasta]}
          />
        )}
        {forma === "coco" && (
          <mesh
            geometry={geo.esfera}
            material={cuerpo}
            scale={[0.5 * aplasta, 0.5 / aplasta, 0.5 * aplasta]}
          />
        )}
        {forma === "levadura" && (
          <>
            <mesh
              geometry={geo.esfera}
              material={cuerpo}
              scale={[0.55 * aplasta, 0.5 / aplasta, 0.55 * aplasta]}
            />
            <mesh
              geometry={geo.esfera}
              material={cuerpo}
              position={[0.42, 0.32, -0.1]}
              scale={0.22}
            />
          </>
        )}
        {forma === "espiral" && (
          <>
            <mesh
              geometry={geo.toro}
              material={cuerpo}
              scale={[1, 1, 0.8]}
              rotation={[0, 0, t * 0.5]}
            />
            <mesh
              geometry={geo.esfera}
              material={cuerpo}
              scale={[0.42 * aplasta, 0.42 / aplasta, 0.42 * aplasta]}
            />
          </>
        )}
        {/* pelitos (flagelos) que ondulan */}
        {pelos &&
          [...Array(6)].map((_, i) => {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            const ond = Math.sin(t * 6 + i * 1.7 + fase) * 0.35;
            const r = forma === "bacilo" ? 0.42 : 0.46;
            return (
              <mesh
                key={i}
                geometry={geo.pelo}
                material={matPelo(color)}
                position={[
                  Math.cos(a) * r,
                  (forma === "bacilo" ? -0.55 : -0.2) + Math.sin(a) * 0.1,
                  Math.sin(a) * r * 0.6 - 0.1,
                ]}
                rotation={[0.3 + ond * 0.5, 0, Math.cos(a) * 1.2 + ond]}
              />
            );
          })}
        {/* cara */}
        <group position={[0, yc * largo, zc]}>
          {([-1, 1] as const).map((l) => (
            <group key={l} position={[l * 0.17, 0.08, 0]}>
              <mesh
                geometry={geo.esfera}
                material={mats.ojo}
                scale={[ojoR, ojoR * 1.15 * parpado, ojoR * 0.6]}
              />
              <mesh
                geometry={geo.esferaB}
                material={mats.pupila}
                position={[mx * (1 - asustado), my, ojoR * 0.5]}
                scale={[
                  ojoR * 0.55 * (1 - asustado * 0.35),
                  ojoR * 0.6 * parpado * (1 - asustado * 0.35),
                  ojoR * 0.3,
                ]}
              />
              <mesh
                geometry={geo.esferaB}
                material={mats.brillo}
                position={[mx + 0.03, my + 0.04, ojoR * 0.72]}
                scale={ojoR * 0.18 * parpado}
              />
              {/* cejas: enfadadas o preocupadas */}
              {asustado > 0.05 && (
                <mesh
                  geometry={geo.ceja}
                  material={mats.ceja}
                  position={[0, ojoR * 1.45, 0.02]}
                  rotation={[0, 0, Math.PI / 2 - l * 0.45 * asustado]}
                />
              )}
              {/* mejillas cuando está contento */}
              {contento > 0.3 && (
                <mesh
                  geometry={geo.esferaB}
                  material={mats.mejilla}
                  position={[l * 0.1, -0.16, -0.02]}
                  scale={[0.07, 0.045, 0.02]}
                />
              )}
            </group>
          ))}
          {/* boca: sonrisa (media luna hacia abajo), recta o una «o» de susto */}
          {asustado > 0.4 ? (
            <mesh
              geometry={geo.esferaB}
              material={mats.boca}
              position={[0, -0.15, 0.0]}
              scale={[0.07, 0.09 + 0.03 * Math.sin(t * 9), 0.03]}
            />
          ) : (
            <mesh
              geometry={geo.boca}
              material={mats.boca}
              position={[0, -0.1 - contento * 0.03, 0]}
              rotation={[0, 0, Math.PI]}
              scale={[0.7 + contento * 0.4, 0.25 + contento * 0.85, 1]}
            />
          )}
        </group>
      </group>
    </group>
  );
};

/** Muchos bichitos de golpe (cada uno con su `id`), en las posiciones que da `f`. */
export const Grupo: React.FC<{
  n: number;
  t: number;
  f: (i: number) => Omit<PropsBichito, "t"> | null;
}> = ({ n, t, f }) => (
  <>
    {[...Array(n)].map((_, i) => {
      const b = f(i);
      return b ? <Bichito key={i} t={t} {...b} id={b.id ?? i} /> : null;
    })}
  </>
);
