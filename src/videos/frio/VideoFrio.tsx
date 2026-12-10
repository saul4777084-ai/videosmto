import React, {useEffect, useState} from 'react';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/600.css';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip} from '../../components/Clip';
import type {Transicion} from '../../camera/esquema';
import {Etiqueta, Etiquetas} from '../cola/hud';
import {AlSalir, Animo, AvisoInicial, Calma, Cierre, Consejos, escena, Hito, momento, PanelChoque, PanelEstudio, PanelHabitua, PanelNora, PanelRespira, Subtitulos, Titulo} from './hud';
import plan from './plan.json';
import tiempos from './tiempos.json';
import {C_CALOR, C_FRIO, C_NORA, C_PARDA, C_SANGRE} from './objetos';
import {PropsToma, TomaCalma, TomaChoque, TomaEstudio, TomaFinal, TomaGrasa, TomaHabitua, TomaHumor, TomaIntro, TomaNora, TomaPiel, TomaRespira, TomaRojo, TomaVasos} from './tomas';

/**
 * "¿Qué le pasa a tu cuerpo si te duchas con agua fría cada día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_frio.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/frio/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_FRIO = 30;
export const DURACION_FRIO = tiempos.duracion;
const OV = 14; // solape de las transiciones (fotogramas)

type Paso = {toma: string; frase?: string; palabra?: string; adelanto?: number};
type Toma = {escena: string; toma: string; inicio: number; fin: number};
const inicioPaso = (e: {inicio: number}, x: Paso) => (x.frase ? momento(x.frase, x.palabra!) - (x.adelanto ?? 0.3) : e.inicio);
export const TOMAS_FRIO: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({escena: e.id, toma: x.toma, inicio: inicioPaso(e, x), fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin}));
});
const inicioToma = (id: string) => TOMAS_FRIO.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) => momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {fria: rel('intro', '¿Qué le pasa', 'fría'), dentro: rel('intro', 'Vamos', 'dentro')},
  piel: {golpea: rel('piel', '5 segundos', 'golpea'), sensores: rel('piel', '5 segundos', 'sensores'), cerebro: rel('piel', '5 segundos', 'cerebro')},
  choque: {aire: rel('choque', 'Coges aire', 'aire'), acelera: rel('choque', 'Coges aire', 'acelera'), choque: rel('choque', 'Coges aire', 'choque')},
  vasos: {estrechan: rel('vasos', '1 minuto', 'estrechan'), calor: rel('vasos', '1 minuto', 'calor')},
  nora: {noradrenalina: rel('nora', 'Tu cerebro libera', 'noradrenalina'), alerta: rel('nora', 'Tu cerebro libera', 'alerta')},
  respira: {poco: rel('respira', 'Y tu respiración', 'poco'), calmarse: rel('respira', 'Y tu respiración', 'calmarse')},
  rojo: {abren: rel('rojo', '1 día', 'abren'), enrojece: rel('rojo', '1 día', 'enrojece'), calor: rel('rojo', '1 día', 'calor')},
  humor: {energia: rel('humor', 'Muchas personas', 'energía'), humor: rel('humor', 'Muchas personas', 'humor')},
  habitua: {acostumbra: rel('habitua', '1 semana', 'acostumbra'), suave: rel('habitua', '1 semana', 'suave'), menos: rel('habitua', '1 semana', 'menos')},
  grasa: {parda: rel('grasa', 'Y el frío activa', 'parda'), quema: rel('grasa', 'Y el frío activa', 'quema'), calor: rel('grasa', 'Y el frío activa', 'calor')},
  estudio: {
    personas: rel('estudio', '1 mes', 'personas'),
    fria: rel('estudio', '1 mes', 'fría'),
    enfermedad: rel('estudio', '1 mes', 'enfermedad'),
    menos: rel('estudio', 'No enfermaban', 'menos'),
    mejor: rel('estudio', 'No enfermaban', 'mejor'),
  },
  calma: {calma: rel('calma', 'Y aprendes', 'calma'), incomodo: rel('calma', 'Y aprendes', 'incómodo')},
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  piel: (p) => <TomaPiel {...p} marcas={M.piel} />,
  choque: (p) => <TomaChoque {...p} marcas={M.choque} />,
  vasos: (p) => <TomaVasos {...p} marcas={M.vasos} />,
  nora: (p) => <TomaNora {...p} marcas={M.nora} />,
  respira: (p) => <TomaRespira {...p} marcas={M.respira} />,
  rojo: (p) => <TomaRojo {...p} marcas={M.rojo} />,
  humor: (p) => <TomaHumor {...p} marcas={M.humor} />,
  habitua: (p) => <TomaHabitua {...p} marcas={M.habitua} />,
  grasa: (p) => <TomaGrasa {...p} marcas={M.grasa} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  calma: (p) => <TomaCalma {...p} marcas={M.calma} />,
  final: TomaFinal,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  piel: 'desenfoque',
  choque: 'zoom',
  vasos: 'desenfoque',
  nora: 'zoom',
  respira: 'desenfoque',
  rojo: 'desenfoque',
  humor: 'desenfoque',
  habitua: 'desenfoque',
  grasa: 'zoom',
  estudio: 'desenfoque',
  calma: 'desenfoque',
  final: 'desenfoque',
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, {titulo?: string; lista: Etiqueta[]}> = {
  piel: {titulo: 'Piel', lista: [{texto: 'Sensores de frío', color: C_FRIO}, {texto: 'Nervio', color: '#fff4c8'}, {texto: 'Vasos', color: C_SANGRE}]},
  choque: {titulo: 'Pulmones y corazón', lista: [{texto: 'Aire frío', color: '#d8f6ff'}]},
  vasos: {titulo: 'Vaso de la piel', lista: [{texto: 'Glóbulos rojos', color: C_SANGRE}, {texto: 'Calor', color: C_CALOR}]},
  nora: {titulo: 'Cerebro', lista: [{texto: 'Noradrenalina', color: C_NORA}]},
  respira: {titulo: 'Pulmones', lista: [{texto: 'Aire', color: '#c8f4ff'}]},
  habitua: {titulo: 'Corazón', lista: [{texto: 'Frío', color: '#d8f6ff'}]},
  grasa: {titulo: 'Grasa parda', lista: [{texto: 'Mitocondrias', color: '#ff8a3a'}, {texto: 'Gotas de grasa', color: '#ffe08a'}, {texto: 'Calor', color: C_CALOR}]},
};

const Superposicion: React.FC<{tm: Toma}> = ({tm}) => {
  const f = useCurrentFrame();
  const t = f / FPS_FRIO;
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
  const t = f / FPS_FRIO;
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
      <PanelChoque tAbs={t} />
      <PanelNora tAbs={t} />
      <PanelRespira tAbs={t} />
      <AlSalir tAbs={t} />
      <Animo tAbs={t} />
      <PanelHabitua tAbs={t} />
      <PanelEstudio tAbs={t} />
      <Calma tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoFrio: React.FC<{subtitulos?: boolean; audio?: boolean}> = ({subtitulos = true, audio = false}) => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all(['300', '500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 60px Poppins`))).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_FRIO);
  const total = fr(DURACION_FRIO);
  void escena;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {TOMAS_FRIO.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_FRIO.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_FRIO[i + 1];
        return (
          <Clip key={tm.toma} from={desde} dur={dur} fadeIn={i === 0 ? 18 : OV} fadeOut={ultimo ? 40 : OV} entrada={i === 0 ? 'fundido' : ENTRADA[tm.toma]} salida={ultimo ? 'fundido' : ENTRADA[sig.toma]}>
            <TomaViva C={C} d={dur / FPS_FRIO} />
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
      {audio && <Audio src={staticFile('frio/mezcla.wav')} />}
      <Sequence from={total - 1} durationInFrames={1} layout="none">
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TomaViva: React.FC<{C: React.FC<PropsToma>; d: number}> = ({C, d}) => {
  const f = useCurrentFrame();
  return <C t={f / FPS_FRIO} d={d} />;
};
void C_PARDA;
void momento;
