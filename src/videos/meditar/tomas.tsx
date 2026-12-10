import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Cam, Cerebro, Enjambre, entre, Haz, mano, orbita, Particulas, rnd, ruta, suma, V3} from '../ayuno/escena';
import {brillo, LienzoCola, Suelo} from '../cola/objetos';
import {PulmonesF} from '../fumar/objetos';
import {C_ALERTA, C_CALMA, C_MENTE, C_NOCHE, C_VAGO, Cojin, Meditador, Pensamientos} from './objetos';
import {MED} from './persona';

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si meditas 10 minutos al día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 */
export type PropsToma = {t: number; d: number};

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Tiempo "interno" de un ritmo que cambia: integra `ritmo(t)` desde 0 hasta t. */
const integrar = (t: number, ritmo: (x: number) => number) => {
  let tt = 0;
  const n = Math.max(1, Math.ceil(t * 30));
  for (let i = 0; i < n; i++) tt += ritmo(((i + 0.5) / n) * t) * (t / n);
  return tt;
};

/** Luz suave de sala de meditación (fría, cálida o nocturna). */
const Luces: React.FC<{piel?: number; calido?: number; noche?: number}> = ({piel = 0, calido = 0, noche = 0}) => (
  <>
    <ambientLight intensity={0.08 + piel * 0.05} color={noche > 0.5 ? '#2a3a8a' : '#4a6aaa'} />
    <directionalLight position={[-2, 3, -3]} intensity={1.6} color={noche > 0.5 ? '#3a5aff' : '#5ab0ff'} />
    <directionalLight position={[2.5, 2, -2]} intensity={1.0 + calido * 0.6} color={calido > 0.4 ? '#ffb070' : '#8a6aff'} />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.5 + piel * 0.9 + calido * 0.4} color={calido > 0.4 ? '#ffd8b0' : '#ffe2cc'} />
    <spotLight position={[0.2, 2.6, 1.2]} angle={0.5} penumbra={0.8} intensity={piel * 3.5} distance={5} color={calido > 0.4 ? '#ffe0c0' : '#fff0e0'} />
  </>
);

/** Ondas de calma que salen del cuerpo. */
const Ondas: React.FC<{t: number; centro: V3; on: number; color?: string; vel?: number; tam?: number}> = ({t, centro, on, color = C_CALMA, vel = 0.3, tam = 1}) => {
  const mat = useMemo(() => {
    const m = brillo(color, 1.6);
    m.transparent = true;
    m.opacity = 0.7;
    return m;
  }, [color]);
  const anillo = useMemo(() => new THREE.TorusGeometry(1, 0.006, 8, 96), []);
  return (
    <Enjambre
      geo={anillo}
      mat={mat}
      n={4}
      f={(i, o) => {
        const f = (t * vel + i / 4) % 1;
        o.position.set(...centro);
        o.rotation.set(Math.PI / 2, 0, 0);
        o.scale.setScalar((0.25 + f * 0.9) * tam * on * (1 - f * 0.3));
      }}
    />
  );
};

/* =================================================================== INTRODUCCIÓN */

