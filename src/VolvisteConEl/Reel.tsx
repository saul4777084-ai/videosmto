// «Felicidades, volviste con él»: película 3D con imágenes animadas (scripts/animar_imagen.py), rótulos y voz de mujer.
import { Audio } from "@remotion/media";
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ANTON, Barras, Chat, Confeti, Dia, Ficha, Monedas, muelle, Neon, Pop, Sello, Zetas } from "./Rotulos";
import tiempos from "./tiempos.json";
import { DURACION, Entrada, TOMAS } from "./tomas";

const ap = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const F = (s: number) => Math.round(s * 30);
export const DURACION_VOLVISTE = F(DURACION);
const SOLAPE = 7;

const useFuentes = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    const c = (n: string, a: string, w: string) => new FontFace(n, `url(${staticFile(`fuentes/${a}.woff2`)}) format("woff2")`, { weight: w }).load();
    Promise.all([c("Anton", "anton-400", "400"), c("Mont", "montserrat-latin-700-normal", "700"), c("Mont", "montserrat-latin-800-normal", "800"), c("Mont", "montserrat-latin-900-normal", "900")])
      .then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(h); });
  }, [h]);
};

const Plano: React.FC<{ id: string; entra?: Entrada; signo: number }> = ({ id, entra = "corte", signo }) => {
  const f = useCurrentFrame();
  const q = interpolate(f, [0, SOLAPE], [0, 1], ap), s = 1 - (1 - q) ** 3;
  const st: React.CSSProperties =
    entra === "latigo" ? { transform: `translateX(${signo * (1 - s) * 100}%)`, filter: q < 1 ? `blur(${(1 - q) * 14}px)` : undefined }
    : entra === "zoom" ? { transform: `scale(${1 + (1 - s) * 0.45})`, opacity: Math.min(1, q * 2.4), filter: q < 1 ? `blur(${(1 - q) * 12}px)` : undefined }
    : entra === "fundido" ? { opacity: interpolate(f, [0, SOLAPE], [0, 1], ap) }
    : { transform: `scale(${1 + 0.05 * (1 - s)})` };
  return (
    <AbsoluteFill style={st}>
      <OffthreadVideo src={staticFile(`volviste/tomas/${id}.mp4`)} muted style={{ width: "100%", height: "100%" }} />
      {entra === "flash" && f < 8 && <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 8], [0.95, 0], ap) }} />}
    </AbsoluteFill>
  );
};

// palabras en dorado: [frase, índices]
const CLAVES: Record<number, number[]> = { 0: [1, 5, 6, 7, 13, 14], 1: [11, 20, 21, 22], 2: [5, 13], 3: [7, 8, 9, 10, 11, 18, 19], 4: [2, 3, 15, 16, 17], 5: [9, 17, 23, 24], 6: [10, 17, 24], 7: [2, 12, 18], 8: [6, 7, 15, 12, 13, 14], 9: [3, 9, 10, 11] };
type Pal = { w: string; t: number; oro: boolean };
const BLOQUES: Pal[][] = tiempos.frases.flatMap((fr, k) => {
  const ps = fr.texto.split(" ").map((w, i) => ({ w, t: fr.palabras[i], oro: CLAVES[k]?.includes(i) ?? false }));
  const out: Pal[][] = []; let b: Pal[] = [];
  ps.forEach((p, i) => {
    b.push(p); const largo = b.map((x) => x.w).join(" ").length, sig = ps[i + 1]?.w.length ?? 0;
    if (/[.,:?!»…]$/.test(p.w) || largo + sig > 19 || b.length >= 4) { out.push(b); b = []; }
  });
  if (b.length) out.push(b);
  return out;
});
const Subs: React.FC<{ f: number }> = ({ f }) => {
  const s = f / 30, i = BLOQUES.filter((x) => s >= x[0].t - 0.04).length - 1; if (i < 0) return null;
  const b = BLOQUES[i], sig = BLOQUES[i + 1]?.[0].t ?? 99, ult = b[b.length - 1].t + 1.1; if (s > Math.min(sig, ult)) return null;
  const e = muelle(f - F(b[0].t), 13, 0.45);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: s >= 65.08 && s < 68.62 ? 250 : 1395, textAlign: "center", transform: `translateY(${(1 - e) * 26}px) scale(${0.86 + 0.14 * e})`, font: `400 104px ${ANTON}`, lineHeight: 1.16, textTransform: "uppercase", letterSpacing: 1 }}>
      {b.map((p, k) => {
        const on = s >= p.t - 0.04, m = muelle(f - F(p.t), 9, 0.4), txt = p.w.replace(/[«»]/g, "");
        return <span key={k} style={{ display: "inline-block", margin: "0 13px", color: p.oro ? "#ffd23f" : "#fff", opacity: on ? 1 : 0.38, WebkitTextStroke: "18px #1c0626", paintOrder: "stroke fill", transform: `scale(${on ? 0.9 + 0.1 * m : 0.9}) rotate(${p.oro ? -2 * m : 0}deg)`, filter: p.oro ? "drop-shadow(0 0 18px rgba(255,190,40,.55))" : undefined }}>{txt}</span>;
      })}
    </div>
  );
};

