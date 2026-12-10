import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Cerebro, Corazon, Enjambre, Pulmones, rnd, V3} from '../ayuno/escena';
import {matHolograma, matPiel} from '../ayuno/shaders';
import {brillo} from '../cola/objetos';
import {curvaVago, geoMeditador, geoVago, MED} from './persona';

/**
 * Piezas 3D propias del vídeo "¿Qué le pasa a tu cuerpo si meditas 10 minutos al día durante 30 días?":
 * la persona que medita (piel u holograma, con cerebro, pulmones, corazón y nervio vago), el cojín
 * y los pensamientos que flotan.
 */

/** Colores de la historia. */
export const C_CALMA = '#7dffd8';
export const C_ALERTA = '#ff6a4a';
export const C_VAGO = '#ffe08a';
export const C_MENTE = '#b08aff';
export const C_NOCHE = '#4a6aff';
export const C_SANGRE = '#ff4a5a';

export type EstadoMeditador = {
  t: number;
  /** opacidad de la piel */
  piel?: number;
  /** intensidad del holograma */
  holo?: number;
  /** órganos visibles (0..1) */
  organos?: number;
  /** tiempo interno de la respiración (para Pulmones) */
  tr?: number;
  /** tiempo interno del corazón */
  tc?: number;
  /** nervio vago encendido (0..1) */
  vago?: number;
  luzCerebro?: number;
  /** tono de alerta (rojo) frente a calma (turquesa) */
  alerta?: number;
  calma?: number;
  giro?: number;
  p?: V3;
  s?: number;
};

export const Meditador: React.FC<EstadoMeditador> = ({t, piel = 0, holo = 0.8, organos = 1, tr = t, tc = t, vago = 0, luzCerebro = 0, alerta = 0, calma = 0, giro = 0, p = [0, 0, 0], s = 1}) => {
  const m = useMemo(
    () => ({
      piel: matPiel(),
      holo: matHolograma('#2a8aff', '#8ad8ff'),
      holoA: matHolograma('#ff4a2a', '#ffb08a'),
      holoC: matHolograma('#1affc0', '#b0fff0'),
      vago: brillo(C_VAGO, 2.2),
      señal: brillo('#fff4c8', 3.5),
    }),
    [],
  );
  m.piel.color.set('#b98468');
  m.piel.opacity = piel;
  m.piel.depthWrite = piel > 0.98;
  m.piel.visible = piel > 0.01;
  const capas: [THREE.ShaderMaterial, number][] = [
    [m.holo as THREE.ShaderMaterial, holo * (1 - Math.max(alerta, calma))],
    [m.holoA as THREE.ShaderMaterial, holo * alerta],
    [m.holoC as THREE.ShaderMaterial, holo * calma],
  ];
  for (const [mat, op] of capas) {
    (mat.uniforms.uT as {value: number}).value = t;
    (mat.uniforms.uOp as {value: number}).value = op;
    mat.visible = op > 0.01;
  }
  m.vago.opacity = vago;
  m.vago.transparent = true;
  m.vago.visible = vago > 0.01;
  const esf = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  const curva = curvaVago();
  return (
    <group position={p} scale={s} rotation={[0, giro, 0]}>
      {organos > 0.01 && (
        <group>
          <Cerebro t={t} p={MED.cerebro} s={0.15} brillo={1 + luzCerebro * 1.5} chispas={luzCerebro > 0.05 ? 18 : 0} alerta={alerta * 0.6} />
          <Pulmones t={tr} p={MED.pulmones} s={[0.28, 0.26, 0.28]} op={0.45} />
          <Corazon t={tc} p={MED.corazon} s={0.1} alerta={alerta * 0.5} brillo={1 + vago * 0.6} desfase={0} />
          <mesh geometry={geoVago()} material={m.vago} />
          {/* señales que bajan por el nervio vago */}
          <Enjambre
            geo={esf}
            mat={m.señal}
            n={14}
            f={(i, o) => {
              const f = (t * 0.45 + i / 14) % 1;
              o.position.copy(curva.getPointAt(f));
              o.scale.setScalar(0.007 * vago * Math.sin(f * Math.PI));
            }}
          />
          <pointLight position={[MED.corazon[0], MED.corazon[1], 0.18]} intensity={vago * 0.4} distance={0.35} color="#ff6a5a" />
          <pointLight position={[0, MED.cerebro[1] + 0.03, 0.2]} intensity={luzCerebro * 0.4} distance={0.35} color="#b88aff" />
        </group>
      )}
      <mesh geometry={geoMeditador()} material={m.piel} />
      {capas.map(([mat], i) => (
        <mesh key={i} geometry={geoMeditador()} material={mat} scale={[1.004, 1.002, 1.006]} />
      ))}
    </group>
  );
};

/** Cojín de meditación bajo la persona. */
export const Cojin: React.FC<{color?: string}> = ({color = '#3a3a8a'}) => {
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({color, roughness: 0.8, sheen: 1, sheenColor: new THREE.Color('#8a8aff'), emissive: '#0a0a2a'}), [color]);
  return (
    <mesh material={mat} position={[0, 0.05, 0.02]} scale={[1, 0.42, 1]}>
      <cylinderGeometry args={[0.24, 0.26, 0.24, 48, 1]} />
    </mesh>
  );
};

/** Pensamientos: burbujas luminosas alrededor de la cabeza. `suelta` (0..1) hace que se alejen. */
export const Pensamientos: React.FC<{t: number; centro: V3; n?: number; suelta?: number; prisa?: number; color?: string; op?: number}> = ({t, centro, n = 14, suelta = 0, prisa = 1, color = C_MENTE, op = 1}) => {
  const mat = useMemo(() => {
    const x = new THREE.MeshPhysicalMaterial({color, emissive: color, emissiveIntensity: 1.2, roughness: 0.1, transmission: 0.3, transparent: true, opacity: 0.55, toneMapped: false});
    return x;
  }, [color]);
  mat.opacity = 0.55 * op;
  const esf = useMemo(() => new THREE.IcosahedronGeometry(1, 3), []);
  return (
    <Enjambre
      geo={esf}
      mat={mat}
      n={n}
      f={(i, o) => {
        const a = rnd(i) * Math.PI * 2 + t * (0.6 + rnd(i + 1) * 0.5) * prisa;
        const r = 0.2 + rnd(i + 2) * 0.12 + suelta * (0.6 + rnd(i + 3) * 0.6);
        const y = centro[1] + 0.05 + (rnd(i + 4) - 0.3) * 0.2 + suelta * rnd(i + 5) * 0.4;
        o.position.set(centro[0] + Math.cos(a) * r, y, centro[2] + Math.sin(a) * r);
        o.scale.setScalar((0.018 + rnd(i + 6) * 0.02) * (1 - suelta * 0.4));
      }}
    />
  );
};
