import React from "react";
import { Img, interpolate, random, staticFile } from "remotion";
import { Animal, Objeto } from "./tiempo";

export const NARANJA = "#ff8a1f";
export const MARINO = "#0f1a36";
export const CREMA = "#fbf7ee";
export const ROJO = "#f2413a";
export const FUENTE = "Anton, Impact, sans-serif";
export const P = { x: 545, y: 850 }; // punto de pantalla donde se muerde

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- cabezas ----------
// Los fotogramas salen de scripts/mandibula.py: 0 = boca abierta 18° más que en el dibujo, 12 = dibujo, 30 = cerrada.
const X0 = 90; // recorte izquierdo de los fotogramas
export const CERRADA = 30;
const CABEZAS: Record<Animal, { boca: number; arriba: [number, number]; abajo: [number, number]; bisagra: [number, number]; escala?: number }> = {
  lobo: { boca: 785, arriba: [806, 536], abajo: [760, 610], bisagra: [545, 450] },
  leon: { boca: 748, arriba: [733, 455], abajo: [720, 540], bisagra: [530, 380] },
  cocodrilo: { boca: 668, arriba: [664, 408], abajo: [612, 530], bisagra: [410, 372], escala: 1.14 },
  trex: { boca: 660, arriba: [657, 487], abajo: [613, 570], bisagra: [430, 430], escala: 1.28 },
  megalodon: { boca: 765, arriba: [756, 486], abajo: [691, 558], bisagra: [520, 420], escala: 1.24 },
  hipo: { boca: 735, arriba: [753, 286], abajo: [697, 474], bisagra: [400, 370] },
};

const huecoEn = (a: Animal, k: number) => {
  const { abajo, arriba, bisagra, escala = 1 } = CABEZAS[a];
  const g = (-(k - 12) * 1.5 * Math.PI) / 180;
  const dx = abajo[0] - bisagra[0];
  const dy = abajo[1] - bisagra[1];
  return (bisagra[1] + dx * Math.sin(g) + dy * Math.cos(g) - arriba[1]) * escala;
};
// fotograma en el que los colmillos tocan un objeto de altura h (clavados `pen` píxeles por lado)
export const contacto = (a: Animal, h: number, pen: number) => {
  for (let k = 0; k < CERRADA; k++) if (huecoEn(a, k) <= h - 2 * pen) return k;
  return CERRADA;
};

// altura de la cabeza para que los colmillos muerdan el objeto por igual arriba y abajo
export const alturaCabeza = (a: Animal, alto: number, pen: number) => P.y - (CABEZAS[a].arriba[1] * (CABEZAS[a].escala ?? 1) + alto / 2 - pen);

export const Cabeza: React.FC<{ animal: Animal; k: number; x: number; y: number; giro: number; children?: React.ReactNode }> = ({ animal, k, x, y, giro, children }) => {
  const { boca, bisagra, escala = 1 } = CABEZAS[animal];
  const kk = Math.max(0, Math.min(CERRADA, Math.round(k)));
  const caja: React.CSSProperties = {
    position: "absolute",
    left: P.x - (boca - X0) * escala + x,
    top: y,
    width: (1040 - X0) * escala,
    height: 832 * escala,
    transform: `rotate(${giro}deg)`,
    transformOrigin: `${(bisagra[0] - X0) * escala}px ${bisagra[1] * escala}px`,
  };
  const borde = "linear-gradient(to bottom, #000 0, #000 795px, transparent 830px)";
  const difumina: React.CSSProperties = animal === "leon" ? { maskImage: borde, WebkitMaskImage: borde } : {};
  return (
    <>
      <div style={{ ...caja, ...difumina, filter: "drop-shadow(14px 18px 10px rgba(20,25,40,0.28))" }}>
        <Img src={staticFile(`mordida/${animal}/${kk}.webp`)} style={{ width: "100%", height: "100%" }} />
      </div>
      {children}
      <div style={caja}>
        <Img src={staticFile(`mordida/${animal}/d${kk}.webp`)} style={{ width: "100%", height: "100%" }} />
      </div>
    </>
  );
};

