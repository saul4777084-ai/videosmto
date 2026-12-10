import React, {useMemo} from 'react';
import * as THREE from 'three';
import {geoGlobuloRojo} from '../ayuno/anatomia';
import {Cam, Cerebro, Corazon, Enjambre, entre, Haz, latido, mano, orbita, Particulas, Pulmones, rnd, ruta, suma, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {PulmonesF} from '../fumar/objetos';
import {brillo, CuerpoHombre, LienzoCola, Suelo} from '../cola/objetos';
import {C_CALMA, C_CALOR, C_FRIO, C_HIELO, C_NORA, C_SANGRE, Ducha, GrasaParda, CELULAS_PARDAS, Multitud, PERSONAS, PielCorte, SENSORES} from './objetos';

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si te duchas con agua fría cada día durante 30 días?".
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
/** Tiempo que hay que pasar a `respira()` (periodo 4.2 s) para obtener una inspiración r (0..1). */
const tiempoRespira = (r: number) => (4.2 * Math.acos(1 - 2 * Math.max(0, Math.min(1, r)))) / (2 * Math.PI);

/** Iluminación de quirófano virtual para el cuerpo completo (tono frío o cálido). */
const LucesCuerpo: React.FC<{piel?: number; calido?: number; frio?: number}> = ({piel = 0, calido = 0, frio = 0}) => (
  <>
    <ambientLight intensity={0.07 + piel * 0.05} color="#4a6aaa" />
    <directionalLight position={[-2, 3, -3]} intensity={1.7} color={calido > 0.5 ? '#ff8a5a' : '#5ab0ff'} />
    <directionalLight position={[2.5, 2, -2]} intensity={1.1 + calido * 0.8 + frio * 0.4} color={calido > 0.4 ? '#ff6a3a' : frio > 0.4 ? '#3ad8ff' : '#6a8aff'} />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.5 + piel * 0.9 + calido * 0.4} color={calido > 0.4 ? '#ffc8a0' : frio > 0.4 ? '#dff4ff' : '#ffe2cc'} />
    <spotLight position={[0.2, 3.2, 1.2]} angle={0.5} penumbra={0.8} intensity={piel * 4} distance={6} color={frio > 0.5 ? '#e8f6ff' : '#fff0e0'} />
  </>
);

/** Alcachofa de la ducha sobre la cabeza del cuerpo. */
const DUCHA: V3 = [0.0, 2.02, 0.2];

/* =================================================================== INTRODUCCIÓN */

/** Cuerpo bajo la ducha: el agua pasa de templada a helada y el cuerpo se vuelve transparente. */
export const TomaIntro: React.FC<PropsToma & {marcas: {fria: number; dentro: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.6, 1.25, 3.6], mira: [0.05, 1.2, 0], fov: 36},
    {t: marcas.dentro - 0.5, pos: [0.45, 1.3, 2.5], mira: [0.04, 1.22, 0], fov: 35},
    {t: d, pos: [0.25, 1.35, 1.35], mira: [0.03, 1.28, 0], fov: 34},
  ]);
  const frio = entre(t, marcas.fria - 0.3, marcas.fria + 0.8);
  const piel = 1 - entre(t, marcas.dentro - 0.6, marcas.dentro + 2);
  const holo = entre(t, marcas.dentro - 0.4, marcas.dentro + 2.2) * 0.85;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={t < 4 ? 1.6 : 0.5} niebla={0.1} post={{bokeh: 2, bloom: 0.9}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} frio={frio} />
      <CuerpoHombre t={t} piel={piel} holo={holo} esqueleto={holo * 0.4} vasos={holo} organos={holo} luzCerebro={frio * holo * 0.4} giro={-0.12 + t * 0.012} />
      <Ducha t={t} p={DUCHA} frio={frio} />
      <pointLight position={[0, 1.9, 0.6]} intensity={0.4 + frio * 0.6} distance={2.2} color={frio > 0.5 ? C_FRIO : '#ffb070'} />
      <Suelo color={frio > 0.5 ? C_FRIO : '#ffb070'} />
      {/* vapor templado que desaparece cuando el agua se enfría */}
      <Particulas t={t} n={500} centro={[0, 1.4, 0.2]} tam={[1.2, 1.6, 1]} size={0.02} op={0.5 * (1 - frio)} color="#fff0e0" vel={0.1} />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.5} color={frio > 0.5 ? '#c8f0ff' : '#ffe0c8'} />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color={frio > 0.5 ? '#3ab8ff' : '#ffb070'} int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 5 SEGUNDOS */

