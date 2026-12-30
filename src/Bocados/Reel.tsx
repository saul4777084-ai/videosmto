import React from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { AgujeroNegro, Animo, boca, DePerfil, Personaje, Pose } from "./Personajes";
import { CARA, GafasDeSol, MEDIDAS, Objeto, TINTA } from "./Objetos";
import { Cosa, COSAS, INICIO_FINAL, INICIOS, MARCA, NOMBRES, ORDEN, PERDIDOS, Prueba, PRUEBAS, Quien } from "./tiempo";

export const lim = (x: number) => Math.max(0, Math.min(1, x));
export const tramo = (f: number, a: number, b: number) => lim((f - a) / (b - a));
export const FUENTE = "MontserratBocados, sans-serif";

export const useFuente = () => {
  const [h] = React.useState(() => delayRender("fuente"));
  React.useEffect(() => {
    const c = new FontFace("MontserratBocados", `url(${staticFile("fuentes/montserrat-latin-900-normal.woff2")}) format("woff2")`, { weight: "900" });
    c.load().then((x) => { document.fonts.add(x); continueRender(h); });
  }, [h]);
};

// ---------- mundo: la bisagra de la mandíbula (360,600) cae en (272,965) ----------
const ESC = 0.95;
const TX = -70;
const TY = 395;
const KO = 0.85; // escala de los objetos dentro del personaje
const OVNI = { x: 905, y: 545 };
const HOYO = { x: 395, y: 930 };

export const COLORES: Record<Quien, [string, string, string]> = {
  astronauta: ["#8a5cff", "#4a1fb8", "#ffd23f"],
  chimpance: ["#1fc7b6", "#0a6a7d", "#ff8a1f"],
  marciano: ["#ff7a4d", "#b3243f", "#ffd23f"],
  robot: ["#ffc02e", "#e0671b", "#7b3ff2"],
  tiburon: ["#ff7fb4", "#c22a86", "#7df0ff"],
  agujero: ["#2f7bd9", "#141a63", "#ff8a1f"],
  abuela: ["#ffd45c", "#ec8a1c", "#7b3ff2"],
  perro: ["#5fb4ff", "#2450c4", "#ffd23f"],
  unicornio: ["#b98aff", "#6a2fc9", "#ffd23f"],
  yeti: ["#ff9a76", "#cf3d55", "#ffd23f"],
  trex: ["#33d6b8", "#0c6a7c", "#ff5fa2"],
  sol: ["#6a58ea", "#281c80", "#ff8a1f"],
  vampiro: ["#ff7a88", "#a81a44", "#ffd23f"],
  pirata: ["#5cc8fa", "#1a6fc0", "#ffd23f"],
  castor: ["#ffdf7a", "#e89a24", "#3b6bff"],
  gorila: ["#a8e667", "#2f9444", "#ffd23f"],
  cocodrilo: ["#ffb873", "#e2592c", "#ffd23f"],
  inodoro: ["#6fe6da", "#128a9c", "#ff6f8d"],
  zombi: ["#b98cf0", "#5a2f9c", "#ffd23f"], momia: ["#5fd0c0", "#14707a", "#ffd23f"], bruja: ["#ffb257", "#d4561e", "#7b3ff2"], frank: ["#f58ab5", "#a32a63", "#ffd23f"], lobo: ["#7fa4ff", "#2f459e", "#ffd23f"], calabaza: ["#a67bf0", "#3b1f7a", "#ff8a1f"],
  gato: ["#7fd4f7", "#2b8fc9", "#ff9d3b"], conejo: ["#b4e88a", "#4aa64a", "#ff7f9b"], cabra: ["#ffd980", "#e39a2e", "#e0303f"], cerdo: ["#8be0d0", "#279a8f", "#ff9fb8"], toro: ["#ffc08a", "#d96a2f", "#7a4330"], lavadora: ["#ffb3cd", "#d9588f", "#53d8ff"],
  payaso: ["#7ee0f5", "#1f8fc4", "#ff4d5e"], chef: ["#ff9d7a", "#cf4030", "#fff"], rey: ["#b592ff", "#5b35c0", "#ffc92e"], luchador: ["#ffe07a", "#e8951f", "#3b2fc9"], vikingo: ["#8fd6a0", "#2a7f5a", "#ffb52e"], volcan: ["#8ac6ff", "#2f5fb8", "#ff5a2b"],
};

