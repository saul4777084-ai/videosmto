import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { CamaraSeguridad } from "../comun/Terror/Camara";
import { Grano, Iris, Lienzo, Mov, Polvo, Relampago, Vineta, lerp } from "../comun/Terror/Efectos";
import { ManoRealista } from "../comun/Terror/ManoRealista";
import { Mujer } from "../comun/Terror/Mujer";
import { Dibujo } from "../comun/tipos";
import { LEDGrande } from "../Planta13/Ilustraciones";
import { Cabina, InteriorCabina, PantallaLED, Porteria } from "../Planta13/Vistas";
import { ABRE_CAJON, GOLPE_CUELGO, LEVANTA, PAGINAS, SALTO_FINAL } from "./efectos";
import { dur, en, Ilustracion } from "./escenas";

export const MANGA = "#2b3445"; // jersey azul marino del conserje

export const Acabado: React.FC<{ f: number; vineta?: number }> = ({ f, vineta = 0.8 }) => (
  <>
    <Vineta fuerza={vineta} />
    <Grano f={f} opacidad={0.07} />
  </>
);

// aberración cromática suave en los bordes (como una lente real)
export const Lente: React.FC = () => (
  <AbsoluteFill style={{ boxShadow: "inset 0 0 160px rgba(0,0,0,0.55), inset 6px 0 30px rgba(255,0,40,0.06), inset -6px 0 30px rgba(0,180,255,0.06)", pointerEvents: "none" }} />
);

// fondo desenfocado (profundidad de campo) que se mueve más despacio que el primer plano
export const FondoDesenfocado: React.FC<{ f: number; children: React.ReactNode; blur?: number; mov?: [number, number]; d: number; oscuro?: number }> = ({ f, children, blur = 10, mov = [0, 30], d, oscuro = 0.45 }) => (
  <AbsoluteFill style={{ filter: `blur(${blur}px) brightness(${1 - oscuro})`, transform: `translateY(${lerp(f, [0, d], mov)}px) scale(1.08)` }}>{children}</AbsoluteFill>
);

// ------------------------------------------------------------------ mesa de madera
export const Madera: React.FC<{ y?: number; id: string }> = ({ y = 0, id }) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a2414" />
        <stop offset="0.5" stopColor="#5a3a22" />
        <stop offset="1" stopColor="#2a190d" />
      </linearGradient>
    </defs>
    <rect y={y} width="1080" height={1920 - y} fill={`url(#${id})`} />
    {Array.from({ length: 34 }, (_, i) => (
      <path
        key={i}
        d={`M-20 ${y + i * 58 + random(`${id}v${i}`) * 20} C300 ${y + i * 58 + 26} 720 ${y + i * 58 - 18} 1100 ${y + i * 58 + 12}`}
        stroke={i % 3 ? "#000" : "#8a5c36"}
        strokeOpacity={i % 3 ? 0.14 : 0.12}
        strokeWidth={i % 5 === 0 ? 5 : 2.5}
        fill="none"
      />
    ))}
  </g>
);

// ------------------------------------------------------------------ teléfono de portería (beige, años 90)
export const Auricular: React.FC<{ x: number; y: number; giro?: number; escala?: number }> = ({ x, y, giro = 0, escala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}>
    <defs>
      <linearGradient id="auricularG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f3ead6" />
        <stop offset="0.45" stopColor="#ddd2b8" />
        <stop offset="1" stopColor="#a99d82" />
      </linearGradient>
    </defs>
    <g style={{ filter: "drop-shadow(0px 16px 14px rgba(0,0,0,0.45))" }}>
      <path d="M-330 -40 C-330 -100 -220 -110 -190 -60 L190 -60 C220 -110 330 -100 330 -40 L330 40 C330 90 230 100 200 60 L-200 60 C-230 100 -330 90 -330 40 Z" fill="url(#auricularG)" />
      <path d="M-190 -60 L190 -60 L190 -40 L-190 -40 Z" fill="#fff" opacity="0.25" />
      {/* rejilla del auricular */}
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={-262 + (i % 3) * 20} cy={-20 + Math.floor(i / 3) * 20} r="5" fill="#6d634f" />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={`m${i}`} cx={242 + (i % 3) * 20} cy={-20 + Math.floor(i / 3) * 20} r="4" fill="#6d634f" />
      ))}
    </g>
  </g>
);

// cordón rizado entre dos puntos
export const Cordon: React.FC<{ x1: number; y1: number; x2: number; y2: number; f: number; vueltas?: number; tiembla?: number }> = ({ x1, y1, x2, y2, f, vueltas = 28, tiembla = 0 }) => {
  const pts: string[] = [];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  for (let i = 0; i <= 240; i++) {
    const t = i / 240;
    const comba = Math.sin(t * Math.PI) * 120 + Math.sin(f / 4 + t * 6) * tiembla;
    const r = 16 * Math.sin(t * vueltas * Math.PI * 2);
    pts.push(`${x1 + dx * t + nx * (r + comba)},${y1 + dy * t + ny * (r + comba) + comba * 0.4}`);
  }
  return <polyline points={pts.join(" ")} fill="none" stroke="#b8ad92" strokeWidth="9" strokeLinejoin="round" style={{ filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.4))" }} />;
};

