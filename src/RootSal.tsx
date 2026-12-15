import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_SAL, FPS_SAL, TOMAS as TOMAS_SAL_C, TOMAS_SAL, VideoSal} from './videos/sal/VideoSal';

/** Composiciones del vídeo "Menos sal 30 días" (también registradas en Root.tsx). */
export const ComposicionesSal: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si reduces la sal durante 30 días? (3D médico) */}
    <Composition id="MenosSal30Dias" component={VideoSal} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_SAL * FPS_SAL)} fps={FPS_SAL} width={1080} height={1920} />
    <Folder name="Sal-Tomas">
      {TOMAS_SAL.map((tm) => {
        const C = TOMAS_SAL_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_SAL} d={d} />;
        };
        return <Composition key={tm.toma} id={`Sal-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_SAL))} fps={FPS_SAL} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
