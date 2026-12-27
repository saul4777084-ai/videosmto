import React from "react";
import { Cam, entre, Haz, mano, orbita, Particulas, ruta, suma, V3 } from "../ayuno/escena";
import { LienzoCola, Suelo } from "../cola/objetos";
import { Atleta } from "../sentadillas/objetos";
import { Silla } from "../sentado/objetos";
import {
  Anillo,
  Aviso,
  C_ACENTO,
  C_HABITO,
  C_LAGRIMA,
  C_LEJOS,
  C_PANTALLA,
  C_RELAJA,
  C_TENSO,
  Contador,
  Hilo,
  Lagrimas,
  Mirada,
  Musculo,
  Ojo,
  Puesto,
  Ventana,
} from "./objetos";
import { cerebro, LEJOS, mirada, ojoD, ojoI, ojos, pantalla, parpadeo, poseTeclear } from "./pose";

/**
 * Tomas del vídeo "¿Qué le pasa a tus ojos si sigues la regla 20-20-20 durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 * Un solo personaje (el Atleta de las sentadillas) ante su pantalla, y el ojo en primer plano.
 */
export type PropsToma = { t: number; d: number };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mezclaColor = (a: string, b: string, k: number) => (k < 0.5 ? a : b);

/** Luces: `piel` más luz frontal cuando se ve la piel; `calido` atardecer. */
const Luces: React.FC<{ piel?: number; calido?: number }> = ({ piel = 0, calido = 0 }) => (
  <>
    <ambientLight intensity={0.1 + piel * 0.08} color="#3a4a5a" />
    <directionalLight position={[-2, 3, -3]} intensity={1.4} color="#5a8aff" />
    <directionalLight position={[2.5, 2, -2]} intensity={1.0 + calido * 0.5} color={calido > 0.4 ? "#ffb07a" : C_ACENTO} />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.5 + piel * 1.0} color="#fff4e8" />
    <spotLight position={[0.4, 2.8, 1.0]} angle={0.5} penumbra={0.8} intensity={piel * 3.0 + 0.8} distance={6} color="#e8f0ff" />
  </>
);

/** Suelo, silla, mesa con pantalla, ventana lejana y polvo flotando. */
const Ambiente: React.FC<{ t: number; lejos?: number; ventana?: number; color?: string; centro?: V3; luzPantalla?: number }> = ({
  t,
  lejos = 0,
  ventana = 0.25,
  color = "#e0f0ff",
  centro = [0, 1, 0.3],
  luzPantalla = 1,
}) => (
  <>
    <Suelo color="#3a8ac8" />
    <Silla luz={0.6} />
    <Puesto t={t} lejos={lejos} luz={luzPantalla} />
    <Ventana p={LEJOS} o={ventana} t={t} />
    <Particulas t={t} n={600} centro={centro} tam={[3.4, 2.4, 3.4]} size={0.01} op={0.4} color={color} vel={0.025} />
  </>
);

/**
 * La persona tecleando; con `lejos` 0..1 se echa atrás y mira la ventana. Los ojos brillan del
 * color de su estado (rojo cansados, verde descansados) y un rayo sale hacia donde miran.
 */
