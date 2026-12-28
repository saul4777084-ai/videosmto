import React, { useState } from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { BarraRanking, CirculoMarcador, Estallido, Etiqueta, Flash, FlechaDibujada, TransicionNumero } from "../comun/MotionGraficos";
import {
  CAMBIOS,
  CLAVE,
  CLIP,
  CORTES,
  ETIQUETAS_RANKING,
  FINAL,
  FPS,
  INICIO_CIERRE,
  INICIOS,
  MOTION,
  MUSICA,
  Pieza,
  PREGUNTA,
  SONIDOS,
  Sticker,
  STICKERS,
  TARJETAS,
  TRAMOS,
  velocidad,
  VOZ,
} from "./montaje";
import alineado from "./tiempos.json";

export const DURACION_INVENTOS12 = Math.ceil(FINAL * FPS);
const fr = (s: number) => Math.round(s * FPS);
const LETRA = "Anton, 'Inter Display', sans-serif";

// Anton (OFL) para subtítulos y carteles, cargada antes del primer fotograma
let fuente: Promise<void> | null = null;
const cargarFuente = () => {
  if (!fuente) {
    const caras = ["anton-400", "anton-ext-400"].map(
      (n) => new FontFace("Anton", `url(${staticFile(`fuentes/${n}.woff2`)}) format("woff2")`),
    );
    fuente = Promise.all(caras.map((c) => c.load())).then((cs) => cs.forEach((c) => document.fonts.add(c)));
  }
  return fuente;
};

