import React from "react";
import { random } from "remotion";
import { ManoRealista } from "../comun/Terror/ManoRealista";
import { Mujer } from "../comun/Terror/Mujer";

// Escenarios de "El último autobús" en SVG 1080×1920 (dentro de <Lienzo>).

export const UNIFORME = "#26303e";

// ------------------------------------------------------------------ carretera de noche en perspectiva (punto de fuga en el centro)
// avance: metros recorridos (las líneas de la carretera se acercan); faros: 0..1
export const Carretera: React.FC<{ f: number; avance: number; horizonte?: number; faros?: number; marquesina?: { d: number; mujer?: boolean } }> = ({ f, avance, horizonte = 860, faros = 1, marquesina }) => {
  const H = horizonte;
  const proy = (x: number, z: number) => [540 + (x * 520) / z, H + (260 * 6) / z] as [number, number]; // z en metros delante
  return (
    <g>
      <defs>
        <linearGradient id="cieloCa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#03050a" />
          <stop offset="1" stopColor="#141b2a" />
        </linearGradient>
        <linearGradient id="asfalto" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a0d12" />
          <stop offset="1" stopColor="#1c222c" />
        </linearGradient>
        <radialGradient id="faroCa" cx="0.5" cy="1" r="0.8">
          <stop offset="0" stopColor="#fff2cc" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff2cc" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1080" height={H + 10} fill="url(#cieloCa)" />
      {/* nubes bajas */}
      {Array.from({ length: 5 }, (_, i) => (
        <ellipse key={i} cx={((i * 300 + f * 0.6) % 1500) - 200} cy={200 + i * 90} rx="380" ry="70" fill="#1a2232" opacity="0.6" style={{ filter: "blur(30px)" }} />
      ))}
      {/* campo oscuro y árboles lejanos */}
      <path d={`M0 ${H} L1080 ${H} L1080 1920 L0 1920 Z`} fill="#06090c" />
      {Array.from({ length: 18 }, (_, i) => {
        const x = random(`ar${i}`) * 1080;
        const h = 30 + random(`ah${i}`) * 60;
        return <path key={i} d={`M${x - 20} ${H} L${x} ${H - h} L${x + 20} ${H} Z`} fill="#03050a" />;
      })}
      {/* asfalto */}
      <polygon points={`${proy(-4, 200).join(",")} ${proy(4, 200).join(",")} ${proy(4, 1.6).join(",")} ${proy(-4, 1.6).join(",")}`} fill="url(#asfalto)" />
      {/* líneas discontinuas que se acercan */}
      {Array.from({ length: 22 }, (_, i) => {
        const z0 = 2 + ((i * 6 - avance) % 132 + 132) % 132;
        const z1 = z0 + 3;
        const a = proy(-0.08, z0);
        const b = proy(0.08, z0);
        const c = proy(0.08, z1);
        const d = proy(-0.08, z1);
        return <polygon key={i} points={`${a.join(",")} ${b.join(",")} ${c.join(",")} ${d.join(",")}`} fill="#d8c98a" opacity={0.85} />;
      })}
      {/* postes del quitamiedos */}
      {Array.from({ length: 16 }, (_, i) => {
        const z = 2 + ((i * 10 - avance) % 160 + 160) % 160;
        const [x, y] = proy(4.6, z);
        const s = 6 / z;
        return (
          <g key={i}>
            <rect x={x} y={y - 120 * s} width={10 * s} height={120 * s} fill="#4a4a4a" />
            <rect x={x - 2 * s} y={y - 110 * s} width={14 * s} height={10 * s} fill="#ff5a2a" opacity="0.9" />
          </g>
        );
      })}
      {/* marquesina en el arcén derecho */}
      {marquesina && marquesina.d > 1.5 && (
        <g transform={`translate(${proy(6.5, marquesina.d)[0]} ${proy(6.5, marquesina.d)[1]}) scale(${(6 / marquesina.d) * 0.9})`}>
          <Marquesina f={f} mujer={marquesina.mujer} />
        </g>
      )}
      {/* reflejos de los faros en el asfalto mojado */}
      <ellipse cx="540" cy="1900" rx="700" ry="700" fill="url(#faroCa)" opacity={faros} />
      {Array.from({ length: 30 }, (_, i) => (
        <ellipse key={i} cx={random(`rf${i}`) * 1080} cy={H + 60 + random(`rg${i}`) * 1000} rx={10 + random(`rh${i}`) * 30} ry="2" fill="#fff2cc" opacity={0.12 * faros} />
      ))}
    </g>
  );
};

