import React, {useMemo} from 'react';
import * as THREE from 'three';
import {geoEstomago, geoGlobuloRojo, geoNeurona, tuboVariable} from '../ayuno/anatomia';
import {Cam, Cerebro, Enjambre, entre, Haz, Intestinos, mano, orbita, Particulas, Rinones, rnd, ruta, suma, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {geoGotaAgua} from '../alcohol/objetos';
import {geoGota, MANO} from '../cola/hombre';
import {Botella, brillo, CuerpoHombre, enMano, LienzoCola, Suelo, VasoAgua} from '../cola/objetos';
import {C_AGUA, C_AGUA2, C_AZUCAR, C_CALOR, C_DESECHO, C_PIEDRA, C_SANGRE, geoCristal, Probeta, puntosPiel, Rodilla} from './objetos';

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si bebes suficiente agua cada día durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 */
export type PropsToma = {t: number; d: number};

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const AZUL_TRAGO: [string, string] = ['#1a7aff', '#bfeaff'];
/** Centro del estómago dentro del cuerpo (como en CuerpoHombre). */
const ESTOMAGO: V3 = [0.06, 1.13, 0.03];

/** Iluminación de quirófano virtual para el cuerpo completo (tono agua). */
const LucesCuerpo: React.FC<{piel?: number; calido?: number; frio?: number}> = ({piel = 0, calido = 0, frio = 0}) => (
  <>
    <ambientLight intensity={0.07 + piel * 0.05} color="#4a6aaa" />
    <directionalLight position={[-2, 3, -3]} intensity={1.7} color="#5ab0ff" />
    <directionalLight position={[2.5, 2, -2]} intensity={1.1 + calido * 0.8} color={calido > 0.4 ? '#ff6a3a' : frio > 0.4 ? '#3ad8ff' : '#6a8aff'} />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.5 + piel * 0.9 + calido * 0.4} color={calido > 0.4 ? '#ffc8a0' : '#ffe2cc'} />
    <spotLight position={[0.2, 3.2, 1.2]} angle={0.5} penumbra={0.8} intensity={piel * 4} distance={6} color="#fff0e0" />
  </>
);

/** Vaso de agua en la mano del cuerpo. */
const VasoEnMano: React.FC<{t: number; brillo?: number}> = ({t, brillo: b = 1}) => (
  <>
    <VasoAgua t={t} p={enMano(0.12)} s={0.12} brillo={b} />
    <pointLight position={[MANO[0] + 0.08, MANO[1] + 0.04, MANO[2] + 0.22]} intensity={0.35 * b} distance={0.6} color={C_AGUA} />
  </>
);

/* =================================================================== INTRODUCCIÓN */

/** Cuerpo con un vaso de agua en la mano: la cámara se acerca y el cuerpo se vuelve transparente. */
export const TomaIntro: React.FC<PropsToma & {marcas: {sorbo: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.55, 1.05, 3.4], mira: [0.12, 1.0, 0], fov: 34},
    {t: 3.6, pos: [0.42, 1.12, 2.3], mira: [0.1, 1.08, 0], fov: 34},
    {t: d, pos: [0.2, 1.25, 1.15], mira: [0.06, 1.2, 0], fov: 33},
  ]);
  const piel = 1 - entre(t, 2.6, 5.8);
  const holo = entre(t, 2.8, 6) * 0.85;
  const sorbo = entre(t, marcas.sorbo - 0.3, marcas.sorbo + 0.8);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={t < 4 ? 1.6 : 0.5} niebla={0.1} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} />
      <CuerpoHombre t={t} piel={piel} holo={holo} esqueleto={entre(t, 3.2, 6)} vasos={entre(t, 3.5, 6.2)} organos={entre(t, 3, 5.5)} luzEstomago={sorbo * 0.6} giro={-0.12 + t * 0.012} />
      <VasoEnMano t={t} brillo={1 + sorbo} />
      <Suelo color={C_AGUA} />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.5} color="#c8f0ff" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#3ab8ff" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 5 MINUTOS */

