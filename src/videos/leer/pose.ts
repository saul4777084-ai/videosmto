import {Pose} from '../sentadillas/persona';
import {manos, poseSentado} from '../sentado/pose';

/**
 * Poses del vídeo "¿Qué le pasa a tu cerebro si lees 20 minutos al día durante 30 días?",
 * con la persona articulada del vídeo de las sentadillas y la silla del vídeo de estar sentado:
 * sentada, con el libro abierto en las manos.
 */

/** Leyendo: `r` 0..1 respiración, `inclina` 0..1 se inclina un poco hacia el libro. */
export const poseLeer = (r = 0, inclina = 0): Pose => {
  const p = poseSentado(0.12 + inclina * 0.12, 0.5);
  return {...p, tronco: p.tronco - r * 0.012, brazos: p.brazos + inclina * 0.04};
};

/** Respiración lenta 0..1 (un ciclo cada `per` segundos). */
export const respira = (t: number, per = 4.2) => 0.5 - 0.5 * Math.cos((t / per) * Math.PI * 2);

/** Dónde va el libro (entre las manos, un poco por encima) y su giro para mirar a la cara. */
export const libro = (p: Pose): {pos: [number, number, number]; rot: [number, number, number]} => {
  const m = manos(p);
  return {pos: [m[0], m[1] + 0.035, m[2] - 0.02], rot: [-0.8 + p.tronco * 0.5, 0, 0]};
};
