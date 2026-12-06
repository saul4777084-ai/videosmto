import React from "react";

// Personajes y objetos dibujados con SVG, con el mismo estilo que los de Napoleón (src/Napoleon/Personajes.tsx).
// Los personajes grandes miden ~740 unidades de alto, con el origen (x, y) entre los pies, y miran a la derecha.

const PIEL_ESP = "#f1c9a0";
const PIEL_INCA = "#b9824f";
const ACERO = "#c9d3dc";
const ACERO_OSCURO = "#6f7d8a";
const ORO = "#f2c230";

// ---------- Francisco Pizarro (conquistador) ----------
// brazo: ángulo del brazo derecho (0 = abajo, -90 = al frente, -150 = arriba); espada: 0..1 (la saca)
// caida: 0..1 (se desploma hacia atrás)
export const Pizarro: React.FC<{
  x: number;
  y: number;
  escala: number;
  f: number;
  brazo?: number;
  espada?: number;
  caida?: number;
  voltear?: boolean;
  pergamino?: number;
}> = ({ x, y, escala, f, brazo = 0, espada = 0, caida = 0, voltear = false, pergamino = 0 }) => {
  const respira = Math.sin(f / 14) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${voltear ? -escala : escala} ${escala}) rotate(${-caida * 80}) translate(0 ${caida * 40})`} opacity={1 - caida * 0.35}>
      <ellipse cx={0} cy={0} rx={150} ry={22} fill="rgba(0,0,0,0.35)" />
      {/* capa negra por detrás */}
      <path d="M -110 -560 Q -175 -330 -150 -120 L -40 -150 L -20 -540 Z" fill="#1d1a22" stroke="#0b0a0e" strokeWidth={5} />
      {/* botas altas y calzas */}
      <path d="M -66 0 L -62 -200 L -14 -200 L -12 0 Z" fill="#3b2617" />
      <path d="M 14 0 L 16 -200 L 64 -200 L 68 0 Z" fill="#3b2617" />
      <path d="M -72 -200 h 64 v 24 h -64 z M 10 -200 h 64 v 24 h -64 z" fill="#5a3b22" />
      {/* gregüescos rojos acuchillados */}
      <path d="M -80 -340 Q -100 -260 -70 -205 L -10 -205 L 0 -300 L 10 -205 L 70 -205 Q 100 -260 80 -340 Z" fill="#a3212b" stroke="#6d1219" strokeWidth={5} />
      {[-52, -30, 30, 52].map((cx) => (
        <path key={cx} d={`M ${cx} -330 L ${cx * 0.9} -215`} stroke="#e8c24a" strokeWidth={6} />
      ))}
      <g transform={`translate(0 ${respira * 0.3})`}>
        {/* escarcelas (faldones de acero) */}
        <path d="M -98 -390 L 98 -390 L 104 -335 L -104 -335 Z" fill={ACERO} stroke={ACERO_OSCURO} strokeWidth={5} />
        <path d="M -98 -362 L 98 -362" stroke={ACERO_OSCURO} strokeWidth={4} />
        {/* coraza (peto) */}
        <path d="M -105 -560 Q -120 -470 -98 -385 L 98 -385 Q 120 -470 105 -560 Q 0 -585 -105 -560 Z" fill={ACERO} stroke={ACERO_OSCURO} strokeWidth={6} />
        <path d="M 0 -575 L 0 -392" stroke={ACERO_OSCURO} strokeWidth={5} />
        <path d="M -70 -540 Q -80 -470 -60 -410" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.55} fill="none" />
        {/* banda roja de capitán */}
        <path d="M -105 -545 L 100 -420 L 92 -398 L -108 -520 Z" fill="#c8202e" />
        {/* brazo izquierdo: mano en la cadera */}
        <path d="M -102 -545 Q -160 -470 -120 -410 Q -90 -385 -70 -395" fill="none" stroke="#a3212b" strokeWidth={50} strokeLinecap="round" />
        <circle cx={-68} cy={-396} r={19} fill={PIEL_ESP} />
        <ellipse cx={-108} cy={-552} rx={44} ry={22} fill={ACERO} stroke={ACERO_OSCURO} strokeWidth={5} />
        {/* brazo derecho */}
        <g transform={`translate(106 -548) rotate(${brazo})`}>
          <path d="M 0 0 L 0 165" stroke="#a3212b" strokeWidth={50} strokeLinecap="round" />
          <path d="M -24 120 L 24 120 L 26 168 L -26 168 Z" fill={ACERO} stroke={ACERO_OSCURO} strokeWidth={4} />
          {espada > 0 && (
            <g transform={`translate(0 192) scale(1 ${espada})`}>
              <rect x={-34} y={-12} width={68} height={14} rx={6} fill={ORO} stroke="#8a6a10" strokeWidth={3} />
              <path d="M -9 0 L 9 0 L 5 300 L 0 320 L -5 300 Z" fill="#eef3f8" stroke={ACERO_OSCURO} strokeWidth={4} />
            </g>
          )}
          {pergamino > 0 && (
            <g transform={`translate(0 200) rotate(${-brazo}) scale(${pergamino})`}>
              <rect x={-10} y={-80} width={150} height={110} rx={8} fill="#f3e6c4" stroke="#8a6a3a" strokeWidth={5} />
              <path d="M 10 -50 H 120 M 10 -25 H 110 M 10 0 H 120" stroke="#8a6a3a" strokeWidth={5} />
            </g>
          )}
          <circle cx={0} cy={190} r={22} fill={PIEL_ESP} />
        </g>
        <ellipse cx={108} cy={-552} rx={44} ry={22} fill={ACERO} stroke={ACERO_OSCURO} strokeWidth={5} />
        {/* gorguera blanca, cuello y cabeza */}
        <path d="M -62 -580 Q 0 -545 62 -580 Q 50 -555 0 -548 Q -50 -555 -62 -580 Z" fill="#f4f1e8" stroke="#cfc8b4" strokeWidth={4} />
        <rect x={-28} y={-610} width={56} height={40} fill={PIEL_ESP} />
        <ellipse cx={0} cy={-665} rx={60} ry={72} fill={PIEL_ESP} />
        {/* barba canosa en punta */}
        <path d="M -58 -660 Q -60 -600 -20 -580 L 0 -540 L 20 -580 Q 60 -600 58 -660 Q 40 -620 0 -625 Q -40 -620 -58 -660 Z" fill="#9a9590" />
        <path d="M -30 -632 Q 0 -645 30 -632" stroke="#7b766f" strokeWidth={8} fill="none" strokeLinecap="round" />
        <ellipse cx={-22} cy={-672} rx={7} ry={9} fill="#222" />
        <ellipse cx={22} cy={-672} rx={7} ry={9} fill="#222" />
        <path d="M -36 -694 L -10 -688 M 36 -694 L 10 -688" stroke="#7b766f" strokeWidth={7} strokeLinecap="round" />
        {/* morrión con cresta y alas */}
        <path d="M -105 -705 Q -60 -690 0 -692 Q 60 -690 105 -705 Q 110 -725 92 -722 Q 50 -712 0 -714 Q -50 -712 -92 -722 Q -110 -725 -105 -705 Z" fill={ACERO} stroke={ACERO_OSCURO} strokeWidth={5} />
        <path d="M -62 -712 Q -66 -790 0 -800 Q 66 -790 62 -712 Z" fill={ACERO} stroke={ACERO_OSCURO} strokeWidth={5} />
        <path d="M -40 -760 Q 0 -850 40 -760 Q 0 -790 -40 -760 Z" fill={ACERO} stroke={ACERO_OSCURO} strokeWidth={5} />
        <path d="M -40 -740 Q -42 -775 -20 -790" stroke="#fff" strokeWidth={8} opacity={0.6} fill="none" strokeLinecap="round" />
        <path d="M 20 -800 Q 60 -850 40 -880" stroke="#c8202e" strokeWidth={14} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

// ---------- Inca (Atahualpa, Huáscar) ----------
// color: túnica; brazo: brazo derecho; brazoIzq: brazo izquierdo (0 = abajo, 90 = arriba hacia atrás)
// atado: 0..1 (cuerda que lo rodea); apagado: 0..1 (se vuelve gris y se desvanece)
export const Inca: React.FC<{
  x: number;
  y: number;
  escala: number;
  f: number;
  color?: string;
  capa?: string;
  brazo?: number;
  brazoIzq?: number;
  atado?: number;
  apagado?: number;
  voltear?: boolean;
}> = ({ x, y, escala, f, color = "#b23a1e", capa = "#e0952a", brazo = 0, brazoIzq = 0, atado = 0, apagado = 0, voltear = false }) => {
  const respira = Math.sin(f / 13) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${voltear ? -escala : escala} ${escala})`} opacity={1 - apagado * 0.75} style={{ filter: apagado > 0 ? `grayscale(${apagado})` : undefined }}>
      <ellipse cx={0} cy={0} rx={150} ry={22} fill="rgba(0,0,0,0.35)" />
      {/* manto (yacolla) por detrás */}
      <path d="M -120 -560 Q -185 -330 -150 -170 L 150 -170 Q 185 -330 120 -560 Z" fill={capa} stroke="rgba(0,0,0,0.35)" strokeWidth={5} />
      {/* piernas y sandalias */}
      <rect x={-58} y={-240} width={40} height={232} rx={14} fill={PIEL_INCA} />
      <rect x={18} y={-240} width={40} height={232} rx={14} fill={PIEL_INCA} />
      <path d="M -70 -6 h 62 v 10 h -62 z M 8 -6 h 62 v 10 h -62 z" fill="#6b4a2b" />
      <path d="M -58 -60 L -18 -40 M 18 -60 L 58 -40" stroke="#6b4a2b" strokeWidth={6} />
      <g transform={`translate(0 ${respira * 0.3})`}>
        {/* túnica (uncu) con banda de tocapus en ajedrez */}
        <path d="M -105 -565 L 105 -565 L 125 -230 L -125 -230 Z" fill={color} stroke="rgba(0,0,0,0.4)" strokeWidth={6} />
        <path d="M -40 -565 L 0 -500 L 40 -565 Z" fill="#7a2410" />
        {Array.from({ length: 2 }, (_, fila) =>
          Array.from({ length: 8 }, (_, c) => (
            <rect key={`${fila}-${c}`} x={-112 + c * 28} y={-420 + fila * 28} width={28} height={28} fill={(c + fila) % 2 ? "#111" : "#f4efe0"} />
          )),
        )}
        <path d="M -116 -300 L 116 -300" stroke={ORO} strokeWidth={10} />
        {/* brazo izquierdo */}
        <g transform={`translate(-100 -548) rotate(${brazoIzq})`}>
          <path d="M 0 0 L 0 165" stroke={PIEL_INCA} strokeWidth={42} strokeLinecap="round" />
          <rect x={-24} y={60} width={48} height={14} rx={4} fill={ORO} />
          <circle cx={0} cy={182} r={21} fill={PIEL_INCA} />
        </g>
        {/* brazo derecho */}
        <g transform={`translate(100 -548) rotate(${brazo})`}>
          <path d="M 0 0 L 0 165" stroke={PIEL_INCA} strokeWidth={42} strokeLinecap="round" />
          <rect x={-24} y={60} width={48} height={14} rx={4} fill={ORO} />
          <circle cx={0} cy={182} r={21} fill={PIEL_INCA} />
        </g>
        {/* cuerda */}
        {atado > 0 && (
          <g opacity={Math.min(1, atado * 1.4)}>
            {[-470, -430, -390].map((yy, i) => (
              <path key={i} d={`M ${-140 * atado} ${yy} Q 0 ${yy + 22} ${140 * atado} ${yy - 6}`} stroke="#c9a46a" strokeWidth={12} fill="none" strokeLinecap="round" />
            ))}
          </g>
        )}
        {/* cuello y cabeza */}
        <rect x={-26} y={-610} width={52} height={50} fill={PIEL_INCA} />
        <ellipse cx={0} cy={-665} rx={60} ry={72} fill={PIEL_INCA} />
        {/* pelo corto negro */}
        <path d="M -62 -670 Q -66 -742 0 -746 Q 66 -742 62 -670 Q 50 -712 0 -714 Q -50 -712 -62 -670 Z" fill="#141010" />
        {/* orejeras de oro */}
        <circle cx={-62} cy={-655} r={26} fill={ORO} stroke="#8a6a10" strokeWidth={5} />
        <circle cx={62} cy={-655} r={26} fill={ORO} stroke="#8a6a10" strokeWidth={5} />
        <circle cx={-62} cy={-655} r={9} fill="#c08a10" />
        <circle cx={62} cy={-655} r={9} fill="#c08a10" />
        <ellipse cx={-22} cy={-668} rx={7} ry={9} fill="#111" />
        <ellipse cx={22} cy={-668} rx={7} ry={9} fill="#111" />
        <path d="M -36 -688 L -10 -684 M 36 -688 L 10 -684" stroke="#141010" strokeWidth={7} strokeLinecap="round" />
        <path d="M -16 -625 Q 0 -618 16 -625" stroke="#6d3f22" strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* llautu (cinta de colores) y mascapaicha (borla roja) */}
        <path d="M -64 -712 Q 0 -728 64 -712 L 64 -694 Q 0 -710 -64 -694 Z" fill="#e8c24a" />
        <path d="M -64 -705 Q 0 -721 64 -705" stroke="#c8202e" strokeWidth={5} fill="none" />
        <path d="M -64 -699 Q 0 -715 64 -699" stroke="#1f6e3a" strokeWidth={4} fill="none" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={-40 + i * 9} y={-700} width={7} height={34 + (i % 2) * 4} rx={2} fill="#d01818" />
        ))}
        {/* plumas del corequenque */}
        <path d="M -8 -726 Q -30 -800 -14 -840 Q 4 -790 -2 -726 Z" fill="#111" stroke="#f4efe0" strokeWidth={4} />
        <path d="M 6 -726 Q 26 -800 14 -840 Q -4 -790 2 -726 Z" fill="#f4efe0" stroke="#111" strokeWidth={4} />
      </g>
    </g>
  );
};