// ------------------------------------------------------------------ marquesina de autobús (origen en el suelo, centro)
export const Marquesina: React.FC<{ f: number; mujer?: boolean; giro?: number }> = ({ f, mujer = false, giro = 1 }) => (
  <g>
    <defs>
      <linearGradient id="cristalM" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#9fb8d0" stopOpacity="0.35" />
        <stop offset="1" stopColor="#4a5a70" stopOpacity="0.2" />
      </linearGradient>
      <radialGradient id="farolaM" cx="0.5" cy="0" r="1">
        <stop offset="0" stopColor="#ffd99a" stopOpacity="0.45" />
        <stop offset="1" stopColor="#ffd99a" stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* luz de la farola */}
    <path d="M300 -900 L520 0 L-80 0 Z" fill="url(#farolaM)" />
    <rect x="296" y="-920" width="14" height="920" fill="#2a2e34" />
    <path d="M303 -920 C303 -960 260 -970 230 -960" stroke="#2a2e34" strokeWidth="12" fill="none" />
    <rect x="200" y="-968" width="56" height="16" rx="6" fill="#ffe6b0" style={{ filter: "drop-shadow(0 0 20px #ffcc70)" }} />
    {/* estructura */}
    <rect x="-320" y="-560" width="560" height="560" fill="url(#cristalM)" stroke="#8a929c" strokeWidth="10" />
    <rect x="-340" y="-600" width="620" height="44" fill="#3a4048" />
    <rect x="-340" y="-560" width="620" height="8" fill="#000" opacity="0.4" />
    <rect x="-320" y="-500" width="150" height="320" fill="#f2efe2" opacity="0.85" />
    <rect x="-310" y="-490" width="130" height="300" fill="#e6a23a" opacity="0.5" />
    <rect x="-150" y="-180" width="360" height="22" fill="#5a6068" />
    {[-130, 180].map((bx) => (
      <rect key={bx} x={bx} y="-160" width="10" height="160" fill="#3a3e44" />
    ))}
    {/* poste con el número 14 */}
    <rect x="-420" y="-760" width="12" height="760" fill="#3a3e44" />
    <circle cx="-414" cy="-790" r="58" fill="#c0262c" stroke="#fff" strokeWidth="8" />
    <text x="-414" y="-768" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="64" fill="#fff">
      14
    </text>
    {/* lluvia y charco */}
    <ellipse cx="0" cy="10" rx="520" ry="40" fill="#8aa0bd" opacity="0.15" />
    {Array.from({ length: 40 }, (_, i) => {
      const x = -460 + random(`ml${i}`) * 900;
      const y = ((random(`mm${i}`) * 1000 + f * 30) % 1000) - 980;
      return <line key={i} x1={x} y1={y} x2={x + 6} y2={y + 46} stroke="#c9d6ea" strokeOpacity="0.45" strokeWidth="2.5" />;
    })}
    {mujer && <Mujer id="mMarq" x={40} y={0} escala={0.82} giro={giro} f={f} />}
  </g>
);

