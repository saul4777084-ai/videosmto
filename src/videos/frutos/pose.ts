import {Pose, TRONCO} from '../sentadillas/persona';
import {enTronco, manos, poseSentado} from '../sentado/pose';

/**
 * Poses del vídeo "¿Qué le pasa a tu cuerpo si comes un puñado de frutos secos al día durante 30 días?",
 * con la persona articulada del vídeo de las sentadillas y la silla del vídeo de estar sentado:
 * sentada, con un cuenco de frutos secos en las manos.
 */

type V = [number, number, number];

/** Sentada con el cuenco: `r` 0..1 respiración, `sube` 0..1 acerca un poco el cuenco a la boca. */
export const poseComer = (r = 0, sube = 0): Pose => {
  const p = poseSentado(0.08, 0.55 - sube * 0.18);
  return {...p, tronco: p.tronco - r * 0.012 + sube * 0.03};
};

/** Respiración lenta 0..1 (un ciclo cada `per` segundos). */
export const respira = (t: number, per = 4.2) => 0.5 - 0.5 * Math.cos((t / per) * Math.PI * 2);

/** Centro del cuenco (apoyado en las manos). */
export const cuenco = (p: Pose): V => {
  const m = manos(p);
  return [m[0], m[1] + 0.03, m[2] - 0.01];
};

/** Puntos del tronco (coordenadas locales del tronco del Atleta = altura de pie − cadera). */
export const L_BOCA: V = [0, 0.645, 0.085];
export const L_ESTOMAGO: V = [0.06, 0.19, 0.03];
export const L_INTESTINO: V = [0, 0.05, 0.015];
export const L_CINTURA: V = [0, 0.13, 0.0];

/** Esos puntos en el mundo, para una pose. */
export const boca = (p: Pose) => enTronco(p, L_BOCA);
export const estomago = (p: Pose) => enTronco(p, L_ESTOMAGO);
export const intestino = (p: Pose) => enTronco(p, L_INTESTINO);
export const cerebro = (p: Pose) => enTronco(p, TRONCO.cerebro);
export const corazon = (p: Pose) => enTronco(p, TRONCO.corazon);

/**
 * Un bocado cada `cada` segundos: `vuelo` 0..1 mientras el fruto seco sube del cuenco a la boca,
 * `baja` 0..1 mientras el bocado baja por el esófago al estómago. `n` es el número de bocado.
 */
export const bocado = (t: number, cada = 3.6, desfase = 0) => {
  const x = t + desfase;
  const n = Math.floor(x / cada);
  const f = x - n * cada;
  const cl = (v: number) => Math.min(1, Math.max(0, v));
  return {n, vuelo: cl((f - 0.4) / 0.7), baja: cl((f - 1.15) / 1.1), sube: Math.sin(cl((f - 0.2) / 1.2) * Math.PI)};
};