// ---------- objetos ----------
// lado: tamaño del PNG en pantalla; alto: altura visible; dentro: colores del interior; gotas: color de la salpicadura
export const FICHA: Record<Objeto, { lado: number; alto: number; dentro: string[]; gotas: string[]; dx?: number; dureza: number }> = {
  lata: { lado: 285, alto: 125, dentro: ["#d9dde2", "#aab1ba"], gotas: ["#6b2a12", "#8d3d1c", "#fff3e0"], dureza: 0.5 },
  nuez: { lado: 215, alto: 160, dentro: ["#e8c48c", "#c99656"], gotas: ["#a87440"], dureza: 0.8 },
  sandia: { lado: 275, alto: 215, dentro: ["#ff4356", "#e92b43", "#ff6b74"], gotas: ["#ff3b50", "#e8203a", "#2b1410"], dureza: 0.55 },
  calabaza: { lado: 280, alto: 185, dentro: ["#ffb347", "#ff9a2b", "#ffd27a"], gotas: ["#ff9d2e", "#ffe2a0"], dureza: 0.65 },
  coco: { lado: 260, alto: 215, dentro: ["#fffdf6", "#f1ece0"], gotas: ["#f4fbff", "#dff1fa"], dureza: 0.85 },
  ladrillo: { lado: 300, alto: 175, dentro: ["#e2653f", "#c44a2b"], gotas: ["#c9583a", "#a94328"], dureza: 1 },
  huevo: { lado: 250, alto: 175, dentro: ["#fff3cf", "#ffc21f", "#ffb000"], gotas: ["#ffc933", "#fff6dc", "#ffb71a"], dureza: 0.9 },
  bolos: { lado: 255, alto: 190, dentro: ["#2a3a8f", "#15205c"], gotas: ["#5fa0ff", "#1c2c86"], dureza: 1 },
  coche: { lado: 400, alto: 165, dentro: ["#3a3f4a", "#c9ced6", "#1f232b"], gotas: ["#bfe6ff", "#e8f6ff", "#2a2a2a"], dureza: 0.2 },
  hormigon: { lado: 280, alto: 215, dentro: ["#a9a9a6", "#8b8c8c"], gotas: ["#c9c9c5", "#9c9c99"], dureza: 1 },
  meteorito: { lado: 330, alto: 235, dentro: ["#8b8f9b"], gotas: ["#ffd76a"], dureza: 1 },
};

const img = (o: Objeto) => staticFile(`mordida/obj-${o}.png`);

