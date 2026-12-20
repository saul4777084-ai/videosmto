import {MUSLO, PIERNA, Pose, TOBILLO} from '../sentadillas/persona';

/**
 * Pasos de baile del vídeo "¿Qué le pasa a tu cuerpo si bailas 20 minutos al día durante 30 días?",
 * con la persona articulada del vídeo de las sentadillas (src/videos/sentadillas/persona.ts).
 * La persona baila sin desplazarse: rebota con las rodillas en cada pulso, levanta una rodilla
 * y luego la otra, y mueve los brazos según el `estilo`.
 */

const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const lim = (x: number) => Math.min(1, Math.max(0, x));

/** Pulsos por minuto de la música (tools/sintetizar_bailar.py usa el mismo valor). */
export const BPM = 112;
/** Pulso (en número de tiempos, con decimales) en el segundo absoluto `t` del vídeo. */
export const pulso = (t: number) => (t * BPM) / 60;

/** Altura de la cadera sobre el tobillo y avance del tobillo (z) para un muslo `m` y una espinilla `a`. */
const alto = (m: number, a: number) => MUSLO * Math.cos(m) + PIERNA * Math.cos(a);
const avance = (m: number, a: number) => MUSLO * Math.sin(m) - PIERNA * Math.sin(a);

/** Brazos (rad respecto al tronco, + hacia abajo) de cada estilo en la fase `ph`. */
const BRAZOS = [
  (ph: number) => 0.55 + 0.45 * Math.cos(2 * ph), // 0 · al frente, bombeando
  (ph: number) => -1.25 + 0.35 * Math.cos(2 * ph), // 1 · arriba, de fiesta
  (ph: number) => 1.15 + 0.22 * Math.cos(2 * ph), // 2 · sueltos, balanceándose
];

/**
 * Pose de baile en el pulso `b` (tiempos). `estilo` 0..2 (admite decimales para pasar de uno a otro),
 * `energia` 0 quieto de pie … 1 baile normal … 1,3 con mucho brío.
 */
export const poseBaile = (b: number, estilo = 0, energia = 1): Pose => {
  const ph = Math.PI * b;
  const e = Math.max(0, energia);
  const flex = e * (0.08 + 0.12 * Math.abs(Math.cos(ph)));
  const sube0 = Math.max(0, Math.sin(ph)) ** 1.5 * Math.min(1, e);
  const sube1 = Math.max(0, -Math.sin(ph)) ** 1.5 * Math.min(1, e);
  const m0 = flex + 0.62 * sube0 * e;
  const a0 = flex + 0.15 * sube0;
  const m1 = flex + 0.62 * sube1 * e;
  const a1 = flex + 0.15 * sube1;
  const h0 = alto(m0, a0);
  const h1 = alto(m1, a1);
  const w0 = lim(0.5 + (h0 - h1) * 40);
  const pz = -(avance(m0, a0) * w0 + avance(m1, a1) * (1 - w0));
  const i = Math.min(1, Math.floor(estilo));
  const f = lim(estilo - i);
  const br = mezcla(BRAZOS[i](ph), BRAZOS[Math.min(2, i + 1)](ph), f);
  return {
    pelvis: [0, TOBILLO + Math.max(h0, h1), pz],
    tronco: 0.04 + e * (0.05 + 0.05 * Math.cos(2 * ph)),
    brazos: mezcla(1.4, br, lim(e)),
    muslo: [m0, m1],
    rodilla: [m0 + a0, m1 + a1],
  };
};

/** Giro suave de cintura (rad) que acompaña el baile, un vaivén cada dos pulsos. */
export const vaiven = (b: number, amp = 0.35) => amp * Math.sin((Math.PI * b) / 2);
