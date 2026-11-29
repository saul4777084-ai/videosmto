import React, {useMemo} from 'react';
import * as THREE from 'three';
import {geoGlobuloRojo, tuboVariable} from '../ayuno/anatomia';
import {Cam, Cerebro, Corazon, Enjambre, entre, Haz, latido, LATIDO, mano, orbita, Particulas, respira, rnd, ruta, suma, V3} from '../ayuno/escena';
import {animarMat, matOrgano} from '../ayuno/shaders';
import {MANO} from '../cola/hombre';
import {brillo, CuerpoHombre, LienzoCola, Suelo} from '../cola/objetos';
import {C_CO, C_NICOTINA, C_OXIGENO, C_SANO, Cigarrillo, frente, geoCO, geoNicotina, geoO2, PulmonesF, puntosCuerpo} from './objetos';

/**
 * Tomas del vídeo "¿Qué le pasa a tu cuerpo si dejas de fumar hoy?".
 * Cada toma recibe `t` (segundos desde que empieza) y `d` (lo que dura, con el solape de la
 * transición) y monta su propio lienzo 3D. Los instantes clave salen de la locución (`marcas`).
 */
export type PropsToma = {t: number; d: number};
export {C_CO, C_NICOTINA, C_OXIGENO, C_SANO};

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const rotY = (p: V3, a: number): V3 => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];

/** Iluminación de quirófano virtual para el cuerpo completo. */
const LucesCuerpo: React.FC<{piel?: number; calido?: number; frio?: number}> = ({piel = 0, calido = 0, frio = 0}) => (
  <>
    <ambientLight intensity={0.07 + piel * 0.05} color="#4a6aaa" />
    <directionalLight position={[-2, 3, -3]} intensity={1.7} color={frio ? '#8a9ab8' : '#5ab0ff'} />
    <directionalLight position={[2.5, 2, -2]} intensity={1.1} color={frio ? '#7a7a9a' : '#8a6aff'} />
    <directionalLight position={[1.2, 2.2, 3]} intensity={0.5 + piel * 0.9 + calido * 0.5} color="#ffe2cc" />
    <spotLight position={[0.2, 3.2, 1.2]} angle={0.5} penumbra={0.8} intensity={piel * 4} distance={6} color="#fff0e0" />
    <pointLight position={[0.05, 1.32, 0.2]} intensity={0.12 * (1 - piel)} distance={0.5} color="#ff6a7a" />
    <pointLight position={[0, 1.72, 0.2]} intensity={0.08 * (1 - piel)} distance={0.4} color="#b88aff" />
  </>
);

/** Hombre anatómico con los pulmones propios de este vídeo (grises → rosados). */
const PULMON: V3 = [0, 1.33, -0.005];
const CuerpoF: React.FC<React.ComponentProps<typeof CuerpoHombre> & {sano?: number; opPulmon?: number; brilloPulmon?: number}> = ({sano = 0, opPulmon = 0.55, brilloPulmon = 1, ...o}) => {
  const giro = o.giro ?? 0;
  const org = o.organos ?? 1;
  return (
    <>
      <CuerpoHombre {...o} torax={0} />
      {org > 0.01 && (
        <group rotation={[0, giro, 0]}>
          <PulmonesF t={o.t} p={PULMON} s={[0.28, 0.26, 0.28]} op={opPulmon} sano={sano} brillo={brilloPulmon} />
          <Corazon t={o.t} p={[0.022, 1.3, 0.035]} s={0.1} alerta={(o.luzCorazon ?? 0) * 0.4} brillo={1 + (o.luzCorazon ?? 0)} />
        </group>
      )}
    </>
  );
};

/** Cigarrillo entre los dedos de la mano derecha, apuntando hacia delante. */
const enDedos = (): V3 => [MANO[0] - 0.012, MANO[1] - 0.052, MANO[2] + 0.012];
/** Orientación del cigarrillo en la mano: hacia fuera, con la brasa algo levantada. */
const R_DEDOS: V3 = [0, 0.25, 0.35];

/* =================================================================== INTRODUCCIÓN */

/** Hombre con un cigarrillo encendido; el cuerpo se vuelve transparente y se ven los pulmones grises. */
export const TomaIntro: React.FC<PropsToma & {marcas: {ultimo: number}}> = ({t, d, marcas}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.62, 0.98, 1.2], mira: [0.34, 0.84, 0.05], fov: 32},
    {t: 3.0, pos: [0.6, 1.1, 2.3], mira: [0.16, 1.05, 0], fov: 34},
    {t: d, pos: [0.2, 1.34, 1.0], mira: [0.04, 1.28, 0], fov: 33},
  ]);
  const piel = 1 - entre(t, 2.8, 5.8);
  const holo = entre(t, 3, 6) * 0.85;
  const apaga = entre(t, marcas.ultimo + 0.2, marcas.ultimo + 1.6);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={t < 3 ? 0.4 : 0.6} niebla={0.12} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} frio={1} />
      <CuerpoF t={t} piel={piel} holo={holo} esqueleto={entre(t, 3.2, 6)} vasos={entre(t, 3.5, 6.2)} organos={entre(t, 3, 5.5)} sano={0} opPulmon={0.7} brilloPulmon={0.8} giro={-0.12 + t * 0.012} />
      <Cigarrillo t={t} p={enDedos()} r={R_DEDOS} consumo={0.35} brasa={1 - apaga} humo={1 - apaga * 0.8} />
      <pointLight position={[MANO[0] + 0.05, MANO[1] + 0.1, MANO[2] + 0.25]} intensity={0.3} distance={0.6} color="#ffb080" />
      <Suelo color="#8a9ab8" />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#c8ccd8" />
      <Haz p={[0, 2.6, -0.6]} r={[0.35, 0, 0]} largo={3.2} ancho={1.1} color="#9aa8c8" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 20 MINUTOS */

