import React from "react";
import { AbsoluteFill, random } from "remotion";
import { CamaraSeguridad } from "../comun/Terror/Camara";
import { Grano, Iris, Lienzo, Lluvia, Mov, Polvo, Relampago, Vineta, lerp } from "../comun/Terror/Efectos";
import { Mujer } from "../comun/Terror/Mujer";
import { Dibujo } from "../comun/tipos";
import { SALTOS_GIRA, TIMBRES } from "./efectos";
import { dur, en, Ilustracion } from "./escenas";
import { Cabina, Edificio, PantallaLED, Porteria } from "./Vistas";

const Acabado: React.FC<{ f: number; vineta?: number }> = ({ f, vineta = 0.8 }) => (
  <>
    <Vineta fuerza={vineta} />
    <Grano f={f} />
  </>
);

// enfoque de cámara real: el plano entra desenfocado y se enfoca en unos frames
export const Enfoque: React.FC<{ f: number; children: React.ReactNode; frames?: number; desde?: number }> = ({ f, children, frames = 10, desde = 10 }) => (
  <AbsoluteFill style={{ filter: `blur(${lerp(f, [0, frames], [desde, 0])}px)` }}>{children}</AbsoluteFill>
);

// gotas grandes y desenfocadas delante del objetivo (lluvia de primer plano)
export const GotasObjetivo: React.FC<{ f: number; n?: number }> = ({ f, n = 14 }) => (
  <AbsoluteFill style={{ filter: "blur(3px)" }}>
    <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
      {Array.from({ length: n }, (_, i) => {
        const x = random(`go${i}`) * 1080;
        const y = (random(`gy${i}`) * 1920 + f * (1 + random(`gv${i}`) * 3)) % 1920;
        return <ellipse key={i} cx={x} cy={y} rx={10 + random(`gr${i}`) * 16} ry={14 + random(`gr${i}`) * 20} fill="#cfe0f5" opacity="0.14" />;
      })}
    </svg>
  </AbsoluteFill>
);

// la mujer dentro de la cabina vista desde la cámara: p 0 = al fondo, 1 = justo debajo de la cámara
const MujerCabina: React.FC<{ f: number; p: number; giro: number; ojos?: number; mira?: number }> = ({ f, p, giro, ojos = 0, mira = 0 }) => (
  <Mujer x={lerp(p, [0, 1], [640, 540])} y={lerp(p, [0, 1], [1270, 1700])} escala={lerp(p, [0, 1], [0.95, 1.75])} giro={giro} ojos={ojos} mira={mira} cabeza={mira * -8} f={f} />
);

// ------------------------------------------------------------------ planos
// grúa: de la farola a la azotea, contando plantas, con un coche que barre la fachada con los faros
const EdificioPlano: Dibujo = ({ f }) => {
  const D = dur("edificio");
  const barrido = lerp(f, [D * 0.25, D * 0.75], [-400, 1500]);
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[0, D]} de={[0, -520, 1.5]} a={[0, 380, 1.32]} temblor={2}>
        <Lienzo>
          <Edificio f={f} />
          <rect x={barrido - 200} y="0" width="200" height="1920" fill="#fff6dc" opacity="0.06" transform={`skewX(-20)`} />
          <Lluvia f={f} n={150} opacidad={0.35} semilla="p13a" />
        </Lienzo>
      </Mov>
      <GotasObjetivo f={f} />
      <Relampago f={f} en={6} />
      <Acabado f={f} vineta={0.75} />
    </AbsoluteFill>
  );
};

