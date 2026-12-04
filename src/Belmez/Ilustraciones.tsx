import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Grano, Iris, Lienzo, Mov, Polvo, Relampago, Vineta, lerp } from "../comun/Terror/Efectos";
import { Vista, iso } from "../comun/Iso";
import { ManoRealista } from "../comun/Terror/ManoRealista";
import { Dibujo } from "../comun/tipos";
import { FLASHES, GOLPES_PICO, SELLO } from "./efectos";
import { dur, en, Ilustracion } from "./escenas";
import { CASA_MARIA, Casa, CasaCorte, Cielo, Hijo, Maria, Monton, PersonaEnIso, Pueblo, Subsuelo } from "./Vistas";

// ------------------------------------------------------------------ acabados de cámara
const Acabado: React.FC<{ f: number; vineta?: number }> = ({ f, vineta = 0.75 }) => (
  <>
    <Vineta fuerza={vineta} />
    <Grano f={f} opacidad={0.07} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 160px rgba(0,0,0,0.5), inset 6px 0 30px rgba(255,0,40,0.05), inset -6px 0 30px rgba(0,180,255,0.05)", pointerEvents: "none" }} />
  </>
);
// tono de película de los 70 (cálido, algo lavado)
const Pelicula70: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(rgba(255,170,90,0.10), rgba(60,40,90,0.12))", mixBlendMode: "soft-light", opacity: o, pointerEvents: "none" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 45% 40%, rgba(0,0,0,0) 30%, rgba(5,6,16,0.55) 100%)", mixBlendMode: "multiply", pointerEvents: "none" }} />
  </>
);

// vista isométrica de la casa en corte (centrada)
const VCASA = (u: number, cx = 540, cy = 1000): Vista => {
  const [dx, dy] = [(4 - 3) * Math.cos(Math.PI / 6) * u, 7 * 0.5 * u - u];
  return { u, ox: cx - dx, oy: cy - dy };
};

// ------------------------------------------------------------------ cemento realista con una cara (primer plano)
// relieve con iluminación difusa + grano fino; la cara son manchas que la humedad "dibuja"
const Cemento: React.FC<{ semilla?: number; fresco?: boolean }> = ({ semilla = 3, fresco = false }) => (
  <g>
    <defs>
      <filter id={`cem${semilla}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="5" seed={semilla} result="n" />
        <feDiffuseLighting in="n" surfaceScale={fresco ? 1.5 : 3.5} lightingColor={fresco ? "#a9a499" : "#b4ad9f"} result="l">
          <feDistantLight azimuth="235" elevation="48" />
        </feDiffuseLighting>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={semilla + 5} result="g" />
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.55 0" result="g2" />
        <feBlend in="l" in2="g2" mode="multiply" />
      </filter>
    </defs>
    <rect width="1080" height="1920" filter={`url(#cem${semilla})`} />
    {!fresco &&
      Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          d={`M${random(`gx${semilla}${i}`) * 1080} ${random(`gy${semilla}${i}`) * 1920} l${60 + random(`gl${i}`) * 140} ${-40 + random(`gm${i}`) * 80} l${30 + random(`gn${i}`) * 80} ${random(`go${i}`) * 60}`}
          stroke="#3a352d"
          strokeOpacity="0.45"
          strokeWidth="2.5"
          fill="none"
        />
      ))}
  </g>
);

