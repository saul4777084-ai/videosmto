import React, { useMemo } from "react";
import * as THREE from "three";
import {
  Cam,
  Enjambre,
  entre,
  Haz,
  mano,
  orbita,
  Particulas,
  rnd,
  ruta,
  suma,
  V3,
} from "../ayuno/escena";
import { Muela } from "../azucar/objetos";
import { brillo, LienzoCola } from "../cola/objetos";
import {
  Arcada,
  C_ACENTO,
  C_BACT,
  C_BACT2,
  C_BACT3,
  C_HILO,
  C_PLACA,
  C_SANGRE,
  C_SANO,
  CajaHilo,
  centrosArcada,
  Cepillo,
  Encia,
  Hilo,
  puntosPlaca,
  Raspador,
  Sarro,
} from "./objetos";
import { Bichito, Forma, Grupo } from "./personajes";

/**
 * Tomas del vídeo "¿Qué le pasa a tu boca si usas hilo dental cada día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 * Las bacterias son personajes con cara (personajes.tsx).
 */
export type PropsToma = { t: number; d: number };

const dist = (a: V3, b: V3) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const COLORES = [C_BACT, C_BACT2, C_BACT3, "#ff6ab0", "#9aff6a"];
const FORMAS: Forma[] = ["bacilo", "coco", "bacilo", "espiral", "coco"];

/** Luces de la boca (como en el vídeo del azúcar). */
const Luces: React.FC<{ sano?: number; rojo?: number }> = ({
  sano = 0,
  rojo = 0,
}) => (
  <>
    <ambientLight intensity={0.25} color="#c8d0ff" />
    <directionalLight position={[2, 3, 2]} intensity={1.6} color="#fff8f0" />
    <directionalLight
      position={[-2, 1, -2]}
      intensity={1.4}
      color={sano > 0.5 ? "#5affc8" : "#a85aff"}
    />
    <directionalLight position={[0, 1.5, 3]} intensity={0.6} color="#ffffff" />
    <pointLight
      position={[0, 0.2, 0.8]}
      intensity={rojo * 1.2}
      distance={2}
      color={C_SANGRE}
    />
  </>
);

/** Dos muelas de cerca (el hueco entre ellas en x = 0). */
const CENTROS2 = centrosArcada(2);
const camHueco = (t: number, d: number, acerca = 0) =>
  ruta(t, [
    {
      t: 0,
      pos: [0.35, 0.85 - acerca * 0.1, 2.15 - acerca * 0.4],
      mira: [0, 0.34, 0],
      fov: 36,
    },
    {
      t: d,
      pos: [-0.2, 0.75 - acerca * 0.1, 1.85 - acerca * 0.4],
      mira: [0, 0.32, 0],
      fov: 36,
    },
  ]);

/** Posiciones de las bacterias alrededor del hueco entre dos muelas. */
const sitioHueco = (i: number): V3 => {
  const a = rnd(i + 11);
  const enHueco = i % 3 !== 2;
  if (enHueco)
    return [
      (rnd(i + 12) - 0.5) * 0.16,
      0.18 + a * 0.42,
      0.05 + rnd(i + 13) * 0.45,
    ];
  const l = rnd(i + 14) < 0.5 ? -1 : 1;
  return [
    l * (0.15 + rnd(i + 15) * 0.5),
    0.62 + rnd(i + 16) * 0.06,
    (rnd(i + 17) - 0.3) * 0.5,
  ];
};

/** Restos de comida (migas) en el hueco. */
const Migas: React.FC<{ t: number; n: number; on: number; quita?: number }> = ({
  t,
  n,
  on,
  quita = 0,
}) => {
  const mats = useMemo(
    () => ({
      m: new THREE.MeshPhysicalMaterial({
        color: "#d8a060",
        roughness: 0.8,
        sheen: 0.5,
        emissive: "#2a1404",
      }),
    }),
    [],
  );
  const g = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  return (
    <Enjambre
      geo={g}
      mat={mats.m}
      n={n}
      f={(i, o) => {
        const p = sitioHueco(i * 7 + 3);
        const cae = quita * (0.6 + rnd(i) * 0.6);
        o.position.set(
          p[0] + (rnd(i + 5) - 0.5) * cae * 0.6,
          p[1] - cae * 0.9,
          p[2] + cae * 0.4,
        );
        o.rotation.set(i + t * cae, i * 2, 0);
        o.scale.setScalar(
          0.035 * (0.6 + rnd(i + 1) * 0.8) * on * (cae > 0.9 ? 0 : 1),
        );
      }}
    />
  );
};