/** El agua baja por el esófago, llega al estómago y empieza a repartirse por la sangre. */
export const TomaTrago: React.FC<PropsToma & {marcas: {estomago: number; sangre: number}}> = ({t, d, marcas}) => {
  const trago = entre(t, 0.2, marcas.estomago + 0.2) * 1.08;
  const c = ruta(t, [
    {t: 0, pos: [0.42, 1.62, 0.38], mira: [0.0, 1.56, 0.03], fov: 34},
    {t: marcas.estomago * 0.5, pos: [0.46, 1.48, 0.36], mira: [0.0, 1.42, 0.0], fov: 34},
    {t: marcas.estomago + 0.3, pos: [0.42, 1.24, 0.46], mira: [0.04, 1.17, 0.02], fov: 34},
    {t: d, pos: [0.55, 1.22, 0.95], mira: [0.03, 1.15, 0.0], fov: 34},
  ]);
  const llega = entre(t, marcas.estomago - 0.2, marcas.estomago + 0.8);
  const sangre = entre(t, marcas.sangre - 0.6, marcas.sangre + 0.8);
  const mA = useMemo(() => brillo(C_AGUA, 2.4), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.3} niebla={0.2} post={{bokeh: 2.5, bloom: 0.95}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo />
      <CuerpoHombre t={t} piel={0} holo={0.7} esqueleto={0.45} vasos={0.4 + sangre * 0.6} esofago={1 - llega * 0.5} trago={trago} colorTrago={AZUL_TRAGO} torax={0} luzEstomago={llega} />
      <pointLight position={[ESTOMAGO[0] + 0.05, ESTOMAGO[1], 0.25]} intensity={llega * 0.5} distance={0.5} color={C_AGUA} />
      {/* moléculas de agua que salen del estómago y del intestino hacia los vasos */}
      <Enjambre
        geo={geoGotaAgua()}
        mat={mA}
        n={160}
        f={(i, o) => {
          const f = (t * (0.18 + rnd(i) * 0.12) + rnd(i + 1)) % 1;
          const dir = new THREE.Vector3(rnd(i + 2) - 0.5, (rnd(i + 3) - 0.5) * 1.6, (rnd(i + 4) - 0.5) * 0.5).normalize();
          const r = 0.03 + f * 0.32;
          o.position.set(ESTOMAGO[0] - 0.03 + dir.x * r, ESTOMAGO[1] - 0.06 + dir.y * r, ESTOMAGO[2] + 0.04 + dir.z * r);
          o.rotation.set(t + i, t * 0.7, 0);
          o.scale.setScalar(0.007 * Math.sin(f * Math.PI) * Math.max(llega * 0.35, sangre));
        }}
      />
      <Particulas t={t} n={700} centro={[0.1, 1.35, 0.1]} tam={[1.2, 1, 1.2]} size={0.006} op={0.5} color="#c8f0ff" />
    </LienzoCola>
  );
};

/** Interior de un vaso sanguíneo: glóbulos rojos y moléculas de agua; el vaso se llena (más volumen). */
export const TomaSangre: React.FC<PropsToma & {marcas: {volumen: number; corazon: number}}> = ({t, marcas}) => {
  const vol = entre(t, marcas.volumen - 0.5, marcas.volumen + 1.5);
  const calma = entre(t, marcas.corazon - 0.3, marcas.corazon + 1.5);
  const {geo, curva} = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 16; i++) pts.push([Math.sin(i * 0.7) * 2.2, Math.cos(i * 0.5) * 1.4, -i * 5]);
    return tuboVariable(pts, (u) => 1.25 + Math.sin(u * 40) * 0.05, 400, 48);
  }, []);
  const mats = useMemo(() => {
    const pared = matOrgano({color: '#6a0a12', color2: '#c0303a', vasos: '#ff6a5a', vasosEsc: 1.2, motas: 0.8, borde: '#5ad8ff', bordeInt: 0.5, rug: 0.3, barniz: 1, opacidad: 0.85});
    pared.side = THREE.BackSide;
    return {
      pared,
      rojo: new THREE.MeshPhysicalMaterial({color: '#b0101a', roughness: 0.35, clearcoat: 0.8, sheen: 0.6, sheenColor: new THREE.Color('#ff6a5a'), emissive: '#3a0004'}),
      agua: brillo('#3ab0ff', 1.0),
    };
  }, []);
  // el latido de la pared se hace más lento y suave con la calma
  const ritmo = 1.6 - calma * 0.45;
  animarMat(mats.pared, t, 0.15 * Math.max(0, Math.sin(t * ritmo * Math.PI * 2)) * (1 - calma * 0.5));
  const L = curva.getLength();
  const u0 = 0.06 + (t * 1.6) / L;
  const cp = curva.getPointAt(Math.min(0.95, u0));
  const ca = curva.getPointAt(Math.min(0.97, u0 + 0.025));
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
    o.position.copy(ref).addScaledVector(lado, Math.cos(ang) * rad).addScaledVector(arriba, Math.sin(ang) * rad);
  };
  const dens = 0.15 + vol * 0.85;
  return (
    <LienzoCola foco={1.2} rango={1.0} niebla={0.09} fondo="#12030a" post={{bloom: 1.1, aberracion: 0.0025}}>
      <Cam pos={[cp.x, cp.y, cp.z]} mira={[ca.x, ca.y, ca.z]} fov={58} rollo={Math.sin(t * 0.4) * 0.08} />
      <ambientLight intensity={0.25} color="#ff6a5a" />
      <pointLight position={[cp.x, cp.y + 0.3, cp.z]} intensity={3.5} distance={9} color="#ffd0c0" />
      <pointLight position={[ca.x, ca.y, ca.z - 4]} intensity={3 + vol * 3} distance={10} color={C_AGUA} />
      <mesh geometry={geo} material={mats.pared} />
      <Enjambre
        geo={geoGlobuloRojo()}
        mat={mats.rojo}
        n={220}
        f={(i, o) => {
          const u = (((rnd(i) + (t * (2.0 + vol * 0.6)) / L) % 1) + 1) % 1;
          situar(u, rnd(i + 1) * Math.PI * 2, 0.15 + rnd(i + 2) * 0.85, o);
          o.rotation.set(t * (0.5 + rnd(i + 3)) + i, t * 0.3 + i * 2, rnd(i) * 3);
          o.scale.setScalar(0.42 + rnd(i + 4) * 0.08);
        }}
      />
      <Enjambre
        geo={geoGotaAgua()}
        mat={mats.agua}
        n={260}
        f={(i, o) => {
          const u = (((rnd(i + 50) + (t * 2.2) / L) % 1) + 1) % 1;
          situar(u, rnd(i + 51) * Math.PI * 2, 0.35 + rnd(i + 52) * 0.75, o);
          o.rotation.set(t * (0.8 + rnd(i)) + i, t * 0.6 + i, t * 0.3);
          o.scale.setScalar(rnd(i + 99) < dens ? 0.1 : 0);
        }}
      />
      <Particulas t={t} n={600} centro={[cp.x, cp.y, cp.z - 4]} tam={[3, 3, 10]} size={0.03} op={0.5} color="#bfe8ff" vel={0.03} />
    </LienzoCola>
  );
};