/** Corte de piel: el agua fría la golpea, los sensores se encienden y la señal viaja por el nervio. */
export const TomaPiel: React.FC<PropsToma & {marcas: {golpea: number; sensores: number; cerebro: number}}> = ({t, d, marcas}) => {
  const golpe = entre(t, marcas.golpea - 0.3, marcas.golpea + 0.3);
  const sens = entre(t, marcas.sensores - 0.4, marcas.sensores + 0.5);
  const aviso = entre(t, marcas.cerebro - 0.5, marcas.cerebro + 0.4);
  const pos = orbita([0.1, -0.25, 0], 2.7 - (t / d) * 0.5, 0.5 - (t / d) * 0.35, 0.75 - (t / d) * 0.25);
  const mats = useMemo(() => ({gota: new THREE.MeshPhysicalMaterial({color: '#d8f6ff', emissive: '#3ab8ff', emissiveIntensity: 0.8, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85}), señal: brillo('#bff4ff', 3.5)}), []);
  const gotaGeo = useMemo(() => new THREE.SphereGeometry(1, 12, 10), []);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  return (
    <LienzoCola foco={dist(pos, [0.1, -0.25, 0])} rango={0.8} niebla={0.12} fondo="#02060e" post={{bloom: 1.1, bokeh: 2.5}}>
      <Cam pos={suma(pos, mano(t, 2 + golpe * 3))} mira={[0.1, -0.28, 0]} fov={38} />
      <ambientLight intensity={0.2} color="#8ab0ff" />
      <directionalLight position={[1, 3, 2]} intensity={0.9} color="#fff4f0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#3a9aff" />
      <pointLight position={[0, 0.6, 0.6]} intensity={0.2 + golpe * 0.6} distance={2.5} color={C_FRIO} />
      <pointLight position={[1.4, -0.45, 0.4]} intensity={aviso * 1.5} distance={1.5} color="#bff4ff" />
      <PielCorte t={t} sensores={sens} vasos={1} helada={golpe} />
      {/* gotas de agua fría que caen y golpean la superficie */}
      <Enjambre
        geo={gotaGeo}
        mat={mats.gota}
        n={70}
        f={(i, o) => {
          const f = (t * (0.9 + rnd(i) * 0.4) + rnd(i + 1)) % 1;
          o.position.set(-1.1 + rnd(i + 2) * 2.2, 1.6 - f * 1.6, -0.45 + rnd(i + 3) * 0.9);
          o.scale.set(0.012, 0.03, 0.012);
          o.scale.multiplyScalar(entre(t, marcas.golpea - 1.2, marcas.golpea - 0.4) * (f < 0.98 ? 1 : 0));
        }}
      />
      {/* señales eléctricas: de cada sensor al nervio y hacia el cerebro */}
      <Enjambre
        geo={esf}
        mat={mats.señal}
        n={SENSORES.length * 4}
        f={(i, o) => {
          const s = SENSORES[i % SENSORES.length];
          const f = (t * (0.7 + aviso * 0.5) + rnd(i + 9)) % 1;
          const p = s.curva.getPointAt(f);
          o.position.copy(p);
          o.scale.setScalar(0.018 * sens * Math.sin(Math.min(1, f * 1.2) * Math.PI * 0.5 + 0.3));
        }}
      />
      {/* escarcha en el aire */}
      <Particulas t={t} n={700} centro={[0, 0.3, 0]} tam={[3, 2, 2]} size={0.012} op={0.55} color={C_HIELO} vel={0.05} />
      <Haz p={[0, 2.2, -0.6]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#7ac8ff" int={0.05} />
    </LienzoCola>
  );
};

/** Pulmones y corazón: una inspiración de golpe, respiración rápida y el corazón que se acelera. */
export const TomaChoque: React.FC<PropsToma & {marcas: {aire: number; acelera: number; choque: number}}> = ({t, d, marcas}) => {
  const ritmo = (x: number) => 1 + 0.8 * entre(x, marcas.acelera - 0.3, marcas.acelera + 0.8);
  const tc = integrar(t, ritmo);
  const lat = latido(tc, 0);
  // respiración: tranquila → bocanada de aire → jadeo rápido
  const boc = entre(t, marcas.aire - 0.15, marcas.aire + 0.25);
  const jadeo = entre(t, marcas.aire + 1.0, marcas.aire + 1.6);
  const rBase = 0.3 + 0.15 * Math.sin(t * 1.4);
  const rJadeo = 0.55 + 0.35 * Math.sin((t - marcas.aire) * 4.6);
  const r = (1 - boc) * rBase + boc * (1 - jadeo) * 1 + jadeo * rJadeo;
  const alarma = entre(t, marcas.choque - 0.3, marcas.choque + 0.4);
  const pos = orbita([0, -0.05, 0], 3.1 - (t / d) * 0.5, -0.35 + (t / d) * 0.5, 0.15);
  const mA = useMemo(() => brillo(C_HIELO, 2.2), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1] + 0.05, pos[2])} rango={0.6} niebla={0.15} post={{bloom: 1.0 + lat * 0.25, bokeh: 3}}>
      <Cam pos={suma(pos, suma(mano(t, 3 + alarma * 4), [0, lat * 0.004, 0]))} mira={[0, -0.05, 0]} fov={36} />
      <ambientLight intensity={0.18} color="#8ab0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.4} color="#fff0f0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color={alarma > 0.5 ? '#ff4a5a' : '#3a9aff'} />
      <pointLight position={[0.1, -0.1, 0.8]} intensity={0.4 + lat * (0.8 + alarma * 0.8)} distance={2} color="#ff4a3a" />
      <Pulmones t={tiempoRespira(r)} s={1} op={0.55} alerta={alarma * 0.3} />
      <Corazon t={tc} p={[0.08, -0.11, 0.14]} s={0.36} alerta={alarma * 0.4} brillo={1.2} desfase={0} />
      {/* aire helado que entra de golpe por la tráquea */}
      <Enjambre
        geo={esf}
        mat={mA}
        n={180}
        f={(i, o) => {
          const f = (t * (0.35 + boc * 0.5) + rnd(i)) % 1;
          const lado = rnd(i + 1) > 0.5 ? 1 : -1;
          const y = f < 0.4 ? 1.0 - f * 2.2 : 0.12 - (f - 0.4) * 0.9;
          const x = f < 0.4 ? (rnd(i + 2) - 0.5) * 0.04 : lado * (0.06 + (f - 0.4) * 0.8 * (0.4 + rnd(i + 3)));
          const z = (rnd(i + 4) - 0.5) * (f < 0.4 ? 0.04 : 0.35 * (f - 0.4));
          o.position.set(x, y, z);
          o.scale.setScalar(0.011 * Math.sin(Math.PI * f) * (0.25 + boc * 0.75));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#d0ecff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#8ad0ff" int={0.04} />
    </LienzoCola>
  );
};