// ---------- figuras pequeñas (unas 340 unidades de alto) ----------

// soldado español con pica y morrión, de perfil mirando a la derecha
export const SoldadoEsp: React.FC<{ x: number; y: number; escala: number; f: number; paso?: number }> = ({ x, y, escala, f, paso = 0.5 }) => {
  const a = Math.sin(f * paso) * 22;
  const bote = Math.abs(Math.cos(f * paso)) * 6;
  return (
    <g transform={`translate(${x} ${y - bote * escala}) scale(${escala})`}>
      <g transform="translate(0 -110)">
        <path d={`M 0 0 L ${Math.sin((a * Math.PI) / 180) * 110} 110`} stroke="#3b2617" strokeWidth={22} strokeLinecap="round" />
        <path d={`M 0 0 L ${-Math.sin((a * Math.PI) / 180) * 110} 110`} stroke="#2c1c10" strokeWidth={22} strokeLinecap="round" />
      </g>
      <path d="M -30 -150 Q -38 -120 -26 -100 L 26 -100 Q 38 -120 30 -150 Z" fill="#a3212b" />
      <path d="M -30 -235 Q -36 -190 -28 -150 L 28 -150 Q 36 -190 30 -235 Z" fill={ACERO} stroke={ACERO_OSCURO} strokeWidth={4} />
      <path d="M 34 -110 L 50 -420" stroke="#6b4a2b" strokeWidth={8} strokeLinecap="round" />
      <path d="M 44 -420 L 50 -455 L 58 -420 Z" fill="#dfe6ee" stroke={ACERO_OSCURO} strokeWidth={3} />
      <circle cx={30} cy={-160} r={11} fill={PIEL_ESP} />
      <circle cx={2} cy={-262} r={26} fill={PIEL_ESP} />
      <path d="M -22 -252 Q 0 -230 22 -252 L 16 -238 Q 0 -228 -16 -238 Z" fill="#5a4a3a" />
      <path d="M -40 -282 Q 0 -275 40 -282 Q 42 -292 34 -290 Q 0 -284 -34 -290 Q -42 -292 -40 -282 Z" fill={ACERO} stroke={ACERO_OSCURO} strokeWidth={3} />
      <path d="M -24 -286 Q -24 -318 2 -322 Q 28 -318 26 -286 Z" fill={ACERO} stroke={ACERO_OSCURO} strokeWidth={3} />
      <path d="M -12 -306 Q 2 -345 16 -306 Z" fill={ACERO} stroke={ACERO_OSCURO} strokeWidth={3} />
    </g>
  );
};