/* =================================================================== 1 HORA */

/** El cerebro se rehidrata: moléculas de agua que llegan y lo encienden de azul. */
export const TomaCerebro: React.FC<PropsToma & {marcas: {agua: number; rehidrata: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.2 - (t / d) * 0.6, -0.6 + (t / d) * 0.7, 0.4);
  const agua = entre(t, marcas.agua - 0.5, marcas.agua + 0.6);
  const rh = entre(t, marcas.rehidrata - 0.5, marcas.rehidrata + 1.2);
  const mA = useMemo(() => brillo(C_AGUA, 2.4), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.7} post={{bloom: 1}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.15} color="#6a8aff" />
      <directionalLight position={[2, 2, 2]} intensity={1.6} color="#e8f0ff" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color={rh > 0.5 ? '#3ab8ff' : '#9a5aff'} />
      <pointLight position={[0, 0.3, 0.9]} intensity={0.3 + agua * 0.4 + rh * 0.9} distance={2.2} color={C_AGUA} />
      <Cerebro t={t} s={1.2} brillo={1 + rh * 0.6} chispas={10 + rh * 30} />
      {/* moléculas de agua que llegan desde todas partes */}
      <Enjambre
        geo={geoGotaAgua()}
        mat={mA}
        n={150}
        f={(i, o) => {
          const f = (t * (0.25 + rnd(i) * 0.1) + rnd(i + 20)) % 1;
          const dir = new THREE.Vector3(rnd(i + 21) - 0.5, rnd(i + 22) - 0.35, rnd(i + 23) - 0.5).normalize();
          const r = 1.7 * (1 - f) + 0.5;
          o.position.set(dir.x * r, dir.y * r * 0.8, dir.z * r);
          o.rotation.set(t + i, t * 0.6, 0);
          o.scale.setScalar(0.05 * Math.min(1, (1 - f) * 4) * Math.max(agua, rh) * (0.4 + 0.6 * entre(t, 0, 1)));
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#c0e0ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#6ab8ff" int={0.045} />
    </LienzoCola>
  );
};

/** Neuronas: señales de concentración (cian) y ánimo (oro); los pinchazos del dolor de cabeza se apagan. */
export const TomaNeuronas: React.FC<PropsToma & {marcas: {concentracion: number; animo: number; dolor: number}}> = ({t, d, marcas}) => {
  const neuronas = useMemo(
    () =>
      [
        [0, 0, 0],
        [-1.6, 0.9, -1.2],
        [1.7, 0.6, -1.0],
        [-0.9, -1.3, -0.8],
        [1.2, -1.2, -1.6],
        [0.3, 1.6, -2.2],
      ].map((p, i) => ({p: p as V3, geo: geoNeurona(i + 3)})),
    [],
  );
  const mats = useMemo(
    () => ({
      neurona: matOrgano({color: '#3a5aa8', color2: '#6a8ae8', motas: 3, borde: '#aad8ff', bordeInt: 1.3, rug: 0.35, barniz: 0.8, emisivo: '#0a1a3a'}),
      foco: brillo(C_AGUA, 3),
      oro: brillo('#ffd86a', 3),
      dolor: brillo('#ff4a3a', 2.4),
    }),
    [],
  );
  const foco = entre(t, marcas.concentracion - 0.5, marcas.concentracion + 0.8);
  const animo = entre(t, marcas.animo - 0.4, marcas.animo + 0.8);
  const alivio = entre(t, marcas.dolor - 0.1, marcas.dolor + 1.6);
  animarMat(mats.neurona, t, 0.2 + foco * 0.35, (1 - alivio) * 0.3);
  const pos = orbita([0, 0, -0.5], 3.2 - (t / d) * 0.9, -0.4 + (t / d) * 0.6, 0.3);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  const pincho = useMemo(() => new THREE.TetrahedronGeometry(1, 0), []);
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1], pos[2] + 0.5)} rango={1.2} niebla={0.12} fondo="#03050c" post={{bloom: 1.2, aberracion: 0.002}}>
      <Cam pos={suma(pos, mano(t, 8 - alivio * 5))} mira={[0, 0, -0.5]} fov={38} />
      <ambientLight intensity={0.2} color="#7a9aff" />
      <directionalLight position={[2, 2, 3]} intensity={0.87} color="#e0f0ff" />
      <directionalLight position={[-3, 1, -2]} intensity={1.49} color={alivio > 0.5 ? '#3ab8ff' : '#ff4a4a'} />
      <pointLight position={[0, 0.5, 1.5]} intensity={foco * 1.2} distance={4} color={C_AGUA} />
      {neuronas.map((n, i) => (
        <mesh key={i} geometry={n.geo} material={mats.neurona} position={n.p} rotation={[i, i * 2, 0]} />
      ))}
      {/* señales que viajan entre neuronas: cian (concentración) y oro (ánimo) */}
      {[mats.foco, mats.oro].map((m, j) => (
        <Enjambre
          key={j}
          geo={esf}
          mat={m}
          n={90}
          f={(i, o) => {
            const a = neuronas[(i + j) % neuronas.length].p;
            const b = neuronas[(i * 5 + 2 + j) % neuronas.length].p;
            const f = (t * (0.3 + rnd(i + j * 40) * 0.25) + rnd(i + 3 + j * 40)) % 1;
            const desv = (rnd(i + 7 + j * 40) - 0.5) * 0.5;
            o.position.set(a[0] + (b[0] - a[0]) * f + desv, a[1] + (b[1] - a[1]) * f + Math.sin(f * Math.PI) * 0.35, a[2] + (b[2] - a[2]) * f - desv);
            o.scale.setScalar(0.03 * Math.sin(f * Math.PI) * (j ? animo : 0.25 + foco * 0.75));
          }}
        />
      ))}
      {/* dolor de cabeza: puntas rojas que vibran y se apagan */}
      <Enjambre
        geo={pincho}
        mat={mats.dolor}
        n={60}
        f={(i, o) => {
          const n = neuronas[i % neuronas.length].p;
          const dir = new THREE.Vector3(rnd(i + 1) - 0.5, rnd(i + 2) - 0.5, rnd(i + 3) - 0.5).normalize();
          const r = 0.45 + rnd(i + 4) * 0.5 + Math.sin(t * 9 + i) * 0.03;
          o.position.set(n[0] + dir.x * r, n[1] + dir.y * r, n[2] + dir.z * r);
          o.rotation.set(t * 3 + i, t * 2, i);
          o.scale.setScalar(0.065 * Math.max(0, 1 - alivio * 1.2 + rnd(i + 5) * 0.2) * (0.75 + 0.25 * Math.sin(t * 6 + i)));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, -0.5]} tam={[6, 5, 5]} size={0.025} op={0.45} color="#c8e8ff" />
    </LienzoCola>
  );
};

