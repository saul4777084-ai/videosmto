import {Pose, TRONCO} from '../sentadillas/persona';
import {enTronco, manos, poseSentado} from '../sentado/pose';

/**
 * Poses del vídeo "¿Qué le pasa a tu cuerpo si comes despacio durante 30 días?",
 * con la persona articulada del vídeo de las sentadillas y la silla del vídeo de estar sentado:
 * sentada, con un bol de comida en las manos, comiendo bocado a bocado.
 */

type V = [number, number, number];

const cl = (v: number) => Math.min(1, Math.max(0, v));

/** Sentada con el bol: `r` 0..1 respiración, `sube` 0..1 acerca un poco el bol a la boca. */
export const poseComer = (r = 0, sube = 0): Pose => {
  const p = poseSentado(0.08, 0.55 - sube * 0.18);
  return {...p, tronco: p.tronco - r * 0.012 + sube * 0.03};
};

/** Respiración lenta 0..1 (un ciclo cada `per` segundos). */
export const respira = (t: number, per = 4.2) => 0.5 - 0.5 * Math.cos((t / per) * Math.PI * 2);

/** Centro del bol (apoyado en las manos). */
export const bol = (p: Pose): V => {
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
export const cintura = (p: Pose) => enTronco(p, L_CINTURA);

/**
 * Un bocado cada `cada` segundos, masticado `masca` segundos: `vuelo` 0..1 mientras la comida
 * sube del bol a la boca, `mastica` 0..1 pulso de cada mordisco (uno cada 0,45 s), `baja` 0..1
 * mientras el bocado baja por el esófago al estómago. `n` es el número de bocado.
 */
export const bocado = (t: number, cada = 5, masca = 2.2) => {
  const n = Math.floor(t / cada);
  const f = t - n * cada;
  const m = f - 1.1;
  const mastica = m > 0 && m < masca ? Math.sin(((m % 0.45) / 0.45) * Math.PI) : 0;
  return {
    n,
    vuelo: cl((f - 0.4) / 0.7),
    mastica,
    masticando: m > 0 && m < masca ? 1 : 0,
    baja: cl((f - 1.15 - masca) / 1.1),
    sube: Math.sin(cl((f - 0.2) / 1.2) * Math.PI),
  };
};
