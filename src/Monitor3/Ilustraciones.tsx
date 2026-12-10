import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Grano, Lienzo, Mov, lerp } from "../comun/Terror/Efectos";
import { Encapuchado } from "../comun/Terror/NuevosPersonajes";
import { PersonaRealista } from "../comun/Terror/PersonaRealista";
import { Dibujo } from "../comun/tipos";
import { Acabado, CamCompleta, Comoda, PantallaReceptor } from "../Monitor/Ilustraciones";
import { Cuarto, Mesa, Receptor, Salon } from "../Monitor/Vistas";
import { BebeEnBrazos, DedoLabios, Escalera, Gotas, HazFaros, ManoAdios, NineraEscondida, peldano, Pies, ruidoSombra } from "../Monitor/Vistas2";
import { dur, en, Ilustracion } from "./escenas";

const PrimerPlanoReceptor: React.FC<{ f: number; D: number; nivel: number; inicio: string; on?: number; saltos?: number[]; children: React.ReactNode; id: string }> = ({ f, D, nivel, inicio, on = 1, saltos, children, id }) => {
  const cx = 540;
  const cy = 1130;
  const s = 1.9;
  return (
    <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, -40, 1.1]} temblor={2}>
      <Lienzo fondo="#05070a">
        <Salon f={f} luz={on} id={`${id}Sal`} />
        <Mesa y={1500} luz={on} id={`${id}Mesa`} />
        <g transform={`translate(${cx} ${cy}) scale(${s})`}>
          <Receptor f={f} encendido={on > 0.5 ? 1 : 0} nivel={nivel} id={`${id}Rec`} />
        </g>
      </Lienzo>
      <PantallaReceptor cx={cx} cy={cy} s={s} on={on} f={f + 900} inicio={inicio} saltos={saltos}>
        <Lienzo fondo="#000">{children}</Lienzo>
      </PantallaReceptor>
    </Mov>
  );
};

// la «cosa»: figura encapuchada negra, sin farol, con los ojos encendidos
const Cosa: React.FC<{ x: number; y: number; escala: number; f: number; ojos?: number; id: string }> = ({ x, y, escala, f, ojos = 0.8, id }) => (
  <g style={{ filter: "brightness(0.55)" }}>
    <Encapuchado id={id} x={x} y={y} escala={escala} f={f} ojos={ojos} farol={false} />
  </g>
);

// respaldo del sofá en primer plano (la cámara está escondida detrás)
const RespaldoSofa: React.FC = () => (
  <g>
    <path d="M-40 1560 C200 1520 700 1520 1120 1580 L1120 1920 L-40 1920 Z" fill="#11151b" />
    <path d="M-40 1560 C200 1520 700 1520 1120 1580" stroke="#262d36" strokeWidth="10" fill="none" />
  </g>
);