// la cara: manchas difusas con algo de relieve (sombra + brillo desplazados)
const CaraRealista: React.FC<{ o: number; cx?: number; cy?: number; s?: number; id: string; ojos?: number }> = ({ o, cx = 540, cy = 960, s = 1, id, ojos = 0 }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`} opacity={o}>
    <defs>
      <filter id={`cr${id}`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="9" />
      </filter>
      <filter id={`cr2${id}`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="22" />
      </filter>
    </defs>
    <g style={{ mixBlendMode: "multiply" }}>
      {/* contorno de la cabeza, apenas una sombra */}
      <ellipse cx="0" cy="0" rx="230" ry="300" fill="#5a4a3a" opacity="0.32" filter={`url(#cr2${id})`} />
      <g filter={`url(#cr${id})`} fill="#2e221a">
        {/* cuencas, nariz y boca abierta */}
        <ellipse cx="-88" cy="-60" rx="62" ry="44" opacity="0.92" />
        <ellipse cx="88" cy="-54" rx="58" ry="42" opacity="0.92" />
        <path d="M-10 -20 C-24 40 -40 70 -26 86 C-8 96 12 96 26 84 C34 70 18 40 6 -20 Z" opacity="0.55" />
        <ellipse cx="0" cy="150" rx="72" ry="40" opacity="0.9" />
        <path d="M-150 40 C-130 120 -90 190 -40 220 M150 40 C130 120 90 190 40 220" stroke="#2e221a" strokeWidth="26" fill="none" opacity="0.45" />
        <path d="M-150 -120 C-110 -150 -50 -150 -20 -128 M150 -116 C110 -146 50 -146 20 -124" stroke="#2e221a" strokeWidth="18" fill="none" opacity="0.6" />
      </g>
    </g>
    {/* brillo húmedo en el borde de las manchas (relieve) */}
    <g filter={`url(#cr${id})`} fill="#fff" opacity="0.12">
      <ellipse cx="-96" cy="-82" rx="40" ry="14" />
      <ellipse cx="80" cy="-76" rx="38" ry="13" />
      <ellipse cx="-8" cy="128" rx="44" ry="10" />
    </g>
    {ojos > 0 &&
      [-88, 88].map((x) => (
        <circle key={x} cx={x} cy={-58} r="7" fill="#f3efe6" opacity={ojos * 0.75} style={{ filter: "blur(2px)" }} />
      ))}
  </g>
);

const CaraPrimerPlano: React.FC<{ f: number; d: number; o: number; fresco?: boolean; semilla?: number; de?: [number, number, number]; a?: [number, number, number]; ojos?: number; humedad?: number; extra?: React.ReactNode }> = ({
  f,
  d,
  o,
  fresco = false,
  semilla = 3,
  de = [0, 0, 1.05],
  a = [0, 0, 1.2],
  ojos = 0,
  humedad = 0,
  extra,
}) => (
  <AbsoluteFill style={{ background: "#7c776d" }}>
    <Mov f={f} rango={[0, d]} de={de} a={a} temblor={2}>
      <Lienzo fondo="#7c776d">
        <Cemento semilla={semilla} fresco={fresco} />
        {humedad > 0 && <ellipse cx="540" cy="960" rx="420" ry="520" fill="#3a3a33" opacity={humedad * 0.25} style={{ filter: "blur(40px)" }} />}
        <CaraRealista o={o} id={`p${semilla}`} ojos={ojos} />
        {extra}
      </Lienzo>
    </Mov>
    {/* luz rasante de una bombilla desde arriba a la izquierda */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 30% 25%, rgba(255,226,170,0.22), rgba(0,0,0,0) 60%)", mixBlendMode: "screen" }} />
    <Acabado f={f} vineta={0.85} />
  </AbsoluteFill>
);

// ------------------------------------------------------------------ planos
// el pueblo al atardecer: la cámara baja desde el cielo y se acerca a la casa de María
const PuebloPlano: Dibujo = ({ f }) => {
  const D = dur("pueblo");
  const v: Vista = { u: 19, ox: 540, oy: 860 };
  const [mx, my] = iso(v, CASA_MARIA.x + 2.5, CASA_MARIA.y + 2, 1.5);
  const z = lerp(f, [0, D], [1.0, 3.4]);
  return (
    <AbsoluteFill style={{ background: "#2a2350" }}>
      <AbsoluteFill style={{ transform: `translate(${(540 - mx) * (z - 1) * lerp(f, [0, D], [0, 1])}px, ${lerp(f, [0, D], [-220, (960 - my) * 3.4 - 120])}px) scale(${z})`, transformOrigin: "50% 50%" }}>
        <Lienzo fondo="#2a2350">
          <Cielo />
          <Pueblo v={v} f={f} luz={0.7} resalta={lerp(f, [D * 0.55, D * 0.8], [0, 1])} />
          {/* golondrinas */}
          {Array.from({ length: 6 }, (_, i) => {
            const x = (random(`go${i}`) * 1080 + f * (3 + i)) % 1200 - 60;
            const y = 300 + random(`gy${i}`) * 300 + Math.sin(f / 6 + i) * 20;
            return <path key={i} d={`M${x} ${y} q8 -8 16 0 q8 -8 16 0`} stroke="#1a1420" strokeWidth="3" fill="none" />;
          })}
        </Lienzo>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(rgba(255,140,80,0.12), rgba(40,20,80,0.2))", mixBlendMode: "soft-light" }} />
      <Acabado f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// la casa abierta en corte, con María en la cocina
const CasaPlano: Dibujo = ({ f }) => {
  const D = dur("casa");
  const v = VCASA(128, 540, 1020);
  return (
    <AbsoluteFill style={{ background: "#14110e" }}>
      <Mov f={f} rango={[0, D]} de={[0, 40, 1.0]} a={[-40, 0, 1.12]} temblor={1}>
        <Lienzo fondo="#14110e">
          <rect width="1080" height="1920" fill="#1a1612" />
          <CasaCorte v={v} f={f}>
            <Maria v={v} x={2.6} y={2.6} f={f} />
          </CasaCorte>
          <Polvo f={f} n={30} color="#ffe6a8" />
        </Lienzo>
      </Mov>
      <Pelicula70 />
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// la cocina más cerca: una mancha aparece en el cemento y María se agacha a mirarla
const CocinaPlano: Dibujo = ({ f }) => {
  const D = dur("cocina");
  const t = en("cocina", "mancha.");
  const v = VCASA(170, 700, 900);
  return (
    <AbsoluteFill style={{ background: "#14110e" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[-60, -40, 1.18]} temblor={1}>
        <Lienzo fondo="#14110e">
          <rect width="1080" height="1920" fill="#1a1612" />
          <CasaCorte v={v} f={f} mancha={lerp(f, [t - 30, t + 10], [0, 1])}>
            <Maria v={v} x={3.3} y={3.7} accion={f > t - 10 ? "mirar" : "quieta"} f={f} susto={lerp(f, [t - 6, t + 6], [0, 1])} />
          </CasaCorte>
        </Lienzo>
      </Mov>
      <Pelicula70 />
      <Acabado f={f} vineta={0.8} />
    </AbsoluteFill>
  );
};

const CaraPlanoEscena: Dibujo = ({ f }) => {
  const D = dur("cara");
  const t = en("cara", "cara.");
  const acerca = lerp(f, [0, D * 0.7], [0, 1]);
  const retira = lerp(f, [t, t + 8], [0, 1]);
  return (
    <CaraPrimerPlano
      f={f}
      d={D}
      o={lerp(f, [0, t + 6], [0.25, 1])}
      de={[0, 0, 1.15]}
      a={[0, 20, f > t ? 1.3 : 1.22]}
      extra={<ManoRealista id="mMaria" x={interpolate(acerca - retira * 0.4, [0, 1], [1120, 800])} y={interpolate(acerca - retira * 0.4, [0, 1], [1900, 1330])} escala={1.25} giro={-38} pose="relajada" manga="#2e2e36" temblor={1.6} f={f} />}
    />
  );
};

// primer plano: las manos agarran el pico y lo clavan en la cara del cemento; cada golpe va con la grabación
const angPico = (f: number) => {
  let ang = -40;
  for (const g of GOLPES_PICO) {
    if (f >= g - 14 && f < g) ang = lerp(f, [g - 14, g], [-40, 0], (k) => k * k);
    else if (f >= g && f < g + 4) ang = 0;
    else if (f >= g + 4 && f < g + 16) ang = lerp(f, [g + 4, g + 16], [0, -40]);
  }
  return ang;
};
const PicoPlano: Dibujo = ({ f }) => {
  const D = dur("pico");
  const impactos = GOLPES_PICO.filter((g) => f >= g).length;
  const temblor = GOLPES_PICO.some((g) => f >= g && f < g + 5) ? 16 : 2;
  const ang = angPico(f);
  const C0: [number, number] = [540, 1000];
  return (
    <AbsoluteFill style={{ background: "#7c776d" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.05]} a={[0, 0, 1.15]} temblor={temblor}>
        <Lienzo fondo="#7c776d">
          <Cemento semilla={3} />
          <CaraRealista o={Math.max(0.15, 1 - impactos * 0.3)} id="pico" />
          {/* grietas que salen del punto de impacto */}
          {Array.from({ length: impactos * 6 }, (_, i) => {
            const a2 = random(`ga${i}`) * Math.PI * 2;
            const l = 120 + random(`gl${i}`) * 300;
            const mx = C0[0] + Math.cos(a2) * l * 0.5 + (random(`gm${i}`) - 0.5) * 60;
            const my = C0[1] + Math.sin(a2) * l * 0.5 + (random(`gn${i}`) - 0.5) * 60;
            return <path key={i} d={`M${C0[0]} ${C0[1]} L${mx} ${my} L${C0[0] + Math.cos(a2) * l} ${C0[1] + Math.sin(a2) * l}`} stroke="#211d18" strokeWidth={6 - (i % 3) * 1.5} fill="none" strokeLinejoin="round" />;
          })}
          {impactos > 0 && <ellipse cx={C0[0]} cy={C0[1]} rx={40 + impactos * 28} ry={30 + impactos * 20} fill="#2a241e" opacity="0.85" />}
          {Array.from({ length: impactos * 10 }, (_, i) => (
            <polygon key={`c${i}`} points={`0,0 ${18 + random(`ca${i}`) * 30},${4} ${12},${20 + random(`cb${i}`) * 20}`} fill="#9a9488" stroke="#5a554c" strokeWidth="2" transform={`translate(${C0[0] + (random(`cx${i}`) - 0.5) * 520} ${C0[1] + (random(`cy${i}`) - 0.5) * 380}) rotate(${random(`cr${i}`) * 360})`} />
          ))}
          {/* el pico gira desde arriba; las manos del hijo agarran el mango */}
          <g transform={`rotate(${ang} ${C0[0]} -420)`}>
            <rect x={C0[0] - 16} y={-420} width="32" height={C0[1] + 300} rx="12" fill="#6b4a2c" />
            <rect x={C0[0] - 16} y={-420} width="10" height={C0[1] + 300} fill="#8a6440" />
            <path d={`M${C0[0] - 260} ${C0[1] - 40} C${C0[0] - 120} ${C0[1] - 90} ${C0[0] + 120} ${C0[1] - 90} ${C0[0] + 260} ${C0[1] - 40} L${C0[0] + 250} ${C0[1] - 10} C${C0[0] + 120} ${C0[1] - 50} ${C0[0] - 120} ${C0[1] - 50} ${C0[0] - 250} ${C0[1] - 10} Z`} fill="#6f757e" />
            <path d={`M${C0[0] - 20} ${C0[1] - 80} L${C0[0] + 20} ${C0[1] - 80} L${C0[0]} ${C0[1] + 10} Z`} fill="#8a9098" />
            <ManoRealista id="mPico1" x={C0[0] + 120} y={260} escala={1.1} giro={-95} pose="agarrar" manga="#6a5a3a" f={f} />
            <ManoRealista id="mPico2" x={C0[0] - 120} y={430} escala={1.1} giro={95} espejo pose="agarrar" manga="#6a5a3a" f={f} />
          </g>
          {/* polvo en cada golpe */}
          {GOLPES_PICO.map((g, i) =>
            f >= g && f < g + 24 ? (
              <g key={i}>
                {Array.from({ length: 18 }, (_, k) => {
                  const t2 = (f - g) / 24;
                  return <circle key={k} cx={C0[0] + (random(`p${i}${k}`) - 0.5) * 600 * t2} cy={C0[1] - 260 * t2 * random(`q${i}${k}`) + 140 * t2 * t2} r={5 + random(`r${i}${k}`) * 9} fill="#d2cabb" opacity={0.75 * (1 - t2)} />;
                })}
                <ellipse cx={C0[0]} cy={C0[1]} rx={320 * ((f - g) / 24)} ry={200 * ((f - g) / 24)} fill="#ddd6c6" opacity={0.3 * (1 - (f - g) / 24)} style={{ filter: "blur(18px)" }} />
              </g>
            ) : null,
          )}
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 30% 25%, rgba(255,226,170,0.2), rgba(0,0,0,0) 60%)", mixBlendMode: "screen" }} />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// primer plano: la llana extiende el cemento fresco y la cara desaparece debajo
const CementoPlano: Dibujo = ({ f }) => {
  const D = dur("cemento");
  const X = lerp(f, [2, D * 0.92], [-80, 1180], (k) => k);
  const sube = Math.sin(f / 5) * 160;
  return (
    <AbsoluteFill style={{ background: "#7c776d" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.12]} a={[0, 0, 1.2]} temblor={2}>
        <Lienzo fondo="#7c776d">
          <defs>
            <linearGradient id="fresco" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#77736a" />
              <stop offset="0.5" stopColor="#8a867c" />
              <stop offset="1" stopColor="#6c685f" />
            </linearGradient>
          </defs>
          <Cemento semilla={7} />
          <CaraRealista o={1} id="cemC" />
          {/* capa fresca con el borde irregular */}
          <path d={`M-20 -20 L${X} -20 ${Array.from({ length: 21 }, (_, i) => `L${X + Math.sin(i * 1.7 + f / 6) * 26} ${i * 97}`).join(" ")} L-20 1960 Z`} fill="url(#fresco)" />
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={`M-20 ${i * 140 + 40} C${X * 0.3} ${i * 140 + 10} ${X * 0.7} ${i * 140 + 70} ${X - 30} ${i * 140 + 40}`} stroke="#fff" strokeOpacity="0.07" strokeWidth="14" fill="none" />
          ))}
          <path d={`M${X} 0 ${Array.from({ length: 21 }, (_, i) => `L${X + Math.sin(i * 1.7 + f / 6) * 26} ${i * 97}`).join(" ")}`} stroke="#4f4b44" strokeWidth="8" fill="none" opacity="0.6" />
          {/* la llana con la mano */}
          <g transform={`translate(${X + 40} ${960 + sube}) rotate(-8)`}>
            <path d="M-60 -220 L60 -220 L70 220 L-70 220 Z" fill="#a2a8b0" style={{ filter: "drop-shadow(10px 18px 14px rgba(0,0,0,0.5))" }} />
            <path d="M-60 -220 L-40 -220 L-50 220 L-70 220 Z" fill="#fff" opacity="0.25" />
            <rect x="60" y="-30" width="160" height="40" rx="18" fill="#6b4a2c" />
            <ManoRealista id="mLlana" x={330} y={40} escala={1.05} giro={-100} pose="agarrar" manga="#6a5a3a" f={f} />
          </g>
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 30% 25%, rgba(255,226,170,0.2), rgba(0,0,0,0) 60%)", mixBlendMode: "screen" }} />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

const VuelvePlano: Dibujo = ({ f }) => {
  const D = dur("vuelve");
  const t = en("vuelve", "vuelve");
  return <CaraPrimerPlano f={f} d={D} o={lerp(f, [t - 20, D], [0, 0.95])} fresco semilla={9} humedad={lerp(f, [0, t], [0.2, 1])} de={[0, 0, 1.1]} a={[0, 0, 1.3]} />;
};

// más caras por todo el suelo de la cocina
const MasPlano: Dibujo = ({ f }) => {
  const D = dur("mas");
  const v = VCASA(150, 640, 960);
  const t1 = en("mas", "otra.");
  const t2 = en("mas", "más.");
  return (
    <AbsoluteFill style={{ background: "#14110e" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.1]} a={[0, 0, 1.25]} temblor={f > t2 ? 4 : 1}>
        <Lienzo fondo="#14110e">
          <rect width="1080" height="1920" fill="#1a1612" />
          <CasaCorte
            v={v}
            f={f}
            caras={[
              { x: 1.2, y: 1.5, o: 1, s: 1.1 },
              { x: 3.0, y: 2.6, o: lerp(f, [t1 - 8, t1 + 6], [0, 1]), s: 0.9, giro: 20 },
              { x: 1.6, y: 4.2, o: lerp(f, [t2 - 8, t2 + 6], [0, 1]), s: 1.2, giro: -15 },
              { x: 3.6, y: 4.8, o: lerp(f, [t2 + 4, t2 + 16], [0, 0.9]), s: 0.7, giro: 40 },
            ]}
          />
        </Lienzo>
      </Mov>
      <Pelicula70 />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// cola de curiosos en la calle, con flashes de fotógrafos
const ROPAS = ["#3a4a6a", "#6a3a3a", "#4a5a3a", "#5a4a6a", "#2a2a2a", "#7a6a4a", "#3a5a5a", "#6a5a5a"];
const CuriososPlano: Dibujo = ({ f }) => {
  const D = dur("curiosos");
  const v: Vista = { u: 82, ox: 470, oy: 700 };
  const flash = FLASHES.some((t) => f >= t && f < t + 3);
  return (
    <AbsoluteFill style={{ background: "#2a2350" }}>
      <Mov f={f} rango={[0, D]} de={[60, -40, 1.05]} a={[-60, 20, 1.15]} temblor={1}>
        <Lienzo fondo="#2a2350">
          <Cielo />
          <polygon points={[iso(v, -6, -3), iso(v, 14, -3), iso(v, 14, 12), iso(v, -6, 12)].map((p) => p.join(",")).join(" ")} fill="#b9a585" />
          <polygon points={[iso(v, -6, 4.2), iso(v, 14, 4.2), iso(v, 14, 7), iso(v, -6, 7)].map((p) => p.join(",")).join(" ")} fill="#9c8a6c" />
          <Casa v={v} x={0} y={-1} w={5} d={4.2} luz={0.7} semilla="mariaC" />
          <Casa v={v} x={6} y={-1} w={4} d={4.2} luz={0.5} semilla="vecina" />
          {Array.from({ length: 26 }, (_, i) => {
            const fila = i % 2;
            const x = -4 + Math.floor(i / 2) * 0.9 + (random(`cx${i}`) - 0.5) * 0.3;
            const y = 4.8 + fila * 0.9 + (random(`cy${i}`) - 0.5) * 0.3;
            return (
              <PersonaEnIso
                key={i}
                id={`vec${i}`}
                v={v}
                wx={x}
                wy={y}
                ropa={ROPAS[i % ROPAS.length]}
                pantalon={i % 3 ? "#2a2c30" : "#4a4030"}
                falda={i % 4 === 1}
                piel={["#d6a47e", "#c48c66", "#e0b48e"][i % 3]}
                pelo={["#2a1c12", "#5a4030", "#1a1410", "#8a8a8a"][i % 4]}
                mayor={i % 5 === 2}
                bigote={i % 6 === 3}
                f={f + i * 7}
              />
            );
          })}
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "#fff", opacity: flash ? 0.55 : 0 }} />
      <Pelicula70 />
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// el periódico de la época
const PrensaPlano: Dibujo = ({ f }) => {
  const D = dur("prensa");
  return (
    <AbsoluteFill style={{ background: "#1a140e" }}>
      <Mov f={f} rango={[0, D]} de={[60, 220, 1.25]} a={[-40, -120, 1.05]} temblor={1}>
        <Lienzo fondo="#1a140e">
          <defs>
            <filter id="papelP">
              <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" seed="4" />
              <feColorMatrix type="matrix" values="0 0 0 0 0.9  0 0 0 0 0.86  0 0 0 0 0.74  0 0 0 0.18 0" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
          </defs>
          <g transform="translate(90 280) rotate(-3 450 650)">
            <rect width="900" height="1300" fill="#e6dcc2" style={{ filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.6))" }} />
            <rect width="900" height="1300" filter="url(#papelP)" />
            <text x="450" y="110" textAnchor="middle" fontFamily="Georgia, 'DejaVu Serif', serif" fontWeight="700" fontSize="78" fill="#1b1712">EL DIARIO</text>
            <rect x="40" y="135" width="820" height="4" fill="#1b1712" />
            <text x="40" y="168" fontFamily="'DejaVu Serif', serif" fontSize="22" fill="#3a332a">AÑO XXXII · 1971 · 3 PESETAS</text>
            <rect x="40" y="182" width="820" height="2" fill="#1b1712" />
            <text x="450" y="270" textAnchor="middle" fontFamily="Georgia, 'DejaVu Serif', serif" fontWeight="900" fontSize="64" fill="#1b1712">MISTERIOSAS CARAS</text>
            <text x="450" y="345" textAnchor="middle" fontFamily="Georgia, 'DejaVu Serif', serif" fontWeight="900" fontSize="64" fill="#1b1712">EN UNA COCINA DE JAÉN</text>
            <text x="450" y="395" textAnchor="middle" fontFamily="'DejaVu Serif', serif" fontStyle="italic" fontSize="28" fill="#3a332a">Los vecinos de Bélmez hacen cola para verlas</text>
            {/* foto en blanco y negro */}
            <g transform="translate(60 430)">
              <rect width="480" height="560" fill="#555" />
              <svg x="0" y="0" width="480" height="560" viewBox="270 400 540 630" preserveAspectRatio="xMidYMid slice">
                <g style={{ filter: "grayscale(1) contrast(1.3)" }}>
                  <Cemento semilla={3} />
                  <CaraRealista o={1} id="foto" />
                </g>
              </svg>
              <rect width="480" height="560" fill="none" stroke="#1b1712" strokeWidth="3" />
              <text x="0" y="590" fontFamily="'DejaVu Serif', serif" fontStyle="italic" fontSize="20" fill="#3a332a">Uno de los rostros del suelo de la cocina.</text>
            </g>
            {/* columnas de texto */}
            {Array.from({ length: 22 }, (_, i) => (
              <rect key={i} x="570" y={440 + i * 26} width={260 - (i % 5 === 4 ? 90 : 0)} height="10" fill="#3a332a" opacity="0.75" />
            ))}
            {Array.from({ length: 9 }, (_, i) => (
              <rect key={`b${i}`} x="60" y={1040 + i * 26} width={780 - (i % 4 === 3 ? 200 : 0)} height="10" fill="#3a332a" opacity="0.75" />
            ))}
          </g>
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 40%, rgba(255,220,160,0.15), rgba(0,0,0,0) 70%)" }} />
      <Acabado f={f} vineta={0.8} />
    </AbsoluteFill>
  );
};

// documento del ayuntamiento y el sello que cae
const ProhibePlano: Dibujo = ({ f }) => {
  const D = dur("prohibe");
  const t = SELLO();
  const cae = lerp(f, [t - 6, t], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#1a140e" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, -60, 1.12]} temblor={f >= t && f < t + 4 ? 8 : 1}>
        <Lienzo fondo="#1a140e">
          <rect width="1080" height="1920" fill="#3a2614" />
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M0 ${i * 82} C400 ${i * 82 + 30} 700 ${i * 82 - 20} 1080 ${i * 82 + 10}`} stroke="#000" strokeOpacity="0.15" strokeWidth="3" fill="none" />
          ))}
          <g transform="translate(130 300) rotate(2 410 600)">
            <rect width="820" height="1160" fill="#efe9dc" style={{ filter: "drop-shadow(0 26px 30px rgba(0,0,0,0.6))" }} />
            <circle cx="410" cy="110" r="52" fill="none" stroke="#3a3a3a" strokeWidth="4" />
            <path d="M380 130 L410 70 L440 130 Z" fill="#3a3a3a" />
            <text x="410" y="210" textAnchor="middle" fontFamily="'DejaVu Serif', serif" fontWeight="700" fontSize="30" fill="#1a1a1a">AYUNTAMIENTO DE</text>
            <text x="410" y="250" textAnchor="middle" fontFamily="'DejaVu Serif', serif" fontWeight="700" fontSize="30" fill="#1a1a1a">BÉLMEZ DE LA MORALEDA</text>
            <rect x="60" y="280" width="700" height="3" fill="#1a1a1a" />
            {["Por la presente se dispone que", "no se destruya ni se altere el", "suelo de la cocina de la vivienda", "donde han aparecido los rostros,", "hasta que sea debidamente estudiado."].map((l, i) => (
              <text key={i} x="80" y={380 + i * 62} fontFamily="'DejaVu Sans Mono', monospace" fontSize="32" fill="#22222a">
                {l}
              </text>
            ))}
            <text x="80" y="760" fontFamily="'DejaVu Sans Mono', monospace" fontSize="30" fill="#22222a">El Alcalde,</text>
            <path d="M90 840 C150 800 190 870 240 820 C280 790 300 860 360 830" stroke="#1a1a4a" strokeWidth="4" fill="none" />
            {/* sello: cae y deja la tinta */}
            {cae >= 1 && (
              <g transform="translate(560 860) rotate(-12)" opacity="0.8">
                <circle r="110" fill="none" stroke="#7a1a2a" strokeWidth="8" />
                <circle r="86" fill="none" stroke="#7a1a2a" strokeWidth="3" />
                <text y="-20" textAnchor="middle" fontFamily="'DejaVu Sans', sans-serif" fontWeight="700" fontSize="24" fill="#7a1a2a">AYUNTAMIENTO</text>
                <text y="16" textAnchor="middle" fontFamily="'DejaVu Sans', sans-serif" fontWeight="700" fontSize="26" fill="#7a1a2a">PROHIBIDO</text>
                <text y="50" textAnchor="middle" fontFamily="'DejaVu Sans', sans-serif" fontWeight="700" fontSize="22" fill="#7a1a2a">DESTRUIR</text>
              </g>
            )}
          </g>
          {cae < 1 && (
            <g transform={`translate(690 ${1160 - (1 - cae) * 600}) scale(${1.6 - cae * 0.6})`}>
              <rect x="-40" y="-260" width="80" height="200" rx="20" fill="#5a3a22" />
              <rect x="-110" y="-70" width="220" height="70" rx="10" fill="#2a2a2a" />
            </g>
          )}
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 40%, rgba(255,220,160,0.15), rgba(0,0,0,0) 70%)" }} />
      <Acabado f={f} vineta={0.8} />
    </AbsoluteFill>
  );
};

// la casa en corte con el subsuelo: el hoyo baja mientras cavan
const HOYO = { x: 0.6, y: 0.9, w: 2.2, d: 2.2 };
const ExcavanPlano: Dibujo = ({ f }) => {
  const D = dur("excavan");
  const v = VCASA(80, 540, 820);
  const prof = lerp(f, [0, D], [0.6, 2.2]);
  return (
    <AbsoluteFill style={{ background: "#14110e" }}>
      <Mov f={f} rango={[0, D]} de={[0, -80, 1.0]} a={[0, -260, 1.12]} temblor={1}>
        <Lienzo fondo="#14110e">
          <rect width="1080" height="1920" fill="#1a1612" />
          <Subsuelo v={v} prof={prof} hoyo={HOYO} f={f} />
          <CasaCorte v={v} f={f} sinSuelo>
            <polygon points={[iso(v, 0, 0), iso(v, 4.5, 0), iso(v, 4.5, 6), iso(v, 0, 6)].map((p) => p.join(",")).join(" ")} fill="#8d877b" />
            <polygon points={[iso(v, HOYO.x, HOYO.y), iso(v, HOYO.x + HOYO.w, HOYO.y), iso(v, HOYO.x + HOYO.w, HOYO.y + HOYO.d), iso(v, HOYO.x, HOYO.y + HOYO.d)].map((p) => p.join(",")).join(" ")} fill="#1a120a" />
            <g>
              <polygon points={[iso(v, HOYO.x, HOYO.y, 0), iso(v, HOYO.x + HOYO.w, HOYO.y, 0), iso(v, HOYO.x + HOYO.w, HOYO.y, -prof), iso(v, HOYO.x, HOYO.y, -prof)].map((p) => p.join(",")).join(" ")} fill="#4a3220" />
              <polygon points={[iso(v, HOYO.x, HOYO.y, 0), iso(v, HOYO.x, HOYO.y + HOYO.d, 0), iso(v, HOYO.x, HOYO.y + HOYO.d, -prof), iso(v, HOYO.x, HOYO.y, -prof)].map((p) => p.join(",")).join(" ")} fill="#3a2618" />
              <polygon points={[iso(v, HOYO.x, HOYO.y, -prof), iso(v, HOYO.x + HOYO.w, HOYO.y, -prof), iso(v, HOYO.x + HOYO.w, HOYO.y + HOYO.d, -prof), iso(v, HOYO.x, HOYO.y + HOYO.d, -prof)].map((p) => p.join(",")).join(" ")} fill="#5a3e28" />
              <Hijo v={v} x={HOYO.x + 1.2} y={HOYO.y + 1.2} z={-prof} accion="pala" fase={f / 16} f={f} />
            </g>
            <Monton v={v} x={3.6} y={3.6} s={lerp(f, [0, D], [0.5, 1.1])} />
            <PersonaEnIso v={v} wx={3.4} wy={1.0} id="vecinoExc" ropa="#3a4a6a" mayor f={f} />
          </CasaCorte>
        </Lienzo>
      </Mov>
      <Pelicula70 />
      <Acabado f={f} vineta={0.8} />
    </AbsoluteFill>
  );
};

// en el fondo del hoyo, con la luz de un candil: huesos que asoman de la tierra
const Hueso: React.FC<{ x: number; y: number; l: number; giro: number }> = ({ x, y, l, giro }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <defs>
      <linearGradient id="huesoG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#efe6cf" />
        <stop offset="1" stopColor="#a8987a" />
      </linearGradient>
    </defs>
    <rect x={-l / 2} y="-11" width={l} height="22" rx="10" fill="url(#huesoG)" />
    {[-1, 1].map((s) => (
      <g key={s}>
        <circle cx={(s * l) / 2} cy="-12" r="17" fill="url(#huesoG)" />
        <circle cx={(s * l) / 2} cy="12" r="17" fill="url(#huesoG)" />
      </g>
    ))}
    <rect x={-l / 2} y="-4" width={l} height="5" fill="#fff" opacity="0.25" />
  </g>
);
const Calavera: React.FC<{ x: number; y: number; s?: number; giro?: number }> = ({ x, y, s = 1, giro = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}>
    <defs>
      <radialGradient id="calG" cx="0.4" cy="0.35" r="0.7">
        <stop offset="0" stopColor="#f2ead5" />
        <stop offset="0.7" stopColor="#c2b394" />
        <stop offset="1" stopColor="#7a6c52" />
      </radialGradient>
    </defs>
    <path d="M-80 -10 C-84 -90 84 -90 80 -10 C78 24 60 40 50 52 L44 92 L-44 92 L-50 52 C-60 40 -78 24 -80 -10 Z" fill="url(#calG)" />
    <ellipse cx="-32" cy="4" rx="24" ry="20" fill="#2a1e14" />
    <ellipse cx="32" cy="4" rx="24" ry="20" fill="#2a1e14" />
    <path d="M0 26 L-11 52 L11 52 Z" fill="#2a1e14" />
    {[-30, -15, 0, 15, 30].map((dx) => (
      <rect key={dx} x={dx - 6} y="66" width="11" height="22" rx="3" fill="#e9dfc4" stroke="#5a4c38" strokeWidth="1.5" />
    ))}
    <path d="M-60 -50 C-30 -70 30 -70 50 -56" stroke="#fff" strokeOpacity="0.35" strokeWidth="6" fill="none" />
  </g>
);

const HuesosPlano: Dibujo = ({ f }) => {
  const D = dur("huesos");
  const t = en("huesos", "huesos");
  const destapa = lerp(f, [t - 20, t + 30], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#120c06" }}>
      <Mov f={f} rango={[0, D]} de={[0, 40, 1.15]} a={[0, -20, 1.35]} temblor={2}>
        <Lienzo fondo="#120c06">
          <defs>
            <filter id="tierra">
              <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="5" seed="12" result="n" />
              <feDiffuseLighting in="n" surfaceScale="5" lightingColor="#8a6440" result="l">
                <feDistantLight azimuth="225" elevation="40" />
              </feDiffuseLighting>
              <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="13" result="g" />
              <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0.6 0" result="g2" />
              <feBlend in="l" in2="g2" mode="multiply" />
            </filter>
            <mask id="destapa">
              <rect width="1080" height="1920" fill="white" />
              {Array.from({ length: 9 }, (_, i) => (
                <ellipse key={i} cx={340 + (i % 3) * 200} cy={760 + Math.floor(i / 3) * 210} rx={150 * destapa} ry={110 * destapa} fill="black" style={{ filter: "blur(20px)" }} />
              ))}
            </mask>
          </defs>
          <rect width="1080" height="1920" filter="url(#tierra)" />
          <Calavera x={420} y={800} s={1.1} giro={-14} />
          <Hueso x={640} y={960} l={300} giro={28} />
          <Hueso x={480} y={1120} l={240} giro={-12} />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${560 + i * 30} ${740 + i * 40} q120 -10 150 70`} stroke="#e2d6b8" strokeWidth="16" fill="none" strokeLinecap="round" />
          ))}
          <rect width="1080" height="1920" filter="url(#tierra)" mask="url(#destapa)" />
          {/* brocha de excavación */}
          <g transform={`translate(${interpolate(destapa, [0, 1], [820, 560])} ${1200 - Math.sin(f / 4) * 20}) rotate(-35)`}>
            <rect x="-14" y="-240" width="28" height="240" rx="10" fill="#7a5a3a" />
            <path d="M-34 0 L34 0 L44 80 L-44 80 Z" fill="#c9b48a" />
          </g>
        </Lienzo>
      </Mov>
      {/* luz del candil */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 40% at 45% 45%, rgba(255,190,110,0.28), rgba(0,0,0,0.85) 85%)" }} />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// la casa sobre el antiguo cementerio: en el corte del subsuelo aparecen tumbas fantasmales
const CementerioPlano: Dibujo = ({ f }) => {
  const D = dur("cementerio");
  const t = en("cementerio", "cementerio.");
  const v = VCASA(80, 540, 820);
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <Mov f={f} rango={[0, D]} de={[0, -160, 1.05]} a={[0, -420, 1.2]} temblor={1}>
        <Lienzo fondo="#0a0c14">
          <rect width="1080" height="1920" fill="#0d1018" />
          <Subsuelo v={v} prof={2.8} hoyo={HOYO} tumbas={lerp(f, [t - 30, t + 10], [0, 1])} f={f} />
          <CasaCorte v={v} f={f}>
            <Maria v={v} x={3.2} y={3.4} f={f} />
          </CasaCorte>
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 40%, rgba(60,120,200,0.18))", mixBlendMode: "screen" }} />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// ¿pintadas? Una lupa sobre la cara deja ver granos de pigmento
const DudasPlano: Dibujo = ({ f }) => {
  const D = dur("dudas");
  const lx = lerp(f, [0, D * 0.8], [300, 620]);
  const ly = lerp(f, [0, D * 0.8], [1150, 900]);
  return (
    <AbsoluteFill style={{ background: "#7c776d" }}>
      <Lienzo fondo="#7c776d">
        <defs>
          <clipPath id="lente">
            <circle cx={lx} cy={ly} r="220" />
          </clipPath>
        </defs>
        <Cemento semilla={3} />
        <CaraRealista o={0.9} id="dud" />
        {/* dentro de la lupa: aumentado ×2,5 y con granos de pigmento */}
        <g clipPath="url(#lente)">
          <g transform={`translate(${lx} ${ly}) scale(2.5) translate(${-lx} ${-ly})`}>
            <Cemento semilla={3} />
            <CaraRealista o={0.9} id="dud2" />
          </g>
          {Array.from({ length: 60 }, (_, i) => (
            <circle key={i} cx={lx + (random(`lx${i}`) - 0.5) * 400} cy={ly + (random(`ly${i}`) - 0.5) * 400} r={2 + random(`lr${i}`) * 4} fill={["#7a3a1c", "#4a2a1a", "#8a5a2a", "#2a1a12"][i % 4]} opacity="0.8" />
          ))}
        </g>
        <circle cx={lx} cy={ly} r="220" fill="none" stroke="#2a2a2a" strokeWidth="24" />
        <circle cx={lx} cy={ly} r="220" fill="none" stroke="#9aa0a8" strokeWidth="6" />
        <path d={`M${lx - 150} ${ly - 120} A190 190 0 0 1 ${lx + 40} ${ly - 200}`} stroke="#fff" strokeOpacity="0.4" strokeWidth="10" fill="none" />
        <rect x={lx + 150} y={ly + 150} width="60" height="320" rx="20" fill="#1a1a1a" transform={`rotate(-45 ${lx + 180} ${ly + 160})`} />
      </Lienzo>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 30% 25%, rgba(255,226,170,0.2), rgba(0,0,0,0) 60%)", mixBlendMode: "screen" }} />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// 1971 → 2004: las caras siguen apareciendo en la cocina
const SiguenPlano: Dibujo = ({ f }) => {
  const D = dur("siguen");
  const v = VCASA(140, 620, 980);
  const anio = Math.round(lerp(f, [6, D * 0.85], [1971, 2004]));
  const caras = Array.from({ length: 9 }, (_, i) => ({
    x: 0.7 + (i % 3) * 1.4 + random(`sx${i}`) * 0.3,
    y: 0.9 + Math.floor(i / 3) * 1.7 + random(`sy${i}`) * 0.3,
    o: lerp(f, [10 + i * 12, 22 + i * 12], [0, 0.95]),
    s: 0.6 + random(`ss${i}`) * 0.6,
    giro: (random(`sg${i}`) - 0.5) * 60,
  }));
  return (
    <AbsoluteFill style={{ background: "#14110e" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.05]} a={[0, 0, 1.18]} temblor={1}>
        <Lienzo fondo="#14110e">
          <rect width="1080" height="1920" fill="#1a1612" />
          <CasaCorte v={v} f={f} caras={caras} />
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 260 }}>
        <div style={{ fontFamily: "Georgia, 'DejaVu Serif', serif", fontSize: 170, fontWeight: 700, color: "#f2e6c8", textShadow: "0 0 30px rgba(0,0,0,0.9)", letterSpacing: 6 }}>{anio}</div>
      </AbsoluteFill>
      <Pelicula70 />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// hoy, de noche: la casa de las caras
const HoyPlano: Dibujo = ({ f }) => {
  const D = dur("hoy");
  const v: Vista = { u: 125, ox: 600, oy: 780 };
  return (
    <AbsoluteFill style={{ background: "#070a18" }}>
      <Mov f={f} rango={[0, D]} de={[0, 60, 1.0]} a={[-30, 20, 1.15]} temblor={1}>
        <Lienzo fondo="#070a18">
          <Cielo noche={1} />
          <circle cx="840" cy="300" r="60" fill="#f2efe2" style={{ filter: "drop-shadow(0 0 40px #cfd8ff)" }} />
          <polygon points={[iso(v, -4, -3), iso(v, 9, -3), iso(v, 9, 8), iso(v, -4, 8)].map((p) => p.join(",")).join(" ")} fill="#3a3530" />
          <polygon points={[iso(v, -4, 4.3), iso(v, 9, 4.3), iso(v, 9, 6.6), iso(v, -4, 6.6)].map((p) => p.join(",")).join(" ")} fill="#2a2622" />
          <Casa v={v} x={0} y={0} w={5} d={4.2} luz={0.9} semilla="hoy" />
          {/* placa junto a la puerta */}
          <polygon points={[iso(v, 3.05, 4.2, 1.35), iso(v, 3.5, 4.2, 1.35), iso(v, 3.5, 4.2, 1.65), iso(v, 3.05, 4.2, 1.65)].map((p) => p.join(",")).join(" ")} fill="#c9a43e" stroke="#7a6020" strokeWidth="2" />
          {/* farola */}
          <line x1={iso(v, 6.4, 5.2, 0)[0]} y1={iso(v, 6.4, 5.2, 0)[1]} x2={iso(v, 6.4, 5.2, 4)[0]} y2={iso(v, 6.4, 5.2, 4)[1]} stroke="#1a1a1a" strokeWidth="8" />
          <circle cx={iso(v, 6.4, 5.2, 4)[0]} cy={iso(v, 6.4, 5.2, 4)[1]} r="12" fill="#ffd890" style={{ filter: "drop-shadow(0 0 30px #ffb84a)" }} />
          <ellipse cx={iso(v, 6.4, 5.2, 0)[0]} cy={iso(v, 6.4, 5.2, 0)[1]} rx="260" ry="130" fill="#ffd890" opacity="0.12" />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.8} />
    </AbsoluteFill>
  );
};

// final: la cámara se acerca a los ojos de la cara, que parecen mirar
const FinalPlano: Dibujo = ({ f }) => {
  const D = dur("final");
  const t = Math.round(D * 0.3);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <CaraPrimerPlano f={f} d={D} o={1} semilla={5} ojos={lerp(f, [t - 4, t + 4], [0, 1])} de={[0, 0, 1.2]} a={[0, 220, 2.2]} />
      <Relampago f={f} en={t} />
      <Iris f={f} rango={[D - 48, D - 4]} x={42} y={42} />
    </AbsoluteFill>
  );
};

export const DIBUJOS: Record<Ilustracion, Dibujo> = {
  pueblo: PuebloPlano,
  casa: CasaPlano,
  cocina: CocinaPlano,
  cara: CaraPlanoEscena,
  pico: PicoPlano,
  cemento: CementoPlano,
  vuelve: VuelvePlano,
  mas: MasPlano,
  curiosos: CuriososPlano,
  prensa: PrensaPlano,
  prohibe: ProhibePlano,
  excavan: ExcavanPlano,
  huesos: HuesosPlano,
  cementerio: CementerioPlano,
  dudas: DudasPlano,
  siguen: SiguenPlano,
  hoy: HoyPlano,
  final: FinalPlano,
};
