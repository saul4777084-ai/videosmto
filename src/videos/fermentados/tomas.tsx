import React, { useMemo } from "react";
import * as THREE from "three";
import { geoGlobuloRojo, tuboVariable } from "../ayuno/anatomia";
import {
  Cam,
  Enjambre,
  entre,
  mano,
  orbita,
  Particulas,
  rnd,
  ruta,
  suma,
  V3,
} from "../ayuno/escena";
import { animarMat, matOrgano } from "../ayuno/shaders";
import { brillo, LienzoCola } from "../cola/objetos";
import { geoCubo, matSal, Salero } from "../sal/objetos";
import { Bichito, Forma, Grupo } from "../hilo/personajes";
import {
  C_ACENTO,
  C_ACIDO,
  C_BUTI,
  C_FIBRA,
  C_INFLA,
  C_KIMCHI,
  C_LACTO,
  C_RESIDENTES,
  C_SANO,
  C_STREP,
  Celulas,
  Cuchara,
  Escudo,
  Fibra,
  geoPincho,
  Kefir,
  Lactosa,
  Pared,
  Tarro,
  Yogur,
} from "./objetos";

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si comes alimentos fermentados cada día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 * Las bacterias son personajes con cara: las del yogur, de color crema; las tuyas, de muchos colores.
 */
export type PropsToma = { t: number; d: number };

const dist = (a: V3, b: V3) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FORMAS: Forma[] = [
  "bacilo",
  "coco",
  "espiral",
  "bacilo",
  "levadura",
  "coco",
];
/** Bacterias del yogur: lactobacilos (bastón) y estreptococos (bolita). */
const visitante = (i: number) => ({
  color: i % 2 ? C_STREP : C_LACTO,
  forma: (i % 2 ? "coco" : "bacilo") as Forma,
});

const LucesCocina: React.FC<{ tinte?: string }> = ({ tinte = "#ffd8a8" }) => (
  <>
    <ambientLight intensity={0.3} color="#c8d0ff" />
    <directionalLight position={[2, 3, 2.5]} intensity={1.7} color="#fff6ea" />
    <directionalLight
      position={[-2.5, 1.5, -2]}
      intensity={1.3}
      color={tinte}
    />
    <directionalLight position={[0, 1, 3]} intensity={0.5} color="#ffffff" />
  </>
);

const LucesTripa: React.FC<{ tinte?: string }> = ({ tinte = "#ff9aa8" }) => (
  <>
    <ambientLight intensity={0.35} color="#ffc8d0" />
    <directionalLight position={[1.5, 3, 2]} intensity={1.3} color="#fff0e8" />
    <directionalLight position={[-2, 1, -2]} intensity={1.0} color={tinte} />
  </>
);

/** Mesa redonda oscura con borde que brilla. */
const Mesita: React.FC<{ color?: string }> = ({ color = C_ACENTO }) => {
  const m = useMemo(
    () => ({
      tab: new THREE.MeshPhysicalMaterial({
        color: "#1c2230",
        roughness: 0.2,
        metalness: 0.3,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      }),
      borde: brillo(color, 1.2),
    }),
    [color],
  );
  return (
    <group>
      <mesh material={m.tab} position={[0, -0.04, 0]}>
        <cylinderGeometry args={[2.2, 2.2, 0.08, 64]} />
      </mesh>
      <mesh material={m.borde} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.2, 0.015, 8, 96]} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ intro */
