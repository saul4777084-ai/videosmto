import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {DURACION_BAILAR, FPS_BAILAR, TOMAS as TOMAS_BAILAR_C, TOMAS_BAILAR, VideoBailar} from './videos/bailar/VideoBailar';

/** Composiciones del vídeo "Bailar 30 días" (también registradas en Root.tsx). */
export const ComposicionesBailar: React.FC = () => (
  <>
    {/* ¿Qué le pasa a tu cuerpo si bailas 20 minutos al día durante 30 días? (3D médico) */}
    <Composition id="Bailar30Dias" component={VideoBailar} defaultProps={{subtitulos: true, audio: false}} durationInFrames={Math.round(DURACION_BAILAR * FPS_BAILAR)} fps={FPS_BAILAR} width={1080} height={1920} />
    <Folder name="Bailar-Tomas">
      {TOMAS_BAILAR.map((tm) => {
        const C = TOMAS_BAILAR_C[tm.toma];
        const d = tm.fin - tm.inicio;
        const Toma: React.FC = () => {
          const f = useCurrentFrame();
          return <C t={f / FPS_BAILAR} d={d} />;
        };
        return <Composition key={tm.toma} id={`Bailar-${tm.toma}`} component={Toma} durationInFrames={Math.max(1, Math.round(d * FPS_BAILAR))} fps={FPS_BAILAR} width={1080} height={1920} />;
      })}
    </Folder>
  </>
);
