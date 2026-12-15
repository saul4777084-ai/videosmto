import React, { useMemo } from "react";
import * as THREE from "three";
import { geoFibra, geoGlobuloRojo, geoGlucosa } from "../ayuno/anatomia";
import {
  Cam,
  Corazon,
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
import { animarMat, matOrgano } from "../ayuno/shaders";
import { Escalera } from "../caminar/objetos";
import { brillo, LienzoCola, Suelo } from "../cola/objetos";
import { Atleta } from "../sentadillas/objetos";
import {
  CADERA_X,
  MUSLO,
  Pose,
  poseEscalon,
  TRONCO,
} from "../sentadillas/persona";
import { enTronco, poseAB, poseEstirar, poseSentado } from "../sentado/pose";
import {
  Ascensor,
  Barandilla,
  C_CORAZON,
  C_ENERGIA,
  C_ESCALON,
  C_GLUCOSA,
  C_HUESO,
  C_O2,
  C_SANO,
  Contador,
  EscaleraFija,
  Flecha,
  geoO2,
} from "./objetos";

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si subes escaleras en vez de usar el ascensor durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 * La persona es el Atleta de las sentadillas; sube una escalera virtual que se desliza bajo sus pies.
 */
export type PropsToma = { t: number; d: number };

const dist = (a: V3, b: V3) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const DE_PIE = poseAB(0, 0, 0.03, 1.4);
/** Tiempo "interno" de un ritmo que cambia: integra `ritmo(t)` desde 0 hasta t. */
const integrar = (t: number, ritmo: (x: number) => number) => {
  let tt = 0;
  const n = Math.max(1, Math.ceil(t * 30));
  for (let i = 0; i < n; i++) tt += ritmo(((i + 0.5) / n) * t) * (t / n);
  return tt;
};

/** Luz de edificio virtual (fría, con un toque cálido de esfuerzo). */
const Luces: React.FC<{ piel?: number; calido?: number }> = ({
  piel = 0,
  calido = 0,
}) => (
  <>
    <ambientLight intensity={0.1 + piel * 0.08} color="#4a6aaa" />
    <directionalLight position={[-2, 3, -3]} intensity={1.6} color="#5ab0ff" />
    <directionalLight
      position={[2.5, 2, -2]}
      intensity={1.0 + calido * 0.6}
      color={calido > 0.4 ? "#ff9a5a" : "#8a6aff"}
    />
    <directionalLight
      position={[1.2, 2.2, 3]}
      intensity={0.6 + piel * 1.0 + calido * 0.3}
      color="#ffe2cc"
    />
    <spotLight
      position={[0.2, 3, 1.6]}
      angle={0.6}
      penumbra={0.8}
      intensity={piel * 3.5}
      distance={7}
      color="#fff0e0"
    />
  </>
);

/** Centro de un muslo (coordenadas del mundo, relativo a la pelvis) para una pose. */
const muslo = (pose: Pose, s: 1 | -1): V3 => {
  const k = s === 1 ? 0 : 1;
  const [px, py, pz] = pose.pelvis;
  const m = pose.muslo[k];
  return [
    px + s * CADERA_X,
    py - (MUSLO / 2) * Math.cos(m),
    pz + (MUSLO / 2) * Math.sin(m),
  ];
};

/** Luces naranjas que salen de los muslos al empujar. */
const BrilloPiernas: React.FC<{
  pose: Pose;
  on: number;
  color?: string;
  y0?: number;
}> = ({ pose, on, color = C_ENERGIA, y0 = 0 }) => (
  <>
    {([1, -1] as const).map((s) => {
      const c = muslo(pose, s);
      return (
        <pointLight
          key={s}
          position={[c[0] + s * 0.05, c[1] + y0, c[2] + 0.15]}
          intensity={on * 0.55}
          distance={0.7}
          color={color}
        />
      );
    })}
  </>
);

/** La persona subiendo la escalera virtual (con la escalera bajo sus pies). */
const Subiendo: React.FC<{
  t: number;
  vel?: number;
  color?: string;
  holo?: number;
  musculos?: number;
  esfuerzo?: number;
  huesos?: number;
  organos?: number;
  tc?: number;
  sangre?: number;
  velSangre?: number;
  colorMusculo?: string;
}> = ({ t, vel = 1, color = C_ESCALON, ...a }) => {
  const fase = t * 3.1 * vel;
  const pose = poseEscalon(fase);
  return (
    <>
      <Atleta
        t={t}
        pose={pose}
        holo={a.holo ?? 0.55}
        musculos={a.musculos ?? 0.4}
        esfuerzo={a.esfuerzo ?? 0.3}
        huesos={a.huesos ?? 0}
        organos={a.organos ?? 0}
        tc={a.tc}
        sangre={a.sangre ?? 0}
        velSangre={a.velSangre}
        colorMusculo={a.colorMusculo}
        p={[0, 0.07, 0.02]}
      />
      <BrilloPiernas pose={pose} on={a.musculos ?? 0.4} y0={0.07} />
      <group position={[0, 0.07 + 0.12, 0.1]}>
        <Escalera t={t * vel * 0.55} color={color} />
      </group>
    </>
  );
};

/** Vaho: bocanadas de aire que salen de la boca al respirar (`ritmo` respiraciones por segundo). */
const Aliento: React.FC<{
  t: number;
  ritmo: number;
  on?: number;
  boca: V3;
}> = ({ t, ritmo, on = 1, boca }) => {
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#d8f0ff",
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      }),
    [],
  );
  const esf = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  return (
    <Enjambre
      geo={esf}
      mat={mat}
      n={24}
      f={(i, o) => {
        const ciclo = t * ritmo;
        const f = (ciclo + (i % 6) / 24) % 1;
        const k = Math.floor(ciclo + (i % 6) / 24);
        const spread = (rnd(i + k * 7) - 0.5) * 0.08;
        o.position.set(
          boca[0] + spread,
          boca[1] - f * 0.05 + spread * 0.5,
          boca[2] + 0.05 + f * 0.35,
        );
        o.scale.setScalar(
          on * (0.01 + f * 0.035) * Math.sin(Math.min(1, f * 1.2) * Math.PI),
        );
      }}
    />
  );
};

