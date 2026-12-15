import React, {useMemo} from 'react';
import * as THREE from 'three';
import {geoFibra, geoGlobuloRojo, geoGlucosa} from '../ayuno/anatomia';
import {Cam, Enjambre, entre, Haz, latido, mano, orbita, Particulas, rnd, ruta, suma, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {VasoGlucosa} from '../ayuno/tomas';
import {brillo, LienzoCola, Pancreas, Suelo} from '../cola/objetos';
import {Cinta, PASOS_S} from '../caminar/objetos';
import {Atleta, C_HUESO} from '../sentadillas/objetos';
import {CADERA_X, Pose} from '../sentadillas/persona';
import {C_CARGA, C_GLUCOSA, C_GRASA, C_LENTO, C_MUEVE, C_PANTALLA, C_QUIETO, C_SANGRE, Escritorio, Movil, Silla} from './objetos';
import {articulaciones, enTronco, manos, poseAB, poseCaminar, poseEstirar, poseLevantarse, poseSentado} from './pose';

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si pasas 10 horas sentado al día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 */
export type PropsToma = {t: number; d: number};

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** y local del tronco para una altura de pie (como en persona.ts). */
const u = (y: number) => y - 0.94;

/** Luz de oficina de noche: fría, con el brillo de la pantalla. */
const Luces: React.FC<{piel?: number; calido?: number}> = ({piel = 0, calido = 0}) => (
  <>
    <ambientLight intensity={0.08 + piel * 0.05} color="#4a6aaa" />
    <directionalLight position={[-2, 3, -3]} intensity={1.6} color="#5ab0ff" />
    <directionalLight position={[2.5, 2, -2]} intensity={1.0 + calido * 0.6} color={calido > 0.4 ? '#ffb07a' : '#8a6aff'} />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.5 + piel * 0.9 + calido * 0.3} color="#ffe2cc" />
    <spotLight position={[0.2, 3, 1.2]} angle={0.55} penumbra={0.8} intensity={piel * 3.5} distance={6} color="#fff0e0" />
  </>
);

/** Brazos que teclean un poco (sentado ante el portátil). */
const teclea = (t: number, encorvado = 0) => poseSentado(encorvado, 0.4 + 0.012 * Math.sin(t * 13) + 0.008 * Math.sin(t * 7.3));

/** Puesto de trabajo: silla y escritorio con portátil. */
const Puesto: React.FC<{t: number; op?: number; mesa?: boolean}> = ({t, op = 1, mesa = true}) => (
  <>
    <Silla op={op} />
    {mesa && <Escritorio t={t} op={op} />}
  </>
);

/** Brillo en un punto (esfera emisiva transparente con luz). */
const Foco: React.FC<{p: V3; color: string; r: number; on: number; luz?: number}> = ({p, color, r, on, luz = 0.4}) => {
  const m = useMemo(() => {
    const x = brillo(color, 2.2);
    x.transparent = true;
    x.depthWrite = false;
    return x;
  }, [color]);
  m.opacity = on * 0.75;
  return (
    <group position={p}>
      <mesh material={m} scale={r * (0.4 + on * 0.6)} visible={on > 0.01}>
        <sphereGeometry args={[1, 20, 14]} />
      </mesh>
      <pointLight intensity={on * luz} distance={r * 8} color={color} />
    </group>
  );
};

/** Segmento brillante entre dos puntos (p. ej. un músculo). */
const Segmento: React.FC<{a: V3; b: V3; r: number; color: string; on: number}> = ({a, b, r, color, on}) => {
  const m = useMemo(() => {
    const x = brillo(color, 2);
    x.transparent = true;
    x.depthWrite = false;
    return x;
  }, [color]);
  m.opacity = on * 0.8;
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const largo = va.distanceTo(vb);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  const c = va.clone().add(vb).multiplyScalar(0.5);
  return (
    <mesh material={m} position={c} quaternion={q} visible={on > 0.01}>
      <capsuleGeometry args={[r, Math.max(0.001, largo - 2 * r), 6, 14]} />
    </mesh>
  );
};

/* =================================================================== INTRODUCCIÓN */

