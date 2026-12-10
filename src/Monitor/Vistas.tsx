import React from "react";
import { random } from "remotion";
import { ManoRealista } from "../comun/Terror/ManoRealista";
import { Mujer } from "../comun/Terror/Mujer";

// Piezas del vídeo "El monitor del bebé": receptor del vigilabebés, habitación del bebé (vista por la cámara),
// cuna balancín con móvil, salón a oscuras, teléfono y foto de la abuela. Todo en SVG 1080×1920.

// ------------------------------------------------------------------ receptor del vigilabebés
// Centro en (0,0) a escala 1: cuerpo de 440×600. La pantalla va de (-180,-250) a (180,20): 360×270.
export const PANTALLA = { x: -180, y: -250, w: 360, h: 270 };

export const Receptor: React.FC<{ f: number; encendido: number; nivel?: number; id: string }> = ({ f, encendido, nivel = 0, id }) => {
  const leds = 5;
  const activos = Math.round(nivel * leds);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}Plast`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3f1ea" />
          <stop offset="0.55" stopColor="#d9d6cc" />
          <stop offset="1" stopColor="#a9a69c" />
        </linearGradient>
        <linearGradient id={`${id}Borde`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}Glow`}>
          <stop offset="0" stopColor="#7dffa6" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7dffa6" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* resplandor verde de la pantalla sobre la mesa y la pared */}
      <ellipse cx="0" cy="-100" rx="900" ry="700" fill={`url(#${id}Glow)`} opacity={encendido * 0.55} />
      {/* sombra */}
      <ellipse cx="20" cy="300" rx="260" ry="34" fill="#000" opacity="0.6" />
      {/* antena */}
      <rect x="150" y="-470" width="34" height="200" rx="16" fill="#cfccc2" />
      <rect x="158" y="-470" width="8" height="190" rx="4" fill="#fff" opacity="0.4" />
      {/* cuerpo */}
      <rect x="-220" y="-300" width="440" height="600" rx="70" fill={`url(#${id}Plast)`} />
      <rect x="-212" y="-292" width="424" height="200" rx="64" fill={`url(#${id}Borde)`} opacity="0.35" />
      <rect x="-220" y="-300" width="440" height="600" rx="70" fill="none" stroke="#8e8b82" strokeWidth="3" />
      {/* marco de la pantalla */}
      <rect x={PANTALLA.x - 16} y={PANTALLA.y - 16} width={PANTALLA.w + 32} height={PANTALLA.h + 32} rx="22" fill="#1b1d1f" />
      <rect x={PANTALLA.x} y={PANTALLA.y} width={PANTALLA.w} height={PANTALLA.h} rx="6" fill="#030503" />
      {/* reflejo en el cristal */}
      <path d={`M${PANTALLA.x} ${PANTALLA.y} L${PANTALLA.x + 140} ${PANTALLA.y} L${PANTALLA.x + 40} ${PANTALLA.y + PANTALLA.h} L${PANTALLA.x} ${PANTALLA.y + PANTALLA.h} Z`} fill="#fff" opacity="0.05" />
      {/* luces de nivel de sonido */}
      {Array.from({ length: leds }, (_, i) => {
        const on = i < activos && encendido > 0.5;
        const color = i < 2 ? "#5dff7a" : i < 4 ? "#ffcf3a" : "#ff3b30";
        return (
          <g key={i}>
            <rect x={-130 + i * 56} y="62" width="40" height="22" rx="6" fill={on ? color : "#5a5850"} />
            {on && <rect x={-130 + i * 56 - 10} y="52" width="60" height="42" rx="14" fill={color} opacity="0.25" style={{ filter: "blur(6px)" }} />}
          </g>
        );
      })}
      {/* rejilla del altavoz */}
      {Array.from({ length: 30 }, (_, i) => (
        <circle key={i} cx={-105 + (i % 10) * 23} cy={128 + Math.floor(i / 10) * 22} r="5.5" fill="#6d6a62" />
      ))}
      {/* botones */}
      {[-120, 0, 120].map((bx, i) => (
        <g key={bx}>
          <rect x={bx - 42} y="214" width="84" height="44" rx="22" fill="#c7c4ba" stroke="#8e8b82" strokeWidth="2" />
          <text x={bx} y="245" textAnchor="middle" fontFamily="'DejaVu Sans', sans-serif" fontSize="22" fontWeight="700" fill="#6d6a62">
            {["−", "◉", "+"][i]}
          </text>
        </g>
      ))}
      {/* piloto de encendido */}
      <circle cx="-170" cy="-276" r="7" fill={encendido > 0.5 ? "#59ff7e" : "#3a3a36"} />
      {encendido > 0.5 && <circle cx="-170" cy="-276" r="16" fill="#59ff7e" opacity={0.3 + 0.2 * Math.sin(f / 6)} />}
    </g>
  );
};

