import React from "react";
import { AbsoluteFill } from "remotion";
import { LonLat } from "../comun/Globo";
import { aPantallaT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Paises, Rotulo, Titular } from "../comun/PiezasNapoleon";
import { C, DESPLAZ, F } from "./Imagenes";

// Imágenes de actualidad para Facebook (1080×1350) con el mapa realista (satélite, brillo 1.2, mar 0.35).
// Tono neutral: se cuentan las dos versiones y se pregunta al público. Fuentes y fecha en publicaciones/descripciones.md.

const SANS = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
const ORO = "#f2c230";
const MARINO = "#0f2a4a";

const HABANA: LonLat = [-82.36, 23.14]; // puerto de La Habana
const KEY_WEST: LonLat = [-81.78, 24.56];
const MIAMI: LonLat = [-80.19, 25.76];

// diana sobre el objetivo
const Diana: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} style={{ filter: "drop-shadow(0 0 10px rgba(255,23,68,0.8))" }}>
    <circle r={78} fill="rgba(255,23,68,0.15)" stroke="#ff1744" strokeWidth={6} />
    <circle r={44} fill="none" stroke="#ff1744" strokeWidth={5} />
    <circle r={10} fill="#ff1744" />
    {[0, 90, 180, 270].map((a) => (
      <line key={a} x1={0} y1={-94} x2={0} y2={-58} stroke="#ff1744" strokeWidth={6} transform={`rotate(${a})`} />
    ))}
  </g>
);

// cita de cada parte, con su bandera de color
const Cita: React.FC<{ quien: string; texto: string; color: string; x: number; y: number; giro: number }> = ({ quien, texto, color, x, y, giro }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: 470,
      transform: `rotate(${giro}deg)`,
      background: "rgba(8,18,36,0.92)",
      border: `4px solid ${color}`,
      borderRadius: 18,
      padding: "14px 20px",
      boxShadow: "0 12px 26px rgba(0,0,0,0.5)",
    }}
  >
    <div style={{ color, fontFamily: SANS, fontWeight: 900, fontSize: 30, letterSpacing: 1.5 }}>{quien}</div>
    <div style={{ color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 34, lineHeight: 1.15, marginTop: 6 }}>{texto}</div>
  </div>
);

const Opciones: React.FC<{ opciones: string[]; y: number }> = ({ opciones, y }) => (
  <div style={{ position: "absolute", top: y, left: 24, right: 24, display: "flex", gap: 12, justifyContent: "center" }}>
    {opciones.map((o, i) => (
      <div
        key={o}
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: MARINO,
          border: "3px solid rgba(255,255,255,0.9)",
          borderRadius: 999,
          padding: "8px 14px",
          boxShadow: "0 10px 24px rgba(0,0,0,0.45)",
        }}
      >
        <span style={{ width: 52, height: 52, borderRadius: 999, background: ORO, color: MARINO, fontFamily: SANS, fontWeight: 900, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {"ABC"[i]}
        </span>
        <span style={{ color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 25, lineHeight: 1.05, textTransform: "uppercase" }}>{o}</span>
      </div>
    ))}
  </div>
);

// ---------- EE. UU. ataca Cuba (28 de diciembre de 2026) ----------
export const FBAtaqueCuba: React.FC = () => {
  const cam = C(-81.6, 24.0, 15, 560);
  const p = aPantallaT(cam, HABANA) ?? [0, 0];
  const [hx, hy] = [p[0], p[1] - DESPLAZ];
  return (
    <AbsoluteFill style={{ background: "#0b2f55", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: -DESPLAZ, width: 1080, height: 1920 }}>
        <Tierra estilo="satelite" brillo={1.2} mar={0.35} fronteras={0.45} fuentes={["mundo", "america_norte", "eeuu", "cuba"]} camara={cam} f={F}>
          {(_p, trazo) => (
            <>
              <g opacity={0.35}>
                <Paises trazo={trazo} nombres={["United States of America"]} color="40,110,255" f={F} inicio={0} />
              </g>
              <Ciudad cam={cam} ll={MIAMI} nombre="Miami" f={F} inicio={0} lado="der" tam={30} />
              <Ciudad cam={cam} ll={KEY_WEST} nombre="Cayo Hueso" f={F} inicio={0} lado="der" tam={28} />
              <Rotulo cam={cam} ll={[-80.0, 22.25]} texto="Cuba" f={F} inicio={0} tam={48} />
            </>
          )}
        </Tierra>
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(6,16,34,0.92) 0%, rgba(6,16,34,0.5) 17%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 62%, rgba(6,16,34,0.85) 80%)" }} />
      <svg width={1080} height={1350} style={{ position: "absolute", inset: 0 }}>
        <Diana x={hx} y={hy} />
      </svg>
      <div style={{ position: "absolute", left: hx + 96, top: hy - 34, background: "#b71c1c", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 30, padding: "6px 16px", borderRadius: 10, boxShadow: "0 8px 18px rgba(0,0,0,0.5)" }}>
        PUERTO DE LA HABANA
      </div>
      <div style={{ position: "absolute", top: 26, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "#e53935", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 32, letterSpacing: 3, padding: "8px 28px", borderRadius: 12, transform: "rotate(-2deg)", boxShadow: "0 8px 20px rgba(0,0,0,0.45)" }}>
          ÚLTIMA HORA · 28 DIC 2026
        </div>
      </div>
      <Titular f={F} inicio={0} texto="EE. UU. ATACA CUBA" y={96} tam={84} />
      <Caja f={F} inicio={0} texto="4 objetivos militares bombardeados" y={214} fondo="#0f2a4a" tam={38} />
      <Cita quien="TRUMP" texto="«Es la fase uno… Cuba será libre»" color="#40c4ff" x={28} y={835} giro={-2} />
      <Cita quien="DÍAZ-CANEL" texto="«Completamente injustificado»" color="#ff5252" x={582} y={835} giro={2} />
      <div style={{ position: "absolute", top: 1010, left: 0, right: 0, textAlign: "center", color: ORO, fontFamily: SANS, fontWeight: 900, fontSize: 50, textShadow: "0 4px 12px rgba(0,0,0,0.8)" }}>
        ¿QUÉ CREES QUE PASARÁ AHORA?
      </div>
      <Opciones opciones={["Negociación", "Más ataques", "Cambio de gobierno"]} y={1090} />
      <Caja f={F} inicio={0} texto="👇 Comenta A, B o C" y={1230} fondo="#d9773a" tam={38} />
      <Creditos />
    </AbsoluteFill>
  );
};

export const ACTUALIDAD_FB = { FBAtaqueCuba };
