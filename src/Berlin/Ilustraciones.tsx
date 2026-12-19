import React, { useId } from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { geoPath } from "d3-geo";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, FlechaG, Linea, Rotulo, Sello, Titular, Zona } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { Anio, camino, clamp, cw, k, P, Vineta } from "../MarcoPolo/Piezas";

// El Muro de Berlín sobre el mapa realista (satélite Sentinel-2, un poco más claro: brillo 1.12).
// El usuario pidió que se centre en el mapa: zonas, sectores, corredores aéreos y el trazado del muro; casi sin dibujos.
// Fronteras históricas simplificadas a mano (zonas de ocupación de 1945, frontera interior alemana y límite del
// Berlín Occidental), recortadas con la Alemania actual.
// anillo cerrado y en sentido horario (sin cerrar, d3-geo rellena mal los polígonos)
const anillo = (p: LonLat[]): LonLat[] => {
  const r = cw(p);
  return [...r, r[0]];
};
const ROJO_CAJA = "#b71c1c";
const BRILLO = 1.12;
const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const C = { eeuu: "37,99,235", uk: "46,125,50", francia: "142,68,173", urss: "198,40,40", oeste: "37,99,235" };

export const L: Record<string, LonLat> = {
  berlin: [13.405, 52.52],
  tempelhof: [13.403, 52.473],
  brandeburgo: [13.377, 52.516],
  hamburgo: [9.99, 53.55],
  hannover: [9.73, 52.37],
  frankfurt: [8.68, 50.11],
  helmstedt: [11.0, 52.23],
  leipzig: [12.37, 51.34],
  dresde: [13.74, 51.05],
  rostock: [12.1, 54.09],
  magdeburgo: [11.63, 52.13],
  bonn: [7.1, 50.73],
};

// frontera interior alemana (de norte a sur), simplificada
const FRONTERA: LonLat[] = [
  [10.9, 54.0], [10.75, 53.6], [10.6, 53.35], [11.6, 53.03], [11.25, 52.9], [10.95, 52.6], [11.0, 52.25], [10.65, 51.95], [10.55, 51.6],
  [10.3, 51.42], [10.2, 51.35], [9.95, 51.2], [10.05, 50.9], [10.0, 50.65], [10.5, 50.35], [11.15, 50.3], [11.6, 50.4], [12.2, 50.3],
];
const LINEA_UK_SUR: LonLat[] = [[10.3, 51.42], [9.6, 51.6], [9.1, 51.45], [8.6, 51.25], [8.2, 50.9], [7.9, 50.7], [7.6, 50.58], [7.2, 50.43], [6.8, 50.33], [6.4, 50.33], [5.5, 50.45]];
const LINEA_FR_ESTE: LonLat[] = [[7.9, 50.7], [8.15, 50.3], [8.0, 50.0], [8.45, 49.6], [8.5, 49.4], [8.35, 48.95], [8.75, 48.85], [9.2, 48.65], [9.9, 48.45], [10.05, 48.4], [10.05, 48.0], [10.0, 47.3]];

const Z_URSS: LonLat[] = anillo([...FRONTERA, [15.5, 50.3], [15.5, 55.2], [10.9, 55.2]]);
const Z_UK: LonLat[] = anillo([[5.5, 55.2], [10.9, 55.2], ...FRONTERA.slice(0, 10), ...LINEA_UK_SUR.slice(1)]);
const Z_FRANCIA: LonLat[] = anillo([...LINEA_UK_SUR.slice(5), [5.5, 47.3], ...[...LINEA_FR_ESTE].reverse()]);
const Z_EEUU: LonLat[] = anillo([...LINEA_UK_SUR.slice(0, 6), ...LINEA_FR_ESTE.slice(1), [13.9, 47.3], [13.9, 48.8], [12.2, 50.3], ...[...FRONTERA.slice(9)].reverse()]);
const Z_OESTE: LonLat[] = anillo([[5.5, 55.2], [10.9, 55.2], ...FRONTERA, [12.6, 50.0], [13.9, 48.8], [13.9, 47.3], [5.5, 47.3]]);

