import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_FRIO, FPS_FRIO, TOMAS as TOMAS_FRIO_C, TOMAS_FRIO, VideoFrio} from './videos/frio/VideoFrio';

/** Composiciones del vídeo "Ducha fría 30 días" (también registradas en Root.tsx). */
export const ComposicionesFrio: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si te duchas con agua fría cada día durante 30 días? (3D médico) */}
    <Composition id="DuchaFria30Dias" component={VideoFrio} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_FRIO * FPS_FRIO)} fps={FPS_FRIO} width={1080} height={1920} />
    <Folder name="DuchaFria-Tomas">
      {TOMAS_FRIO.map((tm) => {
        const C = TOMAS_FRIO_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_FRIO} d={d} />;
        };
        return <Composition key={tm.toma} id={`Frio-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_FRIO))} fps={FPS_FRIO} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
