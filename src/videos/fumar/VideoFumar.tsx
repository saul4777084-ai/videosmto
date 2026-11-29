import React, {useEffect, useState} from 'react';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/600.css';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip} from '../../components/Clip';
import type {Transicion} from '../../camera/esquema';
import {Etiqueta, Etiquetas} from '../cola/hud';
import {Abstinencia, AvisoInicial, Cierre, Consejos, CurvaAnsia, escena, Hito, Mejoras, momento, PanelCO, PanelPulso, PanelRiesgo, Subtitulos, Titulo} from './hud';
import plan from './plan.json';
import tiempos from './tiempos.json';
import {
  C_CO,
  C_NICOTINA,
  C_OXIGENO,
  C_SANO,
  PropsToma,
  TomaAnsia,
  TomaArteria,
  TomaCilios,
  TomaCorazon,
  TomaCorazonSano,
  TomaFinal,
  TomaGlobulo,
  TomaIntro,
  TomaNicotinaSale,
  TomaOxigeno,
  TomaPulmones,
  TomaPulmonSano,
  TomaRespira,
  TomaSangreCO,
} from './tomas';

/**
 * "¿Qué le pasa a tu cuerpo si dejas de fumar hoy?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_fumar.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/fumar/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_FUMAR = 30;
export const DURACION_FUMAR = tiempos.duracion;
const OV = 14; // solape de las transiciones (fotogramas)

type Paso = {toma: string; frase?: string; palabra?: string; adelanto?: number};
type Toma = {escena: string; toma: string; inicio: number; fin: number};
const inicioPaso = (e: {inicio: number}, x: Paso) => (x.frase ? momento(x.frase, x.palabra!) - (x.adelanto ?? 0.3) : e.inicio);
export const TOMAS_FUMAR: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({escena: e.id, toma: x.toma, inicio: inicioPaso(e, x), fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin}));
});
const inicioToma = (id: string) => TOMAS_FUMAR.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) => momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {ultimo: rel('intro', 'Vamos', 'último')},
  corazon: {baja: rel('corazon', '20 minutos', 'bajar')},
  arteria: {estrecha: rel('arteria', 'La nicotina', 'estrecha'), relaja: rel('arteria', 'La nicotina', 'Sin')},
  sangreCO: {normales: rel('sangreCO', '12 horas', 'normales')},
  globulo: {pega: rel('globulo', 'Este gas', 'pega'), quita: rel('globulo', 'Este gas', 'quita')},
  ansia: {ansiedad: rel('ansia', 'Tu cerebro', 'ansiedad'), irrita: rel('ansia', 'Tu cerebro', 'irritabilidad'), ganas: rel('ansia', 'Tu cerebro', 'ganas'), pero: rel('ansia', 'Pero cada', 'Pero')},
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  corazon: (p) => <TomaCorazon {...p} marcas={M.corazon} />,
  arteria: (p) => <TomaArteria {...p} marcas={M.arteria} />,
  sangreCO: (p) => <TomaSangreCO {...p} marcas={M.sangreCO} />,
  globulo: (p) => <TomaGlobulo {...p} marcas={M.globulo} />,
  oxigeno: TomaOxigeno,
  nicotinaSale: TomaNicotinaSale,
  ansia: (p) => <TomaAnsia {...p} marcas={M.ansia} />,
  pulmones: TomaPulmones,
  cilios: TomaCilios,
  respira: TomaRespira,
  corazonSano: TomaCorazonSano,
  pulmonSano: TomaPulmonSano,
  final: TomaFinal,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  corazon: 'desenfoque',
  arteria: 'zoom',
  sangreCO: 'desenfoque',
  globulo: 'zoom',
  oxigeno: 'desenfoque',
  nicotinaSale: 'desenfoque',
  ansia: 'zoom',
  pulmones: 'desenfoque',
  cilios: 'zoom',
  respira: 'desenfoque',
  corazonSano: 'desenfoque',
  pulmonSano: 'desenfoque',
  final: 'desenfoque',
};

/** Etiquetas de lo que se ve en cada toma. */
const ETIQUETAS: Record<string, {titulo?: string; lista: Etiqueta[]}> = {
  corazon: {titulo: 'Corazón', lista: [{texto: 'Recupera su ritmo', color: '#ff8a9a'}]},
  arteria: {titulo: 'Arteria', lista: [{texto: 'Nicotina', color: C_NICOTINA}, {texto: 'Glóbulos rojos', color: '#ff5a5a'}]},
  sangreCO: {titulo: 'Torrente sanguíneo', lista: [{texto: 'Monóxido de carbono', color: C_CO}, {texto: 'Oxígeno', color: C_OXIGENO}]},
  globulo: {titulo: 'Glóbulo rojo', lista: [{texto: 'CO: ocupa el sitio', color: C_CO}, {texto: 'Oxígeno: sin hueco', color: C_OXIGENO}]},
  oxigeno: {titulo: 'Oxígeno', lista: [{texto: 'Llega a todo el cuerpo', color: C_OXIGENO}]},
  nicotinaSale: {titulo: 'Nicotina', lista: [{texto: 'Sale del cuerpo', color: C_NICOTINA}]},
  pulmones: {titulo: 'Pulmones', lista: [{texto: 'Se limpian poco a poco', color: C_SANO}]},
  cilios: {titulo: 'Cilios', lista: [{texto: 'Vuelven a barrer', color: '#ffd8e0'}, {texto: 'Suciedad y moco', color: '#a8865a'}]},
  corazonSano: {titulo: 'Corazón', lista: [{texto: 'Menos riesgo', color: C_SANO}]},
  pulmonSano: {titulo: 'Pulmones', lista: [{texto: 'Menos riesgo de cáncer', color: C_OXIGENO}]},
};