/** Ritmo del corazón (1 = 65 lpm): acelerado al principio y se calma desde `a`. */
export const ritmoCorazon = (t: number, a: number) => 1.36 - 0.25 * entre(t, a - 0.2, a + 3.2);
const tiempoCorazon = (t: number, a: number) => {
  let tt = 0;
  const n = Math.max(1, Math.ceil(t * 30));
  for (let i = 0; i < n; i++) tt += ritmoCorazon(((i + 0.5) / n) * t, a) * (t / n);
  return tt;
};

/** El corazón, acelerado por la nicotina, va recuperando su ritmo. */
export const TomaCorazon: React.FC<PropsToma & {marcas: {baja: number}}> = ({t, d, marcas}) => {
  const tt = tiempoCorazon(t, marcas.baja);
  const lat = latido(tt, 0);
  const calma = entre(t, marcas.baja, marcas.baja + 3);
  const pos = orbita([0, 0.05, 0], 5.4 - (t / d) * 0.9, 0.6 - (t / d) * 0.7, 0.25);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.5} niebla={0.2} post={{bloom: 1.0 + lat * 0.3, bokeh: 3}}>
      <Cam pos={suma(pos, suma(mano(t, 3), [0, lat * 0.004, 0]))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.15} color="#ff8a7a" />
      <directionalLight position={[2, 2, 2]} intensity={1.3} color="#ffe0d0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.8 - calma * 0.4} color="#ff3a4a" />
      <directionalLight position={[-2, -1, 2]} intensity={calma * 1.2} color="#6ab8ff" />
      <pointLight position={[0, 0.2, 0.7]} intensity={0.6 + lat * 1.4} distance={2} color="#ff4a3a" />
      <Corazon t={tt} s={1.15} alerta={(1 - calma) * 0.3} brillo={1.2} desfase={0} />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#ffb0a0" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#ff6a5a" int={0.04} />
    </LienzoCola>
  );
};

/** Arteria vista desde fuera: la nicotina la estrecha; sin ella se relaja y la sangre fluye mejor. */
export const TomaArteria: React.FC<PropsToma & {marcas: {estrecha: number; relaja: number}}> = ({t, d, marcas}) => {
  const k = 1 - 0.4 * entre(t, marcas.estrecha - 0.3, marcas.estrecha + 0.7) + 0.4 * entre(t, marcas.relaja - 0.4, marcas.relaja + 1.4);
  const mats = useMemo(() => {
    const pared = matOrgano({color: '#8a1a22', color2: '#c8505a', vasos: '#ff8a7a', vasosEsc: 2.5, motas: 2, estrias: 24, borde: '#ff7a6a', bordeInt: 1.0, rug: 0.35, barniz: 1, opacidad: 0.42});
    pared.side = THREE.DoubleSide;
    pared.depthWrite = false;
    pared.opacity = 0.3;
    return {
      pared,
      rojo: new THREE.MeshPhysicalMaterial({color: '#c0141e', roughness: 0.35, clearcoat: 0.8, sheen: 0.6, sheenColor: new THREE.Color('#ff6a5a'), emissive: '#3a0004'}),
      anillo: matOrgano({color: '#c84a50', color2: '#ff8a7a', motas: 4, borde: '#ffb0a0', bordeInt: 1.2, rug: 0.4, opacidad: 0.7}),
      nic: brillo(C_NICOTINA, 2.0),
    };
  }, []);
  animarMat(mats.pared, t, (1 - k) * 0.8, (1 - k) * 0.6);
  animarMat(mats.anillo, t, (1 - k) * 1.2, (1 - k) * 0.8);
  const vel = 0.9 / (k * k);
  const nic = 1 - entre(t, marcas.relaja - 0.4, marcas.relaja + 1.6);
  const c = ruta(t, [
    {t: 0, pos: [2.6, 1.0, 2.0], mira: [-0.3, 0, 0], fov: 38},
    {t: d, pos: [2.0, 0.7, 1.6], mira: [-0.5, 0, 0], fov: 38},
  ]);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.12} fondo="#100205" post={{bloom: 1.0, bokeh: 2.5}}>
      <Cam pos={suma(c.pos, mano(t, 4))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.2} color="#ff8a7a" />
      <directionalLight position={[2, 3, 2]} intensity={1.4} color="#ffe0d0" />
      <directionalLight position={[-3, -1, -2]} intensity={1.4} color="#ff3a5a" />
      <pointLight position={[0, 0, 0]} intensity={1.2} distance={2.5} color="#ff5a4a" />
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
      <Enjambre
        geo={geoGlobuloRojo()}
        mat={mats.rojo}
        n={110}
        f={(i, o) => {
          const x = ((((rnd(i) * 7 + t * vel * (0.8 + rnd(i + 1) * 0.4)) % 7) + 7) % 7) - 3.5;
          const a = rnd(i + 2) * Math.PI * 2;
          const r = Math.sqrt(rnd(i + 3)) * 0.36 * k;
          o.position.set(x, Math.cos(a) * r, Math.sin(a) * r);
          o.rotation.set(t * (0.6 + rnd(i + 4)) + i, t * 0.4 + i, 0);
          o.scale.setScalar(0.2);
        }}
      />
      <Enjambre
        geo={geoNicotina()}
        mat={mats.nic}
        n={40}
        f={(i, o) => {
          const x = (rnd(i + 30) - 0.5) * 5 + Math.sin(t * 0.3 + i) * 0.2;
          const a = rnd(i + 31) * Math.PI * 2 + t * 0.2;
          const r = 0.62 + rnd(i + 32) * 0.4 + (1 - nic) * 0.8;
          o.position.set(x, Math.cos(a) * r, Math.sin(a) * r);
          o.rotation.set(t + i, t * 0.6, i);
          o.scale.setScalar(0.07 * Math.max(0, Math.min(1, nic * 1.4 - rnd(i + 33) * 0.4)));
        }}
      />
      <Particulas t={t} n={500} centro={[0, 0, 0]} tam={[6, 3, 3]} size={0.015} op={0.45} color="#ffb0a0" />
    </LienzoCola>
  );
};

