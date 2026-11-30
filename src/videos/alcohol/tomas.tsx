import React, {useMemo} from 'react';
import * as THREE from 'three';
import {geoAcidoGraso, geoGlucosa, geoNeurona} from '../ayuno/anatomia';
import {Cam, Cerebro, Enjambre, entre, Estomago, Haz, Higado, mano, orbita, Particulas, Rinones, rnd, ruta, suma, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {geoGota, MANO} from '../cola/hombre';
import {brillo, CuerpoHombre, LienzoCola, Suelo, VasoAgua} from '../cola/objetos';
import {C_ADH, C_AGUA, C_ALCOHOL, C_SANO, Cerveza, Copa, geoADH, geoEtanol, geoGotaAgua} from './objetos';

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si dejas el alcohol durante 30 días?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 */
export type PropsToma = {t: number; d: number};
export {C_ADH, C_AGUA, C_ALCOHOL, C_SANO};

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const HIG: V3 = [-0.04, 1.165, 0.02];

/** Iluminación de quirófano virtual para el cuerpo completo. */
const LucesCuerpo: React.FC<{piel?: number; calido?: number; rojo?: number}> = ({piel = 0, calido = 0, rojo = 0}) => (
  <>
    <ambientLight intensity={0.07 + piel * 0.05} color="#4a6aaa" />
    <directionalLight position={[-2, 3, -3]} intensity={1.7} color={rojo > 0.5 ? '#ff6a5a' : '#5ab0ff'} />
    <directionalLight position={[2.5, 2, -2]} intensity={1.1} color="#8a6aff" />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.5 + piel * 0.9 + calido * 0.6} color="#ffe2cc" />
    <spotLight position={[0.2, 3.2, 1.2]} angle={0.5} penumbra={0.8} intensity={piel * 4 + calido * 1.5} distance={6} color="#fff0e0" />
  </>
);

/** Copa sujeta en la mano derecha. */
const enDedos = (): V3 => [MANO[0] + 0.004, MANO[1] - 0.052, MANO[2] + 0.055];

/* =================================================================== INTRODUCCIÓN */

/** Hombre con una copa de vino; el cuerpo se vuelve transparente y se enciende el hígado. */
export const TomaIntro: React.FC<PropsToma & {marcas: {ultima: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.66, 0.98, 1.15], mira: [0.34, 0.84, 0.05], fov: 32},
    {t: 3.0, pos: [0.6, 1.1, 2.3], mira: [0.14, 1.05, 0], fov: 34},
    {t: d, pos: [0.12, 1.22, 0.95], mira: [-0.02, 1.17, 0], fov: 33},
  ]);
  const piel = 1 - entre(t, 2.8, 5.8);
  const holo = entre(t, 3, 6) * 0.85;
  const bebe = entre(t, marcas.ultima - 0.4, marcas.ultima + 1.2);
  const luz = entre(t, 3.6, 6) * (0.6 + 0.4 * Math.sin(t * 3));
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={t < 3 ? 0.4 : 0.6} niebla={0.12} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} />
      <CuerpoHombre t={t} piel={piel} holo={holo} esqueleto={entre(t, 3.2, 6)} vasos={entre(t, 3.5, 6.2)} organos={entre(t, 3, 5.5)} luzHigado={luz} giro={-0.12 + t * 0.012} />
      <Copa t={t} p={enDedos()} r={[0.12, 0, 0.05]} s={0.17} nivel={0.65 - bebe * 0.55} />
      <pointLight position={[MANO[0] + 0.05, MANO[1] + 0.05, MANO[2] + 0.25]} intensity={0.35} distance={0.6} color="#ff7a8a" />
      <Suelo color="#ffb050" />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#ffd8b0" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#ffb070" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 24 HORAS */

