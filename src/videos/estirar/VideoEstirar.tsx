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
  SoloTu,
  PanelIsquios,
  Respira,
  Lejos,
  PanelNervios,
  Soltura,
  PanelEstudio,
  Comparar,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import { C_ESTIRA, C_NERVIO } from "./objetos";
import {
  PropsToma,
  TomaAlarga,
  TomaComparar,
  TomaConsejos,
  TomaEstudio,
  TomaFinal,
  TomaIntro,
  TomaLejos,
  TomaNervios,
  TomaRespira,
  TomaSoltura,
} from "./tomas";

/**
 * "¿Qué le pasa a tu cuerpo si estiras 10 minutos al día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_estirar.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/estirar/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_ESTIRAR = 30;
export const DURACION_ESTIRAR = tiempos.duracion;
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
export const TOMAS_ESTIRAR: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({
    escena: e.id,
    toma: x.toma,
    inicio: inicioPaso(e, x),
    fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin,
  }));
});
const inicioToma = (id: string) =>
  TOMAS_ESTIRAR.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) =>
  momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {
    estiras: rel("intro", "¿Qué le pasa", "estiras"),
    minutos: rel("intro", "¿Qué le pasa", "minutos"),
    material: rel("intro", "Sin material", "material"),
    dentro: rel("intro", "Sin material", "dentro"),
  },
  alarga: {
    estirar: rel("alarga", "1 día", "estirar"),
    alargan: rel("alarga", "1 día", "alargan"),
  },
  respira: {
    despacio: rel("respira", "Respiras más despacio", "despacio"),
    suelto: rel("respira", "Respiras más despacio", "suelto"),
  },
  lejos: { lejos: rel("lejos", "1 semana", "lejos") },
  nervios: {
    musculo: rel("nervios", "Pero el músculo", "músculo"),
    nervioso: rel("nervios", "Pero el músculo", "nervioso"),
    tolera: rel("nervios", "Pero el músculo", "tolera"),
  },
  soltura: {
    caderas: rel("soltura", "2 semanas", "caderas"),
    hombros: rel("soltura", "2 semanas", "hombros"),
    agacharte: rel("soltura", "Agacharte", "Agacharte"),
    alto: rel("soltura", "Agacharte", "alto"),
  },
  estudio: {
    semanas: rel("estudio", "1 mes", "semanas"),
    flexibilidad: rel("estudio", "1 mes", "flexibilidad"),
  },
  comparar: {
    lejos: rel("comparar", "Tus manos", "lejos"),
    primer: rel("comparar", "Tus manos", "primer"),
  },
  consejos: {
    rebotes: rel("consejos", "Estira sin", "rebotes"),
    dolor: rel("consejos", "Estira sin", "dolor"),
    segundos: rel("consejos", "Estira sin", "segundos"),
  },
  final: { pies: rel("final", "¿Llegas", "pies") },
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  alarga: (p) => <TomaAlarga {...p} marcas={M.alarga} />,
  respira: (p) => <TomaRespira {...p} marcas={M.respira} />,
  lejos: (p) => <TomaLejos {...p} marcas={M.lejos} />,
  nervios: (p) => <TomaNervios {...p} marcas={M.nervios} />,
  soltura: (p) => <TomaSoltura {...p} marcas={M.soltura} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  comparar: (p) => <TomaComparar {...p} marcas={M.comparar} />,
  consejos: (p) => <TomaConsejos {...p} marcas={M.consejos} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  alarga: "zoom",
  respira: "desenfoque",
  lejos: "zoom",
  nervios: "desenfoque",
  soltura: "zoom",
  estudio: "zoom",
  comparar: "desenfoque",
  consejos: "zoom",
  final: "desenfoque",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  alarga: {
    titulo: "Estiramiento",
    lista: [{ texto: "Tocar los pies", color: C_ESTIRA }],
  },
  nervios: {
    titulo: "Médula y nervios",
    lista: [{ texto: "Toleran más", color: C_NERVIO }],
  },
};

const Superposicion: React.FC<{ tm: Toma }> = ({ tm }) => {
  const f = useCurrentFrame();
  const t = f / FPS_ESTIRAR;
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
  const t = f / FPS_ESTIRAR;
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
      <SoloTu tAbs={t} />
      <PanelIsquios tAbs={t} />
      <Respira tAbs={t} />
      <Lejos tAbs={t} />
      <PanelNervios tAbs={t} />
      <Soltura tAbs={t} />
      <PanelEstudio tAbs={t} />
      <Comparar tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoEstirar: React.FC<{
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
  const fr = (s: number) => Math.round(s * FPS_ESTIRAR);
  const total = fr(DURACION_ESTIRAR);
  void escena;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TOMAS_ESTIRAR.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_ESTIRAR.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_ESTIRAR[i + 1];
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
            <TomaViva C={C} d={dur / FPS_ESTIRAR} />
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
      {audio && <Audio src={staticFile("estirar/mezcla.wav")} />}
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
  return <C t={f / FPS_ESTIRAR} d={d} />;
};
void momento;
