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
  Alimentos,
  PanelViaje,
  PanelLactosa,
  Microbiota,
  PanelFibra,
  PanelWastyk,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import { C_ACIDO, C_BUTI, C_FIBRA, C_INFLA, C_LACTO, C_SANO } from "./objetos";
import {
  PropsToma,
  TomaAcido,
  TomaBarrera,
  TomaCuchara,
  TomaEstudio,
  TomaEtiquetas,
  TomaFibra,
  TomaFinal,
  TomaInflamacion,
  TomaIntro,
  TomaLactosa,
  TomaMicrobiota,
  TomaVisitas,
} from "./tomas";

/**
 * "¿Qué le pasa a tu cuerpo si comes alimentos fermentados cada día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_fermentados.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/fermentados/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_FERMENTADOS = 30;
export const DURACION_FERMENTADOS = tiempos.duracion;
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
export const TOMAS_FERMENTADOS: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({
    escena: e.id,
    toma: x.toma,
    inicio: inicioPaso(e, x),
    fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin,
  }));
});
const inicioToma = (id: string) =>
  TOMAS_FERMENTADOS.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) =>
  momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {
    yogur: rel("intro", "Yogur, kéfir", "Yogur"),
    kefir: rel("intro", "Yogur, kéfir", "kéfir"),
    kimchi: rel("intro", "Yogur, kéfir", "kimchi"),
    dentro: rel("intro", "Yogur, kéfir", "dentro"),
  },
  cuchara: {
    cucharada: rel("cuchara", "1 día", "cucharada"),
    millones: rel("cuchara", "1 día", "millones"),
    vivas: rel("cuchara", "1 día", "vivas"),
  },
  acido: {
    acido: rel("acido", "Muchas no", "ácido"),
    algunas: rel("acido", "Muchas no", "algunas"),
    intestino: rel("acido", "Muchas no", "intestino"),
  },
  lactosa: {
    leche: rel("lactosa", "Y si te sienta", "leche"),
    lactosa: rel("lactosa", "Y si te sienta", "lactosa"),
  },
  microbiota: {
    billones: rel("microbiota", "1 semana", "billones"),
    microbiota: rel("microbiota", "1 semana", "microbiota"),
  },
  visitas: {
    paso: rel("visitas", "Las del yogur", "paso"),
    conviven: rel("visitas", "Las del yogur", "conviven"),
  },
  fibra: {
    fibra: rel("fibra", "2 semanas", "fibra"),
    sustancias: rel("fibra", "2 semanas", "sustancias"),
    celulas: rel("fibra", "2 semanas", "células"),
  },
  barrera: {
    refuerzan: rel("barrera", "Y así refuerzan", "refuerzan"),
    barrera: rel("barrera", "Y así refuerzan", "barrera"),
  },
  estudio: {
    estudio: rel("estudio", "1 mes", "estudio"),
    variada: rel("estudio", "1 mes", "variada"),
  },
  inflamacion: {
    sangre: rel("inflamacion", "Y en su sangre", "sangre"),
    bajaron: rel("inflamacion", "Y en su sangre", "bajaron"),
  },
  etiquetas: {
    azucar: rel("etiquetas", "Elige", "azúcar"),
    chucrut: rel("etiquetas", "Elige", "chucrut"),
    sal: rel("etiquetas", "Elige", "sal"),
  },
  final: { medico: rel("final", "Si tienes", "médico") },
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  cuchara: (p) => <TomaCuchara {...p} marcas={M.cuchara} />,
  acido: (p) => <TomaAcido {...p} marcas={M.acido} />,
  lactosa: (p) => <TomaLactosa {...p} marcas={M.lactosa} />,
  microbiota: (p) => <TomaMicrobiota {...p} marcas={M.microbiota} />,
  visitas: (p) => <TomaVisitas {...p} marcas={M.visitas} />,
  fibra: (p) => <TomaFibra {...p} marcas={M.fibra} />,
  barrera: (p) => <TomaBarrera {...p} marcas={M.barrera} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  inflamacion: (p) => <TomaInflamacion {...p} marcas={M.inflamacion} />,
  etiquetas: (p) => <TomaEtiquetas {...p} marcas={M.etiquetas} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  cuchara: "zoom",
  acido: "desenfoque",
  lactosa: "zoom",
  microbiota: "desenfoque",
  visitas: "zoom",
  fibra: "desenfoque",
  barrera: "zoom",
  estudio: "desenfoque",
  inflamacion: "zoom",
  etiquetas: "desenfoque",
  final: "zoom",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  acido: {
    titulo: "Estómago",
    lista: [
      { texto: "Ácido", color: C_ACIDO },
      { texto: "Algunas llegan", color: C_SANO },
    ],
  },
  lactosa: {
    titulo: "Lactosa",
    lista: [{ texto: "Las bacterias la parten", color: C_LACTO }],
  },
  fibra: {
    titulo: "Fibra",
    lista: [
      { texto: "Fibra", color: C_FIBRA },
      { texto: "Butirato", color: C_BUTI },
    ],
  },
  barrera: {
    titulo: "Pared del intestino",
    lista: [{ texto: "Barrera más fuerte", color: C_SANO }],
  },
  inflamacion: {
    titulo: "En la sangre",
    lista: [{ texto: "Señales de inflamación", color: C_INFLA }],
  },
};

const Superposicion: React.FC<{ tm: Toma }> = ({ tm }) => {
  const f = useCurrentFrame();
  const t = f / FPS_FERMENTADOS;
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
  const t = f / FPS_FERMENTADOS;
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
      <Alimentos tAbs={t} />
      <PanelViaje tAbs={t} />
      <PanelLactosa tAbs={t} />
      <Microbiota tAbs={t} />
      <PanelFibra tAbs={t} />
      <PanelWastyk tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoFermentados: React.FC<{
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
  const fr = (s: number) => Math.round(s * FPS_FERMENTADOS);
  const total = fr(DURACION_FERMENTADOS);
  void escena;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TOMAS_FERMENTADOS.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_FERMENTADOS.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_FERMENTADOS[i + 1];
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
            <TomaViva C={C} d={dur / FPS_FERMENTADOS} />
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
      {audio && <Audio src={staticFile("fermentados/mezcla.wav")} />}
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
  return <C t={f / FPS_FERMENTADOS} d={d} />;
};
void momento;
