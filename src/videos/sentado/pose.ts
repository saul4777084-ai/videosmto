import {CADERA_X, HOMBROS, MUSLO, PIERNA, Pose, TOBILLO} from '../sentadillas/persona';

/**
 * Poses del vídeo "¿Qué le pasa a tu cuerpo si pasas 10 horas sentado al día durante 30 días?",
 * con la persona articulada del vídeo de las sentadillas (src/videos/sentadillas/persona.ts):
 * sentada ante el escritorio, encorvada mirando el móvil, levantándose y caminando.
 */

type V = [number, number, number];
const suave = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

/**
 * Pose con los tobillos fijos en el origen: `a` inclinación de la pierna (rad, la rodilla hacia
 * delante), `b` muslo hacia delante (rad), `tr` tronco inclinado hacia delante, `br` brazos
 * (0 al frente, 1.4 colgando).
 */
export const poseAB = (a: number, b: number, tr: number, br: number): Pose => ({
  pelvis: [0, TOBILLO + PIERNA * Math.cos(a) + MUSLO * Math.cos(b), PIERNA * Math.sin(a) - MUSLO * Math.sin(b)],
  tronco: tr,
  brazos: br,
  muslo: [b, b],
  rodilla: [a + b, a + b],
});

/** Sentado: muslos horizontales y espinillas casi verticales. `encorvado` 0..1 inclina el tronco. */
export const poseSentado = (encorvado = 0, brazos = 0.45) => poseAB(0.08, Math.PI / 2, -0.04 + encorvado * 0.42, brazos);

/** Altura del asiento de la silla (donde se apoyan los glúteos). */
export const ASIENTO = 0.4;
/** z del centro del asiento (bajo la pelvis sentada). */
export const ASIENTO_Z = poseSentado().pelvis[2] - 0.06;

/** Levantarse de la silla: u = 0 sentado, u = 1 de pie. Primero se inclina, después sube. */
export const poseLevantarse = (u: number, brazosSentado = 0.45): Pose => {
  const k1 = suave(u / 0.4);
  const k2 = suave((u - 0.35) / 0.65);
  const a = mezcla(mezcla(0.08, 0.38, k1), 0, k2);
  const b = mezcla(Math.PI / 2, 0, k2);
  const tr = mezcla(mezcla(-0.04, 0.72, k1), 0.03, k2);
  const br = mezcla(mezcla(brazosSentado, 0.9, k1), 1.4, k2);
  return poseAB(a, b, tr, br);
};

/** Caminar sin avanzar (la cámara acompaña): fase en radianes. */
export const poseCaminar = (fase: number, brio = 1): Pose => {
  const pierna = (ph: number) => {
    const m = 0.4 * brio * Math.sin(ph);
    const flex = 0.1 + 0.85 * brio * Math.max(0, Math.cos(ph)) ** 2;
    return {m, r: flex};
  };
  const p0 = pierna(fase);
  const p1 = pierna(fase + Math.PI);
  const alto = (p: {m: number; r: number}) => MUSLO * Math.cos(p.m) + PIERNA * Math.cos(p.r - p.m);
  const y = TOBILLO + Math.max(alto(p0), alto(p1));
  return {pelvis: [0, y, 0], tronco: 0.06, brazos: 1.38, muslo: [p0.m, p1.m], rodilla: [p0.r, p1.r]};
};

/** Estirarse de pie con los brazos arriba (k 0..1). */
export const poseEstirar = (k: number): Pose => ({...poseAB(0, 0, 0.03 - k * 0.08, 1.4 - k * 2.95)});

const rotX = (p: V, th: number): V => [p[0], p[1] * Math.cos(th) - p[2] * Math.sin(th), p[1] * Math.sin(th) + p[2] * Math.cos(th)];
const sumar = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Punto del tronco (coordenadas locales del tronco) en el mundo. */
export const enTronco = (pose: Pose, local: V): V => sumar(pose.pelvis, rotX(local, pose.tronco));
/** Posición de las manos (centro entre las dos) en el mundo. */
export const manos = (pose: Pose): V => sumar(pose.pelvis, rotX(sumar(HOMBROS, rotX([0, -0.02, 0.585], pose.brazos)), pose.tronco));

/** Rodilla y tobillo (mundo) de una pierna. */
export const articulaciones = (pose: Pose, s: 1 | -1) => {
  const k = s === 1 ? 0 : 1;
  const [px, py, pz] = pose.pelvis;
  const m = pose.muslo[k];
  const r = pose.rodilla[k];
  const cad: V = [px + s * CADERA_X, py, pz];
  const rod: V = [cad[0], py - MUSLO * Math.cos(m), pz + MUSLO * Math.sin(m)];
  const tob: V = [cad[0], rod[1] - PIERNA * Math.cos(r - m), rod[2] - PIERNA * Math.sin(r - m)];
  return {cad, rod, tob};
};
