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
import { Silla } from "../sentado/objetos";
import { enTronco, poseCaminar, poseEstirar, poseLevantarse } from "../sentado/pose";
import {
  Alarma,
  Anillo,
  C_ACENTO,
  C_ALERTA,
  C_CALMA,
  C_CORAZON,
  C_MEMORIA,
  C_PROFUNDO,
  C_SANO,
  C_SUENO,
} from "./objetos";
import { poseDespertar, poseDormir, respira } from "./pose";

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si duermes una siesta de 20 minutos al día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 * Un solo personaje (el Atleta de las sentadillas) y su silla: nada más.
 */
export type PropsToma = { t: number; d: number };

const dist = (a: V3, b: V3) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Latido 0..1 con `lpm` pulsaciones por minuto. */
const latido = (t: number, lpm: number) =>
  Math.max(0, Math.sin(((t * lpm) / 60) * Math.PI * 2)) ** 6;

/** Luz de estudio: `noche` 0 de día … 1 penumbra azul (durmiendo); `calido` luz de tarde. */
const Luces: React.FC<{ piel?: number; noche?: number; calido?: number }> = ({
  piel = 0,
  noche = 0,
  calido = 0,
}) => {
  const k = 1 - noche * 0.55;
  return (
    <>
      <ambientLight intensity={(0.1 + piel * 0.08) * k} color="#4a5aaa" />
      <directionalLight position={[-2, 3, -3]} intensity={1.5 * k} color="#6a8aff" />
      <directionalLight
        position={[2.5, 2, -2]}
        intensity={(1.0 + calido * 0.6) * k}
        color={calido > 0.4 ? "#ffb06a" : C_ACENTO}
      />
      <directionalLight
        position={[1.2, 2.2, 3]}
        intensity={(0.6 + piel * 1.0 + calido * 0.4) * (1 - noche * 0.7)}
        color={calido > 0.4 ? "#ffd8b0" : "#e8e8ff"}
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
};

/** Suelo, silla y polvo flotando: lo mismo en todas las tomas. */
const Ambiente: React.FC<{ t: number; color?: string; centro?: V3; silla?: number }> = ({
  t,
  color = "#e4e0ff",
  centro = [0, 1, 0],
  silla = 1,
}) => (
  <>
    <Suelo color="#6a5aff" />
    {silla > 0.01 && <Silla op={silla} luz={0.6} />}
    <Particulas
      t={t}
      n={600}
      centro={centro}
      tam={[3.4, 2.4, 3.4]}
      size={0.01}
      op={0.4}
      color={color}
      vel={0.025}
    />
  </>
);

/* ------------------------------------------------------------------ intro */
/** Sentada en su silla: se recuesta, se duerme y se vuelve holograma. */
export const TomaIntro: React.FC<
  PropsToma & { marcas: { siesta: number; silla: number; dentro: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita(
    [0, 0, 0],
    6.2 - (t / d) * 2.0,
    0.6 - (t / d) * 0.35,
    1.3 - (t / d) * 0.3,
  );
  const mira: V3 = [0, 0.8, -0.2];
  const k = entre(t, marcas.siesta - 0.4, marcas.siesta + 1.4);
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  const si = entre(t, marcas.silla - 0.4, marcas.silla + 0.4);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.3}
      niebla={0.07}
      post={{ bokeh: 1.6, bloom: 0.9 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={1 - x} noche={k * 0.4} />
      <Atleta
        t={t}
        pose={poseDormir(k, respira(t))}
        piel={1 - x}
        holo={x * 0.65}
        organos={x}
        tc={t * 0.9}
      />
      <pointLight
        position={[0, 0.5, 0.2]}
        intensity={si * 0.8}
        distance={1.6}
        color={C_ACENTO}
      />
      <Ambiente t={t} centro={[0, 1.0, 0]} />
      <Haz
        p={[0, 3.4, -0.6]}
        r={[0.3, 0, 0]}
        largo={3.6}
        ancho={1.3}
        color="#aa9aff"
        int={0.04}
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Ojos cerrados: se apaga la luz, el corazón late más despacio y los músculos se relajan. */
export const TomaRelaja: React.FC<
  PropsToma & { marcas: { cerrar: number; despacio: number; musculos: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [1.6, 1.4, 2.8], mira: [0, 0.95, -0.25], fov: 36 },
    { t: d, pos: [2.2, 1.25, 3.4], mira: [0, 0.85, -0.25], fov: 36 },
  ]);
  const ce = entre(t, marcas.cerrar - 0.4, marcas.cerrar + 1.0);
  const de = entre(t, marcas.despacio - 0.6, marcas.despacio + 1.2);
  const mu = entre(t, marcas.musculos - 0.6, marcas.musculos + 0.8);
  const pose = poseDormir(1, respira(t));
  // el ritmo baja de 75 a 55 lpm: la fase del corazón es la integral del ritmo
  const tc = t * 1.25 - 0.33 * Math.max(0, t - marcas.despacio);
  const lpm = 75 - de * 20;
  const corazon = enTronco(pose, TRONCO.corazon);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.0}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 1.05 }}
    >
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces noche={0.3 + ce * 0.6} />
      <pointLight
        position={[corazon[0], corazon[1], corazon[2] + 0.3]}
        intensity={0.2 + latido(t, lpm) * 1.4}
        distance={1.0}
        color={C_CORAZON}
      />
      <Atleta
        t={t}
        pose={pose}
        holo={0.55}
        organos={1}
        tc={tc}
        musculos={0.1 + mu * 0.5}
        esfuerzo={0}
        colorMusculo={C_CALMA}
      />
      <Ambiente t={t} color="#d8dcff" />
    </LienzoCola>
  );
};