/* =================================================================== 1 MINUTO */

/** Vaso de la piel visto desde fuera: se estrecha con el frío y la sangre se va hacia dentro. */
export const TomaVasos: React.FC<PropsToma & {marcas: {estrechan: number; calor: number}}> = ({t, d, marcas}) => {
  const k = 1 - 0.5 * entre(t, marcas.estrechan - 0.3, marcas.estrechan + 1.0);
  const dentro = entre(t, marcas.calor - 0.5, marcas.calor + 0.8);
  const mats = useMemo(() => {
    const pared = matOrgano({color: '#8a1a22', color2: '#c8505a', vasos: '#ff8a7a', vasosEsc: 2.5, motas: 2, estrias: 24, borde: '#5ad8ff', bordeInt: 1.0, rug: 0.35, barniz: 1, opacidad: 0.42});
    pared.side = THREE.DoubleSide;
    pared.depthWrite = false;
    pared.opacity = 0.3;
    return {
      pared,
      rojo: new THREE.MeshPhysicalMaterial({color: '#c0141e', roughness: 0.35, clearcoat: 0.8, sheen: 0.6, sheenColor: new THREE.Color('#ff6a5a'), emissive: '#3a0004'}),
      anillo: matOrgano({color: '#c84a50', color2: '#ff8a7a', motas: 4, borde: '#9ae8ff', bordeInt: 1.2, rug: 0.4, opacidad: 0.7}),
      calor: brillo(C_CALOR, 2.2),
      hielo: brillo(C_HIELO, 1.8),
    };
  }, []);
  animarMat(mats.pared, t, (1 - k) * 0.8);
  animarMat(mats.anillo, t, (1 - k) * 1.2);
  const vel = 1.1;
  const c = ruta(t, [
    {t: 0, pos: [2.4, 1.0, 2.1], mira: [-0.2, 0, 0], fov: 38},
    {t: d, pos: [1.8, 0.75, 1.65], mira: [-0.5, 0, 0], fov: 38},
  ]);
  const cubo = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 8, 6), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.12} fondo="#040a14" post={{bloom: 1.0, bokeh: 2.5}}>
      <Cam pos={suma(c.pos, mano(t, 4))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.2} color="#8ab0ff" />
      <directionalLight position={[2, 3, 2]} intensity={1.4} color="#e8f4ff" />
      <directionalLight position={[-3, -1, -2]} intensity={1.4} color="#3a9aff" />
      <pointLight position={[0, 0, 0]} intensity={1.0 * k} distance={2.5} color="#ff5a4a" />
      <pointLight position={[-3, 0, 0]} intensity={dentro * 2} distance={3} color={C_CALOR} />
      <group rotation={[0, 0, Math.PI / 2]}>
        <mesh material={mats.pared} scale={[0.5 * k, 1, 0.5 * k]}>
          <cylinderGeometry args={[1, 1, 9, 72, 1, true]} />
        </mesh>
        {[...Array(15)].map((_, i) => (
          <mesh key={i} material={mats.anillo} position={[0, -4.2 + i * 0.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.5 * k, 0.5 * k, 1]}>
            <torusGeometry args={[1, 0.035, 10, 64]} />
          </mesh>
        ))}
      </group>
      {/* glóbulos rojos: con el vaso estrecho pasan menos (la sangre se queda en el centro del cuerpo) */}
      <Enjambre
        geo={geoGlobuloRojo()}
        mat={mats.rojo}
        n={110}
        f={(i, o) => {
          const x = 3.5 - ((((rnd(i) * 7 + t * vel * (0.8 + rnd(i + 1) * 0.4)) % 7) + 7) % 7);
          const a = rnd(i + 2) * Math.PI * 2;
          const r = Math.sqrt(rnd(i + 3)) * 0.36 * k;
          o.position.set(x, Math.cos(a) * r, Math.sin(a) * r);
          o.rotation.set(t * (0.6 + rnd(i + 4)) + i, t * 0.4 + i, 0);
          o.scale.setScalar(0.2 * (rnd(i + 5) < 0.35 + k * 0.65 ? 1 : 0));
        }}
      />
      {/* calor que viaja hacia dentro del cuerpo (izquierda) */}
      <Enjambre
        geo={esf}
        mat={mats.calor}
        n={60}
        f={(i, o) => {
          const f = (t * 0.45 + rnd(i + 20)) % 1;
          const a = rnd(i + 21) * Math.PI * 2;
          o.position.set(3 - f * 6.5, Math.cos(a) * 0.16 * k, Math.sin(a) * 0.16 * k);
          o.scale.setScalar(0.03 * Math.sin(f * Math.PI) * dentro);
        }}
      />
      {/* cristales de frío alrededor del vaso */}
      <Enjambre
        geo={cubo}
        mat={mats.hielo}
        n={80}
        f={(i, o) => {
          const x = (rnd(i + 30) - 0.5) * 6;
          const a = rnd(i + 31) * Math.PI * 2 + t * 0.15;
          const r = 0.75 + rnd(i + 32) * 0.6;
          o.position.set(x, Math.cos(a) * r, Math.sin(a) * r);
          o.rotation.set(t + i, t * 0.6, i);
          o.scale.setScalar(0.03 * (0.4 + 0.6 * entre(t, marcas.estrechan - 1, marcas.estrechan + 0.5)));
        }}
      />
      <Particulas t={t} n={500} centro={[0, 0, 0]} tam={[6, 3, 3]} size={0.015} op={0.45} color="#c8eaff" />
    </LienzoCola>
  );
};

