import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { CON_VOZ, ESCENARIOS, ESCENAS } from "./escenas";
import { crearIlustraciones } from "./Ilustraciones";

const DIBUJOS = crearIlustraciones(ESCENARIOS);

// Cómo se construyeron las pirámides, en 3D, con el avatar 3D del usuario DENTRO de cada escena (anda, señala, explica…),
// por eso no lleva el avatar 2D de la esquina. Voz de Gerardo, subtítulos clásicos (60).
export const ReelPiramides: React.FC = () => (
  <ReelBase
    escenas={ESCENAS}
    dibujos={DIBUJOS}
    efectos={EFECTOS}
    zoomSuave={false}
    mostrarAvatar={false}
    tamSubtitulos={60}
    volumenEfectos={CON_VOZ ? 0.5 : 1}
    volumenMusica={CON_VOZ ? 0.06 : 0.2}
    voz={CON_VOZ ? "voz/piramides.mp3" : undefined}
  />
);
