import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_ESCALERAS, FPS_ESCALERAS, TOMAS as TOMAS_ESCALERAS_C, TOMAS_ESCALERAS, VideoEscaleras} from './videos/escaleras/VideoEscaleras';

/** Composiciones del vídeo "Escaleras 30 días" (también registradas en Root.tsx). */
export const ComposicionesEscaleras: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si subes escaleras en vez de usar el ascensor durante 30 días? (3D médico) */}
    <Composition id="Escaleras30Dias" component={VideoEscaleras} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_ESCALERAS * FPS_ESCALERAS)} fps={FPS_ESCALERAS} width={1080} height={1920} />
    <Folder name="Escaleras-Tomas">
      {TOMAS_ESCALERAS.map((tm) => {
        const C = TOMAS_ESCALERAS_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_ESCALERAS} d={d} />;
        };
        return <Composition key={tm.toma} id={`Escaleras-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_ESCALERAS))} fps={FPS_ESCALERAS} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