/** La persona sentada en su cojín: la cámara se acerca y el cuerpo se vuelve transparente. */
export const TomaIntro: React.FC<PropsToma & {marcas: {meditas: number; dentro: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [1.3, 0.75, 2.6], mira: [0, 0.48, 0.05], fov: 36},
    {t: marcas.dentro - 0.4, pos: [0.7, 0.72, 2.0], mira: [0, 0.52, 0.05], fov: 35},
    {t: d, pos: [0.35, 0.78, 1.3], mira: [0, 0.6, 0.04], fov: 34},
  ]);
  const piel = 1 - entre(t, marcas.dentro - 0.6, marcas.dentro + 2);
  const holo = entre(t, marcas.dentro - 0.4, marcas.dentro + 2.2) * 0.85;
  const calma = entre(t, marcas.meditas - 0.3, marcas.meditas + 1.5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={t < 4 ? 1.6 : 0.5} niebla={0.1} post={{bokeh: 2, bloom: 0.95}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <Luces piel={piel} />
      <Meditador t={t} piel={piel} holo={holo} organos={holo} calma={holo * 0.5} giro={-0.25 + t * 0.015} />
      <Cojin />
      <Ondas t={t} centro={[0, 0.02, 0.05]} on={calma} vel={0.22} tam={1.1} />
      <Suelo color={C_CALMA} />
      <Particulas t={t} n={900} centro={[0, 0.7, 0]} tam={[3, 2, 3]} size={0.01} op={0.5} color="#d0fff0" vel={0.05} />
      <Haz p={[0, 2.4, -0.6]} r={[0.35, 0, 0]} largo={3} ancho={1.1} color="#5ae8c8" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 1 MINUTO */

/** Pulmones: la respiración se vuelve lenta y profunda. */
export const TomaRespira: React.FC<PropsToma & {marcas: {despacio: number; lenta: number; profunda: number}}> = ({t, d, marcas}) => {
  const lento = (x: number) => entre(x, marcas.despacio - 0.5, marcas.lenta + 1.0);
  const tr = integrar(t, (x) => 1.3 - 0.75 * lento(x));
  const prof = entre(t, marcas.profunda - 0.5, marcas.profunda + 0.8);
  const c = ruta(t, [
    {t: 0, pos: [0, 0.35, 4.9], mira: [0, 0.12, 0], fov: 36},
    {t: d, pos: [0.5, 0.25, 4.3], mira: [0, 0.1, 0], fov: 36},
  ]);
  const mA = useMemo(() => brillo('#c8fff0', 2.2), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const inhala = Math.max(0, Math.sin((2 * Math.PI * tr) / 4.2));
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.12} fondo="#03060e" post={{bloom: 1.1, bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.2} color="#8ab0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.5} color="#fff4f4" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#5affc8" />
      <pointLight position={[0, 0, 1]} intensity={0.5 + inhala * (0.6 + prof * 0.6)} distance={3} color={C_CALMA} />
      <PulmonesF t={tr} s={1.15 * (1 + prof * 0.04 * inhala)} op={0.94} sano={1} aire={1} brillo={1.2} />
      <Enjambre
        geo={esf}
        mat={mA}
        n={170}
        f={(i, o) => {
          const f = (tr * 0.24 + rnd(i)) % 1;
          const lado = rnd(i + 1) > 0.5 ? 1 : -1;
          const y = f < 0.4 ? 1.3 - f * 2.4 : 0.34 - (f - 0.4) * 1.1;
          const x = f < 0.4 ? (rnd(i + 2) - 0.5) * 0.05 : lado * (0.08 + (f - 0.4) * 0.9 * (0.4 + rnd(i + 3)));
          const z = (rnd(i + 4) - 0.5) * (f < 0.4 ? 0.05 : 0.4 * (f - 0.4));
          o.position.set(x, y, z + 0.05);
          o.scale.setScalar(0.012 * (0.4 + inhala * (1 + prof * 0.5)) * Math.sin(Math.PI * f));
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.45} color="#d8fff0" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#8affd0" int={0.05} />
    </LienzoCola>
  );
};

/** El nervio vago se enciende y avisa al corazón, que late más despacio. */
export const TomaVago: React.FC<PropsToma & {marcas: {vago: number; corazon: number; bajar: number}}> = ({t, d, marcas}) => {
  const vago = entre(t, marcas.vago - 0.5, marcas.vago + 0.4);
  const tc = integrar(t, (x) => 1.15 - 0.3 * entre(x, marcas.bajar - 0.6, marcas.bajar + 1.2));
  const c = ruta(t, [
    {t: 0, pos: [0.55, 0.85, 0.95], mira: [0.02, 0.78, 0], fov: 34},
    {t: d, pos: [0.42, 0.68, 0.72], mira: [0.02, 0.6, 0.02], fov: 34},
  ]);
  const tr = integrar(t, () => 0.55);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.35} niebla={0.12} post={{bokeh: 2.5, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <pointLight position={[0.15, 0.75, 0.4]} intensity={vago * 0.6} distance={0.8} color={C_VAGO} />
      <Meditador t={t} piel={0} holo={0.65} tr={tr} tc={tc} vago={vago} calma={entre(t, marcas.bajar - 0.4, marcas.bajar + 1.5) * 0.6} giro={-0.35} />
      <Cojin />
      <Particulas t={t} n={700} centro={[0, 0.7, 0]} tam={[1.6, 1.4, 1.6]} size={0.008} op={0.5} color="#fff4d0" vel={0.04} />
    </LienzoCola>
  );
};

/* =================================================================== 10 MINUTOS */

/** El cuerpo pasa del modo alerta (rojo) al modo descanso (turquesa). */
export const TomaDescanso: React.FC<PropsToma & {marcas: {alerta: number; descanso: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [-1.2, 0.8, 2.3], mira: [0, 0.5, 0.05], fov: 35},
    {t: d, pos: [-0.6, 0.75, 1.75], mira: [0, 0.52, 0.05], fov: 35},
  ]);
  const des = entre(t, marcas.descanso - 0.4, marcas.descanso + 0.8);
  const alerta = entre(t, marcas.alerta - 0.6, marcas.alerta) * (1 - des);
  const tc = integrar(t, (x) => 1.25 - 0.4 * entre(x, marcas.descanso - 0.4, marcas.descanso + 0.8));
  const tr = integrar(t, (x) => 1.1 - 0.5 * entre(x, marcas.descanso - 0.4, marcas.descanso + 0.8));
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.6} niebla={0.12} post={{bokeh: 2, bloom: 1.0}}>
      <Cam pos={suma(c.pos, mano(t, 1 + alerta * 2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <pointLight position={[0, 0.8, 0.6]} intensity={0.3 + alerta * 0.8 + des * 0.8} distance={1.8} color={des > 0.5 ? C_CALMA : C_ALERTA} />
      <Meditador t={t} piel={0} holo={0.8} tr={tr} tc={tc} alerta={alerta} calma={des} giro={0.2} />
      <Cojin />
      <Ondas t={t} centro={[0, 0.02, 0.05]} on={des} vel={0.2} tam={1.2} />
      <Suelo color={des > 0.5 ? C_CALMA : C_ALERTA} />
      <Particulas t={t} n={800} centro={[0, 0.7, 0]} tam={[3, 2, 3]} size={0.01} op={0.5} color={des > 0.5 ? '#d0fff0' : '#ffd8c8'} vel={0.08 - des * 0.05} />
      <Haz p={[0, 2.4, -0.6]} r={[0.35, 0, 0]} largo={3} ancho={1.1} color={des > 0.5 ? '#5ae8c8' : '#ff8a5a'} int={0.05} />
    </LienzoCola>
  );
};

/** Cerebro: las alarmas (amígdalas, en rojo) se calman. */
export const TomaAlarma: React.FC<PropsToma & {marcas: {alarma: number; calma: number; musculos: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.7 - (t / d) * 0.5, 0.7 - (t / d) * 0.6, 0.3);
  const calma = entre(t, marcas.calma - 0.4, marcas.calma + 0.8);
  const pulso = (1 - calma) * Math.pow(0.5 + 0.5 * Math.sin(t * 6), 3);
  const mA = useMemo(() => brillo(C_ALERTA, 2.6), []);
  const mC = useMemo(() => brillo(C_CALMA, 2.2), []);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 24, 16), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.7} post={{bloom: 1.05}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, -0.05, 0]} fov={34} />
      <ambientLight intensity={0.15} color="#6a8aff" />
      <directionalLight position={[2, 2, 2]} intensity={1.5} color="#fff0e8" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color={calma > 0.5 ? '#3affc8' : '#ff5a4a'} />
      <pointLight position={[0, -0.15, 0.4]} intensity={0.3 + pulso * 1.8 + calma * 0.6} distance={1.4} color={calma > 0.5 ? C_CALMA : C_ALERTA} />
      <Cerebro t={t} s={1.2} alerta={(1 - calma) * 0.4} brillo={1 + calma * 0.3} chispas={calma * 12} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.2, -0.18, 0.12]}>
          <mesh geometry={esf} material={mA} scale={0.05 * (1 - calma) * (1 + pulso * 0.3)} />
          <mesh geometry={esf} material={mC} scale={0.045 * calma} />
        </group>
      ))}
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color={calma > 0.5 ? '#c8fff0' : '#ffd0c8'} />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color={calma > 0.5 ? '#5ae8c8' : '#ff8a6a'} int={0.045} />
    </LienzoCola>
  );
};

