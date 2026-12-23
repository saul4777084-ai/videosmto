import React from "react";
import { interpolate } from "remotion";
import { aparece } from "../cola/hud";
import tiempos from "./tiempos.json";

/**
 * Infografías del vídeo "¿Qué le pasa a tu cerebro si lees 20 minutos al día durante 30 días?":
 * título, hito de la línea de tiempo, lectura, calma, historia, palabras nuevas, estudio de 12 años, horas, consejos,
 * cierre y subtítulos palabra a palabra. Valores ilustrativos salvo los del estudio.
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

const FUEGO = "#3ce0c0";
const ACENTO = FUEGO;
const AMARILLO = "#ffe07a";
const VERDE2 = "#5affb0";

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{ t: number }> = ({ t }) => {
  const fin = momento("Solo tú", "Vamos") + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({
    opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl),
    transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`,
  });
  const glow = `0 0 40px rgba(60,224,192,0.6), ${sombra}`;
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
        ¿QUÉ LE PASA A TU CEREBRO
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
        SI <span style={{ color: FUEGO }}>LEES</span>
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
        20 MINUTOS AL DÍA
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
  const a = momento("Solo tú", "Vamos") + 0.6;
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
            background: "rgba(60,224,192,0.18)",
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
                  background: on > 0.5 ? FUEGO : "rgba(60,224,192,0.25)",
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
const LETRAS = "#ffe8a8";
const CEREBRO = "#ffd25a";
const CALMA = "#5ad8ff";
const MEMORIA = "#d08aff";
const LUGAR = "#5affb0";
const EMPATIA = "#ff7aa8";
const MOVIL = "#ff5a6a";
void AMBAR; void NARANJA; void VERDE; void ROJO; void CIAN; void ACENTO; void AMARILLO; void VERDE2; void ORO; void LETRAS;

/* ------------------------------------------------------------------ introducción */
export const CadaDia: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "20 minutos", col: FUEGO, a: momento("¿Qué le pasa", "minutos") },
    { txt: "Una silla y un libro", col: CALMA, a: momento("Solo tú", "libro") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Cada día"
      desde={momento("¿Qué le pasa", "minutos") - 0.3}
      hasta={escena("intro").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Lo que hace el cerebro al leer. */
export const PanelLectura: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("1 día", "leer") - 0.4, momento("Y mientras", "Y") - 0.2, 0.4);
  const filas = [
    { txt: "Ve ", sub: "letras", col: LETRAS, a: momento("1 día", "letras") },
    { txt: "Las convierte en ", sub: "sonidos", col: CALMA, a: momento("1 día", "sonidos") },
    { txt: "…en ", sub: "palabras", col: CEREBRO, a: momento("1 día", "palabras") },
    { txt: "…y en ", sub: "imágenes", col: EMPATIA, a: momento("1 día", "imágenes") },
  ];
  return (
    <Caja o={o} color={CEREBRO} ancho={410}>
      <Cabecera>AL LEER, TU CEREBRO…</Cabecera>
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

export const Calma: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Móvil a un lado", col: MOVIL, a: momento("Y mientras", "móvil") },
    { txt: "Mente en calma", col: CALMA, a: momento("Y mientras", "calma") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Mientras lees"
      desde={momento("Y mientras", "Y") - 0.2}
      hasta={escena("dia1").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 1 semana */
/** Seguir una historia entrena atención y memoria. */
export const PanelHistoria: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("1 semana", "historia") - 0.4, momento("Recuerdas", "Recuerdas") - 0.2, 0.4);
  const k1 = interpolate(tAbs, [momento("1 semana", "atención") - 0.4, momento("1 semana", "atención") + 0.8], [0, 1], cl);
  const k2 = interpolate(tAbs, [momento("1 semana", "memoria") - 0.4, momento("1 semana", "memoria") + 0.8], [0, 1], cl);
  return (
    <Caja o={o} color={CEREBRO} ancho={400}>
      <Cabecera>SEGUIR LA HISTORIA</Cabecera>
      <div style={{ marginTop: 10, fontSize: 22, fontWeight: 700, color: "#fff", opacity: 0.3 + k1 * 0.7 }}>Atención</div>
      <Barra v={0.3 + k1 * 0.5} color={CEREBRO} />
      <div style={{ marginTop: 10, fontSize: 22, fontWeight: 700, color: "#fff", opacity: 0.3 + k2 * 0.7 }}>Memoria</div>
      <Barra v={0.3 + k2 * 0.5} color={MEMORIA} />
      <Nota>Valores ilustrativos</Nota>
    </Caja>
  );
};

export const Recuerda: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Personajes", col: EMPATIA, a: momento("Recuerdas", "personajes") },
    { txt: "Lugares", col: LUGAR, a: momento("Recuerdas", "lugares") },
    { txt: "Lo que pasó antes", col: CEREBRO, a: momento("Recuerdas", "antes") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Recuerdas"
      desde={momento("Recuerdas", "Recuerdas") - 0.2}
      hasta={escena("sem1").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 2 semanas */
/** Palabras nuevas que se aprenden sin darse cuenta (ejemplos). */
export const PanelPalabras: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("2 semanas", "semanas") - 0.2, momento("Y practicas", "Y") - 0.2, 0.4);
  const a = momento("2 semanas", "palabras") - 0.3;
  const b = momento("2 semanas", "cuenta") + 0.4;
  const lista = ["efímero", "sereno", "insólito", "nítido"];
  return (
    <Caja o={o} color={FUEGO} ancho={380}>
      <Cabecera>PALABRAS NUEVAS</Cabecera>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
        {lista.map((w, i) => {
          const k = interpolate(tAbs, [a + ((b - a) * i) / lista.length, a + ((b - a) * (i + 0.6)) / lista.length], [0, 1], cl);
          return (
            <div
              key={w}
              style={{
                opacity: k,
                transform: `translateY(${(1 - k) * 10}px)`,
                padding: "6px 14px",
                borderRadius: 20,
                border: `2px solid ${FUEGO}aa`,
                fontSize: 22,
                fontWeight: 700,
                color: "#fff",
                fontStyle: "italic",
              }}
            >
              {w}
            </div>
          );
        })}
      </div>
      <Nota>Ejemplos</Nota>
    </Caja>
  );
};

export const Lugar: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const lista = [
    { txt: "Te pones en su lugar", col: EMPATIA, a: momento("Y practicas", "lugar") },
  ];
  return (
    <Chips
      tAbs={tAbs}
      lista={lista}
      titulo="Al leer"
      desde={momento("Y practicas", "Y") - 0.2}
      hasta={escena("sem2").fin + 0.1}
    />
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** Bavishi, Slade y Levy, Soc Sci Med 2016: quienes leían libros, ventaja de supervivencia de 23 meses (asociación). */
export const PanelEstudio: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("1 mes", "estudio") - 0.4, momento("Y en un mes", "Y") - 0.2, 0.4);
  const k1 = interpolate(tAbs, [momento("1 mes", "miles") - 0.4, momento("1 mes", "12") + 0.3], [0, 1], cl);
  const k2 = interpolate(tAbs, [momento("1 mes", "libros") - 0.3, momento("1 mes", "años más") + 0.6], [0, 1], cl);
  return (
    <Caja o={o} color={CEREBRO} ancho={410}>
      <Cabecera>ESTUDIO DE 12 AÑOS</Cabecera>
      <div style={{ marginTop: 8, fontSize: 22, fontWeight: 600, color: "#fff", opacity: 0.3 + k1 * 0.7 }}>
        Miles de personas mayores
      </div>
      <div style={{ marginTop: 8, fontSize: 25, fontWeight: 800, color: "#fff" }}>
        Leían libros: <span style={{ color: CEREBRO }}>+{Math.round(k2 * 23)} meses</span>
      </div>
      <Barra v={0.55 + k2 * 0.25} color={CEREBRO} alto={16} />
      <Nota>Bavishi y col., 2016 · asociación, no causa</Nota>
    </Caja>
  );
};

/** 20 min × 30 días = 10 horas: uno o dos libros. */
export const PanelHoras: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const o = aparece(tAbs, momento("Y en un mes", "Y") - 0.2, escena("mes1").fin + 0.1, 0.4);
  const k = interpolate(tAbs, [momento("Y en un mes", "mes") - 0.3, momento("Y en un mes", "10") + 0.5], [0, 1], cl);
  const l = interpolate(tAbs, [momento("Y en un mes", "libros") - 0.6, momento("Y en un mes", "libros") + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={FUEGO} ancho={400}>
      <Cabecera>EN UN MES</Cabecera>
      <div style={{ marginTop: 10, fontSize: 24, fontWeight: 700, color: "#fff" }}>
        20 min × 30 días = <span style={{ color: FUEGO }}>{Math.round(k * 10)} h</span>
      </div>
      <Barra v={k} color={FUEGO} alto={16} />
      <div style={{ marginTop: 10, fontSize: 23, fontWeight: 700, color: "#fff", opacity: l }}>
        ≈ <span style={{ color: FUEGO }}>1 o 2 libros</span>
      </div>
    </Caja>
  );
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{ tAbs: number }> = ({ tAbs }) => {
  const fin = momento("¿Qué libro", "¿Qué") - 0.2;
  const items = [
    { txt: "Un sitio tranquilo", a: momento("Busca", "tranquilo"), col: CALMA },
    { txt: "El móvil, lejos", a: momento("Busca", "lejos"), col: MOVIL },
    { txt: "Lo que te guste", a: momento("Lee lo que", "guste"), col: FUEGO },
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
  const a = momento("¿Qué libro", "¿Qué") - escena("final").inicio;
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
        <div style={linea("#fff")}>¿QUÉ LIBRO</div>
        <div style={linea(FUEGO)}>ESTÁS LEYENDO?</div>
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
        Contenido educativo.
        <br />
        Plazos orientativos; cada persona es distinta.
      </div>
    </>
  );
};

const CLAVE =
  /^(cerebro|lees|leer|20|minutos|30|días|silla|libro|dentro|día|letras|sonidos|palabras|imágenes|móvil|calma|semana|historia|atención|memoria|personajes|lugares|antes|nuevas|cuenta|lugar|personas|mes|estudio|miles|12|años|libros|10|horas|lectura|tranquilo|lejos|guste|cuenta|leyendo)/i;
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