// guerrero inca con escudo y maza estrellada, de perfil mirando a la izquierda
export const GuerreroInca: React.FC<{ x: number; y: number; escala: number; f: number; paso?: number }> = ({ x, y, escala, f, paso = 0 }) => {
  const a = Math.sin(f * paso) * 22;
  const sube = Math.sin(f / 9 + x) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${-escala} ${escala})`}>
      <g transform="translate(0 -110)">
        <path d={`M 0 0 L ${Math.sin((a * Math.PI) / 180) * 110} 110`} stroke={PIEL_INCA} strokeWidth={20} strokeLinecap="round" />
        <path d={`M 0 0 L ${-Math.sin((a * Math.PI) / 180) * 110} 110`} stroke="#a3713f" strokeWidth={20} strokeLinecap="round" />
      </g>
      <path d="M -32 -235 L 32 -235 L 40 -110 L -40 -110 Z" fill="#b23a1e" />
      {[0, 1, 2, 3].map((c) => (
        <rect key={c} x={-32 + c * 16} y={-185} width={16} height={16} fill={c % 2 ? "#111" : "#f4efe0"} />
      ))}
      <path d={`M 30 -160 L 52 ${-300 + sube}`} stroke="#6b4a2b" strokeWidth={8} strokeLinecap="round" />
      <g transform={`translate(52 ${-305 + sube})`}>
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 60})`} d="M -6 0 L 0 -20 L 6 0 Z" fill="#9aa3ab" />
        ))}
        <circle r={10} fill="#9aa3ab" />
      </g>
      <circle cx={-30} cy={-175} r={34} fill="#e0952a" stroke="#7a4a10" strokeWidth={5} />
      <circle cx={-30} cy={-175} r={12} fill={ORO} />
      <circle cx={2} cy={-262} r={26} fill={PIEL_INCA} />
      <path d="M -26 -268 Q -26 -292 2 -292 Q 28 -292 28 -268 Q 14 -280 2 -280 Q -12 -280 -26 -268 Z" fill="#141010" />
      <path d="M -26 -276 Q 2 -284 28 -276" stroke="#e8c24a" strokeWidth={6} fill="none" />
    </g>
  );
};