/* =================================================================== 1 DÍA */

/** Con piel, a la luz de la mañana: la niebla alrededor de la cabeza se despeja. */
export const TomaClaridad: React.FC<PropsToma & {marcas: {clara: number; tranquilas: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [1.3, 0.85, 2.7], mira: [0, 0.55, 0.05], fov: 34},
    {t: d, pos: [0.8, 0.9, 2.05], mira: [0, 0.62, 0.05], fov: 34},
  ]);
  const clara = entre(t, marcas.clara - 0.6, marcas.clara + 0.8);
  const tranq = entre(t, marcas.tranquilas - 0.4, marcas.tranquilas + 0.8);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.6} niebla={0.1} post={{bokeh: 2, bloom: 0.95}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <Luces piel={1} calido={0.6} />
      <pointLight position={[0, 1.0, 0.4]} intensity={clara * 0.8} distance={1.2} color="#fff0c8" />
      <Meditador t={t} piel={1} holo={0} organos={0} giro={-0.15} />
      <Cojin color="#6a4a8a" />
      {/* niebla mental alrededor de la cabeza: se despeja */}
      <Particulas t={t} n={900} centro={[0, MED.cabeza[1] + 0.05, 0]} tam={[0.6, 0.4, 0.6]} size={0.02} op={0.55 * (1 - clara)} color="#8a8aa8" vel={0.1} />
      <Ondas t={t} centro={[0, 0.02, 0.05]} on={tranq} vel={0.18} tam={1.1} color="#ffd88a" />
      <Suelo color="#ffc070" />
      <Particulas t={t} n={900} centro={[0, 0.7, 0]} tam={[3, 2, 3]} size={0.01} op={0.45} color="#fff0d0" vel={0.04} />
      <Haz p={[-1.2, 2.6, 0.4]} r={[0.2, 0, 0.45]} largo={3.2} ancho={1.2} color="#ffc070" int={0.06 + clara * 0.03} />
    </LienzoCola>
  );
};

