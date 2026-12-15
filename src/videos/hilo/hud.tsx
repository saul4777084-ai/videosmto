import React from "react";
import { interpolate } from "remotion";
import { aparece } from "../cola/hud";
import tiempos from "./tiempos.json";

/**
 * Infografías del vídeo "¿Qué le pasa a tu boca si usas hilo dental cada día durante 30 días?":
 * título, hito de la línea de tiempo (antes · 1 día · 1 semana · 2 semanas · 1 mes), dónde limpia el cepillo,
 * placa, sangrado, estudio citado, chips sincronizados, consejos, cierre y subtítulos palabra a palabra.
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

const FUEGO = "#5af0d0";
const ACENTO = FUEGO;
const AMARILLO = "#ffe07a";
const VERDE2 = "#5affb0";

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{ t: number }> = ({ t }) => {
  const fin = momento("El cepillo", "Vamos") + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({
    opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl),
    transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`,
  });
  const glow = `0 0 40px rgba(90,240,208,0.6), ${sombra}`;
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
        ¿QUÉ LE PASA A TU BOCA
      </div>
      <div
        style={{
          ...l(1),
          fontWeight: 800,
          fontSize: 66,
          lineHeight: 1.15,
          color: "#fff",
          letterSpacing: 1,
          marginTop: 6,
          whiteSpace: "nowrap",
          textShadow: glow,
        }}
      >
        SI USAS <span style={{ color: FUEGO }}>HILO DENTAL</span>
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
  const a = momento("El cepillo", "Vamos") + 0.6;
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
  { id: "antes", grande: "SIN HILO", corto: "antes" },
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
            background: "rgba(90,240,208,0.18)",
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
                  background: on > 0.5 ? FUEGO : "rgba(90,240,208,0.25)",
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
const BACT = "#a07aff";
const PLACA = "#f0d27a";
const SANGRE = "#ff3a4a";
const SANO = "#5affb0";
const MENTA = "#5af0d0";

/* ------------------------------------------------------------------ introducción */
/** Dónde limpia el cepillo y dónde no llega. */
export const PanelCepillo: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const a = momento("El cepillo", "cepillo") - 0.3;
  const o = aparece(tAbs, a, momento("El cepillo", "Vamos") + 0.3, 0.4);
  const k = interpolate(
    tAbs,
    [
      momento("El cepillo", "entre") - 0.3,
      momento("El cepillo", "entre") + 0.3,
    ],
    [0, 1],
    cl,
  );
  return (
    <Caja o={o} color={MENTA} top={700}>
      <Cabecera>¿DÓNDE LIMPIA?</Cabecera>
      <div
        style={{ marginTop: 10, fontSize: 24, fontWeight: 700, color: "#fff" }}
      >
        <span style={{ color: SANO }}>✓</span> Cepillo: las caras de fuera
      </div>
      <div
        style={{
          marginTop: 8,
          fontSize: 24,
          fontWeight: 700,
          color: "#fff",
          opacity: 0.3 + k * 0.7,
        }}
      >
        <span style={{ color: SANGRE }}>✗</span> Entre los dientes, no llega
      </div>
      <div
        style={{
          marginTop: 8,
          fontSize: 24,
          fontWeight: 800,
          color: MENTA,
          opacity: k,
        }}
      >
        → Ahí entra el hilo
      </div>
    </Caja>
  );
};