/* ------------------------------------------------------------------ intro */
/** El ascensor a un lado, la escalera al otro: la persona elige la escalera y se vuelve holograma. */
export const TomaIntro: React.FC<
  PropsToma & {
    marcas: {
      escaleras: number;
      ascensor: number;
      pisos: number;
      dentro: number;
    };
  }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0, 0],
    7.8 - (t / d) * 2.8,
    0.3 - (t / d) * 0.45,
    1.7 - (t / d) * 0.5,
  );
  const mira: V3 = [-0.05, 1.0, -0.3];
  const es = entre(t, marcas.escaleras - 0.3, marcas.escaleras + 0.5);
  const as = entre(t, marcas.ascensor - 0.3, marcas.ascensor + 0.3);
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  const giro = (Math.PI / 2) * 0.6 * es - (Math.PI / 2) * 0.35 * as;
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.4}
      niebla={0.07}
      post={{ bokeh: 1.6, bloom: 0.9 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={1 - x} />
      <pointLight
        position={[0.75, 1.6, -0.6]}
        intensity={es * 1.4}
        distance={3.5}
        color={C_ESCALON}
      />
      <Ascensor
        t={t}
        p={[-1.05, 0, -0.9]}
        boton={as}
        abre={as * 0.25}
        piso={Math.round(5 - Math.min(4, t * 0.5))}
      />
      <pointLight
        position={[-1.05, 1.6, 0.6]}
        intensity={0.8}
        distance={3}
        color="#e0e8ff"
      />
      <EscaleraFija
        p={[0.75, 0, -0.3]}
        r={[0, Math.PI / 2, 0]}
        n={10}
        brilla={es}
      />
      <Atleta
        t={t}
        pose={DE_PIE}
        piel={1 - x}
        holo={x * 0.65}
        organos={x}
        giro={giro}
        p={[-0.05, 0, 0.45]}
      />
      <Suelo color="#3a8aff" />
      <Particulas
        t={t}
        n={700}
        centro={[0, 1.2, 0]}
        tam={[5, 2.6, 4]}
        size={0.01}
        op={0.4}
        color="#d8e8ff"
        vel={0.04}
      />
      <Haz
        p={[0.6, 3.4, -0.4]}
        r={[0.3, 0, 0]}
        largo={3.6}
        ancho={1.4}
        color="#ffc06a"
        int={0.04 * es}
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 minuto */
/** En cada escalón las piernas levantan todo tu peso: flecha de peso hacia abajo y muslos encendidos. */
export const TomaPeso: React.FC<
  PropsToma & { marcas: { escalon: number; peso: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [4.6, 1.7, 2.2], mira: [0, 1.15, 0.1], fov: 36 },
    { t: d, pos: [3.9, 1.4, 3.0], mira: [0, 1.05, 0.1], fov: 36 },
  ]);
  const pe = entre(t, marcas.peso - 0.4, marcas.peso + 0.4);
  const es = entre(t, marcas.escalon - 0.3, marcas.escalon + 0.3);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.0}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 1.0 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces calido={pe} />
      <Subiendo t={t} musculos={0.3 + es * 0.7} esfuerzo={0.3 + pe * 0.5} />
      <Flecha
        p={[0, 2.35 - Math.abs(Math.sin(t * 3.1)) * 0.06, 0.05]}
        s={0.9}
        o={pe}
        color={C_ENERGIA}
      />
      <Flecha
        p={[0.42, 0.55, 0.25]}
        s={0.45}
        r={[0, 0, Math.PI]}
        o={es}
        color={C_ESCALON}
      />
      <Flecha
        p={[-0.42, 0.55, 0.25]}
        s={0.45}
        r={[0, 0, Math.PI]}
        o={es}
        color={C_ESCALON}
      />
      <Particulas
        t={t}
        n={700}
        centro={[0, 1, 0]}
        tam={[3, 2.4, 3]}
        size={0.01}
        op={0.45}
        color="#fff0d0"
      />
      <Haz
        p={[0, 3, -0.6]}
        r={[0.3, 0, 0]}
        largo={3.4}
        ancho={1.1}
        color="#ffc06a"
        int={0.045}
      />
    </LienzoCola>
  );
};