/** Los pensamientos siguen ahí, pero pasan de largo y se alejan. */
export const TomaPensamientos: React.FC<PropsToma & {marcas: {siguen: number; arrastran: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.35, 0.95, 1.05], mira: [0, 0.88, 0], fov: 34},
    {t: d, pos: [0.7, 1.0, 1.55], mira: [0, 0.82, 0], fov: 34},
  ]);
  const suelta = entre(t, marcas.arrastran - 0.6, marcas.arrastran + 1.2);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.5} niebla={0.12} post={{bokeh: 2.5, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <Luces />
      <pointLight position={[0, 1.0, 0.3]} intensity={0.4 + suelta * 0.5} distance={1} color={C_MENTE} />
      <Meditador t={t} piel={0} holo={0.7} luzCerebro={0.3 + suelta * 0.5} calma={suelta * 0.6} giro={0.1} />
      <Pensamientos t={t} centro={MED.cabeza} n={18} suelta={suelta} prisa={1 - suelta * 0.7} />
      <Particulas t={t} n={700} centro={[0, 0.8, 0]} tam={[2, 1.4, 2]} size={0.008} op={0.5} color="#e0d0ff" vel={0.04} />
    </LienzoCola>
  );
};

/* =================================================================== 1 SEMANA */

/** De noche: los pensamientos que daban vueltas alrededor del cerebro van más despacio. */
export const TomaNoche: React.FC<PropsToma & {marcas: {dormir: number; vueltas: number; noche: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.3 - (t / d) * 0.5, -0.4 + (t / d) * 0.6, 0.35);
  const lento = (x: number) => entre(x, marcas.vueltas - 0.6, marcas.noche + 0.6);
  const giro = integrar(t, (x) => 2.4 - 2.0 * lento(x));
  const mR = useMemo(() => {
    const m = brillo(C_MENTE, 1.8);
    m.transparent = true;
    m.opacity = 0.8;
    return m;
  }, []);
  const mL = useMemo(() => new THREE.MeshStandardMaterial({color: '#f0f4ff', emissive: '#c8d8ff', emissiveIntensity: 1.4, roughness: 0.8, toneMapped: false}), []);
  const anillo = useMemo(() => new THREE.TorusGeometry(1, 0.008, 8, 120, Math.PI * 1.3), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.7} niebla={0.15} fondo="#02030c" post={{bloom: 1.1}}>
      <Cam pos={suma(pos, mano(t, 2))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.12} color="#2a3a8a" />
      <directionalLight position={[2, 2, 2]} intensity={1.0} color="#c8d8ff" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color={C_NOCHE} />
      <pointLight position={[1.4, 1.2, -1]} intensity={1.2} distance={4} color="#c8d8ff" />
      <Cerebro t={t} s={1.2} brillo={0.9} chispas={4} />
      {/* pensamientos en órbita: rápidos al principio, lentos después */}
      <Enjambre
        geo={anillo}
        mat={mR}
        n={5}
        f={(i, o) => {
          o.rotation.set(0.6 + i * 0.5, giro * (0.8 + i * 0.15) + i, 0.3 * i);
          o.scale.setScalar(0.8 + i * 0.07);
        }}
      />
      <Enjambre
        geo={esf}
        mat={mR}
        n={10}
        f={(i, o) => {
          const a = giro * (1.1 + (i % 3) * 0.2) + i * 0.63;
          const r = 0.8 + (i % 5) * 0.07;
          o.position.set(Math.cos(a) * r, Math.sin(a * 0.7 + i) * 0.3, Math.sin(a) * r);
          o.scale.setScalar(0.025);
        }}
      />
      <mesh material={mL} position={[1.6, 1.4, -2.2]} scale={0.22}>
        <sphereGeometry args={[1, 48, 32]} />
      </mesh>
      <Particulas t={t} n={1200} centro={[0, 0, -1]} tam={[6, 6, 4]} size={0.012} op={0.7} color="#d8e0ff" vel={0.01} />
    </LienzoCola>
  );
};