/** Placa: blobs amarillentos y translúcidos pegados al esmalte. */
const Placa: React.FC<{
  t: number;
  centros: V3[];
  on: number;
  quita?: number;
  n?: number;
}> = ({ t, centros, on, quita = 0, n = 90 }) => {
  const mat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: C_PLACA,
      roughness: 0.3,
      transmission: 0.2,
      transparent: true,
      opacity: 0.62,
      clearcoat: 1,
      emissive: "#3a2a04",
      depthWrite: false,
    });
    return m;
  }, []);
  const pts = useMemo(() => puntosPlaca(centros, n), [centros, n]);
  const g = useMemo(() => new THREE.SphereGeometry(1, 14, 10), []);
  return (
    <Enjambre
      geo={g}
      mat={mat}
      n={pts.length}
      f={(i, o) => {
        const q = pts[i];
        const cerca = Math.abs(q.p[0]) < 0.3 ? 1 : 0.3;
        const sigue = 1 - quita * cerca;
        o.position.set(...q.p);
        o.scale.set(
          0.07 * on * sigue * (0.8 + 0.15 * Math.sin(t * 2 + i)),
          0.05 * on * sigue,
          0.07 * on * sigue,
        );
      }}
    />
  );
};

/* =================================================================== INTRODUCCIÓN */

/** La arcada de muelas: el cepillo limpia por fuera; el hilo entra entre los dientes; las bacterias asoman. */
export const TomaIntro: React.FC<
  PropsToma & { marcas: { cepillo: number; entre: number; dentro: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0.3, 0],
    7.4 - (t / d) * 3.4,
    0.35 - (t / d) * 0.35,
    1.4 - (t / d) * 0.6,
  );
  const mira: V3 = [0, 0.32, 0];
  const ce = entre(t, marcas.cepillo - 0.6, marcas.cepillo + 0.3);
  const en = entre(t, marcas.entre - 0.4, marcas.entre + 0.5);
  const centros = useMemo(() => centrosArcada(5), []);
  const vaiven = Math.sin(t * 7) * 0.45;
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={0.8}
      niebla={0.1}
      fondo="#05060c"
      post={{ bloom: 1.0, bokeh: 2.5 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Arcada t={t} n={5} limpia={0.7} />
      {/* el cepillo frota las caras de fuera, no el hueco */}
      <group visible={ce > 0.01}>
        <Cepillo
          p={[vaiven - 1.0 + (1 - ce) * 2.5, 0.38, 0.62]}
          r={[Math.PI / 2, 0, 0]}
          s={0.55}
        />
      </group>
      {/* bacterias que asoman entre los dientes (donde el cepillo no llega) */}
      <Grupo
        n={8}
        t={t}
        f={(i) => {
          const k = i % 4;
          const c = centros[k];
          const sale = entre(
            t,
            marcas.entre - 0.6 + i * 0.08,
            marcas.entre + 0.2 + i * 0.08,
          );
          return {
            p: [
              c[0] + 0.53,
              0.25 + (i >= 4 ? 0.28 : 0) * sale,
              c[2] + 0.1 + sale * 0.22,
            ],
            s: 0.09 * sale,
            color: COLORES[i % 5],
            forma: FORMAS[i % 5],
            animo: 1,
            mira: pos,
          };
        }}
      />
      <pointLight
        position={[0, 0.5, 0.8]}
        intensity={en * 0.6}
        distance={2.5}
        color={C_BACT}
      />
      <Particulas
        t={t}
        n={600}
        centro={[0, 0.4, 0]}
        tam={[4, 2.5, 3]}
        size={0.012}
        op={0.45}
        color="#e0e8ff"
      />
      <Haz
        p={[0, 2.4, -0.8]}
        r={[0.4, 0, 0]}
        largo={3}
        ancho={1.4}
        color="#b08aff"
        int={0.05}
      />
    </LienzoCola>
  );
};