// el Berlín Occidental (trazado del muro, simplificado) y el resto de la ciudad (sector soviético)
const OESTE_B: LonLat[] = [
  [13.29, 52.66], [13.2, 52.63], [13.13, 52.58], [13.11, 52.55], [13.12, 52.52], [13.12, 52.46], [13.09, 52.415], [13.15, 52.39], [13.22, 52.385],
  [13.3, 52.395], [13.37, 52.38], [13.42, 52.37], [13.5, 52.4], [13.47, 52.45], [13.45, 52.49], [13.42, 52.502], [13.39, 52.506], [13.376, 52.509],
  [13.377, 52.52], [13.39, 52.535], [13.41, 52.555], [13.38, 52.6], [13.36, 52.63], [13.33, 52.655],
];
const MURO: LonLat[] = [...OESTE_B, OESTE_B[0]];
const ESTE_B: LonLat[] = anillo([[13.39, 52.535], [13.41, 52.555], [13.48, 52.62], [13.6, 52.6], [13.7, 52.55], [13.76, 52.45], [13.65, 52.36], [13.5, 52.4], [13.47, 52.45], [13.45, 52.49], [13.42, 52.502], [13.39, 52.506], [13.376, 52.509], [13.377, 52.52]]);
// sectores del Berlín Occidental (aproximados): francés al norte, británico al oeste, estadounidense al sur
const S_FRANCIA: LonLat[] = anillo([[13.1, 52.7], [13.45, 52.7], [13.41, 52.555], [13.39, 52.535], [13.3, 52.54], [13.2, 52.565], [13.1, 52.57]]);
const S_UK: LonLat[] = anillo([[13.05, 52.57], [13.2, 52.565], [13.3, 52.54], [13.39, 52.535], [13.377, 52.509], [13.33, 52.49], [13.27, 52.47], [13.2, 52.43], [13.05, 52.43]]);
const S_EEUU: LonLat[] = anillo([[13.05, 52.43], [13.2, 52.43], [13.27, 52.47], [13.33, 52.49], [13.377, 52.509], [13.42, 52.502], [13.55, 52.42], [13.5, 52.33], [13.05, 52.33]]);

// corredores aéreos del puente de 1948-1949
const CORREDORES: LonLat[][] = [[L.hamburgo, L.tempelhof], [L.hannover, L.tempelhof], [L.frankfurt, L.tempelhof]];
// rutas por tierra cortadas en el bloqueo
const RUTAS: LonLat[][] = [
  [L.helmstedt, [11.6, 52.2], [12.4, 52.35], L.tempelhof],
  [L.hamburgo, [11.0, 53.2], [12.3, 52.9], L.berlin],
  [[10.0, 50.85], [11.3, 51.2], [12.3, 51.9], L.tempelhof],
];

