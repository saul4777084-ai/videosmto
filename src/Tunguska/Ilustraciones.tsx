import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { geoCircle } from "d3-geo";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import {
  Caja,
  Ciudad,
  Creditos,
  Linea,
  Paises,
  Rotulo,
  Sello,
  Titular,
} from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, k, P, Vineta } from "../MarcoPolo/Piezas";
import {
  Fuego,
  HombreSilla,
  Hongo,
  Papel,
  Pino,
  Pulso,
  Roca,
} from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// Tunguska con el mapa de Napoleón (dibujo, plano): Siberia, el río Tunguska y Vanavara (textura de zoom 8), la zona
// arrasada de 2.150 km² con los árboles tumbados hacia fuera, la comparación con la Ciudad de México y la onda que
// llegó a Inglaterra. Objetos donde el guion los nombra.
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";

const CENTRO: LonLat = [101.894, 60.886];
const VANAVARA: LonLat = [102.28, 60.34];
const LONDRES: LonLat = [-0.13, 51.5];
const CDMX: LonLat = [-99.13, 19.43];
const KM_LAT = 111.2;
// zona arrasada en forma de mariposa (~2.150 km², radio medio ~26 km); eje de la trayectoria hacia el ONO
const zona = (centro: LonLat, escala = 1): GeoJSON.Polygon => {
  const pts: LonLat[] = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r =
      26 *
      escala *
      (1 + 0.28 * Math.cos(2 * (a - 0.45)) - 0.12 * Math.cos(a - 0.45));
    pts.push([
      centro[0] +
        (r * Math.cos(a)) / (KM_LAT * Math.cos((centro[1] * Math.PI) / 180)),
      centro[1] + (r * Math.sin(a)) / KM_LAT,
    ]);
  }
  return { type: "Polygon", coordinates: [pts.reverse()] };
};
// río Podkamennaya Tunguska (aproximado) a su paso por Vanavara
const RIO: LonLat[] = [
  [104.6, 59.95],
  [103.6, 60.12],
  [102.9, 60.28],
  [102.28, 60.34],
  [101.7, 60.42],
  [101.0, 60.5],
  [100.2, 60.62],
  [99.3, 60.78],
  [98.2, 61.0],
];
const circulo = (centro: LonLat, km: number) =>
  geoCircle()
    .center(centro)
    .radius(km / KM_LAT)
    .precision(1)();

const RUSIA = P(96, 60, 1.6, 880);
const SIBERIA = P(101, 61, 7, 880);
const TUNGUSKA = P(101.95, 60.62, 30, 860);
const CERCA = P(101.894, 60.886, 62, 860);
const EURASIA = P(52, 56, 1.15, 900);
const EUROPA = P(8, 51, 3.2, 900);
const MEXICO = P(-99.13, 19.43, 80, 900);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra
    estilo="dibujo"
    fronteras={0.35}
    fuentes={["mundo", "asia", "europa", "tunguska", "mexico", "valle"]}
    {...props}
  />
);
const pt = (cam: CamaraT, ll: LonLat) =>
  aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);