// grietas: rayos quebrados desde los dos puntos de mordida, recortados con la silueta del objeto
const Grietas: React.FC<{ o: Objeto; avance: number }> = ({ o, avance }) => {
  if (avance <= 0) return null;
  const trazos: string[] = [];
  for (let i = 0; i < 9; i++) {
    const abajo = i % 2 === 1;
    let x = 50 + (random(`${o}gx${i}`) - 0.5) * 18;
    let y = abajo ? 84 : 16;
    let ang = (abajo ? -90 : 90) + (random(`${o}ga${i}`) - 0.5) * 130;
    let d = `M${x} ${y}`;
    const n = 6;
    for (let j = 0; j < n * avance; j++) {
      ang += (random(`${o}g${i}-${j}`) - 0.5) * 75;
      const paso = 6 + random(`${o}p${i}-${j}`) * 7;
      x += Math.cos((ang * Math.PI) / 180) * paso;
      y += Math.sin((ang * Math.PI) / 180) * paso;
      d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    trazos.push(d);
  }
  const mask = `url(${img(o)})`;
  return (
    <div style={{ position: "absolute", inset: 0, maskImage: mask, WebkitMaskImage: mask, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}>
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        {trazos.map((d, i) => (
          <g key={i} fill="none" strokeLinejoin="round" strokeLinecap="round">
            <path d={d} stroke="rgba(255,255,255,0.5)" strokeWidth={0.9} transform="translate(0.7 0.7)" />
            <path d={d} stroke="#1a0f0a" strokeWidth={1.3 - (i % 3) * 0.25} />
          </g>
        ))}
      </svg>
    </div>
  );
};

// p: 0–1 cuánto aprieta (deforma y agrieta)
export const Pieza: React.FC<{ o: Objeto; p: number; x?: number; y?: number; giro?: number }> = ({ o, p, x = 0, y = 0, giro = 0 }) => {
  const f = FICHA[o];
  const meteo = o === "meteorito";
  const aplasta = meteo ? 0 : p * 0.24 * (1.25 - f.dureza);
  return (
    <div
      style={{
        position: "absolute",
        left: P.x - f.lado / 2 + x,
        top: P.y - f.lado / 2 + y,
        width: f.lado,
        height: f.lado,
        transform: `rotate(${giro}deg) scale(${1 + aplasta * 0.55}, ${1 - aplasta})`,
        filter: "drop-shadow(8px 14px 8px rgba(20,25,40,0.3))",
      }}
    >
      <Img src={img(o)} style={{ width: "100%", height: "100%" }} />
      {!meteo && <Grietas o={o} avance={interpolate(p, [0.5, 1], [0, 1], c)} />}
    </div>
  );
};

// ---------- rotura: trozos (Voronoi) del propio dibujo + interior + salpicadura ----------
type Pt = [number, number];
const celdas = (o: string, n: number): { centro: Pt; pol: Pt[] }[] => {
  const pts: Pt[] = Array.from({ length: n }, (_, i) => {
    const a = i * 2.4 + random(`${o}va${i}`);
    const r = 40 * Math.sqrt((i + 0.4) / n);
    return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r * 0.85];
  });
  return pts.map((p, i) => {
    let pol: Pt[] = [[2, 2], [98, 2], [98, 98], [2, 98]];
    pts.forEach((q, j) => {
      if (i === j) return;
      const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const nx = q[0] - p[0];
      const ny = q[1] - p[1];
      const lado = (a: Pt) => (a[0] - m[0]) * nx + (a[1] - m[1]) * ny;
      const sal: Pt[] = [];
      pol.forEach((a, k) => {
        const b = pol[(k + 1) % pol.length];
        const da = lado(a);
        const db = lado(b);
        if (da <= 0) sal.push(a);
        if (da * db < 0) {
          const t = da / (da - db);
          sal.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
      });
      pol = sal;
    });
    return { centro: p, pol };
  });
};

// posición de un proyectil con gravedad y un rebote en el suelo
const vuelo = (t: number, x0: number, y0: number, vx: number, vy: number, suelo: number) => {
  const g = 1.75;
  const caida = (-vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, suelo - y0))) / g;
  if (t <= caida) return { x: x0 + vx * t, y: y0 + vy * t + (g * t * t) / 2, quieto: 0 };
  const s = t - caida;
  const v2 = -(vy + g * caida) * 0.28;
  const y = suelo + v2 * s + (g * s * s) / 2;
  const fin = (-2 * v2) / g;
  return { x: x0 + vx * caida + vx * 0.35 * Math.min(s, fin), y: Math.min(suelo, s < fin ? y : suelo), quieto: Math.min(s, fin) };
};

