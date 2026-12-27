// Motion graphics reutilizables para los reels editados a partir de clips (estilo InventosJapon).
// Todas las piezas usan el frame LOCAL de su <Sequence>, así que se colocan con <Sequence from={...}>.
// Coordenadas en píxeles del lienzo 1080x1920. Muestrario: composición «MuestrarioMotion».
import React from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
const LETRA = "Anton, 'Inter Display', sans-serif"; // la fuente la carga cada Reel antes del primer fotograma

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const AMARILLO = "#ffd400";
const ROJO = "#e8202a";

// ── 1. Transición de número: barras de color que barren la pantalla y un «#N» gigante que golpea ──
export const TransicionNumero: React.FC<{ n: string; colores?: string[]; dur?: number }> = ({
  n,
  colores = [AMARILLO, ROJO, "#111"],
  dur = 22,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const golpe = spring({ frame: f - 3, fps, config: { damping: 10, stiffness: 240 }, from: 2.4, to: 1 });
  const salida = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {colores.map((c, i) => {
        // cada barra entra por la izquierda y sale por la derecha, desfasadas
        const x = interpolate(f, [i * 2, i * 2 + 8, dur - 8 + i * 2, dur + i * 2], [-130, 0, 0, 130], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: "-20%",
              width: "140%",
              top: `${10 + i * 28}%`,
              height: "30%",
              background: c,
              transform: `translateX(${x}%) skewY(-8deg)`,
            }}
          />
        );
      })}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            fontFamily: LETRA,
            fontSize: 520,
            color: "#fff",
            WebkitTextStroke: "18px #000",
            paintOrder: "stroke fill",
            transform: `scale(${golpe * salida}) rotate(-6deg)`,
            opacity: f < 3 ? 0 : 1,
            textShadow: "0 24px 0 rgba(0,0,0,0.6)",
          }}
        >
          {n}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── 2. Círculo dibujado a mano alrededor de algo del vídeo ──
export const CirculoMarcador: React.FC<{ x: number; y: number; r: number; color?: string; dur?: number }> = ({
  x,
  y,
  r,
  color = AMARILLO,
  dur = 60,
}) => {
  const f = useCurrentFrame();
  const traza = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sale = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  const pulso = 1 + Math.sin(f / 5) * 0.02;
  // óvalo algo irregular que da vuelta y pico, como hecho con rotulador
  const pts: string[] = [];
  for (let k = 0; k <= 64; k++) {
    const a = (k / 64) * Math.PI * 2.15 - Math.PI / 2;
    const rr = r * (1 + 0.05 * Math.sin(a * 3 + 1));
    pts.push(`${(Math.cos(a) * rr * 1.12).toFixed(1)},${(Math.sin(a) * rr * 0.9).toFixed(1)}`);
  }
  const largo = 2 * Math.PI * r * 1.2;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: sale }} width={1080} height={1920}>
      <g transform={`translate(${x} ${y}) scale(${pulso}) rotate(-8)`}>
        <polyline points={pts.join(" ")} fill="none" stroke="#000" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={largo} strokeDashoffset={largo * (1 - traza)} opacity={0.5} />
        <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={largo} strokeDashoffset={largo * (1 - traza)} />
      </g>
    </svg>
  );
};

// ── 3. Flecha que se dibuja desde (x1,y1) hasta la punta (x2,y2), con curva ──
export const FlechaDibujada: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; dur?: number; curva?: number }> = ({
  x1,
  y1,
  x2,
  y2,
  color = "#fff",
  dur = 60,
  curva = 0.3,
}) => {
  const f = useCurrentFrame();
  const traza = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const punta = spring({ frame: f - 10, fps: 30, config: { damping: 9, stiffness: 260 } });
  const sale = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  const mx = (x1 + x2) / 2 - (y2 - y1) * curva;
  const my = (y1 + y2) / 2 + (x2 - x1) * curva;
  const d = `M${x1},${y1} Q${mx},${my} ${x2},${y2}`;
  const ang = (Math.atan2(y2 - my, x2 - mx) * 180) / Math.PI;
  const largo = Math.hypot(x2 - x1, y2 - y1) * 1.3;
  const vaiven = Math.sin(f / 4) * 6;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: sale }} width={1080} height={1920}>
      {[{ c: "#000", w: 24 }, { c: color, w: 13 }].map(({ c, w }, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - traza)} />
          <g transform={`translate(${x2 + Math.cos((ang * Math.PI) / 180) * vaiven} ${y2 + Math.sin((ang * Math.PI) / 180) * vaiven}) rotate(${ang}) scale(${punta})`}>
            <path d="M0,0 L-46,-30 M0,0 L-46,30" stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" />
          </g>
        </g>
      ))}
    </svg>
  );
};

