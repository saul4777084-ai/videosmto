import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { CON_VOZ, ESCENAS } from "./escenas";
import { DIBUJOS } from "./Ilustraciones";

// "El Paso Dyatlov" (caso real). Estilo cinematográfico realista; la voz de Aiden manda sobre la ventisca
// (grabación real de ElevenLabs) y los efectos.
export const ReelDyatlov: React.FC = () => (
  <ReelBase
    escenas={ESCENAS}
    dibujos={DIBUJOS}
    efectos={EFECTOS}
    mostrarAvatar={false}
    transicion="corte"
    sonidoCambio={false}
    zoomSuave={false}
    estiloSubtitulos="terror"
    voz={CON_VOZ ? "voz/dyatlov.mp3" : undefined}
    volumenEfectos={CON_VOZ ? 0.32 : 1}
    musica="sfx/drone.wav"
    volumenMusica={CON_VOZ ? 0.12 : 0.5}
    ambientes={[{ archivo: "sfx/r_ventisca.wav", volumen: CON_VOZ ? 0.1 : 0.3 }]}
  />
);
