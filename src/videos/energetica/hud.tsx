import React from "react";
import { interpolate } from "remotion";
import { aparece } from "../cola/hud";
import tiempos from "./tiempos.json";

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si tomas un Red Bull al día durante 30 días?" (versión por dentro):
 * título, hitos, estómago y sangre, insulina, receptores de adenosina, corazón, tolerancia, sueño, azúcar,
 * hígado, dientes, abstinencia, consejos, cierre y subtítulos palabra a palabra. Valores ilustrativos salvo los de la etiqueta y los estudios.
 */

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const F = "Poppins, sans-serif";
const CIAN = "#5ad8ff";
const AMBAR = "#ffb347";
const NARANJA = "#ff9a5a";
const VERDE = "#7dffb0";
const ROJO = "#ff5a5a";
const ORO = "#ffd23a";
const sombra = "0 3px 14px rgba(0,0,0,0.9)";

/** Segundo absoluto en que se dice una palabra (instantes de la locución). */
export const momento = (inicioFrase: string, palabra: string) => {
  const f = tiempos.frases.find((x) => x.texto.startsWith(inicioFrase));
  if (!f) throw new Error(`frase no encontrada: ${inicioFrase}`);
  const i = f.texto.toLowerCase().indexOf(palabra.toLowerCase());
  if (i < 0)
    throw new Error(`palabra no encontrada: ${palabra} en "${f.texto}"`);
  return f.palabras[f.texto.slice(0, i).split(" ").length - 1] ?? f.inicio;
};
export const escena = (id: string) => tiempos.escenas.find((e) => e.id === id)!;

const Caja: React.FC<{
  children: React.ReactNode;
  o: number;
  color: string;
  fondo?: string;
  ancho?: number;
  top?: number;
}> = ({
  children,
  o,
  color,
  fondo = "rgba(6,10,22,0.64)",
  ancho = 380,
  top = 560,
}) => (
  <div
    style={{
      position: "absolute",
      right: 36,
      top,
      width: ancho,
      padding: "16px 20px",
      borderRadius: 20,
      background: fondo,
      border: `2px solid ${color}66`,
      boxShadow: `0 0 30px ${color}33`,
      opacity: o,
      transform: `scale(${0.92 + 0.08 * o})`,
      transformOrigin: "right top",
      fontFamily: F,
    }}
  >
    {children}
  </div>
);
const Nota: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      fontWeight: 500,
      fontSize: 15,
      color: "rgba(255,255,255,0.5)",
      marginTop: 8,
    }}
  >
    {children}
  </div>
);
const Cabecera: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{ fontWeight: 700, fontSize: 22, color: "#fff", letterSpacing: 1.5 }}
  >
    {children}
  </div>
);
const Barra: React.FC<{ v: number; color: string; alto?: number }> = ({
  v,
  color,
  alto = 14,
}) => (
  <div
    style={{
      height: alto,
      borderRadius: alto / 2,
      background: "rgba(255,255,255,0.12)",
      marginTop: 6,
      overflow: "hidden",
    }}
  >
    <div
      style={{
        width: `${Math.max(0, Math.min(1, v)) * 100}%`,
        height: "100%",
        borderRadius: alto / 2,
        background: color,
        boxShadow: `0 0 12px ${color}`,
      }}
    />
  </div>
);
/** Electrocardiograma que avanza con el tiempo para unas pulsaciones dadas. */
const Ecg: React.FC<{ tAbs: number; lpm: number; color?: string }> = ({
  tAbs,
  lpm,
  color = ROJO,
}) => {
  const W = 340;
  const H = 70;
  const pts: string[] = [];
  const per = 60 / lpm;
  for (let x = 0; x <= W; x += 3) {
    const tt = tAbs * 1.2 - (W - x) / 160;
    const f = (((tt % per) + per) % per) / per;
    const y =
      f < 0.06
        ? Math.sin((f / 0.06) * Math.PI) * -0.9
        : f < 0.1
          ? Math.sin(((f - 0.06) / 0.04) * Math.PI) * 0.35
          : f > 0.3 && f < 0.42
            ? Math.sin(((f - 0.3) / 0.12) * Math.PI) * -0.22
            : 0;
    pts.push(`${x},${(H / 2 + y * H * 0.5).toFixed(1)}`);
  }
  return (
    <svg width={W} height={H} style={{ display: "block", marginTop: 4 }}>
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth={3.5}
        strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 5px ${color})` }}
      />
    </svg>
  );
};

const FUEGO = "#ffd23a";
const ACENTO = FUEGO;
const AMARILLO = "#ffe07a";
const VERDE2 = "#5affb0";

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{ t: number }> = ({ t }) => {
  const fin = momento("Una lata", "Vamos") + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({
    opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl),
    transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`,
  });
  const glow = `0 0 40px rgba(255,210,58,0.6), ${sombra}`;
  return (
    <div
      style={{
        position: "absolute",
        left: 20,
        right: 20,
        top: 250,
        textAlign: "center",
        opacity: o,
        transform: `scale(${esc})`,
        fontFamily: F,
      }}
    >
      <div
        style={{
          ...l(0),
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1.12,
          color: "#fff",
          letterSpacing: 2,
          whiteSpace: "nowrap",
          textShadow: sombra,
          marginTop: 0,
        }}
      >
        ¿QUÉ LE PASA A TU CUERPO
      </div>
      <div
        style={{
          ...l(1),
          fontWeight: 800,
          fontSize: 52,
          lineHeight: 1.12,
          color: "#fff",
          letterSpacing: 2,
          whiteSpace: "nowrap",
          textShadow: glow,
          marginTop: 6,
        }}
      >
        SI TOMAS UN <span style={{ color: FUEGO }}>RED BULL</span> AL DÍA
      </div>
      <div
        style={{
          ...l(2),
          fontWeight: 800,
          fontSize: 52,
          lineHeight: 1.12,
          color: "#fff",
          letterSpacing: 2,
          whiteSpace: "nowrap",
          textShadow: glow,
          marginTop: 0,
        }}
      >
        DURANTE 30 DÍAS?
      </div>
    </div>
  );
};

