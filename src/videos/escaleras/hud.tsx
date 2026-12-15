import React from "react";
import { interpolate } from "remotion";
import { aparece } from "../cola/hud";
import tiempos from "./tiempos.json";

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si subes escaleras en vez de usar el ascensor durante 30 días?":
 * título, hito de la línea de tiempo, peso, energía (MET), pulso, azúcar, estudio citado,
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

const FUEGO = "#ffb83a";
const ACENTO = FUEGO;
const AMARILLO = "#ffe07a";
const VERDE2 = "#5affb0";

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{ t: number }> = ({ t }) => {
  const fin = momento("Solo unos pisos", "Vamos") + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({
    opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl),
    transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`,
  });
  const glow = `0 0 40px rgba(255,184,58,0.6), ${sombra}`;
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
        SI SUBES <span style={{ color: FUEGO }}>ESCALERAS</span>
      </div>
      <div
        style={{
          ...l(2),
          fontWeight: 800,
          fontSize: 44,
          lineHeight: 1.1,
          color: "#fff",
          letterSpacing: 2,
          whiteSpace: "nowrap",
          textShadow: glow,
        }}
      >
        EN VEZ DE USAR EL ASCENSOR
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
        DURANTE 30 DÍAS?
      </div>
    </div>
  );
};

export const AvisoInicial: React.FC<{ t: number }> = ({ t }) => {
  const a = momento("Solo unos pisos", "Vamos") + 0.6;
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
  { id: "min1", grande: "1 MINUTO", corto: "1 min" },
  { id: "dia1", grande: "1 DÍA", corto: "1 día" },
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
            background: "rgba(255,184,58,0.18)",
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
                  background: on > 0.5 ? FUEGO : "rgba(255,184,58,0.25)",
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
const ESCALON = "#ffb83a";
const ENERGIA = "#ff7a3a";
const CORAZON = "#ff3a4a";
const GLUCOSA = "#9af0ff";
const O2 = "#5ad8ff";
const SANO = "#5affb0";
const HUESO = "#fff2d0";

/* ------------------------------------------------------------------ introducción */
export const Eleccion: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    {
      txt: "✓ Escaleras",
      col: ESCALON,
      a: momento("¿Qué le pasa", "escaleras"),
    },
    {
      txt: "✗ Ascensor",
      col: "#8a9ab8",
      a: momento("¿Qué le pasa", "ascensor"),
    },
    {
      txt: "Solo unos pisos al día",
      col: "#ffffff",
      a: momento("Solo unos pisos", "pisos"),
    },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Cada día"
      desde={momento("¿Qué le pasa", "escaleras") - 0.3}
      hasta={escena("intro").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 1 minuto */
export const PanelPeso: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const a = momento("1 minuto", "escalón") - 0.3;
  const o = aparece(tAbs, a, momento("Es de lo más", "Es") - 0.2, 0.4);
  const k = interpolate(
    tAbs,
    [momento("1 minuto", "peso") - 0.3, momento("1 minuto", "peso") + 0.3],
    [0, 1],
    cl,
  );
  return (
    <Caja o={o} color={ESCALON}>
      <Cabecera>EN CADA ESCALÓN</Cabecera>
      <div
        style={{ marginTop: 10, fontSize: 24, fontWeight: 700, color: "#fff" }}
      >
        Subes 17 cm
      </div>
      <div
        style={{
          opacity: k,
          marginTop: 8,
          fontSize: 26,
          fontWeight: 800,
          color: ESCALON,
        }}
      >
        ↑ Levantas todo tu peso
      </div>
    </Caja>
  );
};

/** Gasto de energía en MET (Compendio de Actividades Físicas): sentado ≈ 1,3; caminar ≈ 3,5; subir escaleras ≈ 4-9. */
export const PanelMet: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const a = momento("Es de lo más", "Es") - 0.2;
  const o = aparece(tAbs, a, momento("Tu corazón se acelera", "Tu") - 0.2, 0.4);
  const k = interpolate(
    tAbs,
    [
      momento("Es de lo más", "energía") - 0.6,
      momento("Es de lo más", "sentado") + 0.4,
    ],
    [0, 1],
    cl,
  );
  const filas = [
    { txt: "Sentado", v: 1.3, col: "#8a9ab8" },
    { txt: "Caminar", v: 3.5, col: SANO },
    { txt: "Subir escaleras", v: 8, col: ENERGIA },
  ];
  return (
    <Caja o={o} color={ENERGIA}>
      <Cabecera>ENERGÍA QUE GASTAS</Cabecera>
      {filas.map((f) => (
        <div key={f.txt} style={{ marginTop: 8 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 20,
              fontWeight: 700,
              color: "#fff",
            }}
          >
            <span>{f.txt}</span>
            <span style={{ color: f.col }}>
              {f.v === 8 ? "4-9" : f.v.toFixed(1).replace(".", ",")} MET
            </span>
          </div>
          <Barra v={(f.v / 9) * k} color={f.col} alto={12} />
        </div>
      ))}
      <Nota>Compendio de Actividades Físicas</Nota>
    </Caja>
  );
};

export const PanelPulso: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const a = momento("Tu corazón se acelera", "Tu") - 0.2;
  const o = aparece(tAbs, a, escena("min1").fin + 0.2, 0.4);
  const k = interpolate(
    tAbs,
    [momento("Tu corazón se acelera", "acelera") - 0.4, escena("min1").fin],
    [0, 1],
    cl,
  );
  const r = interpolate(
    tAbs,
    [
      momento("Tu corazón se acelera", "respiras") - 0.3,
      momento("Tu corazón se acelera", "rápido") + 0.4,
    ],
    [0, 1],
    cl,
  );
  const lpm = Math.round(75 + k * 55);
  return (
    <Caja o={o} color={CORAZON}>
      <Cabecera>PULSO</Cabecera>
      <Ecg tAbs={tAbs} lpm={lpm} color={CORAZON} />
      <div
        style={{ marginTop: 6, fontSize: 30, fontWeight: 800, color: "#fff" }}
      >
        {lpm}{" "}
        <span style={{ fontSize: 18, color: "rgba(255,255,255,0.7)" }}>
          lpm
        </span>
      </div>
      <div
        style={{
          opacity: r,
          marginTop: 6,
          fontSize: 22,
          fontWeight: 700,
          color: O2,
        }}
      >
        Respiras más rápido
      </div>
      <Nota>Valores ilustrativos</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 día */
export const PanelAzucar: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const e = escena("dia1");
  const o = aparece(tAbs, e.inicio + 0.6, e.fin + 0.2, 0.4);
  const k = interpolate(
    tAbs,
    [momento("1 día", "músculos") - 0.4, momento("1 día", "sangre") + 0.8],
    [0, 1],
    cl,
  );
  return (
    <Caja o={o} color={GLUCOSA}>
      <Cabecera>DESPUÉS DE COMER</Cabecera>
      <div
        style={{ marginTop: 10, fontSize: 20, fontWeight: 700, color: "#fff" }}
      >
        Azúcar en la sangre
      </div>
      <Barra v={0.8 - k * 0.3} color={GLUCOSA} alto={14} />
      <div
        style={{
          opacity: k,
          marginTop: 8,
          fontSize: 22,
          fontWeight: 800,
          color: GLUCOSA,
        }}
      >
        → La usan tus músculos
      </div>
      <Nota>Esquema ilustrativo</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
export const Cansas: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Te cansas menos", col: SANO, a: momento("2 semanas", "menos") },
    {
      txt: "Más sangre en cada latido",
      col: CORAZON,
      a: momento("Tu corazón bombea", "sangre"),
    },
    {
      txt: "Mejor uso del oxígeno",
      col: O2,
      a: momento("Tu corazón bombea", "oxígeno"),
    },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="A las 2 semanas"
      desde={momento("2 semanas", "semanas") - 0.2}
      hasta={escena("sem2").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** Jenkins y col., Appl Physiol Nutr Metab 2019: adultos sedentarios, 3 × 60 escalones al día, 6 semanas. */
export const PanelJenkins: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const a = momento("1 mes", "estudio") - 0.3;
  const o = aparece(tAbs, a, momento("Y tus piernas", "Y") - 0.2, 0.4);
  const k1 = interpolate(
    tAbs,
    [momento("1 mes", "60") - 0.3, momento("1 mes", "60") + 0.3],
    [0, 1],
    cl,
  );
  const k2 = interpolate(
    tAbs,
    [momento("1 mes", "veces") - 0.4, momento("1 mes", "veces") + 0.3],
    [0, 1],
    cl,
  );
  const k3 = interpolate(
    tAbs,
    [
      momento("En 6 semanas", "mejoró") - 0.6,
      momento("En 6 semanas", "mejoró") + 0.6,
    ],
    [0, 1],
    cl,
  );
  return (
    <Caja o={o} color={ESCALON} ancho={400}>
      <Cabecera>ESTUDIO · ADULTOS SEDENTARIOS</Cabecera>
      <div
        style={{
          marginTop: 10,
          fontSize: 24,
          fontWeight: 700,
          color: "#fff",
          opacity: 0.3 + k1 * 0.7,
        }}
      >
        <span style={{ color: ESCALON }}>60</span> escalones a buen ritmo
      </div>
      <div
        style={{
          marginTop: 6,
          fontSize: 24,
          fontWeight: 700,
          color: "#fff",
          opacity: 0.3 + k2 * 0.7,
        }}
      >
        <span style={{ color: ESCALON }}>×3</span> al día
      </div>
      <div
        style={{
          marginTop: 10,
          fontSize: 20,
          fontWeight: 700,
          color: "#fff",
          opacity: 0.3 + k3 * 0.7,
        }}
      >
        Forma física a las 6 semanas
      </div>
      <Barra v={0.5 + k3 * 0.3} color={SANO} alto={14} />
      <Nota>Jenkins y col., Appl Physiol Nutr Metab 2019</Nota>
    </Caja>
  );
};

export const Fuertes: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    {
      txt: "Piernas más fuertes",
      col: ENERGIA,
      a: momento("Y tus piernas", "piernas"),
    },
    {
      txt: "Huesos más fuertes",
      col: HUESO,
      a: momento("Y tus piernas", "huesos"),
    },
    {
      txt: "Gracias a la carga",
      col: ESCALON,
      a: momento("Y tus piernas", "carga"),
    },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Con la carga"
      desde={momento("Y tus piernas", "Y") - 0.2}
      hasta={escena("mes1").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const fin = momento("¿Cuántos pisos", "¿Cuántos") - 0.2;
  const items = [
    { txt: "Empieza por 1 piso", a: momento("Empieza", "piso"), col: ESCALON },
    { txt: "Ve sumando", a: momento("Empieza", "sumando"), col: SANO },
    {
      txt: "Agárrate a la barandilla",
      a: momento("Empieza", "barandilla"),
      col: "#ffffff",
    },
    {
      txt: "Corazón o rodillas: médico",
      a: momento("Con problemas", "médico"),
      col: CORAZON,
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
  const a = momento("¿Cuántos pisos", "¿Cuántos") - escena("final").inicio;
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
            fontSize: 66,
            lineHeight: 1.05,
            color: "#fff",
            letterSpacing: 2,
            whiteSpace: "nowrap",
            textShadow: sh,
          }}
        >
          ¿CUÁNTOS PISOS
        </div>
        <div
          style={{
            fontWeight: 800,
            fontSize: 66,
            lineHeight: 1.05,
            color: FUEGO,
            letterSpacing: 2,
            whiteSpace: "nowrap",
            textShadow: sh,
          }}
        >
          SUBES AL DÍA?
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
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
        Contenido educativo. Con problemas de corazón
        <br />o de rodillas, consulta con tu médico.
      </div>
    </>
  );
};

const CLAVE =
  /^(escaleras|ascensor|30|días|pisos|minuto|escalón|piernas|peso|intenso|energía|sentado|corazón|acelera|respiras|rápido|día|comer|músculos|azúcar|sangre|semanas|cansas|menos|bombea|latido|oxígeno|mes|estudio|60|ritmo|3|veces|6|forma|mejoró|huesos|fuertes|carga|piso|sumando|barandilla|rodillas|médico)/i;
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
