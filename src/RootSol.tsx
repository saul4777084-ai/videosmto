import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_SOL, FPS_SOL, TOMAS as TOMAS_SOL_C, TOMAS_SOL, VideoSol} from './videos/sol/VideoSol';

/** Composiciones del vídeo "Sol 15 minutos" (también registradas en Root.tsx). */
export const ComposicionesSol: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si tomas el sol 15 minutos al día durante 30 días? (3D médico) */}
    <Composition id="Sol15Minutos" component={VideoSol} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_SOL * FPS_SOL)} fps={FPS_SOL} width={1080} height={1920} />
    <Folder name="Sol-Tomas">
      {TOMAS_SOL.map((tm) => {
        const C = TOMAS_SOL_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_SOL} d={d} />;
        };
        return <Composition key={tm.toma} id={`Sol-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_SOL))} fps={FPS_SOL} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
