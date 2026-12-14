import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, mezclarT } from "../comun/Tierra";
import { Caja } from "../comun/PiezasNapoleon";

// Piezas compartidas por los vídeos de mapas de Marco Polo y del Imperio otomano.

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.inOut(Easing.cubic);
export const P = (lon: number, lat: number, zoom: number, y = 1010): CamaraT => ({ lon, lat, zoom, y, plana: true });
export const camino = (f: number, desde: number, hasta: number, a: CamaraT, b: CamaraT) => mezclarT(a, b, interpolate(f, [desde, hasta], [0, 1], { ...clamp, easing: suave }));
export const k = (f: number, desde: number, dur = 30) => interpolate(f, [desde, desde + Math.max(1, dur)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

export const Vineta = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />;
export const Anio: React.FC<{ f: number; inicio: number; texto: string; y?: number; x?: number }> = ({ f, inicio, texto, y = 1640, x = 540 }) => (
  <Caja f={f} inicio={inicio} texto={texto} y={y} x={x} tam={72} />
);

// anillo en sentido horario (lo que espera d3-geo), se escriba como se escriba
const area = (p: LonLat[]) =>
  p.reduce((s, [x1, y1], i) => {
    const [x2, y2] = p[(i + 1) % p.length];
    return s + (x1 * y2 - x2 * y1);
  }, 0);
export const cw = (p: LonLat[]): LonLat[] => (area(p) > 0 ? [...p].reverse() : p);

// punto y rumbo a lo largo de una ruta (t de 0 a 1), en pantalla
export const enRuta = (cam: CamaraT, ruta: LonLat[], t: number): { x: number; y: number; ang: number } | null => {
  const pts = ruta.map((ll) => aPantallaT(cam, ll)).filter((p): p is [number, number] => p !== null);
  if (pts.length < 2) return null;
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const u = lens[i] ? Math.min(1, d / lens[i]) : 0;
      const [a, b] = [pts[i], pts[i + 1]];
      return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, ang: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
    }
    d -= lens[i];
  }
  return null;
};

// galera / barco mercante con vela latina
export const Galera: React.FC<{ x: number; y: number; f: number; escala?: number; mira?: number; vela?: string }> = ({ x, y, f, escala = 1, mira = 1, vela = "#f4ecd8" }) => (
  <g transform={`translate(${x} ${y + Math.sin(f / 5) * 3}) scale(${escala * mira} ${escala}) rotate(${Math.sin(f / 6) * 3})`} style={{ filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.55))" }}>
    <path d="M -64 0 Q -56 24 0 26 Q 56 24 68 -6 Z" fill="#7a4a24" stroke="#3b2210" strokeWidth={4} />
    {[-40, -20, 0, 20, 40].map((sx) => (
      <line key={sx} x1={sx} y1={14} x2={sx - 8} y2={34} stroke="#3b2210" strokeWidth={3} />
    ))}
    <rect x={-3} y={-86} width={6} height={88} fill="#3b2210" />
    <path d="M -40 -10 L 2 -84 L 48 -12 Z" fill={vela} stroke="#3b2210" strokeWidth={3} />
    <path d="M 3 -90 L 26 -84 L 3 -78 Z" fill="#c62828" />
    <path d="M -68 16 Q -104 20 -140 16" stroke="rgba(255,255,255,0.7)" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

// camello de caravana
export const Camello: React.FC<{ x: number; y: number; f: number; escala?: number; mira?: number }> = ({ x, y, f, escala = 1, mira = 1 }) => {
  const paso = Math.sin(f / 3) * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala * mira} ${escala})`} style={{ filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.5))" }}>
      <line x1={-26} y1={10} x2={-26 + paso} y2={52} stroke="#8a5a2b" strokeWidth={9} strokeLinecap="round" />
      <line x1={22} y1={10} x2={22 - paso} y2={52} stroke="#8a5a2b" strokeWidth={9} strokeLinecap="round" />
      <path d="M -44 14 Q -46 -16 -24 -30 Q -12 -52 4 -30 Q 14 -46 28 -24 Q 40 -10 38 14 Z" fill="#c8924f" stroke="#6b4420" strokeWidth={4} />
      <path d="M 34 -2 Q 52 -20 50 -48 Q 62 -60 72 -50 Q 70 -42 60 -42 Q 60 -16 42 8 Z" fill="#c8924f" stroke="#6b4420" strokeWidth={4} />
      <circle cx={63} cy={-50} r={2.5} fill="#2a1a0a" />
      <rect x={-20} y={-38} width={30} height={16} rx={4} fill="#c62828" stroke="#fff" strokeWidth={2} />
    </g>
  );
};

export const EnRuta: React.FC<{ cam: CamaraT; ruta: LonLat[]; t: number; f: number; tipo: "barco" | "camello"; escala?: number }> = ({ cam, ruta, t, f, tipo, escala = 0.85 }) => {
  if (t <= 0) return null;
  const p = enRuta(cam, ruta, t);
  if (!p) return null;
  const mira = Math.abs(p.ang) > 90 ? -1 : 1;
  return tipo === "barco" ? <Galera x={p.x} y={p.y - 20} f={f} escala={escala} mira={mira} /> : <Camello x={p.x} y={p.y - 40} f={f} escala={escala} mira={mira} />;
};