// ── 4. Etiqueta con línea: un punto que late sobre el objeto, una línea que sale y un cartel que se escribe ──
export const Etiqueta: React.FC<{ x: number; y: number; texto: string; lado?: "izq" | "der"; alto?: number; dur?: number; color?: string }> = ({
  x,
  y,
  texto,
  lado = "der",
  alto = -160,
  dur = 75,
  color = AMARILLO,
}) => {
  const f = useCurrentFrame();
  const s = lado === "der" ? 1 : -1;
  const ex = x + s * 120, ey = y + alto; // codo
  const fx = ex + s * 80;
  const linea = interpolate(f, [4, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const letras = Math.round(interpolate(f, [12, 12 + texto.length * 1.3], [0, texto.length], clamp));
  const caja = spring({ frame: f - 10, fps: 30, config: { damping: 12, stiffness: 200 } });
  const sale = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  const punto = spring({ frame: f, fps: 30, config: { damping: 8, stiffness: 300 } });
  const onda = (f % 24) / 24;
  const largo = Math.hypot(ex - x, ey - y) + 80;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: sale }}>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1920}>
        <circle cx={x} cy={y} r={20 + onda * 40} fill="none" stroke={color} strokeWidth={5} opacity={1 - onda} />
        <circle cx={x} cy={y} r={16 * punto} fill={color} stroke="#000" strokeWidth={5} />
        <polyline points={`${x},${y} ${ex},${ey} ${fx},${ey}`} fill="none" stroke="#000" strokeWidth={14} strokeDasharray={largo} strokeDashoffset={largo * (1 - linea)} strokeLinejoin="round" />
        <polyline points={`${x},${y} ${ex},${ey} ${fx},${ey}`} fill="none" stroke={color} strokeWidth={7} strokeDasharray={largo} strokeDashoffset={largo * (1 - linea)} strokeLinejoin="round" />
      </svg>
      <div
        style={{
          position: "absolute",
          top: ey,
          left: lado === "der" ? fx : undefined,
          right: lado === "izq" ? 1080 - fx : undefined,
          transform: `translateY(-50%) scale(${caja})`,
          transformOrigin: lado === "der" ? "left center" : "right center",
          fontFamily: LETRA,
          fontSize: 62,
          color: "#111",
          background: color,
          border: "6px solid #000",
          borderRadius: 16,
          padding: "4px 22px 8px",
          whiteSpace: "nowrap",
          boxShadow: "0 8px 0 rgba(0,0,0,0.55)",
        }}
      >
        {texto.slice(0, Math.max(1, letras))}
      </div>
    </div>
  );
};

// ── 5. Estallido de rayos (detrás de un emoji o un título cuando aparece) ──
export const Estallido: React.FC<{ x: number; y: number; r?: number; color?: string; rayos?: number }> = ({ x, y, r = 150, color = AMARILLO, rayos = 12 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const op = interpolate(f, [6, 16], [1, 0], clamp);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: op }} width={1080} height={1920}>
      {Array.from({ length: rayos }, (_, k) => {
        const a = (k / rayos) * Math.PI * 2;
        const r0 = r * (0.4 + p * 0.6), r1 = r * (0.6 + p * 1.0);
        return (
          <line key={k} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1}
            stroke={k % 2 ? "#fff" : color} strokeWidth={14 * (1 - p) + 4} strokeLinecap="round" />
        );
      })}
    </svg>
  );
};

// ── 6. Barra de progreso del ranking: una pastilla por cosa que se enciende al llegar a ella ──
export const BarraRanking: React.FC<{ inicios: number[]; fin: number; etiquetas: string[] }> = ({ inicios, fin, etiquetas }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const n = inicios.length;
  const ancho = 900 / n;
  return (
    <div style={{ position: "absolute", left: 90, top: 64, width: 900, height: 20, display: "flex", gap: 10 }}>
      {inicios.map((ini, i) => {
        const hasta = inicios[i + 1] ?? fin;
        const lleno = interpolate(t, [ini, hasta], [0, 1], clamp);
        const activo = t >= ini && t < hasta;
        return (
          <div key={i} style={{ position: "relative", width: ancho - 10, height: 20, borderRadius: 10, background: "rgba(0,0,0,0.45)", border: "3px solid rgba(255,255,255,0.8)", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${lleno * 100}%`, background: activo ? AMARILLO : "#fff" }} />
            <div style={{ position: "absolute", width: "100%", top: -2, textAlign: "center", fontFamily: LETRA, fontSize: 18, color: activo ? "#111" : "transparent" }}>
              {etiquetas[i]}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ── 7. Destello de cámara (flash blanco corto) para cortes con golpe ──
export const Flash: React.FC<{ dur?: number; fuerza?: number }> = ({ dur = 6, fuerza = 0.7 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, dur], [fuerza, 0], clamp), pointerEvents: "none" }} />;
};

// ── Carga de la fuente Anton antes del primer fotograma (para composiciones que no la cargan ya) ──
let fuenteAnton: Promise<void> | null = null;
export const useFuenteAnton = () => {
  const [espera] = React.useState(() => delayRender("fuente Anton"));
  React.useEffect(() => {
    if (!fuenteAnton) {
      const caras = ["anton-400", "anton-ext-400"].map(
        (n) => new FontFace("Anton", `url(${staticFile(`fuentes/${n}.woff2`)}) format("woff2")`),
      );
      fuenteAnton = Promise.all(caras.map((c) => c.load())).then((cs) => cs.forEach((c) => document.fonts.add(c)));
    }
    fuenteAnton.catch(() => undefined).finally(() => continueRender(espera));
  }, [espera]);
};