export const BaseTelefono: React.FC<{ x: number; y: number; escala?: number; lineas: [string, string]; rojo?: boolean; onda?: number; f: number; blurTeclas?: number; luz?: boolean; pulsada?: string }> = ({
  x,
  y,
  escala = 1,
  lineas,
  rojo = false,
  onda = 0,
  f,
  blurTeclas = 0,
  luz = false,
  pulsada,
}) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <defs>
      <linearGradient id="baseTel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ece2ca" />
        <stop offset="1" stopColor="#b9ad91" />
      </linearGradient>
      <linearGradient id="teclaG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fbf7ee" />
        <stop offset="1" stopColor="#d8cfba" />
      </linearGradient>
      <linearGradient id="lcdG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={rojo ? "#4a0f0b" : "#b3cc9c"} />
        <stop offset="1" stopColor={rojo ? "#2a0806" : "#8fae78"} />
      </linearGradient>
    </defs>
    <g style={{ filter: "drop-shadow(0px 30px 30px rgba(0,0,0,0.55))" }}>
      <path d="M-380 320 C-392 320 -398 310 -394 296 L-312 -190 C-308 -204 -298 -210 -284 -210 L284 -210 C298 -210 308 -204 312 -190 L394 296 C398 310 392 320 380 320 Z" fill="url(#baseTel)" />
    </g>
    <path d="M-312 -190 L312 -190 L322 -130 L-322 -130 Z" fill="#fff" opacity="0.18" />
    {/* horquilla donde descansa el auricular */}
    <path d="M-300 -200 C-300 -250 -200 -250 -190 -200 Z M190 -200 C200 -250 300 -250 300 -200 Z" fill="#cfc4a8" />
    {/* LCD */}
    <rect x="-240" y="-70" width="480" height="120" rx="12" fill="#2a2a22" />
    <rect x="-226" y="-58" width="452" height="96" rx="8" fill="url(#lcdG)" />
    <text x="-206" y="-14" fontFamily="'DejaVu Sans Mono', monospace" fontWeight="700" fontSize="36" fill={rojo ? "#ff4a3a" : "#1f2b17"} style={rojo ? { filter: "drop-shadow(0 0 6px #ff2a1a)" } : undefined}>
      {lineas[0]}
    </text>
    <text x="-206" y="26" fontFamily="'DejaVu Sans Mono', monospace" fontWeight="700" fontSize="30" fill={rojo ? "#ff6a5a" : "#2c3b22"}>
      {lineas[1]}
    </text>
    {onda > 0 &&
      Array.from({ length: 14 }, (_, i) => {
        const h = 6 + Math.abs(Math.sin(f / 5 + i * 0.7)) * 34 * onda * (0.5 + random(`on${i}${Math.floor(f / 3)}`) * 0.5);
        return <rect key={i} x={60 + i * 11} y={8 - h / 2} width="6" height={h} fill={rojo ? "#ff4a3a" : "#2c3b22"} />;
      })}
    <circle cx="300" cy="10" r="14" fill={luz && Math.floor(f / 6) % 2 ? "#ff3020" : "#5a1a14"} style={luz ? { filter: "drop-shadow(0 0 8px #ff2010)" } : undefined} />
    {/* teclado */}
    <g style={{ filter: blurTeclas ? `blur(${blurTeclas}px)` : undefined }}>
      {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((t, i) => {
        const tx = -150 + (i % 3) * 110;
        const ty = 80 + Math.floor(i / 3) * 56;
        const hundida = pulsada === t;
        return (
          <g key={t} transform={hundida ? "translate(0 4)" : undefined} opacity={hundida ? 0.85 : 1}>
            <rect x={tx - 2} y={ty + 6} width="84" height="40" rx="9" fill="#000" opacity="0.25" />
            <rect x={tx} y={ty} width="80" height="40" rx="9" fill="url(#teclaG)" />
            <text x={tx + 40} y={ty + 29} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="22" fill="#5e5644">
              {t}
            </text>
          </g>
        );
      })}
    </g>
  </g>
);

// ------------------------------------------------------------------ planos
// la mano entra y levanta el auricular
const Descuelga: Dibujo = ({ f }) => {
  const D = dur("descuelga");
  const entra = lerp(f, [0, LEVANTA], [0, 1]);
  const sube = lerp(f, [LEVANTA, LEVANTA + 22], [0, 1]);
  const hx = interpolate(entra, [0, 1], [1000, 690]);
  const hy = interpolate(entra, [0, 1], [1900, 1170]);
  return (
    <AbsoluteFill style={{ background: "#0e0905" }}>
      <FondoDesenfocado f={f} d={D} blur={12} oscuro={0.55}>
        <Lienzo>
          <Porteria f={f} numero="13" />
        </Lienzo>
      </FondoDesenfocado>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, 40, 1.08]} temblor={2}>
        <Lienzo fondo="transparent">
          <Madera y={760} id="maderaA" />
          <BaseTelefono x={540} y={1240} lineas={["LLAMADA INT.", "PLANTA 13"]} f={f} luz={f < LEVANTA} />
          <g transform={`translate(${sube * -60} ${sube * -1150}) rotate(${sube * -8} 540 1080)`} style={{ filter: sube > 0.05 && sube < 0.95 ? "blur(4px)" : undefined }}>
            <Cordon x1={250} y1={1110} x2={140} y2={1290 + sube * 1150} f={f} />
            <Auricular x={540} y={1060} />
            <ManoRealista id="mDesc" x={hx} y={hy} escala={1.05} giro={-12} pose="agarrar" manga={MANGA} f={f} />
          </g>
        </Lienzo>
      </Mov>
      <Lente />
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