// ---------- objetos ----------

// carabela con la cruz de Borgoña en la vela; mira a la derecha (voltear para la izquierda)
export const Barco: React.FC<{ x: number; y: number; escala: number; f: number; voltear?: boolean; angulo?: number }> = ({ x, y, escala, f, voltear = false, angulo = 0 }) => {
  const balanceo = Math.sin(f / 8) * 4;
  return (
    <g transform={`translate(${x} ${y + Math.sin(f / 10) * 3}) rotate(${angulo + balanceo}) scale(${voltear ? -escala : escala} ${escala})`} style={{ filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.5))" }}>
      <path d="M -70 0 L 70 0 L 52 30 L -54 30 Z" fill="#7a4a24" stroke="#3b2210" strokeWidth={4} />
      <path d="M 40 0 L 78 -14 L 70 0 Z" fill="#7a4a24" stroke="#3b2210" strokeWidth={3} />
      <rect x={-3} y={-110} width={6} height={110} fill="#3b2210" />
      <rect x={-46} y={-80} width={5} height={80} fill="#3b2210" />
      <path d="M -36 -104 Q 0 -96 36 -104 L 32 -24 Q 0 -16 -32 -24 Z" fill="#f6efdf" stroke="#b9ad92" strokeWidth={3} />
      <path d="M -20 -90 L 20 -38 M 20 -90 L -20 -38" stroke="#c8202e" strokeWidth={7} strokeLinecap="round" />
      <path d="M -66 -74 Q -44 -70 -24 -74 L -26 -26 Q -46 -22 -64 -26 Z" fill="#f6efdf" stroke="#b9ad92" strokeWidth={3} />
      <path d="M 0 -110 L 22 -118 L 0 -124 Z" fill="#c8202e" />
    </g>
  );
};