/** Riñones: la sangre entra, se filtra; el agua vuelve y los desechos bajan por los uréteres. */
export const TomaRinones: React.FC<PropsToma & {marcas: {filtran: number; desechos: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, -0.05, 0], 3.9 - (t / d) * 0.5, -0.35 + (t / d) * 0.55, 0.25);
  const mats = useMemo(() => ({agua: brillo(C_AGUA, 1.8), sangre: brillo(C_SANGRE, 1.8), desecho: brillo(C_DESECHO, 2.2)}), []);
  const filtra = entre(t, marcas.filtran - 0.4, marcas.filtran + 0.6);
  const sale = entre(t, marcas.desechos - 0.5, marcas.desechos + 0.6);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 8, 6), []);
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1] + 0.05, pos[2])} rango={0.7} niebla={0.18} post={{bloom: 1, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, -0.05, 0]} fov={36} />
      <ambientLight intensity={0.2} color="#8ab0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.24} color="#ffe0c0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#3a9aff" />
      <pointLight position={[0, 0.1, 0.9]} intensity={0.3 + filtra * 0.9} distance={2.2} color={C_AGUA} />
      <Rinones t={t} s={0.62} />
      {/* sangre que llega por la arteria y entra en cada riñón */}
      <Enjambre
        geo={esf}
        mat={mats.sangre}
        n={90}
        f={(i, o) => {
          const l = i % 2 ? 1 : -1;
          const f = (t * 0.35 + rnd(i)) % 1;
          const y = 1.1 - Math.min(f, 0.5) * 2.2;
          const x = f < 0.5 ? 0.012 : l * (f - 0.5) * 2 * 0.36;
          o.position.set(x + (rnd(i + 1) - 0.5) * 0.03, f < 0.5 ? y : 0.0 + (rnd(i + 2) - 0.5) * 0.04, -0.05 + (rnd(i + 3) - 0.5) * 0.03);
          o.scale.setScalar(0.018 * (f < 0.95 ? 1 : 0) * (0.5 + filtra * 0.5));
        }}
      />
      {/* agua limpia que vuelve a la sangre (sube) */}
      <Enjambre
        geo={geoGotaAgua()}
        mat={mats.agua}
        n={70}
        f={(i, o) => {
          const l = i % 2 ? 1 : -1;
          const f = (t * 0.3 + rnd(i + 7)) % 1;
          const a = rnd(i + 5) * Math.PI * 2;
          o.position.set(l * (0.36 - f * 0.3) + Math.cos(a) * 0.08, (rnd(i + 6) - 0.5) * 0.3 + f * 0.9, 0.12 + Math.sin(a) * 0.06);
          o.rotation.set(t + i, t, 0);
          o.scale.setScalar(0.035 * Math.sin(f * Math.PI) * filtra);
        }}
      />
      {/* desechos (orina) que bajan por los uréteres */}
      <Enjambre
        geo={esf}
        mat={mats.desecho}
        n={70}
        f={(i, o) => {
          const f = (t * 0.32 + rnd(i)) % 1;
          const l = i % 2 ? 1 : -1;
          o.position.set(l * 0.28 + (rnd(i + 1) - 0.5) * 0.05 - l * f * 0.12, -0.25 - f * 1.2, (rnd(i + 2) - 0.5) * 0.06);
          o.scale.setScalar(0.022 * Math.sin(f * Math.PI) * sale);
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#a8d8ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#7ac8ff" int={0.04} />
    </LienzoCola>
  );
};

