import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { CON_VOZ, ESCENAS } from "./escenas";
import { DIBUJOS } from "./Ilustraciones";

// "Las caras de Bélmez" (caso real). Sin avatar, cortes secos y subtítulos de terror; la voz manda sobre
// los efectos (grabaciones reales de ElevenLabs) y el ambiente nocturno del pueblo.
export const ReelBelmez: React.FC = () => (
  <ReelBase
    escenas={ESCENAS}
    dibujos={DIBUJOS}
    efectos={EFECTOS}
    mostrarAvatar={false}
    transicion="corte"
    sonidoCambio={false}
    zoomSuave={false}
    estiloSubtitulos="terror"
    voz={CON_VOZ ? "voz/belmez.mp3" : undefined}
    volumenEfectos={CON_VOZ ? 0.32 : 1}
    musica="sfx/drone.wav"
    volumenMusica={CON_VOZ ? 0.12 : 0.5}
    ambientes={[{ archivo: "sfx/r_noche_pueblo.wav", volumen: CON_VOZ ? 0.12 : 0.3 }]}
  />
);