/** Acercamiento al hígado dentro del cuerpo: el alcohol desaparece y el órgano se calma. */
export const TomaHigado: React.FC<PropsToma & {marcas: {descansa: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [-0.5, 1.3, 1.25], mira: [-0.02, 1.18, 0], fov: 34},
    {t: d, pos: [-0.16, 1.2, 0.3], mira: [-0.045, 1.165, 0.02], fov: 32},
  ]);
  const calma = entre(t, marcas.descansa - 0.3, marcas.descansa + 1.4);
  const mE = useMemo(() => brillo(C_ALCOHOL, 2.4), []);
  const luz = (1 - calma) * (0.7 + 0.3 * Math.sin(t * 6)) + calma * 0.35;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.25} niebla={0.15} post={{bokeh: 2.5, bloom: 0.9}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo />
      <CuerpoHombre t={t} piel={0} holo={0.6} esqueleto={0.35} vasos={0.8} luzHigado={luz} />
      <Enjambre
        geo={geoEtanol()}
        mat={mE}
        n={50}
        f={(i, o) => {
          const f = (t * 0.35 + rnd(i)) % 1;
          const a = rnd(i + 1) * Math.PI * 2;
          const r = 0.14 * (1 - f) + 0.02;
          o.position.set(HIG[0] + Math.cos(a) * r, HIG[1] + (rnd(i + 2) - 0.5) * 0.06 - (1 - f) * 0.05, HIG[2] + 0.01 + Math.sin(a) * r * 0.6);
          o.rotation.set(t * 2 + i, t, 0);
          const vive = 1 - entre(t, marcas.descansa - 0.8 + rnd(i + 3) * 0.6, marcas.descansa + rnd(i + 3) * 0.6);
          o.scale.setScalar(0.0075 * Math.min(1, (1 - f) * 4) * vive);
        }}
      />
      <pointLight position={[HIG[0] + 0.05, HIG[1] + 0.02, 0.2]} intensity={calma * 0.25} distance={0.35} color={C_SANO} />
      <Particulas t={t} n={700} centro={[0, 1.2, 0.1]} tam={[1.5, 1, 1.2]} size={0.006} op={0.5} color="#ffd8a0" />
    </LienzoCola>
  );
};

/** Hígado aislado: el etanol entra y se destruye antes que nada; grasas y azúcar esperan su turno. */
export const TomaEtanol: React.FC<PropsToma & {marcas: {alcohol: number; antes: number; toxico: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.1 - (t / d) * 0.5, -0.5 + (t / d) * 0.7, 0.35);
  const mats = useMemo(
    () => ({
      etanol: brillo(C_ALCOHOL, 2.4),
      chispa: brillo('#fff2c0', 4),
      grasa: new THREE.MeshPhysicalMaterial({color: '#d8b04a', emissive: '#5a4010', roughness: 0.4, transparent: true, opacity: 0.55}),
      azucar: new THREE.MeshPhysicalMaterial({color: '#9adcef', emissive: '#1a4a5a', roughness: 0.4, transparent: true, opacity: 0.55}),
    }),
    [],
  );
  const espera = entre(t, marcas.antes - 0.5, marcas.antes + 0.6);
  const toxico = entre(t, marcas.toxico - 0.2, marcas.toxico + 0.4);
  const alerta = toxico * (0.35 + 0.35 * Math.max(0, Math.sin(t * 6)));
  // cada molécula de etanol viaja hasta el hígado y estalla al llegar
  const viaje = (i: number) => (t * 0.42 + rnd(i)) % 1;
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.6} niebla={0.2} post={{bloom: 0.95, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, 0.02, 0]} fov={34} />
      <ambientLight intensity={0.18} color="#ff9a6a" />
      <directionalLight position={[2, 2, 1.5]} intensity={1.24} color="#ffd8b0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color={toxico > 0.5 ? '#ff5a3a' : '#ffaa3a'} />
      <pointLight position={[0.2, 0.3, 1.0]} intensity={0.6 + alerta * 1.4} distance={2.2} color="#ff8a3a" />
      <Higado t={t} s={0.9} borde="#ffb050" op={0.72} alerta={alerta} />
      <Enjambre
        geo={geoEtanol()}
        mat={mats.etanol}
        n={44}
        f={(i, o) => {
          const f = viaje(i);
          const a = rnd(i + 1) * Math.PI * 2;
          const r = 1.5 * (1 - f) + 0.32;
          o.position.set(Math.cos(a) * r, (rnd(i + 2) - 0.5) * 0.5 * (1 - f) + 0.02, Math.sin(a) * r * 0.7);
          o.rotation.set(t * 1.6 + i, t, 0);
          o.scale.setScalar(0.06 * Math.min(1, (1 - f) * 5) * entre(t, marcas.alcohol - 1.2, marcas.alcohol));
        }}
      />
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 10, 8), [])}
        mat={mats.chispa}
        n={44}
        f={(i, o) => {
          const f = viaje(i);
          const a = rnd(i + 1) * Math.PI * 2;
          o.position.set(Math.cos(a) * 0.32, 0.02, Math.sin(a) * 0.32 * 0.7);
          const k = f > 0.88 ? Math.sin(((f - 0.88) / 0.12) * Math.PI) : 0;
          o.scale.setScalar(0.018 * k * entre(t, marcas.alcohol - 1.2, marcas.alcohol));
        }}
      />
      {/* grasas y azúcar: dan vueltas lejos, esperando */}
      <Enjambre
        geo={geoAcidoGraso()}
        mat={mats.grasa}
        n={12}
        f={(i, o) => {
          const a = rnd(i) * Math.PI * 2 + t * 0.12;
          const r = 1.15 + rnd(i + 1) * 0.3;
          o.position.set(Math.cos(a) * r, 0.45 + (rnd(i + 2) - 0.5) * 0.3, Math.sin(a) * r * 0.8);
          o.rotation.set(i, t * 0.2 + i, 0.3);
          o.scale.setScalar(0.05 * espera);
        }}
      />
      <Enjambre
        geo={geoGlucosa()}
        mat={mats.azucar}
        n={12}
        f={(i, o) => {
          const a = rnd(i + 30) * Math.PI * 2 - t * 0.1;
          const r = 1.2 + rnd(i + 31) * 0.3;
          o.position.set(Math.cos(a) * r, -0.4 + (rnd(i + 32) - 0.5) * 0.3, Math.sin(a) * r * 0.8);
          o.rotation.set(t * 0.3 + i, i, 0);
          o.scale.setScalar(0.07 * espera);
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#ffc070" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#ffc070" int={0.045} />
    </LienzoCola>
  );
};