/** Al despertar se incorpora, se levanta y se estira: el cerebro se enciende, más alerta. */
export const TomaDespierta: React.FC<
  PropsToma & { marcas: { despertar: number; alerta: number; concentras: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.6 - (t / d) * 0.6, 0.7 - (t / d) * 0.4, 1.3);
  const mira: V3 = [0, 1.05, -0.1];
  const u = entre(t, marcas.despertar - 0.4, marcas.despertar + 2.4);
  const al = entre(t, marcas.alerta - 0.4, marcas.alerta + 0.6);
  const co = entre(t, marcas.concentras - 0.5, marcas.concentras + 0.6);
  const pose = poseDespertar(u);
  const cabeza = enTronco(pose, TRONCO.cerebro);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.2}
      niebla={0.07}
      post={{ bokeh: 1.6, bloom: 1.05 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces noche={0.8 * (1 - u)} calido={al * 0.5} />
      <Atleta
        t={t}
        pose={pose}
        holo={0.55}
        organos={1}
        tc={t * 1.2}
        luzCerebro={al}
        musculos={0.15 + co * 0.3}
        esfuerzo={0.2}
        colorMusculo={C_SANO}
      />
      <pointLight
        position={[cabeza[0], cabeza[1] + 0.1, cabeza[2] + 0.3]}
        intensity={al * 1.3}
        distance={1.4}
        color={C_ALERTA}
      />
      <Ambiente t={t} color="#fff4d8" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 semana */
/** Durmiendo, el cerebro ordena lo aprendido: anillos de luz que se van apilando alrededor de la cabeza. */
export const TomaOrdena: React.FC<
  PropsToma & { marcas: { cerebro: number; ordenar: number; aprendido: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [1.5, 1.9, 2.0], mira: [0, 1.2, -0.3], fov: 36 },
    { t: d, pos: [1.0, 1.75, 1.6], mira: [0, 1.2, -0.3], fov: 36 },
  ]);
  const ce = entre(t, marcas.cerebro - 0.5, marcas.cerebro + 0.6);
  const or = entre(t, marcas.ordenar - 0.6, marcas.aprendido + 0.6);
  const pose = poseDormir(1, respira(t));
  const cabeza = enTronco(pose, TRONCO.cerebro);
  const ondas = 0.5 + 0.5 * Math.sin(t * 1.4);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={0.9}
      niebla={0.08}
      fondo="#04040c"
      post={{ bokeh: 1.8, bloom: 1.1 }}
    >
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces noche={0.85} />
      <Atleta
        t={t}
        pose={pose}
        holo={0.5}
        organos={1}
        tc={t * 0.9}
        luzCerebro={ce * (0.5 + 0.5 * ondas)}
        nervios={ce * 0.4}
        velSenal={0.6}
        musculos={0.15}
        esfuerzo={0}
        colorMusculo={C_SUENO}
      />
      {[0, 1, 2].map((i) => {
        const o = entre(or, i / 3, (i + 1) / 3);
        return (
          <Anillo
            key={i}
            p={[cabeza[0], cabeza[1] + 0.12 + i * 0.05, cabeza[2]]}
            r={0.13 - i * 0.025}
            o={o}
            pulso={ondas}
            color={C_MEMORIA}
            rot={[Math.PI / 2 - 0.14, 0, 0]}
          />
        );
      })}
      <pointLight
        position={[cabeza[0], cabeza[1] + 0.1, cabeza[2] + 0.3]}
        intensity={ce * (0.5 + 0.6 * ondas)}
        distance={1.2}
        color={C_MEMORIA}
      />
      <Ambiente t={t} color="#e8d8ff" />
    </LienzoCola>
  );
};

