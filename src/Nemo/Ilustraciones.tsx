import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { geoCircle } from "d3-geo";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Rotulo, Sello, SERIF, Titular } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, enRuta, k, Vineta } from "../MarcoPolo/Piezas";
import { Estacion, Fuego, Pulso, Trazado } from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// Punto Nemo con el mapa realista (satélite, brillo 1.2, mar 0.35). Todo con el globo: el Pacífico Sur entero se ve
// mejor así que en Mercator (y sin cortes en ±180°). Objetos solo donde el guion los nombra (Mir, la Estación Espacial).
const BRILLO = 1.2;
const MAR = 0.35;
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";

const NEMO: LonLat = [-123.393, -48.877];
const DUCIE: LonLat = [-124.786, -24.68];
const MOTU_NUI: LonLat = [-109.454, -27.202];
const MAHER: LonLat = [-126.367, -72.967];
const MIR: LonLat = [-150, -44];
const RADIO_KM = 2688;
const GRADOS = (RADIO_KM / 6371) * (180 / Math.PI);

const G = (lon: number, lat: number, zoom: number, y = 880): CamaraT => ({ lon, lat, zoom, y });
const LEJOS = G(-121, -48, 2.25, 860);
const ZONA = G(-128, -45, 1.55, 860);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} mar={MAR} fronteras={0.4} fuentes={["mundo", "sudamerica"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const circulo = (centro: LonLat, grados: number) => geoCircle().center(centro).radius(grados).precision(2)();

// traza terrestre de la Estación Espacial (inclinación 51,6°) que pasa justo sobre el Punto Nemo
const TRAZA_ISS: LonLat[] = (() => {
  const inc = (51.6 * Math.PI) / 180;
  const u0 = Math.asin(Math.sin((NEMO[1] * Math.PI) / 180) / Math.sin(inc));
  const lon0 = NEMO[0] - (Math.atan2(Math.cos(inc) * Math.sin(u0), Math.cos(u0)) * 180) / Math.PI;
  return Array.from({ length: 121 }, (_, i) => {
    const u = u0 + ((i - 60) * Math.PI) / 120; // media órbita, con el Punto Nemo en medio
    const lat = (Math.asin(Math.sin(inc) * Math.sin(u)) * 180) / Math.PI;
    const lon = lon0 + (Math.atan2(Math.cos(inc) * Math.sin(u), Math.cos(u)) * 180) / Math.PI;
    return [((lon + 540) % 360) - 180, lat] as LonLat;
  });
})();

// ~260 puntos de naves hundidas, repartidos alrededor del Punto Nemo (pseudoaleatorio y fijo)
const azar = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const HUNDIDAS: LonLat[] = Array.from({ length: 260 }, (_, i) => {
  const r = Math.sqrt(azar(i)) * 11;
  const a = azar(i + 999) * Math.PI * 2;
  return [NEMO[0] + (r * Math.cos(a)) / Math.cos((NEMO[1] * Math.PI) / 180) * 0.75, NEMO[1] + r * Math.sin(a) * 0.75];
});

// bola de fuego que cae de (x0,y0) a (x1,y1) entre «desde» y «hasta»
const Caida: React.FC<{ f: number; desde: number; hasta: number; x0: number; y0: number; x1: number; y1: number; s?: number }> = ({ f, desde, hasta, x0, y0, x1, y1, s = 0.8 }) => {
  if (f < desde || f > hasta + 10) return null;
  const t = interpolate(f, [desde, hasta], [0, 1], clamp);
  const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  const fin = interpolate(f, [hasta, hasta + 10], [1, 0], clamp);
  return (
    <g opacity={fin}>
      <Fuego x={x0 + (x1 - x0) * t} y={y0 + (y1 - y0) * t} ang={ang} s={s * (1 - t * 0.4)} f={f} />
      {t >= 1 && <circle cx={x1} cy={y1} r={20 + (f - hasta) * 6} fill="none" stroke="#fff" strokeWidth={5} opacity={fin} />}
    </g>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, G(-40, -15, 1.0, 900), G(-118, -44, 1.3, 880));
    const al = e.en("alejado");
    const ce = e.en("cementerio");
    const [nx, ny] = pt(cam, NEMO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <Svg>
          {f >= al - 4 && <Pulso x={nx} y={ny} f={f} />}
          <Caida f={f} desde={ce - 6} hasta={ce + 22} x0={1000} y0={180} x1={nx} y1={ny} />
        </Svg>
        <Linea f={f} inicio={al - 4} texto="El lugar más aislado del planeta" y={1360} tam={54} />
        <Titular f={f} inicio={ce - 4} texto={"EL CEMENTERIO\nDE NAVES ESPACIALES"} y={1460} tam={92} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  nombre: ({ f }) => {
    const e = esc.nombre;
    const ne = e.en("Nemo,");
    const cam = camino(f, 0, 50, G(-118, -44, 1.3, 880), G(-123.4, -46, 2.6, 860));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Rotulo cam={cam} ll={[-112, -36]} texto="Océano Pacífico" f={f} inicio={e.en("Pacifico") - 4} tam={52} />
              <Ciudad cam={cam} ll={NEMO} nombre="Punto Nemo" nota="48°52′ S · 123°23′ O" f={f} inicio={ne - 4} lado="der" tam={36} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={ne - 2} texto="PUNTO NEMO" y={1300} tam={110} />
        <Caja f={f} inicio={e.en("Julio") - 4} texto="Como el capitán de Julio Verne" y={1440} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  lejos: ({ f }) => {
    const e = esc.lejos;
    const cam = camino(f, 0, 30, G(-123.4, -46, 2.6, 860), LEJOS);
    const km = e.en("2.688");
    const du = e.en("Ducie,");
    const pa = e.en("Pascua");
    const an = e.en("Antartida.");
    const destinos: [LonLat, number, string, "izq" | "der"][] = [
      [DUCIE, du, "Isla Ducie", "der"],
      [MOTU_NUI, pa, "Isla de Pascua", "der"],
      [MAHER, an, "Antártida", "der"],
    ];
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <path d={trazo(circulo(NEMO, GRADOS)) ?? ""} fill="rgba(255,82,82,0.10)" stroke="none" opacity={k(f, km - 4, 20)} />
              <Trazado d={trazo(circulo(NEMO, GRADOS)) ?? ""} t={k(f, km - 6, 40)} color="#ff8a80" ancho={4} />
              {destinos.map(([ll, ini], i) => (
                <Trazado key={i} d={trazo({ type: "LineString", coordinates: [NEMO, ll] }) ?? ""} t={k(f, ini - 6, 18)} color="#fff" ancho={5} />
              ))}
              {destinos.map(([ll, ini, nom, lado], i) => (
                <Ciudad key={i} cam={cam} ll={ll} nombre={nom} f={f} inicio={ini} lado={lado} tam={32} />
              ))}
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          <Pulso x={pt(cam, NEMO)[0]} y={pt(cam, NEMO)[1]} f={f} />
        </Svg>
        <Titular f={f} inicio={km - 4} texto="2.688 km" y={1380} tam={120} />
        <Linea f={f} inicio={km + 6} texto="hasta la tierra más cercana" y={1540} tam={52} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  agencias: ({ f }) => {
    const e = esc.agencias;
    const cam = camino(f, 0, 30, LEJOS, ZONA);
    const ag = e.en("agencias");
    const es = e.en("estrellar");
    const [nx, ny] = pt(cam, NEMO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <path d={trazo(circulo(NEMO, 13)) ?? ""} fill="rgba(229,57,53,0.22)" stroke="#ff5252" strokeWidth={5} strokeDasharray="20 14" opacity={k(f, ag - 6, 14)} />
              <Rotulo cam={cam} ll={[NEMO[0], NEMO[1] + 15]} texto="Cementerio de naves" f={f} inicio={ag} tam={50} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          <Pulso x={nx} y={ny} f={f} />
          <Caida f={f} desde={es - 8} hasta={es + 18} x0={120} y0={260} x1={nx - 60} y1={ny + 30} />
          <Caida f={f} desde={es + 6} hasta={es + 30} x0={980} y0={300} x1={nx + 70} y1={ny - 40} s={0.6} />
        </Svg>
        <Caja f={f} inicio={e.en("nadie") - 4} texto="Aquí no vive nadie" y={1360} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Caja f={f} inicio={es - 2} texto="Zona de impacto de naves" y={1490} fondo={ROJO_CAJA} tam={46} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  naves: ({ f }) => {
    const e = esc.naves;
    const cam = ZONA;
    const an = e.en("1971");
    const ci = e.en("260");
    const n = Math.round(interpolate(f, [an, ci + 30], [0, 260], clamp));
    const [nx, ny] = pt(cam, NEMO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <path d={trazo(circulo(NEMO, 13)) ?? ""} fill="rgba(229,57,53,0.18)" stroke="#ff5252" strokeWidth={5} strokeDasharray="20 14" />
              {HUNDIDAS.slice(0, n).map((ll, i) => {
                const p = aPantallaT(cam, ll);
                return p ? <circle key={i} cx={p[0]} cy={p[1]} r={6} fill="#ffcc40" stroke="#5a2a00" strokeWidth={2} /> : null;
              })}
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          {[0, 1, 2, 3, 4].map((i) => (
            <Caida key={i} f={f} desde={an + i * 22} hasta={an + i * 22 + 20} x0={i % 2 ? 1040 : 40} y0={200 + i * 40} x1={nx + (azar(i) - 0.5) * 260} y1={ny + (azar(i + 7) - 0.5) * 200} s={0.55} />
          ))}
        </Svg>
        <Anio f={f} inicio={an - 4} texto="Desde 1971" y={1250} />
        <Titular f={f} inicio={ci - 6} texto={`+${n} naves`} y={1390} tam={110} />
        <Linea f={f} inicio={e.en("cohetes") - 4} texto="cohetes, satélites y estaciones" y={1510} tam={50} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  mir: ({ f }) => {
    const e = esc.mir;
    const cam = camino(f, 0, 40, ZONA, G(-140, -42, 1.6, 880));
    const mi = e.en("Mir:");
    const fu = e.en("fuego.");
    const [mx, my] = pt(cam, MIR);
    // la Mir baja desde arriba a la izquierda, se pone al rojo y se rompe en trozos de fuego
    const t = interpolate(f, [mi - 6, fu - 4], [0, 1], clamp);
    const x = 170 + (mx - 170) * t;
    const y = 300 + (my - 300) * t;
    const rompe = k(f, fu - 4, 30);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Rotulo cam={cam} ll={[-150, -34]} texto="Océano Pacífico Sur" f={f} inicio={4} tam={46} />}
        </Mapa>
        <Vineta />
        <Svg>
          {f >= mi - 6 && rompe < 1 && (
            <g opacity={1 - rompe}>
              {t > 0.35 && <Fuego x={x} y={y} ang={(Math.atan2(my - 300, mx - 170) * 180) / Math.PI} s={1.3} f={f} largo={320} />}
              <Estacion x={x} y={y} s={0.75 * (1 - t * 0.35)} tipo="mir" giro={f * 0.8} quemada={interpolate(t, [0.3, 1], [0, 1], clamp)} />
            </g>
          )}
          {rompe > 0 &&
            [0, 1, 2, 3, 4, 5].map((i) => {
              const a = -20 + i * 14;
              const d = rompe * (140 + i * 30);
              return (
                <g key={i} opacity={1 - k(f, fu + 40, 20)}>
                  <Fuego x={mx + Math.cos((a * Math.PI) / 180) * d - 40} y={my + Math.sin((a * Math.PI) / 180) * d - 60 + rompe * 40} ang={a + 30} s={0.45} f={f + i * 3} largo={180} />
                </g>
              );
            })}
        </Svg>
        <Anio f={f} inicio={e.en("2001") - 4} texto="23 marzo 2001" y={1250} />
        <Caja f={f} inicio={mi - 2} texto="Estación espacial Mir" y={1370} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Titular f={f} inicio={e.en("130") - 4} texto="130 toneladas" y={1500} tam={96} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  profundo: ({ f }) => {
    const e = esc.profundo;
    const cam = G(-123.4, -48.9, 3.2, 700);
    const cu = e.en("4");
    const baja = k(f, cu - 10, 40);
    // corte del océano: superficie (y=820) y fondo a 4 km (y=1560)
    const Y0 = 820;
    const Y1 = 1560;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <Svg>
          <defs>
            <linearGradient id="profundo" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1c6fa8" stopOpacity={0.88} />
              <stop offset="1" stopColor="#020c1f" stopOpacity={0.97} />
            </linearGradient>
          </defs>
          <g opacity={k(f, 0, 14)}>
            <rect x={60} y={Y0} width={960} height={Y1 - Y0 + 60} rx={30} fill="url(#profundo)" stroke="#9fd4ff" strokeWidth={4} />
            <path d={`M 60 ${Y0 + 4} q 40 -14 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0`} fill="none" stroke="#e3f4ff" strokeWidth={5} />
            {/* fondo con restos de naves */}
            <path d={`M 60 ${Y1} q 120 -30 240 -6 t 240 10 t 240 -12 t 240 8 L 1020 ${Y1 + 60} L 60 ${Y1 + 60} Z`} fill="#2b2118" />
            {[
              [420, -18, 0],
              [600, -10, 1],
              [780, -22, 2],
              [890, -8, 3],
            ].map(([px, dy, i]) => (
              <g key={i} transform={`translate(${px} ${Y1 + dy}) rotate(${i * 25 - 30})`} opacity={k(f, e.en("restos.") - 10 + i * 4, 10)}>
                <rect x={-34} y={-12} width={68} height={24} rx={10} fill="#8d8f93" stroke="#3a3a3a" strokeWidth={3} />
                <rect x={-70} y={-8} width={30} height={16} fill="#24407a" stroke="#3a3a3a" strokeWidth={2} />
              </g>
            ))}
            {[0, 1, 2, 3, 4].map((km) => {
              const yy = Y0 + ((Y1 - Y0) * km) / 4;
              return (
                <g key={km} opacity={k(f, cu - 10 + km * 6, 10)}>
                  <line x1={110} y1={yy} x2={150} y2={yy} stroke="#fff" strokeWidth={4} />
                  <text x={165} y={yy + 14} fontFamily={SERIF} fontWeight={900} fontSize={40} fill="#fff">
                    {km === 0 ? "0" : `${km} km`}
                  </text>
                </g>
              );
            })}
            {/* buzo que no llega: baja hasta ~150 m */}
            <g transform={`translate(${720} ${Y0 + 40 + baja * 60})`}>
              <circle r={16} fill="#ffd54f" stroke="#333" strokeWidth={3} />
              <rect x={-12} y={14} width={24} height={40} rx={8} fill="#263238" />
              <text x={30} y={10} fontFamily="system-ui" fontWeight={900} fontSize={30} fill="#fff">
                ¿?
              </text>
            </g>
          </g>
        </Svg>
        <Titular f={f} inicio={cu - 4} texto="≈ 4 km de fondo" y={1720} tam={84} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  iss: ({ f }) => {
    const e = esc.iss;
    const cam = camino(f, 0, 40, G(-123.4, -48.9, 3.2, 700), G(-112, -38, 1.05, 880));
    const as = e.en("astronautas");
    const ci = e.en("400");
    const t = interpolate(f, [as - 30, e.dur], [0.3, 0.62], clamp);
    const p = enRuta(cam, TRAZA_ISS, t);
    const [nx, ny] = pt(cam, NEMO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Trazado d={trazo({ type: "LineString", coordinates: TRAZA_ISS }) ?? ""} t={k(f, as - 34, 30)} color="#7fe3ff" ancho={5} brillo />}
        </Mapa>
        <Vineta />
        <Svg>
          <Pulso x={nx} y={ny} f={f} />
          {p && f >= as - 30 && (
            <g>
              {f >= ci - 6 && <line x1={nx} y1={ny} x2={p.x} y2={p.y} stroke="#fff" strokeWidth={4} strokeDasharray="12 10" opacity={k(f, ci - 6, 10)} />}
              <Estacion x={p.x} y={p.y} s={0.42 * k(f, as - 30, 12)} tipo="iss" giro={p.ang} />
            </g>
          )}
          {f >= ci - 4 && p && (
            <g transform={`translate(${(nx + p.x) / 2 + 30} ${(ny + p.y) / 2})`} opacity={k(f, ci - 4, 10)}>
              <rect x={0} y={-32} width={190} height={64} rx={16} fill="#0d1b2a" stroke="#7fe3ff" strokeWidth={4} />
              <text x={95} y={13} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={38} fill="#fff">
                400 km
              </text>
            </g>
          )}
        </Svg>
        <Caja f={f} inicio={e.en("aislado") - 4} texto="Tan aislado que..." y={1380} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Caja f={f} inicio={as - 2} texto="Sus vecinos: los astronautas" y={1500} fondo={ROJO_CAJA} tam={48} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  caera: ({ f }) => {
    const e = esc.caera;
    const cam = camino(f, 0, 40, G(-112, -38, 1.05, 880), G(-123.4, -47, 1.9, 860));
    const an = e.en("2031");
    const ca = e.en("caera");
    const [nx, ny] = pt(cam, NEMO);
    const t = interpolate(f, [an - 4, e.dur - 6], [0, 1], clamp);
    const x = 900 + (nx - 900) * t;
    const y = 240 + (ny - 240) * t;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <Svg>
          <Pulso x={nx} y={ny} f={f} />
          {f >= an - 4 && (
            <g>
              {f >= ca - 6 && <Fuego x={x} y={y} ang={(Math.atan2(ny - 240, nx - 900) * 180) / Math.PI} s={1.2 * k(f, ca - 6, 10)} f={f} largo={300} />}
              <Estacion x={x} y={y} s={0.55 * (1 - t * 0.4)} tipo="iss" giro={-20 + f * 0.6} quemada={k(f, ca - 6, 30)} />
            </g>
          )}
        </Svg>
        <Anio f={f} inicio={an - 4} texto="Hacia 2031" y={1300} />
        <Sello f={f} inicio={ca} texto="Fin de la ISS" x={540} y={1470} tam={64} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  grande: ({ f }) => {
    const e = esc.grande;
    const cam = G(-123.4, -47, 1.9, 860);
    const ci = e.en("400");
    const gr = e.en("grande");
    const barras: [string, number, "mir" | "iss", number][] = [
      ["Mir", 130, "mir", 0],
      ["ISS", 420, "iss", 1],
    ];
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <AbsoluteFill style={{ background: "rgba(2,8,20,0.45)" }} />
        <Svg>
          {barras.map(([nom, t, tipo, i]) => {
            const ini = i ? ci - 6 : 4;
            const h = (t / 420) * 520 * k(f, ini, 24);
            const x = i ? 700 : 380;
            return (
              <g key={nom} opacity={k(f, ini, 8)}>
                <rect x={x - 90} y={1150 - h} width={180} height={h} rx={12} fill={i ? "#ff7043" : "#90a4ae"} stroke="#fff" strokeWidth={4} />
                <text x={x} y={1150 - h - 120} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={56} fill="#fff" stroke="rgba(0,0,0,0.6)" strokeWidth={6} paintOrder="stroke">
                  {`${Math.round(t * k(f, ini, 24))} t`}
                </text>
                <Estacion x={x} y={1150 - h - 60} s={i ? 0.45 : 0.4} tipo={tipo} />
                <text x={x} y={1210} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={46} fill="#fff">
                  {nom}
                </text>
              </g>
            );
          })}
        </Svg>
        <Caja f={f} inicio={gr - 4} texto="La nave más grande del cementerio" y={1380} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, G(-123.4, -47, 1.9, 860), G(-100, -30, 1.05, 900));
    const [nx, ny] = pt(cam, NEMO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <Svg>
          <Pulso x={nx} y={ny} f={f} />
        </Svg>
        <Titular f={f} inicio={2} texto="PUNTO NEMO" y={1330} tam={110} />
        <Caja f={f} inicio={e.en("Comenta.") - 6} texto="¿Bucearías allí? Comenta" y={1480} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
