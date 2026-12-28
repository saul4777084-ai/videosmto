import React, { useId } from "react";
import { spring } from "remotion";
import { geoDistance, geoInterpolate } from "d3-geo";
import type { LonLat } from "./Globo";

// Objetos dibujados para los vídeos de mapas del espacio (Punto Nemo, Skylab, meteorito de Cheliábinsk):
// estaciones espaciales, bolas de fuego, rutas que se dibujan, papeles (multa, periódico) y otros iconos.
// Todos se dibujan en un <svg> de 1080×1920 encima del mapa.

export const sale = (f: number, inicio: number, damping = 11) =>
  f < inicio ? 0 : spring({ frame: f - inicio, fps: 30, config: { damping } });
export const sombra = { filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.6))" };

// puntos intermedios de un arco de círculo máximo (para rutas y para mover objetos con enRuta)
export const denso = (a: LonLat, b: LonLat, n = 40): LonLat[] => {
  const i = geoInterpolate(a, b);
  return Array.from({ length: n + 1 }, (_, k) => i(k / n) as LonLat);
};

// punto y rumbo a lo largo de una ruta geográfica (t de 0 a 1), interpolando en la esfera y proyectando solo ese
// punto: no salta al cruzar el corte de ±180° del mapa plano (enRuta interpola en pantalla y sí saltaría)
export const enTraza = (
  proyecta: (ll: LonLat) => [number, number] | null,
  ruta: LonLat[],
  t: number,
): { x: number; y: number; ang: number; ll: LonLat } | null => {
  const largos = ruta.slice(1).map((p, i) => geoDistance(ruta[i], p));
  const total = largos.reduce((a, b) => a + b, 0);
  const punto = (u: number): LonLat => {
    let d = Math.max(0, Math.min(1, u)) * total;
    for (let i = 0; i < largos.length; i++) {
      if (d <= largos[i] || i === largos.length - 1)
        return geoInterpolate(
          ruta[i],
          ruta[i + 1],
        )(largos[i] ? Math.min(1, d / largos[i]) : 0) as LonLat;
      d -= largos[i];
    }
    return ruta[ruta.length - 1];
  };
  const ll = punto(t);
  const a = proyecta(ll);
  const b = proyecta(punto(Math.max(0, t - 0.004)));
  if (!a) return null;
  const ang =
    b &&
    Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.01 &&
    Math.hypot(a[0] - b[0], a[1] - b[1]) < 300
      ? (Math.atan2(a[1] - b[1], a[0] - b[0]) * 180) / Math.PI
      : 0;
  return { x: a[0], y: a[1], ang, ll };
};

// tramo de una ruta hasta t (para dibujar solo lo recorrido, sin trucos de dasharray que fallan en el corte de ±180°)
export const hasta = (ruta: LonLat[], t: number): LonLat[] => {
  const largos = ruta.slice(1).map((p, i) => geoDistance(ruta[i], p));
  const total = largos.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, t)) * total;
  const out: LonLat[] = [ruta[0]];
  for (let i = 0; i < largos.length; i++) {
    if (d <= largos[i]) {
      out.push(
        geoInterpolate(
          ruta[i],
          ruta[i + 1],
        )(largos[i] ? d / largos[i] : 0) as LonLat,
      );
      return out;
    }
    out.push(ruta[i + 1]);
    d -= largos[i];
  }
  return out;
};

