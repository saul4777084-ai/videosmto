import React, { useId } from "react";
import { spring } from "remotion";
import { geoInterpolate } from "d3-geo";
import type { LonLat } from "./Globo";

// Objetos dibujados para los vídeos de mapas del espacio (Punto Nemo, Skylab, meteorito de Cheliábinsk):
// estaciones espaciales, bolas de fuego, rutas que se dibujan, papeles (multa, periódico) y otros iconos.
// Todos se dibujan en un <svg> de 1080×1920 encima del mapa.

export const sale = (f: number, inicio: number, damping = 11) => (f < inicio ? 0 : spring({ frame: f - inicio, fps: 30, config: { damping } }));
export const sombra = { filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.6))" };

// puntos intermedios de un arco de círculo máximo (para rutas y para mover objetos con enRuta)
export const denso = (a: LonLat, b: LonLat, n = 40): LonLat[] => {
  const i = geoInterpolate(a, b);
  return Array.from({ length: n + 1 }, (_, k) => i(k / n) as LonLat);
};

// trazo que se dibuja de 0 a 1 (d = camino SVG de geoPath)
export const Trazado: React.FC<{ d: string; t: number; color?: string; ancho?: number; discontinuo?: boolean; brillo?: boolean }> = ({ d, t, color = "#fff", ancho = 6, discontinuo, brillo }) => {
  if (t <= 0 || !d) return null;
  return (
    <g>
      {brillo && <path d={d} pathLength={1} strokeDasharray={`${t} 2`} fill="none" stroke={color} strokeWidth={ancho * 3} opacity={0.25} strokeLinecap="round" />}
      {!discontinuo && <path d={d} pathLength={1} strokeDasharray={`${t} 2`} fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth={ancho + 4} strokeLinecap="round" />}
      {discontinuo ? (
        <g opacity={t}>
          <path d={d} fill="none" stroke={color} strokeWidth={ancho} strokeDasharray="18 14" strokeLinecap="round" />
        </g>
      ) : (
        <path d={d} pathLength={1} strokeDasharray={`${t} 2`} fill="none" stroke={color} strokeWidth={ancho} strokeLinecap="round" />
      )}
    </g>
  );
};

// bola de fuego con estela (ang en grados: hacia dónde se mueve)
export const Fuego: React.FC<{ x: number; y: number; ang: number; s?: number; f: number; largo?: number }> = ({ x, y, ang, s = 1, f, largo = 260 }) => {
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
      <path d={`M 0 -22 L ${-largo} -6 L ${-largo * 1.05} 0 L ${-largo} 6 L 0 22 Z`} fill={`url(#es${id})`} />
      <circle r={42 * tiembla} fill={`url(#nu${id})`} />
      <circle r={13} fill="#fff" />
    </g>
  );
};

