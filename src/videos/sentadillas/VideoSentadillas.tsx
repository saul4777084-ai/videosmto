import React, {useEffect, useState} from 'react';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/600.css';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip} from '../../components/Clip';
import type {Transicion} from '../../camera/esquema';
import {Etiqueta, Etiquetas} from '../cola/hud';
import {Agujetas, Aprende, AvisoInicial, Cierre, Consejos, Cuadriceps, escena, Hito, Huesos, momento, PanelEsfuerzo, PanelEstudio, PanelFuerza, PanelGlucosa, PanelOrden, PanelPulso, PanelRepara, Subtitulos, Titulo} from './hud';
import plan from './plan.json';
import tiempos from './tiempos.json';
import {C_FUERZA, C_GLUCOSA, C_MUSCULO, C_NERVIO, C_REPARA} from './objetos';
import {PropsToma, TomaCorazon, TomaCuadriceps, TomaEscaleras, TomaEstudio, TomaFacil, TomaFinal, TomaGlucosa, TomaHuesos, TomaIntro, TomaNeuronas, TomaRepara, TomaRoturas, TomaSenal} from './tomas';

/**
 * "¿Qué le pasa a tu cuerpo si haces 20 sentadillas al día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_sentadillas.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/sentadillas/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_SENTADILLAS = 30;
export const DURACION_SENTADILLAS = tiempos.duracion;
const OV = 14; // solape de las transiciones (fotogramas)

type Paso = {toma: string; frase?: string; palabra?: string; adelanto?: number};
type Toma = {escena: string; toma: string; inicio: number; fin: number};
const inicioPaso = (e: {inicio: number}, x: Paso) => (x.frase ? momento(x.frase, x.palabra!) - (x.adelanto ?? 0.3) : e.inicio);
export const TOMAS_SENTADILLAS: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({escena: e.id, toma: x.toma, inicio: inicioPaso(e, x), fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin}));
});
const inicioToma = (id: string) => TOMAS_SENTADILLAS.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) => momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {sentadillas: rel('intro', '¿Qué le pasa', 'sentadillas'), dentro: rel('intro', 'Vamos', 'dentro')},
  senal: {cerebro: rel('senal', '1 sentadilla', 'cerebro'), senal: rel('senal', '1 sentadilla', 'señal'), nervios: rel('senal', '1 sentadilla', 'nervios'), contraen: rel('senal', '1 sentadilla', 'contraen')},
  cuadriceps: {cuadriceps: rel('cuadriceps', 'Tus cuádriceps', 'cuádriceps'), gluteos: rel('cuadriceps', 'Tus cuádriceps', 'glúteos'), trabajo: rel('cuadriceps', 'Tus cuádriceps', 'trabajo')},
  corazon: {rapido: rel('corazon', '20 sentadillas', 'rápido'), sangre: rel('corazon', '20 sentadillas', 'sangre'), piernas: rel('corazon', '20 sentadillas', 'piernas')},
  glucosa: {absorben: rel('glucosa', 'Y tus músculos', 'absorben'), insulina: rel('glucosa', 'Y tus músculos', 'insulina')},
  roturas: {agujetas: rel('roturas', '1 día', 'agujetas'), roturas: rel('roturas', '1 día', 'roturas')},
  repara: {acido: rel('repara', 'No es ácido', 'ácido'), reparando: rel('repara', 'No es ácido', 'reparando'), fuertes: rel('repara', 'No es ácido', 'fuertes')},
  facil: {menos: rel('facil', '1 semana', 'menos')},
  neuronas: {aprende: rel('neuronas', 'Tu cerebro aprende', 'aprende'), fibras: rel('neuronas', 'Tu cerebro aprende', 'fibras'), coordinacion: rel('neuronas', 'Tu cerebro aprende', 'coordinación')},
  escaleras: {fuerza: rel('escaleras', '1 mes', 'fuerza'), escaleras: rel('escaleras', '1 mes', 'escaleras')},
  estudio: {estudio: rel('estudio', 'Un estudio', 'estudio'), nervioso: rel('estudio', 'Un estudio', 'nervioso'), crecer: rel('estudio', 'Un estudio', 'crecer')},
  huesos: {huesos: rel('huesos', 'Y la carga', 'huesos'), muslos: rel('huesos', 'Y la carga', 'muslos'), rodillas: rel('huesos', 'Y la carga', 'rodillas')},
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  senal: (p) => <TomaSenal {...p} marcas={M.senal} />,
  cuadriceps: (p) => <TomaCuadriceps {...p} marcas={M.cuadriceps} />,
  corazon: (p) => <TomaCorazon {...p} marcas={M.corazon} />,
  glucosa: (p) => <TomaGlucosa {...p} marcas={M.glucosa} />,
  roturas: (p) => <TomaRoturas {...p} marcas={M.roturas} />,
  repara: (p) => <TomaRepara {...p} marcas={M.repara} />,
  facil: (p) => <TomaFacil {...p} marcas={M.facil} />,
  neuronas: (p) => <TomaNeuronas {...p} marcas={M.neuronas} />,
  escaleras: (p) => <TomaEscaleras {...p} marcas={M.escaleras} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  huesos: (p) => <TomaHuesos {...p} marcas={M.huesos} />,
  final: TomaFinal,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  senal: 'zoom',
  cuadriceps: 'desenfoque',
  corazon: 'desenfoque',
  glucosa: 'zoom',
  roturas: 'zoom',
  repara: 'desenfoque',
  facil: 'desenfoque',
  neuronas: 'zoom',
  escaleras: 'desenfoque',
  estudio: 'zoom',
  huesos: 'desenfoque',
  final: 'desenfoque',
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, {titulo?: string; lista: Etiqueta[]}> = {
  senal: {titulo: 'Sistema nervioso', lista: [{texto: 'Médula y nervios', color: C_NERVIO}]},
  corazon: {titulo: 'Corazón', lista: [{texto: 'Sangre a las piernas', color: '#ff4a5a'}]},
  glucosa: {titulo: 'Fibras musculares', lista: [{texto: 'Glucosa', color: C_GLUCOSA}, {texto: 'Puertas de entrada', color: '#5affd8'}]},
  repara: {titulo: 'Fibras musculares', lista: [{texto: 'Células reparadoras', color: C_REPARA}]},
  facil: {titulo: 'Semana 1', lista: [{texto: 'Movimiento fluido', color: C_REPARA}]},
  escaleras: {titulo: 'Piernas', lista: [{texto: 'Cuádriceps y glúteos', color: C_MUSCULO}]},
  estudio: {titulo: 'Nervio y músculo', lista: [{texto: 'Nervio', color: C_NERVIO}, {texto: 'Fibras', color: C_FUERZA}]},
};

const Superposicion: React.FC<{tm: Toma}> = ({tm}) => {
  const f = useCurrentFrame();
  const t = f / FPS_SENTADILLAS;
  const dur = tm.fin - tm.inicio;
  const et = ETIQUETAS[tm.toma];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {et && <Etiquetas lista={et.lista} titulo={et.titulo} t={t} dur={dur} />}
    </AbsoluteFill>
  );
};

const CapaEscena: React.FC<{id: string; dur: number}> = ({id, dur}) => {
  const f = useCurrentFrame();
  const t = f / FPS_SENTADILLAS;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {id === 'intro' && (
        <>
          <Titulo t={t} />
          <AvisoInicial t={t} />
        </>
      )}
      <Hito escena={id} t={t} dur={dur} />
      {id === 'final' && <Cierre t={t} dur={dur} />}
    </AbsoluteFill>
  );
};

const Global: React.FC<{subtitulos: boolean}> = ({subtitulos}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <PanelOrden tAbs={t} />
      <Cuadriceps tAbs={t} />
      <PanelPulso tAbs={t} />
      <PanelGlucosa tAbs={t} />
      <Agujetas tAbs={t} />
      <PanelRepara tAbs={t} />
      <PanelEsfuerzo tAbs={t} />
      <Aprende tAbs={t} />
      <PanelFuerza tAbs={t} />
      <PanelEstudio tAbs={t} />
      <Huesos tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoSentadillas: React.FC<{subtitulos?: boolean; audio?: boolean}> = ({subtitulos = true, audio = false}) => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all(['300', '500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 60px Poppins`))).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_SENTADILLAS);
  const total = fr(DURACION_SENTADILLAS);
  void escena;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {TOMAS_SENTADILLAS.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_SENTADILLAS.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_SENTADILLAS[i + 1];
        return (
          <Clip key={tm.toma} from={desde} dur={dur} fadeIn={i === 0 ? 18 : OV} fadeOut={ultimo ? 40 : OV} entrada={i === 0 ? 'fundido' : ENTRADA[tm.toma]} salida={ultimo ? 'fundido' : ENTRADA[sig.toma]}>
            <TomaViva C={C} d={dur / FPS_SENTADILLAS} />
            <Superposicion tm={tm} />
          </Clip>
        );
      })}
      {tiempos.escenas.map((e) => (
        <Sequence key={e.id} from={fr(e.inicio)} durationInFrames={Math.max(1, fr(e.fin) - fr(e.inicio))} layout="none">
          <CapaEscena id={e.id} dur={e.fin - e.inicio} />
        </Sequence>
      ))}
      <Global subtitulos={subtitulos} />
      {audio && <Audio src={staticFile('sentadillas/mezcla.wav')} />}
      <Sequence from={total - 1} durationInFrames={1} layout="none">
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TomaViva: React.FC<{C: React.FC<PropsToma>; d: number}> = ({C, d}) => {
  const f = useCurrentFrame();
  return <C t={f / FPS_SENTADILLAS} d={d} />;
};
void momento;