/** Una persona trabaja sentada ante el portátil; la cámara gira y el cuerpo se vuelve holograma. */
export const TomaIntro: React.FC<PropsToma & {marcas: {sentado: number; dentro: number}}> = ({t, d, marcas}) => {
  const ang = -1.5 + (t / d) * 0.45;
  const r = 3.0 - (t / d) * 0.6;
  const pos = orbita([0, 0, -0.15], r, ang, 1.15 - (t / d) * 0.2);
  const mira: V3 = [0, 0.78, -0.12];
  const x = entre(t, marcas.dentro - 0.6, marcas.dentro + 0.8);
  const pose = teclea(t);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.8} niebla={0.1} post={{bokeh: 2, bloom: 0.95}}>
      <Cam pos={suma(pos, mano(t))} mira={mira} fov={36} />
      <Luces piel={1 - x} />
      <Atleta t={t} pose={pose} piel={1 - x} holo={x * 0.65} organos={x} />
      <Puesto t={t} op={1 - x * 0.55} />
      <Suelo color="#3a8aff" />
      <Particulas t={t} n={900} centro={[0, 1, 0]} tam={[4, 2.4, 4]} size={0.01} op={0.45} color="#d8e8ff" vel={0.04} />
      <Haz p={[0, 3, -0.4]} r={[0.3, 0, 0]} largo={3.4} ancho={1.2} color="#8ab8ff" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 1 HORA */

/** Los músculos de las piernas se encienden un instante y se apagan: casi no trabajan. */
export const TomaPiernas: React.FC<PropsToma & {marcas: {musculos: number; grandes: number; mueven: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [2.0, 1.05, 1.35], mira: [0, 0.55, -0.12], fov: 34},
    {t: d, pos: [1.6, 0.8, 1.7], mira: [0, 0.5, -0.08], fov: 34},
  ]);
  const mu = entre(t, marcas.musculos - 0.4, marcas.musculos + 0.3);
  const gr = entre(t, marcas.grandes - 0.3, marcas.grandes + 0.3);
  const ap = entre(t, marcas.mueven - 0.5, marcas.mueven + 0.8);
  const pose = teclea(t);
  const naranja = new THREE.Color('#ff6a3a');
  const color = '#' + naranja.lerp(new THREE.Color(C_QUIETO), ap).getHexString();
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.5} musculos={mu * (1 - ap * 0.55)} esfuerzo={gr * (1 - ap)} colorMusculo={color} huesos={0.15} />
      <Puesto t={t} op={0.5} />
      <Suelo color={ap > 0.5 ? C_QUIETO : '#ff8a5a'} />
      <Particulas t={t} n={800} centro={[0, 0.8, 0]} tam={[3, 2, 3]} size={0.01} op={0.45} color="#d8e0ff" vel={0.02} />
      <Haz p={[0, 2.8, -0.4]} r={[0.3, 0, 0]} largo={3.2} ancho={1.1} color="#7a9aff" int={0.04} />
    </LienzoCola>
  );
};

/** Chispas de energía: sentado sale casi lo mismo que tumbado. */
export const TomaEnergia: React.FC<PropsToma & {marcas: {energia: number; tumbado: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [2.3, 1.9, 2.3], mira: [0.45, 0.5, -0.25], fov: 38},
    {t: d, pos: [2.8, 2.2, 2.4], mira: [0.5, 0.42, -0.3], fov: 38},
  ]);
  const en = entre(t, marcas.energia - 0.5, marcas.energia + 0.4);
  const tu = entre(t, marcas.tumbado - 0.6, marcas.tumbado + 0.4);
  const pose = teclea(t);
  const mChispa = useMemo(() => brillo('#ffb04a', 3), []);
  const cama = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#232838', roughness: 0.8, sheen: 1, sheenColor: new THREE.Color('#5a7aff'), transparent: true}), []);
  cama.opacity = tu;
  const chispas = (centro: V3, sem: number, on: number) => (
    <Enjambre
      geo={useMemo(() => new THREE.SphereGeometry(1, 8, 6), [])}
      mat={mChispa}
      n={14}
      f={(i, o) => {
        const f = (t * 0.18 + rnd(i + sem)) % 1;
        o.position.set(centro[0] + (rnd(i + sem + 1) - 0.5) * 0.35, centro[1] + f * 0.7, centro[2] + (rnd(i + sem + 2) - 0.5) * 0.35);
        o.scale.setScalar(0.012 * on * Math.sin(f * Math.PI));
      }}
    />
  );
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.1} post={{bokeh: 1.6, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.55} organos={1} musculos={0.25} colorMusculo={C_QUIETO} />
      <Puesto t={t} op={0.5} />
      {chispas([0, 0.75, -0.3], 0, en)}
      {/* la misma persona, tumbada al lado */}
      <group position={[0.95, 0.36, 0.25]} rotation={[-Math.PI / 2, 0, 0]} visible={tu > 0.01}>
        <Atleta t={t} pose={poseAB(0, 0, 0, 1.4)} holo={0.5 * tu} musculos={0.25 * tu} colorMusculo={C_QUIETO} />
      </group>
      <mesh material={cama} position={[0.95, 0.15, -0.55]} visible={tu > 0.01}>
        <boxGeometry args={[0.7, 0.24, 2.0]} />
      </mesh>
      {chispas([0.95, 0.45, -0.5], 50, tu)}
      <Suelo color="#ffb04a" />
      <Particulas t={t} n={800} centro={[0.4, 1, 0]} tam={[3.4, 2.4, 3]} size={0.01} op={0.45} color="#fff0d8" vel={0.02} />
    </LienzoCola>
  );
};