/* =================================================================== SIN HILO */

/** El hueco entre dos muelas: bacterias contentas comiéndose las migas. */
export const TomaBacterias: React.FC<
  PropsToma & { marcas: { bacterias: number } }
> = ({ t, d, marcas }) => {
  const c = camHueco(t, d);
  const ba = entre(t, marcas.bacterias - 1.2, marcas.bacterias + 0.3);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={0.7}
      niebla={0.14}
      fondo="#05060c"
      post={{ bloom: 1.0, bokeh: 2.5 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Arcada t={t} n={2} limpia={0.5} />
      <Migas t={t} n={18} on={1} />
      <Grupo
        n={16}
        t={t}
        f={(i) => {
          const sale = entre(
            t,
            0.2 + i * 0.15 * (1 - ba * 0.5),
            0.6 + i * 0.15,
          );
          const p = sitioHueco(i);
          return {
            p: [p[0] + Math.sin(t * 0.8 + i) * 0.02, p[1], p[2]],
            s: 0.075 * sale * (0.8 + rnd(i) * 0.5),
            color: COLORES[i % 5],
            forma: FORMAS[i % 5],
            animo: 1,
            mira: c.pos,
            salta: 0.5,
            pelos: i % 4 === 0,
          };
        }}
      />
      <Particulas
        t={t}
        n={500}
        centro={[0, 0.4, 0.3]}
        tam={[2, 1.5, 1.5]}
        size={0.008}
        op={0.4}
        color="#e0e8ff"
      />
    </LienzoCola>
  );
};

/** Con los restos de comida forman la placa: una película pegajosa que las atrapa. */
export const TomaPlaca: React.FC<
  PropsToma & { marcas: { pegajosa: number; placa: number } }
> = ({ t, d, marcas }) => {
  const c = camHueco(t, d, 0.5);
  const pl = entre(t, marcas.pegajosa - 0.8, marcas.placa + 0.5);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={0.7}
      niebla={0.14}
      fondo="#05060c"
      post={{ bloom: 1.0, bokeh: 2.5 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <pointLight
        position={[0, 0.4, 0.6]}
        intensity={pl * 0.8}
        distance={1.6}
        color={C_PLACA}
      />
      <Arcada t={t} n={2} limpia={0.5 - pl * 0.3} />
      <Migas t={t} n={18} on={1 - pl * 0.5} />
      <Placa t={t} centros={CENTROS2} on={pl} />
      <Grupo
        n={16}
        t={t}
        f={(i) => {
          const p = sitioHueco(i);
          return {
            p,
            s: 0.075 * (0.8 + rnd(i) * 0.5),
            color: COLORES[i % 5],
            forma: FORMAS[i % 5],
            animo: 1 - pl * 0.6,
            mira: c.pos,
            salta: 0.5 * (1 - pl),
          };
        }}
      />
      <Particulas
        t={t}
        n={500}
        centro={[0, 0.4, 0.3]}
        tam={[2, 1.5, 1.5]}
        size={0.008}
        op={0.4}
        color="#fff0c0"
      />
    </LienzoCola>
  );
};

/* =================================================================== 1 DÍA */

/** El hilo baja por el hueco y arrastra la placa: las bacterias salen volando, asustadas. */
export const TomaHilo: React.FC<
  PropsToma & { marcas: { hilo: number; arrastra: number } }
> = ({ t, d, marcas }) => {
  const c = camHueco(t, d, 0.3);
  const baja = entre(t, marcas.hilo - 0.5, marcas.hilo + 0.8);
  const ar = entre(t, marcas.arrastra - 0.2, marcas.arrastra + 1.6);
  const y = 1.05 - baja * 0.85 + ar * 0.0 + Math.sin(t * 6) * 0.08 * ar;
  const sierra = Math.sin(t * 9) * 0.05 * baja;
  const hilo: V3[] = [
    [-1.2, 1.2, 0.45 + sierra],
    [-0.35, y + 0.35, 0.25 + sierra],
    [0, y, 0.1 + sierra],
    [0.35, y + 0.35, -0.05 + sierra],
    [1.2, 1.2, -0.25 + sierra],
  ];
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={0.7}
      niebla={0.14}
      fondo="#05060c"
      post={{ bloom: 0.55, bokeh: 2.5 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2.5))} mira={c.mira} fov={c.fov} />
      <Luces sano={ar} />
      <pointLight
        position={[0, y + 0.1, 0.4]}
        intensity={0.15 + ar * 0.15}
        distance={1.0}
        color={C_HILO}
      />
      <Arcada t={t} n={2} limpia={0.2 + ar * 0.3} />
      <Migas t={t} n={18} on={1} quita={ar} />
      <Placa t={t} centros={CENTROS2} on={1} quita={ar} />
      <Hilo pts={hilo} r={0.014} />
      <Grupo
        n={16}
        t={t}
        f={(i) => {
          const p = sitioHueco(i);
          const enHueco = i % 3 !== 2;
          // cuando el hilo pasa por su altura, sale despedida hacia fuera y abajo
          const toca = enHueco
            ? entre(
                t,
                marcas.arrastra - 0.3 + rnd(i) * 0.9,
                marcas.arrastra + 0.4 + rnd(i) * 0.9,
              )
            : 0;
          const l = rnd(i + 30) < 0.5 ? -1 : 1;
          const q: V3 = [
            p[0] + l * toca * (0.6 + rnd(i) * 0.6),
            p[1] - toca * toca * 1.2,
            p[2] + toca * 0.9,
          ];
          return {
            p: q,
            s: 0.075 * (0.8 + rnd(i) * 0.5),
            color: COLORES[i % 5],
            forma: FORMAS[i % 5],
            animo: enHueco ? 1 - Math.min(2, baja * 2) : 0.3,
            mira: c.pos,
            rollo: toca * 4 * l,
          };
        }}
      />
      <Particulas
        t={t}
        n={500}
        centro={[0, 0.4, 0.3]}
        tam={[2, 1.5, 1.5]}
        size={0.008}
        op={0.4}
        color="#e0fff8"
      />
    </LienzoCola>
  );
};

