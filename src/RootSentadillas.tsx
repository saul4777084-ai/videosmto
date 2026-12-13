import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_SENTADILLAS, FPS_SENTADILLAS, TOMAS as TOMAS_SENTADILLAS_C, TOMAS_SENTADILLAS, VideoSentadillas} from './videos/sentadillas/VideoSentadillas';

/** Composiciones del vídeo "Sentadillas 30 días" (también registradas en Root.tsx). */
export const ComposicionesSentadillas: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si haces 20 sentadillas al día durante 30 días? (3D médico) */}
    <Composition id="Sentadillas30Dias" component={VideoSentadillas} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_SENTADILLAS * FPS_SENTADILLAS)} fps={FPS_SENTADILLAS} width={1080} height={1920} />
    <Folder name="Sentadillas-Tomas">
      {TOMAS_SENTADILLAS.map((tm) => {
        const C = TOMAS_SENTADILLAS_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_SENTADILLAS} d={d} />;
        };
        return <Composition key={tm.toma} id={`Sentadillas-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_SENTADILLAS))} fps={FPS_SENTADILLAS} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
