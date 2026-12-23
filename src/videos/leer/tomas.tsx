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
import { TRONCO } from "../sentadillas/persona";
import { Movil, Silla } from "../sentado/objetos";
import { enTronco } from "../sentado/pose";
import {
  Anillo,
  C_ACENTO,
  C_CALMA,
  C_CEREBRO,
  C_EMPATIA,
  C_LETRAS,
  C_LUGAR,
  C_MEMORIA,
  C_MOVIL,
  Hilo,
  Letras,
  Libro,
  LibroCerrado,
} from "./objetos";
import { libro, poseLeer, respira } from "./pose";

/**
 * Tomas del vídeo "¿Qué le pasa a tu cerebro si lees 20 minutos al día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 * Un solo personaje (el Atleta de las sentadillas), su silla y su libro: nada más.
 */
export type PropsToma = { t: number; d: number };

const dist = (a: V3, b: V3) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Una hoja pasa cada `cada` segundos (0..1 mientras pasa). */
const hoja = (t: number, cada = 5, desfase = 0) => {
  const f = (((t + desfase) % cada) + cada) % cada;
  return Math.min(1, Math.max(0, (f - (cada - 0.9)) / 0.9));
};

/** Luz de lectura: `lampara` foco cálido sobre el libro; `calma` tono azul. */
const Luces: React.FC<{ piel?: number; lampara?: number; calma?: number }> = ({
  piel = 0,
  lampara = 0.6,
  calma = 0,
}) => (
  <>
    <ambientLight intensity={0.1 + piel * 0.08} color="#3a5a6a" />
    <directionalLight position={[-2, 3, -3]} intensity={1.4} color={calma > 0.5 ? "#5a9aff" : "#6a8aff"} />
    <directionalLight position={[2.5, 2, -2]} intensity={1.0} color={C_ACENTO} />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.6 + piel * 1.0} color="#e8fff8" />
    <spotLight position={[0.5, 2.6, 1.2]} angle={0.5} penumbra={0.8} intensity={piel * 3.0 + lampara * 2.0} distance={6} color="#ffe8c8" />
  </>
);

/** Suelo, silla y polvo flotando: lo mismo en todas las tomas. */
const Ambiente: React.FC<{ t: number; color?: string; centro?: V3 }> = ({
  t,
  color = "#e0fff8",
  centro = [0, 1, 0],
}) => (
  <>
    <Suelo color="#2ab8a0" />
    <Silla luz={0.6} />
    <Particulas t={t} n={600} centro={centro} tam={[3.4, 2.4, 3.4]} size={0.01} op={0.4} color={color} vel={0.025} />
  </>
);

/** Lector sentado con su libro (todas las tomas lo usan). */
const Lector: React.FC<{
  t: number;
  inclina?: number;
  pasa?: number;
  luzLibro?: number;
  piel?: number;
  holo?: number;
  organos?: number;
  luzCerebro?: number;
  tc?: number;
  nervios?: number;
  musculos?: number;
  colorMusculo?: string;
}> = ({ t, inclina = 0, pasa, luzLibro = 1, piel = 0, holo = 0.55, organos = 1, luzCerebro = 0, tc, nervios = 0, musculos = 0.15, colorMusculo = C_CALMA }) => {
  const pose = poseLeer(respira(t), inclina);
  const lb = libro(pose);
  return (
    <>
      <Atleta t={t} pose={pose} piel={piel} holo={holo} organos={organos} tc={tc ?? t * 1.1} luzCerebro={luzCerebro} nervios={nervios} velSenal={0.8} musculos={musculos} esfuerzo={0} colorMusculo={colorMusculo} />
      <Libro p={lb.pos} r={lb.rot} pasa={pasa ?? hoja(t)} luz={luzLibro} />
      <pointLight position={suma(lb.pos, [0, 0.15, -0.1])} intensity={0.3 + luzLibro * 0.4} distance={0.8} color="#fff0d0" />
    </>
  );
};

const POSE = poseLeer();
const CABEZA = enTronco(POSE, TRONCO.cerebro);
const OJOS = enTronco(POSE, [0, TRONCO.cabeza[1], 0.08]);
const CORAZON = enTronco(POSE, TRONCO.corazon);
const LIBRO = libro(POSE).pos;
const MIRA: V3 = [0, 0.95, 0.05];

