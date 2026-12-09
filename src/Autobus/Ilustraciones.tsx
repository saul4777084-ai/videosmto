import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { CamaraSeguridad } from "../comun/Terror/Camara";
import { Grano, Iris, Lienzo, Lluvia, Mov, Relampago, Vineta, lerp } from "../comun/Terror/Efectos";
import { ManoRealista } from "../comun/Terror/ManoRealista";
import { Mujer } from "../comun/Terror/Mujer";
import { PersonaRealista } from "../comun/Terror/PersonaRealista";
import { Dibujo } from "../comun/tipos";
import { TIMBRE } from "./efectos";
import { dur, en, Ilustracion } from "./escenas";
import { BusLateral, Cabina, Carretera, Interior, Marquesina, UNIFORME } from "./Vistas";

const Acabado: React.FC<{ f: number; vineta?: number }> = ({ f, vineta = 0.82 }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(rgba(40,70,120,0.15), rgba(10,15,30,0.3))", mixBlendMode: "multiply", pointerEvents: "none" }} />
    <Vineta fuerza={vineta} />
    <Grano f={f} opacidad={0.08} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 170px rgba(0,0,0,0.55), inset 6px 0 30px rgba(255,0,40,0.05), inset -6px 0 30px rgba(0,180,255,0.06)", pointerEvents: "none" }} />
  </>
);

