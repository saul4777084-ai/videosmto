// «Mordiscos espaciales», versión con muelas: fila de muelas arriba, radiografía abajo, las dos hileras a la vista,
// frasco de dientes, brazo mecánico que mete los objetos y mandíbula gigante entre personajes.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { AgujeroNegro, Animo, boca, conColmillos, DePerfil, esGigante, Personaje, Pose } from "./Personajes";
import { Sol } from "./Personajes2";
import { Inodoro } from "./Personajes3";
import { Gag, TEMAS } from "./Temas";
import { MEDIDAS, Objeto, TINTA } from "./Objetos";
import { COLORES, estrella, FUENTE, Grietas, Mordido, tramo, useFuente } from "./Reel";
import { Cosa, COSAS, EP1, EP2, EP3, EP4, EP5, EP6, Episodio, NOMBRES, PERDIDOS, Prueba, Quien } from "./tiempo";

// El personaje se dibuja mirando a la derecha y aquí se refleja: queda a la derecha de la pantalla, mirando a la izquierda.
const E = 0.93;
const MX = 1082;
const TY = 368;
const KO = 1.02;
const HONDO = 150; // lo que entra el objeto en la boca
const HOYO = { x: 660, y: 880 };
const MESA = 1424;
const X = (x: number) => MX - x * E;
const Y = (y: number) => TY + y * E;

const contacto = (q: Quien, o: Cosa) => {
  const pico = conColmillos(q);
  const d = boca(q) - 360 - 80;
  const medio = MEDIDAS[o].h * KO * (MEDIDAS[o].alto ?? { cohete: 0.33, satelite: 0.36, ovni: 0.27, telescopio: 0.45, hueso: 0.44, diamante: 0.34, tronco: 0.45, ladrillo: 0.47, candado: 0.48, caja: 0.45, yunque: 0.44 }[o as string] ?? 0.4) + (pico ? 72 : 70) - (pico ? 56 : 64);
  return 2 * Math.asin(Math.min(0.6, medio / d));
};

type Estado = { p: Prueba; i: number; f: number; s: number; u: number; pose: Pose; ox: number; dolor: number; mordido: boolean; px: number; nuevo: boolean };
const estado = (ep: Episodio, frame: number): Estado => {
  const { pruebas: PRUEBAS, inicios: INICIOS } = ep;
  let i = PRUEBAS.length - 1;
  while (i > 0 && frame < INICIOS[i]) i--;
  const p = PRUEBAS[i];
  const f = Math.min(frame - INICIOS[i], p.entra + p.aprieta + p.fin - 1);
  const nuevo = i === 0 || PRUEBAS[i - 1].quien !== p.quien;
  const hoyo = esGigante(p.quien);
  const con = hoyo ? 0 : contacto(p.quien, p.objeto);
  const des = p.entra + p.aprieta;
  const s = f - des;
  const u = tramo(f, p.entra, des);
  // el brazo entra desde la izquierda y se retira
  const llega = Easing.out(Easing.cubic)(tramo(f, nuevo && i ? 8 : 0, p.entra));
  const sale = Easing.in(Easing.cubic)(tramo(s, p.fin - 9, p.fin));
  const lejos = 860 * (1 - llega + sale);
  const empuja = s < 0 ? (u > 0 ? Math.sin(f * 2.3) * 4 * u : 0) : p.ok ? 46 * (1 - Math.exp(-s / 3)) : 40 * (1 - Math.exp(-s / 6));
  const ox = lejos + empuja;
  const reposo = 0.3 + 0.04 * Math.sin(frame * 0.2);
  let abre = reposo;
  let animo: Animo = "normal";
  let dolor = 0;
  if (f < p.entra) {
    const a = Easing.inOut(Easing.quad)(tramo(f, Math.max(1, p.entra - 15), p.entra - 3));
    abre = f > p.entra - 3 ? interpolate(f, [p.entra - 3, p.entra], [con + 0.2, con]) : interpolate(a, [0, 1], [reposo, con + 0.2]);
    animo = a > 0.2 ? "goloso" : "normal";
  } else if (s < 0) {
    dolor = p.ok ? u * 0.42 : Math.pow(u, 0.7);
    abre = con * (1 - 0.05 * u) + Math.sin(f * 2.9) * 0.02 * dolor;
    animo = "esfuerzo";
  } else if (p.ok) {
    abre = s < 2 ? con * 0.4 * (1 - s / 2) : s < p.fin - 6 ? 0.15 * Math.abs(Math.sin(Math.max(0, s - 7) * 0.42)) : interpolate(s, [p.fin - 6, p.fin], [0.06, reposo], { extrapolateRight: "clamp" });
    dolor = 0.42 * Math.exp(-s / 6);
    animo = s < 3 ? "esfuerzo" : "feliz";
  } else {
    abre = interpolate(s, [0, 3, 22, 36], [con, 1.25, 1.12, 0.7], { extrapolateRight: "clamp" }) + Math.sin(s * 2.4) * 0.07 * Math.exp(-s / 12);
    dolor = 1;
    animo = "dolor";
  }
  const px = s >= 0 && !p.ok ? -58 * Math.exp(-s / 8) : 0;
  return { p, i, f, s, u, ox, dolor, px, nuevo, mordido: s >= 0 && p.ok, pose: { abre, animo, dolor, rotos: s >= 0 && !p.ok, grietas: p.ok ? 0 : s < 0 ? u : 1, f: frame, muelas: true, sinDientes: p.quien === "abuela" && !p.ok && s >= 0 } };
};

// pulso cardiaco: fase acumulada para que el ritmo cambie sin saltos
const pulso = (ep: Episodio) => {
  const dolor = Array.from({ length: ep.inicioFinal }, (_, f) => estado(ep, f).dolor);
  let suma = 0;
  return { dolor, fase: dolor.map((d) => (suma += 0.026 + d * 0.085)) };
};
const PULSOS: Record<number, ReturnType<typeof pulso>> = { 1: pulso(EP1), 2: pulso(EP2), 3: pulso(EP3), 4: pulso(EP4), 5: pulso(EP5), 6: pulso(EP6) };
const latido = (FASE: number[], t: number, d: number) => {
  const k = Math.floor(t);
  const a = k < 0 ? 5 + 0.027 * k : FASE[Math.min(k, FASE.length - 1)];
  const c = (a + (t - k) * 0.03) % 1;
  const pico = (m: number, w: number) => Math.exp(-(((c - m) / w) ** 2));
  return (0.18 * pico(0.3, 0.035) - 0.22 * pico(0.4, 0.014) + pico(0.44, 0.016) - 0.36 * pico(0.485, 0.016) + 0.22 * pico(0.64, 0.05)) * (0.7 + 0.5 * d) + (random(`ec${Math.floor(t * 2)}`) - 0.5) * 0.4 * Math.max(0, d - 0.45);
};