/** Cerebro: libera noradrenalina (puntos dorados) que se reparte y lo enciende. */
export const TomaNora: React.FC<PropsToma & {marcas: {noradrenalina: number; alerta: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 3.2 - (t / d) * 0.5, 0.6 - (t / d) * 0.8, 0.35);
  const nora = entre(t, marcas.noradrenalina - 0.6, marcas.noradrenalina + 0.6);
  const alerta = entre(t, marcas.alerta - 0.4, marcas.alerta + 0.6);
  const mN = useMemo(() => brillo(C_NORA, 2.8), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.7} post={{bloom: 1.05}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.15} color="#6a8aff" />
      <directionalLight position={[2, 2, 2]} intensity={1.6} color="#fff4e0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#3ab8ff" />
      <pointLight position={[0, -0.3, 0.6]} intensity={nora * 1.2 + alerta * 0.8} distance={2.4} color={C_NORA} />
      <Cerebro t={t} s={1.2} brillo={1 + alerta * 0.7} chispas={8 + alerta * 40} />
      {/* noradrenalina: sale del tronco del encéfalo y se reparte por todo el cerebro */}
      <Enjambre
        geo={esf}
        mat={mN}
        n={200}
        f={(i, o) => {
          const f = (t * (0.3 + rnd(i) * 0.2) + rnd(i + 1)) % 1;
          const dir = new THREE.Vector3(rnd(i + 2) - 0.5, rnd(i + 3) * 0.9 - 0.2, rnd(i + 4) - 0.5).normalize();
          const r = 0.1 + f * (0.7 + rnd(i + 5) * 0.5);
          o.position.set(dir.x * r * 1.1, -0.35 + dir.y * r + f * 0.3, dir.z * r);
          o.scale.setScalar(0.022 * Math.sin(f * Math.PI) * nora);
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#ffe8b0" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#ffd88a" int={0.045} />
    </LienzoCola>
  );
};

/** Pulmones: la respiración agitada se va haciendo lenta y profunda. */
export const TomaRespira: React.FC<PropsToma & {marcas: {poco: number; calmarse: number}}> = ({t, d, marcas}) => {
  const ritmo = (x: number) => 2.4 - 1.6 * entre(x, marcas.poco - 0.5, marcas.calmarse + 0.6);
  const tr = integrar(t, ritmo);
  const calma = entre(t, marcas.poco - 0.5, marcas.calmarse + 0.6);
  const c = ruta(t, [
    {t: 0, pos: [0, 0.35, 4.9], mira: [0, 0.12, 0], fov: 36},
    {t: d, pos: [0.55, 0.25, 4.2], mira: [0, 0.1, 0], fov: 36},
  ]);
  const mA = useMemo(() => brillo('#c8f4ff', 2.2), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const inhala = Math.max(0, Math.sin((2 * Math.PI * tr) / 4.2));
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.12} fondo="#03060e" post={{bloom: 1.1, bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t, 3))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.2} color="#8ab0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.5} color="#fff4f4" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color={calma > 0.5 ? '#5affc8' : '#ff8aa8'} />
      <pointLight position={[0, 0, 1]} intensity={0.6 + inhala * 0.8} distance={3} color={calma > 0.5 ? C_CALMA : C_FRIO} />
      <PulmonesF t={tr} s={1.15} op={0.94} sano={1} aire={1} brillo={1.2} />
      <Enjambre
        geo={esf}
        mat={mA}
        n={160}
        f={(i, o) => {
          const f = (tr * 0.24 + rnd(i)) % 1;
          const lado = rnd(i + 1) > 0.5 ? 1 : -1;
          const y = f < 0.4 ? 1.3 - f * 2.4 : 0.34 - (f - 0.4) * 1.1;
          const x = f < 0.4 ? (rnd(i + 2) - 0.5) * 0.05 : lado * (0.08 + (f - 0.4) * 0.9 * (0.4 + rnd(i + 3)));
          const z = (rnd(i + 4) - 0.5) * (f < 0.4 ? 0.05 : 0.4 * (f - 0.4));
          o.position.set(x, y, z + 0.05);
          o.scale.setScalar(0.012 * (0.4 + inhala) * Math.sin(Math.PI * f));
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.45} color="#d8f0ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color={calma > 0.5 ? '#8affd0' : '#8ad8ff'} int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 1 DÍA */

/** Al salir de la ducha: los vasos se abren, la piel se enrojece y el cuerpo entra en calor. */
export const TomaRojo: React.FC<PropsToma & {marcas: {abren: number; enrojece: number; calor: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.6, 1.3, 2.3], mira: [0.0, 1.2, 0], fov: 34},
    {t: d, pos: [0.35, 1.38, 1.45], mira: [0.0, 1.3, 0], fov: 34},
  ]);
  const abre = entre(t, marcas.abren - 0.4, marcas.abren + 0.8);
  const rojo = entre(t, marcas.enrojece - 0.4, marcas.enrojece + 0.8);
  const calor = entre(t, marcas.calor - 0.4, marcas.calor + 1);
  const mC = useMemo(() => brillo(C_CALOR, 2), []);
  const esf = useMemo(() => new THREE.SphereGeometry(1, 8, 6), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2, bloom: 1}}>
      <Cam pos={suma(c.pos, mano(t, 1.5))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={rojo * 0.5} calido={rojo} frio={1 - abre} />
      <pointLight position={[0, 1.25, 0.7]} intensity={0.3 + abre * 0.6 + rojo * 0.8} distance={2} color={rojo > 0.4 ? '#ff5a3a' : C_FRIO} />
      <CuerpoHombre t={t} piel={rojo * 0.45} holo={0.75 - rojo * 0.2} esqueleto={0.2} vasos={0.25 + abre * 0.75} organos={0.35} luzCorazon={abre * 0.5} giro={-0.12 + t * 0.015} />
      {/* calor que se reparte hacia la piel */}
      <Enjambre
        geo={esf}
        mat={mC}
        n={140}
        f={(i, o) => {
          const f = (t * (0.25 + rnd(i) * 0.15) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          o.position.set(Math.cos(a) * (0.17 + rnd(i + 3) * 0.14), 0.6 + f * 1.25, Math.sin(a) * 0.13 + 0.05);
          o.scale.setScalar(0.007 * Math.sin(f * Math.PI) * calor);
        }}
      />
      <Particulas t={t} n={800} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color={rojo > 0.4 ? '#ffd0b0' : '#c8f0ff'} />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color={rojo > 0.4 ? '#ff9a5a' : '#5ac8ff'} int={0.05} />
    </LienzoCola>
  );
};

