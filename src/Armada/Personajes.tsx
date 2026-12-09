import React from "react";

// Personajes y objetos de «La Armada Invencible», con el estilo de Napoleón y Pizarro (SVG plano con contorno).
// Los personajes grandes miden ~800 unidades de alto, con el origen (x, y) entre los pies, y miran a la derecha.

const PIEL = "#f1c9a0";
const PIEL_PALIDA = "#f7e3d3";
const ORO = "#f2c230";
const NEGRO = "#1d1a22";
const GORGUERA = "#f4f1e8";

const brazoDe = (cx: number, cy: number, ang: number, manga: string, piel: string, extra?: React.ReactNode) => (
  <g transform={`translate(${cx} ${cy}) rotate(${ang})`}>
    <path d="M 0 0 L 0 165" stroke={manga} strokeWidth={48} strokeLinecap="round" />
    <path d="M -20 150 Q 0 166 20 150" stroke={GORGUERA} strokeWidth={10} fill="none" strokeLinecap="round" />
    {extra}
    <circle cx={0} cy={188} r={21} fill={piel} />
  </g>
);

// ---------- Felipe II: de negro, gorguera, gorra con pluma y el Toisón de Oro ----------
// brazo: brazo derecho (0 = abajo, -90 = al frente, -150 = arriba); triste: 0..1 (cabeza gacha, mano a la frente)
export const Felipe: React.FC<{ x: number; y: number; escala: number; f: number; brazo?: number; triste?: number; voltear?: boolean }> = ({
  x,
  y,
  escala,
  f,
  brazo = 0,
  triste = 0,
  voltear = false,
}) => {
  const respira = Math.sin(f / 14) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${voltear ? -escala : escala} ${escala})`}>
      <ellipse cx={0} cy={0} rx={150} ry={22} fill="rgba(0,0,0,0.35)" />
      {/* capa negra */}
      <path d="M -112 -560 Q -180 -320 -150 -90 L 150 -90 Q 180 -320 112 -560 Z" fill="#141218" stroke="#050407" strokeWidth={5} />
      {/* zapatos y calzas negras */}
      <path d="M -60 0 L -56 -230 L -14 -230 L -10 0 Z M 12 0 L 16 -230 L 58 -230 L 62 0 Z" fill="#26222c" />
      <path d="M -74 0 Q -70 -22 -10 -18 L -8 0 Z M 8 0 L 10 -18 Q 70 -22 76 0 Z" fill="#0c0b0f" />
      {/* calzas abullonadas */}
      <path d="M -84 -350 Q -110 -270 -66 -222 L -6 -222 L 0 -310 L 6 -222 L 66 -222 Q 110 -270 84 -350 Z" fill="#2c2733" stroke="#0c0b0f" strokeWidth={5} />
      <g transform={`translate(0 ${respira * 0.3})`}>
        {/* jubón negro con botones dorados */}
        <path d="M -100 -560 Q -112 -450 -90 -345 L 0 -320 L 90 -345 Q 112 -450 100 -560 Q 0 -585 -100 -560 Z" fill={NEGRO} stroke="#050407" strokeWidth={6} />
        {[-530, -495, -460, -425, -390].map((cy) => (
          <circle key={cy} cx={0} cy={cy} r={6} fill={ORO} />
        ))}
        {/* collar con el Toisón de Oro */}
        <path d="M -70 -560 Q 0 -470 70 -560" stroke={ORO} strokeWidth={9} fill="none" strokeDasharray="14 6" />
        <path d="M -16 -500 L 16 -500 L 10 -470 Q 0 -460 -10 -470 Z" fill={ORO} stroke="#8a6a10" strokeWidth={3} />
        {/* brazo izquierdo: a la frente si está triste */}
        {brazoDe(-104, -548, 20 - triste * 165, NEGRO, PIEL)}
        <ellipse cx={-106} cy={-552} rx={40} ry={22} fill="#2c2733" />
        {/* brazo derecho */}
        {brazoDe(104, -548, brazo, NEGRO, PIEL)}
        <ellipse cx={106} cy={-552} rx={40} ry={22} fill="#2c2733" />
        {/* cabeza (se inclina si está triste) */}
        <g transform={`rotate(${triste * 12} 0 -580)`}>
          <path d="M -70 -582 Q 0 -540 70 -582 Q 60 -552 0 -544 Q -60 -552 -70 -582 Z" fill={GORGUERA} stroke="#cfc8b4" strokeWidth={4} />
          <rect x={-26} y={-610} width={52} height={36} fill={PIEL} />
          <ellipse cx={0} cy={-666} rx={56} ry={70} fill={PIEL} />
          {/* barba corta rubia y mandíbula de los Austrias */}
          <path d="M -54 -662 Q -56 -604 -18 -592 Q 0 -586 18 -592 Q 56 -604 54 -662 Q 36 -626 0 -628 Q -36 -626 -54 -662 Z" fill="#b89a5e" />
          <path d="M -26 -634 Q 0 -642 26 -634" stroke="#8d7444" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M -14 -618 Q 0 -610 14 -618" stroke="#a5523e" strokeWidth={6} fill="none" strokeLinecap="round" />
          <ellipse cx={-21} cy={-674} rx={7} ry={triste > 0.5 ? 3 : 9} fill="#222" />
          <ellipse cx={21} cy={-674} rx={7} ry={triste > 0.5 ? 3 : 9} fill="#222" />
          <path d={`M -34 ${-694 + triste * 6} L -10 -690 M 34 ${-694 + triste * 6} L 10 -690`} stroke="#8d7444" strokeWidth={7} strokeLinecap="round" />
          {/* gorra negra con pluma blanca */}
          <path d="M -66 -712 Q -70 -760 0 -768 Q 70 -760 66 -712 Q 0 -722 -66 -712 Z" fill="#141218" />
          <path d="M -74 -712 Q 0 -728 74 -712 L 70 -700 Q 0 -712 -70 -700 Z" fill="#26222c" />
          <path d="M 30 -756 Q 80 -790 96 -740" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" />
          <circle cx={30} cy={-748} r={8} fill={ORO} />
        </g>
      </g>
    </g>
  );
};

// ---------- Isabel I: pelo pelirrojo rizado, cara blanca, gorguera de abanico, corona y vestido con perlas ----------
export const Isabel: React.FC<{ x: number; y: number; escala: number; f: number; brazo?: number; voltear?: boolean }> = ({ x, y, escala, f, brazo = 0, voltear = false }) => {
  const respira = Math.sin(f / 15) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${voltear ? -escala : escala} ${escala})`}>
      <ellipse cx={0} cy={0} rx={190} ry={24} fill="rgba(0,0,0,0.35)" />
      {/* falda con verdugado */}
      <path d="M -70 -400 Q -200 -300 -190 0 L 190 0 Q 200 -300 70 -400 Z" fill="#f2ead8" stroke="#b9ad92" strokeWidth={6} />
      <path d="M -40 -390 L -80 0 L 80 0 L 40 -390 Z" fill="#b3202c" stroke="#7a1019" strokeWidth={5} />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={0} cy={-340 + i * 60} r={9} fill="#fff" stroke="#cfc8b4" strokeWidth={2} />
      ))}
      {[-150, -100, 100, 150].map((cx, i) => (
        <path key={i} d={`M ${cx} -40 q 10 -20 20 0 q 10 -20 20 0`} stroke={ORO} strokeWidth={5} fill="none" />
      ))}
      <g transform={`translate(0 ${respira * 0.3})`}>
        {/* corpiño en punta */}
        <path d="M -78 -570 Q -86 -480 -60 -400 L 0 -340 L 60 -400 Q 86 -480 78 -570 Q 0 -590 -78 -570 Z" fill="#b3202c" stroke="#7a1019" strokeWidth={6} />
        <path d="M -40 -560 L 0 -360 L 40 -560" stroke={ORO} strokeWidth={6} fill="none" />
        {[-520, -480, -440].map((cy) => (
          <circle key={cy} cx={0} cy={cy} r={8} fill="#fff" />
        ))}
        {/* mangas abullonadas */}
        {brazoDe(-92, -548, 18, "#f2ead8", PIEL_PALIDA)}
        <ellipse cx={-96} cy={-548} rx={52} ry={40} fill="#f2ead8" stroke="#b9ad92" strokeWidth={4} />
        {brazoDe(92, -548, brazo, "#f2ead8", PIEL_PALIDA)}
        <ellipse cx={96} cy={-548} rx={52} ry={40} fill="#f2ead8" stroke="#b9ad92" strokeWidth={4} />
        {/* gorguera de abanico detrás de la cabeza */}
        <path d="M -150 -600 Q -150 -800 0 -820 Q 150 -800 150 -600 Q 0 -560 -150 -600 Z" fill="rgba(255,255,255,0.85)" stroke="#cfc8b4" strokeWidth={4} />
        {Array.from({ length: 9 }, (_, i) => {
          const a = (-160 + i * 17.5) * (Math.PI / 180);
          return <path key={i} d={`M 0 -620 L ${Math.cos(a) * 150} ${-620 + Math.sin(a) * 180}`} stroke="#d9d2bf" strokeWidth={3} />;
        })}
        <rect x={-22} y={-612} width={44} height={36} fill={PIEL_PALIDA} />
        {/* pelo rizado pelirrojo */}
        <ellipse cx={0} cy={-690} rx={78} ry={72} fill="#c4511d" />
        {[-60, -30, 0, 30, 60].map((cx) => (
          <circle key={cx} cx={cx} cy={-740 + Math.abs(cx) * 0.5} r={26} fill="#d2622a" />
        ))}
        <ellipse cx={0} cy={-664} rx={52} ry={64} fill={PIEL_PALIDA} />
        <ellipse cx={-28} cy={-650} rx={12} ry={7} fill="#f2a8a0" opacity={0.7} />
        <ellipse cx={28} cy={-650} rx={12} ry={7} fill="#f2a8a0" opacity={0.7} />
        <ellipse cx={-19} cy={-672} rx={6} ry={8} fill="#222" />
        <ellipse cx={19} cy={-672} rx={6} ry={8} fill="#222" />
        <path d="M -30 -690 Q -19 -696 -8 -690 M 8 -690 Q 19 -696 30 -690" stroke="#c4511d" strokeWidth={4} fill="none" />
        <path d="M -12 -628 Q 0 -622 12 -628" stroke="#b3202c" strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* collar de perlas y corona */}
        <path d="M -40 -578 Q 0 -540 40 -578" stroke="#fff" strokeWidth={8} fill="none" strokeDasharray="2 10" strokeLinecap="round" />
        <path d="M -50 -748 L -54 -800 L -28 -772 L 0 -812 L 28 -772 L 54 -800 L 50 -748 Z" fill={ORO} stroke="#8a6a10" strokeWidth={4} />
        <circle cx={0} cy={-772} r={8} fill="#c8202e" />
        <circle cx={-30} cy={-760} r={6} fill="#2f6fd0" />
        <circle cx={30} cy={-760} r={6} fill="#2f6fd0" />
      </g>
    </g>
  );
};