/** Reloj 3D sencillo (esfera y agujas que giran deprisa). */
const Reloj: React.FC<{ t: number; p: V3; s?: number; vel?: number }> = ({
  t,
  p,
  s = 1,
  vel = 1,
}) => {
  const m = useMemo(
    () => ({
      esfera: new THREE.MeshPhysicalMaterial({
        color: "#f4fbff",
        roughness: 0.3,
        clearcoat: 1,
        emissive: "#203040",
      }),
      borde: brillo(C_ACENTO, 1.6),
      aguja: new THREE.MeshStandardMaterial({ color: "#0a0a14" }),
    }),
    [],
  );
  return (
    <group position={p} scale={s}>
      <mesh material={m.esfera} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.08, 40]} />
      </mesh>
      <mesh material={m.borde}>
        <torusGeometry args={[0.5, 0.04, 10, 48]} />
      </mesh>
      <mesh
        material={m.aguja}
        position={[0, 0, 0.05]}
        rotation={[0, 0, -t * vel * 6]}
      >
        <boxGeometry args={[0.04, 0.8, 0.02]} />
      </mesh>
      <mesh
        material={m.aguja}
        position={[0, 0, 0.06]}
        rotation={[0, 0, -t * vel * 0.5]}
      >
        <boxGeometry args={[0.05, 0.5, 0.02]} />
      </mesh>
    </group>
  );
};

/** Al cabo de unas horas, las bacterias vuelven poco a poco (el reloj corre). */
export const TomaVuelven: React.FC<
  PropsToma & { marcas: { horas: number; vuelven: number; cada: number } }