const Persona: React.FC<{
  t: number;
  lejos: number;
  piel?: number;
  holo?: number;
  organos?: number;
  cansancio?: number;
  luzOjos?: number;
  rayoCerca?: number;
  rayoLejos?: number;
  pantallaLejos?: number;
}> = ({ t, lejos, piel = 0, holo = 0.55, organos = 0.5, cansancio = 0.5, luzOjos = 1, rayoCerca = 0, rayoLejos = 1, pantallaLejos = 0 }) => {
  const pose = poseTeclear(t, lejos);
  const ojo = ojos(pose);
  const col = cansancio > 0.5 ? C_TENSO : C_RELAJA;
  const P = pantalla(pantallaLejos);
  return (
    <>
      <Atleta t={t} pose={pose} piel={piel} holo={holo} organos={organos} tc={t * 1.1} luzCerebro={0.2} nervios={0} velSenal={0.8} musculos={0.1} esfuerzo={0} colorMusculo={C_ACENTO} />
      {[ojoI(pose), ojoD(pose)].map((p, i) => (
        <mesh key={i} position={p} scale={0.011 * (0.5 + luzOjos * 0.5)} visible={luzOjos > 0.01}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.5 + luzOjos * 1.5} toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={suma(ojo, [0, 0.02, 0.1])} intensity={luzOjos * 0.4} distance={0.5} color={col} />
      <Mirada a={ojo} b={[P[0], P[1], P[2] - 0.01]} o={(1 - lejos) * rayoCerca} color={mezclaColor(C_PANTALLA, C_TENSO, cansancio)} t={t} />
      <Mirada a={ojo} b={LEJOS} o={lejos * rayoLejos} color={C_LEJOS} t={t} />
    </>
  );
};

const POSE = poseTeclear(0, 0);
const OJOS = ojos(POSE);
const CABEZA = cerebro(POSE);
void CABEZA;

/** Plano del ojo en primer plano: el ojo (diámetro 1) en el origen y la pantalla delante. */
const PrimerPlano: React.FC<{
  t: number;
  d: number;
  cierre: number;
  sequedad: number;
  tension?: number;
  musculo?: number;
  lagrimas?: number;
  fondo?: string;
  luz?: string;
  giro?: number;
  children?: React.ReactNode;
}> = ({ t, d, cierre, sequedad, tension = 0, musculo = 0, lagrimas = 0, fondo = "#02060a", luz = C_PANTALLA, giro = 0, children }) => {
  const c = ruta(t, [
    { t: 0, pos: [0.5, 0.25, 4.3], mira: [0, 0, 0.2], fov: 36 },
    { t: d, pos: [0.25, 0.12, 3.8], mira: [0, 0, 0.2], fov: 36 },
  ]);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.6} niebla={0.05} fondo={fondo} post={{ bokeh: 1.4, bloom: 1.1 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.15} color="#3a4a5a" />
      <directionalLight position={[1.5, 1.5, 3]} intensity={1.2} color="#fff4e8" />
      <directionalLight position={[-2, 1, -1]} intensity={0.8} color={C_ACENTO} />
      <pointLight position={[0, 0.2, 2]} intensity={1.0} distance={4} color={luz} />
      <Ojo t={t} p={[0, 0, 0]} s={1} r={[0, giro, 0]} cierre={cierre} sequedad={sequedad} reflejo={1} />
      <group rotation={[0, giro, 0]}>
        <Musculo t={t} tension={tension} o={musculo} />
        <Lagrimas t={t} o={lagrimas} />
      </group>
      <Particulas t={t} n={400} centro={[0, 0, 0]} tam={[3, 4, 2]} size={0.012} op={0.35} color="#cfe8ff" vel={0.03} />
      {children}
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ intro */
/** Tecleando ante la pantalla: aparecen los 20 minutos, la ventana a 6 metros y los 20 segundos. */
export const TomaIntro: React.FC<PropsToma & { marcas: { regla: number; minutos: number; metros: number; segundos: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.4 - (t / d) * 1.5, 1.0 - (t / d) * 0.25, 1.6 - (t / d) * 0.2);
  const mira: V3 = [0, 1.0, 0.3];
  const x = entre(t, marcas.minutos - 0.8, marcas.minutos + 0.6);
  const re = entre(t, marcas.regla - 0.4, marcas.regla + 0.4);
  const mi = entre(t, marcas.minutos - 0.4, marcas.metros - 0.2);
  const me = entre(t, marcas.metros - 0.5, marcas.metros + 0.3);
  const se = entre(t, marcas.segundos - 0.4, marcas.segundos + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.3} niebla={0.05} post={{ bokeh: 1.5, bloom: 0.9 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={1 - x} />
      <Persona t={t} lejos={me} piel={1 - x} holo={x * 0.65} organos={x * 0.5} cansancio={1 - se} luzOjos={x} rayoCerca={x} />
      <Contador p={[0, 0.012, 0.2]} r={0.95} n={20} lleno={mi} color={C_ACENTO} />
      <Anillo p={suma(OJOS, [0, 0, 0.02])} r={0.07} o={re * (1 - me) * 0.8} pulso={0.5 + 0.5 * Math.sin(t * 3)} color={C_ACENTO} rot={[0, 0, 0]} />
      <Ambiente t={t} ventana={0.2 + me * 0.8} />
      <Haz p={[0, 3.4, -0.4]} r={[0.3, 0, 0]} largo={3.6} ancho={1.3} color="#cfe8ff" int={0.04} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Ante la pantalla parpadeas la mitad: los parpadeos se espacian y el ojo empieza a secarse. */
export const TomaParpadeo: React.FC<PropsToma & { marcas: { pantalla: number; parpadeas: number; mitad: number } }> = ({ t, d, marcas }) => {
  const mi = entre(t, marcas.mitad - 0.3, marcas.mitad + 0.5);
  const cierre = t < marcas.mitad ? parpadeo(t, 1.3, 0.6) : parpadeo(t - marcas.mitad, 3.4, 2.2);
  const seco = entre(t, marcas.mitad, d) * 0.55;
  return <PrimerPlano t={t} d={d} cierre={cierre} sequedad={seco} musculo={mi * 0.25} tension={0.5} />;
};

/** El músculo que enfoca de cerca no descansa: anillo rojo apretado y temblando. */
export const TomaEnfoque: React.FC<PropsToma & { marcas: { musculo: number; cerca: number; descansa: number } }> = ({ t, d, marcas }) => {
  const mu = entre(t, marcas.musculo - 0.4, marcas.musculo + 0.4);
  const ce = entre(t, marcas.cerca - 0.4, marcas.cerca + 0.5);
  const de = entre(t, marcas.descansa - 0.4, marcas.descansa + 0.5);
  return (
    <PrimerPlano t={t} d={d} cierre={parpadeo(t, 3.4, 1.0)} sequedad={0.55 + de * 0.15} musculo={mu} tension={0.4 + ce * 0.4 + de * 0.2} luz={C_TENSO} fondo="#0a0303" giro={-0.15}>
      <pointLight position={[0, 0, 1.2]} intensity={de * 0.8} distance={2.5} color={C_TENSO} />
    </PrimerPlano>
  );
};

/* ------------------------------------------------------------------ 1 semana */
/** Mirar lejos: se echa atrás, el rayo cruza hasta la ventana y los ojos pasan de rojo a verde. */
export const TomaRelaja: React.FC<PropsToma & { marcas: { lejos: number; relaja: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [-0.6, 1.95, -2.4], mira: [0.0, 1.0, 1.5], fov: 40 },
    { t: d, pos: [-0.4, 1.85, -2.1], mira: [0.0, 1.05, 1.6], fov: 40 },
  ]);
  const le = entre(t, marcas.lejos - 0.5, marcas.lejos + 0.3);
  const re = entre(t, marcas.relaja - 0.5, marcas.relaja + 0.5);
  return (
    <LienzoCola foco={2.0} rango={2.5} niebla={0.035} post={{ bokeh: 0.8, bloom: 1.05 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Persona t={t} lejos={le} cansancio={1 - re} rayoCerca={1} />
      <Ambiente t={t} ventana={0.25 + le * 0.75} centro={[0, 1.2, 1.5]} />
    </LienzoCola>
  );
};

/** Vuelves a parpadear: el ojo se cubre de lágrima y se le va el rojo. */
export const TomaLagrima: React.FC<PropsToma & { marcas: { parpadear: number; secan: number } }> = ({ t, d, marcas }) => {
  const pa = entre(t, marcas.parpadear - 0.3, marcas.parpadear + 0.4);
  const se = entre(t, marcas.parpadear, marcas.secan + 0.8);
  const cierre = t < marcas.parpadear - 0.2 ? parpadeo(t, 3.4, 2.5) : parpadeo(t - marcas.parpadear + 0.2, 1.3);
  return (
    <PrimerPlano t={t} d={d} cierre={cierre} sequedad={0.65 * (1 - se)} musculo={0.6} tension={0.1} lagrimas={pa} luz={C_LAGRIMA} giro={0.15}>
      <pointLight position={[0, 0, 1.2]} intensity={se * 0.8} distance={2.5} color={C_RELAJA} />
    </PrimerPlano>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** El estudio: 14 marcas (2 semanas) se llenan en el suelo; cansancio y sequedad bajan (rojo → verde). */
export const TomaEstudio: React.FC<PropsToma & { marcas: { estudio: number; tras: number; cansancio: number; sequedad: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.6 - (t / d) * 0.6, 1.25 - (t / d) * 0.35, 2.0);
  const mira: V3 = [0, 0.95, -0.1];
  const ll = entre(t, marcas.estudio - 0.3, marcas.tras + 1.0);
  const ca = entre(t, marcas.cansancio - 0.4, marcas.sequedad + 0.4);
  const lejos = mirada(t, 4.5, 1.8, 1.5);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.5} niebla={0.05} post={{ bokeh: 1.4, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Persona t={t} lejos={lejos} cansancio={1 - ca} rayoCerca={1} />
      <Contador p={[0, 0.012, 0.2]} r={1.0} n={14} lleno={ll} color={C_ACENTO} />
      <Ambiente t={t} ventana={0.3 + lejos * 0.6} />
    </LienzoCola>
  );
};

/** Al final del día, la vista descansada: luz de atardecer en la ventana y ojos verdes en calma. */
export const TomaDescanso: React.FC<PropsToma & { marcas: { final: number; descansada: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [2.5, 1.8, 2.5], mira: [0, 1.0, -0.3], fov: 36 },
    { t: d, pos: [2.15, 1.7, 2.15], mira: [0, 1.05, -0.3], fov: 36 },
  ]);
  const fi = entre(t, marcas.final - 0.5, marcas.final + 0.6);
  const de = entre(t, marcas.descansada - 0.6, marcas.descansada + 0.6);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.06} fondo="#0a0603" post={{ bokeh: 1.7, bloom: 1.1 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces calido={fi} />
      <Persona t={t} lejos={0.6 + de * 0.4} cansancio={0} luzOjos={0.6 + de * 0.4} rayoLejos={0.6} />
      {[0, 1, 2].map((i) => {
        const f = (t * 0.35 + i / 3) % 1;
        return <Anillo key={i} p={OJOS} r={0.06 + f * 0.2} o={de * (1 - f) * 0.8} color={C_RELAJA} rot={[0, 0, 0]} />;
      })}
      <Ambiente t={t} ventana={1} color="#ffe8d0" luzPantalla={1 - fi * 0.5} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** Pero ojo: al dejar la regla, las molestias vuelven (el ojo se seca y el músculo se aprieta). */
export const TomaVuelven: React.FC<PropsToma & { marcas: { ojo: number; dejaron: number; volvieron: number; semana: number } }> = ({ t, d, marcas }) => {
  const oj = entre(t, marcas.ojo - 0.3, marcas.ojo + 0.2) * (1 - entre(t, marcas.ojo + 0.5, marcas.ojo + 1.2));
  const vu = entre(t, marcas.dejaron, marcas.volvieron + 0.8);
  const se = entre(t, marcas.semana - 0.3, marcas.semana + 0.5);
  const cierre = Math.max(0, parpadeo(t, t < marcas.dejaron ? 1.4 : 3.4, 0.8) - oj);
  return (
    <PrimerPlano t={t} d={d} cierre={cierre} sequedad={vu * 0.65} musculo={0.4 + vu * 0.6} tension={0.1 + vu * 0.9} luz={vu > 0.5 ? C_TENSO : C_PANTALLA} giro={-0.1}>
      <pointLight position={[0, 0, 1.4]} intensity={oj * 2.0} distance={3} color="#ffffff" />
      {[0, 1, 2].map((i) => {
        const f = (t * 0.8 + i / 3) % 1;
        return <Anillo key={i} p={[0, 0, 0.5]} r={0.55 + f * 0.35} o={se * (1 - f) * 0.8} color={C_TENSO} rot={[0, 0, 0]} />;
      })}
    </PrimerPlano>
  );
};

/** Convertirla en hábito: 30 marcas en el suelo y un aviso que suena en cada ciclo. */
export const TomaHabito: React.FC<PropsToma & { marcas: { funciona: number; habito: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 5.2 - (t / d) * 0.8, -1.0 + (t / d) * 0.45, 2.2);
  const mira: V3 = [0, 0.9, 0.3];
  const ha = entre(t, marcas.funciona - 0.3, marcas.habito + 1.2);
  const lejos = mirada(t, 3.6, 1.6, 1.2);
  const P = pantalla(0);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.6} niebla={0.05} post={{ bokeh: 1.3, bloom: 1.0 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces />
      <Persona t={t} lejos={lejos} cansancio={0} rayoCerca={1} />
      <Aviso p={[P[0], P[1] + 0.27, P[2]]} o={entre(lejos, 0.0, 0.3) * (1 - entre(lejos, 0.8, 1))} t={t} />
      <Contador p={[0, 0.012, 0.2]} r={1.05} n={30} lleno={ha} color={C_HABITO} />
      <Ambiente t={t} ventana={0.3 + lejos * 0.6} />
    </LienzoCola>
  );
};

/* ------------------------------------------------------------------ final */
/** Un aviso cada 20 minutos y la pantalla a un brazo: suena la campanita y la pantalla se aleja. */
export const TomaConsejos: React.FC<PropsToma & { marcas: { aviso: number; minutos: number; aleja: number; brazo: number } }> = ({ t, d, marcas }) => {
  const c = ruta(t, [
    { t: 0, pos: [2.7, 1.9, 1.9], mira: [0, 1.0, -0.1], fov: 36 },
    { t: d, pos: [2.4, 1.8, 1.6], mira: [0, 1.0, -0.1], fov: 36 },
  ]);
  const av = entre(t, marcas.aviso - 0.4, marcas.aviso + 0.2) * (1 - entre(t, marcas.minutos + 0.6, marcas.aleja - 0.2));
  const al = entre(t, marcas.aleja - 0.3, marcas.brazo + 0.3);
  const br = entre(t, marcas.brazo - 0.3, marcas.brazo + 0.4);
  const P = pantalla(al);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.06} post={{ bokeh: 1.6, bloom: 1.0 }}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces piel={0.3} />
      <Persona t={t} lejos={0} piel={0.15} cansancio={0} rayoCerca={1 - br} pantallaLejos={al} />
      <Aviso p={[P[0], P[1] + 0.27, P[2]]} o={av} t={t} />
      <Hilo a={suma(OJOS, [0, -0.06, 0.02])} b={[P[0], P[1] - 0.06, P[2] - 0.02]} o={br} color={C_HABITO} />
      <Anillo p={[P[0], P[1], P[2] - 0.02]} r={0.33} o={br * 0.9} pulso={0.5 + 0.5 * Math.sin(t * 3)} color={C_RELAJA} rot={[0, 0, 0]} />
      <Ambiente t={t} lejos={al} />
    </LienzoCola>
  );
};

/** Cierre: oculista (anillo en los ojos) y «¿cuántas horas…?», mientras la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma & { marcas: { oculista: number; horas: number } }> = ({ t, d, marcas }) => {
  const pos = orbita([0, 0, 0], 4.2 + (t / d) * 1.5, 0.85 - (t / d) * 0.3, 1.6 + (t / d) * 0.3);
  const mira: V3 = [0, 1.0, 0.3];
  const oc = entre(t, marcas.oculista - 0.4, marcas.oculista + 0.4) * (1 - entre(t, marcas.oculista + 1.2, marcas.oculista + 2.0));
  const ho = entre(t, marcas.horas - 0.4, marcas.horas + 0.4);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={1.5} niebla={0.05} post={{ bokeh: 1.4, bloom: 0.9 }}>
      <Cam pos={suma(pos, mano(t, 2))} mira={mira} fov={36} />
      <Luces piel={0.5} />
      <Persona t={t} lejos={mirada(t, 5, 2, 0.5)} piel={0.5} holo={0.5} organos={0.3} cansancio={0} pantallaLejos={1} rayoCerca={0.6} />
      <Anillo p={suma(OJOS, [0, 0, 0.03])} r={0.08} o={oc} pulso={0.5 + 0.5 * Math.sin(t * 5)} color={C_ACENTO} rot={[0, 0, 0]} />
      <pointLight position={[0, 1.1, 0.1]} intensity={ho * 1.0} distance={1.5} color={C_PANTALLA} />
      <Ambiente t={t} lejos={1} ventana={0.5} centro={[0, 1.2, 0.3]} luzPantalla={1 + ho * 0.6} />
      <Haz p={[0, 3.4, -0.4]} r={[0.3, 0, 0]} largo={3.6} ancho={1.3} color="#cfe8ff" int={0.04} />
    </LienzoCola>
  );
};
