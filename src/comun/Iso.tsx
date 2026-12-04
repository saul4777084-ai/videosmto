import React from "react";

// Motor isométrico (proyección 30°) para escenas en SVG.
// Coordenadas del mundo en metros: x hacia la derecha-abajo, y hacia la izquierda-abajo, z hacia arriba.
// Las caras visibles de una caja son la de arriba, la que mira a +y (izquierda) y la que mira a +x (derecha).

const C = Math.cos(Math.PI / 6);
const S = 0.5;

export type P3 = [number, number, number];

// metro → píxeles (u) y origen en pantalla (ox, oy)
export type Vista = { u: number; ox: number; oy: number };

export const iso = (v: Vista, x: number, y: number, z = 0): [number, number] => [v.ox + (x - y) * C * v.u, v.oy + (x + y) * S * v.u - z * v.u];
export const pts = (v: Vista, ps: P3[]) => ps.map(([x, y, z]) => iso(v, x, y, z).join(",")).join(" ");

// matriz SVG que lleva un dibujo plano (en metros, x→derecha, y→abajo) al suelo isométrico a la altura z
export const matrizSuelo = (v: Vista, x0: number, y0: number, z = 0) => {
  const [tx, ty] = iso(v, x0, y0, z);
  return `matrix(${C * v.u} ${S * v.u} ${-C * v.u} ${S * v.u} ${tx} ${ty})`;
};
// matriz para dibujar sobre la pared que mira a +y (plano x-z, en y = y0): x→derecha, z→arriba (y del dibujo hacia abajo = -z)
export const matrizParedIzq = (v: Vista, x0: number, y0: number, z0 = 0) => {
  const [tx, ty] = iso(v, x0, y0, z0);
  return `matrix(${C * v.u} ${S * v.u} 0 ${v.u} ${tx} ${ty})`;
};
// pared que mira a +x (plano y-z, en x = x0): y→izquierda-abajo
export const matrizParedDer = (v: Vista, x0: number, y0: number, z0 = 0) => {
  const [tx, ty] = iso(v, x0, y0, z0);
  return `matrix(${-C * v.u} ${S * v.u} 0 ${v.u} ${tx} ${ty})`;
};

// aclara (k > 0) u oscurece (k < 0) un color #rrggbb
export const tono = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k))));
  const r = f(n >> 16);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
};