/** Una ola de estrés (anillos rojos) se acerca; la persona la nota y se disuelve antes de llegar. */
export const TomaEstres: React.FC<PropsToma & {marcas: {notar: number; estres: number; desborde: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [1.6, 1.2, 2.6], mira: [0, 0.45, 0], fov: 36},
    {t: d, pos: [1.1, 1.0, 2.0], mira: [0, 0.48, 0], fov: 36},
  ]);
  const nota = entre(t, marcas.notar - 0.4, marcas.notar + 0.5);
  const disuelve = entre(t, marcas.desborde - 0.4, marcas.desborde + 0.8);
  const mR = useMemo(() => {
    const m = brillo(C_ALERTA, 1.8);
    m.transparent = true;
    return m;
  }, []);
  mR.opacity = 0.8 * (1 - disuelve);
  const mE = useMemo(() => {
    const m = brillo(C_CALMA, 1.0);
    m.transparent = true;
    m.opacity = 0.1;
    m.depthWrite = false;
    m.blending = THREE.AdditiveBlending;
    return m;
  }, []);
  const anillo = useMemo(() => new THREE.TorusGeometry(1, 0.01, 8, 96), []);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 48, 32), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.8} niebla={0.12} post={{bokeh: 2, bloom: 1.0}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <Luces />
      <pointLight position={[0, 0.8, 0.6]} intensity={0.4 + nota * 0.6} distance={1.8} color={C_CALMA} />
      <Meditador t={t} piel={0} holo={0.75} calma={nota * 0.7} alerta={(1 - nota) * 0.3} giro={0.3} />
      <Cojin />
      {/* olas de estrés que se acercan desde fuera */}
      <Enjambre
        geo={anillo}
        mat={mR}
        n={4}
        f={(i, o) => {
          const f = (t * 0.28 + i / 4) % 1;
          const r = 1.6 - f * (1.6 - (0.45 + nota * 0.25));
          o.position.set(0, 0.3 + Math.sin(f * 3) * 0.05, 0.05);
          o.rotation.set(Math.PI / 2, 0, 0);
          o.scale.setScalar(r);
        }}
      />
      {/* escudo de calma: aparece cuando notas el estrés */}
      <mesh geometry={esf} material={mE} position={[0, 0.45, 0.05]} scale={[0.62 * nota, 0.55 * nota, 0.62 * nota]} />
      <Suelo color={disuelve > 0.5 ? C_CALMA : C_ALERTA} />
      <Particulas t={t} n={800} centro={[0, 0.7, 0]} tam={[3, 2, 3]} size={0.01} op={0.5} color="#e0f0ff" />
    </LienzoCola>
  );
};

