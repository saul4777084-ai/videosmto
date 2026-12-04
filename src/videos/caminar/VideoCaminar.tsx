import React, {useEffect, useState} from 'react';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/600.css';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip} from '../../components/Clip';
import type {Transicion} from '../../camera/esquema';
import {Etiqueta, Etiquetas} from '../cola/hud';
import {Animo, AvisoInicial, Cierre, Consejos, escena, Hito, momento, PanelCombustible, PanelEscaleras, PanelGlucosa, PanelInsulina, PanelMes, PanelMitocondrias, PanelPulso, Subtitulos, Sueno, Titulo} from './hud';
import plan from './plan.json';
import tiempos from './tiempos.json';
import {C_ANIMO, C_GLUCOSA, C_GRASA, C_HUESO, C_OXIGENO, C_PASO, C_SANGRE} from './objetos';
import {
  PropsToma,
  TomaAnimo,
  TomaArteria,
  TomaCerebro,
  TomaCorazon,
  TomaCuerpoMes,
  TomaEscaleras,
  TomaFibras,
  TomaFinal,
  TomaGrasa,
  TomaHuesos,
  TomaIntro,
  TomaMitocondrias,
  TomaPiernas,
} from './tomas';
import {TomaDormir} from '../alcohol/tomas';
import {TomaInsulina} from '../cola/tomas';

/**
 * "¿Qué le pasa a tu cuerpo si caminas 30 minutos al día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_caminar.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/caminar/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_CAMINAR = 30;
export const DURACION_CAMINAR = tiempos.duracion;
const OV = 14; // solape de las transiciones (fotogramas)

type Paso = {toma: string; frase?: string; palabra?: string; adelanto?: number};
type Toma = {escena: string; toma: string; inicio: number; fin: number};
const inicioPaso = (e: {inicio: number}, x: Paso) => (x.frase ? momento(x.frase, x.palabra!) - (x.adelanto ?? 0.3) : e.inicio);
export const TOMAS_CAMINAR: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({escena: e.id, toma: x.toma, inicio: inicioPaso(e, x), fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin}));
});
const inicioToma = (id: string) => TOMAS_CAMINAR.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) => momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {paso: rel('intro', 'Vamos', 'paso')},
  corazon: {rapido: rel('corazon', '10 minutos', 'rápido'), sangre: rel('corazon', '10 minutos', 'sangre')},
  piernas: {piernas: rel('piernas', 'Los músculos', 'piernas'), azucar: rel('piernas', 'Los músculos', 'azúcar')},
  fibras: {glucosa: rel('fibras', 'Por eso caminar', 'glucosa')},
  cerebro: {sangre: rel('cerebro', '30 minutos', 'sangre'), oxigeno: rel('cerebro', '30 minutos', 'oxígeno')},
  animo: {animo: rel('animo', 'Se liberan', 'ánimo'), estres: rel('animo', 'Se liberan', 'estrés')},
  grasa: {grasa: rel('grasa', 'Y tu cuerpo usa', 'grasa')},
  mitocondrias: {fabricar: rel('mitocondrias', '2 semanas', 'fabricar')},
  escaleras: {cansas: rel('escaleras', 'Por eso, al', 'cansas')},
  arteria: {flexibles: rel('arteria', '1 mes', 'flexibles'), tension: rel('arteria', '1 mes', 'tensión')},
  huesos: {estimula: rel('huesos', 'Cada paso', 'estimula')},
  cuerpoMes: {infartos: rel('cuerpoMes', 'Y a largo', 'infartos'), diabetes: rel('cuerpoMes', 'Y a largo', 'diabetes')},
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  corazon: (p) => <TomaCorazon {...p} marcas={M.corazon} />,
  piernas: (p) => <TomaPiernas {...p} marcas={M.piernas} />,
  fibras: (p) => <TomaFibras {...p} marcas={M.fibras} />,
  cerebro: (p) => <TomaCerebro {...p} marcas={M.cerebro} />,
  animo: (p) => <TomaAnimo {...p} marcas={M.animo} />,
  grasa: (p) => <TomaGrasa {...p} marcas={M.grasa} />,
  dormir: TomaDormir,
  insulina: TomaInsulina,
  mitocondrias: (p) => <TomaMitocondrias {...p} marcas={M.mitocondrias} />,
  escaleras: (p) => <TomaEscaleras {...p} marcas={M.escaleras} />,
  arteria: (p) => <TomaArteria {...p} marcas={M.arteria} />,
  huesos: (p) => <TomaHuesos {...p} marcas={M.huesos} />,
  cuerpoMes: (p) => <TomaCuerpoMes {...p} marcas={M.cuerpoMes} />,
  final: TomaFinal,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  corazon: 'desenfoque',
  piernas: 'desenfoque',
  fibras: 'zoom',
  cerebro: 'desenfoque',
  animo: 'zoom',
  grasa: 'zoom',
  dormir: 'desenfoque',
  insulina: 'zoom',
  mitocondrias: 'zoom',
  escaleras: 'desenfoque',
  arteria: 'desenfoque',
  huesos: 'desenfoque',
  cuerpoMes: 'desenfoque',
  final: 'desenfoque',
};

/** Etiquetas de lo que se ve en cada toma. */
const ETIQUETAS: Record<string, {titulo?: string; lista: Etiqueta[]}> = {
  corazon: {titulo: 'Corazón', lista: [{texto: 'Late más rápido', color: C_SANGRE}]},
  piernas: {titulo: 'Piernas', lista: [{texto: 'Músculos activos', color: '#ff7a4a'}, {texto: 'Azúcar (glucosa)', color: C_GLUCOSA}]},
  fibras: {titulo: 'Fibras musculares', lista: [{texto: 'Glucosa que entra', color: C_GLUCOSA}]},
  cerebro: {titulo: 'Cerebro', lista: [{texto: 'Sangre', color: C_SANGRE}, {texto: 'Oxígeno', color: C_OXIGENO}]},
  grasa: {titulo: 'Combustible', lista: [{texto: 'Ácidos grasos', color: C_GRASA}, {texto: 'Mitocondrias', color: '#ff9a5a'}]},
  insulina: {titulo: 'Célula muscular', lista: [{texto: 'Insulina', color: '#7dffa8'}, {texto: 'Glucosa', color: C_GLUCOSA}]},
  escaleras: {titulo: 'Escaleras', lista: [{texto: 'Menos cansancio', color: C_PASO}]},
  arteria: {titulo: 'Arteria', lista: [{texto: 'Más flexible', color: C_PASO}]},
  huesos: {titulo: 'Huesos', lista: [{texto: 'Cada paso los estimula', color: C_HUESO}]},
};
void C_ANIMO;