// la portería: travelling hacia el mostrador, el monitor y la nota
const MostradorPlano: Dibujo = ({ f }) => {
  const D = dur("mostrador");
  return (
    <AbsoluteFill>
      <Enfoque f={f}>
        <Mov f={f} rango={[0, D]} de={[0, -120, 1.0]} a={[180, -620, 1.5]} temblor={3}>
          <Lienzo>
            <Porteria f={f} />
            <Polvo f={f} n={50} color="#ffe9b8" />
            {/* la nota amarilla pegada en el borde del mostrador */}
            <g transform="translate(470 1600) rotate(-6)">
              <rect width="150" height="140" fill="#f1d74e" />
              <rect width="150" height="22" fill="#d9bd3a" />
              {[44, 70, 96].map((y) => (
                <path key={y} d={`M18 ${y} q30 -8 60 0 t56 0`} stroke="#2a2a6a" strokeWidth="5" fill="none" />
              ))}
            </g>
          </Lienzo>
        </Mov>
      </Enfoque>
      <Acabado f={f} vineta={0.8} />
    </AbsoluteFill>
  );
};

// la nota de cerca, escrita a mano; la lámpara del mostrador parpadea
const LINEAS_NOTA = ["Si el ascensor", "sube a la", "planta 13,", "NO lo llames."];
const NotaPlano: Dibujo = ({ f }) => {
  const D = dur("nota");
  const visibles = lerp(f, [4, D * 0.8], [0, LINEAS_NOTA.join("").length], (t) => t);
  let quedan = visibles;
  return (
    <AbsoluteFill style={{ background: "#120c07" }}>
      <Mov f={f} rango={[0, D]} de={[0, 40, 1.05]} a={[-20, -40, 1.22]} temblor={2}>
        <Lienzo fondo="#1a110a">
          <defs>
            <linearGradient id="madera" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#5a3a22" />
              <stop offset="1" stopColor="#2c1a0e" />
            </linearGradient>
            <radialGradient id="lampara" cx="0.5" cy="0.4" r="0.6">
              <stop offset="0" stopColor="#ffd890" stopOpacity="0.35" />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1080" height="1920" fill="url(#madera)" />
          {Array.from({ length: 30 }, (_, i) => (
            <path key={i} d={`M0 ${i * 70 + random(`vm${i}`) * 30} C300 ${i * 70 + 30} 700 ${i * 70 - 20} 1080 ${i * 70 + 10}`} stroke="#000" strokeOpacity="0.15" strokeWidth="3" fill="none" />
          ))}
          {/* bolígrafo */}
          <g transform="translate(820 1450) rotate(-35)">
            <rect x="-14" y="-260" width="28" height="420" rx="12" fill="#1f3c8a" />
            <path d="M-14 160 L0 210 L14 160 Z" fill="#c9ccd1" />
          </g>
          <g transform="translate(540 960) rotate(-4)">
            <rect x="-330" y="-330" width="660" height="660" fill="#000" opacity="0.35" transform="translate(16 20)" />
            <rect x="-330" y="-330" width="660" height="660" fill="#f1d74e" />
            <rect x="-330" y="-330" width="660" height="70" fill="#dcc03c" />
            <path d="M-330 330 L-250 330 L-330 250 Z" fill="#c9ae34" />
            {LINEAS_NOTA.map((l, i) => {
              const txt = l.slice(0, Math.max(0, Math.floor(quedan)));
              quedan -= l.length;
              return (
                <text key={i} x="-285" y={-140 + i * 120} fontFamily="'Caveat', 'DejaVu Sans', cursive" fontWeight="700" fontSize={i === 3 ? 84 : 74} fill={i === 3 ? "#b01c1c" : "#22224f"}>
                  {txt}
                </text>
              );
            })}
            {visibles >= LINEAS_NOTA.join("").length - 1 && <path d="M-270 270 C-100 250 100 290 260 262" stroke="#b01c1c" strokeWidth="9" fill="none" />}
          </g>
          <rect width="1080" height="1920" fill="url(#lampara)" />
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "#000", opacity: Math.floor(f / 3) % 37 === 5 ? 0.4 : 0 }} />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// botonera de la cabina: la cámara sube despacio de la 1 a la 12... y encima, el hueco de la 13 rayado
const PanelPlano: Dibujo = ({ f }) => {
  const D = dur("panel");
  const filas = [
    [11, 12],
    [9, 10],
    [7, 8],
    [5, 6],
    [3, 4],
    [1, 2],
  ];
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[0, D * 0.85]} de={[0, -700, 1.35]} a={[0, 560, 1.35]} temblor={2}>
        <Lienzo fondo="#5d636b">
          <defs>
            <linearGradient id="cepillado" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7d848d" />
              <stop offset="0.5" stopColor="#b9c0c8" />
              <stop offset="1" stopColor="#737a83" />
            </linearGradient>
          </defs>
          <rect width="1080" height="1920" fill="url(#cepillado)" />
          {Array.from({ length: 90 }, (_, i) => (
            <path key={i} d={`M0 ${i * 22} L1080 ${i * 22 + 4}`} stroke="#fff" strokeOpacity="0.05" strokeWidth="2" />
          ))}
          <rect x="300" y="160" width="480" height="1660" rx="20" fill="#9aa1aa" stroke="#5a6068" strokeWidth="8" />
          {/* hueco de la 13: tornillos, rayones y un 13 medio borrado */}
          <g transform="translate(540 300)">
            {[[-90, -40], [90, -40], [-90, 40], [90, 40]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="8" fill="#5a6068" />
            ))}
            {Array.from({ length: 14 }, (_, i) => (
              <path key={i} d={`M${-80 + random(`r${i}`) * 160} ${-50 + random(`s${i}`) * 100} l${30 + random(`t${i}`) * 60} ${-20 + random(`u${i}`) * 40}`} stroke="#4a4f56" strokeWidth="3" />
            ))}
            <text x="0" y="26" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="80" fill="#5a6068" opacity="0.35">
              13
            </text>
          </g>
          {filas.map((fila, r) =>
            fila.map((n, c) => {
              const cx = 440 + c * 200;
              const cy = 520 + r * 210;
              return (
                <g key={n}>
                  <circle cx={cx} cy={cy} r="74" fill="#5a6068" />
                  <circle cx={cx} cy={cy} r="64" fill="#e9ecef" />
                  <circle cx={cx} cy={cy} r="64" fill="none" stroke="#fff" strokeWidth="4" strokeOpacity="0.6" />
                  <text x={cx} y={cy + 24} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="66" fill="#2a2f36">
                    {n}
                  </text>
                </g>
              );
            }),
          )}
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// planta que marca el panel en "reloj": 1 → 9 mientras sube
const plantaSubiendo = (f: number, D: number, desde: number) => {
  const p = lerp(f, [desde, D], [1, 9.99], (t) => t);
  return String(Math.floor(p));
};

