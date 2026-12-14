import React from "react";
import { geoCircle } from "d3-geo";
import { Caja, Ciudad, NARANJA, Paises, Rotulo, Titular, Zona } from "../comun/PiezasNapoleon";
import { BRITANIA, TRAJANO } from "../Roma/Ilustraciones";
import { C, F, Lamina } from "./Imagenes";

// Imágenes de Facebook para que la gente comente: preguntas tipo test, retos y «¿sabías que…?».
// Las respuestas NO salen en la imagen: van en publicaciones/descripciones.md para el comentario fijado.

const SANS = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
const ORO = "#f2c230";
const MARINO = "#0f2a4a";

// etiqueta de arriba («PREGUNTA», «RETO», «¿SABÍAS QUE…?»)
const Etiqueta: React.FC<{ texto: string; fondo?: string }> = ({ texto, fondo = "#e53935" }) => (
  <div style={{ position: "absolute", top: 34, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div
      style={{
        background: fondo,
        color: "#fff",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: 34,
        letterSpacing: 3,
        padding: "8px 30px",
        borderRadius: 12,
        transform: "rotate(-2deg)",
        boxShadow: "0 8px 20px rgba(0,0,0,0.45)",
        textTransform: "uppercase",
      }}
    >
      {texto}
    </div>
  </div>
);

// opciones A/B/C/D en rejilla de 2 columnas
const Opciones: React.FC<{ opciones: string[]; y?: number }> = ({ opciones, y = 1010 }) => (
  <div style={{ position: "absolute", top: y, left: 20, right: 20, display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>
    {opciones.map((o, i) => (
      <div
        key={o}
        style={{
          width: opciones.length === 3 ? 318 : 470,
          display: "flex",
          alignItems: "center",
          gap: opciones.length === 3 ? 10 : 16,
          background: MARINO,
          border: "3px solid rgba(255,255,255,0.9)",
          borderRadius: 999,
          padding: "10px 18px",
          boxShadow: "0 10px 24px rgba(0,0,0,0.45)",
        }}
      >
        <span
          style={{
            width: 58,
            height: 58,
            borderRadius: 999,
            background: ORO,
            color: MARINO,
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 36,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {"ABCD"[i]}
        </span>
        <span style={{ color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: opciones.length === 3 ? 29 : 36, textTransform: "uppercase", whiteSpace: "nowrap" }}>{o}</span>
      </div>
    ))}
  </div>
);

const Pie: React.FC<{ texto?: string }> = ({ texto = "👇 Responde en los comentarios" }) => (
  <Caja f={F} inicio={0} texto={texto} y={1245} fondo="#d9773a" tam={38} />
);

// países de África (world-atlas 50m)
const AFRICA = ["Zimbabwe", "Zambia", "Uganda", "Tunisia", "Togo", "Tanzania", "eSwatini", "S. Sudan", "Sudan", "South Africa", "Somalia", "Somaliland", "Sierra Leone", "Seychelles", "Senegal", "São Tomé and Principe", "Rwanda", "Nigeria", "Niger", "Namibia", "Mozambique", "Morocco", "W. Sahara", "Mauritius", "Mauritania", "Mali", "Malawi", "Madagascar", "Libya", "Liberia", "Lesotho", "Kenya", "Guinea-Bissau", "Guinea", "Ghana", "Gambia", "Gabon", "Ethiopia", "Eritrea", "Eq. Guinea", "Egypt", "Djibouti", "Côte d'Ivoire", "Dem. Rep. Congo", "Congo", "Comoros", "Chad", "Central African Rep.", "Cabo Verde", "Cameroon", "Burundi", "Burkina Faso", "Botswana", "Benin", "Angola", "Algeria"];

// ---------- 1. ¿Groenlandia o África? (la trampa del mapa de Mercator) ----------
export const FBPreguntaGroenlandia: React.FC = () => {
  const cam = C(-18, 40, 0.8, 760);
  return (
    <Lamina
      cam={cam}
      fuentes={["mundo", "europa", "america_norte"]}
      mapa={(trazo) => (
        <>
          <Paises trazo={trazo} nombres={AFRICA} color={NARANJA} f={F} inicio={0} />
          <Paises trazo={trazo} nombres={["Greenland"]} color="37,99,235" f={F} inicio={0} />
          <Rotulo cam={cam} ll={[-41, 70]} texto="Groenlandia" f={F} inicio={0} tam={44} />
          <Rotulo cam={cam} ll={[20, 8]} texto="África" f={F} inicio={0} tam={48} />
        </>
      )}
    >
      <Etiqueta texto="Pregunta de mapas" />
      <Titular f={F} inicio={0} texto="¿QUÉ ES MÁS GRANDE?" y={112} tam={70} />
      <Opciones opciones={["Groenlandia", "África", "Iguales"]} y={1110} />
      <Pie />
    </Lamina>
  );
};

// ---------- 2. ¿Roma o Nueva York? ----------
export const FBPreguntaRomaNY: React.FC = () => {
  const cam = C(-31, 42, 1.3, 680);
  return (
    <Lamina
      cam={cam}
      fuentes={["mundo", "europa", "america_norte"]}
      mapa={() => (
        <>
          <Ciudad cam={cam} ll={[-74.0, 40.71]} nombre="Nueva York" f={F} inicio={0} lado="der" tam={36} />
          <Ciudad cam={cam} ll={[12.48, 41.89]} nombre="Roma" f={F} inicio={0} lado="izq" tam={36} />
          <Rotulo cam={cam} ll={[-40, 30]} texto="Océano Atlántico" f={F} inicio={0} tam={36} />
        </>
      )}
    >
      <Etiqueta texto="¿Tú qué dices?" fondo="#156e46" />
      <Titular f={F} inicio={0} texto={"¿QUÉ CIUDAD ESTÁ\nMÁS AL NORTE?"} y={112} tam={66} />
      <Opciones opciones={["Roma", "Nueva York"]} y={1080} />
      <Pie texto="👇 Sin mirar Google: comenta" />
    </Lamina>
  );
};

// ---------- 3. Reto: los 2 países que no tocan Brasil ----------
export const FBRetoBrasil: React.FC = () => {
  const cam = C(-60, -22, 1.75, 690);
  return (
    <Lamina
      cam={cam}
      fuentes={["mundo", "sudamerica"]}
      fronteras={0.8}
      mapa={(trazo) => (
        <>
          <Paises trazo={trazo} nombres={["Brazil"]} color={NARANJA} f={F} inicio={0} />
          <Rotulo cam={cam} ll={[-52, -10]} texto="Brasil" f={F} inicio={0} tam={54} />
        </>
      )}
    >
      <Etiqueta texto="Reto" />
      <Titular f={F} inicio={0} texto={"BRASIL TOCA A CASI\nTODA SUDAMÉRICA…"} y={110} tam={62} />
      <Caja f={F} inicio={0} texto="Menos a 2 países. ¿Cuáles son?" y={1120} fondo="#0f2a4a" tam={44} giro={-2} />
      <Pie texto="👇 ¿Aciertas los dos? Comenta" />
    </Lamina>
  );
};

// ---------- 4. ¿Sabías que…? El círculo donde vive más de media humanidad ----------
const CIRCULO = geoCircle().center([99.7, 21.7]).radius(3300 / 111.2)();
export const FBSabiasCirculo: React.FC = () => {
  const cam = C(100, 22, 1.45, 720);
  return (
    <Lamina
      cam={cam}
      fuentes={["mundo", "asia"]}
      banda={34}
      mapa={(trazo) => (
        <>
          <path d={trazo(CIRCULO) ?? ""} fill="rgba(242,194,48,0.22)" stroke={ORO} strokeWidth={8} strokeDasharray="28 16" />
          <Rotulo cam={cam} ll={[80, 23]} texto="India" f={F} inicio={0} tam={36} />
          <Rotulo cam={cam} ll={[108, 34]} texto="China" f={F} inicio={0} tam={36} />
          <Rotulo cam={cam} ll={[115, 0]} texto="Indonesia" f={F} inicio={0} tam={30} />
        </>
      )}
    >
      <Etiqueta texto="¿Sabías que…?" fondo="#156e46" />
      <Titular f={F} inicio={0} texto={"DENTRO DE ESTE CÍRCULO\nVIVE MÁS GENTE QUE EN\nTODO EL RESTO DEL MUNDO"} y={108} tam={54} />
      <Caja f={F} inicio={0} texto="¿Te lo esperabas?" y={1130} fondo="#0f2a4a" tam={46} giro={-2} />
      <Pie texto="👇 ¿Lo sabías? Comenta SÍ o NO" />
    </Lamina>
  );
};

// ---------- 5. Test: la ciudad que nunca fue romana ----------
export const FBPreguntaRoma: React.FC = () => {
  const cam = C(17, 42, 1.8, 690);
  return (
    <Lamina
      cam={cam}
      mapa={(trazo) => (
        <>
          <Zona trazo={trazo} cam={cam} capas={[{ poligono: TRAJANO, color: NARANJA }, { poligono: BRITANIA, color: NARANJA }]} />
          <Rotulo cam={cam} ll={[14, 37]} texto="Imperio romano" f={F} inicio={0} tam={40} />
        </>
      )}
    >
      <Etiqueta texto="Solo para expertos" />
      <Titular f={F} inicio={0} texto={"¿CUÁL DE ESTAS CIUDADES\nNUNCA FUE ROMANA?"} y={110} tam={58} />
      <Opciones opciones={["Londres", "Estambul", "Berlín", "El Cairo"]} y={1010} />
      <Pie />
    </Lamina>
  );
};

// ---------- 6. Adivina el país ----------
export const FBAdivinaPais: React.FC = () => {
  const cam = C(-60, -22, 1.75, 690);
  return (
    <Lamina
      cam={cam}
      fuentes={["mundo", "sudamerica"]}
      fronteras={0.8}
      mapa={(trazo) => <Paises trazo={trazo} nombres={["Bolivia"]} color={NARANJA} f={F} inicio={0} />}
    >
      <Etiqueta texto="Adivina el país" fondo="#156e46" />
      <Titular f={F} inicio={0} texto="¿QUÉ PAÍS ES ESTE?" y={112} tam={70} />
      <Opciones opciones={["Paraguay", "Bolivia", "Perú", "Ecuador"]} y={1010} />
      <Pie />
    </Lamina>
  );
};

export const PREGUNTAS_FB = { FBPreguntaGroenlandia, FBPreguntaRomaNY, FBRetoBrasil, FBSabiasCirculo, FBPreguntaRoma, FBAdivinaPais };
