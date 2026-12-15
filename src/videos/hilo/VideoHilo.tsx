import React, { useEffect, useState } from "react";
import "@fontsource/poppins/300.css";
import "@fontsource/poppins/600.css";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Clip } from "../../components/Clip";
import type { Transicion } from "../../camera/esquema";
import { Etiqueta, Etiquetas } from "../cola/hud";
import {
  AvisoInicial,
  Cierre,
  escena,
  Hito,
  momento,
  Subtitulos,
  Titulo,
  PanelCepillo,
  SinHilo,
  PanelPlaca,
  PanelSangrado,
  PanelLoe,
  AlMes,
  PanelSarro,
  Conservar,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import { C_BACT, C_PLACA, C_SANGRE, C_SANO } from "./objetos";
import {
  PropsToma,
  TomaAnos,
  TomaBacterias,
  TomaEstudio,
  TomaFinal,
  TomaHilo,
  TomaIntro,
  TomaPlaca,
  TomaSana,
  TomaSangrado,
  TomaSarro,
  TomaTecnica,
  TomaVuelven,
} from "./tomas";

/**
 * "¿Qué le pasa a tu boca si usas hilo dental cada día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_hilo.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/hilo/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_HILO = 30;
export const DURACION_HILO = tiempos.duracion;
const OV = 14; // solape de las transiciones (fotogramas)

type Paso = {
  toma: string;
  frase?: string;
  palabra?: string;
  adelanto?: number;
};
type Toma = { escena: string; toma: string; inicio: number; fin: number };
const inicioPaso = (e: { inicio: number }, x: Paso) =>
  x.frase ? momento(x.frase, x.palabra!) - (x.adelanto ?? 0.3) : e.inicio;
export const TOMAS_HILO: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({
    escena: e.id,
    toma: x.toma,
    inicio: inicioPaso(e, x),
    fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin,
  }));
});
const inicioToma = (id: string) =>
  TOMAS_HILO.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) =>
  momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {
    cepillo: rel("intro", "El cepillo", "cepillo"),
    entre: rel("intro", "El cepillo", "entre"),
    dentro: rel("intro", "El cepillo", "dentro"),
  },
  bacterias: { bacterias: rel("bacterias", "Entre tus dientes", "bacterias") },
  placa: {
    pegajosa: rel("placa", "Con los restos", "pegajosa"),
    placa: rel("placa", "Con los restos", "placa"),
  },
  hilo: {
    hilo: rel("hilo", "1 día", "hilo"),
    arrastra: rel("hilo", "1 día", "arrastra"),
  },
  vuelven: {
    horas: rel("vuelven", "Pero en unas horas", "horas"),
    vuelven: rel("vuelven", "Pero en unas horas", "vuelven"),
    cada: rel("vuelven", "Pero en unas horas", "cada"),
  },
  sangrado: {
    sangrar: rel("sangrado", "1 semana", "sangrar"),
    inflamacion: rel("sangrado", "1 semana", "inflamación"),
    menos: rel("sangrado", "Con la limpieza", "menos"),
  },
  estudio: {
    inflama: rel("estudio", "2 semanas", "inflama"),
    limpiar: rel("estudio", "Y al volver", "volver"),
    recupera: rel("estudio", "Y al volver", "recupera"),
  },
  sana: {
    placa: rel("sana", "1 mes", "placa"),
    firmes: rel("sana", "1 mes", "firmes"),
  },
  sarro: {
    sarro: rel("sarro", "Y menos sarro", "sarro"),
    endurece: rel("sarro", "Y menos sarro", "endurece"),
    dentista: rel("sarro", "Y menos sarro", "dentista"),
  },
  anos: { conservar: rel("anos", "Con los años", "conservar") },
  tecnica: {
    suavidad: rel("tecnica", "Pasa el hilo", "suavidad"),
    abrazando: rel("tecnica", "Pasa el hilo", "abrazando"),
  },
  final: { dentista: rel("final", "Si te sangran", "dentista") },
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  bacterias: (p) => <TomaBacterias {...p} marcas={M.bacterias} />,
  placa: (p) => <TomaPlaca {...p} marcas={M.placa} />,
  hilo: (p) => <TomaHilo {...p} marcas={M.hilo} />,
  vuelven: (p) => <TomaVuelven {...p} marcas={M.vuelven} />,
  sangrado: (p) => <TomaSangrado {...p} marcas={M.sangrado} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  sana: (p) => <TomaSana {...p} marcas={M.sana} />,
  sarro: (p) => <TomaSarro {...p} marcas={M.sarro} />,
  anos: (p) => <TomaAnos {...p} marcas={M.anos} />,
  tecnica: (p) => <TomaTecnica {...p} marcas={M.tecnica} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  bacterias: "zoom",
  placa: "desenfoque",
  hilo: "zoom",
  vuelven: "desenfoque",
  sangrado: "zoom",
  estudio: "desenfoque",
  sana: "desenfoque",
  sarro: "zoom",
  anos: "desenfoque",
  tecnica: "zoom",
  final: "desenfoque",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  hilo: {
    titulo: "Hilo dental",
    lista: [{ texto: "Arrastra la placa", color: C_PLACA }],
  },
  vuelven: {
    titulo: "Unas horas después",
    lista: [{ texto: "Las bacterias vuelven", color: C_BACT }],
  },
  sangrado: {
    titulo: "Encía",
    lista: [
      { texto: "Inflamada", color: C_SANGRE },
      { texto: "Cada vez menos", color: C_SANO },
    ],
  },
  estudio: {
    titulo: "Encía",
    lista: [
      { texto: "Sin limpiar", color: C_SANGRE },
      { texto: "Limpiando", color: C_SANO },
    ],
  },
  tecnica: {
    titulo: "En forma de C",
    lista: [{ texto: "Sube y baja", color: "#eafcff" }],
  },
};

const Superposicion: React.FC<{ tm: Toma }> = ({ tm }) => {
  const f = useCurrentFrame();
  const t = f / FPS_HILO;
  const dur = tm.fin - tm.inicio;
  const et = ETIQUETAS[tm.toma];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {et && <Etiquetas lista={et.lista} titulo={et.titulo} t={t} dur={dur} />}
    </AbsoluteFill>
  );
};

const CapaEscena: React.FC<{ id: string; dur: number }> = ({ id, dur }) => {
  const f = useCurrentFrame();
  const t = f / FPS_HILO;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {id === "intro" && (
        <>
          <Titulo t={t} />
          <AvisoInicial t={t} />
        </>
      )}
      <Hito escena={id} t={t} dur={dur} />
      {id === "final" && <Cierre t={t} dur={dur} />}
    </AbsoluteFill>
  );
};

const Global: React.FC<{ subtitulos: boolean }> = ({ subtitulos }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <PanelCepillo tAbs={t} />
      <SinHilo tAbs={t} />
      <PanelPlaca tAbs={t} />
      <PanelSangrado tAbs={t} />
      <PanelLoe tAbs={t} />
      <AlMes tAbs={t} />
      <PanelSarro tAbs={t} />
      <Conservar tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoHilo: React.FC<{ subtitulos?: boolean; audio?: boolean }> = ({
  subtitulos = true,
  audio = false,
}) => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all(
      ["300", "500", "600", "700", "800"].map((w) =>
        document.fonts.load(`${w} 60px Poppins`),
      ),
    ).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_HILO);
  const total = fr(DURACION_HILO);
  void escena;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TOMAS_HILO.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_HILO.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_HILO[i + 1];
        return (
          <Clip
            key={tm.toma}
            from={desde}
            dur={dur}
            fadeIn={i === 0 ? 18 : OV}
            fadeOut={ultimo ? 40 : OV}
            entrada={i === 0 ? "fundido" : ENTRADA[tm.toma]}
            salida={ultimo ? "fundido" : ENTRADA[sig.toma]}
          >
            <TomaViva C={C} d={dur / FPS_HILO} />
            <Superposicion tm={tm} />
          </Clip>
        );
      })}
      {tiempos.escenas.map((e) => (
        <Sequence
          key={e.id}
          from={fr(e.inicio)}
          durationInFrames={Math.max(1, fr(e.fin) - fr(e.inicio))}
          layout="none"
        >
          <CapaEscena id={e.id} dur={e.fin - e.inicio} />
        </Sequence>
      ))}
      <Global subtitulos={subtitulos} />
      {audio && <Audio src={staticFile("hilo/mezcla.wav")} />}
      <Sequence from={total - 1} durationInFrames={1} layout="none">
        <AbsoluteFill style={{ background: "#000" }} />
      </Sequence>
    </AbsoluteFill>
  );
};

const TomaViva: React.FC<{ C: React.FC<PropsToma>; d: number }> = ({
  C,
  d,
}) => {
  const f = useCurrentFrame();
  return <C t={f / FPS_HILO} d={d} />;
};
void momento;