// vistas
const ALEMANIA = P(10.4, 51.25, 8.2, 900);
const BERLIN = P(13.4, 52.5, 112, 820);
const ESTE = P(12.0, 52.2, 10, 880);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} fronteras={0.5} fuentes={["mundo", "europa", "berlin"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const capa = (poligono: LonLat[], color: string, opacidad: number) => ({ poligono, color, opacidad });
const op = (f: number, ini: number, dur = 10) => interpolate(f, [ini, ini + dur], [0, 1], clamp);

// zonas de Berlín (sin recorte por país: la ciudad está entera dentro de Alemania)
const Relleno: React.FC<{ trazo: ReturnType<typeof geoPath>; poligono: LonLat[]; color: string; o: number; dentro?: boolean }> = ({ trazo, poligono, color, o, dentro }) => {
  const id = useId().replace(/:/g, "");
  if (o <= 0) return null;
  // dentro: recortado al Berlín Occidental (para los sectores)
  return (
    <g opacity={o}>
      {dentro && (
        <defs>
          <clipPath id={`bo${id}`}>
            <path d={trazo({ type: "Polygon", coordinates: [anillo(OESTE_B)] }) ?? ""} />
          </clipPath>
        </defs>
      )}
      <path
        d={trazo({ type: "Polygon", coordinates: [poligono] }) ?? ""}
        clipPath={dentro ? `url(#bo${id})` : undefined}
        fill={`rgba(${color},0.5)`}
        stroke={`rgba(${color},1)`}
        strokeWidth={dentro ? 0 : 4}
        strokeLinejoin="round"
      />
    </g>
  );
};

// el muro: línea gruesa que se dibuja (t) y puede romperse (rotura)
const Muro: React.FC<{ cam: CamaraT; t: number; tipo?: "alambre" | "muro"; rotura?: number; grosor?: number }> = ({ cam, t, tipo = "muro", rotura = 0, grosor = 12 }) => {
  if (t <= 0) return null;
  const pts = MURO.map((ll) => pt(cam, ll));
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  const d = "M " + pts.map((p) => p.join(" ")).join(" L ");
  const visible = total * Math.min(1, t);
  if (tipo === "alambre")
    return (
      <g>
        <path d={d} fill="none" stroke="rgba(0,0,0,0.6)" strokeWidth={grosor * 0.8} strokeDasharray={`${visible} ${total}`} />
        <path d={d} fill="none" stroke="#d8dde3" strokeWidth={grosor * 0.35} strokeDasharray={`${visible} ${total}`} />
        <path d={d} fill="none" stroke="#d8dde3" strokeWidth={grosor * 0.9} strokeDasharray={`2 ${grosor}`} opacity={t >= 1 ? 1 : 0.9} style={{ clipPath: "none" }} />
      </g>
    );
  // al caer, el muro se rompe en tramos
  const hueco = rotura > 0 ? `${Math.max(1, 60 * (1 - rotura))} ${10 + rotura * 60}` : `${visible} ${total}`;
  return (
    <g opacity={1 - Math.max(0, rotura - 0.7) / 0.3}>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.65)" strokeWidth={grosor + 8} strokeLinejoin="round" strokeDasharray={hueco} />
      <path d={d} fill="none" stroke="#eef0f2" strokeWidth={grosor} strokeLinejoin="round" strokeDasharray={hueco} />
      <path d={d} fill="none" stroke="#c62828" strokeWidth={grosor * 0.3} strokeLinejoin="round" strokeDasharray={hueco} />
    </g>
  );
};

// avión pequeño (vista desde arriba) siguiendo un corredor
const Avion: React.FC<{ x: number; y: number; ang: number; s?: number }> = ({ x, y, ang, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`} style={{ filter: "drop-shadow(0 4px 4px rgba(0,0,0,0.6))" }}>
    <path d="M 18 0 L 6 -3 L -2 -18 L -7 -18 L -3 -3 L -12 -3 L -16 -9 L -19 -9 L -17 0 L -19 9 L -16 9 L -12 3 L -3 3 L -7 18 L -2 18 L 6 3 Z" fill="#f4f6f8" stroke="#2a2f36" strokeWidth={1.5} />
  </g>
);
const Corredor: React.FC<{ cam: CamaraT; a: LonLat; b: LonLat; f: number; t: number; fase: number }> = ({ cam, a, b, f, t, fase }) => {
  if (t <= 0) return null;
  const [x0, y0] = pt(cam, a);
  const [x1, y1] = pt(cam, b);
  const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  const xe = x0 + (x1 - x0) * t;
  const ye = y0 + (y1 - y0) * t;
  return (
    <g>
      <line x1={x0} y1={y0} x2={xe} y2={ye} stroke="rgba(120,190,255,0.28)" strokeWidth={46} strokeLinecap="round" />
      <line x1={x0} y1={y0} x2={xe} y2={ye} stroke="rgba(170,215,255,0.95)" strokeWidth={3} strokeDasharray="10 8" />
      {t >= 1 &&
        Array.from({ length: 4 }, (_, i) => {
          const u = ((f * 0.012 + i / 4 + fase) % 1 + 1) % 1;
          return <Avion key={i} x={x0 + (x1 - x0) * u} y={y0 + (y1 - y0) * u} ang={ang} s={1.1} />;
        })}
    </g>
  );
};

// la X roja de "cortado" sobre una ruta
const Corte: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -18 -18 L 18 18 M 18 -18 L -18 18" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
      <path d="M -18 -18 L 18 18 M 18 -18 L -18 18" stroke="#e53935" strokeWidth={8} strokeLinecap="round" />
    </g>
  );

const Oscuro: React.FC<{ o: number }> = ({ o }) => <AbsoluteFill style={{ background: "rgba(4,10,30,1)", opacity: o }} />;

// las cuatro zonas de Alemania
const Zonas: React.FC<{ trazo: ReturnType<typeof geoPath>; cam: CamaraT; o: { eeuu: number; uk: number; francia: number; urss: number }; unido?: number }> = ({ trazo, cam, o: o0, unido = 0 }) => {
  // al acercarse a Berlín las zonas se aclaran para que se vea la ciudad
  const a = interpolate(cam.zoom, [10, 40], [1, 0.2], clamp);
  const o = { eeuu: o0.eeuu * a, uk: o0.uk * a, francia: o0.francia * a, urss: o0.urss * a };
  return (
  <Zona
    trazo={trazo}
    cam={cam}
    recorte={["Germany"]}
    capas={[
      capa(Z_UK, C.uk, o.uk * (1 - unido)),
      capa(Z_FRANCIA, C.francia, o.francia * (1 - unido)),
      capa(Z_EEUU, C.eeuu, o.eeuu * (1 - unido)),
      capa(Z_URSS, C.urss, o.urss),
      capa(Z_OESTE, C.oeste, unido * a),
    ]}
  />
  );
};
const TODAS = { eeuu: 1, uk: 1, francia: 1, urss: 1 };

// marca de Berlín (isla dentro de la zona soviética)
const IslaBerlin: React.FC<{ cam: CamaraT; f: number; inicio: number; color?: string }> = ({ cam, f, inicio, color = "#2563eb" }) => {
  if (f < inicio) return null;
  const [x, y] = pt(cam, L.berlin);
  const s = k(f, inicio, 10);
  const onda = ((f - inicio) % 30) / 30;
  return (
    <g>
      <circle cx={x} cy={y} r={14 + onda * 40} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - onda} />
      <circle cx={x} cy={y} r={15 * s} fill={color} stroke="#fff" strokeWidth={5} />
    </g>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(13.4, 52.5, 90, 820), BERLIN);
    const mu = e.en("muro...");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Relleno trazo={trazo} poligono={anillo(OESTE_B)} color={C.eeuu} o={op(f, 0, 12) * 0.7} />
              <Relleno trazo={trazo} poligono={ESTE_B} color={C.urss} o={op(f, 0, 12) * 0.7} />
              <Muro cam={cam} t={k(f, 4, Math.max(20, mu))} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="Una ciudad partida en dos" y={230} tam={56} />
        <Titular f={f} inicio={mu} texto="BERLÍN" y={1300} tam={150} />
        <Caja f={f} inicio={e.en("noche") - 4} texto="De la noche a la mañana" y={1500} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  zonas: ({ f }) => {
    const e = esc.zonas;
    const cam = camino(f, 0, 60, BERLIN, ALEMANIA);
    const zo = e.en("zonas.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => {
            const o = op(f, zo - 6, 12);
            return (
              <>
                <Zonas trazo={trazo} cam={cam} o={{ eeuu: o * 0.5, uk: o * 0.5, francia: o * 0.5, urss: o * 0.5 }} />
                <IslaBerlin cam={cam} f={f} inicio={zo} color="#fff" />
              </>
            );
          }}
        </Mapa>
        <Vineta />
        <Anio f={f} inicio={e.en("1945,") - 2} texto="1945" y={1380} />
        <Caja f={f} inicio={zo} texto="Alemania, en 4 zonas" y={1530} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  aliados: ({ f }) => {
    const e = esc.aliados;
    const cam = ALEMANIA;
    const us = e.en("Unidos,");
    const uk = e.en("Reino");
    const fr = e.en("Francia");
    const so = e.en("Sovietica");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zonas trazo={trazo} cam={cam} o={{ eeuu: 0.5 + 0.5 * op(f, us - 4), uk: 0.5 + 0.5 * op(f, uk - 4), francia: 0.5 + 0.5 * op(f, fr - 4), urss: 0.5 + 0.5 * op(f, so - 4) }} />
              <Rotulo cam={cam} ll={[10.6, 49.2]} texto="EE. UU." f={f} inicio={us - 2} tam={44} />
              <Rotulo cam={cam} ll={[8.6, 52.8]} texto="Reino Unido" f={f} inicio={uk - 2} tam={44} />
              <Rotulo cam={cam} ll={[7.4, 48.8]} texto="Francia" f={f} inicio={fr - 2} tam={44} />
              <Rotulo cam={cam} ll={[12.6, 51.6]} texto="URSS" f={f} inicio={so - 2} tam={44} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("oeste,")} texto="Los aliados, al oeste" y={1540} fondo="#1d4f91" tam={48} giro={-2} />
        <Caja f={f} inicio={e.en("este.")} texto="Los soviéticos, al este" y={1650} fondo={ROJO_CAJA} tam={48} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  sectores: ({ f }) => {
    const e = esc.sectores;
    const di = e.en("dividio");
    const cam = camino(f, e.en("zona") - 4, di + 6, ALEMANIA, BERLIN);
    const o = op(f, di, 12);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zonas trazo={trazo} cam={cam} o={TODAS} />
              <IslaBerlin cam={cam} f={f} inicio={e.en("Berlin") - 2} color="#fff" />
              <Relleno trazo={trazo} poligono={ESTE_B} color={C.urss} o={o} />
              <Relleno trazo={trazo} dentro poligono={S_FRANCIA} color={C.francia} o={o} />
              <Relleno trazo={trazo} dentro poligono={S_UK} color={C.uk} o={o} />
              <Relleno trazo={trazo} dentro poligono={S_EEUU} color={C.eeuu} o={o} />
              {o > 0 && (
                <>
                  <Rotulo cam={cam} ll={[13.6, 52.55]} texto="Soviético" f={f} inicio={di + 10} tam={40} />
                  <Rotulo cam={cam} ll={[13.28, 52.6]} texto="Francés" f={f} inicio={di + 18} tam={40} />
                  <Rotulo cam={cam} ll={[13.2, 52.5]} texto="Británico" f={f} inicio={di + 26} tam={40} />
                  <Rotulo cam={cam} ll={[13.3, 52.42]} texto="EE. UU." f={f} inicio={di + 34} tam={40} />
                </>
              )}
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("Berlin") + 6} texto="Berlín, dentro de la zona soviética" y={1560} fondo={ROJO_CAJA} tam={42} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  bloqueo: ({ f }) => {
    const e = esc.bloqueo;
    const cam = camino(f, 0, 50, BERLIN, ESTE);
    const ca = e.en("carreteras");
    const cerca = interpolate(cam.zoom, [20, 60], [0, 1], clamp);
    const oc = e.en("Occidental.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zonas trazo={trazo} cam={cam} o={TODAS} />
              <Relleno trazo={trazo} poligono={ESTE_B} color={C.urss} o={cerca} />
              <Relleno trazo={trazo} dentro poligono={S_FRANCIA} color={C.francia} o={cerca} />
              <Relleno trazo={trazo} dentro poligono={S_UK} color={C.uk} o={cerca} />
              <Relleno trazo={trazo} dentro poligono={S_EEUU} color={C.eeuu} o={cerca} />
              {RUTAS.map((r, i) => (
                <FlechaG key={i} cam={cam} ruta={r} t={k(f, ca - 10 + i * 4, 24)} color="#ffd400" grosor={8} />
              ))}
              {RUTAS.map((r, i) => {
                const [x, y] = pt(cam, r[1]);
                return <Corte key={`c${i}`} x={x} y={y} s={k(f, oc - 8 + i * 4, 8)} />;
              })}
              <IslaBerlin cam={cam} f={f} inicio={0} />
              <Ciudad cam={cam} ll={L.berlin} nombre="Berlín Occ." f={f} inicio={oc - 4} lado="der" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Anio f={f} inicio={e.en("1948,") - 2} texto="1948" y={1380} />
        <Sello f={f} inicio={e.en("Stalin") + 4} texto="Bloqueo" x={540} y={1560} tam={74} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  puente: ({ f }) => {
    const e = esc.puente;
    const cam = camino(f, 0, 40, ESTE, P(10.9, 51.9, 9, 820));
    const pu = e.en("puente");
    const vu = e.en("vuelos");
    const n = Math.round(interpolate(f, [e.en("270.000") - 6, vu + 10], [0, 277000], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zonas trazo={trazo} cam={cam} o={TODAS} />
              {CORREDORES.map(([a, b], i) => (
                <Corredor key={i} cam={cam} a={a} b={b} f={f} t={k(f, pu - 6 + i * 6, 20)} fase={i * 0.33} />
              ))}
              <Ciudad cam={cam} ll={L.hamburgo} nombre="Hamburgo" f={f} inicio={pu - 6} lado="izq" tam={28} />
              <Ciudad cam={cam} ll={L.hannover} nombre="Hannover" f={f} inicio={pu} lado="izq" tam={28} />
              <Ciudad cam={cam} ll={L.frankfurt} nombre="Fráncfort" f={f} inicio={pu + 6} lado="izq" tam={28} />
              <Ciudad cam={cam} ll={L.tempelhof} nombre="Berlín" f={f} inicio={0} lado="der" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("270.000") - 6} texto={`+${miles(n)}`} y={1300} tam={120} />
        <Linea f={f} inicio={vu} texto="vuelos" y={1440} tam={54} />
        <Caja f={f} inicio={e.en("11") - 2} texto="en 11 meses" y={1580} fondo="#1d4f91" tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  dospaises: ({ f }) => {
    const e = esc.dospaises;
    const cam = camino(f, 0, 40, P(10.9, 51.9, 9, 820), ALEMANIA);
    const oc = e.en("Occidental");
    const es = e.en("Este.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zonas trazo={trazo} cam={cam} o={TODAS} unido={op(f, oc - 6, 14)} />
              <IslaBerlin cam={cam} f={f} inicio={0} />
              <Rotulo cam={cam} ll={[8.9, 50.6]} texto="RFA" f={f} inicio={oc - 2} tam={60} />
              <Rotulo cam={cam} ll={[12.5, 51.5]} texto="RDA" f={f} inicio={es - 2} tam={60} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Anio f={f} inicio={e.en("1949") - 2} texto="1949" y={1360} />
        <Caja f={f} inicio={oc} texto="Alemania Occidental" y={1500} fondo="#1d4f91" tam={48} giro={-2} />
        <Caja f={f} inicio={es} texto="Alemania del Este" y={1610} fondo={ROJO_CAJA} tam={48} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  huida: ({ f }) => {
    const e = esc.huida;
    const cam = camino(f, 0, 40, ALEMANIA, ESTE);
    const mi = e.en("millones");
    const be = e.en("Berlin.");
    const n = interpolate(f, [e.en("3") - 6, mi + 10], [0, 3], clamp);
    const ORIGENES = [L.rostock, L.magdeburgo, L.leipzig, L.dresde];
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zonas trazo={trazo} cam={cam} o={TODAS} unido={1} />
              {ORIGENES.map((o, i) => (
                <FlechaG key={i} cam={cam} ruta={[o, L.berlin]} t={k(f, mi - 10 + i * 5, 26)} color="#ffd400" grosor={7} />
              ))}
              <FlechaG cam={cam} ruta={[L.berlin, [11.6, 52.5], [10.0, 52.3]]} t={k(f, be - 10, 24)} color="#ffd400" grosor={10} />
              <IslaBerlin cam={cam} f={f} inicio={0} />
              <Ciudad cam={cam} ll={L.berlin} nombre="Berlín" f={f} inicio={be - 6} lado="der" tam={34} nota="la puerta al oeste" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("3") - 6} texto={`${n.toFixed(1).replace(".", ",")} MILLONES`} y={1320} tam={104} />
        <Linea f={f} inicio={e.en("oeste,")} texto="huyeron al oeste (1949-1961)" y={1460} tam={42} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  agosto: ({ f }) => {
    const e = esc.agosto;
    const cam = camino(f, 0, 50, ESTE, BERLIN);
    const al = e.en("alambre");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Relleno trazo={trazo} poligono={ESTE_B} color={C.urss} o={0.45} />
              <Relleno trazo={trazo} poligono={anillo(OESTE_B)} color={C.eeuu} o={0.3} />
              <Muro cam={cam} t={k(f, e.en("noche,") - 4, al - e.en("noche,") + 24)} tipo="alambre" grosor={14} />
            </>
          )}
        </Mapa>
        <Oscuro o={interpolate(f, [0, 40], [0, 0.38], clamp)} />
        <Vineta />
        <Anio f={f} inicio={e.en("13") - 2} texto="13 AGOSTO 1961" y={1400} />
        <Caja f={f} inicio={al} texto="Alambre de espino" y={1560} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  muro: ({ f }) => {
    const e = esc.muro;
    const cam = BERLIN;
    const mu = e.en("muro");
    const km = e.en("155");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Relleno trazo={trazo} poligono={ESTE_B} color={C.urss} o={0.45} />
              <Relleno trazo={trazo} poligono={anillo(OESTE_B)} color={C.eeuu} o={0.3} />
              <Muro cam={cam} t={1} tipo="alambre" grosor={14} />
              <Muro cam={cam} t={k(f, mu - 4, 50)} />
              <Rotulo cam={cam} ll={[13.24, 52.5]} texto="Berlín Occidental" f={f} inicio={e.en("Occidental.") - 2} tam={42} />
              <Rotulo cam={cam} ll={[13.6, 52.5]} texto="Berlín Este" f={f} inicio={e.en("Occidental.") + 6} tam={42} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={km - 4} texto="155 KM" y={1340} tam={130} />
        <Caja f={f} inicio={e.en("rodeaba") - 2} texto="Rodeaba todo el Berlín Occidental" y={1540} fondo={ROJO_CAJA} tam={42} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  victimas: ({ f }) => {
    const e = esc.victimas;
    const cam = camino(f, 0, e.dur, BERLIN, P(13.37, 52.51, 150, 820));
    const mu = e.en("murieron");
    const n = Math.round(interpolate(f, [e.en("140") - 6, mu + 6], [0, 140], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Relleno trazo={trazo} poligono={ESTE_B} color={C.urss} o={0.45} />
              <Relleno trazo={trazo} poligono={anillo(OESTE_B)} color={C.eeuu} o={0.3} />
              <Muro cam={cam} t={1} />
              {/* cruces a lo largo del muro */}
              {OESTE_B.map((ll, i) => {
                const [x, y] = pt(cam, ll);
                const s = k(f, e.en("140") - 6 + i * 1.5, 8);
                return s > 0 ? (
                  <g key={i} transform={`translate(${x} ${y - 26}) scale(${s})`}>
                    <rect x={-4} y={-18} width={8} height={36} fill="#fff" stroke="#000" strokeWidth={2} />
                    <rect x={-13} y={-9} width={26} height={8} fill="#fff" stroke="#000" strokeWidth={2} />
                  </g>
                ) : null;
              })}
              <Ciudad cam={cam} ll={L.brandeburgo} nombre="Puerta de Brandeburgo" f={f} inicio={20} lado="der" tam={28} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Anio f={f} inicio={e.en("28") - 2} texto="1961 – 1989" y={1300} />
        <Titular f={f} inicio={e.en("140") - 6} texto={`${n}`} y={1400} tam={130} color="#ff6b6b" />
        <Linea f={f} inicio={mu} texto="muertos al intentar cruzarlo" y={1560} tam={42} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  caida: ({ f }) => {
    const e = esc.caida;
    const ca = e.en("cayo...");
    const un = e.en("1990");
    const cam = f < un - 14 ? P(13.37, 52.51, 150, 820) : camino(f, un - 14, un + 20, P(13.37, 52.51, 150, 820), ALEMANIA);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zonas trazo={trazo} cam={cam} o={{ eeuu: 0, uk: 0, francia: 0, urss: 1 - op(f, un, 14) }} unido={op(f, un, 14)} />
              {f < un && (
                <>
                  <Relleno trazo={trazo} poligono={ESTE_B} color={C.urss} o={0.45 * (1 - op(f, ca + 10, 20))} />
                  <Relleno trazo={trazo} poligono={anillo(OESTE_B)} color={C.eeuu} o={0.3} />
                </>
              )}
              <Muro cam={cam} t={1} rotura={k(f, ca - 4, 40)} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Anio f={f} inicio={e.en("9") - 2} texto="9 NOVIEMBRE 1989" y={1330} />
        <Sello f={f} inicio={ca} texto="¡Cae el muro!" x={540} y={1500} tam={70} giro={-6} color="#2e7d32" />
        <Caja f={f} inicio={un} texto="1990: Alemania, un solo país" y={1660} fondo="#1d4f91" tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, ALEMANIA, P(12, 51.5, 5.5, 760));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zonas trazo={trazo} cam={cam} o={{ eeuu: 0, uk: 0, francia: 0, urss: 0 }} unido={1} />
              <IslaBerlin cam={cam} f={f} inicio={0} color="#fff" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Qué frontera" y={1200} tam={68} />
        <Titular f={f} inicio={8} texto={"QUIERES VER\nEN EL MAPA?"} y={1290} tam={96} />
        <Caja f={f} inicio={e.en("Comenta.")} texto="Comenta" y={1620} fondo={ROJO_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});

