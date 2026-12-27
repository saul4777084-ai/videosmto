import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_DESPACIO, FPS_DESPACIO, TOMAS as TOMAS_DESPACIO_C, TOMAS_DESPACIO, VideoDespacio} from './videos/despacio/VideoDespacio';

/** Composiciones del vídeo "Comer despacio 30 días" (también registradas en Root.tsx). */
export const ComposicionesDespacio: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si comes despacio durante 30 días? (3D médico) */}
    <Composition id="ComerDespacio30Dias" component={VideoDespacio} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_DESPACIO * FPS_DESPACIO)} fps={FPS_DESPACIO} width={1080} height={1920} />
    <Folder name="Despacio-Tomas">
      {TOMAS_DESPACIO.map((tm) => {
        const C = TOMAS_DESPACIO_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_DESPACIO} d={d} />;
        };
        return <Composition key={tm.toma} id={`Despacio-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_DESPACIO))} fps={FPS_DESPACIO} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