// estación espacial: «iss» (gran armazón y 8 paneles), «mir» (módulos en cruz) o «skylab» (cilindro con un panel y escudo dorado)
export const Estacion: React.FC<{ x: number; y: number; s?: number; tipo: "iss" | "mir" | "skylab"; giro?: number; quemada?: number }> = ({ x, y, s = 1, tipo, giro = 0, quemada = 0 }) => {
  const panel = (px: number, py: number, w: number, h: number, key?: React.Key) => (
    <g key={key}>
      <rect x={px} y={py} width={w} height={h} fill="#1c3f8f" stroke="#cfd8e6" strokeWidth={2.5} />
      {Array.from({ length: Math.max(1, Math.floor(w / 16)) }, (_, i) => (
        <line key={i} x1={px + (i + 1) * (w / (Math.floor(w / 16) + 1))} y1={py} x2={px + (i + 1) * (w / (Math.floor(w / 16) + 1))} y2={py + h} stroke="#5c86d6" strokeWidth={1.4} />
      ))}
    </g>
  );
  const modulo = (mx: number, my: number, w: number, h: number) => <rect x={mx} y={my} width={w} height={h} rx={h / 2} fill="#e6e8ec" stroke="#8a929e" strokeWidth={2.5} />;
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`} style={{ filter: `drop-shadow(0 8px 14px rgba(0,0,0,0.6)) brightness(${1 - quemada * 0.5}) sepia(${quemada})` }}>
      {tipo === "iss" && (
        <>
          <rect x={-170} y={-5} width={340} height={10} fill="#b9c0ca" stroke="#6d7580" strokeWidth={2} />
          {[-160, -110, 70, 120].map((px, i) => (
            <g key={i}>
              {panel(px, -92, 40, 80)}
              {panel(px, 12, 40, 80)}
            </g>
          ))}
          {modulo(-46, -16, 92, 32)}
          {modulo(-14, -56, 28, 112)}
          <rect x={-30} y={18} width={60} height={14} fill="#e8e2d0" stroke="#8a929e" strokeWidth={2} />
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
          <rect x={-120} y={-34} width={170} height={68} rx={10} fill="#e9e6dc" stroke="#8a929e" strokeWidth={3} />
          <rect x={-120} y={-34} width={170} height={68} rx={10} fill="#d8a43a" opacity={0.55} />
          {modulo(50, -16, 80, 32)}
          <circle cx={150} cy={0} r={16} fill="#cfd4dc" stroke="#8a929e" strokeWidth={2.5} />
          {panel(-100, 36, 120, 54)}
          <line x1={-40} y1={34} x2={-40} y2={36} stroke="#8a929e" strokeWidth={3} />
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
export const Pulso: React.FC<{ x: number; y: number; f: number; color?: string; r?: number; periodo?: number }> = ({ x, y, f, color = "#ff5252", r = 70, periodo = 34 }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 0.5].map((d, i) => {
      const t = ((f / periodo + d) % 1 + 1) % 1;
      return <circle key={i} r={14 + t * r} fill="none" stroke={color} strokeWidth={6 * (1 - t) + 1} opacity={1 - t} />;
    })}
    <circle r={13} fill={color} stroke="#fff" strokeWidth={4} />
  </g>
);

// papel con texto: multa, periódico o cheque
export const Papel: React.FC<{ x: number; y: number; f: number; inicio: number; tipo: "multa" | "periodico"; lineas: string[]; giro?: number; s?: number; sello?: string; selloEn?: number }> = ({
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
}) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  const ancho = tipo === "periodico" ? 420 : 340;
  const alto = tipo === "periodico" ? 300 : 260;
  const ss = selloEn !== undefined ? sale(f, selloEn, 9) : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`} style={sombra}>
      <rect x={-ancho / 2} y={-alto / 2} width={ancho} height={alto} rx={6} fill={tipo === "periodico" ? "#f2ede1" : "#fffdf5"} stroke="#9c927c" strokeWidth={3} />
      {tipo === "periodico" ? (
        <>
          <text x={0} y={-alto / 2 + 46} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={34} fill="#1a1a1a">
            THE EXAMINER
          </text>
          <line x1={-ancho / 2 + 20} y1={-alto / 2 + 62} x2={ancho / 2 - 20} y2={-alto / 2 + 62} stroke="#1a1a1a" strokeWidth={3} />
          {lineas.map((l, i) => (
            <text key={i} x={0} y={-alto / 2 + 112 + i * 52} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={i === 0 ? 50 : 32} fill={i === 0 ? "#b71c1c" : "#1a1a1a"}>
              {l}
            </text>
          ))}
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-ancho / 2 + 24} y={alto / 2 - 70 + i * 16} width={ancho - 48} height={6} fill="#bdb6a6" />
          ))}
        </>
      ) : (
        <>
          <rect x={-ancho / 2} y={-alto / 2} width={ancho} height={56} rx={6} fill="#b71c1c" />
          <text x={0} y={-alto / 2 + 40} textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight={900} fontSize={34} fill="#fff" letterSpacing={4}>
            MULTA
          </text>
          {lineas.map((l, i) => (
            <text key={i} x={0} y={-alto / 2 + 118 + i * 58} textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight={900} fontSize={i === 0 ? 62 : 30} fill="#1a1a1a">
              {l}
            </text>
          ))}
        </>
      )}
      {sello && ss > 0 && (
        <g transform={`rotate(-14) scale(${2.2 - ss * 1.2})`} opacity={Math.min(1, ss * 1.4)}>
          <rect x={-130} y={-40} width={260} height={80} rx={10} fill="none" stroke="#2e7d32" strokeWidth={8} />
          <text x={0} y={18} textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight={900} fontSize={52} fill="#2e7d32" letterSpacing={3}>
            {sello}
          </text>
        </g>
      )}
    </g>
  );
};

