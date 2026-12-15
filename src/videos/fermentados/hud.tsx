import React from "react";
import { interpolate } from "remotion";
import { aparece } from "../cola/hud";
import tiempos from "./tiempos.json";

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si comes alimentos fermentados cada día durante 30 días?":
 * título, hito de la línea de tiempo, el viaje de las bacterias, lactosa, microbiota, fibra, estudio citado,
 * consejos, cierre y subtítulos palabra a palabra.
 * Valores ilustrativos salvo los del estudio.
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

const FUEGO = "#ffd27a";
const ACENTO = FUEGO;
const AMARILLO = "#ffe07a";
const VERDE2 = "#5affb0";

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{ t: number }> = ({ t }) => {
  const fin = momento("Yogur, kéfir", "Vamos") + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({
    opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl),
    transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`,
  });
  const glow = `0 0 40px rgba(255,210,122,0.6), ${sombra}`;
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
          color: "#fff",
          letterSpacing: 2,
          textShadow: sombra,
        }}
      >
        ¿QUÉ LE PASA A TU CUERPO
      </div>
      <div
        style={{
          ...l(1),
          fontWeight: 800,
          fontSize: 60,
          lineHeight: 1.15,
          color: "#fff",
          letterSpacing: 1,
          marginTop: 6,
          whiteSpace: "nowrap",
          textShadow: glow,
        }}
      >
        SI COMES <span style={{ color: FUEGO }}>FERMENTADOS</span>
      </div>
      <div
        style={{
          ...l(2),
          fontWeight: 800,
          fontSize: 52,
          lineHeight: 1.1,
          color: "#fff",
          letterSpacing: 2,
          whiteSpace: "nowrap",
          textShadow: glow,
        }}
      >
        CADA DÍA DURANTE 30 DÍAS?
      </div>
    </div>
  );
};

export const AvisoInicial: React.FC<{ t: number }> = ({ t }) => {
  const a = momento("Yogur, kéfir", "Vamos") + 0.6;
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
  { id: "dia1", grande: "1 DÍA", corto: "1 día" },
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
            background: "rgba(255,210,122,0.18)",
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
                  background: on > 0.5 ? FUEGO : "rgba(255,210,122,0.25)",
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
const YOGUR = "#ffe9a8";
const ACIDO = "#c8ff4a";
const FIBRA = "#6aff8a";
const BUTI = "#ffc23a";
const INFLA = "#ff3a5a";
const SANO = "#5affb0";
const MICRO = "#c8a0ff";
const KIMCHI = "#ff6a3a";

/* ------------------------------------------------------------------ introducción */
export const Alimentos: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Yogur", col: YOGUR, a: momento("Yogur, kéfir", "Yogur") },
    { txt: "Kéfir", col: "#e0f0ff", a: momento("Yogur, kéfir", "kéfir") },
    { txt: "Chucrut", col: "#f0e6a8", a: momento("Yogur, kéfir", "chucrut") },
    { txt: "Kimchi", col: KIMCHI, a: momento("Yogur, kéfir", "kimchi") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Fermentados"
      desde={momento("Yogur, kéfir", "Yogur") - 0.3}
      hasta={escena("intro").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Cuántas bacterias del yogur quedan en cada tramo del viaje (esquema). */
export const PanelViaje: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const a = momento("1 día", "cucharada") - 0.3;
  const o = aparece(tAbs, a, momento("Y si te sienta", "Y") - 0.2, 0.4);
  const m = interpolate(
    tAbs,
    [momento("1 día", "millones") - 0.3, momento("1 día", "millones") + 0.5],
    [0, 1],
    cl,
  );
  const ac = interpolate(
    tAbs,
    [momento("Muchas no", "ácido") - 0.3, momento("Muchas no", "pero") + 0.2],
    [0, 1],
    cl,
  );
  const ll = interpolate(
    tAbs,
    [
      momento("Muchas no", "algunas") - 0.3,
      momento("Muchas no", "intestino") + 0.3,
    ],
    [0, 1],
    cl,
  );
  const fila = (txt: string, v: number, col: string, op: number) => (
    <div style={{ opacity: op, marginTop: 10 }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: "#fff" }}>{txt}</div>
      <Barra v={v} color={col} alto={14} />
    </div>
  );
  return (
    <Caja o={o} color={YOGUR}>
      <Cabecera>EL VIAJE DE LAS BACTERIAS</Cabecera>
      {fila("Cucharada: millones vivas", m * 0.95, YOGUR, 1)}
      {fila("Estómago: el ácido", 0.95 - ac * 0.7, ACIDO, 0.25 + ac * 0.75)}
      {fila("Llegan al intestino", ll * 0.22, SANO, 0.25 + ll * 0.75)}
      <Nota>Esquema ilustrativo</Nota>
    </Caja>
  );
};

export const PanelLactosa: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const a = momento("Y si te sienta", "Y") - 0.2;
  const o = aparece(tAbs, a, escena("dia1").fin + 0.2, 0.4);
  const k = interpolate(
    tAbs,
    [
      momento("Y si te sienta", "lactosa") - 0.4,
      momento("Y si te sienta", "lactosa") + 0.4,
    ],
    [0, 1],
    cl,
  );
  return (
    <Caja o={o} color={YOGUR}>
      <Cabecera>LACTOSA (AZÚCAR DE LA LECHE)</Cabecera>
      <div
        style={{ marginTop: 10, fontSize: 24, fontWeight: 700, color: "#fff" }}
      >
        <span style={{ color: "#fff" }}>⬡</span>
        <span style={{ color: YOGUR }}>⬡</span>
        <span style={{ opacity: 0.4 + k * 0.6 }}> → </span>
        <span style={{ opacity: 0.4 + k * 0.6 }}>
          ⬡ + <span style={{ color: YOGUR }}>⬡</span>
        </span>
      </div>
      <div
        style={{
          opacity: k,
          marginTop: 8,
          fontSize: 22,
          fontWeight: 800,
          color: YOGUR,
        }}
      >
        Las bacterias del yogur la parten
      </div>
      <Nota>EFSA, 2010 · yogur con cultivos vivos</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 semana */
export const Microbiota: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    {
      txt: "Billones de bacterias",
      col: MICRO,
      a: momento("1 semana", "billones"),
    },
    {
      txt: "Tu microbiota",
      col: "#ffffff",
      a: momento("1 semana", "microbiota"),
    },
    {
      txt: "Las del yogur: de paso",
      col: YOGUR,
      a: momento("Las del yogur", "paso"),
    },
    {
      txt: "Conviven con las tuyas",
      col: SANO,
      a: momento("Las del yogur", "conviven"),
    },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Tu intestino"
      desde={momento("1 semana", "semana") - 0.1}
      hasta={escena("sem1").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 2 semanas */
export const PanelFibra: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const e = escena("sem2");
  const o = aparece(tAbs, e.inicio + 0.6, e.fin + 0.2, 0.4);
  const pasos = [
    { txt: "Fibra", col: FIBRA, a: momento("2 semanas", "fibra") },
    {
      txt: "Tus bacterias la fermentan",
      col: MICRO,
      a: momento("2 semanas", "fermentan"),
    },
    {
      txt: "Sustancias (como el butirato)",
      col: BUTI,
      a: momento("2 semanas", "sustancias"),
    },
    {
      txt: "Alimentan tus células",
      col: "#ffb0c0",
      a: momento("2 semanas", "células"),
    },
    {
      txt: "Pared más fuerte",
      col: SANO,
      a: momento("Y así refuerzan", "refuerzan"),
    },
  ];
  return (
    <Caja o={o} color={BUTI}>
      <Cabecera>DE LA FIBRA A LA PARED</Cabecera>
      {pasos.map((p, i) => {
        const k = interpolate(tAbs, [p.a - 0.3, p.a + 0.3], [0, 1], cl);
        return (
          <div
            key={p.txt}
            style={{
              opacity: 0.2 + k * 0.8,
              marginTop: 6,
              fontSize: 21,
              fontWeight: 700,
              color: "#fff",
            }}
          >
            <span style={{ color: p.col }}>{i === 0 ? "●" : "↓"}</span> {p.txt}
          </div>
        );
      })}
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** Wastyk y col., Cell 2021: 36 adultos, 10 semanas; más diversidad y 19 proteínas inflamatorias más bajas. */
export const PanelWastyk: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const e = escena("mes1");
  const o = aparece(tAbs, momento("1 mes", "estudio") - 0.3, e.fin + 0.2, 0.4);
  const v = interpolate(
    tAbs,
    [momento("1 mes", "microbiota") - 0.8, momento("1 mes", "variada") + 0.6],
    [0, 1],
    cl,
  );
  const i = interpolate(
    tAbs,
    [
      momento("Y en su sangre", "bajaron") - 0.5,
      momento("Y en su sangre", "inflamación") + 0.6,
    ],
    [0, 1],
    cl,
  );
  return (
    <Caja o={o} color={MICRO} ancho={400}>
      <Cabecera>ESTUDIO · 10 SEMANAS</Cabecera>
      <div
        style={{ marginTop: 10, fontSize: 20, fontWeight: 700, color: "#fff" }}
      >
        Variedad de la microbiota
      </div>
      <Barra v={0.45 + v * 0.4} color={MICRO} alto={14} />
      <div
        style={{
          marginTop: 10,
          fontSize: 20,
          fontWeight: 700,
          color: "#fff",
          opacity: 0.3 + i * 0.7,
        }}
      >
        Señales de inflamación
      </div>
      <Barra v={0.8 - i * 0.35} color={i > 0.5 ? SANO : INFLA} alto={14} />
      <div
        style={{
          opacity: i,
          marginTop: 8,
          fontSize: 21,
          fontWeight: 800,
          color: SANO,
        }}
      >
        ↓ 19 proteínas inflamatorias
      </div>
      <Nota>Wastyk y col., Cell 2021 · 36 adultos · esquema</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const fin = momento("¿Cuál es", "¿Cuál") - 0.2;
  const items = [
    { txt: "Sin azúcar añadido", a: momento("Elige", "azúcar"), col: SANO },
    {
      txt: "Ojo con la sal (chucrut)",
      a: momento("Elige", "sal"),
      col: "#9ad8ff",
    },
    {
      txt: "Defensas bajas o enfermedad: médico",
      a: momento("Si tienes", "médico"),
      col: INFLA,
    },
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
            <div
              style={{
                fontWeight: 700,
                fontSize: 30,
                color: "#fff",
                whiteSpace: "nowrap",
              }}
            >
              {it.txt}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Cierre: React.FC<{ t: number; dur: number }> = ({ t, dur }) => {
  const a = momento("¿Cuál es", "¿Cuál") - escena("final").inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 1.0, dur + 1, 0.7);
  const sh = `0 0 44px ${FUEGO}b0, 0 6px 20px rgba(0,0,0,0.85)`;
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
        <div
          style={{
            fontWeight: 800,
            fontSize: 64,
            lineHeight: 1.05,
            color: "#fff",
            letterSpacing: 2,
            whiteSpace: "nowrap",
            textShadow: sh,
          }}
        >
          ¿CUÁL ES TU
        </div>
        <div
          style={{
            fontWeight: 800,
            fontSize: 64,
            lineHeight: 1.05,
            color: FUEGO,
            letterSpacing: 2,
            whiteSpace: "nowrap",
            textShadow: sh,
          }}
        >
          FERMENTADO
        </div>
        <div
          style={{
            fontWeight: 800,
            fontSize: 64,
            lineHeight: 1.05,
            color: FUEGO,
            letterSpacing: 2,
            whiteSpace: "nowrap",
            textShadow: sh,
          }}
        >
          FAVORITO?
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          top: 660,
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
        Contenido educativo. Si tienes una enfermedad
        <br />o las defensas bajas, consulta con tu médico.
      </div>
    </>
  );
};

const CLAVE =
  /^(fermentados|30|días|yogur|kéfir|chucrut|kimchi|día|cucharada|millones|bacterias|vivas|ácido|estómago|algunas|intestino|leche|lactosa|semana|billones|microbiota|paso|conviven|semanas|fibra|sustancias|células|refuerzan|pared|barrera|mes|estudio|10|variada|sangre|inflamación|azúcar|sal|defensas|médico)/i;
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
