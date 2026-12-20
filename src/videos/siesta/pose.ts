import {Pose} from '../sentadillas/persona';
import {poseAB, poseEstirar, poseLevantarse} from '../sentado/pose';

/**
 * Poses del vídeo "¿Qué le pasa a tu cuerpo si duermes una siesta de 20 minutos al día durante 30 días?",
 * con la persona articulada del vídeo de las sentadillas y la silla del vídeo de estar sentado.
 */

const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const lim = (x: number) => Math.min(1, Math.max(0, x));

/**
 * Sentada en la silla: `k` 0 erguida … 1 dormida (recostada, brazos sobre los muslos);
 * `r` 0..1 respiración (el pecho sube un poco).
 */
export const poseDormir = (k: number, r = 0): Pose =>
  poseAB(0.08, Math.PI / 2, mezcla(-0.04, -0.14, k) - r * 0.015 * k, mezcla(0.45, 1.0, k) - r * 0.03 * k);

/**
 * Despertarse: `u` 0 dormida … 0,25 erguida … 0,75 de pie … 1 estirándose con los brazos arriba.
 */
export const poseDespertar = (u: number): Pose => {
  if (u < 0.25) return poseDormir(1 - lim(u / 0.25));
  if (u < 0.75) return poseLevantarse(lim((u - 0.25) / 0.5));
  return poseEstirar(lim((u - 0.75) / 0.25));
};

/** Respiración lenta 0..1 (un ciclo cada `per` segundos). */
export const respira = (t: number, per = 4.5) => 0.5 - 0.5 * Math.cos((t / per) * Math.PI * 2);