/* =================================================================== 3 HORAS */

/** La sangre baja cada vez más despacio por las piernas y se queda en las pantorrillas. */
export const TomaCirculacion: React.FC<PropsToma & {marcas: {sangre: number; despacio: number; pantorrillas: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [1.6, 1.15, 1.3], mira: [0, 0.6, -0.1], fov: 34},
    {t: d, pos: [1.25, 0.45, 1.25], mira: [0, 0.3, 0.0], fov: 34},
  ]);
  const sg = entre(t, marcas.sangre - 0.6, marcas.sangre + 0.3);
  const de = entre(t, marcas.despacio - 0.4, marcas.despacio + 0.8);
  const pa = entre(t, marcas.pantorrillas - 0.6, marcas.pantorrillas + 0.8);
  const pose = teclea(t);
  const pant = ([1, -1] as const).map((s) => {
    const {rod, tob} = articulaciones(pose, s);
    const p = lerp3(rod, tob, 0.32);
    return [p[0], p[1], p[2] - 0.035] as V3;
  });
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.5} organos={1} tc={t * (1 - de * 0.15)} sangre={sg} velSangre={0.55 - de * 0.42} />
      {pant.map((p, i) => (
        <Foco key={i} p={p} color={C_LENTO} r={0.05} on={pa * (0.85 + 0.15 * Math.sin(t * 2 + i))} luz={0.5} />
      ))}
      <Puesto t={t} op={0.45} />
      <Suelo color={C_SANGRE} />
      <Particulas t={t} n={800} centro={[0, 0.8, 0]} tam={[3, 2, 3]} size={0.01} op={0.45} color="#ffd8e0" vel={0.015} />
      <Haz p={[0, 2.8, -0.4]} r={[0.3, 0, 0]} largo={3.2} ancho={1.1} color="#ff6a7a" int={0.04} />
    </LienzoCola>
  );
};