// trazo que se dibuja de 0 a 1 (d = camino SVG de geoPath)
export const Trazado: React.FC<{
  d: string;
  t: number;
  color?: string;
  ancho?: number;
  discontinuo?: boolean;
  brillo?: boolean;
}> = ({ d, t, color = "#fff", ancho = 6, discontinuo, brillo }) => {
  if (t <= 0 || !d) return null;
  return (
    <g>
      {brillo && (
        <path
          d={d}
          pathLength={1}
          strokeDasharray={`${t} 2`}
          fill="none"
          stroke={color}
          strokeWidth={ancho * 3}
          opacity={0.25}
          strokeLinecap="round"
        />
      )}
      {!discontinuo && (
        <path
          d={d}
          pathLength={1}
          strokeDasharray={`${t} 2`}
          fill="none"
          stroke="rgba(0,0,0,0.5)"
          strokeWidth={ancho + 4}
          strokeLinecap="round"
        />
      )}
      {discontinuo ? (
        <g opacity={t}>
          <path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={ancho}
            strokeDasharray="18 14"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <path
          d={d}
          pathLength={1}
          strokeDasharray={`${t} 2`}
          fill="none"
          stroke={color}
          strokeWidth={ancho}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

// bola de fuego con estela (ang en grados: hacia dónde se mueve)
export const Fuego: React.FC<{
  x: number;
  y: number;
  ang: number;
  s?: number;
  f: number;
  largo?: number;
}> = ({ x, y, ang, s = 1, f, largo = 260 }) => {
  const id = useId().replace(/:/g, "");
  const tiembla = 1 + 0.08 * Math.sin(f * 1.7);
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`}>
      <defs>
        <linearGradient id={`es${id}`} x1="1" x2="0" y1="0" y2="0">
          <stop offset="0" stopColor="#fff6c8" stopOpacity={0.95} />
          <stop offset="0.25" stopColor="#ffb02e" stopOpacity={0.85} />
          <stop offset="0.7" stopColor="#e5391c" stopOpacity={0.45} />
          <stop offset="1" stopColor="#6b1a10" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`nu${id}`}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor="#fff1a8" />
          <stop offset="0.7" stopColor="#ff9a1f" stopOpacity={0.8} />
          <stop offset="1" stopColor="#ff5a1f" stopOpacity={0} />
        </radialGradient>
      </defs>
      <path
        d={`M 0 -22 L ${-largo} -6 L ${-largo * 1.05} 0 L ${-largo} 6 L 0 22 Z`}
        fill={`url(#es${id})`}
      />
      <circle r={42 * tiembla} fill={`url(#nu${id})`} />
      <circle r={13} fill="#fff" />
    </g>
  );
};

// estación espacial: «iss» (gran armazón y 8 paneles), «mir» (módulos en cruz) o «skylab» (cilindro con un panel y escudo dorado)
export const Estacion: React.FC<{
  x: number;
  y: number;
  s?: number;
  tipo: "iss" | "mir" | "skylab";
  giro?: number;
  quemada?: number;
}> = ({ x, y, s = 1, tipo, giro = 0, quemada = 0 }) => {
  const panel = (
    px: number,
    py: number,
    w: number,
    h: number,
    key?: React.Key,
  ) => (
    <g key={key}>
      <rect
        x={px}
        y={py}
        width={w}
        height={h}
        fill="#1c3f8f"
        stroke="#cfd8e6"
        strokeWidth={2.5}
      />
      {Array.from({ length: Math.max(1, Math.floor(w / 16)) }, (_, i) => (
        <line
          key={i}
          x1={px + (i + 1) * (w / (Math.floor(w / 16) + 1))}
          y1={py}
          x2={px + (i + 1) * (w / (Math.floor(w / 16) + 1))}
          y2={py + h}
          stroke="#5c86d6"
          strokeWidth={1.4}
        />
      ))}
    </g>
  );
  const modulo = (mx: number, my: number, w: number, h: number) => (
    <rect
      x={mx}
      y={my}
      width={w}
      height={h}
      rx={h / 2}
      fill="#e6e8ec"
      stroke="#8a929e"
      strokeWidth={2.5}
    />
  );
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}
      style={{
        filter: `drop-shadow(0 8px 14px rgba(0,0,0,0.6)) brightness(${1 - quemada * 0.5}) sepia(${quemada})`,
      }}
    >
      {tipo === "iss" && (
        <>
          <rect
            x={-170}
            y={-5}
            width={340}
            height={10}
            fill="#b9c0ca"
            stroke="#6d7580"
            strokeWidth={2}
          />
          {[-160, -110, 70, 120].map((px, i) => (
            <g key={i}>
              {panel(px, -92, 40, 80)}
              {panel(px, 12, 40, 80)}
            </g>
          ))}
          {modulo(-46, -16, 92, 32)}
          {modulo(-14, -56, 28, 112)}
          <rect
            x={-30}
            y={18}
            width={60}
            height={14}
            fill="#e8e2d0"
            stroke="#8a929e"
            strokeWidth={2}
          />
        </>
      )}
      {tipo === "mir" && (
        <>
          {modulo(-110, -14, 220, 28)}
          {modulo(-14, -100, 28, 200)}
          {modulo(40, -46, 22, 92)}
          {panel(-96, -70, 30, 52)}
          {panel(-96, 18, 30, 52)}
          {panel(56, -120, 50, 36)}
          {panel(56, 84, 50, 36)}
          {panel(-150, -36, 36, 72)}
        </>
      )}
      {tipo === "skylab" && (
        <>
          <rect
            x={-120}
            y={-34}
            width={170}
            height={68}
            rx={10}
            fill="#e9e6dc"
            stroke="#8a929e"
            strokeWidth={3}
          />
          <rect
            x={-120}
            y={-34}
            width={170}
            height={68}
            rx={10}
            fill="#d8a43a"
            opacity={0.55}
          />
          {modulo(50, -16, 80, 32)}
          <circle
            cx={150}
            cy={0}
            r={16}
            fill="#cfd4dc"
            stroke="#8a929e"
            strokeWidth={2.5}
          />
          {panel(-100, 36, 120, 54)}
          <line
            x1={-40}
            y1={34}
            x2={-40}
            y2={36}
            stroke="#8a929e"
            strokeWidth={3}
          />
          {/* telescopio solar (ATM) con sus 4 paneles en aspa */}
          <g transform="translate(150 0)">
            {[45, 135, 225, 315].map((a) => (
              <g key={a} transform={`rotate(${a})`}>
                {panel(18, -11, 70, 22)}
              </g>
            ))}
          </g>
        </>
      )}
    </g>
  );
};

// pulso (anillo que se expande) para marcar un punto
export const Pulso: React.FC<{
  x: number;
  y: number;
  f: number;
  color?: string;
  r?: number;
  periodo?: number;
}> = ({ x, y, f, color = "#ff5252", r = 70, periodo = 34 }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 0.5].map((d, i) => {
      const t = (((f / periodo + d) % 1) + 1) % 1;
      return (
        <circle
          key={i}
          r={14 + t * r}
          fill="none"
          stroke={color}
          strokeWidth={6 * (1 - t) + 1}
          opacity={1 - t}
        />
      );
    })}
    <circle r={13} fill={color} stroke="#fff" strokeWidth={4} />
  </g>
);

