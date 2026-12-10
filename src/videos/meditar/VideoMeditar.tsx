import React, {useEffect, useState} from 'react';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/600.css';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip} from '../../components/Clip';
import type {Transicion} from '../../camera/esquema';
import {Etiqueta, Etiquetas} from '../cola/hud';
import {Alarma, AvisoInicial, Cierre, Claridad, Consejos, Entrena, escena, Estres, Hito, momento, PanelEstudio, PanelHabito, PanelModo, PanelPulso, PanelRespira, Pensamientos, Sueno, Subtitulos, Titulo} from './hud';
import plan from './plan.json';
import tiempos from './tiempos.json';
import {C_ALERTA, C_CALMA, C_MENTE, C_VAGO} from './objetos';
import {PropsToma, TomaAlarma, TomaClaridad, TomaDescanso, TomaEstres, TomaEstudio, TomaFinal, TomaHabito, TomaIntro, TomaMusculo, TomaNoche, TomaPensamientos, TomaRespira, TomaVago} from './tomas';

/**
 * "¿Qué le pasa a tu cuerpo si meditas 10 minutos al día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_meditar.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/meditar/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_MEDITAR = 30;
export const DURACION_MEDITAR = tiempos.duracion;
const OV = 14; // solape de las transiciones (fotogramas)

type Paso = {toma: string; frase?: string; palabra?: string; adelanto?: number};
type Toma = {escena: string; toma: string; inicio: number; fin: number};
const inicioPaso = (e: {inicio: number}, x: Paso) => (x.frase ? momento(x.frase, x.palabra!) - (x.adelanto ?? 0.3) : e.inicio);
export const TOMAS_MEDITAR: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({escena: e.id, toma: x.toma, inicio: inicioPaso(e, x), fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin}));
});
const inicioToma = (id: string) => TOMAS_MEDITAR.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) => momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {meditas: rel('intro', '¿Qué le pasa', 'meditas'), dentro: rel('intro', 'Vamos', 'dentro')},
  respira: {despacio: rel('respira', '1 minuto', 'despacio'), lenta: rel('respira', '1 minuto', 'lenta'), profunda: rel('respira', '1 minuto', 'profunda')},
  vago: {vago: rel('vago', 'El nervio vago', 'vago'), corazon: rel('vago', 'El nervio vago', 'corazón'), bajar: rel('vago', 'El nervio vago', 'bajar')},
  descanso: {alerta: rel('descanso', '10 minutos', 'alerta'), descanso: rel('descanso', '10 minutos', 'descanso')},
  alarma: {alarma: rel('alarma', 'Tu sistema de alarma', 'alarma'), calma: rel('alarma', 'Tu sistema de alarma', 'calma'), musculos: rel('alarma', 'Tu sistema de alarma', 'músculos')},
  claridad: {clara: rel('claridad', '1 día', 'clara'), tranquilas: rel('claridad', '1 día', 'tranquilas')},
  pensamientos: {siguen: rel('pensamientos', 'Tus pensamientos', 'siguen'), arrastran: rel('pensamientos', 'Tus pensamientos', 'arrastran')},
  noche: {dormir: rel('noche', '1 semana', 'dormir'), vueltas: rel('noche', '1 semana', 'vueltas'), noche: rel('noche', '1 semana', 'noche')},
  estres: {notar: rel('estres', 'Y aprendes', 'notar'), estres: rel('estres', 'Y aprendes', 'estrés'), desborde: rel('estres', 'Y aprendes', 'desborde')},
  habito: {habito: rel('habito', '1 mes', 'hábito'), menos: rel('habito', '1 mes', 'menos')},
  estudio: {estudio: rel('estudio', 'Y si sigues', 'estudio'), atencion: rel('estudio', 'Y si sigues', 'atención'), memoria: rel('estudio', 'Y si sigues', 'memoria'), ansiedad: rel('estudio', 'Y si sigues', 'ansiedad')},
  musculo: {musculo: rel('musculo', 'Tu cerebro, como', 'músculo'), practica: rel('musculo', 'Tu cerebro, como', 'práctica')},
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  respira: (p) => <TomaRespira {...p} marcas={M.respira} />,
  vago: (p) => <TomaVago {...p} marcas={M.vago} />,
  descanso: (p) => <TomaDescanso {...p} marcas={M.descanso} />,
  alarma: (p) => <TomaAlarma {...p} marcas={M.alarma} />,
  claridad: (p) => <TomaClaridad {...p} marcas={M.claridad} />,
  pensamientos: (p) => <TomaPensamientos {...p} marcas={M.pensamientos} />,
  noche: (p) => <TomaNoche {...p} marcas={M.noche} />,
  estres: (p) => <TomaEstres {...p} marcas={M.estres} />,
  habito: (p) => <TomaHabito {...p} marcas={M.habito} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  musculo: (p) => <TomaMusculo {...p} marcas={M.musculo} />,
  final: TomaFinal,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  respira: 'zoom',
  vago: 'desenfoque',
  descanso: 'desenfoque',
  alarma: 'zoom',
  claridad: 'desenfoque',
  pensamientos: 'desenfoque',
  noche: 'desenfoque',
  estres: 'zoom',
  habito: 'desenfoque',
  estudio: 'zoom',
  musculo: 'desenfoque',
  final: 'desenfoque',
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, {titulo?: string; lista: Etiqueta[]}> = {
  respira: {titulo: 'Tu cuerpo', lista: [{texto: 'Pulmones', color: C_CALMA}]},
  vago: {titulo: 'Nervio vago', lista: [{texto: 'Señal de calma', color: C_VAGO}, {texto: 'Corazón', color: '#ff4a5a'}]},
  descanso: {titulo: 'Sistema nervioso', lista: [{texto: 'Alerta', color: C_ALERTA}, {texto: 'Descanso', color: C_CALMA}]},
  habito: {titulo: 'Tu cerebro', lista: [{texto: 'Conexiones', color: C_MENTE}]},
};

const Superposicion: React.FC<{tm: Toma}> = ({tm}) => {
  const f = useCurrentFrame();
  const t = f / FPS_MEDITAR;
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
  const t = f / FPS_MEDITAR;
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
      <PanelRespira tAbs={t} />
      <PanelPulso tAbs={t} />
      <PanelModo tAbs={t} />
      <Alarma tAbs={t} />
      <Claridad tAbs={t} />
      <Pensamientos tAbs={t} />
      <Sueno tAbs={t} />
      <Estres tAbs={t} />
      <PanelHabito tAbs={t} />
      <PanelEstudio tAbs={t} />
      <Entrena tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoMeditar: React.FC<{subtitulos?: boolean; audio?: boolean}> = ({subtitulos = true, audio = false}) => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all(['300', '500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 60px Poppins`))).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_MEDITAR);
  const total = fr(DURACION_MEDITAR);
  void escena;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {TOMAS_MEDITAR.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_MEDITAR.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_MEDITAR[i + 1];
        return (
          <Clip key={tm.toma} from={desde} dur={dur} fadeIn={i === 0 ? 18 : OV} fadeOut={ultimo ? 40 : OV} entrada={i === 0 ? 'fundido' : ENTRADA[tm.toma]} salida={ultimo ? 'fundido' : ENTRADA[sig.toma]}>
            <TomaViva C={C} d={dur / FPS_MEDITAR} />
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
      {audio && <Audio src={staticFile('meditar/mezcla.wav')} />}
      <Sequence from={total - 1} durationInFrames={1} layout="none">
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TomaViva: React.FC<{C: React.FC<PropsToma>; d: number}> = ({C, d}) => {
  const f = useCurrentFrame();
  return <C t={f / FPS_MEDITAR} d={d} />;
};
void momento;
