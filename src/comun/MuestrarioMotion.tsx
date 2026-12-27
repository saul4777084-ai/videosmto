// Muestrario de las piezas de MotionGraficos.tsx sobre trozos del clip de InventosJapon10.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile } from "remotion";
import { BarraRanking, CirculoMarcador, Estallido, Etiqueta, Flash, FlechaDibujada, TransicionNumero, useFuenteAnton } from "./MotionGraficos";

const FPS = 30;
const fr = (s: number) => Math.round(s * FPS);
const CLIP = "clips/inventos_japon10.mp4";
export const DURACION_MUESTRARIO_MOTION = fr(11);

const Trozo: React.FC<{ desde: number; hasta: number; src: number }> = ({ desde, hasta, src }) => (
  <Sequence from={fr(desde)} durationInFrames={fr(hasta - desde)}>
    <OffthreadVideo src={staticFile(CLIP)} muted trimBefore={fr(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </Sequence>
);

const Sonido: React.FC<{ t: number; e: string; v?: number }> = ({ t, e, v = 0.4 }) => (
  <Sequence from={fr(t)} durationInFrames={fr(2)}>
    <Audio src={staticFile(`sfx/${e}.wav`)} volume={v} />
  </Sequence>
);

export const MuestrarioMotion: React.FC = () => {
  useFuenteAnton();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Trozo desde={0} hasta={3.9} src={37.3} />
      <Trozo desde={3.9} hasta={7.4} src={26.4} />
      <Trozo desde={7.4} hasta={11} src={43.8} />

      {/* jabón: círculo + etiqueta */}
      <Sequence from={fr(0.9)} durationInFrames={fr(2.8)}><CirculoMarcador x={575} y={610} r={95} dur={fr(2.8)} /></Sequence>
      <Sequence from={fr(1.5)} durationInFrames={fr(2.2)}><Etiqueta x={575} y={600} texto="FOCA DENTRO" lado="izq" alto={-220} dur={fr(2.2)} /></Sequence>

      {/* bloc: flecha + estallido */}
      <Sequence from={fr(4.7)} durationInFrames={fr(2.6)}><FlechaDibujada x1={260} y1={1300} x2={700} y2={900} dur={fr(2.6)} /></Sequence>
      <Sequence from={fr(5.2)} durationInFrames={fr(1)}><Estallido x={760} y={860} r={170} /></Sequence>

      {/* almohada: flash + etiqueta */}
      <Sequence from={fr(7.4)} durationInFrames={8}><Flash /></Sequence>
      <Sequence from={fr(8.0)} durationInFrames={fr(2.9)}><Etiqueta x={620} y={1010} texto="A TU MEDIDA" lado="izq" alto={-260} dur={fr(2.9)} /></Sequence>

      <BarraRanking inicios={[0, 3.9, 7.4]} fin={11} etiquetas={["#3", "#2", "#1"]} />

      {/* transiciones de número */}
      <Sequence durationInFrames={22}><TransicionNumero n="#3" /></Sequence>
      <Sequence from={fr(3.9) - 8} durationInFrames={22}><TransicionNumero n="#2" /></Sequence>
      <Sequence from={fr(7.4) - 8} durationInFrames={22}><TransicionNumero n="#1" /></Sequence>

      <Sonido t={0} e="whoosh" />
      <Sonido t={3.65} e="whoosh" />
      <Sonido t={7.15} e="whoosh" />
      <Sonido t={0.1} e="golpe" v={0.35} />
      <Sonido t={3.75} e="golpe" v={0.35} />
      <Sonido t={7.25} e="golpe" v={0.35} />
      <Sonido t={0.9} e="lapiz" v={0.35} />
      <Sonido t={1.6} e="pop" />
      <Sonido t={4.7} e="swoosh" v={0.35} />
      <Sonido t={5.2} e="brillo" />
      <Sonido t={7.4} e="camara" v={0.35} />
      <Sonido t={8.1} e="pop" />
      <Audio src={staticFile("sfx/musica_pop.wav")} volume={0.15} />
    </AbsoluteFill>
  );
};