> = ({ t, d, marcas }) => {
  const c = camHueco(t, d);
  const vu = entre(t, marcas.vuelven - 0.5, marcas.cada + 0.5);
  const ca = entre(t, marcas.cada - 0.3, marcas.cada + 0.3);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={0.7}
      niebla={0.14}
      fondo="#05060c"
      post={{ bloom: 1.0, bokeh: 2.5 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces sano={1 - vu} />
      <Arcada t={t} n={2} limpia={0.8 - vu * 0.2} />
      <Reloj t={t} p={[0.22, 0.98, 0.35]} s={0.16} vel={1.5} />
      <pointLight
        position={[0.22, 0.98, 0.7]}
        intensity={0.6}
        distance={1.2}
        color={C_ACENTO}
      />
      <Grupo
        n={10}
        t={t}
        f={(i) => {
          const p = sitioHueco(i);
          const llega = entre(
            t,
            marcas.horas - 0.5 + i * 0.35,
            marcas.horas + 0.5 + i * 0.35,
          );
          const l = i % 2 ? 1 : -1;
          const q: V3 = [
            p[0] + l * (1 - llega) * 1.4,
            p[1] + (1 - llega) * 0.6,
            p[2] + (1 - llega) * 0.5,
          ];
          return llega > 0.01
            ? {
                p: q,
                s: 0.07 * (0.8 + rnd(i) * 0.4),
                color: COLORES[i % 5],
                forma: FORMAS[i % 5],
                animo: 1,
                mira: c.pos,
                salta: 0.6,
                pelos: true,
              }
            : null;
        }}
      />
      <Placa t={t} centros={CENTROS2} on={vu * 0.35} />
      <pointLight
        position={[0, 0.5, 0.5]}
        intensity={ca * 0.8}
        distance={1.5}
        color={C_SANO}
      />
      <Particulas
        t={t}
        n={500}
        centro={[0, 0.4, 0.3]}
        tam={[2, 1.5, 1.5]}
        size={0.008}
        op={0.4}
        color="#e0e8ff"
      />
    </LienzoCola>
  );
};

/* =================================================================== 1 SEMANA */

/** La encía entre dos dientes: al principio sangra un poco al pasar el hilo; cada vez menos. */
export const TomaSangrado: React.FC<
  PropsToma & {
    marcas: { sangrar: number; inflamacion: number; menos: number };
  }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [0.35, 0.75, 2.6], mira: [0, 0.2, 0.1], fov: 36 },
    { t: d, pos: [-0.2, 0.65, 2.3], mira: [0, 0.2, 0.1], fov: 36 },
  ]);
  const sa = entre(t, marcas.sangrar - 0.5, marcas.sangrar + 0.5);
  const me = entre(t, marcas.menos - 0.6, marcas.menos + 1.2);
  const inf = 0.75 * (1 - me * 0.8);
  const y = 0.32 + Math.sin(t * 3.2) * 0.12;
  const hilo: V3[] = [
    [-1, 0.9, 0.5],
    [-0.25, y + 0.22, 0.25],
    [0, y, 0.12],
    [0.25, y + 0.22, -0.02],
    [1, 0.9, -0.3],
  ];
  const mS = useMemo(() => brillo(C_SANGRE, 1.4), []);
  const g = useMemo(() => new THREE.SphereGeometry(1, 14, 10), []);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={0.6}
      niebla={0.14}
      fondo="#05060c"
      post={{ bloom: 1.0, bokeh: 2.5 }}
    >
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces rojo={inf * sa * 0.4} sano={me} />
      {CENTROS2.map((p, i) => (
        <Muela key={i} t={t} p={p} limpia={0.7} />
      ))}
      <Encia t={t} centros={CENTROS2} inflama={inf} />
      <Hilo pts={hilo} r={0.012} />
      {/* gotitas de sangre en el borde de la encía (menos cada vez) */}
      <Enjambre
        geo={g}
        mat={mS}
        n={14}
        f={(i, o) => {
          const f = (t * 0.6 + rnd(i)) % 1;
          o.position.set(
            (rnd(i + 1) - 0.5) * 0.16,
            0.2 - f * 0.12,
            0.28 + rnd(i + 2) * 0.06,
          );
          o.scale.set(0.018, 0.024 + f * 0.01, 0.018);
          o.scale.multiplyScalar(
            sa * (rnd(i + 3) < 1 - me * 0.85 ? 1 : 0) * Math.sin(f * Math.PI),
          );
        }}
      />
      <Particulas
        t={t}
        n={400}
        centro={[0, 0.3, 0.3]}
        tam={[1.5, 1, 1]}
        size={0.006}
        op={0.4}
        color="#ffe0e8"
      />
    </LienzoCola>
  );
};