export const AvisoInicial: React.FC<{ t: number }> = ({ t }) => {
  const a = momento("Una lata", "Vamos") + 0.6;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 236,
        textAlign: "center",
        opacity: aparece(t, a, a + 3.0, 0.5),
        fontFamily: F,
        fontWeight: 500,
        fontSize: 26,
        color: "rgba(255,255,255,0.8)",
        textShadow: sombra,
      }}
    >
      Contenido educativo · plazos orientativos
    </div>
  );
};

/* ------------------------------------------------------------------ hito de la línea de tiempo */
const HITOS: { id: string; grande: string; corto: string }[] = [
  { id: "min10", grande: "10 MINUTOS", corto: "10 min" },
  { id: "hora1", grande: "1 HORA", corto: "1 hora" },
  { id: "sem1", grande: "1 SEMANA", corto: "1 sem" },
  { id: "sem2", grande: "2 SEMANAS", corto: "2 sem" },
  { id: "mes1", grande: "1 MES", corto: "1 mes" },
];
export const Hito: React.FC<{ escena: string; t: number; dur: number }> = ({
  escena: id,
  t,
  dur,
}) => {
  const k = HITOS.findIndex((h) => h.id === id);
  if (k < 0) return null;
  const o = aparece(t, 0.15, dur + 0.2, 0.45);
  const golpe = interpolate(t, [0.15, 0.45, 0.85], [1.3, 0.95, 1], cl);
  const avance = k - 1 + interpolate(t, [0.4, 1.3], [0, 1], cl);
  const W = 860;
  const paso = W / (HITOS.length - 1);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 150,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity: o,
        fontFamily: F,
      }}
    >
      <div
        style={{
          transform: `scale(${golpe})`,
          padding: "6px 40px",
          borderRadius: 18,
          background: "rgba(4,18,30,0.55)",
          border: `2px solid ${FUEGO}66`,
          boxShadow: `0 0 30px ${FUEGO}33`,
        }}
      >
        <div
          style={{
            fontWeight: 800,
            fontSize: 64,
            color: "#fff",
            letterSpacing: 4,
            textAlign: "center",
            textShadow: `0 0 24px ${FUEGO}aa`,
          }}
        >
          {HITOS[k].grande}
        </div>
      </div>
      <div
        style={{ position: "relative", width: W, height: 64, marginTop: 18 }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 9,
            height: 4,
            borderRadius: 2,
            background: "rgba(255,210,58,0.18)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            width: Math.max(0, avance) * paso,
            top: 9,
            height: 4,
            borderRadius: 2,
            background: FUEGO,
            boxShadow: `0 0 10px ${FUEGO}`,
          }}
        />
        {HITOS.map((h, i) => {
          const on = Math.min(1, Math.max(0, avance - i + 1));
          const actual = i === k;
          return (
            <div
              key={h.id}
              style={{
                position: "absolute",
                left: i * paso,
                top: 0,
                transform: "translateX(-50%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: actual ? 22 : 16,
                  height: actual ? 22 : 16,
                  marginTop: actual ? 0 : 3,
                  borderRadius: 11,
                  background: on > 0.5 ? FUEGO : "rgba(255,210,58,0.25)",
                  boxShadow:
                    on > 0.5 ? `0 0 ${actual ? 18 : 8}px ${FUEGO}` : "none",
                }}
              />
              <div
                style={{
                  marginTop: 6,
                  fontSize: actual ? 22 : 19,
                  fontWeight: actual ? 800 : 600,
                  color: actual
                    ? "#fff"
                    : `rgba(255,255,255,${0.4 + on * 0.25})`,
                  whiteSpace: "nowrap",
                }}
              >
                {h.corto}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ chips sincronizados con la voz */
type Chip = { txt: string; col: string; a: number };
const Chips: React.FC<{
  tAbs: number;
  lista: Chip[];
  titulo: string;
  desde: number;
  hasta: number;
  nota?: string;
}> = ({ tAbs, lista, titulo, desde, hasta, nota }) => {
  const on = aparece(tAbs, desde, hasta, 0.4);
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 560,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        fontFamily: F,
        opacity: on,
      }}
    >
      <div
        style={{
          fontWeight: 800,
          fontSize: 32,
          color: "#fff",
          textShadow: sombra,
        }}
      >
        {titulo}
      </div>
      {lista.map((it) => {
        const o = interpolate(tAbs, [it.a - 0.15, it.a + 0.15], [0, 1], cl);
        const s = interpolate(
          tAbs,
          [it.a - 0.15, it.a + 0.1, it.a + 0.3],
          [0.7, 1.08, 1],
          cl,
        );
        return (
          <div
            key={it.txt}
            style={{
              opacity: o,
              transform: `scale(${s})`,
              transformOrigin: "left center",
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "9px 18px 9px 12px",
              borderRadius: 30,
              background: "rgba(3,10,24,0.62)",
              border: `2px solid ${it.col}99`,
              boxShadow: `0 0 18px ${it.col}44`,
              alignSelf: "flex-start",
            }}
          >
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: 8,
                background: it.col,
                boxShadow: `0 0 12px ${it.col}`,
              }}
            />
            <div style={{ fontWeight: 700, fontSize: 28, color: "#fff" }}>
              {it.txt}
            </div>
          </div>
        );
      })}
      {nota && (
        <div
          style={{
            fontWeight: 500,
            fontSize: 18,
            color: "rgba(255,255,255,0.62)",
            maxWidth: 420,
            marginTop: 4,
          }}
        >
          {nota}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ colores */
const CAFEINA = "#ffd23a";
const AZUCAR = "#ffffff";
const CANSANCIO = "#8aa0ff";
const CORAZON = "#ff5a7a";
const ACIDO = "#c8ff3a";
const DOLOR = "#ff4a4a";
const CALMA = "#5ad8ff";
const SANO = "#5affb0";
const NO = "#ff5a6a";
const ADENOSINA = "#9a8aff";
const ADRENALINA = "#ff5a4a";
const GLUCOSA = "#9af0ff";
const INSULINA = "#7dffa8";
const GRASA = "#ffd868";
const CAFE = "#ffb347";
void AMBAR; void NARANJA; void VERDE; void ROJO; void CIAN; void ACENTO; void AMARILLO; void VERDE2; void ORO;

/* ------------------------------------------------------------------ introducción */
export const CadaDia: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "80 mg de cafeína", col: CAFEINA, a: momento("Una lata", "cafeína") },
    { txt: "27 g de azúcar", col: AZUCAR, a: momento("Una lata", "azúcar") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Una lata (250 ml)"
      desde={momento("Una lata", "cafeína") - 0.3}
      hasta={escena("intro").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 10 minutos */
export const Trago: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Esófago", col: CAFEINA, a: momento("10 minutos", "esófago") },
    { txt: "Estómago", col: CAFEINA, a: momento("10 minutos", "estómago") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Por dentro"
      desde={momento("10 minutos", "minutos") - 0.3}
      hasta={momento("10 minutos", "estómago") - 0.6}
    />
  );
};

/** El azúcar y la cafeína pasan del estómago a la sangre; la glucosa sube rápido. */
export const PanelSangre: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("Desde ahí", "Desde") - 0.2, momento("Tu azúcar", "páncreas") - 0.6, 0.4);
  const filas = [
    { txt: "Azúcar ", sub: "→ sangre", col: AZUCAR, a: momento("Desde ahí", "azúcar") },
    { txt: "Cafeína ", sub: "→ sangre", col: CAFE, a: momento("Desde ahí", "cafeína") },
    { txt: "Glucosa: ", sub: "sube rápido", col: GLUCOSA, a: momento("Tu azúcar", "rápido") },
  ];
  return (
    <Caja o={o} color={FUEGO} ancho={420}>
      <Cabecera>DEL ESTÓMAGO A LA SANGRE</Cabecera>
      {filas.map((f) => {
        const k = interpolate(tAbs, [f.a - 0.3, f.a + 0.2], [0, 1], cl);
        return (
          <div key={f.txt + f.sub} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12, opacity: 0.15 + k * 0.85 }}>
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: 8,
                background: f.col,
                boxShadow: `0 0 ${4 + k * 12}px ${f.col}`,
              }}
            />
            <div style={{ fontSize: 23, fontWeight: 700, color: "#fff" }}>
              {f.txt}
              {f.sub && <span style={{ color: f.col }}>{f.sub}</span>}
            </div>
          </div>
        );
      })}
      
    </Caja>
  );
};