/** El cuerpo con piel, a la luz de la mañana: más energía y mejor humor. */
export const TomaHumor: React.FC<PropsToma & {marcas: {energia: number; humor: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [-0.9, 1.15, 2.9], mira: [0, 1.05, 0], fov: 34},
    {t: d, pos: [-0.45, 1.3, 2.0], mira: [0, 1.2, 0], fov: 34},
  ]);
  const energia = entre(t, marcas.energia - 0.4, marcas.energia + 0.6);
  const humor = entre(t, marcas.humor - 0.4, marcas.humor + 0.8);
  const mO = useMemo(() => brillo('#ffd86a', 2.4), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.8} niebla={0.1} post={{bokeh: 2, bloom: 0.95}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.12} color="#8a7aaa" />
      <directionalLight position={[-3, 2.2, 1.5]} intensity={1.6 + humor * 0.8} color="#ffc88a" />
      <directionalLight position={[2.5, 2, -2]} intensity={1.2} color="#5ab0ff" />
      <directionalLight position={[0.5, 2, 3]} intensity={0.9} color="#ffe8d0" />
      <pointLight position={[0, 1.6, 0.4]} intensity={energia * 0.8} distance={1.5} color="#ffd86a" />
      <CuerpoHombre t={t} piel={1} holo={0} esqueleto={0} vasos={0} organos={0} giro={0.25 - t * 0.02} />
      {/* chispas de energía que suben */}
      <Enjambre
        geo={esf}
        mat={mO}
        n={120}
        f={(i, o) => {
          const f = (t * (0.18 + rnd(i) * 0.1) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2 + t * 0.3;
          const r = 0.35 + rnd(i + 3) * 0.35;
          o.position.set(Math.cos(a) * r, 0.2 + f * 1.9, Math.sin(a) * r);
          o.scale.setScalar(0.008 * Math.sin(f * Math.PI) * Math.max(energia, humor * 1.3));
        }}
      />
      <Suelo color="#ffc070" />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#ffe8c0" />
      <Haz p={[-1.2, 2.8, 0.4]} r={[0.2, 0, 0.45]} largo={3.4} ancho={1.3} color="#ffc070" int={0.06 + humor * 0.03} />
    </LienzoCola>
  );
};