/** Yogur, kéfir y kimchi sobre la mesa; unas bacterias del yogur se asoman y saludan. */
export const TomaIntro: React.FC<
  PropsToma & {
    marcas: { yogur: number; kefir: number; kimchi: number; dentro: number };
  }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0.35, 0],
    8.0 - (t / d) * 3.4,
    0.5 - (t / d) * 0.5,
    1.9 - (t / d) * 0.8,
  );
  const mira: V3 = [0, 0.4, 0];
  const y = entre(t, marcas.yogur - 0.3, marcas.yogur + 0.3);
  const k = entre(t, marcas.kefir - 0.3, marcas.kefir + 0.3);
  const ki = entre(t, marcas.kimchi - 0.3, marcas.kimchi + 0.3);
  const sale = entre(t, marcas.yogur, marcas.dentro);
  const salto = (a: number) =>
    Math.max(
      0,
      Math.sin(Math.min(1, Math.max(0, (t - a + 0.3) / 0.6)) * Math.PI),
    ) * 0.12;
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.2}
      niebla={0.1}
      fondo="#07060c"
      post={{ bloom: 0.85, bokeh: 2 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <LucesCocina />
      <pointLight
        position={[0, 1.4, 0.6]}
        intensity={0.6 + y * 0.6}
        distance={2.5}
        color="#fff0d0"
      />
      <pointLight
        position={[-1.1, 1.2, 0.6]}
        intensity={k * 0.8}
        distance={2}
        color="#e0f0ff"
      />
      <pointLight
        position={[1.1, 1.2, 0.6]}
        intensity={ki * 0.9}
        distance={2}
        color={C_KIMCHI}
      />
      <Mesita />
      <Yogur p={[0, salto(marcas.yogur), 0]} tapa={0.1 + y * 0.35} />
      <Kefir t={t} p={[-0.95, salto(marcas.kefir), -0.15]} s={0.9} />
      <Tarro t={t} p={[0.95, salto(marcas.kimchi), -0.15]} s={0.85} />
      <Grupo
        n={5}
        t={t}
        f={(i) => {
          const a = -0.7 + i * 0.35;
          const h = sale * (0.08 + rnd(i) * 0.06);
          return {
            p: [Math.sin(a) * 0.26, 0.68 + h, Math.cos(a) * 0.22 + 0.05],
            s: 0.1,
            ...visitante(i),
            animo: 0.8,
            mira: pos,
            salta: 0.6 * sale,
            luz: 0.35,
          };
        }}
      />
      <Particulas
        t={t}
        n={300}
        centro={[0, 1, 0]}
        tam={[4, 2, 3]}
        size={0.01}
        op={0.35}
        color="#fff0d8"
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Una cucharada de yogur llena de bacterias vivas que bailan. */
export const TomaCuchara: React.FC<
  PropsToma & { marcas: { cucharada: number; millones: number; vivas: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [0.8, 1.05, 2.5], mira: [0, 0.18, 0], fov: 36 },
    { t: d, pos: [-0.35, 0.8, 1.9], mira: [0, 0.18, 0], fov: 36 },
  ]);
  const n = Math.round(
    4 + entre(t, marcas.millones - 0.4, marcas.millones + 0.8) * 12,
  );
  const vivas = entre(t, marcas.vivas - 0.3, marcas.vivas + 0.3);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={0.8}
      niebla={0.12}
      fondo="#07060c"
      post={{ bloom: 0.8, bokeh: 2.5 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <LucesCocina />
      <pointLight
        position={[0, 0.8, 0.5]}
        intensity={0.4 + vivas * 0.6}
        distance={2.5}
        color={C_LACTO}
      />
      <group scale={0.6} position={[0, 0.05, 0]}>
        <Cuchara p={[0, 0, 0]} s={2.2} r={[0.1, 0.4, 0]} />
        <Grupo
          n={30}
          t={t}
          f={(i) => {
            if (i >= n) return null;
            const a = rnd(i + 3) * Math.PI * 2;
            const r = Math.sqrt(rnd(i + 4)) * 0.36;
            const x = Math.cos(a) * r * 0.75;
            const z = Math.sin(a) * r;
            const yy = 0.13 + 0.12 * (1 - (r / 0.36) ** 2);
            // gira con la cuchara (r={[0.1, 0.4, 0]})
            const cx = x * Math.cos(0.4) + z * Math.sin(0.4);
            const cz = -x * Math.sin(0.4) + z * Math.cos(0.4);
            return {
              p: [cx, yy + 0.08, cz],
              s: 0.075 + rnd(i) * 0.015,
              ...visitante(i),
              animo: 0.4 + vivas * 0.6,
              mira: c.pos,
              salta: 0.3 + vivas * 0.7,
              luz: 0.35,
            };
          }}
        />
      </group>
      <Particulas
        t={t}
        n={200}
        centro={[0, 0.5, 0]}
        tam={[2, 1, 2]}
        size={0.006}
        op={0.4}
        color="#fff0d8"
      />
    </LienzoCola>
  );
};

/** Dentro del estómago: el ácido (burbujas verdes) acaba con muchas; unas pocas llegan al intestino. */
export const TomaAcido: React.FC<
  PropsToma & { marcas: { acido: number; algunas: number; intestino: number } }
> = ({ t, d, marcas }) => {
  const pared = useMemo(() => {
    const m = matOrgano({
      color: "#8a2a2a",
      color2: "#d86a5a",
      vasos: "#ff8a6a",
      vasosEsc: 2,
      motas: 2,
      borde: "#ffb070",
      bordeInt: 0.6,
      rug: 0.35,
      barniz: 1,
    });
    m.side = THREE.BackSide;
    return m;
  }, []);
  animarMat(pared, t);
  const burbuja = useMemo(() => brillo(C_ACIDO, 1.6), []);
  const salida = useMemo(() => brillo(C_SANO, 1.8), []);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 14, 10), []);
  const ac = entre(t, marcas.acido - 0.5, marcas.acido + 0.8);
  const al = entre(t, marcas.algunas - 0.3, marcas.intestino + 0.6);
  const c = ruta(t, [
    { t: 0, pos: [0, 0.6, 2.4], mira: [0, 0.1, 0], fov: 50 },
    { t: d, pos: [0.3, -0.2, 2.0], mira: [0, -0.6, 0], fov: 50 },
  ]);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.4}
      niebla={0.12}
      fondo="#1a0604"
      post={{ bloom: 1.0, bokeh: 1.5 }}
    >
      <Cam pos={suma(c.pos, mano(t, 3))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.4} color="#ffb090" />
      <pointLight
        position={[0, 1.5, 1.5]}
        intensity={1.6}
        distance={6}
        color="#ffe0c8"
      />
      <pointLight
        position={[0, -1.6, 0]}
        intensity={0.6 + al * 2.2}
        distance={4}
        color={C_SANO}
      />
      <pointLight
        position={[0, -0.6, 0.6]}
        intensity={ac * 1.0}
        distance={3}
        color={C_ACIDO}
      />
      <mesh material={pared} scale={[3.2, 3.6, 3.2]}>
        <sphereGeometry args={[1, 64, 48]} />
      </mesh>
      {/* salida al intestino */}
      <mesh
        material={salida}
        position={[0, -1.9, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={0.3 + al * 0.15}
      >
        <torusGeometry args={[1, 0.08, 12, 48]} />
      </mesh>
      {/* ácido: burbujas verdes que suben */}
      <Enjambre
        geo={esf}
        mat={burbuja}
        n={90}
        f={(i, o) => {
          const f = (t * (0.2 + rnd(i) * 0.2) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          const r = 0.3 + rnd(i + 3) * 1.6;
          o.position.set(Math.cos(a) * r, -1.6 + f * 3, Math.sin(a) * r * 0.8);
          o.scale.setScalar(
            (0.015 + rnd(i + 4) * 0.035) *
              (0.25 + ac * 0.75) *
              Math.sin(f * Math.PI),
          );
        }}
      />
      <Grupo
        n={14}
        t={t}
        f={(i) => {
          const sobrevive = i % 5 === 0;
          const x0 = (rnd(i) - 0.5) * 1.8;
          const z0 = (rnd(i + 1) - 0.5) * 1.0;
          const cae = Math.min(1, t / (d * 0.55));
          const y0 = 1.3 - cae * 1.2 + Math.sin(t * 2 + i) * 0.05;
          // las que no sobreviven se encogen con el ácido
          const muere = sobrevive
            ? 0
            : entre(
                t,
                marcas.acido + rnd(i + 2) * 1.6,
                marcas.acido + 1.4 + rnd(i + 2) * 1.6,
              );
          if (muere > 0.97) return null;
          const baja = sobrevive ? al : 0;
          const p: V3 = [
            x0 * (1 - baja),
            y0 - baja * 1.7,
            z0 * (1 - baja) + 0.2,
          ];
          return {
            p,
            s: 0.13 * (1 - muere),
            ...visitante(i),
            animo: sobrevive ? (al > 0.3 ? 1 : -0.6 * ac) : -ac,
            mira: c.pos,
            rollo: muere * 2,
            luz: 0.35,
          };
        }}
      />
      <Particulas
        t={t}
        n={300}
        centro={[0, 0, 0]}
        tam={[4, 4, 3]}
        size={0.01}
        op={0.4}
        color="#ffe0c0"
      />
    </LienzoCola>
  );
};

/** Las bacterias del yogur parten la lactosa (azúcar de la leche) en dos. */
export const TomaLactosa: React.FC<
  PropsToma & { marcas: { leche: number; lactosa: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0.2, 0],
    3.4 - (t / d) * 0.5,
    -0.3 + (t / d) * 0.5,
    0.3,
  );
  const mira: V3 = [0, 0.05, 0];
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.0}
      niebla={0.12}
      fondo="#12060a"
      post={{ bloom: 0.9, bokeh: 2 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={38} />
      <LucesTripa />
      <pointLight
        position={[0, 0.6, 1]}
        intensity={0.8}
        distance={3}
        color={C_LACTO}
      />
      <group position={[0, -1.15, 0]}>
        <Pared t={t} s={0.6} />
      </group>
      {[...Array(6)].map((_, i) => {
        const x = -0.6 + (i % 3) * 0.6 + (rnd(i) - 0.5) * 0.15;
        const y =
          0.05 + Math.floor(i / 3) * 0.55 + Math.sin(t * 0.8 + i) * 0.05;
        const z = -0.2 - Math.floor(i / 3) * 0.5;
        const corta = entre(
          t,
          marcas.lactosa - 0.6 + i * 0.15,
          marcas.lactosa + 0.2 + i * 0.15,
        );
        return (
          <group key={i}>
            <Lactosa
              p={[x, y, z]}
              s={0.4}
              corta={corta}
              r={[0, Math.sin(t * 0.4 + i) * 0.4, Math.sin(t + i) * 0.2]}
            />
            <Bichito
              t={t}
              p={[x, y + 0.2 - corta * 0.03, z + 0.05]}
              s={0.075}
              {...visitante(i)}
              animo={0.2 + corta * 0.8}
              mira={pos}
              salta={corta * 0.8}
              id={i}
              luz={0.35}
            />
          </group>
        );
      })}
      <Particulas
        t={t}
        n={300}
        centro={[0, 0.3, 0]}
        tam={[3, 1.6, 2]}
        size={0.008}
        op={0.4}
        color="#ffe0f0"
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 semana */
/** Posición de una bacteria residente sobre la pared (medio tubo de radio 3 a escala `s`). */
const sobrePared = (i: number, s: number, z0 = -2.6, largo = 5.2): V3 => {
  const ang = -0.6 + rnd(i + 21) * 1.2;
  const R = 3 * s * 0.8;
  return [
    Math.sin(ang) * R,
    2.6 * s - Math.cos(ang) * R + 0.05 + rnd(i + 22) * 0.35,
    z0 + rnd(i + 23) * largo,
  ];
};

/** Tu microbiota: billones de bacterias de muchas formas y colores viviendo en la pared del intestino. */
export const TomaMicrobiota: React.FC<
  PropsToma & { marcas: { billones: number; microbiota: number } }
> = ({ t, d, marcas }) => {
  const z = 2.4 - (t / d) * 2.0;
  const pos: V3 = [0.15 + Math.sin(t * 0.3) * 0.1, 0.55, z];
  const mira: V3 = [0, 0.15, z - 1.6];
  const n = Math.round(
    30 + entre(t, marcas.billones - 0.5, marcas.billones + 1.5) * 60,
  );
  const mi = entre(t, marcas.microbiota - 0.4, marcas.microbiota + 0.4);
  return (
    <LienzoCola
      foco={1.4}
      rango={1.2}
      niebla={0.16}
      fondo="#14060a"
      post={{ bloom: 0.9, bokeh: 1.5 }}
    >
      <Cam pos={suma(pos, mano(t, 3))} mira={mira} fov={46} />
      <LucesTripa />
      <pointLight
        position={[0, 1.2, z - 1.5]}
        intensity={0.6 + mi * 1.2}
        distance={4}
        color="#c8a0ff"
      />
      <Pared t={t} s={1} />
      <Grupo
        n={90}
        t={t}
        f={(i) => {
          if (i >= n) return null;
          const p = sobrePared(i, 1);
          return {
            p,
            s: 0.06 + rnd(i) * 0.035,
            color: C_RESIDENTES[i % C_RESIDENTES.length],
            forma: FORMAS[i % FORMAS.length],
            animo: 0.6 + mi * 0.4,
            mira: pos,
            pelos: i % 4 === 0,
            salta: mi * 0.5,
            luz: 0.4,
          };
        }}
      />
      <Particulas
        t={t}
        n={500}
        centro={[0, 0.6, 0]}
        tam={[3, 1.4, 6]}
        size={0.008}
        op={0.4}
        color="#ffd0e0"
      />
    </LienzoCola>
  );
};

/** Las del yogur pasan de visita: desfilan por el intestino y saludan a las tuyas. */
export const TomaVisitas: React.FC<
  PropsToma & { marcas: { paso: number; conviven: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0.2, 0.4], 2.0, 0.6 - (t / d) * 0.6, 0.55);
  const mira: V3 = [0, 0.12, 0.2];
  const co = entre(t, marcas.conviven - 0.4, marcas.conviven + 0.6);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.0}
      niebla={0.14}
      fondo="#14060a"
      post={{ bloom: 0.85, bokeh: 2 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={40} />
      <LucesTripa />
      <pointLight
        position={[0, 0.8, 0.6]}
        intensity={0.5 + co * 0.8}
        distance={3}
        color={C_LACTO}
      />
      <Pared t={t} s={1} />
      {/* residentes, quietas en la pared, que miran pasar a las visitantes */}
      <Grupo
        n={40}
        t={t}
        f={(i) => {
          const p = sobrePared(i, 1, -1.6, 3.6);
          const tren: V3 = [0, 0.32, -1.8 + ((t * 0.55) % 4)];
          return {
            p,
            s: 0.07 + rnd(i) * 0.03,
            color: C_RESIDENTES[i % C_RESIDENTES.length],
            forma: FORMAS[i % FORMAS.length],
            animo: 0.3 + co * 0.7,
            mira: co > 0.5 ? pos : tren,
            luz: 0.4,
          };
        }}
      />
      {/* visitantes del yogur: un desfile que atraviesa la escena */}
      <Grupo
        n={8}
        t={t}
        f={(i) => {
          const zz = -2.2 + ((t * 0.5 + i * 0.5) % 4.6);
          return {
            p: [
              Math.sin(i * 1.7) * 0.12,
              0.3 + Math.abs(Math.sin(t * 4 + i)) * 0.04,
              zz,
            ],
            s: 0.085,
            ...visitante(i),
            pelos: true,
            animo: 1,
            mira: pos,
            salta: 0.8,
            luz: 0.5,
          };
        }}
      />
      <Particulas
        t={t}
        n={400}
        centro={[0, 0.6, 0]}
        tam={[3, 1.4, 4]}
        size={0.008}
        op={0.4}
        color="#ffd0e0"
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** Tus bacterias comen fibra y sueltan butirato (bolitas doradas) que alimenta a las células de la pared. */
export const TomaFibra: React.FC<
  PropsToma & { marcas: { fibra: number; sustancias: number; celulas: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [0.5, 0.75, 3.7], mira: [0, 0.32, 0], fov: 38 },
    { t: d, pos: [-0.3, 0.55, 3.2], mira: [0, 0.28, 0], fov: 38 },
  ]);
  const fi = entre(t, marcas.fibra - 0.5, marcas.fibra + 2.5);
  const ce = entre(t, marcas.celulas - 0.4, marcas.celulas + 0.8);
  const oro = useMemo(() => brillo(C_BUTI, 2.4), []);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 12, 8), []);
  const fibras: { p: V3; r: V3 }[] = [
    { p: [-0.12, 0.35, 0.1], r: [0, 0, 0.15] },
    { p: [0.15, 0.75, -0.15], r: [0.3, 0.4, -0.2] },
    { p: [-0.05, 1.12, -0.3], r: [0, -0.3, 0.1] },
  ];
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.2}
      niebla={0.12}
      fondo="#14060a"
      post={{ bloom: 0.95, bokeh: 1.8 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <LucesTripa />
      <pointLight
        position={[0, 0.9, 0.8]}
        intensity={0.4 + fi * 0.5}
        distance={3}
        color={C_FIBRA}
      />
      <pointLight
        position={[0, -0.4, 0.8]}
        intensity={ce * 1.4}
        distance={2.5}
        color={C_BUTI}
      />
      {fibras.map((f, i) => (
        <Fibra
          key={i}
          t={t}
          p={f.p}
          r={f.r}
          s={0.42}
          come={fi * 0.65}
          semilla={i * 3}
        />
      ))}
      <Grupo
        n={9}
        t={t}
        f={(i) => {
          const f = fibras[i % 3];
          const lado = Math.floor(i / 3) - 1;
          const p: V3 = [
            f.p[0] + lado * 0.24 + 0.1,
            Math.min(1.0, f.p[1] + 0.12) + Math.sin(t * 5 + i) * 0.015,
            f.p[2] + 0.12,
          ];
          return {
            p,
            s: 0.08,
            color: C_RESIDENTES[(i * 3) % C_RESIDENTES.length],
            forma: FORMAS[i % FORMAS.length],
            animo: 0.5 + fi * 0.5,
            mira: c.pos,
            salta: fi * 0.9,
            luz: 0.4,
          };
        }}
      />
      {/* butirato: de las bacterias a las células */}
      <Enjambre
        geo={esf}
        mat={oro}
        n={36}
        f={(i, o) => {
          const f = fibras[i % 3];
          const inicio = marcas.sustancias - 0.3 + rnd(i) * 3;
          const k = Math.min(1, Math.max(0, (t - inicio) / 1.6));
          const x0 = f.p[0] + (rnd(i + 1) - 0.5) * 0.5;
          const x1 = -0.7 + rnd(i + 2) * 1.4;
          o.position.set(
            x0 + (x1 - x0) * k,
            f.p[1] + (-0.35 - f.p[1]) * k + Math.sin(k * Math.PI) * 0.2,
            f.p[2] + (0.0 - f.p[2]) * k,
          );
          o.scale.setScalar(k > 0 && k < 1 ? 0.025 : 0);
        }}
      />
      <Celulas t={t} p={[0, -0.55, 0]} s={0.6} fuerza={ce * 0.6} n={9} />
      <Particulas
        t={t}
        n={300}
        centro={[0, 0.3, 0]}
        tam={[3, 2, 2]}
        size={0.008}
        op={0.4}
        color="#ffe8d0"
      />
    </LienzoCola>
  );
};

