import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_PLANCHA, FPS_PLANCHA, TOMAS as TOMAS_PLANCHA_C, TOMAS_PLANCHA, VideoPlancha} from './videos/plancha/VideoPlancha';

/** Composiciones del vídeo "Plancha 30 días" (también registradas en Root.tsx). */
export const ComposicionesPlancha: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si haces 1 minuto de plancha al día durante 30 días? (3D médico) */}
    <Composition id="Plancha30Dias" component={VideoPlancha} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_PLANCHA * FPS_PLANCHA)} fps={FPS_PLANCHA} width={1080} height={1920} />
    <Folder name="Plancha-Tomas">
      {TOMAS_PLANCHA.map((tm) => {
        const C = TOMAS_PLANCHA_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_PLANCHA} d={d} />;
        };
        return <Composition key={tm.toma} id={`Plancha-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_PLANCHA))} fps={FPS_PLANCHA} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