// ---------- muelas ----------
const MUELA = "M-40 -30 Q-44 -58 -20 -56 Q0 -44 20 -56 Q44 -58 40 -30 Q42 -8 30 40 Q22 62 12 34 Q0 6 -12 34 Q-22 62 -30 40 Q-42 -8 -40 -30 Z";
const Muela: React.FC<{ color?: string; borde?: number; rota?: boolean; raiz?: boolean }> = ({ color = "#fff", borde = 11, rota, raiz }) => (
  <g>
    <path d={MUELA} fill={color} stroke={TINTA} strokeWidth={borde} strokeLinejoin="round" />
    {raiz && <path d="M-35 14 Q-32 30 -29 39 Q-22 58 -13 33 Q0 6 13 33 Q22 58 29 39 Q32 30 35 14 Q0 0 -35 14 Z" fill="#ff4d6d" />}
    {rota ? <path d="M-6 -50 L8 -26 L-12 -6 L10 14" fill="none" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" /> : <path d="M-24 -36 Q-27 -18 -21 0" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.8} />}
  </g>
);

const Fondo: React.FC<{ q: Quien; frame: number }> = ({ q, frame }) => {
  const [c1, c2] = COLORES[q];
  const n = Object.keys(COLORES).indexOf(q);
  return (
    <g>
      <defs>
        <radialGradient id="fondoM" cx="0.42" cy="0.47" r="0.62"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#fondoM)" />
      <g transform={`translate(${-((frame * 0.8) % 135)} 0)`} stroke="#fff" opacity={0.13} strokeWidth={5}>
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 135} 0 V${MESA}`} />)}
        {Array.from({ length: 11 }, (_, i) => <path key={`h${i}`} d={`M0 ${i * 135 + 40} H1300`} />)}
      </g>
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} transform={`translate(${random(`x${n}${i}`) * 1080} ${random(`y${n}${i}`) * 1360}) scale(${0.5 + random(`z${i}`) * 0.6 + 0.2 * Math.sin(frame * 0.12 + i)})`} d="M0 -22 Q3 -3 22 0 Q3 3 0 22 Q-3 3 -22 0 Q-3 -3 0 -22 Z" fill="#fff" opacity={0.55} />
      ))}
    </g>
  );
};

// fondo del episodio 3: rayos de circo y confeti (nada de estrellas)
const FondoRayos: React.FC<{ q: Quien; frame: number }> = ({ q, frame }) => {
  const [c1, c2] = COLORES[q];
  return (
    <g>
      <defs><radialGradient id="fondoR" cx="0.5" cy="0.47" r="0.68"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></radialGradient></defs>
      <rect width={1080} height={1920} fill="url(#fondoR)" />
      <g transform={`translate(540 900) rotate(${frame * 0.25})`}>{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 0 L-190 -1500 H190 Z" fill="#fff" opacity={0.12} />)}</g>
      {Array.from({ length: 18 }, (_, i) => {
        const y = (random(`cy${i}`) * 1500 + frame * (1.2 + random(`cv${i}`) * 1.6)) % 1500;
        return <g key={i} transform={`translate(${random(`cx${i}`) * 1080 + Math.sin(frame * 0.05 + i) * 18} ${y - 40}) rotate(${frame * 2 + i * 50})`} opacity={0.6}>{i % 3 ? <rect x={-15} y={-6} width={30} height={12} rx={6} fill={i % 2 ? "#fff" : c2} /> : <circle r={10} fill="none" stroke="#fff" strokeWidth={6} />}</g>;
      })}
    </g>
  );
};

// brazo mecánico: barra + pinza de tres dedos (en coordenadas del objeto, hacia +x)
const Brazo: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`} stroke={TINTA} strokeWidth={11} strokeLinejoin="round" strokeLinecap="round">
    <rect x={-60} y={-22} width={1500} height={44} fill="#9aa8c7" /><path d="M-50 -9 H1400" stroke="#dfe6f7" strokeWidth={9} />
    <path d="M190 -58 H1400 V58 H190 Q160 58 160 30 V-30 Q160 -58 190 -58 Z" fill="#ff8a1f" />
    <path d="M176 24 H1400 V50 H194 Q178 48 176 24 Z" fill="#d9640a" stroke="none" />
    {[250, 370, 490, 610, 730].map((k) => <path key={k} d={`M${k} -58 l-34 116 h46 l34 -116 Z`} fill="#fff" strokeWidth={8} />)}
    <rect x={92} y={-74} width={76} height={148} rx={22} fill="#5b6a92" /><circle cx={130} cy={0} r={17} fill="#ffd23f" strokeWidth={8} />
  </g>
);

const Frasco: React.FC<{ n: number; salto: number }> = ({ n, salto }) => (
  <g transform="translate(152 1422)">
    <path d="M-90 -200 Q-90 -218 -72 -220 H72 Q90 -218 90 -200 V-20 Q90 0 66 0 H-66 Q-90 0 -90 -20 Z" fill="#fff" opacity={0.28} />
    <clipPath id="frascoM"><path d="M-86 -216 H86 V-20 Q86 -4 66 -4 H-66 Q-86 -4 -86 -20 Z" /></clipPath>
    <g clipPath="url(#frascoM)">
      {n > 0 && <path d={`M-100 ${-10 - n * 2.4} Q-40 ${-20 - n * 2.4} 0 ${-10 - n * 2.4} T100 ${-10 - n * 2.4} V20 H-100 Z`} fill="#ff4d6d" opacity={0.55} />}
      {Array.from({ length: n }, (_, k) => {
        const fila = Math.floor(k / 4);
        return <g key={k} transform={`translate(${-58 + (k % 4) * 39 + (fila % 2) * 12} ${-26 - fila * 40}) rotate(${random(`fr${k}`) * 300}) scale(0.46)`}><Muela raiz borde={13} /></g>;
      })}
    </g>
    <path d="M-90 -200 Q-90 -218 -72 -220 H72 Q90 -218 90 -200 V-20 Q90 0 66 0 H-66 Q-90 0 -90 -20 Z" fill="none" stroke={TINTA} strokeWidth={10} />
    <path d="M-66 -180 V-70" stroke="#fff" strokeWidth={11} strokeLinecap="round" opacity={0.9} />
    <rect x={-80} y={-250} width={160} height={36} rx={12} fill="#dfe6f7" stroke={TINTA} strokeWidth={10} />
    <text x={112} y={-62} fontFamily={FUENTE} fontWeight={900} fontSize={62 * salto} fill="#fff" stroke={TINTA} strokeWidth={15} paintOrder="stroke" strokeLinejoin="round">×{n}</text>
  </g>
);