// papel con texto: multa, periódico o cheque
export const Papel: React.FC<{
  x: number;
  y: number;
  f: number;
  inicio: number;
  tipo: "multa" | "periodico";
  lineas: string[];
  giro?: number;
  s?: number;
  sello?: string;
  selloEn?: number;
  cabecera?: string; // franja roja de la multa (por defecto «MULTA») o nombre del periódico (por defecto «THE EXAMINER»)
}> = ({
  x,
  y,
  f,
  inicio,
  tipo,
  lineas,
  giro = -4,
  s: e = 1,
  sello,
  selloEn,
  cabecera,
}) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  const ancho = tipo === "periodico" ? 420 : 340;
  const alto = tipo === "periodico" ? 300 : 260;
  const ss = selloEn !== undefined ? sale(f, selloEn, 9) : 0;
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}
      style={sombra}
    >
      <rect
        x={-ancho / 2}
        y={-alto / 2}
        width={ancho}
        height={alto}
        rx={6}
        fill={tipo === "periodico" ? "#f2ede1" : "#fffdf5"}
        stroke="#9c927c"
        strokeWidth={3}
      />
      {tipo === "periodico" ? (
        <>
          <text
            x={0}
            y={-alto / 2 + 46}
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontWeight={900}
            fontSize={34}
            fill="#1a1a1a"
          >
            {cabecera ?? "THE EXAMINER"}
          </text>
          <line
            x1={-ancho / 2 + 20}
            y1={-alto / 2 + 62}
            x2={ancho / 2 - 20}
            y2={-alto / 2 + 62}
            stroke="#1a1a1a"
            strokeWidth={3}
          />
          {lineas.map((l, i) => (
            <text
              key={i}
              x={0}
              y={-alto / 2 + 112 + i * 52}
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontWeight={900}
              fontSize={i === 0 ? 50 : 32}
              fill={i === 0 ? "#b71c1c" : "#1a1a1a"}
            >
              {l}
            </text>
          ))}
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={-ancho / 2 + 24}
              y={alto / 2 - 70 + i * 16}
              width={ancho - 48}
              height={6}
              fill="#bdb6a6"
            />
          ))}
        </>
      ) : (
        <>
          <rect
            x={-ancho / 2}
            y={-alto / 2}
            width={ancho}
            height={56}
            rx={6}
            fill="#b71c1c"
          />
          <text
            x={0}
            y={-alto / 2 + 40}
            textAnchor="middle"
            fontFamily="system-ui, sans-serif"
            fontWeight={900}
            fontSize={34}
            fill="#fff"
            letterSpacing={4}
          >
            {cabecera ?? "MULTA"}
          </text>
          {lineas.map((l, i) => (
            <text
              key={i}
              x={0}
              y={-alto / 2 + 118 + i * 58}
              textAnchor="middle"
              fontFamily="system-ui, sans-serif"
              fontWeight={900}
              fontSize={i === 0 ? 62 : 30}
              fill="#1a1a1a"
            >
              {l}
            </text>
          ))}
        </>
      )}
      {sello && ss > 0 && (
        <g
          transform={`rotate(-14) scale(${2.2 - ss * 1.2})`}
          opacity={Math.min(1, ss * 1.4)}
        >
          <rect
            x={-130}
            y={-40}
            width={260}
            height={80}
            rx={10}
            fill="none"
            stroke="#2e7d32"
            strokeWidth={8}
          />
          <text
            x={0}
            y={18}
            textAnchor="middle"
            fontFamily="system-ui, sans-serif"
            fontWeight={900}
            fontSize={52}
            fill="#2e7d32"
            letterSpacing={3}
          >
            {sello}
          </text>
        </g>
      )}
    </g>
  );
};

