import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { CON_VOZ, ESCENARIOS, ESCENAS } from "./escenas";
import { crearIlustraciones } from "./Ilustraciones";

const DIBUJOS = crearIlustraciones(ESCENARIOS);

// «Si doblas un papel 42 veces, llegas a la Luna». Avatar con poses abajo a la izquierda (por defecto). Voz de Gerardo (ElevenLabs).
export const ReelPapel: React.FC = () => (
  <ReelBase
    escenas={ESCENAS}
    dibujos={DIBUJOS}
    efectos={EFECTOS}
    tamSubtitulos={62}
    volumenEfectos={CON_VOZ ? 0.55 : 1}
    volumenMusica={CON_VOZ ? 0.06 : 0.18}
    voz={CON_VOZ ? "voz/papel.mp3" : undefined}
  />
);