// ------------------------------------------------------------------ cuna balancín con móvil
// Centro de la base en (0,0). Mide 600 de ancho y unos 420 de alto. angulo en grados.
export const Cuna: React.FC<{ angulo: number; f: number; id: string; bebe?: boolean }> = ({ angulo, f, id, bebe = true }) => (
  <g transform={`rotate(${angulo} 0 40)`}>
    <defs>
      <linearGradient id={`${id}Mad`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#efe9dc" />
        <stop offset="1" stopColor="#b9b2a2" />
      </linearGradient>
      <linearGradient id={`${id}Manta`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#9aa3ad" />
        <stop offset="0.5" stopColor="#d5dbe1" />
        <stop offset="1" stopColor="#8f98a2" />
      </linearGradient>
    </defs>
    {/* balancines curvos */}
    <path d="M-330 10 Q0 90 330 10" stroke="#a49c8b" strokeWidth="22" fill="none" strokeLinecap="round" />
    {/* patas */}
    {[-280, 280].map((px) => (
      <rect key={px} x={px - 14} y="-420" width="28" height="440" rx="8" fill={`url(#${id}Mad)`} />
    ))}
    {/* barrote trasero alto */}
    <rect x="-290" y="-400" width="580" height="24" rx="10" fill="#d8d1c2" />
    {/* colchón y manta con el bebé */}
    <rect x="-266" y="-150" width="532" height="60" rx="14" fill="#e9e6df" />
    <path d="M-250 -150 C-200 -205 120 -215 250 -160 L250 -120 L-250 -120 Z" fill={`url(#${id}Manta)`} />
    {bebe && (
      <g transform="translate(-170 -178)">
        <ellipse cx="0" cy="0" rx="46" ry="40" fill="#e6c7ae" />
        <path d="M-50 -2 C-50 -50 50 -50 50 -2 C40 -24 -40 -24 -50 -2 Z" fill="#c9ced6" />
        <path d="M-14 6 q6 -4 12 0 M8 6 q6 -4 12 0" stroke="#5a4036" strokeWidth="3" fill="none" />
        <ellipse cx="4" cy="20" rx={5 + Math.abs(Math.sin(f / 5)) * 2} ry={3 + Math.abs(Math.sin(f / 5)) * 3} fill="#7a3e38" />
      </g>
    )}
    {/* barrotes delanteros */}
    {Array.from({ length: 13 }, (_, i) => (
      <rect key={i} x={-256 + i * 42} y="-330" width="14" height="300" rx="6" fill={`url(#${id}Mad)`} />
    ))}
    <rect x="-296" y="-344" width="592" height="26" rx="12" fill="#efe9dc" />
    <rect x="-296" y="-50" width="592" height="30" rx="10" fill="#cfc8b8" />
    <rect x="-296" y="-344" width="592" height="8" rx="4" fill="#fff" opacity="0.5" />
  </g>
);

// móvil colgado del techo, girando despacio. (0,0) = punto de cuelgue
export const Movil: React.FC<{ f: number; velocidad?: number; largo?: number }> = ({ f, velocidad = 1, largo = 300 }) => {
  const giro = (f * velocidad) / 40;
  return (
    <g>
      <line x1="0" y1="0" x2="0" y2={largo} stroke="#d6d2c6" strokeWidth="3" />
      <ellipse cx="0" cy={largo} rx="150" ry="16" fill="none" stroke="#d6d2c6" strokeWidth="5" />
      {Array.from({ length: 5 }, (_, i) => {
        const a = giro + (i * Math.PI * 2) / 5;
        const x = Math.cos(a) * 150;
        const prof = Math.sin(a);
        const y = largo + prof * 16;
        const h = 80 + (i % 2) * 40;
        const forma = i % 3;
        return (
          <g key={i} opacity={0.65 + prof * 0.35}>
            <line x1={x} y1={y} x2={x} y2={y + h} stroke="#d6d2c6" strokeWidth="2" />
            <g transform={`translate(${x} ${y + h + 26}) scale(${0.85 + prof * 0.15})`}>
              {forma === 0 && <path d="M0 -28 L8 -9 L28 -9 L12 3 L18 24 L0 12 L-18 24 L-12 3 L-28 -9 L-8 -9 Z" fill="#e8e2cf" />}
              {forma === 1 && <path d="M8 -26 A26 26 0 1 0 8 26 A20 20 0 1 1 8 -26 Z" fill="#dcd6c4" />}
              {forma === 2 && (
                <g>
                  <circle r="22" fill="#cfc9b8" />
                  <circle cx="-15" cy="-18" r="9" fill="#cfc9b8" />
                  <circle cx="15" cy="-18" r="9" fill="#cfc9b8" />
                </g>
              )}
            </g>
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ habitación del bebé (lo que ve la cámara)
// Composición pensada para leerse entera a pantalla completa y, en la franja central (y 560–1360), dentro del monitor.
export const Cuarto: React.FC<{
  f: number;
  angulo: number; // balanceo de la cuna
  mujer?: number; // 0..1 opacidad de la mujer
  giroMujer?: number;
  cabeza?: number;
  mano?: number; // 0..1 mano pálida sobre la cuna
  movil?: number;
  bebe?: boolean; // bebé en la cuna
  ojos?: number; // brillo de los ojos de la mujer
  delante?: React.ReactNode; // capas extra delante de la mujer (brazos, bebé en brazos…)
  id: string;
}> = ({ f, angulo, mujer = 0, giroMujer = 0, cabeza = 0, mano = 0, movil = 0.6, bebe = true, ojos = 0, delante, id }) => {
  const CX = 540;
  const BASE = 1330;
  // punto de la barandilla que agarra la mano (gira con la cuna)
  const rad = (angulo * Math.PI) / 180;
  const px = 150;
  const py = -344;
  const manoX = CX + px * Math.cos(rad) - (py - 40) * Math.sin(rad);
  const manoY = BASE + 40 + px * Math.sin(rad) + (py - 40) * Math.cos(rad);
  return (
    <g>
      <defs>
        <pattern id={`${id}Papel`} width="120" height="160" patternUnits="userSpaceOnUse">
          <rect width="120" height="160" fill="#8d9298" />
          <rect x="0" width="56" height="160" fill="#979ca2" />
          <path d="M88 40 l5 11 l12 1 l-9 8 l3 12 l-11 -6 l-11 6 l3 -12 l-9 -8 l12 -1 Z" fill="#a9adb2" />
          <circle cx="28" cy="120" r="7" fill="#a4a8ad" />
        </pattern>
        <linearGradient id={`${id}Suelo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4540" />
          <stop offset="1" stopColor="#2a2724" />
        </linearGradient>
        <radialGradient id={`${id}Luna`} cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* pared */}
      <rect width="1080" height="1250" fill={`url(#${id}Papel)`} />
      <rect y="1180" width="1080" height="70" fill="#b7b3ab" />
      {/* suelo de tarima en perspectiva */}
      <rect y="1250" width="1080" height="670" fill={`url(#${id}Suelo)`} />
      {Array.from({ length: 13 }, (_, i) => (
        <line key={i} x1={540 + (i - 6) * 120} y1="1250" x2={540 + (i - 6) * 330} y2="1920" stroke="#1d1b18" strokeWidth="3" opacity="0.6" />
      ))}
      {[1330, 1440, 1600, 1800].map((y) => (
        <line key={y} x1="0" y1={y} x2="1080" y2={y} stroke="#1d1b18" strokeWidth="2" opacity="0.4" />
      ))}
      {/* ventana con cortinas y luz de luna */}
      <g transform="translate(70 560)">
        <rect width="290" height="420" fill="#1a1d22" />
        <rect x="10" y="10" width="270" height="400" fill="#c9d0d8" opacity="0.55" />
        <rect x="140" y="10" width="10" height="400" fill="#6a6e74" />
        <rect x="10" y="205" width="270" height="10" fill="#6a6e74" />
        <path d="M-30 -20 C10 140 -10 300 20 450 L-40 450 L-40 -20 Z" fill="#b9b3a6" />
        <path d="M320 -20 C280 140 300 300 270 450 L330 450 L330 -20 Z" fill="#b9b3a6" />
        <rect x="-50" y="-34" width="390" height="16" rx="8" fill="#6a6e74" />
      </g>
      <path d="M200 980 L470 1250 L760 1250 L360 980 Z" fill={`url(#${id}Luna)`} opacity="0.35" />
      {/* cuadro de un osito y estantería */}
      <g transform="translate(760 560)">
        <rect width="190" height="230" fill="#5c5852" />
        <rect x="14" y="14" width="162" height="202" fill="#c3beb2" />
        <circle cx="95" cy="110" r="44" fill="#8f8677" />
        <circle cx="62" cy="72" r="18" fill="#8f8677" />
        <circle cx="128" cy="72" r="18" fill="#8f8677" />
      </g>
      <rect x="720" y="900" width="300" height="18" fill="#6b655b" />
      <rect x="760" y="830" width="60" height="70" rx="8" fill="#a7a194" />
      <circle cx="900" cy="862" r="38" fill="#7c7569" />
      {/* mecedora vacía a la derecha */}
      <g transform="translate(900 1420)" opacity="0.9">
        <path d="M-120 20 Q0 60 120 20" stroke="#3a342d" strokeWidth="14" fill="none" />
        <rect x="-90" y="-300" width="18" height="310" fill="#4a433a" />
        <rect x="72" y="-300" width="18" height="310" fill="#4a433a" />
        <rect x="-96" y="-120" width="190" height="26" fill="#5a5247" />
        {Array.from({ length: 5 }, (_, i) => (
          <rect key={i} x={-70 + i * 32} y="-290" width="10" height="170" fill="#4a433a" />
        ))}
      </g>
      {/* la mujer, detrás de la cuna */}
      {mujer > 0 && (
        <g opacity={mujer}>
          <Mujer id={`${id}M`} x={CX + 90} y={BASE - 30} escala={1.32} giro={giroMujer} cabeza={cabeza} ojos={ojos} f={f} />
          {delante}
        </g>
      )}
      {/* cuna */}
      <g transform={`translate(${CX} ${BASE})`}>
        <Cuna angulo={angulo} f={f} id={`${id}C`} bebe={bebe} />
      </g>
      {/* mano pálida en la barandilla, con el brazo que sube hacia la mujer */}
      {mano > 0 && (
        <g opacity={mano}>
          <path d={`M${manoX - 18} ${manoY - 60} C${manoX - 10} ${manoY - 260} ${manoX + 40} ${manoY - 420} ${manoX + 70} ${manoY - 560} L${manoX + 110} ${manoY - 556} C${manoX + 80} ${manoY - 410} ${manoX + 30} ${manoY - 250} ${manoX + 26} ${manoY - 56} Z`} fill="#b9beb6" />
          <ManoRealista id={`${id}Mano`} x={manoX} y={manoY - 6} escala={0.42} giro={180} pose="agarrar" tono="palida" manga={null} sombra={false} f={f} />
        </g>
      )}
      {/* móvil sobre la cuna */}
      <g transform={`translate(${CX - 40} 0)`}>
        <Movil f={f} velocidad={movil} largo={560} />
      </g>
      {/* manchas de luz infrarroja: el centro iluminado, los bordes negros */}
      <rect width="1080" height="1920" fill={`url(#${id}Luna)`} opacity="0.15" />
    </g>
  );
};

// ------------------------------------------------------------------ salón a oscuras
// Pared con ventana de lamas, reloj de pared, escalera que sube a la oscuridad y puerta del pasillo.
export const Salon: React.FC<{ f: number; luz: number; hora?: [number, number]; id: string }> = ({ f, luz, hora = [3, 10], id }) => {
  const aH = ((hora[0] % 12) + hora[1] / 60) * 30;
  const aM = hora[1] * 6;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}Pared`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1218" />
          <stop offset="1" stopColor="#1a2027" />
        </linearGradient>
        <radialGradient id={`${id}Verde`} cx="0.5" cy="0.72" r="0.55">
          <stop offset="0" stopColor="#5dff8f" stopOpacity="0.32" />
          <stop offset="1" stopColor="#5dff8f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" fill={`url(#${id}Pared)`} />
      {/* ventana con lamas: rayas de luna en la pared */}
      <g transform="translate(90 330)">
        <rect width="360" height="520" fill="#06090d" />
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x="10" y={14 + i * 31} width="340" height="14" fill="#7d8fa8" opacity={0.35 + 0.1 * Math.sin(i)} />
        ))}
        <rect x="-16" y="-16" width="392" height="16" fill="#2a3038" />
      </g>
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${470} ${900 + i * 46} L${1080} ${1060 + i * 70} L${1080} ${1078 + i * 70} L${470} ${912 + i * 46} Z`} fill="#8aa0c0" opacity="0.06" />
      ))}
      {/* reloj de pared */}
      <g transform="translate(760 480)">
        <circle r="96" fill="#2a2620" />
        <circle r="82" fill="#cfc8b6" opacity={0.25 + luz * 0.5} />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x="-3" y="-76" width="6" height="14" fill="#1a1712" transform={`rotate(${i * 30})`} />
        ))}
        <rect x="-5" y="-46" width="10" height="50" rx="4" fill="#111" transform={`rotate(${aH})`} />
        <rect x="-3.5" y="-70" width="7" height="74" rx="3" fill="#111" transform={`rotate(${aM})`} />
        <rect x="-1.5" y="-74" width="3" height="84" fill="#9b2a22" transform={`rotate(${(f * 6) % 360})`} />
        <circle r="7" fill="#111" />
      </g>
      {/* escalera que sube a la planta de arriba, a la derecha */}
      <g opacity="0.95">
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <path d={`M${1080 - i * 8} ${1300 - i * 70} L${880 - i * 52} ${1300 - i * 70} L${880 - i * 52} ${1320 - i * 70} L${1080 - i * 8} ${1320 - i * 70} Z`} fill="#2b2620" opacity={1 - i * 0.09} />
          </g>
        ))}
        <path d="M860 1200 L440 680" stroke="#3a3128" strokeWidth="14" />
        {Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1={840 - i * 52} y1={1176 - i * 64} x2={840 - i * 52} y2={1290 - i * 70} stroke="#3a3128" strokeWidth="8" />
        ))}
        <rect x="400" y="380" width="680" height="300" fill="#020304" opacity="0.85" />
      </g>
      {/* suelo y alfombra */}
      <rect y="1380" width="1080" height="540" fill="#14110e" />
      <ellipse cx="540" cy="1650" rx="560" ry="200" fill="#2a1f1a" opacity="0.8" />
      {/* sofá a la izquierda, de lado */}
      <path d="M-40 1180 L300 1180 Q330 1180 330 1220 L330 1420 L-40 1420 Z" fill="#232a33" />
      <rect x="-40" y="1300" width="390" height="130" rx="20" fill="#2c343f" />
      <rect x="250" y="1240" width="110" height="200" rx="40" fill="#2a313b" />
      {/* resplandor del monitor */}
      <rect width="1080" height="1920" fill={`url(#${id}Verde)`} opacity={luz} />
    </g>
  );
};

// mesa baja de madera en primer plano (borde superior en y)
export const Mesa: React.FC<{ y: number; luz: number; id: string }> = ({ y, luz, id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}Tablero`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3b2a1e" />
        <stop offset="1" stopColor="#1e140d" />
      </linearGradient>
    </defs>
    <path d={`M-60 ${y} L1140 ${y} L1180 ${y + 300} L-100 ${y + 300} Z`} fill={`url(#${id}Tablero)`} />
    <path d={`M-60 ${y} L1140 ${y} L1142 ${y + 10} L-62 ${y + 10} Z`} fill="#6a4e36" opacity="0.7" />
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} d={`M-60 ${y + 30 + i * 45} C300 ${y + 20 + i * 45} 700 ${y + 50 + i * 45} 1140 ${y + 34 + i * 45}`} stroke="#000" strokeOpacity="0.18" strokeWidth="3" fill="none" />
    ))}
    <rect x="-100" y={y + 300} width="1280" height="900" fill="#100b08" />
    <ellipse cx="540" cy={y + 60} rx="520" ry="90" fill="#5dff8f" opacity={luz * 0.12} />
  </g>
);

// ------------------------------------------------------------------ teléfono
export const Movilfono: React.FC<{ f: number; estado: "llamando" | "llamada"; segundos?: number; nivel?: number }> = ({ f, estado, segundos = 0, nivel = 0 }) => {
  const pulso = 1 + 0.08 * Math.sin(f / 5);
  const mm = String(Math.floor(segundos / 60)).padStart(2, "0");
  const ss = String(Math.floor(segundos % 60)).padStart(2, "0");
  return (
    <g>
      <rect x="-230" y="-470" width="460" height="940" rx="64" fill="#0b0b0d" />
      <rect x="-214" y="-454" width="428" height="908" rx="52" fill="#141a22" />
      <rect x="-214" y="-454" width="428" height="908" rx="52" fill="url(#fondoTel)" />
      <defs>
        <linearGradient id="fondoTel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a3a4c" />
          <stop offset="1" stopColor="#0d1218" />
        </linearGradient>
      </defs>
      <rect x="-60" y="-440" width="120" height="30" rx="15" fill="#000" />
      <text x="0" y="-330" textAnchor="middle" fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize="30" fill="#c9d3de">
        {estado === "llamando" ? "llamando…" : `${mm}:${ss}`}
      </text>
      <circle cx="0" cy="-170" r={92 * (estado === "llamando" ? pulso : 1)} fill="#5b6b7c" opacity="0.35" />
      <circle cx="0" cy="-170" r="80" fill="#7d8ea0" />
      <text x="0" y="-145" textAnchor="middle" fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize="72" fontWeight="700" fill="#eef3f8">
        O
      </text>
      <text x="0" y="-30" textAnchor="middle" fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize="48" fontWeight="700" fill="#fff">
        Sra. Ortega
      </text>
      <text x="0" y="16" textAnchor="middle" fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize="28" fill="#9fb0c2">
        móvil
      </text>
      {/* onda de voz */}
      {estado === "llamada" &&
        Array.from({ length: 21 }, (_, i) => {
          const h = 8 + nivel * 90 * Math.abs(Math.sin(f / 2.3 + i * 0.9)) * (1 - Math.abs(i - 10) / 12);
          return <rect key={i} x={-150 + i * 15} y={110 - h / 2} width="9" height={h} rx="4" fill="#8fe3a8" />;
        })}
      {/* botón de colgar */}
      <circle cx="0" cy="330" r="62" fill="#e8413a" />
      <path d="M-34 336 C-20 316 20 316 34 336 L26 348 L12 340 L12 328 C4 326 -4 326 -12 328 L-12 340 L-26 348 Z" fill="#fff" />
    </g>
  );
};

// ------------------------------------------------------------------ foto enmarcada de la abuela con el bebé
export const FotoAbuela: React.FC<{ luto: number; id: string }> = ({ luto, id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}Sepia`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c9b28f" />
        <stop offset="1" stopColor="#8a7458" />
      </linearGradient>
      <clipPath id={`${id}Clip`}>
        <rect x="-170" y="-220" width="340" height="440" />
      </clipPath>
    </defs>
    <rect x="-210" y="-260" width="420" height="520" fill="#3b2a1a" />
    <rect x="-196" y="-246" width="392" height="492" fill="#5a4128" />
    <rect x="-180" y="-230" width="360" height="460" fill="#efe6d2" />
    <g clipPath={`url(#${id}Clip)`}>
      <rect x="-170" y="-220" width="340" height="440" fill={`url(#${id}Sepia)`} />
      {/* la abuela, de medio cuerpo, con un bebé en brazos */}
      <g transform="translate(0 400) scale(0.78)">
        <path d="M-150 0 C-150 -260 -120 -420 0 -430 C120 -420 150 -260 150 0 Z" fill="#4a3a2c" />
        <ellipse cx="0" cy="-520" rx="78" ry="96" fill="#d8b896" />
        <path d="M-82 -540 C-90 -640 90 -640 82 -540 C70 -590 -70 -590 -82 -540 Z" fill="#cfcac0" />
        <circle cx="0" cy="-628" r="38" fill="#cfcac0" />
        <path d="M-30 -530 q10 -6 20 0 M10 -530 q10 -6 20 0" stroke="#3a2a1e" strokeWidth="5" fill="none" />
        <path d="M-26 -470 Q0 -452 26 -470" stroke="#7a4a3a" strokeWidth="5" fill="none" />
        <path d="M-40 -500 q-8 10 0 20 M40 -500 q8 10 0 20" stroke="#a88a6c" strokeWidth="3" fill="none" />
        <ellipse cx="-10" cy="-300" rx="120" ry="80" fill="#efe9dc" />
        <ellipse cx="-70" cy="-320" rx="44" ry="40" fill="#e6c7ae" />
      </g>
      <rect x="-170" y="-220" width="340" height="440" fill="#3a2a1a" opacity="0.15" />
    </g>
    {/* lazo negro de luto en la esquina */}
    <g opacity={luto}>
      <path d="M90 -260 L210 -260 L210 -140 Z" fill="#050505" />
      <path d="M120 -260 L210 -170 L210 -140 L90 -260 Z" fill="#000" />
      <path d="M140 -250 L200 -190" stroke="#2a2a2a" strokeWidth="4" />
    </g>
  </g>
);

// vela encendida (base en 0,0)
export const Vela: React.FC<{ f: number; encendida: number }> = ({ f, encendida }) => {
  const t = Math.sin(f / 3) * 3 + (random(`vela${Math.floor(f / 2)}`) - 0.5) * 3;
  return (
    <g>
      <rect x="-34" y="-150" width="68" height="150" rx="6" fill="#e9e1cc" />
      <ellipse cx="0" cy="-150" rx="34" ry="8" fill="#f6efdc" />
      <line x1="0" y1="-150" x2="0" y2="-168" stroke="#222" strokeWidth="3" />
      {encendida > 0 && (
        <g opacity={encendida}>
          <circle cx="0" cy="-200" r="120" fill="#ffb24a" opacity="0.14" />
          <path d={`M0 ${-230 + t} C14 -200 12 -176 0 -168 C-12 -176 -14 -200 0 ${-230 + t} Z`} fill="#ffd27a" />
          <path d={`M0 ${-210 + t} C6 -192 6 -178 0 -172 C-6 -178 -6 -192 0 ${-210 + t} Z`} fill="#fff6dc" />
        </g>
      )}
    </g>
  );
};
