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
  Cafeina,
  PanelCorazon,
  Tolerancia,
  PanelTarde,
  PanelAzucar,
  Dientes,
  Abstinencia,
  PanelDias,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import { C_AZUCAR, C_CAFEINA, C_CORAZON, C_SANO } from "./objetos";
import {
  PropsToma,
  TomaAbstinencia,
  TomaAzucar,
  TomaCafeina,
  TomaConsejos,
  TomaCorazon,
  TomaDias,
  TomaDientes,
  TomaFinal,
  TomaIntro,
  TomaTarde,
  TomaTolerancia,
} from "./tomas";

/**
 * "¿Qué le pasa a tu cuerpo si tomas un Red Bull al día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_energetica.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/energetica/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_ENERGETICA = 30;
export const DURACION_ENERGETICA = tiempos.duracion;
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
export const TOMAS_ENERGETICA: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({
    escena: e.id,
    toma: x.toma,
    inicio: inicioPaso(e, x),
    fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin,
  }));
});
const inicioToma = (id: string) =>
  TOMAS_ENERGETICA.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) =>
  momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {
    redbull: rel("intro", "¿Qué le pasa", "Red"),
    cafeina: rel("intro", "Una lata", "cafeína"),
    azucar: rel("intro", "Una lata", "azúcar"),
    dentro: rel("intro", "Una lata", "dentro"),
  },
  cafeina: {
    minutos: rel("cafeina", "1 día", "minutos"),
    cerebro: rel("cafeina", "1 día", "cerebro"),
    bloquea: rel("cafeina", "1 día", "bloquea"),
    cansancio: rel("cafeina", "1 día", "cansancio"),
  },
  corazon: {
    corazon: rel("corazon", "Y tu corazón", "corazón"),
    rapido: rel("corazon", "Y tu corazón", "rápido"),
    tension: rel("corazon", "Y tu corazón", "tensión"),
  },
  tolerancia: {
    acostumbra: rel("tolerancia", "1 semana", "acostumbra"),
    receptores: rel("tolerancia", "1 semana", "receptores"),
    menos: rel("tolerancia", "1 semana", "menos"),
  },
  tarde: {
    tarde: rel("tarde", "Y si la", "tarde"),
    horas: rel("tarde", "Y si la", "horas"),
    mitad: rel("tarde", "Y si la", "mitad"),
    sangre: rel("tarde", "Y si la", "sangre"),
  },
  azucar: {
    gramos: rel("azucar", "2 semanas", "gramos"),
    ideal: rel("azucar", "2 semanas", "ideal"),
    n25: rel("azucar", "2 semanas", "25"),
  },
  dientes: {
    acidez: rel("dientes", "Y su acidez", "acidez"),
    esmalte: rel("dientes", "Y su acidez", "esmalte"),
    dientes: rel("dientes", "Y su acidez", "dientes"),
  },
  abstinencia: {
    dia: rel("abstinencia", "1 mes", "día"),
    cabeza: rel("abstinencia", "1 mes", "cabeza"),
    cansancio: rel("abstinencia", "1 mes", "cansancio"),
  },
  dias: {
    abstinencia: rel("dias", "Es la", "abstinencia"),
    n2: rel("dias", "Es la", "2"),
    n9: rel("dias", "Es la", "9"),
    dias: rel("dias", "Es la", "días"),
  },
  consejos: {
    tarde: rel("consejos", "Si la tomas", "tarde"),
    alcohol: rel("consejos", "Si la tomas", "alcohol"),
  },
  final: {
    ninos: rel("final", "No es para", "niños"),
    corazon: rel("final", "No es para", "corazón"),
    latas: rel("final", "¿Cuántas", "latas"),
  },
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  cafeina: (p) => <TomaCafeina {...p} marcas={M.cafeina} />,
  corazon: (p) => <TomaCorazon {...p} marcas={M.corazon} />,
  tolerancia: (p) => <TomaTolerancia {...p} marcas={M.tolerancia} />,
  tarde: (p) => <TomaTarde {...p} marcas={M.tarde} />,
  azucar: (p) => <TomaAzucar {...p} marcas={M.azucar} />,
  dientes: (p) => <TomaDientes {...p} marcas={M.dientes} />,
  abstinencia: (p) => <TomaAbstinencia {...p} marcas={M.abstinencia} />,
  dias: (p) => <TomaDias {...p} marcas={M.dias} />,
  consejos: (p) => <TomaConsejos {...p} marcas={M.consejos} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  cafeina: "zoom",
  corazon: "desenfoque",
  tolerancia: "zoom",
  tarde: "desenfoque",
  azucar: "zoom",
  dientes: "desenfoque",
  abstinencia: "zoom",
  dias: "desenfoque",
  consejos: "zoom",
  final: "desenfoque",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  corazon: {
    titulo: "Corazón",
    lista: [{ texto: "Late más rápido", color: C_CORAZON }],
  },
  tarde: {
    titulo: "Por la tarde",
    lista: [{ texto: "Cafeína en sangre", color: C_CAFEINA }],
  },
  azucar: {
    titulo: "Azúcar",
    lista: [{ texto: "1 cubito = 1 gramo", color: C_AZUCAR }],
  },
  dias: {
    titulo: "Abstinencia",
    lista: [{ texto: "Luego se pasa", color: C_SANO }],
  },
};

const Superposicion: React.FC<{ tm: Toma }> = ({ tm }) => {
  const f = useCurrentFrame();
  const t = f / FPS_ENERGETICA;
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
  const t = f / FPS_ENERGETICA;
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
      <Cafeina tAbs={t} />
      <PanelCorazon tAbs={t} />
      <Tolerancia tAbs={t} />
      <PanelTarde tAbs={t} />
      <PanelAzucar tAbs={t} />
      <Dientes tAbs={t} />
      <Abstinencia tAbs={t} />
      <PanelDias tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoEnergetica: React.FC<{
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
  const fr = (s: number) => Math.round(s * FPS_ENERGETICA);
  const total = fr(DURACION_ENERGETICA);
  void escena;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TOMAS_ENERGETICA.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_ENERGETICA.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_ENERGETICA[i + 1];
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
            <TomaViva C={C} d={dur / FPS_ENERGETICA} />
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
      {audio && <Audio src={staticFile("energetica/mezcla.wav")} />}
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
  return <C t={f / FPS_ENERGETICA} d={d} />;
};
void momento;