// avión de pasajeros visto desde arriba (mira hacia la derecha; ang en grados)
export const Avion: React.FC<{
  x: number;
  y: number;
  ang: number;
  s?: number;
}> = ({ x, y, ang, s = 1 }) => (
  <g
    transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`}
    style={sombra}
  >
    <path
      d="M 60 0 C 60 -8 50 -10 40 -10 L 10 -10 L -14 -58 L -30 -58 L -16 -10 L -40 -10 L -52 -28 L -62 -28 L -56 0 L -62 28 L -52 28 L -40 10 L -16 10 L -30 58 L -14 58 L 10 10 L 40 10 C 50 10 60 8 60 0 Z"
      fill="#f4f6f8"
      stroke="#4a5563"
      strokeWidth={3}
      strokeLinejoin="round"
    />
  </g>
);

// cohete despegando (sube con «t» de 0 a 1 desde el suelo)
export const Cohete: React.FC<{
  x: number;
  y: number;
  f: number;
  t: number;
  s?: number;
  rotulo?: string;
  giro?: number;
}> = ({ x, y, f, t, s = 1, rotulo = "USA", giro = 0 }) => {
  if (t <= 0) return null;
  const sube = t * t * 520;
  const llama = 1 + 0.2 * Math.sin(f * 2.3);
  return (
    <g
      transform={`translate(${x + Math.sin((giro * Math.PI) / 180) * sube} ${y - Math.cos((giro * Math.PI) / 180) * sube}) rotate(${giro}) scale(${s})`}
      style={sombra}
    >
      <path d={`M -16 60 Q 0 ${60 + 90 * llama} 16 60 Z`} fill="#ffb02e" />
      <path d={`M -9 60 Q 0 ${60 + 50 * llama} 9 60 Z`} fill="#fff3b0" />
      <rect
        x={-16}
        y={-60}
        width={32}
        height={120}
        fill="#f4f4f4"
        stroke="#555"
        strokeWidth={3}
      />
      <path
        d="M -16 -60 Q 0 -110 16 -60 Z"
        fill="#d8d8d8"
        stroke="#555"
        strokeWidth={3}
      />
      <path
        d="M -16 30 L -34 64 L -16 56 Z M 16 30 L 34 64 L 16 56 Z"
        fill="#b71c1c"
        stroke="#555"
        strokeWidth={2}
      />
      <rect x={-16} y={-10} width={32} height={10} fill="#1a1a1a" />
      <text
        x={0}
        y={34}
        textAnchor="middle"
        fontFamily="system-ui"
        fontWeight={900}
        fontSize={14}
        fill="#1d4f91"
        transform="rotate(-90 0 30)"
      >
        {rotulo}
      </text>
    </g>
  );
};

// casco de astronauta (para contar tripulaciones)
export const Casco: React.FC<{ x: number; y: number; s?: number }> = ({
  x,
  y,
  s = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
    <circle r={52} fill="#f2f2f2" stroke="#8a929e" strokeWidth={4} />
    <path
      d="M -38 -6 Q 0 -44 38 -6 Q 36 30 0 34 Q -36 30 -38 -6 Z"
      fill="#1d2b4a"
    />
    <path
      d="M -24 -14 Q -10 -28 6 -26"
      stroke="#fff"
      strokeWidth={5}
      fill="none"
      opacity={0.7}
      strokeLinecap="round"
    />
    <rect
      x={-30}
      y={44}
      width={60}
      height={14}
      rx={6}
      fill="#cfd4dc"
      stroke="#8a929e"
      strokeWidth={3}
    />
  </g>
);

// micrófono de radio «ON AIR»
export const Radio: React.FC<{
  x: number;
  y: number;
  f: number;
  inicio: number;
  s?: number;
}> = ({ x, y, f, inicio, s: e = 1 }) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  const enc = Math.floor(f / 12) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
      <rect
        x={-90}
        y={-170}
        width={180}
        height={50}
        rx={10}
        fill={enc ? "#e53935" : "#7a1f1f"}
        stroke="#fff"
        strokeWidth={4}
      />
      <text
        x={0}
        y={-134}
        textAnchor="middle"
        fontFamily="system-ui"
        fontWeight={900}
        fontSize={30}
        fill="#fff"
        letterSpacing={3}
      >
        ON AIR
      </text>
      <rect
        x={-34}
        y={-100}
        width={68}
        height={120}
        rx={34}
        fill="#3a3f48"
        stroke="#c9ced6"
        strokeWidth={4}
      />
      {Array.from({ length: 5 }, (_, i) => (
        <line
          key={i}
          x1={-26}
          y1={-76 + i * 18}
          x2={26}
          y2={-76 + i * 18}
          stroke="#8a929e"
          strokeWidth={3}
        />
      ))}
      <path
        d="M -54 -20 Q -54 54 0 54 Q 54 54 54 -20"
        fill="none"
        stroke="#c9ced6"
        strokeWidth={7}
      />
      <line x1={0} y1={54} x2={0} y2={100} stroke="#c9ced6" strokeWidth={8} />
      <rect x={-50} y={98} width={100} height={14} rx={7} fill="#c9ced6" />
    </g>
  );
};

// hongo de explosión pequeño (para «30 bombas de Hiroshima»)
export const Hongo: React.FC<{ x: number; y: number; s: number }> = ({
  x,
  y,
  s,
}) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-9} y={-8} width={18} height={44} rx={8} fill="#d9822b" />
      <ellipse cx={0} cy={-18} rx={36} ry={22} fill="#f2a93b" />
      <ellipse cx={-10} cy={-24} rx={18} ry={12} fill="#ffd27a" />
      <ellipse cx={0} cy={38} rx={34} ry={8} fill="#a85c1e" opacity={0.8} />
    </g>
  );

// ventana con dos vecinos asomados; «rota» de 0 a 1 la agrieta
export const Ventana: React.FC<{
  x: number;
  y: number;
  f: number;
  inicio: number;
  rota?: number;
  destello?: number;
  s?: number;
}> = ({ x, y, f, inicio, rota = 0, destello = 0, s: e = 1 }) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
      <rect x={-170} y={-150} width={340} height={300} fill="#8d6e63" rx={8} />
      <rect
        x={-150}
        y={-130}
        width={300}
        height={260}
        fill={`rgb(${150 + destello * 105},${190 + destello * 65},${230 + destello * 25})`}
      />
      {/* vecinos */}
      {[-60, 55].map((px, i) => (
        <g key={i} transform={`translate(${px} 70)`}>
          <circle cy={-70} r={32} fill={i ? "#6d4c41" : "#3e2723"} />
          <path
            d="M -50 60 Q -50 -30 0 -30 Q 50 -30 50 60 Z"
            fill={i ? "#1e88e5" : "#e53935"}
          />
        </g>
      ))}
      <line
        x1={0}
        y1={-130}
        x2={0}
        y2={130}
        stroke="#8d6e63"
        strokeWidth={12}
      />
      <line
        x1={-150}
        y1={-10}
        x2={150}
        y2={-10}
        stroke="#8d6e63"
        strokeWidth={12}
      />
      {rota > 0 && (
        <g
          stroke="#fff"
          strokeWidth={4}
          opacity={Math.min(1, rota * 2)}
          fill="none"
          strokeLinecap="round"
        >
          <path
            d={`M 70 -60 l ${-40 * rota} ${-50 * rota} M 70 -60 l ${50 * rota} ${-40 * rota} M 70 -60 l ${-60 * rota} ${40 * rota} M 70 -60 l ${40 * rota} ${70 * rota}`}
          />
          <path
            d={`M -80 50 l ${-50 * rota} ${-30 * rota} M -80 50 l ${40 * rota} ${-60 * rota} M -80 50 l ${30 * rota} ${60 * rota}`}
          />
          {Array.from({ length: 6 }, (_, i) => (
            <rect
              key={i}
              x={-120 + i * 45}
              y={130 + rota * rota * (60 + i * 15)}
              width={14}
              height={10}
              fill="#dff3ff"
              stroke="none"
              transform={`rotate(${i * 33} ${-120 + i * 45} 140)`}
            />
          ))}
        </g>
      )}
    </g>
  );
};

// roca espacial irregular con cráteres
export const Roca: React.FC<{
  x: number;
  y: number;
  s?: number;
  giro?: number;
  color?: string;
}> = ({ x, y, s = 1, giro = 0, color = "#7d6e60" }) => (
  <g
    transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}
    style={sombra}
  >
    <path
      d="M -60 -20 L -40 -55 L 5 -62 L 48 -40 L 64 0 L 46 42 L 4 60 L -42 48 L -64 14 Z"
      fill={color}
      stroke="#3d342c"
      strokeWidth={4}
      strokeLinejoin="round"
    />
    <circle cx={-18} cy={-18} r={13} fill="#5e5247" />
    <circle cx={24} cy={16} r={9} fill="#5e5247" />
    <circle cx={-26} cy={28} r={7} fill="#5e5247" />
    <path
      d="M -40 -50 L 0 -58"
      stroke="#a89584"
      strokeWidth={5}
      strokeLinecap="round"
    />
  </g>
);

// sol con rayos
export const Sol: React.FC<{
  x: number;
  y: number;
  f: number;
  r?: number;
  s?: number;
}> = ({ x, y, f, r = 90, s = 1 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r * 2.2} fill="#ffcc40" opacity={0.18} />
      <circle r={r * 1.6} fill="#ffcc40" opacity={0.25} />
      <g transform={`rotate(${f * 0.6})`}>
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d={`M ${-10} ${-r - 8} L 0 ${-r - 48} L 10 ${-r - 8} Z`}
            fill="#ffb300"
            transform={`rotate(${i * 30})`}
          />
        ))}
      </g>
      <circle r={r} fill="#ffd54f" stroke="#ffb300" strokeWidth={6} />
    </g>
  );

// cápsula Vostok: esfera con el módulo de servicio cónico (mira hacia la derecha; ang en grados)
export const Vostok: React.FC<{
  x: number;
  y: number;
  ang?: number;
  s?: number;
}> = ({ x, y, ang = 0, s = 1 }) => (
  <g
    transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`}
    style={sombra}
  >
    <path
      d="M -30 -26 L -92 -40 L -92 40 L -30 26 Z"
      fill="#9aa3ad"
      stroke="#4a5563"
      strokeWidth={3}
    />
    {[-60, -76].map((px) => (
      <circle key={px} cx={px} cy={0} r={5} fill="#4a5563" />
    ))}
    <circle
      cx={8}
      cy={0}
      r={40}
      fill="#d9dde3"
      stroke="#4a5563"
      strokeWidth={3}
    />
    <circle
      cx={20}
      cy={-12}
      r={9}
      fill="#26364f"
      stroke="#4a5563"
      strokeWidth={2}
    />
    <path
      d="M -4 -38 L 4 -52 M 30 -26 L 46 -36"
      stroke="#4a5563"
      strokeWidth={3}
    />
    <text
      x={4}
      y={22}
      textAnchor="middle"
      fontFamily="system-ui"
      fontWeight={900}
      fontSize={16}
      fill="#b71c1c"
    >
      CCCP
    </text>
  </g>
);

