import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { CON_VOZ, ESCENAS } from "./escenas";
import { DIBUJOS } from "./Ilustraciones";

// "Planta 13 — parte 2". La voz manda: va comprimida y normalizada (public/voz/planta13-2.mp3) y la
// música, el ambiente y los efectos van bastante más bajos que en la parte 1 para no taparla.
export const ReelPlanta13b: React.FC = () => (
  <ReelBase
    escenas={ESCENAS}
    dibujos={DIBUJOS}
    efectos={EFECTOS}
    mostrarAvatar={false}
    transicion="corte"
    sonidoCambio={false}
    zoomSuave={false}
    estiloSubtitulos="terror"
    voz={CON_VOZ ? "voz/planta13-2.mp3" : undefined}
    volumenEfectos={CON_VOZ ? 0.32 : 1}
    musica="sfx/drone.wav"
    volumenMusica={CON_VOZ ? 0.14 : 0.5}
    ambientes={[
      { archivo: "sfx/lluvia.wav", volumen: CON_VOZ ? 0.04 : 0.18 },
      { archivo: "sfx/zumbido.wav", volumen: CON_VOZ ? 0.015 : 0.06 },
    ]}
  />
);