const RelojPlano: Dibujo = ({ f }) => {
  const D = dur("reloj");
  const arranca = en("reloj", "ascensor");
  const numero = f < arranca ? "1" : plantaSubiendo(f, D, arranca);
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[0, D]} de={[0, -500, 1.4]} a={[0, -200, 1.15]} temblor={2}>
        <Lienzo>
          <Porteria f={f} numero={numero} flecha={f >= arranca ? 1 : 0} reloj="02:17" />
          <Polvo f={f} n={40} color="#ffe9b8" />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// el panel LED muy cerca: 10, 11, 12 al ritmo de la voz
export const LEDGrande: React.FC<{ f: number; numero: string; flecha: number; brillo?: number; temblor?: number }> = ({ f, numero, flecha, brillo = 1, temblor = 2 }) => (
  <Mov f={f} rango={[0, 100]} de={[0, 0, 1]} a={[0, 0, 1]} temblor={temblor}>
    <Lienzo fondo="#05030a">
      <rect width="1080" height="1920" fill="#1a1612" />
      <rect x="0" y="1150" width="1080" height="770" fill="#2a2620" />
      {/* reflejo rojo en el acero del marco */}
      <rect x="140" y="1080" width="800" height="900" fill="#8b9097" />
      <rect x="180" y="1080" width="720" height="900" fill="#9aa1aa" />
      <rect x="538" y="1080" width="4" height="900" fill="#4b5058" />
      <rect x="230" y="1080" width="24" height="900" fill="#fff" opacity="0.12" />
      <ellipse cx="540" cy="1120" rx="420" ry="80" fill="#ff3b2f" opacity={0.12 * brillo} />
      <PantallaLED x={540} y={880} escala={3.6} numero={numero} flecha={flecha} brillo={brillo} f={f} />
      <ellipse cx="540" cy="880" rx="520" ry="260" fill="#ff3b2f" opacity={0.06 * brillo} />
    </Lienzo>
  </Mov>
);