/* =================================================================== 1 DÍA */

/** Tubo de ensayo: la orina pasa de oscura a clara. */
export const TomaOrina: React.FC<PropsToma & {marcas: {clara: number}}> = ({t, d, marcas}) => {
  const clara = entre(t, marcas.clara - 0.4, marcas.clara + 1.8);
  const pos = orbita([0, 0.5, 0], 2.1 - (t / d) * 0.35, -0.5 + (t / d) * 0.5, 0.15);
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1] - 0.5, pos[2])} rango={0.5} niebla={0.15} post={{bloom: 0.9, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 2))} mira={[0, 0.48, 0]} fov={32} />
      <ambientLight intensity={0.25} color="#8ab0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.4} color="#fff4e0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#3a9aff" />
      <pointLight position={[0, 0.4, -0.5]} intensity={1.2} distance={2} color={clara > 0.5 ? '#fff4b0' : '#ffb040'} />
      <Probeta t={t} p={[0, 0, 0]} r={[0, t * 0.15, 0.05]} s={1} clara={clara} />
      <Particulas t={t} n={500} centro={[0, 0.5, 0]} tam={[2.5, 2, 2.5]} size={0.012} op={0.5} color={clara > 0.5 ? '#c8f0ff' : '#ffd8a0'} />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#8ad0ff" int={0.04} />
    </LienzoCola>
  );
};

/** Cuerpo con calor: suda (gotas sobre la piel) y se enfría (de naranja a azul). */
export const TomaSudor: React.FC<PropsToma & {marcas: {calor: number; sudas: number; refrescas: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.55, 1.2, 2.2], mira: [0, 1.1, 0], fov: 34},
    {t: d, pos: [0.32, 1.3, 1.25], mira: [0.0, 1.22, 0], fov: 34},
  ]);
  const calor = entre(t, marcas.calor - 0.4, marcas.calor + 0.6) * (1 - entre(t, marcas.refrescas - 0.2, marcas.refrescas + 1.2));
  const suda = entre(t, marcas.sudas - 0.4, marcas.sudas + 0.8);
  const frio = entre(t, marcas.refrescas - 0.2, marcas.refrescas + 1.2);
  const mats = useMemo(
    () => ({
      gota: new THREE.MeshPhysicalMaterial({color: '#d8f6ff', emissive: '#3ab8ff', emissiveIntensity: 0.9, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9}),
      calor: brillo(C_CALOR, 2),
    }),
    [],
  );
  const pts = puntosPiel();
  const giro = -0.1 + t * 0.015;
  const esf = useMemo(() => new THREE.SphereGeometry(1, 8, 6), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2, bloom: 1}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo calido={calor} frio={frio} />
      <pointLight position={[0, 1.2, 0.6]} intensity={calor * 1.2 + frio * 0.8} distance={2} color={calor > frio ? C_CALOR : C_AGUA} />
      <CuerpoHombre t={t} piel={0.35 * (1 - frio * 0.4)} holo={0.6} esqueleto={0.25} vasos={0.5 + calor * 0.5} organos={0.4} giro={giro} />
      {/* gotas de sudor sobre la piel que resbalan */}
      <group rotation={[0, giro, 0]}>
        <Enjambre
          geo={geoGota()}
          mat={mats.gota}
          n={pts.length}
          f={(i, o) => {
            const q = pts[i];
            const f = (t * (0.08 + rnd(i) * 0.06) + rnd(i + 1)) % 1;
            o.position.copy(q.p).addScaledVector(q.n, 0.006);
            o.position.y -= f * 0.06;
            const on = entre(t, marcas.sudas - 0.3 + rnd(i + 2) * 1.2, marcas.sudas + 0.3 + rnd(i + 2) * 1.2);
            o.scale.set(0.012, 0.017, 0.012);
            o.scale.multiplyScalar(on * (rnd(i + 3) < 0.7 ? 1 : 0) * (1 - frio * 0.4));
          }}
        />
      </group>
      {/* ondas de calor que suben del cuerpo */}
      <Enjambre
        geo={esf}
        mat={mats.calor}
        n={120}
        f={(i, o) => {
          const f = (t * (0.25 + rnd(i) * 0.15) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          o.position.set(Math.cos(a) * (0.18 + rnd(i + 3) * 0.12), 0.6 + f * 1.3, Math.sin(a) * 0.14 + 0.04);
          o.scale.setScalar(0.008 * Math.sin(f * Math.PI) * calor);
        }}
      />
      {/* vapor fresco cuando el sudor se evapora */}
      <Particulas t={t} n={500} centro={[0, 1.2, 0.1]} tam={[0.8, 1.2, 0.5]} size={0.012} op={0.6 * suda * (0.3 + frio)} color="#d8f6ff" vel={0.12} />
      <Particulas t={t} n={800} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color={calor > 0.4 ? '#ffd0b0' : '#c8f0ff'} />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color={calor > 0.4 ? '#ff9a5a' : '#5ac8ff'} int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 1 SEMANA */

/** Intestinos: el agua los recorre y las ondas de movimiento se vuelven regulares. */
export const TomaIntestino: React.FC<PropsToma & {marcas: {blandas: number; regularidad: number}}> = ({t, d, marcas}) => {
  const ESC = 2.6;
  const pos = orbita([0, 0, 0], 2.1 - (t / d) * 0.3, -0.5 + (t / d) * 0.7, 0.15);
  const agua = entre(t, marcas.blandas - 0.8, marcas.blandas + 0.6);
  const reg = entre(t, marcas.regularidad - 0.6, marcas.regularidad + 0.8);
  const mA = useMemo(() => brillo(C_AGUA, 2.2), []);
  // ondas de movimiento intestinal: irregulares al principio, regulares después
  const onda = (1 - reg) * Math.max(0, Math.sin(t * 1.3 + Math.sin(t * 3.1) * 1.5)) * 0.4 + reg * (0.5 + 0.5 * Math.sin(t * 2.4));
  const k = 1 + onda * 0.025;
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.6} niebla={0.18} post={{bloom: 0.9, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 2))} mira={[0, -0.02, 0]} fov={36} />
      <ambientLight intensity={0.15} color="#ffb080" />
      <directionalLight position={[2, 2, 2]} intensity={1.3} color="#ffe0c8" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#3a9aff" />
      <pointLight position={[0, 0, 0.8]} intensity={0.3 + agua * 0.9 + onda * 0.3} distance={2} color={C_AGUA} />
      <group scale={[ESC * k, ESC / k, ESC * k]}>
        <Intestinos t={t} />
      </group>
      {/* moléculas de agua que recorren el marco del intestino grueso */}
      <Enjambre
        geo={geoGotaAgua()}
        mat={mA}
        n={160}
        f={(i, o) => {
          const f = (t * (0.07 + reg * 0.05) + rnd(i)) % 1;
          // recorrido en marco: sube por la derecha, cruza arriba y baja por la izquierda
          const a = -Math.PI / 2 - 0.6 + f * (Math.PI * 2 - 1.2);
          const R = 0.105 * ESC;
          o.position.set(-Math.cos(a) * R * 1.05 + (rnd(i + 1) - 0.5) * 0.04, Math.sin(a) * R * 0.95 + 0.02 * ESC + (rnd(i + 2) - 0.5) * 0.04, 0.03 * ESC + 0.04 + (rnd(i + 3) - 0.5) * 0.05);
          o.rotation.set(t + i, t * 0.5, 0);
          o.scale.setScalar(0.016 * agua);
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#ffd0b0" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#8ad0ff" int={0.04} />
    </LienzoCola>
  );
};