/** La pared se refuerza: las células se juntan y aparece un escudo; lo malo rebota. */
export const TomaBarrera: React.FC<
  PropsToma & { marcas: { refuerzan: number; barrera: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0, 0],
    5.2 - (t / d) * 0.6,
    -0.25 + (t / d) * 0.4,
    0.9,
  );
  const mira: V3 = [0, 0.15, 0];
  const re = entre(t, marcas.refuerzan - 0.4, marcas.refuerzan + 0.8);
  const ba = entre(t, marcas.barrera - 0.3, marcas.barrera + 0.6);
  const malo = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#7a3aff",
        roughness: 0.4,
        emissive: "#3a0a8a",
        emissiveIntensity: 0.7,
      }),
    [],
  );
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.2}
      niebla={0.12}
      fondo="#14060a"
      post={{ bloom: 0.95, bokeh: 1.8 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={38} />
      <LucesTripa />
      <pointLight
        position={[0, 0.8, 1]}
        intensity={0.4 + ba * 1.2}
        distance={3}
        color={C_SANO}
      />
      <Celulas
        t={t}
        p={[0, -0.3, 0]}
        s={0.85}
        fuerza={0.3 + re * 0.7}
        hueco={0.6 * (1 - re)}
        n={11}
      />
      <Escudo p={[0, -0.55, 0]} s={1.65} o={ba} />
      {/* intrusos que intentan colarse y rebotan */}
      <Enjambre
        geo={geoPincho()}
        mat={malo}
        n={10}
        f={(i, o) => {
          const f = (t * 0.35 + rnd(i)) % 1;
          const x = -1.3 + rnd(i + 1) * 2.6;
          const baja = f < 0.5 ? f * 2 : 2 - f * 2;
          const tope = 1 - ba * 0.45;
          o.position.set(x, 1.6 - baja * tope * 1.9, (rnd(i + 2) - 0.5) * 0.6);
          o.rotation.set(t + i, t * 0.5, 0);
          o.scale.setScalar(0.08);
        }}
      />
      <Bichito
        t={t}
        p={[0.55, 0.15 + re * 0.05, 0.25]}
        s={0.11}
        color={C_RESIDENTES[5]}
        forma="coco"
        animo={0.3 + re * 0.7}
        mira={pos}
        salta={ba}
        id={3}
        luz={0.45}
      />
      <Particulas
        t={t}
        n={300}
        centro={[0, 0.4, 0]}
        tam={[3, 2, 2]}
        size={0.008}
        op={0.4}
        color="#ffe8d0"
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** El estudio: la microbiota se vuelve más variada (aparecen más formas y colores en el corro). */
export const TomaEstudio: React.FC<
  PropsToma & { marcas: { estudio: number; variada: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0, 0],
    3.4 - (t / d) * 0.6,
    t * 0.12,
    1.5 - (t / d) * 0.3,
  );
  const mira: V3 = [0, 0.05, 0];
  const va = entre(t, marcas.variada - 1.4, marcas.variada + 0.6);
  const tipos = 2 + Math.round(va * 6);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.6}
      niebla={0.1}
      fondo="#08060e"
      post={{ bloom: 0.9, bokeh: 1.6 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={38} />
      <LucesTripa tinte="#a0a8ff" />
      <pointLight
        position={[0, 1.2, 0]}
        intensity={0.6 + va * 1.0}
        distance={3.5}
        color="#c8a0ff"
      />
      <Mesita color={C_ACENTO} />
      <Grupo
        n={36}
        t={t}
        f={(i) => {
          const anillo = i < 14 ? 0 : i < 26 ? 1 : 2;
          const k = anillo === 0 ? i : anillo === 1 ? i - 14 : i - 26;
          const m = anillo === 0 ? 14 : anillo === 1 ? 12 : 10;
          const r = 1.55 - anillo * 0.5;
          const a =
            (k / m) * Math.PI * 2 +
            anillo * 0.3 +
            t * 0.15 * (anillo % 2 ? -1 : 1);
          const tipo = i % tipos;
          return {
            p: [Math.cos(a) * r, 0.12, Math.sin(a) * r],
            s: 0.14,
            color: C_RESIDENTES[tipo % C_RESIDENTES.length],
            forma: FORMAS[tipo % FORMAS.length],
            animo: 0.4 + va * 0.6,
            mira: pos,
            salta: va * 0.7,
            luz: 0.4,
          };
        }}
      />
      <Particulas
        t={t}
        n={300}
        centro={[0, 0.6, 0]}
        tam={[4, 2, 4]}
        size={0.01}
        op={0.35}
        color="#e8e0ff"
      />
    </LienzoCola>
  );
};

/** En la sangre: las señales de inflamación (bolitas con pinchos) se van apagando. */
export const TomaInflamacion: React.FC<
  PropsToma & { marcas: { sangre: number; bajaron: number } }
> = ({ t, marcas }) => {
  const { geo, curva } = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 12; i++)
      pts.push([Math.sin(i * 0.7) * 1.6, Math.cos(i * 0.5) * 1.0, -i * 4]);
    return tuboVariable(pts, (u) => 1.15 + Math.sin(u * 40) * 0.05, 300, 40);
  }, []);
  const mats = useMemo(() => {
    const pared = matOrgano({
      color: "#6a0a12",
      color2: "#c0303a",
      vasos: "#ff6a5a",
      vasosEsc: 1.2,
      motas: 0.8,
      borde: "#ff4a3a",
      bordeInt: 0.5,
      rug: 0.3,
      barniz: 1,
      opacidad: 0.85,
    });
    pared.side = THREE.BackSide;
    return {
      pared,
      rojo: new THREE.MeshPhysicalMaterial({
        color: "#b0101a",
        roughness: 0.35,
        clearcoat: 0.8,
        sheen: 0.6,
        sheenColor: new THREE.Color("#ff6a5a"),
        emissive: "#3a0004",
      }),
      senal: new THREE.MeshPhysicalMaterial({
        color: C_INFLA,
        roughness: 0.3,
        emissive: C_INFLA,
        emissiveIntensity: 1.2,
      }),
    };
  }, []);
  animarMat(mats.pared, t);
  const baja = entre(t, marcas.bajaron - 0.6, marcas.bajaron + 1.6);
  const L = curva.getLength();
  const u0 = 0.05 + (t * 1.2) / L;
  const cp = curva.getPointAt(Math.min(0.9, u0));
  const ca = curva.getPointAt(Math.min(0.93, u0 + 0.03));
  const ref = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const lado = new THREE.Vector3();
  const arriba = new THREE.Vector3();
  const situar = (u: number, ang: number, rad: number, o: THREE.Object3D) => {
    const uu = Math.min(0.999, Math.max(0, u));
    curva.getPointAt(uu, ref);
    curva.getTangentAt(uu, tan);
    lado.set(0, 1, 0).cross(tan).normalize();
    arriba.copy(tan).cross(lado).normalize();
    o.position
      .copy(ref)
      .addScaledVector(lado, Math.cos(ang) * rad)
      .addScaledVector(arriba, Math.sin(ang) * rad);
  };
  mats.senal.emissiveIntensity = 1.2 * (1 - baja) + 0.1;
  return (
    <LienzoCola
      foco={1.2}
      rango={1.0}
      niebla={0.09}
      fondo="#1a0204"
      post={{ bloom: 1.0, aberracion: 0.002 }}
    >
      <Cam
        pos={[cp.x, cp.y, cp.z]}
        mira={[ca.x, ca.y, ca.z]}
        fov={58}
        rollo={Math.sin(t * 0.4) * 0.08}
      />
      <ambientLight intensity={0.25} color="#ff6a5a" />
      <pointLight
        position={[cp.x, cp.y + 0.3, cp.z]}
        intensity={3.2}
        distance={9}
        color="#ffd0b8"
      />
      <pointLight
        position={[ca.x, ca.y, ca.z - 4]}
        intensity={2 + baja * 3}
        distance={10}
        color={baja > 0.5 ? C_SANO : C_INFLA}
      />
      <mesh geometry={geo} material={mats.pared} />
      <Enjambre
        geo={geoGlobuloRojo()}
        mat={mats.rojo}
        n={160}
        f={(i, o) => {
          const u = (rnd(i) + t * 0.012 * (0.6 + rnd(i + 1) * 0.6)) % 1;
          situar(
            u,
            rnd(i + 2) * Math.PI * 2 + t * 0.3,
            0.2 + rnd(i + 3) * 0.75,
            o,
          );
          o.rotation.set(t * (0.5 + rnd(i)), i, t * 0.3);
          o.scale.setScalar(0.09);
        }}
      />
      <Enjambre
        geo={geoPincho()}
        mat={mats.senal}
        n={40}
        f={(i, o) => {
          const u = (rnd(i + 7) + t * 0.008) % 1;
          situar(
            u,
            rnd(i + 8) * Math.PI * 2 - t * 0.2,
            0.3 + rnd(i + 9) * 0.6,
            o,
          );
          o.rotation.set(t + i, t * 0.7, 0);
          const vive = i / 40 < 1 - baja * 0.75 ? 1 : 0;
          o.scale.setScalar(0.07 * vive * (1 - baja * 0.4));
        }}
      />
      <Particulas
        t={t}
        n={400}
        centro={[cp.x, cp.y, cp.z - 3]}
        tam={[3, 3, 8]}
        size={0.01}
        op={0.35}
        color="#ffd0c0"
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ final */
/** Etiquetas: yogur natural frente a yogur con azúcar; el chucrut lleva mucha sal. */
export const TomaEtiquetas: React.FC<
  PropsToma & { marcas: { azucar: number; chucrut: number; sal: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0.3, 0],
    6.8 - (t / d) * 0.8,
    0.35 - (t / d) * 0.7,
    1.6,
  );
  const mira: V3 = [0, 0.45, 0];
  const az = entre(t, marcas.azucar - 0.5, marcas.azucar + 0.3);
  const fuera = entre(t, marcas.azucar + 0.6, marcas.azucar + 1.6);
  const ch = entre(t, marcas.chucrut - 0.4, marcas.chucrut + 0.3);
  const sa = entre(t, marcas.sal - 0.6, marcas.sal + 0.4);
  const cubo = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        roughness: 0.6,
        sheen: 1,
        emissive: "#ffb0a0",
        emissiveIntensity: 0.35,
      }),
    [],
  );
  const sal = useMemo(() => matSal(), []);
  const ok = useMemo(() => brillo(C_SANO, 1.6), []);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.2}
      niebla={0.1}
      fondo="#07060c"
      post={{ bloom: 0.8, bokeh: 2 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={38} />
      <LucesCocina />
      <pointLight
        position={[-0.7, 1.4, 0.6]}
        intensity={0.3 + fuera * 0.9}
        distance={2.5}
        color={C_SANO}
      />
      <pointLight
        position={[0.9, 1.4, 0.6]}
        intensity={sa * 0.9}
        distance={2.5}
        color="#9ad8ff"
      />
      <Mesita />
      {/* yogur natural (izquierda), con un anillo verde cuando lo eliges */}
      <Yogur p={[-0.7, 0, 0.2]} s={0.8} tapa={0.35} />
      <mesh
        material={ok}
        position={[-0.7, 0.01, 0.2]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={0.45 * fuera}
      >
        <torusGeometry args={[1, 0.04, 8, 48]} />
      </mesh>
      {/* yogur con azúcar: cubos que caen encima y luego se aparta */}
      <group
        position={[0, -fuera * 0.0, -0.5 - fuera * 0.6]}
        scale={1 - fuera * 0.4}
      >
        <Yogur p={[0, 0, 0]} s={0.8} tapa={0.35} />
        <Enjambre
          geo={geoCubo()}
          mat={cubo}
          n={6}
          f={(i, o) => {
            const k = Math.min(
              1,
              Math.max(0, (t - marcas.azucar + 0.9 - i * 0.12) / 0.5),
            );
            o.position.set(
              (rnd(i) - 0.5) * 0.3,
              0.6 + (i % 3) * 0.09 + (1 - k) * 1.2,
              (rnd(i + 1) - 0.5) * 0.3,
            );
            o.rotation.set(i, i * 2, 0);
            o.scale.setScalar(0.07 * (k > 0 ? 1 : 0) * az);
          }}
        />
      </group>
      {/* chucrut y su sal */}
      <Tarro t={t} p={[0.85, 0, 0.1]} s={0.7} chucrut />
      <Salero
        t={t}
        p={[1.35, 0, -0.35]}
        s={0.55 * (0.3 + ch * 0.7)}
        inclina={sa * 1.6}
        caen={sa}
      />
      <Enjambre
        geo={geoCubo()}
        mat={sal}
        n={40}
        f={(i, o) => {
          const f = (t * 0.8 + rnd(i)) % 1;
          o.position.set(
            0.85 + (rnd(i + 1) - 0.5) * 0.4,
            1.4 - f * 0.7,
            0.1 + (rnd(i + 2) - 0.5) * 0.3,
          );
          o.rotation.set(t + i, i, 0);
          o.scale.setScalar(0.018 * sa);
        }}
      />
      <Bichito
        t={t}
        p={[-0.7, 0.66, 0.2]}
        s={0.08}
        color={C_LACTO}
        forma="bacilo"
        animo={0.4 + fuera * 0.6}
        mira={pos}
        salta={fuera}
        id={2}
        luz={0.4}
      />
      <Particulas
        t={t}
        n={250}
        centro={[0, 1, 0]}
        tam={[4, 2, 3]}
        size={0.01}
        op={0.35}
        color="#fff0d8"
      />
    </LienzoCola>
  );
};

/** Cierre: los tres alimentos y sus bacterias que saludan; la cámara se aleja. */
export const TomaFinal: React.FC<
  PropsToma & { marcas: { medico: number } }
> = ({ t, d }) => {
  const pos = orbita(
    [0, 0.35, 0],
    6.0 + (t / d) * 2.4,
    -0.3 + (t / d) * 0.5,
    1.4 + (t / d) * 0.6,
  );
  const mira: V3 = [0, 0.45, 0];
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.4}
      niebla={0.1}
      fondo="#07060c"
      post={{ bloom: 0.85, bokeh: 1.6 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <LucesCocina />
      <pointLight
        position={[0, 1.5, 0.8]}
        intensity={0.8}
        distance={3}
        color={C_ACENTO}
      />
      <Mesita />
      <Yogur p={[0, 0, 0]} tapa={0.4} />
      <Kefir t={t} p={[-0.95, 0, -0.15]} s={0.9} />
      <Tarro t={t} p={[0.95, 0, -0.15]} s={0.85} />
      <Grupo
        n={7}
        t={t}
        f={(i) => {
          const base: V3[] = [
            [-0.17, 0.78, 0.1],
            [0.17, 0.78, 0.1],
            [-1.02, 0.95, -0.12],
            [-0.88, 0.95, 0.0],
            [0.88, 1.18, -0.12],
            [1.04, 1.18, -0.05],
            [0.0, 0.78, -0.12],
          ];
          const v = visitante(i);
          const color = i >= 4 && i <= 5 ? C_RESIDENTES[i] : v.color;
          return {
            p: base[i],
            s: 0.12,
            color,
            forma: i >= 4 && i <= 5 ? "coco" : v.forma,
            animo: 1,
            mira: pos,
            salta: 0.8,
            luz: 0.4,
          };
        }}
      />
      <Particulas
        t={t}
        n={300}
        centro={[0, 1, 0]}
        tam={[4, 2, 3]}
        size={0.01}
        op={0.35}
        color="#fff0d8"
      />
    </LienzoCola>
  );
};
