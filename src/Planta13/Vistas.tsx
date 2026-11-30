import React from "react";
import { random } from "remotion";
import { parpadeo } from "../comun/Terror/Efectos";

// Escenarios de "Planta 13" en SVG 1080×1920 (van dentro de <Lienzo>).

export const ROJO_LED = "#ff3b2f";

// ------------------------------------------------------------------ fachada del edificio de noche
// trece: 0..1 aparece una planta 13 fantasma encima de la azotea
export const Edificio: React.FC<{ f: number; trece?: number }> = ({ f, trece = 0 }) => {
  const X0 = 250;
  const X1 = 830;
  const ALTO = 96;
  const BASE = 1580; // suelo de la planta 1
  const techo = BASE - 12 * ALTO;
  const ventana = (fila: number, col: number, encendida: boolean, k: string) => {
    const x = X0 + 40 + col * 132;
    const y = BASE - (fila + 1) * ALTO + 20;
    const luz = encendida ? parpadeo(f, `v${k}`, 0.02) : 0;
    return (
      <g key={k}>
        <rect x={x} y={y} width="90" height="58" fill={encendida ? "#f3d99a" : "#121722"} opacity={encendida ? 0.35 + luz * 0.6 : 1} />
        {encendida && <rect x={x} y={y} width="90" height="58" fill="#ffcf73" opacity={0.15 * luz} style={{ filter: "blur(6px)" }} />}
        <rect x={x + 43} y={y} width="4" height="58" fill="#1d222b" />
        <rect x={x - 4} y={y + 58} width="98" height="6" fill="#3a404b" />
      </g>
    );
  };
  return (
    <g>
      <defs>
        <linearGradient id="cieloP13" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#02040a" />
          <stop offset="1" stopColor="#151b2a" />
        </linearGradient>
        <linearGradient id="fachada" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a2f38" />
          <stop offset="0.5" stopColor="#363c47" />
          <stop offset="1" stopColor="#22262e" />
        </linearGradient>
        <radialGradient id="farola">
          <stop offset="0" stopColor="#ffd28a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd28a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#cieloP13)" />
      {/* edificios lejanos */}
      {[[-40, 900, 230], [850, 760, 260], [120, 1100, 160]].map(([x, y, w], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={1900 - y} fill="#0b0e15" />
          {Array.from({ length: 10 }, (_, k) => (
            <rect key={k} x={x + 20 + (k % 3) * 70} y={y + 40 + Math.floor(k / 3) * 90} width="30" height="40" fill="#e9c77d" opacity={random(`lej${i}${k}`) < 0.25 ? 0.4 : 0.04} />
          ))}
        </g>
      ))}
      {/* planta 13 fantasma */}
      {trece > 0 && (
        <g opacity={trece}>
          <rect x={X0} y={techo - ALTO} width={X1 - X0} height={ALTO} fill="url(#fachada)" />
          {[0, 1, 2, 3].map((c) => (
            <rect key={c} x={X0 + 40 + c * 132} y={techo - ALTO + 20} width="90" height="58" fill={c === 2 ? "#ff5a4a" : "#0d1018"} opacity={c === 2 ? 0.75 : 1} />
          ))}
          {/* silueta en la ventana encendida */}
          <path d={`M${X0 + 40 + 2 * 132 + 30} ${techo - 18} C${X0 + 40 + 2 * 132 + 30} ${techo - 50} ${X0 + 40 + 2 * 132 + 60} ${techo - 50} ${X0 + 40 + 2 * 132 + 60} ${techo - 18} Z`} fill="#000" />
          <circle cx={X0 + 40 + 2 * 132 + 45} cy={techo - 56} r="11" fill="#000" />
        </g>
      )}
      {/* fachada */}
      <rect x={X0 - 20} y={techo - 30} width={X1 - X0 + 40} height="30" fill="#1a1e25" />
      <rect x={X0} y={techo} width={X1 - X0} height={BASE - techo + 190} fill="url(#fachada)" />
      {Array.from({ length: 12 }, (_, fila) => [0, 1, 2, 3].map((col) => ventana(fila, col, random(`luz${fila}-${col}`) < 0.18, `${fila}-${col}`)))}
      {/* depósito y antena en la azotea */}
      <rect x={X0 + 60} y={techo - 110} width="120" height="80" fill="#1a1e25" />
      <rect x={X1 - 120} y={techo - 190} width="8" height="160" fill="#1a1e25" />
      <circle cx={X1 - 116} cy={techo - 194} r="6" fill="#ff3030" opacity={Math.floor(f / 20) % 2 ? 0.9 : 0.15} />
      {/* portal: cristal iluminado con la portería dentro */}
      <rect x={X0 + 140} y={BASE + 20} width={300} height={170} fill="#f0dca8" opacity="0.85" />
      <rect x={X0 + 140} y={BASE + 20} width={300} height={170} fill="none" stroke="#5c6370" strokeWidth="10" />
      <rect x={X0 + 286} y={BASE + 20} width="8" height="170" fill="#5c6370" />
      <rect x={X0 + 180} y={BASE + 120} width="90" height="60" fill="#6b4a2c" />
      <circle cx={X0 + 225} cy={BASE + 100} r="16" fill="#2a2420" />
      <rect x={X0 + 120} y={BASE} width={340} height="22" fill="#1a1e25" />
      <text x={X0 + 290} y={BASE + 16} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="16" fill="#cfd5de" letterSpacing="4">
        Nº 13
      </text>
      {/* acera y farola */}
      <rect y="1770" width="1080" height="150" fill="#0d1016" />
      <rect y="1770" width="1080" height="14" fill="#2c323c" />
      <rect x="930" y="1250" width="14" height="530" fill="#22262e" />
      <path d="M937 1250 C937 1210 900 1200 870 1206" stroke="#22262e" strokeWidth="10" fill="none" />
      <circle cx="870" cy="1215" r="160" fill="url(#farola)" />
      <rect x="850" y="1206" width="40" height="12" rx="4" fill="#ffe4b0" />
      <ellipse cx="870" cy="1800" rx="200" ry="26" fill="#ffd28a" opacity="0.15" />
    </g>
  );
};