// ------------------------------------------------------------------ autobús de lado (origen: centro del suelo)
export const BusLateral: React.FC<{ f: number; luz?: number }> = ({ f, luz = 1 }) => (
  <g>
    <defs>
      <linearGradient id="carroceria" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e9ecef" />
        <stop offset="0.6" stopColor="#c9ced4" />
        <stop offset="1" stopColor="#8a9098" />
      </linearGradient>
      <linearGradient id="ventanaBus" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffdca0" />
        <stop offset="1" stopColor="#c99a5a" />
      </linearGradient>
    </defs>
    {/* reflejo en el asfalto mojado */}
    <g transform="translate(0 30) scale(1 -0.4)" opacity="0.12" style={{ filter: "blur(10px)" }}>
      <rect x="-600" y="-560" width="1200" height="520" rx="40" fill="#c9ced4" />
      <rect x="-540" y="-520" width="1000" height="200" fill="#ffdca0" />
    </g>
    <rect x="-600" y="-580" width="1200" height="540" rx="44" fill="url(#carroceria)" />
    <rect x="-600" y="-180" width="1200" height="40" fill="#c0262c" />
    {/* ventanillas iluminadas con asientos */}
    {Array.from({ length: 6 }, (_, i) => (
      <g key={i}>
        <rect x={-520 + i * 170} y="-520" width="150" height="220" rx="10" fill="url(#ventanaBus)" opacity={0.4 + luz * 0.6} />
        <rect x={-500 + i * 170} y="-380" width="60" height="80" rx="10" fill="#2a3a6a" opacity="0.8" />
        <rect x={-430 + i * 170} y="-380" width="60" height="80" rx="10" fill="#2a3a6a" opacity="0.8" />
        {Array.from({ length: 6 }, (_, k) => (
          <line key={k} x1={-520 + i * 170 + random(`vb${i}${k}`) * 150} y1={-520 + ((random(`vc${i}${k}`) * 220 + f * 4) % 220)} x2={-520 + i * 170 + random(`vb${i}${k}`) * 150 - 6} y2={-500 + ((random(`vc${i}${k}`) * 220 + f * 4) % 220)} stroke="#e9f0fa" strokeOpacity="0.5" strokeWidth="2" />
        ))}
      </g>
    ))}
    {/* letrero de destino */}
    <rect x="380" y="-570" width="200" height="44" rx="6" fill="#141414" />
    <text x="480" y="-538" textAnchor="middle" fontFamily="'DejaVu Sans Mono', monospace" fontWeight="700" fontSize="26" fill="#ffa02a" style={{ filter: "drop-shadow(0 0 6px #ff8a00)" }}>
      N14 NOCTURNO
    </text>
    {/* puerta delantera */}
    <rect x="420" y="-520" width="130" height="470" rx="8" fill="#1a1f26" />
    <rect x="484" y="-520" width="4" height="470" fill="#8a9098" />
    {/* faros y su haz */}
    <path d="M600 -150 L1400 -260 L1400 60 Z" fill="#fff2cc" opacity="0.18" />
    <rect x="580" y="-170" width="24" height="40" rx="6" fill="#fff6dc" style={{ filter: "drop-shadow(0 0 16px #fff0c0)" }} />
    <rect x="-604" y="-170" width="20" height="40" rx="6" fill="#ff3020" style={{ filter: "drop-shadow(0 0 12px #ff2010)" }} />
    {/* ruedas */}
    {[-360, 380].map((wx) => (
      <g key={wx} transform={`translate(${wx} -40) rotate(${f * 12})`}>
        <circle r="78" fill="#111" />
        <circle r="40" fill="#5a6068" />
        {[0, 72, 144, 216, 288].map((a) => (
          <rect key={a} x="-4" y="-36" width="8" height="30" fill="#2a2e34" transform={`rotate(${a})`} />
        ))}
      </g>
    ))}
  </g>
);

