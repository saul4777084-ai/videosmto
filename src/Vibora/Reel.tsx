import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { CON_VOZ, ESCENARIOS, ESCENAS } from "./escenas";
import { crearIlustraciones } from "./Ilustraciones";

const DIBUJOS = crearIlustraciones(ESCENARIOS);

// «Así fabrica su veneno una víbora, visto por dentro» en 3D (estilo animación médica), voz de Gerardo,
// subtítulos en azul con la palabra que se dice en amarillo (60). SIN avatar (lo pidió el usuario). Render con --gl=swangle.
export const ReelVibora: React.FC = () => (
  <ReelBase
    escenas={ESCENAS}
    dibujos={DIBUJOS}
    efectos={EFECTOS}
    mostrarAvatar={false}
    zoomSuave={false}
    tamSubtitulos={60}
    estiloSubtitulos="azul"
    volumenEfectos={CON_VOZ ? 0.5 : 1}
    volumenMusica={CON_VOZ ? 0.06 : 0.2}
    voz={CON_VOZ ? "voz/vibora.mp3" : undefined}
  />
);