const SubePlano: Dibujo = ({ f }) => {
  const n = f >= en("sube", "doce…") ? "12" : f >= en("sube", "once…") ? "11" : "10";
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[0, dur("sube")]} de={[0, 0, 1.0]} a={[0, 0, 1.18]}>
        <LEDGrande f={f} numero={n} flecha={1} />
      </Mov>
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

const TrecePlano: Dibujo = ({ f }) => {
  const t = en("trece", "trece.") - 2;
  const glitch = f >= t && f < t + 8;
  const numero = f < t ? "12" : glitch && f % 2 ? "1?" : "13";
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[t, t + 6]} de={[0, 0, 1.15]} a={[0, 0, 1.45]} temblor={f >= t ? 8 : 2}>
        <AbsoluteFill style={{ transform: `translateX(${glitch ? (random(`tg${f}`) - 0.5) * 80 : 0}px)` }}>
          <LEDGrande f={f} numero={numero} flecha={f < t ? 1 : 0} brillo={glitch ? 0.4 + random(`b${f}`) * 0.6 : 1} temblor={0} />
        </AbsoluteFill>
      </Mov>
      <AbsoluteFill style={{ background: "#ff0000", opacity: glitch ? 0.12 : 0, mixBlendMode: "screen" }} />
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// la cámara del ascensor: la mujer al fondo, de espaldas
const CamPlano: Dibujo = ({ f }) => (
  <CamaraSeguridad f={f} etiqueta="CAM 05 · ASCENSOR · P13" inicio="02:17:41" modo="DIRECTO" saltos={[0]}>
    <Mov f={f} rango={[0, dur("cam")]} de={[0, 0, 1.0]} a={[-60, -160, 1.25]}>
      <Lienzo>
        <Cabina f={f} mujer={<MujerCabina f={f} p={0} giro={0} />} />
      </Lienzo>
    </Mov>
  </CamaraSeguridad>
);

// más cerca: no se mueve nada... salvo el fluorescente
const InmovilPlano: Dibujo = ({ f }) => (
  <CamaraSeguridad f={f} etiqueta="CAM 05 · ASCENSOR · P13" inicio="02:17:47" modo="DIRECTO" saltos={[0]}>
    <Mov f={f} rango={[0, dur("inmovil")]} de={[-120, -420, 1.7]} a={[-140, -520, 1.9]}>
      <Lienzo>
        <Cabina f={f} mujer={<MujerCabina f={f} p={0} giro={0} />} />
      </Lienzo>
    </Mov>
  </CamaraSeguridad>
);