/** Riñones: pierden agua mientras el alcohol bloquea la hormona; luego la hormona llega y la retienen. */
export const TomaRinones: React.FC<PropsToma & {marcas: {agua: number; hormona: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, -0.05, 0], 3.9 - (t / d) * 0.5, -0.35 + (t / d) * 0.55, 0.25);
  const mats = useMemo(() => ({agua: brillo(C_AGUA, 1.8), adh: brillo(C_ADH, 2.4), etanol: brillo(C_ALCOHOL, 2.2)}), []);
  const llega = entre(t, marcas.hormona - 0.2, marcas.hormona + 2.0);
  const perdida = 1 - 0.85 * llega;
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1] + 0.05, pos[2])} rango={0.7} niebla={0.18} post={{bloom: 1, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, -0.05, 0]} fov={36} />
      <ambientLight intensity={0.2} color="#8ab0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.24} color="#ffe0c0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.74} color="#ff9a2a" />
      <pointLight position={[0, 0.1, 0.9]} intensity={0.3 + llega * 0.9} distance={2.2} color={C_AGUA} />
      <Rinones t={t} s={0.62} alerta={(1 - llega) * 0.2} />
      {/* agua que se escapa por los uréteres */}
      <Enjambre
        geo={geoGotaAgua()}
        mat={mats.agua}
        n={80}
        f={(i, o) => {
          const f = (t * 0.32 + rnd(i)) % 1;
          const l = i % 2 ? 1 : -1;
          o.position.set(l * 0.3 + (rnd(i + 1) - 0.5) * 0.16, -0.15 - f * 1.3, (rnd(i + 2) - 0.5) * 0.25);
          o.rotation.set(t + i, t * 0.5, 0);
          const vis = rnd(i + 3) < perdida ? 1 : 0;
          o.scale.setScalar(0.05 * Math.sin(f * Math.PI) * vis * entre(t, 0, 0.6));
        }}
      />
      {/* agua retenida: se queda brillando dentro de los riñones */}
      <Enjambre
        geo={geoGotaAgua()}
        mat={mats.agua}
        n={40}
        f={(i, o) => {
          const l = i % 2 ? 1 : -1;
          const a = rnd(i + 5) * Math.PI * 2 + t * 0.5;
          o.position.set(l * 0.36 + Math.cos(a) * 0.12, 0.02 + (rnd(i + 6) - 0.5) * 0.35, Math.sin(a) * 0.08 + 0.1);
          o.rotation.set(t + i, t, 0);
          o.scale.setScalar(0.04 * entre(t, marcas.hormona + 0.4 + rnd(i) * 1.2, marcas.hormona + 1.0 + rnd(i) * 1.2));
        }}
      />
      {/* hormona antidiurética: retenida por el alcohol al principio, luego llega a los riñones */}
      <Enjambre
        geo={geoADH()}
        mat={mats.adh}
        n={14}
        f={(i, o) => {
          const l = i % 2 ? 1 : -1;
          const a = rnd(i) * Math.PI * 2;
          const arriba = new THREE.Vector3(Math.cos(a + t * 0.3) * 0.9, 1.0 + rnd(i + 1) * 0.3, Math.sin(a + t * 0.3) * 0.5);
          const destino = new THREE.Vector3(l * 0.36 + Math.cos(a) * 0.2, (rnd(i + 2) - 0.5) * 0.4, 0.18 + Math.sin(a) * 0.05);
          const k = entre(t, marcas.hormona + rnd(i + 3) * 0.8, marcas.hormona + 1.0 + rnd(i + 3) * 0.8);
          o.position.copy(arriba.lerp(destino, k));
          o.rotation.set(t * 0.6 + i, t * 0.4, 0);
          o.scale.setScalar(0.07);
        }}
      />
      {/* etanol pegado a la hormona, que se va */}
      <Enjambre
        geo={geoEtanol()}
        mat={mats.etanol}
        n={14}
        f={(i, o) => {
          const a = rnd(i) * Math.PI * 2;
          const sale = entre(t, marcas.hormona - 0.6, marcas.hormona + 0.6);
          o.position.set(Math.cos(a + t * 0.3) * (0.9 + sale * 1.2) + 0.08, 1.08 + rnd(i + 1) * 0.3 + sale * 0.6, Math.sin(a + t * 0.3) * 0.5);
          o.rotation.set(t + i, t, 0);
          o.scale.setScalar(0.05 * (1 - sale));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#a8d8ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#7ac8ff" int={0.04} />
    </LienzoCola>
  );
};

