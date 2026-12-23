import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Cerebro, Corazon, Enjambre, rnd, V3} from '../ayuno/escena';
import {matHolograma, matPiel} from '../ayuno/shaders';
import {brillo} from '../cola/objetos';
import {
  curvaArteriaMuslo,
  curvaArteriaPierna,
  curvaMedula,
  curvaNervioMuslo,
  curvaNervioPierna,
  CADERA_X,
  geoArteriaMuslo,
  geoArteriaPierna,
  geoBrazos,
  geoMedula,
  geoMuslo,
  geoNervioMuslo,
  geoNervioPierna,
  geoPie,
  geoPierna,
  geoTronco,
  HOMBROS,
  MUSLO,
  PIERNA,
  Pose,
  poseSentadilla,
  TRONCO,
} from './persona';

/**
 * Piezas 3D propias del vídeo "¿Qué le pasa a tu cuerpo si haces 20 sentadillas al día durante 30 días?":
 * la persona articulada (piel u holograma, con músculos que se encienden, huesos, nervios con
 * señales, arterias con sangre, cerebro y corazón) y la esterilla.
 */

/** Colores de la historia. */
export const C_MUSCULO = '#ff6a3a';
export const C_NERVIO = '#ffe07a';
export const C_SANGRE = '#ff3a4a';
export const C_GLUCOSA = '#9af0ff';
export const C_REPARA = '#5affb0';
export const C_HUESO = '#fff2d0';
export const C_FUERZA = '#ffb83a';

export type EstadoAtleta = {
  t: number;
  pose?: Pose;
  /** opacidad de la piel */
  piel?: number;
  /** intensidad del holograma */
  holo?: number;
  /** cuádriceps y glúteos encendidos (0..1) */
  musculos?: number;
  /** brillo extra que sigue al esfuerzo (0..1) */
  esfuerzo?: number;
  /** huesos visibles (0..1) */
  huesos?: number;
  /** nervios visibles y señales que bajan (0..1) */
  nervios?: number;
  /** velocidad de las señales nerviosas */
  velSenal?: number;
  /** arterias y sangre que baja (0..1) */
  sangre?: number;
  velSangre?: number;
  /** cerebro y corazón visibles (0..1) */
  organos?: number;
  /** tiempo interno del corazón (para que lata más rápido) */
  tc?: number;
  luzCerebro?: number;
  giro?: number;
  p?: V3;
  /** color de los músculos encendidos (por defecto, naranja de esfuerzo) */
  colorMusculo?: string;
};

const esfera = new THREE.SphereGeometry(1, 16, 12);
const esferaB = new THREE.SphereGeometry(1, 8, 6);

/** Partículas que recorren una curva en bucle (señales nerviosas o sangre). */
const Flujo: React.FC<{curva: THREE.CatmullRomCurve3; mat: THREE.Material; n: number; t: number; vel: number; tam: number; on: number; desfase?: number}> = ({curva, mat, n, t, vel, tam, on, desfase = 0}) => (
  <Enjambre
    geo={esferaB}
    mat={mat}
    n={n}
    f={(i, o) => {
      const f = (((t * vel + i / n + desfase) % 1) + 1) % 1;
      o.position.copy(curva.getPointAt(f));
      o.scale.setScalar(tam * on * Math.sin(f * Math.PI) ** 0.5 * (0.7 + rnd(i) * 0.6));
    }}
  />
);