/** Arteria del muslo: con cada latido se dilata; tras horas sentado, se dilata menos. `bien` la recupera. */
const Arteria: React.FC<PropsToma & {dil: number; vel: number; verde?: number}> = ({t, d, dil, vel, verde = 0}) => {
  const lat = latido(t * 1.05, 0);
  const k = 0.82 + lat * (0.02 + dil * 0.15);
  const mats = useMemo(() => {
    const pared = matOrgano({color: '#8a1a22', color2: '#c8505a', vasos: '#ff8a7a', vasosEsc: 2.5, motas: 2, estrias: 24, borde: '#ff7a6a', bordeInt: 1.0, rug: 0.35, barniz: 1, opacidad: 0.42});
    pared.side = THREE.DoubleSide;
    pared.depthWrite = false;
    pared.opacity = 0.3;
    return {
      pared,
      rojo: new THREE.MeshPhysicalMaterial({color: '#c0141e', roughness: 0.35, clearcoat: 0.8, sheen: 0.6, sheenColor: new THREE.Color('#ff6a5a'), emissive: '#3a0004'}),
      anillo: matOrgano({color: '#c84a50', color2: '#ff8a7a', motas: 4, borde: '#ffb0a0', bordeInt: 1.2, rug: 0.4, opacidad: 0.7}),
    };
  }, []);
  animarMat(mats.pared, t, lat * 0.4 * dil, (1 - dil) * 0.4);
  animarMat(mats.anillo, t, lat * 0.8 * dil, (1 - dil) * 0.5);
  const c = ruta(t, [
    {t: 0, pos: [3.6, 1.3, 2.9], mira: [-0.3, 0, 0], fov: 38},
    {t: d, pos: [3.0, 1.0, 2.4], mira: [-0.5, 0, 0], fov: 38},
  ]);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.12} fondo="#100205" post={{bloom: 1.0, bokeh: 2.5}}>
      <Cam pos={suma(c.pos, mano(t, 4))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.2} color="#ff8a7a" />
      <directionalLight position={[2, 3, 2]} intensity={1.4} color="#ffe0d0" />
      <directionalLight position={[-3, -1, -2]} intensity={1.4} color="#ff3a5a" />
      <directionalLight position={[-2, 2, 3]} intensity={verde * 0.9} color={C_MUEVE} />
      <pointLight position={[0, 0, 0]} intensity={1.2} distance={2.5} color="#ff5a4a" />
      <group rotation={[0, 0, Math.PI / 2]}>
        <mesh material={mats.pared} scale={[0.5 * k, 1, 0.5 * k]}>
          <cylinderGeometry args={[1, 1, 9, 72, 1, true]} />
        </mesh>
        {[...Array(15)].map((_, i) => {
          const ola = latido(t * 1.05 - i * 0.025, 0);
          const ki = 0.82 + ola * (0.02 + dil * 0.15);
          return (
            <mesh key={i} material={mats.anillo} position={[0, -4.2 + i * 0.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.5 * ki, 0.5 * ki, 1]}>
              <torusGeometry args={[1, 0.035, 10, 64]} />
            </mesh>
          );
        })}
      </group>
      <Enjambre
        geo={geoGlobuloRojo()}
        mat={mats.rojo}
        n={110}
        f={(i, o) => {
          const x = ((((rnd(i) * 7 + t * vel * (0.8 + rnd(i + 1) * 0.4)) % 7) + 7) % 7) - 3.5;
          const a = rnd(i + 2) * Math.PI * 2;
          const r = Math.sqrt(rnd(i + 3)) * 0.34 * k;
          o.position.set(x, Math.cos(a) * r, Math.sin(a) * r);
          o.rotation.set(t * (0.6 + rnd(i + 4)) + i, t * 0.4 + i, 0);
          o.scale.setScalar(0.2);
        }}
      />
      <Particulas t={t} n={500} centro={[0, 0, 0]} tam={[6, 3, 3]} size={0.015} op={0.45} color={verde > 0.5 ? '#c0ffe0' : '#ffb0a0'} />
    </LienzoCola>
  );
};

/** El estudio: tras 3 horas sentado, la arteria del muslo se dilata peor. */
export const TomaArteria: React.FC<PropsToma & {marcas: {muslo: number; peor: number}}> = ({t, d, marcas}) => {
  const peor = entre(t, marcas.peor - 0.6, marcas.peor + 1.0);
  return <Arteria t={t} d={d} dil={1 - peor * 0.85} vel={0.9 - peor * 0.55} />;
};

/** Con 5 minutos de paseo cada hora: caminar devuelve la sangre rápida y la arteria sana. */
export const TomaPaseo: React.FC<PropsToma & {marcas: {paseo: number; hora: number}}> = ({t, d, marcas}) => {
  const ang = 1.2 + (t / d) * 0.7;
  const pos = orbita([0, 0, 0], 3.4, ang, 0.95);
  const mira: V3 = [0, 1.0, 0];
  const pa = entre(t, marcas.paseo - 0.6, marcas.paseo + 0.4);
  const pose = poseCaminar(t * PASOS_S * Math.PI);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.7} niebla={0.12} post={{bokeh: 2, bloom: 1.05}}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={34} />
      <Luces calido={0.2} />
      <Atleta t={t} pose={pose} holo={0.5} organos={1} sangre={0.4 + pa * 0.6} velSangre={0.5 + pa * 0.7} musculos={0.2 + pa * 0.35} esfuerzo={0.2} colorMusculo={C_MUEVE} />
      <Cinta t={t} color={C_MUEVE} />
      <Suelo color={C_MUEVE} />
      <Particulas t={t} n={800} centro={[0, 1, 0]} tam={[3, 2.4, 3]} size={0.01} op={0.45} color="#d8ffe8" />
      <Haz p={[0, 3, -0.6]} r={[0.3, 0, 0]} largo={3.4} ancho={1.1} color="#8affc8" int={0.045} />
    </LienzoCola>
  );
};

/* =================================================================== 1 DÍA */

