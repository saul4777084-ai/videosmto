import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { ESCENARIOS, ESCENAS } from "./escenas";
import { crearIlustraciones } from "./Ilustraciones";

const DIBUJOS = crearIlustraciones(ESCENARIOS);

// «Naruto vs Gojo»: voz de Gerardo (ElevenLabs), avatar abajo a la DERECHA como en la serie de versus, subtítulos clásicos.
export const ReelNarutoGojo: React.FC = () => (
  <ReelBase escenas={ESCENAS} dibujos={DIBUJOS} efectos={EFECTOS} ladoAvatar="derecha" tamSubtitulos={62} volumenEfectos={0.55} volumenMusica={0.06} voz="voz/naruto-gojo.mp3" />
);