/* =================================================================== 12 HORAS */

/** Interior de un vaso sanguíneo: glóbulos rojos y moléculas de monóxido de carbono que se van. */
export const TomaSangreCO: React.FC<PropsToma & {marcas: {normales: number}}> = ({t, marcas}) => {
  const {geo, curva} = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 16; i++) pts.push([Math.sin(i * 0.7) * 2.2, Math.cos(i * 0.5) * 1.4, -i * 5]);
    return tuboVariable(pts, (u) => 1.25 + Math.sin(u * 40) * 0.05, 400, 48);
  }, []);
  const mats = useMemo(() => {
    const pared = matOrgano({color: '#6a0a12', color2: '#c0303a', vasos: '#ff6a5a', vasosEsc: 1.2, motas: 0.8, borde: '#ff4a3a', bordeInt: 0.5, rug: 0.3, barniz: 1, opacidad: 0.85});
    pared.side = THREE.BackSide;
    return {
      pared,
      rojo: new THREE.MeshPhysicalMaterial({color: '#b0101a', roughness: 0.35, clearcoat: 0.8, sheen: 0.6, sheenColor: new THREE.Color('#ff6a5a'), emissive: '#3a0004'}),
      co: new THREE.MeshPhysicalMaterial({color: '#4a4e5a', roughness: 0.5, clearcoat: 0.6, emissive: '#22242e'}),
      o2: brillo(C_OXIGENO, 1.1),
    };
  }, []);
  animarMat(mats.pared, t);
  const L = curva.getLength();
  const vel = 1.5;
  const u0 = 0.06 + (t * vel) / L;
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
  const co = 0.75 - 0.68 * entre(t, marcas.normales - 0.8, marcas.normales + 1.4);
  const o2 = 0.15 + 0.6 * entre(t, marcas.normales - 0.4, marcas.normales + 1.8);
  return (
    <LienzoCola foco={1.2} rango={1.0} niebla={0.09} fondo="#1a0204" post={{bloom: 1.1, aberracion: 0.0025}}>
      <Cam pos={[cp.x, cp.y, cp.z]} mira={[ca.x, ca.y, ca.z]} fov={58} rollo={Math.sin(t * 0.4) * 0.08} />
      <ambientLight intensity={0.25} color="#ff6a5a" />
      <pointLight position={[cp.x, cp.y + 0.3, cp.z]} intensity={3.7} distance={9} color="#ffd8b8" />
      <pointLight position={[ca.x, ca.y, ca.z - 4]} intensity={2 + o2 * 3} distance={10} color={o2 > co ? C_OXIGENO : '#c8c8d8'} />
      <mesh geometry={geo} material={mats.pared} />
      <Enjambre
        geo={geoGlobuloRojo()}
        mat={mats.rojo}
        n={240}
        f={(i, o) => {
          const u = (((rnd(i) + (t * vel * 1.5) / L) % 1) + 1) % 1;
          situar(u, rnd(i + 1) * Math.PI * 2, 0.15 + rnd(i + 2) * 0.85, o);
          o.rotation.set(t * (0.5 + rnd(i + 3)) + i, t * 0.3 + i * 2, rnd(i) * 3);
          o.scale.setScalar(0.42 + rnd(i + 4) * 0.08);
        }}
      />
      <Enjambre
        geo={geoCO()}
        mat={mats.co}
        n={160}
        f={(i, o) => {
          const u = (((rnd(i + 50) + (t * vel * 1.25) / L) % 1) + 1) % 1;
          situar(u, rnd(i + 51) * Math.PI * 2, 0.1 + rnd(i + 52) * 0.8, o);
          o.rotation.set(t * (0.8 + rnd(i)) + i, t * 0.6 + i, t * 0.3);
          o.scale.setScalar(rnd(i + 99) < co ? 0.16 : 0);
        }}
      />
      <Enjambre
        geo={geoO2()}
        mat={mats.o2}
        n={160}
        f={(i, o) => {
          const u = (((rnd(i + 250) + (t * vel * 1.3) / L) % 1) + 1) % 1;
          situar(u, rnd(i + 251) * Math.PI * 2, 0.1 + rnd(i + 252) * 0.8, o);
          o.rotation.set(t * (0.8 + rnd(i)) + i, t * 0.6 + i, t * 0.3);
          o.scale.setScalar(rnd(i + 299) < o2 ? 0.15 : 0);
        }}
      />
      <Particulas t={t} n={600} centro={[cp.x, cp.y, cp.z - 4]} tam={[3, 3, 10]} size={0.03} op={0.5} color="#ffb8a0" vel={0.03} />
    </LienzoCola>
  );
};

