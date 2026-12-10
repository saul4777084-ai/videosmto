import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { CamaraSeguridad } from "../comun/Terror/Camara";
import { Grano, Lienzo, Mov, Vineta, lerp } from "../comun/Terror/Efectos";
import { ManoRealista } from "../comun/Terror/ManoRealista";
import { Mujer } from "../comun/Terror/Mujer";
import { PersonaRealista } from "../comun/Terror/PersonaRealista";
import { Dibujo } from "../comun/tipos";
import { dur, en, Ilustracion } from "./escenas";
import { Cuarto, FotoAbuela, Mesa, Movilfono, PANTALLA, Receptor, Salon, Vela } from "./Vistas";

export const LETRA_MANO = "'Caveat', 'DejaVu Sans', cursive";

// etalonaje frío, viñeta, grano y aberración en los bordes
export const Acabado: React.FC<{ f: number; vineta?: number; frio?: number }> = ({ f, vineta = 0.8, frio = 1 }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(rgba(30,60,90,0.18), rgba(5,12,20,0.32))", mixBlendMode: "multiply", opacity: frio, pointerEvents: "none" }} />
    <Vineta fuerza={vineta} />
    <Grano f={f} opacidad={0.08} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 170px rgba(0,0,0,0.55), inset 6px 0 30px rgba(255,0,40,0.05), inset -6px 0 30px rgba(0,180,255,0.06)", pointerEvents: "none" }} />
  </>
);

// balanceo de la cuna (grados)
export const meceo = (f: number, fuerza = 1) => Math.sin(f / 8.5) * 4.2 * fuerza;

// la imagen de la cámara del bebé dentro del receptor: un div sobre la pantalla del SVG
export const PantallaReceptor: React.FC<{ cx: number; cy: number; s: number; on: number; f: number; children: React.ReactNode; inicio?: string; saltos?: number[] }> = ({
  cx,
  cy,
  s,
  on,
  f,
  children,
  inicio = "03:10:04",
  saltos,
}) =>
  on > 0 ? (
    <div
      style={{
        position: "absolute",
        left: cx + PANTALLA.x * s,
        top: cy + PANTALLA.y * s,
        width: PANTALLA.w * s,
        height: PANTALLA.h * s,
        borderRadius: 6 * s,
        overflow: "hidden",
        opacity: on,
      }}
    >
      <CamaraSeguridad f={f} etiqueta="CAM 1 · BEBÉ" inicio={inicio} modo="DIRECTO" mini saltos={saltos}>
        {children}
      </CamaraSeguridad>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.10), rgba(255,255,255,0) 40%)" }} />
    </div>
  ) : null;

// cámara del bebé a pantalla completa
export const CamCompleta: React.FC<{ f: number; inicio: string; saltos?: number[]; children: React.ReactNode }> = ({ f, inicio, saltos, children }) => (
  <CamaraSeguridad f={f} etiqueta="CAM 1 · HABITACIÓN BEBÉ" inicio={inicio} modo="DIRECTO" saltos={saltos}>
    {children}
  </CamaraSeguridad>
);