/** Después de comer: túnel de un vaso con la glucosa que se queda circulando. */
export const TomaGlucosa: React.FC<PropsToma> = (p) => <VasoGlucosa {...p} />;

/** Encorvado mirando el móvil: el cuello soporta mucha más carga. */
export const TomaCuello: React.FC<PropsToma & {marcas: {abajo: number; cuello: number; carga: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [2.2, 1.35, 1.0], mira: [0, 0.85, -0.2], fov: 34},
    {t: d, pos: [1.8, 1.35, 0.6], mira: [0, 0.95, -0.22], fov: 34},
  ]);
  const ab = entre(t, marcas.abajo - 0.8, marcas.abajo + 0.4);
  const cu = entre(t, marcas.cuello - 0.4, marcas.cuello + 0.4);
  const ca = entre(t, marcas.carga - 0.4, marcas.carga + 0.5);
  const pose = poseSentado(ab, 0.4 + ab * 0.35);
  const h = manos(pose);
  const cuello = enTronco(pose, [0, u(1.52), -0.02]);
  const nuca = enTronco(pose, [0, u(1.66), -0.02]);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.6} niebla={0.12} post={{bokeh: 2, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.55} huesos={0.3 + cu * 0.5} />
      <Movil p={[h[0], h[1] + 0.06, h[2] - 0.02]} r={[-0.9 + ab * 0.2, Math.PI, 0]} t={t} />
      <Foco p={cuello} color={C_CARGA} r={0.045} on={cu * (0.8 + 0.2 * Math.sin(t * 4))} luz={0.4} />
      <Segmento a={cuello} b={nuca} r={0.02} color={C_CARGA} on={ca} />
      <Silla op={0.5} />
      <Suelo color={C_CARGA} />
      <Particulas t={t} n={800} centro={[0, 1, 0]} tam={[3, 2.4, 3]} size={0.01} op={0.45} color="#ffe0d8" vel={0.02} />
      <Haz p={[0, 3, -0.4]} r={[0.3, 0, 0]} largo={3.4} ancho={1.1} color="#ff8a6a" int={0.04} />
    </LienzoCola>
  );
};

/* =================================================================== 2 SEMANAS */

const POS_FIBRAS: [number, number][] = (() => {
  const r: [number, number][] = [[0, 0]];
  for (let i = 0; i < 6; i++) r.push([Math.cos((i / 6) * Math.PI * 2) * 1.02, Math.sin((i / 6) * Math.PI * 2) * 1.02]);
  for (let i = 0; i < 6; i++) r.push([Math.cos((i / 6) * Math.PI * 2 + 0.5) * 1.95, Math.sin((i / 6) * Math.PI * 2 + 0.5) * 1.95]);
  return r;
})();