/** Un glóbulo rojo de cerca: el monóxido de carbono se pega y el oxígeno rebota sin sitio. */
export const TomaGlobulo: React.FC<PropsToma & {marcas: {pega: number; quita: number}}> = ({t, d, marcas}) => {
  const mats = useMemo(
    () => ({
      rojo: matOrgano({color: '#a8101a', color2: '#e0404a', motas: 3, borde: '#ff7a6a', bordeInt: 1.0, rug: 0.32, barniz: 1, ondula: 0.01}),
      co: new THREE.MeshPhysicalMaterial({color: '#4a4e5a', roughness: 0.5, clearcoat: 0.6, emissive: '#22242e'}),
      o2: brillo(C_OXIGENO, 1.1),
      sitio: new THREE.MeshBasicMaterial({color: '#ffd0c0', transparent: true, opacity: 0.5, toneMapped: false}),
    }),
    [],
  );
  animarMat(mats.rojo, t, 0.2 + 0.2 * Math.sin(t * 2));
  // sitios de unión en la superficie (vista frontal del disco, z > 0)
  const N = 22;
  const sitios = useMemo(() => {
    const r: V3[] = [];
    for (let i = 0; i < N; i++) {
      const a = i * 2.39996;
      const rr = 0.12 + Math.sqrt((i + 0.5) / N) * 0.34;
      const rn = rr / 0.5;
      const h = (0.06 + 0.42 * rn * rn - 0.34 * rn ** 4) * 0.5 * 0.95;
      r.push([Math.cos(a) * rr, Math.sin(a) * rr, h + 0.012]);
    }
    return r;
  }, []);
  const giro = t * 0.08;
  const c = ruta(t, [
    {t: 0, pos: [0.6, 0.45, 3.1], mira: [0, 0, 0], fov: 34},
    {t: d, pos: [0.25, 0.2, 2.2], mira: [0, 0, 0.05], fov: 34},
  ]);
  const llega = (i: number) => entre(t, marcas.pega - 0.4 + rnd(i) * 1.4, marcas.pega + 0.4 + rnd(i) * 1.4);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.4} niebla={0.25} fondo="#160204" post={{bloom: 1.0, bokeh: 3}}>
      <Cam pos={suma(c.pos, mano(t, 6))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.2} color="#ff7a6a" />
      <directionalLight position={[1, 2, 2]} intensity={1.5} color="#ffe0d8" />
      <directionalLight position={[-2, -1, -1]} intensity={1.6} color="#ff3a4a" />
      <pointLight position={[0, 0, 0.6]} intensity={0.8} distance={1.6} color="#ffb0a0" />
      <group rotation={[0.25, -0.2, giro]}>
        <mesh geometry={geoGlobuloRojo()} material={mats.rojo} />
        <Enjambre
          geo={geoCO()}
          mat={mats.co}
          n={N}
          f={(i, o) => {
            const s = sitios[i];
            const k = llega(i);
            o.position.set(s[0] * (1 + (1 - k) * 2.5), s[1] * (1 + (1 - k) * 2.5), s[2] + (1 - k) * 0.7);
            o.rotation.set(Math.PI / 2 * k + (1 - k) * t * 2, (1 - k) * (t + i), 0);
            o.scale.setScalar(0.085);
          }}
        />
      </group>
      {/* oxígeno que se acerca y rebota: no encuentra sitio libre */}
      <Enjambre
        geo={geoO2()}
        mat={mats.o2}
        n={26}
        f={(i, o) => {
          const per = 2.2 + rnd(i) * 0.8;
          const f = (((t - marcas.quita + 1.2) / per + rnd(i + 1)) % 1 + 1) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          const b = rnd(i + 3) * 0.6;
          const rr = 0.5 + Math.abs(f - 0.5) * 2 * 0.9;
          o.position.set(Math.cos(a) * rr * 0.9, Math.sin(a) * rr * 0.7, 0.28 + b + Math.abs(f - 0.5) * 0.4);
          o.rotation.set(t * 2 + i, t + i, 0);
          o.scale.setScalar(0.06 * entre(t, marcas.quita - 0.8, marcas.quita));
        }}
      />
      <Particulas t={t} n={500} centro={[0, 0, 0]} tam={[2, 2, 2]} size={0.008} op={0.5} color="#ffb8a8" />
    </LienzoCola>
  );
};

