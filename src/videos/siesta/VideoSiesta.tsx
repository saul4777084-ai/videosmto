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
  Despierta,
  PanelMemoria,
  Recuerda,
  PanelDuracion,
  PanelNasa,
  Tarde,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import { C_ACENTO, C_MEMORIA, C_SUENO } from "./objetos";
import {
  PropsToma,
  TomaClave,
  TomaConsejos,
  TomaDespierta,
  TomaFinal,
  TomaIntro,
  TomaNasa,
  TomaOrdena,
  TomaProfundo,
  TomaRecuerda,
  TomaRelaja,
  TomaTarde,
} from "./tomas";

/**
 * "¿Qué le pasa a tu cuerpo si duermes una siesta de 20 minutos al día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_siesta.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/siesta/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_SIESTA = 30;
export const DURACION_SIESTA = tiempos.duracion;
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
export const TOMAS_SIESTA: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({
    escena: e.id,
    toma: x.toma,
    inicio: inicioPaso(e, x),
    fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin,
  }));
});
const inicioToma = (id: string) =>
  TOMAS_SIESTA.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) =>
  momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {
    siesta: rel("intro", "¿Qué le pasa", "siesta"),
    silla: rel("intro", "Solo tú", "silla"),
    dentro: rel("intro", "Solo tú", "dentro"),
  },
  relaja: {
    cerrar: rel("relaja", "1 día", "cerrar"),
    despacio: rel("relaja", "1 día", "despacio"),
    musculos: rel("relaja", "1 día", "músculos"),
  },
  despierta: {
    despertar: rel("despierta", "Al despertar", "despertar"),
    alerta: rel("despierta", "Al despertar", "alerta"),
    concentras: rel("despierta", "Al despertar", "concentras"),
  },
  ordena: {
    cerebro: rel("ordena", "1 semana", "cerebro"),
    ordenar: rel("ordena", "1 semana", "ordenar"),
    aprendido: rel("ordena", "1 semana", "aprendido"),
  },
  recuerda: {
    recuerdas: rel("recuerda", "Recuerdas", "Recuerdas"),
    estudiaste: rel("recuerda", "Recuerdas", "estudiaste"),
    manana: rel("recuerda", "Recuerdas", "mañana"),
  },
  clave: {
    truco: rel("clave", "2 semanas", "truco"),
    veinte: rel("clave", "2 semanas", "20"),
  },
  profundo: {
    duermes: rel("profundo", "Si duermes", "duermes"),
    profundo: rel("profundo", "Si duermes", "profundo"),
    aturdido: rel("profundo", "Si duermes", "aturdido"),
  },
  nasa: {
    nasa: rel("nasa", "1 mes", "NASA"),
    rendimiento: rel("nasa", "1 mes", "rendimiento"),
    cifra: rel("nasa", "1 mes", "34"),
  },
  tarde: {
    tarde: rel("tarde", "Y llegas", "tarde"),
    energia: rel("tarde", "Y llegas", "energía"),
  },
  consejos: { alarma: rel("consejos", "Hazla", "alarma") },
  final: { siesta: rel("final", "¿Eres", "siesta") },
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  relaja: (p) => <TomaRelaja {...p} marcas={M.relaja} />,
  despierta: (p) => <TomaDespierta {...p} marcas={M.despierta} />,
  ordena: (p) => <TomaOrdena {...p} marcas={M.ordena} />,
  recuerda: (p) => <TomaRecuerda {...p} marcas={M.recuerda} />,
  clave: (p) => <TomaClave {...p} marcas={M.clave} />,
  profundo: (p) => <TomaProfundo {...p} marcas={M.profundo} />,
  nasa: (p) => <TomaNasa {...p} marcas={M.nasa} />,
  tarde: (p) => <TomaTarde {...p} marcas={M.tarde} />,
  consejos: (p) => <TomaConsejos {...p} marcas={M.consejos} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  relaja: "zoom",
  despierta: "desenfoque",
  ordena: "zoom",
  recuerda: "desenfoque",
  clave: "zoom",
  profundo: "desenfoque",
  nasa: "zoom",
  tarde: "desenfoque",
  consejos: "zoom",
  final: "desenfoque",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  relaja: {
    titulo: "Siesta",
    lista: [{ texto: "Ojos cerrados", color: C_SUENO }],
  },
  ordena: {
    titulo: "Cerebro",
    lista: [{ texto: "Ordena recuerdos", color: C_MEMORIA }],
  },
  clave: {
    titulo: "Reloj",
    lista: [{ texto: "20 minutos", color: C_ACENTO }],
  },
  nasa: {
    titulo: "1 mes",
    lista: [{ texto: "30 siestas cortas", color: C_ACENTO }],
  },
};

const Superposicion: React.FC<{ tm: Toma }> = ({ tm }) => {
  const f = useCurrentFrame();
  const t = f / FPS_SIESTA;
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
  const t = f / FPS_SIESTA;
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
      <Despierta tAbs={t} />
      <PanelMemoria tAbs={t} />
      <Recuerda tAbs={t} />
      <PanelDuracion tAbs={t} />
      <PanelNasa tAbs={t} />
      <Tarde tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoSiesta: React.FC<{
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
  const fr = (s: number) => Math.round(s * FPS_SIESTA);
  const total = fr(DURACION_SIESTA);
  void escena;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TOMAS_SIESTA.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_SIESTA.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_SIESTA[i + 1];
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
            <TomaViva C={C} d={dur / FPS_SIESTA} />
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
      {audio && <Audio src={staticFile("siesta/mezcla.wav")} />}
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
  return <C t={f / FPS_SIESTA} d={d} />;
};
void momento;
