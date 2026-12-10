import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Grano, Lienzo, Linterna, Mov, lerp } from "../comun/Terror/Efectos";
import { ManoRealista } from "../comun/Terror/ManoRealista";
import { Dibujo } from "../comun/tipos";
import { Acabado, CamCompleta, PantallaReceptor } from "../Monitor/Ilustraciones";
import { Cuarto, Mesa, Receptor, Salon } from "../Monitor/Vistas";
import { BrazoSenala, Escalera, MovilMensaje, peldano, Pies, SombraFigura } from "../Monitor/Vistas2";
import { dur, en, Ilustracion } from "./escenas";

// receptor en primer plano con la imagen de la cámara
const PrimerPlanoReceptor: React.FC<{ f: number; D: number; nivel: number; inicio: string; saltos?: number[]; children: React.ReactNode; id: string }> = ({ f, D, nivel, inicio, saltos, children, id }) => {
  const cx = 540;
  const cy = 1130;
  const s = 1.9;
  return (
    <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, -40, 1.1]} temblor={2}>
      <Lienzo fondo="#05070a">
        <Salon f={f} luz={1} id={`${id}Sal`} />
        <Mesa y={1500} luz={1} id={`${id}Mesa`} />
        <g transform={`translate(${cx} ${cy}) scale(${s})`}>
          <Receptor f={f} encendido={1} nivel={nivel} id={`${id}Rec`} />
        </g>
      </Lienzo>
      <PantallaReceptor cx={cx} cy={cy} s={s} on={1} f={f + 900} inicio={inicio} saltos={saltos}>
        <Lienzo fondo="#000">{children}</Lienzo>
      </PantallaReceptor>
    </Mov>
  );
};

