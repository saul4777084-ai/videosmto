import React from "react";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { CON_VOZ, ESCENARIOS, ESCENAS } from "./escenas";
import { crearIlustraciones } from "./Ilustraciones";

const DIBUJOS = crearIlustraciones(ESCENARIOS);

// El volcán Tambora y el año sin verano: mapa dibujado con el aspecto de Napoleón, voz de Gerardo, subtítulos clásicos (60).
// Excepción a «mapas sin avatar»: el usuario pidió su avatar abajo a la derecha (por defecto en ReelBase).
export const ReelTambora: React.FC = () => (
  <ReelBase
    escenas={ESCENAS}
    dibujos={DIBUJOS}
    efectos={EFECTOS}
    zoomSuave={false}
    tamSubtitulos={60}
    volumenEfectos={CON_VOZ ? 0.5 : 1}
    volumenMusica={CON_VOZ ? 0.06 : 0.2}
    voz={CON_VOZ ? "voz/tambora.mp3" : undefined}
  />
);