/** Fibras musculares menos sensibles a la insulina: las puertas apenas se abren y la glucosa rebota. */
export const TomaInsulina: React.FC<PropsToma & {marcas: {caminar: number; insulina: number}}> = ({t, d, marcas}) => {
  const mats = useMemo(
    () => ({
      fibra: matOrgano({color: '#8a1a22', color2: '#c8403a', motas: 2, estrias: 30, borde: '#ff7a5a', bordeInt: 0.9, rug: 0.4, barniz: 0.8}),
      vaina: matOrgano({color: '#f0d8d0', color2: '#ffffff', motas: 2, borde: '#ffe8e0', bordeInt: 0.8, opacidad: 0.14, rug: 0.3}),
      glu: brillo(C_GLUCOSA, 2.4),
      puerta: brillo('#5affd8', 2.6),
      insulina: brillo('#c08aff', 2.6),
    }),
    [],
  );
  animarMat(mats.fibra, t, 0.2);
  animarMat(mats.vaina, t);
  const menos = entre(t, marcas.insulina - 1.2, marcas.insulina + 0.4);
  const ca = entre(t, marcas.caminar - 0.5, marcas.caminar + 0.5);
  const c = ruta(t, [
    {t: 0, pos: [7.0, 3.0, 8.4], mira: [0, 0, 0], fov: 38},
    {t: d, pos: [4.6, 1.6, 5.8], mira: [0, 0, -0.5], fov: 38},
  ]);
  const toro = useMemo(() => new THREE.TorusGeometry(1, 0.35, 8, 20), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={9} rango={4} niebla={0.035} fondo="#0a0204" post={{aberracion: 0.002, bloom: 1}}>
      <Cam pos={suma(c.pos, mano(t, 10))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.22} color="#ff8a7a" />
      <directionalLight position={[3, 3, 3]} intensity={1.12} color="#ffe8e0" />
      <directionalLight position={[-3, 1, -3]} intensity={1.61} color="#ff4a3a" />
      <pointLight position={[0, 0, 4]} intensity={1.6 - menos * 0.8} distance={9} color={C_GLUCOSA} />
      <group rotation={[Math.PI / 2, 0, 0.3]}>
        {POS_FIBRAS.map(([x, z], i) => (
          <mesh key={i} geometry={geoFibra()} material={mats.fibra} position={[x, 0, z]} scale={[0.9, 1.2, 0.9]} />
        ))}
        {/* puertas de glucosa: con la insulina se abren; cada vez menos */}
        <Enjambre
          geo={toro}
          mat={mats.puerta}
          n={42}
          f={(i, o) => {
            const [x, z] = POS_FIBRAS[7 + (i % 6)];
            const a = Math.atan2(z, x) + (rnd(i) - 0.5) * 1.4;
            const y = (rnd(i + 3) - 0.5) * 6.2;
            o.position.set(x + Math.cos(a) * 0.47, y, z + Math.sin(a) * 0.47);
            o.lookAt(x + Math.cos(a) * 3, y, z + Math.sin(a) * 3);
            const abierta = rnd(i + 9) < 1 - menos * 0.75 ? 1 : 0.25;
            o.scale.setScalar(0.09 * abierta * (0.8 + 0.3 * Math.sin(t * 5 + i)));
          }}
        />
        {/* insulina pegada a la superficie (la llave) */}
        <Enjambre
          geo={esf}
          mat={mats.insulina}
          n={30}
          f={(i, o) => {
            const [x, z] = POS_FIBRAS[7 + (i % 6)];
            const a = Math.atan2(z, x) + (rnd(i + 20) - 0.5) * 1.4;
            const y = (rnd(i + 23) - 0.5) * 6.2;
            const r = 0.62 + Math.sin(t * 2 + i) * 0.04;
            o.position.set(x + Math.cos(a) * r, y, z + Math.sin(a) * r);
            o.scale.setScalar(0.07);
          }}
        />
        <mesh material={mats.vaina}>
          <cylinderGeometry args={[2.6, 2.6, 7.2, 48, 1, true]} />
        </mesh>
      </group>
      {/* glucosa: antes entraba; ahora rebota y se queda fuera */}
      <Enjambre
        geo={geoGlucosa()}
        mat={mats.glu}
        n={130}
        f={(i, o) => {
          const f = (t * (0.18 + rnd(i) * 0.1) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          const entra = 1 - menos * 0.85;
          const fondo = 0.6 + rnd(i + 3) * 1.4;
          const rebote = f > 0.6 ? (f - 0.6) * 2.2 : 0;
          const r = 4.2 - Math.min(f, 0.6) * (4.2 - fondo) * (0.3 + 0.7 * entra) / 0.6 + rebote * (1 - entra) * 1.6;
          const z = (rnd(i + 4) - 0.5) * 6;
          o.position.set(Math.cos(a + 0.3) * r, Math.sin(a + 0.3) * r * 0.9, z);
          o.rotation.set(t + i, t * 0.8, 0);
          const dentro = f > 0.85 && entra > 0.5 ? 1 - (f - 0.85) / 0.15 : 1;
          o.scale.setScalar(0.2 * Math.min(1, f * 6) * dentro * (0.6 + ca * 0.4));
        }}
      />
      <Particulas t={t} n={600} tam={[8, 6, 8]} size={0.03} op={0.45} color="#ffd0c8" />
    </LienzoCola>
  );
};

/** Grasa dentro del abdomen: bolas amarillas que crecen entre los órganos. */
export const TomaGrasa: React.FC<PropsToma & {marcas: {grasa: number; abdomen: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [1.25, 1.15, 1.1], mira: [0, 0.9, -0.3], fov: 34},
    {t: d, pos: [0.95, 1.0, 0.85], mira: [0, 0.82, -0.32], fov: 34},
  ]);
  const gr = entre(t, marcas.grasa - 0.6, marcas.abdomen + 0.6);
  const pose = teclea(t);
  const mG = useMemo(() => {
    const m = matOrgano({color: '#c8a030', color2: '#ffe07a', motas: 3, borde: C_GRASA, bordeInt: 1.1, rug: 0.35, barniz: 0.9, opacidad: 0.92});
    return m;
  }, []);
  animarMat(mG, t, 0.3);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 3), []);
  const bolas = useMemo(
    () =>
      [...Array(46)].map((_, i) => {
        const a = rnd(i) * Math.PI * 2;
        const r = Math.sqrt(rnd(i + 1));
        return {p: [Math.cos(a) * r * 0.1, u(1.03) + (rnd(i + 2) - 0.5) * 0.17, 0.015 + Math.sin(a) * r * 0.06] as V3, s: 0.018 + rnd(i + 3) * 0.022, k: rnd(i + 4)};
      }),
    [],
  );
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.5} niebla={0.12} post={{bokeh: 2, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces calido={0.3} />
      <Atleta t={t} pose={pose} holo={0.45} organos={1} />
      <Enjambre
        geo={esf}
        mat={mG}
        n={bolas.length}
        f={(i, o) => {
          const b = bolas[i];
          o.position.set(...enTronco(pose, b.p));
          const on = Math.min(1, Math.max(0, gr * 1.6 - b.k * 0.6));
          o.scale.setScalar(b.s * on * (1 + 0.04 * Math.sin(t * 2 + i)));
        }}
      />
      <pointLight position={enTronco(pose, [0, u(1.05), 0.2])} intensity={gr * 0.6} distance={0.6} color={C_GRASA} />
      <Puesto t={t} op={0.4} />
      <Suelo color={C_GRASA} />
      <Particulas t={t} n={800} centro={[0, 1, 0]} tam={[3, 2.4, 3]} size={0.01} op={0.45} color="#fff4d0" vel={0.02} />
    </LienzoCola>
  );
};

