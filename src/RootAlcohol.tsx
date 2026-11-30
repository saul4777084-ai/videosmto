import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_ALCOHOL, FPS_ALCOHOL, TOMAS as TOMAS_ALCOHOL_C, TOMAS_ALCOHOL, VideoAlcohol} from './videos/alcohol/VideoAlcohol';

/** Composiciones del vídeo "Dejar el alcohol" (también registradas en Root.tsx). */
export const ComposicionesAlcohol: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si dejas el alcohol durante 30 días? (3D médico) */}
    <Composition id="DejarElAlcohol" component={VideoAlcohol} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_ALCOHOL * FPS_ALCOHOL)} fps={FPS_ALCOHOL} width={1080} height={1920} />
    <Folder name="Alcohol-Tomas">
      {TOMAS_ALCOHOL.map((tm) => {
        const C = TOMAS_ALCOHOL_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_ALCOHOL} d={d} />;
        };
        return <Composition key={tm.toma} id={`Alcohol-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_ALCOHOL))} fps={FPS_ALCOHOL} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