export const Rotura: React.FC<{ o: Objeto; t: number; id: string }> = ({ o, t, id }) => {
  if (t < 0 || t > 62) return null;
  const f = FICHA[o];
  const alfa = interpolate(t, [44, 60], [1, 0], c);
  const src = img(o);
  const trozos = celdas(o, 13).map(({ centro, pol }, i) => {
    const dx = centro[0] - 50;
    const dy = centro[1] - 50;
    const vx = dx * 0.42 + 3.5 + random(`${id}vx${i}`) * 7;
    const vy = dy * 0.34 - 8 - random(`${id}vy${i}`) * 9;
    const suelo = 1610 + random(`${id}s${i}`) * 130;
    const v = vuelo(t, P.x + (dx / 100) * f.lado, P.y + (dy / 100) * f.lado, vx, vy, suelo);
    const giro = (random(`${id}g${i}`) - 0.5) * 38 * Math.min(t, 34);
    return (
      <div key={`t${i}`} style={{ position: "absolute", left: v.x - f.lado / 2, top: v.y - f.lado / 2, width: f.lado, height: f.lado, opacity: alfa, transformOrigin: `${centro[0]}% ${centro[1]}%`, transform: `translate(${-(dx / 100) * f.lado}px, ${-(dy / 100) * f.lado}px) rotate(${giro}deg)` }}>
        <Img src={src} style={{ width: "100%", height: "100%", clipPath: `polygon(${pol.map((q) => `${q[0].toFixed(1)}% ${q[1].toFixed(1)}%`).join(",")})` }} />
      </div>
    );
  });
  const interior = Array.from({ length: 11 }, (_, i) => {
    const a = random(`${id}ia${i}`) * Math.PI * 2;
    const vel = 4 + random(`${id}iv${i}`) * 13;
    const v = vuelo(t, P.x + Math.cos(a) * 20, P.y + Math.sin(a) * 20, Math.cos(a) * vel + 4, Math.sin(a) * vel - 9, 1615 + random(`${id}is${i}`) * 125);
    const r = 11 + random(`${id}ir${i}`) * 19;
    const pol = Array.from({ length: 6 }, (__, k) => {
      const b = (k / 6) * Math.PI * 2;
      const rr = r * (0.65 + random(`${id}ip${i}-${k}`) * 0.55);
      return `${(v.x + Math.cos(b + t * 0.12 * (i % 2 ? 1 : -1)) * rr).toFixed(1)},${(v.y + Math.sin(b + t * 0.12 * (i % 2 ? 1 : -1)) * rr).toFixed(1)}`;
    });
    return <polygon key={`i${i}`} points={pol.join(" ")} fill={f.dentro[i % f.dentro.length]} stroke="#22130f" strokeWidth={3} strokeLinejoin="round" />;
  });
  const gotas = Array.from({ length: 34 }, (_, i) => {
    const a = random(`${id}ga${i}`) * Math.PI * 2;
    const vel = 8 + random(`${id}gv${i}`) * 24;
    const v = vuelo(t, P.x, P.y, Math.cos(a) * vel + 4, Math.sin(a) * vel - 7, 1605 + random(`${id}gs${i}`) * 150);
    const r = (3 + random(`${id}gr${i}`) * 8) * (v.quieto ? 0.9 : 1);
    return <ellipse key={`g${i}`} cx={v.x} cy={v.y} rx={v.quieto ? r * 1.5 : r} ry={v.quieto ? r * 0.55 : r} fill={f.gotas[i % f.gotas.length]} />;
  });
  // onda de choque del instante de la rotura
  const onda = interpolate(t, [0, 9], [40, 300], c);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: alfa }}>
        {t < 9 && <circle cx={P.x} cy={P.y} r={onda} fill="none" stroke="#fff" strokeWidth={interpolate(t, [0, 9], [34, 0], c)} opacity={0.85} />}
        {gotas}
      </svg>
      {trozos}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: alfa }}>{interior}</svg>
    </>
  );
};

// chispas al morder el meteorito: una ráfaga cada 12 fotogramas (a la vez que el «clin» de scripts/audio_mordida.py)
export const Chispas: React.FC<{ t: number }> = ({ t }) => {
  const golpe = Math.floor(t / 12);
  const s = t - golpe * 12;
  const puntos = [[P.x + 14, P.y - 92], [P.x - 34, P.y + 92]];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {puntos.map(([px, py], lado) => (
        <g key={lado}>
          {s < 4 && <circle cx={px} cy={py} r={34 - s * 7} fill="#fff" stroke="#ffc21a" strokeWidth={9} opacity={0.95} />}
          {Array.from({ length: 15 }, (_, i) => {
            const id = `ch${golpe}-${lado}-${i}`;
            const a = (lado ? 1 : -1) * (0.05 + random(id) * 2.3);
            const v = 13 + random(id + "v") * 19;
            const x = px + Math.cos(a) * v * s;
            const y = py + Math.sin(a) * v * s + 0.9 * s * s;
            const vy = Math.sin(a) * v + 1.8 * s;
            return <line key={i} x1={x} y1={y} x2={x - Math.cos(a) * v * 1.7} y2={y - vy * 1.7} stroke={["#ff6a00", "#ffb300", "#ff8f1f"][i % 3]} strokeWidth={9 * (1 - s / 12.5)} strokeLinecap="round" />;
          })}
        </g>
      ))}
    </svg>
  );
};