// ---------- Francis Drake: corsario con gorra, gorguera, barba castaña y espada ----------
export const Drake: React.FC<{ x: number; y: number; escala: number; f: number; brazo?: number; voltear?: boolean }> = ({ x, y, escala, f, brazo = 0, voltear = false }) => {
  const respira = Math.sin(f / 13) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${voltear ? -escala : escala} ${escala})`}>
      <ellipse cx={0} cy={0} rx={150} ry={22} fill="rgba(0,0,0,0.35)" />
      {/* botas altas */}
      <path d="M -64 0 L -60 -240 L -12 -240 L -10 0 Z M 12 0 L 14 -240 L 62 -240 L 66 0 Z" fill="#4a2e1a" />
      <path d="M -72 -240 h 64 v 30 h -64 z M 8 -240 h 64 v 30 h -64 z" fill="#6b4426" />
      <path d="M -84 -350 Q -104 -280 -70 -232 L -6 -232 L 0 -310 L 6 -232 L 70 -232 Q 104 -280 84 -350 Z" fill="#2f4f7a" stroke="#1a2c47" strokeWidth={5} />
      <g transform={`translate(0 ${respira * 0.3})`}>
        {/* jubón granate con cinturón y espada */}
        <path d="M -100 -560 Q -112 -450 -92 -345 L 92 -345 Q 112 -450 100 -560 Q 0 -585 -100 -560 Z" fill="#7a1f2b" stroke="#4a0f17" strokeWidth={6} />
        {[-520, -480, -440, -400].map((cy) => (
          <path key={cy} d={`M -60 ${cy} L 60 ${cy}`} stroke={ORO} strokeWidth={4} opacity={0.8} />
        ))}
        <rect x={-100} y={-372} width={200} height={22} fill="#3b2617" />
        <rect x={-14} y={-376} width={28} height={30} fill={ORO} />
        <path d="M -96 -360 L -170 -120" stroke="#cfd6de" strokeWidth={12} strokeLinecap="round" />
        <path d="M -110 -380 L -78 -340" stroke={ORO} strokeWidth={10} strokeLinecap="round" />
        {brazoDe(-104, -548, 22, "#7a1f2b", PIEL)}
        <ellipse cx={-106} cy={-552} rx={40} ry={22} fill="#5a1520" />
        {brazoDe(104, -548, brazo, "#7a1f2b", PIEL)}
        <ellipse cx={106} cy={-552} rx={40} ry={22} fill="#5a1520" />
        <path d="M -66 -582 Q 0 -545 66 -582 Q 56 -554 0 -547 Q -56 -554 -66 -582 Z" fill={GORGUERA} stroke="#cfc8b4" strokeWidth={4} />
        <rect x={-26} y={-610} width={52} height={36} fill={PIEL} />
        <ellipse cx={0} cy={-666} rx={56} ry={70} fill={PIEL} />
        {/* barba castaña en punta y bigote */}
        <path d="M -54 -660 Q -54 -606 -16 -590 L 0 -560 L 16 -590 Q 54 -606 54 -660 Q 36 -624 0 -626 Q -36 -624 -54 -660 Z" fill="#7a4a24" />
        <path d="M -34 -634 Q -14 -646 0 -636 Q 14 -646 34 -634" stroke="#5a3418" strokeWidth={9} fill="none" strokeLinecap="round" />
        <ellipse cx={-21} cy={-674} rx={7} ry={9} fill="#222" />
        <ellipse cx={21} cy={-674} rx={7} ry={9} fill="#222" />
        <path d="M -34 -698 L -10 -688 M 34 -692 L 10 -690" stroke="#5a3418" strokeWidth={7} strokeLinecap="round" />
        {/* gorra negra ladeada con pluma */}
        <path d="M -70 -708 Q -60 -762 10 -764 Q 76 -756 72 -706 Q 0 -722 -70 -708 Z" fill="#141218" />
        <path d="M 40 -752 Q 90 -800 110 -760" stroke="#c8202e" strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M -60 -716 Q 0 -728 66 -714" stroke={ORO} strokeWidth={5} fill="none" />
      </g>
    </g>
  );
};

// ---------- cofre del tesoro con monedas que saltan ----------
export const Cofre: React.FC<{ x: number; y: number; escala: number; f: number; abre?: number }> = ({ x, y, escala, f, abre = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <ellipse cx={0} cy={0} rx={130} ry={18} fill="rgba(0,0,0,0.35)" />
    <rect x={-110} y={-120} width={220} height={120} rx={10} fill="#7a4a24" stroke="#3b2210" strokeWidth={6} />
    <rect x={-110} y={-80} width={220} height={14} fill="#c9a24a" />
    <ellipse cx={0} cy={-122} rx={100} ry={22 * abre} fill="#ffd54a" />
    {abre > 0.3 &&
      Array.from({ length: 6 }, (_, i) => {
        const t = ((f + i * 9) % 36) / 36;
        const vx = (i - 2.5) * 34;
        return <circle key={i} cx={vx * t * 1.4} cy={-130 - Math.sin(t * Math.PI) * 120} r={14} fill={ORO} stroke="#8a6a10" strokeWidth={3} opacity={1 - t * 0.4} />;
      })}
    <g transform={`translate(0 -120) rotate(${-abre * 70} -110 0)`}>
      <path d="M -112 0 Q -112 -70 0 -76 Q 112 -70 112 0 Z" fill="#8a5a2c" stroke="#3b2210" strokeWidth={6} />
      <path d="M -50 -70 L -50 0 M 50 -70 L 50 0" stroke="#c9a24a" strokeWidth={12} />
    </g>
    <rect x={-16} y={-96} width={32} height={36} rx={6} fill="#c9a24a" stroke="#6b4a10" strokeWidth={3} />
  </g>
);

// ---------- llamas animadas (para brulotes y barcos ardiendo) ----------
export const Fuego: React.FC<{ x: number; y: number; escala: number; f: number; semilla?: number }> = ({ x, y, escala, f, semilla = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    {[0, 1, 2, 3, 4].map((i) => {
      const h = 90 + Math.sin((f + i * 7 + semilla) * 0.7) * 25 + (i % 2) * 30;
      const dx = (i - 2) * 26;
      return (
        <g key={i}>
          <path d={`M ${dx - 26} 0 Q ${dx - 30} ${-h * 0.5} ${dx + Math.sin((f + i) * 0.5) * 10} ${-h} Q ${dx + 30} ${-h * 0.5} ${dx + 26} 0 Z`} fill="#f2731f" opacity={0.9} />
          <path d={`M ${dx - 14} 0 Q ${dx - 16} ${-h * 0.35} ${dx} ${-h * 0.62} Q ${dx + 16} ${-h * 0.35} ${dx + 14} 0 Z`} fill="#ffd54a" />
        </g>
      );
    })}
  </g>
);

// ---------- galeón español: castillos altos y velas con la cruz de Borgoña ----------
// fuego: 0..1 (arde); hundir: 0..1 (escora y se hunde); apagado: 0..1 (gris)
export const Galeon: React.FC<{ x: number; y: number; escala: number; f: number; voltear?: boolean; fuego?: number; hundir?: number; apagado?: number; balanceo?: number }> = ({
  x,
  y,
  escala,
  f,
  voltear = false,
  fuego = 0,
  hundir = 0,
  apagado = 0,
  balanceo = 1,
}) => {
  const b = Math.sin(f / 9) * 3 * balanceo + hundir * 28;
  return (
    <g transform={`translate(${x} ${y + Math.sin(f / 11) * 4 * balanceo + hundir * 260}) rotate(${b}) scale(${voltear ? -escala : escala} ${escala})`} opacity={1 - apagado * 0.45 - hundir * 0.3} style={{ filter: apagado > 0 ? `grayscale(${apagado})` : undefined }}>
      {/* casco */}
      <path d="M -220 -60 L -200 -150 L -130 -150 L -120 -100 L 110 -100 L 120 -130 L 190 -130 L 230 -70 L 180 30 L -170 30 Z" fill="#7a4a24" stroke="#3b2210" strokeWidth={6} />
      <path d="M -205 -80 L 215 -80 M -190 -20 L 200 -20" stroke="#c9a24a" strokeWidth={8} />
      {[-150, -90, -30, 30, 90, 150].map((cx) => (
        <rect key={cx} x={cx - 10} y={-60} width={20} height={20} rx={3} fill="#2b1a0c" />
      ))}
      <path d="M 225 -80 L 300 -110 L 290 -96 L 228 -66 Z" fill="#7a4a24" stroke="#3b2210" strokeWidth={4} />
      {/* mástiles */}
      <rect x={-6} y={-470} width={12} height={370} fill="#3b2210" />
      <rect x={110} y={-400} width={10} height={290} fill="#3b2210" />
      <rect x={-140} y={-360} width={10} height={220} fill="#3b2210" />
      {/* velas */}
      {[
        [0, -440, 110, 130],
        [0, -290, 130, 150],
        [115, -370, 80, 110],
        [115, -240, 92, 110],
      ].map(([cx, top, w, h], i) => (
        <g key={i}>
          <path d={`M ${cx - w} ${top} Q ${cx} ${top + 14} ${cx + w} ${top} L ${cx + w * 0.92} ${top + h} Q ${cx} ${top + h + 20} ${cx - w * 0.92} ${top + h} Z`} fill="#f6efdf" stroke="#b9ad92" strokeWidth={4} />
          <path d={`M ${cx - w * 0.55} ${top + h * 0.18} L ${cx + w * 0.55} ${top + h * 0.85} M ${cx + w * 0.55} ${top + h * 0.18} L ${cx - w * 0.55} ${top + h * 0.85}`} stroke="#c8202e" strokeWidth={14} strokeLinecap="round" />
        </g>
      ))}
      <path d="M -135 -350 L -200 -170 L -135 -170 Z" fill="#f6efdf" stroke="#b9ad92" strokeWidth={4} />
      {/* gallardetes */}
      <path d={`M 6 -470 L ${56 + Math.sin(f / 5) * 6} -460 L 6 -450 Z`} fill="#c8202e" />
      <path d={`M 120 -400 L ${160 + Math.sin(f / 5 + 1) * 6} -392 L 120 -384 Z`} fill={ORO} />
      {fuego > 0 && (
        <g opacity={fuego}>
          <Fuego x={-40} y={-100} escala={1.4} f={f} />
          <Fuego x={120} y={-110} escala={1.1} f={f} semilla={11} />
          <Fuego x={0} y={-300} escala={1.0} f={f} semilla={5} />
        </g>
      )}
    </g>
  );
};

// ---------- barco inglés: más bajo y estilizado, velas con la cruz de San Jorge ----------
// disparo: frames desde el último cañonazo (o -1); fuego: 0..1 (brulote en llamas)
export const BarcoIngles: React.FC<{ x: number; y: number; escala: number; f: number; voltear?: boolean; disparo?: number; fuego?: number }> = ({
  x,
  y,
  escala,
  f,
  voltear = false,
  disparo = -1,
  fuego = 0,
}) => {
  const b = Math.sin(f / 7) * 4;
  return (
    <g transform={`translate(${x} ${y + Math.sin(f / 9) * 4}) rotate(${b}) scale(${voltear ? -escala : escala} ${escala})`}>
      <path d="M -170 -60 L -150 -95 L 140 -80 L 190 -60 L 150 20 L -140 20 Z" fill={fuego > 0.5 ? "#3a2416" : "#5b3a22"} stroke="#2b1a0c" strokeWidth={6} />
      <path d="M -160 -40 L 175 -40" stroke="#e8e0cc" strokeWidth={6} />
      {[-90, -30, 30, 90].map((cx) => (
        <rect key={cx} x={cx - 9} y={-32} width={18} height={16} rx={3} fill="#1a1008" />
      ))}
      <rect x={-5} y={-380} width={10} height={300} fill="#2b1a0c" />
      <rect x={-105} y={-300} width={9} height={220} fill="#2b1a0c" />
      {fuego < 0.6 &&
        [
          [0, -360, 90, 110],
          [0, -235, 104, 120],
          [-100, -280, 64, 150],
        ].map(([cx, top, w, h], i) => (
          <g key={i}>
            <path d={`M ${cx - w} ${top} Q ${cx} ${top + 12} ${cx + w} ${top} L ${cx + w * 0.92} ${top + h} Q ${cx} ${top + h + 18} ${cx - w * 0.92} ${top + h} Z`} fill="#fbfaf5" stroke="#b9ad92" strokeWidth={4} />
            <path d={`M ${cx} ${top + 8} L ${cx} ${top + h} M ${cx - w * 0.9} ${top + h * 0.5} L ${cx + w * 0.9} ${top + h * 0.5}`} stroke="#c8202e" strokeWidth={14} />
          </g>
        ))}
      <path d={`M 5 -380 L ${50 + Math.sin(f / 4) * 6} -372 L 5 -364 Z`} fill="#c8202e" />
      {/* cañonazo */}
      {disparo >= 0 && disparo < 22 && (
        <g transform="translate(-180 -24)">
          <circle cx={-disparo * 3} cy={0} r={18 + disparo * 3} fill="#e9e6df" opacity={Math.max(0, 0.95 - disparo / 22)} />
          {disparo < 5 && <circle cx={-10} cy={0} r={22} fill="#ffd54a" />}
        </g>
      )}
      {fuego > 0 && (
        <g opacity={Math.min(1, fuego * 1.5)}>
          <Fuego x={-60} y={-90} escala={1.3} f={f} />
          <Fuego x={70} y={-90} escala={1.2} f={f} semilla={9} />
          <Fuego x={0} y={-230} escala={1.4} f={f} semilla={4} />
          <Fuego x={0} y={-340} escala={0.9} f={f} semilla={14} />
        </g>
      )}
    </g>
  );
};

// ---------- barquito de mapa (icono pequeño para las flotas sobre el mapa) ----------
export const Mini: React.FC<{ x: number; y: number; s: number; color?: string; f: number; fuego?: boolean; angulo?: number }> = ({ x, y, s, color = "#c8202e", f, fuego = false, angulo = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(f / 8 + x) * 1.5}) rotate(${angulo}) scale(${s})`} style={{ filter: "drop-shadow(0 3px 3px rgba(0,0,0,0.5))" }}>
    <path d="M -22 0 L 22 0 L 15 10 L -15 10 Z" fill="#6b4426" stroke="#2b1a0c" strokeWidth={2} />
    <rect x={-1.5} y={-34} width={3} height={34} fill="#2b1a0c" />
    <path d="M -14 -32 Q 0 -29 14 -32 L 12 -6 Q 0 -3 -12 -6 Z" fill="#fbfaf5" stroke="#8a826e" strokeWidth={1.5} />
    {color === "#c8202e" ? (
      <path d="M -7 -27 L 7 -11 M 7 -27 L -7 -11" stroke={color} strokeWidth={3} strokeLinecap="round" />
    ) : (
      <path d="M 0 -30 L 0 -8 M -11 -19 L 11 -19" stroke="#c8202e" strokeWidth={3} />
    )}
    {fuego && <Fuego x={0} y={4} escala={0.3} f={f} />}
  </g>
);