// astronauta bajando en paracaídas (con un leve vaivén)
export const Paracaidista: React.FC<{
  x: number;
  y: number;
  f: number;
  s?: number;
  abre?: number;
}> = ({ x, y, f, s = 1, abre = 1 }) => {
  const vaiven = Math.sin(f / 9) * 6;
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${vaiven}) scale(${s})`}
      style={sombra}
    >
      <g
        transform={`translate(0 -150) scale(${0.2 + abre * 0.8} ${0.3 + abre * 0.7}) translate(0 150)`}
      >
        <path
          d="M -120 -150 Q 0 -260 120 -150 Q 90 -168 60 -150 Q 30 -170 0 -150 Q -30 -170 -60 -150 Q -90 -168 -120 -150 Z"
          fill="#ff7043"
          stroke="#fff"
          strokeWidth={4}
        />
        <path d="M -60 -150 Q 0 -230 60 -150" fill="#ffccbc" opacity={0.7} />
      </g>
      {[-110, -55, 55, 110].map((px) => (
        <line
          key={px}
          x1={px * (0.2 + abre * 0.8)}
          y1={-150}
          x2={0}
          y2={-30}
          stroke="#eceff1"
          strokeWidth={2}
        />
      ))}
      <circle
        cx={0}
        cy={-20}
        r={16}
        fill="#f5f5f5"
        stroke="#90a4ae"
        strokeWidth={3}
      />
      <rect
        x={-16}
        y={-6}
        width={32}
        height={46}
        rx={10}
        fill="#ff8a00"
        stroke="#b35f00"
        strokeWidth={3}
      />
      <path
        d="M -12 40 L -16 72 M 12 40 L 16 72"
        stroke="#ff8a00"
        strokeWidth={10}
        strokeLinecap="round"
      />
    </g>
  );
};

// campesina y su nieta (siluetas sencillas que saludan)
export const Campesinas: React.FC<{
  x: number;
  y: number;
  f: number;
  inicio: number;
  s?: number;
}> = ({ x, y, f, inicio, s: e = 1 }) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  const brazo = Math.sin(f / 5) * 18;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
      {/* campesina con pañuelo */}
      <g>
        <path
          d="M -60 120 L -40 10 Q 0 -10 40 10 L 60 120 Z"
          fill="#6d4c41"
          stroke="#3e2723"
          strokeWidth={3}
        />
        <rect
          x={-30}
          y={30}
          width={60}
          height={70}
          fill="#ef9a9a"
          opacity={0.6}
        />
        <circle
          cx={0}
          cy={-20}
          r={26}
          fill="#f1c9a5"
          stroke="#3e2723"
          strokeWidth={2}
        />
        <path
          d="M -30 -18 Q -28 -54 0 -54 Q 28 -54 30 -18 Q 20 -36 0 -38 Q -20 -36 -30 -18 Z"
          fill="#c62828"
        />
        <line
          x1={36}
          y1={20}
          x2={70}
          y2={-20 + brazo}
          stroke="#6d4c41"
          strokeWidth={14}
          strokeLinecap="round"
        />
      </g>
      {/* nieta */}
      <g transform="translate(110 40)">
        <path
          d="M -32 80 L -22 10 Q 0 -2 22 10 L 32 80 Z"
          fill="#1e88e5"
          stroke="#0d47a1"
          strokeWidth={3}
        />
        <circle
          cx={0}
          cy={-8}
          r={18}
          fill="#f1c9a5"
          stroke="#3e2723"
          strokeWidth={2}
        />
        <path d="M -18 -10 Q -16 -32 0 -32 Q 16 -32 18 -10" fill="#8d6e63" />
        <line
          x1={20}
          y1={20}
          x2={44}
          y2={-6 - brazo * 0.6}
          stroke="#1e88e5"
          strokeWidth={10}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
};

// satélite de comunicaciones (caja dorada con dos paneles)
export const Satelite: React.FC<{
  x: number;
  y: number;
  s?: number;
  giro?: number;
}> = ({ x, y, s = 1, giro = 0 }) => (
  <g
    transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}
    style={sombra}
  >
    <rect
      x={-150}
      y={-24}
      width={100}
      height={48}
      fill="#1c3f8f"
      stroke="#cfd8e6"
      strokeWidth={3}
    />
    <rect
      x={50}
      y={-24}
      width={100}
      height={48}
      fill="#1c3f8f"
      stroke="#cfd8e6"
      strokeWidth={3}
    />
    {[-125, -100, -75, 75, 100, 125].map((px) => (
      <line
        key={px}
        x1={px}
        y1={-24}
        x2={px}
        y2={24}
        stroke="#5c86d6"
        strokeWidth={2}
      />
    ))}
    <line x1={-50} y1={0} x2={-38} y2={0} stroke="#cfd8e6" strokeWidth={5} />
    <line x1={38} y1={0} x2={50} y2={0} stroke="#cfd8e6" strokeWidth={5} />
    <rect
      x={-38}
      y={-40}
      width={76}
      height={80}
      rx={6}
      fill="#d8a43a"
      stroke="#8a6a10"
      strokeWidth={3}
    />
    <path
      d="M -18 -40 Q 0 -78 18 -40"
      fill="#eceff1"
      stroke="#8a929e"
      strokeWidth={3}
    />
  </g>
);

// dinosaurio (tiranosaurio de perfil, mira a la derecha); «cae» de 0 a 1 lo tumba
export const Dino: React.FC<{
  x: number;
  y: number;
  s?: number;
  color?: string;
  cae?: number;
  f?: number;
}> = ({ x, y, s = 1, color = "#5d8a3a", cae = 0, f = 0 }) => {
  const paso = cae > 0 ? 0 : Math.sin(f / 6) * 4;
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${cae * 80}) scale(${s})`}
      style={sombra}
      opacity={1 - cae * 0.35}
    >
      <path
        d={`M -150 -40 Q -60 -70 -10 -90 Q 20 -150 70 -150 Q 120 -150 130 -120 L 132 -100 Q 100 -96 80 -100 L 78 -88 Q 96 -86 100 -74 Q 70 -70 50 -78 Q 40 -40 40 0 Q 30 40 10 50 L 16 ${100 + paso} L 40 ${110 + paso} L -6 ${112 + paso} L -16 56 Q -40 50 -50 40 L -60 ${100 - paso} L -36 ${110 - paso} L -80 ${112 - paso} L -76 20 Q -110 0 -150 -40 Z`}
        fill={color}
        stroke="#23361a"
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path
        d="M 44 -40 L 70 -28 L 66 -20"
        fill="none"
        stroke="#23361a"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <circle
        cx={92}
        cy={-128}
        r={7}
        fill={cae > 0.5 ? "none" : "#1a1a1a"}
        stroke="#1a1a1a"
        strokeWidth={3}
      />
      {cae > 0.5 && (
        <path
          d="M 86 -134 L 98 -122 M 98 -134 L 86 -122"
          stroke="#1a1a1a"
          strokeWidth={4}
        />
      )}
    </g>
  );
};