export const Insulina: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Suelta insulina", col: INSULINA, a: momento("Tu azúcar", "insulina") },
    { txt: "Glucosa → células", col: GLUCOSA, a: momento("Tu azúcar", "células") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Páncreas"
      desde={momento("Tu azúcar", "páncreas") - 0.6}
      hasta={escena("min10").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 1 hora */
export const Cafeina: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Pico en tu sangre", col: CAFE, a: momento("1 hora", "alto") },
    { txt: "Llega al cerebro", col: CAFE, a: momento("1 hora", "cerebro") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Hacia la hora"
      desde={momento("1 hora", "hora") - 0.2}
      hasta={momento("Allí", "Allí") - 0.3}
    />
  );
};

/** La adenosina se acumula y avisa del cansancio; la cafeína ocupa sus receptores. */
export const PanelReceptores: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("Allí", "Allí") - 0.3, momento("Además", "Además") - 0.3, 0.4);
  const filas = [
    { txt: "Adenosina: ", sub: "avisa del cansancio", col: ADENOSINA, a: momento("Allí", "cansado") },
    { txt: "Cafeína: ", sub: "ocupa su sitio", col: CAFE, a: momento("La cafeína ocupa", "ocupa") },
    { txt: "No notas ", sub: "el cansancio", col: SANO, a: momento("La cafeína ocupa", "notas") },
  ];
  return (
    <Caja o={o} color={FUEGO} ancho={440}>
      <Cabecera>RECEPTORES DE ADENOSINA</Cabecera>
      {filas.map((f) => {
        const k = interpolate(tAbs, [f.a - 0.3, f.a + 0.2], [0, 1], cl);
        return (
          <div key={f.txt + f.sub} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12, opacity: 0.15 + k * 0.85 }}>
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: 8,
                background: f.col,
                boxShadow: `0 0 ${4 + k * 12}px ${f.col}`,
              }}
            />
            <div style={{ fontSize: 23, fontWeight: 700, color: "#fff" }}>
              {f.txt}
              {f.sub && <span style={{ color: f.col }}>{f.sub}</span>}
            </div>
          </div>
        );
      })}
      
    </Caja>
  );
};

