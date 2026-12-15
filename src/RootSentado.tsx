import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_SENTADO, FPS_SENTADO, TOMAS as TOMAS_SENTADO_C, TOMAS_SENTADO, VideoSentado} from './videos/sentado/VideoSentado';

/** Composiciones del vídeo "Sentado 10 horas" (también registradas en Root.tsx). */
export const ComposicionesSentado: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si pasas 10 horas sentado al día durante 30 días? (3D médico) */}
    <Composition id="Sentado10Horas" component={VideoSentado} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_SENTADO * FPS_SENTADO)} fps={FPS_SENTADO} width={1080} height={1920} />
    <Folder name="Sentado-Tomas">
      {TOMAS_SENTADO.map((tm) => {
        const C = TOMAS_SENTADO_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_SENTADO} d={d} />;
        };
        return <Composition key={tm.toma} id={`Sentado-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_SENTADO))} fps={FPS_SENTADO} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