/** De pie y despierta: recuerda mejor lo que estudió por la mañana (luz de mañana, cerebro dorado). */
export const TomaRecuerda: React.FC<
  PropsToma & { marcas: { recuerdas: number; estudiaste: number; manana: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [-1.4, 1.7, 3.6], mira: [0, 1.3, 0], fov: 36 },
    { t: d, pos: [-0.8, 1.6, 2.9], mira: [0, 1.4, 0], fov: 36 },
  ]);
  const re = entre(t, marcas.recuerdas - 0.4, marcas.recuerdas + 0.6);
  const ma = entre(t, marcas.manana - 0.8, marcas.manana + 0.6);
  const pose = poseEstirar(0.15 * Math.sin(t * 1.1) ** 2);
  const cabeza = enTronco(pose, TRONCO.cerebro);
  return (
    <LienzoCola
      foco={dist(c.pos, c.mira)}
      rango={1.0}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 1.05 }}
    >
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <Luces calido={0.3 + ma * 0.5} />
      <Atleta
        t={t}
        pose={pose}
        holo={0.6}
        organos={1}
        tc={t * 1.1}
        luzCerebro={0.3 + re * 0.7}
        musculos={0.2}
        esfuerzo={0.1}
        colorMusculo={C_SANO}
      />
      {[0, 1, 2].map((i) => (
        <Anillo
          key={i}
          p={[cabeza[0], cabeza[1] + 0.12 + i * 0.05, cabeza[2]]}
          r={0.13 - i * 0.025}
          o={re * (0.7 + 0.3 * Math.sin(t * 2 + i))}
          color={C_ALERTA}
          rot={[Math.PI / 2, 0, 0]}
        />
      ))}
      <pointLight
        position={[cabeza[0], cabeza[1] + 0.1, cabeza[2] + 0.35]}
        intensity={re * 1.2}
        distance={1.4}
        color={C_ALERTA}
      />
      <Ambiente t={t} color="#fff0d8" centro={[0, 1.2, 0]} />
      <Haz
        p={[1.2, 3.2, -0.4]}
        r={[0.3, 0, -0.35]}
        largo={3.6}
        ancho={1.2}
        color="#ffd08a"
        int={0.03 + ma * 0.03}
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** El truco son unos 20 minutos: el reloj de 20 tramos se llena alrededor de la silla. */
export const TomaClave: React.FC<
  PropsToma & { marcas: { truco: number; veinte: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, -0.2], 4.6 - (t / d) * 0.6, 0.6 + (t / d) * 0.5, 2.3);
  const mira: V3 = [0, 1.0, -0.2];
  const lleno = entre(t, marcas.truco - 0.3, marcas.veinte + 0.3);
  const ve = entre(t, marcas.veinte - 0.3, marcas.veinte + 0.5);
  const pose = poseDormir(1, respira(t));
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.4}
      niebla={0.06}
      post={{ bokeh: 1.4, bloom: 1.0 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces noche={0.6} />
      <Atleta
        t={t}
        pose={pose}
        holo={0.55}
        organos={1}
        tc={t * 0.9}
        luzCerebro={0.3}
        musculos={0.2}
        esfuerzo={0}
        colorMusculo={C_SUENO}
      />
      <Contador p={[0, 0.012, -0.2]} r={0.95} n={20} lleno={lleno} color={ve > 0.5 ? C_SANO : C_ACENTO} />
      <pointLight
        position={[0, 0.4, 0.6]}
        intensity={ve * 0.9}
        distance={2.0}
        color={C_SANO}
      />
      <Ambiente t={t} color="#dcdcff" />
    </LienzoCola>
  );
};