const Fondo: React.FC<{ q: Quien; f: number }> = ({ q, f }) => {
  const [c1, c2, c3] = COLORES[q];
  const n = Object.keys(COLORES).indexOf(q);
  return (
    <g>
      <defs>
        <radialGradient id={`fg-${q}`} cx="0.5" cy="0.5" r="0.62"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></radialGradient>
        <pattern id={`pt-${q}`} width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="22" cy="22" r="7" fill={c2} opacity="0.4" /></pattern>
      </defs>
      <rect width={1080} height={1920} fill={`url(#fg-${q})`} />
      <rect width={1080} height={560} fill={`url(#pt-${q})`} opacity={0.9} />
      <rect y={1120} width={1080} height={400} fill={`url(#pt-${q})`} opacity={0.9} />
      {Array.from({ length: 34 }, (_, i) => {
        const v = 2 + (i % 3) * 2.2;
        const x = ((random(`ex${n}${i}`) * 1160 - f * v) % 1160 + 1160) % 1160 - 40;
        const r = 5 + (i % 3) * 4;
        const y0 = random(`ey${n}${i}`) * 1420;
        const y = y0 > 90 && y0 < 400 ? y0 + 330 : y0;
        return i % 4 ? <circle key={i} cx={x} cy={y} r={r * 0.6} fill="#fff" opacity={0.75} /> : <path key={i} transform={`translate(${x} ${y}) scale(${r / 9})`} d="M0 -18 Q3 -3 18 0 Q3 3 0 18 Q-3 3 -18 0 Q-3 -3 0 -18 Z" fill="#fff" />;
      })}
      <g transform={`translate(960 1235) rotate(${-12 + f * 0.05})`} opacity={0.95}>
        <circle r={62} fill={c3} stroke={TINTA} strokeWidth={9} /><path d="M-54 18 Q0 54 55 12 Q40 58 0 58 Q-40 56 -54 18" fill={c2} opacity={0.5} />
        {n % 2 === 0 && <ellipse rx={104} ry={22} fill="none" stroke={TINTA} strokeWidth={9} strokeDasharray="0 0" transform="rotate(-10)" />}
      </g>
    </g>
  );
};

// ---------- lógica de una prueba ----------
const contacto = (q: Quien, o: Cosa) => {
  const d = boca(q) - 360 - 26 - 70;
  const medio = MEDIDAS[o].h * KO * (o === "cohete" ? 0.27 : 0.36) + (q === "tiburon" || q === "marciano" ? 50 : 42);
  return 2 * Math.asin(Math.min(0.62, medio / d));
};

type Estado = { pose: Pose; ox: number; oy: number; oe: number; og: number; mordido: boolean; presion: number; dolor: number; s: number; px: number; final: boolean };
const estado = (i: number, f: number, global: number): Estado => {
  const p = PRUEBAS[i];
  const nuevo = i === 0 || PRUEBAS[i - 1].quien !== p.quien;
  const con = p.quien === "agujero" ? 0 : contacto(p.quien, p.objeto);
  const toque = p.entra;
  const des = p.entra + p.aprieta;
  const s = f - des;
  const u = tramo(f, toque, des);
  const presion = f < toque ? 0 : s < 0 ? u : 0;
  // el objeto sale del ovni, y lo que queda vuelve al ovni
  const sal = Easing.out(Easing.cubic)(tramo(f, nuevo && i ? 8 : 2, p.entra));
  const vuelve = Easing.in(Easing.cubic)(tramo(s, p.fin - 11, p.fin - 1));
  const t = Math.min(sal, 1 - vuelve);
  const w = MEDIDAS[p.objeto].w * KO;
  const mx = p.quien === "agujero" ? 800 : (boca(p.quien) - 142 + w / 2) * ESC + TX;
  const my = p.quien === "agujero" ? 950 : 600 * ESC + TY;
  const tiembla = presion > 0 ? Math.sin(f * 2.3) * 5 * presion : 0;
  const ox = interpolate(t, [0, 1], [OVNI.x, mx]) + tiembla + (s >= 0 && !p.ok ? 26 * Math.exp(-s / 5) : 0) + (s >= 0 && p.ok ? 34 * (1 - Math.exp(-s / 4)) : 0);
  const oy = interpolate(t, [0, 1], [OVNI.y + 40, my]) + (presion || s >= 0 ? 0 : Math.sin(f * 0.4) * 4);
  // la boca
  const reposo = 0.2 + 0.03 * Math.sin(global * 0.2);
  let abre = reposo;
  let animo: Animo = "normal";
  let dolor = 0;
  if (f < toque) {
    const a = Easing.inOut(Easing.quad)(tramo(f, Math.max(2, toque - 15), toque - 3));
    abre = interpolate(a, [0, 1], [reposo, con + 0.2]);
    if (f > toque - 5) abre = interpolate(f, [toque - 3, toque], [con + 0.2, con], { extrapolateLeft: "clamp" });
    animo = a > 0.2 ? "goloso" : "normal";
  } else if (s < 0) {
    dolor = p.ok ? u * 0.42 : Math.pow(u, 0.7);
    abre = con * (1 - 0.05 * u) + Math.sin(f * 2.9) * 0.022 * dolor;
    animo = "esfuerzo";
  } else if (p.ok) {
    abre = s < 2 ? con * (1 - s / 2) * 0.4 : s < p.fin - 6 ? 0.02 + 0.13 * Math.abs(Math.sin((s - 2) * 0.42)) : interpolate(s, [p.fin - 6, p.fin], [0.06, reposo], { extrapolateRight: "clamp" });
    dolor = 0.42 * Math.exp(-s / 6);
    animo = s < 2 ? "esfuerzo" : "feliz";
  } else {
    abre = interpolate(s, [0, 3, 20, 34], [con, 1.3, 1.15, 0.5], { extrapolateRight: "clamp" }) + Math.sin(s * 2.4) * 0.07 * Math.exp(-s / 12);
    dolor = 1;
    animo = "dolor";
  }
  // entrada y salida de cada personaje
  const ultimoSuyo = i < PRUEBAS.length - 1 && PRUEBAS[i + 1].quien !== p.quien;
  const entra = nuevo && i ? spring({ frame: f, fps: 30, config: { damping: 13, stiffness: 150 }, durationInFrames: 22 }) : 1;
  const px = -900 * (1 - entra) - (ultimoSuyo ? 1000 * Easing.in(Easing.cubic)(tramo(s, p.fin - 10, p.fin)) : 0) - (s >= 0 && !p.ok ? 46 * Math.exp(-s / 9) : 0);
  const pose: Pose = { abre, animo, dolor, rotos: s >= 0 && !p.ok, grietas: p.ok ? 0 : s < 0 ? u : 1, f: global };
  const og = s >= 0 && !p.ok ? Math.sin(s * 0.9) * 9 * Math.exp(-s / 8) : (1 - t) * 40;
  return { pose, ox, oy, oe: 0.12 + 0.88 * t, og, mordido: s >= 0 && p.ok, presion, dolor, s, px, final: i === PRUEBAS.length - 1 };
};

