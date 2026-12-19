import React, { useId } from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { geoPath } from "d3-geo";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { Anio, camino, clamp, cw, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Noche, Panel, Reloj } from "../Titanic/Objetos";
import { Arco, Central, Sarcofago, Trebol } from "./Objetos";

// Chernóbil sobre el mapa realista (satélite Sentinel-2, un poco más claro: brillo 1.12). El mapa manda: zonas,
// distancias, la nube que cruza Europa. Dibujos solo donde el guion los pide (la explosión y el sarcófago).
const ROJO_CAJA = "#b71c1c";
const AMARILLO_NUBE = "255,196,0";
const BRILLO = 1.12;
const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const L: Record<string, LonLat> = {
  central: [30.0996, 51.3891],
  pripiat: [30.055, 51.406],
  chernobil: [30.219, 51.27],
  kiev: [30.523, 50.45],
  minsk: [27.56, 53.9],
  moscu: [37.62, 55.75],
  forsmark: [18.17, 60.4],
  estocolmo: [18.07, 59.33],
  polesske: [29.39, 51.24],
};

const URSS = ["Russia", "Ukraine", "Belarus", "Lithuania", "Latvia", "Estonia", "Moldova", "Georgia", "Armenia", "Azerbaijan", "Kazakhstan"];

// la nube radiactiva (simplificada): tres lenguas que salen de la central con el viento de esos días
const NUBE_NORTE: LonLat[] = cw([[30.1, 51.4], [28.5, 52.6], [26.5, 53.8], [24, 55.3], [22, 56.8], [20, 58.5], [18, 60.5], [16.5, 62.5], [18, 64.5], [21.5, 64.2], [24.5, 62], [27, 60], [29, 57.5], [30.5, 55], [31.5, 53], [31.2, 51.6]]);
const NUBE_OESTE: LonLat[] = cw([[30.1, 51.4], [27, 51], [23.5, 50.5], [19.5, 49.8], [15.5, 48.5], [12, 47.5], [9, 46.8], [7.5, 45.8], [9.5, 44.8], [13, 45.5], [16.5, 46.2], [20, 47.3], [24, 48.6], [27.5, 49.8], [30.2, 50.8]]);
const NUBE_SUR: LonLat[] = cw([[30.1, 51.4], [28.5, 49], [27, 46.5], [25, 44], [23, 42.5], [21, 42.8], [22.5, 45], [25.5, 48], [28, 50.5]]);
const R_EVACUACION: LonLat[] = [L.pripiat, [29.9, 51.33], [29.65, 51.27], L.polesske];

// vistas
const EUROPA = P(20, 55, 2.3, 940);
const UCRANIA = P(30.25, 51.0, 18, 820);
const PLANTA = P(30.085, 51.395, 170, 760);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} fronteras={0.45} fuentes={["mundo", "europa", "chernobil"]} {...props} />
);

const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);

// trébol radiactivo que late sobre la central
const Marca: React.FC<{ cam: CamaraT; f: number; inicio: number; r?: number }> = ({ cam, f, inicio, r = 30 }) => {
  if (f < inicio) return null;
  const [x, y] = pt(cam, L.central);
  const s = k(f, inicio, 10);
  const onda = ((f - inicio) % 36) / 36;
  return (
    <g style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.6))" }}>
      <circle cx={x} cy={y} r={r + onda * 70} fill="none" stroke="#ffd400" strokeWidth={5} opacity={1 - onda} />
      <Trebol x={x} y={y} r={r * s} giro={f * 0.6} />
    </g>
  );
};

// nube: polígono borroso que se revela desde la central
const Nube: React.FC<{ trazo: ReturnType<typeof geoPath>; cam: CamaraT; poligono: LonLat[]; t: number; o?: number }> = ({ trazo, cam, poligono, t, o = 1 }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (t <= 0) return null;
  const [x, y] = pt(cam, L.central);
  const d = trazo({ type: "Polygon", coordinates: [poligono] }) ?? "";
  return (
    <g opacity={o}>
      <defs>
        <clipPath id={`n${id}`}>
          <circle cx={x} cy={y} r={t * 1800} />
        </clipPath>
      </defs>
      <g clipPath={`url(#n${id})`}>
        <path d={d} fill={`rgba(${AMARILLO_NUBE},0.42)`} style={{ filter: "blur(9px)" }} />
        <path d={d} fill="none" stroke={`rgba(${AMARILLO_NUBE},0.95)`} strokeWidth={4} strokeDasharray="12 10" />
      </g>
    </g>
  );
};