// ------------------------------------------------------------------ panel LED de planta (encima del ascensor)
// numero: lo que marca; flecha: 1 sube, -1 baja, 0 nada
export const PantallaLED: React.FC<{ x: number; y: number; escala?: number; numero: string; flecha?: number; brillo?: number; f: number }> = ({ x, y, escala = 1, numero, flecha = 0, brillo = 1, f }) => {
  const parpadea = Math.floor(f / 8) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <rect x="-120" y="-50" width="240" height="100" rx="10" fill="#8b9097" />
      <rect x="-110" y="-40" width="220" height="80" rx="6" fill="#0a0503" />
      {/* rejilla de puntos apagados */}
      {Array.from({ length: 7 }, (_, r) =>
        Array.from({ length: 21 }, (_, c) => <circle key={`${r}-${c}`} cx={-100 + c * 10} cy={-30 + r * 10} r="2.6" fill="#2a0c08" />),
      )}
      <text
        x="25"
        y="26"
        textAnchor="middle"
        fontFamily="'DejaVu Sans Mono', monospace"
        fontWeight="700"
        fontSize="70"
        fill={ROJO_LED}
        opacity={brillo}
        style={{ filter: `drop-shadow(0 0 6px ${ROJO_LED})` }}
      >
        {numero}
      </text>
      {flecha !== 0 && (
        <path d={flecha > 0 ? "M-80 14 L-60 -20 L-40 14 Z" : "M-80 -20 L-60 14 L-40 -20 Z"} fill={ROJO_LED} opacity={(parpadea ? 1 : 0.35) * brillo} style={{ filter: `drop-shadow(0 0 5px ${ROJO_LED})` }} />
      )}
    </g>
  );
};

// ------------------------------------------------------------------ interior de la cabina (a través de las puertas)
export const InteriorCabina: React.FC<{ x: number; y: number; w: number; h: number; luz: number }> = ({ x, y, w, h, luz }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#c9c3b2" opacity={0.6 + luz * 0.4} />
    <rect x={x + w * 0.15} y={y + h * 0.06} width={w * 0.7} height={h * 0.5} fill="#7d8a93" />
    <rect x={x + w * 0.15} y={y + h * 0.06} width={w * 0.7} height={h * 0.5} fill="#000" opacity="0.35" />
    <rect x={x} y={y + h * 0.62} width={w} height="10" fill="#d9dde2" />
    <path d={`M${x} ${y + h} L${x + w * 0.12} ${y + h * 0.85} L${x + w * 0.88} ${y + h * 0.85} L${x + w} ${y + h} Z`} fill="#6e6457" />
    <rect x={x} y={y} width={w} height={h * 0.04} fill="#fffbe6" opacity={luz} />
  </g>
);