// ------------------------------------------------------------------ interior del autobús visto desde delante (mirando atrás)
// perspectiva real: a profundidad z (filas), suelo en y = 860 + 1040/z, techo en y = 860 - 800/z
export const Interior: React.FC<{ f: number; mujer?: number; parpadeo?: number }> = ({ f, mujer = 0, parpadeo = 1 }) => {
  const VY = 860;
  const suelo = (z: number) => VY + 1040 / z;
  const techo = (z: number) => VY - 800 / z;
  const X = (x: number, z: number) => 540 + (x * 520) / z; // x en "medios anchos" (−1 pared izq, 1 pared der)
  const filas = [1.6, 2.4, 3.2, 4.0, 4.8, 5.6, 6.4];
  const ZF = 7.2; // luneta trasera
  return (
    <g>
      <defs>
        <linearGradient id="tapiceria" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a5aa0" />
          <stop offset="1" stopColor="#1e2a5a" />
        </linearGradient>
        <linearGradient id="barra" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a8820e" />
          <stop offset="0.4" stopColor="#ffd84a" />
          <stop offset="1" stopColor="#8a6a0a" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="#2a2e34" />
      {/* techo, paredes y suelo */}
      <polygon points={`${X(-1, 1)},${techo(1)} ${X(1, 1)},${techo(1)} ${X(1, ZF)},${techo(ZF)} ${X(-1, ZF)},${techo(ZF)}`} fill="#b9bec4" />
      <polygon points={`${X(-1, 1)},${suelo(1)} ${X(1, 1)},${suelo(1)} ${X(1, ZF)},${suelo(ZF)} ${X(-1, ZF)},${suelo(ZF)}`} fill="#3a3a3a" />
      <polygon points={`${X(-0.22, 1)},${suelo(1)} ${X(0.22, 1)},${suelo(1)} ${X(0.22, ZF)},${suelo(ZF)} ${X(-0.22, ZF)},${suelo(ZF)}`} fill="#4c4a44" />
      {[-1, 1].map((l) => (
        <g key={l}>
          <polygon points={`${X(l, 1)},${techo(1)} ${X(l, ZF)},${techo(ZF)} ${X(l, ZF)},${suelo(ZF)} ${X(l, 1)},${suelo(1)}`} fill={l < 0 ? "#3a3e44" : "#33373c"} />
          {/* ventanillas negras con lluvia */}
          <polygon points={`${X(l, 1)},${VY - 520} ${X(l, ZF)},${VY - 520 / ZF} ${X(l, ZF)},${VY - 20 / ZF} ${X(l, 1)},${VY - 20}`} fill="#05080d" />
        </g>
      ))}
      {Array.from({ length: 30 }, (_, i) => {
        const l = i % 2 ? 1 : -1;
        const z = 1.2 + random(`iz${i}`) * 5;
        const x = X(l * 0.995, z);
        const y = VY - (520 - random(`iy${i}`) * 480) / z + ((f * 3) % 40) / z;
        return <line key={i} x1={x} y1={y} x2={x - l * 30 / z} y2={y + 8 / z} stroke="#9fb4d0" strokeOpacity="0.35" strokeWidth={3 / z + 1} />;
      })}
      {/* fluorescentes */}
      {[1.3, 2.6, 3.9, 5.2, 6.5].map((z) => (
        <rect key={z} x={X(-0.18, z)} y={techo(z) + 6 / z} width={X(0.18, z) - X(-0.18, z)} height={24 / z} rx={6 / z} fill="#f6fbff" opacity={0.6 + 0.4 * parpadeo} />
      ))}
      {/* luneta trasera */}
      <rect x={X(-1, ZF)} y={techo(ZF)} width={X(1, ZF) - X(-1, ZF)} height={suelo(ZF) - techo(ZF)} fill="#2e3238" />
      <rect x={X(-0.85, ZF)} y={VY - 480 / ZF} width={X(0.85, ZF) - X(-0.85, ZF)} height={420 / ZF} fill="#04060a" />
      {/* filas de asientos, de la última a la primera */}
      {filas
        .slice()
        .reverse()
        .map((z, i) => (
          <g key={z}>
            {/* la mujer, sentada en la última fila de la derecha */}
            {i === 0 && mujer > 0 && (
              <g opacity={mujer}>
                <Mujer id="mInt" x={X(0.62, z + 0.35)} y={suelo(z + 0.35)} escala={1.675 / (z + 0.35)} giro={1} ojos={0.7} f={f} />
                {[0, 1, 2].map((k) => {
                  const p = ((f + k * 9) % 26) / 26;
                  return <ellipse key={k} cx={X(0.6, z) + k * 6} cy={suelo(z) - 120 / z + p * 110 / z} rx={2} ry={4} fill="#9fb8d8" opacity={0.85 * (1 - p)} />;
                })}
              </g>
            )}
            {[-1, 1].map((l) => {
              const x0 = X(l * 0.28, z);
              const x1 = X(l * 0.98, z);
              const xa = Math.min(x0, x1);
              const w = Math.abs(x1 - x0);
              const top = suelo(z) - 480 / z;
              return (
                <g key={l}>
                  {/* respaldo con reposacabezas */}
                  <rect x={xa} y={top} width={w} height={340 / z} rx={40 / z} fill="url(#tapiceria)" />
                  <rect x={xa + w * 0.08} y={top - 40 / z} width={w * 0.38} height={70 / z} rx={20 / z} fill="#2a3670" />
                  <rect x={xa + w * 0.54} y={top - 40 / z} width={w * 0.38} height={70 / z} rx={20 / z} fill="#2a3670" />
                  <rect x={xa} y={top} width={w} height={30 / z} rx={15 / z} fill="#6a7ac0" opacity="0.5" />
                  <rect x={xa} y={top + 340 / z} width={w} height={140 / z} fill="#1a2350" />
                  {/* barra amarilla del pasillo */}
                  <rect x={X(l * 0.25, z) - 10 / z} y={techo(z)} width={20 / z} height={suelo(z) - techo(z)} rx={10 / z} fill="url(#barra)" />
                </g>
              );
            })}
          </g>
        ))}
    </g>
  );
};

