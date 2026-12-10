import React, { useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { ReelBase } from "../comun/ReelBase";
import { EFECTOS } from "./efectos";
import { CON_VOZ, ESCENAS } from "./escenas";
import { DIBUJOS } from "./Ilustraciones";

// letra manuscrita de la nota de la nevera (Caveat, OFL), cargada antes del primer fotograma
let fuente: Promise<void> | null = null;
const cargarFuente = () => {
  if (!fuente) {
    const ff = new FontFace("Caveat", `url(${staticFile("fuentes/caveat-700.woff2")}) format("woff2")`, { weight: "700" });
    fuente = ff.load().then((f) => {
      document.fonts.add(f);
    });
  }
  return fuente;
};

// "El monitor del bebé — parte 1". Sin avatar (estilo terror realista), voz de Aiden y sonidos reales.
export const ReelMonitor: React.FC = () => {
  const [espera] = useState(() => delayRender("fuente Caveat"));
  React.useEffect(() => {
    cargarFuente()
      .catch(() => undefined)
      .finally(() => continueRender(espera));
  }, [espera]);
  return (
    <ReelBase
      escenas={ESCENAS}
      dibujos={DIBUJOS}
      efectos={EFECTOS}
      mostrarAvatar={false}
      transicion="corte"
      sonidoCambio={false}
      zoomSuave={false}
      estiloSubtitulos="terror"
      voz={CON_VOZ ? "voz/monitor.mp3" : undefined}
      volumenEfectos={CON_VOZ ? 0.32 : 1}
      musica="sfx/drone.wav"
      volumenMusica={CON_VOZ ? 0.13 : 0.5}
      ambientes={[{ archivo: "sfx/zumbido.wav", volumen: CON_VOZ ? 0.05 : 0.2 }]}
    />
  );
};