/** El oxígeno vuelve a llegar a todo el cuerpo: una ola azul sale de los pulmones. */
export const TomaOxigeno: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.7, 1.25, 2.9], mira: [0, 1.0, 0], fov: 34},
    {t: d, pos: [0.35, 1.2, 2.3], mira: [0, 1.02, 0], fov: 34},
  ]);
  const giro = 0.15 - t * 0.02;
  const pts = puntosCuerpo();
  const mO = useMemo(() => brillo(C_OXIGENO, 1.6), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const R = (t - 0.4) * 0.55;
  const centro = new THREE.Vector3(...PULMON);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.2} niebla={0.12} post={{bokeh: 2, bloom: 1.1}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo />
      <pointLight position={[0, 1.33, 0.3]} intensity={0.4 + entre(t, 0.2, 1.5) * 0.6} distance={1.2} color={C_OXIGENO} />
      <CuerpoF t={t} piel={0} holo={0.6} esqueleto={0.35} sano={0.25 + entre(t, 0, d) * 0.15} opPulmon={0.6} brilloPulmon={1.4} giro={giro} />
      <group rotation={[0, giro, 0]}>
        <Enjambre
          geo={esf}
          mat={mO}
          n={pts.length}
          f={(i, o) => {
            const p = pts[i];
            const dd = p.distanceTo(centro);
            const w = frente(dd, R, 0.2);
            const ola = Math.exp(-(((dd - R) / 0.08) ** 2));
            o.position.copy(p);
            o.scale.setScalar(0.0035 * (w * (0.5 + 0.3 * Math.sin(t * 3 + i)) + ola * 1.2));
          }}
        />
      </group>
      <Suelo color="#4ad8ff" />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.5} color="#b8f0ff" />
    </LienzoCola>
  );
};

/* =================================================================== 3 DÍAS */

/** La nicotina sale del cuerpo: moléculas que se alejan y se apagan. */
export const TomaNicotinaSale: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [-0.6, 1.4, 2.4], mira: [0, 1.25, 0], fov: 34},
    {t: d, pos: [-0.25, 1.38, 1.6], mira: [0, 1.32, 0], fov: 34},
  ]);
  const giro = -0.2 + t * 0.02;
  const pts = puntosCuerpo();
  const mN = useMemo(() => brillo(C_NICOTINA, 2.4), []);
  const queda = 1 - entre(t, 0.4, d * 0.75) * 0.93;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.0} niebla={0.12} post={{bokeh: 2, bloom: 1.0}}>
      <Cam pos={suma(c.pos, mano(t))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo />
      <CuerpoF t={t} piel={0} holo={0.6} esqueleto={0.35} sano={0.35} opPulmon={0.55} luzCerebro={0.3} giro={giro} />
      <group rotation={[0, giro, 0]}>
        <Enjambre
          geo={geoNicotina()}
          mat={mN}
          n={260}
          f={(i, o) => {
            const p = pts[(i * 5) % pts.length];
            // cada molécula sale en su momento y se aleja hacia fuera
            const f = Math.max(0, Math.min(1, (1 - queda - rnd(i + 7) * 0.93) * 4));
            const dir = new THREE.Vector3(p.x, 0, p.z).normalize();
            o.position.set(p.x + dir.x * f * 0.5, p.y + f * 0.25, p.z + dir.z * f * 0.5 + f * 0.1);
            o.rotation.set(t + i, t * 0.6 + i, 0);
            o.scale.setScalar(0.011 * (1 - f) * (1 - entre(t, d - 1, d)));
          }}
        />
      </group>
      <Suelo color="#c8e05a" />
      <Particulas t={t} n={900} centro={[0, 1.1, 0]} tam={[3, 2.6, 3]} size={0.01} op={0.45} color="#e0f0b0" />
    </LienzoCola>
  );
};

/** Instantes de los "ataques de ganas": fuertes con cada palabra y luego más débiles. */
export const ataquesAnsia = (m: {ansiedad: number; irrita: number; ganas: number; pero: number}, d: number) => {
  const r: {t: number; a: number}[] = [
    {t: m.ansiedad, a: 0.8},
    {t: m.irrita, a: 0.9},
    {t: m.ganas, a: 1},
  ];
  let k = 0;
  for (let s = m.pero + 0.3; s < d - 0.6; s += 1.25) r.push({t: s, a: 0.75 * Math.pow(0.7, k++)});
  return r;
};

/** El cerebro echa de menos la nicotina: pulsos de ansiedad que poco a poco se debilitan. */
export const TomaAnsia: React.FC<PropsToma & {marcas: {ansiedad: number; irrita: number; ganas: number; pero: number}}> = ({t, d, marcas}) => {
  const pos = orbita([0, 0, 0], 2.9 - (t / d) * 0.6, -0.5 + (t / d) * 0.8, 0.4);
  const at = ataquesAnsia(marcas, d);
  const pulso = at.reduce((s, x) => s + (t < x.t - 0.05 ? 0 : x.a * Math.exp(-(t - x.t) / 0.45) * Math.min(1, (t - x.t + 0.05) / 0.08)), 0);
  const irr = entre(t, marcas.irrita - 0.2, marcas.irrita + 0.4) * (1 - entre(t, marcas.pero, marcas.pero + 3));
  const temblor: V3 = [Math.sin(t * 31) * 0.006 * irr, Math.sin(t * 27 + 1) * 0.006 * irr, 0];
  const mN = useMemo(() => brillo(C_NICOTINA, 2), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.6} niebla={0.16} fondo="#08020a" post={{bloom: 1 + pulso * 0.4, aberracion: 0.002 + irr * 0.003}}>
      <Cam pos={suma(suma(pos, mano(t, 3)), temblor)} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.14} color="#8a5aaa" />
      <directionalLight position={[2, 2, 2]} intensity={1.4} color="#f0d0e0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.5} color="#9a4aff" />
      <pointLight position={[0, 0.55, 0.6]} intensity={0.2 + pulso * 3.5} distance={2} color="#ff3a2a" />
      <pointLight position={[0, 0.6, -0.6]} intensity={pulso * 2.5} distance={2} color="#ff5a2a" />
      <Cerebro t={t} s={1.2} alerta={Math.min(1, pulso) * 0.9} brillo={1} chispas={10 + pulso * 40} />
      {/* receptores de nicotina vacíos: puntos verdes que parpadean pidiendo más */}
      <Enjambre
        geo={esf}
        mat={mN}
        n={70}
        f={(i, o) => {
          const a = rnd(i) * Math.PI * 2;
          const b = (rnd(i + 1) - 0.5) * 1.4;
          const r = 0.78 + rnd(i + 2) * 0.1;
          o.position.set(Math.cos(a) * r * Math.cos(b * 0.6), 0.1 + Math.sin(b) * 0.55, Math.sin(a) * r * 0.85 * Math.cos(b * 0.6));
          o.scale.setScalar(0.012 * (0.3 + Math.min(1.2, pulso) * (0.5 + 0.5 * Math.sin(t * 9 + i))));
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.45} color="#ff9ab0" />
    </LienzoCola>
  );
};

