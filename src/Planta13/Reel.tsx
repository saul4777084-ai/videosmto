import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { CON_VOZ, ESCENAS } from "./escenas";
import { DIBUJOS } from "./Ilustraciones";

// "Planta 13 — parte 1". Mismo lenguaje que "Turno de noche": sin avatar, cortes secos, subtítulos
// de terror, drone grave y ambiente de lluvia y zumbido de fluorescentes.
export const ReelPlanta13: React.FC = () => (
  <ReelBase
    escenas={ESCENAS}
    dibujos={DIBUJOS}
    efectos={EFECTOS}
    mostrarAvatar={false}
    transicion="corte"
    sonidoCambio={false}
    zoomSuave={false}
    estiloSubtitulos="terror"
    voz={CON_VOZ ? "voz/planta13.mp3" : undefined}
    volumenEfectos={CON_VOZ ? 0.6 : 1}
    musica="sfx/drone.wav"
    volumenMusica={CON_VOZ ? 0.35 : 0.5}
    ambientes={[
      { archivo: "sfx/lluvia.wav", volumen: CON_VOZ ? 0.1 : 0.18 },
      { archivo: "sfx/zumbido.wav", volumen: CON_VOZ ? 0.04 : 0.06 },
    ]}
  />
);