// ---------- objeto con mordisco ----------
export const Mordido: React.FC<{ o: Cosa; quien: Quien; cara?: boolean }> = ({ o, quien, cara = true }) => {
  const { w, h, dentro } = MEDIDAS[o];
  const id = `m-${o}-${quien}`;
  const n = 5;
  const hueco = (extra: number) => (
    <>
      <rect x={-w} y={-h} width={w * 2.6} height={h * 2} fill="#fff" />
      <rect x={-w} y={-h} width={w * 0.5 + 130 + extra} height={h * 2} fill="#000" />
      {Array.from({ length: n }, (_, k) => {
        const y = -h / 2 + (h * (k + 0.5)) / n;
        return <circle key={k} cx={-w / 2 + 116 + 26 * Math.cos(((k + 0.5) / n - 0.5) * 2.4)} cy={y} r={h / n / 1.7 + extra} fill="#000" />;
      })}
    </>
  );
  return (
    <g>
      <defs>
        {[0, 8, 24].map((e) => <mask key={e} id={`${id}${e}`} maskUnits="userSpaceOnUse" x={-w} y={-h} width={w * 2.6} height={h * 2}>{hueco(e)}</mask>)}
        {[["t", TINTA], ["d", dentro]].map(([k, c]) => <filter key={k} id={`${id}${k}`} x="-20%" y="-20%" width="140%" height="140%"><feFlood floodColor={c} /><feComposite in2="SourceAlpha" operator="in" /></filter>)}
      </defs>
      <g mask={`url(#${id}0)`}><g filter={`url(#${id}t)`}><Objeto o={o} miedo={cara ? true : null} /></g></g>
      <g mask={`url(#${id}8)`}><g filter={`url(#${id}d)`}><Objeto o={o} miedo={cara ? true : null} /></g></g>
      <g mask={`url(#${id}24)`}><Objeto o={o} miedo={cara ? true : null} /></g>
    </g>
  );
};

