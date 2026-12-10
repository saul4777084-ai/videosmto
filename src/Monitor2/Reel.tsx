import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { CON_VOZ, ESCENAS } from "./escenas";
import { DIBUJOS } from "./Ilustraciones";

// "El monitor del bebé — parte 2". Sin avatar (terror realista). Voz Edge es-MX-JorgeNeural (sin créditos de ElevenLabs).
export const ReelMonitor2: React.FC = () => (
  <ReelBase
    escenas={ESCENAS}
    dibujos={DIBUJOS}
    efectos={EFECTOS}
    mostrarAvatar={false}
    transicion="corte"
    sonidoCambio={false}
    zoomSuave={false}
    estiloSubtitulos="terror"
    voz={CON_VOZ ? "voz/monitor2.mp3" : undefined}
    volumenEfectos={CON_VOZ ? 0.32 : 1}
    musica="sfx/drone.wav"
    volumenMusica={CON_VOZ ? 0.13 : 0.5}
    ambientes={[{ archivo: "sfx/zumbido.wav", volumen: CON_VOZ ? 0.05 : 0.2 }]}
  />
);