// la pantalla del teléfono: la llamada corre y la onda dibuja una respiración
const segundos = (f: number) => `00:0${Math.min(9, Math.floor(f / 30))}`;
const Respiracion: Dibujo = ({ f }) => {
  const D = dur("respiracion");
  const onda = 0.5 + Math.sin((f / 30) * Math.PI * 0.9) * 0.5;
  return (
    <AbsoluteFill style={{ background: "#0e0905" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, 0, 1.12]} temblor={2}>
        <Lienzo fondo="#0e0905">
          <Madera id="maderaB" />
          <BaseTelefono x={540} y={980} escala={2.3} lineas={["PLANTA 13", segundos(f + 30)]} onda={onda} f={f} blurTeclas={5} />
          <Cordon x1={-60} y1={560} x2={360} y2={-200} f={f} tiembla={6} vueltas={22} />
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 22% at 50% 48%, rgba(170,220,140,0.12), rgba(0,0,0,0) 70%)" }} />
      <Lente />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// el auricular pegado a la oreja, sujeto con fuerza; la luz verde de la pantalla desde abajo
const Voz: Dibujo = ({ f }) => {
  const D = dur("voz");
  const t = en("voz", "mujer,");
  return (
    <AbsoluteFill style={{ background: "#050403" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[-20, 30, 1.16]} temblor={f > t ? 4 : 2}>
        <Lienzo fondo="#050403">
          <rect width="1080" height="1920" fill="#0a0806" />
          <Auricular x={500} y={900} giro={-78} escala={1.35} />
          <ManoRealista id="mVoz" x={770} y={1180} escala={1.2} giro={-62} pose="agarrar" manga={MANGA} f={f} temblor={f > t ? 1.6 : 0.6} />
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(120,190,110,0.22), rgba(0,0,0,0) 45%)", mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 45% at 50% 50%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.85) 100%)" }} />
      <Lente />
      <Grano f={f} opacidad={0.08} />
    </AbsoluteFill>
  );
};

// «Baja tú.» en negro, con su cara apenas intuida en el ruido
const BajaTu: Dibujo = ({ f }) => {
  const D = dur("bajatu");
  const o = lerp(f, [0, 8], [0, 1]);
  const s = lerp(f, [0, D], [1, 1.12]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: 0.16 * o, filter: "blur(3px)", transform: `scale(${s * 1.1})` }}>
        <Lienzo fondo="#000">
          <Mujer id="bajaM" x={540} y={1960 + 560 * 2.2} escala={2.2} giro={1} ojos={0.6} f={f} />
        </Lienzo>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `scale(${s})` }}>
        {[
          ["#ff2040", -4],
          ["#20c0ff", 4],
          ["#e9e6dc", 0],
        ].map(([c, dx], i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              fontFamily: "Georgia, 'DejaVu Serif', serif",
              fontStyle: "italic",
              fontSize: 150,
              color: c as string,
              opacity: (i < 2 ? 0.35 : 1) * o,
              transform: `translateX(${(dx as number) + Math.sin(f / 3) * (i < 2 ? 2 : 0)}px)`,
              mixBlendMode: i < 2 ? "screen" : "normal",
              letterSpacing: 4,
            }}
          >
            «Baja tú.»
          </div>
        ))}
      </AbsoluteFill>
      <Grano f={f} opacidad={0.14} />
    </AbsoluteFill>
  );
};

