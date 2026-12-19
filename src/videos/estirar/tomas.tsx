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
import { LienzoCola, Suelo } from "../cola/objetos";
import { Contador } from "../escaleras/objetos";
import { Atleta, Esterilla } from "../sentadillas/objetos";
import { HOMBROS, Pose, TRONCO } from "../sentadillas/persona";
import { articulaciones, enTronco, manos, poseEstirar } from "../sentado/pose";
import {
  Anillo,
  C_ACENTO,
  C_CALMA,
  C_DIA1,
  C_ESTIRA,
  C_NERVIO,
  C_SANO,
  Marca,
} from "./objetos";
import { DE_PIE, poseFlexion, poseZancada } from "./pose";

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si estiras 10 minutos al día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 * Un solo personaje en todo el vídeo (el Atleta de las sentadillas) sobre su esterilla: nada más.
 */
export type PropsToma = { t: number; d: number };

const dist = (a: V3, b: V3) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const sumar = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Respiración lenta: 0..1 con un ciclo cada `per` segundos. */
const respira = (t: number, per = 4.2) =>
  0.5 - 0.5 * Math.cos((t / per) * Math.PI * 2);
/** Hombro (pivote de los brazos) en el mundo. */
const hombro = (pose: Pose): V3 => enTronco(pose, HOMBROS);

/** Luz de estudio tranquila: fría por detrás, cálida por delante. */
const Luces: React.FC<{ piel?: number; calido?: number }> = ({
  piel = 0,
  calido = 0,
}) => (
  <>
    <ambientLight intensity={0.1 + piel * 0.08} color="#4a6aaa" />
    <directionalLight position={[-2, 3, -3]} intensity={1.5} color="#5ab0ff" />
    <directionalLight
      position={[2.5, 2, -2]}
      intensity={1.0 + calido * 0.5}
      color={calido > 0.4 ? "#ff9a7a" : "#6affd0"}
    />
    <directionalLight
      position={[1.2, 2.2, 3]}
      intensity={0.6 + piel * 1.0 + calido * 0.3}
      color="#ffe8dc"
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

/** Polvo flotando y suelo: lo mismo en todas las tomas. */
const Ambiente: React.FC<{ t: number; color?: string; centro?: V3 }> = ({
  t,
  color = "#e0fff4",
  centro = [0, 1, 0],
}) => (
  <>
    <Suelo color="#2ac8a0" />
    <Esterilla color="#0c1218" />
    <Particulas
      t={t}
      n={600}
      centro={centro}
      tam={[3.4, 2.4, 3.4]}
      size={0.01}
      op={0.4}
      color={color}
      vel={0.03}
    />
  </>
);

/** Brillo de los músculos de detrás del muslo (isquiotibiales) mientras se estiran. */
const LuzIsquios: React.FC<{ pose: Pose; on: number; color?: string }> = ({
  pose,
  on,
  color = C_ESTIRA,
}) => (
  <>
    {([1, -1] as const).map((s) => {
      const { cad, rod } = articulaciones(pose, s);
      return (
        <pointLight
          key={s}
          position={[
            (cad[0] + rod[0]) / 2 + s * 0.05,
            (cad[1] + rod[1]) / 2,
            (cad[2] + rod[2]) / 2 - 0.18,
          ]}
          intensity={on * 0.7}
          distance={0.7}
          color={color}
        />
      );
    })}
  </>
);

/** Vaho suave de la respiración (`ritmo` respiraciones por segundo). */
const Aliento: React.FC<{
  t: number;
  ritmo: number;
  on?: number;
  boca: V3;
}> = ({ t, ritmo, on = 1, boca }) => {
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#d8fff4",
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      }),
    [],
  );
  const esf = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  return (
    <Enjambre
      geo={esf}
      mat={mat}
      n={18}
      f={(i, o) => {
        const ciclo = t * ritmo;
        const f = (ciclo + (i % 6) / 18) % 1;
        const k = Math.floor(ciclo + (i % 6) / 18);
        const spread = (rnd(i + k * 7) - 0.5) * 0.08;
        o.position.set(
          boca[0] + spread,
          boca[1] - f * 0.04 + spread * 0.5,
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
/** De pie sobre la esterilla: estira los brazos hacia arriba y se vuelve holograma. */
export const TomaIntro: React.FC<
  PropsToma & {
    marcas: {
      estiras: number;
      minutos: number;
      material: number;
      dentro: number;
    };
  }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0, 0],
    6.6 - (t / d) * 2.0,
    0.5 - (t / d) * 0.35,
    1.5 - (t / d) * 0.3,
  );
  const mira: V3 = [0, 1.0, 0];
  const arriba =
    entre(t, marcas.estiras - 0.4, marcas.estiras + 0.8) *
    (1 - entre(t, marcas.material - 0.2, marcas.material + 1.0));
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.3}
      niebla={0.07}
      post={{ bokeh: 1.6, bloom: 0.9 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={1 - x} />
      <Atleta
        t={t}
        pose={poseEstirar(arriba)}
        piel={1 - x}
        holo={x * 0.65}
        organos={x}
        p={[0, 0, 0]}
      />
      <pointLight
        position={[0, 2.2, 0.6]}
        intensity={arriba * 1.0}
        distance={2.5}
        color={C_ACENTO}
      />
      <Ambiente t={t} color="#d8f4ff" centro={[0, 1.2, 0]} />
      <Haz
        p={[0, 3.4, -0.4]}
        r={[0.3, 0, 0]}
        largo={3.6}
        ancho={1.3}
        color="#8affe0"
        int={0.04}
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Se inclina para tocarse los pies: los músculos de detrás de las piernas se encienden al alargarse. */
export const TomaAlarga: React.FC<
  PropsToma & { marcas: { estirar: number; alargan: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [4.8, 1.3, 2.0], mira: [0, 0.82, 0.38], fov: 36 },
    { t: d, pos: [4.0, 1.05, 1.5], mira: [0, 0.75, 0.38], fov: 36 },
  ]);
  const k = entre(t, marcas.estirar - 0.6, marcas.estirar + 1.6);
  const al = entre(t, marcas.alargan - 0.6, marcas.alargan + 0.8);
  const pose = poseFlexion(k * (0.92 + 0.08 * respira(t)), 0.45);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.0}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 1.0 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta
        t={t}
        pose={pose}
        holo={0.55}
        musculos={0.25 + al * 0.6}
        esfuerzo={0.2 + al * 0.3}
        colorMusculo={C_ESTIRA}
      />
      <LuzIsquios pose={pose} on={0.2 + al * 0.8} />
      <Ambiente t={t} color="#fff0e8" />
    </LienzoCola>
  );
};

