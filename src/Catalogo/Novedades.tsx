import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Grano, Lienzo, Vineta } from "../comun/Terror/Efectos";
import { Encapuchado, Lobo, NinaFantasma } from "../comun/Terror/NuevosPersonajes";
import { Mujer } from "../comun/Terror/Mujer";
import { Bosque, CieloNoche, Copos, Nieve } from "../Dyatlov/Vistas";

// Demostraciones de efectos y personajes nuevos (para el catálogo de novedades).

const Acabado: React.FC<{ f: number; v?: number }> = ({ f, v = 0.8 }) => (
  <>
    <Vineta fuerza={v} />
    <Grano f={f} opacidad={0.08} />
  </>
);

// ------------------------------------------------------------------ vela: llama viva que ilumina la pared
const Llama: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => {
  const w = Math.sin(f / 2.3) * 6 + Math.sin(f / 1.1) * 3;
  const h = 1 + Math.sin(f / 3.7) * 0.08 + Math.sin(f / 1.7) * 0.05;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id="llamaG" cx="0.5" cy="0.75" r="0.7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.3" stopColor="#ffe38a" />
          <stop offset="0.7" stopColor="#ff8a1a" />
          <stop offset="1" stopColor="#ff3a00" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="halo">
          <stop offset="0" stopColor="#ffb85a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff8a1a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="0" cy="-40" r={300 * h} fill="url(#halo)" />
      <path d={`M0 ${-150 * h} C${30 + w} ${-90 * h} 34 -30 0 0 C-34 -30 ${-30 + w} ${-90 * h} 0 ${-150 * h} Z`} fill="url(#llamaG)" style={{ filter: "blur(1.5px)" }} />
      <path d={`M0 ${-70 * h} C${10 + w * 0.4} -40 12 -14 0 0 C-12 -14 ${-10 + w * 0.4} -40 0 ${-70 * h} Z`} fill="#6a9cff" opacity="0.5" />
      <line x1="0" y1="0" x2="0" y2="24" stroke="#1a1410" strokeWidth="4" />
    </g>
  );
};
export const DemoVela: React.FC = () => {
  const f = useCurrentFrame();
  const parp = 0.85 + Math.sin(f / 2.3) * 0.08 + Math.sin(f / 1.1) * 0.05;
  return (
    <AbsoluteFill style={{ background: "#050302" }}>
      <Lienzo fondo="#050302">
        <defs>
          <radialGradient id="pared" cx="0.5" cy="0.62" r="0.6">
            <stop offset="0" stopColor="#6a4022" />
            <stop offset="0.5" stopColor="#2a160a" />
            <stop offset="1" stopColor="#050302" />
          </radialGradient>
          <filter id="yeso">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="5" seed="3" result="n" />
            <feDiffuseLighting in="n" surfaceScale="4" lightingColor="#ffbb77" result="l">
              <fePointLight x="540" y="1150" z="160" />
            </feDiffuseLighting>
            <feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" />
          </filter>
        </defs>
        <rect width="1080" height="1920" fill="url(#pared)" opacity={parp} />
        <rect width="1080" height="1920" fill="#fff" filter="url(#yeso)" opacity={0.35 * parp} style={{ mixBlendMode: "multiply" }} />
        {/* mesa y vela */}
        <rect y="1400" width="1080" height="520" fill="#1a0e06" />
        <ellipse cx="540" cy="1400" rx="420" ry="60" fill="#ffb85a" opacity={0.18 * parp} />
        <rect x="490" y="1180" width="100" height="230" rx="10" fill="#efe6d0" />
        <rect x="490" y="1180" width="30" height="230" fill="#fff" opacity="0.3" />
        <path d="M490 1190 C500 1230 512 1240 510 1280 L520 1280 C522 1240 515 1220 520 1186 Z" fill="#f6efdc" />
        <Llama x={540} y={1180} f={f} />
        {/* humo */}
        {Array.from({ length: 6 }, (_, i) => {
          const t = ((f + i * 15) % 90) / 90;
          return <circle key={i} cx={540 + Math.sin(t * 8 + i) * 30 * t} cy={1020 - t * 600} r={10 + t * 50} fill="#9a8a7a" opacity={0.18 * (1 - t)} style={{ filter: "blur(10px)" }} />;
        })}
        {/* sombra de la mujer en la pared, moviéndose con la llama */}
        <g opacity={0.7} transform={`translate(${740 + Math.sin(f / 2.3) * 8} 1180) scale(${1.9 + Math.sin(f / 2.3) * 0.04} 1.9)`} style={{ filter: "brightness(0) blur(5px)" }}>
          <Mujer id="sombra" x={0} y={0} escala={1} giro={0} f={f} />
        </g>
        <rect x="0" y="0" width="1080" height="1180" fill="#000" opacity="0.35" style={{ mixBlendMode: "multiply" }} />
      </Lienzo>
      <Acabado f={f} v={0.9} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ linterna en primera persona en un bosque con niebla
export const DemoLinterna: React.FC = () => {
  const f = useCurrentFrame();
  const bx = 50 + Math.sin(f / 18) * 6 + Math.sin(f / 7) * 1.5; // balanceo al andar
  const by = 52 + Math.abs(Math.sin(f / 9)) * 2;
  return (
    <AbsoluteFill style={{ background: "#020304" }}>
      <AbsoluteFill style={{ transform: `translateY(${Math.abs(Math.sin(f / 9)) * 10}px)` }}>
        <Lienzo fondo="#020304">
          <rect width="1080" height="1920" fill="#0b120e" />
          <defs>
            <linearGradient id="corteza" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#0e0c0a" />
              <stop offset="0.35" stopColor="#4a3e32" />
              <stop offset="0.6" stopColor="#2e261e" />
              <stop offset="1" stopColor="#080706" />
            </linearGradient>
          </defs>
          {/* troncos en tres profundidades (los lejanos más pálidos por la niebla) */}
          {[0, 1, 2].map((capa) =>
            Array.from({ length: 7 - capa * 2 }, (_, i) => {
              const ancho = 40 + capa * 70 + random(`tw${capa}${i}`) * 40;
              const x = ((i + 0.5) / (7 - capa * 2)) * 1080 + (random(`tx${capa}${i}`) - 0.5) * 120;
              return (
                <g key={`${capa}-${i}`} opacity={0.45 + capa * 0.27}>
                  <rect x={x - ancho / 2} y="0" width={ancho} height={1400 + capa * 80} fill="url(#corteza)" />
                  {Array.from({ length: 14 }, (_, k) => (
                    <path key={k} d={`M${x - ancho / 2 + random(`tk${capa}${i}${k}`) * ancho} ${k * 110} l${(random(`tl${capa}${i}${k}`) - 0.5) * 8} 70`} stroke="#000" strokeOpacity="0.5" strokeWidth="3" />
                  ))}
                  {capa < 2 && <path d={`M${x} ${300 + random(`tb${capa}${i}`) * 400} l${(random(`tc${capa}${i}`) > 0.5 ? 1 : -1) * 160} -90`} stroke="#1a1612" strokeWidth={8 + capa * 4} />}
                </g>
              );
            }),
          )}
          <rect y="1380" width="1080" height="540" fill="#1a1d18" />
          {/* niebla en capas que se mueve */}
          {[0, 1, 2].map((k) => (
            <g key={k} opacity={0.35 - k * 0.08}>
              {Array.from({ length: 6 }, (_, i) => (
                <ellipse key={i} cx={((i * 260 + f * (1.2 + k)) % 1600) - 260} cy={1250 + k * 120 + Math.sin(i) * 40} rx={320} ry={70} fill="#9aa8a0" style={{ filter: "blur(30px)" }} />
              ))}
            </g>
          ))}
          {/* ojos en la oscuridad */}
          {[[300, 1160], [820, 1080]].map(([ex, ey], i) => (
            <g key={i} opacity={(Math.floor(f / 50) + i) % 3 === 0 ? 0 : 0.9}>
              <circle cx={ex} cy={ey} r="6" fill="#ffd24a" style={{ filter: "drop-shadow(0 0 6px #ffb800)" }} />
              <circle cx={ex + 26} cy={ey} r="6" fill="#ffd24a" style={{ filter: "drop-shadow(0 0 6px #ffb800)" }} />
            </g>
          ))}
          {/* polvo en el haz */}
          {Array.from({ length: 50 }, (_, i) => (
            <circle key={i} cx={(random(`pl${i}`) * 700 + 190 + Math.sin(f / 20 + i) * 20) % 1080} cy={(random(`pm${i}`) * 900 + 700 - f * 0.5 + 1920) % 1920} r={1.5 + random(`pn${i}`) * 2.5} fill="#fff" opacity={0.3} />
          ))}
        </Lienzo>
      </AbsoluteFill>
      {/* el haz: todo oscuro salvo el círculo de luz */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 34% 20% at ${bx}% ${by}%, rgba(255,250,230,0.22) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0.9) 100%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 30% 17% at ${bx}% ${by}%, rgba(255,240,200,0.18), rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} />
      <Acabado f={f} v={0.7} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ lluvia en el cristal con luces desenfocadas detrás
export const DemoLluviaCristal: React.FC = () => {
  const f = useCurrentFrame();
  const rayo = f % 75 < 4 ? 1 - (f % 75) / 4 : 0;
  return (
    <AbsoluteFill style={{ background: "#05070c" }}>
      {/* fondo: calle de noche desenfocada (bokeh) */}
      <AbsoluteFill style={{ filter: "blur(18px)" }}>
        <Lienzo fondo="#05070c">
          <rect width="1080" height="1920" fill="#0b1220" />
          {Array.from({ length: 26 }, (_, i) => (
            <circle key={i} cx={random(`bk${i}`) * 1080} cy={700 + random(`bl${i}`) * 900} r={30 + random(`bm${i}`) * 50} fill={["#ffb84a", "#ff5a4a", "#7ab8ff", "#ffe6a0"][i % 4]} opacity={0.5} />
          ))}
          <rect x="380" y="1100" width="320" height="600" fill="#1a1a22" />
          <NinaFantasma x={540} y={1700} escala={1.1} f={f} ladea={-8} />
        </Lienzo>
      </AbsoluteFill>
      {/* gotas en el cristal: refractan la luz (borde oscuro arriba, brillo abajo) */}
      <AbsoluteFill>
        <Lienzo fondo="transparent">
          <defs>
            <radialGradient id="gota" cx="0.5" cy="0.7" r="0.6">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="0.5" stopColor="#9fb8d8" stopOpacity="0.15" />
              <stop offset="0.85" stopColor="#000" stopOpacity="0.35" />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </radialGradient>
          </defs>
          {Array.from({ length: 90 }, (_, i) => {
            const r = 6 + random(`gr${i}`) * 20;
            const resbala = random(`gs${i}`) < 0.25;
            const x = random(`gx${i}`) * 1080;
            const y = resbala ? ((random(`gy${i}`) * 1920 + f * (3 + r * 0.4)) % 2000) - 40 : random(`gy${i}`) * 1920;
            return (
              <g key={i}>
                {resbala && <path d={`M${x} ${y - 140} L${x} ${y}`} stroke="#c9d8ee" strokeOpacity="0.12" strokeWidth={r * 0.6} />}
                <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill="url(#gota)" />
              </g>
            );
          })}
        </Lienzo>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#dfe8ff", opacity: rayo * 0.5, mixBlendMode: "screen" }} />
      <Acabado f={f} v={0.75} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ cinta VHS: pasillo con fallos de imagen
const Pasillo: React.FC<{ f: number }> = ({ f }) => (
  <Lienzo fondo="#0a0a0a">
    <rect width="1080" height="1920" fill="#2a2620" />
    <polygon points="0,0 1080,0 700,700 380,700" fill="#3a352c" />
    <polygon points="0,1920 1080,1920 700,1180 380,1180" fill="#4a4034" />
    <polygon points="0,0 380,700 380,1180 0,1920" fill="#5a5040" />
    <polygon points="1080,0 700,700 700,1180 1080,1920" fill="#4a4236" />
    <rect x="380" y="700" width="320" height="480" fill="#0a0806" />
    {[[0.25, 1], [0.55, 1]].map(([t], i) => (
      <polygon key={i} points={`${380 * t},${700 * t + 200} ${380 * t + 120 * (1 - t)},${700 * t + 260 * (1 - t) + 200} ${380 * t + 120 * (1 - t)},${1180 + (1920 - 1180) * (1 - t) - 200} ${380 * t},${1920 - (1920 - 1180) * t - 100}`} fill="#3a2a1a" />
    ))}
    <NinaFantasma x={540} y={1170} escala={0.55 + Math.min(0.3, f / 300)} f={f} ojos={1} />
  </Lienzo>
);
export const DemoVHS: React.FC = () => {
  const f = useCurrentFrame();
  const salto = f % 40 < 3;
  const desv = salto ? 18 : 4;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: "saturate(0.6) contrast(1.15) brightness(0.9)" }}>
        <Pasillo f={f} />
      </AbsoluteFill>
      {/* separación de color (rojo y cian desplazados) */}
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.35, transform: `translateX(${desv}px)`, filter: "sepia(1) saturate(6) hue-rotate(-50deg)" }}>
        <Pasillo f={f} />
      </AbsoluteFill>
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.3, transform: `translateX(${-desv}px)`, filter: "sepia(1) saturate(6) hue-rotate(150deg)" }}>
        <Pasillo f={f} />
      </AbsoluteFill>
      {/* líneas de barrido y banda de tracking */}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: `${(f * 13) % 110 - 5}%`, height: 70, background: "linear-gradient(rgba(255,255,255,0), rgba(255,255,255,0.25), rgba(255,255,255,0))", filter: "blur(3px)" }} />
      {salto && <div style={{ position: "absolute", left: 0, right: 0, top: `${random(`v${f}`) * 80}%`, height: 140, background: "rgba(255,255,255,0.12)", transform: `translateX(${(random(`w${f}`) - 0.5) * 120}px)` }} />}
      <div style={{ position: "absolute", left: 60, top: 300, fontFamily: "'DejaVu Sans Mono', monospace", fontSize: 46, color: "#f2f2f2", textShadow: "3px 0 #ff2a5a, -3px 0 #2affff" }}>▶ PLAY</div>
      <div style={{ position: "absolute", left: 60, bottom: 300, fontFamily: "'DejaVu Sans Mono', monospace", fontSize: 40, color: "#f2f2f2", textShadow: "3px 0 #ff2a5a, -3px 0 #2affff" }}>
        03:12 AM
        <br />
        NOV. 14 1998
      </div>
      <Grano f={f} opacidad={0.16} />
      <Vineta fuerza={0.75} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ reflejo en un lago con ondas