// llama andando (mira a la izquierda)
export const Llama: React.FC<{ x: number; y: number; escala: number; f: number }> = ({ x, y, escala, f }) => {
  const a = Math.sin(f * 0.4) * 14;
  return (
    <g transform={`translate(${x} ${y - Math.abs(Math.sin(f * 0.4)) * 4}) scale(${escala})`} style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.45))" }}>
      {[-50, -30, 30, 50].map((lx, i) => (
        <rect key={i} x={lx - 8} y={-70} width={16} height={70} rx={6} fill={i % 2 ? "#e9dcc6" : "#d9c8ac"} transform={`rotate(${(i % 2 ? a : -a) * 0.6} ${lx} -70)`} />
      ))}
      <ellipse cx={0} cy={-95} rx={78} ry={40} fill="#f1e6d2" stroke="#9c8a6c" strokeWidth={4} />
      <path d="M 60 -105 Q 82 -112 86 -86" stroke="#f1e6d2" strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d="M -60 -110 L -66 -200 L -40 -200 L -38 -110 Z" fill="#f1e6d2" stroke="#9c8a6c" strokeWidth={4} />
      <ellipse cx={-62} cy={-210} rx={30} ry={20} fill="#f1e6d2" stroke="#9c8a6c" strokeWidth={4} />
      <ellipse cx={-86} cy={-206} rx={12} ry={10} fill="#e4d4b8" />
      <path d="M -56 -226 L -62 -256 L -48 -230 Z M -42 -224 L -40 -254 L -32 -228 Z" fill="#f1e6d2" stroke="#9c8a6c" strokeWidth={3} />
      <circle cx={-70} cy={-214} r={4} fill="#222" />
      <path d="M -40 -130 L 40 -130 L 36 -112 L -36 -112 Z" fill="#c8202e" />
      <path d="M -40 -130 L 40 -130" stroke="#e8c24a" strokeWidth={5} />
    </g>
  );
};