const Oro: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#ffd23f" }}>{children}</span>;

const Encima: React.FC<{ f: number }> = ({ f }) => {
  const d = (s: number) => f - F(s), dur = (a: number, b: number) => F(b) - F(a);
  return (
    <AbsoluteFill>
      {/* 1 · felicidades */}
      {f < F(4.3) && <Confeti f={f} />}
      <Sello f={d(3.2)} fin={dur(3.2, 4.26)} x={540} y={1130} texto="5.ª VEZ" tam={170} giro={-9} color="#ffd23f" />
      {/* 2 · 44 % */}
      <Pop f={d(11.44)} fin={dur(11.44, 13.86)} x={540} y={470}><div style={{ font: `400 470px ${ANTON}`, color: "#ffd23f", WebkitTextStroke: "26px #1c0626", paintOrder: "stroke fill", lineHeight: 1, filter: "drop-shadow(0 0 50px rgba(255,170,40,.6))" }}>{Math.round(interpolate(d(11.44), [0, 16], [0, 44], ap))}%</div></Pop>
      <Ficha f={d(11.9)} fin={dur(11.9, 13.86)} x={540} y={805} tam={34}>Encuesta a jóvenes, EE. UU. (Halpern-Meekin, 2013)</Ficha>
      {/* 3 · tragamonedas */}
      <Neon f={d(18.9)} fin={dur(18.9, 21.3)} x={215} y={330} texto="MI EX" tam={118} />
      {/* 4 · lunes, martes, miércoles */}
      <Dia f={d(21.42)} fin={dur(21.42, 23.2)} dia="LUNES" n="1" />
      <Chat f={d(21.75)} fin={dur(21.75, 23.2)} x={650} y={1215} texto="¿Llegaste bien? 🥰" hora="8:15 p. m." visto={F(22.45) - F(21.75)} />
      <Dia f={d(23.32)} fin={dur(23.32, 24.9)} dia="MARTES" n="2" />
      <Chat f={d(23.55)} fin={dur(23.55, 24.9)} x={700} y={1215} texto="¿Hola? 🙂" hora="9:50 p. m." visto={F(24.22) - F(23.55)} />
      <Dia f={d(25.02)} fin={dur(25.02, 27.88)} dia="MIÉRCOLES" n="3" />
      <Chat f={d(26.02)} fin={dur(26.02, 27.88)} x={470} y={1200} mio={false} texto="mi vida, te extraño 🥺" hora="2:07 a. m." tam={64} />
      <Pop f={d(27.92)} fin={dur(27.92, 29.5)} x={540} y={215} giro={-4}><div style={{ font: `400 215px ${ANTON}`, color: "#ffe14d", WebkitTextStroke: "30px #b3125c", paintOrder: "stroke fill", transform: `scale(${1 + 0.04 * Math.sin(f * 0.9)})`, filter: "drop-shadow(0 0 40px rgba(255,80,160,.9))" }}>¡PREMIO!</div></Pop>
      {f > F(27.88) && f < F(29.6) && <Monedas f={d(27.9)} n={34} fuente={[210, 1000]} dur={60} />}
      <Ficha f={d(29.95)} fin={dur(29.95, 31.05)} x={540} y={170} tam={54}>Dignidad: <Oro>{f < F(30.45) ? "2 monedas" : "1 moneda"}</Oro> 🪙</Ficha>
      {/* 5 · refuerzo intermitente */}
      <Neon f={d(31.76)} fin={dur(31.76, 37.3)} x={540} y={235} texto="REFUERZO" tam={150} marco={false} color="#38c8ff" />
      <Neon f={d(32.32)} fin={dur(32.32, 37.3)} x={540} y={405} texto="INTERMITENTE" tam={150} marco={false} />
      {/* 6 · aburrido / misterioso */}
      <Chat f={d(37.7)} fin={dur(37.7, 40.05)} x={420} y={215} mio={false} texto="¡Buenos días! ¿Ya comiste? 😊" hora="8:00 a. m." tam={42} />
      <Chat f={d(38.5)} fin={dur(38.5, 40.05)} x={330} y={372} mio={false} texto="Te llevo sopa 🍲" hora="8:01 a. m." tam={42} />
      <Sello f={d(39.55)} fin={dur(39.55, 40.05)} x={540} y={1190} texto="ABURRIDO" color="#dfe6f2" tam={130} giro={6} />
      <Chat f={d(40.5)} fin={dur(40.5, 42.7)} x={690} y={270} texto="¿Estás ahí?" hora="11:40 p. m." visto={F(41.05) - F(40.5)} tam={52} />
      <Sello f={d(41.72)} fin={dur(41.72, 45.05)} x={540} y={1190} texto="MISTERIOSO" color="#b98cff" tam={130} tachado={F(43.0) - F(41.72)} />
      {f > F(45.05) && f < F(46.75) && <Zetas f={d(45.1)} x={720} y={760} />}
      {/* 7 · cerebro */}
      <Ficha f={d(49.8)} fin={dur(49.8, 52.2)} x={540} y={250} tam={52}>Zonas de la adicción: <Oro>ENCENDIDAS</Oro></Ficha>
      <Ficha f={d(50.4)} fin={dur(50.4, 52.2)} x={540} y={360} tam={32}>Resonancia a 15 personas (Fisher y otros, 2010)</Ficha>
      <Pop f={d(52.6)} fin={dur(52.6, 55.28)} x={540} y={290} giro={-2}><div style={{ background: "#fff8e6", color: "#2b0f33", borderRadius: 26, padding: "20px 54px 28px", textAlign: "center", boxShadow: "0 24px 60px rgba(0,0,0,.5)", border: "8px solid #e8287b" }}><div style={{ font: `400 104px ${ANTON}`, letterSpacing: 2, lineHeight: 1.15 }}>EX ANÓNIMAS</div><div style={{ font: "800 42px Mont" }}>Grupo de apoyo · hoy 7 p. m.</div></div></Pop>
      {/* 8 · buena noticia */}
      <Barras f={d(56.75)} fin={dur(56.75, 59.92)} x={540} y={262} />
      <Ficha f={d(60.6)} fin={dur(60.6, 62.55)} x={540} y={170} tam={54}>Monedas gastadas hoy: <Oro>0</Oro> 👑</Ficha>
      {/* 9 · la casa */}
      <Neon f={d(64.16)} fin={dur(64.16, 65.08)} x={540} y={280} texto="GANA LA CASA" tam={140} color="#ffb52e" />
      <Chat f={d(65.7)} fin={dur(65.7, 68.62)} x={600} y={1130} texto="¿Y entonces? 🥺" hora="3:12 a. m." visto={F(67.1) - F(65.7)} tam={64} />
      {/* 10 · etiqueta */}
      <Pop f={d(69.6)} x={540} y={1215} giro={-3}><div style={{ font: `400 88px ${ANTON}`, color: "#fff", background: "linear-gradient(120deg,#e8287b,#8b3df0)", borderRadius: 40, padding: "14px 56px 24px", boxShadow: "0 24px 60px rgba(0,0,0,.45)", textAlign: "center", lineHeight: 1.12, transform: `scale(${1 + 0.02 * Math.sin(f * 0.25)})` }}>ETIQUETA A ESA AMIGA 👇</div></Pop>
    </AbsoluteFill>
  );
};

