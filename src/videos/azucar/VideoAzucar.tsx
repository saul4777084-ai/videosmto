import React, {useEffect, useState} from 'react';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/600.css';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip} from '../../components/Clip';
import type {Transicion} from '../../camera/esquema';
import {Etiqueta, Etiquetas} from '../cola/hud';
import {Antojos, AvisoInicial, Beneficios, Cambio, Cierre, Consejos, escena, Fruta, Hito, momento, PanelDientes, PanelDulzor, PanelEnergia, PanelGlucosa, PanelHigado, PanelInsulina, Pasajero, Subtitulos, Titulo} from './hud';
import plan from './plan.json';
import tiempos from './tiempos.json';
import {C_ACIDO, C_AZUCAR, C_DULCE, C_GLUCOSA, C_GRASA, C_INSULINA} from './objetos';
import {PropsToma, TomaAntojos, TomaCambio, TomaCorazon, TomaDientes, TomaDolor, TomaEstable, TomaFinal, TomaFruta, TomaGlucosa, TomaHigado, TomaIntro, TomaLengua, TomaPancreas} from './tomas';

/**
 * "¿Qué le pasa a tu cuerpo si dejas el azúcar durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_azucar.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/azucar/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_AZUCAR = 30;
export const DURACION_AZUCAR = tiempos.duracion;
const OV = 14; // solape de las transiciones (fotogramas)

type Paso = {toma: string; frase?: string; palabra?: string; adelanto?: number};
type Toma = {escena: string; toma: string; inicio: number; fin: number};
const inicioPaso = (e: {inicio: number}, x: Paso) => (x.frase ? momento(x.frase, x.palabra!) - (x.adelanto ?? 0.3) : e.inicio);
export const TOMAS_AZUCAR: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({escena: e.id, toma: x.toma, inicio: inicioPaso(e, x), fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin}));
});
const inicioToma = (id: string) => TOMAS_AZUCAR.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) => momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {dejas: rel('intro', '¿Qué le pasa', 'dejas'), azucar: rel('intro', '¿Qué le pasa', 'azúcar'), dentro: rel('intro', 'Vamos', 'dentro')},
  glucosa: {subir: rel('glucosa', '1 día', 'subir'), montana: rel('glucosa', '1 día', 'montaña')},
  pancreas: {insulina: rel('pancreas', 'Tu páncreas', 'insulina'), bajones: rel('pancreas', 'Tu páncreas', 'bajones')},
  antojos: {antojos: rel('antojos', '3 días', 'antojos'), dopamina: rel('antojos', '3 días', 'dopamina'), dulce: rel('antojos', '3 días', 'dulce')},
  dolor: {irritabilidad: rel('dolor', 'Puedes notar', 'irritabilidad'), dolor: rel('dolor', 'Puedes notar', 'dolor'), pasajero: rel('dolor', 'Puedes notar', 'pasajero')},
  estable: {bajar: rel('estable', '1 semana', 'bajar'), estable: rel('estable', '1 semana', 'estable')},
  dientes: {dientes: rel('dientes', 'Y tus dientes', 'dientes'), bacterias: rel('dientes', 'Y tus dientes', 'bacterias'), menos: rel('dientes', 'Y tus dientes', 'menos'), acido: rel('dientes', 'Y tus dientes', 'ácido')},
  higado: {grasa: rel('higado', '2 semanas', 'grasa'), estudio: rel('higado', '2 semanas', 'estudio'), mitad: rel('higado', '2 semanas', 'mitad')},
  cambio: {menos: rel('cambio', 'Sin comer', 'menos'), cambiando: rel('cambio', 'Sin comer', 'cambiando'), alimentos: rel('cambio', 'Sin comer', 'alimentos')},
  lengua: {papilas: rel('lengua', '1 mes', 'papilas'), sensibles: rel('lengua', '1 mes', 'sensibles'), dulce: rel('lengua', '1 mes', 'dulce')},
  fruta: {fruta: rel('fruta', 'Una fruta', 'fruta'), postre: rel('fruta', 'Una fruta', 'postre')},
  corazon: {peso: rel('corazon', 'Y con menos', 'peso'), corazon: rel('corazon', 'Y con menos', 'corazón')},
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  glucosa: (p) => <TomaGlucosa {...p} marcas={M.glucosa} />,
  pancreas: (p) => <TomaPancreas {...p} marcas={M.pancreas} />,
  antojos: (p) => <TomaAntojos {...p} marcas={M.antojos} />,
  dolor: (p) => <TomaDolor {...p} marcas={M.dolor} />,
  estable: (p) => <TomaEstable {...p} marcas={M.estable} />,
  dientes: (p) => <TomaDientes {...p} marcas={M.dientes} />,
  higado: (p) => <TomaHigado {...p} marcas={M.higado} />,
  cambio: (p) => <TomaCambio {...p} marcas={M.cambio} />,
  lengua: (p) => <TomaLengua {...p} marcas={M.lengua} />,
  fruta: (p) => <TomaFruta {...p} marcas={M.fruta} />,
  corazon: (p) => <TomaCorazon {...p} marcas={M.corazon} />,
  final: TomaFinal,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  glucosa: 'zoom',
  pancreas: 'desenfoque',
  antojos: 'desenfoque',
  dolor: 'zoom',
  estable: 'desenfoque',
  dientes: 'zoom',
  higado: 'zoom',
  cambio: 'desenfoque',
  lengua: 'zoom',
  fruta: 'desenfoque',
  corazon: 'desenfoque',
  final: 'desenfoque',
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, {titulo?: string; lista: Etiqueta[]}> = {
  glucosa: {titulo: 'Vaso sanguíneo', lista: [{texto: 'Glucosa', color: C_GLUCOSA}, {texto: 'Glóbulos rojos', color: '#ff4a5a'}]},
  pancreas: {titulo: 'Páncreas', lista: [{texto: 'Insulina', color: C_INSULINA}]},
  estable: {titulo: 'Tu cuerpo', lista: [{texto: 'Energía', color: '#ffd86a'}]},
  dientes: {titulo: 'Muela', lista: [{texto: 'Bacterias', color: '#b08aff'}, {texto: 'Ácido', color: C_ACIDO}, {texto: 'Azúcar', color: C_AZUCAR}]},
  higado: {titulo: 'Células del hígado', lista: [{texto: 'Gotas de grasa', color: C_GRASA}]},
  lengua: {titulo: 'Lengua', lista: [{texto: 'Papilas', color: '#ffb0b8'}, {texto: 'Receptores del dulce', color: C_DULCE}]},
};

const Superposicion: React.FC<{tm: Toma}> = ({tm}) => {
  const f = useCurrentFrame();
  const t = f / FPS_AZUCAR;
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
  const t = f / FPS_AZUCAR;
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
      <PanelGlucosa tAbs={t} />
      <PanelInsulina tAbs={t} />
      <Antojos tAbs={t} />
      <Pasajero tAbs={t} />
      <PanelEnergia tAbs={t} />
      <PanelDientes tAbs={t} />
      <PanelHigado tAbs={t} />
      <Cambio tAbs={t} />
      <PanelDulzor tAbs={t} />
      <Fruta tAbs={t} />
      <Beneficios tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoAzucar: React.FC<{subtitulos?: boolean; audio?: boolean}> = ({subtitulos = true, audio = false}) => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all(['300', '500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 60px Poppins`))).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_AZUCAR);
  const total = fr(DURACION_AZUCAR);
  void escena;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {TOMAS_AZUCAR.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_AZUCAR.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_AZUCAR[i + 1];
        return (
          <Clip key={tm.toma} from={desde} dur={dur} fadeIn={i === 0 ? 18 : OV} fadeOut={ultimo ? 40 : OV} entrada={i === 0 ? 'fundido' : ENTRADA[tm.toma]} salida={ultimo ? 'fundido' : ENTRADA[sig.toma]}>
            <TomaViva C={C} d={dur / FPS_AZUCAR} />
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
      {audio && <Audio src={staticFile('azucar/mezcla.wav')} />}
      <Sequence from={total - 1} durationInFrames={1} layout="none">
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TomaViva: React.FC<{C: React.FC<PropsToma>; d: number}> = ({C, d}) => {
  const f = useCurrentFrame();
  return <C t={f / FPS_AZUCAR} d={d} />;
};
void momento;