// ------------------------------------------------------------------ la portería, desde detrás del mostrador
// abierta: 0..1 puertas del ascensor; numero: panel LED; reloj: hora en el despertador del mostrador
export const Porteria: React.FC<{ f: number; abierta?: number; numero?: string; flecha?: number; reloj?: string; dentro?: React.ReactNode; luz?: number }> = ({
  f,
  abierta = 0,
  numero = "1",
  flecha = 0,
  reloj,
  dentro,
  luz = 1,
}) => {
  const tubo = parpadeo(f, "porteria", 0.05) * luz;
  const PX = 380;
  const PW = 320;
  const PY = 700;
  const PH = 620;
  const hoja = (PW / 2) * (1 - abierta);
  return (
    <g>
      <defs>
        <linearGradient id="paredP13" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3226" />
          <stop offset="1" stopColor="#5a4e3c" />
        </linearGradient>
        <linearGradient id="marmol" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6d665c" />
          <stop offset="1" stopColor="#2c2924" />
        </linearGradient>
        <linearGradient id="acero" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7c838c" />
          <stop offset="0.5" stopColor="#c1c7cf" />
          <stop offset="1" stopColor="#6f767f" />
        </linearGradient>
        <radialGradient id="cono">
          <stop offset="0" stopColor="#ffe9b8" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffe9b8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#paredP13)" />
      {/* zócalo de madera y molduras */}
      <rect y="1080" width="1080" height="260" fill="#3b2a1c" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={i * 130 + 10} y="1100" width="110" height="220" fill="#4a3524" stroke="#2c1f14" strokeWidth="4" />
      ))}
      <rect y="1070" width="1080" height="16" fill="#6b4c32" />
      {/* buzones a la izquierda */}
      <g transform="translate(40 720)">
        <rect width="260" height="300" fill="#6b5b3c" />
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i}>
            <rect x={14 + (i % 3) * 82} y={14 + Math.floor(i / 3) * 70} width="72" height="60" fill="#9c8656" stroke="#3c321f" strokeWidth="3" />
            <rect x={30 + (i % 3) * 82} y={24 + Math.floor(i / 3) * 70} width="40" height="8" fill="#2a2416" />
            <text x={50 + (i % 3) * 82} y={64 + Math.floor(i / 3) * 70} textAnchor="middle" fontFamily="Inter" fontSize="15" fontWeight="700" fill="#2a2416">
              {i + 1}
            </text>
          </g>
        ))}
      </g>
      {/* planta */}
      <g transform="translate(900 1330)">
        <path d="M-50 0 L50 0 L40 -110 L-40 -110 Z" fill="#2b2b2b" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M0 -110 C${-90 + i * 22} -220 ${-110 + i * 28} -330 ${-60 + i * 15} -${360 + (i % 3) * 30}`} stroke="#2f4a2c" strokeWidth="18" fill="none" strokeLinecap="round" />
        ))}
      </g>
      {/* marco y puertas del ascensor */}
      <rect x={PX - 34} y={PY - 34} width={PW + 68} height={PH + 34} fill="url(#acero)" />
      <rect x={PX} y={PY} width={PW} height={PH} fill="#0b0b0b" />
      {abierta > 0 && (dentro ?? <InteriorCabina x={PX} y={PY} w={PW} h={PH} luz={1} />)}
      <rect x={PX} y={PY} width={hoja} height={PH} fill="url(#acero)" />
      <rect x={PX + PW - hoja} y={PY} width={hoja} height={PH} fill="url(#acero)" />
      <rect x={PX + hoja - 3} y={PY} width="3" height={PH} fill="#4b5058" />
      <rect x={PX + PW - hoja} y={PY} width="3" height={PH} fill="#4b5058" />
      {/* reflejo vertical en el acero */}
      <rect x={PX + 30} y={PY} width="20" height={PH} fill="#fff" opacity={0.08 * (1 - abierta)} />
      {/* panel de planta y botón de llamada */}
      <PantallaLED x={PX + PW / 2} y={PY - 100} escala={0.75} numero={numero} flecha={flecha} f={f} />
      <rect x={PX + PW + 70} y={960} width="50" height="110" rx="8" fill="url(#acero)" />
      <circle cx={PX + PW + 95} cy={1015} r="14" fill="#f2f2f2" stroke="#666" strokeWidth="3" />
      {/* suelo de mármol en perspectiva */}
      <rect y="1340" width="1080" height="580" fill="url(#marmol)" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${540 + (i - 6) * 70} 1340 L${540 + (i - 6) * 260} 1920`} stroke="#000" strokeOpacity="0.2" strokeWidth="3" />
      ))}
      {[1400, 1480, 1590].map((yy) => (
        <path key={yy} d={`M0 ${yy} L1080 ${yy}`} stroke="#000" strokeOpacity="0.2" strokeWidth="3" />
      ))}
      <rect x={PX - 20} y="1340" width={PW + 40} height="200" fill="#fff" opacity={0.05 + abierta * 0.12} />
      {/* lámparas del techo */}
      {[230, 540, 850].map((cx) => (
        <g key={cx}>
          <rect x={cx - 70} y="250" width="140" height="18" rx="6" fill="#fff7dc" opacity={0.4 + tubo * 0.6} />
          <ellipse cx={cx} cy="700" rx="320" ry="460" fill="url(#cono)" opacity={tubo} />
        </g>
      ))}
      {/* mostrador de portería en primer plano */}
      <rect x="-20" y="1560" width="1120" height="380" fill="#4a3220" />
      <rect x="-20" y="1540" width="1120" height="34" fill="#7a5638" />
      <rect x="-20" y="1574" width="1120" height="10" fill="#000" opacity="0.3" />
      {/* despertador digital, teléfono y monitor */}
      {reloj && (
        <g transform="translate(150 1470)">
          <rect x="-110" y="-50" width="220" height="100" rx="14" fill="#141414" />
          <text x="0" y="22" textAnchor="middle" fontFamily="'DejaVu Sans Mono', monospace" fontWeight="700" fontSize="62" fill="#ff3b2f" style={{ filter: "drop-shadow(0 0 8px #ff2a1f)" }}>
            {reloj}
          </text>
        </g>
      )}
      <g transform="translate(860 1420)">
        <rect x="-140" y="-120" width="280" height="200" rx="14" fill="#1e2024" />
        <rect x="-122" y="-104" width="244" height="164" fill="#13301f" />
        <rect x="-122" y="-104" width="244" height="164" fill="#6dffa0" opacity={0.08 + 0.04 * Math.sin(f / 5)} />
        <rect x="-30" y="80" width="60" height="40" fill="#1e2024" />
      </g>
      <rect width="1080" height="1920" fill="#000" opacity={(1 - tubo) * 0.45} />
    </g>
  );
};