const BajaPlano: Dibujo = ({ f }) => {
  const D = dur("baja");
  const arranca = en("baja", "bajar.") - 6;
  const p = f < arranca ? 13 : Math.max(10, Math.round(lerp(f, [arranca, D], [13, 10], (t) => t)));
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.3]} a={[0, 0, 1.0]}>
        <LEDGrande f={f} numero={String(p)} flecha={f >= arranca ? -1 : 0} />
      </Mov>
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// en cada salto de imagen ella está más girada y más cerca de la cámara
const GiraPlano: Dibujo = ({ f }) => {
  const D = dur("gira");
  const saltos = SALTOS_GIRA.map((p) => Math.round(p * D));
  const k = saltos.filter((s) => f >= s).length; // 0..5
  const giro = [0, 0.15, 0.32, 0.5, 0.7, 0.88][k];
  const p = [0, 0.08, 0.16, 0.25, 0.34, 0.42][k];
  const planta = 9 - k;
  return (
    <CamaraSeguridad f={f} etiqueta={`CAM 05 · ASCENSOR · P${planta}`} inicio="02:18:02" modo="DIRECTO" saltos={saltos}>
      <Mov f={f} rango={[0, D]} de={[0, -100, 1.1]} a={[-40, -260, 1.3]}>
        <Lienzo>
          <Cabina f={f} mujer={<MujerCabina f={f} p={p} giro={giro} />} />
        </Lienzo>
      </Mov>
    </CamaraSeguridad>
  );
};

const UnoPlano: Dibujo = ({ f }) => (
  <AbsoluteFill>
    <Mov f={f} rango={[0, dur("uno")]} de={[0, 0, 1.05]} a={[0, 0, 1.15]}>
      <LEDGrande f={f} numero="1" flecha={0} />
    </Mov>
    <Acabado f={f} vineta={0.9} />
  </AbsoluteFill>
);

// las puertas se abren delante del mostrador: luz que sale de la cabina vacía
const AbrePlano: Dibujo = ({ f }) => {
  const D = dur("abre");
  const t = en("abre", "puertas") - 2;
  const abierta = lerp(f, [t, t + 30], [0, 1]);
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[0, D]} de={[0, -300, 1.25]} a={[0, -380, 1.4]} temblor={3}>
        <Lienzo>
          <Porteria f={f} numero="1" abierta={abierta} />
          <path d={`M380 1320 L700 1320 L${700 + abierta * 260} 1920 L${380 - abierta * 260} 1920 Z`} fill="#fffbe6" opacity={abierta * 0.12} />
          <Polvo f={f} n={40} color="#fffbe6" />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// dentro de la cabina, de cerca: nada. El espejo solo refleja la portería oscura