/* =================================================================== 1 SEMANA */

/** Corazón ante el frío: el primer día se dispara; tras una semana se acelera menos. */
export const TomaHabitua: React.FC<PropsToma & {marcas: {acostumbra: number; suave: number; menos: number}}> = ({t, d, marcas}) => {
  const calma = entre(t, marcas.suave - 0.4, marcas.menos + 0.8);
  const tc = integrar(t, (x) => 1.7 - 0.6 * entre(x, marcas.suave - 0.4, marcas.menos + 0.8));
  const lat = latido(tc, 0);
  const pos = orbita([0, 0.05, 0], 5.2 - (t / d) * 0.9, 0.5 - (t / d) * 0.8, 0.25);
  const mH = useMemo(() => brillo(C_HIELO, 1.8), []);
  const cristal = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.5} niebla={0.2} post={{bloom: 1.0 + lat * 0.25, bokeh: 3}}>
      <Cam pos={suma(pos, suma(mano(t, 3), [0, lat * 0.004 * (1 - calma * 0.6), 0]))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.15} color="#8ab0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.3} color="#ffe8e0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.8 - calma * 0.4} color={calma > 0.5 ? '#3ab8ff' : '#ff3a4a'} />
      <directionalLight position={[-2, -1, 2]} intensity={calma * 1.2} color="#6ab8ff" />
      <pointLight position={[0, 0.2, 0.7]} intensity={0.5 + lat * (1.4 - calma * 0.5)} distance={2} color="#ff4a3a" />
      <Corazon t={tc} s={1.15} alerta={(1 - calma) * 0.35} brillo={1.2} desfase={0} />
      {/* cristales de frío que giran alrededor: el cuerpo ya los conoce */}
      <Enjambre
        geo={cristal}
        mat={mH}
        n={70}
        f={(i, o) => {
          const a = rnd(i) * Math.PI * 2 + t * 0.25;
          const h = (rnd(i + 1) - 0.5) * 1.8;
          const r = 1.15 + rnd(i + 2) * 0.5;
          o.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
          o.rotation.set(t + i, t * 0.7, i);
          o.scale.setScalar(0.022 * (0.6 + 0.4 * Math.sin(t * 2 + i)));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#d0e8ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color={calma > 0.5 ? '#6ac8ff' : '#ff6a5a'} int={0.04} />
    </LienzoCola>
  );
};

