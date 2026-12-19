import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_ESTIRAR, FPS_ESTIRAR, TOMAS as TOMAS_ESTIRAR_C, TOMAS_ESTIRAR, VideoEstirar} from './videos/estirar/VideoEstirar';

/** Composiciones del vídeo "Estirar 30 días" (también registradas en Root.tsx). */
export const ComposicionesEstirar: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si estiras 10 minutos al día durante 30 días? (3D médico) */}
    <Composition id="Estirar30Dias" component={VideoEstirar} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_ESTIRAR * FPS_ESTIRAR)} fps={FPS_ESTIRAR} width={1080} height={1920} />
    <Folder name="Estirar-Tomas">
      {TOMAS_ESTIRAR.map((tm) => {
        const C = TOMAS_ESTIRAR_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_ESTIRAR} d={d} />;
        };
        return <Composition key={tm.toma} id={`Estirar-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_ESTIRAR))} fps={FPS_ESTIRAR} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