/* =================================================================== 3 DÍAS */

/** El cerebro nota el cambio: se enciende y parpadea. */
export const TomaCerebro: React.FC<PropsToma & {marcas: {cambio: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.2 - (t / d) * 0.6, -0.7 + (t / d) * 0.6, 0.45);
  const k = entre(t, marcas.cambio - 0.4, marcas.cambio + 0.8);
  const parpadeo = 1 - k * 0.4 * Math.abs(Math.sin(t * 7) * Math.sin(t * 2.3));
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.6} post={{bloom: 1}}>
      <Cam pos={suma(pos, mano(t, 3 + k * 2))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.15} color="#8a6aff" />
      <directionalLight position={[2, 2, 2]} intensity={1.7 * parpadeo} color="#f0d8ff" />
      <directionalLight position={[-2, 1, -2]} intensity={1.8} color={k > 0.5 ? '#ff6a8a' : '#9a5aff'} />
      <pointLight position={[0, 0.5, 0.8]} intensity={0.6 + k * 0.8} distance={2} color="#ff9aba" />
      <Cerebro t={t} s={1.2} brillo={1 + k * 0.5} chispas={10 + k * 40} alerta={k * (0.25 + 0.25 * Math.max(0, Math.sin(t * 4)))} />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#e0c0ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#b08aff" int={0.045} />
    </LienzoCola>
  );
};

/** Neuronas frenadas por el alcohol; sin él, se disparan demasiado (rebote). */
export const TomaNeuronas: React.FC<PropsToma & {marcas: {frena: number; ahora: number}}> = ({t, d, marcas}) => {
  const neuronas = useMemo(
    () =>
      [
        [0, 0, 0],
        [-1.6, 0.9, -1.2],
        [1.7, 0.6, -1.0],
        [-0.9, -1.3, -0.8],
        [1.2, -1.2, -1.6],
        [0.3, 1.6, -2.2],
      ].map((p, i) => ({p: p as V3, geo: geoNeurona(i + 1)})),
    [],
  );
  const mats = useMemo(
    () => ({
      neurona: matOrgano({color: '#5a3aa8', color2: '#8a6ae8', motas: 3, borde: '#c8aaff', bordeInt: 1.3, rug: 0.35, barniz: 0.8, emisivo: '#1a0a3a'}),
      impulso: brillo('#e8d8ff', 4),
      rapido: brillo('#ff9a6a', 4),
      etanol: brillo(C_ALCOHOL, 2.2),
    }),
    [],
  );
  const activa = entre(t, marcas.ahora - 0.2, marcas.ahora + 0.8);
  animarMat(mats.neurona, t, 0.15 + activa * 0.6 * Math.max(0, Math.sin(t * 11)), activa * 0.35);
  // tiempo de los impulsos: lento con alcohol, muy rápido después
  const tt = t * 0.25 + Math.max(0, t - marcas.ahora) * 1.6 * activa;
  const pos = orbita([0, 0, -0.5], 3.2 - (t / d) * 0.9, -0.4 + (t / d) * 0.6, 0.3);
  const geoImp = useMemo(() => new THREE.SphereGeometry(0.035, 10, 8), []);
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1], pos[2] + 0.5)} rango={1.2} niebla={0.12} fondo="#04030c" post={{bloom: 1.2 + activa * 0.3, aberracion: 0.002}}>
      <Cam pos={suma(pos, mano(t, 10 + activa * 8))} mira={[0, 0, -0.5]} fov={38} />
      <ambientLight intensity={0.2} color="#8a7aff" />
      <directionalLight position={[2, 2, 3]} intensity={0.87} color="#e8e0ff" />
      <directionalLight position={[-3, 1, -2]} intensity={1.49} color={activa > 0.5 ? '#ff6a4a' : '#7a4aff'} />
      {neuronas.map((n, i) => (
        <mesh key={i} geometry={n.geo} material={mats.neurona} position={n.p} rotation={[i, i * 2, 0]} />
      ))}
      {[mats.impulso, mats.rapido].map((m, j) => (
        <Enjambre
          key={j}
          geo={geoImp}
          mat={m}
          n={j === 0 ? 30 : 70}
          f={(i, o) => {
            const a = neuronas[(i + j) % neuronas.length].p;
            const b = neuronas[(i * 3 + 1 + j) % neuronas.length].p;
            const f = (tt * (0.6 + rnd(i + j * 50)) + rnd(i + 5 + j * 50)) % 1;
            o.position.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + Math.sin(f * Math.PI) * 0.2, a[2] + (b[2] - a[2]) * f);
            o.scale.setScalar(Math.sin(f * Math.PI) * (j === 0 ? 1 - activa * 0.6 : activa));
          }}
        />
      ))}
      {/* etanol pegado a las neuronas mientras las frena */}
      <Enjambre
        geo={geoEtanol()}
        mat={mats.etanol}
        n={36}
        f={(i, o) => {
          const n = neuronas[i % neuronas.length].p;
          const dir = new THREE.Vector3(rnd(i + 1) - 0.5, rnd(i + 2) - 0.5, rnd(i + 3) - 0.5).normalize();
          const sale = entre(t, marcas.ahora - 0.8 + rnd(i) * 0.5, marcas.ahora + rnd(i) * 0.5);
          const r = 0.32 + sale * 1.5;
          o.position.set(n[0] + dir.x * r, n[1] + dir.y * r, n[2] + dir.z * r);
          o.rotation.set(t + i, t * 0.6, 0);
          o.scale.setScalar(0.12 * entre(t, marcas.frena - 0.8, marcas.frena) * (1 - sale));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, -0.5]} tam={[6, 5, 5]} size={0.025} op={0.45} color="#c8b8ff" />
    </LienzoCola>
  );
};

