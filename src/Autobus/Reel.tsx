import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { CON_VOZ, ESCENAS } from "./escenas";
import { DIBUJOS } from "./Ilustraciones";

// "El último autobús — parte 1". La voz manda; ambiente real de autobús bajo la lluvia (ElevenLabs).
export const ReelAutobus: React.FC = () => (
  <ReelBase
    escenas={ESCENAS}
    dibujos={DIBUJOS}
    efectos={EFECTOS}
    mostrarAvatar={false}
    transicion="corte"
    sonidoCambio={false}
    zoomSuave={false}
    estiloSubtitulos="terror"
    voz={CON_VOZ ? "voz/autobus.mp3" : undefined}
    volumenEfectos={CON_VOZ ? 0.32 : 1}
    musica="sfx/drone.wav"
    volumenMusica={CON_VOZ ? 0.12 : 0.5}
    ambientes={[{ archivo: "sfx/r_bus_lluvia.wav", volumen: CON_VOZ ? 0.1 : 0.3 }]}
  />
);
