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
  PanelTrabaja,
  Tiembla,
  PanelCerebro,
  PanelAguante,
  Columna,
  PanelEspalda,
  PanelEstudio,
  PanelTreinta,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import { C_ACENTO, C_NERVIO } from "./objetos";
import {
  PropsToma,
  TomaActiva,
  TomaAguanta,
  TomaColumna,
  TomaConsejos,
  TomaEspalda,
  TomaEstudio,
  TomaFinal,
  TomaIntro,
  TomaTiembla,
  TomaTrabaja,
  TomaTreinta,
} from "./tomas";

/**
 * "¿Qué le pasa a tu cuerpo si haces 1 minuto de plancha al día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_plancha.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/plancha/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_PLANCHA = 30;
export const DURACION_PLANCHA = tiempos.duracion;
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
export const TOMAS_PLANCHA: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({
    escena: e.id,
    toma: x.toma,
    inicio: inicioPaso(e, x),
    fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin,
  }));
});
const inicioToma = (id: string) =>
  TOMAS_PLANCHA.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) =>
  momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {
    plancha: rel("intro", "¿Qué le pasa", "plancha"),
    pesas: rel("intro", "Sin pesas", "pesas"),
    dentro: rel("intro", "Sin pesas", "dentro"),
  },
  trabaja: {
    abdomen: rel("trabaja", "1 día", "abdomen"),
    gluteos: rel("trabaja", "1 día", "glúteos"),
    hombros: rel("trabaja", "1 día", "hombros"),
    recto: rel("trabaja", "1 día", "recto"),
  },
  tiembla: {
    rato: rel("tiembla", "Y al rato", "rato"),
    temblar: rel("tiembla", "Y al rato", "temblar"),
  },
  activa: {
    cerebro: rel("activa", "1 semana", "cerebro"),
    activar: rel("activa", "1 semana", "activar"),
    musculos: rel("activa", "1 semana", "músculos"),
  },
  aguanta: {
    aguantas: rel("aguanta", "Por eso", "aguantas"),
    segundos: rel("aguanta", "Por eso", "segundos"),
    primer: rel("aguanta", "Por eso", "primer"),
  },
  columna: {
    tronco: rel("columna", "2 semanas", "tronco"),
    sujetan: rel("columna", "2 semanas", "sujetan"),
    columna: rel("columna", "2 semanas", "columna"),
  },
  espalda: {
    mantener: rel("espalda", "Y mantener", "mantener"),
    recta: rel("espalda", "Y mantener", "recta"),
    menos: rel("espalda", "Y mantener", "menos"),
  },
  estudio: {
    lumbar: rel("estudio", "1 mes", "lumbar"),
    ayudan: rel("estudio", "1 mes", "ayudan"),
    reducir: rel("estudio", "1 mes", "reducir"),
  },
  treinta: {
    conseguido: rel("treinta", "Y lo has", "conseguido"),
    treinta: rel("treinta", "Y lo has", "30"),
    mes: rel("treinta", "Y lo has", "mes"),
  },
  consejos: {
    cadera: rel("consejos", "Mantén", "cadera"),
    alineada: rel("consejos", "Mantén", "alineada"),
    respiracion: rel("consejos", "Mantén", "respiración"),
  },
  final: { aguantas: rel("final", "¿Cuánto", "aguantas") },
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  trabaja: (p) => <TomaTrabaja {...p} marcas={M.trabaja} />,
  tiembla: (p) => <TomaTiembla {...p} marcas={M.tiembla} />,
  activa: (p) => <TomaActiva {...p} marcas={M.activa} />,
  aguanta: (p) => <TomaAguanta {...p} marcas={M.aguanta} />,
  columna: (p) => <TomaColumna {...p} marcas={M.columna} />,
  espalda: (p) => <TomaEspalda {...p} marcas={M.espalda} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  treinta: (p) => <TomaTreinta {...p} marcas={M.treinta} />,
  consejos: (p) => <TomaConsejos {...p} marcas={M.consejos} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  trabaja: "zoom",
  tiembla: "desenfoque",
  activa: "zoom",
  aguanta: "desenfoque",
  columna: "zoom",
  espalda: "desenfoque",
  estudio: "zoom",
  treinta: "desenfoque",
  consejos: "zoom",
  final: "desenfoque",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  activa: {
    titulo: "Cerebro",
    lista: [{ texto: "Señales a los músculos", color: C_NERVIO }],
  },
  estudio: {
    titulo: "Espalda baja",
    lista: [{ texto: "Zona lumbar", color: C_ACENTO }],
  },
};

const Superposicion: React.FC<{ tm: Toma }> = ({ tm }) => {
  const f = useCurrentFrame();
  const t = f / FPS_PLANCHA;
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
  const t = f / FPS_PLANCHA;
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
      <PanelTrabaja tAbs={t} />
      <Tiembla tAbs={t} />
      <PanelCerebro tAbs={t} />
      <PanelAguante tAbs={t} />
      <Columna tAbs={t} />
      <PanelEspalda tAbs={t} />
      <PanelEstudio tAbs={t} />
      <PanelTreinta tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoPlancha: React.FC<{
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
  const fr = (s: number) => Math.round(s * FPS_PLANCHA);
  const total = fr(DURACION_PLANCHA);
  void escena;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TOMAS_PLANCHA.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_PLANCHA.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_PLANCHA[i + 1];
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
            <TomaViva C={C} d={dur / FPS_PLANCHA} />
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
      {audio && <Audio src={staticFile("plancha/mezcla.wav")} />}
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
  return <C t={f / FPS_PLANCHA} d={d} />;
};
void momento;
