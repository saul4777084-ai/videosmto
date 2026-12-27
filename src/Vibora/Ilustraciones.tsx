// «Así fabrica su veneno una víbora, visto por dentro» — 3D estilo animación médica (fondo oscuro, piel en rayos X,
// órganos de colores, rótulos con líneas). Sin avatar (lo pidió el usuario).
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { Escenario3D, lerp, lerp3, tramo, V3 } from "../comun/Mundo3D";
import { Caja, SANS, Sello, Titular } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { BISAGRA, DentroGlandula, enMundo, EstadoVibora, GLANDULA, proyectar, puntaColmillo, Raton, VasoSanguineo, Vibora } from "./Vibora3D";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CIAN = "#5fd4ff";
const VERDE = "#b6ff4a";
const ROJO = "#ff5a6a";
const DESPLAZAR = 0.06;
void BISAGRA;

export type Cam = { pos: V3; mira: V3; fov: number };

// escenario «médico»: fondo azul noche, luces de color en los bordes
export const Medico: React.FC<{ cam: Cam; children: React.ReactNode; cielo?: [string, string]; luz?: number }> = ({ cam, children, cielo = ["#061a33", "#01040a"], luz = 0.75 }) => (
  <Escenario3D camara={cam.pos} mira={cam.mira} fov={cam.fov} cielo={cielo} niebla={cielo[1]} sol={{ elevacion: 55, azimut: 120 }} luz={luz} colorLuz="#e6f2ff" desplazar={DESPLAZAR}>
    <pointLight position={[4, 3, 5]} intensity={25} distance={25} color="#7fd8ff" />
    <pointLight position={[-5, 2, -4]} intensity={18} distance={25} color="#ff7ad0" />
    {children}
  </Escenario3D>
);

// rejilla tenue de fondo (pantalla de laboratorio)
export const Rejilla: React.FC<{ o?: number }> = ({ o = 0.08 }) => (
  <AbsoluteFill
    style={{
      backgroundImage: "linear-gradient(rgba(95,212,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(95,212,255,1) 1px, transparent 1px)",
      backgroundSize: "90px 90px",
      opacity: o,
      maskImage: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.2) 30%, #000 85%)",
    }}
  />
);

export const pantalla = (cam: Cam, p: V3) => proyectar(cam.pos, cam.mira, cam.fov, DESPLAZAR, p);

// rótulo con línea, como en las animaciones médicas
export const Etiqueta: React.FC<{ cam: Cam; punto: V3; texto: string; f: number; inicio: number; dx?: number; dy?: number; color?: string; salida?: number }> = ({
  cam,
  punto,
  texto,
  f,
  inicio,
  dx = 170,
  dy = -150,
  color = CIAN,
  salida,
}) => {
  const p = pantalla(cam, punto);
  if (!p || f < inicio) return null;
  const k = interpolate(f, [inicio, inicio + 10], [0, 1], clamp);
  const o = salida !== undefined ? interpolate(f, [salida, salida + 8], [1, 0], clamp) : 1;
  const x2 = p[0] + dx * k;
  const y2 = p[1] + dy * k;
  const der = dx >= 0;
  const x3 = x2 + (der ? 40 : -40) * k;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <circle cx={p[0]} cy={p[1]} r={9} fill={color} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
        <circle cx={p[0]} cy={p[1]} r={16 + 6 * Math.sin(f / 4)} fill="none" stroke={color} strokeWidth={3} opacity={0.6} />
        <polyline points={`${p[0]},${p[1]} ${x2},${y2} ${x3},${y2}`} fill="none" stroke={color} strokeWidth={4} style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
      </svg>
      {k > 0.6 && (
        <div
          style={{
            position: "absolute",
            top: y2 - 30,
            left: der ? x3 + 10 : undefined,
            right: der ? undefined : 1080 - x3 + 10,
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 40,
            letterSpacing: 2,
            color: "#fff",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
            padding: "6px 18px",
            borderRadius: 10,
            background: "rgba(3,14,30,0.78)",
            border: `3px solid ${color}`,
            boxShadow: `0 0 18px ${color}88`,
            opacity: interpolate(k, [0.6, 1], [0, 1]),
          }}
        >
          {texto}
        </div>
      )}
    </AbsoluteFill>
  );
};

