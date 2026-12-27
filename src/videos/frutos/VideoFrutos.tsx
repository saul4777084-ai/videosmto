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
  PanelNutrientes,
  Lleno,
  PanelFibra,
  Magnesio,
  PanelCalorias,
  Sacian,
  PanelEstudio,
  Corazon,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import { C_ACENTO, C_BACTERIA, C_LDL, C_SANO } from "./objetos";
import {
  PropsToma,
  TomaCalorias,
  TomaConsejos,
  TomaCorazon,
  TomaEstudio,
  TomaFibra,
  TomaFinal,
  TomaIntro,
  TomaLleno,
  TomaMagnesio,
  TomaNutrientes,
  TomaSacian,
} from "./tomas";

/**
 * "¿Qué le pasa a tu cuerpo si comes un puñado de frutos secos al día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_frutos.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/frutos/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_FRUTOS = 30;
export const DURACION_FRUTOS = tiempos.duracion;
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
export const TOMAS_FRUTOS: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({
    escena: e.id,
    toma: x.toma,
    inicio: inicioPaso(e, x),
    fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin,
  }));
});
const inicioToma = (id: string) =>
  TOMAS_FRUTOS.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) =>
  momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {
    punado: rel("intro", "¿Qué le pasa", "puñado"),
    gramos: rel("intro", "Solo un", "gramos"),
    dentro: rel("intro", "Solo un", "dentro"),
  },
  nutrientes: {
    grasas: rel("nutrientes", "1 día", "grasas"),
    fibra: rel("nutrientes", "1 día", "fibra"),
    proteina: rel("nutrientes", "1 día", "proteína"),
    estomago: rel("nutrientes", "1 día", "estómago"),
  },
  lleno: {
    despacio: rel("lleno", "Se digieren", "despacio"),
    lleno: rel("lleno", "Se digieren", "lleno"),
    tiempo: rel("lleno", "Se digieren", "tiempo"),
  },
  fibra: {
    fibra: rel("fibra", "1 semana", "fibra"),
    intestino: rel("fibra", "1 semana", "intestino"),
    bacterias: rel("fibra", "1 semana", "bacterias"),
  },
  magnesio: {
    magnesio: rel("magnesio", "Y el magnesio", "magnesio"),
    musculos: rel("magnesio", "Y el magnesio", "músculos"),
    nervios: rel("magnesio", "Y el magnesio", "nervios"),
  },
  calorias: {
    calorias: rel("calorias", "2 semanas", "calorías"),
    punado: rel("calorias", "2 semanas", "puñado"),
    engordar: rel("calorias", "2 semanas", "engordar"),
  },
  sacian: {
    sacian: rel("sacian", "En parte", "sacian"),
    menos: rel("sacian", "En parte", "menos"),
    otras: rel("sacian", "En parte", "otras"),
  },
  estudio: {
    analisis: rel("estudio", "1 mes", "análisis"),
    n61: rel("estudio", "1 mes", "61"),
    punado: rel("estudio", "1 mes", "puñado"),
    colesterol: rel("estudio", "1 mes", "colesterol"),
  },
  corazon: {
    colesterol: rel("corazon", "Y con menos", "colesterol"),
    sangre: rel("corazon", "Y con menos", "sangre"),
    corazon: rel("corazon", "Y con menos", "corazón"),
  },
  consejos: {
    naturales: rel("consejos", "Elígelos", "naturales"),
    tostados: rel("consejos", "Elígelos", "tostados"),
    sal: rel("consejos", "Elígelos", "sal"),
    azucar: rel("consejos", "Elígelos", "azúcar"),
  },
  final: {
    alergia: rel("final", "Si tienes", "alergia"),
    favorito: rel("final", "¿Cuál", "favorito"),
  },
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  nutrientes: (p) => <TomaNutrientes {...p} marcas={M.nutrientes} />,
  lleno: (p) => <TomaLleno {...p} marcas={M.lleno} />,
  fibra: (p) => <TomaFibra {...p} marcas={M.fibra} />,
  magnesio: (p) => <TomaMagnesio {...p} marcas={M.magnesio} />,
  calorias: (p) => <TomaCalorias {...p} marcas={M.calorias} />,
  sacian: (p) => <TomaSacian {...p} marcas={M.sacian} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  corazon: (p) => <TomaCorazon {...p} marcas={M.corazon} />,
  consejos: (p) => <TomaConsejos {...p} marcas={M.consejos} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  nutrientes: "zoom",
  lleno: "desenfoque",
  fibra: "zoom",
  magnesio: "desenfoque",
  calorias: "zoom",
  sacian: "desenfoque",
  estudio: "zoom",
  corazon: "desenfoque",
  consejos: "zoom",
  final: "desenfoque",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  nutrientes: {
    titulo: "Estómago",
    lista: [{ texto: "Llega el puñado", color: C_ACENTO }],
  },
  fibra: {
    titulo: "Intestino",
    lista: [{ texto: "Bacterias buenas", color: C_BACTERIA }],
  },
  calorias: {
    titulo: "Cintura",
    lista: [{ texto: "Sin cambios", color: C_SANO }],
  },
  estudio: {
    titulo: "Sangre",
    lista: [{ texto: "Colesterol LDL", color: C_LDL }],
  },
};

const Superposicion: React.FC<{ tm: Toma }> = ({ tm }) => {
  const f = useCurrentFrame();
  const t = f / FPS_FRUTOS;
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
  const t = f / FPS_FRUTOS;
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
      <PanelNutrientes tAbs={t} />
      <Lleno tAbs={t} />
      <PanelFibra tAbs={t} />
      <Magnesio tAbs={t} />
      <PanelCalorias tAbs={t} />
      <Sacian tAbs={t} />
      <PanelEstudio tAbs={t} />
      <Corazon tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoFrutos: React.FC<{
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
  const fr = (s: number) => Math.round(s * FPS_FRUTOS);
  const total = fr(DURACION_FRUTOS);
  void escena;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TOMAS_FRUTOS.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_FRUTOS.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_FRUTOS[i + 1];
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
            <TomaViva C={C} d={dur / FPS_FRUTOS} />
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
      {audio && <Audio src={staticFile("frutos/mezcla.wav")} />}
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
  return <C t={f / FPS_FRUTOS} d={d} />;
};
void momento;