/** Tras una lata: más pulso y algo más de tensión (Grasser y col., 2014). */
export const PanelCorazon: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("Además", "Además") - 0.3, escena("hora1").fin + 0.1, 0.4);
  const filas = [
    { txt: "", sub: "Adrenalina en sangre", col: ADRENALINA, a: momento("Además", "adrenalina") },
    { txt: "", sub: "Pulso más rápido", col: CORAZON, a: momento("Además", "rápido") },
    { txt: "", sub: "Tensión algo más alta", col: NO, a: momento("Además", "tensión") },
  ];
  return (
    <Caja o={o} color={FUEGO} ancho={420}>
      <Cabecera>ADRENALINA</Cabecera>
      {filas.map((f) => {
        const k = interpolate(tAbs, [f.a - 0.3, f.a + 0.2], [0, 1], cl);
        return (
          <div key={f.txt + f.sub} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12, opacity: 0.15 + k * 0.85 }}>
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: 8,
                background: f.col,
                boxShadow: `0 0 ${4 + k * 12}px ${f.col}`,
              }}
            />
            <div style={{ fontSize: 23, fontWeight: 700, color: "#fff" }}>
              {f.txt}
              {f.sub && <span style={{ color: f.col }}>{f.sub}</span>}
            </div>
          </div>
        );
      })}
      <Nota>Grasser y col., 2014 · jóvenes sanos</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 semana */