/* =================================================================== 1 MES */

/** Caderas rígidas (flexores acortados) y espalda cargada. */
export const TomaRigidez: React.FC<PropsToma & {marcas: {caderas: number; rigidas: number; espalda: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [2.6, 1.2, 0.9], mira: [0, 0.74, -0.3], fov: 34},
    {t: d, pos: [2.3, 1.05, 0.3], mira: [0, 0.74, -0.35], fov: 34},
  ]);
  const ca = entre(t, marcas.caderas - 0.4, marcas.caderas + 0.4);
  const ri = entre(t, marcas.rigidas - 0.4, marcas.rigidas + 0.4);
  const es = entre(t, marcas.espalda - 0.4, marcas.espalda + 0.5);
  const pose = poseSentado(0.35 + es * 0.25, 0.42);
  const psoas = ([1, -1] as const).map((s) => {
    const lumbar = enTronco(pose, [s * 0.035, u(1.1), -0.05]);
    const {cad, rod} = articulaciones(pose, s);
    return {a: lumbar, b: lerp3(cad, rod, 0.12), cad};
  });
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.6} niebla={0.12} post={{bokeh: 2, bloom: 1.05}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.45} huesos={0.6} />
      {psoas.map((x, i) => (
        <React.Fragment key={i}>
          <Segmento a={x.a} b={x.b} r={0.022} color={C_CARGA} on={ca * (0.75 + 0.25 * Math.sin(t * 3 + i))} />
          <Foco p={x.cad} color={C_CARGA} r={0.04} on={ri} />
        </React.Fragment>
      ))}
      <Foco p={enTronco(pose, [0, u(1.08), -0.08])} color="#ff8a3a" r={0.06} on={es * (0.8 + 0.2 * Math.sin(t * 2.5))} luz={0.5} />
      <Silla op={0.5} />
      <Suelo color={C_CARGA} />
      <Particulas t={t} n={800} centro={[0, 0.8, 0]} tam={[3, 2, 3]} size={0.01} op={0.45} color="#ffe0d8" vel={0.02} />
    </LienzoCola>
  );
};

