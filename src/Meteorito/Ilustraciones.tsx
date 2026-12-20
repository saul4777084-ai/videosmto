import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { geoCircle } from "d3-geo";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, enRuta, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Fuego, Hongo, Pulso, Roca, Sol, Trazado, Ventana } from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// El meteorito de Cheliábinsk con el mapa realista (satélite, brillo 1.2, mar 0.35): globo para Rusia y el espacio,
// plano con satélite Sentinel-2 de la región de Cheliábinsk para la trayectoria, la onda y el lago Chebarkul.
const BRILLO = 1.2;
const MAR = 0.35;
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";

const CHELIABINSK: LonLat = [61.4, 55.16];
const ESTALLIDO: LonLat = [61.1, 54.84];
const CHEBARKUL: LonLat = [60.35, 54.965];
// trayectoria (Popova et al. 2013): llega del este-sureste, estalla al sur de la ciudad, los trozos siguen hacia el oeste
const ENTRADA: LonLat[] = [
  [65.2, 54.35],
  [63.2, 54.58],
  ESTALLIDO,
];

const G = (lon: number, lat: number, zoom: number, y = 900): CamaraT => ({ lon, lat, zoom, y });
const REGION = P(61.0, 54.95, 19, 860);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} mar={MAR} fronteras={0.45} fuentes={["mundo", "europa", "asia", "cheliabinsk"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);
const circulo = (centro: LonLat, grados: number) => geoCircle().center(centro).radius(grados).precision(1)();

// destello blanco que llena la pantalla
const Destello: React.FC<{ f: number; en: number; dur?: number }> = ({ f, en, dur = 40 }) => {
  const o = interpolate(f, [en - 3, en, en + dur], [0, 0.92, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(255,255,240,${o}) 0%, rgba(255,240,200,${o * 0.8}) 45%, rgba(255,220,160,${o * 0.5}) 100%)` }} /> : null;
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = G(interpolate(f, [0, e.dur], [75, 62], clamp), 52, 1.45, 900);
    const ex = e.en("exploto");
    const [cx, cy] = pt(cam, CHELIABINSK);
    const t = interpolate(f, [ex - 30, ex], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Rotulo cam={cam} ll={[80, 62]} texto="Rusia" f={f} inicio={e.en("Rusia...") - 6} tam={56} />}</Mapa>
        <Vineta />
        <Svg>
          {f < ex + 2 && f >= ex - 30 && <Fuego x={1060 + (cx - 1060) * t} y={360 + (cy - 360) * t} ang={(Math.atan2(cy - 360, cx - 1060) * 180) / Math.PI} s={1.1} f={f} largo={340} />}
          {f >= ex && <Pulso x={cx} y={cy} f={f} color="#ffb02e" r={110} />}
        </Svg>
        <Destello f={f} en={ex} dur={30} />
        <Anio f={f} inicio={2} texto="15 febrero 2013" y={1330} />
        <Titular f={f} inicio={ex - 2} texto={"UNA ROCA\nDEL ESPACIO"} y={1440} tam={100} />
        <Sello f={f} inicio={e.en("venir.") - 6} texto="Nadie la vio venir" x={540} y={1720} tam={54} giro={-5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  datos: ({ f }) => {
    const e = esc.datos;
    const cam = G(61, 54, 2.4, 900);
    const ve = e.en("69.000");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <AbsoluteFill style={{ background: "rgba(2,8,20,0.35)" }} />
        <Svg>
          {f >= ve - 6 && <Fuego x={600} y={640} ang={160} s={2.2 * k(f, ve - 6, 10)} f={f} largo={300} />}
          <Roca x={600} y={640} s={2.1 * k(f, 0, 14)} giro={f * 0.7} />
        </Svg>
        <Caja f={f} inicio={e.en("20") - 4} texto="≈ 20 metros" y={1060} fondo={AZUL_CAJA} tam={56} giro={-2} />
        <Caja f={f} inicio={e.en("12.000") - 4} texto="12.000 toneladas" y={1190} fondo={AZUL_CAJA} tam={56} giro={2} />
        <Titular f={f} inicio={ve - 4} texto="69.000 km/h" y={1370} tam={120} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  trayectoria: ({ f }) => {
    const e = esc.trayectoria;
    const ur = e.en("Urales");
    const cam = camino(f, 0, ur + 10, P(61, 55, 3.4, 860), REGION);
    const tr = e.en("30");
    const t = interpolate(f, [ur - 6, tr], [0, 1], clamp);
    const p = enRuta(cam, ENTRADA, t);
    const [sx, sy] = pt(cam, ESTALLIDO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ENTRADA }) ?? ""} t={t} color="#ffcc80" ancho={8} brillo />
              <Rotulo cam={cam} ll={[59.6, 55.9]} texto="Montes Urales" f={f} inicio={ur - 4} tam={46} />
              <Ciudad cam={cam} ll={CHELIABINSK} nombre="Cheliábinsk" f={f} inicio={e.en("Cheliabinsk.") - 6} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          {p && t < 1 && <Fuego x={p.x} y={p.y} ang={p.ang} s={1} f={f} largo={300} />}
          {t >= 1 && <Pulso x={sx} y={sy} f={f} color="#ffb02e" r={90} />}
          {t >= 1 && (
            <g transform={`translate(${sx - 230} ${sy + 70})`} opacity={k(f, tr, 10)}>
              <rect x={0} y={-34} width={220} height={66} rx={16} fill="#0d1b2a" stroke="#ffb02e" strokeWidth={4} />
              <text x={110} y={13} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={38} fill="#fff">
                a 30 km
              </text>
            </g>
          )}
        </Svg>
        <Destello f={f} en={tr} dur={24} />
        <Caja f={f} inicio={tr + 4} texto="Estalla en el cielo" y={1400} fondo={ROJO_CAJA} tam={54} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  sol: ({ f }) => {
    const e = esc.sol;
    const cam = REGION;
    const so = e.en("Sol.");
    const [sx, sy] = pt(cam, ESTALLIDO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={CHELIABINSK} nombre="Cheliábinsk" f={f} inicio={0} lado="der" tam={34} />}</Mapa>
        <Vineta />
        <Svg>
          <circle cx={sx} cy={sy} r={60 + k(f, 0, 20) * 260} fill="#fff6d0" opacity={0.55 * (1 - k(f, 20, 40))} />
          <Sol x={830} y={1120} f={f} r={60} s={k(f, so - 8, 12) * 0.9} />
        </Svg>
        <Destello f={f} en={4} dur={50} />
        <Titular f={f} inicio={so - 6} texto={"MÁS BRILLANTE\nQUE EL SOL"} y={1380} tam={100} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  hiroshima: ({ f }) => {
    const e = esc.hiroshima;
    const cam = REGION;
    const tr = e.en("30");
    const hi = e.en("Hiroshima.");
    const [sx, sy] = pt(cam, ESTALLIDO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <AbsoluteFill style={{ background: "rgba(2,8,20,0.35)" }} />
        <Svg>
          <Pulso x={sx} y={sy} f={f} color="#ffb02e" r={90} />
          {Array.from({ length: 30 }, (_, i) => (
            <Hongo key={i} x={190 + (i % 6) * 140} y={560 + Math.floor(i / 6) * 120} s={k(f, tr - 8 + i * 1.2, 8) * 1.05} />
          ))}
        </Svg>
        <Titular f={f} inicio={hi - 6} texto="≈ 30 × HIROSHIMA" y={1300} tam={96} />
        <Linea f={f} inicio={hi + 2} texto="unos 500 kilotones" y={1420} tam={54} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  ventana: ({ f }) => {
    const e = esc.ventana;
    const cam = camino(f, 0, e.dur, REGION, P(61.3, 55.0, 30, 700));
    const de = e.en("destello.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={CHELIABINSK} nombre="Cheliábinsk" f={f} inicio={0} lado="der" tam={34} />}</Mapa>
        <Vineta />
        <Svg>
          <Ventana x={540} y={1060} f={f} inicio={e.en("ventana") - 10} destello={interpolate(f, [de - 6, de + 4, de + 30], [0, 1, 0.3], clamp)} />
        </Svg>
        <Caja f={f} inicio={e.en("asomaron") - 2} texto="Se asomaron a mirar" y={1350} fondo={AZUL_CAJA} tam={54} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  onda: ({ f }) => {
    const e = esc.onda;
    const cam = REGION;
    const on = e.en("onda");
    const anillos = [0, 14, 28];
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              {anillos.map((d, i) => {
                const r = interpolate(f, [on - 10 + d, on + 60 + d], [0.02, 1.25], clamp);
                const o = interpolate(f, [on - 10 + d, on + 60 + d], [0.95, 0.15], clamp);
                return f >= on - 10 + d ? <path key={i} d={trazo(circulo(ESTALLIDO, r)) ?? ""} fill="rgba(255,176,46,0.08)" stroke="#ffcc80" strokeWidth={8} opacity={o} /> : null;
              })}
              <Ciudad cam={cam} ll={CHELIABINSK} nombre="Cheliábinsk" f={f} inicio={0} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("minutos") - 4} texto="Minutos después..." y={1330} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Titular f={f} inicio={on - 4} texto={"LA ONDA\nEXPANSIVA"} y={1440} tam={100} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  danos: ({ f }) => {
    const e = esc.danos;
    const cam = REGION;
    const ed = e.en("7.000");
    const he = e.en("1.500");
    const nEd = Math.round(interpolate(f, [ed - 6, ed + 20], [0, 7000], clamp));
    const nHe = Math.round(interpolate(f, [he - 6, he + 20], [0, 1500], clamp));
    const miles = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <AbsoluteFill style={{ background: "rgba(2,8,20,0.3)" }} />
        <Svg>
          <Ventana x={540} y={720} f={f} inicio={0} rota={k(f, 2, 16)} s={0.95} />
        </Svg>
        {f >= ed - 6 && <Titular f={f} inicio={ed - 6} texto={`+${nEd >= 1000 ? miles(nEd) : nEd} edificios`} y={1160} tam={92} />}
        {f >= he - 6 && <Caja f={f} inicio={he - 6} texto={`${nHe >= 1000 ? miles(nHe) : nHe} heridos`} y={1300} fondo={ROJO_CAJA} tam={60} giro={-2} />}
        <Caja f={f} inicio={e.en("vidrios.") - 6} texto="Casi todos por los cristales" y={1430} fondo={AZUL_CAJA} tam={46} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  lago: ({ f }) => {
    const e = esc.lago;
    const ch = e.en("Chebarkul,");
    const cam = camino(f, 0, ch + 20, REGION, P(60.33, 54.98, 42, 820));
    const oc = e.en("ocho");
    const me = e.en("media");
    const [lx, ly] = pt(cam, CHEBARKUL);
    const sube = k(f, oc - 4, 40);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Rotulo cam={cam} ll={[60.33, 55.03]} texto="Lago Chebarkul" f={f} inicio={ch - 6} tam={48} dy={130} />}</Mapa>
        <Vineta />
        <Svg>
          {f >= ch - 4 && (
            <g opacity={k(f, ch - 4, 10)}>
              <ellipse cx={lx} cy={ly} rx={46} ry={30} fill="#0b2a44" stroke="#e8f6ff" strokeWidth={6} />
              <Pulso x={lx} y={ly} f={f} color="#9fd4ff" r={80} />
            </g>
          )}
          {sube > 0 && <Roca x={lx} y={ly - sube * 260} s={0.9 * sube} giro={sube * 40} color="#3e3a36" />}
          {f >= me - 6 && (
            <g transform={`translate(${lx + 110} ${ly - 270})`} opacity={k(f, me - 6, 10)}>
              <rect x={0} y={-36} width={210} height={70} rx={16} fill="#0d1b2a" stroke="#ffd54f" strokeWidth={4} />
              <text x={105} y={13} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={40} fill="#fff">
                +500 kg
              </text>
            </g>
          )}
        </Svg>
        <Anio f={f} inicio={oc - 4} texto="Octubre 2013" y={1400} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  asteroide: ({ f }) => {
    const e = esc.asteroide;
    const cam = camino(f, 0, 40, G(61, 50, 1.4, 1000), G(61, 40, 0.3, 1250));
    const as = e.en("asteroide,");
    const na = e.en("nada");
    // a escala: Tierra de radio R; 2012 DA14 pasó a 27.700 km de altura (5,35 R del centro),
    // por dentro del anillo de satélites geoestacionarios (35.786 km: 6,62 R)
    const R = 450 * 0.3;
    const cx = 540;
    const cy = 1250;
    const dPaso = R * (1 + 27700 / 6371);
    const dGeo = R * (1 + 35786 / 6371);
    const t = interpolate(f, [as - 20, e.dur], [0, 1], clamp);
    const ax = -120 + t * 1320;
    const ay = cy - dPaso;
    const aparece = k(f, 30, 20);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Svg>
          <g opacity={aparece}>
            <circle cx={cx} cy={cy} r={dGeo} fill="none" stroke="#7fe3ff" strokeWidth={3} strokeDasharray="10 12" opacity={0.7} />
            <text x={cx} y={cy - dGeo + 48} textAnchor="middle" fontFamily="system-ui" fontWeight={800} fontSize={30} fill="#7fe3ff">
              órbita de los satélites
            </text>
            {f >= as - 20 && (
              <>
                <line x1={-100} y1={ay} x2={1180} y2={ay} stroke="#ffcc80" strokeWidth={3} strokeDasharray="6 10" opacity={0.6} />
                <line x1={cx} y1={cy - R} x2={cx} y2={ay} stroke="#fff" strokeWidth={3} strokeDasharray="12 10" opacity={k(f, as, 10)} />
                <g transform={`translate(${cx + 20} ${(cy - R + ay) / 2})`} opacity={k(f, as, 10)}>
                  <rect x={0} y={-34} width={240} height={66} rx={16} fill="#0d1b2a" stroke="#ffcc80" strokeWidth={4} />
                  <text x={120} y={13} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={38} fill="#fff">
                    27.700 km
                  </text>
                </g>
                <Roca x={ax} y={ay} s={0.55} giro={f * 2} />
              </>
            )}
          </g>
        </Svg>
        <Caja f={f} inicio={as - 4} texto="Asteroide 2012 DA14" y={1560} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Sello f={f} inicio={na - 4} texto="Sin relación" x={540} y={1700} tam={60} giro={-5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = G(interpolate(f, [0, e.dur], [70, 55], clamp), 52, 1.4, 900);
    const [cx, cy] = pt(cam, CHELIABINSK);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <Svg>
          <Pulso x={cx} y={cy} f={f} color="#ffb02e" />
        </Svg>
        <Titular f={f} inicio={2} texto="CHELIÁBINSK 2013" y={1330} tam={96} />
        <Caja f={f} inicio={e.en("Comenta.") - 6} texto="¿Qué habrías hecho tú? Comenta" y={1480} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