/** Brazos arriba y respiración lenta: el cuerpo se suelta (el pecho brilla con cada respiración). */
export const TomaRespira: React.FC<
  PropsToma & { marcas: { despacio: number; suelto: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [1.2, 1.6, 4.4], mira: [0, 1.25, 0], fov: 36 },
    { t: d, pos: [0.7, 1.5, 3.4], mira: [0, 1.3, 0], fov: 36 },
  ]);
  const de = entre(t, marcas.despacio - 0.5, marcas.despacio + 0.6);
  const su = entre(t, marcas.suelto - 0.5, marcas.suelto + 0.6);
  const r = respira(t, 3.6);
  const pose = poseEstirar(0.75 + r * 0.25);
  const cabeza = enTronco(pose, TRONCO.cabeza);
  const pecho = enTronco(pose, TRONCO.pulmones);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.0}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 1.0 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <pointLight
        position={[pecho[0], pecho[1], pecho[2] + 0.35]}
        intensity={0.2 + de * r * 1.0}
        distance={1.2}
        color={C_CALMA}
      />
      <Atleta
        t={t}
        pose={pose}
        holo={0.6}
        organos={1}
        tc={t * 0.8}
        musculos={0.2 + su * 0.3}
        esfuerzo={0.1}
        colorMusculo={su > 0.5 ? C_SANO : C_CALMA}
      />
      <Aliento
        t={t}
        ritmo={0.28}
        on={0.3 + de * 0.5}
        boca={[cabeza[0], cabeza[1] - 0.02, cabeza[2] + 0.1]}
      />
      <Ambiente t={t} color="#dcf6ff" centro={[0, 1.2, 0]} />
      <Haz
        p={[0, 3.2, -0.5]}
        r={[0.3, 0, 0]}
        largo={3.4}
        ancho={1.1}
        color="#8ad8ff"
        int={0.03 + su * 0.02}
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 semana */
/** Ya llega un poco más lejos: marca gris del primer día y marca verde de hoy, más abajo. */
export const TomaLejos: React.FC<
  PropsToma & { marcas: { lejos: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [4.5, 1.1, 1.7], mira: [0, 0.72, 0.2], fov: 36 },
    { t: d, pos: [3.9, 0.95, 1.3], mira: [0, 0.65, 0.2], fov: 36 },
  ]);
  const le = entre(t, marcas.lejos - 0.8, marcas.lejos + 0.6);
  const k = entre(t, 0.1, 1.2);
  const pose = poseFlexion(k, 0.45 + le * 0.25);
  const m1 = manos(poseFlexion(1, 0.45));
  const m2 = manos(pose);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.0}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 1.0 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta
        t={t}
        pose={pose}
        holo={0.55}
        musculos={0.5}
        esfuerzo={0.3}
        colorMusculo={C_ESTIRA}
      />
      <LuzIsquios pose={pose} on={0.6} />
      <Marca p={[0, m1[1] - 0.02, m1[2]]} o={entre(t, 0.6, 1.2)} color={C_DIA1} ancho={0.5} />
      <Marca p={[0, m2[1] - 0.02, m2[2]]} o={le} color={C_SANO} ancho={0.5} />
      <pointLight
        position={[0.3, m2[1], m2[2] + 0.3]}
        intensity={le * 0.8}
        distance={1.0}
        color={C_SANO}
      />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** No es el músculo, es el sistema nervioso: se encienden la médula y los nervios, y las señales se calman. */
