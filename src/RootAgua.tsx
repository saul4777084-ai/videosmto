import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_AGUA, FPS_AGUA, TOMAS as TOMAS_AGUA_C, TOMAS_AGUA, VideoAgua} from './videos/agua/VideoAgua';

/** Composiciones del vídeo "Agua 30 días" (también registradas en Root.tsx). */
export const ComposicionesAgua: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si bebes suficiente agua cada día durante 30 días? (3D médico) */}
    <Composition id="Agua30Dias" component={VideoAgua} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_AGUA * FPS_AGUA)} fps={FPS_AGUA} width={1080} height={1920} />
    <Folder name="Agua-Tomas">
      {TOMAS_AGUA.map((tm) => {
        const C = TOMAS_AGUA_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_AGUA} d={d} />;
        };
        return <Composition key={tm.toma} id={`Agua-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_AGUA))} fps={FPS_AGUA} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