// bandera de Castilla (aspa de Borgoña) que ondea; origen en la base del mástil
export const Bandera: React.FC<{ x: number; y: number; escala: number; f: number; sube?: number }> = ({ x, y, escala, f, sube = 1 }) => {
  const o = (i: number) => Math.sin(f / 5 + i) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`} style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.5))" }}>
      <rect x={-4} y={-200} width={8} height={200} fill="#4a2e18" />
      <circle cx={0} cy={-204} r={8} fill={ORO} />
      <g transform={`translate(0 ${(1 - sube) * 120})`}>
        <path d={`M 4 -196 Q 50 ${-206 + o(0)} 100 ${-196 + o(1)} L 100 ${-126 + o(1)} Q 50 ${-136 + o(0)} 4 -126 Z`} fill="#fbf7ee" stroke="#b9ad92" strokeWidth={3} />
        <path d={`M 16 ${-186} L 88 ${-136 + o(1) * 0.8} M 88 ${-186 + o(1) * 0.8} L 16 -136`} stroke="#c8202e" strokeWidth={9} strokeLinecap="round" />
      </g>
    </g>
  );
};

// iglesia (fundación de Lima); s = 0..1 (se construye de abajo arriba)
export const Iglesia: React.FC<{ x: number; y: number; escala: number; s: number }> = ({ x, y, escala, s }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`} style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.5))" }}>
    <clipPath id="iglesia-construye">
      <rect x={-120} y={-260 * s} width={240} height={260 * s + 2} />
    </clipPath>
    <g clipPath="url(#iglesia-construye)">
      <rect x={-80} y={-120} width={160} height={120} fill="#f2e8d5" stroke="#8a7a5a" strokeWidth={5} />
      <path d="M -90 -120 L 0 -170 L 90 -120 Z" fill="#c0583a" stroke="#7a3420" strokeWidth={5} />
      <rect x={50} y={-210} width={44} height={210} fill="#f2e8d5" stroke="#8a7a5a" strokeWidth={5} />
      <path d="M 46 -210 L 72 -240 L 98 -210 Z" fill="#c0583a" stroke="#7a3420" strokeWidth={4} />
      <path d="M 72 -240 V -262 M 62 -252 H 82" stroke="#5a3a1e" strokeWidth={5} />
      <path d="M -18 0 V -50 Q 0 -70 18 -50 V 0 Z" fill="#6b4a2b" />
      <circle cx={0} cy={-140} r={10} fill="#6b4a2b" />
    </g>
  </g>
);
