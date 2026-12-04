import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_CAMINAR, FPS_CAMINAR, TOMAS as TOMAS_CAMINAR_C, TOMAS_CAMINAR, VideoCaminar} from './videos/caminar/VideoCaminar';

/** Composiciones del vídeo "Caminar 30 días" (también registradas en Root.tsx). */
export const ComposicionesCaminar: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si caminas 30 minutos al día durante 30 días? (3D médico) */}
    <Composition id="Caminar30Dias" component={VideoCaminar} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_CAMINAR * FPS_CAMINAR)} fps={FPS_CAMINAR} width={1080} height={1920} />
    <Folder name="Caminar-Tomas">
      {TOMAS_CAMINAR.map((tm) => {
        const C = TOMAS_CAMINAR_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_CAMINAR} d={d} />;
        };
        return <Composition key={tm.toma} id={`Caminar-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_CAMINAR))} fps={FPS_CAMINAR} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