/** Gasta varias veces más energía que sentado: a la izquierda alguien sentado (poca llama), a la derecha tú subiendo. */
export const TomaEnergia: React.FC<
  PropsToma & { marcas: { intenso: number; energia: number; sentado: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 7.4 - (t / d) * 0.8, 0.2 - (t / d) * 0.25, 1.4);
  const mira: V3 = [0, 0.9, 0];
  const en = entre(t, marcas.energia - 0.5, marcas.energia + 0.5);
  const se = entre(t, marcas.sentado - 0.5, marcas.sentado + 0.3);
  const llama = useMemo(() => brillo(C_ENERGIA, 2.2), []);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  const asiento = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#2a3448",
        roughness: 0.4,
        clearcoat: 1,
        emissive: "#0a1a3a",
        emissiveIntensity: 0.5,
      }),
    [],
  );
  const fuego = (cx: number, n: number, alto: number, k: number) => (
    <Enjambre
      geo={esf}
      mat={llama}
      n={n}
      f={(i, o) => {
        const f = (t * (0.5 + rnd(i) * 0.4) + rnd(i + 1)) % 1;
        const a = rnd(i + 2) * Math.PI * 2;
        o.position.set(
          cx + Math.cos(a) * 0.3 * (1 - f * 0.5),
          0.5 + f * alto,
          Math.sin(a) * 0.2,
        );
        o.scale.setScalar(0.022 * k * Math.sin(f * Math.PI));
      }}
    />
  );
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.4}
      niebla={0.07}
      post={{ bokeh: 1.6, bloom: 1.0 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces calido={en} />
      <group position={[0.45, 0, 0]}>
        <Subiendo
          t={t}
          vel={1.2}
          musculos={0.5 + en * 0.5}
          esfuerzo={0.4 + en * 0.5}
        />
      </group>
      {fuego(0.45, 70, 1.7, 0.4 + en * 0.8)}
      <group position={[-0.7, 0, 0]}>
        <Atleta
          t={t}
          pose={poseSentado(0.2)}
          holo={0.45}
          musculos={0.08}
          esfuerzo={0}
          p={[0, 0, 0]}
          giro={0.3}
        />
        <mesh material={asiento} position={[0, 0.2, -0.08]}>
          <boxGeometry args={[0.5, 0.4, 0.5]} />
        </mesh>
      </group>
      {fuego(-0.7, 12, 1.0, se * 0.6)}
      <Suelo color="#3a8aff" />
      <Particulas
        t={t}
        n={600}
        centro={[0, 1, 0]}
        tam={[4, 2.4, 3]}
        size={0.01}
        op={0.4}
        color="#fff0d0"
      />
    </LienzoCola>
  );
};

