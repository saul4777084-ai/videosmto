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
  PanelLectura,
  Calma,
  PanelHistoria,
  Recuerda,
  PanelPalabras,
  Lugar,
  PanelEstudio,
  PanelHoras,
  Consejos,
} from "./hud";
import plan from "./plan.json";
import tiempos from "./tiempos.json";
import { C_ACENTO, C_CEREBRO } from "./objetos";
import {
  PropsToma,
  TomaAtencion,
  TomaCalma,
  TomaConsejos,
  TomaEstudio,
  TomaFinal,
  TomaHoras,
  TomaIntro,
  TomaLetras,
  TomaLugar,
  TomaPalabras,
  TomaRecuerda,
} from "./tomas";

/**
 * "¿Qué le pasa a tu cerebro si lees 20 minutos al día durante 30 días?" — vídeo vertical 1080×1920, 30 fps.
 * Escenas, frases y subtítulos salen de tiempos.json (tools/tiempos_leer.py, con la duración real
 * de la locución); las tomas, de plan.json, ancladas a palabras de la voz. Los instantes de cada
 * animación también se calculan a partir de las palabras.
 * Con `audio` se reproduce la mezcla final (public/leer/mezcla.wav) para revisarla en el Studio.
 */

export const FPS_LEER = 30;
export const DURACION_LEER = tiempos.duracion;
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
export const TOMAS_LEER: Toma[] = tiempos.escenas.flatMap((e) => {
  const lista = (plan.escenas as Record<string, Paso[]>)[e.id];
  return lista.map((x, i) => ({
    escena: e.id,
    toma: x.toma,
    inicio: inicioPaso(e, x),
    fin: i + 1 < lista.length ? inicioPaso(e, lista[i + 1]) : e.fin,
  }));
});
const inicioToma = (id: string) =>
  TOMAS_LEER.find((x) => x.toma === id)!.inicio;
/** Segundo (relativo al inicio de la toma) en que se dice una palabra. */
const rel = (toma: string, frase: string, palabra: string) =>
  momento(frase, palabra) - inicioToma(toma);

export const M = {
  intro: {
    cerebro: rel("intro", "¿Qué le pasa", "cerebro"),
    libro: rel("intro", "Solo tú", "libro"),
    dentro: rel("intro", "Solo tú", "dentro"),
  },
  letras: {
    leer: rel("letras", "1 día", "leer"),
    letras: rel("letras", "1 día", "letras"),
    sonidos: rel("letras", "1 día", "sonidos"),
    palabras: rel("letras", "1 día", "palabras"),
    imagenes: rel("letras", "1 día", "imágenes"),
  },
  calma: {
    movil: rel("calma", "Y mientras", "móvil"),
    calma: rel("calma", "Y mientras", "calma"),
  },
  atencion: {
    historia: rel("atencion", "1 semana", "historia"),
    atencion: rel("atencion", "1 semana", "atención"),
    memoria: rel("atencion", "1 semana", "memoria"),
  },
  recuerda: {
    personajes: rel("recuerda", "Recuerdas", "personajes"),
    lugares: rel("recuerda", "Recuerdas", "lugares"),
    antes: rel("recuerda", "Recuerdas", "antes"),
  },
  palabras: {
    palabras: rel("palabras", "2 semanas", "palabras"),
    nuevas: rel("palabras", "2 semanas", "nuevas"),
    cuenta: rel("palabras", "2 semanas", "cuenta"),
  },
  lugar: {
    practicas: rel("lugar", "Y practicas", "practicas"),
    lugar: rel("lugar", "Y practicas", "lugar"),
    personas: rel("lugar", "Y practicas", "personas"),
  },
  estudio: {
    estudio: rel("estudio", "1 mes", "estudio"),
    doce: rel("estudio", "1 mes", "12"),
    libros: rel("estudio", "1 mes", "libros"),
    anos: rel("estudio", "1 mes", "años más"),
  },
  horas: {
    mes: rel("horas", "Y en un mes", "mes"),
    diez: rel("horas", "Y en un mes", "10"),
    libros: rel("horas", "Y en un mes", "libros"),
  },
  consejos: {
    tranquilo: rel("consejos", "Busca", "tranquilo"),
    movil: rel("consejos", "Busca", "móvil"),
    lejos: rel("consejos", "Busca", "lejos"),
  },
  final: {
    guste: rel("final", "Lee lo que", "guste"),
    libro: rel("final", "¿Qué libro", "libro"),
  },
};

