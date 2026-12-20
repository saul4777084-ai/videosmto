import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_SIESTA, FPS_SIESTA, TOMAS as TOMAS_SIESTA_C, TOMAS_SIESTA, VideoSiesta} from './videos/siesta/VideoSiesta';

/** Composiciones del vídeo "Siesta 30 días" (también registradas en Root.tsx). */
export const ComposicionesSiesta: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si duermes una siesta de 20 minutos al día durante 30 días? (3D médico) */}
    <Composition id="Siesta30Dias" component={VideoSiesta} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_SIESTA * FPS_SIESTA)} fps={FPS_SIESTA} width={1080} height={1920} />
    <Folder name="Siesta-Tomas">
      {TOMAS_SIESTA.map((tm) => {
        const C = TOMAS_SIESTA_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_SIESTA} d={d} />;
        };
        return <Composition key={tm.toma} id={`Siesta-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_SIESTA))} fps={FPS_SIESTA} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