export const Tolerancia: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Receptores nuevos", col: ADENOSINA, a: momento("1 semana", "fabrica") },
    { txt: "La lata despierta menos", col: CAFEINA, a: momento("Así", "menos") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Tolerancia"
      desde={momento("1 semana", "semana") - 0.2}
      hasta={momento("Y si la", "Y") - 0.3}
    />
  );
};

/** La cafeína tarda unas 5 horas en bajar a la mitad (vida media; varía según la persona). */
export const PanelTarde: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("Y si la", "Y") - 0.2, momento("Por eso", "Por") - 0.3, 0.4);
  const h = interpolate(tAbs, [momento("Y si la", "tarde"), momento("Y si la", "mitad")], [0, 5], cl);
  const k = interpolate(tAbs, [momento("Y si la", "tarde"), momento("Y si la", "mitad") + 0.4], [1, 0.5], cl);
  const ok = interpolate(tAbs, [momento("Y si la", "mitad") - 0.3, momento("Y si la", "mitad") + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={FUEGO} ancho={400}>
      <Cabecera>CAFEÍNA EN TU SANGRE</Cabecera>
      <div style={{ marginTop: 8, fontSize: 22, fontWeight: 600, color: "#fff" }}>
        +{Math.round(h)} horas
      </div>
      <Barra v={k} color={CAFEINA} alto={14} />
      <div style={{ marginTop: 10, fontSize: 23, fontWeight: 800, color: "#fff", opacity: 0.25 + ok * 0.75 }}>
        Aún queda <span style={{ color: CAFEINA }}>la mitad</span>
      </div>
      <Nota>Vida media de la cafeína: unas 5 h (varía según la persona)</Nota>
    </Caja>
  );
};

export const Sueno: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Sueño más ligero", col: CANSANCIO, a: momento("Por eso", "ligero") },
    { txt: "Y más corto", col: CANSANCIO, a: momento("Por eso", "corto") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="De noche"
      desde={momento("Por eso", "Por") - 0.3}
      hasta={escena("sem1").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** 27 g de azúcar por lata frente a los 25 g al día que la OMS considera ideales (menos del 5 % de la energía). */
export const PanelAzucar: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("2 semanas", "semanas") - 0.2, momento("Si no lo", "Si") - 0.3, 0.4);
  const n = interpolate(tAbs, [momento("2 semanas", "gramos") - 0.8, momento("2 semanas", "gramos") + 1.4], [0, 27], cl);
  const id = interpolate(tAbs, [momento("2 semanas", "ideal") - 0.3, momento("2 semanas", "25") + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={FUEGO} ancho={400}>
      <Cabecera>{Math.round(n)} G DE AZÚCAR</Cabecera>
      <div style={{ marginTop: 8, fontSize: 22, fontWeight: 600, color: "#fff" }}>Una lata</div>
      <Barra v={(n / 27) * 0.95} color={n > 25 ? NO : AZUCAR} alto={12} />
      <div style={{ marginTop: 8, fontSize: 22, fontWeight: 600, color: "#fff", opacity: 0.25 + id * 0.75 }}>
        Ideal en todo el día: <span style={{ color: SANO, fontWeight: 800 }}>25 g</span>
      </div>
      <Barra v={0.88 * id} color={SANO} alto={12} />
      <Nota>OMS, 2015 · azúcares añadidos, menos del 5 % de la energía</Nota>
    </Caja>
  );
};

export const Higado: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Azúcar que sobra → grasa", col: GRASA, a: momento("Si no lo", "grasa") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Hígado"
      desde={momento("Si no lo", "Si") - 0.3}
      hasta={momento("Y en tu boca", "Y") - 0.3}
    />
  );
};

