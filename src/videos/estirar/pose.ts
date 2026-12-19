import {MUSLO, PIERNA, Pose, TOBILLO} from '../sentadillas/persona';
import {poseAB} from '../sentado/pose';

/**
 * Poses de estiramiento del vídeo "¿Qué le pasa a tu cuerpo si estiras 10 minutos al día durante 30 días?",
 * con la persona articulada del vídeo de las sentadillas (src/videos/sentadillas/persona.ts).
 */

const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

/** De pie, relajada, brazos colgando. */
export const DE_PIE = poseAB(0, 0, 0.03, 1.4);

/**
 * Flexión hacia delante con las piernas estiradas (tocarse los pies). `k` 0 de pie … 1 abajo;
 * `alcance` 0..1 cuánto llega (0,5 el primer día, 1 al cabo de un mes). La cadera se va un poco atrás
 * para mantener el equilibrio y los tobillos no se mueven.
 */
export const poseFlexion = (k: number, alcance = 1): Pose => {
  const d = 0.11 * k;
  const tr = k * (0.9 + 1.0 * alcance);
  const br = mezcla(1.4, Math.PI / 2 - tr + 0.15 + 0.35 * alcance, k);
  return poseAB(-d, d, tr, br);
};

/**
 * Zancada para estirar la cadera (flexores), con los brazos arriba (hombros): `k` 0 de pie … 1 abajo.
 * La pierna izquierda va delante con la espinilla vertical; la derecha, detrás, apoyada en la punta.
 */
export const poseZancada = (k: number, brazos = 1): Pose => {
  const m0 = 1.15 * k;
  const r0 = m0;
  const m1 = -0.5 * k;
  const a1 = 1.15 * k;
  const r1 = m1 + a1;
  const py = TOBILLO + Math.max(MUSLO * Math.cos(m0) + PIERNA, MUSLO * Math.cos(m1) + PIERNA * Math.cos(a1));
  const pz = 0.0 - MUSLO * Math.sin(m0) * 0.55;
  return {pelvis: [0, py, pz], tronco: -0.06 * k, brazos: mezcla(1.4, -1.5, brazos * Math.min(1, k * 1.4)), muslo: [m0, m1], rodilla: [r0, r1]};
};