// ---------- laboratorio ----------
export const Laboratorio: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <radialGradient id="pared" cx="0.45" cy="0.4" r="0.85">
        <stop offset="0" stopColor="#e9edf3" />
        <stop offset="1" stopColor="#b4bfce" />
      </radialGradient>
      <linearGradient id="suelo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5e6b86" />
        <stop offset="1" stopColor="#36405a" />
      </linearGradient>
      <pattern id="franja" width="72" height="44" patternUnits="userSpaceOnUse">
        <rect width="72" height="44" fill={MARINO} />
        <path d="M0 44 L30 0 H66 L36 44 Z" fill={NARANJA} />
      </pattern>
    </defs>
    <rect width={1080} height={1540} fill="url(#pared)" />
    {[150, 455, 760, 1065].map((y) => <path key={y} d={`M0 ${y} H1080`} stroke="#8e9bb0" strokeWidth={3} opacity={0.55} />)}
    {[150, 455, 760, 1065].map((y) => <path key={`b${y}`} d={`M0 ${y + 3} H1080`} stroke="#fff" strokeWidth={2} opacity={0.6} />)}
    {[90, 450, 810].map((x) => <path key={x} d={`M${x} 0 V1530`} stroke="#8e9bb0" strokeWidth={3} opacity={0.4} />)}
    {[150, 455, 760, 1065].flatMap((y) => [90, 450, 810].flatMap((x) => [[-26, -26], [26, -26], [-26, 26], [26, 26]].map(([a, b]) => <circle key={`${x}${y}${a}${b}`} cx={x + a} cy={y + b} r={6} fill="#8a96aa" stroke="#fff" strokeWidth={1.5} />)))}
    <rect y={1540} width={1080} height={380} fill="url(#suelo)" />
    <path d="M330 1572 H760 L960 1920 H120 Z" fill="#fff" opacity={0.07} />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={545} cy={1690} rx={170 - i * 55} ry={44 - i * 14} fill="none" stroke={i === 1 ? "#fff" : NARANJA} strokeWidth={7} opacity={0.65} />)}
    <rect y={1530} width={1080} height={44} fill="url(#franja)" />
    <path d="M0 1530 H1080 M0 1574 H1080" stroke={MARINO} strokeWidth={5} />
  </svg>
);

// ---------- tubo del récord ----------
const TX = 845;
const Y_ARRIBA = 520;
const Y_ABAJO = 1400;
const Y_NIVEL = (i: number) => 1290 - i * 112; // el último objeto queda fuera, encima del tubo

const alturaLiquido = (r: number, limites: number[]) => {
  if (r <= 0) return Y_ABAJO - 20;
  if (r <= limites[0]) return interpolate(r, [0, limites[0]], [Y_ABAJO - 20, Y_NIVEL(0)]);
  for (let i = 1; i < limites.length; i++) {
    if (r <= limites[i]) return interpolate(r, [limites[i - 1], limites[i]], [Y_NIVEL(i - 1), i === limites.length - 1 ? Y_ARRIBA : Y_NIVEL(i)]);
  }
  return Y_ARRIBA;
};

