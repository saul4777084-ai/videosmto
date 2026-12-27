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
  Saliva,
  PanelTrozos,
  Aviso,
  PanelReloj,
  PanelEstudio,
  Hambre,
  PanelObesidad,
  Aire,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import { C_AVISO, C_SANO } from "./objetos";
import {
  PropsToma,
  TomaAire,
  TomaAtiempo,
  TomaAviso,
  TomaConsejos,
  TomaEstudio,
  TomaFinal,
  TomaHambre,
  TomaIntro,
  TomaObesidad,
  TomaSaliva,
  TomaTrozos,
} from "./tomas";

/**
 * "¿Qué le pasa a tu cuerpo si comes despacio durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_despacio.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/despacio/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_DESPACIO = 30;
export const DURACION_DESPACIO = tiempos.duracion;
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
export const TOMAS_DESPACIO: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({
    escena: e.id,
    toma: x.toma,
    inicio: inicioPaso(e, x),
    fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin,
  }));
});
const inicioToma = (id: string) =>
  TOMAS_DESPACIO.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) =>
  momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {
    despacio: rel("intro", "¿Qué le pasa", "despacio"),
    masticar: rel("intro", "Solo masticar", "masticar"),
    prisa: rel("intro", "Solo masticar", "prisa"),
    dentro: rel("intro", "Solo masticar", "dentro"),
  },
  saliva: {
    masticar: rel("saliva", "1 día", "masticar"),
    saliva: rel("saliva", "1 día", "saliva"),
    boca: rel("saliva", "1 día", "boca"),
  },
  trozos: {
    estomago: rel("trozos", "Y llega", "estómago"),
    trozos: rel("trozos", "Y llega", "trozos"),
    faciles: rel("trozos", "Y llega", "fáciles"),
  },
  aviso: {
    intestino: rel("aviso", "1 semana", "intestino"),
    cerebro: rel("aviso", "1 semana", "cerebro"),
    lleno: rel("aviso", "1 semana", "lleno"),
  },
  atiempo: {
    minutos: rel("atiempo", "Ese aviso", "minutos"),
    despacio: rel("atiempo", "Ese aviso", "despacio"),
    tiempo: rel("atiempo", "Ese aviso", "tiempo"),
  },
  estudio: {
    analisis: rel("estudio", "2 semanas", "análisis"),
    n22: rel("estudio", "2 semanas", "22"),
    menos: rel("estudio", "2 semanas", "menos"),
  },
  hambre: {
    hambre: rel("hambre", "Y no te", "hambre"),
    despues: rel("hambre", "Y no te", "después"),
  },
  obesidad: {
    personas: rel("obesidad", "1 mes", "personas"),
    despacio: rel("obesidad", "1 mes", "despacio"),
    mitad: rel("obesidad", "1 mes", "mitad"),
  },
  aire: {
    aire: rel("aire", "Y como", "aire"),
    hinchado: rel("aire", "Y como", "hinchado"),
  },
  consejos: {
    tenedor: rel("consejos", "Deja el", "tenedor"),
    bocados: rel("consejos", "Deja el", "bocados"),
    pantallas: rel("consejos", "Deja el", "pantallas"),
  },
  final: {
    minutos: rel("final", "Intenta", "minutos"),
    rapido: rel("final", "¿Tú", "rápido"),
    despacio: rel("final", "¿Tú", "despacio"),
  },
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  saliva: (p) => <TomaSaliva {...p} marcas={M.saliva} />,
  trozos: (p) => <TomaTrozos {...p} marcas={M.trozos} />,
  aviso: (p) => <TomaAviso {...p} marcas={M.aviso} />,
  atiempo: (p) => <TomaAtiempo {...p} marcas={M.atiempo} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  hambre: (p) => <TomaHambre {...p} marcas={M.hambre} />,
  obesidad: (p) => <TomaObesidad {...p} marcas={M.obesidad} />,
  aire: (p) => <TomaAire {...p} marcas={M.aire} />,
  consejos: (p) => <TomaConsejos {...p} marcas={M.consejos} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  saliva: "zoom",
  trozos: "desenfoque",
  aviso: "zoom",
  atiempo: "desenfoque",
  estudio: "zoom",
  hambre: "desenfoque",
  obesidad: "zoom",
  aire: "desenfoque",
  consejos: "zoom",
  final: "desenfoque",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  trozos: {
    titulo: "Estómago",
    lista: [{ texto: "Trozos pequeños", color: C_SANO }],
  },
  atiempo: {
    titulo: "Intestino → cerebro",
    lista: [{ texto: "Aviso: lleno", color: C_AVISO }],
  },
  obesidad: {
    titulo: "Cintura",
    lista: [{ texto: "Menos obesidad", color: C_SANO }],
  },
};

const Superposicion: React.FC<{ tm: Toma }> = ({ tm }) => {
  const f = useCurrentFrame();
  const t = f / FPS_DESPACIO;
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
  const t = f / FPS_DESPACIO;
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
      <Saliva tAbs={t} />
      <PanelTrozos tAbs={t} />
      <Aviso tAbs={t} />
      <PanelReloj tAbs={t} />
      <PanelEstudio tAbs={t} />
      <Hambre tAbs={t} />
      <PanelObesidad tAbs={t} />
      <Aire tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoDespacio: React.FC<{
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
  const fr = (s: number) => Math.round(s * FPS_DESPACIO);
  const total = fr(DURACION_DESPACIO);
  void escena;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TOMAS_DESPACIO.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_DESPACIO.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_DESPACIO[i + 1];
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
            <TomaViva C={C} d={dur / FPS_DESPACIO} />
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
      {audio && <Audio src={staticFile("despacio/mezcla.wav")} />}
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
  return <C t={f / FPS_DESPACIO} d={d} />;
};
void momento;