export const TOMAS: Record<string, React.FC<PropsToma>> = {
  intro: (p) => <TomaIntro {...p} marcas={M.intro} />,
  letras: (p) => <TomaLetras {...p} marcas={M.letras} />,
  calma: (p) => <TomaCalma {...p} marcas={M.calma} />,
  atencion: (p) => <TomaAtencion {...p} marcas={M.atencion} />,
  recuerda: (p) => <TomaRecuerda {...p} marcas={M.recuerda} />,
  palabras: (p) => <TomaPalabras {...p} marcas={M.palabras} />,
  lugar: (p) => <TomaLugar {...p} marcas={M.lugar} />,
  estudio: (p) => <TomaEstudio {...p} marcas={M.estudio} />,
  horas: (p) => <TomaHoras {...p} marcas={M.horas} />,
  consejos: (p) => <TomaConsejos {...p} marcas={M.consejos} />,
  final: (p) => <TomaFinal {...p} marcas={M.final} />,
};

/** Transición con la que entra cada toma. */
/** Transición con la que entra cada toma. */
const ENTRADA: Record<string, Transicion> = {
  letras: "zoom",
  calma: "desenfoque",
  atencion: "zoom",
  recuerda: "desenfoque",
  palabras: "zoom",
  lugar: "desenfoque",
  estudio: "zoom",
  horas: "desenfoque",
  consejos: "zoom",
  final: "desenfoque",
};

/** Etiquetas de lo que se ve en cada toma (las tomas con chips a la izquierda no llevan). */
const ETIQUETAS: Record<string, { titulo?: string; lista: Etiqueta[] }> = {
  letras: {
    titulo: "Cerebro",
    lista: [{ texto: "Letras → ideas", color: C_CEREBRO }],
  },
  atencion: {
    titulo: "Historia",
    lista: [{ texto: "Atención y memoria", color: C_ACENTO }],
  },
  estudio: {
    titulo: "Lectores de libros",
    lista: [{ texto: "12 años de seguimiento", color: C_ACENTO }],
  },
};

const Superposicion: React.FC<{ tm: Toma }> = ({ tm }) => {
  const f = useCurrentFrame();
  const t = f / FPS_LEER;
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
  const t = f / FPS_LEER;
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
      <PanelLectura tAbs={t} />
      <Calma tAbs={t} />
      <PanelHistoria tAbs={t} />
      <Recuerda tAbs={t} />
      <PanelPalabras tAbs={t} />
      <Lugar tAbs={t} />
      <PanelEstudio tAbs={t} />
      <PanelHoras tAbs={t} />
      <Consejos tAbs={t} />
      {subtitulos && <Subtitulos tAbs={t} />}
    </AbsoluteFill>
  );
};

export const VideoLeer: React.FC<{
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
  const fr = (s: number) => Math.round(s * FPS_LEER);
  const total = fr(DURACION_LEER);
  void escena;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {TOMAS_LEER.map((tm, i) => {
        const C = TOMAS[tm.toma];
        const ultimo = i === TOMAS_LEER.length - 1;
        const desde = fr(tm.inicio);
        const dur = fr(tm.fin) - desde + (ultimo ? 0 : OV);
        const sig = TOMAS_LEER[i + 1];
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
            <TomaViva C={C} d={dur / FPS_LEER} />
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
      {audio && <Audio src={staticFile("leer/mezcla.wav")} />}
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
  return <C t={f / FPS_LEER} d={d} />;
};
void momento;