const VacioPlano: Dibujo = ({ f }) => {
  const D = dur("vacio");
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, 40, 1.15]} temblor={4}>
        <Lienzo fondo="#1d1b18">
          <rect width="1080" height="1920" fill="#9a9384" />
          <rect x="0" y="0" width="1080" height="120" fill="#fffbe6" opacity={0.6 + 0.4 * Math.abs(Math.sin(f / 2.5))} />
          {/* espejo con la portería reflejada, oscura */}
          <rect x="140" y="260" width="800" height="900" fill="#2c2620" stroke="#c8ccd1" strokeWidth="12" />
          <rect x="420" y="560" width="240" height="600" fill="#0e0c0a" />
          <rect x="140" y="1000" width="800" height="160" fill="#4a3220" />
          <path d="M140 260 L400 260 L140 640 Z" fill="#fff" opacity="0.07" />
          <rect x="60" y="1240" width="960" height="22" rx="11" fill="#d4d8dd" />
          <path d="M0 1480 L1080 1480 L1080 1920 L0 1920 Z" fill="#5a5145" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M${i * 150} 1480 L${i * 200 - 160} 1920`} stroke="#4a4237" strokeWidth="4" />
          ))}
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "#000", opacity: random(`vf${Math.floor(f / 3)}`) < 0.08 ? 0.5 : 0 }} />
      <Acabado f={f} vineta={0.75} />
    </AbsoluteFill>
  );
};

// el monitor del mostrador: en la imagen de la cámara, ella sigue ahí dentro
const MonitorPlano: Dibujo = ({ f }) => {
  const D = dur("monitor");
  return (
    <AbsoluteFill style={{ background: "#0b0907" }}>
      <Mov f={f} rango={[0, D]} de={[0, 60, 1.0]} a={[0, 0, 1.18]} temblor={2}>
        <AbsoluteFill>
          <Lienzo fondo="#0b0907">
            <rect width="1080" height="1920" fill="#1a1410" />
            <rect y="1500" width="1080" height="420" fill="#3a2717" />
            <rect y="1480" width="1080" height="30" fill="#5c412a" />
            {/* carcasa del monitor CRT */}
            <rect x="70" y="540" width="940" height="860" rx="40" fill="#2a2c30" />
            <rect x="100" y="570" width="880" height="800" rx="30" fill="#17181b" />
            <rect x="460" y="1400" width="160" height="90" fill="#2a2c30" />
            <circle cx="900" cy="1370" r="10" fill="#6dff9b" />
          </Lienzo>
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 130 / 1080 * 100 + "%", top: 600 / 1920 * 100 + "%", width: 820 / 1080 * 100 + "%", height: 740 / 1920 * 100 + "%", borderRadius: 40, overflow: "hidden" }}>
          <CamaraSeguridad f={f} etiqueta="CAM 05 · ASCENSOR · P1" inicio="02:18:31" modo="DIRECTO" saltos={[0, Math.round(D * 0.6)]} mini>
            <Lienzo>
              <Cabina f={f} mujer={<MujerCabina f={f} p={0.5} giro={0.95} />} />
            </Lienzo>
          </CamaraSeguridad>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)" }} />
        </div>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 50%, rgba(80,255,150,0.08), rgba(0,0,0,0) 70%)" }} />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// ella justo debajo de la cámara, levantando la cara hacia el objetivo
const MirandoPlano: Dibujo = ({ f }) => {
  const D = dur("mirando");
  const t = en("mirando", "mí.");
  return (
    <CamaraSeguridad f={f} etiqueta="CAM 05 · ASCENSOR · P1" inicio="02:18:36" modo="DIRECTO" saltos={[0, t]}>
      <Mov f={f} rango={[0, D]} de={[-50, 470, 2.0]} a={[-60, f >= t ? 700 : 560, f >= t ? 2.9 : 2.4]} temblor={f >= t ? 6 : 1}>
        <Lienzo>
          <Cabina f={f} mujer={<MujerCabina f={f} p={0.75} giro={1} mira={lerp(f, [0, D * 0.6], [0, 1])} ojos={lerp(f, [t - 4, t + 2], [0, 1])} />} />
        </Lienzo>
      </Mov>
    </CamaraSeguridad>
  );
};

// teléfono de portería sonando: tiembla con cada timbrazo
const Telefono: React.FC<{ f: number; sonando: boolean; pantalla: string; rojo?: boolean }> = ({ f, sonando, pantalla, rojo = false }) => {
  const vib = sonando ? Math.sin(f * 2.4) * 4 : 0;
  return (
    <g transform={`translate(${540 + vib} 1050) rotate(${vib * 0.3})`}>
      <ellipse cx="0" cy="330" rx="420" ry="60" fill="#000" opacity="0.4" />
      <path d="M-380 320 L-300 -120 L300 -120 L380 320 Z" fill="#d8cdb4" />
      <path d="M-300 -120 L300 -120 L310 -60 L-310 -60 Z" fill="#c4b89c" />
      {/* auricular */}
      <g transform={`translate(0 ${sonando ? -8 - Math.abs(Math.sin(f * 2.4)) * 10 : -8})`}>
        <path d="M-360 -170 C-360 -280 360 -280 360 -170 L300 -110 C200 -170 -200 -170 -300 -110 Z" fill="#e4dac2" />
        <ellipse cx="-300" cy="-150" rx="70" ry="50" fill="#d0c5aa" />
        <ellipse cx="300" cy="-150" rx="70" ry="50" fill="#d0c5aa" />
      </g>
      {/* pantalla LCD */}
      <rect x="-230" y="-30" width="460" height="110" rx="10" fill="#1d2a1d" />
      <rect x="-216" y="-18" width="432" height="86" rx="6" fill={rojo ? "#3a0d0a" : "#9db88a"} />
      <text x="0" y="40" textAnchor="middle" fontFamily="'DejaVu Sans Mono', monospace" fontWeight="700" fontSize="44" fill={rojo ? "#ff4a3a" : "#1d2a1d"}>
        {pantalla}
      </text>
      {/* teclado */}
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={-150 + (i % 3) * 110} y={110 + Math.floor(i / 3) * 52} width="80" height="38" rx="8" fill="#f1ead8" stroke="#a89c80" strokeWidth="3" />
      ))}
      <circle cx="300" cy="120" r="16" fill={sonando && Math.floor(f / 6) % 2 ? "#ff2a2a" : "#5a1a1a"} />
    </g>
  );
};

const TelefonoPlano: Dibujo = ({ f }) => {
  const D = dur("telefono");
  const sonando = TIMBRES.some((p) => f >= p * D && f < p * D + 39);
  return (
    <AbsoluteFill>
      <Enfoque f={f} frames={8}>
        <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, 0, 1.12]} temblor={sonando ? 5 : 2}>
          <Lienzo fondo="#120c07">
            <rect width="1080" height="1920" fill="#2a1c10" />
            <rect y="1380" width="1080" height="540" fill="#4a3220" />
            <Telefono f={f} sonando={sonando} pantalla="LLAMADA INT." />
          </Lienzo>
        </Mov>
      </Enfoque>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

const LlamadaPlano: Dibujo = ({ f }) => {
  const D = dur("llamada");
  const t = en("llamada", "trece.");
  const glitch = f >= t && f < t + 6;
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[0, D]} de={[0, -60, 1.6]} a={[0, -60, f >= t ? 2.1 : 1.75]} temblor={f >= t ? 7 : 2}>
        <AbsoluteFill style={{ transform: `translateX(${glitch ? (random(`ll${f}`) - 0.5) * 70 : 0}px)` }}>
          <Lienzo fondo="#120c07">
            <rect width="1080" height="1920" fill="#2a1c10" />
            <Telefono f={f} sonando={f < D * 0.4} pantalla={f >= t ? "PLANTA 13" : "PLANTA ..."} rojo={f >= t} />
          </Lienzo>
        </AbsoluteFill>
      </Mov>
      <Relampago f={f} en={t} />
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// fuera, bajo la lluvia: encima de la azotea aparece una planta que no existe
const FinalPlano: Dibujo = ({ f }) => {
  const D = dur("final");
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[0, D * 0.6]} de={[0, 120, 1.25]} a={[0, 600, 1.55]}>
        <Lienzo>
          <Edificio f={f} trece={lerp(f, [D * 0.15, D * 0.45], [0, 1])} />
          <Lluvia f={f} n={160} opacidad={0.36} semilla="p13f" />
        </Lienzo>
      </Mov>
      <GotasObjetivo f={f} />
      <Acabado f={f} />
      <Iris f={f} rango={[D - 42, D - 4]} x={58} y={44} />
    </AbsoluteFill>
  );
};

export const DIBUJOS: Record<Ilustracion, Dibujo> = {
  edificio: EdificioPlano,
  mostrador: MostradorPlano,
  nota: NotaPlano,
  panel: PanelPlano,
  reloj: RelojPlano,
  sube: SubePlano,
  trece: TrecePlano,
  cam: CamPlano,
  inmovil: InmovilPlano,
  baja: BajaPlano,
  gira: GiraPlano,
  uno: UnoPlano,
  abre: AbrePlano,
  vacio: VacioPlano,
  monitor: MonitorPlano,
  mirando: MirandoPlano,
  telefono: TelefonoPlano,
  llamada: LlamadaPlano,
  final: FinalPlano,
};