// ---------- radiografía con muelas de arriba y de abajo ----------
const RAD = { x: 44, y: 1458, w: 890, h: 296 };
const RAIZ = "M-32 -44 Q-36 -58 -20 -58 Q0 -48 20 -58 Q36 -58 32 -44 Q36 -20 28 46 H11 Q8 8 0 4 Q-8 8 -11 46 H-28 Q-36 -20 -32 -44 Z";
const Radiografia: React.FC<{ ep: Episodio; e: Estado; frame: number }> = ({ ep, e, frame }) => {
  const { dolor: DOLOR, fase: FASE } = PULSOS[ep.numero];
  const hoyo = esGigante(e.p.quien);
  const mal = e.dolor > 0.55 && !hoyo;
  const parp = mal && Math.floor(frame / 4) % 2 === 0;
  const c = mal ? "#ff5a6c" : "#4dffc3";
  const N = 11;
  const paso = (RAD.w - 60) / N;
  const roto = e.pose.rotos;
  const pts = Array.from({ length: 170 }, (_, k) => {
    const x = 26 + (k * (RAD.w - 52)) / 169;
    const t = frame - (169 - k) * 0.62;
    return `${x.toFixed(1)} ${(50 - 40 * latido(FASE, t, DOLOR[Math.max(0, Math.min(DOLOR.length - 1, Math.floor(t)))])).toFixed(1)}`;
  });
  const barrido = ((frame * 9) % (RAD.w + 200)) - 100;
  return (
    <g transform={`translate(${RAD.x} ${RAD.y})`}>
      <rect x={-14} y={-14} width={RAD.w + 28} height={RAD.h + 28} rx={44} fill={mal ? "#ff5a6c" : "#7b5cff"} stroke={TINTA} strokeWidth={11} />
      <clipPath id="radM"><rect width={RAD.w} height={RAD.h} rx={30} /></clipPath>
      <g clipPath="url(#radM)">
        <rect width={RAD.w} height={RAD.h} fill={parp ? "#5c1022" : mal ? "#2c0c1c" : "#06201f"} />
        <path d="M0 0 H220 L90 296 H-60 Z" fill="#fff" opacity={0.05} />
        <rect x={barrido} width={70} height={RAD.h} fill={c} opacity={0.07} />
        <polyline points={pts.join(" ")} fill="none" stroke={c} strokeWidth={6} strokeLinejoin="round" />
        {hoyo ? (
          <g transform={`translate(${RAD.w / 2} 190)`}>
            {[0, 1, 2, 3].map((k) => <ellipse key={k} rx={(70 + k * 92 + frame * 2.2) % 400} ry={((70 + k * 92 + frame * 2.2) % 400) * 0.24} fill="none" stroke={c} strokeWidth={5} opacity={0.35} />)}
            <text textAnchor="middle" y={24} fontFamily={FUENTE} fontWeight={900} fontSize={66} fill={c}>{frame % 20 < 14 ? ({ sol: "¡¡5.500 °C!!", inodoro: "¿¿TIENE MUELAS??" }[e.p.quien as string] ?? TEMAS[ep.numero]?.pantalla ?? "¿¿QUÉ ES??") : ""}</text>
          </g>
        ) : (
          [1, -1].map((s) =>
            Array.from({ length: N }, (_, k) => {
              const daño = s > 0 ? k >= 2 && k <= 3 : k === 3;
              const rota = roto && daño;
              const x = 30 + paso * (k + 0.5);
              const ap = 9 * Math.min(1, e.pose.abre);
              const y = s > 0 ? 140 - ap : 236 + ap;
              return (
                <g key={`${s}${k}`} transform={`translate(${x} ${y}) scale(1.04 ${-0.82 * s})`}>
                  <path d={RAIZ} fill={rota ? "#ff3d54" : c} fillOpacity={rota ? 0.75 : 0.2} stroke={rota ? "#ff8f9b" : c} strokeWidth={5} strokeLinejoin="round" />
                  <path d="M-10 -24 Q0 -32 10 -24 L17 34 M-10 -24 L-17 34" fill="none" stroke={rota ? "#fff" : c} strokeWidth={4} opacity={0.75} strokeLinecap="round" />
                  {daño && e.pose.grietas > 0.2 && <path d="M4 -52 L-9 -30 L9 -14 L-6 6" fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" strokeDasharray={`${90 * tramo(e.pose.grietas, 0.2, 0.9)} 200`} />}
                  {rota && <path d="M-40 -64 H40 V-34 L22 -20 L8 -36 L-10 -16 L-24 -34 L-40 -22 Z" fill={parp ? "#5c1022" : "#2c0c1c"} />}
                </g>
              );
            }),
          )
        )}
      </g>
      <rect width={RAD.w} height={RAD.h} rx={30} fill="none" stroke={TINTA} strokeWidth={9} />
    </g>
  );
};

// ---------- mandíbula gigante que cierra y abre la pantalla ----------
const Mandibula: React.FC<{ c: number; punta: boolean }> = ({ c, punta }) => {
  if (c <= 0) return null;
  const n = punta ? 6 : 5;
  const w = 1140 / n;
  const h = punta ? 215 : 190;
  return (
    <>
      {[1, -1].map((s) => (
        <g key={s} transform={`translate(${s > 0 || !punta ? -30 : -30 - w / 2} ${960 + (s > 0 ? -1 : 1) * (1 - c) * 1190}) scale(1 ${s})`}>
          <g transform={`translate(0 ${punta ? 92 : 0})`}>
            {Array.from({ length: n + 1 }, (_, k) => (
              <g key={k} transform={`translate(${k * w} ${-h})`}>
                {punta ? <path d={`M6 -30 Q${w * 0.2} ${h * 0.6} ${w / 2} ${h} Q${w * 0.8} ${h * 0.6} ${w - 6} -30 Z`} fill="#fffdf2" stroke={TINTA} strokeWidth={14} strokeLinejoin="round" /> : (
                  <>
                    <path d={`M4 -30 V${h - 46} q4 48 ${w * 0.27} 46 q${w * 0.21} -34 ${w * 0.42} 0 q${w * 0.24} 2 ${w * 0.27} -46 V-30 Z`} fill="#fffdf2" stroke={TINTA} strokeWidth={14} strokeLinejoin="round" />
                    <path d={`M${w * 0.24} 24 V${h - 74}`} stroke="#fff" strokeWidth={20} strokeLinecap="round" /><path d={`M${w * 0.84} 24 V${h - 60}`} stroke="#e3d8c8" strokeWidth={17} strokeLinecap="round" /><path d={`M${w / 2} ${h - 34} v-40`} stroke={TINTA} strokeWidth={10} strokeLinecap="round" />
                  </>
                )}
              </g>
            ))}
            <path d={`M-40 -1500 V${-h + 24} ${Array.from({ length: n + 1 }, (_, k) => `L${k * w} ${-h + 34} Q${(k + 0.5) * w} ${-h - 40} ${(k + 1) * w} ${-h + 34}`).join(" ")} V-1500 Z`} fill="#e8456c" stroke={TINTA} strokeWidth={14} strokeLinejoin="round" />
            <path d={`M-40 -1500 H1400 V${-h - 210} H-40 Z`} fill="#a81f4b" opacity={0.6} />
            {Array.from({ length: n }, (_, k) => <path key={k} d={`M${(k + 0.28) * w} ${-h - 60} q${w * 0.2} -30 ${w * 0.4} -4`} stroke="#ff8fa9" strokeWidth={16} fill="none" strokeLinecap="round" />)}
          </g>
        </g>
      ))}
    </>
  );
};

const Titulo: React.FC<{ ep: Episodio; e: Estado; frame: number }> = ({ ep, e, frame }) => {
  const ORDEN = ep.orden;
  const { p, f, s } = e;
  const mal = !p.ok && s >= 0;
  const z = spring({ frame: f + (e.i ? 0 : 20), fps: 30, config: { damping: 11, stiffness: 230 }, durationInFrames: 14 });
  const nombre = COSAS[p.objeto];
  const t = Math.min(130, 960 / (nombre.length * 0.77));
  const act = ORDEN.indexOf(p.objeto);
  return (
    <g fontFamily={FUENTE} fontWeight={900} textAnchor="middle" strokeLinejoin="round" paintOrder="stroke">
      <text x={540} y={190} fontSize={54} fill="#ffe14a" stroke={TINTA} strokeWidth={16}>{NOMBRES[p.quien]} VS</text>
      <g transform={`translate(${540 + (mal ? Math.sin(s * 2.6) * 14 * Math.exp(-s / 8) : 0)} 316) scale(${0.65 + 0.35 * z}) rotate(${-2 + (1 - z) * -8})`}>
        <text y={8} fontSize={t} fill={TINTA} stroke={TINTA} strokeWidth={32}>{nombre}</text>
        <text fontSize={t} fill={mal ? "#ff5a6c" : "#fff"} stroke={TINTA} strokeWidth={22}>{nombre}</text>
      </g>
      {ORDEN.map((o, k) => {
        const hecho = k < act || (k === act && e.mordido);
        const es = k === act;
        const bote = es && s >= 0 ? 1 + 0.5 * Math.exp(-s / 4) : es ? 1.12 + 0.07 * Math.sin(frame * 0.4) : 1;
        return <g key={o} transform={`translate(${540 + (k - 3.5) * 84} 398) scale(${0.62 * bote})`}><Muela color={es && mal ? "#ff3d54" : hecho ? "#fff" : es ? "#ffd23f" : COLORES[p.quien][1]} rota={es && mal} /></g>;
      })}
    </g>
  );
};

const Migas: React.FC<{ s: number; x: number; y: number; o: Cosa; i: number; n: number }> = ({ s, x, y, o, i, n }) => {
  if (s < 0 || s > 30) return null;
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const a = random(`na${i}${k}`) * Math.PI * 2;
        const v = 5 + random(`nv${i}${k}`) * 17;
        const r = 10 + random(`nr${i}${k}`) * 17;
        return <path key={k} transform={`translate(${x + Math.cos(a) * v * s} ${y + (Math.sin(a) * v - 8) * s + 0.85 * s * s}) rotate(${s * (k % 2 ? 17 : -13) + k * 40}) scale(${1 - tramo(s, 22, 30)})`} d={`M${-r} ${-r * 0.5} L${r * 0.3} ${-r} L${r} ${r * 0.2} L${-r * 0.1} ${r} Z`} fill={MEDIDAS[o].migas[k % 3]} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />;
      })}
    </>
  );
};