/** Rodilla: el cartílago entre los huesos se llena de agua y amortigua cada movimiento. */
export const TomaRodilla: React.FC<PropsToma & {marcas: {cartilago: number; agua: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.9 - (t / d) * 0.8, 1.15 + (t / d) * 0.35, 0.2);
  const cart = entre(t, marcas.cartilago - 0.5, marcas.cartilago + 0.6);
  const agua = entre(t, marcas.agua - 0.6, marcas.agua + 0.8);
  const flex = 0.35 + 0.35 * Math.sin(t * 1.6);
  const mA = useMemo(() => brillo(C_AGUA, 2.4), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.6} niebla={0.15} post={{bloom: 1, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 2))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.2} color="#8ab0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.4} color="#fff4e0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#3a9aff" />
      <pointLight position={[0, 0, 0.7]} intensity={0.4 + cart * 0.6 + agua * 0.8} distance={2} color={C_AGUA} />
      <Rodilla t={t} flex={flex} agua={0.3 + 0.35 * cart + 0.35 * agua} />
      {/* moléculas de agua que entran en el cartílago */}
      <Enjambre
        geo={geoGotaAgua()}
        mat={mA}
        n={120}
        f={(i, o) => {
          const f = (t * (0.3 + rnd(i) * 0.15) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          const r = 0.9 * (1 - f) + 0.12;
          o.position.set(Math.cos(a) * r, (rnd(i + 3) - 0.5) * 0.25 * (1 - f) + (i % 2 ? 0.1 : -0.1) * f, Math.sin(a) * r * 0.8);
          o.rotation.set(t + i, t * 0.6, 0);
          o.scale.setScalar(0.03 * Math.min(1, (1 - f) * 4) * Math.max(cart * 0.4, agua));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#d0f0ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#8ad0ff" int={0.04} />
    </LienzoCola>
  );
};

/* =================================================================== 1 MES */

/** Riñones con cristales (piedras) que el agua diluye hasta que desaparecen. */
export const TomaPiedras: React.FC<PropsToma & {marcas: {diluida: number; piedras: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, -0.05, 0], 3.0 - (t / d) * 0.6, 0.35 - (t / d) * 0.5, 0.2);
  const diluye = entre(t, marcas.diluida - 0.5, marcas.diluida + 0.8);
  const baja = entre(t, marcas.piedras - 0.8, marcas.piedras + 1.6);
  const mats = useMemo(() => ({agua: brillo(C_AGUA, 1.8), piedra: new THREE.MeshPhysicalMaterial({color: '#e8a040', emissive: C_PIEDRA, emissiveIntensity: 0.7, roughness: 0.25, clearcoat: 1, metalness: 0.1})}), []);
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1] + 0.05, pos[2])} rango={0.7} niebla={0.18} post={{bloom: 1, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, -0.05, 0]} fov={36} />
      <ambientLight intensity={0.2} color="#8ab0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.24} color="#ffe0c0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#3a9aff" />
      <pointLight position={[0, 0.1, 0.9]} intensity={0.3 + diluye * 0.9} distance={2.2} color={C_AGUA} />
      <pointLight position={[0.36, 0, 0.4]} intensity={(1 - baja) * 0.6} distance={0.8} color={C_PIEDRA} />
      <pointLight position={[-0.36, 0, 0.4]} intensity={(1 - baja) * 0.6} distance={0.8} color={C_PIEDRA} />
      <Rinones t={t} s={0.62} />
      {/* cristales dentro de cada riñón: se encogen cuando la orina está diluida */}
      <Enjambre
        geo={geoCristal()}
        mat={mats.piedra}
        n={22}
        f={(i, o) => {
          const l = i % 2 ? 1 : -1;
          const a = rnd(i + 1) * Math.PI * 2;
          o.position.set(l * 0.36 + Math.cos(a) * 0.06 * rnd(i + 2), (rnd(i + 3) - 0.5) * 0.3, 0.12 + Math.sin(a) * 0.03);
          o.rotation.set(t * 0.3 + i, t * 0.2 + i, i);
          const vivo = 1 - entre(t, marcas.piedras - 0.6 + rnd(i + 4) * 1.4, marcas.piedras + 0.2 + rnd(i + 4) * 1.4);
          o.scale.setScalar((0.035 + rnd(i + 5) * 0.035) * vivo);
        }}
      />
      {/* agua que pasa por los riñones y arrastra */}
      <Enjambre
        geo={geoGotaAgua()}
        mat={mats.agua}
        n={140}
        f={(i, o) => {
          const l = i % 2 ? 1 : -1;
          const f = (t * 0.3 + rnd(i)) % 1;
          const y = 0.35 - f * 1.6;
          const x = l * (0.36 - Math.max(0, -y - 0.2) * 0.1) + (rnd(i + 1) - 0.5) * (y > -0.25 ? 0.2 : 0.05);
          o.position.set(x, y, 0.1 + (rnd(i + 2) - 0.5) * 0.12);
          o.rotation.set(t + i, t, 0);
          o.scale.setScalar(0.035 * Math.sin(f * Math.PI) * (0.2 + diluye * 0.8));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#a8d8ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#7ac8ff" int={0.04} />
    </LienzoCola>
  );
};