/** Si duerme más: penumbra, sueño profundo (el reloj se pasa en rojo) y se levanta aturdida. */
export const TomaProfundo: React.FC<
  PropsToma & { marcas: { duermes: number; profundo: number; aturdido: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, -0.2], 4.4 - (t / d) * 0.4, 1.0 + (t / d) * 0.3, 1.9);
  const mira: V3 = [0, 1.1, -0.2];
  const mas = entre(t, marcas.duermes - 0.3, marcas.profundo + 0.6);
  const pr = entre(t, marcas.profundo - 0.4, marcas.profundo + 0.8);
  const at = entre(t, marcas.aturdido - 0.8, marcas.aturdido + 1.6);
  // se levanta a medias, despacio y tambaleándose
  const u = at * 0.65;
  const pose0 = u > 0 ? poseLevantarse(Math.min(1, u)) : poseDormir(1, respira(t, 6));
  const pose: Pose = { ...pose0, tronco: pose0.tronco + at * 0.06 * Math.sin(t * 2.3) };
  const cabeza = enTronco(pose, TRONCO.cerebro);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.2}
      niebla={0.09 + pr * 0.04}
      fondo="#030308"
      post={{ bokeh: 1.8, bloom: 1.0 }}
    >
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={36} />
      <Luces noche={0.7 + pr * 0.3} />
      <Atleta
        t={t}
        pose={pose}
        holo={0.5 - pr * 0.1}
        organos={1}
        tc={t * 0.8}
        luzCerebro={0.2 * (1 - pr)}
        musculos={0.2}
        esfuerzo={0}
        colorMusculo={C_SUENO}
      />
      <Contador p={[0, 0.012, -0.2]} r={0.95} n={20} lleno={1} color={C_ACENTO} />
      <Contador p={[0, 0.012, -0.2]} r={1.15} n={20} lleno={mas} color={C_PROFUNDO} />
      <pointLight
        position={[cabeza[0], cabeza[1] + 0.1, cabeza[2] + 0.3]}
        intensity={pr * (0.4 + 0.4 * Math.sin(t * 0.9))}
        distance={1.2}
        color={C_SUENO}
      />
      <Particulas
        t={t}
        n={260}
        centro={[cabeza[0], cabeza[1], cabeza[2]]}
        tam={[0.6, 0.4, 0.6]}
        size={0.016}
        op={0.45 * at}
        color="#9aa0b8"
        vel={0.05}
      />
      <Ambiente t={t} color="#c8ccff" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** Un mes de siestas cortas: el anillo de 30 días se llena y la persona, de pie, está despierta y con energía. */
export const TomaNasa: React.FC<
  PropsToma & { marcas: { nasa: number; rendimiento: number; cifra: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.8 - (t / d) * 0.8, 0.5 + (t / d) * 0.6, 2.4);
  const mira: V3 = [0, 1.1, 0.0];
  const lleno = entre(t, 0.3, marcas.nasa + 0.6);
  const re = entre(t, marcas.rendimiento - 0.5, marcas.cifra + 0.4);
  const pose = poseEstirar(re * (0.75 + 0.25 * Math.sin(t * 1.6)));
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.5}
      niebla={0.06}
      post={{ bokeh: 1.4, bloom: 1.0 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces calido={re * 0.4} />
      <Atleta
        t={t}
        pose={pose}
        holo={0.55}
        organos={1}
        tc={t * 1.1}
        luzCerebro={0.3 + re * 0.7}
        musculos={0.25 + re * 0.3}
        esfuerzo={0.2}
        colorMusculo={C_SANO}
      />
      <Contador p={[0, 0.012, 0.0]} r={1.0} n={30} lleno={lleno} color={C_ACENTO} />
      <pointLight
        position={[0, 1.9, 0.6]}
        intensity={re * 1.0}
        distance={1.8}
        color={C_ALERTA}
      />
      <Ambiente t={t} silla={0} />
    </LienzoCola>
  );
};