// cuelga de golpe y apoya las dos manos en la mesa, temblando
const Cuelgo: Dibujo = ({ f }) => {
  const D = dur("cuelgo");
  const cae = lerp(f, [0, GOLPE_CUELGO], [-700, 0], (t) => t * t);
  const rebote = f > GOLPE_CUELGO ? Math.sin((f - GOLPE_CUELGO) * 1.2) * 14 * Math.exp(-(f - GOLPE_CUELGO) / 5) : 0;
  const jx = (k: string) => (random(`${k}${f}`) - 0.5) * 6;
  const manos = lerp(f, [GOLPE_CUELGO, GOLPE_CUELGO + 14], [500, 0]);
  return (
    <AbsoluteFill style={{ background: "#0e0905" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.08]} a={[0, 30, 1.0]} temblor={f >= GOLPE_CUELGO && f < GOLPE_CUELGO + 6 ? 14 : 2}>
        <Lienzo fondo="#0e0905">
          <Madera id="maderaC" />
          <BaseTelefono x={540} y={760} escala={0.85} lineas={["", "FIN 00:07"]} f={f} />
          <Auricular x={540} y={760 - 160 * 0.85 + cae - rebote} escala={0.85} />
          <g transform={`translate(0 ${manos})`}>
            <ManoRealista id="mIzq" x={300 + jx("a")} y={1560 + jx("b")} escala={1.15} giro={10} espejo pose="apoyada" manga={MANGA} temblor={3} f={f} />
            <ManoRealista id="mDer" x={790 + jx("c")} y={1580 + jx("d")} escala={1.15} giro={-12} pose="apoyada" manga={MANGA} temblor={3} f={f + 7} />
          </g>
        </Lienzo>
      </Mov>
      <Lente />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// el monitor CRT del mostrador con la cabina vacía; una taza desenfocada en primer plano
const MonitorPlano: Dibujo = ({ f }) => {
  const D = dur("monitor");
  return (
    <AbsoluteFill style={{ background: "#0b0907" }}>
      <Mov f={f} rango={[0, D]} de={[0, 40, 1.0]} a={[0, 0, 1.12]} temblor={2}>
        <AbsoluteFill>
          <Lienzo fondo="#0b0907">
            <rect width="1080" height="1920" fill="#16110c" />
            <Madera y={1480} id="maderaD" />
            <rect x="70" y="540" width="940" height="860" rx="40" fill="#2a2c30" />
            <rect x="70" y="540" width="940" height="60" rx="30" fill="#fff" opacity="0.05" />
            <rect x="100" y="570" width="880" height="800" rx="30" fill="#17181b" />
            <rect x="460" y="1400" width="160" height="90" fill="#2a2c30" />
            <circle cx="900" cy="1370" r="10" fill="#6dff9b" />
          </Lienzo>
        </AbsoluteFill>
        <div style={{ position: "absolute", left: `${(130 / 1080) * 100}%`, top: `${(600 / 1920) * 100}%`, width: `${(820 / 1080) * 100}%`, height: `${(740 / 1920) * 100}%`, borderRadius: 40, overflow: "hidden" }}>
          <CamaraSeguridad f={f} etiqueta="CAM 05 · ASCENSOR · P13" inicio="02:19:12" modo="DIRECTO" saltos={[0]} mini>
            <Lienzo>
              <Cabina f={f} />
            </Lienzo>
          </CamaraSeguridad>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)" }} />
        </div>
      </Mov>
      {/* taza desenfocada en primer plano */}
      <AbsoluteFill style={{ filter: "blur(14px)", transform: `translateX(${lerp(f, [0, D], [0, -60])}px)` }}>
        <Lienzo fondo="transparent">
          <rect x="-40" y="1380" width="300" height="420" rx="30" fill="#7a1f1f" />
          <ellipse cx="110" cy="1380" rx="150" ry="40" fill="#3a0e0e" />
          <path d="M260 1460 C360 1460 360 1640 260 1640" stroke="#7a1f1f" strokeWidth="40" fill="none" />
        </Lienzo>
      </AbsoluteFill>
      <Lente />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

const Trece: Dibujo = ({ f }) => {
  const t = en("trece", "trece.");
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[0, dur("trece")]} de={[0, 0, 1.0]} a={[0, 0, f >= t ? 1.35 : 1.15]} temblor={f >= t ? 5 : 2}>
        <LEDGrande f={f} numero="13" flecha={0} brillo={Math.floor(f / 4) % 9 === 3 ? 0.4 : 1} />
      </Mov>
      <Lente />
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ el cajón y el cuaderno
export const Cuaderno: React.FC<{ x: number; y: number; escala?: number; giro?: number }> = ({ x, y, escala = 1, giro = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}>
    <g style={{ filter: "drop-shadow(0px 14px 14px rgba(0,0,0,0.6))" }}>
      <rect x="-230" y="-310" width="460" height="620" rx="18" fill="#17181a" />
    </g>
    <rect x="-230" y="-310" width="460" height="620" rx="18" fill="url(#tapaG)" />
    <rect x="150" y="-310" width="22" height="620" fill="#7a1f1f" />
    <rect x="-150" y="-120" width="300" height="120" rx="6" fill="#e9e1cc" />
    <text x="0" y="-70" textAnchor="middle" fontFamily="'Caveat', 'DejaVu Sans', cursive" fontWeight="700" fontSize="40" fill="#1b1b3a">
      TURNO
    </text>
    <text x="0" y="-26" textAnchor="middle" fontFamily="'Caveat', 'DejaVu Sans', cursive" fontWeight="700" fontSize="40" fill="#1b1b3a">
      DE NOCHE
    </text>
    {/* esquinas gastadas */}
    <path d="M-230 280 L-200 310 L-230 310 Z M230 -280 L200 -310 L230 -310 Z" fill="#3a3b3e" />
  </g>
);

const Cajon: Dibujo = ({ f }) => {
  const D = dur("cajon");
  const abre = lerp(f, [ABRE_CAJON, ABRE_CAJON + 18], [0, 1]);
  const frente = 760 + abre * 760; // borde delantero del cajón
  return (
    <AbsoluteFill style={{ background: "#0e0905" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, -220, 1.12]} temblor={2}>
        <Lienzo fondo="#0e0905">
          <defs>
            <linearGradient id="tapaG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2a2b2f" />
              <stop offset="1" stopColor="#101113" />
            </linearGradient>
            <linearGradient id="interiorCajon" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#120b06" />
              <stop offset="1" stopColor="#3a2716" />
            </linearGradient>
          </defs>
          <Madera id="maderaE" />
          {/* hueco del cajón */}
          <rect x="140" y="760" width="800" height={frente - 760} fill="url(#interiorCajon)" />
          <g clipPath="url(#clipCajon)">
            <defs>
              <clipPath id="clipCajon">
                <rect x="160" y="760" width="760" height={Math.max(0, frente - 790)} />
              </clipPath>
            </defs>
            <g transform={`translate(0 ${frente - 1520})`}>
              <Cuaderno x={480} y={1130} escala={0.95} giro={-6} />
              {/* bolígrafo, llaves y linterna */}
              <rect x="760" y="900" width="26" height="380" rx="12" fill="#1f3c8a" transform="rotate(12 773 1090)" />
              <circle cx="820" cy="1350" r="34" fill="none" stroke="#b8bcc2" strokeWidth="8" />
              <rect x="800" y="1380" width="20" height="90" rx="6" fill="#c9a43e" />
              <rect x="200" y="1360" width="70" height="120" rx="14" fill="#222" />
            </g>
          </g>
          {/* frente del cajón con tirador, y la mano que tira */}
          <rect x="130" y={frente - 30} width="820" height="110" rx="8" fill="#4a2e18" />
          <rect x="130" y={frente - 30} width="820" height="16" fill="#fff" opacity="0.06" />
          <rect x="440" y={frente + 10} width="200" height="26" rx="13" fill="#b8bcc2" />
          <ManoRealista id="mCajon" x={560} y={frente + 300} escala={1.0} giro={4} pose="agarrar" manga={MANGA} f={f} />
        </Lienzo>
      </Mov>
      <Lente />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ páginas del cuaderno
const RENGLON = 64;
const LINEAS_PRISA = ["Si te llama,", "no contestes.", "Si contestas,", "NO BAJES."];

const Pagina: React.FC<{ escrito?: number; rojo?: number; viejo?: boolean; f: number }> = ({ escrito = 0, rojo = 0, viejo = false, f }) => {
  let quedan = escrito;
  const ROJO = "Ya ha contestado.";
  return (
    <g>
      <rect x="0" y="0" width="840" height="1180" fill="#efe8d6" />
      <rect x="0" y="0" width="840" height="1180" fill="url(#papelSombra)" />
      {Array.from({ length: 17 }, (_, i) => (
        <path key={i} d={`M0 ${120 + i * RENGLON} L840 ${120 + i * RENGLON}`} stroke="#8fb0d2" strokeOpacity="0.6" strokeWidth="2" />
      ))}
      <path d="M100 0 L100 1180" stroke="#d26a6a" strokeOpacity="0.7" strokeWidth="2.5" />
      {/* mancha de café */}
      <circle cx="660" cy="1000" r="90" fill="none" stroke="#8a5a2a" strokeOpacity="0.25" strokeWidth="10" />
      {viejo &&
        Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M120 ${110 + i * RENGLON} q60 -14 120 0 t120 0 t${80 + random(`ps${i}`) * 200} 0`} stroke="#2a2a6a" strokeOpacity="0.55" strokeWidth="4" fill="none" />
        ))}
      {LINEAS_PRISA.map((l, i) => {
        const txt = l.slice(0, Math.max(0, Math.floor(quedan)));
        quedan -= l.length;
        return (
          <text key={i} x="130" y={110 + (i * 2 + 1) * RENGLON} fontFamily="'Caveat', 'DejaVu Sans', cursive" fontWeight="700" fontSize={i === 3 ? 92 : 80} fill={i === 3 ? "#1a1a55" : "#22225e"} transform={`rotate(${-1.5 + i * 0.4} 130 ${110 + i * 128})`}>
            {txt}
          </text>
        );
      })}
      {escrito >= LINEAS_PRISA.join("").length && <path d="M130 640 C300 624 480 652 640 630" stroke="#1a1a55" strokeWidth="7" fill="none" />}
      {/* la otra letra: roja, temblorosa, letra a letra */}
      {ROJO.slice(0, Math.floor(rojo))
        .split("")
        .map((ch, i) => (
          <text
            key={i}
            x={130 + i * 31 + (random(`rx${i}`) - 0.5) * 6}
            y={900 + (random(`ry${i}`) - 0.5) * 16 + Math.sin(f / 3 + i) * 1.2}
            fontFamily="'DejaVu Serif', Georgia, serif"
            fontSize={62 + random(`rs${i}`) * 14}
            fill="#8e0f0f"
            transform={`rotate(${(random(`rr${i}`) - 0.5) * 16} ${130 + i * 31} 900)`}
          >
            {ch}
          </text>
        ))}
    </g>
  );
};

export const DefsPapel: React.FC = () => (
  <defs>
    <linearGradient id="papelSombra" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#000" stopOpacity="0.22" />
      <stop offset="0.12" stopColor="#000" stopOpacity="0" />
      <stop offset="0.9" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.1" />
    </linearGradient>
  </defs>
);

// pasan las páginas hasta la última
const PaginaPlano: Dibujo = ({ f }) => {
  const D = dur("pagina");
  return (
    <AbsoluteFill style={{ background: "#0e0905" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[-120, -40, 1.12]} temblor={2}>
        <Lienzo fondo="#0e0905">
          <DefsPapel />
          <Madera id="maderaF" />
          <g transform="translate(540 960) scale(0.62) translate(-840 -590)" style={{ filter: "drop-shadow(0 30px 30px rgba(0,0,0,0.6))" }}>
            <g transform="translate(0 0)">
              <Pagina viejo f={f} />
            </g>
            <g transform="translate(840 0)">
              <Pagina escrito={lerp(f, [PAGINAS[2] + 12, D], [0, 10], (t) => t)} f={f} />
            </g>
            {/* hojas que pasan: se doblan sobre el lomo */}
            {PAGINAS.map((t, i) => {
              const p = lerp(f, [t, t + 12], [0, 1]);
              if (p <= 0 || p >= 1) return null;
              const ancho = 840 * Math.cos(p * Math.PI);
              const x0 = ancho >= 0 ? 840 : 840 + ancho;
              return (
                <g key={i}>
                  <rect x={x0} y={-20 * Math.sin(p * Math.PI)} width={Math.abs(ancho)} height={1180} fill={ancho >= 0 ? "#f3ecdb" : "#e2dac6"} />
                  <rect x={x0} y={-20 * Math.sin(p * Math.PI)} width={Math.abs(ancho)} height={1180} fill="#000" opacity={0.25 * Math.sin(p * Math.PI)} />
                </g>
              );
            })}
            <rect x="828" y="0" width="24" height="1180" fill="#000" opacity="0.18" />
          </g>
        </Lienzo>
      </Mov>
      <Lente />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// la última página de cerca: «Si te llama, no contestes. Si contestas, no bajes.»
const TextoPlano: Dibujo = ({ f }) => {
  const D = dur("texto");
  const total = LINEAS_PRISA.join("").length;
  return (
    <AbsoluteFill style={{ background: "#0e0905" }}>
      <Mov f={f} rango={[0, D]} de={[60, 80, 1.15]} a={[30, 20, 1.28]} temblor={2}>
        <Lienzo fondo="#0e0905">
          <DefsPapel />
          <Madera id="maderaG" />
          <g transform="translate(120 360) scale(1.0) rotate(-2)">
            <Pagina escrito={lerp(f, [2, D * 0.86], [10, total], (t) => t)} f={f} />
          </g>
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 45% at 45% 40%, rgba(255,220,150,0.12), rgba(0,0,0,0) 70%)" }} />
      <Lente />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// más abajo, con otra letra, en rojo: «Ya ha contestado.»
const DebajoPlano: Dibujo = ({ f }) => {
  const D = dur("debajo");
  const t = en("debajo", "«Ya");
  const parpadea = f > t && random(`dp${Math.floor(f / 3)}`) < 0.12;
  return (
    <AbsoluteFill style={{ background: "#0e0905" }}>
      <Mov f={f} rango={[0, t]} de={[30, 20, 1.28]} a={[60, -420, 1.4]} temblor={f > t ? 4 : 2}>
        <Lienzo fondo="#0e0905">
          <DefsPapel />
          <Madera id="maderaH" />
          <g transform="translate(120 360) rotate(-2)">
            <Pagina escrito={999} rojo={lerp(f, [t - 2, Math.min(D - 4, t + 30)], [0, 17], (k) => k)} f={f} />
          </g>
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "#000", opacity: parpadea ? 0.55 : 0 }} />
      <Lente />
      <Acabado f={f} vineta={0.88} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ apagón en la portería
const ApagonPlano: Dibujo = ({ f }) => {
  const D = dur("apagon");
  const s0 = Math.round(0.45 * D);
  const pasos = [s0, s0 + 17, s0 + 33].filter((p) => f >= p).length; // al ritmo de los tres clonc de "luces_apagan"
  const negro = [0, 0.35, 0.6, 0.88][pasos];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Mov f={f} rango={[0, D]} de={[0, -300, 1.2]} a={[0, -330, 1.3]} temblor={2}>
        <Lienzo>
          <Porteria f={f} numero="13" luz={1 - pasos * 0.3} />
          <rect width="1080" height="1920" fill="#000" opacity={negro} />
          {/* solo queda el rojo del panel y el verde del monitor */}
          {pasos === 3 && (
            <g>
              <PantallaLED x={540} y={600} escala={0.75} numero="13" f={f} />
              <ellipse cx="540" cy="600" rx="260" ry="120" fill="#ff3b2f" opacity="0.08" />
              <rect x="738" y="1316" width="244" height="164" fill="#6dff9b" opacity="0.18" />
            </g>
          )}
        </Lienzo>
      </Mov>
      <Lente />
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

const DingPlano: Dibujo = ({ f }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Mov f={f} rango={[0, dur("ding")]} de={[0, 0, 1.25]} a={[0, 0, 1.1]} temblor={2}>
      <LEDGrande f={f} numero="1" flecha={0} />
    </Mov>
    <AbsoluteFill style={{ background: "#000", opacity: 0.45 }} />
    <AbsoluteFill style={{ background: "#fff", opacity: lerp(f, [0, 6], [0.35, 0]) }} />
    <Lente />
    <Acabado f={f} vineta={0.9} />
  </AbsoluteFill>
);

// puertas que se abren en la oscuridad: solo se ilumina la cabina
const PuertasPlano: Dibujo = ({ f }) => {
  const D = dur("puertas");
  const abierta = lerp(f, [2, 34], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Mov f={f} rango={[0, D]} de={[0, -300, 1.2]} a={[0, -360, 1.32]} temblor={3}>
        <Lienzo>
          <defs>
            <clipPath id="clipPuerta">
              <rect x={380 + 160 * (1 - abierta)} y="700" width={320 * abierta} height="620" />
            </clipPath>
          </defs>
          <Porteria f={f} numero="1" abierta={abierta} luz={0.5} />
          <rect width="1080" height="1920" fill="#000" opacity="0.86" />
          <g clipPath="url(#clipPuerta)">
            <InteriorCabina x={380} y={700} w={320} h={620} luz={1} />
          </g>
          <path d={`M${540 - 160 * abierta} 1320 L${540 + 160 * abierta} 1320 L${540 + 420 * abierta} 1920 L${540 - 420 * abierta} 1920 Z`} fill="#fffbe6" opacity={abierta * 0.16} />
          <Polvo f={f} n={30} color="#fffbe6" />
        </Lienzo>
      </Mov>
      <Lente />
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// la botonera: encima del 12, donde antes solo había tornillos, hay un botón 13 encendido
const BotonPlano: Dibujo = ({ f }) => {
  const t = en("boton", "encendido.");
  const pulso = 0.7 + Math.sin(f / 4) * 0.3;
  const filas = [
    [11, 12],
    [9, 10],
    [7, 8],
    [5, 6],
  ];
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[0, t]} de={[0, -260, 1.3]} a={[0, 380, f >= t ? 1.55 : 1.45]} temblor={2}>
        <Lienzo fondo="#5d636b">
          <defs>
            <linearGradient id="cepillado2" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#6d747d" />
              <stop offset="0.5" stopColor="#aab1b9" />
              <stop offset="1" stopColor="#646b74" />
            </linearGradient>
            <radialGradient id="botonRojo">
              <stop offset="0" stopColor="#ffd2c8" />
              <stop offset="0.5" stopColor="#ff4a32" />
              <stop offset="1" stopColor="#8a1408" />
            </radialGradient>
            <radialGradient id="botonBlanco" cx="0.4" cy="0.35">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#c9ced4" />
            </radialGradient>
          </defs>
          <rect width="1080" height="1920" fill="url(#cepillado2)" />
          {Array.from({ length: 90 }, (_, i) => (
            <path key={i} d={`M0 ${i * 22} L1080 ${i * 22 + 4}`} stroke="#fff" strokeOpacity="0.05" strokeWidth="2" />
          ))}
          <rect x="300" y="160" width="480" height="1660" rx="20" fill="#8e959e" stroke="#4f555c" strokeWidth="8" />
          {/* el 13 */}
          <g transform="translate(540 330)">
            <circle r="96" fill="#ff3b2f" opacity={0.25 * pulso} style={{ filter: "blur(18px)" }} />
            <circle r="78" fill="#4f555c" />
            <circle r="66" fill="url(#botonRojo)" opacity={pulso} />
            <circle r="66" fill="none" stroke="#ffb3a6" strokeWidth="3" strokeOpacity="0.7" />
            <text y="24" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="66" fill="#fff4f0" style={{ filter: "drop-shadow(0 0 6px #ff2a1a)" }}>
              13
            </text>
          </g>
          {filas.map((fila, r) =>
            fila.map((n, c) => {
              const cx = 440 + c * 200;
              const cy = 560 + r * 210;
              return (
                <g key={n}>
                  <circle cx={cx} cy={cy + 6} r="74" fill="#000" opacity="0.25" />
                  <circle cx={cx} cy={cy} r="74" fill="#4f555c" />
                  <circle cx={cx} cy={cy} r="64" fill="url(#botonBlanco)" />
                  <text x={cx} y={cy + 24} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="66" fill="#2a2f36">
                    {n}
                  </text>
                </g>
              );
            }),
          )}
          <ellipse cx="540" cy="330" rx="420" ry="280" fill="#ff3b2f" opacity={0.08 * pulso} />
        </Lienzo>
      </Mov>
      <Lente />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// el espejo de la cabina: desde el borde, una mano pálida hace «ven» con el índice
const ManoPlano: Dibujo = ({ f }) => {
  const D = dur("mano");
  const t = en("mano", "mano");
  const sale = lerp(f, [t - 10, t + 14], [0, 1]);
  const ven = f > t + 10 ? (Math.sin((f - t - 10) / 5) + 1) / 2 : 0;
  return (
    <AbsoluteFill style={{ background: "#1a1814" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[40, 40, 1.18]} temblor={3}>
        <Lienzo fondo="#1a1814">
          <defs>
            <linearGradient id="espejoG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#3b4650" />
              <stop offset="0.5" stopColor="#222a31" />
              <stop offset="1" stopColor="#151a1f" />
            </linearGradient>
            <clipPath id="clipEspejo">
              <rect x="150" y="300" width="780" height="1180" />
            </clipPath>
          </defs>
          <rect width="1080" height="1920" fill="#8a8476" />
          <rect width="1080" height="1920" fill="#000" opacity="0.35" />
          <rect x="130" y="280" width="820" height="1220" fill="#c8ccd1" />
          <rect x="150" y="300" width="780" height="1180" fill="url(#espejoG)" />
          <g clipPath="url(#clipEspejo)">
            {/* reflejo: la cabina detrás de ti y la portería oscura */}
            <rect x="380" y="560" width="320" height="920" fill="#0b0a09" />
            <rect x="150" y="1120" width="780" height="360" fill="#2a251f" />
            <rect x="150" y="300" width="780" height="70" fill="#fffbe6" opacity="0.18" />
            {/* la mano sale del borde del espejo */}
            <g transform={`translate(${interpolate(sale, [0, 1], [-420, 0])} 0)`}>
              <ManoRealista id="mEspejo" x={230} y={980} escala={1.65} giro={70} pose="llamar" llamar={ven} tono="palida" manga="#c9c6ba" f={f} sombra={false} />
            </g>
            {/* manchas y brillo del cristal */}
            <path d="M150 300 L520 300 L150 900 Z" fill="#fff" opacity="0.06" />
            {Array.from({ length: 8 }, (_, i) => (
              <ellipse key={i} cx={200 + random(`me${i}`) * 680} cy={360 + random(`mf${i}`) * 1060} rx={30 + random(`mg${i}`) * 50} ry={18 + random(`mh${i}`) * 30} fill="#fff" opacity="0.03" />
            ))}
          </g>
          <rect x="60" y="1560" width="960" height="22" rx="11" fill="#d4d8dd" />
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "#000", opacity: random(`mp${Math.floor(f / 3)}`) < 0.07 ? 0.45 : 0 }} />
      <Lente />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// final: ella está dentro de la cabina, al fondo... y de golpe, en la puerta
const FinalPlano: Dibujo = ({ f }) => {
  const D = dur("final");
  const salto = SALTO_FINAL();
  const cerca = f >= salto;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Mov f={f} rango={[0, D]} de={[0, -300, 1.25]} a={[0, -340, cerca ? 1.5 : 1.32]} temblor={cerca ? 6 : 2}>
        <Lienzo>
          <Porteria
            f={f}
            numero="13"
            abierta={1}
            luz={0.5}
            dentro={
              <g>
                <InteriorCabina x={380} y={700} w={320} h={620} luz={1} />
                {!cerca && <Mujer id="finM" x={540} y={1260} escala={0.85} giro={1} ojos={0.7} f={f} />}
              </g>
            }
          />
          <rect width="1080" height="1920" fill="#000" opacity="0.8" />
          <InteriorCabina x={380} y={700} w={320} h={620} luz={1} />
          {!cerca && <Mujer id="finM2" x={540} y={1260} escala={0.85} giro={1} ojos={0.7} f={f} />}
          {cerca && <Mujer id="finM3" x={540} y={1500} escala={1.45} giro={1} ojos={1} mira={0.3} f={f} />}
          <path d="M380 1320 L700 1320 L960 1920 L120 1920 Z" fill="#fffbe6" opacity="0.1" />
        </Lienzo>
      </Mov>
      <Relampago f={f} en={salto} />
      <Lente />
      <Acabado f={f} vineta={0.9} />
      <Iris f={f} rango={[D - 42, D - 4]} x={50} y={45} />
    </AbsoluteFill>
  );
};

export const DIBUJOS: Record<Ilustracion, Dibujo> = {
  descuelga: Descuelga,
  respiracion: Respiracion,
  voz: Voz,
  bajatu: BajaTu,
  cuelgo: Cuelgo,
  monitor: MonitorPlano,
  trece: Trece,
  cajon: Cajon,
  pagina: PaginaPlano,
  texto: TextoPlano,
  debajo: DebajoPlano,
  apagon: ApagonPlano,
  ding: DingPlano,
  puertas: PuertasPlano,
  boton: BotonPlano,
  mano: ManoPlano,
  final: FinalPlano,
};