const Superposicion: React.FC<{tm: Toma}> = ({tm}) => {
  const f = useCurrentFrame();
  const t = f / FPS_CAMINAR;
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
  const t = f / FPS_CAMINAR;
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
      <PanelGlucosa tAbs={t} />
      <Animo tAbs={t} />
      <PanelCombustible tAbs={t} />
      <Sueno tAbs={t} />
      <PanelInsulina tAbs={t} />
      <PanelMitocondrias tAbs={t} />
      <PanelEscaleras tAbs={t} />
      <PanelMes tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoCaminar: React.FC<{subtitulos?: boolean; audio?: boolean}> = ({subtitulos = true, audio = false}) => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all(['300', '500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 60px Poppins`))).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_CAMINAR);
  const total = fr(DURACION_CAMINAR);
  void escena;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {TOMAS_CAMINAR.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_CAMINAR.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_CAMINAR[i + 1];
        return (
          <Clip key={tm.toma} from={desde} dur={dur} fadeIn={i === 0 ? 18 : OV} fadeOut={ultimo ? 40 : OV} entrada={i === 0 ? 'fundido' : ENTRADA[tm.toma]} salida={ultimo ? 'fundido' : ENTRADA[sig.toma]}>
            <TomaViva C={C} d={dur / FPS_CAMINAR} />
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
      {audio && <Audio src={staticFile('caminar/mezcla.wav')} />}
      <Sequence from={total - 1} durationInFrames={1} layout="none">
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TomaViva: React.FC<{C: React.FC<PropsToma>; d: number}> = ({C, d}) => {
  const f = useCurrentFrame();
  return <C t={f / FPS_CAMINAR} d={d} />;
};