const Pie: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "linear-gradient(to bottom, rgba(8,20,45,0) 56%, rgba(8,20,45,0.8) 74%, rgba(8,20,45,0.88) 100%)",
    }}
  />
);
const Oscuro: React.FC<{ o?: number }> = ({ o = 0.45 }) => (
  <AbsoluteFill style={{ background: `rgba(2,8,20,${o})` }} />
);
const Destello: React.FC<{ f: number; en: number; dur?: number }> = ({
  f,
  en,
  dur = 40,
}) => {
  const o = interpolate(f, [en - 3, en, en + dur], [0, 0.95, 0], clamp);
  return o > 0 ? (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 45%, rgba(255,255,235,${o}) 0%, rgba(255,214,140,${o * 0.85}) 45%, rgba(255,150,60,${o * 0.5}) 100%)`,
      }}
    />
  ) : null;
};
const azar = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

type Trazo = Parameters<typeof Paises>[0]["trazo"];
const Rio: React.FC<{ trazo: Trazo; o?: number }> = ({ trazo, o = 1 }) => {
  const d = trazo({ type: "LineString", coordinates: RIO }) ?? "";
  return (
    <g opacity={o}>
      <path
        d={d}
        fill="none"
        stroke="#0d47a1"
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.5}
      />
      <path
        d={d}
        fill="none"
        stroke="#42a5f5"
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
};
const Zona: React.FC<{
  trazo: Trazo;
  centro: LonLat;
  o: number;
  t?: number;
}> = ({ trazo, centro, o, t = 1 }) =>
  o <= 0 ? null : (
    <path
      d={trazo(zona(centro, Math.max(0.01, t))) ?? ""}
      fill="rgba(183,28,28,0.38)"
      stroke="#ff7043"
      strokeWidth={6}
      opacity={o}
    />
  );

// árboles tumbados en estrella: cada tronco apunta hacia fuera del centro (sobre la cámara cam)
const ARBOLES = Array.from({ length: 420 }, (_, i) => {
  const a = azar(i) * Math.PI * 2;
  const r = 3 + Math.sqrt(azar(i + 900)) * 30; // km
  return { a, r };
});
const Tumbados: React.FC<{ cam: CamaraT; t: number; n?: number }> = ({
  cam,
  t,
  n = ARBOLES.length,
}) => {
  const [cx, cy] = pt(cam, CENTRO);
  const [ex] = pt(cam, [
    CENTRO[0] + 1 / Math.cos((CENTRO[1] * Math.PI) / 180),
    CENTRO[1],
  ]);
  const pxKm = (ex - cx) / KM_LAT; // píxeles por km
  return (
    <g>
      {ARBOLES.slice(0, n).map(({ a, r }, i) => {
        // la onda llega primero al centro y avanza hacia fuera
        const u = Math.max(0, Math.min(1, (t * 36 - r) / 4));
        const x = cx + Math.cos(a) * r * pxKm;
        const y = cy + Math.sin(a) * r * pxKm;
        if (r < 5)
          return <Pino key={i} x={x} y={y + 10} s={0.22} pelado={u > 0.3} />;
        const largo = 18;
        const caido = u;
        // de pie: tronco vertical; tumbado: tronco en la dirección del ángulo a
        const dx = caido * Math.cos(a) * largo;
        const dy = caido * Math.sin(a) * largo - (1 - caido) * largo;
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x + dx}
            y2={y + dy}
            stroke={caido > 0.5 ? "#4e342e" : "#2e7d32"}
            strokeWidth={4}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

export const crearIlustraciones = (
  esc: Record<Ilustracion, Escenario>,
): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = RUSIA;
    const ex = e.en("exploto");
    const [cx, cy] = pt(cam, CENTRO);
    const t = interpolate(f, [ex - 30, ex], [0, 1], clamp);
    const hi = e.en("Hiroshima.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <Rotulo
              cam={cam}
              ll={[96, 65]}
              texto="Siberia"
              f={f}
              inicio={e.en("Siberia") - 4}
              tam={56}
            />
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          {f < ex + 1 && f >= ex - 30 && (
            <g>
              <Fuego
                x={1060 + (cx - 1060) * t}
                y={300 + (cy - 300) * t}
                ang={(Math.atan2(cy - 300, cx - 1060) * 180) / Math.PI}
                s={1.1}
                f={f}
                largo={300}
              />
              <Roca
                x={1060 + (cx - 1060) * t}
                y={300 + (cy - 300) * t}
                s={0.4}
                giro={f * 3}
              />
            </g>
          )}
          {f >= ex && <Pulso x={cx} y={cy} f={f} color="#ff7043" r={130} />}
          {Array.from({ length: 10 }, (_, i) => (
            <Hongo
              key={i}
              x={150 + (i % 5) * 195}
              y={1180 + Math.floor(i / 5) * 110}
              s={k(f, hi - 10 + i * 1.5, 8) * 0.8}
            />
          ))}
        </Svg>
        <Destello f={f} en={ex} />
        <Linea f={f} inicio={2} texto="30 de junio de 1908" y={480} tam={56} />
        <Titular
          f={f}
          inicio={hi - 4}
          texto={"1.000 BOMBAS\nDE HIROSHIMA"}
          y={1440}
          tam={100}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  lugar: ({ f }) => {
    const e = esc.lugar;
    const cam = camino(f, 0, e.en("Tunguska,") + 10, RUSIA, TUNGUSKA);
    const bo = e.en("bosque");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Rio trazo={trazo} o={k(f, e.en("rio") - 6, 12)} />
              <Ciudad
                cam={cam}
                ll={CENTRO}
                nombre="Tunguska"
                f={f}
                inicio={e.en("Tunguska,") - 4}
                lado="der"
                tam={34}
              />
              <Rotulo
                cam={cam}
                ll={[101.4, 60.42]}
                texto="Río Tunguska"
                f={f}
                inicio={e.en("rio") - 2}
                tam={42}
              />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          {Array.from({ length: 14 }, (_, i) => (
            <Pino
              key={i}
              x={60 + i * 74 + (i % 2) * 20}
              y={1250 + (i % 3) * 30}
              s={k(f, bo - 6 + i, 10) * (0.9 + (i % 3) * 0.15)}
            />
          ))}
        </Svg>
        <Caja
          f={f}
          inicio={e.en("nadie.") - 6}
          texto="Casi no vivía nadie"
          y={1460}
          fondo={AZUL_CAJA}
          tam={54}
          giro={-2}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  roca: ({ f }) => {
    const e = esc.roca;
    const cam = TUNGUSKA;
    const es = e.en("estallo");
    const suelo = 1240;
    const alto = 760; // y de la explosión (5-10 km)
    const t = interpolate(f, [8, es], [0, 1], clamp);
    const rx = 1000 + (540 - 1000) * t;
    const ry = 240 + (alto - 240) * t;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Oscuro o={0.55} />
        <Vineta />
        <Svg>
          {/* suelo con bosque */}
          <rect
            x={0}
            y={suelo}
            width={1080}
            height={40}
            fill="#33691e"
            opacity={0.9}
          />
          {Array.from({ length: 16 }, (_, i) => (
            <Pino
              key={i}
              x={30 + i * 68}
              y={suelo + 6}
              s={0.7}
              cae={
                f > es + 4
                  ? (i < 8 ? -1 : 1) * Math.min(80, (f - es - 4) * 8)
                  : 0
              }
            />
          ))}
          {/* escala de altura */}
          <g opacity={k(f, e.en("5") - 6, 10)}>
            <line
              x1={120}
              y1={suelo}
              x2={120}
              y2={alto - 120}
              stroke="#fff"
              strokeWidth={4}
            />
            <text
              x={140}
              y={alto - 90}
              fontFamily="system-ui"
              fontWeight={900}
              fontSize={40}
              fill="#fff"
            >
              10 km
            </text>
            <text
              x={140}
              y={(suelo + alto) / 2 + 40}
              fontFamily="system-ui"
              fontWeight={900}
              fontSize={40}
              fill="#fff"
            >
              5 km
            </text>
            <line
              x1={110}
              y1={(suelo + alto) / 2 + 30}
              x2={130}
              y2={(suelo + alto) / 2 + 30}
              stroke="#fff"
              strokeWidth={4}
            />
            <line
              x1={110}
              y1={alto - 120}
              x2={130}
              y2={alto - 120}
              stroke="#fff"
              strokeWidth={4}
            />
          </g>
          {f < es && (
            <g>
              <Fuego
                x={rx}
                y={ry}
                ang={(Math.atan2(alto - 240, 540 - 1000) * 180) / Math.PI}
                s={1}
                f={f}
                largo={300}
              />
              <Roca x={rx} y={ry} s={0.5} giro={f * 3} />
            </g>
          )}
          {f >= es && (
            <g>
              <circle
                cx={540}
                cy={alto}
                r={40 + Math.min(1, (f - es) / 12) * 220}
                fill="#fff3c4"
                opacity={Math.max(0, 0.9 - (f - es) / 40)}
              />
              <Pulso x={540} y={alto} f={f} color="#ff9100" r={200} />
            </g>
          )}
        </Svg>
        <Destello f={f} en={es} dur={24} />
        <Titular
          f={f}
          inicio={e.en("50") - 4}
          texto="ROCA DE 50 METROS"
          y={1440}
          tam={90}
        />
        <Caja
          f={f}
          inicio={e.en("suelo.") - 6}
          texto="Estalló antes de tocar el suelo"
          y={1600}
          fondo={ROJO_CAJA}
          tam={46}
          giro={-2}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  arboles: ({ f }) => {
    const e = esc.arboles;
    const cam = CERCA;
    const tu = e.en("tumbo");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Rio trazo={trazo} />}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Tumbados
            cam={cam}
            t={interpolate(f, [tu - 6, tu + 40], [0, 1], clamp)}
          />
          <Pulso
            x={pt(cam, CENTRO)[0]}
            y={pt(cam, CENTRO)[1]}
            f={f}
            color="#ff7043"
            r={90}
          />
        </Svg>
        <Titular
          f={f}
          inicio={e.en("80") - 4}
          texto={"80 MILLONES\nDE ÁRBOLES"}
          y={1400}
          tam={110}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  area: ({ f }) => {
    const e = esc.area;
    const ci = e.en("Ciudad") - 8;
    const enMexico = f >= ci;
    const cam = enMexico
      ? MEXICO
      : camino(f, 0, 30, CERCA, P(101.894, 60.886, 40, 860));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) =>
            enMexico ? (
              <>
                <Zona
                  trazo={trazo}
                  centro={CDMX}
                  o={k(f, ci + 6, 12)}
                  t={k(f, ci + 6, 20)}
                />
                <Ciudad
                  cam={cam}
                  ll={CDMX}
                  nombre="Ciudad de México"
                  f={f}
                  inicio={ci + 2}
                  lado="der"
                  tam={36}
                />
              </>
            ) : (
              <>
                <Rio trazo={trazo} />
                <Zona
                  trazo={trazo}
                  centro={CENTRO}
                  o={k(f, e.en("2.150") - 8, 12)}
                  t={k(f, e.en("2.150") - 8, 20)}
                />
              </>
            )
          }
        </Mapa>
        <Vineta />
        <Pie />
        {!enMexico && (
          <Svg>
            <Tumbados cam={cam} t={1} />
          </Svg>
        )}
        <Titular
          f={f}
          inicio={e.en("2.150") - 4}
          texto="2.150 KM²"
          y={1400}
          tam={130}
        />
        <Caja
          f={f}
          inicio={e.en("Mexico.") - 6}
          texto="Más que toda la CDMX"
          y={1580}
          fondo={ROJO_CAJA}
          tam={54}
          giro={-2}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  vanavara: ({ f }) => {
    const e = esc.vanavara;
    const cam = TUNGUSKA;
    const va = e.en("Vanavara,");
    const sa = e.en("salio");
    const [cx, cy] = pt(cam, CENTRO);
    const [vx, vy] = pt(cam, VANAVARA);
    const l = k(f, e.en("65") - 6, 18);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Rio trazo={trazo} />
              <Zona trazo={trazo} centro={CENTRO} o={1} />
              <Ciudad
                cam={cam}
                ll={VANAVARA}
                nombre="Vanavara"
                f={f}
                inicio={va - 4}
                lado="der"
                tam={34}
              />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <line
            x1={cx}
            y1={cy}
            x2={cx + (vx - cx) * l}
            y2={cy + (vy - cy) * l}
            stroke="#fff"
            strokeWidth={6}
            strokeDasharray="16 12"
          />
          <text
            x={(cx + vx) / 2 - 30}
            y={(cy + vy) / 2}
            textAnchor="end"
            fontFamily="system-ui"
            fontWeight={900}
            fontSize={48}
            fill="#fff"
            stroke="rgba(0,0,0,0.6)"
            strokeWidth={6}
            paintOrder="stroke"
            opacity={l}
          >
            65 km
          </text>
          <g opacity={k(f, sa - 14, 8)}>
            <HombreSilla
              x={700}
              y={1250}
              f={f}
              t={
                interpolate(f, [sa - 2, sa + 14], [0, 1], clamp) +
                (f > e.en("camisa") - 6 ? 0.001 : 0)
              }
              s={1.2}
            />
          </g>
        </Svg>
        <Caja
          f={f}
          inicio={e.en("ardia.") - 6}
          texto="«Sentí que la camisa me ardía»"
          y={1560}
          fondo={ROJO_CAJA}
          tam={44}
          giro={-2}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  onda: ({ f }) => {
    const e = esc.onda;
    const cam = EURASIA;
    const on = e.en("onda");
    const llega = e.en("Inglaterra,");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              {[0, 10, 20].map((d, i) => {
                const km = interpolate(
                  f,
                  [on - 6 + d, llega + d],
                  [0, 5742],
                  clamp,
                );
                return f >= on - 6 + d ? (
                  <path
                    key={i}
                    d={trazo(circulo(CENTRO, Math.max(10, km))) ?? ""}
                    fill="none"
                    stroke="#ffcc80"
                    strokeWidth={8 - i * 2}
                    opacity={0.9 - i * 0.25}
                  />
                ) : null;
              })}
              <Ciudad
                cam={cam}
                ll={CENTRO}
                nombre="Tunguska"
                f={f}
                inicio={0}
                lado="izq"
                tam={30}
              />
              <Ciudad
                cam={cam}
                ll={LONDRES}
                nombre="Londres"
                f={f}
                inicio={llega - 4}
                lado="der"
                tam={34}
              />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Titular
          f={f}
          inicio={e.en("5.000") - 4}
          texto="+5.000 KM"
          y={1420}
          tam={130}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  noches: ({ f }) => {
    const e = esc.noches;
    const cam = EUROPA;
    const br = e.en("brillo");
    const brillo = k(f, br - 6, 30);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <Ciudad
              cam={cam}
              ll={LONDRES}
              nombre="Londres"
              f={f}
              inicio={0}
              lado="der"
              tam={32}
            />
          )}
        </Mapa>
        <AbsoluteFill
          style={{ background: `rgba(4,10,40,${0.62 - brillo * 0.25})` }}
        />
        <AbsoluteFill
          style={{
            background: `linear-gradient(to bottom, rgba(255,200,150,${brillo * 0.45}) 0%, rgba(255,160,120,${brillo * 0.2}) 40%, rgba(0,0,0,0) 70%)`,
          }}
        />
        <Vineta />
        <Svg>
          {/* luna y estrellas */}
          <circle cx={860} cy={520} r={60} fill="#fff8e1" opacity={0.9} />
          <circle
            cx={884}
            cy={506}
            r={54}
            fill={`rgba(4,10,40,${0.9 - brillo * 0.5})`}
          />
          {Array.from({ length: 30 }, (_, i) => (
            <circle
              key={i}
              cx={azar(i) * 1080}
              cy={420 + azar(i + 40) * 500}
              r={2 + azar(i + 80) * 2}
              fill="#fff"
              opacity={(1 - brillo) * 0.8}
            />
          ))}
          <Papel
            x={540}
            y={1120}
            f={f}
            inicio={e.en("periodico") - 6}
            tipo="periodico"
            lineas={[
              "EXTRAÑAS LUCES",
              "EN EL CIELO",
              "Noches tan claras como el día",
            ]}
            giro={-4}
            s={1}
          />
        </Svg>
        <Caja
          f={f}
          inicio={e.en("medianoche.") - 6}
          texto="Se leía a medianoche"
          y={1560}
          fondo={AZUL_CAJA}
          tam={54}
          giro={-2}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  expedicion: ({ f }) => {
    const e = esc.expedicion;
    const cam = camino(f, 0, 40, EUROPA, SIBERIA);
    const ex = e.en("expedicion");
    const [x0, y0] = [200, 1180];
    const [cx, cy] = pt(cam, CENTRO);
    const t = k(f, ex - 4, e.dur - ex);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <Ciudad
              cam={cam}
              ll={CENTRO}
              nombre="Tunguska"
              f={f}
              inicio={30}
              lado="der"
              tam={34}
            />
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          {f > 40 && (
            <path
              d={`M ${x0} ${y0} Q ${(x0 + cx) / 2 - 100} ${(y0 + cy) / 2} ${cx} ${cy}`}
              fill="none"
              stroke="#fff"
              strokeWidth={6}
              strokeDasharray="16 12"
              pathLength={1}
              opacity={t}
            />
          )}
        </Svg>
        <Anio f={f} inicio={ex - 4} texto="1927" y={1380} />
        <Caja
          f={f}
          inicio={e.en("19") - 4}
          texto="19 años después"
          y={1540}
          fondo={ROJO_CAJA}
          tam={56}
          giro={-2}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  crater: ({ f }) => {
    const e = esc.crater;
    const cam = camino(f, 0, 30, SIBERIA, CERCA);
    const ce = e.en("centro,");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Rio trazo={trazo} />}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Tumbados cam={cam} t={1} />
          {/* de cerca: en el centro siguen de pie sin ramas, alrededor tumbados */}
          <g opacity={k(f, ce - 6, 12)}>
            <rect
              x={60}
              y={1050}
              width={960}
              height={260}
              rx={24}
              fill="rgba(10,20,40,0.82)"
              stroke="#fff"
              strokeWidth={4}
            />
            {Array.from({ length: 11 }, (_, i) => {
              const d = i - 5;
              const pie = Math.abs(d) <= 1;
              return (
                <Pino
                  key={i}
                  x={540 + d * 82}
                  y={1270}
                  s={0.9}
                  pelado={pie}
                  cae={pie ? 0 : Math.sign(d) * 82}
                />
              );
            })}
            <text
              x={540}
              y={1110}
              textAnchor="middle"
              fontFamily="system-ui"
              fontWeight={900}
              fontSize={34}
              fill="#ffcc80"
            >
              ← tumbados · en pie, sin ramas · tumbados →
            </text>
          </g>
        </Svg>
        <Sello
          f={f}
          inicio={e.en("crater.") - 4}
          texto="SIN CRÁTER"
          x={540}
          y={1480}
          tam={90}
          giro={-6}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  ciudad: ({ f }) => {
    const e = esc.ciudad;
    const cam = MEXICO;
    const ci = e.en("ciudad,");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona
                trazo={trazo}
                centro={CDMX}
                o={k(f, ci - 4, 10)}
                t={k(f, ci - 4, 20)}
              />
              <Ciudad
                cam={cam}
                ll={CDMX}
                nombre="Ciudad de México"
                f={f}
                inicio={0}
                lado="der"
                tam={34}
              />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Destello f={f} en={ci} dur={30} />
        <Sello
          f={f}
          inicio={e.en("mapa.") - 6}
          texto="BORRADA DEL MAPA"
          x={540}
          y={1420}
          tam={76}
          giro={-6}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = SIBERIA;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Rio trazo={trazo} />
              <Zona trazo={trazo} centro={CENTRO} o={1} />
              <Ciudad
                cam={cam}
                ll={CENTRO}
                nombre="Tunguska"
                f={f}
                inicio={0}
                lado="der"
                tam={34}
              />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Sello
          f={f}
          inicio={2}
          texto="Tunguska · 1908"
          x={540}
          y={1300}
          tam={64}
          giro={-4}
        />
        <Caja
          f={f}
          inicio={e.en("Comenta.") - 8}
          texto="¿Podría volver a pasar? Comenta"
          y={1520}
          fondo={ROJO_CAJA}
          tam={46}
          giro={-2}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