export const DemoLago: React.FC = () => {
  const f = useCurrentFrame();
  const escena = (
    <g>
      <CieloNoche f={f} aurora={0.4} id="lago" />
      <Bosque y={1000} n={14} escala={0.4} semilla="lago" />
      <rect y="990" width="1080" height="30" fill="#0a0f18" />
      <Encapuchado x={560} y={1000} escala={0.95} f={f} />
    </g>
  );
  return (
    <AbsoluteFill style={{ background: "#02040c" }}>
      <Lienzo fondo="#02040c">
        <defs>
          <filter id="ondas" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency={`0.004 ${0.06 + Math.sin(f / 20) * 0.006}`} numOctaves="2" seed={4} result="t" />
            <feDisplacementMap in="SourceGraphic" in2="t" scale={28 + Math.sin(f / 9) * 6} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <linearGradient id="agua" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#02040c" stopOpacity="0.25" />
            <stop offset="1" stopColor="#02040c" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        {escena}
        {/* reflejo: la misma escena volteada y ondulada */}
        <g filter="url(#ondas)">
          <g transform="translate(0 2020) scale(1 -1)">{escena}</g>
        </g>
        <rect y="1020" width="1080" height="900" fill="url(#agua)" />
        {Array.from({ length: 18 }, (_, i) => (
          <ellipse key={i} cx={random(`ow${i}`) * 1080} cy={1040 + random(`oz${i}`) * 860} rx={60 + random(`ox${i}`) * 140} ry="2.5" fill="#cfd8ff" opacity={0.12 + 0.1 * Math.sin(f / 6 + i)} />
        ))}
        <Copos f={f} n={30} viento={0.4} fuerza={0.3} />
      </Lienzo>
      <Acabado f={f} v={0.75} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ el lobo andando en la nieve
export const DemoLobo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#02040c" }}>
      <Lienzo fondo="#02040c">
        <CieloNoche f={f} aurora={0.6} id="lobo" />
        <Bosque y={1180} n={12} escala={0.45} semilla="lobo" />
        <Nieve y={1200} semilla={30} />
        <Lobo x={480} y={1560} escala={1.05} paso={f / 26} f={f} gruñe={0.4 + 0.4 * Math.sin(f / 10)} />
        <Copos f={f} n={90} viento={1} fuerza={0.7} />
      </Lienzo>
      <Acabado f={f} v={0.75} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ los tres personajes nuevos
export const DemoNuevosPersonajes: React.FC = () => {
  const f = useCurrentFrame() + 20;
  return (
    <AbsoluteFill style={{ background: "#0c0f16" }}>
      <Lienzo fondo="#0c0f16">
        <rect width="1080" height="1920" fill="#10141c" />
        <text x="540" y="110" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="54" fill="#ffd27a">
          PERSONAJES NUEVOS
        </text>
        <Encapuchado x={300} y={900} escala={1.05} f={f} />
        <NinaFantasma x={820} y={900} escala={1.15} f={f} ladea={-10} ojos={1} />
        <Lobo x={540} y={1720} escala={1.05} paso={0.15} f={f} gruñe={1} />
        {[
          [300, 960, "Encapuchado"],
          [820, 960, "Niña fantasma"],
          [540, 1800, "Lobo (anda en 4 patas)"],
        ].map(([x, y, t]) => (
          <text key={t as string} x={x as number} y={y as number} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="34" fill="#e9eef5">
            {t}
          </text>
        ))}
      </Lienzo>
    </AbsoluteFill>
  );
};