// barrido de escáner (cuando la piel se vuelve rayos X)
export const Barrido: React.FC<{ f: number; inicio: number; dur?: number }> = ({ f, inicio, dur = 20 }) => {
  if (f < inicio || f > inicio + dur) return null;
  const x = interpolate(f, [inicio, inicio + dur], [-200, 1280]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: x - 60, width: 120, background: "linear-gradient(90deg, rgba(95,212,255,0), rgba(95,212,255,0.55), rgba(255,255,255,0.9), rgba(95,212,255,0.55), rgba(95,212,255,0))" }} />
    </AbsoluteFill>
  );
};

export const Destello: React.FC<{ f: number; en: number; color?: string }> = ({ f, en, color = "#fff" }) => {
  const o = interpolate(f, [en - 3, en, en + 10], [0, 0.85, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o }} /> : null;
};

// ---------- cámaras ----------
export const orbita = (a: number, d: number, y: number, mira: V3 = [0, 0, 0]): V3 => [mira[0] + Math.sin(a) * d, y, mira[2] + Math.cos(a) * d];
const C34: Cam = { pos: orbita(0.95, 8.6, 2.0, [0.1, -0.1, 0]), mira: [0.1, -0.15, 0], fov: 40 };
const ARRIBA: Cam = { pos: [0.9, 9.6, 3.6], mira: [0.1, 0, 0], fov: 40 };
const LADO: Cam = { pos: [1.1, -0.3, 7.6], mira: [0.5, -0.3, 0.3], fov: 40 };
export const mezclar = (a: Cam, b: Cam, t: number): Cam => ({ pos: lerp3(a.pos, b.pos, t), mira: lerp3(a.mira, b.mira, t), fov: lerp(a.fov, b.fov, t) });