export const Grietas: React.FC<{ o: Cosa; u: number }> = ({ o, u }) => {
  const { w, h } = MEDIDAS[o];
  if (u < 0.25) return null;
  return (
    <g stroke={TINTA} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${260 * tramo(u, 0.25, 1)} 400`}>
      <path d={`M${-w * 0.24} ${-h * 0.36} l22 34 l-26 24 l34 30 l-14 30`} />
      <path d={`M${-w * 0.2} ${h * 0.38} l-14 -30 l32 -18 l-8 -30 l34 -16`} />
      {u > 0.6 && <path d={`M${-w * 0.02} ${-h * 0.4} l-10 28 l26 18 l-6 26`} />}
    </g>
  );
};

// ---------- ovni camarero ----------
const Ovni: React.FC<{ f: number; ox: number; oy: number; oe: number; w: number; haz?: number }> = ({ f, ox, oy, oe, w, haz = 1 }) => {
  const y = OVNI.y + Math.sin(f * 0.13) * 9;
  const r = (w * oe) / 2;
  return (
    <>
      <path d={`M${OVNI.x - 62} ${y + 22} L${ox - r * 0.95} ${oy + 40} Q${ox} ${oy + 90} ${ox + r * 0.95} ${oy + 40} L${OVNI.x + 62} ${y + 22} Z`} fill="#c6ff5a" opacity={haz * (0.34 + 0.08 * Math.sin(f * 0.9))} />
      <path d={`M${OVNI.x - 26} ${y + 22} L${ox - r * 0.4} ${oy + 50} L${ox + r * 0.4} ${oy + 50} L${OVNI.x + 26} ${y + 22} Z`} fill="#f4ffd6" opacity={haz * 0.36} />
      <g transform={`translate(${OVNI.x} ${y}) rotate(${Math.sin(f * 0.1) * 5})`}>
        <path d="M-72 -14 Q-66 -92 0 -94 Q66 -92 72 -14 Z" fill="#9ff0ff" stroke={TINTA} strokeWidth={10} />
        <g transform="translate(0 -36)"><ellipse rx={30} ry={28} fill="#8be04a" stroke={TINTA} strokeWidth={7} /><ellipse cx={-11} cy={-2} rx={8} ry={f % 70 < 4 ? 1.5 : 10} fill={TINTA} /><ellipse cx={11} cy={-2} rx={8} ry={f % 70 < 4 ? 1.5 : 10} fill={TINTA} /></g>
        <path d="M-50 -34 Q-44 -72 -14 -80" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />
        <ellipse rx={138} ry={40} fill="#ff5fd2" stroke={TINTA} strokeWidth={10} /><path d="M-128 8 Q0 60 128 8 Q100 36 0 38 Q-100 36 -128 8" fill="#b62f97" />
        {[-92, -46, 0, 46, 92].map((x, i) => <circle key={x} cx={x} cy={4 + 9 * (1 - Math.abs(x) / 100)} r={11} fill={Math.floor(f / 4) % 5 === i ? "#fff" : "#ffd23f"} stroke={TINTA} strokeWidth={5} />)}
      </g>
    </>
  );
};

// ---------- efectos ----------
export const estrella = (r1: number, r2: number, n: number, sem: string) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (i * Math.PI) / n - Math.PI / 2;
    const r = (i % 2 ? r2 : r1) * (0.86 + 0.28 * random(`${sem}${i}`));
    return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ") + " Z";

const Golpe: React.FC<{ s: number; ok: boolean; x: number; y: number; texto: string; i: number }> = ({ s, ok, x, y, texto, i }) => {
  if (s < 0 || s > 22) return null;
  const e = spring({ frame: s, fps: 30, config: { damping: 9, stiffness: 260 }, durationInFrames: 12 }) * (1 - tramo(s, 17, 22));
  const R = ok ? 128 : 178;
  return (
    <g transform={`translate(${x} ${y}) rotate(${(i % 2 ? 7 : -8) + s * 0.2}) scale(${e})`}>
      <path d={estrella(R * 1.5, R, 13, `e${i}`)} fill={ok ? "#ffd23f" : "#ff3d54"} stroke={TINTA} strokeWidth={12} strokeLinejoin="round" />
      <path d={estrella(R * 1.16, R * 0.8, 13, `e${i}`)} fill={ok ? "#fff6c9" : "#ffb020"} />
      <text textAnchor="middle" y={ok ? 26 : 34} fontFamily={FUENTE} fontWeight={900} fontSize={ok ? 70 : 94} fill="#fff" stroke={TINTA} strokeWidth={18} paintOrder="stroke" strokeLinejoin="round">{texto}</text>
    </g>
  );
};

const Migas: React.FC<{ s: number; x: number; y: number; o: Cosa; i: number; n?: number }> = ({ s, x, y, o, i, n = 26 }) => {
  if (s < 0 || s > 34) return null;
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const a = random(`ma${i}${k}`) * Math.PI * 2;
        const v = 7 + random(`mv${i}${k}`) * 20;
        const r = 9 + random(`mr${i}${k}`) * 17;
        return <path key={k} transform={`translate(${x + Math.cos(a) * v * s} ${y + (Math.sin(a) * v - 8) * s + 0.75 * s * s}) rotate(${s * (k % 2 ? 17 : -13) + k * 40}) scale(${1 - tramo(s, 24, 34)})`} d={`M${-r} ${-r * 0.5} L${r * 0.3} ${-r} L${r} ${r * 0.2} L${-r * 0.1} ${r} Z`} fill={MEDIDAS[o].migas[k % 3]} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />;
      })}
    </>
  );
};

const DIENTE = "M-26 -30 Q-30 -46 -10 -42 Q0 -36 10 -42 Q30 -46 26 -30 Q30 -6 18 34 Q12 50 6 26 Q0 8 -6 26 Q-12 50 -18 34 Q-30 -6 -26 -30 Z";
const Diente: React.FC<{ color?: string }> = ({ color = "#fff" }) => <><path d={DIENTE} fill={color} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" /><path d="M-16 -28 Q-18 -14 -13 2" stroke="#cfd8ea" strokeWidth={6} fill="none" strokeLinecap="round" /></>;

// los dientes vuelan hasta el contador de la consola
const CONTADOR = { x: 610, y: 1622 };
const DientesVolando: React.FC<{ s: number; x: number; y: number }> = ({ s, x, y }) => {
  if (s < 0) return null;
  return (
    <>
      {Array.from({ length: PERDIDOS }, (_, k) => {
        const t = tramo(s, 0, 24 + k * 5);
        if (t >= 1) return null;
        const cx = x + [180, 40, 260][k];
        const cy = y - [330, 430, 180][k];
        const q = Easing.inOut(Easing.quad)(t);
        const X = (1 - q) ** 2 * x + 2 * (1 - q) * q * cx + q * q * CONTADOR.x;
        const Y = (1 - q) ** 2 * y + 2 * (1 - q) * q * cy + q * q * CONTADOR.y;
        return <g key={k} transform={`translate(${X} ${Y}) rotate(${s * (22 + k * 9)}) scale(${1.45 - 0.75 * t})`}><Diente /></g>;
      })}
    </>
  );
};

// ---------- consola ----------
const Consola: React.FC<{ i: number; e: Estado; f: number; frame: number }> = ({ i, e, frame }) => {
  const p = PRUEBAS[i];
  const hoyo = p.quien === "agujero";
  const derrotas = PRUEBAS.slice(0, i).filter((q) => !q.ok).length;
  const llega = !p.ok && e.s > 24;
  const perdidos = derrotas * PERDIDOS + (llega ? PERDIDOS : 0);
  const salto = llega ? 1 + 0.5 * Math.exp(-(e.s - 24) / 4) : 1;
  const aguja = -84 + 168 * lim(e.dolor + (e.dolor > 0.05 ? Math.sin(frame * 2.1) * 0.03 : 0));
  const actual = ORDEN.indexOf(p.objeto);
  const alerta = e.dolor > 0.7;
  const suyas = PRUEBAS.slice(0, i).filter((q) => q.quien === p.quien);
  return (
    <g>
      <path d="M-20 1424 Q540 1364 1100 1424 V1940 H-20 Z" fill="#3a2a7a" stroke={TINTA} strokeWidth={13} />
      <path d="M-20 1446 Q540 1386 1100 1446 V1470 Q540 1412 -20 1470 Z" fill="#7d63e0" />
      <rect x={0} y={1716} width={1080} height={220} fill="#251a55" />
      {Array.from({ length: 9 }, (_, k) => <rect key={k} x={60 + k * 110} y={1762} width={74} height={22} rx={11} fill={Math.floor(frame / 6 + k * 3) % 5 === 0 ? "#ffd23f" : "#4a389a"} />)}
      {ORDEN.map((o, k) => {
        const x = 72 + k * 116;
        const y = 1484 - 26 * Math.sin((Math.PI * (x + 20)) / 1120) + 12;
        const ganado = suyas.some((q) => q.objeto === o && q.ok) || (k === actual && e.mordido) || (hoyo && k < 7);
        const mal = k === actual && !p.ok && e.s >= 0;
        const act = k === actual;
        const m = 62 / Math.max(MEDIDAS[o].w, MEDIDAS[o].h);
        return (
          <g key={o} transform={`translate(${x} ${y}) scale(${act ? 1.16 + 0.05 * Math.sin(frame * 0.5) : 1})`}>
            <circle r={46} fill={mal ? "#ff3d54" : ganado ? "#58e07a" : act ? "#ffd23f" : "#1c1445"} stroke={act ? "#fff" : TINTA} strokeWidth={8} />
            <g transform={`scale(${m})`} opacity={ganado || mal ? 0.35 : act ? 1 : 0.55}><Objeto o={o} /></g>
            {ganado && <path d="M-20 2 L-5 18 L22 -16" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />}
            {mal && <path d="M-17 -17 L17 17 M17 -17 L-17 17" stroke="#fff" strokeWidth={13} strokeLinecap="round" />}
          </g>
        );
      })}
      {/* dolorímetro */}
      <g transform="translate(240 1690)">
        <rect x={-196} y={-138} width={392} height={156} rx={30} fill={alerta && frame % 6 < 3 ? "#ff3d54" : "#1c1445"} stroke={TINTA} strokeWidth={9} />
        {["#58e07a", "#c6e34a", "#ffd23f", "#ff8a1f", "#ff3d54"].map((c, k) => {
          const a0 = Math.PI + (k * Math.PI) / 5 + 0.03;
          const a1 = Math.PI + ((k + 1) * Math.PI) / 5 - 0.03;
          const P = (a: number, r: number) => `${Math.cos(a) * r - 92} ${Math.sin(a) * r}`;
          return <path key={c} d={`M${P(a0, 84)} A84 84 0 0 1 ${P(a1, 84)}`} stroke={c} strokeWidth={25} fill="none" />;
        })}
        <g transform={`translate(-92 0) rotate(${aguja})`}><path d="M-9 0 L0 -84 L9 0 Z" fill="#fff" stroke={TINTA} strokeWidth={5} /></g>
        <circle cx={-92} r={15} fill="#fff" stroke={TINTA} strokeWidth={6} />
        <text x={96} y={-74} textAnchor="middle" fontFamily={FUENTE} fontWeight={900} fontSize={35} fill="#fff">DOLOR</text>
        <text x={96} y={-22} textAnchor="middle" fontFamily={FUENTE} fontWeight={900} fontSize={hoyo ? 29 : 46} fill={alerta ? "#fff" : "#ffd23f"}>{hoyo ? "¿QUÉ ES?" : `${Math.round(e.dolor * 100)}%`}</text>
      </g>
      {/* dientes perdidos */}
      <g transform="translate(660 1690)">
        <rect x={-196} y={-138} width={392} height={156} rx={30} fill="#1c1445" stroke={TINTA} strokeWidth={9} />
        <g transform={`translate(-116 -62) scale(${1.25 * salto}) rotate(-8)`}><Diente /></g>
        <text x={-52} y={-34} fontFamily={FUENTE} fontWeight={900} fontSize={76} fill={llega && e.s < 32 ? "#ff3d54" : "#fff"}>×{perdidos}</text>
        <text x={0} y={2} textAnchor="middle" fontFamily={FUENTE} fontWeight={900} fontSize={26} fill="#b9a8ff">DIENTES PERDIDOS</text>
      </g>
    </g>
  );
};

// ---------- título ----------
const Titulo: React.FC<{ p: Prueba; f: number; nuevo: boolean; mal: boolean; s: number }> = ({ p, f, nuevo, mal, s }) => {
  const e = spring({ frame: f, fps: 30, config: { damping: 11, stiffness: 220 }, durationInFrames: 14 });
  const nombre = COSAS[p.objeto];
  const t = Math.min(128, 960 / (nombre.length * 0.77));
  return (
    <g fontFamily={FUENTE} fontWeight={900} textAnchor="middle" strokeLinejoin="round" paintOrder="stroke">
      <text x={540} y={150} fontSize={25} letterSpacing={7} fill="#fff" opacity={0.85}>{MARCA}</text>
      <g transform={`translate(540 214) scale(${nuevo ? e : 1})`}>
        <rect x={-(NOMBRES[p.quien].length * 19 + 72)} y={-36} width={NOMBRES[p.quien].length * 38 + 144} height={66} rx={33} fill="#ffd23f" stroke={TINTA} strokeWidth={9} />
        <text y={16} fontSize={45} fill={TINTA}>{NOMBRES[p.quien]} VS</text>
      </g>
      <g transform={`translate(${540 + (mal ? Math.sin(s * 2.6) * 14 * Math.exp(-s / 8) : 0)} 372) scale(${0.6 + 0.4 * e}) rotate(${(1 - e) * -9})`}>
        <text y={9} fontSize={t} fill={TINTA} stroke={TINTA} strokeWidth={30}>{nombre}</text>
        <text fontSize={t} fill={mal ? "#ff5a6c" : "#fff"} stroke={TINTA} strokeWidth={20}>{nombre}</text>
      </g>
    </g>
  );
};

const GRITOS = ["¡ÑAM!", "¡CRUNCH!", "¡AY!", "¡CRAC!", "¡CROC!", "¡UY!", "¡GLUP!", "¡ZAS!", "¡AUU!", "¡CLANC!", "¡CRAC!", "¡BZZT!", "¡ÑAM!", "¡BOOM!", "¡AUCH!", "¡SLURP!", "¡GLUP!"];

const Escena: React.FC<{ frame: number }> = ({ frame }) => {
  let i = PRUEBAS.length - 1;
  while (i > 0 && frame < INICIOS[i]) i--;
  const p = PRUEBAS[i];
  const f = Math.min(frame - INICIOS[i], p.entra + p.aprieta + p.fin - 1);
  const e = estado(i, f, frame);
  const nuevo = i === 0 || PRUEBAS[i - 1].quien !== p.quien;
  const hoyo = p.quien === "agujero";
  const w = MEDIDAS[p.objeto].w * KO * ESC;
  const bx = hoyo ? HOYO.x + 60 : (boca(p.quien) - 66) * ESC + TX;
  const by = 600 * ESC + TY;
  // cámara
  const z = 1 + (hoyo ? 0.05 : p.ok ? 0.07 : 0.17) * Easing.inOut(Easing.quad)(e.presion) + (e.s >= 0 ? (p.ok ? 0.07 : 0.17) * Math.exp(-e.s / 5) : 0);
  const gol = e.s >= 0 ? (p.ok ? 13 : 34) * Math.exp(-e.s / 5) : e.presion * (p.ok ? 3 : 8);
  const sx = (random(`sx${frame}`) - 0.5) * 2 * gol;
  const sy = (random(`sy${frame}`) - 0.5) * 2 * gol;
  // el agujero negro sorbe el objeto en espiral
  const sorbe = hoyo ? Easing.in(Easing.cubic)(e.s >= 0 ? 1 : e.presion) : 0;
  const giro = sorbe * Math.PI * 1.5;
  const bocaH = { x: HOYO.x + 60, y: HOYO.y + 40 };
  const dx = (e.ox - bocaH.x) * (1 - sorbe);
  const dy = (e.oy - bocaH.y) * (1 - sorbe);
  const hx = bocaH.x + dx * Math.cos(giro) - dy * Math.sin(giro);
  const hy = bocaH.y + dx * Math.sin(giro) + dy * Math.cos(giro);
  const barrido = nuevo && i ? Easing.out(Easing.quad)(tramo(f, 0, 13)) : 1;
  const cuerpo = (
    <>
      {e.mordido ? <Mordido o={p.objeto} quien={p.quien} /> : <><Objeto o={p.objeto} miedo={f > p.entra - 7 && (p.ok || e.s < 0)} />{p.ok && <Grietas o={p.objeto} u={e.presion} />}</>}
      {!p.ok && e.s > 9 && <g transform={`translate(${(CARA[p.objeto] ?? [0, 0, 1])[0]} ${(CARA[p.objeto] ?? [0, 0, 1])[1]}) scale(${(CARA[p.objeto] ?? [0, 0, 1])[2]})`}><GafasDeSol y={-260 * (1 - Easing.out(Easing.bounce)(tramo(e.s, 9, 21)))} /></g>}
    </>
  );
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      {barrido < 1 && <Fondo q={PRUEBAS[i - 1].quien} f={frame} />}
      <clipPath id="barrido"><circle cx={0} cy={960} r={1600 * barrido} /></clipPath>
      <g clipPath={barrido < 1 ? "url(#barrido)" : undefined}><Fondo q={p.quien} f={frame} /></g>
      <g transform={`translate(${bx + sx} ${by + sy}) scale(${z}) translate(${-bx} ${-by})`}>
        {!hoyo && <Ovni f={frame} ox={e.ox} oy={e.oy} oe={e.oe} w={w} />}
        {hoyo && <Ovni f={frame} ox={e.ox} oy={e.oy} oe={e.oe} w={w} haz={1 - lim(sorbe / 0.12)} />}
        {hoyo ? (
          <>
            <g transform={`translate(${HOYO.x + e.px} ${HOYO.y}) scale(${1 + (e.s >= 0 ? 0.16 * Math.exp(-e.s / 6) * Math.cos(e.s * 0.8) : 0)})`}>
              <AgujeroNegro f={frame} come={e.s >= 0 ? Math.max(0, 1 - e.s / 5) : e.presion} feliz={e.s > 3} mira={1} />
            </g>
            {e.s < 0 && <g transform={`translate(${hx} ${hy}) rotate(${(giro * 180) / Math.PI + e.og}) scale(${e.oe * KO * ESC * (1 - 0.93 * sorbe)} ${e.oe * KO * ESC * (1 - 0.93 * sorbe) * (1 - 0.35 * Math.sin(sorbe * Math.PI))})`}>{cuerpo}</g>}
          </>
        ) : (
          <g transform={`translate(${TX + e.px} ${TY}) scale(${ESC})`}>
            <Personaje quien={p.quien as DePerfil} pose={e.pose}>
              <g transform={`translate(${(e.ox - TX - e.px) / ESC} ${(e.oy - TY) / ESC}) rotate(${e.og}) scale(${e.oe * KO})`}>{cuerpo}</g>
            </Personaje>
          </g>
        )}
        {!hoyo && <Migas s={e.s} x={bx} y={by} o={p.objeto} i={i} n={p.ok ? 26 : 9} />}
      </g>
      <Consola i={i} e={e} f={f} frame={frame} />
      {!p.ok && <DientesVolando s={e.s} x={bx} y={by} />}
      <Golpe s={e.s} ok={p.ok} x={p.ok ? bx + 210 : bx + 60} y={p.ok ? by - 150 : by - 40} texto={GRITOS[i]} i={i} />
      <Titulo p={p} f={f} nuevo={nuevo} mal={!p.ok && e.s >= 0} s={e.s} />
      {!p.ok && e.s >= 0 && e.s < 4 && <rect width={1080} height={1920} fill={e.s < 2 ? "#fff" : "#ff3d54"} opacity={0.75 - e.s * 0.17} />}
    </svg>
  );
};

// ---------- final: el agujero negro se traga la pantalla ----------
const Final: React.FC<{ f: number; frame: number }> = ({ f, frame }) => {
  const t = Easing.in(Easing.cubic)(tramo(f, 0, 34));
  const cx = HOYO.x + 60;
  const cy = HOYO.y + 40;
  const X = interpolate(t, [0, 1], [0, 540 - cx]);
  const Y = interpolate(t, [0, 1], [0, 900 - cy]);
  const ap = (a: number, d = 11) => spring({ frame: f - a, fps: 30, config: { damping: d, stiffness: 190 }, durationInFrames: 18 });
  const eructo = f >= 76 && f < 96;
  const s = f - 76;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0418" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        {Array.from({ length: 60 }, (_, i) => {
          const a = random(`fa${i}`) * Math.PI * 2 + f * 0.012;
          const d = 1150 - ((random(`fd${i}`) * 1150 + f * 9) % 1150);
          return <circle key={i} cx={540 + Math.cos(a) * d} cy={900 + Math.sin(a) * d} r={3 + (i % 4) * 2} fill={["#fff", "#ff3f9e", "#ffd23f", "#7df0ff"][i % 4]} opacity={0.8} />;
        })}
        {f > 30 && (
          <g transform={`translate(540 ${900 + Math.sin(f * 0.1) * 8}) scale(${1.18 * ap(30) * (eructo ? 1 + 0.07 * Math.sin(s * 1.5) : 1)})`}>
            <AgujeroNegro f={frame} come={eructo ? 0.9 * (1 - s / 20) : 0} feliz={f < 70} mira={f > 104 ? 0 : 1} />
          </g>
        )}
        {eructo && [0, 1, 2, 3, 4].map((k) => <g key={k} transform={`translate(${625 + s * (24 - Math.abs(k - 2) * 4)} ${965 + s * (k - 2) * 17 + s * s * 0.5}) rotate(${s * (18 + k * 5)}) scale(1.1)`}><Diente /></g>)}
        <g fontFamily={FUENTE} fontWeight={900} textAnchor="middle" strokeLinejoin="round" paintOrder="stroke" stroke={TINTA}>
          {f > 40 && <g transform={`translate(540 330) scale(${ap(40)}) rotate(-3)`}><text fontSize={104} fill="#ffd23f" strokeWidth={22}>¡SE LO COMIÓ</text><text y={128} fontSize={146} fill="#fff" strokeWidth={24}>TODO!</text></g>}
          {f >= 76 && f < 104 && <g transform={`translate(875 640) rotate(10) scale(${0.82 * ap(76, 8) * (1 - tramo(f, 98, 104))})`}><path d={estrella(230, 150, 12, "burp")} fill="#58e07a" stroke={TINTA} strokeWidth={12} /><text y={26} fontSize={74} fill="#fff" strokeWidth={18}>¡BURP!</text></g>}
          {f > 92 && (
            <g transform={`translate(540 1420) scale(${ap(92)})`}>
              <rect x={-450} y={-110} width={900} height={230} rx={56} fill="#ff3f9e" stroke={TINTA} strokeWidth={14} />
              <text y={-12} fontSize={62} fill="#fff" strokeWidth={14}>¿QUÉ LE DOY AHORA?</text>
              <text y={78} fontSize={66} fill="#ffd23f" strokeWidth={14}>COMENTA 👇</text>
            </g>
          )}
        </g>
      </svg>
      {t < 1 && (
        <AbsoluteFill style={{ transform: `translate(${X}px, ${Y}px) rotate(${t * 400}deg) scale(${1 - t})`, transformOrigin: `${cx}px ${cy}px`, borderRadius: 540 * Math.min(1, t * 6), overflow: "hidden" }}>
          <Escena frame={frame} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const ReelBocados: React.FC = () => {
  const frame = useCurrentFrame();
  useFuente();
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0418" }}>
      <Audio src={staticFile("bocados/audio1.wav")} />
      {frame < INICIO_FINAL ? <Escena frame={frame} /> : <Final f={frame - INICIO_FINAL} frame={frame} />}
    </AbsoluteFill>
  );
};
