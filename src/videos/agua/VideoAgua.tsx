import React, {useEffect, useState} from 'react';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/600.css';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip} from '../../components/Clip';
import type {Transicion} from '../../camera/esquema';
import {Etiqueta, Etiquetas} from '../cola/hud';
import {AvisoInicial, Cierre, Consejos, escena, Hito, Intestino, Mente, momento, PanelCartilago, PanelCerebro, PanelMes, PanelOrina, PanelPulso, PanelRinones, Subtitulos, Temperatura, Titulo} from './hud';
import plan from './plan.json';
import tiempos from './tiempos.json';
import {C_AGUA, C_DESECHO, C_HUESO, C_PIEDRA, C_SANGRE} from './objetos';
import {
  PropsToma,
  TomaCerebro,
  TomaEstomago,
  TomaFinal,
  TomaIntestino,
  TomaIntro,
  TomaNeuronas,
  TomaOrina,
  TomaPiedras,
  TomaRefresco,
  TomaRinones,
  TomaRodilla,
  TomaSangre,
  TomaSudor,
  TomaTrago,
} from './tomas';

/**
 * "¿Qué le pasa a tu cuerpo si bebes suficiente agua cada día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_agua.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/agua/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_AGUA = 30;
export const DURACION_AGUA = tiempos.duracion;
const OV = 14; // solape de las transiciones (fotogramas)

type Paso = {toma: string; frase?: string; palabra?: string; adelanto?: number};
type Toma = {escena: string; toma: string; inicio: number; fin: number};
const inicioPaso = (e: {inicio: number}, x: Paso) => (x.frase ? momento(x.frase, x.palabra!) - (x.adelanto ?? 0.3) : e.inicio);
export const TOMAS_AGUA: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({escena: e.id, toma: x.toma, inicio: inicioPaso(e, x), fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin}));
});
const inicioToma = (id: string) => TOMAS_AGUA.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) => momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {sorbo: rel('intro', 'Vamos', 'sorbo')},
  trago: {estomago: rel('trago', '5 minutos', 'estómago'), sangre: rel('trago', '5 minutos', 'sangre')},
  sangre: {volumen: rel('sangre', 'Tu sangre', 'volumen'), corazon: rel('sangre', 'Tu sangre', 'corazón')},
  cerebro: {agua: rel('cerebro', '1 hora', 'agua'), rehidrata: rel('cerebro', '1 hora', 'rehidrata')},
  neuronas: {concentracion: rel('neuronas', 'Si estabas', 'concentración'), animo: rel('neuronas', 'Si estabas', 'ánimo'), dolor: rel('neuronas', 'Si estabas', 'dolor')},
  rinones: {filtran: rel('rinones', 'Y tus riñones', 'filtran'), desechos: rel('rinones', 'Y tus riñones', 'desechos')},
  orina: {clara: rel('orina', '1 día', 'clara')},
  sudor: {calor: rel('sudor', 'Y tu cuerpo controla', 'calor'), sudas: rel('sudor', 'Y tu cuerpo controla', 'sudas'), refrescas: rel('sudor', 'Y tu cuerpo controla', 'refrescas')},
  intestino: {blandas: rel('intestino', '1 semana', 'blandas'), regularidad: rel('intestino', '1 semana', 'regularidad')},
  rodilla: {cartilago: rel('rodilla', 'Tus articulaciones', 'cartílago'), agua: rel('rodilla', 'Tus articulaciones', 'agua')},
  piedras: {diluida: rel('piedras', '1 mes', 'diluida'), piedras: rel('piedras', '1 mes', 'piedras')},
  estomago: {vaso: rel('estomago', 'Beber un vaso', 'vaso'), lleno: rel('estomago', 'Beber un vaso', 'lleno')},
  refresco: {refrescos: rel('refresco', 'Y si cambias', 'refrescos'), agua: rel('refresco', 'Y si cambias', 'agua'), calorias: rel('refresco', 'Y si cambias', 'calorías')},
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  trago: (p) => <TomaTrago {...p} marcas={M.trago} />,
  sangre: (p) => <TomaSangre {...p} marcas={M.sangre} />,
  cerebro: (p) => <TomaCerebro {...p} marcas={M.cerebro} />,
  neuronas: (p) => <TomaNeuronas {...p} marcas={M.neuronas} />,
  rinones: (p) => <TomaRinones {...p} marcas={M.rinones} />,
  orina: (p) => <TomaOrina {...p} marcas={M.orina} />,
  sudor: (p) => <TomaSudor {...p} marcas={M.sudor} />,
  intestino: (p) => <TomaIntestino {...p} marcas={M.intestino} />,
  rodilla: (p) => <TomaRodilla {...p} marcas={M.rodilla} />,
  piedras: (p) => <TomaPiedras {...p} marcas={M.piedras} />,
  estomago: (p) => <TomaEstomago {...p} marcas={M.estomago} />,
  refresco: (p) => <TomaRefresco {...p} marcas={M.refresco} />,
  final: TomaFinal,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  trago: 'desenfoque',
  sangre: 'zoom',
  cerebro: 'desenfoque',
  neuronas: 'zoom',
  rinones: 'desenfoque',
  orina: 'desenfoque',
  sudor: 'desenfoque',
  intestino: 'desenfoque',
  rodilla: 'zoom',
  piedras: 'desenfoque',
  estomago: 'desenfoque',
  refresco: 'zoom',
  final: 'desenfoque',
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, {titulo?: string; lista: Etiqueta[]}> = {
  trago: {titulo: 'Esófago y estómago', lista: [{texto: 'Agua', color: C_AGUA}]},
  sangre: {titulo: 'Vaso sanguíneo', lista: [{texto: 'Glóbulos rojos', color: C_SANGRE}, {texto: 'Agua', color: C_AGUA}]},
  cerebro: {titulo: 'Cerebro', lista: [{texto: 'Agua', color: C_AGUA}]},
  rinones: {titulo: 'Riñones', lista: [{texto: 'Sangre', color: C_SANGRE}, {texto: 'Agua', color: C_AGUA}, {texto: 'Desechos', color: C_DESECHO}]},
  orina: {titulo: 'Orina', lista: [{texto: 'Más clara', color: '#f4ec9a'}]},
  rodilla: {titulo: 'Rodilla', lista: [{texto: 'Hueso', color: C_HUESO}, {texto: 'Cartílago', color: C_AGUA}]},
  piedras: {titulo: 'Riñones', lista: [{texto: 'Cristales', color: C_PIEDRA}, {texto: 'Agua', color: C_AGUA}]},
  estomago: {titulo: 'Estómago', lista: [{texto: 'Agua', color: C_AGUA}, {texto: 'Señal de saciedad', color: '#7dffb0'}]},
  refresco: {titulo: 'Refresco o agua', lista: [{texto: 'Azúcar', color: '#ffffff'}, {texto: 'Agua', color: C_AGUA}]},
};

const Superposicion: React.FC<{tm: Toma}> = ({tm}) => {
  const f = useCurrentFrame();
  const t = f / FPS_AGUA;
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
  const t = f / FPS_AGUA;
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
      <PanelPulso tAbs={t} />
      <PanelCerebro tAbs={t} />
      <Mente tAbs={t} />
      <PanelRinones tAbs={t} />
      <PanelOrina tAbs={t} />
      <Temperatura tAbs={t} />
      <Intestino tAbs={t} />
      <PanelCartilago tAbs={t} />
      <PanelMes tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoAgua: React.FC<{subtitulos?: boolean; audio?: boolean}> = ({subtitulos = true, audio = false}) => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all(['300', '500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 60px Poppins`))).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_AGUA);
  const total = fr(DURACION_AGUA);
  void escena;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {TOMAS_AGUA.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_AGUA.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_AGUA[i + 1];
        return (
          <Clip key={tm.toma} from={desde} dur={dur} fadeIn={i === 0 ? 18 : OV} fadeOut={ultimo ? 40 : OV} entrada={i === 0 ? 'fundido' : ENTRADA[tm.toma]} salida={ultimo ? 'fundido' : ENTRADA[sig.toma]}>
            <TomaViva C={C} d={dur / FPS_AGUA} />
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
      {audio && <Audio src={staticFile('agua/mezcla.wav')} />}
      <Sequence from={total - 1} durationInFrames={1} layout="none">
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TomaViva: React.FC<{C: React.FC<PropsToma>; d: number}> = ({C, d}) => {
  const f = useCurrentFrame();
  return <C t={f / FPS_AGUA} d={d} />;
};