const Superposicion: React.FC<{tm: Toma}> = ({tm}) => {
  const f = useCurrentFrame();
  const t = f / FPS_FUMAR;
  const dur = tm.fin - tm.inicio;
  const et = ETIQUETAS[tm.toma];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {et && <Etiquetas lista={et.lista} titulo={et.titulo} t={t} dur={dur} />}
      {tm.toma === 'corazon' && <PanelPulso t={t} dur={dur} a={M.corazon.baja} />}
    </AbsoluteFill>
  );
};

const CapaEscena: React.FC<{id: string; dur: number}> = ({id, dur}) => {
  const f = useCurrentFrame();
  const t = f / FPS_FUMAR;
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
      <PanelCO tAbs={t} />
      <CurvaAnsia tAbs={t} />
      <Abstinencia tAbs={t} />
      <Mejoras tAbs={t} />
      <PanelRiesgo tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoFumar: React.FC<{subtitulos?: boolean; audio?: boolean}> = ({subtitulos = true, audio = false}) => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all(['300', '500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 60px Poppins`))).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_FUMAR);
  const total = fr(DURACION_FUMAR);
  void escena;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {TOMAS_FUMAR.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_FUMAR.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_FUMAR[i + 1];
        return (
          <Clip key={tm.toma} from={desde} dur={dur} fadeIn={i === 0 ? 18 : OV} fadeOut={ultimo ? 40 : OV} entrada={i === 0 ? 'fundido' : ENTRADA[tm.toma]} salida={ultimo ? 'fundido' : ENTRADA[sig.toma]}>
            <TomaViva C={C} d={dur / FPS_FUMAR} />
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
      {audio && <Audio src={staticFile('fumar/mezcla.wav')} />}
      <Sequence from={total - 1} durationInFrames={1} layout="none">
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TomaViva: React.FC<{C: React.FC<PropsToma>; d: number}> = ({C, d}) => {
  const f = useCurrentFrame();
  return <C t={f / FPS_FUMAR} d={d} />;
};