// ------------------------------------------------------------------ 1. me doy la vuelta (barrido lento hacia la escalera)
const Vuelta: Dibujo = ({ f }) => {
  const D = dur("vuelta");
  const M = en("vuelta", "Me");
  const giro = lerp(f, [M, D - 10], [1, 0]);
  return (
    <AbsoluteFill style={{ background: "#020304" }}>
      <AbsoluteFill>
        <Mov f={f} rango={[0, D]} de={[0, 0, 1.08]} a={[0, -20, 1.12]} temblor={2.5}>
          <AbsoluteFill style={{ transform: `translateX(${-giro * 1100}px)`, filter: giro > 0.05 && giro < 0.95 ? `blur(${Math.sin(giro * Math.PI) * 18}px)` : undefined }}>
            <Lienzo fondo="#020304">
              <Salon f={f} luz={0.8} id="vuSal" />
            </Lienzo>
          </AbsoluteFill>
          {/* lo que había antes: el monitor encendido, que se queda a la derecha */}
          <AbsoluteFill style={{ transform: `translateX(${(1 - giro) * 1100}px)`, opacity: giro }}>
            <Lienzo fondo="#020304">
              <Mesa y={1400} luz={1} id="vuMesa" />
              <g transform="translate(540 1200) scale(1.2)">
                <Receptor f={f} encendido={1} nivel={0.6} id="vuRec" />
              </g>
            </Lienzo>
          </AbsoluteFill>
        </Mov>
      </AbsoluteFill>
      <Acabado f={f} vineta={0.88} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 2. no hay nadie: la linterna del móvil
const Nadie: Dibujo = ({ f }) => {
  const D = dur("nadie");
  const E = en("nadie", "escalera,");
  const lxx = interpolate(f, [0, E, D], [28, 64, 56], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ly = interpolate(f, [0, E, D], [62, 48, 40], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#020304" }}>
      <Mov f={f} rango={[0, D]} de={[60, 0, 1.05]} a={[-60, 60, 1.15]} temblor={2}>
        <Lienzo fondo="#020304">
          <Salon f={f} luz={0.35} id="naSal" />
          <rect width="1080" height="1920" fill="#c9d6ff" opacity="0.08" />
        </Lienzo>
      </Mov>
      <Linterna f={f} x={lxx} y={ly} radio={34} />
      <Acabado f={f} vineta={0.75} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 3. la nana suena arriba: la escalera hacia la oscuridad
const Arriba: Dibujo = ({ f }) => {
  const D = dur("arriba");
  const A = en("arriba", "arriba.");
  const luzPuerta = lerp(f, [A - 6, A + 10], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Mov f={f} rango={[0, D]} de={[0, 160, 1.0]} a={[0, 560, 1.6]} temblor={1.5}>
        <Lienzo fondo="#000">
          <Escalera f={f} id="arEs" luz={0.9} />
          {/* rendija de luz verde de la habitación del bebé, arriba */}
          <rect x="520" y="440" width="40" height="80" fill="#7dffa6" opacity={0.15 + 0.5 * luzPuerta} style={{ filter: "blur(6px)" }} />
          <rect x="534" y="450" width="12" height="64" fill="#c9ffd6" opacity={0.3 + 0.6 * luzPuerta} />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 4. en el monitor, la mujer ha vuelto
const Vuelto: Dibujo = ({ f }) => {
  const D = dur("vuelto");
  const M = en("vuelto", "mujer");
  return (
    <AbsoluteFill style={{ background: "#05070a" }}>
      <PrimerPlanoReceptor f={f} D={D} nivel={0.3 + 0.3 * Math.abs(Math.sin(f / 5))} inicio="03:11:40" saltos={[M - 3]} id="vo">
        <Cuarto f={f} angulo={0} mujer={f >= M - 1 ? 1 : 0} id="voCu" />
      </PrimerPlanoReceptor>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 5. esta vez no está de espaldas: se gira
const Giro: Dibujo = ({ f }) => {
  const D = dur("giro");
  const N = en("giro", "no");
  const giro = lerp(f, [N - 6, D - 6], [0, 1]);
  return (
    <AbsoluteFill>
      <CamCompleta f={f} inicio="03:11:44" saltos={[N - 5]}>
        <Mov f={f} rango={[0, D]} de={[-60, 200, 1.3]} a={[-110, 360, 1.5]}>
          <Lienzo fondo="#000">
            <Cuarto f={f} angulo={0} mujer={1} giroMujer={giro} id="giCu" />
          </Lienzo>
        </Mov>
      </CamCompleta>
      <Acabado f={f} vineta={0.6} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 6. está mirando a la cámara. Me está mirando a mí
const Mira: Dibujo = ({ f }) => {
  const D = dur("mira");
  const MI = en("mira", "mí.");
  const zz = interpolate(f, [0, MI - 2, MI + 4, D], [1.6, 1.9, 2.5, 2.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ojos = lerp(f, [MI - 6, MI], [0.2, 1]);
  return (
    <AbsoluteFill>
      <CamCompleta f={f} inicio="03:11:48" saltos={[MI - 3, MI + 30]}>
        <AbsoluteFill style={{ transform: `translate(${(540 - 630) * zz}px, ${(960 - 600) * zz}px) scale(${zz})` }}>
          <Lienzo fondo="#000">
            <Cuarto f={f} angulo={0} mujer={1} giroMujer={1} ojos={ojos} cabeza={Math.sin(f / 25) * 3} id="miCu" />
          </Lienzo>
        </AbsoluteFill>
      </CamCompleta>
      <Acabado f={f} vineta={0.6} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 7. levanta un brazo y señala hacia abajo
const Senala: Dibujo = ({ f }) => {
  const D = dur("senala");
  const L = en("senala", "Levanta");
  const S = en("senala", "señala");
  const levanta = lerp(f, [L, S + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <CamCompleta f={f} inicio="03:11:53" saltos={[en("senala", "salón.")]}>
        <Mov f={f} rango={[0, D]} de={[-40, 260, 1.35]} a={[-20, 200, 1.5]}>
          <Lienzo fondo="#000">
            <Cuarto f={f} angulo={0} mujer={1} giroMujer={1} ojos={1} delante={<BrazoSenala levanta={levanta} f={f} id="seBr" />} id="seCu" />
          </Lienzo>
        </Mov>
      </CamCompleta>
      <Acabado f={f} vineta={0.6} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 8–9. el móvil vibra: mensaje de la señora Ortega
const Telefono: React.FC<{ f: number; escrito: number; banner: number; vibra: number; zoom: number; D: number }> = ({ f, escrito, banner, vibra, zoom, D }) => {
  const dx = vibra > 0 ? Math.sin(f * 2.7) * 9 * vibra : 0;
  return (
    <AbsoluteFill style={{ background: "#040608" }}>
      <AbsoluteFill style={{ filter: "blur(16px)", opacity: 0.7 }}>
        <Lienzo fondo="#040608">
          <Salon f={f} luz={1} id="teSal" />
        </Lienzo>
      </AbsoluteFill>
      <Mov f={f} rango={[0, D]} de={[0, 80, zoom]} a={[0, 120, zoom * 1.08]} temblor={2}>
        <Lienzo fondo="transparent">
          <g transform={`translate(${540 + dx} 1060) rotate(-3)`}>
            <circle r="700" fill="#9fc3ff" opacity="0.06" />
            <MovilMensaje f={f} escrito={escrito} banner={banner} texto="Pase lo que pase, NO SUBAS." />
          </g>
          <ManoRealista id="teMano" x={560 + dx} y={1680} escala={1.05} giro={-5} pose="agarrar" manga="#4b5563" temblor={1.5} f={f} />
        </Lienzo>
      </Mov>
      <Acabado f={f} />
    </AbsoluteFill>
  );
};

const Vibra: Dibujo = ({ f }) => {
  const D = dur("vibra");
  const V = en("vibra", "vibra");
  const vibra = f >= V - 3 && f < V + 18 ? 1 : 0;
  const banner = lerp(f, [V, V + 8], [0, 1]) * lerp(f, [en("vibra", "Ortega:") , en("vibra", "Ortega:") + 10], [1, 0]);
  return <Telefono f={f} D={D} escrito={0} banner={banner} vibra={vibra} zoom={0.95} />;
};

const Mensaje: Dibujo = ({ f }) => {
  const D = dur("mensaje");
  const escrito = lerp(f, [0, en("mensaje", "subas.»") + 4], [0, 1], (x) => x);
  return <Telefono f={f} D={D} escrito={escrito} banner={0} vibra={0} zoom={1.2} />;
};

// ------------------------------------------------------------------ 10. vuelvo al monitor: la cuna está vacía
const Vacia: Dibujo = ({ f }) => {
  const D = dur("vacia");
  const V = en("vacia", "vacía.");
  const barrido = lerp(f, [0, 8], [1, 0]);
  return (
    <AbsoluteFill style={{ background: "#05070a" }}>
      <AbsoluteFill style={{ transform: `translateX(${barrido * -900}px)`, filter: barrido > 0.02 ? `blur(${barrido * 30}px)` : undefined }}>
        <PrimerPlanoReceptor f={f} D={D} nivel={0.15} inicio="03:12:09" saltos={[V - 3]} id="va">
          <Cuarto f={f} angulo={0} bebe={f < V - 1} id="vaCu" />
        </PrimerPlanoReceptor>
      </AbsoluteFill>
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 11. el bebé ya no está
const YaNo: Dibujo = ({ f }) => {
  const D = dur("yano");
  return (
    <AbsoluteFill>
      <CamCompleta f={f} inicio="03:12:14" saltos={[en("yano", "no")]}>
        <Mov f={f} rango={[0, D]} de={[200, -200, 1.6]} a={[300, -360, 2.1]}>
          <Lienzo fondo="#000">
            <Cuarto f={f} angulo={0} bebe={false} movil={0} id="yaCu" />
          </Lienzo>
        </Mov>
      </CamCompleta>
      <Acabado f={f} vineta={0.6} frio={0} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 12. en la escalera empiezan a sonar pasos
const EscaleraPasos: Dibujo = ({ f }) => {
  const D = dur("escalera");
  const P = en("escalera", "pasos.");
  const baja = lerp(f, [P - 20, D], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Mov f={f} rango={[0, D]} de={[0, 260, 1.25]} a={[0, 180, 1.32]} temblor={1.5}>
        <Lienzo fondo="#000">
          <Escalera f={f} id="esEs" luz={0.85} />
          {/* la sombra baja por la pared izquierda */}
          <SombraFigura x={330 - baja * 60} y={700 + baja * 260} escala={0.55 + baja * 0.3} opacidad={0.35 + baja * 0.45} />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 13. pasos descalzos, que bajan
const Descalzos: Dibujo = ({ f }) => {
  const D = dur("descalzos");
  // baja un peldaño cada ~0,5 s (de golpe, como un paso)
  const pasos = Math.min(4, Math.floor(f / 15));
  const k = 6 - pasos;
  const [, , w] = peldano(k);
  const [, y2] = peldano(k + 1);
  const [, y1] = peldano(k);
  const asiento = interpolate(f % 15, [0, 4], [-30, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Mov f={f} rango={[0, D]} de={[0, 420, 1.55]} a={[0, 300, 1.7]} temblor={2}>
        <Lienzo fondo="#000">
          <Escalera f={f} id="deEs" luz={0.9} />
          <Pies x={540} y={y2 + (y1 - y2) * 0.32 + asiento * (w / 980)} escala={(w / 980) * 1.05} id="dePies" />
        </Lienzo>
      </Mov>
      <Acabado f={f} vineta={0.88} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 14. ¿qué harías tú? / parte 3
const Final: Dibujo = ({ f }) => {
  const P = en("final", "Parte") - 2;
  if (f < P) {
    const ve = (p: string) => f >= en("final", p);
    return (
      <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: "Inter, system-ui, sans-serif", fontWeight: 800, fontSize: 110, color: "#fff", textAlign: "center", lineHeight: 1.2 }}>
          <div style={{ opacity: ve("¿Qué") ? 1 : 0 }}>{ve("harías") ? "¿Qué harías" : "¿Qué"}</div>
          <div style={{ opacity: ve("tú?") ? 1 : 0 }}>tú?</div>
        </div>
        <Grano f={f} opacidad={0.1} textura={false} />
      </AbsoluteFill>
    );
  }
  const k = f - P;
  const glitch = k < 8 ? (random(`f2g${f}`) - 0.5) * 60 : 0;
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `translateX(${glitch}px)`, textAlign: "center", fontFamily: "Inter, system-ui, sans-serif", color: "#fff" }}>
        <div style={{ fontSize: 50, letterSpacing: 12, color: "#9aa4ad", marginBottom: 30 }}>EL MONITOR DEL BEBÉ</div>
        <div style={{ fontSize: 190, fontWeight: 900, letterSpacing: 6, lineHeight: 1, textShadow: "6px 0 rgba(255,0,40,0.55), -6px 0 rgba(0,200,255,0.45)" }}>PARTE 3</div>
        <div style={{ fontSize: 64, fontWeight: 700, marginTop: 40, opacity: f >= en("final", "perfil.") - 6 ? 1 : 0.35 }}>en mi perfil</div>
      </div>
      <Grano f={f} opacidad={0.12} textura={false} />
    </AbsoluteFill>
  );
};

export const DIBUJOS: Record<Ilustracion, Dibujo> = {
  vuelta: Vuelta,
  nadie: Nadie,
  arriba: Arriba,
  vuelto: Vuelto,
  giro: Giro,
  mira: Mira,
  senala: Senala,
  vibra: Vibra,
  mensaje: Mensaje,
  vacia: Vacia,
  yano: YaNo,
  escalera: EscaleraPasos,
  descalzos: Descalzos,
  final: Final,
};
