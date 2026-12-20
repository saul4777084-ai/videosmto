import React from "react";
import { V3 } from "../ayuno/escena";
import { Anillo } from "../estirar/objetos";

/**
 * Objetos del vídeo "¿Qué le pasa a tu cuerpo si duermes una siesta de 20 minutos al día durante 30 días?".
 * A propósito casi no hay: la persona (el Atleta de las sentadillas), su silla y unos anillos de luz
 * (las ideas que se ordenan, la alarma y el reloj de 20 minutos).
 */

export const C_ACENTO = "#9a8aff";
export const C_SUENO = "#6a7aff";
export const C_CALMA = "#5ad8ff";
export const C_ALERTA = "#ffd25a";
export const C_MEMORIA = "#d08aff";
export const C_PROFUNDO = "#ff5a7a";
export const C_CORAZON = "#ff4a6a";
export const C_SANO = "#5affb0";

export { Anillo };

/** Alarma: anillos que se abren desde `p`, de cara a la cámara (eje z). */
export const Alarma: React.FC<{ t: number; p: V3; o?: number; color?: string }> = ({
  t,
  p,
  o = 1,
  color = C_ALERTA,
}) => (
  <>
    {[0, 1, 2].map((i) => {
      const f = (t * 1.4 + i / 3) % 1;
      return (
        <Anillo
          key={i}
          p={p}
          r={0.05 + f * 0.28}
          o={o * (1 - f)}
          color={color}
          rot={[0, 0, 0]}
        />
      );
    })}
  </>
);
