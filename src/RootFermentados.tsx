import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_FERMENTADOS, FPS_FERMENTADOS, TOMAS as TOMAS_FERMENTADOS_C, TOMAS_FERMENTADOS, VideoFermentados} from './videos/fermentados/VideoFermentados';

/** Composiciones del vídeo "Fermentados 30 días" (también registradas en Root.tsx). */
export const ComposicionesFermentados: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si comes alimentos fermentados cada día durante 30 días? (3D médico) */}
    <Composition id="Fermentados30Dias" component={VideoFermentados} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_FERMENTADOS * FPS_FERMENTADOS)} fps={FPS_FERMENTADOS} width={1080} height={1920} />
    <Folder name="Fermentados-Tomas">
      {TOMAS_FERMENTADOS.map((tm) => {
        const C = TOMAS_FERMENTADOS_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_FERMENTADOS} d={d} />;
        };
        return <Composition key={tm.toma} id={`Fermentados-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_FERMENTADOS))} fps={FPS_FERMENTADOS} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