/** El corazón se acelera y respiras más rápido: zoom al pecho, latido y vaho cada vez más seguidos. */
export const TomaCorazon: React.FC<
  PropsToma & { marcas: { corazon: number; respiras: number } }
> = ({ t, d, marcas }) => {
  const co = entre(t, marcas.corazon - 0.5, marcas.corazon + 1.0);
  const re = entre(t, marcas.respiras - 0.5, marcas.respiras + 0.6);
  const tc = integrar(
    t,
    (x) => 1 + entre(x, marcas.corazon - 0.5, marcas.corazon + 1.0) * 0.8,
  );
  const fase = t * 3.1;
  const pose = poseEscalon(fase);
  const pecho = enTronco(pose, TRONCO.corazon);
  const cabeza = enTronco(pose, TRONCO.cabeza);
  const c = ruta(t, [
    { t: 0, pos: [1.6, 1.5, 2.4], mira: [0, 1.25, 0.05], fov: 34 },
    { t: d, pos: [0.9, 1.45, 1.6], mira: [0, 1.3, 0.05], fov: 34 },
  ]);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={0.7}
      niebla={0.08}
      post={{ bokeh: 2, bloom: 1.0 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces calido={co} />
      <pointLight
        position={[pecho[0], pecho[1] + 0.07, pecho[2] + 0.4]}
        intensity={0.4 + co * 0.8}
        distance={1.2}
        color={C_CORAZON}
      />
      <Subiendo
        t={t}
        organos={1}
        tc={tc}
        sangre={0.3 + co * 0.6}
        velSangre={0.5 + co * 0.6}
        musculos={0.6}
      />
      <Aliento
        t={t}
        ritmo={0.6 + re * 0.9}
        on={0.4 + re * 0.6}
        boca={[cabeza[0], cabeza[1] + 0.07 - 0.07, cabeza[2] + 0.1]}
      />
      <Particulas
        t={t}
        n={600}
        centro={[0, 1.2, 0]}
        tam={[3, 2, 3]}
        size={0.01}
        op={0.4}
        color="#fff0d0"
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Después de comer: el azúcar de la sangre (hexágonos azules) entra en los músculos de las piernas. */
export const TomaGlucosa: React.FC<
  PropsToma & { marcas: { comer: number; azucar: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [3.9, 1.5, 2.8], mira: [0, 1.0, 0.1], fov: 36 },
    { t: d, pos: [3.1, 1.2, 2.6], mira: [0, 0.9, 0.1], fov: 36 },
  ]);
  const az = entre(t, marcas.azucar - 0.8, marcas.azucar + 0.6);
  const mat = useMemo(() => brillo(C_GLUCOSA, 2.2), []);
  const fase = t * 3.1;
  const pose = poseEscalon(fase);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={0.9}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 1.0 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <pointLight
        position={[0, 0.8, 0.6]}
        intensity={0.3 + az * 0.8}
        distance={1.8}
        color={C_GLUCOSA}
      />
      <Subiendo
        t={t}
        sangre={0.8}
        velSangre={0.7}
        musculos={0.3 + az * 0.5}
        colorMusculo={C_GLUCOSA}
      />
      <Enjambre
        geo={geoGlucosa()}
        mat={mat}
        n={60}
        f={(i, o) => {
          const s: 1 | -1 = i % 2 ? 1 : -1;
          const dest = muslo(pose, s);
          const f = (t * (0.35 + rnd(i) * 0.25) + rnd(i + 1)) % 1;
          // desde el vientre (sangre) hasta el muslo, donde desaparece
          const ini: V3 = [
            (rnd(i + 2) - 0.5) * 0.3,
            1.1 + rnd(i + 3) * 0.2,
            0.15 + rnd(i + 4) * 0.1,
          ];
          o.position.set(
            ini[0] + (dest[0] - ini[0]) * f,
            ini[1] + (dest[1] + 0.07 - ini[1]) * f,
            ini[2] + (dest[2] + 0.02 - ini[2]) * f,
          );
          o.rotation.set(t + i, t * 0.6, 0);
          o.scale.setScalar(
            0.05 * az * Math.sin(Math.min(1, f * 1.15) * Math.PI),
          );
        }}
      />
      <Particulas
        t={t}
        n={600}
        centro={[0, 1, 0]}
        tam={[3, 2.4, 3]}
        size={0.01}
        op={0.4}
        color="#e0f4ff"
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** Cada vez te cansas menos: sube tranquila, con la escalera larga por delante. */
export const TomaCansas: React.FC<
  PropsToma & { marcas: { menos: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.4, 1.3 - (t / d) * 0.6, 1.6);
  const mira: V3 = [0, 1.1, 0.3];
  const me = entre(t, marcas.menos - 0.5, marcas.menos + 0.6);
  const fase = t * 3.1;
  const cabeza = enTronco(poseEscalon(fase), TRONCO.cabeza);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.2}
      niebla={0.07}
      post={{ bokeh: 1.6, bloom: 0.95 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <pointLight
        position={[0, 1.6, 0.8]}
        intensity={0.3 + me * 0.8}
        distance={2.5}
        color={C_SANO}
      />
      <Subiendo
        t={t}
        musculos={0.4}
        esfuerzo={0.3 - me * 0.2}
        colorMusculo={me > 0.5 ? C_SANO : undefined}
      />
      <Aliento
        t={t}
        ritmo={1.4 - me * 0.8}
        on={1 - me * 0.6}
        boca={[cabeza[0], cabeza[1], cabeza[2] + 0.1]}
      />
      <Particulas
        t={t}
        n={700}
        centro={[0, 1, 0]}
        tam={[3, 2.4, 3]}
        size={0.01}
        op={0.45}
        color="#e0fff0"
      />
      <Haz
        p={[0, 3, -0.6]}
        r={[0.3, 0, 0]}
        largo={3.4}
        ancho={1.1}
        color="#8affc8"
        int={0.04}
      />
    </LienzoCola>
  );
};

/** El corazón bombea más sangre por latido y el oxígeno (O₂) llega a la fibra muscular. */
export const TomaBombea: React.FC<
  PropsToma & { marcas: { bombea: number; oxigeno: number } }
> = ({ t, d, marcas }) => {
  const bo = entre(t, marcas.bombea - 0.4, marcas.bombea + 0.6);
  const ox = entre(t, marcas.oxigeno - 1.0, marcas.oxigeno + 0.4);
  const mats = useMemo(
    () => ({
      rojo: new THREE.MeshPhysicalMaterial({
        color: "#b0101a",
        roughness: 0.35,
        clearcoat: 0.8,
        sheen: 0.6,
        sheenColor: new THREE.Color("#ff6a5a"),
        emissive: "#3a0004",
      }),
      o2: brillo(C_O2, 2.0),
      fibra: matOrgano({
        color: "#8a1a22",
        color2: "#c8403a",
        motas: 2,
        estrias: 30,
        borde: "#ff7a5a",
        bordeInt: 0.9,
        rug: 0.4,
        barniz: 0.8,
      }),
    }),
    [],
  );
  animarMat(mats.fibra, t, 0.2 + ox * 0.4);
  const c = ruta(t, [
    { t: 0, pos: [0.3, 0.3, 4.6], mira: [0, 0.0, 0], fov: 38 },
    { t: d, pos: [-0.4, 0.1, 4.0], mira: [0, -0.05, 0], fov: 38 },
  ]);
  const vol = 1 + bo * 0.12;
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.6}
      niebla={0.06}
      fondo="#08040a"
      post={{ bokeh: 1.4, bloom: 1.0 }}
    >
      <Cam pos={suma(c.pos, mano(t, 3))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.25} color="#ffb8a0" />
      <directionalLight position={[2, 3, 3]} intensity={1.3} color="#fff0e0" />
      <directionalLight
        position={[-2, 1, -2]}
        intensity={1.0}
        color="#ff8a6a"
      />
      <pointLight
        position={[0, -0.6, 1]}
        intensity={ox * 1.6}
        distance={3}
        color={C_O2}
      />
      <Corazon t={t} p={[0, 0.62, 0]} s={0.36 * vol} brillo={1 + bo * 0.5} />
      {/* glóbulos que salen del corazón, más por latido */}
      <Enjambre
        geo={geoGlobuloRojo()}
        mat={mats.rojo}
        n={70}
        f={(i, o) => {
          const f = (t * 0.45 + rnd(i)) % 1;
          const visible = i < 35 + bo * 35;
          o.position.set(
            (rnd(i + 1) - 0.5) * 0.6 * (0.4 + f),
            0.45 - f * 1.05,
            (rnd(i + 2) - 0.5) * 0.3 + 0.15,
          );
          o.rotation.set(t + i, i, 0);
          o.scale.setScalar(visible ? 0.06 : 0);
        }}
      />
      {/* fibra muscular abajo a la derecha y el oxígeno que entra */}
      <mesh
        geometry={geoFibra()}
        material={mats.fibra}
        position={[0, -0.85, 0]}
        rotation={[0, 0, Math.PI / 2]}
        scale={[0.32, 1.3, 0.32]}
      />
      <Enjambre
        geo={geoO2()}
        mat={mats.o2}
        n={30}
        f={(i, o) => {
          const f = (t * 0.4 + rnd(i + 5)) % 1;
          o.position.set(
            (rnd(i + 6) - 0.5) * 1.0,
            -0.2 - f * 0.55,
            (rnd(i + 7) - 0.5) * 0.3 + 0.2,
          );
          o.rotation.set(t * 2 + i, i, 0);
          o.scale.setScalar(0.035 * ox * Math.sin(f * Math.PI));
        }}
      />
      <Particulas
        t={t}
        n={500}
        centro={[0, 0, 0]}
        tam={[4, 3, 3]}
        size={0.01}
        op={0.4}
        color="#ffd8c8"
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** El estudio: 60 escalones (el anillo se llena) a buen ritmo, 3 veces al día (tres anillos). */
export const TomaEstudio: React.FC<
  PropsToma & { marcas: { sesenta: number; ritmo: number; veces: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 7.0 - (t / d) * 0.8, 0.6 + (t / d) * 0.5, 3.6);
  const mira: V3 = [0, 0.75, 0];
  const lleno = entre(t, marcas.sesenta - 0.6, marcas.ritmo + 0.6);
  const v2 = entre(t, marcas.veces - 0.3, marcas.veces + 0.5);
  const v3 = entre(t, marcas.veces + 0.3, marcas.veces + 1.1);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.6}
      niebla={0.06}
      post={{ bokeh: 1.4, bloom: 1.0 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces calido={0.5} />
      <Subiendo t={t} vel={1.2} musculos={0.7} esfuerzo={0.6} />
      <Contador p={[0, 0.01, 0.1]} r={0.95} lleno={lleno} />
      <Contador p={[0, 0.01, 0.1]} r={1.12} lleno={v2} color={C_SANO} />
      <Contador p={[0, 0.01, 0.1]} r={1.29} lleno={v3} color={C_O2} />
      <Suelo color="#3a8aff" />
      <Particulas
        t={t}
        n={700}
        centro={[0, 1, 0]}
        tam={[4, 2.4, 4]}
        size={0.01}
        op={0.45}
        color="#fff0d0"
      />
    </LienzoCola>
  );
};

/** En 6 semanas su forma física mejoró: el cuerpo pasa de naranja (esfuerzo) a verde (en forma). */
export const TomaForma: React.FC<
  PropsToma & { marcas: { mejoro: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.2 - (t / d) * 0.5, -0.9 + (t / d) * 0.6, 1.5);
  const mira: V3 = [0, 1.1, 0.1];
  const me = entre(t, marcas.mejoro - 0.6, marcas.mejoro + 0.4);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.1}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 1.0 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <pointLight
        position={[0, 1.4, 0.8]}
        intensity={0.3 + me * 1.0}
        distance={2.5}
        color={C_SANO}
      />
      <Subiendo
        t={t}
        vel={1.1}
        organos={1}
        tc={t * 0.9}
        musculos={0.5 + me * 0.4}
        esfuerzo={0.4 - me * 0.25}
        colorMusculo={me > 0.5 ? C_SANO : undefined}
        color={me > 0.5 ? C_SANO : C_ESCALON}
      />
      <Particulas
        t={t}
        n={700}
        centro={[0, 1, 0]}
        tam={[3, 2.4, 3]}
        size={0.01}
        op={0.45}
        color="#e0fff0"
      />
      <Haz
        p={[0, 3, -0.6]}
        r={[0.3, 0, 0]}
        largo={3.4}
        ancho={1.1}
        color="#8affc8"
        int={0.03 + me * 0.03}
      />
    </LienzoCola>
  );
};