// la víbora en una escena estándar
const Escena3D: React.FC<{ cam: Cam; f: number; estado: EstadoVibora; pos?: V3; giro?: number; cabeceo?: number; extra?: React.ReactNode }> = ({ cam, f, estado, pos, giro, cabeceo, extra }) => (
  <Medico cam={cam}>
    <Vibora f={f} estado={estado} pos={pos} giro={giro} cabeceo={cabeceo} />
    {extra}
  </Medico>
);

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const de = e.en("dentro");
    const rx = de - 10;
    const cam: Cam = { pos: orbita(lerp(1.35, 0.95, tramo(f, 0, e.dur)), lerp(9.6, 8.6, tramo(f, 0, e.dur)), 2.0, [0.1, -0.1, 0]), mira: [0.1, -0.15, 0], fov: 40 };
    const piel = interpolate(f, [rx, rx + 20], [1, 0], clamp);
    const lengua = Math.max(0, Math.sin((f / 40) * Math.PI)) * (f < 40 ? 1 : 0);
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel, lengua, resaltar: { glandula: f > rx + 10 ? 0.6 : 0 } }} />
        <Rejilla o={0.05 + 0.06 * (1 - piel)} />
        <Barrido f={f} inicio={rx} />
        <Titular f={f} inicio={e.en("vibora")} texto="LA VÍBORA" y={1180} tam={110} color="#ffffff" />
        <Titular f={f} inicio={de} texto="POR DENTRO" y={1310} tam={110} color={CIAN} />
      </AbsoluteFill>
    );
  },

  glandulas: ({ f }) => {
    const e = esc.glandulas;
    const gl = e.en("glandulas");
    const tr = e.en("triangulo");
    const cam = mezclar(C34, ARRIBA, tramo(f, 0, tr - 6));
    const pulso = f >= gl ? 1 : 0;
    const vertices: V3[] = [[2.0, 0.1, 0], [-1.65, 0.1, 1.25], [-1.65, 0.1, -1.25]];
    const pts = vertices.map((p) => pantalla(cam, p));
    const kt = interpolate(f, [tr - 4, tr + 14], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel: 0, resaltar: { glandula: pulso } }} />
        <Rejilla />
        <Etiqueta cam={cam} punto={[GLANDULA[0], GLANDULA[1] + 0.1, GLANDULA[2]]} texto="Glándula de veneno" f={f} inicio={gl} dx={60} dy={300} color={VERDE} salida={tr - 10} />
        <Etiqueta cam={cam} punto={[GLANDULA[0], GLANDULA[1] + 0.1, -GLANDULA[2]]} texto="×2" f={f} inicio={gl + 6} dx={80} dy={-200} color={VERDE} salida={tr - 10} />
        {pts.every(Boolean) && kt > 0 && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <polygon
              points={pts.map((p) => p!.join(",")).join(" ")}
              fill={`rgba(242,194,48,${0.12 * kt})`}
              stroke="#f2c230"
              strokeWidth={8}
              strokeLinejoin="round"
              strokeDasharray={3000}
              strokeDashoffset={3000 * (1 - kt)}
              style={{ filter: "drop-shadow(0 0 12px rgba(242,194,48,0.8))" }}
            />
          </svg>
        )}
        <Caja f={f} inicio={tr} texto="Cabeza en triángulo" y={1330} fondo="#b8860b" tam={50} giro={-2} />
      </AbsoluteFill>
    );
  },

  celulas: ({ f }) => {
    const e = esc.celulas;
    const ce = e.en("celulas");
    const corte = Math.min(ce - 2, 70);
    if (f < corte) {
      const cerca: Cam = { pos: [GLANDULA[0] + 0.1, 0.35, GLANDULA[2] + 0.9], mira: GLANDULA, fov: 40 };
      const cam = mezclar(ARRIBA, cerca, tramo(f, 0, corte));
      return (
        <AbsoluteFill>
          <Escena3D cam={cam} f={f} estado={{ piel: 0, resaltar: { glandula: 1 } }} />
          <Rejilla />
          <Caja f={f} inicio={e.en("saliva") - 4} texto="Antes era saliva" y={1300} fondo="#0b5e8a" tam={50} giro={-2} />
          <Destello f={f} en={corte} color="#e8ffb0" />
        </AbsoluteFill>
      );
    }
    const g = f - corte;
    const cam: Cam = { pos: [0.5, 0.2, 5 - g * 0.035], mira: [0, 0, -20], fov: 55 };
    const pr = e.en("proteinas");
    const celula: V3 = [Math.cos(0) * 2.6, 0, 4 - 2 * 0.95];
    return (
      <AbsoluteFill>
        <Medico cam={cam} cielo={["#2a1208", "#0d0503"]} luz={0.5}>
          <DentroGlandula f={f} produccion={interpolate(f, [corte, pr], [0.3, 1], clamp)} />
        </Medico>
        <Etiqueta cam={cam} punto={celula} texto="Célula" f={f} inicio={corte + 6} dx={-200} dy={-180} color="#ffb27a" />
        <Titular f={f} inicio={pr} texto={"PROTEÍNAS\nTÓXICAS"} y={1120} tam={100} color={VERDE} />
        <Destello f={f} en={corte} color="#e8ffb0" />
      </AbsoluteFill>
    );
  },

  acumula: ({ f }) => {
    const e = esc.acumula;
    const li = e.en("listo");
    const cam: Cam = { pos: lerp3([0.6, 1.4, 3.4], [-0.2, 0.9, 2.9], tramo(f, 0, e.dur)), mira: [GLANDULA[0], GLANDULA[1], GLANDULA[2] * 0.7], fov: 40 };
    const lleno = interpolate(f, [0, li], [0.25, 1], clamp);
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel: 0, lleno, resaltar: { glandula: 0.5 } }} />
        <Rejilla />
        <Etiqueta cam={cam} punto={[GLANDULA[0] + 0.2, GLANDULA[1] + 0.15, GLANDULA[2]]} texto="Veneno almacenado" f={f} inicio={e.en("acumula") - 2} dx={-120} dy={-260} color={VERDE} />
        <Caja f={f} inicio={li} texto="Listo para usarse" y={1330} fondo="#2e7d32" tam={52} giro={-2} />
      </AbsoluteFill>
    );
  },

  plegados: ({ f }) => {
    const e = esc.plegados;
    const ab = e.en("abrir");
    const gi = e.en("giran");
    const boca = interpolate(f, [ab - 4, ab + 14], [0, 0.85], clamp);
    const colmillo = interpolate(f, [gi - 8, gi + 10], [0, 1], clamp);
    const cam = mezclar({ pos: [1.6, 0.6, 8.2], mira: [0.6, -0.1, 0.3], fov: 40 }, LADO, tramo(f, 0, e.dur));
    const mitad = puntaColmillo(colmillo, 1, 0.5);
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel: 0, boca, colmillo, resaltar: { colmillo: 1 } }} />
        <Rejilla />
        <Etiqueta cam={cam} punto={mitad} texto="Colmillo" f={f} inicio={e.en("colmillos")} dx={-180} dy={-260} color="#ffffff" />
        <Caja f={f} inicio={e.en("plegados")} texto="Plegado" y={1260} fondo="#0b5e8a" tam={50} giro={-2} />
        <Caja f={f} inicio={gi} texto="¡Gira hacia delante!" y={1360} fondo="#b71c1c" tam={50} giro={2} />
      </AbsoluteFill>
    );
  },

  hueco: ({ f }) => {
    const e = esc.hueco;
    const t = tramo(f, 0, e.dur);
    const base = puntaColmillo(1, 1, 0.15);
    const punta = puntaColmillo(1, 1, 0.9);
    const mira = lerp3(base, punta, t);
    const cam: Cam = { pos: [mira[0] + 0.35, mira[1] + 0.05, mira[2] + 1.25], mira, fov: 40 };
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel: 0, boca: 0.85, colmillo: 1, flujo: 0.78, resaltar: { colmillo: 1 } }} />
        <Rejilla />
        <Etiqueta cam={cam} punto={lerp3(base, punta, 0.55)} texto="Canal hueco" f={f} inicio={e.en("hueco")} dx={-200} dy={-200} color={VERDE} />
        <Titular f={f} inicio={e.en("hueco")} texto="HUECO" y={1150} tam={130} color={CIAN} />
        <Caja f={f} inicio={e.en("jeringa")} texto="💉 Como una jeringa" y={1330} fondo="#0b5e8a" tam={52} giro={-2} />
      </AbsoluteFill>
    );
  },

  morder: ({ f }) => {
    const e = esc.morder;
    const mo = e.en("morder");
    const mu = e.en("musculo");
    const ap = e.en("aprieta");
    const co = e.en("conducto");
    const cl = e.en("colmillo");
    const avance = interpolate(f, [mo - 2, mo + 5], [0, 1], clamp);
    const pos: V3 = [lerp(-1.7, 0.1, avance), 0.1, 0];
    const cabeceo = -0.18 * avance;
    const boca = interpolate(f, [mo - 12, mo - 2, mo + 8], [0, 0.95, 0.7], clamp);
    const colmillo = interpolate(f, [mo - 10, mo - 2], [0, 1], clamp);
    const apretar = interpolate(f, [ap - 4, ap + 10], [0, 1], clamp);
    const flujo = interpolate(f, [co - 6, cl], [0, 1], clamp);
    const chorro = interpolate(f, [cl - 2, cl + 6], [0, 1], clamp);
    const cam: Cam = { pos: [2.0, 1.3, 10.8], mira: [1.1, -0.4, 0], fov: 40 };
    const pg = enMundo([GLANDULA[0], GLANDULA[1] + 0.1, GLANDULA[2]], pos, 0, cabeceo);
    const pc = enMundo([0.85, -0.13, 0.5], pos, 0, cabeceo);
    return (
      <AbsoluteFill>
        <Escena3D
          cam={cam}
          f={f}
          pos={pos}
          cabeceo={cabeceo}
          estado={{ piel: 0, boca, colmillo, apretar, flujo, chorro, resaltar: { musculo: f >= mu ? 1 : 0, conducto: f >= co ? 1 : 0 } }}
          extra={<Raton f={f} pos={[2.55, -1.22, 0.1]} giro={Math.PI - 0.5} rayos={0.3} veneno={interpolate(f, [cl, cl + 30], [0, 1], clamp)} temblor={chorro} />}
        />
        <Rejilla />
        <Etiqueta cam={cam} punto={pg} texto="Músculo" f={f} inicio={mu} dx={-80} dy={-300} color={ROJO} />
        <Etiqueta cam={cam} punto={pc} texto="Conducto" f={f} inicio={co} dx={60} dy={-360} color={VERDE} />
        <Destello f={f} en={mo + 3} />
      </AbsoluteFill>
    );
  },

  rapido: ({ f }) => {
    const e = esc.rapido;
    const ini = 6;
    const lento = 30; // el ataque (0,1 s) a cámara lenta ×10
    const t = interpolate(f, [ini, ini + lento], [0, 1], clamp);
    const pos: V3 = [lerp(-1.9, 0.1, t), 0.1, 0];
    const cam: Cam = { pos: [1.8, 0.9, 10.6], mira: [1.1, -0.4, 0], fov: 40 };
    const ms = Math.round(t * 90);
    return (
      <AbsoluteFill>
        <Escena3D
          cam={cam}
          f={f}
          pos={pos}
          cabeceo={-0.18 * t}
          estado={{ piel: 0.15, boca: Math.min(0.95, t * 1.6), colmillo: Math.min(1, t * 1.8) }}
          extra={<Raton f={f} pos={[2.55, -1.22, 0.1]} giro={Math.PI - 0.5} rayos={0.3} />}
        />
        <Rejilla />
        <div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: "ui-monospace, Menlo, monospace", fontWeight: 900, fontSize: 130, color: "#fff", textShadow: `0 0 24px ${CIAN}` }}>
          0,{String(ms).padStart(3, "0")} s
        </div>
        <Caja f={f} inicio={ini} texto="Cámara lenta ×10" y={1010} fondo="#0b5e8a" tam={38} />
        <Titular f={f} inicio={e.en("decima")} texto={"MENOS DE\n0,1 SEGUNDOS"} y={1220} tam={84} color={CIAN} />
        <Destello f={f} en={ini + lento} />
      </AbsoluteFill>
    );
  },

  presa: ({ f }) => {
    const e = esc.presa;
    const ve = e.en("veneno");
    const cam: Cam = { pos: [Math.sin(f / 40) * 0.4, Math.cos(f / 50) * 0.3, 4], mira: [0, 0, -10], fov: 58 };
    return (
      <AbsoluteFill>
        <Medico cam={cam} cielo={["#3a0508", "#120102"]} luz={0.5}>
          <VasoSanguineo f={f} veneno={interpolate(f, [ve - 6, ve + 10], [0, 1], clamp)} inicio={ve - 6} />
        </Medico>
        <Caja f={f} inicio={e.en("presa") - 2} texto="Dentro de la presa" y={1000} fondo="#7a0f1a" tam={46} giro={-2} />
        <Caja f={f} inicio={e.en("globulos")} texto="Glóbulos rojos" y={1110} fondo="#b71c1c" tam={50} giro={2} />
        <Sello f={f} inicio={e.en("tejidos")} texto="Destruye los tejidos" x={480} y={1290} tam={58} giro={-6} />
      </AbsoluteFill>
    );
  },

  dosis: ({ f }) => {
    const e = esc.dosis;
    const cu = e.en("cuanto");
    const iy = e.en("inyecta");
    const na = e.en("nada");
    const dosis = interpolate(f, [0, cu, iy, iy + 12, na - 8, na], [1, 1, 1, 0.4, 0.4, 0], clamp);
    const cam: Cam = { pos: [1.6, 0.2, 7.4], mira: [0.6, -0.35, 0], fov: 40 };
    const etiqueta = dosis > 0.7 ? "MUCHO" : dosis > 0.05 ? "POCO" : "NADA";
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel: 0, boca: 0.85, colmillo: 1, apretar: dosis, flujo: dosis > 0.02 ? 1 : 0, chorro: dosis, lleno: 0.4 + dosis * 0.6 }} />
        <Rejilla />
        {/* medidor de dosis */}
        <div style={{ position: "absolute", left: 70, top: 640, width: 110, height: 560, borderRadius: 30, border: `5px solid ${CIAN}`, background: "rgba(3,14,30,0.7)", overflow: "hidden", boxShadow: `0 0 20px ${CIAN}66` }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${dosis * 100}%`, background: `linear-gradient(${VERDE}, #6abf1a)`, boxShadow: `0 0 30px ${VERDE}` }} />
        </div>
        <div style={{ position: "absolute", left: 30, top: 1220, width: 190, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 44, color: "#fff" }}>{etiqueta}</div>
        <div style={{ position: "absolute", left: 30, top: 580, width: 190, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 30, color: CIAN }}>DOSIS</div>
        <Caja f={f} inicio={na} texto="Mordida seca" y={1330} fondo="#b71c1c" tam={52} giro={-2} x={560} />
      </AbsoluteFill>
    );
  },

  rellenar: ({ f }) => {
    const e = esc.rellenar;
    const se = e.en("semanas");
    const cam: Cam = { pos: lerp3([-0.2, 1.1, 3.1], [0.4, 1.3, 3.5], tramo(f, 0, e.dur)), mira: [GLANDULA[0], GLANDULA[1], GLANDULA[2] * 0.7], fov: 40 };
    const lleno = interpolate(f, [0, e.dur], [0.05, 0.85], clamp);
    const dia = Math.max(1, Math.round(interpolate(f, [6, se + 10], [1, 21], clamp)));
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel: 0, lleno, resaltar: { glandula: 0.3 } }} />
        <Rejilla />
        <div style={{ position: "absolute", left: 340, top: 1000, width: 400, borderRadius: 26, overflow: "hidden", boxShadow: "0 18px 40px rgba(0,0,0,0.6)", textAlign: "center", fontFamily: SANS, fontWeight: 900 }}>
          <div style={{ background: "#c62828", color: "#fff", fontSize: 40, padding: "10px 0" }}>DÍA</div>
          <div style={{ background: "#fff", color: "#111", fontSize: 150, lineHeight: 1.2 }}>{dia}</div>
        </div>
        <Caja f={f} inicio={se} texto="Hasta semanas" y={1330} fondo="#0b5e8a" tam={52} giro={-2} />
      </AbsoluteFill>
    );
  },

  repuesto: ({ f }) => {
    const e = esc.repuesto;
    const pi = e.en("pierde");
    const de = e.en("detras");
    const caida = interpolate(f, [pi, pi + 22], [0, 1], clamp);
    const repuesto = interpolate(f, [de + 4, e.dur - 10], [0, 1], clamp);
    const cam: Cam = { pos: [1.9, -0.35, 2.7], mira: [1.05, -0.5, 0.34], fov: 40 };
    const pr: V3 = puntaColmillo(0, 1, 0.45);
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel: 0, boca: 0.85, colmillo: 1, caida, repuesto }} />
        <Rejilla />
        <Etiqueta cam={cam} punto={[pr[0] - 0.16, pr[1], pr[2]]} texto="De repuesto" f={f} inicio={e.en("repuesto") - 4} dx={-160} dy={-260} color={CIAN} />
        <Caja f={f} inicio={pi} texto="Se le cae un colmillo" y={1300} fondo="#b71c1c" tam={46} giro={-2} />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam: Cam = { pos: orbita(1.3 + f * 0.006, 8.0, 1.8, [0.1, -0.1, 0]), mira: [0.1, -0.15, 0], fov: 40 };
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel: 0, resaltar: { glandula: 0.8, conducto: 0.6 } }} />
        <Rejilla />
        <Titular f={f} inicio={e.en("animal") - 4} texto={"¿QUÉ ANIMAL\nVEMOS POR DENTRO?"} y={1100} tam={84} />
        <Caja f={f} inicio={e.en("Comenta")} texto="Comenta 👇" y={1340} fondo="#b71c1c" tam={60} giro={-3} />
      </AbsoluteFill>
    );
  },
});