// [segundo, efecto, volumen]
const SONIDOS: [number, string, number][] = [
  [0, "exito", 0.4], [0.05, "puff", 0.4], [3.2, "golpe", 0.6], [4.22, "swoosh", 0.4], [5.55, "puff", 0.35], [6.6, "brillo", 0.35], [7.52, "whoosh", 0.35], [9.68, "camara", 0.2],
  [11.44, "subida", 0.22], [11.9, "ding", 0.35], [13.86, "whoosh", 0.35], [18.34, "metal", 0.35], [18.9, "rayo", 0.18], [21.26, "swoosh", 0.35], [21.75, "pop", 0.45], [22.45, "tic", 0.6],
  [23.16, "swoosh", 0.35], [23.55, "pop", 0.45], [24.22, "tic", 0.6], [24.86, "swoosh", 0.35], [26.0, "notificacion", 0.55], [27.9, "exito", 0.55], [27.95, "caja_registradora", 0.45], [28.2, "moneda", 0.5], [28.55, "moneda", 0.4], [28.9, "moneda", 0.35],
  [29.5, "whoosh", 0.3], [30.45, "moneda", 0.6], [31.02, "swoosh", 0.35], [31.1, "proyector", 0.3], [31.76, "rayo", 0.14], [32.32, "rayo", 0.14], [33.95, "proyector", 0.3], [33.28, "ding", 0.25], [36.25, "metal", 0.2], [36.6, "ding", 0.3],
  [37.32, "swoosh", 0.35], [37.7, "notificacion", 0.4], [38.5, "notificacion", 0.35], [39.55, "golpe", 0.5], [40.02, "viento", 0.25], [40.5, "pop", 0.4], [41.05, "tic", 0.6], [41.72, "golpe", 0.55], [43.0, "lapiz", 0.6], [45.02, "camara", 0.25], [45.15, "ronquido", 0.75],
  [46.66, "whoosh", 0.35], [48.1, "latido", 0.5], [49.4, "latido", 0.5], [49.8, "alarma", 0.13], [52.16, "swoosh", 0.35], [52.6, "campana", 0.2], [55.24, "magia", 0.35], [56.8, "burbujas", 0.18], [59.88, "swoosh", 0.35], [60.6, "ding", 0.3], [61.8, "moneda", 0.35],
  [62.5, "whoosh", 0.3], [62.7, "caja_registradora", 0.35], [64.16, "rayo", 0.16], [65.05, "caida", 0.25], [65.7, "pop", 0.45], [67.1, "tic", 0.75], [68.6, "brillo", 0.4], [69.6, "pop", 0.5], [72.3, "exito", 0.25],
];

