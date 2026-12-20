import React from "react";
import { V3 } from "../ayuno/escena";
import { Anillo } from "../estirar/objetos";

/**
 * Objetos del vídeo "¿Qué le pasa a tu cuerpo si bailas 20 minutos al día durante 30 días?".
 * A propósito casi no hay: la persona (el Atleta de las sentadillas) y unos anillos de luz
 * (pisadas, ondas de la música y la cintura).
 */

export const C_ACENTO = "#ff6ad5";
export const C_CORAZON = "#ff4a6a";
export const C_ANIMO = "#ffd06a";
export const C_CEREBRO = "#c78aff";
export const C_NERVIO = "#ffe07a";
export const C_FUERZA = "#ff9a5a";
export const C_SANO = "#5affb0";
export const C_CALMA = "#5ad8ff";

export { Anillo };

/** Ondas de la música: anillos que se encogen hacia `p` (la cabeza), uno por pulso. */
export const Ondas: React.FC<{
  b: number;
  p: V3;
  o?: number;
  color?: string;
  n?: number;
}> = ({ b, p, o = 1, color = C_ACENTO, n = 3 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const f = (b / 2 + i / n) % 1;
      return (
        <Anillo
          key={i}
          p={p}
          r={0.12 + (1 - f) * 0.55}
          o={o * Math.sin(f * Math.PI) * 0.9}
          color={color}
          rot={[Math.PI / 2, 0, 0]}
        />
      );
    })}
  </>
);

/** Pisada: un anillo plano en el suelo que se enciende cuando el pie apoya. */
export const Pisada: React.FC<{ p: V3; o: number; color?: string }> = ({
  p,
  o,
  color = C_ACENTO,
}) => (
  <Anillo
    p={[p[0], 0.012, p[2]]}
    r={0.09 + (1 - o) * 0.08}
    o={o}
    color={color}
    rot={[Math.PI / 2, 0, 0]}
  />
);