// caja sólida con luz cenital: arriba clara, izquierda media, derecha oscura
export const Caja: React.FC<{ v: Vista; x: number; y: number; z?: number; w: number; d: number; h: number; color: string; sinTapa?: boolean; borde?: boolean }> = ({
  v,
  x,
  y,
  z = 0,
  w,
  d,
  h,
  color,
  sinTapa = false,
  borde = true,
}) => {
  const st = borde ? { stroke: tono(color, -0.45), strokeWidth: 0.8, strokeOpacity: 0.5 } : {};
  return (
    <g>
      <polygon points={pts(v, [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={tono(color, -0.12)} {...st} />
      <polygon points={pts(v, [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])} fill={tono(color, -0.32)} {...st} />
      {!sinTapa && <polygon points={pts(v, [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={tono(color, 0.08)} {...st} />}
    </g>
  );
};

// tejado a dos aguas con la cumbrera paralela al eje x
export const Tejado: React.FC<{ v: Vista; x: number; y: number; z: number; w: number; d: number; alto?: number; color?: string; vuelo?: number }> = ({ v, x, y, z, w, d, alto = 1.2, color = "#b4553a", vuelo = 0.25 }) => {
  const x0 = x - vuelo;
  const x1 = x + w + vuelo;
  const y0 = y - vuelo;
  const y1 = y + d + vuelo;
  const ym = y + d / 2;
  return (
    <g>
      {/* faldón de delante (mira a +y) */}
      <polygon points={pts(v, [[x0, y1, z], [x1, y1, z], [x1, ym, z + alto], [x0, ym, z + alto]])} fill={tono(color, -0.05)} />
      {/* hastial derecho */}
      <polygon points={pts(v, [[x + w, y, z], [x + w, y + d, z], [x + w, ym, z + alto]])} fill="#e9e4d8" />
      <polygon points={pts(v, [[x + w, y, z], [x + w, y + d, z], [x + w, ym, z + alto]])} fill="#000" opacity="0.18" />
      {/* faldón de atrás (solo asoma el borde) */}
      <polygon points={pts(v, [[x0, y0, z], [x1, y0, z], [x1, ym, z + alto], [x0, ym, z + alto]])} fill={tono(color, 0.15)} />
      <polygon points={pts(v, [[x0, y1, z], [x1, y1, z], [x1, ym, z + alto], [x0, ym, z + alto]])} fill={tono(color, -0.05)} />
      {/* tejas árabes: filas de canales con sombra, dibujadas en el plano del faldón */}
      {(() => {
        const [tx, ty] = iso(v, x0, ym, z + alto);
        const [bx2, by2] = iso(v, x0, y1, z);
        const ax = C * v.u;
        const ay = S * v.u;
        const filas = 7;
        return (
          <g transform={`matrix(${ax} ${ay} ${bx2 - tx} ${by2 - ty} ${tx} ${ty})`}>
            {Array.from({ length: filas }, (_, r) => (
              <g key={r}>
                <rect x="0" y={r / filas} width={x1 - x0} height={1 / filas} fill={tono(color, r % 2 ? -0.08 : 0.02)} />
                {Array.from({ length: Math.round((x1 - x0) / 0.24) }, (_, c) => (
                  <path key={c} d={`M${c * 0.24} ${(r + 1) / filas} q0.12 ${-0.9 / filas} 0.24 0`} fill={tono(color, 0.12)} stroke={tono(color, -0.4)} strokeWidth="0.012" />
                ))}
                <rect x="0" y={(r + 1) / filas - 0.015} width={x1 - x0} height="0.03" fill="#000" opacity="0.25" />
              </g>
            ))}
          </g>
        );
      })()}
      <polyline points={pts(v, [[x0, ym, z + alto], [x1, ym, z + alto]])} stroke={tono(color, -0.4)} strokeWidth="2" fill="none" />
    </g>
  );
};

// ventana o puerta sobre la pared izquierda (mira a +y) o derecha (mira a +x)
export const Hueco: React.FC<{ v: Vista; lado: "izq" | "der"; x: number; y: number; z: number; ancho: number; alto: number; color?: string; luz?: number; reja?: boolean }> = ({
  v,
  lado,
  x,
  y,
  z,
  ancho,
  alto,
  color = "#2a2420",
  luz = 0,
  reja = false,
}) => {
  const q: P3[] =
    lado === "izq"
      ? [[x, y, z], [x + ancho, y, z], [x + ancho, y, z + alto], [x, y, z + alto]]
      : [[x, y, z], [x, y + ancho, z], [x, y + ancho, z + alto], [x, y, z + alto]];
  const fill = luz > 0 ? `rgba(255, 200, 110, ${0.4 + luz * 0.6})` : color;
  return (
    <g>
      <polygon points={pts(v, q)} fill={fill} />
      {luz > 0 && <polygon points={pts(v, q)} fill="#ffcc70" opacity={luz * 0.4} style={{ filter: "blur(4px)" }} />}
      {reja &&
        [0.25, 0.5, 0.75].map((k) => {
          const a: P3 = lado === "izq" ? [x + ancho * k, y, z] : [x, y + ancho * k, z];
          const b: P3 = lado === "izq" ? [x + ancho * k, y, z + alto] : [x, y + ancho * k, z + alto];
          return <polyline key={k} points={pts(v, [a, b])} stroke="#1b1b1b" strokeWidth="1.2" fill="none" />;
        })}
    </g>
  );
};

// sombra suave en el suelo (elipse isométrica)
export const Sombra: React.FC<{ v: Vista; x: number; y: number; r?: number; o?: number }> = ({ v, x, y, r = 0.35, o = 0.35 }) => {
  const [sx, sy] = iso(v, x, y, 0);
  return <ellipse cx={sx} cy={sy} rx={r * C * v.u * 1.4} ry={r * S * v.u * 1.4} fill="#000" opacity={o} style={{ filter: "blur(2px)" }} />;
};

// persona vista desde arriba en isométrico (de pie). Mide ~1.7 m.
// accion: "quieta" | "pico" (golpe con pico, fase 0..1) | "pala" | "mirar" (agachada mirando al suelo) | "andar"
export type AccionIso = "quieta" | "pico" | "pala" | "mirar" | "andar";
export const PersonaIso: React.FC<{
  v: Vista;
  x: number;
  y: number;
  z?: number;
  ropa?: string;
  pantalon?: string;
  piel?: string;
  pelo?: string;
  falda?: boolean;
  delantal?: boolean;
  accion?: AccionIso;
  fase?: number;
  mira?: number; // grados: hacia dónde mira (0 = hacia la cámara-derecha)
}> = ({ v, x, y, z = 0, ropa = "#5a6a7a", pantalon = "#2a2c30", piel = "#d4a07a", pelo = "#2a1c12", falda = false, delantal = false, accion = "quieta", fase = 0, mira = 0 }) => {
  const [px, py] = iso(v, x, y, z);
  const k = v.u / 60; // escala respecto al tamaño de referencia (60 px/m)
  const agacha = accion === "mirar" ? 14 : accion === "pala" ? 8 + Math.sin(fase * Math.PI * 2) * 6 : 0;
  const paso = accion === "andar" ? Math.sin(fase * Math.PI * 2) * 6 : 0;
  // ángulo del pico: arriba (-130°) → golpe (40°)
  const golpe = accion === "pico" ? (fase < 0.7 ? -130 + (fase / 0.7) * 30 : -100 + ((fase - 0.7) / 0.3) * 140) : 0;
  return (
    <g transform={`translate(${px} ${py}) scale(${k})`}>
      <ellipse cx="0" cy="0" rx="22" ry="11" fill="#000" opacity="0.35" style={{ filter: "blur(2px)" }} />
      {/* piernas */}
      {falda ? (
        <path d={`M-12 -2 L-10 -40 L10 -40 L12 -2 Z`} fill={tono(piel, -0.15)} />
      ) : (
        <g>
          <path d={`M${-11 + paso} -2 L-9 -46 L-1 -46 L${-2 + paso} -2 Z`} fill={pantalon} />
          <path d={`M${2 - paso} -2 L1 -46 L9 -46 L${11 - paso} -2 Z`} fill={tono(pantalon, -0.2)} />
        </g>
      )}
      <g transform={`translate(0 ${agacha}) rotate(${accion === "mirar" ? 14 : accion === "pala" ? 10 : 0} 0 -50)`}>
        {/* cuerpo */}
        {falda ? (
          <path d="M-18 -42 C-20 -70 -16 -92 -12 -100 L12 -100 C16 -92 20 -70 18 -42 Z" fill={ropa} />
        ) : (
          <path d="M-15 -44 C-17 -70 -15 -92 -12 -100 L12 -100 C15 -92 17 -70 15 -44 Z" fill={ropa} />
        )}
        <path d="M2 -100 L12 -100 C15 -92 17 -70 15 -44 L4 -44 Z" fill="#000" opacity="0.22" />
        {delantal && <path d="M-11 -88 L11 -88 L13 -46 L-13 -46 Z" fill="#e9e2cf" opacity="0.92" />}
        {/* brazos */}
        {accion === "pico" ? (
          <g transform={`translate(0 -92) rotate(${golpe})`}>
            <path d="M-4 0 L-4 34 L4 34 L4 0 Z" fill={tono(ropa, -0.1)} />
            <circle cx="0" cy="36" r="4.5" fill={piel} />
            <rect x="-2" y="30" width="4" height="46" fill="#6b4a2c" />
            <path d="M-20 76 C-8 70 8 70 20 76 L18 80 C8 76 -8 76 -18 80 Z" fill="#7d838c" />
          </g>
        ) : accion === "pala" ? (
          <g transform={`translate(4 -86) rotate(${30 + Math.sin(fase * Math.PI * 2) * 25})`}>
            <path d="M-4 0 L-4 30 L4 30 L4 0 Z" fill={tono(ropa, -0.1)} />
            <circle cx="0" cy="32" r="4.5" fill={piel} />
            <rect x="-2" y="20" width="4" height="56" fill="#6b4a2c" />
            <path d="M-9 74 L9 74 L7 92 L0 96 L-7 92 Z" fill="#8a8f96" />
          </g>
        ) : (
          <g>
            <path d="M-17 -96 C-21 -80 -21 -64 -19 -52 L-13 -52 C-14 -66 -13 -82 -11 -96 Z" fill={tono(ropa, -0.05)} />
            <path d="M17 -96 C21 -80 21 -64 19 -52 L13 -52 C14 -66 13 -82 11 -96 Z" fill={tono(ropa, -0.25)} />
            <circle cx="-16" cy="-50" r="4" fill={piel} />
            <circle cx="16" cy="-50" r="4" fill={tono(piel, -0.15)} />
          </g>
        )}
        {/* cabeza */}
        <g transform={`translate(0 -112) rotate(${mira * 0.15})`}>
          <ellipse cx="0" cy="0" rx="10" ry="12" fill={piel} />
          <path d="M4 -10 C10 -4 10 6 6 11 C9 2 8 -4 4 -10 Z" fill="#000" opacity="0.15" />
          <path d={falda ? "M-11 2 C-13 -14 13 -16 11 2 C8 -6 -8 -6 -11 2 Z M-11 0 C-12 10 -9 14 -7 16 L-9 2 Z" : "M-10 -2 C-11 -14 11 -15 10 -2 C7 -8 -7 -8 -10 -2 Z"} fill={pelo} />
          {falda && <circle cx="0" cy="-12" r="6" fill={pelo} />}
        </g>
      </g>
    </g>
  );
};

// olivo isométrico (copa de varias esferas sombreadas)
export const Olivo: React.FC<{ v: Vista; x: number; y: number; s?: number }> = ({ v, x, y, s = 1 }) => {
  const [px, py] = iso(v, x, y, 0);
  const k = (v.u / 60) * s;
  return (
    <g transform={`translate(${px} ${py}) scale(${k})`}>
      <ellipse cx="6" cy="2" rx="30" ry="14" fill="#000" opacity="0.3" />
      <path d="M-3 0 C-5 -14 -1 -26 -4 -36 L3 -36 C2 -26 5 -14 4 0 Z" fill="#4a3624" />
      {[[-12, -44, 16], [10, -46, 15], [0, -58, 17], [-4, -40, 13]].map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r} fill="#56653a" />
          <circle cx={cx - r * 0.3} cy={cy - r * 0.3} r={r * 0.55} fill="#6f7f4a" opacity="0.8" />
          <circle cx={cx + r * 0.35} cy={cy + r * 0.3} r={r * 0.5} fill="#3c4826" opacity="0.6" />
        </g>
      ))}
    </g>
  );
};