/** Grasa parda: sus mitocondrias se encienden y producen calor contra el frío. */
export const TomaGrasa: React.FC<PropsToma & {marcas: {parda: number; quema: number; calor: number}}> = ({t, d, marcas}) => {
  const activa = 0.15 + 0.85 * entre(t, marcas.quema - 0.6, marcas.quema + 0.8);
  const calor = entre(t, marcas.calor - 0.5, marcas.calor + 0.8);
  const ver = entre(t, marcas.parda - 0.6, marcas.parda + 0.4);
  const pos = orbita([0, 0, -0.2], 4.3 - (t / d) * 1.0, -0.5 + (t / d) * 0.8, 0.5 - (t / d) * 0.3);
  const mats = useMemo(() => ({calor: brillo(C_CALOR, 2.6), hielo: brillo(C_HIELO, 1.6)}), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const N = CELULAS_PARDAS.length;
  return (
    <LienzoCola foco={Math.hypot(pos[0], pos[1], pos[2] + 0.2)} rango={1.2} niebla={0.12} fondo="#0a0502" post={{bloom: 1.1, aberracion: 0.002}}>
      <Cam pos={suma(pos, mano(t, 6))} mira={[0, 0, -0.2]} fov={38} />
      <ambientLight intensity={0.22} color="#ffb070" />
      <directionalLight position={[2, 3, 3]} intensity={1.1} color="#fff0d0" />
      <directionalLight position={[-3, 1, -2]} intensity={1.5 - activa * 0.4} color="#3a9aff" />
      <pointLight position={[0, 0, 1.4]} intensity={0.4 + activa * 1.6 + ver * 0.3} distance={4} color={C_CALOR} />
      <GrasaParda t={t} activa={activa} />
      {/* calor que sale de cada célula */}
      <Enjambre
        geo={esf}
        mat={mats.calor}
        n={N * 10}
        f={(i, o) => {
          const p = CELULAS_PARDAS[i % N];
          const f = (t * (0.35 + rnd(i) * 0.2) + rnd(i + 1)) % 1;
          const dir = new THREE.Vector3(rnd(i + 2) - 0.5, rnd(i + 3) - 0.3, rnd(i + 4) - 0.2).normalize();
          const r = 0.45 + f * 0.9;
          o.position.set(p[0] + dir.x * r, p[1] + dir.y * r + f * 0.3, p[2] + dir.z * r);
          o.scale.setScalar(0.035 * Math.sin(f * Math.PI) * Math.max(activa - 0.15, calor));
        }}
      />
      {/* frío que llega desde fuera y se derrite */}
      <Enjambre
        geo={esf}
        mat={mats.hielo}
        n={90}
        f={(i, o) => {
          const f = (t * 0.2 + rnd(i + 30)) % 1;
          const a = rnd(i + 31) * Math.PI * 2;
          const b = (rnd(i + 32) - 0.5) * 2;
          const r = 3.2 - f * 1.6;
          o.position.set(Math.cos(a) * r, b * 1.4, Math.sin(a) * r * 0.6 - 0.4);
          o.scale.setScalar(0.03 * Math.sin(f * Math.PI) * (1 - calor * 0.6));
        }}
      />
      <Particulas t={t} n={500} tam={[7, 5, 5]} size={0.025} op={0.45} color="#ffd8b0" />
    </LienzoCola>
  );
};

/* =================================================================== 1 MES */

/** Estudio con más de 3.000 personas: dos grupos; los que terminaban con agua fría faltaban menos al trabajo. */
export const TomaEstudio: React.FC<PropsToma & {marcas: {personas: number; fria: number; enfermedad: number; menos: number; mejor: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0, 2.6, 4.4], mira: [0, 0.75, -1.3], fov: 40},
    {t: d, pos: [0.12, 2.25, 3.8], mira: [0, 0.68, -1.25], fov: 40},
  ]);
  const grupos = entre(t, marcas.fria - 0.4, marcas.fria + 0.4);
  const bajas = entre(t, marcas.enfermedad - 0.4, marcas.enfermedad + 0.4);
  const mismos = entre(t, marcas.menos - 0.3, marcas.menos + 0.4);
  // orden dentro de cada grupo (para elegir quién está de baja)
  const rango = useMemo(() => {
    const r: number[] = [];
    for (const g of [0, 1]) {
      const idx = PERSONAS.map((q, i) => ({q, i})).filter((x) => x.q.grupo === g).sort((a, b) => a.q.k - b.q.k);
      idx.forEach((x, j) => (r[x.i] = j));
    }
    return r;
  }, []);
  const aparecer = (i: number) => entre(t, 0.1 + (rango[i] / 32) * 1.2, 0.5 + (rango[i] / 32) * 1.2);
  const color = (i: number) => {
    const q = PERSONAS[i];
    const base = new THREE.Color('#c8d4e8').lerp(new THREE.Color(q.grupo === 0 ? '#ff9a5a' : C_FRIO), grupos);
    const j = rango[i];
    const deBaja = q.grupo === 0 ? j < 10 : j < 7;
    const enfermoTrabajando = q.grupo === 1 && j >= 7 && j < 10;
    if (deBaja) base.lerp(new THREE.Color('#ff2a3a'), bajas);
    if (enfermoTrabajando) base.lerp(new THREE.Color(C_NORA), mismos);
    return '#' + base.multiplyScalar(0.25 + 0.75 * aparecer(i)).getHexString();
  };
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.6} niebla={0.1} post={{bloom: 0.9, bokeh: 1.5}}>
      <Cam pos={suma(c.pos, mano(t, 2))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.25} color="#8ab0ff" />
      <directionalLight position={[1, 3, 3]} intensity={1.4} color="#ffffff" />
      <directionalLight position={[-2, 1, -3]} intensity={1.2} color="#3a9aff" />
      <pointLight position={[-1.2, 0.8, -0.8]} intensity={grupos * 0.8} distance={3} color="#ff9a5a" />
      <pointLight position={[1.2, 0.8, -0.8]} intensity={grupos * 0.8} distance={3} color={C_FRIO} />
      <group position={[0, 0, -0.1]}>
        <Multitud t={t} color={color} />
      </group>
      <Particulas t={t} n={700} centro={[0, 0.6, -1.2]} tam={[5, 2, 4]} size={0.012} op={0.45} color="#d0e8ff" />
      <Haz p={[0, 2.6, -1.2]} r={[0.3, 0, 0]} largo={3.2} ancho={2} color="#8ab8ff" int={0.04} />
    </LienzoCola>
  );
};

