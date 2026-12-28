import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { CON_VOZ, ESCENARIOS, ESCENAS } from "./escenas";
import { crearIlustraciones } from "./Ilustraciones";

const DIBUJOS = crearIlustraciones(ESCENARIOS);

// «Así fabrica su luz una luciérnaga, vista por dentro» en 3D (estilo animación médica), voz de Gerardo,
// subtítulos blancos con la palabra que se dice en azul (60). SIN avatar. Render con --gl=swangle y una sola pestaña.
export const ReelLuciernaga: React.FC = () => (
  <ReelBase
    escenas={ESCENAS}
    dibujos={DIBUJOS}
    efectos={EFECTOS}
    mostrarAvatar={false}
    zoomSuave={false}
    tamSubtitulos={60}
    estiloSubtitulos="blanco"
    volumenEfectos={CON_VOZ ? 0.5 : 1}
    volumenMusica={CON_VOZ ? 0.06 : 0.2}
    voz={CON_VOZ ? "voz/luciernaga.mp3" : undefined}
  />
);
