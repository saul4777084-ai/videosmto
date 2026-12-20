import React from "react";
import {
  Cam,
  entre,
  Haz,
  mano,
  orbita,
  Particulas,
  ruta,
  suma,
  V3,
} from "../ayuno/escena";
import { LienzoCola, Suelo } from "../cola/objetos";
import { Contador } from "../escaleras/objetos";
import { Atleta } from "../sentadillas/objetos";
import { Pose, TRONCO } from "../sentadillas/persona";
import { articulaciones, enTronco, poseEstirar } from "../sentado/pose";
import {
  Anillo,
  C_ACENTO,
  C_ANIMO,
  C_CALMA,
  C_CEREBRO,
  C_CORAZON,
  C_FUERZA,
  C_NERVIO,
  C_SANO,
  Ondas,
  Pisada,
} from "./objetos";
import { poseBaile, pulso, vaiven } from "./pose";

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si bailas 20 minutos al día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`);
 * `marcas.t0` es el segundo del vídeo en que empieza la toma, para que los pasos caigan a tiempo
 * con la música. Un solo personaje (el Atleta de las sentadillas) y unos anillos de luz: nada más.
 */
export type PropsToma = { t: number; d: number };
type Base = { t0: number };

const dist = (a: V3, b: V3) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Gira un punto alrededor del eje vertical (como el `giro` del Atleta). */
const rotY = (p: V3, g: number): V3 => [
  p[0] * Math.cos(g) + p[2] * Math.sin(g),
  p[1],
  -p[0] * Math.sin(g) + p[2] * Math.cos(g),
];
const enCuerpo = (pose: Pose, local: V3, giro: number) =>
  rotY(enTronco(pose, local), giro);
/** Latido 0..1 con `lpm` pulsaciones por minuto. */
const latido = (t: number, lpm: number) =>
  Math.max(0, Math.sin(((t * lpm) / 60) * Math.PI * 2)) ** 6;

/** Luz de discoteca suave: fría por detrás, rosa y cálida por delante. */
const Luces: React.FC<{ piel?: number; calido?: number }> = ({
  piel = 0,
  calido = 0,
}) => (
  <>
    <ambientLight intensity={0.1 + piel * 0.08} color="#4a4aaa" />
    <directionalLight position={[-2, 3, -3]} intensity={1.5} color="#7a8aff" />
    <directionalLight
      position={[2.5, 2, -2]}
      intensity={1.0 + calido * 0.5}
      color={calido > 0.4 ? "#ffb07a" : C_ACENTO}
    />
    <directionalLight
      position={[1.2, 2.2, 3]}
      intensity={0.6 + piel * 1.0 + calido * 0.3}
      color="#ffe8f4"
    />
    <spotLight
      position={[0.2, 3, 1.6]}
      angle={0.6}
      penumbra={0.8}
      intensity={piel * 3.5}
      distance={7}
      color="#fff0f0"
    />
  </>
);

/** Suelo y polvo flotando: lo mismo en todas las tomas. */
const Ambiente: React.FC<{ t: number; color?: string; centro?: V3 }> = ({
  t,
  color = "#ffe0f6",
  centro = [0, 1, 0],
}) => (
  <>
    <Suelo color="#c84aa0" />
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

/** Pisadas de luz bajo los pies: se encienden cuando el pie apoya en el suelo. */
const Pisadas: React.FC<{ b: number; pose: Pose; giro: number; o?: number; color?: string }> = ({
  b,
  pose,
  giro,
  o = 1,
  color = C_ACENTO,
}) => {
  const s = Math.sin(Math.PI * b);
  return (
    <>
      {([1, -1] as const).map((lado) => {
        const sube = lado === 1 ? Math.max(0, s) : Math.max(0, -s);
        const tob = rotY(articulaciones(pose, lado).tob, giro);
        return (
          <Pisada
            key={lado}
            p={tob}
            o={o * (1 - Math.min(1, sube * 2.5)) * 0.85}
            color={color}
          />
        );
      })}
    </>
  );
};

/* ------------------------------------------------------------------ intro */
/** De pie, empieza a sonar su canción y se pone a bailar; después se vuelve holograma. */
export const TomaIntro: React.FC<
  PropsToma & { marcas: Base & { bailas: number; cancion: number; dentro: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0, 0],
    6.6 - (t / d) * 2.0,
    0.5 - (t / d) * 0.35,
    1.5 - (t / d) * 0.3,
  );
  const mira: V3 = [0, 1.0, 0];
  const b = pulso(t + marcas.t0);
  const e = entre(t, marcas.bailas - 0.5, marcas.bailas + 1.2);
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  const giro = vaiven(b, 0.3) * e;
  const pose = poseBaile(b, 0.4 + 0.6 * entre(t, marcas.cancion, marcas.cancion + 1), e);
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
        pose={pose}
        giro={giro}
        piel={1 - x}
        holo={x * 0.65}
        organos={x}
        tc={t * 1.6}
      />
      <Pisadas b={b} pose={pose} giro={giro} o={e} />
      <pointLight
        position={[0, 2.2, 0.6]}
        intensity={e * (0.6 + 0.5 * Math.abs(Math.cos(Math.PI * b)))}
        distance={2.5}
        color={C_ACENTO}
      />
      <Ambiente t={t} centro={[0, 1.2, 0]} />
      <Haz
        p={[0, 3.4, -0.4]}
        r={[0.3, 0, 0]}
        largo={3.6}
        ancho={1.3}
        color="#ff8ae0"
        int={0.04}
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Bailando: el corazón se acelera y la sangre corre con fuerza hacia los músculos. */
export const TomaCorazon: React.FC<
  PropsToma & { marcas: Base & { corazon: number; sangre: number; musculos: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [1.6, 1.5, 3.4], mira: [0, 1.15, 0], fov: 36 },
    { t: d, pos: [2.4, 1.2, 4.2], mira: [0, 1.0, 0], fov: 36 },
  ]);
  const b = pulso(t + marcas.t0);
  const co = entre(t, marcas.corazon - 0.4, marcas.corazon + 0.8);
  const sa = entre(t, marcas.sangre - 0.5, marcas.sangre + 0.8);
  const mu = entre(t, marcas.musculos - 0.6, marcas.musculos + 0.6);
  const giro = vaiven(b, 0.25);
  const pose = poseBaile(b, 0, 1);
  const lpm = 80 + co * 50;
  const corazon = enCuerpo(pose, TRONCO.corazon, giro);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.0}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 1.05 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <pointLight
        position={[corazon[0], corazon[1], corazon[2] + 0.3]}
        intensity={0.2 + co * latido(t, lpm) * 1.6}
        distance={1.0}
        color={C_CORAZON}
      />
      <Atleta
        t={t}
        pose={pose}
        giro={giro}
        holo={0.5}
        organos={1}
        tc={t * (1.1 + co * 0.9)}
        sangre={0.15 + sa * 0.85}
        velSangre={0.6 + sa * 1.2}
        musculos={0.15 + mu * 0.5}
        esfuerzo={0.2 + mu * 0.5}
        colorMusculo={C_FUERZA}
      />
      <Pisadas b={b} pose={pose} giro={giro} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Al acabar se para con los brazos arriba: se enciende el cerebro y el cuerpo se calma. */
export const TomaAnimo: React.FC<
  PropsToma & { marcas: Base & { acabar: number; animo: number; estres: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [-1.4, 1.6, 4.4], mira: [0, 1.2, 0], fov: 36 },
    { t: d, pos: [-0.8, 1.55, 3.5], mira: [0, 1.3, 0], fov: 36 },
  ]);
  const b = pulso(t + marcas.t0);
  const fin = entre(t, marcas.acabar - 0.2, marcas.acabar + 1.0);
  const an = entre(t, marcas.animo - 0.5, marcas.animo + 0.6);
  const es = entre(t, marcas.estres - 0.4, marcas.estres + 0.8);
  const baile = poseBaile(b, 1, 1 - fin);
  const arriba = poseEstirar(0.85 + 0.15 * Math.sin(t * 1.4));
  const k = fin;
  const pose: Pose = {
    pelvis: [
      baile.pelvis[0] + (arriba.pelvis[0] - baile.pelvis[0]) * k,
      baile.pelvis[1] + (arriba.pelvis[1] - baile.pelvis[1]) * k,
      baile.pelvis[2] + (arriba.pelvis[2] - baile.pelvis[2]) * k,
    ],
    tronco: baile.tronco + (arriba.tronco - baile.tronco) * k,
    brazos: baile.brazos + (arriba.brazos - baile.brazos) * k,
    muslo: [baile.muslo[0] * (1 - k), baile.muslo[1] * (1 - k)],
    rodilla: [baile.rodilla[0] * (1 - k), baile.rodilla[1] * (1 - k)],
  };
  const giro = vaiven(b, 0.25) * (1 - fin);
  const cabeza = enCuerpo(pose, TRONCO.cerebro, giro);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.0}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 1.1 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces calido={an} />
      <pointLight
        position={[cabeza[0], cabeza[1] + 0.1, cabeza[2] + 0.3]}
        intensity={an * 1.4}
        distance={1.4}
        color={C_ANIMO}
      />
      <Atleta
        t={t}
        pose={pose}
        giro={giro}
        holo={0.6}
        organos={1}
        tc={t * (2.0 - es * 0.9)}
        luzCerebro={an}
        musculos={0.2 + (1 - es) * 0.3}
        esfuerzo={0.1}
        colorMusculo={es > 0.5 ? C_CALMA : C_FUERZA}
      />
      <Ambiente t={t} color="#fff0d8" centro={[0, 1.2, 0]} />
      <Haz
        p={[0, 3.2, -0.5]}
        r={[0.3, 0, 0]}
        largo={3.4}
        ancho={1.1}
        color="#ffd08a"
        int={0.02 + an * 0.03}
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 semana */
/** Aprende pasos nuevos: pisadas de luz en el suelo, el cerebro y los nervios trabajando. */
export const TomaPasos: React.FC<
  PropsToma & { marcas: Base & { pasos: number; memoria: number; coordinacion: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.4 - (t / d) * 0.6, 0.9 - (t / d) * 0.5, 1.4);
  const mira: V3 = [0, 0.9, 0];
  const b = pulso(t + marcas.t0);
  const pa = entre(t, marcas.pasos - 0.5, marcas.pasos + 0.5);
  const me = entre(t, marcas.memoria - 0.4, marcas.memoria + 0.6);
  const co = entre(t, marcas.coordinacion - 0.6, marcas.coordinacion + 0.6);
  const estilo = 1 + Math.sin(t * 0.9) * 0.9 * pa;
  const giro = vaiven(b, 0.45);
  const pose = poseBaile(b, Math.max(0, estilo), 1);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.2}
      niebla={0.07}
      post={{ bokeh: 1.6, bloom: 1.05 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Atleta
        t={t}
        pose={pose}
        giro={giro}
        holo={0.5}
        organos={me}
        luzCerebro={me}
        nervios={0.1 + co * 0.8}
        velSenal={1.4 + co * 0.8}
        musculos={0.2}
        esfuerzo={0.2}
        colorMusculo={C_CEREBRO}
      />
      <Pisadas b={b} pose={pose} giro={giro} o={0.3 + pa * 0.7} color={C_NERVIO} />
      <pointLight
        position={[0, 1.9, 0.4]}
        intensity={me * 0.8}
        distance={1.4}
        color={C_CEREBRO}
      />
      <Ambiente t={t} color="#f0e0ff" />
    </LienzoCola>
  );
};

/** La música entra por los oídos (ondas hacia la cabeza) y el cerebro la convierte en movimiento. */
export const TomaConecta: React.FC<
  PropsToma & { marcas: Base & { cerebro: number; oyes: number; mueves: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [1.0, 2.5, 2.3], mira: [0, 1.5, 0], fov: 36 },
    { t: d, pos: [2.4, 1.9, 4.2], mira: [0, 1.1, 0], fov: 36 },
  ]);
  const b = pulso(t + marcas.t0);
  const ce = entre(t, marcas.cerebro - 0.4, marcas.cerebro + 0.6);
  const oy = entre(t, marcas.oyes - 0.5, marcas.oyes + 0.4);
  const mv = entre(t, marcas.mueves - 0.6, marcas.mueves + 0.6);
  const giro = vaiven(b, 0.2);
  const pose = poseBaile(b, 0.6, 0.55 + mv * 0.45);
  const cabeza = enCuerpo(pose, TRONCO.cerebro, giro);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.0}
      niebla={0.08}
      fondo="#06040c"
      post={{ bokeh: 1.8, bloom: 1.1 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta
        t={t}
        pose={pose}
        giro={giro}
        holo={0.45}
        organos={1}
        luzCerebro={0.3 + ce * 0.7}
        nervios={0.15 + mv * 0.85}
        velSenal={1.2 + mv * 1.2}
        musculos={mv * 0.35}
        esfuerzo={0.2}
        colorMusculo={C_NERVIO}
      />
      <Ondas b={b} p={cabeza} o={oy} color={C_ACENTO} />
      <pointLight
        position={[cabeza[0], cabeza[1], cabeza[2] + 0.3]}
        intensity={ce * 1.0}
        distance={1.2}
        color={C_CEREBRO}
      />
      <Pisadas b={b} pose={pose} giro={giro} o={mv} color={C_NERVIO} />
      <Ambiente t={t} color="#fff4d8" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** Gira sobre sí misma: piernas y abdomen encendidos, anillo de equilibrio en la cintura. */
export const TomaEquilibrio: React.FC<
  PropsToma & {
    marcas: Base & { equilibrio: number; piernas: number; abdomen: number; giro: number };
  }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.6 - (t / d) * 0.5, 0.6 + (t / d) * 0.3, 1.2);
  const mira: V3 = [0, 1.0, 0.0];
  const b = pulso(t + marcas.t0);
  const eq = entre(t, marcas.equilibrio - 0.4, marcas.equilibrio + 0.5);
  const pi = entre(t, marcas.piernas - 0.4, marcas.piernas + 0.4);
  const ab = entre(t, marcas.abdomen - 0.4, marcas.abdomen + 0.4);
  const gi = entre(t, marcas.giro - 1.2, marcas.giro + 0.4);
  // vaivén y, al decir «giro», una vuelta completa
  const giro = vaiven(b, 0.3) + gi * Math.PI * 2;
  const pose = poseBaile(b, 2 - gi * 1.2, 1);
  const cintura = enCuerpo(pose, [0, 0.2, 0], giro);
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
        giro={giro}
        holo={0.55}
        musculos={0.2 + Math.max(pi, ab) * 0.55}
        esfuerzo={0.3 + ab * 0.3}
        colorMusculo={C_FUERZA}
      />
      <Anillo
        p={cintura}
        r={0.24}
        o={eq}
        pulso={Math.abs(Math.cos(Math.PI * b))}
        color={C_ACENTO}
        rot={[Math.PI / 2, 0, 0]}
      />
      <pointLight
        position={[cintura[0], cintura[1], cintura[2] + 0.4]}
        intensity={ab * 0.7}
        distance={1.2}
        color={C_FUERZA}
      />
      <pointLight
        position={[0, 0.45, 0.5]}
        intensity={pi * 0.7}
        distance={1.2}
        color={C_FUERZA}
      />
      <Pisadas b={b} pose={pose} giro={giro} o={0.4 + eq * 0.6} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Aguanta más canciones seguidas: baile con brío, el corazón tranquilo y los músculos sanos. */
export const TomaAguanta: React.FC<
  PropsToma & { marcas: Base & { aguantas: number; canciones: number; parar: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.0 - (t / d) * 0.8, -0.7 + (t / d) * 0.9, 1.3);
  const mira: V3 = [0, 1.0, 0];
  const b = pulso(t + marcas.t0);
  const ag = entre(t, marcas.aguantas - 0.4, marcas.aguantas + 0.6);
  const pa = entre(t, marcas.parar - 0.4, marcas.parar + 0.6);
  const giro = vaiven(b, 0.5);
  const pose = poseBaile(b, 1 + 0.8 * Math.sin(t * 0.7) ** 2, 1.1 + ag * 0.2);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.3}
      niebla={0.07}
      post={{ bokeh: 1.5, bloom: 1.0 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Atleta
        t={t}
        pose={pose}
        giro={giro}
        holo={0.55}
        organos={0.6}
        tc={t * 1.5}
        musculos={0.3 + ag * 0.3}
        esfuerzo={0.3}
        colorMusculo={C_SANO}
      />
      <Pisadas b={b} pose={pose} giro={giro} color={C_SANO} />
      <Anillo
        p={[0, 0.012, 0]}
        r={0.6 + 0.05 * Math.abs(Math.cos(Math.PI * b))}
        o={pa * 0.8}
        color={C_SANO}
        rot={[Math.PI / 2, 0, 0]}
      />
      <pointLight
        position={[0, 1.8, 0.8]}
        intensity={0.3 + ag * 0.6 * Math.abs(Math.cos(Math.PI * b))}
        distance={2.4}
        color={C_ACENTO}
      />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** Un mes bailando: el anillo de 30 días se llena alrededor y el cerebro brilla tranquilo. */
export const TomaEstudio: React.FC<
  PropsToma & { marcas: Base & { analisis: number; bailar: number; depresion: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.6 - (t / d) * 0.8, 0.5 + (t / d) * 0.6, 2.4);
  const mira: V3 = [0, 0.85, 0.0];
  const b = pulso(t + marcas.t0);
  const lleno = entre(t, marcas.analisis - 0.6, marcas.bailar + 0.4);
  const de = entre(t, marcas.depresion - 0.8, marcas.depresion + 0.6);
  const giro = vaiven(b, 0.35);
  const pose = poseBaile(b, 0.5, 0.9);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.5}
      niebla={0.06}
      post={{ bokeh: 1.4, bloom: 1.0 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces calido={de} />
      <Atleta
        t={t}
        pose={pose}
        giro={giro}
        holo={0.55}
        organos={1}
        tc={t * 1.4}
        luzCerebro={0.2 + de * 0.8}
        musculos={0.3}
        esfuerzo={0.2}
        colorMusculo={de > 0.5 ? C_ANIMO : C_ACENTO}
      />
      <Contador p={[0, 0.012, 0.0]} r={1.0} n={30} lleno={lleno} color={C_ACENTO} />
      <pointLight
        position={[0, 1.9, 0.6]}
        intensity={de * 1.0}
        distance={1.8}
        color={C_ANIMO}
      />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** 20 minutos × 7 días: un anillo de 7 tramos se llena, uno por día de la semana. */
export const TomaOms: React.FC<
  PropsToma & { marcas: Base & { sumas: number; semana: number; oms: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [3.4, 2.4, 3.2], mira: [0, 0.7, 0], fov: 36 },
    { t: d, pos: [2.6, 1.7, 3.6], mira: [0, 0.85, 0], fov: 36 },
  ]);
  const b = pulso(t + marcas.t0);
  const lleno = entre(t, marcas.sumas - 0.2, marcas.semana + 0.4);
  const om = entre(t, marcas.oms - 1.0, marcas.oms + 0.6);
  const giro = vaiven(b, 0.4);
  const pose = poseBaile(b, 1.6, 1);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.3}
      niebla={0.07}
      post={{ bokeh: 1.5, bloom: 1.0 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta
        t={t}
        pose={pose}
        giro={giro}
        holo={0.55}
        organos={0.6}
        tc={t * 1.5}
        musculos={0.35}
        esfuerzo={0.25}
        colorMusculo={C_SANO}
      />
      <Contador p={[0, 0.012, 0.0]} r={0.85} n={7} lleno={lleno} color={C_SANO} />
      <Anillo
        p={[0, 0.014, 0]}
        r={1.02}
        o={om * 0.8}
        color={C_ACENTO}
        rot={[Math.PI / 2, 0, 0]}
      />
      <Pisadas b={b} pose={pose} giro={giro} color={C_SANO} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ final */
/** Baile suave, sin forzar: pasos pequeños mientras aparecen los consejos. */
export const TomaConsejos: React.FC<PropsToma & { marcas: Base }> = ({
  t,
  d,
  marcas,
}) => {
  const pos = orbita([0, 0, 0], 5.4 - (t / d) * 0.4, -0.9 + (t / d) * 0.3, 1.5);
  const mira: V3 = [0, 1.3, 0.0];
  const b = pulso(t + marcas.t0);
  const giro = vaiven(b, 0.25);
  const pose = poseBaile(b, 2, 0.5);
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
        giro={giro}
        holo={0.55}
        piel={0.15}
        musculos={0.25}
        esfuerzo={0.1}
        colorMusculo={C_SANO}
      />
      <Pisadas b={b} pose={pose} giro={giro} o={0.6} color={C_SANO} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Cierre: vuelve a bailar con los brazos arriba mientras la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma & { marcas: Base & { cancion: number } }> = ({
  t,
  d,
  marcas,
}) => {
  const pos = orbita(
    [0, 0, 0],
    5.0 + (t / d) * 1.0,
    0.75 - (t / d) * 0.25,
    1.5 + (t / d) * 0.3,
  );
  const mira: V3 = [0, 1.3, 0];
  const b = pulso(t + marcas.t0);
  const ca = entre(t, marcas.cancion - 0.6, marcas.cancion + 0.6);
  const giro = vaiven(b, 0.35);
  const pose = poseBaile(b, 0.5 + ca * 0.5, 0.8 + ca * 0.4);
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
        giro={giro}
        holo={0.5}
        piel={0.5}
        musculos={0.3}
        esfuerzo={0.2}
        organos={0.6}
        tc={t * 1.5}
        colorMusculo={C_ACENTO}
      />
      <Pisadas b={b} pose={pose} giro={giro} />
      <pointLight
        position={[0, 2.2, 0.6]}
        intensity={0.4 + ca * 0.8 * Math.abs(Math.cos(Math.PI * b))}
        distance={2.5}
        color={C_ACENTO}
      />
      <Ambiente t={t} centro={[0, 1.2, 0]} />
      <Haz
        p={[0, 3.4, -0.4]}
        r={[0.3, 0, 0]}
        largo={3.6}
        ancho={1.3}
        color="#ff8ae0"
        int={0.04}
      />
    </LienzoCola>
  );
};