// línea discontinua entre dos puntos con su distancia
const Distancia: React.FC<{ cam: CamaraT; a: LonLat; b: LonLat; texto: string; t: number; dx?: number; dy?: number }> = ({ cam, a, b, texto, t, dx = 0, dy = 0 }) => {
  if (t <= 0) return null;
  const [x0, y0] = pt(cam, a);
  const [x1, y1] = pt(cam, b);
  const xe = x0 + (x1 - x0) * t;
  const ye = y0 + (y1 - y0) * t;
  const ancho = texto.length * 24 + 40;
  return (
    <g>
      <line x1={x0} y1={y0} x2={xe} y2={ye} stroke="rgba(0,0,0,0.5)" strokeWidth={13} strokeLinecap="round" />
      <line x1={x0} y1={y0} x2={xe} y2={ye} stroke="#ffd400" strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />
      {t >= 1 && (
        <g transform={`translate(${(x0 + x1) / 2 + dx} ${(y0 + y1) / 2 + dy})`}>
          <rect x={-ancho / 2} y={-32} width={ancho} height={58} rx={16} fill="#ffd400" stroke="#000" strokeWidth={3} />
          <text x={0} y={11} textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight={900} fontSize={38} fill="#111">
            {texto}
          </text>
        </g>
      )}
    </g>
  );
};

// la zona de exclusión: círculo de 30 km alrededor de la central
const ZonaExclusion: React.FC<{ cam: CamaraT; t: number }> = ({ cam, t }) => {
  if (t <= 0) return null;
  const [x, y] = pt(cam, L.central);
  const [x2] = pt(cam, [L.central[0] + 30 / (111.32 * Math.cos((L.central[1] * Math.PI) / 180)), L.central[1]]);
  const r = Math.abs(x2 - x) * t;
  return (
    <g>
      <defs>
        <pattern id="rayas-zona" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={18} height={18} fill="rgba(200,30,30,0.22)" />
          <rect width={6} height={18} fill="rgba(200,30,30,0.45)" />
        </pattern>
      </defs>
      <circle cx={x} cy={y} r={r} fill="url(#rayas-zona)" />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#ff4d4d" strokeWidth={6} strokeDasharray="18 10" />
    </g>
  );
};

