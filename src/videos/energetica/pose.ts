import {Pose, TRONCO} from '../sentadillas/persona';
import {enTronco, manos} from '../sentado/pose';
import {L_BOCA, L_ESTOMAGO, poseComer, respira} from '../despacio/pose';

/**
 * Poses del vídeo "¿Qué le pasa a tu cuerpo si tomas un Red Bull al día durante 30 días?",
 * con la persona articulada del vídeo de las sentadillas y la silla del vídeo de estar sentado:
 * sentada, con una lata en las manos, dando sorbos de vez en cuando.
 */

type V = [number, number, number];

const cl = (v: number) => Math.min(1, Math.max(0, v));

export {respira};

/** Sentada con la lata: `r` 0..1 respiración, `sube` 0..1 acerca la lata a la boca. */
export const poseBeber = (r = 0, sube = 0): Pose => poseComer(r, sube);

/** Centro de la lata (de pie, entre las manos). */
export const lata = (p: Pose): V => {
  const m = manos(p);
  return [m[0], m[1] + 0.05, m[2] - 0.005];
};

/** Puntos del tronco (coordenadas locales del tronco del Atleta = altura de pie − cadera). */
export const L_CORAZON: V = TRONCO.corazon;
export const L_SANGRE: V = [0, 0.4, 0.02];

export const boca = (p: Pose) => enTronco(p, L_BOCA);
export const estomago = (p: Pose) => enTronco(p, L_ESTOMAGO);
export const cerebro = (p: Pose) => enTronco(p, TRONCO.cerebro);
export const corazon = (p: Pose) => enTronco(p, L_CORAZON);
export const sangre = (p: Pose) => enTronco(p, L_SANGRE);

/**
 * Un sorbo cada `cada` segundos: `sube` 0..1 la lata se acerca a la boca, `chorro` 0..1 mientras
 * la bebida sube de la lata a la boca, `baja` 0..1 mientras baja por el esófago al estómago.
 * `trago` es el instante (s dentro del ciclo) en que se traga. `n` es el número de sorbo.
 */
export const sorbo = (t: number, cada = 6) => {
  const n = Math.floor(t / cada);
  const f = t - n * cada;
  return {
    n,
    sube: Math.sin(cl((f - 0.2) / 2.0) * Math.PI),
    chorro: cl((f - 0.6) / 1.0),
    baja: cl((f - 1.7) / 1.2),
    trago: 1.65,
  };
};
