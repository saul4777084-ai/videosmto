// Protagonista de «Felicidades, volviste con él»: dibujo vectorial 2D con corona, bata y rímel corrido.
import React from "react";

export const TINTA = "#2b0f33";
const PIEL = "#e8a67c";
const PIEL2 = "#cf8259";
const PELO = "#4a2326";
const PELO2 = "#6d3633";
const BATA = "#ff7fb6";
const BATA2 = "#e4559a";
const PELUCHE = "#ffe3f0";

export type Cara = "sarcasmo" | "ilusion" | "llanto";

const Corona: React.FC = () => (
  <g transform="translate(-62,-196) rotate(-15)">
    <path d="M-92,34 L-104,-62 L-52,-18 L0,-92 L52,-18 L104,-62 L92,34 Z" fill="#ffc93a" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-92,34 L-96,4 C-40,18 40,18 96,4 L92,34 Z" fill="#f29a1f" />
    <path d="M-86,-34 L-52,-4 L-8,-62" fill="none" stroke="#fff2b8" strokeWidth={7} strokeLinecap="round" />
    {[[-104, -66, "#ff4f9a"], [0, -98, "#5fe0ff"], [104, -66, "#ff4f9a"]].map(([x, y, c], i) => (
      <circle key={i} cx={x as number} cy={y as number} r={13} fill={c as string} stroke={TINTA} strokeWidth={6} />
    ))}
    <path d="M0,18 C-16,4 -16,-12 0,-4 C16,-12 16,4 0,18 Z" fill="#ff3d6e" stroke={TINTA} strokeWidth={4} />
  </g>
);