/* =================================================================== 1 MES */

/** Los pulmones de cerca: el gris del humo va dando paso al rosa. */
export const TomaPulmones: React.FC<PropsToma> = ({t, d}) => {
  const pos = orbita([0, -0.05, 0], 3.3 - (t / d) * 0.6, 0.5 - (t / d) * 0.5, 0.2);
  const sano = 0.15 + entre(t, 0.5, d) * 0.5;
  const mH = useMemo(() => new THREE.MeshStandardMaterial({color: '#3a2a22', roughness: 1, transparent: true, opacity: 0.8}), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.7} niebla={0.15} fondo="#04060e" post={{bloom: 1.0, bokeh: 2.5}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, -0.05, 0]} fov={36} />
      <ambientLight intensity={0.18} color="#8aa0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.5} color="#fff0f0" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#9ab0ff" />
      <pointLight position={[0, 0, 0.9]} intensity={0.2 + sano * 0.9} distance={2.5} color={C_SANO} />
      <PulmonesF t={t} s={1.15} op={0.96} sano={sano} />
      {/* restos de hollín que salen por los bronquios */}
      <Enjambre
        geo={esf}
        mat={mH}
        n={90}
        f={(i, o) => {
          const f = (t * (0.18 + rnd(i) * 0.12) + rnd(i + 1)) % 1;
          const a = rnd(i + 2) * Math.PI * 2;
          const r0 = (0.5 + rnd(i + 3) * 0.3) * (1 - f);
          o.position.set(Math.cos(a) * r0 * 0.9, -0.3 + f * 1.4, Math.sin(a) * r0 * 0.4 + 0.05);
          o.scale.setScalar(0.012 * Math.sin(Math.PI * f) * (1.2 - sano));
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.45} color="#ffc8d8" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#ff9ab8" int={0.04} />
    </LienzoCola>
  );
};