const Oscuro: React.FC<{ o: number }> = ({ o }) => <AbsoluteFill style={{ background: "rgba(4,10,30,1)", opacity: o }} />;

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(26, 53, 4.5, 900), EUROPA);
    const ex = e.en("exploto");
    const nu = e.en("nube");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Nube trazo={trazo} cam={cam} poligono={NUBE_NORTE} t={k(f, nu - 6, 50)} />
              <Nube trazo={trazo} cam={cam} poligono={NUBE_OESTE} t={k(f, nu + 4, 50)} />
              <Marca cam={cam} f={f} inicio={ex - 4} />
            </>
          )}
        </Mapa>
        {f >= ex - 2 && f < ex + 8 && <AbsoluteFill style={{ background: "#fff3c4", opacity: interpolate(f, [ex - 2, ex + 8], [0.55, 0], clamp) }} />}
        <Vineta />
        <Linea f={f} inicio={2} texto="En una sola noche..." y={230} tam={60} />
        <Titular f={f} inicio={ex} texto="CHERNÓBIL" y={1300} tam={140} />
        <Caja f={f} inicio={nu} texto="La nube llegó a media Europa" y={1500} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Anio f={f} inicio={ex + 6} texto="1986" y={1640} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  central: ({ f }) => {
    const e = esc.central;
    const so = e.en("Sovietica,");
    const ki = e.en("Kiev.");
    const MEDIA = P(31, 52, 4.5, 860);
    const cam = f < so + 18 ? camino(f, 0, so + 10, EUROPA, MEDIA) : camino(f, so + 18, so + 60, MEDIA, UCRANIA);
    const rojo = interpolate(f, [so + 22, so + 40], [1, 0], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              {rojo > 0 && (
                <g opacity={rojo}>
                  <Paises trazo={trazo} nombres={URSS} color="198,40,40" f={f} inicio={so - 4} />
                </g>
              )}
              <Distancia cam={cam} a={L.central} b={L.kiev} texto="≈100 km" t={k(f, e.en("100") - 4, 16)} dx={-130} />
              <Ciudad cam={cam} ll={L.kiev} nombre="Kiev" f={f} inicio={ki - 4} lado="der" tam={36} />
              <Marca cam={cam} f={f} inicio={0} r={26} />
              <Ciudad cam={cam} ll={L.central} nombre="Central de Chernóbil" f={f} inicio={e.en("Chernobil,") - 2} lado="der" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={so} texto="Unión Soviética" y={1560} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  prueba: ({ f }) => {
    const e = esc.prueba;
    const cam = camino(f, 0, 70, UCRANIA, PLANTA);
    const pr = e.en("prueba");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Marca cam={cam} f={f} inicio={0} r={26} />
              <Rotulo cam={cam} ll={[L.central[0] + 0.012, L.central[1] - 0.03]} texto="Reactor 4" f={f} inicio={pr - 6} tam={50} />
            </>
          )}
        </Mapa>
        <Oscuro o={interpolate(f, [0, 60], [0, 0.35], clamp)} />
        <Vineta />
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} viewBox="0 0 1080 1920">
          <Reloj x={540} y={1250} f={f} inicio={e.en("1") - 4} h={1} m={23} r={100} texto="1:23" />
        </svg>
        <Anio f={f} inicio={e.en("26") - 2} texto="26 ABRIL 1986" y={1080} />
        <Caja f={f} inicio={pr} texto="Una prueba de seguridad" y={1560} fondo="#1d4f91" tam={48} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  explosion: ({ f }) => {
    const e = esc.explosion;
    const ex = e.en("exploto");
    const temblor = f >= ex - 2 && f < ex + 20 ? Math.sin(f * 2.4) * interpolate(f, [ex - 2, ex + 20], [10, 0], clamp) : 0;
    const cam = { ...PLANTA, lon: PLANTA.lon + temblor * 0.00004 };
    const exp = k(f, ex - 4, 40);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => {
            const [x, y] = pt(cam, L.central);
            return (
              <>
                {f >= ex - 4 &&
                  [0, 10, 20].map((d) => {
                    const u = interpolate(f, [ex - 4 + d, ex + 30 + d], [0, 1], clamp);
                    return u > 0 && u < 1 ? <circle key={d} cx={x} cy={y} r={30 + u * 520} fill="none" stroke="#ffb347" strokeWidth={10 * (1 - u)} opacity={1 - u} /> : null;
                  })}
                <Marca cam={cam} f={f} inicio={0} r={26} />
              </>
            );
          }}
        </Mapa>
        <Oscuro o={0.35} />
        {f >= ex - 2 && f < ex + 8 && <AbsoluteFill style={{ background: "#fff3c4", opacity: interpolate(f, [ex - 2, ex + 8], [0.6, 0], clamp) }} />}
        <Vineta />
        <Panel f={f} inicio={0} y={1000} alto={600}>
          <Noche alto={600} horizonte={600} f={f} />
          <Central x={480} y={560} f={f} escala={0.95} explota={exp} arde={k(f, ex + 10, 40)} />
        </Panel>
        <Sello f={f} inicio={e.en("tapa") + 2} texto="Voló la tapa" x={540} y={920} tam={64} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  fuego: ({ f }) => {
    const e = esc.fuego;
    const cam = camino(f, 0, e.dur, PLANTA, P(30.0, 51.5, 60, 900));
    const ra = e.en("radiactivo");
    const [x, y] = pt(cam, L.central);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              {/* columna de humo vista desde arriba: se alarga hacia el noroeste con el viento */}
              {Array.from({ length: 12 }, (_, i) => {
                const u = i / 11;
                const largo = k(f, 0, 90);
                return (
                  <circle
                    key={i}
                    cx={x - u * 520 * largo + Math.sin(f / 8 + i) * 6}
                    cy={y - u * 640 * largo}
                    r={36 + u * 70}
                    fill={`rgba(${70 + u * 40},${66 + u * 38},${62 + u * 36},${0.75 - u * 0.35})`}
                    style={{ filter: "blur(6px)" }}
                  />
                );
              })}
              <circle cx={x} cy={y} r={44 + Math.sin(f / 2) * 6} fill="#ff6a00" opacity={0.85} style={{ filter: "blur(8px)" }} />
              <Marca cam={cam} f={f} inicio={ra - 4} r={24} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("10") - 2} texto="10 días ardiendo" y={1480} fondo={ROJO_CAJA} tam={56} giro={-3} />
        <Linea f={f} inicio={ra} texto="Material radiactivo al cielo" y={1580} tam={42} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  pripiat: ({ f }) => {
    const e = esc.pripiat;
    const cam = camino(f, 0, 50, P(30.0, 51.5, 60, 900), P(30.08, 51.4, 190, 820));
    const pr = e.en("Pripiat,");
    const ha = e.en("49.000");
    const n = Math.round(interpolate(f, [ha - 6, ha + 14], [0, 49000], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Distancia cam={cam} a={L.pripiat} b={L.central} texto="3 km" t={k(f, e.en("3") - 4, 14)} dx={-110} dy={50} />
              <Marca cam={cam} f={f} inicio={0} r={24} />
              <Ciudad cam={cam} ll={L.pripiat} nombre="Pripiat" f={f} inicio={pr - 4} lado="izq" tam={38} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={ha - 6} texto={miles(n)} y={1300} tam={120} />
        <Linea f={f} inicio={ha + 4} texto="habitantes" y={1440} tam={52} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  evacuacion: ({ f }) => {
    const e = esc.evacuacion;
    const cam = camino(f, 0, 50, P(30.08, 51.4, 190, 820), P(29.75, 51.33, 70, 820));
    const ev = e.en("evacuaron");
    const nu = e.en("nunca");
    const t = k(f, ev, 80);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => {
            const pts = R_EVACUACION.map((ll) => pt(cam, ll));
            return (
              <>
                {/* la columna de autobuses (unos 1.100) sale de Pripiat */}
                {Array.from({ length: 14 }, (_, i) => {
                  const u = t - i * 0.035;
                  if (u <= 0) return null;
                  const total = pts.length - 1;
                  const s = Math.min(0.999, u) * total;
                  const j = Math.floor(s);
                  const a = pts[j];
                  const b = pts[j + 1];
                  const r = s - j;
                  return <rect key={i} x={a[0] + (b[0] - a[0]) * r - 15} y={a[1] + (b[1] - a[1]) * r - 9} width={30} height={18} rx={4} fill="#f2c230" stroke="#000" strokeWidth={2} />;
                })}
                <Marca cam={cam} f={f} inicio={0} r={22} />
                <Ciudad cam={cam} ll={L.pripiat} nombre="Pripiat" f={f} inicio={0} lado="der" tam={34} hundida={nu} />
              </>
            );
          }}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("36") - 2} texto="36 horas después" y={1420} fondo="#1d4f91" tam={52} giro={-2} />
        <Linea f={f} inicio={e.en("3") - 2} texto="«Volveréis en 3 días»" y={1520} tam={46} />
        <Sello f={f} inicio={nu} texto="Nunca volvieron" x={540} y={1680} tam={62} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  nube: ({ f }) => {
    const e = esc.nube;
    const cam = camino(f, 0, 50, P(29.75, 51.33, 70, 820), EUROPA);
    const bi = e.en("Bielorrusia,");
    const es = e.en("Escandinavia");
    const eu = e.en("Europa.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Belarus"]} color={AMARILLO_NUBE} f={f} inicio={bi} />
              <Paises trazo={trazo} nombres={["Sweden", "Finland", "Norway"]} color={AMARILLO_NUBE} f={f} inicio={es} />
              <Nube trazo={trazo} cam={cam} poligono={NUBE_NORTE} t={k(f, bi - 12, 60)} />
              <Nube trazo={trazo} cam={cam} poligono={NUBE_OESTE} t={k(f, eu - 12, 50)} />
              <Nube trazo={trazo} cam={cam} poligono={NUBE_SUR} t={k(f, eu - 4, 50)} />
              <Marca cam={cam} f={f} inicio={0} r={24} />
              <Rotulo cam={cam} ll={[27.5, 53.6]} texto="Bielorrusia" f={f} inicio={bi} tam={44} />
              <Rotulo cam={cam} ll={[17, 65]} texto="Escandinavia" f={f} inicio={es} tam={44} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("viento") - 2} texto="El viento sopló al noroeste" y={1600} fondo="#1d4f91" tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  suecia: ({ f }) => {
    const e = esc.suecia;
    const cam = camino(f, 0, 40, EUROPA, P(26, 57, 3.6, 900));
    const mo = e.en("Moscu:");
    const su = e.en("Suecia,");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Nube trazo={trazo} cam={cam} poligono={NUBE_NORTE} t={1} o={0.8} />
              <Distancia cam={cam} a={L.central} b={L.forsmark} texto="+1.000 km" t={k(f, e.en("1.000") - 6, 14)} dx={-40} dy={-40} />
              <Marca cam={cam} f={f} inicio={0} r={22} />
              <Ciudad cam={cam} ll={L.moscu} nombre="Moscú" f={f} inicio={mo - 4} lado="izq" tam={32} nota="silencio" />
              <Ciudad cam={cam} ll={L.forsmark} nombre="Forsmark" f={f} inicio={su - 4} lado="der" tam={34} nota="¡alarma!" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={su + 4} texto="28 abril: radiación en Suecia" y={1560} fondo={ROJO_CAJA} tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  liquidadores: ({ f }) => {
    const e = esc.liquidadores;
    const cam = camino(f, 0, 50, P(26, 57, 3.6, 900), P(30.1, 51.36, 60, 820));
    const li = e.en("liquidadores");
    const n = Math.round(interpolate(f, [e.en("600.000") - 6, li + 10], [0, 600000], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Marca cam={cam} f={f} inicio={0} r={26} />}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("600.000") - 6} texto={miles(n)} y={1180} tam={130} />
        <Linea f={f} inicio={li} texto="liquidadores" y={1330} tam={58} />
        <Caja f={f} inicio={e.en("proteccion.") - 4} texto="Muchos casi sin protección" y={1520} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  sarcofago: ({ f }) => {
    const e = esc.sarcofago;
    const cam = P(30.1, 51.36, 60, 820);
    const sa = e.en("sarcofago");
    const ar = e.en("arco");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Marca cam={cam} f={f} inicio={0} r={26} />}
        </Mapa>
        <Vineta />
        <Panel f={f} inicio={0} y={920} alto={640}>
          <rect width={960} height={640} fill="#9ec4e2" />
          <rect y={590} width={960} height={50} fill="#6b7a4a" />
          <Central x={420} y={590} f={f} escala={0.85} noche={false} explota={1} arde={0} />
          <Sarcofago x={420} y={590} t={k(f, sa - 4, 20)} escala={0.85} />
          <Arco x={420 + 160 * 0.85} y={590} t={k(f, ar - 16, 40)} escala={0.95} />
        </Panel>
        <Anio f={f} inicio={sa} texto={f >= ar - 16 ? "2016" : "1986"} y={820} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  zona: ({ f }) => {
    const e = esc.zona;
    const cam = camino(f, 0, 40, P(30.1, 51.36, 60, 820), P(30.1, 51.1, 38, 700));
    const ex = e.en("exclusion.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <ZonaExclusion cam={cam} t={k(f, e.en("2.600") - 10, 24)} />
              <Marca cam={cam} f={f} inicio={0} r={22} />
              <Ciudad cam={cam} ll={L.kiev} nombre="Kiev" f={f} inicio={0} lado="der" tam={32} />
              <Ciudad cam={cam} ll={L.pripiat} nombre="Pripiat" f={f} inicio={0} lado="izq" tam={30} hundida={0} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("2.600") - 4} texto="2.600 km²" y={1250} tam={120} color="#ff6b6b" />
        <Caja f={f} inicio={ex - 4} texto="Zona de exclusión" y={1460} fondo={ROJO_CAJA} tam={54} giro={-2} />
        <Linea f={f} inicio={ex + 6} texto="Casi sin gente desde 1986" y={1560} tam={40} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, P(30.15, 51.15, 16, 760), P(22, 54, 2.6, 760));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Nube trazo={trazo} cam={cam} poligono={NUBE_NORTE} t={1} o={0.7} />
              <Nube trazo={trazo} cam={cam} poligono={NUBE_OESTE} t={1} o={0.7} />
              <Marca cam={cam} f={f} inicio={0} r={22} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Qué desastre" y={1200} tam={68} />
        <Titular f={f} inicio={8} texto={"QUIERES VER\nEN EL MAPA?"} y={1290} tam={96} />
        <Caja f={f} inicio={e.en("Comenta.")} texto="Comenta" y={1620} fondo={ROJO_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
