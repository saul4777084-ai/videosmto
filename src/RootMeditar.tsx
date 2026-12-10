import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_MEDITAR, FPS_MEDITAR, TOMAS as TOMAS_MEDITAR_C, TOMAS_MEDITAR, VideoMeditar} from './videos/meditar/VideoMeditar';

/** Composiciones del vídeo "Meditar 30 días" (también registradas en Root.tsx). */
export const ComposicionesMeditar: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si meditas 10 minutos al día durante 30 días? (3D médico) */}
    <Composition id="Meditar30Dias" component={VideoMeditar} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_MEDITAR * FPS_MEDITAR)} fps={FPS_MEDITAR} width={1080} height={1920} />
    <Folder name="Meditar-Tomas">
      {TOMAS_MEDITAR.map((tm) => {
        const C = TOMAS_MEDITAR_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_MEDITAR} d={d} />;
        };
        return <Composition key={tm.toma} id={`Meditar-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_MEDITAR))} fps={FPS_MEDITAR} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
