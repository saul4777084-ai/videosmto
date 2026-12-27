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
  PanelParpadeo,
  Enfoque,
  Relaja,
  Lagrima,
  PanelEstudio,
  Descanso,
  PanelVuelven,
  Habito,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import { C_ACENTO, C_RELAJA, C_TENSO } from "./objetos";
import {
  PropsToma,
  TomaConsejos,
  TomaDescanso,
  TomaEnfoque,
  TomaEstudio,
  TomaFinal,
  TomaHabito,
  TomaIntro,
  TomaLagrima,
  TomaParpadeo,
  TomaRelaja,
  TomaVuelven,
} from "./tomas";

/**
 * "¿Qué le pasa a tus ojos si sigues la regla 20-20-20 durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_ojos.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/ojos/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_OJOS = 30;
export const DURACION_OJOS = tiempos.duracion;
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
export const TOMAS_OJOS: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({
    escena: e.id,
    toma: x.toma,
    inicio: inicioPaso(e, x),
    fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin,
  }));
});
const inicioToma = (id: string) =>
  TOMAS_OJOS.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) =>
  momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {
    regla: rel("intro", "¿Qué le pasa", "regla"),
    minutos: rel("intro", "Cada 20", "minutos"),
    metros: rel("intro", "Cada 20", "metros"),
    segundos: rel("intro", "Cada 20", "segundos"),
  },
  parpadeo: {
    pantalla: rel("parpadeo", "1 día", "pantalla"),
    parpadeas: rel("parpadeo", "1 día", "parpadeas"),
    mitad: rel("parpadeo", "1 día", "mitad"),
  },
  enfoque: {
    musculo: rel("enfoque", "Y el músculo", "músculo"),
    cerca: rel("enfoque", "Y el músculo", "cerca"),
    descansa: rel("enfoque", "Y el músculo", "descansa"),
  },
  relaja: {
    lejos: rel("relaja", "1 semana", "lejos"),
    relaja: rel("relaja", "1 semana", "relaja"),
  },
  lagrima: {
    parpadear: rel("lagrima", "Y vuelves", "parpadear"),
    secan: rel("lagrima", "Y vuelves", "secan"),
  },
  estudio: {
    estudio: rel("estudio", "2 semanas", "estudio"),
    tras: rel("estudio", "2 semanas", "tras"),
    cansancio: rel("estudio", "2 semanas", "cansancio"),
    sequedad: rel("estudio", "2 semanas", "sequedad"),
  },
  descanso: {
    final: rel("descanso", "Y al final", "final"),
    descansada: rel("descanso", "Y al final", "descansada"),
  },
  vuelven: {
    ojo: rel("vuelven", "1 mes", "ojo"),
    dejaron: rel("vuelven", "1 mes", "dejaron"),
    volvieron: rel("vuelven", "1 mes", "volvieron"),
    semana: rel("vuelven", "1 mes", "semana"),
  },
  habito: {
    funciona: rel("habito", "Por eso", "funciona"),
    habito: rel("habito", "Por eso", "hábito"),
  },
  consejos: {
    aviso: rel("consejos", "Pon un aviso", "aviso"),
    minutos: rel("consejos", "Pon un aviso", "minutos"),
    aleja: rel("consejos", "Pon un aviso", "aleja"),
    brazo: rel("consejos", "Pon un aviso", "brazo"),
  },
  final: {
    oculista: rel("final", "Si las molestias", "oculista"),
    horas: rel("final", "¿Cuántas", "horas"),
  },
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  parpadeo: (p) => <TomaParpadeo {...p} marcas={M.parpadeo} />,
  enfoque: (p) => <TomaEnfoque {...p} marcas={M.enfoque} />,
  relaja: (p) => <TomaRelaja {...p} marcas={M.relaja} />,
  lagrima: (p) => <TomaLagrima {...p} marcas={M.lagrima} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  descanso: (p) => <TomaDescanso {...p} marcas={M.descanso} />,
  vuelven: (p) => <TomaVuelven {...p} marcas={M.vuelven} />,
  habito: (p) => <TomaHabito {...p} marcas={M.habito} />,
  consejos: (p) => <TomaConsejos {...p} marcas={M.consejos} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  parpadeo: "zoom",
  enfoque: "desenfoque",
  relaja: "zoom",
  lagrima: "desenfoque",
  estudio: "zoom",
  descanso: "desenfoque",
  vuelven: "zoom",
  habito: "desenfoque",
  consejos: "zoom",
  final: "desenfoque",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  parpadeo: {
    titulo: "Ojo",
    lista: [{ texto: "Parpadeo", color: C_ACENTO }],
  },
  estudio: {
    titulo: "Ojos",
    lista: [{ texto: "Menos molestias", color: C_RELAJA }],
  },
  vuelven: {
    titulo: "Sin la regla",
    lista: [{ texto: "Ojo seco", color: C_TENSO }],
  },
};

const Superposicion: React.FC<{ tm: Toma }> = ({ tm }) => {
  const f = useCurrentFrame();
  const t = f / FPS_OJOS;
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
  const t = f / FPS_OJOS;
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
      <PanelParpadeo tAbs={t} />
      <Enfoque tAbs={t} />
      <Relaja tAbs={t} />
      <Lagrima tAbs={t} />
      <PanelEstudio tAbs={t} />
      <Descanso tAbs={t} />
      <PanelVuelven tAbs={t} />
      <Habito tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoOjos: React.FC<{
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
  const fr = (s: number) => Math.round(s * FPS_OJOS);
  const total = fr(DURACION_OJOS);
  void escena;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TOMAS_OJOS.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_OJOS.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_OJOS[i + 1];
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
            <TomaViva C={C} d={dur / FPS_OJOS} />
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
      {audio && <Audio src={staticFile("ojos/mezcla.wav")} />}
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
  return <C t={f / FPS_OJOS} d={d} />;
};
void momento;