// ---------- ancla con su cabo; corte: 0..1 (el cabo se parte y el ancla cae) ----------
export const Ancla: React.FC<{ x: number; y: number; escala: number; corte: number }> = ({ x, y, escala, corte }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    {/* cabo de arriba (se queda) */}
    <path d="M 0 -400 Q 10 -330 0 -260" stroke="#b08a52" strokeWidth={16} fill="none" strokeLinecap="round" />
    <g transform={`translate(0 ${corte * corte * 600}) rotate(${corte * 25})`} opacity={1 - corte * 0.8}>
      <path d="M 0 -240 Q -8 -200 0 -160" stroke="#b08a52" strokeWidth={16} fill="none" strokeLinecap="round" />
      <circle cx={0} cy={-140} r={22} fill="none" stroke="#3d4650" strokeWidth={12} />
      <rect x={-10} y={-120} width={20} height={190} fill="#4b5560" />
      <rect x={-60} y={-100} width={120} height={18} rx={6} fill="#4b5560" />
      <path d="M -110 0 Q -80 90 0 90 Q 80 90 110 0" stroke="#4b5560" strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d="M -126 20 L -110 -26 L -86 12 Z M 126 20 L 110 -26 L 86 12 Z" fill="#4b5560" />
    </g>
    {/* chispa del corte */}
    {corte > 0 && corte < 0.35 && <path d="M -40 -250 L 40 -250 M -28 -280 L 28 -220 M 28 -280 L -28 -220" stroke="#fff" strokeWidth={8} strokeLinecap="round" />}
  </g>
);