export const Dientes: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Bacterias", col: ADENOSINA, a: momento("Y en tu boca", "bacterias") },
    { txt: "Ácido", col: ACIDO, a: momento("Y en tu boca", "ácido") },
    { txt: "Desgasta el esmalte", col: ACIDO, a: momento("Y en tu boca", "esmalte") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Tu boca"
      desde={momento("Y en tu boca", "Y") - 0.3}
      hasta={escena("sem2").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 1 mes */
export const Libres: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Sin cafeína", col: CAFEINA, a: momento("1 mes", "no") },
    { txt: "Receptores libres", col: ADENOSINA, a: momento("1 mes", "libres") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Un día sin lata"
      desde={momento("1 mes", "mes") - 0.2}
      hasta={momento("Llegan", "Llegan") - 0.3}
    />
  );
};

export const Abstinencia: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Dolor de cabeza", col: DOLOR, a: momento("Llegan", "dolor") },
    { txt: "Cansancio", col: CANSANCIO, a: momento("Llegan", "cansancio") },
    { txt: "Mal humor", col: NO, a: momento("Llegan", "humor") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Abstinencia"
      desde={momento("Llegan", "Llegan") - 0.3}
      hasta={momento("Es la", "Es") - 0.3}
    />
  );
};

/** Juliano y Griffiths, Psychopharmacology 2004: la abstinencia de cafeína dura de 2 a 9 días. */
export const PanelDias: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("Es la", "Es") - 0.2, escena("mes1").fin + 0.1, 0.4);
  const n = interpolate(tAbs, [momento("Es la", "2") - 0.6, momento("Es la", "9") + 0.3], [0, 9], cl);
  const ok = interpolate(tAbs, [momento("Es la", "días") - 0.2, momento("Es la", "días") + 0.5], [0, 1], cl);
  return (
    <Caja o={o} color={FUEGO} ancho={400}>
      <Cabecera>ABSTINENCIA DE CAFEÍNA</Cabecera>
      <div style={{ marginTop: 8, fontSize: 22, fontWeight: 600, color: "#fff" }}>Día {Math.max(1, Math.round(n))}</div>
      <Barra v={n / 9} color={ok > 0.5 ? SANO : DOLOR} alto={14} />
      <div style={{ marginTop: 10, fontSize: 23, fontWeight: 800, color: "#fff", opacity: 0.25 + ok * 0.75 }}>
        Dura de <span style={{ color: SANO }}>2 a 9 días</span>
      </div>
      <Nota>Juliano y Griffiths, 2004</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const fin = momento("¿Cuántas", "¿Cuántas") - 0.2;
  const items = [
    { txt: "No por la tarde", a: momento("Si la tomas", "tarde"), col: CALMA },
    { txt: "Nunca con alcohol", a: momento("Si la tomas", "alcohol"), col: NO },
    { txt: "Ni niños ni embarazadas", a: momento("No es para", "niños"), col: FUEGO },
    { txt: "Ni problemas de corazón", a: momento("No es para", "corazón"), col: CORAZON },
  ];
  return (
    <div
      style={{
        position: "absolute",
        left: 20,
        right: 20,
        top: 560,
        display: "flex",
        flexDirection: "column",
        gap: 16,
        alignItems: "center",
        fontFamily: F,
      }}
    >
      {items.map((it) => {
        const o = aparece(tAbs, it.a - 0.2, fin, 0.35);
        return (
          <div
            key={it.txt}
            style={{
              opacity: o,
              transform: `translateY(${(1 - o) * 16}px)`,
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "12px 24px",
              borderRadius: 34,
              background: "rgba(6,8,18,0.66)",
              border: `2px solid ${it.col}aa`,
              boxShadow: `0 0 22px ${it.col}44`,
            }}
          >
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: 9,
                background: it.col,
                boxShadow: `0 0 12px ${it.col}`,
              }}
            />
            <div style={{ fontWeight: 700, fontSize: 30, color: "#fff", whiteSpace: "nowrap" }}>
              {it.txt}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Cierre: React.FC<{ t: number; dur: number }> = ({ t, dur }) => {
  const a = momento("¿Cuántas", "¿Cuántas") - escena("final").inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 1.0, dur + 1, 0.7);
  const sh = `0 0 44px ${FUEGO}b0, 0 6px 20px rgba(0,0,0,0.85)`;
  const linea = (color: string) => ({
    fontWeight: 800,
    fontSize: 62,
    lineHeight: 1.05,
    color,
    letterSpacing: 2,
    whiteSpace: "nowrap" as const,
    textShadow: sh,
  });
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 30,
          right: 30,
          top: 250,
          textAlign: "center",
          opacity: o,
          transform: `translateY(${(1 - o) * 20}px)`,
          fontFamily: F,
        }}
      >
        <div
          style={{
            fontWeight: 600,
            fontSize: 40,
            color: "#fff4e0",
            letterSpacing: 3,
            textShadow: sombra,
          }}
        >
          Y TÚ…
        </div>
        <div style={linea("#fff")}>¿CUÁNTAS LATAS</div>
        <div style={linea(FUEGO)}>A LA SEMANA?</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 590,
          textAlign: "center",
          opacity: o2,
          fontFamily: F,
          fontWeight: 500,
          fontSize: 25,
          color: "rgba(255,255,255,0.82)",
          lineHeight: 1.35,
          textShadow: sombra,
        }}
      >
        Contenido educativo. No sustituye a tu médico.
        <br />
        Plazos orientativos; cada persona es distinta.
      </div>
    </>
  );
};