/** Por la tarde, con energía: camina con brío bajo una luz cálida. */
export const TomaTarde: React.FC<
  PropsToma & { marcas: { tarde: number; energia: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.8 - (t / d) * 0.6, 0.9 - (t / d) * 0.5, 1.3);
  const mira: V3 = [0, 1.0, 0];
  const ta = entre(t, marcas.tarde - 0.6, marcas.tarde + 0.6);
  const en = entre(t, marcas.energia - 0.6, marcas.energia + 0.6);
  const pose = poseCaminar(t * 5.2, 0.9 + en * 0.2);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.3}
      niebla={0.07}
      post={{ bokeh: 1.5, bloom: 1.0 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces calido={0.4 + ta * 0.6} />
      <Atleta
        t={t}
        pose={pose}
        holo={0.55}
        organos={0.7}
        tc={t * 1.3}
        luzCerebro={0.4}
        musculos={0.3 + en * 0.35}
        esfuerzo={0.3}
        colorMusculo={C_SANO}
      />
      <pointLight
        position={[0, 1.4, 0.8]}
        intensity={en * 0.9}
        distance={2.0}
        color={C_ALERTA}
      />
      <Ambiente t={t} color="#fff0d8" silla={0} />
      <Haz
        p={[1.4, 3.2, -0.4]}
        r={[0.3, 0, -0.4]}
        largo={3.6}
        ancho={1.3}
        color="#ffc07a"
        int={0.03 + ta * 0.03}
      />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ final */
/** Dormida en la silla; al decir «alarma» suenan unos anillos junto a ella. */
export const TomaConsejos: React.FC<PropsToma & { marcas: { alarma: number } }> = ({
  t,
  d,
  marcas,
}) => {
  const pos = orbita([0, 0, -0.2], 5.0 - (t / d) * 0.4, -0.8 + (t / d) * 0.3, 1.5);
  const mira: V3 = [0, 1.15, -0.2];
  const al = entre(t, marcas.alarma - 0.3, marcas.alarma + 0.3);
  const pose = poseDormir(1, respira(t));
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.1}
      niebla={0.08}
      post={{ bokeh: 1.8, bloom: 0.95 }}
    >
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={36} />
      <Luces piel={0.3} noche={0.4} />
      <Atleta
        t={t}
        pose={pose}
        holo={0.55}
        piel={0.15}
        organos={0.6}
        tc={t * 0.9}
        musculos={0.2}
        esfuerzo={0}
        colorMusculo={C_SUENO}
      />
      <Alarma t={t} p={[0.42, 0.75, -0.1]} o={al} />
      <pointLight
        position={[0.42, 0.75, 0.1]}
        intensity={al * (0.6 + 0.4 * Math.sin(t * 9))}
        distance={1.2}
        color={C_ALERTA}
      />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Cierre: despierta, se levanta y se estira mientras la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma & { marcas: { siesta: number } }> = ({
  t,
  d,
  marcas,
}) => {
  const pos = orbita(
    [0, 0, -0.2],
    4.8 + (t / d) * 1.2,
    0.75 - (t / d) * 0.25,
    1.4 + (t / d) * 0.3,
  );
  const mira: V3 = [0, 1.15, -0.2];
  const u = entre(t, 0.5, marcas.siesta + 0.6);
  const pose = poseDespertar(u);
  const si = entre(t, marcas.siesta - 0.4, marcas.siesta + 0.4);
  return (
    <LienzoCola
      foco={dist(pos, mira)}
      rango={1.5}
      niebla={0.06}
      post={{ bokeh: 1.4, bloom: 0.9 }}
    >
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={0.5} noche={0.5 * (1 - u)} calido={u * 0.4} />
      <Atleta
        t={t}
        pose={pose}
        holo={0.5}
        piel={0.5}
        musculos={0.25}
        esfuerzo={0.15}
        organos={0.6}
        luzCerebro={u * 0.6}
        colorMusculo={C_SANO}
      />
      <pointLight
        position={[0, 2.2, 0.6]}
        intensity={si * 1.0}
        distance={2.5}
        color={C_ACENTO}
      />
      <Ambiente t={t} centro={[0, 1.2, 0]} />
      <Haz
        p={[0, 3.4, -0.6]}
        r={[0.3, 0, 0]}
        largo={3.6}
        ancho={1.3}
        color="#aa9aff"
        int={0.04}
      />
    </LienzoCola>
  );
};