// torre de perforación petrolera
export const TorrePetroleo: React.FC<{
  x: number;
  y: number;
  f: number;
  inicio: number;
  s?: number;
}> = ({ x, y, f, inicio, s: e = 1 }) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
      <path
        d="M -70 120 L -14 -150 L 14 -150 L 70 120"
        fill="none"
        stroke="#37474f"
        strokeWidth={10}
        strokeLinejoin="round"
      />
      {[-90, -30, 30, 90].map((py, i) => {
        const w = 14 + ((py + 150) / 270) * 56;
        return (
          <line
            key={i}
            x1={-w}
            y1={py}
            x2={w}
            y2={py}
            stroke="#37474f"
            strokeWidth={6}
          />
        );
      })}
      <path
        d="M -50 60 L 30 -30 M 50 60 L -30 -30 M -38 0 L 22 -90 M 38 0 L -22 -90"
        stroke="#546e7a"
        strokeWidth={4}
      />
      <rect
        x={-24}
        y={-176}
        width={48}
        height={28}
        fill="#f9a825"
        stroke="#37474f"
        strokeWidth={4}
      />
      <rect x={-110} y={118} width={220} height={22} rx={6} fill="#455a64" />
      <rect
        x={60}
        y={70}
        width={70}
        height={48}
        rx={6}
        fill="#c62828"
        stroke="#37474f"
        strokeWidth={3}
      />
      <text
        x={95}
        y={102}
        textAnchor="middle"
        fontFamily="system-ui"
        fontWeight={900}
        fontSize={20}
        fill="#fff"
      >
        1978
      </text>
    </g>
  );
};