/* =================================================================== 2 SEMANAS */

/** El estudio: sin limpiar, las bacterias se multiplican y la encía se inflama; al limpiar, se recupera. */
export const TomaEstudio: React.FC<
  PropsToma & { marcas: { inflama: number; limpiar: number; recupera: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0.3, 0],
    5.6 - (t / d) * 0.8,
    0.3 - (t / d) * 0.25,
    1.0,
  );
  const mira: V3 = [0, 0.3, 0];
  const sube = entre(t, 0.3, marcas.inflama + 0.5);
  const limpia = entre(t, marcas.limpiar - 0.4, marcas.recupera + 0.8);
  const inf = sube * (1 - limpia);
  const centros = useMemo(() => centrosArcada(3), []);
  const cep =
    entre(t, marcas.limpiar - 0.6, marcas.limpiar) *
    (1 - entre(t, marcas.recupera, marcas.recupera + 0.6));
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={0.8}
      niebla={0.12}
      fondo="#05060c"
      post={{ bloom: 1.0, bokeh: 2.5 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces rojo={inf} sano={limpia} />
      <Arcada t={t} n={3} inflama={inf} limpia={0.6 - inf * 0.3} />
      <group visible={cep > 0.01}>
        <Cepillo
          p={[Math.sin(t * 8) * 0.5, 0.4, 0.65]}
          r={[Math.PI / 2, 0, 0]}
          s={0.5 * cep}
        />
      </group>
      <Placa t={t} centros={centros} on={inf} n={120} />
      <Grupo
        n={14}
        t={t}
        f={(i) => {
          const k = i % 2;
          const x = (k - 0.5) * 1.06;
          const vis = rnd(i + 40) < inf * 1.2 ? 1 : 0;
          return vis
            ? {
                p: [
                  x + (rnd(i) - 0.5) * 0.14,
                  0.2 + rnd(i + 1) * 0.35,
                  0.35 + rnd(i + 2) * 0.2,
                ],
                s: 0.07,
                color: COLORES[i % 5],
                forma: FORMAS[i % 5],
                animo: 1,
                mira: pos,
                salta: 0.4,
              }
            : null;
        }}
      />
      <Particulas
        t={t}
        n={500}
        centro={[0, 0.4, 0]}
        tam={[3, 2, 2]}
        size={0.01}
        op={0.4}
        color="#e0e8ff"
      />
    </LienzoCola>
  );
};

/* =================================================================== 1 MES */