/** Estómago que se llena de agua antes de comer: se estira y avisa de que está lleno. */
export const TomaEstomago: React.FC<PropsToma & {marcas: {vaso: number; lleno: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0.05, 0], 3.3 - (t / d) * 0.5, -0.55 + (t / d) * 0.7, 0.25);
  const llena = entre(t, marcas.vaso - 0.3, marcas.lleno + 0.4);
  const lleno = entre(t, marcas.lleno - 0.3, marcas.lleno + 0.8);
  const nivel = -0.24 + llena * 0.34;
  const mats = useMemo(() => {
    const pared = matOrgano({color: '#d8907a', color2: '#f0bca0', vasos: '#a8384a', vasosEsc: 4.5, motas: 5, borde: '#5ad8ff', bordeInt: 1.2, ondula: 0.006, rug: 0.4, barniz: 1, opacidad: 0.38});
    pared.side = THREE.DoubleSide;
    pared.depthWrite = false;
    const plano = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    const liquido = new THREE.MeshPhysicalMaterial({color: '#4ac0ff', emissive: '#1a7ac0', emissiveIntensity: 0.8, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.6, clippingPlanes: [plano], side: THREE.DoubleSide});
    return {pared, liquido, plano, burbuja: brillo('#e0f8ff', 1.8), señal: brillo('#7dffb0', 2.6)};
  }, []);
  animarMat(mats.pared, t, lleno * 0.3);
  mats.plano.constant = nivel;
  const {geo} = geoEstomago();
  const est = 1 + llena * 0.06 + Math.sin(t * 1.4) * 0.012;
  const esf = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.6} niebla={0.22} post={{bloom: 0.95, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 2))} mira={[-0.04, 0.02, 0]} fov={34} />
      <ambientLight intensity={0.12} color="#80c0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.3} color="#ffe2c8" />
      <directionalLight position={[-2, 1, -2]} intensity={1.9} color="#3a9aff" />
      <pointLight position={[0, -0.05, 0.6]} intensity={0.6 + llena * 0.8} distance={1.6} color={C_AGUA} />
      <pointLight position={[0, 0.4, 0.5]} intensity={lleno * 1.0} distance={1.6} color="#7dffb0" />
      <group scale={[est, 1 + llena * 0.03, est]}>
        <mesh geometry={geo} material={mats.liquido} scale={0.92} renderOrder={1} />
        <mesh geometry={geo} material={mats.pared} renderOrder={2} />
      </group>
      {/* chorro de agua que entra por arriba */}
      <Enjambre
        geo={esf}
        mat={mats.burbuja}
        n={60}
        f={(i, o) => {
          const f = (t * 0.6 + rnd(i)) % 1;
          o.position.set(-0.12 + (rnd(i + 1) - 0.5) * 0.04 + f * 0.05, 0.62 - f * (0.62 - nivel), 0.02 + (rnd(i + 2) - 0.5) * 0.04);
          o.scale.setScalar(0.012 * (1 - lleno * 0.8) * entre(t, marcas.vaso - 0.5, marcas.vaso));
        }}
      />
      {/* señal de saciedad: anillos verdes que suben hacia el cerebro */}
      <Enjambre
        geo={esf}
        mat={mats.señal}
        n={60}
        f={(i, o) => {
          const f = (t * 0.4 + rnd(i)) % 1;
          const a = rnd(i + 3) * Math.PI * 2;
          o.position.set(Math.cos(a) * (0.32 - f * 0.25), 0.1 + f * 1.2, Math.sin(a) * (0.22 - f * 0.18));
          o.scale.setScalar(0.012 * Math.sin(f * Math.PI) * lleno);
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#b0e0ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#70c0ff" int={0.045} />
    </LienzoCola>
  );
};

