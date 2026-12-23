import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_LEER, FPS_LEER, TOMAS as TOMAS_LEER_C, TOMAS_LEER, VideoLeer} from './videos/leer/VideoLeer';

/** Composiciones del vídeo "Leer 30 días" (también registradas en Root.tsx). */
export const ComposicionesLeer: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cerebro si lees 20 minutos al día durante 30 días? (3D médico) */}
    <Composition id="Leer30Dias" component={VideoLeer} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_LEER * FPS_LEER)} fps={FPS_LEER} width={1080} height={1920} />
    <Folder name="Leer-Tomas">
      {TOMAS_LEER.map((tm) => {
        const C = TOMAS_LEER_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_LEER} d={d} />;
        };
        return <Composition key={tm.toma} id={`Leer-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_LEER))} fps={FPS_LEER} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