/* ------------------------------------------------------------------ sin hilo */
export const SinHilo: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    {
      txt: "Millones de bacterias",
      col: BACT,
      a: momento("Entre tus dientes", "bacterias"),
    },
    {
      txt: "Restos de comida",
      col: "#d8a060",
      a: momento("Con los restos", "restos"),
    },
    {
      txt: "Placa pegajosa",
      col: PLACA,
      a: momento("Con los restos", "placa"),
    },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Entre tus dientes"
      desde={momento("Entre tus dientes", "Entre") - 0.2}
      hasta={escena("antes").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 1 día */
export const PanelPlaca: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const e = escena("dia1");
  const o = aparece(tAbs, e.inicio + 0.6, e.fin + 0.2, 0.4);
  const q = interpolate(
    tAbs,
    [momento("1 día", "arrastra") - 0.2, momento("1 día", "alcanza") + 0.6],
    [0, 1],
    cl,
  );
  const v = interpolate(
    tAbs,
    [
      momento("Pero en unas horas", "horas") - 0.2,
      momento("Pero en unas horas", "vuelven") + 1.2,
    ],
    [0, 1],
    cl,
  );
  const c = interpolate(
    tAbs,
    [
      momento("Pero en unas horas", "cada") - 0.3,
      momento("Pero en unas horas", "cada") + 0.3,
    ],
    [0, 1],
    cl,
  );
  return (
    <Caja o={o} color={PLACA}>
      <Cabecera>PLACA ENTRE LOS DIENTES</Cabecera>
      <Barra v={0.85 - q * 0.7 + v * 0.25} color={PLACA} alto={16} />
      <div
        style={{ marginTop: 8, fontSize: 22, fontWeight: 700, color: "#fff" }}
      >
        {v > 0.2
          ? "⟳ Vuelve en unas horas"
          : q > 0.5
            ? "✓ El hilo se la lleva"
            : "Antes del hilo"}
      </div>
      <div
        style={{
          opacity: c,
          marginTop: 10,
          fontSize: 28,
          fontWeight: 800,
          color: MENTA,
        }}
      >
        → Cada día
      </div>
      <Nota>Valores ilustrativos</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 semana */
export const PanelSangrado: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const e = escena("sem1");
  const o = aparece(tAbs, e.inicio + 0.6, e.fin + 0.2, 0.4);
  const s = interpolate(
    tAbs,
    [
      momento("1 semana", "sangrar") - 0.3,
      momento("1 semana", "sangrar") + 0.3,
    ],
    [0, 1],
    cl,
  );
  const m = interpolate(
    tAbs,
    [
      momento("Con la limpieza", "menos") - 0.6,
      momento("Con la limpieza", "menos") + 0.8,
    ],
    [0, 1],
    cl,
  );
  return (
    <Caja o={o} color={m > 0.5 ? SANO : SANGRE}>
      <Cabecera>SANGRADO DE LAS ENCÍAS</Cabecera>
      <Barra
        v={s * (0.7 - m * 0.5)}
        color={m > 0.5 ? SANO : SANGRE}
        alto={16}
      />
      <div
        style={{ marginTop: 8, fontSize: 22, fontWeight: 700, color: "#fff" }}
      >
        {m > 0.4
          ? "↓ Va a menos con la limpieza diaria"
          : "Al principio: inflamación previa"}
      </div>
      <Nota>Si dura más de 2 semanas, al dentista</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** Gingivitis experimental (Löe 1965): sin higiene la encía se inflama en 10-21 días; limpiando, se recupera en ~1 semana. */
export const PanelLoe: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const e = escena("sem2");
  const o = aparece(tAbs, e.inicio + 0.6, e.fin + 0.2, 0.4);
  const k1 = interpolate(
    tAbs,
    [
      momento("2 semanas", "limpiar") - 0.3,
      momento("2 semanas", "pocas") + 1.0,
    ],
    [0, 1],
    cl,
  );
  const k2 = interpolate(
    tAbs,
    [
      momento("Y al volver", "volver") - 0.2,
      momento("Y al volver", "días") + 0.4,
    ],
    [0, 1],
    cl,
  );
  const W = 360;
  const H = 130;
  const curva = (x: number) =>
    x < 0.72
      ? 0.08 + 0.82 * Math.pow(x / 0.72, 1.6)
      : 0.9 - 0.8 * Math.min(1, (x - 0.72) / 0.26) ** 0.7;
  const tramo = (a: number, b: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const x = a + ((b - a) * i) / 80;
      pts.push(`${(x * W).toFixed(1)},${(H - curva(x) * H).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  return (
    <Caja o={o} color={SANGRE} ancho={410}>
      <Cabecera>INFLAMACIÓN DE LA ENCÍA</Cabecera>
      <svg
        width={W}
        height={H + 26}
        style={{ display: "block", marginTop: 10 }}
      >
        <line
          x1={0}
          y1={H}
          x2={W}
          y2={H}
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={2}
        />
        <line
          x1={0.72 * W}
          y1={0}
          x2={0.72 * W}
          y2={H}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={2}
          strokeDasharray="5 5"
        />
        {k1 > 0 && (
          <polyline
            points={tramo(0, 0.72 * k1)}
            fill="none"
            stroke={SANGRE}
            strokeWidth={5}
            style={{ filter: `drop-shadow(0 0 6px ${SANGRE})` }}
          />
        )}
        {k2 > 0 && (
          <polyline
            points={tramo(0.72, 0.72 + 0.27 * k2)}
            fill="none"
            stroke={SANO}
            strokeWidth={5}
            style={{ filter: `drop-shadow(0 0 6px ${SANO})` }}
          />
        )}
        <text
          x={0}
          y={H + 20}
          fill="rgba(255,255,255,0.6)"
          fontSize={15}
          fontFamily={F}
        >
          día 0
        </text>
        <text
          x={0.72 * W}
          y={H + 20}
          fill="rgba(255,255,255,0.6)"
          fontSize={15}
          fontFamily={F}
          textAnchor="middle"
        >
          ~3 semanas
        </text>
      </svg>
      <div
        style={{
          display: "flex",
          gap: 16,
          marginTop: 4,
          fontSize: 19,
          fontWeight: 700,
        }}
      >
        <span style={{ color: SANGRE, opacity: 0.3 + k1 * 0.7 }}>
          ■ Sin limpiar
        </span>
        <span style={{ color: SANO, opacity: 0.3 + k2 * 0.7 }}>
          ■ Al volver a limpiar
        </span>
      </div>
      <Nota>Esquema · Löe y col., J Periodontol 1965</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 mes */
export const AlMes: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Menos placa", col: PLACA, a: momento("1 mes", "placa") },
    {
      txt: "Encías firmes y rosadas",
      col: "#ff9aa8",
      a: momento("1 mes", "firmes"),
    },
    {
      txt: "Menos sarro",
      col: "#c8a050",
      a: momento("Y menos sarro", "sarro"),
    },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Al mes"
      desde={momento("1 mes", "mes") - 0.2}
      hasta={momento("Con los años", "Con") - 0.2}
    />
  );
};

export const PanelSarro: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const a = momento("Y menos sarro", "sarro") - 0.3;
  const o = aparece(tAbs, a, momento("Con los años", "Con") - 0.2, 0.4);
  const en = interpolate(
    tAbs,
    [
      momento("Y menos sarro", "endurece") - 0.3,
      momento("Y menos sarro", "endurece") + 0.3,
    ],
    [0, 1],
    cl,
  );
  const de = interpolate(
    tAbs,
    [
      momento("Y menos sarro", "dentista") - 0.3,
      momento("Y menos sarro", "dentista") + 0.3,
    ],
    [0, 1],
    cl,
  );
  return (
    <Caja o={o} color="#c8a050">
      <Cabecera>SARRO</Cabecera>
      <div
        style={{ marginTop: 8, fontSize: 24, fontWeight: 700, color: "#fff" }}
      >
        Placa blanda{" "}
        <span style={{ opacity: 0.3 + en * 0.7 }}>→ se endurece</span>
      </div>
      <div
        style={{
          opacity: de,
          marginTop: 10,
          fontSize: 24,
          fontWeight: 800,
          color: "#ffd890",
        }}
      >
        Solo la quita el dentista
      </div>
    </Caja>
  );
};

export const Conservar: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Encías sanas", col: SANO, a: momento("Con los años", "encías") },
    {
      txt: "Dientes en su sitio",
      col: "#ffffff",
      a: momento("Con los años", "conservar"),
    },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Con los años"
      desde={momento("Con los años", "Con") - 0.1}
      hasta={escena("mes1").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const fin = momento("¿Tú usas", "¿Tú") - 0.2;
  const items = [
    { txt: "Con suavidad", a: momento("Pasa el hilo", "suavidad"), col: MENTA },
    {
      txt: "Abrazando cada diente",
      a: momento("Pasa el hilo", "abrazando"),
      col: "#ffffff",
    },
    { txt: "Una vez al día", a: momento("Pasa el hilo", "vez"), col: SANO },
    {
      txt: "Sangra más de 2 semanas: dentista",
      a: momento("Si te sangran", "dentista"),
      col: SANGRE,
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
  const a = momento("¿Tú usas", "¿Tú") - escena("final").inicio;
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
            color: "#e0fff8",
            letterSpacing: 3,
            textShadow: sombra,
          }}
        >
          Y TÚ…
        </div>
        <div
          style={{
            fontWeight: 800,
            fontSize: 72,
            lineHeight: 1.05,
            color: "#fff",
            letterSpacing: 2,
            whiteSpace: "nowrap",
            textShadow: sh,
          }}
        >
          ¿USAS HILO
        </div>
        <div
          style={{
            fontWeight: 800,
            fontSize: 72,
            lineHeight: 1.05,
            color: FUEGO,
            letterSpacing: 2,
            whiteSpace: "nowrap",
            textShadow: sh,
          }}
        >
          CADA DÍA?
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
        Contenido educativo. Si te sangran o te duelen
        <br />
        las encías a menudo, consulta con tu dentista.
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ subtítulos */
const CLAVE =
  /^(hilo|dental|30|días|cepillo|dientes|bacterias|placa|día|horas|semana|encías|sangrar|inflamación|sangrado|menos|semanas|estudio|inflama|recupera|mes|firmes|rosadas|sarro|endurece|dentista|años|conservar|suavidad|abrazando|diente)/i;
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
