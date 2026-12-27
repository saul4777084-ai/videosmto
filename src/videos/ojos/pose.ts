import {Pose, TRONCO} from '../sentadillas/persona';
import {enTronco, poseSentado} from '../sentado/pose';

/**
 * Poses del vídeo "¿Qué le pasa a tus ojos si sigues la regla 20-20-20 durante 30 días?",
 * con la persona articulada del vídeo de las sentadillas y la silla del vídeo de estar sentado:
 * sentada ante una pantalla, tecleando; cada cierto tiempo se echa atrás y mira a lo lejos.
 */

type V = [number, number, number];

const cl = (v: number) => Math.min(1, Math.max(0, v));
const suave = (x: number) => {
  const k = cl(x);
  return k * k * (3 - 2 * k);
};

/** Tecleando ante la pantalla; `atras` 0..1 se echa atrás y deja las manos quietas (mira lejos). */
export const poseTeclear = (t: number, atras = 0): Pose => {
  const tecleo = (1 - atras) * (0.012 * Math.sin(t * 13) + 0.008 * Math.sin(t * 7.3));
  const p = poseSentado(0.12 * (1 - atras), 0.4 + tecleo + atras * 0.18);
  return {...p, tronco: p.tronco - atras * 0.1};
};

/**
 * Ciclo de la regla 20-20-20, comprimido: cada `cada` segundos mira a lo lejos durante `dura`.
 * Devuelve 0..1 (1 = mirando lejos). `desfase` adelanta el ciclo.
 */
export const mirada = (t: number, cada = 6, dura = 2.2, desfase = 0) => {
  const x = t + desfase;
  const f = x - Math.floor(x / cada) * cada;
  const a = cada - dura;
  return suave((f - a) / 0.5) * (1 - suave((f - cada + 0.5) / 0.5));
};

/** Parpadeo: cierre 0..1 de un parpadeo cada `cada` segundos (dura unos 0,25 s). */
export const parpadeo = (t: number, cada = 3, desfase = 0) => {
  const x = t + desfase;
  const f = x - Math.floor(x / cada) * cada;
  return f < 0.26 ? Math.sin((f / 0.26) * Math.PI) : 0;
};

/** Puntos del tronco (coordenadas locales del tronco del Atleta = altura de pie − cadera). */
export const L_OJOS: V = [0, 0.735, 0.09];
export const L_OJO_I: V = [-0.032, 0.735, 0.088];
export const L_OJO_D: V = [0.032, 0.735, 0.088];

/** Esos puntos en el mundo, para una pose. */
export const ojos = (p: Pose) => enTronco(p, L_OJOS);
export const ojoI = (p: Pose) => enTronco(p, L_OJO_I);
export const ojoD = (p: Pose) => enTronco(p, L_OJO_D);
export const cerebro = (p: Pose) => enTronco(p, TRONCO.cerebro);

/** Centro de la pantalla según lo lejos que esté (`lejos` 0..1: de cerca a un brazo). */
export const pantalla = (lejos = 0): V => [0, 1.06, 0.2 + lejos * 0.2];

/** El punto lejano (a «6 metros»): una ventana de luz enfrente. */
export const LEJOS: V = [0, 1.55, 5.6];