const CLAVE =
  /^(Red|Bull|30|días|80|miligramos|cafeína|27|gramos|azúcar|dentro|minutos|esófago|estómago|sangre|páncreas|insulina|células|hora|cerebro|adenosina|cansado|receptores|cansancio|adrenalina|corazón|rápido|tensión|semana|fabrica|encajar|menos|tarde|5|horas|mitad|sueño|ligero|corto|semanas|ideal|25|hígado|grasa|boca|bacterias|ácido|acidez|esmalte|dientes|mes|libres|dolor|cabeza|humor|abstinencia|2|9|alcohol|niños|embarazadas|latas)/i;
export const Subtitulos: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const s = tiempos.subtitulos.find(
    (x) => tAbs >= x.inicio - 0.05 && tAbs < x.fin + 0.1,
  );
  if (!s) return null;
  const fin = Math.max(s.fin, s.inicio + 0.12);
  const o = interpolate(
    tAbs,
    [s.inicio - 0.05, s.inicio + 0.06, fin, fin + 0.1],
    [0, 1, 1, 0],
    cl,
  );
  const pop = interpolate(
    tAbs,
    [s.inicio - 0.05, s.inicio + 0.12],
    [0.9, 1],
    cl,
  );
  const palabras = s.texto.split(" ");
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 1330,
        display: "flex",
        justifyContent: "center",
        opacity: o,
        transform: `scale(${pop})`,
      }}
    >
      <div
        style={{
          padding: "12px 26px",
          borderRadius: 18,
          background: "rgba(0,0,0,0.45)",
          fontFamily: F,
          fontWeight: 800,
          fontSize: 54,
          lineHeight: 1.16,
          textAlign: "center",
          color: "#fff",
          textShadow: "0 3px 10px rgba(0,0,0,0.95)",
        }}
      >
        {palabras.map((p, i) => {
          const dicha = tAbs >= s.palabras[i];
          const clave = CLAVE.test(p.replace(/^[¿(«]/, ""));
          return (
            <span
              key={i}
              style={{
                color: dicha
                  ? clave
                    ? ORO
                    : "#ffffff"
                  : "rgba(255,255,255,0.5)",
              }}
            >
              {p}
              {i < palabras.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};
