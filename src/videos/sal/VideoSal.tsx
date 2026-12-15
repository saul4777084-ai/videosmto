import React, {useEffect, useState} from 'react';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/600.css';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip} from '../../components/Clip';
import type {Transicion} from '../../camera/esquema';
import {Etiqueta, Etiquetas} from '../cola/hud';
import {AvisoInicial, Cierre, Consejos, escena, Hinchazon, Hito, momento, MuchaSal, PanelDoble, PanelGusto, PanelLatido, PanelOrigen, PanelRinones, PanelSacks, Protege, Subtitulos, Titulo} from './hud';
import plan from './plan.json';
import tiempos from './tiempos.json';
import {C_AGUA, C_PRESION, C_SAL, C_SANO} from './objetos';
import {PropsToma, TomaArterias, TomaEstudio, TomaEtiquetas, TomaFinal, TomaHinchazon, TomaIntro, TomaLengua, TomaPresion, TomaProteccion, TomaRetiene, TomaRinones} from './tomas';

/**
 * "¿Qué le pasa a tu cuerpo si reduces la sal durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_sal.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/sal/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_SAL = 30;
export const DURACION_SAL = tiempos.duracion;
const OV = 14; // solape de las transiciones (fotogramas)

type Paso = {toma: string; frase?: string; palabra?: string; adelanto?: number};
type Toma = {escena: string; toma: string; inicio: number; fin: number};
const inicioPaso = (e: {inicio: number}, x: Paso) => (x.frase ? momento(x.frase, x.palabra!) - (x.adelanto ?? 0.3) : e.inicio);
export const TOMAS_SAL: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({escena: e.id, toma: x.toma, inicio: inicioPaso(e, x), fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin}));
});
const inicioToma = (id: string) => TOMAS_SAL.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) => momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {sal: rel('intro', '¿Qué le pasa', 'sal'), doble: rel('intro', 'La mayoría', 'doble'), dentro: rel('intro', 'La mayoría', 'dentro')},
  retiene: {sal: rel('retiene', 'Con mucha sal', 'sal'), agua: rel('retiene', 'Con mucha sal', 'agua'), diluirla: rel('retiene', 'Con mucha sal', 'diluirla')},
  presion: {liquido: rel('presion', 'Hay más líquido', 'líquido'), presion: rel('presion', 'Hay más líquido', 'presión')},
  rinones: {rinones: rel('rinones', '1 día', 'riñones'), agua: rel('rinones', '1 día', 'agua'), sed: rel('rinones', 'Y tienes menos sed', 'sed')},
  hinchazon: {hinchazon: rel('hinchazon', '3 días', 'hinchazón'), manos: rel('hinchazon', '3 días', 'manos'), tobillos: rel('hinchazon', '3 días', 'tobillos')},
  lengua: {lengua: rel('lengua', '2 semanas', 'lengua'), adaptarse: rel('lengua', '2 semanas', 'adaptarse'), mejor: rel('lengua', '2 semanas', 'mejor')},
  arterias: {arterias: rel('arterias', 'Y tus arterias', 'arterias'), latido: rel('arterias', 'Y tus arterias', 'latido')},
  estudio: {estudio: rel('estudio', '1 mes', 'estudio'), bajo: rel('estudio', '1 mes', 'bajó'), alta: rel('estudio', 'Y bajó más', 'alta')},
  proteccion: {corazon: rel('proteccion', 'Con los años', 'corazón'), rinones: rel('proteccion', 'Con los años', 'riñones'), cerebro: rel('proteccion', 'Con los años', 'cerebro')},
  etiquetas: {etiquetas: rel('etiquetas', 'Mira las etiquetas', 'etiquetas'), procesados: rel('etiquetas', 'Mira las etiquetas', 'procesados'), salero: rel('etiquetas', 'Mira las etiquetas', 'salero')},
  final: {medico: rel('final', 'Si tienes', 'médico')},
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  retiene: (p) => <TomaRetiene {...p} marcas={M.retiene} />,
  presion: (p) => <TomaPresion {...p} marcas={M.presion} />,
  rinones: (p) => <TomaRinones {...p} marcas={M.rinones} />,
  hinchazon: (p) => <TomaHinchazon {...p} marcas={M.hinchazon} />,
  lengua: (p) => <TomaLengua {...p} marcas={M.lengua} />,
  arterias: (p) => <TomaArterias {...p} marcas={M.arterias} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  proteccion: (p) => <TomaProteccion {...p} marcas={M.proteccion} />,
  etiquetas: (p) => <TomaEtiquetas {...p} marcas={M.etiquetas} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  retiene: 'zoom',
  presion: 'desenfoque',
  rinones: 'zoom',
  hinchazon: 'desenfoque',
  lengua: 'zoom',
  arterias: 'desenfoque',
  estudio: 'zoom',
  proteccion: 'desenfoque',
  etiquetas: 'desenfoque',
  final: 'desenfoque',
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, {titulo?: string; lista: Etiqueta[]}> = {
  rinones: {titulo: 'Riñones', lista: [{texto: 'Agua de más', color: C_AGUA}, {texto: 'Sal de más', color: C_SAL}]},
  lengua: {titulo: 'Lengua', lista: [{texto: 'Papilas gustativas', color: '#ffd07a'}]},
  arterias: {titulo: 'Arteria', lista: [{texto: 'Menos presión', color: C_SANO}]},
  estudio: {titulo: 'Tensión arterial', lista: [{texto: 'Antes', color: C_PRESION}, {texto: 'Con menos sal', color: C_SANO}]},
};

const Superposicion: React.FC<{tm: Toma}> = ({tm}) => {
  const f = useCurrentFrame();
  const t = f / FPS_SAL;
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
  const t = f / FPS_SAL;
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
      <PanelDoble tAbs={t} />
      <MuchaSal tAbs={t} />
      <PanelRinones tAbs={t} />
      <Hinchazon tAbs={t} />
      <PanelGusto tAbs={t} />
      <PanelLatido tAbs={t} />
      <PanelSacks tAbs={t} />
      <Protege tAbs={t} />
      <PanelOrigen tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoSal: React.FC<{subtitulos?: boolean; audio?: boolean}> = ({subtitulos = true, audio = false}) => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all(['300', '500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 60px Poppins`))).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_SAL);
  const total = fr(DURACION_SAL);
  void escena;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {TOMAS_SAL.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_SAL.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_SAL[i + 1];
        return (
          <Clip key={tm.toma} from={desde} dur={dur} fadeIn={i === 0 ? 18 : OV} fadeOut={ultimo ? 40 : OV} entrada={i === 0 ? 'fundido' : ENTRADA[tm.toma]} salida={ultimo ? 'fundido' : ENTRADA[sig.toma]}>
            <TomaViva C={C} d={dur / FPS_SAL} />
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
      {audio && <Audio src={staticFile('sal/mezcla.wav')} />}
      <Sequence from={total - 1} durationInFrames={1} layout="none">
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TomaViva: React.FC<{C: React.FC<PropsToma>; d: number}> = ({C, d}) => {
  const f = useCurrentFrame();
  return <C t={f / FPS_SAL} d={d} />;
};
void momento;
