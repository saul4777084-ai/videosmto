import React, {useEffect, useState} from 'react';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/600.css';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip} from '../../components/Clip';
import type {Transicion} from '../../camera/esquema';
import {Etiqueta, Etiquetas} from '../cola/hud';
import {Animo, AvisoInicial, Calcio, Cierre, Consejos, escena, Factores, Hito, LuzOjos, momento, PanelActiva, PanelLambert, PanelMelatonina, PanelNoche, PanelUVB, Subtitulos, Titulo} from './hud';
import plan from './plan.json';
import tiempos from './tiempos.json';
import {C_MELATONINA, C_QUEMA, C_SEROTONINA, C_UVB, C_VITD} from './objetos';
import {PropsToma, TomaAnimo, TomaFactores, TomaFinal, TomaHuesos, TomaIntestino, TomaIntro, TomaMelatonina, TomaNoche, TomaOjo, TomaOrganos, TomaPiel, TomaQuemadura, TomaSerotonina} from './tomas';

/**
 * "¿Qué le pasa a tu cuerpo si tomas el sol 15 minutos al día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_sol.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/sol/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_SOL = 30;
export const DURACION_SOL = tiempos.duracion;
const OV = 14; // solape de las transiciones (fotogramas)

type Paso = {toma: string; frase?: string; palabra?: string; adelanto?: number};
type Toma = {escena: string; toma: string; inicio: number; fin: number};
const inicioPaso = (e: {inicio: number}, x: Paso) => (x.frase ? momento(x.frase, x.palabra!) - (x.adelanto ?? 0.3) : e.inicio);
export const TOMAS_SOL: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({escena: e.id, toma: x.toma, inicio: inicioPaso(e, x), fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin}));
});
const inicioToma = (id: string) => TOMAS_SOL.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) => momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {sol: rel('intro', '¿Qué le pasa', 'sol'), dentro: rel('intro', 'Vamos', 'dentro')},
  ojo: {luz: rel('ojo', '5 minutos', 'luz'), ojos: rel('ojo', '5 minutos', 'ojos'), reloj: rel('ojo', '5 minutos', 'reloj')},
  melatonina: {dia: rel('melatonina', 'Le dice', 'día'), melatonina: rel('melatonina', 'Le dice', 'melatonina'), despejas: rel('melatonina', 'Le dice', 'despejas')},
  piel: {rayos: rel('piel', '15 minutos', 'rayos'), piel: rel('piel', '15 minutos', 'piel'), vitamina: rel('piel', '15 minutos', 'vitamina')},
  organos: {higado: rel('organos', 'Después, tu hígado', 'hígado'), rinones: rel('organos', 'Después, tu hígado', 'riñones'), activa: rel('organos', 'Después, tu hígado', 'activa')},
  noche: {reloj: rel('noche', '1 noche', 'reloj'), melatonina: rel('noche', '1 noche', 'melatonina'), dormirte: rel('noche', '1 noche', 'dormirte')},
  serotonina: {serotonina: rel('serotonina', '1 semana', 'serotonina'), sale: rel('serotonina', '1 semana', 'sale'), sol: rel('serotonina', '1 semana', 'sol')},
  animo: {animo: rel('animo', 'Es un mensajero', 'ánimo')},
  intestino: {intestino: rel('intestino', '1 mes', 'intestino'), calcio: rel('intestino', '1 mes', 'calcio')},
  huesos: {huesos: rel('huesos', 'Y ese calcio', 'huesos')},
  factores: {hora: rel('factores', 'Cuánta vitamina', 'hora'), estacion: rel('factores', 'Cuánta vitamina', 'estación'), piel: rel('factores', 'Cuánta vitamina', 'piel')},
  quemadura: {quemes: rel('quemadura', 'Pero no te quemes', 'quemes'), dana: rel('quemadura', 'Pero no te quemes', 'daña'), cancer: rel('quemadura', 'Pero no te quemes', 'cáncer')},
  final: {mires: rel('final', 'Nunca mires', 'mires'), protegete: rel('final', 'Nunca mires', 'protégete')},
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  ojo: (p) => <TomaOjo {...p} marcas={M.ojo} />,
  melatonina: (p) => <TomaMelatonina {...p} marcas={M.melatonina} />,
  piel: (p) => <TomaPiel {...p} marcas={M.piel} />,
  organos: (p) => <TomaOrganos {...p} marcas={M.organos} />,
  noche: (p) => <TomaNoche {...p} marcas={M.noche} />,
  serotonina: (p) => <TomaSerotonina {...p} marcas={M.serotonina} />,
  animo: (p) => <TomaAnimo {...p} marcas={M.animo} />,
  intestino: (p) => <TomaIntestino {...p} marcas={M.intestino} />,
  huesos: (p) => <TomaHuesos {...p} marcas={M.huesos} />,
  factores: (p) => <TomaFactores {...p} marcas={M.factores} />,
  quemadura: (p) => <TomaQuemadura {...p} marcas={M.quemadura} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  ojo: 'zoom',
  melatonina: 'zoom',
  piel: 'zoom',
  organos: 'desenfoque',
  noche: 'desenfoque',
  serotonina: 'zoom',
  animo: 'zoom',
  intestino: 'zoom',
  huesos: 'desenfoque',
  factores: 'desenfoque',
  quemadura: 'zoom',
  final: 'desenfoque',
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, {titulo?: string; lista: Etiqueta[]}> = {
  melatonina: {titulo: 'Cerebro', lista: [{texto: 'Glándula pineal', color: '#ffd08a'}, {texto: 'Melatonina', color: C_MELATONINA}]},
  piel: {titulo: 'Piel', lista: [{texto: 'Rayos UVB', color: C_UVB}, {texto: 'Vitamina D', color: C_VITD}]},
  organos: {titulo: 'Vitamina D', lista: [{texto: 'Hígado y riñones', color: '#ffb050'}]},
  noche: {titulo: 'De noche', lista: [{texto: 'Melatonina', color: C_MELATONINA}]},
  serotonina: {titulo: 'Cerebro', lista: [{texto: 'Serotonina', color: C_SEROTONINA}]},
  quemadura: {titulo: 'Piel', lista: [{texto: 'Rayos UVB', color: C_UVB}, {texto: 'Daño', color: C_QUEMA}]},
};

const Superposicion: React.FC<{tm: Toma}> = ({tm}) => {
  const f = useCurrentFrame();
  const t = f / FPS_SOL;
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
  const t = f / FPS_SOL;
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
      <LuzOjos tAbs={t} />
      <PanelMelatonina tAbs={t} />
      <PanelUVB tAbs={t} />
      <PanelActiva tAbs={t} />
      <PanelNoche tAbs={t} />
      <PanelLambert tAbs={t} />
      <Animo tAbs={t} />
      <Calcio tAbs={t} />
      <Factores tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoSol: React.FC<{subtitulos?: boolean; audio?: boolean}> = ({subtitulos = true, audio = false}) => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all(['300', '500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 60px Poppins`))).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_SOL);
  const total = fr(DURACION_SOL);
  void escena;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {TOMAS_SOL.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_SOL.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_SOL[i + 1];
        return (
          <Clip key={tm.toma} from={desde} dur={dur} fadeIn={i === 0 ? 18 : OV} fadeOut={ultimo ? 40 : OV} entrada={i === 0 ? 'fundido' : ENTRADA[tm.toma]} salida={ultimo ? 'fundido' : ENTRADA[sig.toma]}>
            <TomaViva C={C} d={dur / FPS_SOL} />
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
      {audio && <Audio src={staticFile('sol/mezcla.wav')} />}
      <Sequence from={total - 1} durationInFrames={1} layout="none">
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TomaViva: React.FC<{C: React.FC<PropsToma>; d: number}> = ({C, d}) => {
  const f = useCurrentFrame();
  return <C t={f / FPS_SOL} d={d} />;
};
void momento;