export const TomaNervios: React.FC<
  PropsToma & { marcas: { musculo: number; nervioso: number; tolera: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 3.6 - (t / d) * 0.6, 2.2 + (t / d) * 0.5, 1.2);
  const mira: V3 = [0, 0.95, 0.15];
  const mu = entre(t, marcas.musculo - 0.4, marcas.musculo + 0.4);
  const ne = entre(t, marcas.nervioso - 0.8, marcas.nervioso + 0.4);
  const to = entre(t, marcas.tolera - 0.4, marcas.tolera + 0.8);
  const pose = poseFlexion(0.55 + 0.05 * respira(t), 0.6);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.0}
      niebla={0.08}
      fondo="#04040a"
      post={{ bokeh: 1.8, bloom: 1.05 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <pointLight
        position={[0, 1.3, -0.4]}
        intensity={ne * (1.0 - to * 0.4)}
        distance={2}
        color={C_NERVIO}
      />
      <Atleta
        t={t}
        pose={pose}
        holo={0.45}
        musculos={0.15 + mu * 0.25 * (1 - ne)}
        esfuerzo={0.1}
        colorMusculo={C_ESTIRA}
        nervios={0.2 + ne * 0.8}
        velSenal={1.6 - to * 1.0}
        organos={ne}
        luzCerebro={ne * (1 - to * 0.5)}
      />
      <Ambiente t={t} color="#fff6d8" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** Zancada con los brazos arriba: anillos de luz en caderas y hombros, que se mueven con más soltura. */
export const TomaSoltura: React.FC<
  PropsToma & {
    marcas: { caderas: number; hombros: number; agacharte: number; alto: number };
  }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.6 - (t / d) * 0.6, 1.1 - (t / d) * 0.4, 1.2);
  const mira: V3 = [0, 1.0, 0.0];
  const ca = entre(t, marcas.caderas - 0.4, marcas.caderas + 0.4);
  const ho = entre(t, marcas.hombros - 0.4, marcas.hombros + 0.4);
  const ag = entre(t, marcas.agacharte - 0.4, marcas.agacharte + 0.4);
  const k = 0.5 - 0.5 * Math.cos(t * 1.4);
  const pose = poseZancada(k);
  const cad = articulaciones(pose, 1).cad;
  const cad2 = articulaciones(pose, -1).cad;
  const hb = hombro(pose);
  const latido = Math.max(0, Math.sin(t * 1.4)) ** 2;
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.2}
      niebla={0.07}
      post={{ bokeh: 1.6, bloom: 1.0 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Atleta
        t={t}
        pose={pose}
        holo={0.55}
        musculos={0.35 + ag * 0.2}
        esfuerzo={0.25}
        colorMusculo={C_SANO}
      />
      <Anillo p={sumar(cad, [0.04, 0, 0])} r={0.09} o={ca} pulso={latido} />
      <Anillo p={sumar(cad2, [-0.04, 0, 0])} r={0.09} o={ca} pulso={latido} />
      <Anillo p={sumar(hb, [0.19, 0, 0])} r={0.075} o={ho} pulso={latido} />
      <Anillo p={sumar(hb, [-0.19, 0, 0])} r={0.075} o={ho} pulso={latido} />
      <pointLight
        position={[0, hb[1], hb[2] + 0.4]}
        intensity={ho * 0.6}
        distance={1.2}
        color={C_ACENTO}
      />
      <pointLight
        position={[0, cad[1], cad[2] + 0.4]}
        intensity={ca * 0.6}
        distance={1.2}
        color={C_ACENTO}
      />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** Varias semanas estirando: el anillo de 30 días se llena alrededor mientras se inclina hasta abajo. */
export const TomaEstudio: React.FC<
  PropsToma & { marcas: { semanas: number; flexibilidad: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.6 - (t / d) * 0.8, 0.5 + (t / d) * 0.6, 2.6);
  const mira: V3 = [0, 0.7, 0.1];
  const lleno = entre(t, marcas.semanas - 1.0, marcas.flexibilidad + 0.4);
  const fl = entre(t, marcas.flexibilidad - 0.6, marcas.flexibilidad + 0.6);
  const k = entre(t, 0.3, 2.0);
  const pose = poseFlexion(k, 0.6 + fl * 0.4);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.5}
      niebla={0.06}
      post={{ bokeh: 1.4, bloom: 1.0 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Atleta
        t={t}
        pose={pose}
        holo={0.55}
        musculos={0.4 + fl * 0.3}
        esfuerzo={0.25}
        colorMusculo={fl > 0.5 ? C_SANO : C_ESTIRA}
      />
      <Contador p={[0, 0.012, 0.05]} r={1.0} n={30} lleno={lleno} color={C_ACENTO} />
      <pointLight
        position={[0, 0.6, 0.8]}
        intensity={fl * 0.9}
        distance={2.2}
        color={C_SANO}
      />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Las manos llegan mucho más lejos que el primer día: marca del día 1 arriba, la del día 30 junto a los pies. */
export const TomaComparar: React.FC<
  PropsToma & { marcas: { lejos: number; primer: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [4.4, 1.0, 1.2], mira: [0, 0.68, 0.15], fov: 36 },
    { t: d, pos: [3.8, 0.85, 1.6], mira: [0, 0.62, 0.15], fov: 36 },
  ]);
  const le = entre(t, marcas.lejos - 0.6, marcas.lejos + 0.5);
  const pr = entre(t, marcas.primer - 0.5, marcas.primer + 0.3);
  const pose = poseFlexion(0.98 + 0.02 * respira(t), 1);
  const m1 = manos(poseFlexion(1, 0.45));
  const m2 = manos(pose);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.0}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 1.0 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta
        t={t}
        pose={pose}
        holo={0.55}
        musculos={0.55}
        esfuerzo={0.25}
        colorMusculo={C_SANO}
      />
      <LuzIsquios pose={pose} on={0.5} color={C_SANO} />
      <Marca p={[0, m1[1] - 0.02, m1[2]]} o={pr} color={C_DIA1} ancho={0.5} />
      <Marca p={[0, m2[1] - 0.02, m2[2]]} o={le} color={C_SANO} ancho={0.5} />
      <pointLight
        position={[0.3, m2[1], m2[2] + 0.3]}
        intensity={le * 1.0}
        distance={1.0}
        color={C_SANO}
      />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ final */
/** Zancada quieta, sin rebotes: aguanta la postura respirando despacio. */
export const TomaConsejos: React.FC<
  PropsToma & { marcas: { rebotes: number; dolor: number; segundos: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.4 - (t / d) * 0.4, -0.9 + (t / d) * 0.3, 1.5);
  const mira: V3 = [0, 1.3, 0.0];
  const se = entre(t, marcas.segundos - 0.5, marcas.segundos + 0.5);
  const k = entre(t, 0.1, 1.3);
  const pose = poseZancada(k * (0.96 + 0.04 * respira(t)), 0.85);
  const cad = articulaciones(pose, -1).cad;
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.1}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 0.95 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={0.3} />
      <Atleta
        t={t}
        pose={pose}
        holo={0.55}
        piel={0.15}
        musculos={0.35}
        esfuerzo={0.15}
        colorMusculo={C_SANO}
      />
      <Anillo p={sumar(cad, [-0.04, 0, 0])} r={0.1} o={se} pulso={respira(t)} color={C_SANO} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Cierre: se inclina, se toca los pies y vuelve a subir mientras la cámara se aleja. */
export const TomaFinal: React.FC<
  PropsToma & { marcas: { pies: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0, 0],
    5.0 + (t / d) * 1.0,
    0.75 - (t / d) * 0.25,
    1.5 + (t / d) * 0.3,
  );
  const mira: V3 = [0, 1.3, 0];
  const baja = entre(t, 0.3, 2.0) * (1 - entre(t, marcas.pies + 0.3, marcas.pies + 1.6));
  const pose = poseFlexion(baja, 1);
  const pi = entre(t, marcas.pies - 0.4, marcas.pies + 0.3);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.5}
      niebla={0.06}
      post={{ bokeh: 1.4, bloom: 0.9 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={0.5} />
      <Atleta
        t={t}
        pose={pose}
        holo={0.5}
        piel={0.5}
        musculos={0.3}
        esfuerzo={0.2}
        organos={0.6}
        colorMusculo={C_SANO}
      />
      <pointLight
        position={[0, 0.25, 0.5]}
        intensity={pi * 1.2}
        distance={1.4}
        color={C_ACENTO}
      />
      <Ambiente t={t} centro={[0, 1.2, 0]} />
      <Haz
        p={[0, 3.4, -0.4]}
        r={[0.3, 0, 0]}
        largo={3.6}
        ancho={1.3}
        color="#8affe0"
        int={0.04}
      />
    </LienzoCola>
  );
};