export const Volviste: React.FC = () => {
  const f = useCurrentFrame();
  useFuentes();
  return (
    <AbsoluteFill style={{ background: "#12041c" }}>
      {TOMAS.map((t, i) => {
        const a = F(t.t), b = i + 1 < TOMAS.length ? F(TOMAS[i + 1].t) + (TOMAS[i + 1].entra === "corte" || TOMAS[i + 1].entra === "flash" ? 0 : SOLAPE) : DURACION_VOLVISTE;
        return <Sequence key={t.id} from={a} durationInFrames={b - a}><Plano id={t.id} entra={i ? t.entra : undefined} signo={i % 2 ? 1 : -1} /></Sequence>;
      })}
      <AbsoluteFill style={{ background: "linear-gradient(rgba(12,2,22,.42), rgba(12,2,22,0) 24%, rgba(12,2,22,0) 62%, rgba(12,2,22,.55))" }} />
      <Encima f={f} />
      <Subs f={f} />
      <Audio src={staticFile("voz/volviste.mp3")} />
      <Audio src={staticFile("volviste/musica.mp3")} volume={0.3} />
      {SONIDOS.map(([s, e, v], i) => <Sequence key={i} from={F(s)} durationInFrames={e === "ronquido" ? 48 : 75} layout="none"><Audio src={staticFile(`sfx/${e}.wav`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