// golpe de zoom en cada corte, como en los edits de TikTok
function zoomCorte(t: number): number {
  const todos = [...CAMBIOS, ...CORTES];
  let ultimo = -10;
  for (const c of todos) if (c <= t && c > ultimo) ultimo = c;
  const d = (t - ultimo) * FPS;
  return interpolate(d, [0, 7], [1.09, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
}

const Clips: React.FC = () => {
  const frame = useCurrentFrame();
  const z = zoomCorte(frame / FPS);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
      {TRAMOS.map((t, i) => (
        <Sequence key={i} from={fr(t.de)} durationInFrames={fr(t.a) - fr(t.de)} premountFor={15}>
          <OffthreadVideo
            src={staticFile(CLIP)}
            muted
            trimBefore={Math.round(t.src * FPS)}
            playbackRate={velocidad(t)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// subtítulo de una sola palabra, centrado y en mayúsculas
const Subtitulo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const palabras = alineado.frases.flatMap((f) => f.texto.split(" ").map((p, k) => ({ p, t: f.palabras[k] })));
  let i = -1;
  palabras.forEach((x, k) => {
    if (x.t <= t) i = k;
  });
  if (i < 0 || t >= INICIO_CIERRE) return null;
  const actual = palabras[i];
  const siguiente = palabras[i + 1]?.t ?? actual.t + 0.6;
  if (t > Math.max(siguiente, actual.t + 0.3) + 0.5) return null; // silencio largo: se oculta
  const limpia = actual.p.replace(/[¿?¡!.,:;]/g, "");
  const clave = CLAVE.has(limpia.toLowerCase());
  const local = frame - fr(actual.t);
  const s = spring({ frame: local, fps: FPS, config: { damping: 11, stiffness: 260 }, from: 0.78, to: 1 });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 560 }}>
      <div
        style={{
          fontFamily: LETRA,
          fontSize: 118,
          color: clave ? "#ffe100" : "#ffffff",
          textTransform: "uppercase",
          letterSpacing: 2,
          transform: `scale(${s})`,
          WebkitTextStroke: "10px #000",
          paintOrder: "stroke fill",
          textShadow: "0 8px 0 rgba(0,0,0,0.85), 0 0 30px rgba(0,0,0,0.5)",
        }}
      >
        {limpia}
      </div>
    </AbsoluteFill>
  );
};

const Flecha: React.FC<{ tam: number }> = ({ tam }) => (
  <svg width={tam} height={tam} viewBox="0 0 100 100">
    <path d="M38 6 h24 v46 h20 L50 94 18 52 h20z" fill="#e8202a" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
  </svg>
);

const UnSticker: React.FC<{ s: Sticker }> = ({ s }) => {
  const frame = useCurrentFrame(); // local a su Sequence
  const dur = fr(s.hasta - s.t);
  const entra = spring({ frame, fps: FPS, config: { damping: 9, stiffness: 220 } });
  const sale = interpolate(frame, [dur - 5, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const vaiven = Math.sin(frame / 6) * 3; // se mueve un poco, como pegado a mano
  const bote = s.flecha ? Math.abs(Math.sin(frame / 4)) * -28 : 0;
  const tam = (s.tam ?? 140) * (s.emoji ? 1.35 : 1);
  return (
    <div
      style={{
        position: "absolute",
        left: `${s.x}%`,
        top: `${s.y}%`,
        transform: `translate(-50%, -50%) translateY(${bote}px) scale(${entra * sale}) rotate(${(s.giro ?? 0) + vaiven}deg)`,
      }}
    >
      {s.flecha ? (
        <Flecha tam={tam} />
      ) : s.emoji ? (
        <div style={{ fontSize: tam, lineHeight: 1, filter: "drop-shadow(0 0 0 #fff) drop-shadow(0 6px 10px rgba(0,0,0,0.6))" }}>
          <span style={{ WebkitTextStroke: "0" }}>{s.emoji}</span>
        </div>
      ) : (
        <div
          style={{
            fontFamily: LETRA,
            fontSize: tam,
            lineHeight: 1.05,
            padding: "10px 28px 14px",
            background: s.color,
            color: s.color === "#ffffff" ? "#111" : s.color === "#ffd400" ? "#111" : "#fff",
            border: "7px solid #fff",
            borderRadius: 22,
            whiteSpace: "nowrap",
            boxShadow: "0 10px 0 rgba(0,0,0,0.55), 0 12px 28px rgba(0,0,0,0.45)",
          }}
        >
          {s.texto}
        </div>
      )}
    </div>
  );
};

const UnaPieza: React.FC<{ p: Pieza }> = ({ p }) => {
  const d = Math.max(8, Math.min(fr(p.dur), fr(INICIO_CIERRE) - fr(p.t)));
  switch (p.tipo) {
    case "circulo":
      return <CirculoMarcador x={p.x!} y={p.y!} r={p.r!} dur={d} />;
    case "flecha":
      return <FlechaDibujada x1={p.x!} y1={p.y!} x2={p.x2!} y2={p.y2!} curva={p.curva} dur={d} />;
    case "etiqueta":
      return <Etiqueta x={p.x!} y={p.y!} texto={p.texto!} lado={p.lado} alto={p.alto} dur={d} />;
    case "estallido":
      return <Estallido x={p.x!} y={p.y!} r={p.r} />;
    case "flash":
      return <Flash />;
  }
};

// cierre: tres tarjetas con un trozo de cada cosa y la pregunta
const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#101014" }}>
      {TARJETAS.map((c, i) => {
        const e = spring({ frame: frame - i * 3, fps: FPS, config: { damping: 12, stiffness: 180 } });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 60,
              right: 60,
              top: (TARJETAS.length > 3 ? 255 : 330) + i * (TARJETAS.length > 5 ? 255 : TARJETAS.length > 3 ? 300 : 470),
              height: TARJETAS.length > 5 ? 235 : TARJETAS.length > 3 ? 280 : 430,
              borderRadius: 34,
              overflow: "hidden",
              border: "8px solid #fff",
              transform: `translateX(${(1 - e) * (i % 2 ? 1200 : -1200)}px) rotate(${i % 2 ? 1.5 : -1.5}deg)`,
              boxShadow: "0 14px 0 rgba(0,0,0,0.5)",
            }}
          >
            <OffthreadVideo
              src={staticFile(CLIP)}
              muted
              trimBefore={Math.round(c.src * FPS)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <div style={{ position: "absolute", left: 18, top: 14, fontFamily: LETRA, fontSize: TARJETAS.length > 3 ? 64 : 84, color: "#111", background: "#ffd400", padding: "0 22px", borderRadius: 16, border: "5px solid #fff" }}>
              {c.n}
            </div>
            <div style={{ position: "absolute", right: 20, bottom: 12, fontFamily: LETRA, fontSize: TARJETAS.length > 3 ? 50 : 56, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>
              {c.nombre}
            </div>
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          top: 120,
          width: "100%",
          textAlign: "center",
          fontFamily: LETRA,
          fontSize: 100,
          color: "#ffe100",
          WebkitTextStroke: "10px #000",
          paintOrder: "stroke fill",
          transform: `scale(${spring({ frame, fps: FPS, config: { damping: 10 } })})`,
        }}
      >
        {PREGUNTA}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 40,
          width: "100%",
          textAlign: "center",
          fontFamily: LETRA,
          fontSize: 70,
          color: "#fff",
          opacity: interpolate(frame, [30, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        💬 ¡TE LEO EN COMENTARIOS! 👇
      </div>
    </AbsoluteFill>
  );
};

export const ReelInventosJapon12: React.FC = () => {
  const [espera] = useState(() => delayRender("fuente Anton"));
  React.useEffect(() => {
    cargarFuente()
      .catch(() => undefined)
      .finally(() => continueRender(espera));
  }, [espera]);
  const total = DURACION_INVENTOS12;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile(VOZ)} volume={1} />
      <Audio
        src={staticFile(MUSICA)}
        durationInFrames={total}
        volume={(f) => 0.13 * interpolate(f, [total - 20, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      {SONIDOS.map(([s, efecto, v], i) => (
        <Sequence key={`s${i}`} from={Math.max(0, fr(s))} durationInFrames={fr(3)}>
          <Audio src={staticFile(`sfx/${efecto}.wav`)} volume={v} />
        </Sequence>
      ))}

      <Sequence durationInFrames={fr(INICIO_CIERRE)}>
        <Clips />
        {/* degradados para que se lean carteles y subtítulos */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.35) 100%)" }} />
      </Sequence>
      <Sequence from={fr(INICIO_CIERRE)}>
        <Cierre />
      </Sequence>

      {/* motion graphics */}
      {MOTION.map((p, i) => (
        <Sequence key={`m${i}`} from={fr(p.t)} durationInFrames={Math.max(8, Math.min(fr(p.dur), fr(INICIO_CIERRE) - fr(p.t)))}>
          <UnaPieza p={p} />
        </Sequence>
      ))}
      <Sequence from={fr(INICIOS[0])} durationInFrames={fr(INICIO_CIERRE) - fr(INICIOS[0])}>
        <BarraRanking inicios={INICIOS.map((x) => x - INICIOS[0])} fin={INICIO_CIERRE - INICIOS[0]} etiquetas={ETIQUETAS_RANKING} />
      </Sequence>
      {STICKERS.map((s, i) => (
        <Sequence key={`k${i}`} from={fr(s.t)} durationInFrames={Math.max(1, fr(s.hasta - s.t))}>
          <UnSticker s={s} />
        </Sequence>
      ))}
      <Subtitulo />
      {INICIOS.map((t, i) => (
        <Sequence key={`n${i}`} from={fr(t) - 8} durationInFrames={22}>
          <TransicionNumero n={`#${6 - i}`} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