// ------------------------------------------------------------------ 1. la señora Ortega se va
const Norma: Dibujo = ({ f }) => {
  const D = dur("norma");
  const N = en("norma", "norma");
  return (
    <AbsoluteFill style={{ background: "#07090c" }}>
      <Mov f={f} rango={[0, D]} de={[0, 40, 1.0]} a={[0, -30, 1.14]} temblor={1.5}>
        <Lienzo fondo="#07090c">
          <defs>
            <radialGradient id="noLampara" cx="0.5" cy="0.1" r="0.8">
              <stop offset="0" stopColor="#ffcf8a" stopOpacity="0.45" />
              <stop offset="1" stopColor="#ffcf8a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="noCalle" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0b1422" />
              <stop offset="1" stopColor="#1d2a3a" />
            </linearGradient>
          </defs>
          {/* recibidor: pared con zócalo */}
          <rect width="1080" height="1920" fill="#1d1813" />
          <rect y="1480" width="1080" height="440" fill="#120e0b" />
          <rect y="1460" width="1080" height="24" fill="#2e251c" />
          {/* puerta abierta a la noche */}
          <rect x="270" y="480" width="540" height="1000" fill="url(#noCalle)" />
          {Array.from({ length: 70 }, (_, i) => {
            const x = 270 + random(`nll${i}`) * 540;
            const y = 480 + ((random(`nly${i}`) * 1000 + f * 34) % 1000);
            return <line key={i} x1={x} y1={y} x2={x - 4} y2={y + 26} stroke="#8fa4c0" strokeWidth="2" opacity="0.35" />;
          })}
          {/* farola y coche con los faros encendidos, fuera */}
          <rect x="690" y="560" width="10" height="600" fill="#0a0f16" />
          <circle cx="695" cy="560" r="16" fill="#ffd9a0" />
          <circle cx="695" cy="560" r="90" fill="#ffd9a0" opacity="0.12" />
          <rect x="300" y="1240" width="380" height="120" rx="40" fill="#0c1018" />
          <circle cx="330" cy="1300" r="22" fill="#fff6dc" />
          <circle cx="330" cy="1300" r="120" fill="#fff6dc" opacity="0.15" />
          {/* marco de la puerta */}
          <rect x="246" y="460" width="24" height="1020" fill="#3a2d20" />
          <rect x="810" y="460" width="24" height="1020" fill="#3a2d20" />
          <rect x="246" y="456" width="588" height="26" fill="#3a2d20" />
          {/* hoja de la puerta abierta hacia dentro */}
          <path d="M834 480 L1010 420 L1010 1560 L834 1480 Z" fill="#4a3624" />
          <circle cx="980" cy="1000" r="12" fill="#b89a5a" />
          {/* la señora Ortega, con abrigo, a contraluz */}
          <PersonaRealista id="ortega" x={540} y={1590} escala={1.45} ropa="#5a2b26" pantalon="#1e1a18" piel="#c99a7a" pelo="#24160e" falda f={f} />
          <rect width="1080" height="1920" fill="url(#noLampara)" />
          {/* mueble del recibidor con el receptor y las llaves */}
          <rect x="560" y="1600" width="560" height="40" fill="#3b2a1c" />
          <rect x="580" y="1640" width="520" height="300" fill="#2a1d13" />
          <g transform="translate(905 1475) scale(0.42)">
            <Receptor f={f} encendido={0} id="noRec" />
          </g>
          <g transform="translate(1000 1590)">
            <circle r="18" fill="none" stroke="#b4b8be" strokeWidth="5" />
            <rect x="-5" y="12" width="10" height="44" rx="3" fill="#c9a43e" transform="rotate(30)" />
          </g>
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [N, N + 8, N + 20], [0, 0.18, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 2. la nota en la nevera
const Regla: Dibujo = ({ f }) => {
  const D = dur("regla");
  const lineas: { t: string; desde: number; hasta: number; tam: number; color: string; y: number }[] = [
    { t: "Si llora después", desde: en("regla", "«Si"), hasta: en("regla", "después"), tam: 84, color: "#1f2a63", y: 820 },
    { t: "de las 3:00…", desde: en("regla", "de"), hasta: en("regla", "tres,"), tam: 84, color: "#1f2a63", y: 930 },
    { t: "¡NO SUBAS!", desde: en("regla", "no"), hasta: en("regla", "subas."), tam: 120, color: "#b01c1c", y: 1090 },
    { t: "Mira el monitor.", desde: en("regla", "Mira"), hasta: en("regla", "monitor.»"), tam: 84, color: "#1f2a63", y: 1240 },
  ];
  const S = en("regla", "subas.");
  return (
    <AbsoluteFill style={{ background: "#0d0f12" }}>
      <Mov f={f} rango={[0, D]} de={[0, 60, 1.05]} a={[0, -40, 1.2]} temblor={1.2}>
        <Lienzo fondo="#0d0f12">
          <defs>
            <linearGradient id="reNevera" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#8d9298" />
              <stop offset="0.5" stopColor="#c4c8cc" />
              <stop offset="1" stopColor="#7d8288" />
            </linearGradient>
            <radialGradient id="reLuz" cx="0.4" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#ffe2b0" stopOpacity="0.35" />
              <stop offset="1" stopColor="#000" stopOpacity="0.6" />
            </radialGradient>
          </defs>
          <rect width="1080" height="1920" fill="url(#reNevera)" />
          <rect x="0" y="1560" width="1080" height="10" fill="#6a6e74" />
          <rect x="950" y="300" width="40" height="560" rx="18" fill="#a7abb0" />
          {/* dibujo infantil y un imán */}
          <g transform="translate(40 330) rotate(-8)">
            <rect width="300" height="230" fill="#f2efe6" />
            <circle cx="70" cy="70" r="34" fill="none" stroke="#e0a02a" strokeWidth="8" />
            <path d="M40 200 L120 120 L200 200 Z M150 200 L230 140 L290 200" fill="none" stroke="#3b7a3a" strokeWidth="8" />
          </g>
          <circle cx="190" cy="335" r="22" fill="#c0392b" />
          {/* la nota */}
          <g transform="translate(110 640) rotate(-2.5)">
            <rect x="8" y="10" width="860" height="760" fill="#000" opacity="0.25" style={{ filter: "blur(10px)" }} />
            <rect width="860" height="760" fill="#f6edc4" />
            {Array.from({ length: 7 }, (_, i) => (
              <line key={i} x1="0" y1={110 + i * 110} x2="860" y2={110 + i * 110} stroke="#9fb5d6" strokeWidth="2" opacity="0.6" />
            ))}
            <line x1="90" y1="0" x2="90" y2="760" stroke="#d98a8a" strokeWidth="2" opacity="0.7" />
            <circle cx="430" cy="-6" r="30" fill="#2a6fb0" />
            <circle cx="420" cy="-14" r="9" fill="#fff" opacity="0.5" />
          </g>
          {lineas.map((l, i) => {
            const n = Math.round(lerp(f, [l.desde, Math.max(l.desde + 4, l.hasta + 6)], [0, l.t.length], (x) => x));
            return (
              <text key={i} x="200" y={l.y} fontFamily={LETRA_MANO} fontWeight="700" fontSize={l.tam} fill={l.color} transform={`rotate(-2.5 540 1000)`}>
                {l.t.slice(0, n)}
              </text>
            );
          })}
          {/* subrayado rojo de NO SUBAS */}
          <path d="M200 1120 C360 1108 520 1126 690 1110" stroke="#b01c1c" strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray={`${lerp(f, [S, S + 10], [0, 520])} 600`} transform="rotate(-2.5 540 1000)" />
          <rect width="1080" height="1920" fill="url(#reLuz)" />
        </Lienzo>
      </Mov>
      <Acabado f={f} frio={0.6} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 3. el monitor se enciende solo
const Enciende: Dibujo = ({ f }) => {
  const D = dur("enciende");
  const E = en("enciende", "enciende");
  const parpadea = f >= E && f < E + 10 ? (random(`enc${f}`) > 0.4 ? 1 : 0.2) : 1;
  const on = f >= E ? parpadea : 0;
  const luz = on * lerp(f, [E, E + 8], [0.3, 1]);
  const cx = 600;
  const cy = 1330;
  const s = 0.75;
  return (
    <AbsoluteFill style={{ background: "#05070a" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[-40, -160, 1.22]} temblor={1}>
        <Lienzo fondo="#05070a">
          <Salon f={f} luz={luz} id="enSal" />
          <Mesa y={1450} luz={luz} id="enMesa" />
          <g transform={`translate(${cx} ${cy}) scale(${s})`}>
            <Receptor f={f} encendido={on} nivel={on * (0.2 + 0.2 * Math.abs(Math.sin(f / 4)))} id="enRec" />
          </g>
        </Lienzo>
        <PantallaReceptor cx={cx} cy={cy} s={s} on={on} f={f - E}>
          <Lienzo fondo="#000">
            <Cuarto f={f} angulo={0} id="enCu" />
          </Lienzo>
        </PantallaReceptor>
      </Mov>
      <Acabado f={f} vineta={0.86} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 4. el bebé llora: primer plano del receptor
const Llora: Dibujo = ({ f }) => {
  const D = dur("llora");
  const cx = 540;
  const cy = 1130;
  const s = 1.9;
  const nivel = 0.55 + 0.45 * Math.abs(Math.sin(f / 3.2)) * (random(`ll${Math.floor(f / 3)}`) * 0.4 + 0.6);
  return (
    <AbsoluteFill style={{ background: "#05070a" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, -20, 1.08]} temblor={2.5}>
        <Lienzo fondo="#05070a">
          <Salon f={f} luz={1} id="llSal" />
          <Mesa y={1500} luz={1} id="llMesa" />
          <g transform={`translate(${cx} ${cy}) scale(${s})`}>
            <Receptor f={f} encendido={1} nivel={nivel} id="llRec" />
          </g>
        </Lienzo>
        <PantallaReceptor cx={cx} cy={cy} s={s} on={1} f={f + 120} inicio="03:10:08">
          <Lienzo fondo="#000">
            <Cuarto f={f} angulo={0} id="llCu" />
          </Lienzo>
        </PantallaReceptor>
      </Mov>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 5. la cuna empieza a moverse
const CunaSola: Dibujo = ({ f }) => {
  const D = dur("cuna");
  const M = en("cuna", "moverse.");
  const fuerza = lerp(f, [M - 8, M + 24], [0, 1]);
  return (
    <AbsoluteFill>
      <CamCompleta f={f} inicio="03:10:12" saltos={[2]}>
        <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, -60, 1.16]}>
          <Lienzo fondo="#000">
            <Cuarto f={f} angulo={meceo(f - M, fuerza)} movil={0.4 + fuerza} id="cuCu" />
          </Lienzo>
        </Mov>
      </CamCompleta>
      <Acabado f={f} vineta={0.6} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 6. una mano pálida la mece
const Mece: Dibujo = ({ f }) => {
  const D = dur("mece");
  const A = en("mece", "Alguien");
  const mano = lerp(f, [A - 4, A + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <CamCompleta f={f} inicio="03:10:16" saltos={[A - 3]}>
        <Mov f={f} rango={[0, D]} de={[-200, -40, 1.6]} a={[-280, -10, 1.85]}>
          <Lienzo fondo="#000">
            <Cuarto f={f + 40} angulo={meceo(f + 40)} mano={mano} movil={1.4} id="meCu" />
          </Lienzo>
        </Mov>
      </CamCompleta>
      <Acabado f={f} vineta={0.6} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 7. la mujer, de espaldas
const MujerCam: Dibujo = ({ f }) => {
  const D = dur("mujer");
  const M = en("mujer", "mujer");
  const aparece = f < M - 2 ? 0 : 1;
  return (
    <AbsoluteFill>
      <CamCompleta f={f} inicio="03:10:19" saltos={[M - 3, en("mujer", "cintura.")]}>
        <Mov f={f} rango={[0, D]} de={[0, 60, 1.18]} a={[-40, 120, 1.32]}>
          <Lienzo fondo="#000">
            <Cuarto f={f + 80} angulo={meceo(f + 80)} mujer={aparece} mano={1} movil={1.4} id="mjCu" />
          </Lienzo>
        </Mov>
      </CamCompleta>
      <Acabado f={f} vineta={0.6} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 8. el llanto se apaga y ella canta
const Canta: Dibujo = ({ f }) => {
  const D = dur("canta");
  const Y = en("canta", "Y");
  const calma = lerp(f, [0, Y], [1, 0.45]);
  const cabeza = f > Y ? Math.sin((f - Y) / 16) * 9 : 0;
  const notas = f > Y;
  return (
    <AbsoluteFill>
      <CamCompleta f={f} inicio="03:10:24">
        <Mov f={f} rango={[0, D]} de={[-120, 540, 1.35]} a={[-160, 700, 1.75]}>
          <Lienzo fondo="#000">
            <Cuarto f={f + 200} angulo={meceo(f + 200, calma)} mujer={1} mano={1} cabeza={cabeza} movil={0.8} id="caCu" />
          </Lienzo>
        </Mov>
      </CamCompleta>
      {/* indicador de audio del monitor */}
      {notas && (
        <div style={{ position: "absolute", right: 54, bottom: 500, display: "flex", gap: 8, alignItems: "flex-end", opacity: 0.9 }}>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} style={{ width: 12, height: 10 + 40 * Math.abs(Math.sin((f - Y) / 5 + i)), background: "#c9ffd6", boxShadow: "0 0 8px #7dffa6" }} />
          ))}
          <span style={{ fontFamily: "'DejaVu Sans Mono', monospace", color: "#e4ffe9", fontSize: 28, marginLeft: 10 }}>♪ AUDIO</span>
        </div>
      )}
      <Acabado f={f} vineta={0.6} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 9. llamo, temblando
const Llamo: Dibujo = ({ f }) => {
  const D = dur("llamo");
  const T = en("llamo", "temblando.");
  const temblor = lerp(f, [T - 6, T + 4], [2, 7]);
  return (
    <AbsoluteFill style={{ background: "#040608" }}>
      <AbsoluteFill style={{ filter: "blur(14px)", opacity: 0.8 }}>
        <Lienzo fondo="#040608">
          <Salon f={f} luz={1} id="lmSal" />
        </Lienzo>
      </AbsoluteFill>
      <Mov f={f} rango={[0, D]} de={[0, 80, 0.95]} a={[0, 20, 1.05]} temblor={temblor}>
        <Lienzo fondo="transparent">
          <g transform="translate(540 1080) rotate(-4)">
            <circle r="700" fill="#9fc3ff" opacity="0.06" />
            <Movilfono f={f} estado="llamando" />
          </g>
          <ManoRealista id="lmMano" x={560} y={1690} escala={1.05} giro={-6} pose="agarrar" manga="#4b5563" temblor={temblor * 0.5} f={f} />
        </Lienzo>
      </Mov>
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 10. «Tranquila, es la abuela»
const Tranquila: Dibujo = ({ f }) => {
  const D = dur("tranquila");
  const e = (p: string) => en("tranquila", p);
  const habla = f < e("ella.»") + 10 ? 0.6 + 0.4 * Math.abs(Math.sin(f / 4)) : 0.1;
  return (
    <AbsoluteFill style={{ background: "#040608" }}>
      <AbsoluteFill style={{ filter: "blur(18px)", opacity: 0.75 }}>
        <Lienzo fondo="#040608">
          <Salon f={f} luz={1} id="trSal" />
        </Lienzo>
      </AbsoluteFill>
      <Mov f={f} rango={[0, D]} de={[0, 120, 1.25]} a={[0, 160, 1.4]} temblor={2}>
        <Lienzo fondo="transparent">
          <g transform="translate(540 1060) rotate(-3)">
            <circle r="700" fill="#9fc3ff" opacity="0.06" />
            <Movilfono f={f} estado="llamada" segundos={4 + f / 30} nivel={habla} />
          </g>
          <ManoRealista id="trMano" x={560} y={1670} escala={1.05} giro={-5} pose="agarrar" manga="#4b5563" temblor={1} f={f} />
        </Lienzo>
      </Mov>
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 11–12. la foto de la abuela en la cómoda
export const Comoda: React.FC<{ f: number; luto: number; vela: number; tarjeta: number; id: string }> = ({ f, luto, vela, tarjeta, id }) => (
  <Lienzo fondo="#06080a">
    <defs>
      <radialGradient id={`${id}Luz`} cx="0.5" cy="0.6" r="0.6">
        <stop offset="0" stopColor="#5dff8f" stopOpacity="0.12" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}Vela`} cx="0.72" cy="0.62" r="0.5">
        <stop offset="0" stopColor="#ffb24a" stopOpacity="0.35" />
        <stop offset="1" stopColor="#ffb24a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="#14191f" />
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={i * 90} y="0" width="45" height="1400" fill="#171d24" />
    ))}
    {/* cómoda */}
    <rect x="40" y="1360" width="1000" height="40" fill="#3b2a1c" />
    <rect x="70" y="1400" width="940" height="520" fill="#2a1d13" />
    {[1470, 1640].map((y) => (
      <g key={y}>
        <rect x="110" y={y} width="860" height="140" fill="#24180f" stroke="#3b2a1c" strokeWidth="4" />
        <circle cx="400" cy={y + 70} r="12" fill="#8a6a3a" />
        <circle cx="680" cy={y + 70} r="12" fill="#8a6a3a" />
      </g>
    ))}
    {/* tapete de ganchillo */}
    <ellipse cx="540" cy="1362" rx="360" ry="20" fill="#d8d2c2" opacity="0.6" />
    <g transform="translate(470 1080) rotate(-2)">
      <FotoAbuela luto={luto} id={`${id}F`} />
    </g>
    {/* tarjeta de recordatorio */}
    <g opacity={tarjeta} transform="translate(220 1300) rotate(4)">
      <rect x="-110" y="-70" width="220" height="140" fill="#f1ece0" />
      <rect x="-100" y="-60" width="200" height="120" fill="none" stroke="#111" strokeWidth="3" />
      <text x="0" y="-10" textAnchor="middle" fontFamily="Georgia, 'DejaVu Serif', serif" fontSize="30" fill="#111">
        Carmen
      </text>
      <text x="0" y="34" textAnchor="middle" fontFamily="Georgia, 'DejaVu Serif', serif" fontSize="26" fill="#111">
        1941 – 2024
      </text>
    </g>
    <g transform="translate(800 1360)">
      <Vela f={f} encendida={vela} />
    </g>
    <rect width="1080" height="1920" fill={`url(#${id}Luz)`} />
    <rect width="1080" height="1920" fill={`url(#${id}Vela)`} opacity={vela} />
  </Lienzo>
);

const Respiro: Dibujo = ({ f }) => {
  const D = dur("respiro");
  return (
    <AbsoluteFill style={{ background: "#06080a" }}>
      <Mov f={f} rango={[0, D]} de={[180, -40, 1.12]} a={[40, -60, 1.18]} temblor={1}>
        <Comoda f={f} luto={0} vela={0} tarjeta={0} id="reCo" />
      </Mov>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

const Entierro: Dibujo = ({ f }) => {
  const D = dur("entierro");
  const E = en("entierro", "enterramos");
  const luto = lerp(f, [E - 2, E + 4], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#06080a" }}>
      <Mov f={f} rango={[E - 4, D]} de={[40, -60, 1.18]} a={[120, 260, 1.6]} temblor={1.5}>
        <Comoda f={f} luto={luto} vela={lerp(f, [E, E + 10], [0, 1])} tarjeta={lerp(f, [E + 6, E + 20], [0, 1])} id="enCo" />
      </Mov>
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [E - 1, E, E + 5], [0, 0.25, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 13. vuelvo a mirar el monitor (barrido rápido)
const Vuelvo: Dibujo = ({ f }) => {
  const D = dur("vuelvo");
  const cx = 540;
  const cy = 1180;
  const s = 1.55;
  const barrido = lerp(f, [0, 9], [1, 0]);
  return (
    <AbsoluteFill style={{ background: "#05070a" }}>
      <AbsoluteFill style={{ filter: barrido > 0.02 ? `blur(${barrido * 30}px)` : undefined }}>
        <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, -40, 1.12]} temblor={2}>
          <AbsoluteFill style={{ transform: `translateX(${barrido * 900}px)` }}>
            <Lienzo fondo="#05070a">
              <Salon f={f} luz={1} id="vuSal" />
              <Mesa y={1500} luz={1} id="vuMesa" />
              <g transform={`translate(${cx} ${cy}) scale(${s})`}>
                <Receptor f={f} encendido={1} nivel={0.3 + 0.2 * Math.abs(Math.sin(f / 6))} id="vuRec" />
              </g>
            </Lienzo>
            <PantallaReceptor cx={cx} cy={cy} s={s} on={1} f={f + 600} inicio="03:11:02">
              <Lienzo fondo="#000">
                <Cuarto f={f + 300} angulo={meceo(f + 300, 0.4)} mujer={1} mano={1} movil={0.6} id="vuCu" />
              </Lienzo>
            </PantallaReceptor>
          </AbsoluteFill>
        </Mov>
      </AbsoluteFill>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 14. la cuna, quieta; la mujer ya no está
const Quieta: Dibujo = ({ f }) => {
  const D = dur("quieta");
  const M = en("quieta", "mujer");
  const hayMujer = f < M - 1 ? 1 : 0;
  return (
    <AbsoluteFill>
      <CamCompleta f={f} inicio="03:11:05" saltos={[M - 3, M + 1]}>
        <Mov f={f} rango={[M, D]} de={[0, 60, 1.2]} a={[-150, 400, 1.6]}>
          <Lienzo fondo="#000">
            <Cuarto f={f} angulo={0} mujer={hayMujer} mano={hayMujer} movil={0} id="quCu" />
          </Lienzo>
        </Mov>
      </CamCompleta>
      <Acabado f={f} vineta={0.6} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 15. la nana suena detrás de mí
const Detras: Dibujo = ({ f }) => {
  const D = dur("detras");
  const T = en("detras", "detrás");
  const N = en("detras", "nana…");
  const aparece = lerp(f, [N, T + 6], [0, 1]);
  const susto = lerp(f, [T - 4, T + 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#020304" }}>
      <Mov f={f} rango={[T - 6, D]} de={[0, 0, 1.0]} a={[-260, 330, 1.45]} temblor={1.5}>
        <Lienzo fondo="#020304">
          <defs>
            <radialGradient id="deVerde" cx="0.36" cy="0.95" r="0.55">
              <stop offset="0" stopColor="#5dff8f" stopOpacity="0.4" />
              <stop offset="1" stopColor="#5dff8f" stopOpacity="0" />
            </radialGradient>
          </defs>
          <Salon f={f} luz={0.6} id="deSal" />
          {/* puerta del pasillo, negra */}
          <rect x="660" y="840" width="300" height="760" fill="#010101" />
          <rect x="644" y="830" width="16" height="770" fill="#2a2018" />
          <rect x="960" y="830" width="16" height="770" fill="#2a2018" />
          <rect x="644" y="820" width="332" height="18" fill="#2a2018" />
          {/* ella, de frente, en la puerta */}
          <g opacity={aparece}>
            <Mujer id="deMujer" x={810} y={1590} escala={1.05} giro={1} ojos={aparece} cabeza={-6 + Math.sin(f / 20) * 2} f={f} />
          </g>
          {/* flequillo y mechones a los lados de la cara */}
          <path d="M282 1040 C300 980 420 975 440 1040 C410 1012 330 1010 282 1040 Z" fill="#24150c" />
          <path d="M282 1040 C270 1100 272 1180 282 1250 L300 1250 C292 1180 292 1110 300 1060 Z M440 1040 C452 1100 450 1180 440 1250 L422 1250 C430 1180 430 1110 422 1060 Z" fill="#24150c" />
          {/* respaldo del sofá y la niñera, iluminada por el monitor */}
          {/* melena de la niñera (detrás de la cabeza) */}
          <path d="M260 1060 C250 960 470 950 462 1060 C470 1160 480 1260 470 1330 L250 1330 C240 1260 250 1160 260 1060 Z" fill="#24150c" />
          <PersonaRealista id="nana" x={360} y={2100} escala={1.75} ropa="#4a5664" pantalon="#222" piel="#d4a07e" pelo="#2a1810" susto={susto} f={f} />
          <rect x="-40" y="1700" width="1160" height="260" rx="40" fill="#1a1f26" />
          <rect width="1080" height="1920" fill="url(#deVerde)" />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.88} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 16. ¿te darías la vuelta? (susto) y parte 2
const Final: Dibujo = ({ f }) => {
  const V = en("final", "vuelta?") - 4;
  const P = en("final", "Parte") - 2;
  const palabras = ["¿Te", "darías", "la", "vuelta?"];
  if (f < V) {
    return (
      <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: "Inter, system-ui, sans-serif", fontWeight: 800, fontSize: 110, color: "#fff", textAlign: "center", lineHeight: 1.2 }}>
          {[palabras.slice(0, 2), palabras.slice(2)].map((linea, l) => (
            <div key={l} style={{ opacity: f >= en("final", linea[0]) ? 1 : 0 }}>
              {linea.filter((p) => f >= en("final", p)).join(" ")}
            </div>
          ))}
        </div>
        <Grano f={f} opacidad={0.1} textura={false} />
      </AbsoluteFill>
    );
  }
  if (f < P) {
    const k = f - V;
    const sacudida = interpolate(k, [0, 4, 30], [40, 14, 4], { extrapolateRight: "clamp" });
    const dx = (random(`fx${f}`) - 0.5) * sacudida;
    const dy = (random(`fy${f}`) - 0.5) * sacudida;
    const z = interpolate(k, [0, 6, 40], [1.35, 1.0, 1.08], { extrapolateRight: "clamp" });
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${z})` }}>
          <Lienzo fondo="#030303">
            <rect width="1080" height="1920" fill="#0a0c0a" />
            <Mujer id="fiMujer" x={540} y={900 + 560 * 3.3} escala={3.3} giro={1} ojos={1} cabeza={Math.sin(f / 3) * 3} f={f} />
          </Lienzo>
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "#7fa890", mixBlendMode: "multiply", opacity: 0.55 }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 40% at 50% 47%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.92) 100%)" }} />
        <AbsoluteFill style={{ background: "#fff", opacity: interpolate(k, [0, 3], [0.8, 0], { extrapolateRight: "clamp" }) }} />
        <Acabado f={f} vineta={0.9} />
      </AbsoluteFill>
    );
  }
  const k = f - P;
  const glitch = k < 8 ? (random(`fg${f}`) - 0.5) * 60 : 0;
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `translateX(${glitch}px)`, textAlign: "center", fontFamily: "Inter, system-ui, sans-serif", color: "#fff" }}>
        <div style={{ fontSize: 50, letterSpacing: 12, color: "#9aa4ad", marginBottom: 30 }}>EL MONITOR DEL BEBÉ</div>
        <div style={{ fontSize: 190, fontWeight: 900, letterSpacing: 6, lineHeight: 1, textShadow: "6px 0 rgba(255,0,40,0.55), -6px 0 rgba(0,200,255,0.45)" }}>PARTE 2</div>
        <div style={{ fontSize: 64, fontWeight: 700, marginTop: 40, opacity: f >= en("final", "perfil.") - 6 ? 1 : 0.35 }}>en mi perfil</div>
      </div>
      <Grano f={f} opacidad={0.12} textura={false} />
    </AbsoluteFill>
  );
};

export const DIBUJOS: Record<Ilustracion, Dibujo> = {
  norma: Norma,
  regla: Regla,
  enciende: Enciende,
  llora: Llora,
  cuna: CunaSola,
  mece: Mece,
  mujer: MujerCam,
  canta: Canta,
  llamo: Llamo,
  tranquila: Tranquila,
  respiro: Respiro,
  entierro: Entierro,
  vuelvo: Vuelvo,
  quieta: Quieta,
  detras: Detras,
  final: Final,
};
