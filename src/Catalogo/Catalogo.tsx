import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Personaje2D } from "../comun/Personaje2D";
import { Conserje } from "../comun/Terror/Conserje";
import { Lienzo } from "../comun/Terror/Efectos";
import { ManoRealista, PoseMano } from "../comun/Terror/ManoRealista";
import { Mujer } from "../comun/Terror/Mujer";
import { Desconocido, Encargado } from "../comun/Terror/Personajes";
import { PersonaRealista } from "../comun/Terror/PersonaRealista";

// Catálogo visual de personajes y manos (composiciones fijas para enseñar lo que hay disponible).

const Rotulo: React.FC<{ x: number; y: number; t: string; s?: number }> = ({ x, y, t, s = 30 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700" fontSize={s} fill="#e9eef5">
    {t}
  </text>
);

const Fondo: React.FC<{ titulo: string }> = ({ titulo }) => (
  <g>
    <defs>
      <linearGradient id="fcat" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1b2230" />
        <stop offset="1" stopColor="#0c0f16" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#fcat)" />
    <text x="540" y="110" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="54" fill="#ffd27a">
      {titulo}
    </text>
    {[700, 1300].map((y) => (
      <rect key={y} x="40" y={y} width="1000" height="2" fill="#2e3646" />
    ))}
  </g>
);

export const CatalogoPersonajesTerror: React.FC = () => {
  const f = useCurrentFrame() + 40;
  return (
    <AbsoluteFill>
      <Lienzo>
        <Fondo titulo="PERSONAJES REALISTAS" />
        {/* fila 1: la mujer girando */}
        <Mujer id="m1" x={190} y={640} escala={0.78} giro={0} f={f} />
        <Mujer id="m2" x={540} y={640} escala={0.78} giro={0.5} f={f} />
        <Mujer id="m3" x={890} y={640} escala={0.78} giro={1} ojos={1} f={f} />
        <Rotulo x={190} y={680} t="De espaldas" s={26} />
        <Rotulo x={540} y={680} t="Girando" s={26} />
        <Rotulo x={890} y={680} t="De frente" s={26} />
        {/* fila 2: conserje, María, el hijo con pico */}
        <Conserje id="c1" x={190} y={1250} escala={0.82} f={f} />
        <PersonaRealista id="p1" x={540} y={1250} escala={0.82} ropa="#2e2e36" falda delantal mayor f={f} />
        <PersonaRealista id="p2" x={890} y={1250} escala={0.82} ropa="#6a5a3a" pantalon="#2e3440" bigote accion="pala" fase={0.2} f={f} />
        <Rotulo x={190} y={1288} t="Conserje" s={26} />
        <Rotulo x={540} y={1288} t="Mujer mayor" s={26} />
        <Rotulo x={890} y={1288} t="Obrero (pala)" s={26} />
        {/* fila 3: estilo terror plano */}
        <Encargado x={190} y={1850} escala={0.75} />
        <Encargado x={540} y={1850} escala={0.75} sonrisa={1} ojos={1} />
        <Desconocido x={890} y={1850} escala={0.82} />
        <Rotulo x={190} y={1895} t="Encargado" s={26} />
        <Rotulo x={540} y={1895} t="Sonrisa terror" s={26} />
        <Rotulo x={890} y={1895} t="Desconocido" s={26} />
      </Lienzo>
    </AbsoluteFill>
  );
};

const POSES: PoseMano[] = ["abierta", "relajada", "agarrar", "senalar", "llamar", "apoyada"];
export const CatalogoManos: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Lienzo>
        <Fondo titulo="MANOS ARTICULADAS" />
        {POSES.map((p, i) => {
          const x = 200 + (i % 3) * 340;
          const y = 520 + Math.floor(i / 3) * 560;
          return (
            <g key={p}>
              <defs>
                <clipPath id={`cc${i}`}>
                  <rect x={x - 170} y={y - 300} width="340" height="420" />
                </clipPath>
              </defs>
              <g clipPath={`url(#cc${i})`}>
                <ManoRealista id={`cm${i}`} x={x} y={y} escala={0.75} pose={p} llamar={0.6} f={f} />
              </g>
              <Rotulo x={x} y={y + 160} t={p === "senalar" ? "señalar" : p} s={30} />
            </g>
          );
        })}
        <defs>
          <clipPath id="ccp">
            <rect x="0" y="1340" width="1080" height="440" />
          </clipPath>
        </defs>
        <g clipPath="url(#ccp)">
          <ManoRealista id="cmp" x={360} y={1660} escala={0.75} pose="llamar" llamar={0.9} tono="palida" f={f} />
          <ManoRealista id="cmp2" x={720} y={1660} escala={0.75} pose="relajada" tono="palida" f={f} />
        </g>
        <Rotulo x={540} y={1840} t="Tono pálido (fantasma) con venas" s={30} />
      </Lienzo>
    </AbsoluteFill>
  );
};

export const CatalogoPersonaje2D: React.FC = () => {
  const f = useCurrentFrame() + 30;
  const acc = ["celebrar", "senalar", "sorpresa", "pensar", "telefono", "saludar"] as const;
  return (
    <AbsoluteFill style={{ background: "#0c0f16" }}>
      <Lienzo>
        <Fondo titulo="PERSONAJE 2D ANIMADO" />
      </Lienzo>
      {acc.map((a, i) => (
        <div key={a} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            <text x={200 + (i % 3) * 340} y={660 + Math.floor(i / 3) * 760} textAnchor="middle" fontFamily="Inter" fontWeight="700" fontSize="30" fill="#e9eef5">
              {a}
            </text>
          </svg>
          <Personaje2D f={f} x={200 + (i % 3) * 340} y={600 + Math.floor(i / 3) * 760} escala={0.62} acciones={[[0, a]]} />
        </div>
      ))}
    </AbsoluteFill>
  );
};