// transbordador espacial visto desde arriba (morro a la derecha; ang en grados). «agujero» (0-1) enciende el
// boquete del borde del ala izquierda; «plasma» (0-1) es el brillo rosado de la reentrada alrededor del morro y las alas.
export const Transbordador: React.FC<{
  x: number;
  y: number;
  ang?: number;
  s?: number;
  agujero?: number;
  plasma?: number;
  f?: number;
}> = ({ x, y, ang = 0, s = 1, agujero = 0, plasma = 0, f = 0 }) => {
  const id = useId().replace(/:/g, "");
  const cuerpo =
    "M 100 0 Q 96 -14 70 -18 L 15 -28 L -72 -88 L -96 -88 L -96 -20 L -110 -16 L -110 16 L -96 20 L -96 88 L -72 88 L 15 28 L 70 18 Q 96 14 100 0 Z";
  const tiembla = 1 + 0.06 * Math.sin(f * 1.9);
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`}>
      <defs>
        <radialGradient id={`pl${id}`}>
          <stop offset="0" stopColor="#fff4e0" stopOpacity={0.95} />
          <stop offset="0.4" stopColor="#ff9e80" stopOpacity={0.7} />
          <stop offset="1" stopColor="#ff4081" stopOpacity={0} />
        </radialGradient>
      </defs>
      {plasma > 0 && (
        <g opacity={plasma}>
          <ellipse
            cx={-10}
            cy={0}
            rx={190 * tiembla}
            ry={140 * tiembla}
            fill={`url(#pl${id})`}
            opacity={0.55}
          />
          <path
            d={cuerpo}
            fill="none"
            stroke="#ffab91"
            strokeWidth={22}
            strokeLinejoin="round"
            opacity={0.6}
          />
        </g>
      )}
      <g style={sombra}>
        <path
          d={cuerpo}
          fill="#f4f6f8"
          stroke="#4a5563"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <path
          d="M 70 -18 L 15 -28 L -72 -88 M 70 18 L 15 28 L -72 88"
          fill="none"
          stroke="#2b2f36"
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <path
          d="M 100 0 Q 96 -12 84 -15 L 84 15 Q 96 12 100 0 Z"
          fill="#2b2f36"
        />
        <path d="M 74 -9 L 64 -11 L 64 11 L 74 9 Z" fill="#26364f" />
        <rect
          x={-60}
          y={-12}
          width={110}
          height={24}
          rx={4}
          fill="#e3e7ec"
          stroke="#b0b8c2"
          strokeWidth={2}
        />
        <line
          x1={-5}
          y1={-12}
          x2={-5}
          y2={12}
          stroke="#b0b8c2"
          strokeWidth={2}
        />
        <path d="M -60 0 L -112 0" stroke="#4a5563" strokeWidth={6} />
        <text
          x={-40}
          y={60}
          textAnchor="middle"
          fontFamily="system-ui"
          fontWeight={900}
          fontSize={16}
          fill="#1d4f91"
          transform="rotate(90 -40 56)"
        >
          USA
        </text>
      </g>
      {agujero > 0 && (
        <g transform="translate(-20 -52)">
          <circle r={26 * agujero * tiembla} fill="#ff6d00" opacity={0.5} />
          <circle
            r={12 * agujero}
            fill="#1a1a1a"
            stroke="#ff9100"
            strokeWidth={4}
          />
        </g>
      )}
    </g>
  );
};

// transbordador en la rampa, de perfil: tanque naranja, cohete blanco a un lado y el orbitador al otro.
// «t» (0-1) lo hace subir como Cohete.
export const Lanzadera: React.FC<{
  x: number;
  y: number;
  f: number;
  t: number;
  s?: number;
}> = ({ x, y, f, t, s = 1 }) => {
  const sube = t * t * 520;
  const llama = 1 + 0.2 * Math.sin(f * 2.3);
  return (
    <g transform={`translate(${x} ${y - sube}) scale(${s})`} style={sombra}>
      {t > 0 && (
        <g>
          <path
            d={`M -62 140 Q -41 ${140 + 150 * llama} -20 140 Z`}
            fill="#ffb02e"
          />
          <path
            d={`M -52 140 Q -41 ${140 + 80 * llama} -30 140 Z`}
            fill="#fff3b0"
          />
          <path
            d={`M 36 126 Q 50 ${126 + 110 * llama} 64 126 Z`}
            fill="#ffb02e"
          />
          <path
            d={`M 42 126 Q 50 ${126 + 60 * llama} 58 126 Z`}
            fill="#fff3b0"
          />
        </g>
      )}
      {/* cohete acelerador */}
      <rect
        x={-60}
        y={-110}
        width={38}
        height={250}
        rx={4}
        fill="#f4f4f4"
        stroke="#555"
        strokeWidth={3}
      />
      <path
        d="M -60 -110 Q -41 -160 -22 -110 Z"
        fill="#e0e0e0"
        stroke="#555"
        strokeWidth={3}
      />
      {/* tanque externo */}
      <rect
        x={-22}
        y={-150}
        width={56}
        height={280}
        fill="#d9731a"
        stroke="#7a3d0a"
        strokeWidth={3}
      />
      <path
        d="M -22 -150 Q 6 -230 34 -150 Z"
        fill="#d9731a"
        stroke="#7a3d0a"
        strokeWidth={3}
      />
      {[-90, -20, 50].map((py) => (
        <line
          key={py}
          x1={-22}
          y1={py}
          x2={34}
          y2={py}
          stroke="#b45a10"
          strokeWidth={2}
        />
      ))}
      {/* orbitador */}
      <path
        d="M 34 -100 Q 52 -140 70 -100 L 70 126 L 34 126 Z"
        fill="#f4f6f8"
        stroke="#4a5563"
        strokeWidth={3}
      />
      <path
        d="M 34 -100 Q 52 -140 70 -100 Q 52 -112 34 -100 Z"
        fill="#2b2f36"
      />
      <path
        d="M 70 30 L 110 110 L 110 126 L 70 126 Z"
        fill="#f4f6f8"
        stroke="#4a5563"
        strokeWidth={3}
      />
      <path d="M 70 30 L 110 110" stroke="#2b2f36" strokeWidth={6} />
      <path d="M 40 -96 L 64 -96 L 62 -84 L 42 -84 Z" fill="#26364f" />
      <text
        x={52}
        y={20}
        textAnchor="middle"
        fontFamily="system-ui"
        fontWeight={900}
        fontSize={15}
        fill="#1d4f91"
        transform="rotate(-90 52 16)"
      >
        COLUMBIA
      </text>
    </g>
  );
};