/** A largo plazo: páncreas (diabetes tipo 2) y corazón en alerta. */
export const TomaRiesgo: React.FC<PropsToma & {marcas: {diabetes: number; corazon: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.95, 1.1, 0.85], mira: [0, 0.92, -0.38], fov: 32},
    {t: d, pos: [0.7, 1.02, 0.6], mira: [0, 0.92, -0.38], fov: 32},
  ]);
  const di = entre(t, marcas.diabetes - 0.5, marcas.diabetes + 0.4);
  const co = entre(t, marcas.corazon - 0.5, marcas.corazon + 0.4);
  const pose = poseSentado(0.2, 0.42);
  const pan = enTronco(pose, [-0.02, u(1.13), 0.0]);
  const cor = enTronco(pose, [0.022, u(1.3), 0.035]);
  const pulso = 0.75 + 0.25 * Math.sin(t * 6);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.5} niebla={0.12} post={{bokeh: 2, bloom: 1.1}}>
      <Cam pos={suma(c.pos, mano(t, 1.2))} mira={c.mira} fov={c.fov} />
      <Luces />
      <Atleta t={t} pose={pose} holo={0.4} organos={1} />
      <group position={pan} rotation={[0, 0, -0.3]}>
        <Pancreas t={t} s={0.085} brillo={0.4 + di * 0.8} />
      </group>
      <Foco p={pan} color="#ff4a4a" r={0.06} on={di * pulso} luz={0.6} />
      <Foco p={cor} color="#ff3a4a" r={0.07} on={co * pulso} luz={0.7} />
      <Silla op={0.4} />
      <Particulas t={t} n={700} centro={[0, 1, -0.3]} tam={[2, 1.6, 2]} size={0.008} op={0.45} color="#ffd8d8" vel={0.02} />
    </LienzoCola>
  );
};

/** La buena noticia: caminar rápido una hora al día. */
export const TomaBuena: React.FC<PropsToma & {marcas: {buena: number; caminar: number}}> = ({t, d, marcas}) => {
  const ang = -0.5 + (t / d) * 1.1;
  const pos = orbita([0, 0, 0], 3.2 - (t / d) * 0.4, ang, 0.9);
  const mira: V3 = [0, 0.95, 0];
  const bu = entre(t, marcas.buena - 0.5, marcas.buena + 0.4);
  const ca = entre(t, marcas.caminar - 0.5, marcas.caminar + 0.4);
  const pose = poseCaminar(t * PASOS_S * Math.PI * (1 + ca * 0.25), 1 + ca * 0.15);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.8} niebla={0.1} post={{bokeh: 2, bloom: 1.05}}>
      <Cam pos={suma(pos, mano(t, 1.5))} mira={mira} fov={34} />
      <Luces calido={0.3} piel={0.2} />
      <Atleta t={t} pose={pose} holo={0.55} organos={1} sangre={bu} velSangre={1.0} musculos={0.4 + ca * 0.5} esfuerzo={0.4} colorMusculo={C_MUEVE} />
      <Cinta t={t} color={C_MUEVE} vel={1 + ca * 0.25} />
      <Suelo color={C_MUEVE} />
      <Particulas t={t} n={900} centro={[0, 1, 0]} tam={[4, 2.4, 4]} size={0.01} op={0.45} color="#d8ffe8" />
      <Haz p={[0, 3, -0.6]} r={[0.3, 0, 0]} largo={3.4} ancho={1.2} color="#8affc8" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== FINAL */

/** Se levanta de la silla y se estira; la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma & {marcas: {levantate: number; estira: number}}> = ({t, d, marcas}) => {
  const ang = 0.85 - (t / d) * 0.45;
  const r = 2.7 + (t / d) * 1.0;
  const pos = orbita([0, 0, -0.1], r, ang, 1.0 + (t / d) * 0.25);
  const mira: V3 = [0, 0.85, -0.15];
  const lev = entre(t, marcas.levantate - 0.4, marcas.levantate + 1.6);
  const es = entre(t, marcas.estira - 0.3, marcas.estira + 1.1);
  const pose: Pose = es > 0.001 ? poseEstirar(es) : poseLevantarse(lev);
  return (
    <LienzoCola foco={dist(pos, mira)} rango={0.8} niebla={0.1} post={{bokeh: 2, bloom: 0.95}}>
      <Cam pos={suma(pos, mano(t))} mira={mira} fov={36} />
      <Luces piel={1} calido={0.3} />
      <Atleta t={t} pose={pose} piel={1} holo={0} />
      <Puesto t={t} mesa={false} />
      <Suelo color={C_MUEVE} />
      <Particulas t={t} n={900} centro={[0, 1, 0]} tam={[4, 2.4, 4]} size={0.01} op={0.45} color="#e0fff0" vel={0.04} />
      <Haz p={[0, 3, -0.6]} r={[0.3, 0, 0]} largo={3.4} ancho={1.2} color="#8affc8" int={0.05} />
    </LienzoCola>
  );
};

void CADERA_X;
void C_HUESO;
void C_PANTALLA;