// ------------------------------------------------------------------ planos
// el autobús cruza la noche bajo la lluvia
const Noche: Dibujo = ({ f }) => {
  const D = dur("noche");
  return (
    <AbsoluteFill style={{ background: "#03050a" }}>
      <Mov f={f} rango={[0, D]} de={[60, 0, 1.0]} a={[-60, -20, 1.06]} temblor={2}>
        <Lienzo fondo="#03050a">
          <rect width="1080" height="1920" fill="#060a12" />
          {Array.from({ length: 4 }, (_, i) => (
            <ellipse key={i} cx={((i * 360 + f) % 1500) - 200} cy={300 + i * 120} rx="420" ry="80" fill="#141c2c" opacity="0.7" style={{ filter: "blur(30px)" }} />
          ))}
          <rect y="1180" width="1080" height="740" fill="#0e1218" />
          <rect y="1180" width="1080" height="10" fill="#2a3038" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={((i * 180 - f * 14) % 1440) + 1440 - 360} y="1500" width="100" height="10" fill="#d8c98a" opacity="0.7" />
          ))}
          <g transform={`translate(${lerp(f, [0, D], [240, 420])} 1500) scale(0.8)`}>
            <BusLateral f={f} />
          </g>
          <Lluvia f={f} n={160} opacidad={0.38} semilla="busn" />
        </Lienzo>
      </Mov>
      <Relampago f={f} en={Math.round(D * 0.5)} />
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// cocheras: el jefe, mayor, con las llaves en la mano
const Jefe: Dibujo = ({ f }) => {
  const D = dur("jefe");
  return (
    <AbsoluteFill style={{ background: "#0a0c10" }}>
      <Mov f={f} rango={[0, D]} de={[0, 60, 1.0]} a={[0, 0, 1.15]} temblor={1}>
        <Lienzo fondo="#0a0c10">
          <rect width="1080" height="1920" fill="#14181e" />
          {/* frente de un autobús aparcado al fondo */}
          <g transform="translate(540 1180)">
            <rect x="-340" y="-700" width="680" height="700" rx="40" fill="#c9ced4" />
            <rect x="-300" y="-660" width="600" height="320" rx="20" fill="#0a0e14" />
            <rect x="-300" y="-700" width="600" height="40" fill="#141414" />
            <text x="0" y="-670" textAnchor="middle" fontFamily="'DejaVu Sans Mono', monospace" fontWeight="700" fontSize="28" fill="#ffa02a">N14 NOCTURNO</text>
            {[-250, 250].map((hx) => (
              <circle key={hx} cx={hx} cy="-140" r="34" fill="#fff4cf" opacity="0.85" style={{ filter: "drop-shadow(0 0 20px #fff0c0)" }} />
            ))}
            <rect x="-340" y="-80" width="680" height="80" fill="#2a2e34" />
          </g>
          {/* tubos fluorescentes */}
          {[260, 540, 820].map((x) => (
            <rect key={x} x={x - 90} y="160" width="180" height="16" rx="6" fill="#f2f8ff" opacity={0.7 + 0.3 * (random(`fl${x}${Math.floor(f / 4)}`) < 0.06 ? 0.2 : 1)} />
          ))}
          <path d="M0 1180 L1080 1180 L1080 1920 L0 1920 Z" fill="#20242a" />
          <rect x="300" y="1180" width="480" height="520" fill="#c9ced4" opacity="0.06" />
          {/* el jefe de cocheras */}
          <PersonaRealista id="jefe" x={540} y={1780} escala={1.75} ropa="#34404e" pantalon="#22262c" piel="#c99a78" pelo="#8a8580" mayor bigote f={f} />
          {/* llavero en su mano */}
          <g transform={`translate(${540 + 150} ${1780 - 450}) rotate(${Math.sin(f / 6) * 14})`}>
            <circle r="26" fill="none" stroke="#c9ccd1" strokeWidth="6" />
            {[-30, 10, 45].map((a, i) => (
              <rect key={i} x="-6" y="24" width="12" height="70" rx="4" fill={i === 1 ? "#c9a43e" : "#b4b8be"} transform={`rotate(${a})`} />
            ))}
          </g>
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 45% at 50% 45%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.75) 100%)" }} />
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// la hoja de ruta en el salpicadero, con la regla escrita a mano en rojo
const PARADAS = ["01  Estación Central", "02  Plaza Mayor", "…", "12  Polígono Norte", "13  Gasolinera", "14  Ctra. Vieja km 21", "15  Cocheras"];
const Regla: Dibujo = ({ f }) => {
  const D = dur("regla");
  const escrito = lerp(f, [10, D * 0.8], [0, 1]);
  const lineas = ["¡En la 14", "NO ABRAS!", "Pase lo que pase"];
  const total = lineas.join("").length;
  let quedan = escrito * total;
  return (
    <AbsoluteFill style={{ background: "#0a0c10" }}>
      <Mov f={f} rango={[0, D]} de={[0, 100, 1.1]} a={[-40, -60, 1.28]} temblor={2}>
        <Lienzo fondo="#0a0c10">
          <rect width="1080" height="1920" fill="#1c1f24" />
          <g transform="translate(140 300) rotate(-3)">
            <rect width="800" height="1180" rx="20" fill="#3a3a3a" />
            <rect x="320" y="-30" width="160" height="70" rx="12" fill="#8a9098" />
            <rect x="30" y="50" width="740" height="1100" fill="#efe9dc" />
            <text x="400" y="130" textAnchor="middle" fontFamily="'DejaVu Sans Mono', monospace" fontWeight="700" fontSize="38" fill="#1a1a1a">LÍNEA N14 · NOCTURNA</text>
            <rect x="60" y="150" width="680" height="3" fill="#1a1a1a" />
            {PARADAS.map((p, i) => (
              <g key={i}>
                {p.startsWith("14") && <rect x="56" y={192 + i * 70} width="640" height="52" fill="#f2d24a" opacity="0.5" />}
                <text x="70" y={230 + i * 70} fontFamily="'DejaVu Sans Mono', monospace" fontSize="34" fill="#22222a">
                  {p}
                </text>
              </g>
            ))}
            {/* anotación a mano, en rojo */}
            <ellipse cx="380" cy={218 + 5 * 70} rx="350" ry="48" fill="none" stroke="#b01c1c" strokeWidth="6" strokeDasharray={`${escrito * 2400} 3000`} />
            {lineas.map((l, i) => {
              const t = l.slice(0, Math.max(0, Math.floor(quedan)));
              quedan -= l.length;
              return (
                <text key={i} x="110" y={820 + i * 100} fontFamily="'Caveat', 'DejaVu Sans', cursive" fontWeight="700" fontSize={i < 2 ? 92 : 64} fill="#b01c1c" transform={`rotate(-4 110 ${820 + i * 100})`}>
                  {t}
                </text>
              );
            })}
          </g>
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 45% at 45% 40%, rgba(255,230,180,0.12), rgba(0,0,0,0) 70%)" }} />
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// la carretera vieja: ni una casa; la marquesina, a lo lejos
const Ruta: Dibujo = ({ f }) => {
  const D = dur("ruta");
  return (
    <AbsoluteFill style={{ background: "#03050a" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, 0, 1.08]}>
        <Lienzo fondo="#03050a">
          <Carretera f={f} avance={f * 0.5} horizonte={900} marquesina={{ d: 70 - f * 0.08 }} />
          <Lluvia f={f} n={120} opacidad={0.3} semilla="busr" />
        </Lienzo>
      </Mov>
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// el autobús vacío a las tres de la mañana
const Vacio: Dibujo = ({ f }) => {
  const D = dur("vacio");
  const tubo = random(`vt${Math.floor(f / 4)}`) < 0.08 ? 0.2 : 1;
  return (
    <AbsoluteFill style={{ background: "#14161a" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, 30, 1.12]} temblor={3}>
        <Lienzo fondo="#14161a">
          <Interior f={f} parpadeo={tubo} />
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "#000", opacity: (1 - tubo) * 0.35 }} />
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// limpiaparabrisas y lluvia: casi no se ve la carretera
const LluviaPlano: Dibujo = ({ f }) => (
  <AbsoluteFill style={{ background: "#03050a" }}>
    <Mov f={f} rango={[0, dur("lluvia")]} de={[0, 0, 1.0]} a={[0, 0, 1.06]} temblor={3}>
      <Lienzo fondo="#03050a">
        <Cabina f={f} avance={f * 0.9} />
      </Lienzo>
    </Mov>
    <Acabado f={f} />
  </AbsoluteFill>
);

// la marquesina de la parada 14 aparece entre la lluvia
const Parada: Dibujo = ({ f }) => {
  const D = dur("parada");
  return (
    <AbsoluteFill style={{ background: "#03050a" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[-60, 40, 1.15]} temblor={2}>
        <Lienzo fondo="#03050a">
          <Cabina f={f} avance={f * 0.6} marquesina={{ d: lerp(f, [0, D], [40, 18]), mujer: true }} />
        </Lienzo>
      </Mov>
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// la mujer bajo la marquesina, empapada, deslumbrada por los faros
const MujerPlano: Dibujo = ({ f }) => {
  const D = dur("mujer");
  return (
    <AbsoluteFill style={{ background: "#03050a" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, 120, 1.3]} temblor={1}>
        <Lienzo fondo="#03050a">
          <rect width="1080" height="1920" fill="#05080e" />
          <rect y="1500" width="1080" height="420" fill="#141a22" />
          <g transform="translate(540 1560) scale(1.5)">
            <Marquesina f={f} mujer />
          </g>
          {/* gotas que caen de su pelo */}
          {[0, 1, 2, 3].map((k) => {
            const p = ((f + k * 8) % 24) / 24;
            return <ellipse key={k} cx={600 + k * 14} cy={1100 + p * 440} rx="3" ry="7" fill="#c9d8ee" opacity={0.7 * (1 - p)} />;
          })}
          <Lluvia f={f} n={150} opacidad={0.4} semilla="busm" />
        </Lienzo>
      </Mov>
      {/* faros del autobús que se acercan */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 40% at 50% 85%, rgba(255,242,204,${lerp(f, [0, D], [0.1, 0.3])}), rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} />
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// el letrero de PARADA SOLICITADA se enciende solo
const Timbre: Dibujo = ({ f }) => {
  const D = dur("timbre");
  const t = TIMBRE();
  const on = f >= t;
  return (
    <AbsoluteFill style={{ background: "#0a0c10" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.1]} a={[0, 0, on ? 1.3 : 1.15]} temblor={on ? 4 : 1}>
        <Lienzo fondo="#0a0c10">
          <rect width="1080" height="1920" fill="#1c1f24" />
          <rect x="140" y="640" width="800" height="300" rx="30" fill="#0a0c10" stroke="#3a3e44" strokeWidth="10" />
          <text x="540" y="770" textAnchor="middle" fontFamily="'DejaVu Sans Mono', monospace" fontWeight="700" fontSize="74" fill={on ? "#ff3a2a" : "#3a1410"} style={on ? { filter: "drop-shadow(0 0 16px #ff2a1a)" } : undefined}>
            PARADA
          </text>
          <text x="540" y="860" textAnchor="middle" fontFamily="'DejaVu Sans Mono', monospace" fontWeight="700" fontSize="74" fill={on ? "#ff3a2a" : "#3a1410"} style={on ? { filter: "drop-shadow(0 0 16px #ff2a1a)" } : undefined}>
            SOLICITADA
          </text>
          {on && <ellipse cx="540" cy="790" rx="520" ry="220" fill="#ff2a1a" opacity="0.12" />}
          {/* pulsador en la barra amarilla */}
          <rect x="500" y="1100" width="80" height="820" rx="40" fill="#e6b820" />
          <rect x="470" y="1300" width="140" height="200" rx="30" fill="#c0262c" />
          <circle cx="540" cy="1400" r="44" fill={on ? "#ff6a5a" : "#8a1a1a"} style={on ? { filter: "drop-shadow(0 0 14px #ff3a2a)" } : undefined} />
          <text x="540" y="1560" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="34" fill="#efe9dc">STOP</text>
        </Lienzo>
      </Mov>
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// la cámara interior: no hay nadie
const Nadie: Dibujo = ({ f }) => (
  <CamaraSeguridad f={f} etiqueta="CAM 2 · INTERIOR · N14" inicio="03:00:41" modo="DIRECTO" saltos={[0]}>
    <Mov f={f} rango={[0, dur("nadie")]} de={[0, 0, 1.0]} a={[0, 40, 1.15]}>
      <Lienzo>
        <Interior f={f} />
      </Lienzo>
    </Mov>
  </CamaraSeguridad>
);

// su mano va sola hacia el botón de las puertas, temblando
const Mano: Dibujo = ({ f }) => {
  const D = dur("mano");
  const acerca = lerp(f, [0, D * 0.85], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#0a0c10" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.05]} a={[0, 0, 1.2]} temblor={2}>
        <Lienzo fondo="#0a0c10">
          <rect width="1080" height="1920" fill="#1c1f24" />
          <rect x="160" y="560" width="760" height="700" rx="30" fill="#2a2e34" stroke="#3a3e44" strokeWidth="8" />
          {[["PUERTA 1", 760], ["PUERTA 2", 1000]].map(([t, y], i) => (
            <g key={i}>
              <circle cx="420" cy={y as number} r="90" fill="#141414" />
              <circle cx="420" cy={y as number} r="74" fill={i === 0 ? "#2a8a3a" : "#2a6a8a"} />
              <circle cx="400" cy={(y as number) - 20} r="30" fill="#fff" opacity="0.18" />
              <text x="560" y={(y as number) + 14} fontFamily="Inter, sans-serif" fontWeight="800" fontSize="42" fill="#efe9dc">
                {t}
              </text>
            </g>
          ))}
          <ManoRealista id="mPuerta" x={interpolate(acerca, [0, 1], [900, 560])} y={interpolate(acerca, [0, 1], [1850, 1070])} escala={1.25} giro={-28} pose="senalar" manga={UNIFORME} temblor={2.4} f={f} />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.88} />
    </AbsoluteFill>
  );
};

// acelera: el volante tiembla y la parada pasa de largo a la derecha
const Acelero: Dibujo = ({ f }) => {
  const D = dur("acelero");
  const av = 20 + f * 2.2;
  return (
    <AbsoluteFill style={{ background: "#03050a" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, 0, 1.04]} temblor={7}>
        <Lienzo fondo="#03050a">
          <Cabina f={f} avance={av} marquesina={{ d: lerp(f, [0, D * 0.7], [16, 1.4]), mujer: true }} giroVolante={Math.sin(f / 3) * 3} aprieta={1} />
        </Lienzo>
      </Mov>
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// retrovisor lateral: la parada se aleja... con ella girando la cabeza
const Retrovisor: React.FC<{ f: number; d: number; mujer: boolean; giro: number }> = ({ f, d, mujer, giro }) => (
  <Lienzo fondo="#05070c">
    <defs>
      <clipPath id="espejoLat">
        <rect x="160" y="520" width="760" height="900" rx="80" />
      </clipPath>
    </defs>
    <rect width="1080" height="1920" fill="#0a0e14" />
    <Lluvia f={f} n={120} opacidad={0.3} semilla="retl" />
    {/* carcasa del espejo */}
    <rect x="130" y="490" width="820" height="960" rx="100" fill="#141414" />
    <g clipPath="url(#espejoLat)">
      <g transform="translate(1080 0) scale(-1 1)">
        <rect width="1080" height="1920" fill="#060a12" />
        <rect y="1100" width="1080" height="400" fill="#141a22" />
        {/* carretera que se aleja */}
        <polygon points="300,1420 780,1420 560,1100 520,1100" fill="#1a2028" />
        {Array.from({ length: 6 }, (_, i) => {
          const t = ((i / 6 + f / 60) % 1);
          return <rect key={i} x={540 - 6 * (1 - t)} y={1100 + t * 320} width={12 * (1 - t) + 2} height={30 * (1 - t) + 4} fill="#d8c98a" opacity="0.7" />;
        })}
        <g transform={`translate(${380 + d * 4} ${1150 + (60 / d) * 4}) scale(${Math.min(0.5, 6 / d)})`}>
          <Marquesina f={f} mujer={mujer} giro={giro} />
        </g>
        <ellipse cx="540" cy="1100" rx="400" ry="80" fill="#ff2a1a" opacity="0.08" />
      </g>
      <path d="M160 520 L520 520 L160 900 Z" fill="#fff" opacity="0.06" />
      {Array.from({ length: 20 }, (_, i) => (
        <circle key={i} cx={180 + random(`rg${i}`) * 720} cy={540 + random(`rh${i}`) * 860} r={4 + random(`ri${i}`) * 8} fill="#dfe9f5" opacity="0.25" />
      ))}
    </g>
    <text x="540" y="1400" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="22" fill="#cfd5de" opacity="0.6">
      LOS OBJETOS ESTÁN MÁS CERCA DE LO QUE PARECEN
    </text>
  </Lienzo>
);
const RetrovisorPlano: Dibujo = ({ f }) => {
  const D = dur("retrovisor");
  return (
    <AbsoluteFill style={{ background: "#05070c" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, 0, 1.12]} temblor={3}>
        <Retrovisor f={f} d={lerp(f, [0, D], [8, 30])} mujer giro={lerp(f, [0, D], [1, 0.4])} />
      </Mov>
      <Acabado f={f} />
    </AbsoluteFill>
  );
};
const VaciaPlano: Dibujo = ({ f }) => (
  <AbsoluteFill style={{ background: "#05070c" }}>
    <Mov f={f} rango={[0, dur("vacia")]} de={[0, 0, 1.12]} a={[0, 0, 1.25]} temblor={2}>
      <Retrovisor f={f} d={34} mujer={false} giro={0} />
    </Mov>
    <Acabado f={f} />
  </AbsoluteFill>
);

// espejo interior: refleja el pasillo del autobús (con ella sentada al fondo en el plano siguiente)
const EspejoInterior: React.FC<{ f: number; mujer: number }> = ({ f, mujer }) => (
  <Lienzo fondo="#03050a">
    <defs>
      <clipPath id="espejoInt">
        <rect x="90" y="620" width="900" height="560" rx="60" />
      </clipPath>
    </defs>
    <rect width="1080" height="1920" fill="#06090e" />
    {/* parabrisas oscuro con lluvia detrás del espejo */}
    <Lluvia f={f} n={100} opacidad={0.25} semilla="espi" />
    <rect x="510" y="380" width="60" height="260" fill="#141414" />
    <rect x="70" y="600" width="940" height="600" rx="70" fill="#141414" />
    <g clipPath="url(#espejoInt)">
      <g transform="translate(1080 110) scale(-1 1)">
        <Interior f={f} mujer={mujer} />
      </g>
      <path d="M90 620 L460 620 L90 980 Z" fill="#fff" opacity="0.05" />
    </g>
  </Lienzo>
);
const EspejoPlano: Dibujo = ({ f }) => (
  <AbsoluteFill style={{ background: "#03050a" }}>
    <Mov f={f} rango={[0, dur("espejo")]} de={[0, 0, 1.0]} a={[0, 0, 1.12]} temblor={2}>
      <EspejoInterior f={f} mujer={0} />
    </Mov>
    <Acabado f={f} />
  </AbsoluteFill>
);
const AsientoPlano: Dibujo = ({ f }) => {
  const D = dur("asiento");
  const t = en("asiento", "ella.");
  const visto = f >= t - 4;
  return (
    <AbsoluteFill style={{ background: "#03050a" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.12]} a={[-40, visto ? 260 : 120, visto ? 2.4 : 1.5]} temblor={visto ? 5 : 2}>
        <EspejoInterior f={f} mujer={visto ? 1 : 0} />
      </Mov>
      <Relampago f={f} en={t - 4} />
      <Acabado f={f} vineta={0.88} />
    </AbsoluteFill>
  );
};

// final: el autobús se pierde en la carretera oscura
const Final: Dibujo = ({ f }) => {
  const D = dur("final");
  return (
    <AbsoluteFill style={{ background: "#03050a" }}>
      <Lienzo fondo="#03050a">
        <rect width="1080" height="1920" fill="#060a12" />
        <rect y="1180" width="1080" height="740" fill="#0e1218" />
        <g transform={`translate(${lerp(f, [0, D], [480, 1250])} 1500) scale(${lerp(f, [0, D], [0.95, 0.4])})`}>
          <BusLateral f={f} />
          {/* silueta en la última ventanilla */}
          <g transform="translate(-440 -300) scale(0.32)">
            <Mujer id="mFin" x={0} y={0} escala={1} giro={1} f={f} />
          </g>
        </g>
        <Lluvia f={f} n={160} opacidad={0.38} semilla="busf" />
      </Lienzo>
      <Acabado f={f} />
      <Iris f={f} rango={[D - 44, D - 4]} x={50} y={60} />
    </AbsoluteFill>
  );
};

export const DIBUJOS: Record<Ilustracion, Dibujo> = {
  noche: Noche,
  jefe: Jefe,
  regla: Regla,
  ruta: Ruta,
  vacio: Vacio,
  lluvia: LluviaPlano,
  parada: Parada,
  mujer: MujerPlano,
  timbre: Timbre,
  nadie: Nadie,
  mano: Mano,
  acelero: Acelero,
  retrovisor: RetrovisorPlano,
  vacia: VaciaPlano,
  espejo: EspejoPlano,
  asiento: AsientoPlano,
  final: Final,
};