export const Atleta: React.FC<EstadoAtleta> = ({
  t,
  pose = poseSentadilla(0),
  piel = 0,
  holo = 0.8,
  musculos = 0,
  esfuerzo = 0,
  huesos = 0,
  nervios = 0,
  velSenal = 1.2,
  sangre = 0,
  velSangre = 0.6,
  organos = 0,
  tc = t,
  luzCerebro = 0,
  giro = 0,
  p = [0, 0, 0],
  colorMusculo = C_MUSCULO,
}) => {
  const m = useMemo(
    () => ({
      piel: matPiel(),
      holo: matHolograma('#2a8aff', '#8ad8ff'),
      musc: (() => {
        const x = brillo(C_MUSCULO, 1.6);
        x.transparent = true;
        x.depthWrite = false;
        return x;
      })(),
      hueso: (() => {
        const x = new THREE.MeshStandardMaterial({color: '#f4ead0', emissive: C_HUESO, emissiveIntensity: 0.4, roughness: 0.5, transparent: true});
        return x;
      })(),
      nervio: (() => {
        const x = brillo(C_NERVIO, 1.4);
        x.transparent = true;
        return x;
      })(),
      senal: brillo('#fff6d0', 4),
      arteria: (() => {
        const x = brillo('#c81a2a', 1.0);
        x.transparent = true;
        return x;
      })(),
      globulo: brillo('#ff5a5a', 2.2),
    }),
    [],
  );
  m.piel.color.set('#b98468');
  m.piel.opacity = piel;
  m.piel.depthWrite = piel > 0.98;
  m.piel.visible = piel > 0.01;
  const hm = m.holo as THREE.ShaderMaterial;
  (hm.uniforms.uT as {value: number}).value = t;
  (hm.uniforms.uOp as {value: number}).value = holo;
  hm.visible = holo > 0.01;
  m.musc.color.set(colorMusculo);
  m.musc.emissive.set(colorMusculo);
  m.musc.opacity = musculos * (0.55 + esfuerzo * 0.4);
  m.musc.emissiveIntensity = 1.2 + esfuerzo * 2.2;
  m.musc.visible = musculos > 0.01;
  m.hueso.opacity = huesos;
  m.hueso.visible = huesos > 0.01;
  m.nervio.opacity = nervios;
  m.nervio.visible = nervios > 0.01;
  m.arteria.opacity = sangre * 0.85;
  m.arteria.visible = sangre > 0.01;

  const piezas = (geo: THREE.BufferGeometry) => (
    <>
      <mesh geometry={geo} material={m.piel} />
      <mesh geometry={geo} material={m.holo} scale={1.006} />
    </>
  );
  const pierna = (s: 1 | -1, k: number) => (
    <group key={s} position={[s * CADERA_X, 0, 0]} rotation={[-pose.muslo[k], 0, s * 0.03]}>
      {piezas(geoMuslo())}
      {/* cuádriceps (delante) e isquiotibiales (detrás) */}
      <mesh geometry={esfera} material={m.musc} position={[0.005, -0.2, 0.035]} scale={[0.064, 0.165, 0.058]} />
      <mesh geometry={esfera} material={m.musc} position={[0, -0.19, -0.03]} scale={[0.052, 0.14, 0.045]} visible={musculos > 0.01} />
      {/* fémur y rótula */}
      <mesh material={m.hueso} position={[0, -MUSLO / 2, 0]}>
        <capsuleGeometry args={[0.017, MUSLO - 0.06, 6, 12]} />
      </mesh>
      <mesh geometry={esfera} material={m.hueso} position={[s * -0.012, -0.012, 0.0]} scale={0.03} />
      <mesh geometry={esfera} material={m.hueso} position={[0, -MUSLO + 0.005, 0.05]} scale={[0.025, 0.028, 0.012]} />
      {nervios > 0.01 && (
        <>
          <mesh geometry={geoNervioMuslo()} material={m.nervio} />
          <Flujo curva={curvaNervioMuslo()} mat={m.senal} n={8} t={t} vel={velSenal} tam={0.007} on={nervios} desfase={-0.35} />
        </>
      )}
      {sangre > 0.01 && (
        <>
          <mesh geometry={geoArteriaMuslo()} material={m.arteria} />
          <Flujo curva={curvaArteriaMuslo()} mat={m.globulo} n={22} t={t} vel={velSangre} tam={0.0065} on={sangre} />
        </>
      )}
      <group position={[0, -MUSLO, 0]} rotation={[pose.rodilla[k], 0, 0]}>
        {piezas(geoPierna())}
        {/* gemelo */}
        <mesh geometry={esfera} material={m.musc} position={[0, -0.13, -0.03]} scale={[0.045, 0.11, 0.042]} />
        <mesh material={m.hueso} position={[0, -PIERNA / 2, 0.01]}>
          <capsuleGeometry args={[0.014, PIERNA - 0.05, 6, 12]} />
        </mesh>
        {nervios > 0.01 && (
          <>
            <mesh geometry={geoNervioPierna()} material={m.nervio} />
            <Flujo curva={curvaNervioPierna()} mat={m.senal} n={6} t={t} vel={velSenal} tam={0.006} on={nervios} desfase={-0.7} />
          </>
        )}
        {sangre > 0.01 && (
          <>
            <mesh geometry={geoArteriaPierna()} material={m.arteria} />
            <Flujo curva={curvaArteriaPierna()} mat={m.globulo} n={16} t={t} vel={velSangre} tam={0.0055} on={sangre} desfase={0.3} />
          </>
        )}
        <group position={[0, -PIERNA, 0]} rotation={[pose.muslo[k] - pose.rodilla[k] + (pose.pie ?? 0), 0, 0]}>
          {piezas(geoPie())}
        </group>
      </group>
    </group>
  );

  return (
    <group position={p} rotation={[0, giro, 0]}>
      <group position={pose.pelvis}>
        <group rotation={[pose.tronco, 0, 0]}>
          {piezas(geoTronco())}
          {/* glúteos */}
          {([1, -1] as const).map((s) => (
            <mesh key={s} geometry={esfera} material={m.musc} position={[s * 0.072, -0.04, -0.05]} scale={[0.075, 0.08, 0.065]} />
          ))}
          <group position={HOMBROS} rotation={[pose.brazos, 0, 0]}>
            {piezas(geoBrazos())}
          </group>
          {organos > 0.01 && (
            <>
              <Cerebro t={t} p={TRONCO.cerebro} s={0.15} brillo={1 + luzCerebro * 1.5} chispas={luzCerebro > 0.05 ? 16 : 0} />
              <Corazon t={tc} p={TRONCO.corazon} s={0.1} brillo={1.2} desfase={0} />
              <pointLight position={[0, TRONCO.cerebro[1] + 0.03, 0.2]} intensity={luzCerebro * 0.4} distance={0.35} color="#ffe08a" />
            </>
          )}
          {nervios > 0.01 && (
            <>
              <mesh geometry={geoMedula()} material={m.nervio} />
              <Flujo curva={curvaMedula()} mat={m.senal} n={10} t={t} vel={velSenal} tam={0.008} on={nervios} />
            </>
          )}
          {/* columna y pelvis (sencillas) */}
          <mesh material={m.hueso} position={[0, 0.28, -0.075]}>
            <capsuleGeometry args={[0.016, 0.5, 6, 12]} />
          </mesh>
          <mesh material={m.hueso} position={[0, 0.02, -0.01]} rotation={[1.3, 0, 0]} scale={[1, 0.75, 0.6]}>
            <torusGeometry args={[0.1, 0.028, 10, 28]} />
          </mesh>
        </group>
        {pierna(1, 0)}
        {pierna(-1, 1)}
      </group>
    </group>
  );
};

/** Esterilla de entrenamiento bajo los pies. */
export const Esterilla: React.FC<{color?: string}> = ({color = '#2a2a4a'}) => {
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({color, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color('#5a8aff'), emissive: '#05050f'}), [color]);
  return (
    <mesh material={mat} position={[0, 0.006, 0.08]}>
      <boxGeometry args={[0.7, 0.012, 1.5]} />
    </mesh>
  );
};