/** Los cilios de las vías respiratorias: crecen de nuevo y barren la suciedad. */
const COL = 46;
const FIL = 26;
export const TomaCilios: React.FC<PropsToma> = ({t, d}) => {
  const rec = 0.2 + entre(t, 0.3, d * 0.7) * 0.8;
  const mats = useMemo(() => {
    const suelo = matOrgano({color: '#c86a7a', color2: '#f0a0b0', vasos: '#8a2a4a', vasosEsc: 3, motas: 5, borde: '#ffb0c0', bordeInt: 0.6, rug: 0.35, barniz: 1, ondula: 0.02});
    return {
      suelo,
      cilio: matOrgano({color: '#f0c8d0', color2: '#ffe8ee', motas: 8, borde: '#ffffff', bordeInt: 0.9, rug: 0.4, barniz: 0.8}),
      sucio: new THREE.MeshPhysicalMaterial({color: '#4a3424', roughness: 0.4, clearcoat: 0.6, transparent: true, opacity: 0.92}),
      moco: new THREE.MeshPhysicalMaterial({color: '#e8e0b8', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.35, transmission: 0.3}),
    };
  }, []);
  animarMat(mats.suelo, t);
  animarMat(mats.cilio, t, 0.2);
  const geoC = useMemo(() => {
    const g = new THREE.CapsuleGeometry(0.016, 0.42, 3, 8);
    g.translate(0, 0.226, 0);
    return g;
  }, []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);
  const c = ruta(t, [
    {t: 0, pos: [-2.0, 1.0, 1.7], mira: [0.4, 0.2, 0], fov: 38},
    {t: d, pos: [-1.3, 0.75, 1.25], mira: [0.4, 0.25, 0], fov: 38},
  ]);
  const W = 4.6;
  const H = 2.6;
  const ola = (x: number) => Math.sin(x * 2.4 - t * 7) * (0.25 + 0.75 * rec);
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={1.2} niebla={0.22} fondo="#120408" post={{bloom: 0.9, bokeh: 3}}>
      <Cam pos={suma(c.pos, mano(t, 6))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.25} color="#ff9ab0" />
      <directionalLight position={[1, 3, 2]} intensity={1.5} color="#fff0f0" />
      <directionalLight position={[-3, 1, -2]} intensity={1.2} color="#7ab8ff" />
      <pointLight position={[0.5, 0.9, 0.5]} intensity={1 + rec} distance={4} color="#ffd0dc" />
      <mesh material={mats.suelo} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W + 2, H + 2, 60, 40]} />
      </mesh>
      <Enjambre
        geo={geoC}
        mat={mats.cilio}
        n={COL * FIL}
        f={(i, o) => {
          const cx = i % COL;
          const cz = Math.floor(i / COL);
          const x = (cx / (COL - 1) - 0.5) * W + (rnd(i) - 0.5) * 0.06;
          const z = (cz / (FIL - 1) - 0.5) * H + (rnd(i + 1) - 0.5) * 0.06;
          o.position.set(x, 0, z);
          // los dañados recuperan su longitud a distinto ritmo
          const largo = Math.min(1, 0.25 + rec * (0.75 + rnd(i + 2) * 0.5)) * (0.85 + rnd(i + 3) * 0.3);
          o.rotation.set(0.05 * Math.sin(t * 3 + i), 0, -0.55 * ola(x + rnd(i + 4) * 0.2) - 0.1);
          o.scale.set(1, largo, 1);
        }}
      />
      {/* partículas de suciedad y moco que los cilios empujan hacia fuera (+x) */}
      <Enjambre
        geo={esf}
        mat={mats.sucio}
        n={70}
        f={(i, o) => {
          const v = 0.05 + rec * 0.45;
          const x = ((((rnd(i) * W + t * v * (0.8 + rnd(i + 1) * 0.4)) % W) + W) % W) - W / 2;
          const z = (rnd(i + 2) - 0.5) * H * 0.9;
          o.position.set(x, 0.46 + Math.sin(t * 7 - x * 2.4) * 0.02 + rnd(i + 3) * 0.05, z);
          o.scale.set(0.05 + rnd(i + 4) * 0.05, 0.03 + rnd(i + 5) * 0.02, 0.05 + rnd(i + 6) * 0.04);
        }}
      />
      <Enjambre
        geo={esf}
        mat={mats.moco}
        n={24}
        f={(i, o) => {
          const v = 0.05 + rec * 0.45;
          const x = ((((rnd(i + 40) * W + t * v) % W) + W) % W) - W / 2;
          const z = (rnd(i + 41) - 0.5) * H * 0.8;
          o.position.set(x, 0.48, z);
          o.scale.set(0.18 + rnd(i + 42) * 0.1, 0.05, 0.14 + rnd(i + 43) * 0.08);
        }}
      />
      <Particulas t={t} n={500} centro={[0, 0.8, 0]} tam={[5, 1.4, 3]} size={0.02} op={0.45} color="#ffd8e0" />
    </LienzoCola>
  );
};

/** Respiras mejor: los pulmones se llenan de aire limpio. */
export const TomaRespira: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [0, 0.35, 3.6], mira: [0, 0.15, 0], fov: 36},
    {t: d, pos: [0.5, 0.25, 2.9], mira: [0, 0.1, 0], fov: 36},
  ]);
  const sano = 0.6 + entre(t, 0, d) * 0.25;
  const mA = useMemo(() => brillo('#c8f4ff', 2.2), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const r = respira(t);
  const inhala = Math.max(0, Math.sin((2 * Math.PI * t) / 4.2));
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={0.9} niebla={0.12} fondo="#03060e" post={{bloom: 1.1, bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t, 3))} mira={c.mira} fov={c.fov} />
      <ambientLight intensity={0.2} color="#8ab0ff" />
      <directionalLight position={[2, 2, 2]} intensity={1.5} color="#fff4f4" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#ff8aa8" />
      <pointLight position={[0, 0, 1]} intensity={0.6 + r * 0.8} distance={3} color={C_SANO} />
      <PulmonesF t={t} s={1.15} op={0.94} sano={sano} aire={1} brillo={1.2} />
      {/* aire que entra por la tráquea y se reparte */}
      <Enjambre
        geo={esf}
        mat={mA}
        n={160}
        f={(i, o) => {
          const f = (t * 0.24 + rnd(i)) % 1;
          const lado = rnd(i + 1) > 0.5 ? 1 : -1;
          const y = f < 0.4 ? 1.3 - f * 2.4 : 0.34 - (f - 0.4) * 1.1;
          const x = f < 0.4 ? (rnd(i + 2) - 0.5) * 0.05 : lado * (0.08 + (f - 0.4) * 0.9 * (0.4 + rnd(i + 3)));
          const z = (rnd(i + 4) - 0.5) * (f < 0.4 ? 0.05 : 0.4 * (f - 0.4));
          o.position.set(x, y, z + 0.05);
          o.scale.setScalar(0.012 * (0.4 + inhala) * Math.sin(Math.PI * f));
        }}
      />
      <Particulas t={t} n={700} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.45} color="#d8f0ff" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#8ad8ff" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== 1 AÑO */