/** Aviso médico: el cuerpo entero con cerebro y corazón en alerta. */
export const TomaAviso: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.8, 1.2, 3.2], mira: [0, 1.0, 0], fov: 34},
    {t: d, pos: [0.35, 1.3, 2.3], mira: [0, 1.15, 0], fov: 34},
  ]);
  const p = 0.5 + 0.5 * Math.sin(t * 5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.8} niebla={0.12} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo rojo={1} />
      <CuerpoHombre t={t} piel={0} holo={0.75} esqueleto={0.4} vasos={0.9} luzCerebro={0.5 + p * 0.5} luzCorazon={0.6 + p * 0.4} giro={0.18 - t * 0.02} />
      <pointLight position={[0, 1.4, 0.8]} intensity={0.4 + p * 0.5} distance={2} color="#ff4a4a" />
      <Suelo color="#ff5a5a" />
      <Particulas t={t} n={700} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#ffb0b0" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#ff6a6a" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 1 SEMANA */

/** Ondas de sueño profundo: anillos que salen del cerebro. `rotas` = 0..1 (alcohol: se entrecortan). */
const Ondas: React.FC<{t: number; rotas: number; color: string}> = ({t, rotas, color}) => {
  const geo = useMemo(() => new THREE.TorusGeometry(1, 0.008, 6, 96), []);
  return (
    <>
      {[0, 1, 2, 3].map((k) => {
        const f = (t * 0.32 + k / 4) % 1;
        const corte = rotas > 0 ? (Math.sin(t * 9 + k * 2.1) * Math.sin(t * 3.3 + k) > 0.1 ? 0.15 : 1) : 1;
        const o = Math.sin(f * Math.PI) * (1 - rotas * (1 - corte)) * 0.8;
        return (
          <mesh key={k} geometry={geo} rotation={[Math.PI / 2 + 0.25, 0, 0]} scale={[0.6 + f * 1.4, 0.6 + f * 1.4, 1]} position={[0, -0.05, 0]}>
            <meshBasicMaterial color={color} transparent opacity={o} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        );
      })}
    </>
  );
};

