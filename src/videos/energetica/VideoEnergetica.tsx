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
  Trago,
  PanelSangre,
  Insulina,
  Cafeina,
  PanelReceptores,
  PanelCorazon,
  Tolerancia,
  PanelTarde,
  Sueno,
  PanelAzucar,
  Higado,
  Dientes,
  Libres,
  Abstinencia,
  PanelDias,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import { C_AZUCAR, C_CAFEINA, C_CORAZON, C_SANO } from "./objetos";
import {
  PropsToma,
  TomaAzucar,
  TomaBoca,
  TomaCabeza,
  TomaCerebro,
  TomaConsejos,
  TomaDias,
  TomaEstomago,
  TomaFinal,
  TomaHigado,
  TomaInsulina,
  TomaIntro,
  TomaLatido,
  TomaLibres,
  TomaNeuronas,
  TomaNoche,
  TomaReceptores,
  TomaSueno,
  TomaTrago,
  TomaVaso,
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
  trago: {
    esofago: rel("trago", "10 minutos", "esófago"),
    estomago: rel("trago", "10 minutos", "estómago"),
  },
  estomago: {
    sangre: rel("estomago", "Desde ahí", "sangre"),
  },
  vaso: {
    sube: rel("vaso", "Tu azúcar", "sube"),
  },
  insulina: {
    insulina: rel("insulina", "Tu azúcar", "insulina"),
    celulas: rel("insulina", "Tu azúcar", "células"),
  },
  cerebro: {
    alto: rel("cerebro", "1 hora", "alto"),
    cerebro: rel("cerebro", "1 hora", "cerebro"),
  },
  receptores: {
    adenosina: rel("receptores", "Allí", "adenosina"),
    cansado: rel("receptores", "Allí", "cansado"),
    ocupa: rel("receptores", "La cafeína ocupa", "ocupa"),
    notas: rel("receptores", "La cafeína ocupa", "notas"),
  },
  latido: {
    adrenalina: rel("latido", "Además", "adrenalina"),
    rapido: rel("latido", "Además", "rápido"),
    tension: rel("latido", "Además", "tensión"),
  },
  neuronas: {
    fabrica: rel("neuronas", "1 semana", "fabrica"),
    encajar: rel("neuronas", "Así", "encajar"),
    menos: rel("neuronas", "Así", "menos"),
  },
  noche: {
    tarde: rel("noche", "Y si la", "tarde"),
    horas: rel("noche", "Y si la", "horas"),
    mitad: rel("noche", "Y si la", "mitad"),
    sangre: rel("noche", "Y si la", "sangre"),
  },
  sueno: {
    ligero: rel("sueno", "Por eso", "ligero"),
    corto: rel("sueno", "Por eso", "corto"),
  },
  azucar: {
    gramos: rel("azucar", "2 semanas", "gramos"),
    ideal: rel("azucar", "2 semanas", "ideal"),
    n25: rel("azucar", "2 semanas", "25"),
  },
  higado: {
    higado: rel("higado", "Si no lo", "hígado"),
    grasa: rel("higado", "Si no lo", "grasa"),
  },
  boca: {
    bacterias: rel("boca", "Y en tu boca", "bacterias"),
    acido: rel("boca", "Y en tu boca", "ácido"),
    esmalte: rel("boca", "Y en tu boca", "esmalte"),
  },
  libres: {
    no: rel("libres", "1 mes", "no"),
    libres: rel("libres", "1 mes", "libres"),
  },
  cabeza: {
    dolor: rel("cabeza", "Llegan", "dolor"),
    cansancio: rel("cabeza", "Llegan", "cansancio"),
    humor: rel("cabeza", "Llegan", "humor"),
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
  trago: (p) => <TomaTrago {...p} marcas={M.trago} />,
  estomago: (p) => <TomaEstomago {...p} marcas={M.estomago} />,
  vaso: (p) => <TomaVaso {...p} marcas={M.vaso} />,
  insulina: (p) => <TomaInsulina {...p} marcas={M.insulina} />,
  cerebro: (p) => <TomaCerebro {...p} marcas={M.cerebro} />,
  receptores: (p) => <TomaReceptores {...p} marcas={M.receptores} />,
  latido: (p) => <TomaLatido {...p} marcas={M.latido} />,
  neuronas: (p) => <TomaNeuronas {...p} marcas={M.neuronas} />,
  noche: (p) => <TomaNoche {...p} marcas={M.noche} />,
  sueno: (p) => <TomaSueno {...p} marcas={M.sueno} />,
  azucar: (p) => <TomaAzucar {...p} marcas={M.azucar} />,
  higado: (p) => <TomaHigado {...p} marcas={M.higado} />,
  boca: (p) => <TomaBoca {...p} marcas={M.boca} />,
  libres: (p) => <TomaLibres {...p} marcas={M.libres} />,
  cabeza: (p) => <TomaCabeza {...p} marcas={M.cabeza} />,
  dias: (p) => <TomaDias {...p} marcas={M.dias} />,
  consejos: (p) => <TomaConsejos {...p} marcas={M.consejos} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  trago: "zoom",
  estomago: "desenfoque",
  vaso: "zoom",
  insulina: "desenfoque",
  cerebro: "zoom",
  receptores: "desenfoque",
  latido: "zoom",
  neuronas: "desenfoque",
  noche: "zoom",
  sueno: "desenfoque",
  azucar: "zoom",
  higado: "desenfoque",
  boca: "zoom",
  libres: "desenfoque",
  cabeza: "zoom",
  dias: "desenfoque",
  consejos: "zoom",
  final: "desenfoque",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  estomago: {
    titulo: "Estómago",
    lista: [{ texto: "Azúcar", color: C_AZUCAR }, { texto: "Cafeína", color: C_CAFEINA }],
  },
  vaso: {
    titulo: "Tu sangre",
    lista: [{ texto: "Glucosa", color: "#9af0ff" }, { texto: "Fructosa", color: "#ffa23a" }, { texto: "Glóbulos rojos", color: C_CORAZON }],
  },
  receptores: {
    titulo: "Neurona",
    lista: [{ texto: "Adenosina (cansancio)", color: "#9a8aff" }, { texto: "Cafeína", color: "#ffb347" }],
  },
  latido: {
    titulo: "Corazón",
    lista: [{ texto: "Adrenalina", color: "#ff5a4a" }],
  },
  noche: {
    titulo: "Por la tarde",
    lista: [{ texto: "Cafeína en sangre", color: "#ffb347" }],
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
      <Trago tAbs={t} />
      <PanelSangre tAbs={t} />
      <Insulina tAbs={t} />
      <Cafeina tAbs={t} />
      <PanelReceptores tAbs={t} />
      <PanelCorazon tAbs={t} />
      <Tolerancia tAbs={t} />
      <PanelTarde tAbs={t} />
      <Sueno tAbs={t} />
      <PanelAzucar tAbs={t} />
      <Higado tAbs={t} />
      <Dientes tAbs={t} />
      <Libres tAbs={t} />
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
