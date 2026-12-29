import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_ENERGETICA, FPS_ENERGETICA, TOMAS as TOMAS_ENERGETICA_C, TOMAS_ENERGETICA, VideoEnergetica} from './videos/energetica/VideoEnergetica';

/** Composiciones del vídeo "Red Bull 30 días" (también registradas en Root.tsx). */
export const ComposicionesEnergetica: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si tomas un Red Bull al día durante 30 días? (3D médico) */}
    <Composition id="RedBull30Dias" component={VideoEnergetica} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_ENERGETICA * FPS_ENERGETICA)} fps={FPS_ENERGETICA} width={1080} height={1920} />
    <Folder name="Energetica-Tomas">
      {TOMAS_ENERGETICA.map((tm) => {
        const C = TOMAS_ENERGETICA_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_ENERGETICA} d={d} />;
        };
        return <Composition key={tm.toma} id={`Energetica-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_ENERGETICA))} fps={FPS_ENERGETICA} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