/* ------------------------------------------------------------------ intro */
/** Sentada leyendo; se vuelve holograma al decir «dentro». */
export const TomaIntro: React.FC<
  PropsToma & { marcas: { cerebro: number; libro: number; dentro: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 6.0 - (t / d) * 1.6, 0.7 - (t / d) * 0.35, 1.35 - (t / d) * 0.25);
  const mira: V3 = [0, 0.85, 0.0];
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  const li = entre(t, marcas.libro - 0.4, marcas.libro + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.3} niebla={0.07} post={{ bokeh: 1.6, bloom: 0.9 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={1 - x} lampara={0.4 + li * 0.6} />
      <Lector t={t} piel={1 - x} holo={x * 0.65} organos={x} luzLibro={0.4 + li * 0.6} />
      <Ambiente t={t} />
      <Haz p={[0, 3.4, -0.4]} r={[0.3, 0, 0]} largo={3.6} ancho={1.3} color="#8affe8" int={0.04} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Las letras suben del libro al cerebro: sonidos, palabras, imágenes (tres anillos de color). */
export const TomaLetras: React.FC<
  PropsToma & { marcas: { leer: number; letras: number; sonidos: number; palabras: number; imagenes: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [2.6, 1.65, 3.4], mira: [0, 1.0, 0.1], fov: 36 },
    { t: d, pos: [2.0, 1.55, 2.9], mira: [0, 1.05, 0.05], fov: 36 },
  ]);
  const le = entre(t, marcas.letras - 0.5, marcas.letras + 0.5);
  const so = entre(t, marcas.sonidos - 0.4, marcas.sonidos + 0.4);
  const pa = entre(t, marcas.palabras - 0.4, marcas.palabras + 0.4);
  const im = entre(t, marcas.imagenes - 0.4, marcas.imagenes + 0.4);
  const cols = [C_CALMA, C_CEREBRO, C_EMPATIA];
  const ks = [so, pa, im];
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.08} fondo="#03080a" post={{ bokeh: 1.8, bloom: 1.1 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Lector t={t} luzCerebro={0.2 + le * 0.5 + im * 0.3} />
      <Letras t={t} de={LIBRO} a={CABEZA} o={le} />
      {ks.map((k, i) => (
        <Anillo key={i} p={[CABEZA[0], CABEZA[1] + 0.1 + i * 0.045, CABEZA[2]]} r={0.13 - i * 0.022} o={k} pulso={0.5 + 0.5 * Math.sin(t * 3 + i)} color={cols[i]} rot={[Math.PI / 2, 0, 0]} />
      ))}
      <pointLight position={[CABEZA[0], CABEZA[1] + 0.1, CABEZA[2] + 0.3]} intensity={le * 1.0} distance={1.2} color={C_CEREBRO} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** El móvil, a un lado (boca abajo en el suelo; sus avisos se apagan) y la mente se calma (azul). */
export const TomaCalma: React.FC<
  PropsToma & { marcas: { movil: number; calma: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.4 - (t / d) * 0.4, -0.9 + (t / d) * 0.3, 1.4);
  const mira: V3 = [-0.2, 0.75, 0.1];
  const mo = entre(t, marcas.movil - 0.5, marcas.movil + 0.5);
  const ca = entre(t, marcas.calma - 0.6, marcas.calma + 0.8);
  const avisos = (1 - ca) * mo;
  const MV: V3 = [-0.75, 0.012, 0.35];
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.2} niebla={0.07} post={{ bokeh: 1.6, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={36} />
      <Luces calma={ca} />
      <Lector t={t} luzCerebro={0.2} musculos={0.15 + ca * 0.35} colorMusculo={C_CALMA} tc={t * 1.0} />
      <Movil p={MV} r={[Math.PI / 2, 0, 0.4]} t={t} />
      {[0, 1, 2].map((i) => {
        const f = (t * 1.2 + i / 3) % 1;
        return <Anillo key={i} p={[MV[0], 0.02, MV[2]]} r={0.06 + f * 0.22} o={avisos * (1 - f)} color={C_MOVIL} rot={[Math.PI / 2, 0, 0]} />;
      })}
      {[0, 1, 2].map((i) => {
        const f = (t * 0.3 + i / 3) % 1;
        return <Anillo key={`c${i}`} p={CABEZA} r={0.16 + f * 0.3} o={ca * (1 - f) * 0.7} color={C_CALMA} rot={[Math.PI / 2, 0, 0]} />;
      })}
      <pointLight position={[CABEZA[0], CABEZA[1] + 0.1, CABEZA[2] + 0.4]} intensity={ca * 0.9} distance={1.6} color={C_CALMA} />
      <Ambiente t={t} color="#d8f0ff" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 semana */
/** Seguir la historia: un haz del libro a los ojos; se encienden atención y memoria. */
export const TomaAtencion: React.FC<
  PropsToma & { marcas: { historia: number; atencion: number; memoria: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [-2.5, 1.75, 3.3], mira: [0, 1.0, 0.15], fov: 36 },
    { t: d, pos: [-1.9, 1.65, 2.9], mira: [0, 1.05, 0.1], fov: 36 },
  ]);
  const hi = entre(t, marcas.historia - 0.5, marcas.historia + 0.5);
  const at = entre(t, marcas.atencion - 0.4, marcas.atencion + 0.4);
  const me = entre(t, marcas.memoria - 0.4, marcas.memoria + 0.4);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.08} post={{ bokeh: 1.8, bloom: 1.05 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Lector t={t} inclina={hi * 0.6} pasa={hoja(t, 3.2, 1)} luzCerebro={0.2 + at * 0.4 + me * 0.4} />
      <Hilo a={LIBRO} b={OJOS} o={hi} color={C_LETRAS} />
      <Anillo p={[CABEZA[0], CABEZA[1] + 0.1, CABEZA[2]]} r={0.13} o={at} pulso={0.5 + 0.5 * Math.sin(t * 3)} color={C_CEREBRO} rot={[Math.PI / 2, 0, 0]} />
      <Anillo p={[CABEZA[0], CABEZA[1] + 0.15, CABEZA[2]]} r={0.1} o={me} pulso={0.5 + 0.5 * Math.sin(t * 3 + 1)} color={C_MEMORIA} rot={[Math.PI / 2, 0, 0]} />
      <pointLight position={[CABEZA[0], CABEZA[1] + 0.1, CABEZA[2] + 0.3]} intensity={at * 0.6 + me * 0.6} distance={1.2} color={me > 0.5 ? C_MEMORIA : C_CEREBRO} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Recuerda personajes, lugares y lo que pasó antes: tres luces que giran alrededor de la cabeza. */
export const TomaRecuerda: React.FC<
  PropsToma & { marcas: { personajes: number; lugares: number; antes: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 3.6 - (t / d) * 0.4, 0.4 + (t / d) * 0.5, 1.9);
  const mira: V3 = [0, 1.15, 0.0];
  const ks = [
    entre(t, marcas.personajes - 0.4, marcas.personajes + 0.4),
    entre(t, marcas.lugares - 0.4, marcas.lugares + 0.4),
    entre(t, marcas.antes - 0.4, marcas.antes + 0.4),
  ];
  const cols = [C_EMPATIA, C_LUGAR, C_CEREBRO];
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.0} niebla={0.07} post={{ bokeh: 1.6, bloom: 1.1 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Lector t={t} luzCerebro={0.3 + (ks[0] + ks[1] + ks[2]) * 0.23} />
      {ks.map((k, i) => {
        const a = t * 0.9 + (i * Math.PI * 2) / 3;
        const p: V3 = [CABEZA[0] + Math.sin(a) * 0.32, CABEZA[1] + 0.12 + Math.sin(t * 1.3 + i) * 0.04, CABEZA[2] + Math.cos(a) * 0.32];
        return (
          <group key={i}>
            <mesh position={p} scale={0.03 * k} visible={k > 0.01}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshStandardMaterial color={cols[i]} emissive={cols[i]} emissiveIntensity={2.4} toneMapped={false} />
            </mesh>
            <Hilo a={p} b={CABEZA} o={k * 0.6} color={cols[i]} />
            <pointLight position={p} intensity={k * 0.35} distance={0.6} color={cols[i]} />
          </group>
        );
      })}
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** Palabras nuevas sin darse cuenta: el anillo de vocabulario se va llenando alrededor de la silla. */
export const TomaPalabras: React.FC<
  PropsToma & { marcas: { palabras: number; nuevas: number; cuenta: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.6 - (t / d) * 0.5, 2.3 + (t / d) * 0.4, 2.0);
  const mira: V3 = [0, 0.85, 0.0];
  const pa = entre(t, marcas.palabras - 0.5, marcas.cuenta + 0.6);
  const nu = entre(t, marcas.nuevas - 0.4, marcas.nuevas + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.4} niebla={0.06} post={{ bokeh: 1.4, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Lector t={t} pasa={hoja(t, 2.6)} luzCerebro={0.3 + nu * 0.6} />
      <Letras t={t} de={LIBRO} a={CABEZA} o={0.6 + nu * 0.4} n={30} vel={0.6} />
      <Contador p={[0, 0.012, 0.0]} r={1.0} n={40} lleno={pa} color={C_ACENTO} />
      <pointLight position={[0, 0.5, 0.6]} intensity={nu * 0.8} distance={2.0} color={C_ACENTO} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Ponerse en el lugar de otros: un hilo rosa une el corazón y el cerebro. */
export const TomaLugar: React.FC<
  PropsToma & { marcas: { practicas: number; lugar: number; personas: number } }
> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [3.0, 1.45, 2.6], mira: [0, 0.95, 0.0], fov: 36 },
    { t: d, pos: [3.4, 1.35, 1.5], mira: [0, 0.95, 0.0], fov: 36 },
  ]);
  const lu = entre(t, marcas.lugar - 0.5, marcas.lugar + 0.5);
  const pe = entre(t, marcas.personas - 0.4, marcas.personas + 0.6);
  const lat = Math.max(0, Math.sin(t * 1.15 * Math.PI * 2)) ** 6;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.0} niebla={0.07} post={{ bokeh: 1.7, bloom: 1.1 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Lector t={t} luzCerebro={0.3 + lu * 0.5} musculos={0.15} />
      <Hilo a={CORAZON} b={CABEZA} o={lu} color={C_EMPATIA} />
      <pointLight position={[CORAZON[0], CORAZON[1], CORAZON[2] + 0.3]} intensity={lu * (0.4 + lat * 1.0)} distance={1.0} color={C_EMPATIA} />
      {[0, 1, 2].map((i) => {
        const f = (t * 0.45 + i / 3) % 1;
        return <Anillo key={i} p={CORAZON} r={0.08 + f * 0.3} o={pe * (1 - f) * 0.8} color={C_EMPATIA} rot={[0, 0, 0]} />;
      })}
      <Ambiente t={t} color="#ffe0ee" />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** Un estudio de 12 años: el anillo de 12 años se llena alrededor; al final, «2 años más». */
export const TomaEstudio: React.FC<
  PropsToma & { marcas: { estudio: number; doce: number; libros: number; anos: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.6 - (t / d) * 0.8, -0.6 + (t / d) * 0.9, 2.2);
  const mira: V3 = [0, 0.8, 0.0];
  const doce = entre(t, marcas.estudio - 0.3, marcas.doce + 0.5);
  const li = entre(t, marcas.libros - 0.4, marcas.libros + 0.4);
  const an = entre(t, marcas.anos - 0.6, marcas.anos + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.5} niebla={0.06} post={{ bokeh: 1.4, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces lampara={0.6 + li * 0.4} />
      <Lector t={t} luzCerebro={0.3 + an * 0.6} luzLibro={0.6 + li * 0.6} />
      <Contador p={[0, 0.012, 0.0]} r={1.0} n={12} lleno={doce} color={C_ACENTO} />
      <Contador p={[0, 0.012, 0.0]} r={1.18} n={12} lleno={an * (2 / 12)} color={C_CEREBRO} />
      <pointLight position={[0, 1.9, 0.6]} intensity={an * 1.0} distance={2.0} color={C_CEREBRO} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** 10 horas de lectura en un mes: 10 marcas se llenan y aparecen uno o dos libros terminados. */
export const TomaHoras: React.FC<
  PropsToma & { marcas: { mes: number; diez: number; libros: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.4 - (t / d) * 0.4, 0.9 + (t / d) * 0.4, 1.7);
  const mira: V3 = [0.1, 0.75, 0.0];
  const ll = entre(t, marcas.mes - 0.3, marcas.diez + 0.5);
  const l1 = entre(t, marcas.libros - 0.8, marcas.libros - 0.2);
  const l2 = entre(t, marcas.libros - 0.2, marcas.libros + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.4} niebla={0.06} post={{ bokeh: 1.4, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Lector t={t} pasa={hoja(t, 3)} luzCerebro={0.5} />
      <Contador p={[0, 0.012, 0.0]} r={1.0} n={10} lleno={ll} color={C_ACENTO} />
      <LibroCerrado p={[0.55, 0.035, 0.35]} r={[0, 0.3, 0]} color={C_ACENTO} o={l1} />
      <LibroCerrado p={[0.55, 0.085, 0.35]} r={[0, -0.2, 0]} color={C_EMPATIA} o={l2} />
      <pointLight position={[0.55, 0.4, 0.5]} intensity={(l1 + l2) * 0.4} distance={1.2} color="#fff0d0" />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ final */
/** Busca un sitio tranquilo y deja el móvil lejos: el móvil se aleja por el suelo y se apaga. */
export const TomaConsejos: React.FC<
  PropsToma & { marcas: { tranquilo: number; movil: number; lejos: number } }
> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.8 - (t / d) * 0.4, -0.5 + (t / d) * 0.3, 1.6);
  const mira: V3 = [-0.4, 0.75, 0.0];
  const tr = entre(t, marcas.tranquilo - 0.5, marcas.tranquilo + 0.6);
  const le = entre(t, marcas.movil - 0.2, marcas.lejos + 0.6);
  const MV: V3 = [-0.6 - le * 1.4, 0.012, 0.45 + le * 0.3];
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.3} niebla={0.07} post={{ bokeh: 1.6, bloom: 0.95 }}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={36} />
      <Luces piel={0.3} calma={tr} />
      <Lector t={t} piel={0.15} luzCerebro={0.3} musculos={0.15 + tr * 0.25} colorMusculo={C_CALMA} />
      {le < 0.98 && <Movil p={MV} r={[-Math.PI / 2, 0, 0.4 + le]} t={t} />}
      <Anillo p={[MV[0], 0.02, MV[2]]} r={0.14} o={(1 - le) * 0.8} color={C_MOVIL} rot={[Math.PI / 2, 0, 0]} />
      <Ambiente t={t} />
    </LienzoCola>
  );
};

/** Cierre: sigue leyendo; al decir «libro», el libro brilla mientras la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma & { marcas: { guste: number; libro: number } }> = ({
  t,
  d,
  marcas,
}) => {
  const pos = orbita([0, 0, 0], 4.6 + (t / d) * 1.4, 0.75 - (t / d) * 0.3, 1.4 + (t / d) * 0.3);
  const mira: V3 = [0, 0.9, 0.0];
  const gu = entre(t, marcas.guste - 0.4, marcas.guste + 0.4);
  const li = entre(t, marcas.libro - 0.4, marcas.libro + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.5} niebla={0.06} post={{ bokeh: 1.4, bloom: 0.9 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={0.5} lampara={0.6 + li * 0.4} />
      <Lector t={t} piel={0.5} holo={0.5} organos={0.6} luzCerebro={0.3 + gu * 0.5} luzLibro={0.6 + li * 0.8} pasa={hoja(t, 4)} />
      <pointLight position={[LIBRO[0], LIBRO[1] + 0.3, LIBRO[2] + 0.2]} intensity={li * 1.2} distance={1.5} color={C_ACENTO} />
      <Ambiente t={t} centro={[0, 1.2, 0]} />
      <Haz p={[0, 3.4, -0.4]} r={[0.3, 0, 0]} largo={3.6} ancho={1.3} color="#8affe8" int={0.04} />
    </LienzoCola>
  );
};

void MIRA;