/** Cerebro de noche durmiendo tranquilo (ondas lentas regulares). */
export const TomaDormir: React.FC<PropsToma> = ({t, d}) => {
  const pos = orbita([0, 0, 0], 3.1 - (t / d) * 0.5, 0.8 - (t / d) * 0.5, 0.35);
  const onda = 0.5 + 0.5 * Math.sin(t * 1.6);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.6} niebla={0.18} fondo="#020310" post={{bloom: 1}}>
      <Cam pos={suma(pos, mano(t, 2))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.1} color="#3a4aaa" />
      <directionalLight position={[2, 2, 2]} intensity={0.7 + onda * 0.4} color="#8a9aff" />
      <directionalLight position={[-2, 1, -2]} intensity={1.3} color="#3a5aff" />
      <Cerebro t={t * 0.6} s={1.2} brillo={0.6 + onda * 0.4} chispas={6} />
      <Ondas t={t} rotas={0} color="#7a9aff" />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.45} color="#8a9aff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#4a6aff" int={0.04} />
    </LienzoCola>
  );
};

/** Con alcohol: te duermes rápido pero el sueño profundo se rompe (ondas entrecortadas). */
export const TomaSuenoRoto: React.FC<PropsToma & {marcas: {rompe: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.0 - (t / d) * 0.6, -0.6 + (t / d) * 0.5, 0.3);
  const rompe = entre(t, marcas.rompe - 0.2, marcas.rompe + 0.6);
  const chispa = rompe * Math.max(0, Math.sin(t * 7.3) * Math.sin(t * 3.1)) ** 3;
  const mE = useMemo(() => brillo(C_ALCOHOL, 2.2), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.6} niebla={0.18} fondo="#03020c" post={{bloom: 1}}>
      <Cam pos={suma(pos, mano(t, 2 + rompe * 3))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.1} color="#3a4aaa" />
      <directionalLight position={[2, 2, 2]} intensity={0.9} color="#8a9aff" />
      <directionalLight position={[-2, 1, -2]} intensity={1.3} color={rompe > 0.5 ? '#ff6a4a' : '#3a5aff'} />
      <pointLight position={[0, 0.4, 0.8]} intensity={0.3 + chispa * 1.8} distance={2} color={C_ALCOHOL} />
      <Cerebro t={t * 0.6} s={1.2} brillo={0.8} chispas={6 + chispa * 24} alerta={chispa * 0.4} />
      <Ondas t={t} rotas={rompe} color={rompe > 0.5 ? '#c08aff' : '#7a9aff'} />
      <Enjambre
        geo={geoEtanol()}
        mat={mE}
        n={26}
        f={(i, o) => {
          const a = rnd(i) * Math.PI * 2 + t * 0.15;
          const b = (rnd(i + 1) - 0.5) * 1.6;
          const r = 0.78 + rnd(i + 2) * 0.35;
          o.position.set(Math.cos(a) * r, b * 0.4, Math.sin(a) * r * 0.85);
          o.rotation.set(t + i, t * 0.5, 0);
          o.scale.setScalar(0.045);
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.45} color="#8a9aff" />
    </LienzoCola>
  );
};

/** Sin alcohol: el cerebro descansa y amanece con la mente clara. */
export const TomaDespierta: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.7, 1.45, 2.4], mira: [0, 1.4, 0], fov: 34},
    {t: d, pos: [0.25, 1.66, 0.85], mira: [0, 1.66, 0], fov: 33},
  ]);
  const sol = entre(t, 0.2, 2.5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.5} niebla={0.1} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo calido={sol} />
      <directionalLight position={[3, 2.2, 2]} intensity={sol * 1.2} color="#ffd8a0" />
      <CuerpoHombre t={t} piel={0} holo={0.7} esqueleto={0.35} vasos={0.8} luzCerebro={0.4 + sol * 0.6} giro={-0.1 + t * 0.015} />
      <pointLight position={[0, 1.72, 0.3]} intensity={sol * 0.5} distance={0.6} color="#fff0c0" />
      <Suelo color="#ffd080" />
      <Particulas t={t} n={800} centro={[0, 1.2, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.5} color="#fff0c8" />
      <Haz p={[0.6, 2.6, -0.4]} r={[0.3, 0, -0.2]} largo={3.2} ancho={1.2} color="#ffd890" int={0.06 * sol} />
    </LienzoCola>
  );
};

/* =================================================================== 2 SEMANAS */