/** Corazón sano: latido tranquilo y arterias coronarias limpias. */
export const TomaCorazonSano: React.FC<PropsToma> = ({t, d}) => {
  const lat = latido(t * 1.05, 0);
  const pos = orbita([0, 0.05, 0], 4.6 - (t / d) * 0.6, -0.6 + (t / d) * 0.9, 0.3);
  const mS = useMemo(() => brillo(C_SANO, 2.2), []);
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.5} niebla={0.2} post={{bloom: 1.0 + lat * 0.25, bokeh: 3}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, 0, 0]} fov={34} />
      <ambientLight intensity={0.18} color="#ffa0b0" />
      <directionalLight position={[2, 2, 2]} intensity={1.5} color="#fff0e8" />
      <directionalLight position={[-2, 1, -2]} intensity={1.5} color="#ff5a7a" />
      <directionalLight position={[-2, -1, 2]} intensity={0.8} color="#ffd08a" />
      <pointLight position={[0, 0.2, 0.7]} intensity={0.5 + lat * 1.1} distance={2} color="#ff6a7a" />
      <Corazon t={t * 1.05} s={1.15} brillo={1.4} desfase={0} />
      <Enjambre
        geo={esf}
        mat={mS}
        n={60}
        f={(i, o) => {
          const a = rnd(i) * Math.PI * 2 + t * 0.25;
          const h = (rnd(i + 1) - 0.5) * 1.6;
          const r = 1.05 + rnd(i + 2) * 0.4;
          o.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
          o.scale.setScalar(0.01 * (0.6 + 0.4 * Math.sin(t * 2 + i)));
        }}
      />
      <Particulas t={t} n={600} centro={[0, 0, 0]} tam={[3, 3, 3]} size={0.012} op={0.5} color="#ffd0d8" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1} color="#ff8aa8" int={0.04} />
    </LienzoCola>
  );
};
void LATIDO;

/** Pulmones sanos y luminosos; la cámara se aleja. */
export const TomaPulmonSano: React.FC<PropsToma> = ({t, d}) => {
  const pos = orbita([0, -0.05, 0], 2.6 + (t / d) * 1.0, 0.4 - (t / d) * 0.6, 0.15);
  return (
    <LienzoCola foco={Math.hypot(...pos)} rango={0.8} niebla={0.12} fondo="#06040c" post={{bloom: 1.1, bokeh: 2}}>
      <Cam pos={suma(pos, mano(t, 3))} mira={[0, -0.05, 0]} fov={36} />
      <ambientLight intensity={0.2} color="#ffb0c0" />
      <directionalLight position={[2, 2, 2]} intensity={1.5} color="#fff4ec" />
      <directionalLight position={[-2, 1, -2]} intensity={1.6} color="#ff7aa0" />
      <pointLight position={[0, 0, 1]} intensity={1.1} distance={3} color="#ffd8e0" />
      <PulmonesF t={t} s={1.15} op={0.96} sano={1} brillo={1.4} />
      <Particulas t={t} n={900} centro={[0, 0, 0]} tam={[3.5, 3.5, 3.5]} size={0.014} op={0.55} color="#ffe0b8" />
      <Haz p={[0, 2.2, -0.8]} r={[0.4, 0, 0]} largo={3} ancho={1.2} color="#ffb0c8" int={0.05} />
    </LienzoCola>
  );
};

/* =================================================================== FINAL */

/** El cigarrillo cae al suelo y se apaga; luz cálida, pulmones rosados y la cámara se aleja. */
export const TomaFinal: React.FC<PropsToma> = ({t, d}) => {
  const c = ruta(t, [
    {t: 0, pos: [0.85, 0.75, 1.3], mira: [0.34, 0.45, 0.1], fov: 34},
    {t: 5.5, pos: [0.8, 1.05, 1.9], mira: [0.2, 0.95, 0.05], fov: 34},
    {t: d, pos: [0.3, 1.05, 4.1], mira: [0.12, 0.98, 0.05], fov: 34},
  ]);
  const cae = entre(t, 0.4, 1.4);
  const a = enDedos();
  const suelo: V3 = [a[0] + 0.08, 0.004, a[2] + 0.12];
  const p: V3 = [a[0] + (suelo[0] - a[0]) * cae, a[1] + (suelo[1] - a[1]) * (cae * cae), a[2] + (suelo[2] - a[2]) * cae];
  const piel = 0.15 + entre(t, 5.5, d * 0.85) * 0.45;
  return (
    <LienzoCola foco={dist(c.pos, c.mira)} rango={t < 5 ? 0.4 : 1.5} niebla={0.1} post={{bokeh: 2}}>
      <Cam pos={suma(c.pos, mano(t, 0.8))} mira={c.mira} fov={c.fov} />
      <LucesCuerpo piel={piel} calido={1} />
      <CuerpoF t={t} piel={piel} holo={0.75 - piel * 0.4} esqueleto={0.3} vasos={0.8} organos={1 - piel * 0.4} sano={1} opPulmon={0.75} brilloPulmon={1.5} giro={0.05} />
      <Cigarrillo t={t} p={p} r={[0, R_DEDOS[1] + cae * 0.9, R_DEDOS[2] * (1 - cae)]} consumo={0.4} brasa={1 - entre(t, 1.2, 3)} humo={1 - entre(t, 1, 3.2)} />
      <pointLight position={[0, 1.33, 0.3]} intensity={0.35} distance={0.8} color={C_SANO} />
      <Suelo color="#ffb070" />
      <Particulas t={t} n={900} centro={[0.1, 1.1, 0]} tam={[3.5, 2.8, 3.5]} size={0.012} op={0.5} color="#ffe0b0" />
      <Haz p={[0, 2.8, -0.4]} r={[0.25, 0, 0]} largo={3.4} ancho={1.3} color="#ffb060" int={0.06} />
    </LienzoCola>
  );
};
void rotY;
