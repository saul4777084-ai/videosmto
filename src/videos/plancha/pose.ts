import {HOMBROS, MUSLO, PIERNA, Pose} from '../sentadillas/persona';

/**
 * Poses del vídeo "¿Qué le pasa a tu cuerpo si haces 1 minuto de plancha al día durante 30 días?",
 * con la persona articulada del vídeo de las sentadillas: plancha sobre las manos (brazos rectos),
 * mirando al suelo, la cabeza hacia +z.
 *
 * Las manos quedan fijas en el suelo (z = MANOS_Z) y las puntas de los pies también: la cadera sube
 * o baja con `cadera` y el tronco y las piernas se recolocan para no despegarse del suelo.
 */

/** Inclinación del cuerpo respecto al suelo en una plancha bien hecha (rad). */
const ALFA = 0.333;
/** z de las manos en el suelo. */
export const MANOS_Z = 0.6;
/** Altura del centro de la mano (apoyada). */
const MANO_Y = 0.06;
/** Largo del hombro al centro de la mano. */
const BRAZO = 0.585;
/** Altura del tobillo con las puntas de los pies apoyadas. */
const TOBILLO_Y = 0.2;

/**
 * Plancha: `cadera` −1 hundida … 0 recta … +1 demasiado alta; `temblor` 0..1 tiembla (fatiga);
 * `r` 0..1 respiración; `t` el tiempo (para el temblor).
 */
export const posePlancha = (cadera = 0, temblor = 0, t = 0, r = 0): Pose => {
  const ruido = temblor * (0.006 * Math.sin(t * 41) + 0.004 * Math.sin(t * 67 + 1.3) + 0.003 * Math.sin(t * 29 + 2.1));
  const tr = Math.PI / 2 - ALFA + cadera * 0.35 + ruido - r * 0.01;
  // hombro en el mundo respecto a la cadera (HOMBROS girado con el tronco)
  const hy = HOMBROS[1] * Math.cos(tr) - HOMBROS[2] * Math.sin(tr);
  const hz = HOMBROS[1] * Math.sin(tr) + HOMBROS[2] * Math.cos(tr);
  const py = MANO_Y + BRAZO - hy + ruido * 0.4;
  const pz = MANOS_Z + 0.02 - hz;
  const fi = Math.acos(Math.min(1, Math.max(-1, (py - TOBILLO_Y) / (MUSLO + PIERNA))));
  return {
    pelvis: [0, py, pz],
    tronco: tr,
    // los brazos, siempre verticales
    brazos: Math.PI / 2 - tr,
    muslo: [-fi, -fi],
    rodilla: [0, 0],
    pie: fi,
  };
};

/** Respiración lenta 0..1 (un ciclo cada `per` segundos). */
export const respira = (t: number, per = 3.6) => 0.5 - 0.5 * Math.cos((t / per) * Math.PI * 2);

/** Tobillos (centro) de una pose de plancha, en el mundo. */
export const tobillos = (p: Pose): [number, number, number] => {
  const fi = -p.muslo[0];
  return [0, p.pelvis[1] - (MUSLO + PIERNA) * Math.cos(fi), p.pelvis[2] - (MUSLO + PIERNA) * Math.sin(fi)];
};