/** Bajo el agua fría, con calma: la respiración se vuelve lenta y el cerebro se serena. */
export const TomaCalma: React.FC<PropsToma & {marcas: {calma: number; incomodo: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.5, 1.45, 1.6], mira: [0.02, 1.4, 0], fov: 34},
    {t: d, pos: [0.25, 1.55, 1.05], mira: [0.02, 1.5, 0], fov: 33},
  ]);
  const calma = entre(t, marcas.calma - 0.5, marcas.calma + 0.8);
  const mR = useMemo(() => {
    const m = brillo(C_CALMA, 1.8);
    m.transparent = true;
    return m;
  }, []);
  const anillo = useMemo(() => new THREE.TorusGeometry(1, 0.012, 8, 80), []);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.6} niebla={0.12} post={{bokeh: 2, bloom: 1}}>
      <Cam pos={suma(c.pos, mano(t, 1.2))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo frio={1} />
      <pointLight position={[0, 1.6, 0.6]} intensity={0.3 + calma * 0.8} distance={1.6} color={C_CALMA} />
      <CuerpoHombre t={t} piel={0} holo={0.75} esqueleto={0.25} vasos={0.4} organos={0.4} luzCerebro={0.2 + calma * 0.6} luzCorazon={0.3} giro={-0.08 + t * 0.01} />
      <Ducha t={t} p={DUCHA} frio={1} />
      {/* ondas de calma que salen del pecho, cada vez más lentas */}
      <Enjambre
        geo={anillo}
        mat={mR}
        n={4}
        f={(i, o) => {
          const f = (t * (0.35 - calma * 0.12) + i / 4) % 1;
          o.position.set(0, 1.32, 0.05);
          o.rotation.set(0, 0, 0);
          o.scale.setScalar((0.05 + f * 0.15) * calma * (1 - f * 0.4));
        }}
      />
      <Particulas t={t} n={800} centro={[0, 1.3, 0]} tam={[2.2, 2, 2]} size={0.01} op={0.5} color="#c8fff0" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#5ae8c8" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== FINAL */

/** El cuerpo bajo la ducha fría: vuelve la piel y la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.3, 1.4, 1.5], mira: [0.04, 1.25, 0], fov: 33},
    {t: d, pos: [0.75, 1.2, 3.8], mira: [0.04, 1.05, 0], fov: 35},
  ]);
  const piel = entre(t, 1.5, 4.5);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.7} niebla={0.12} post={{bokeh: 2, bloom: 0.9}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} frio={1} />
      <CuerpoHombre t={t} piel={piel} holo={(1 - piel) * 0.8} esqueleto={(1 - piel) * 0.35} vasos={1 - piel} organos={1 - piel} giro={-0.15 + t * 0.012} />
      <Ducha t={t} p={DUCHA} frio={1} />
      <pointLight position={[0, 1.9, 0.6]} intensity={0.8} distance={2.2} color={C_FRIO} />
      <Suelo color={C_FRIO} />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#c8f0ff" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#5ac8ff" int={0.05} />
    </LienzoCola>
  );
};

void C_SANGRE;
