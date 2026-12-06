import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { ESCENARIOS, ESCENAS } from "./escenas";
import { crearIlustraciones } from "./Ilustraciones";

const DIBUJOS = crearIlustraciones(ESCENARIOS);

// «Tanjiro vs Zoro»: voz de Gerardo (ElevenLabs), avatar abajo a la DERECHA (lo pidió el usuario), subtítulos clásicos.
export const ReelTanjiroZoro: React.FC = () => (
  <ReelBase escenas={ESCENAS} dibujos={DIBUJOS} efectos={EFECTOS} ladoAvatar="derecha" tamSubtitulos={62} volumenEfectos={0.55} volumenMusica={0.06} voz="voz/tanjiro-zoro.mp3" />
);
