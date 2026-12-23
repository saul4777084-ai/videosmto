import React from "react";
import { interpolate } from "remotion";
import { aparece } from "../cola/hud";
import tiempos from "./tiempos.json";

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si haces 1 minuto de plancha al día durante 30 días?":
 * título, hito de la línea de tiempo, músculos, cerebro, aguante, espalda, estudio Cochrane, consejos, cierre y
 * subtítulos palabra a palabra. Valores ilustrativos salvo los del estudio.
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

const FUEGO = "#ff9a3c";
const ACENTO = FUEGO;
const AMARILLO = "#ffe07a";
const VERDE2 = "#5affb0";

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{ t: number }> = ({ t }) => {
  const fin = momento("Sin pesas", "Vamos") + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({
    opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl),
    transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`,
  });
  const glow = `0 0 40px rgba(255,154,60,0.6), ${sombra}`;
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
          fontSize: 66,
          lineHeight: 1.12,
          color: "#fff",
          letterSpacing: 2,
          whiteSpace: "nowrap",
          textShadow: glow,
          marginTop: 6,
        }}
      >
        SI HACES <span style={{ color: FUEGO }}>PLANCHA</span>
      </div>
      <div
        style={{
          ...l(2),
          fontWeight: 800,
          fontSize: 50,
          lineHeight: 1.12,
          color: "#fff",
          letterSpacing: 2,
          whiteSpace: "nowrap",
          textShadow: glow,
          marginTop: 0,
        }}
      >
        1 MINUTO AL DÍA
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
  const a = momento("Sin pesas", "Vamos") + 0.6;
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
            background: "rgba(255,154,60,0.18)",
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
                  background: on > 0.5 ? FUEGO : "rgba(255,154,60,0.25)",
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
const TIEMBLA = "#ff4a5a";
const NERVIO = "#ffe07a";
const SANO = "#5affb0";
const CALMA = "#5ad8ff";
const GRIS = "#8a90a8";
void AMBAR; void NARANJA; void VERDE; void ROJO; void CIAN; void ACENTO; void AMARILLO; void VERDE2; void ORO;

/* ------------------------------------------------------------------ introducción */
export const CadaDia: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "1 minuto", col: FUEGO, a: momento("¿Qué le pasa", "minuto") },
    { txt: "Sin pesas ni máquinas", col: CALMA, a: momento("Sin pesas", "pesas") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Cada día"
      desde={momento("¿Qué le pasa", "minuto") - 0.3}
      hasta={escena("intro").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Músculos que sostienen la plancha. */
export const PanelTrabaja: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("1 día", "abdomen") - 0.4, momento("Y al rato", "Y") - 0.2, 0.4);
  const filas = [
    { txt: "Abdomen", sub: "", col: FUEGO, a: momento("1 día", "abdomen") },
    { txt: "Glúteos", sub: "", col: FUEGO, a: momento("1 día", "glúteos") },
    { txt: "Hombros", sub: "", col: FUEGO, a: momento("1 día", "hombros") },
    { txt: "Cuerpo ", sub: "recto", col: SANO, a: momento("1 día", "recto") },
  ];
  return (
    <Caja o={o} color={FUEGO} ancho={400}>
      <Cabecera>TRABAJAN A LA VEZ</Cabecera>
      {filas.map((f) => {
        const k = interpolate(tAbs, [f.a - 0.3, f.a + 0.2], [0, 1], cl);
        return (
          <div key={f.txt} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12, opacity: 0.15 + k * 0.85 }}>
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

export const Tiembla: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Los músculos tiemblan", col: TIEMBLA, a: momento("Y al rato", "temblar") },
    { txt: "Es cansancio, normal", col: "#ffffff", a: momento("Y al rato", "temblar") + (0.8) },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Al rato"
      desde={momento("Y al rato", "Y") - 0.2}
      hasta={escena("dia1").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 1 semana */
/** Las primeras ganancias de fuerza son sobre todo nerviosas: el cerebro activa mejor los músculos. */
export const PanelCerebro: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("1 semana", "cerebro") - 0.4, momento("Por eso", "Por") - 0.2, 0.4);
  const k = interpolate(tAbs, [momento("1 semana", "activar") - 0.4, momento("1 semana", "músculos") + 0.6], [0, 1], cl);
  return (
    <Caja o={o} color={NERVIO} ancho={400}>
      <Cabecera>TU CEREBRO APRENDE</Cabecera>
      <div style={{ marginTop: 10, fontSize: 24, fontWeight: 700, color: "#fff" }}>
        Activa <span style={{ color: NERVIO }}>mejor</span> tus músculos
      </div>
      <Barra v={0.3 + k * 0.55} color={NERVIO} />
      <Nota>Primeras semanas: adaptación nerviosa</Nota>
    </Caja>
  );
};

/** Ya aguanta unos segundos más que el primer día (valores ilustrativos). */
export const PanelAguante: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("Por eso", "Por") - 0.2, escena("sem1").fin + 0.1, 0.4);
  const k = interpolate(tAbs, [momento("Por eso", "aguantas") - 0.4, momento("Por eso", "segundos") + 0.6], [0, 1], cl);
  const fila = (txt: string, v: number, col: string, op: number) => (
    <div style={{ marginTop: 10, opacity: op }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: "#fff" }}>{txt}</div>
      <Barra v={v} color={col} />
    </div>
  );
  return (
    <Caja o={o} color={FUEGO} ancho={400}>
      <Cabecera>¿CUÁNTO AGUANTAS?</Cabecera>
      {fila("Primer día", 0.5, GRIS, 0.8)}
      {fila("Hoy: unos segundos más", 0.5 + k * 0.15, FUEGO, 0.4 + k * 0.6)}
      <Nota>Valores ilustrativos</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
export const Columna: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Sujeta la columna", col: FUEGO, a: momento("2 semanas", "columna") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Tronco"
      desde={momento("2 semanas", "semanas") - 0.2}
      hasta={momento("Y mantener", "Y") - 0.2}
    />
  );
};

/** La cadera hundida sube hasta la línea recta. */
export const PanelEspalda: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("Y mantener", "Y") - 0.2, escena("sem2").fin + 0.1, 0.4);
  const filas = [
    { txt: "Cadera ", sub: "hundida", col: TIEMBLA, a: momento("Y mantener", "mantener") },
    { txt: "Espalda ", sub: "recta", col: SANO, a: momento("Y mantener", "recta") },
    { txt: "Cuesta ", sub: "menos", col: SANO, a: momento("Y mantener", "menos") },
  ];
  return (
    <Caja o={o} color={SANO} ancho={400}>
      <Cabecera>TU ESPALDA</Cabecera>
      {filas.map((f) => {
        const k = interpolate(tAbs, [f.a - 0.3, f.a + 0.2], [0, 1], cl);
        return (
          <div key={f.txt} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12, opacity: 0.15 + k * 0.85 }}>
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

/* ------------------------------------------------------------------ 1 mes */
/** Saragiotto y col., Cochrane 2016: el ejercicio de control motor del tronco mejora el dolor lumbar crónico. */
export const PanelEstudio: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("1 mes", "personas") - 0.4, momento("Y lo has", "Y") - 0.2, 0.4);
  const k1 = interpolate(tAbs, [momento("1 mes", "control") - 0.4, momento("1 mes", "control") + 0.3], [0, 1], cl);
  const k2 = interpolate(tAbs, [momento("1 mes", "reducir") - 0.3, momento("1 mes", "dolor.") + 0.8], [0, 1], cl);
  return (
    <Caja o={o} color={SANO} ancho={410}>
      <Cabecera>DOLOR LUMBAR</Cabecera>
      <div style={{ marginTop: 8, fontSize: 21, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>
        29 ensayos · 2431 personas
      </div>
      <div style={{ marginTop: 8, fontSize: 23, fontWeight: 700, color: "#fff", opacity: 0.3 + k1 * 0.7 }}>
        Ejercicios de control del tronco
      </div>
      <div style={{ marginTop: 6, fontSize: 25, fontWeight: 800, color: "#fff" }}>
        Dolor: <span style={{ color: SANO }}>menos</span>
      </div>
      <Barra v={0.8 - k2 * 0.3} color={k2 > 0.5 ? SANO : TIEMBLA} />
      <Nota>Saragiotto y col., Cochrane 2016</Nota>
    </Caja>
  );
};

/** 1 minuto × 30 días = 30 minutos en todo el mes. */
export const PanelTreinta: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("Y lo has", "Y") - 0.2, escena("mes1").fin + 0.1, 0.4);
  const k = interpolate(tAbs, [momento("Y lo has", "conseguido") - 0.3, momento("Y lo has", "30") + 0.5], [0, 1], cl);
  return (
    <Caja o={o} color={FUEGO} ancho={400}>
      <Cabecera>EN TODO EL MES</Cabecera>
      <div style={{ marginTop: 10, fontSize: 24, fontWeight: 700, color: "#fff" }}>
        1 min × 30 días = <span style={{ color: FUEGO }}>{Math.round(k * 30)} min</span>
      </div>
      <Barra v={k} color={FUEGO} alto={16} />
    </Caja>
  );
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const fin = momento("¿Cuánto", "¿Cuánto") - 0.2;
  const items = [
    { txt: "Cadera alineada", a: momento("Mantén", "alineada"), col: FUEGO },
    { txt: "No aguantes el aire", a: momento("Mantén", "respiración"), col: CALMA },
    { txt: "¿Dolor? Consulta antes", a: momento("Si te duele", "consulta"), col: "#ffffff" },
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
  const a = momento("¿Cuánto", "¿Cuánto") - escena("final").inicio;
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
        <div style={linea("#fff")}>¿CUÁNTO</div>
        <div style={linea(FUEGO)}>AGUANTAS TÚ?</div>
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
        Contenido educativo. Si te duele la espalda o los hombros,
        <br />
        consulta con un profesional.
      </div>
    </>
  );
};

const CLAVE =
  /^(plancha|1|minuto|30|días|pesas|máquinas|dentro|día|abdomen|glúteos|hombros|recto|temblar|semana|cerebro|activar|músculos|segundos|primer|tronco|columna|recta|menos|mes|lumbar|control|reducir|dolor|alineada|respiración|espalda|profesional|aguantas)/i;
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