// bote de un experimento con gusanos que se mueven
export const Gusanos: React.FC<{
  x: number;
  y: number;
  f: number;
  inicio: number;
  s?: number;
}> = ({ x, y, f, inicio, s: e = 1 }) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
      <rect
        x={-110}
        y={-150}
        width={220}
        height={300}
        rx={26}
        fill="#9aa3ad"
        stroke="#4a5563"
        strokeWidth={5}
      />
      <rect x={-110} y={-150} width={220} height={40} rx={16} fill="#6b7480" />
      <rect
        x={-80}
        y={-90}
        width={160}
        height={200}
        rx={16}
        fill="#e8f5e9"
        stroke="#4a5563"
        strokeWidth={4}
      />
      {[0, 1, 2, 3, 4].map((i) => {
        const cx = -50 + (i % 3) * 50;
        const cy = -50 + Math.floor(i / 3) * 80 + i * 6;
        const o = Math.sin(f / 4 + i * 1.3) * 10;
        return (
          <path
            key={i}
            d={`M ${cx - 26} ${cy} Q ${cx - 12} ${cy - o} ${cx} ${cy} T ${cx + 26} ${cy}`}
            stroke="#e57373"
            strokeWidth={8}
            fill="none"
            strokeLinecap="round"
          />
        );
      })}
      <text
        x={0}
        y={140}
        textAnchor="middle"
        fontFamily="system-ui"
        fontWeight={900}
        fontSize={22}
        fill="#fff"
      >
        C. elegans
      </text>
    </g>
  );
};

// pino de la taiga; «cae» (grados) lo tumba sobre su base; «pelado» deja solo el tronco quemado
export const Pino: React.FC<{
  x: number;
  y: number;
  s?: number;
  cae?: number;
  pelado?: boolean;
}> = ({ x, y, s = 1, cae = 0, pelado }) => (
  <g transform={`translate(${x} ${y}) rotate(${cae}) scale(${s})`}>
    <rect
      x={-5}
      y={-70}
      width={10}
      height={70}
      fill={pelado ? "#2b1d14" : "#5d4037"}
    />
    {!pelado && (
      <g>
        <path
          d="M 0 -120 L -30 -60 L 30 -60 Z"
          fill="#2e7d32"
          stroke="#1b5e20"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <path
          d="M 0 -96 L -38 -30 L 38 -30 Z"
          fill="#388e3c"
          stroke="#1b5e20"
          strokeWidth={3}
          strokeLinejoin="round"
        />
      </g>
    )}
    {pelado && (
      <path
        d="M -5 -50 L -16 -58 M 5 -36 L 14 -44"
        stroke="#2b1d14"
        strokeWidth={4}
      />
    )}
  </g>
);

// hombre sentado que sale despedido de la silla («t» 0-1) con la camisa ardiendo
export const HombreSilla: React.FC<{
  x: number;
  y: number;
  f: number;
  t: number;
  s?: number;
}> = ({ x, y, f, t, s = 1 }) => {
  const vuela = Math.sin(Math.min(1, t) * Math.PI * 0.5);
  const llama = 1 + 0.25 * Math.sin(f * 2.1);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
      {/* silla (se vuelca un poco) */}
      <g transform={`translate(0 0) rotate(${-vuela * 25} -40 80)`}>
        <path
          d="M -60 0 L 20 0 L 20 14 L -60 14 Z"
          fill="#8d6e63"
          stroke="#3e2723"
          strokeWidth={3}
        />
        <path
          d="M -60 0 L -60 -110 L -46 -110 L -46 0"
          fill="#8d6e63"
          stroke="#3e2723"
          strokeWidth={3}
        />
        <path
          d="M -54 14 L -54 80 M 14 14 L 14 80"
          stroke="#3e2723"
          strokeWidth={8}
        />
      </g>
      {/* hombre */}
      <g
        transform={`translate(${-vuela * 230} ${-vuela * 120}) rotate(${-vuela * 70})`}
      >
        <circle
          cx={-10}
          cy={-110}
          r={24}
          fill="#f1c9a5"
          stroke="#3e2723"
          strokeWidth={3}
        />
        <path
          d="M -34 -128 Q -10 -150 14 -128 L 14 -118 L -34 -118 Z"
          fill="#4e342e"
        />
        <rect
          x={-36}
          y={-84}
          width={52}
          height={84}
          rx={14}
          fill="#c62828"
          stroke="#7f0000"
          strokeWidth={3}
        />
        <path
          d="M -30 -4 L 40 0 L 44 70 M -20 0 L 30 10 L 34 74"
          stroke="#37474f"
          strokeWidth={14}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M -36 -60 L -70 ${-90 - vuela * 40} M 16 -60 L 52 ${-96 - vuela * 30}`}
          stroke="#c62828"
          strokeWidth={13}
          strokeLinecap="round"
        />
        {t > 0 && (
          <g opacity={Math.min(1, t * 3)}>
            <path
              d={`M -36 -20 Q -48 ${-60 * llama} -30 -96 Q -24 -70 -14 ${-110 * llama} Q -4 -70 6 -100 Q 18 -60 16 -20 Z`}
              fill="#ff9100"
              opacity={0.85}
            />
            <path
              d={`M -26 -24 Q -30 ${-50 * llama} -16 -70 Q -8 -48 4 -66 Q 10 -40 6 -24 Z`}
              fill="#ffea00"
              opacity={0.9}
            />
          </g>
        )}
      </g>
    </g>
  );
};
