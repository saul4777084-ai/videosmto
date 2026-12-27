import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_FRUTOS, FPS_FRUTOS, TOMAS as TOMAS_FRUTOS_C, TOMAS_FRUTOS, VideoFrutos} from './videos/frutos/VideoFrutos';

/** Composiciones del vídeo "Frutos secos 30 días" (también registradas en Root.tsx). */
export const ComposicionesFrutos: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si comes un puñado de frutos secos al día durante 30 días? (3D médico) */}
    <Composition id="FrutosSecos30Dias" component={VideoFrutos} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_FRUTOS * FPS_FRUTOS)} fps={FPS_FRUTOS} width={1080} height={1920} />
    <Folder name="Frutos-Tomas">
      {TOMAS_FRUTOS.map((tm) => {
        const C = TOMAS_FRUTOS_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_FRUTOS} d={d} />;
        };
        return <Composition key={tm.toma} id={`Frutos-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_FRUTOS))} fps={FPS_FRUTOS} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
