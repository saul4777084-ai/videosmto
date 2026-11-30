import React, {useEffect, useState} from 'react';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/600.css';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip} from '../../components/Clip';
import type {Transicion} from '../../camera/esquema';
import {Etiqueta, Etiquetas} from '../cola/hud';
import {Abstinencia, AvisoInicial, AvisoMedico, Cierre, Consejos, escena, Hipnograma, Hito, momento, PanelAgua, PanelCalorias, PanelHigado, PanelMes, PanelPrioridad, Subtitulos, Titulo} from './hud';
import plan from './plan.json';
import tiempos from './tiempos.json';
import {
  C_ADH,
  C_AGUA,
  C_ALCOHOL,
  C_SANO,
  PropsToma,
  TomaAviso,
  TomaCerebro,
  TomaCerveza,
  TomaCuerpoMes,
  TomaDespierta,
  TomaDormir,
  TomaEstomago,
  TomaEtanol,
  TomaFinal,
  TomaHigado,
  TomaHigadoSano,
  TomaIntro,
  TomaNeuronas,
  TomaPiel,
  TomaRinones,
  TomaSuenoRoto,
} from './tomas';

/**
 * "¿Qué le pasa a tu cuerpo si dejas el alcohol durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_alcohol.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/alcohol/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_ALCOHOL = 30;
export const DURACION_ALCOHOL = tiempos.duracion;
const OV = 14; // solape de las transiciones (fotogramas)

type Paso = {toma: string; frase?: string; palabra?: string; adelanto?: number};
type Toma = {escena: string; toma: string; inicio: number; fin: number};
const inicioPaso = (e: {inicio: number}, x: Paso) => (x.frase ? momento(x.frase, x.palabra!) - (x.adelanto ?? 0.3) : e.inicio);
export const TOMAS_ALCOHOL: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({escena: e.id, toma: x.toma, inicio: inicioPaso(e, x), fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin}));
});
const inicioToma = (id: string) => TOMAS_ALCOHOL.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) => momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {ultima: rel('intro', 'Vamos', 'última')},
  higado: {descansa: rel('higado', '24 horas', 'descansa')},
  etanol: {alcohol: rel('etanol', 'Mientras hay', 'alcohol'), antes: rel('etanol', 'Mientras hay', 'antes'), toxico: rel('etanol', 'Mientras hay', 'tóxico')},
  rinones: {agua: rel('rinones', 'Y tus riñones', 'agua'), hormona: rel('rinones', 'Y tus riñones', 'hormona')},
  cerebro: {cambio: rel('cerebro', '3 días', 'cambio')},
  neuronas: {frena: rel('neuronas', 'El alcohol frena', 'frena'), ahora: rel('neuronas', 'El alcohol frena', 'ahora')},
  suenoRoto: {rompe: rel('suenoRoto', 'El alcohol te', 'rompe')},
  estomago: {calma: rel('estomago', '2 semanas', 'calma')},
  cerveza: {kcal: rel('cerveza', 'Y dejas', '150')},
  higadoSano: {bajar: rel('higadoSano', '1 mes', 'bajar')},
  cuerpoMes: {tension: rel('cuerpoMes', 'En estudios', 'tensión'), insulina: rel('cuerpoMes', 'En estudios', 'insulina')},
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  higado: (p) => <TomaHigado {...p} marcas={M.higado} />,
  etanol: (p) => <TomaEtanol {...p} marcas={M.etanol} />,
  rinones: (p) => <TomaRinones {...p} marcas={M.rinones} />,
  cerebro: (p) => <TomaCerebro {...p} marcas={M.cerebro} />,
  neuronas: (p) => <TomaNeuronas {...p} marcas={M.neuronas} />,
  aviso: TomaAviso,
  dormir: TomaDormir,
  suenoRoto: (p) => <TomaSuenoRoto {...p} marcas={M.suenoRoto} />,
  despierta: TomaDespierta,
  estomago: (p) => <TomaEstomago {...p} marcas={M.estomago} />,
  cerveza: (p) => <TomaCerveza {...p} marcas={M.cerveza} />,
  higadoSano: (p) => <TomaHigadoSano {...p} marcas={M.higadoSano} />,
  cuerpoMes: (p) => <TomaCuerpoMes {...p} marcas={M.cuerpoMes} />,
  piel: TomaPiel,
  final: TomaFinal,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  higado: 'desenfoque',
  etanol: 'zoom',
  rinones: 'desenfoque',
  cerebro: 'desenfoque',
  neuronas: 'zoom',
  aviso: 'desenfoque',
  dormir: 'desenfoque',
  suenoRoto: 'zoom',
  despierta: 'desenfoque',
  estomago: 'desenfoque',
  cerveza: 'zoom',
  higadoSano: 'desenfoque',
  cuerpoMes: 'desenfoque',
  piel: 'desenfoque',
  final: 'desenfoque',
};

/** Etiquetas de lo que se ve en cada toma. */
const ETIQUETAS: Record<string, {titulo?: string; lista: Etiqueta[]}> = {
  higado: {titulo: 'Hígado', lista: [{texto: 'Alcohol', color: C_ALCOHOL}, {texto: 'Descansa', color: C_SANO}]},
  etanol: {titulo: 'Hígado', lista: [{texto: 'Alcohol (etanol)', color: C_ALCOHOL}, {texto: 'Grasas y azúcar', color: '#d8c890'}]},
  rinones: {titulo: 'Riñones', lista: [{texto: 'Agua', color: C_AGUA}, {texto: 'Hormona antidiurética', color: C_ADH}]},
  cerebro: {titulo: 'Cerebro', lista: [{texto: 'Nota el cambio', color: '#ff9aba'}]},
  neuronas: {titulo: 'Neuronas', lista: [{texto: 'Alcohol: las frena', color: C_ALCOHOL}, {texto: 'Sin él: hiperactivas', color: '#ff9a6a'}]},
  dormir: {titulo: 'Sueño', lista: [{texto: 'Ondas lentas', color: '#8a9aff'}]},
  suenoRoto: {titulo: 'Sueño con alcohol', lista: [{texto: 'Se entrecorta', color: C_ALCOHOL}]},
  despierta: {titulo: 'Cerebro', lista: [{texto: 'Mente más clara', color: '#fff0c0'}]},
  estomago: {titulo: 'Estómago', lista: [{texto: 'Menos irritación', color: C_SANO}]},
  higadoSano: {titulo: 'Hígado', lista: [{texto: 'Menos grasa', color: '#ffd060'}, {texto: 'Se recupera', color: C_SANO}]},
};

