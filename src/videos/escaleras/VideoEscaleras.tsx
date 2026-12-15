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
  Eleccion,
  PanelPeso,
  PanelMet,
  PanelPulso,
  PanelAzucar,
  Cansas,
  PanelJenkins,
  Fuertes,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import {
  C_CORAZON,
  C_ENERGIA,
  C_GLUCOSA,
  C_HUESO,
  C_O2,
  C_SANO,
} from "./objetos";
import {
  PropsToma,
  TomaBombea,
  TomaCansas,
  TomaConsejos,
  TomaCorazon,
  TomaEnergia,
  TomaEstudio,
  TomaFinal,
  TomaForma,
  TomaGlucosa,
  TomaHuesos,
  TomaIntro,
  TomaPeso,
} from "./tomas";

/**
 * "¿Qué le pasa a tu cuerpo si subes escaleras en vez de usar el ascensor durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_escaleras.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/escaleras/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_ESCALERAS = 30;
export const DURACION_ESCALERAS = tiempos.duracion;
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
export const TOMAS_ESCALERAS: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({
    escena: e.id,
    toma: x.toma,
    inicio: inicioPaso(e, x),
    fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin,
  }));
});
const inicioToma = (id: string) =>
  TOMAS_ESCALERAS.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) =>
  momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {
    escaleras: rel("intro", "¿Qué le pasa", "escaleras"),
    ascensor: rel("intro", "¿Qué le pasa", "ascensor"),
    pisos: rel("intro", "Solo unos pisos", "pisos"),
    dentro: rel("intro", "Solo unos pisos", "dentro"),
  },
  peso: {
    escalon: rel("peso", "1 minuto", "escalón"),
    peso: rel("peso", "1 minuto", "peso"),
  },
  energia: {
    intenso: rel("energia", "Es de lo más", "intenso"),
    energia: rel("energia", "Es de lo más", "energía"),
    sentado: rel("energia", "Es de lo más", "sentado"),
  },
  corazon: {
    corazon: rel("corazon", "Tu corazón se acelera", "corazón"),
    respiras: rel("corazon", "Tu corazón se acelera", "respiras"),
  },
  glucosa: {
    comer: rel("glucosa", "1 día", "comer"),
    azucar: rel("glucosa", "1 día", "azúcar"),
  },
  cansas: { menos: rel("cansas", "2 semanas", "menos") },
  bombea: {
    bombea: rel("bombea", "Tu corazón bombea", "bombea"),
    oxigeno: rel("bombea", "Tu corazón bombea", "oxígeno"),
  },
  estudio: {
    sesenta: rel("estudio", "1 mes", "60"),
    ritmo: rel("estudio", "1 mes", "ritmo"),
    veces: rel("estudio", "1 mes", "veces"),
  },
  forma: { mejoro: rel("forma", "En 6 semanas", "mejoró") },
  huesos: {
    huesos: rel("huesos", "Y tus piernas", "huesos"),
    carga: rel("huesos", "Y tus piernas", "carga"),
  },
  consejos: {
    piso: rel("consejos", "Empieza", "piso"),
    barandilla: rel("consejos", "Empieza", "barandilla"),
  },
  final: { medico: rel("final", "Con problemas", "médico") },
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  peso: (p) => <TomaPeso {...p} marcas={M.peso} />,
  energia: (p) => <TomaEnergia {...p} marcas={M.energia} />,
  corazon: (p) => <TomaCorazon {...p} marcas={M.corazon} />,
  glucosa: (p) => <TomaGlucosa {...p} marcas={M.glucosa} />,
  cansas: (p) => <TomaCansas {...p} marcas={M.cansas} />,
  bombea: (p) => <TomaBombea {...p} marcas={M.bombea} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  forma: (p) => <TomaForma {...p} marcas={M.forma} />,
  huesos: (p) => <TomaHuesos {...p} marcas={M.huesos} />,
  consejos: (p) => <TomaConsejos {...p} marcas={M.consejos} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  peso: "zoom",
  energia: "desenfoque",
  corazon: "zoom",
  glucosa: "desenfoque",
  cansas: "zoom",
  bombea: "desenfoque",
  estudio: "zoom",
  forma: "desenfoque",
  huesos: "zoom",
  consejos: "desenfoque",
  final: "zoom",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  peso: {
    titulo: "Cada escalón",
    lista: [{ texto: "Todo tu peso", color: C_ENERGIA }],
  },
  corazon: {
    titulo: "Corazón",
    lista: [{ texto: "Se acelera", color: C_CORAZON }],
  },
  glucosa: {
    titulo: "Músculos",
    lista: [{ texto: "Usan azúcar de la sangre", color: C_GLUCOSA }],
  },
  forma: {
    titulo: "En 6 semanas",
    lista: [{ texto: "Mejor forma física", color: C_SANO }],
  },
};

const Superposicion: React.FC<{ tm: Toma }> = ({ tm }) => {
  const f = useCurrentFrame();
  const t = f / FPS_ESCALERAS;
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
  const t = f / FPS_ESCALERAS;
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
      <Eleccion tAbs={t} />
      <PanelPeso tAbs={t} />
      <PanelMet tAbs={t} />
      <PanelPulso tAbs={t} />
      <PanelAzucar tAbs={t} />
      <Cansas tAbs={t} />
      <PanelJenkins tAbs={t} />
      <Fuertes tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoEscaleras: React.FC<{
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
  const fr = (s: number) => Math.round(s * FPS_ESCALERAS);
  const total = fr(DURACION_ESCALERAS);
  void escena;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TOMAS_ESCALERAS.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_ESCALERAS.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_ESCALERAS[i + 1];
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
            <TomaViva C={C} d={dur / FPS_ESCALERAS} />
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
      {audio && <Audio src={staticFile("escaleras/mezcla.wav")} />}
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
  return <C t={f / FPS_ESCALERAS} d={d} />;
};
void momento;