// ------------------------------------------------------------------ interior de la cabina visto desde la cámara del techo
// mujer: nodo que se dibuja dentro (posición en coordenadas del lienzo)
export const Cabina: React.FC<{ f: number; mujer?: React.ReactNode; luz?: number }> = ({ f, mujer, luz = 1 }) => {
  const tubo = parpadeo(f, "cabina", 0.06) * luz;
  return (
    <g>
      <rect width="1080" height="1920" fill="#2c2a26" />
      {/* techo */}
      <polygon points="0,380 1080,380 820,560 260,560" fill="#4a4740" />
      <rect x="400" y="440" width="280" height="60" fill="#fffbe6" opacity={0.5 + tubo * 0.5} />
      {/* paredes laterales con paneles */}
      <polygon points="0,380 260,560 260,1240 0,1640" fill="#6f6a5e" />
      <polygon points="1080,380 820,560 820,1240 1080,1640" fill="#655f53" />
      {[0.3, 0.65].map((k) => (
        <g key={k}>
          <path d={`M${260 * k} ${380 + 180 * k} L${260 * k} ${1640 - 400 * k}`} stroke="#4f4b42" strokeWidth="5" />
          <path d={`M${1080 - 260 * k} ${380 + 180 * k} L${1080 - 260 * k} ${1640 - 400 * k}`} stroke="#4a463d" strokeWidth="5" />
        </g>
      ))}
      {/* pared del fondo con espejo y pasamanos */}
      <rect x="260" y="560" width="560" height="680" fill="#8a8476" />
      <rect x="300" y="590" width="480" height="380" fill="#5d666d" />
      <rect x="300" y="590" width="480" height="380" fill="#000" opacity="0.25" />
      <path d="M300 590 L420 590 L300 760 Z" fill="#fff" opacity="0.08" />
      <rect x="270" y="1020" width="540" height="14" rx="7" fill="#d4d8dd" />
      {/* panel de botones en la pared derecha */}
      <polygon points="900,700 960,660 960,1000 900,1020" fill="#a7adb5" />
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={915 + (i % 2) * 28} cy={700 + Math.floor(i / 2) * 50 - (i % 2) * 6} r="9" fill={i === 11 ? "#ff8a6a" : "#e8e8e8"} />
      ))}
      {/* suelo */}
      <polygon points="260,1240 820,1240 1080,1640 0,1640" fill="#4a4237" />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${260 + i * 112} 1240 L${i * 216} 1640`} stroke="#3a332a" strokeWidth="4" />
      ))}
      <polygon points="0,1640 1080,1640 1080,1920 0,1920" fill="#1b1916" />
      {mujer}
      {/* luz general del fluorescente */}
      <rect width="1080" height="1920" fill="#000" opacity={(1 - tubo) * 0.5} />
    </g>
  );
};
