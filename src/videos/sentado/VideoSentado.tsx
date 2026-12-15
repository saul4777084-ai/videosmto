import React, {useEffect, useState} from 'react';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/600.css';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip} from '../../components/Clip';
import type {Transicion} from '../../camera/esquema';
import {Etiqueta, Etiquetas} from '../cola/hud';
import {AvisoInicial, Cierre, Consejos, escena, Hito, momento, PanelArteria, PanelAzucar, PanelBuena, PanelCirculacion, PanelCuello, PanelEnergia, PanelOlsen, Piernas, Riesgo, Rigidez, Subtitulos, Titulo} from './hud';
import plan from './plan.json';
import tiempos from './tiempos.json';
import {C_CARGA, C_GLUCOSA, C_GRASA, C_LENTO, C_MUEVE} from './objetos';
import {PropsToma, TomaArteria, TomaBuena, TomaCirculacion, TomaCuello, TomaEnergia, TomaFinal, TomaGlucosa, TomaGrasa, TomaInsulina, TomaIntro, TomaPaseo, TomaPiernas, TomaRiesgo, TomaRigidez} from './tomas';

/**
 * "¿Qué le pasa a tu cuerpo si pasas 10 horas sentado al día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_sentado.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/sentado/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_SENTADO = 30;
export const DURACION_SENTADO = tiempos.duracion;
const OV = 14; // solape de las transiciones (fotogramas)

type Paso = {toma: string; frase?: string; palabra?: string; adelanto?: number};
type Toma = {escena: string; toma: string; inicio: number; fin: number};
const inicioPaso = (e: {inicio: number}, x: Paso) => (x.frase ? momento(x.frase, x.palabra!) - (x.adelanto ?? 0.3) : e.inicio);
export const TOMAS_SENTADO: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({escena: e.id, toma: x.toma, inicio: inicioPaso(e, x), fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin}));
});
const inicioToma = (id: string) => TOMAS_SENTADO.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) => momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {sentado: rel('intro', '¿Qué le pasa', 'sentado'), dentro: rel('intro', 'Vamos', 'dentro')},
  piernas: {musculos: rel('piernas', '1 hora', 'músculos'), grandes: rel('piernas', '1 hora', 'grandes'), mueven: rel('piernas', '1 hora', 'mueven')},
  energia: {energia: rel('energia', 'Y tu cuerpo gasta', 'energía'), tumbado: rel('energia', 'Y tu cuerpo gasta', 'tumbado')},
  circulacion: {sangre: rel('circulacion', '3 horas', 'sangre'), despacio: rel('circulacion', '3 horas', 'despacio'), pantorrillas: rel('circulacion', '3 horas', 'pantorrillas')},
  arteria: {muslo: rel('arteria', 'Un estudio lo midió', 'muslo'), peor: rel('arteria', 'Un estudio lo midió', 'peor')},
  paseo: {paseo: rel('paseo', 'Pero con', 'paseo'), hora: rel('paseo', 'Pero con', 'hora')},
  cuello: {abajo: rel('cuello', 'Y si miras', 'abajo'), cuello: rel('cuello', 'Y si miras', 'cuello'), carga: rel('cuello', 'Y si miras', 'carga')},
  insulina: {caminar: rel('insulina', '2 semanas', 'caminar'), insulina: rel('insulina', '2 semanas', 'insulina')},
  grasa: {grasa: rel('grasa', 'Y acumularon', 'grasa'), abdomen: rel('grasa', 'Y acumularon', 'abdomen')},
  rigidez: {caderas: rel('rigidez', '1 mes', 'caderas'), rigidas: rel('rigidez', '1 mes', 'rígidas'), espalda: rel('rigidez', '1 mes', 'espalda')},
  riesgo: {diabetes: rel('riesgo', 'Con los años', 'diabetes'), corazon: rel('riesgo', 'Con los años', 'corazón')},
  buena: {buena: rel('buena', 'La buena noticia', 'buena'), caminar: rel('buena', 'La buena noticia', 'caminar')},
  final: {levantate: rel('final', 'Levántate', 'Levántate'), estira: rel('final', 'Levántate', 'estira')},
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  piernas: (p) => <TomaPiernas {...p} marcas={M.piernas} />,
  energia: (p) => <TomaEnergia {...p} marcas={M.energia} />,
  circulacion: (p) => <TomaCirculacion {...p} marcas={M.circulacion} />,
  arteria: (p) => <TomaArteria {...p} marcas={M.arteria} />,
  paseo: (p) => <TomaPaseo {...p} marcas={M.paseo} />,
  glucosa: TomaGlucosa,
  cuello: (p) => <TomaCuello {...p} marcas={M.cuello} />,
  insulina: (p) => <TomaInsulina {...p} marcas={M.insulina} />,
  grasa: (p) => <TomaGrasa {...p} marcas={M.grasa} />,
  rigidez: (p) => <TomaRigidez {...p} marcas={M.rigidez} />,
  riesgo: (p) => <TomaRiesgo {...p} marcas={M.riesgo} />,
  buena: (p) => <TomaBuena {...p} marcas={M.buena} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  piernas: 'zoom',
  energia: 'desenfoque',
  circulacion: 'desenfoque',
  arteria: 'zoom',
  paseo: 'desenfoque',
  glucosa: 'zoom',
  cuello: 'desenfoque',
  insulina: 'zoom',
  grasa: 'desenfoque',
  rigidez: 'desenfoque',
  riesgo: 'zoom',
  buena: 'desenfoque',
  final: 'desenfoque',
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, {titulo?: string; lista: Etiqueta[]}> = {
  energia: {titulo: 'Energía', lista: [{texto: 'Chispas: energía gastada', color: '#ffb04a'}]},
  circulacion: {titulo: 'Piernas', lista: [{texto: 'Sangre lenta', color: C_LENTO}]},
  arteria: {titulo: 'Arteria del muslo', lista: [{texto: 'Pared que se dilata', color: '#ff8a7a'}]},
  paseo: {titulo: 'Caminar', lista: [{texto: 'Sangre más rápida', color: C_MUEVE}]},
  glucosa: {titulo: 'Vaso sanguíneo', lista: [{texto: 'Glucosa', color: C_GLUCOSA}]},
  cuello: {titulo: 'Columna', lista: [{texto: 'Cuello', color: C_CARGA}]},
  insulina: {titulo: 'Fibras musculares', lista: [{texto: 'Insulina', color: '#c08aff'}, {texto: 'Puertas de la glucosa', color: '#5affd8'}]},
  grasa: {titulo: 'Abdomen', lista: [{texto: 'Grasa visceral', color: C_GRASA}]},
};

const Superposicion: React.FC<{tm: Toma}> = ({tm}) => {
  const f = useCurrentFrame();
  const t = f / FPS_SENTADO;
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
  const t = f / FPS_SENTADO;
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
      <Piernas tAbs={t} />
      <PanelEnergia tAbs={t} />
      <PanelCirculacion tAbs={t} />
      <PanelArteria tAbs={t} />
      <PanelAzucar tAbs={t} />
      <PanelCuello tAbs={t} />
      <PanelOlsen tAbs={t} />
      <Rigidez tAbs={t} />
      <Riesgo tAbs={t} />
      <PanelBuena tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoSentado: React.FC<{subtitulos?: boolean; audio?: boolean}> = ({subtitulos = true, audio = false}) => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all(['300', '500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 60px Poppins`))).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_SENTADO);
  const total = fr(DURACION_SENTADO);
  void escena;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {TOMAS_SENTADO.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_SENTADO.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_SENTADO[i + 1];
        return (
          <Clip key={tm.toma} from={desde} dur={dur} fadeIn={i === 0 ? 18 : OV} fadeOut={ultimo ? 40 : OV} entrada={i === 0 ? 'fundido' : ENTRADA[tm.toma]} salida={ultimo ? 'fundido' : ENTRADA[sig.toma]}>
            <TomaViva C={C} d={dur / FPS_SENTADO} />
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
      {audio && <Audio src={staticFile('sentado/mezcla.wav')} />}
      <Sequence from={total - 1} durationInFrames={1} layout="none">
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TomaViva: React.FC<{C: React.FC<PropsToma>; d: number}> = ({C, d}) => {
  const f = useCurrentFrame();
  return <C t={f / FPS_SENTADO} d={d} />;
};
void momento;
