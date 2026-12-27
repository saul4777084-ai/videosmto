import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_OJOS, FPS_OJOS, TOMAS as TOMAS_OJOS_C, TOMAS_OJOS, VideoOjos} from './videos/ojos/VideoOjos';

/** Composiciones del vídeo "Regla 20-20-20" (también registradas en Root.tsx). */
export const ComposicionesOjos: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tus ojos si sigues la regla 20-20-20 durante 30 días? (3D médico) */}
    <Composition id="Ojos30Dias" component={VideoOjos} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_OJOS * FPS_OJOS)} fps={FPS_OJOS} width={1080} height={1920} />
    <Folder name="Ojos-Tomas">
      {TOMAS_OJOS.map((tm) => {
        const C = TOMAS_OJOS_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_OJOS} d={d} />;
        };
        return <Composition key={tm.toma} id={`Ojos-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_OJOS))} fps={FPS_OJOS} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