/** Boca sana: menos placa, encías rosadas y firmes; destellos de limpio. */
export const TomaSana: React.FC<
  PropsToma & { marcas: { placa: number; firmes: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0.3, 0],
    7.6 - (t / d) * 1.2,
    -0.35 + (t / d) * 0.6,
    1.3,
  );
  const mira: V3 = [0, 0.32, 0];
  const fi = entre(t, marcas.firmes - 0.5, marcas.firmes + 0.5);
  const mD = useMemo(() => brillo("#ffffff", 3), []);
  const g = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={0.8}
      niebla={0.1}
      fondo="#04080a"
      post={{ bloom: 1.1, bokeh: 2.5 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces sano={1} />
      <pointLight
        position={[0, 0.2, 0.9]}
        intensity={0.4 + fi * 0.6}
        distance={2.5}
        color={C_SANO}
      />
      <Arcada t={t} n={5} limpia={1} inflama={0} />
      <Enjambre
        geo={g}
        mat={mD}
        n={24}
        f={(i, o) => {
          const f = (t * 0.7 + rnd(i)) % 1;
          o.position.set(
            (rnd(i + 1) - 0.5) * 4,
            0.35 + rnd(i + 2) * 0.35,
            0.3 + rnd(i + 3) * 0.2,
          );
          o.rotation.set(0, t, Math.PI / 4);
          o.scale.set(0.012, 0.05, 0.012);
          o.scale.multiplyScalar(Math.sin(f * Math.PI) ** 3);
        }}
      />
      <Grupo
        n={3}
        t={t}
        f={(i) => ({
          p: [(i - 1) * 1.06 + 0.53, 0.68, 0.1],
          s: 0.06,
          color: COLORES[i],
          forma: FORMAS[i],
          animo: 0.6,
          mira: pos,
        })}
      />
      <Particulas
        t={t}
        n={600}
        centro={[0, 0.4, 0]}
        tam={[4, 2, 3]}
        size={0.01}
        op={0.4}
        color="#d0fff0"
      />
      <Haz
        p={[0, 2.4, -0.8]}
        r={[0.4, 0, 0]}
        largo={3}
        ancho={1.4}
        color="#8affd0"
        int={0.05}
      />
    </LienzoCola>
  );
};

/** Sarro: la placa que no se quita se endurece; el raspador del dentista la quita. */
export const TomaSarro: React.FC<
  PropsToma & { marcas: { sarro: number; endurece: number; dentista: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [1.3, 1.0, 2.6], mira: [0, 0.25, 0], fov: 36 },
    { t: d, pos: [0.8, 0.8, 2.3], mira: [0, 0.22, 0], fov: 36 },
  ]);
  const en = entre(t, marcas.endurece - 0.5, marcas.endurece + 0.6);
  const ra = entre(t, marcas.dentista - 0.3, marcas.dentista + 1.4);
  const ap = entre(t, marcas.dentista - 0.9, marcas.dentista - 0.2);
  const ang = ra * Math.PI * 0.9;
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={0.6}
      niebla={0.12}
      fondo="#05060c"
      post={{ bloom: 1.0, bokeh: 2.5 }}
    >
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces sano={ra} />
      <Muela t={t} limpia={0.5 + ra * 0.4} />
      <Encia t={t} centros={[[0, 0, 0]]} inflama={0.3 * (1 - ra)} />
      <Placa
        t={t}
        centros={[
          [-0.53, 0, 0],
          [0.53, 0, 0],
        ]}
        on={1 - en}
        n={40}
      />
      <Sarro p={[0, 0.07, 0]} queda={(0.15 + en * 0.85) * (1 - ra)} />
      <group visible={ap > 0.01}>
        <Raspador
          p={[
            Math.sin(-ang + 0.3) * 0.58,
            0.2 + (1 - ap) * 1.2,
            Math.cos(-ang + 0.3) * 0.58,
          ]}
          r={[0.2, 0, 0.25]}
          s={0.6}
        />
      </group>
      <pointLight
        position={[0, 0.3, 0.8]}
        intensity={en * 0.5}
        distance={1.5}
        color="#ffd080"
      />
      <Particulas
        t={t}
        n={400}
        centro={[0, 0.3, 0.3]}
        tam={[1.5, 1, 1]}
        size={0.006}
        op={0.4}
        color="#fff0d0"
      />
    </LienzoCola>
  );
};

/** Con los años: dientes firmes en su sitio, sujetos por una encía sana. */
export const TomaAnos: React.FC<
  PropsToma & { marcas: { conservar: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0.25, 0],
    5.6 + (t / d) * 2.0,
    0.5 - (t / d) * 0.5,
    0.9 + (t / d) * 0.6,
  );
  const mira: V3 = [0, 0.25, 0];
  const co = entre(t, marcas.conservar - 0.5, marcas.conservar + 0.5);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={0.8}
      niebla={0.1}
      fondo="#04080a"
      post={{ bloom: 1.1, bokeh: 2.5 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces sano={1} />
      <pointLight
        position={[0, 0.0, 0.8]}
        intensity={0.3 + co * 0.9}
        distance={3}
        color={C_SANO}
      />
      <Arcada t={t} n={5} limpia={1} />
      <Particulas
        t={t}
        n={600}
        centro={[0, 0.4, 0]}
        tam={[4, 2, 3]}
        size={0.01}
        op={0.4}
        color="#d0fff0"
      />
      <Haz
        p={[0, 2.4, -0.8]}
        r={[0.4, 0, 0]}
        largo={3}
        ancho={1.4}
        color="#8affd0"
        int={0.05}
      />
    </LienzoCola>
  );
};