// avión de pasajeros visto desde arriba (mira hacia la derecha; ang en grados)
export const Avion: React.FC<{ x: number; y: number; ang: number; s?: number }> = ({ x, y, ang, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`} style={sombra}>
    <path d="M 60 0 C 60 -8 50 -10 40 -10 L 10 -10 L -14 -58 L -30 -58 L -16 -10 L -40 -10 L -52 -28 L -62 -28 L -56 0 L -62 28 L -52 28 L -40 10 L -16 10 L -30 58 L -14 58 L 10 10 L 40 10 C 50 10 60 8 60 0 Z" fill="#f4f6f8" stroke="#4a5563" strokeWidth={3} strokeLinejoin="round" />
  </g>
);

// cohete despegando (sube con «t» de 0 a 1 desde el suelo)
export const Cohete: React.FC<{ x: number; y: number; f: number; t: number; s?: number }> = ({ x, y, f, t, s = 1 }) => {
  if (t <= 0) return null;
  const sube = t * t * 520;
  const llama = 1 + 0.2 * Math.sin(f * 2.3);
  return (
    <g transform={`translate(${x} ${y - sube}) scale(${s})`} style={sombra}>
      <path d={`M -16 60 Q 0 ${60 + 90 * llama} 16 60 Z`} fill="#ffb02e" />
      <path d={`M -9 60 Q 0 ${60 + 50 * llama} 9 60 Z`} fill="#fff3b0" />
      <rect x={-16} y={-60} width={32} height={120} fill="#f4f4f4" stroke="#555" strokeWidth={3} />
      <path d="M -16 -60 Q 0 -110 16 -60 Z" fill="#d8d8d8" stroke="#555" strokeWidth={3} />
      <path d="M -16 30 L -34 64 L -16 56 Z M 16 30 L 34 64 L 16 56 Z" fill="#b71c1c" stroke="#555" strokeWidth={2} />
      <rect x={-16} y={-10} width={32} height={10} fill="#1a1a1a" />
      <text x={0} y={34} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={14} fill="#1d4f91" transform="rotate(-90 0 30)">
        USA
      </text>
    </g>
  );
};

// casco de astronauta (para contar tripulaciones)
export const Casco: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
    <circle r={52} fill="#f2f2f2" stroke="#8a929e" strokeWidth={4} />
    <path d="M -38 -6 Q 0 -44 38 -6 Q 36 30 0 34 Q -36 30 -38 -6 Z" fill="#1d2b4a" />
    <path d="M -24 -14 Q -10 -28 6 -26" stroke="#fff" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
    <rect x={-30} y={44} width={60} height={14} rx={6} fill="#cfd4dc" stroke="#8a929e" strokeWidth={3} />
  </g>
);

// micrófono de radio «ON AIR»
export const Radio: React.FC<{ x: number; y: number; f: number; inicio: number; s?: number }> = ({ x, y, f, inicio, s: e = 1 }) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  const enc = Math.floor(f / 12) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
      <rect x={-90} y={-170} width={180} height={50} rx={10} fill={enc ? "#e53935" : "#7a1f1f"} stroke="#fff" strokeWidth={4} />
      <text x={0} y={-134} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={30} fill="#fff" letterSpacing={3}>
        ON AIR
      </text>
      <rect x={-34} y={-100} width={68} height={120} rx={34} fill="#3a3f48" stroke="#c9ced6" strokeWidth={4} />
      {Array.from({ length: 5 }, (_, i) => (
        <line key={i} x1={-26} y1={-76 + i * 18} x2={26} y2={-76 + i * 18} stroke="#8a929e" strokeWidth={3} />
      ))}
      <path d="M -54 -20 Q -54 54 0 54 Q 54 54 54 -20" fill="none" stroke="#c9ced6" strokeWidth={7} />
      <line x1={0} y1={54} x2={0} y2={100} stroke="#c9ced6" strokeWidth={8} />
      <rect x={-50} y={98} width={100} height={14} rx={7} fill="#c9ced6" />
    </g>
  );
};

// hongo de explosión pequeño (para «30 bombas de Hiroshima»)
export const Hongo: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-9} y={-8} width={18} height={44} rx={8} fill="#d9822b" />
      <ellipse cx={0} cy={-18} rx={36} ry={22} fill="#f2a93b" />
      <ellipse cx={-10} cy={-24} rx={18} ry={12} fill="#ffd27a" />
      <ellipse cx={0} cy={38} rx={34} ry={8} fill="#a85c1e" opacity={0.8} />
    </g>
  );

// ventana con dos vecinos asomados; «rota» de 0 a 1 la agrieta
export const Ventana: React.FC<{ x: number; y: number; f: number; inicio: number; rota?: number; destello?: number; s?: number }> = ({ x, y, f, inicio, rota = 0, destello = 0, s: e = 1 }) => {
  const s = sale(f, inicio) * e;
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={sombra}>
      <rect x={-170} y={-150} width={340} height={300} fill="#8d6e63" rx={8} />
      <rect x={-150} y={-130} width={300} height={260} fill={`rgb(${150 + destello * 105},${190 + destello * 65},${230 + destello * 25})`} />
      {/* vecinos */}
      {[-60, 55].map((px, i) => (
        <g key={i} transform={`translate(${px} 70)`}>
          <circle cy={-70} r={32} fill={i ? "#6d4c41" : "#3e2723"} />
          <path d="M -50 60 Q -50 -30 0 -30 Q 50 -30 50 60 Z" fill={i ? "#1e88e5" : "#e53935"} />
        </g>
      ))}
      <line x1={0} y1={-130} x2={0} y2={130} stroke="#8d6e63" strokeWidth={12} />
      <line x1={-150} y1={-10} x2={150} y2={-10} stroke="#8d6e63" strokeWidth={12} />
      {rota > 0 && (
        <g stroke="#fff" strokeWidth={4} opacity={Math.min(1, rota * 2)} fill="none" strokeLinecap="round">
          <path d={`M 70 -60 l ${-40 * rota} ${-50 * rota} M 70 -60 l ${50 * rota} ${-40 * rota} M 70 -60 l ${-60 * rota} ${40 * rota} M 70 -60 l ${40 * rota} ${70 * rota}`} />
          <path d={`M -80 50 l ${-50 * rota} ${-30 * rota} M -80 50 l ${40 * rota} ${-60 * rota} M -80 50 l ${30 * rota} ${60 * rota}`} />
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={-120 + i * 45} y={130 + rota * rota * (60 + i * 15)} width={14} height={10} fill="#dff3ff" stroke="none" transform={`rotate(${i * 33} ${-120 + i * 45} 140)`} />
          ))}
        </g>
      )}
    </g>
  );
};

// roca espacial irregular con cráteres
export const Roca: React.FC<{ x: number; y: number; s?: number; giro?: number; color?: string }> = ({ x, y, s = 1, giro = 0, color = "#7d6e60" }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`} style={sombra}>
    <path d="M -60 -20 L -40 -55 L 5 -62 L 48 -40 L 64 0 L 46 42 L 4 60 L -42 48 L -64 14 Z" fill={color} stroke="#3d342c" strokeWidth={4} strokeLinejoin="round" />
    <circle cx={-18} cy={-18} r={13} fill="#5e5247" />
    <circle cx={24} cy={16} r={9} fill="#5e5247" />
    <circle cx={-26} cy={28} r={7} fill="#5e5247" />
    <path d="M -40 -50 L 0 -58" stroke="#a89584" strokeWidth={5} strokeLinecap="round" />
  </g>
);

// sol con rayos
export const Sol: React.FC<{ x: number; y: number; f: number; r?: number; s?: number }> = ({ x, y, f, r = 90, s = 1 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r * 2.2} fill="#ffcc40" opacity={0.18} />
      <circle r={r * 1.6} fill="#ffcc40" opacity={0.25} />
      <g transform={`rotate(${f * 0.6})`}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M ${-10} ${-r - 8} L 0 ${-r - 48} L 10 ${-r - 8} Z`} fill="#ffb300" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <circle r={r} fill="#ffd54f" stroke="#ffb300" strokeWidth={6} />
    </g>
  );