const Superposicion: React.FC<{tm: Toma}> = ({tm}) => {
  const f = useCurrentFrame();
  const t = f / FPS_ALCOHOL;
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
  const t = f / FPS_ALCOHOL;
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
      <PanelHigado tAbs={t} />
      <PanelPrioridad tAbs={t} />
      <PanelAgua tAbs={t} />
      <Abstinencia tAbs={t} />
      <AvisoMedico tAbs={t} />
      <Hipnograma tAbs={t} />
      <PanelCalorias tAbs={t} />
      <PanelMes tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoAlcohol: React.FC<{subtitulos?: boolean; audio?: boolean}> = ({subtitulos = true, audio = false}) => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all(['300', '500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 60px Poppins`))).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_ALCOHOL);
  const total = fr(DURACION_ALCOHOL);
  void escena;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {TOMAS_ALCOHOL.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_ALCOHOL.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_ALCOHOL[i + 1];
        return (
          <Clip key={tm.toma} from={desde} dur={dur} fadeIn={i === 0 ? 18 : OV} fadeOut={ultimo ? 40 : OV} entrada={i === 0 ? 'fundido' : ENTRADA[tm.toma]} salida={ultimo ? 'fundido' : ENTRADA[sig.toma]}>
            <TomaViva C={C} d={dur / FPS_ALCOHOL} />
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
      {audio && <Audio src={staticFile('alcohol/mezcla.wav')} />}
      <Sequence from={total - 1} durationInFrames={1} layout="none">
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TomaViva: React.FC<{C: React.FC<PropsToma>; d: number}> = ({C, d}) => {
  const f = useCurrentFrame();
  return <C t={f / FPS_ALCOHOL} d={d} />;
};