/** Piernas y huesos más fuertes con la carga: huesos visibles y pulsos de carga en cada pisada. */
export const TomaHuesos: React.FC<
  PropsToma & { marcas: { huesos: number; carga: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [4.0, 1.4, 2.4], mira: [0, 0.95, 0.1], fov: 36 },
    { t: d, pos: [3.3, 1.2, 3.0], mira: [0, 0.9, 0.15], fov: 36 },
  ]);
  const hu = entre(t, marcas.huesos - 0.5, marcas.huesos + 0.4);
  const ca = entre(t, marcas.carga - 0.4, marcas.carga + 0.3);
  const pulso = Math.max(0, Math.cos(t * 3.1)) ** 8;
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={0.9}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 1.0 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <pointLight
        position={[0, 0.5, 0.6]}
        intensity={0.3 + hu * 0.8 + pulso * ca * 0.8}
        distance={1.8}
        color={C_HUESO}
      />
      <Subiendo t={t} holo={0.4} huesos={0.3 + hu * 0.7} musculos={0.6} />
      <Particulas
        t={t}
        n={600}
        centro={[0, 0.8, 0]}
        tam={[3, 2, 3]}
        size={0.01}
        op={0.4}
        color="#fff6e0"
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ final */
/** Empieza por un piso, agarrado a la barandilla, con el contador de pisos. */
export const TomaConsejos: React.FC<
  PropsToma & { marcas: { piso: number; barandilla: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.4 - (t / d) * 0.4, 0.75 - (t / d) * 0.4, 1.6);
  const mira: V3 = [0, 1.1, 0.1];
  const ba = entre(t, marcas.barandilla - 0.4, marcas.barandilla + 0.4);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.1}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 0.95 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={0.3} />
      <pointLight
        position={[0.42, 1.3, 0.4]}
        intensity={ba * 1.0}
        distance={1.6}
        color={C_SANO}
      />
      <Subiendo t={t} vel={0.85} musculos={0.35} esfuerzo={0.2} />
      <group position={[0, 0.19, 0.1]}>
        <Barandilla lado={0.4} brilla={ba} />
      </group>
      <Particulas
        t={t}
        n={600}
        centro={[0, 1, 0]}
        tam={[3, 2.4, 3]}
        size={0.01}
        op={0.4}
        color="#fff0d0"
      />
    </LienzoCola>
  );
};