/* =================================================================== 1 MES */

/** El hábito: 30 luces alrededor (una por día) se encienden mientras la calma crece. */
export const TomaHabito: React.FC<PropsToma & {marcas: {habito: number; menos: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0, 1.9, 2.4], mira: [0, 0.35, 0], fov: 36},
    {t: d, pos: [0.6, 1.35, 2.35], mira: [0, 0.52, 0], fov: 36},
  ]);
  const dias = entre(t, 0.2, marcas.habito + 0.8) * 30;
  const menos = entre(t, marcas.menos - 0.4, marcas.menos + 0.8);
  const mOn = useMemo(() => brillo(C_CALMA, 2.4), []);
  const mOff = useMemo(() => new THREE.MeshStandardMaterial({color: '#1a2a3a', emissive: '#0a1a2a', roughness: 0.6}), []);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 16, 12), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.0} niebla={0.1} post={{bokeh: 2, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <Luces piel={1} />
      <Meditador t={t} piel={1} holo={0} organos={0} giro={0} />
      <Cojin />
      {[mOff, mOn].map((m, j) => (
        <Enjambre
          key={j}
          geo={esf}
          mat={m}
          n={30}
          f={(i, o) => {
            const a = (i / 30) * Math.PI * 2 - Math.PI / 2;
            o.position.set(Math.cos(a) * 0.75, 0.02, Math.sin(a) * 0.75);
            const on = Math.max(0, Math.min(1, dias - i));
            o.scale.setScalar(0.025 * (j ? on : 1 - on * 0.9));
          }}
        />
      ))}
      <Ondas t={t} centro={[0, 0.03, 0.05]} on={0.4 + menos * 0.6} vel={0.18} tam={0.9} />
      <Suelo color={C_CALMA} />
      <Particulas t={t} n={900} centro={[0, 0.7, 0]} tam={[3, 2, 3]} size={0.01} op={0.45} color="#d0fff0" vel={0.04} />
    </LienzoCola>
  );
};