const Volando: React.FC<{ s: number; x: number; y: number }> = ({ s, x, y }) => {
  if (s < 0) return null;
  return (
    <>
      {Array.from({ length: PERDIDOS }, (_, k) => {
        const t = tramo(s, 0, 25 + k * 5);
        if (t >= 1) return null;
        const q = t;
        const cx = x - [240, 90, 340][k];
        const cy = y - [420, 560, 250][k];
        return <g key={k} transform={`translate(${(1 - q) ** 2 * x + 2 * (1 - q) * q * cx + q * q * 152} ${(1 - q) ** 2 * y + 2 * (1 - q) * q * cy + q * q * 1330}) rotate(${-s * (20 + k * 8)}) scale(${1.05 - 0.55 * t})`}><Muela raiz borde={9} /></g>;
      })}
      {Array.from({ length: 4 }, (_, k) => {
        const t = tramo(s, 1, 24);
        return t < 1 && <path key={`e${k}`} transform={`translate(${x - (k - 0.6) * 95 * Math.sqrt(t)} ${y - 60 - [260, 330, 210, 120][k] * Math.sqrt(t)}) rotate(${s * 11}) scale(${1.5 * (1 - t)})`} d={estrella(34, 15, 5, `st${k}`)} fill="#ffd23f" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />;
      })}
    </>
  );
};

const CAMPEONES: Record<string, (typeof TEMAS)[number]["Campeon"]> = { calabaza: TEMAS[4].Campeon, lavadora: TEMAS[5].Campeon, volcan: TEMAS[6].Campeon };
const Gigantes: React.FC<{ q: Quien; f: number; come: number; feliz: boolean; mira: number }> = ({ q, ...r }) => (q === "sol" ? <Sol {...r} /> : q === "inodoro" ? <Inodoro {...r} /> : q in CAMPEONES ? React.createElement(CAMPEONES[q as string], r) : <AgujeroNegro {...r} muelas />);