/** El estómago irritado (rojo, ácido) se calma. */
export const TomaEstomago: React.FC<PropsToma & {marcas: {calma: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0.05, 0], 3.2 - (t / d) * 0.6, -0.6 + (t / d) * 0.7, 0.3);
  const calma = entre(t, marcas.calma - 0.3, marcas.calma + 1.8);
  const alerta = (1 - calma) * (0.55 + 0.3 * Math.max(0, Math.sin(t * 4)));
  const mA = useMemo(() => brillo('#ff6a2a', 2.4), []);
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1] - 0.05, pos[2])} rango={0.6} niebla={0.22} post={{bloom: 0.85, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 2))} mira={[-0.05, 0.05, 0]} fov={34} />
      <ambientLight intensity={0.1} color="#ffb080" />
      <directionalLight position={[2, 2, 2]} intensity={1.3} color="#ffd2a8" />
      <directionalLight position={[-2, 1, -2]} intensity={1.8} color={calma > 0.5 ? '#ffa070' : '#ff4a2a'} />
      <directionalLight position={[-2, -1, 2]} intensity={calma * 1.0} color={C_SANO} />
      <pointLight position={[0.1, 0, 0.9]} intensity={0.4 + alerta * 1.2} distance={2} color="#ff5a3a" />
      <Estomago t={t} s={1.0} alerta={alerta} />
      <Enjambre
        geo={useMemo(() => new THREE.IcosahedronGeometry(1, 1), [])}
        mat={mA}
        n={60}
        f={(i, o) => {
          const a = rnd(i) * Math.PI * 2 + t * (0.3 + rnd(i + 1) * 0.4);
          const r = 0.55 + rnd(i + 2) * 0.35;
          o.position.set(Math.cos(a) * r, (rnd(i + 3) - 0.5) * 0.9 + Math.sin(t * 2 + i) * 0.05, Math.sin(a) * r * 0.7);
          o.scale.setScalar(0.014 * (1 - calma * (rnd(i + 4) * 0.4 + 0.6)));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#ffc8a0" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#ffb070" int={0.045} />
    </LienzoCola>
  );
};

/** Un vaso de cerveza: calorías vacías. */
export const TomaCerveza: React.FC<PropsToma & {marcas: {kcal: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0.09, 0], 0.55 - (t / d) * 0.12, -0.6 + (t / d) * 0.9, 0.12);
  const golpe = Math.exp(-(((t - marcas.kcal - 0.15) / 0.35) ** 2));
  const mK = useMemo(() => brillo('#ffd23a', 2.6), []);
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1] - 0.09, pos[2])} rango={0.3} niebla={0.15} fondo="#0a0602" post={{bloom: 1.0 + golpe * 0.5, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 1))} mira={[0, 0.085, 0]} fov={34} />
      <ambientLight intensity={0.2} color="#ffb060" />
      <directionalLight position={[1, 2, 1.5]} intensity={1.4} color="#fff0d8" />
      <directionalLight position={[-2, 1, -2]} intensity={1.8} color="#ffa020" />
      <pointLight position={[0, 0.08, -0.25]} intensity={1.2 + golpe * 2} distance={0.8} color="#ffb030" />
      <Cerveza t={t} s={0.17} />
      <mesh position={[0, -0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.2, 48]} />
        <meshStandardMaterial color="#1a1208" roughness={0.25} metalness={0.4} />
      </mesh>
      {/* chispas doradas = calorías */}
      <Enjambre
        geo={useMemo(() => new THREE.SphereGeometry(1, 8, 6), [])}
        mat={mK}
        n={50}
        f={(i, o) => {
          const f = (t * 0.25 + rnd(i)) % 1;
          const a = rnd(i + 1) * Math.PI * 2 + t * 0.4;
          const r = 0.06 + f * 0.08;
          o.position.set(Math.cos(a) * r, 0.04 + f * 0.22, Math.sin(a) * r);
          o.scale.setScalar(0.003 * Math.sin(f * Math.PI) * (0.6 + golpe * 1.5) * entre(t, marcas.kcal - 1.5, marcas.kcal));
        }}
      />
      <Particulas t={t} n={500} centro={[0, 0.1, 0]} tam={[0.8, 0.5, 0.8]} size={0.004} op={0.5} color="#ffd8a0" />
    </LienzoCola>
  );
};

/* =================================================================== 1 MES */