/** Cierre: vuelve el ascensor con alguien esperando, y tú saludas desde lo alto de la escalera. */
export const TomaFinal: React.FC<
  PropsToma & { marcas: { medico: number } }
> = ({ t, d }) => {
  const pos = orbita(
    [0, 0, 0],
    7.0 + (t / d) * 1.6,
    0.35 - (t / d) * 0.2,
    1.8 + (t / d) * 0.4,
  );
  const mira: V3 = [0, 1.3, -1.2];
  const saluda = 0.5 + 0.5 * Math.sin(t * 5);
  const arriba = 10 * 0.17;
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.6}
      niebla={0.06}
      post={{ bokeh: 1.4, bloom: 0.9 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={0.6} />
      <pointLight
        position={[0.75, arriba + 1.6, -2.4]}
        intensity={1.2}
        distance={3}
        color={C_ESCALON}
      />
      <Ascensor
        t={t}
        p={[-1.05, 0, -0.9]}
        boton={1}
        abre={entre(t, 1.5, 3.5) * 0.9}
        piso={Math.max(1, 3 - Math.floor(t * 0.6))}
      />
      <pointLight
        position={[-1.05, 1.6, 0.6]}
        intensity={0.8}
        distance={3}
        color="#e0e8ff"
      />
      <Atleta
        t={t}
        pose={DE_PIE}
        piel={0.9}
        holo={0.2}
        giro={Math.PI}
        p={[-1.05, 0, -0.2]}
      />
      <EscaleraFija
        p={[0.75, 0, -0.3]}
        r={[0, Math.PI / 2, 0]}
        n={10}
        brilla={1}
      />
      <Atleta
        t={t}
        pose={poseEstirar(0.55 + saluda * 0.4)}
        piel={0.7}
        holo={0.5}
        organos={0.6}
        giro={-0.3}
        p={[0.75, arriba, -0.3 - 9.5 * 0.28]}
      />
      <Suelo color="#3a8aff" />
      <Particulas
        t={t}
        n={700}
        centro={[0.5, 1.4, 0]}
        tam={[6, 3, 4]}
        size={0.01}
        op={0.4}
        color="#d8e8ff"
        vel={0.04}
      />
    </LienzoCola>
  );
};