/* =================================================================== FINAL */

/** Técnica: el hilo abraza la muela en forma de C y sube y baja con suavidad. */
export const TomaTecnica: React.FC<
  PropsToma & { marcas: { suavidad: number; abrazando: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0.3, 0], 3.0, 1.15 - (t / d) * 0.4, 0.8);
  const mira: V3 = [0.2, 0.3, 0];
  const ab = entre(t, marcas.abrazando - 0.6, marcas.abrazando + 0.4);
  const y = 0.32 + Math.sin(t * 2.2) * 0.12;
  // abraza la cara de la muela que da al hueco (x ≈ 0.5): curva en C alrededor
  const pts: V3[] = [];
  const brazo = 0.9 + ab * 0.9;
  pts.push([0.95, y + 0.6, 0.9]);
  for (let k = 0; k <= 8; k++) {
    const a = -brazo / 2 + (k / 8) * brazo;
    pts.push([Math.cos(a) * 0.57, y, Math.sin(a) * 0.53]);
  }
  pts.push([0.95, y + 0.6, -0.9]);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={0.7}
      niebla={0.12}
      fondo="#05060c"
      post={{ bloom: 0.55, bokeh: 2.5 }}
    >
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={36} />
      <Luces sano={1} />
      <Muela t={t} limpia={0.5} />
      <Encia t={t} centros={[[0, 0, 0]]} inflama={0} />
      <Hilo pts={pts} r={0.016} />
      <pointLight
        position={[0.6, y, 0.5]}
        intensity={0.15}
        distance={1.0}
        color={C_HILO}
      />
      <Particulas
        t={t}
        n={400}
        centro={[0.3, 0.4, 0]}
        tam={[2, 1.5, 2]}
        size={0.008}
        op={0.4}
        color="#e0fff8"
      />
    </LienzoCola>
  );
};

/** Final: sonrisa sana, el cepillo y la caja de hilo; una bacteria se despide. */
export const TomaFinal: React.FC<
  PropsToma & { marcas: { dentista: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0.4, 0],
    6.0 + (t / d) * 1.4,
    0.3 - (t / d) * 0.4,
    1.2 + (t / d) * 0.4,
  );
  const mira: V3 = [0, 0.4, 0];
  const de = entre(t, marcas.dentista - 0.5, marcas.dentista + 0.5);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={0.9}
      niebla={0.08}
      fondo="#04080a"
      post={{ bloom: 1.0, bokeh: 2.0 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces sano={1} />
      <Arcada t={t} n={3} limpia={1} />
      <CajaHilo t={t} p={[-0.95, -0.35, 1.5]} r={[0.25, 0.5, 0]} s={0.85} />
      <Cepillo p={[0.75, -0.3, 1.6]} r={[0, -0.6, 0.15]} s={0.85} />
      <Bichito
        t={t}
        p={[0.35, 1.15 + de * 0.25, 0.4]}
        s={0.2}
        color={C_BACT2}
        forma="coco"
        animo={1}
        mira={pos}
        salta={1}
        pelos
      />
      <pointLight
        position={[0, 0.5, 1]}
        intensity={0.6}
        distance={3}
        color={C_ACENTO}
      />
      <Particulas
        t={t}
        n={700}
        centro={[0, 0.5, 0]}
        tam={[4, 2.4, 3]}
        size={0.01}
        op={0.4}
        color="#d0fff0"
      />
    </LienzoCola>
  );
};
