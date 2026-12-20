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
  CadaDia,
  PanelCorazon,
  Animo,
  Pasos,
  PanelConecta,
  Giro,
  PanelAguante,
  PanelEstudio,
  PanelOms,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import { C_CEREBRO, C_CORAZON } from "./objetos";
import {
  PropsToma,
  TomaAguanta,
  TomaAnimo,
  TomaConecta,
  TomaConsejos,
  TomaCorazon,
  TomaEquilibrio,
  TomaEstudio,
  TomaFinal,
  TomaIntro,
  TomaOms,
  TomaPasos,
} from "./tomas";

/**
 * "¿Qué le pasa a tu cuerpo si bailas 20 minutos al día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_bailar.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/bailar/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_BAILAR = 30;
export const DURACION_BAILAR = tiempos.duracion;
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
export const TOMAS_BAILAR: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({
    escena: e.id,
    toma: x.toma,
    inicio: inicioPaso(e, x),
    fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin,
  }));
});
const inicioToma = (id: string) =>
  TOMAS_BAILAR.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) =>
  momento(frase, palabra) - inicioToma(toma);

const t0 = (toma: string) => inicioToma(toma);
export const M = {
  intro: {
    t0: t0("intro"),
    bailas: rel("intro", "¿Qué le pasa", "bailas"),
    cancion: rel("intro", "Pon tu", "canción"),
    dentro: rel("intro", "Pon tu", "dentro"),
  },
  corazon: {
    t0: t0("corazon"),
    corazon: rel("corazon", "1 día", "acelera"),
    sangre: rel("corazon", "1 día", "sangre"),
    musculos: rel("corazon", "1 día", "músculos"),
  },
  animo: {
    t0: t0("animo"),
    acabar: rel("animo", "Al acabar", "acabar"),
    animo: rel("animo", "Al acabar", "ánimo"),
    estres: rel("animo", "Al acabar", "estrés"),
  },
  pasos: {
    t0: t0("pasos"),
    pasos: rel("pasos", "1 semana", "pasos"),
    memoria: rel("pasos", "1 semana", "memoria"),
    coordinacion: rel("pasos", "1 semana", "coordinación"),
  },
  conecta: {
    t0: t0("conecta"),
    cerebro: rel("conecta", "Tu cerebro", "cerebro"),
    oyes: rel("conecta", "Tu cerebro", "oyes"),
    mueves: rel("conecta", "Tu cerebro", "mueves"),
  },
  equilibrio: {
    t0: t0("equilibrio"),
    equilibrio: rel("equilibrio", "2 semanas", "equilibrio"),
    piernas: rel("equilibrio", "2 semanas", "piernas"),
    abdomen: rel("equilibrio", "2 semanas", "abdomen"),
    giro: rel("equilibrio", "2 semanas", "giro"),
  },
  aguanta: {
    t0: t0("aguanta"),
    aguantas: rel("aguanta", "Y ya aguantas", "aguantas"),
    canciones: rel("aguanta", "Y ya aguantas", "canciones"),
    parar: rel("aguanta", "Y ya aguantas", "parar"),
  },
  estudio: {
    t0: t0("estudio"),
    analisis: rel("estudio", "1 mes", "análisis"),
    bailar: rel("estudio", "1 mes", "bailar"),
    depresion: rel("estudio", "1 mes", "depresión"),
  },
  oms: {
    t0: t0("oms"),
    sumas: rel("oms", "Y sumas", "sumas"),
    semana: rel("oms", "Y sumas", "semana"),
    oms: rel("oms", "Y sumas", "OMS"),
  },
  consejos: { t0: t0("consejos") },
  final: { t0: t0("final"), cancion: rel("final", "¿Qué canción", "canción") },
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  corazon: (p) => <TomaCorazon {...p} marcas={M.corazon} />,
  animo: (p) => <TomaAnimo {...p} marcas={M.animo} />,
  pasos: (p) => <TomaPasos {...p} marcas={M.pasos} />,
  conecta: (p) => <TomaConecta {...p} marcas={M.conecta} />,
  equilibrio: (p) => <TomaEquilibrio {...p} marcas={M.equilibrio} />,
  aguanta: (p) => <TomaAguanta {...p} marcas={M.aguanta} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  oms: (p) => <TomaOms {...p} marcas={M.oms} />,
  consejos: (p) => <TomaConsejos {...p} marcas={M.consejos} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  corazon: "zoom",
  animo: "desenfoque",
  pasos: "zoom",
  conecta: "desenfoque",
  equilibrio: "zoom",
  aguanta: "desenfoque",
  estudio: "zoom",
  oms: "desenfoque",
  consejos: "zoom",
  final: "desenfoque",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  corazon: {
    titulo: "Bailando",
    lista: [{ texto: "Corazón y sangre", color: C_CORAZON }],
  },
  conecta: {
    titulo: "Música",
    lista: [{ texto: "Oído → cerebro", color: C_CEREBRO }],
  },
};

const Superposicion: React.FC<{ tm: Toma }> = ({ tm }) => {
  const f = useCurrentFrame();
  const t = f / FPS_BAILAR;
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
  const t = f / FPS_BAILAR;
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
      <CadaDia tAbs={t} />
      <PanelCorazon tAbs={t} />
      <Animo tAbs={t} />
      <Pasos tAbs={t} />
      <PanelConecta tAbs={t} />
      <Giro tAbs={t} />
      <PanelAguante tAbs={t} />
      <PanelEstudio tAbs={t} />
      <PanelOms tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoBailar: React.FC<{
  subtitulos?: boolean;
  audio?: boolean;
}> = ({ subtitulos = true, audio = false }) => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all(
      ["300", "500", "600", "700", "800"].map((w) =>
        document.fonts.load(`${w} 60px Poppins`),
      ),
    ).then(() => continueRender(h));
  }, [h]);
  const fr = (s: number) => Math.round(s * FPS_BAILAR);
  const total = fr(DURACION_BAILAR);
  void escena;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TOMAS_BAILAR.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_BAILAR.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_BAILAR[i + 1];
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
            <TomaViva C={C} d={dur / FPS_BAILAR} />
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
      {audio && <Audio src={staticFile("bailar/mezcla.wav")} />}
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
  return <C t={f / FPS_BAILAR} d={d} />;
};
void momento;