// ---------- reloj de arena (esperar) ----------
export const RelojArena: React.FC<{ x: number; y: number; escala: number; t: number; f: number }> = ({ x, y, escala, t, f }) => (
  <g transform={`translate(${x} ${y}) scale(${escala}) rotate(${Math.sin(f / 20) * 3})`}>
    <rect x={-90} y={-330} width={180} height={24} rx={8} fill="#7a4a24" stroke="#3b2210" strokeWidth={5} />
    <rect x={-90} y={-24} width={180} height={24} rx={8} fill="#7a4a24" stroke="#3b2210" strokeWidth={5} />
    <path d="M -70 -306 Q -70 -200 -8 -165 Q -70 -130 -70 -24 L 70 -24 Q 70 -130 8 -165 Q 70 -200 70 -306 Z" fill="rgba(220,240,255,0.55)" stroke="#9fb7c9" strokeWidth={5} />
    <path d={`M ${-60 * (1 - t)} ${-300 + 120 * t} Q 0 ${-290 + 120 * t} ${60 * (1 - t)} ${-300 + 120 * t} L 6 -172 L -6 -172 Z`} fill="#e3b35a" opacity={t < 0.98 ? 1 : 0} />
    <path d={`M -64 -30 Q 0 ${-30 - 110 * t} 64 -30 Z`} fill="#e3b35a" />
    {t < 0.98 && <rect x={-2.5} y={-170} width={5} height={140} fill="#e3b35a" />}
    <rect x={-88} y={-306} width={10} height={282} fill="#5a3418" />
    <rect x={78} y={-306} width={10} height={282} fill="#5a3418" />
  </g>
);