/** Hígado aislado: las gotas de grasa se van haciendo pequeñas y el órgano recupera su color. */
export const TomaHigadoSano: React.FC<PropsToma & {marcas: {bajar: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.0 - (t / d) * 0.5, -0.6 + (t / d) * 0.8, 0.35);
  const mats = useMemo(
    () => ({gota: new THREE.MeshPhysicalMaterial({color: '#ffd060', emissive: '#d89a20', emissiveIntensity: 0.7, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.85})}),
    [],
  );
  const baja = entre(t, marcas.bajar - 0.3, d * 0.95);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.6} niebla={0.2} post={{bloom: 0.85, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, 0.02, 0]} fov={34} />
      <ambientLight intensity={0.18} color="#ff9a6a" />
      <directionalLight position={[2, 2, 1.5]} intensity={1.24} color="#ffd8b0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6 - baja * 0.4} color="#ffc03a" />
      <directionalLight position={[-2, -1, 2]} intensity={baja * 1.2} color={C_SANO} />
      <pointLight position={[0.2, 0.3, 1.0]} intensity={0.9 - baja * 0.5} distance={2.2} color="#ffd040" />
      <Higado t={t} s={0.9} borde={baja > 0.5 ? '#ff9a7a' : '#ffd040'} op={0.66} />
      <Enjambre
        geo={geoGota()}
        mat={mats.gota}
        n={90}
        f={(i, o) => {
          const a = rnd(i) * Math.PI * 2;
          const rr = 0.05 + Math.sqrt(rnd(i + 1)) * 0.42;
          o.position.set(Math.cos(a) * rr - 0.08, 0.02 + (rnd(i + 2) - 0.5) * 0.24, Math.sin(a) * rr * 0.55 + 0.05);
          const k = Math.min(1, Math.max(0, 1 - baja * 1.5 + rnd(i + 3) * 0.3));
          o.scale.setScalar(0.07 * k * (0.5 + rnd(i + 4) * 0.7));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color={baja > 0.5 ? '#c0ffd8' : '#ffc070'} />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#ffc070" int={0.045} />
    </LienzoCola>
  );
};

/** Cuerpo completo: tensión arterial (corazón) e insulina (páncreas), sincronizados con la voz. */
export const TomaCuerpoMes: React.FC<PropsToma & {marcas: {tension: number; insulina: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.9, 1.15, 3.2], mira: [0, 1.0, 0], fov: 34},
    {t: marcas.tension + 0.5, pos: [0.45, 1.3, 1.6], mira: [0.02, 1.25, 0], fov: 34},
    {t: d, pos: [0.3, 1.15, 1.25], mira: [0.01, 1.12, 0], fov: 34},
  ]);
  const corazon = entre(t, marcas.tension - 0.3, marcas.tension + 0.6) * (1 - entre(t, marcas.insulina - 0.3, marcas.insulina + 0.5) * 0.6);
  const pancreas = entre(t, marcas.insulina - 0.3, marcas.insulina + 0.5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo />
      <CuerpoHombre t={t} piel={0} holo={0.7} esqueleto={0.35} vasos={1} luzCorazon={corazon * 0.7} luzPancreas={pancreas} giro={-0.1 + t * 0.02} />
      <Suelo color={C_SANO} />
      <Particulas t={t} n={800} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#c8ffe0" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#8affc0" int={0.045} />
    </LienzoCola>
  );
};

/** La piel vuelve, mejor hidratada (brillo cálido). */
export const TomaPiel: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.55, 1.35, 1.6], mira: [0, 1.35, 0], fov: 34},
    {t: d, pos: [0.3, 1.55, 0.95], mira: [0, 1.5, 0], fov: 33},
  ]);
  const piel = entre(t, 0.3, 2.2);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.5} niebla={0.1} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} calido={1} />
      <CuerpoHombre t={t} piel={piel} holo={0.8 * (1 - piel * 0.8)} esqueleto={0.3 * (1 - piel)} vasos={1 - piel} organos={1 - piel} giro={-0.25 + t * 0.03} />
      <pointLight position={[0.3, 1.6, 0.6]} intensity={piel * 0.6} distance={1.5} color="#ffd8c0" />
      <Suelo color="#ffc090" />
      <Particulas t={t} n={700} centro={[0, 1.2, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#d8f4ff" />
      <Haz p={[0.4, 2.6, -0.4]} r={[0.3, 0, -0.1]} largo={3.2} ancho={1.1} color="#ffe0c0" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== FINAL */

/** El hombre, ahora con un vaso de agua; el cuerpo se ilumina sano. */
export const TomaFinal: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.3, 1.3, 1.2], mira: [0.05, 1.15, 0], fov: 33},
    {t: d, pos: [0.7, 1.15, 3.4], mira: [0, 0.98, 0], fov: 34},
  ]);
  const piel = 1 - entre(t, 1.0, 3.5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} calido={0.5} />
      <CuerpoHombre t={t} piel={piel} holo={(1 - piel) * 0.8} esqueleto={(1 - piel) * 0.35} vasos={1 - piel} organos={1 - piel} luzHigado={(1 - piel) * 0.4} luzCorazon={(1 - piel) * 0.3} giro={0.1 - t * 0.01} />
      <VasoAgua t={t} p={[MANO[0], MANO[1] - 0.06, MANO[2] + 0.005]} s={0.12} brillo={1} />
      <pointLight position={[0, 1.2, 0.8]} intensity={(1 - piel) * 0.5} distance={2} color={C_SANO} />
      <Suelo color={C_SANO} />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#c8ffe0" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#8affc0" int={0.05} />
    </LienzoCola>
  );
};