/** Cerebro con su red de conexiones: atención y memoria se encienden. */
export const TomaEstudio: React.FC<PropsToma & {marcas: {estudio: number; atencion: number; memoria: number; ansiedad: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.2 - (t / d) * 0.5, 0.5 + (t / d) * 0.8, 0.25);
  const red = entre(t, marcas.estudio - 0.5, marcas.atencion + 0.5);
  const at = entre(t, marcas.atencion - 0.3, marcas.atencion + 0.5);
  const me = entre(t, marcas.memoria - 0.3, marcas.memoria + 0.5);
  const an = entre(t, marcas.ansiedad - 0.3, marcas.ansiedad + 0.6);
  const nodos = useMemo(() => {
    const r: THREE.Vector3[] = [];
    for (let i = 0; i < 90; i++) {
      const v = new THREE.Vector3(rnd(i * 3 + 1) - 0.5, rnd(i * 3 + 2) - 0.5, rnd(i * 3 + 3) - 0.5).normalize();
      r.push(new THREE.Vector3(v.x * 0.7, v.y * 0.55 + 0.05, v.z * 0.8));
    }
    return r;
  }, []);
  const lineas = useMemo(() => {
    const p: number[] = [];
    for (let i = 0; i < nodos.length; i++)
      for (let j = i + 1; j < nodos.length; j++) if (nodos[i].distanceTo(nodos[j]) < 0.32) p.push(nodos[i].x, nodos[i].y, nodos[i].z, nodos[j].x, nodos[j].y, nodos[j].z);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    return g;
  }, [nodos]);
  const mL = useMemo(() => new THREE.LineBasicMaterial({color: '#9af0ff', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}), []);
  mL.opacity = 0.15 + red * 0.6;
  const mN = useMemo(() => brillo('#c8f8ff', 2.6), []);
  const mA = useMemo(() => brillo('#ffd23a', 2.6), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.7} fondo="#03040c" post={{bloom: 1.1}}>
      <Cam pos={suma(pos, mano(t, 2))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.15} color="#6a8aff" />
      <directionalLight position={[2, 2, 2]} intensity={1.4} color="#fff4e0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#3ab8ff" />
      <pointLight position={[0, 0.3, 0.9]} intensity={at * 1.0} distance={1.6} color="#ffd23a" />
      <pointLight position={[0, -0.2, -0.4]} intensity={me * 1.0} distance={1.6} color="#9af0ff" />
      <Cerebro t={t} s={1.2} brillo={1 + (at + me) * 0.4} chispas={10 + red * 40} alerta={(1 - an) * 0.1} />
      <lineSegments geometry={lineas} material={mL} />
      <Enjambre
        geo={esf}
        mat={mN}
        n={nodos.length}
        f={(i, o) => {
          o.position.copy(nodos[i]);
          o.scale.setScalar(0.012 * (0.5 + red * 0.8) * (0.7 + 0.3 * Math.sin(t * 4 + i)));
        }}
      />
      {/* impulsos que recorren la red: atención (dorado, delante) y memoria (azul, abajo) */}
      <Enjambre
        geo={esf}
        mat={mA}
        n={40}
        f={(i, o) => {
          const a = nodos[i % nodos.length];
          const b = nodos[(i * 7 + 3) % nodos.length];
          const f = (t * 0.8 + rnd(i)) % 1;
          o.position.lerpVectors(a, b, f);
          const zona = i % 2 ? at * (a.z > 0 ? 1 : 0.3) : me * (a.y < 0.1 ? 1 : 0.3);
          o.scale.setScalar(0.016 * zona * Math.sin(f * Math.PI));
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#d8f0ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#8ad8ff" int={0.045} />
    </LienzoCola>
  );
};

/** El cerebro se entrena: cada "repetición" lo enciende un poco más. */
export const TomaMusculo: React.FC<PropsToma & {marcas: {musculo: number; practica: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.0 - (t / d) * 0.4, -0.3 + (t / d) * 0.5, 0.2);
  const reps = Math.floor(Math.max(0, t - marcas.musculo + 0.5) / 0.9);
  const fase = (Math.max(0, t - marcas.musculo + 0.5) % 0.9) / 0.9;
  const golpe = t > marcas.musculo - 0.5 ? Math.exp(-fase * 6) : 0;
  const nivel = Math.min(1, reps * 0.2) + entre(t, marcas.practica - 0.4, marcas.practica + 0.8) * 0.3;
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.7} post={{bloom: 1.05 + golpe * 0.3}}>
      <Cam pos={suma(pos, mano(t, 2 + golpe * 3))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.15} color="#6a8aff" />
      <directionalLight position={[2, 2, 2]} intensity={1.5} color="#fff4e0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#8a6aff" />
      <pointLight position={[0, 0.2, 0.8]} intensity={0.3 + nivel * 1.0 + golpe * 0.8} distance={2} color={C_MENTE} />
      <group scale={1 + golpe * 0.03}>
        <Cerebro t={t} s={1.2} brillo={1 + nivel * 0.9 + golpe * 0.5} chispas={8 + nivel * 50} />
      </group>
      <Particulas t={t} n={800} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#e8d8ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#b08aff" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== FINAL */

/** La persona en calma recupera la piel y la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.35, 0.8, 1.3], mira: [0, 0.62, 0.04], fov: 34},
    {t: d, pos: [1.0, 0.8, 3.0], mira: [0, 0.5, 0.04], fov: 35},
  ]);
  const piel = entre(t, 1.5, 4.5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2, bloom: 0.95}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <Luces piel={piel} />
      <Meditador t={t} piel={piel} holo={(1 - piel) * 0.8} organos={1 - piel} calma={(1 - piel) * 0.5} giro={-0.2 + t * 0.012} />
      <Cojin />
      <Ondas t={t} centro={[0, 0.02, 0.05]} on={1} vel={0.16} tam={1.2} />
      <Suelo color={C_CALMA} />
      <Particulas t={t} n={900} centro={[0, 0.7, 0]} tam={[3, 2, 3]} size={0.01} op={0.45} color="#d0fff0" vel={0.04} />
      <Haz p={[0, 2.4, -0.6]} r={[0.35, 0, 0]} largo={3} ancho={1.1} color="#5ae8c8" int={0.05} />
    </LienzoCola>
  );
};