// a la abuela se le sale la dentadura postiza, que se va castañeteando
const Dentadura: React.FC<{ s: number; x: number; y: number }> = ({ s, x, y }) => {
  if (s < 0 || s > 46) return null;
  const c = 16 + 15 * Math.abs(Math.sin(s * 0.7));
  return (
    <g transform={`translate(${x - 60 - 9.5 * s} ${y - 40 - 27 * s + 0.86 * s * s}) rotate(${-s * 7})`}>
      {[1, -1].map((k) => (
        <g key={k} transform={`scale(1 ${k}) rotate(${-c * 0.5}) translate(0 ${-c * 0.4})`}>
          <path d="M-104 0 Q-112 -62 0 -66 Q112 -62 104 0 Z" fill="#ff6f8d" stroke={TINTA} strokeWidth={11} strokeLinejoin="round" />
          {[-2, -1, 0, 1, 2].map((i) => <path key={i} d={`M${i * 39 - 18} -30 V-4 q0 14 18 14 q18 0 18 -14 V-30 Q${i * 39} -44 ${i * 39 - 18} -30 Z`} fill="#fff" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" />)}
        </g>
      ))}
    </g>
  );
};

// al vampiro le salen murciélagos mareados
const Murcielagos: React.FC<{ s: number; x: number; y: number }> = ({ s, x, y }) => {
  if (s < 2) return null;
  const ala = Math.sin(s * 1.5);
  return (
    <>
      {[0, 1, 2].map((k) => {
        const v = s - 2 - k * 4;
        return v > 0 && (
          <g key={k} transform={`translate(${x + 40 - v * [13, 19, 9][k] + Math.sin(v * 0.35 + k) * 34} ${y - 60 - v * [15, 9, 21][k]}) scale(${Math.min(1, v / 6) * [1.25, 1, 0.85][k]}) rotate(${Math.sin(v * 0.4) * 14})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
            <path d={`M-16 0 Q-60 ${-50 * ala - 10} -112 ${-44 * ala} Q-98 ${10 - 20 * ala} -84 ${26 - 26 * ala} Q-66 8 -54 26 Q-40 10 -16 22 Z M16 0 Q60 ${-50 * ala - 10} 112 ${-44 * ala} Q98 ${10 - 20 * ala} 84 ${26 - 26 * ala} Q66 8 54 26 Q40 10 16 22 Z`} fill="#5a3f94" />
            <path d="M-26 -18 L-24 -48 L-8 -32 H8 L24 -48 L26 -18 Q30 32 0 34 Q-30 32 -26 -18 Z" fill="#7a59c2" /><circle cx={-10} cy={-6} r={7} fill="#fff" strokeWidth={4} /><circle cx={10} cy={-6} r={7} fill="#fff" strokeWidth={4} /><path d="M-8 12 l4 9 l4 -9 l4 9 l4 -9" fill="#fff" strokeWidth={4} />
          </g>
        );
      })}
    </>
  );
};

const Escena: React.FC<{ ep: Episodio; frame: number }> = ({ ep, frame }) => {
  const PRUEBAS = ep.pruebas;
  const e = estado(ep, frame);
  const { p, i, f, s, u } = e;
  const hoyo = esGigante(p.quien);
  const m = MEDIDAS[p.objeto];
  const bx = hoyo ? HOYO.x - 40 : X(boca(p.quien) - 80);
  const by = hoyo ? HOYO.y + 40 : Y(600);
  const fuerza = hoyo ? 0.04 : p.ok ? 0.09 : 0.2;
  const z = 1 + fuerza * (s < 0 ? Easing.inOut(Easing.quad)(u) : Math.exp(-s / (p.ok ? 5 : 9)));
  const gol = s >= 0 ? (p.ok ? 12 : 34) * Math.exp(-s / 5) : u * (p.ok ? 3 : 8);
  const sx = (random(`mx${frame}`) - 0.5) * 2 * gol;
  const sy = (random(`my${frame}`) - 0.5) * 2 * gol;
  // agujero negro
  const sorbe = hoyo ? Easing.in(Easing.cubic)(s >= 0 ? 1 : u) : 0;
  const giro = -sorbe * Math.PI * 1.5;
  const bocaH = { x: HOYO.x - 40, y: HOYO.y + 62 };
  const px0 = 235 - (e.ox - (s >= 0 ? 46 : 0)) * E;
  const dx = (px0 - bocaH.x) * (1 - sorbe);
  const dy = (by - bocaH.y) * (1 - sorbe);
  const derrotas = PRUEBAS.slice(0, i).filter((q) => !q.ok).length * PERDIDOS;
  const caidos = !p.ok && s >= 0 ? [25, 30, 35].filter((t) => s >= t).length : 0;
  const ultimo = caidos ? s - 20 - caidos * 5 : 99;
  // mandíbula entre personajes
  const sig = PRUEBAS[i + 1];
  const cierra = sig && sig.quien !== p.quien ? Easing.in(Easing.quad)(tramo(s, p.fin - 9, p.fin - 1)) : 0;
  const abreM = e.nuevo && i ? 1 - Easing.inOut(Easing.quad)(tramo(f, 2, 12)) : 0;
  const tapa = Math.max(cierra, abreM);
  const quienM = cierra ? sig.quien : p.quien;
  const tema = TEMAS[ep.numero];
  const mesa = tema ? tema.mesa : ep.numero === 3 ? ["#f0bf82", "#ffe6c2", "#d1935a", "#b97a45"] : ["#cfc4f2", "#f2edff", "#b3a4e6", ""];
  const objeto = (
    <>
      {e.mordido ? <Mordido o={p.objeto} quien={p.quien} cara={false} /> : <><Objeto o={p.objeto} miedo={null} />{(p.ok || s < 0) && <Grietas o={p.objeto} u={p.ok ? u : u * 0.6} />}</>}
    </>
  );
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
      {tema ? <tema.Fondo c1={COLORES[p.quien][0]} c2={COLORES[p.quien][1]} frame={frame} /> : ep.numero === 3 ? <FondoRayos q={p.quien} frame={frame} /> : <Fondo q={p.quien} frame={frame} />}
      <g transform={`translate(${bx + sx} ${by + sy}) scale(${z}) translate(${-bx} ${-by})`}>
        {hoyo ? (
          <>
            <g transform={`translate(${px0 - sorbe * 700} ${by}) scale(${-E} ${E})`}><Brazo x={(m.w / 2) * KO * 0.8} /></g>
            <g transform={`translate(${HOYO.x} ${HOYO.y}) scale(${-1 - (s >= 0 ? 0.16 * Math.exp(-s / 6) * Math.cos(s * 0.8) : 0)} ${1 + (s >= 0 ? 0.16 * Math.exp(-s / 6) * Math.cos(s * 0.8) : 0)})`}>
              <Gigantes q={p.quien} f={frame} come={s >= 0 ? Math.max(0, 1 - s / 4) : Math.max(u, 0.35 * tramo(f, p.entra - 14, p.entra))} feliz={s > 3} mira={1} />
            </g>
            {s < 0 && <g transform={`translate(${bocaH.x + dx * Math.cos(giro) - dy * Math.sin(giro)} ${bocaH.y + dx * Math.sin(giro) + dy * Math.cos(giro)}) rotate(${(giro * 180) / Math.PI}) scale(${-0.8 * KO * (1 - 0.9 * sorbe)} ${0.8 * KO * (1 - 0.9 * sorbe)})`}>{objeto}</g>}
          </>
        ) : (
          <g transform={`translate(${MX - e.px * E} ${TY}) scale(${-E} ${E})`}>
            <Personaje quien={p.quien as DePerfil} pose={e.pose}>
              <g transform={`translate(${boca(p.quien) - HONDO + (m.w / 2) * KO + e.ox - e.px} 600) rotate(${s >= 0 && !p.ok ? Math.sin(s * 0.9) * 6 * Math.exp(-s / 8) : 0})`}>
                <Brazo x={(m.w / 2) * KO * (m.brazo ?? (p.objeto === "yunque" ? 0.45 : 1))} />
                <g transform={`scale(${KO})`}>{objeto}</g>
              </g>
            </Personaje>
          </g>
        )}
        {!hoyo && <Migas s={s} x={bx} y={by} o={p.objeto} i={i} n={p.ok ? 24 : 8} />}
        {!p.ok && s >= 0 && s < 12 && (
          <g transform={`translate(${bx} ${by}) rotate(${s * 3}) scale(${0.5 + 0.9 * Math.sqrt(s / 11)})`} opacity={0.95 * (1 - s / 12)}>
            <path d={estrella(330, 130, 13, `b${i}`)} fill="#ffd23f" stroke={TINTA} strokeWidth={9} /><path d={estrella(200, 80, 13, `b${i}`)} fill="#fff" />
          </g>
        )}
      </g>
      <rect y={MESA} width={1080} height={520} fill={mesa[0]} /><rect y={MESA} width={1080} height={16} fill={mesa[1]} /><rect y={1800} width={1080} height={140} fill={mesa[2]} />{ep.numero >= 3 && <path d="M940 1500 q60 20 160 0 M960 1620 q50 -22 140 0 M950 1730 q60 18 150 -4 M40 1850 q200 -24 420 0 M620 1870 q180 20 420 -8" stroke={mesa[3]} strokeWidth={10} fill="none" strokeLinecap="round" />}<path d={`M0 ${MESA} H1080`} stroke={TINTA} strokeWidth={12} />
      <Frasco n={derrotas + caidos} salto={1 + 0.5 * Math.exp(-ultimo / 3)} />
      <Radiografia ep={ep} e={e} frame={frame} />
      {!p.ok && <Volando s={s} x={bx} y={by} />}
      {!p.ok && p.quien === "abuela" && <Dentadura s={s} x={bx} y={by} />}
      {!p.ok && p.quien === "vampiro" && <Murcielagos s={s} x={bx} y={by} />}
      {!p.ok && <Gag quien={p.quien} s={s} x={bx} y={by} />}
      <Titulo ep={ep} e={e} frame={frame} />
      {!p.ok && s >= 0 && s < 3 && <rect width={1080} height={1920} fill={s < 1 ? "#fff" : "#ff3d54"} opacity={0.6 - s * 0.15} />}
      <Mandibula c={tapa} punta={conColmillos(quienM)} />
    </svg>
  );
};

// ---------- final ----------
const FinalAgujero: React.FC<{ ep: Episodio; f: number; frame: number }> = ({ ep, f, frame }) => {
  const t = Easing.in(Easing.cubic)(tramo(f, 0, 34));
  const cx = HOYO.x - 40;
  const cy = HOYO.y + 62;
  const ap = (a: number, d = 11) => spring({ frame: f - a, fps: 30, config: { damping: d, stiffness: 190 }, durationInFrames: 18 });
  const eructo = f >= 76 && f < 96;
  const s = f - 76;
  const mastica = f > 34 && f < 70 ? 0.3 * Math.abs(Math.sin((f - 34) * 0.42)) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0418" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        {Array.from({ length: 60 }, (_, i) => {
          const a = random(`fa${i}`) * Math.PI * 2 + f * 0.012;
          const d = 1150 - ((random(`fd${i}`) * 1150 + f * 9) % 1150);
          return <circle key={i} cx={540 + Math.cos(a) * d} cy={900 + Math.sin(a) * d} r={3 + (i % 4) * 2} fill={["#fff", "#ff3f9e", "#ffd23f", "#7df0ff"][i % 4]} opacity={0.8} />;
        })}
        {f > 30 && (
          <g transform={`translate(540 ${900 + Math.sin(f * 0.1) * 8}) scale(${1.2 * ap(30) * (eructo ? 1 + 0.06 * Math.sin(s * 1.5) : 1)})`}>
            <AgujeroNegro f={frame} come={eructo ? 0.95 * (1 - s / 20) : mastica} feliz={f < 70} mira={f > 104 ? 0 : 1} muelas />
          </g>
        )}
        {eructo && [0, 1, 2, 3, 4].map((k) => <g key={k} transform={`translate(${600 + s * (24 - Math.abs(k - 2) * 4)} ${965 + s * (k - 2) * 17 + s * s * 0.5}) rotate(${s * (18 + k * 5)}) scale(0.95)`}><Muela raiz borde={9} /></g>)}
        <g fontFamily={FUENTE} fontWeight={900} textAnchor="middle" strokeLinejoin="round" paintOrder="stroke" stroke={TINTA}>
          {f > 40 && <g transform={`translate(540 330) scale(${ap(40)}) rotate(-3)`}><text fontSize={104} fill="#ffd23f" strokeWidth={22}>¡SE LO COMIÓ</text><text y={128} fontSize={146} fill="#fff" strokeWidth={24}>TODO!</text></g>}
          {f > 92 && (
            <g transform={`translate(540 1420) scale(${ap(92)})`}>
              <rect x={-450} y={-110} width={900} height={230} rx={56} fill="#ff3f9e" stroke={TINTA} strokeWidth={14} />
              <text y={-12} fontSize={62} fill="#fff" strokeWidth={14}>¿QUÉ MUERDO AHORA?</text>
              <text y={78} fontSize={66} fill="#ffd23f" strokeWidth={14}>COMENTA 👇</text>
            </g>
          )}
        </g>
      </svg>
      {t < 1 && (
        <AbsoluteFill style={{ transform: `translate(${t * (540 - cx)}px, ${t * (962 - cy)}px) rotate(${-t * 400}deg) scale(${1 - t})`, transformOrigin: `${cx}px ${cy}px`, borderRadius: 540 * Math.min(1, t * 6), overflow: "hidden" }}>
          <Escena ep={ep} frame={frame} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// el Sol se hincha como una gigante roja hasta tapar la pantalla
const FinalSol: React.FC<{ ep: Episodio; f: number; frame: number }> = ({ ep, f, frame }) => {
  const ap = (a: number, d = 11) => spring({ frame: f - a, fps: 30, config: { damping: d, stiffness: 190 }, durationInFrames: 18 });
  const crece = Easing.in(Easing.cubic)(tramo(f, 0, 30));
  const eructo = f >= 76 && f < 98;
  const s = f - 76;
  const mastica = f > 44 && f < 70 ? 0.3 * Math.abs(Math.sin((f - 44) * 0.42)) : 0;
  const calma = Easing.out(Easing.cubic)(tramo(f, 30, 46));
  return (
    <AbsoluteFill style={{ backgroundColor: "#170f52" }}>
      {f < 31 && <Escena ep={ep} frame={frame} />}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        {f < 31 ? (
          <g transform={`translate(${interpolate(crece, [0, 1], [HOYO.x, 540])} ${interpolate(crece, [0, 1], [HOYO.y, 900])}) scale(${-1 - crece * 5} ${1 + crece * 5})`}><Sol f={frame} come={crece} feliz={false} mira={1} /></g>
        ) : (
          <>
            <rect width={1080} height={1920} fill="url(#cielo2)" />
            <defs><radialGradient id="cielo2" cx="0.5" cy="0.47" r="0.6"><stop offset="0" stopColor="#ff8a1f" /><stop offset="0.45" stopColor="#c2304f" /><stop offset="1" stopColor="#170f52" /></radialGradient></defs>
            {Array.from({ length: 46 }, (_, i) => <circle key={i} cx={random(`sa${i}`) * 1080} cy={((random(`sb${i}`) * 1920 - f * (2 + (i % 4))) % 1920 + 1920) % 1920} r={3 + (i % 4) * 2.4} fill={["#ffe06b", "#ffa51f", "#fff"][i % 3]} opacity={0.75} />)}
            <g transform={`translate(540 ${900 + Math.sin(f * 0.1) * 8}) scale(${interpolate(calma, [0, 1], [6, 1.16]) * (eructo ? 1 + 0.06 * Math.sin(s * 1.5) : 1)})`}>
              <Sol f={frame} come={f < 44 ? 1 - calma : eructo ? 0.95 * (1 - s / 22) : mastica} feliz={f >= 44 && f < 70} mira={f > 112 ? 0 : 1} gafas={Easing.out(Easing.bounce)(tramo(f, 104, 122))} />
            </g>
            {eructo && Array.from({ length: 9 }, (_, k) => {
              const t = tramo(s, k * 0.8, 13 + k);
              return t > 0 && t < 1 && <g key={k} transform={`translate(${620 + t * 430} ${975 + (random(`lu${k}`) - 0.5) * 330 * t}) scale(${(0.5 + 1.5 * t) * (1 - t * 0.6)}) rotate(${s * 9 + k * 40})`}><path d={estrella(62, 34, 7, `ll${k}`)} fill={["#ff5a2b", "#ffa51f", "#ffe06b"][k % 3]} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" /></g>;
            })}
            <g fontFamily={FUENTE} fontWeight={900} textAnchor="middle" strokeLinejoin="round" paintOrder="stroke" stroke={TINTA}>
              {f > 46 && <g transform={`translate(540 270) scale(${ap(46)}) rotate(-3)`}><text fontSize={92} fill="#ffd23f" strokeWidth={22}>¡LOS DEJÓ</text><text y={126} fontSize={136} fill="#fff" strokeWidth={24}>TOSTADOS!</text></g>}
              {f > 92 && (
                <g transform={`translate(540 1480) scale(${ap(92)})`}>
                  <rect x={-450} y={-110} width={900} height={230} rx={56} fill="#7b3ff2" stroke={TINTA} strokeWidth={14} />
                  <text y={-12} fontSize={60} fill="#fff" strokeWidth={14}>¿QUIÉN VIENE AHORA?</text>
                  <text y={78} fontSize={66} fill="#ffd23f" strokeWidth={14}>COMENTA 👇</text>
                </g>
              )}
            </g>
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// el inodoro tira de la cadena y la pantalla entera se va por el desagüe
const FinalInodoro: React.FC<{ ep: Episodio; f: number; frame: number }> = ({ ep, f, frame }) => {
  const t = Easing.in(Easing.cubic)(tramo(f, 0, 34));
  const cx = HOYO.x - 40;
  const cy = HOYO.y + 62;
  const ap = (a: number, d = 11) => spring({ frame: f - a, fps: 30, config: { damping: d, stiffness: 190 }, durationInFrames: 18 });
  const eructo = f >= 76 && f < 98;
  const s = f - 76;
  const mastica = f > 34 && f < 70 ? 0.3 * Math.abs(Math.sin((f - 34) * 0.42)) : 0;
  const ola = (y: number, a: number, v: number, c: string) => <path d={`M-40 1960 V${y} ${Array.from({ length: 25 }, (_, k) => `L${k * 48} ${y + Math.sin(k * 0.55 + frame * v) * a}`).join(" ")} V1960 Z`} fill={c} stroke={TINTA} strokeWidth={11} strokeLinejoin="round" />;
  return (
    <AbsoluteFill style={{ backgroundColor: "#2bb3c4" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <defs><radialGradient id="bano" cx="0.5" cy="0.47" r="0.65"><stop offset="0" stopColor="#8ff0e6" /><stop offset="1" stopColor="#1593a8" /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#bano)" />
        <g stroke="#fff" strokeWidth={7} opacity={0.3}>{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${i * 154} 0 V1920`} />)}{Array.from({ length: 13 }, (_, i) => <path key={`h${i}`} d={`M0 ${i * 154} H1080`} />)}</g>
        {ola(1340, 22, 0.13, "#1fa7d8")}
        {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={random(`ba${i}`) * 1080 + Math.sin(f * 0.08 + i) * 16} cy={1920 - ((random(`bb${i}`) * 1920 + f * (4 + (i % 4) * 2)) % 1960)} r={14 + (i % 4) * 9} fill="#fff" fillOpacity={0.3} stroke="#fff" strokeWidth={6} opacity={0.8} />)}
        {f > 30 && (
          <g transform={`translate(${540 - 40} ${880 + Math.sin(f * 0.1) * 8}) scale(${1.02 * ap(30) * (eructo ? 1 + 0.05 * Math.sin(s * 1.5) : 1)})`}>
            <Inodoro f={frame} come={eructo ? 0.95 * (1 - s / 22) : mastica} feliz={f < 70} mira={f > 112 ? 0 : 1} corona={Easing.out(Easing.bounce)(tramo(f, 102, 120))} />
          </g>
        )}
        {ola(1410, 18, -0.17, "#0f7fb8")}
        {eructo && [0, 1, 2, 3, 4].map((k) => <g key={k} transform={`translate(${600 + s * (24 - Math.abs(k - 2) * 4)} ${945 + s * (k - 2) * 17 + s * s * 0.5}) rotate(${s * (18 + k * 5)}) scale(0.95)`}><Muela raiz borde={9} /></g>)}
        <g fontFamily={FUENTE} fontWeight={900} textAnchor="middle" strokeLinejoin="round" paintOrder="stroke" stroke={TINTA}>
          {f > 40 && <g transform={`translate(540 200) scale(${ap(40)}) rotate(-3)`}><text fontSize={92} fill="#ffd23f" strokeWidth={22}>¡SE FUE TODO</text><text y={116} fontSize={106} fill="#fff" strokeWidth={24}>POR EL CAÑO!</text></g>}
          {f > 92 && (
            <g transform={`translate(540 1530) scale(${ap(92)})`}>
              <rect x={-450} y={-110} width={900} height={230} rx={56} fill="#ff4d7e" stroke={TINTA} strokeWidth={14} />
              <text y={-12} fontSize={62} fill="#fff" strokeWidth={14}>¿QUÉ LE TIRO AHORA?</text>
              <text y={78} fontSize={66} fill="#ffd23f" strokeWidth={14}>COMENTA 👇</text>
            </g>
          )}
        </g>
      </svg>
      {t < 1 && (
        <AbsoluteFill style={{ transform: `translate(${t * (540 - cx)}px, ${t * (1000 - cy)}px) rotate(${-t * 540}deg) scale(${1 - t})`, transformOrigin: `${cx}px ${cy}px`, borderRadius: 540 * Math.min(1, t * 6), overflow: "hidden" }}>
          <Escena ep={ep} frame={frame} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// final de los episodios 4 a 6: cambia cómo se traga la pantalla y lo que suelta en el eructo
const FinalTema: React.FC<{ ep: Episodio; f: number; frame: number }> = ({ ep, f, frame }) => {
  const { final: T, Campeon, Fondo: Decorado } = TEMAS[ep.numero];
  const ap = (a: number, d = 11) => spring({ frame: f - a, fps: 30, config: { damping: d, stiffness: 190 }, durationInFrames: 18 });
  const t = Easing.in(Easing.cubic)(tramo(f, 0, T.entra === "gira" ? 34 : 30));
  const calma = Easing.out(Easing.cubic)(tramo(f, 30, 46));
  const eructo = f >= 76 && f < 98;
  const s = f - 76;
  const mastica = f > 44 && f < 70 ? 0.3 * Math.abs(Math.sin((f - 44) * 0.42)) : 0;
  const tam = (x: string) => Math.min(128, 960 / (x.length * 0.74));
  const bocaY = HOYO.y + 62;
  const escala = T.escala * (T.entra === "crece" ? interpolate(calma, [0, 1], [6, 1]) : ap(30)) * (eructo ? 1 + 0.05 * Math.sin(s * 1.5) : 1);
  const lava = T.entra === "lava" ? (f < 30 ? 1980 - 2160 * Easing.inOut(Easing.quad)(tramo(f, 2, 28)) : -180 + 2200 * Easing.inOut(Easing.quad)(tramo(f, 32, 54))) : 3000;
  const nuevo = f > 30 || T.entra === "gira";
  return (
    <AbsoluteFill style={{ backgroundColor: T.c2 }}>
      {!nuevo && <Escena ep={ep} frame={frame} />}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        {nuevo && (
          <>
            <Decorado c1={T.c1} c2={T.c2} frame={frame} />
            <rect y={MESA} width={1080} height={500} fill={TEMAS[ep.numero].mesa[0]} /><path d={`M0 ${MESA} H1080`} stroke={TINTA} strokeWidth={12} />
          </>
        )}
        {T.entra === "crece" && f <= 30 && <g transform={`translate(${interpolate(t, [0, 1], [HOYO.x, 540])} ${interpolate(t, [0, 1], [HOYO.y, 900])}) scale(${-1 - t * 5} ${1 + t * 5})`}><Campeon f={frame} come={t} feliz={false} mira={1} /></g>}
        {f > 30 && (
          <g transform={`translate(${540 - 40 * T.escala} ${900 + Math.sin(f * 0.1) * 8}) scale(${escala})`}>
            <Campeon f={frame} come={T.entra === "crece" && f < 44 ? 1 - calma : eructo ? 0.95 * (1 - s / 22) : mastica} feliz={f >= 44 && f < 70} mira={f > 112 ? 0 : 1} gala={Easing.out(Easing.bounce)(tramo(f, 104, 122))} />
          </g>
        )}
        {f >= 76 && f < 112 && Array.from({ length: 11 }, (_, k) => {
          const v = s - k * 0.7;
          if (v <= 0) return null;
          const a = T.sube ? -Math.PI / 2 + (random(`ta${k}`) - 0.5) * 1.9 : (random(`ta${k}`) - 0.5) * 1.7 - 0.2;
          const r = v * (19 + random(`tr${k}`) * 17);
          return <g key={k} transform={`translate(${(T.sube ? 540 : 610) + Math.cos(a) * r} ${(T.sube ? 640 : 960) + Math.sin(a) * r + (T.sube ? 0.75 * v * v : 0)}) rotate(${v * (k % 2 ? 8 : -6)}) scale(${Math.min(1, 0.35 + v / 9)})`}>{T.suelta(k, s)}</g>;
        })}
        <g fontFamily={FUENTE} fontWeight={900} textAnchor="middle" strokeLinejoin="round" paintOrder="stroke" stroke={TINTA}>
          {f > 46 && <g transform={`translate(540 ${ep.numero === 6 ? 230 : 190}) scale(${ap(46)}) rotate(-3)`}><text fontSize={tam(T.l1) * 0.86} fill={T.color} strokeWidth={22}>{T.l1}</text><text y={118} fontSize={tam(T.l2)} fill="#fff" strokeWidth={24}>{T.l2}</text></g>}
          {f > 92 && (
            <g transform={`translate(540 1550) scale(${ap(92)})`}>
              <rect x={-450} y={-110} width={900} height={230} rx={56} fill={T.boton} stroke={TINTA} strokeWidth={14} />
              <text y={-12} fontSize={58} fill="#fff" strokeWidth={14}>{T.pregunta}</text>
              <text y={78} fontSize={66} fill="#ffd23f" strokeWidth={14}>COMENTA 👇</text>
            </g>
          )}
        </g>
        {lava < 1980 && [0, 1].map((k) => <path key={k} d={`M-40 2000 V${lava + k * 90} ${Array.from({ length: 25 }, (_, i) => `L${i * 48} ${lava + k * 90 + Math.sin(i * 0.6 + frame * 0.3 + k * 2) * 34}`).join(" ")} V2000 Z`} fill={k ? "#ff5a2b" : "#ffb020"} stroke={TINTA} strokeWidth={13} strokeLinejoin="round" />)}
      </svg>
      {T.entra === "gira" && t < 1 && (
        <AbsoluteFill style={{ transform: `translate(${t * (540 - HOYO.x + 40)}px, ${t * (960 - bocaY)}px) rotate(${-t * 720}deg) scale(${1 - t})`, transformOrigin: `${HOYO.x - 40}px ${bocaY}px`, borderRadius: 540 * Math.min(1, t * 6), overflow: "hidden" }}>
          <Escena ep={ep} frame={frame} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const Muelas: React.FC<{ ep: Episodio }> = ({ ep }) => {
  const frame = useCurrentFrame();
  useFuente();
  const f = frame - ep.inicioFinal;
  const Fin = [FinalAgujero, FinalSol, FinalInodoro][ep.numero - 1] ?? FinalTema;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0418" }}>
      <Audio src={staticFile(`bocados/audio${ep.numero}-muelas.wav`)} />
      {f < 0 ? <Escena ep={ep} frame={frame} /> : <Fin ep={ep} f={f} frame={frame} />}
    </AbsoluteFill>
  );
};

export const ReelMuelas: React.FC = () => <Muelas ep={EP1} />;
export const ReelMuelas2: React.FC = () => <Muelas ep={EP2} />;
export const ReelMuelas3: React.FC = () => <Muelas ep={EP3} />;
export const ReelMuelas4: React.FC = () => <Muelas ep={EP4} />;
export const ReelMuelas5: React.FC = () => <Muelas ep={EP5} />;
export const ReelMuelas6: React.FC = () => <Muelas ep={EP6} />;