const Ojo: React.FC<{ x: number; lado: number; cara: Cara }> = ({ x, lado, cara }) => {
  const id = `ojo${lado}${cara}`;
  const parpado = cara === "sarcasmo" ? (lado > 0 ? 0.36 : 0.5) : cara === "llanto" ? 0.3 : 0;
  const ry = cara === "ilusion" ? 56 : 47;
  const mx = cara === "sarcasmo" ? 14 : cara === "ilusion" ? 8 : 0;
  const my = cara === "llanto" ? -10 : 4;
  return (
    <g transform={`translate(${x},4)`}>
      <clipPath id={id}><ellipse cx={0} cy={0} rx={43} ry={ry} /></clipPath>
      <ellipse cx={0} cy={0} rx={43} ry={ry} fill="#fffaf5" />
      <g clipPath={`url(#${id})`}>
        <circle cx={mx} cy={my} r={27} fill="#6b3b1f" />
        <circle cx={mx} cy={my} r={27} fill="none" stroke="#3a1c12" strokeWidth={5} />
        {cara === "ilusion" ? (
          <path d={`M${mx},${my + 19} C${mx - 26},${my - 2} ${mx - 14},${my - 24} ${mx},${my - 9} C${mx + 14},${my - 24} ${mx + 26},${my - 2} ${mx},${my + 19} Z`} fill="#ff3d78" />
        ) : (
          <circle cx={mx} cy={my} r={14} fill="#1c0a10" />
        )}
        <circle cx={mx + 9} cy={my - 11} r={8} fill="#fff" />
        <circle cx={mx - 9} cy={my + 10} r={4} fill="#fff" opacity={0.8} />
        <rect x={-50} y={-ry - 4} width={100} height={ry * 2 * parpado + 4} fill="#b05a9a" />
        <rect x={-50} y={-ry + ry * 2 * parpado - 7} width={100} height={8} fill="#8a3f7c" />
        {cara === "llanto" && <path d="M-44,30 C-20,16 20,16 44,30 L44,60 L-44,60 Z" fill="#8fdcff" opacity={0.85} />}
      </g>
      <path d={parpado ? `M-45,${-ry + ry * 2 * parpado} C-20,${-ry + ry * 2 * parpado - 5} 20,${-ry + ry * 2 * parpado - 5} 45,${-ry + ry * 2 * parpado}` : `M-43,-14 C-38,${-ry - 8} 38,${-ry - 8} 43,-14`} fill="none" stroke={TINTA} strokeWidth={10} strokeLinecap="round" />
      <ellipse cx={0} cy={0} rx={43} ry={ry} fill="none" stroke={TINTA} strokeWidth={5} />
      {[0, 1, 2].map((i) => {
        const y0 = parpado ? -ry + ry * 2 * parpado : -22 - i * 14;
        return <path key={i} d={`M${lado * (43 - i * 9)},${y0 - i * 2} q${lado * 12},${-4 - i * 4} ${lado * (22 - i * 4)},${-16 - i * 6}`} fill="none" stroke={TINTA} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

export const Cabeza: React.FC<{ cara: Cara }> = ({ cara }) => (
  <g strokeLinejoin="round">
    {/* pelo de atrás y moño */}
    <path d="M-168,-40 C-196,60 -186,150 -204,214 C-168,206 -150,180 -146,150 L146,150 C150,190 172,214 208,226 C184,150 196,50 168,-40 Z" fill={PELO} stroke={TINTA} strokeWidth={8} />
    <path d="M36,-190 C6,-262 60,-330 128,-306 C190,-300 204,-214 156,-180 C120,-150 60,-150 36,-190 Z" fill={PELO} stroke={TINTA} strokeWidth={8} />
    <path d="M62,-208 C66,-258 120,-282 150,-248 M84,-190 C110,-190 150,-206 158,-236 M150,-300 q20,-22 44,-20 M176,-268 q26,-6 38,8" fill="none" stroke={PELO2} strokeWidth={9} strokeLinecap="round" />
    <path d="M150,-300 q20,-22 44,-20 M178,-262 q24,-6 36,8 M64,-292 q-10,-24 -30,-28" fill="none" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
    <ellipse cx={0} cy={-56} rx={176} ry={158} fill={PELO} stroke={TINTA} strokeWidth={8} />
    {/* orejas y aros */}
    {[-1, 1].map((l) => (
      <g key={l}>
        <ellipse cx={l * 146} cy={26} rx={24} ry={34} fill={PIEL} stroke={TINTA} strokeWidth={7} />
        <circle cx={l * 156} cy={92} r={31} fill="none" stroke={TINTA} strokeWidth={17} />
        <circle cx={l * 156} cy={92} r={31} fill="none" stroke="#ffc93a" strokeWidth={8} />
      </g>
    ))}
    {/* cara */}
    <path d="M-144,-50 C-152,60 -112,148 0,176 C112,148 152,60 144,-50 C138,-170 -138,-170 -144,-50 Z" fill={PIEL} stroke={TINTA} strokeWidth={8} />
    <path d="M-112,92 C-80,140 -40,162 0,168 C50,160 100,120 126,60 C104,150 40,186 0,176 C-50,164 -90,130 -112,92 Z" fill={PIEL2} opacity={0.55} />
    <ellipse cx={-94} cy={74} rx={30} ry={18} fill="#ff6f7d" opacity={0.5} />
    <ellipse cx={94} cy={74} rx={30} ry={18} fill="#ff6f7d" opacity={0.5} />
    {/* rímel corrido */}
    {cara !== "ilusion" && (
      <g fill="none" stroke="#2a1830" strokeLinecap="round" opacity={0.8}>
        <path d="M-78,54 C-84,76 -72,92 -80,124" strokeWidth={10} />
        <path d="M-54,58 C-50,74 -58,84 -54,102" strokeWidth={7} />
        <path d="M66,54 C60,80 74,98 66,128" strokeWidth={10} />
        <path d="M88,48 C94,64 88,76 92,92" strokeWidth={6} />
      </g>
    )}
    {cara === "llanto" && [[-70, 96], [78, 100]].map(([x, y], i) => (
      <path key={i} d={`M${x},${y} c-22,34 -18,56 0,56 c18,0 22,-22 0,-56 Z`} fill="#8fdcff" stroke={TINTA} strokeWidth={5} />
    ))}
    <Ojo x={-64} lado={-1} cara={cara} />
    <Ojo x={64} lado={1} cara={cara} />
    {/* cejas */}
    <g fill="none" stroke={PELO} strokeWidth={17} strokeLinecap="round">
      {cara === "sarcasmo" && (<><path d="M-108,-52 C-86,-62 -52,-60 -28,-46" /><path d="M26,-84 C52,-112 88,-112 112,-86" /></>)}
      {cara === "ilusion" && (<><path d="M-110,-82 C-88,-108 -52,-108 -30,-90" /><path d="M30,-90 C52,-108 88,-108 110,-82" /></>)}
      {cara === "llanto" && (<><path d="M-112,-52 C-88,-62 -52,-84 -32,-96" /><path d="M32,-96 C52,-84 88,-62 112,-52" /></>)}
    </g>
    <path d="M-8,52 C-18,72 -6,82 10,76" fill="none" stroke={PIEL2} strokeWidth={8} strokeLinecap="round" />
    {/* boca */}
    {cara === "sarcasmo" && (
      <g>
        <path d="M-40,116 C-14,126 30,122 66,92 C58,132 0,150 -40,116 Z" fill="#d81e5b" stroke={TINTA} strokeWidth={6} />
        <path d="M-44,115 C-14,128 34,122 72,88 M66,80 q12,6 12,18" fill="none" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
      </g>
    )}
    {cara === "ilusion" && (
      <g>
        <path d="M-58,96 C-20,108 20,108 58,96 C54,148 20,160 0,160 C-20,160 -54,148 -58,96 Z" fill="#6d1030" stroke={TINTA} strokeWidth={7} />
        <path d="M-52,101 C-20,111 20,111 52,101 L48,120 C20,126 -20,126 -48,120 Z" fill="#fff" />
        <path d="M-30,148 C-14,134 14,134 30,148 C16,158 -16,158 -30,148 Z" fill="#ff6f8f" />
      </g>
    )}
    {cara === "llanto" && (
      <path d="M-50,138 C-46,100 46,100 50,138 C38,126 26,146 12,132 C0,122 -12,146 -24,132 C-34,126 -42,132 -50,138 Z" fill="#6d1030" stroke={TINTA} strokeWidth={7} />
    )}
    {/* flequillo */}
    <path d="M-160,-20 C-172,-190 -40,-222 24,-168 C90,-214 172,-150 160,-20 C146,-74 116,-108 70,-122 C44,-104 18,-100 -4,-124 C-40,-96 -120,-96 -160,-20 Z" fill={PELO} stroke={TINTA} strokeWidth={8} />
    <path d="M-122,-96 C-100,-150 -50,-170 -14,-158 M66,-158 C104,-160 128,-130 138,-96" fill="none" stroke={PELO2} strokeWidth={11} strokeLinecap="round" />
    <path d="M-150,-40 C-176,10 -150,60 -172,110 M156,-30 C178,20 154,60 180,120" fill="none" stroke={TINTA} strokeWidth={15} strokeLinecap="round" />
    <path d="M-150,-40 C-176,10 -150,60 -172,110 M156,-30 C178,20 154,60 180,120" fill="none" stroke={PELO} strokeWidth={8} strokeLinecap="round" />
    <Corona />
  </g>
);

// brazo con manga de bata: de hombro (x0,y0) por el codo (xc,yc) a la mano (x1,y1)
const Brazo: React.FC<{ p: [number, number, number, number, number, number]; children?: React.ReactNode }> = ({ p, children }) => {
  const [x0, y0, xc, yc, x1, y1] = p;
  const d = `M${x0},${y0} L${xc},${yc} L${x1},${y1}`;
  const ang = Math.atan2(y1 - yc, x1 - xc);
  const px = x1 - Math.cos(ang) * 34;
  const py = y1 - Math.sin(ang) * 34;
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M${px},${py} L${x1 + Math.cos(ang) * 40},${y1 + Math.sin(ang) * 40}`} stroke={TINTA} strokeWidth={62} />
      <path d={`M${px},${py} L${x1 + Math.cos(ang) * 40},${y1 + Math.sin(ang) * 40}`} stroke={PIEL} strokeWidth={47} />
      {children}
      <path d={d.replace(`L${x1},${y1}`, `L${px},${py}`)} stroke={TINTA} strokeWidth={118} />
      <path d={d.replace(`L${x1},${y1}`, `L${px},${py}`)} stroke={BATA} strokeWidth={102} />
      <path d={`M${x0 + 12},${y0 + 30} L${xc + 10},${yc + 26}`} stroke={BATA2} strokeWidth={24} opacity={0.5} />
      <g transform={`translate(${px},${py}) rotate(${(ang * 180) / Math.PI})`}>
        <rect x={-22} y={-64} width={48} height={128} rx={24} fill={PELUCHE} stroke={TINTA} strokeWidth={8} />
      </g>
    </g>
  );
};

const Dedos: React.FC<{ x: number; y: number; giro?: number }> = ({ x, y, giro = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${giro})`} strokeLinecap="round">
    {[-24, -8, 8, 24].map((dy, i) => (
      <g key={i}>
        <path d={`M-14,${dy} L${26 - Math.abs(dy) * 0.25},${dy}`} stroke={TINTA} strokeWidth={24} />
        <path d={`M-14,${dy} L${26 - Math.abs(dy) * 0.25},${dy}`} stroke={PIEL} strokeWidth={14} />
        <path d={`M${20 - Math.abs(dy) * 0.25},${dy} L${28 - Math.abs(dy) * 0.25},${dy}`} stroke="#ff2f7a" strokeWidth={11} />
      </g>
    ))}
  </g>
);

export const Moneda2D: React.FC<{ x: number; y: number; r?: number; giro?: number; aplasta?: number }> = ({ x, y, r = 44, giro = 0, aplasta = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${giro}) scale(${aplasta},1) scale(${r / 44})`}>
    <circle r={44} fill="#f29a1f" stroke={TINTA} strokeWidth={7} />
    <circle r={33} fill="#ffcf45" />
    <path d="M0,20 C-28,-2 -16,-24 0,-10 C16,-24 28,-2 0,20 Z" fill="#ff4f7f" />
    <path d="M-30,-20 A36,36 0 0 1 -6,-35" fill="none" stroke="#fff4c4" strokeWidth={7} strokeLinecap="round" />
  </g>
);

export const Reina: React.FC<{ cara: Cara; x: number; y: number; escala?: number; giroCabeza?: number; palanca?: [number, number]; moneda?: boolean }> = ({ cara, x, y, escala = 1, giroCabeza = 0, palanca, moneda = true }) => {
  const px = palanca ? (palanca[0] - x) / escala : 250;
  const py = palanca ? (palanca[1] - y) / escala : 300;
  return (
    <g transform={`translate(${x},${y}) scale(${escala})`}>
      <path d="M-40,120 L-44,250 L44,250 L40,120 Z" fill={PIEL2} stroke={TINTA} strokeWidth={8} />
      {/* bata */}
      <path d="M-70,214 C-160,232 -222,300 -228,420 L-262,1500 L262,1500 L228,420 C222,300 160,232 70,214 L0,330 Z" fill={BATA} stroke={TINTA} strokeWidth={8} />
      <path d="M120,470 C170,640 150,840 200,1500 L262,1500 L228,430 Z" fill={BATA2} opacity={0.45} />
      {[[-150, 380], [-120, 640], [130, 400], [-170, 800], [110, 760], [-60, 860]].map(([a, b], i) => (
        <path key={i} d={`M${a},${b + 16} c-26,-22 -12,-42 0,-28 c12,-14 26,6 0,28 Z`} fill="#fff" opacity={0.75} />
      ))}
      <path d="M-58,216 L0,470 L58,216 C20,250 -20,250 -58,216 Z" fill="#fff" stroke={TINTA} strokeWidth={7} />
      <path d="M-40,236 C-20,262 20,262 40,236 L30,276 C10,290 -10,290 -30,276 Z" fill={PIEL} />
      {/* cuello de peluche */}
      <path d="M-40,170 C-128,262 -62,420 4,560 M40,170 C128,262 66,420 4,560" fill="none" stroke={TINTA} strokeWidth={74} strokeLinecap="round" />
      <path d="M-40,170 C-128,262 -62,420 4,560 M40,170 C128,262 66,420 4,560" fill="none" stroke={PELUCHE} strokeWidth={58} strokeLinecap="round" />
      <path d="M-94,262 q14,10 4,28 M-76,352 q14,8 6,26 M-40,446 q14,6 8,22 M92,280 q-14,10 -2,26 M66,380 q-14,8 -4,24" fill="none" stroke="#f3a9cb" strokeWidth={6} strokeLinecap="round" />
      <path d="M-236,600 C-80,640 80,640 236,600 L238,664 C80,704 -80,704 -240,664 Z" fill={BATA2} stroke={TINTA} strokeWidth={8} />
      <path d="M0,655 l-46,110 l34,10 l22,-100 l26,100 l34,-12 Z" fill={BATA2} stroke={TINTA} strokeWidth={8} />
      <g transform={`rotate(${giroCabeza})`}><Cabeza cara={cara} /></g>
      {/* brazo de la moneda */}
      {moneda && (
        <Brazo p={[-178, 350, -206, 610, -110, 404]}>
          <Moneda2D x={-70} y={318} r={56} giro={12} />
          <Dedos x={-92} y={358} giro={-65} />
        </Brazo>
      )}
      {palanca && (
        <Brazo p={[182, 350, 214, 560, px - 16, py + 26]}>
          <Dedos x={px - 4} y={py} giro={-20} />
        </Brazo>
      )}
    </g>
  );
};
