import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_HILO, FPS_HILO, TOMAS as TOMAS_HILO_C, TOMAS_HILO, VideoHilo} from './videos/hilo/VideoHilo';

/** Composiciones del vídeo "Hilo dental 30 días" (también registradas en Root.tsx). */
export const ComposicionesHilo: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu boca si usas hilo dental cada día durante 30 días? (3D médico) */}
    <Composition id="HiloDental30Dias" component={VideoHilo} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_HILO * FPS_HILO)} fps={FPS_HILO} width={1080} height={1920} />
    <Folder name="Hilo-Tomas">
      {TOMAS_HILO.map((tm) => {
        const C = TOMAS_HILO_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_HILO} d={d} />;
        };
        return <Composition key={tm.toma} id={`Hilo-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_HILO))} fps={FPS_HILO} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