// ------------------------------------------------------------------ 1. los pasos se detienen en el último escalón
const Escalon: Dibujo = ({ f }) => {
  const D = dur("escalon");
  const E = en("escalon", "escalón.");
  const pasos = Math.min(2, Math.floor(f / 18));
  const k = Math.max(0, 2 - pasos);
  const [, , w] = peldano(k);
  const [, y2] = peldano(k + 1);
  const [, y1] = peldano(k);
  const asiento = interpolate(f % 18, [0, 4], [-30, 0], { extrapolateRight: "clamp" }) * (pasos < 2 ? 1 : 0);
  const pieY = y2 + (y1 - y2) * 0.3 + asiento * (w / 980);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Mov f={f} rango={[0, D]} de={[0, -40, 1.05]} a={[0, -160, 1.2]} temblor={1.5}>
        <Lienzo fondo="#000">
          <Escalera f={f} id="ecEs" luz={0.95} />
          <Pies x={540} y={pieY} escala={(w / 980) * 1.05} id="ecPies" />
          {f > E && <Gotas f={f} x={500} y={pieY} />}
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.88} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 2. me escondo detrás del sofá
const Escondo: Dibujo = ({ f }) => {
  const D = dur("escondo");
  const R = en("escondo", "respiro.");
  return (
    <AbsoluteFill style={{ background: "#020304" }}>
      <Mov f={f} rango={[0, D]} de={[0, 40, 1.0]} a={[0, 0, 1.1]} temblor={lerp(f, [R - 6, R + 6], [1.5, 4])}>
        <Lienzo fondo="#020304">
          <defs>
            <radialGradient id="esVerde" cx="0.55" cy="0.25" r="0.7">
              <stop offset="0" stopColor="#5dff8f" stopOpacity="0.28" />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1080" height="1920" fill="#0b0f14" />
          <NineraEscondida f={f} susto={lerp(f, [R - 10, R], [0.4, 1])} id="esNi" />
          {/* lateral del sofá a la izquierda */}
          <rect x="-40" y="0" width="200" height="1920" fill="#0d1117" />
          <rect width="1080" height="1920" fill="url(#esVerde)" />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 3. algo cruza el salón arrastrando los pies
const Cruza: Dibujo = ({ f }) => {
  const D = dur("cruza");
  const x = lerp(f, [0, D], [1000, 360], (t) => t);
  return (
    <AbsoluteFill style={{ background: "#020304" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.05]} a={[40, -20, 1.1]} temblor={1.5}>
        <Lienzo fondo="#020304">
          <Salon f={f} luz={0.55} id="crSal" />
          <g transform={`translate(0 ${Math.abs(Math.sin(f / 9)) * -6})`}>
            <Cosa x={x} y={1620} escala={1.55} f={f} id="crCosa" />
          </g>
          <RespaldoSofa />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 4. en el monitor, la abuela vuelve a aparecer
const Abuela: Dibujo = ({ f }) => {
  const D = dur("abuela");
  const A = en("abuela", "abuela");
  const hay = f >= A - 1;
  return (
    <AbsoluteFill style={{ background: "#05070a" }}>
      <PrimerPlanoReceptor f={f} D={D} nivel={0.2 + 0.2 * Math.abs(Math.sin(f / 6))} inicio="03:13:02" saltos={[A - 3]} id="ab">
        <Cuarto f={f} angulo={0} bebe={false} mujer={hay ? 1 : 0} giroMujer={1} delante={<BebeEnBrazos f={f} id="abBb" />} id="abCu" />
      </PrimerPlanoReceptor>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 5. tiene al bebé en brazos
const Brazos: Dibujo = ({ f }) => {
  const D = dur("brazos");
  return (
    <AbsoluteFill>
      <CamCompleta f={f} inicio="03:13:06">
        <Mov f={f} rango={[0, D]} de={[-120, 500, 1.65]} a={[-150, 560, 1.85]}>
          <Lienzo fondo="#000">
            <Cuarto f={f} angulo={0} bebe={false} mujer={1} giroMujer={1} cabeza={-8} delante={<BebeEnBrazos f={f} id="brBb" />} id="brCu" />
          </Lienzo>
        </Mov>
      </CamCompleta>
      <Acabado f={f} vineta={0.6} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 6. se lleva un dedo a los labios
const Dedo: Dibujo = ({ f }) => {
  const D = dur("dedo");
  const L = en("dedo", "dedo");
  const sube = lerp(f, [L - 6, en("dedo", "labios.")], [0, 1]);
  const z = lerp(f, [0, D], [2.1, 2.45]);
  return (
    <AbsoluteFill>
      <CamCompleta f={f} inicio="03:13:09">
        <AbsoluteFill style={{ transform: `translate(${(540 - 630) * z}px, ${(960 - 620) * z}px) scale(${z})` }}>
          <Lienzo fondo="#000">
            <Cuarto f={f} angulo={0} bebe={false} mujer={1} giroMujer={1} ojos={0.7} delante={<DedoLabios sube={sube} f={f} id="deDe" />} id="deCu" />
          </Lienzo>
        </AbsoluteFill>
      </CamCompleta>
      <Acabado f={f} vineta={0.6} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 7. entonces lo entiendo: la foto de la abuela
const Entiendo: Dibujo = ({ f }) => {
  const D = dur("entiendo");
  return (
    <AbsoluteFill style={{ background: "#06080a" }}>
      <Mov f={f} rango={[0, D]} de={[80, 160, 1.45]} a={[80, 220, 1.6]} temblor={1}>
        <Comoda f={f} luto={1} vela={1} tarjeta={1} id="etCo" />
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 48% 45%, rgba(255,190,110,0.16), rgba(0,0,0,0) 70%)" }} />
      <Acabado f={f} vineta={0.85} frio={0.4} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 8. lo estaba escondiendo
const Escondiendo: Dibujo = ({ f }) => {
  const D = dur("escondiendo");
  return (
    <AbsoluteFill>
      <CamCompleta f={f} inicio="03:13:19">
        <Mov f={f} rango={[0, D]} de={[-80, 260, 1.5]} a={[-40, 160, 1.3]}>
          <Lienzo fondo="#000">
            <Cuarto f={f} angulo={0} bebe={false} mujer={1} giroMujer={1} cabeza={-12} delante={<BebeEnBrazos f={f} id="ecBb" />} movil={0} id="ecCu" />
            <rect width="1080" height="1920" fill="#000" opacity="0.35" />
          </Lienzo>
        </Mov>
      </CamCompleta>
      <Acabado f={f} vineta={0.75} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 9. esa cosa se para junto al sofá
const Junto: Dibujo = ({ f }) => {
  const D = dur("junto");
  const J = en("junto", "junto");
  const acerca = lerp(f, [0, J + 6], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#020304" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, 60, 1.12]} temblor={3}>
        <Lienzo fondo="#020304">
          <Salon f={f} luz={0.45} id="juSal" />
          <Cosa x={lerp(f, [0, J + 6], [900, 760])} y={2050 + (1 - acerca) * -200} escala={1.9 + acerca * 0.6} f={f} ojos={lerp(f, [J - 4, J + 2], [0.5, 1])} id="juCosa" />
          <RespaldoSofa />
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [J - 1, J + 2, J + 8], [0, 0.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
      <Acabado f={f} vineta={0.92} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 10. unos faros iluminan la ventana
const Faros: Dibujo = ({ f }) => {
  const D = dur("faros");
  const F = en("faros", "faros");
  const pos = lerp(f, [F - 6, D], [0, 1], (t) => t);
  return (
    <AbsoluteFill style={{ background: "#020304" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.05]} a={[0, -20, 1.1]} temblor={1.5}>
        <Lienzo fondo="#020304">
          <Salon f={f} luz={0.45} id="faSal" />
          <Cosa x={700} y={1640} escala={1.6} f={f} ojos={0.9} id="faCosa" />
          <HazFaros pos={pos} intensidad={lerp(f, [F - 6, F + 4], [0, 1])} />
          <RespaldoSofa />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.88} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 11. se abre la puerta: han vuelto los Ortega
const Recibidor: React.FC<{ f: number; abre: number; cerca?: boolean }> = ({ f, abre, cerca = false }) => (
  <Lienzo fondo="#07090c">
    <defs>
      <linearGradient id="reCalle" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b1422" />
        <stop offset="1" stopColor="#1d2a3a" />
      </linearGradient>
      <radialGradient id="reFaro" cx="0.3" cy="0.75" r="0.6">
        <stop offset="0" stopColor="#fff6dc" stopOpacity="0.5" />
        <stop offset="1" stopColor="#fff6dc" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="#1a1612" />
    <rect y="1480" width="1080" height="440" fill="#120e0b" />
    <rect x="270" y="480" width="540" height="1000" fill="url(#reCalle)" />
    {Array.from({ length: 60 }, (_, i) => {
      const x = 270 + random(`rll${i}`) * 540;
      const y = 480 + ((random(`rly${i}`) * 1000 + f * 34) % 1000);
      return <line key={i} x1={x} y1={y} x2={x - 4} y2={y + 26} stroke="#8fa4c0" strokeWidth="2" opacity="0.35" />;
    })}
    <rect x="270" y="480" width="540" height="1000" fill="url(#reFaro)" opacity={abre} />
    {/* los Ortega en la puerta, a contraluz */}
    <g opacity={abre}>
      {!cerca && <PersonaRealista id="seOrtega" x={640} y={1600} escala={1.55} ropa="#2e3a48" pantalon="#1c1c1c" piel="#c99a7a" pelo="#24160e" bigote f={f} />}
      <PersonaRealista id="sraOrtega" x={cerca ? 540 : 440} y={cerca ? 2350 : 1590} escala={cerca ? 3.1 : 1.45} ropa="#5a2b26" pantalon="#1e1a18" piel="#c99a7a" pelo="#24160e" falda f={f} />
    </g>
    {/* hoja de la puerta que se abre */}
    <path d={`M834 480 L${834 - (1 - abre) * 560 + abre * 176} ${480 - abre * 60} L${834 - (1 - abre) * 560 + abre * 176} ${1480 + abre * 80} L834 1480 Z`} fill="#4a3624" />
    <rect x="246" y="460" width="24" height="1020" fill="#3a2d20" />
    <rect x="810" y="460" width="24" height="1020" fill="#3a2d20" />
    <rect x="246" y="456" width="588" height="26" fill="#3a2d20" />
    <rect width="1080" height="1920" fill="#ffd9a0" opacity={0.08 * abre} />
  </Lienzo>
);

const Puerta: Dibujo = ({ f }) => {
  const D = dur("puerta");
  const abre = lerp(f, [en("puerta", "puerta.") - 8, en("puerta", "puerta.") + 14], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#07090c" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, -30, 1.1]} temblor={1.5}>
        <Recibidor f={f} abre={abre} />
      </Mov>
      <Acabado f={f} vineta={0.82} frio={0.6} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 12. la sombra se deshace en la oscuridad
const Sombra: Dibujo = ({ f }) => {
  const D = dur("sombra");
  const S = en("sombra", "deshace");
  const queda = lerp(f, [S - 4, D - 10], [1, 0]);
  const parp = f > S - 4 ? ruidoSombra(f) : 1;
  return (
    <AbsoluteFill style={{ background: "#020304" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.1]} a={[0, -20, 1.16]} temblor={1.5}>
        <Lienzo fondo="#020304">
          <Salon f={f} luz={0.4} id="soSal" />
          <rect width="1080" height="1920" fill="#ffd9a0" opacity="0.07" />
          <g opacity={queda * parp} style={{ filter: `blur(${(1 - queda) * 26}px)` }}>
            <Cosa x={620 + (random(`so${Math.floor(f / 2)}`) - 0.5) * 30 * (1 - queda)} y={1640} escala={1.6 + (1 - queda) * 0.3} f={f} ojos={queda} id="soCosa" />
          </g>
          <RespaldoSofa />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.86} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 13. subo corriendo: el bebé duerme (habitación con luz cálida)
const Corriendo: Dibujo = ({ f }) => {
  const D = dur("corriendo");
  const sube = lerp(f, [0, 14], [1, 0]);
  return (
    <AbsoluteFill style={{ background: "#120c06" }}>
      <AbsoluteFill style={{ filter: `sepia(0.75) saturate(1.5) brightness(0.92) blur(${sube * 16}px)` }}>
        <Mov f={f} rango={[0, D]} de={[0, sube * 200 - 40, 1.25]} a={[0, -160, 1.6]} temblor={2}>
          <Lienzo fondo="#120c06">
            <Cuarto f={f} angulo={0} bebe movil={0.25} id="coCu" />
          </Lienzo>
        </Mov>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 70% 40%, rgba(255,190,110,0.28), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />
      <Acabado f={f} vineta={0.75} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 14. la señora Ortega me abraza
const Abraza: Dibujo = ({ f }) => {
  const D = dur("abraza");
  return (
    <AbsoluteFill style={{ background: "#07090c" }}>
      <Mov f={f} rango={[0, D]} de={[0, 120, 1.0]} a={[0, 220, 1.12]} temblor={1}>
        <Recibidor f={f} abre={1} cerca />
      </Mov>
      <Acabado f={f} vineta={0.85} frio={0.5} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 15. «si subes… le enseñas el camino»: la abuela se despide y el monitor se apaga
const Camino: Dibujo = ({ f }) => {
  const D = dur("camino");
  const C = en("camino", "camino.»");
  const on = f < C ? 1 : f < C + 6 ? (random(`ca${f}`) > 0.5 ? 1 : 0) : 0;
  return (
    <AbsoluteFill style={{ background: "#05070a" }}>
      <PrimerPlanoReceptor f={f} D={D} nivel={0.1} inicio="03:21:40" on={on} id="ca">
        <Cuarto f={f} angulo={0} bebe mujer={1} giroMujer={1} delante={<ManoAdios f={f} id="caAd" />} id="caCu" />
      </PrimerPlanoReceptor>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 16. fin
const Fin: Dibujo = ({ f }) => {
  const S = en("fin", "Sígueme") - 2;
  const glitch = f >= S && f < S + 8 ? (random(`f3g${f}`) - 0.5) * 60 : 0;
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `translateX(${glitch}px)`, textAlign: "center", fontFamily: "Inter, system-ui, sans-serif", color: "#fff", padding: "0 90px" }}>
        <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.25, opacity: lerp(f, [0, 10], [0, 1]) }}>Nunca he vuelto a cuidar a un bebé.</div>
        <div style={{ fontSize: 200, fontWeight: 900, letterSpacing: 10, marginTop: 70, opacity: f >= S ? 1 : 0, textShadow: "6px 0 rgba(255,0,40,0.55), -6px 0 rgba(0,200,255,0.45)" }}>FIN</div>
        <div style={{ fontSize: 54, fontWeight: 700, marginTop: 40, color: "#cfd6dd", opacity: f >= S ? 1 : 0 }}>Sígueme para más historias</div>
      </div>
      <Grano f={f} opacidad={0.12} textura={false} />
    </AbsoluteFill>
  );
};

export const DIBUJOS: Record<Ilustracion, Dibujo> = {
  escalon: Escalon,
  escondo: Escondo,
  cruza: Cruza,
  abuela: Abuela,
  brazos: Brazos,
  dedo: Dedo,
  entiendo: Entiendo,
  escondiendo: Escondiendo,
  junto: Junto,
  faros: Faros,
  puerta: Puerta,
  sombra: Sombra,
  corriendo: Corriendo,
  abraza: Abraza,
  camino: Camino,
  fin: Fin,
};