// ------------------------------------------------------------------ cabina del conductor: parabrisas, limpiaparabrisas, volante y manos
export const Cabina: React.FC<{ f: number; avance: number; marquesina?: { d: number; mujer?: boolean }; limpia?: boolean; manos?: boolean; giroVolante?: number; aprieta?: number }> = ({
  f,
  avance,
  marquesina,
  limpia = true,
  manos = true,
  giroVolante = 0,
  aprieta = 0,
}) => {
  const barrido = limpia ? Math.sin(f / 9) : -1; // -1..1
  const angI = -70 + (barrido + 1) * 55;
  const angD = -70 + (barrido + 1) * 55;
  return (
    <g>
      <defs>
        <clipPath id="parabrisas">
          <path d="M60 220 L1020 220 L1060 1150 L20 1150 Z" />
        </clipPath>
        <radialGradient id="gotaCab" cx="0.5" cy="0.7" r="0.6">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.6" />
          <stop offset="0.8" stopColor="#000" stopOpacity="0.25" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath="url(#parabrisas)">
        <Carretera f={f} avance={avance} horizonte={700} marquesina={marquesina} />
        {/* gotas en el parabrisas (las barre el limpia) */}
        {Array.from({ length: 70 }, (_, i) => {
          const x = 60 + random(`gc${i}`) * 960;
          const y = 220 + random(`gd${i}`) * 930;
          const edad = ((f + random(`ge${i}`) * 18) % 18) / 18;
          return <ellipse key={i} cx={x} cy={y} rx={5 + random(`gf${i}`) * 9} ry={6 + random(`gf${i}`) * 10} fill="url(#gotaCab)" opacity={limpia ? edad : 0.9} />;
        })}
        {/* limpiaparabrisas */}
        {[
          [300, angI],
          [760, angD],
        ].map(([px, a], i) => (
          <g key={i} transform={`translate(${px} 1150) rotate(${a})`}>
            <rect x="-6" y="-560" width="12" height="560" fill="#141414" />
            <rect x="-10" y="-560" width="20" height="40" fill="#0a0a0a" />
          </g>
        ))}
      </g>
      {/* marco y pilares */}
      <path d="M0 0 L1080 0 L1080 1920 L0 1920 Z M60 220 L1020 220 L1060 1150 L20 1150 Z" fill="#14171c" fillRule="evenodd" />
      <path d="M0 0 L60 220 L20 1150 L0 1150 Z" fill="#0c0e12" />
      <path d="M1080 0 L1020 220 L1060 1150 L1080 1150 Z" fill="#0c0e12" />
      {/* salpicadero */}
      <path d="M0 1150 L1080 1150 L1080 1920 L0 1920 Z" fill="#1c1f24" />
      <path d="M0 1150 L1080 1150 L1080 1190 L0 1190 Z" fill="#2a2e34" />
      {[200, 340].map((gx, i) => (
        <g key={gx} transform={`translate(${gx} 1300)`}>
          <circle r="70" fill="#0a0c10" stroke="#3a3e44" strokeWidth="6" />
          {Array.from({ length: 9 }, (_, k) => (
            <rect key={k} x="-2" y="-62" width="4" height="12" fill="#e9eef5" transform={`rotate(${-120 + k * 30})`} />
          ))}
          <rect x="-3" y="-56" width="6" height="56" fill="#ff5a2a" transform={`rotate(${i ? -40 + Math.sin(f / 20) * 6 : -80 + avance * 0.2})`} />
        </g>
      ))}
      <rect x="760" y="1240" width="220" height="80" rx="10" fill="#0a0c10" />
      <text x="870" y="1296" textAnchor="middle" fontFamily="'DejaVu Sans Mono', monospace" fontWeight="700" fontSize="46" fill="#5affa0">
        03:00
      </text>
      {/* volante con las manos */}
      <g transform={`translate(540 1700) rotate(${giroVolante})`}>
        <circle r="380" fill="none" stroke="#141414" strokeWidth="56" />
        <circle r="380" fill="none" stroke="#2a2a2a" strokeWidth="10" />
        <rect x="-30" y="-20" width="60" height="400" fill="#141414" />
        <rect x="-360" y="-24" width="720" height="48" fill="#141414" transform="rotate(10)" />
        <circle r="110" fill="#1a1a1a" stroke="#2e2e2e" strokeWidth="8" />
        {manos && (
          <g>
            <ManoRealista id="mVolI" x={-330} y={-60} escala={1.15} giro={-35} espejo pose="agarrar" manga={UNIFORME} temblor={aprieta * 1.5} f={f} />
            <ManoRealista id="mVolD" x={330} y={-60} escala={1.15} giro={35} pose="agarrar" manga={UNIFORME} temblor={aprieta * 1.5} f={f} />
          </g>
        )}
      </g>
    </g>
  );
};