export const Tubo: React.FC<{ frame: number; record: number; rotos: number; activo: Objeto; orden: Objeto[]; limites: number[]; formato: (n: number) => string; pulso: number }> = ({ frame, record, rotos, activo, orden, limites, formato, pulso }) => {
  const y = alturaLiquido(record, limites);
  const ola = (d: number) => Array.from({ length: 13 }, (_, i) => `${TX - 48 + i * 8},${(y + Math.sin(i * 0.8 + frame * 0.22 + d) * 5).toFixed(1)}`).join(" L");
  const ultimo = orden[orden.length - 1];
  const lateral = Math.min(y, 1330);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="tubo"><rect x={TX - 48} y={Y_ARRIBA - 40} width={96} height={Y_ABAJO - Y_ARRIBA + 40} rx={48} /></clipPath>
          <linearGradient id="liq" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#d9540a" /><stop offset="0.45" stopColor="#ffa233" /><stop offset="1" stopColor="#e2640f" />
          </linearGradient>
        </defs>
        <rect x={TX - 48} y={Y_ARRIBA - 40} width={96} height={Y_ABAJO - Y_ARRIBA + 40} rx={48} fill="#f6f9fc" />
        <g clipPath="url(#tubo)">
          <path d={`M${ola(0)} L${TX + 48},1420 L${TX - 48},1420 Z`} fill="url(#liq)" />
          <path d={`M${ola(0)}`} fill="none" stroke="#ffe0a6" strokeWidth={6} />
          {Array.from({ length: 16 }, (_, i) => {
            const v = 1.2 + random(`bv${i}`) * 2.4;
            const recorrido = Y_ABAJO - y + 40;
            if (recorrido < 60) return null;
            const by = Y_ABAJO + 20 - ((frame * v + random(`bo${i}`) * 900) % recorrido);
            const r = 5 + random(`br${i}`) * 13;
            return <circle key={i} cx={TX - 34 + random(`bx${i}`) * 68 + Math.sin(frame * 0.06 + i) * 5} cy={by} r={r} fill="#ffd98a" opacity={0.55} />;
          })}
          <rect x={TX - 36} y={Y_ARRIBA - 20} width={13} height={Y_ABAJO - Y_ARRIBA} rx={7} fill="#fff" opacity={0.5} />
        </g>
        <rect x={TX - 48} y={Y_ARRIBA - 40} width={96} height={Y_ABAJO - Y_ARRIBA + 40} rx={48} fill="none" stroke={MARINO} strokeWidth={8} />
        {orden.slice(0, -1).map((o, i) => {
          const hecho = i < rotos;
          const cy = Y_NIVEL(i);
          return (
            <g key={o}>
              <path d={`M${TX - 48} ${cy} H${TX + 48}`} stroke={MARINO} strokeWidth={5} />
              {hecho ? (
                <>
                  <circle cx={TX} cy={cy} r={24} fill={MARINO} />
                  <path d={`M${TX - 11} ${cy + 1} l8 9 l15 -19`} fill="none" stroke={NARANJA} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                </>
              ) : (
                <circle cx={TX} cy={cy} r={o === activo ? 38 + pulso * 3 : 0} fill="#fff" stroke={NARANJA} strokeWidth={6} />
              )}
            </g>
          );
        })}
        <path d={`M${TX + 52} ${lateral} l20 -14 v28 Z`} fill={MARINO} />
      </svg>
      {orden.slice(0, -1).map((o, i) =>
        i < rotos ? null : <Img key={o} src={img(o)} style={{ position: "absolute", width: o === activo ? 66 : 56, left: TX - (o === activo ? 33 : 28), top: Y_NIVEL(i) - (o === activo ? 33 : 28) }} />,
      )}
      <Img src={img(ultimo)} style={{ position: "absolute", width: 132, left: TX - 66, top: 354, transform: `scale(${activo === ultimo ? 1.08 + pulso * 0.05 : 1})` }} />
      <div style={{ position: "absolute", left: TX - 150, width: 300, top: 278, textAlign: "center", fontFamily: FUENTE, color: MARINO, lineHeight: 1.12 }}>
        <div style={{ fontSize: 25, opacity: 0.7, letterSpacing: 1 }}>SIMULACIÓN</div>
        <div style={{ fontSize: 40 }}>{formato(limites[limites.length - 1])} N</div>
      </div>
      <div style={{ position: "absolute", left: TX + 70, top: lateral - 48, width: 150, height: 96, borderRadius: 14, background: MARINO, color: "#fff", fontFamily: FUENTE, padding: "8px 0 0 14px", boxSizing: "border-box", lineHeight: 1.15 }}>
        <div style={{ fontSize: 24, color: NARANJA }}>RÉCORD</div>
        <div style={{ fontSize: record >= 100000 ? 32 : 38, lineHeight: "44px", whiteSpace: "nowrap" }}>{formato(record)} N</div>
      </div>
    </>
  );
};