/** Botella de refresco frente a un vaso de agua: el azúcar desaparece cuando cambias uno por otro. */
export const TomaRefresco: React.FC<PropsToma & {marcas: {refrescos: number; agua: number; calorias: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.0, 0.16, 1.08], mira: [0.0, 0.11, 0], fov: 34},
    {t: d, pos: [0.08, 0.18, 0.95], mira: [0.0, 0.1, 0], fov: 34},
  ]);
  const cambio = entre(t, marcas.agua - 0.3, marcas.agua + 0.9);
  const sinAzucar = entre(t, marcas.calorias - 0.4, marcas.calorias + 1.2);
  const mats = useMemo(() => ({azucar: new THREE.MeshPhysicalMaterial({color: '#ffffff', emissive: '#ffe8d0', emissiveIntensity: 0.5, roughness: 0.6, transparent: true})}), []);
  mats.azucar.opacity = 1 - sinAzucar;
  const cubo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const xB = -0.075 - cambio * 0.01;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.45} niebla={0.15} post={{bokeh: 2.5, bloom: 0.9}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.18} color="#8ab0ff" />
      <directionalLight position={[1.5, 2, 2]} intensity={1.4} color="#fff0e0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#3a9aff" />
      <pointLight position={[-0.15, 0.25, 0.3]} intensity={(1 - cambio) * 0.5} distance={0.8} color="#ff4a2a" />
      <pointLight position={[0.13, 0.2, 0.3]} intensity={0.3 + cambio * 0.9} distance={0.8} color={C_AGUA} />
      <Botella t={t} p={[xB, 0, 0]} r={[0, 0.3 + t * 0.05, 0]} s={0.25 * (1 - cambio * 0.2)} op={1 - cambio * 0.6} />
      <VasoAgua t={t} p={[0.075, 0, 0.03]} s={0.13 * (0.85 + cambio * 0.25)} brillo={0.6 + cambio * 1.2} />
      {/* terrones de azúcar del refresco: se apilan junto a la botella y se desvanecen */}
      <Enjambre
        geo={cubo}
        mat={mats.azucar}
        n={14}
        f={(i, o) => {
          const fila = Math.floor(i / 5);
          const col = i % 5;
          const cae = entre(t, marcas.refrescos - 0.2 + i * 0.07, marcas.refrescos + 0.3 + i * 0.07);
          const x = -0.06 + col * 0.026 + (fila % 2) * 0.013;
          o.position.set(x, 0.011 + fila * 0.022 + (1 - cae) * 0.25, 0.11);
          o.rotation.set(0, (rnd(i) - 0.5) * 0.4, 0);
          o.scale.setScalar(0.02 * cae * (1 - sinAzucar * 0.6));
        }}
      />
      <Suelo color={cambio > 0.5 ? C_AGUA : '#ff6a4a'} />
      <Particulas t={t} n={500} centro={[0, 0.2, 0]} tam={[1.5, 0.8, 1.5]} size={0.006} op={0.5} color="#d0f0ff" />
      <Haz p={[0, 1.6, -0.5]} r={[0.35, 0, 0]} largo={2} ancho={0.8} color="#7ac8ff" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== FINAL */

/** El cuerpo con su vaso de agua: vuelve la piel y la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.3, 1.3, 1.4], mira: [0.05, 1.15, 0], fov: 33},
    {t: d, pos: [0.75, 1.1, 3.6], mira: [0.05, 0.98, 0], fov: 34},
  ]);
  const piel = entre(t, 1.5, 4.5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} frio={1} />
      <CuerpoHombre t={t} piel={piel} holo={(1 - piel) * 0.8} esqueleto={(1 - piel) * 0.35} vasos={1 - piel} organos={1 - piel} giro={-0.15 + t * 0.012} />
      <VasoEnMano t={t} brillo={1.2} />
      <Suelo color={C_AGUA} />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#c8f0ff" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#5ac8ff" int={0.05} />
    </LienzoCola>
  );
};

void C_AGUA2;
void C_AZUCAR;
