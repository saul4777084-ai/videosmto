import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { geoPath } from "d3-geo";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, proyeccionT, Tierra } from "../comun/Tierra";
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
import { camino, clamp, k, P, Vineta } from "../MarcoPolo/Piezas";
import {
  Casco,
  enTraza,
  Fuego,
  Gusanos,
  hasta,
  Lanzadera,
  Pulso,
  Transbordador,
} from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// Columbia con el mapa de Napoleón (dibujo, plano): la reentrada del 1 de febrero de 2003 sobre el Pacífico,
// California, Nevada, Utah, Arizona, Nuevo México y Texas; los restos por Texas y Luisiana. Objetos donde el guion
// los nombra (la lanzadera, la espuma, el agujero del ala, los cascos de los 7 astronautas y los gusanos).
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";

const KSC: LonLat = [-80.604, 28.608];
const ROTURA: LonLat = [-96.6, 32.1];
// trayectoria aproximada de la reentrada (del Pacífico a Texas) y la parte que no llegó a recorrer
const TRAYECTO: LonLat[] = [
  [-168, 28],
  [-150, 35.5],
  [-135, 38.6],
  [-123.4, 38.4],
  [-117.5, 37.5],
  [-114, 37.15],
  [-111, 36.0],
  [-106, 34.5],
  [-102.3, 33.6],
  [-98.5, 32.7],
  ROTURA,
];
const FALTA: LonLat[] = [ROTURA, [-90, 30.8], KSC];
// tramo sobre EE. UU. (de la costa de California a Texas)
const SOBRE_EEUU = TRAYECTO.slice(3);
const ESTADOS: { n: string; ll: LonLat; p: string }[] = [
  { n: "Nevada", ll: [-116.6, 39.4], p: "Nevada," },
  { n: "Utah", ll: [-111.6, 39.4], p: "Utah," },
  { n: "Arizona", ll: [-112.0, 34.0], p: "Arizona" },
  { n: "Nuevo México", ll: [-106.1, 33.2], p: "Mexico..." },
];
// restos: puntos al azar (pero fijos) a lo largo del pasillo de Texas a Luisiana
const azar = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const RESTOS: LonLat[] = Array.from({ length: 260 }, (_, i) => {
  const t = Math.pow(azar(i), 0.8);
  const a: LonLat = [-96.7, 32.15];
  const b: LonLat = [-93.3, 31.15];
  const lado = (azar(i + 500) - 0.5) * 0.55 * (0.4 + t);
  return [
    a[0] + (b[0] - a[0]) * t + lado * 0.28,
    a[1] + (b[1] - a[1]) * t + lado,
  ] as LonLat;
});

const EEUU = P(-99, 35.5, 2.5, 880);
const PACIFICO = P(-138, 34, 1.4, 880);
const CALIFORNIA = P(-119.5, 37.6, 6.5, 880);
const TEXAS = P(-95.2, 31.7, 20, 880);
const TEXAS_LEJOS = P(-98, 33, 7, 880);
const FLORIDA = P(-80.9, 28.6, 26, 880);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra
    estilo="dibujo"
    fronteras={0.35}
    fuentes={["mundo", "america_norte", "eeuu", "texas"]}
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
  const o = interpolate(f, [en - 3, en, en + dur], [0, 0.9, 0], clamp);
  return o > 0 ? (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 45%, rgba(255,255,235,${o}) 0%, rgba(255,214,140,${o * 0.8}) 45%, rgba(255,150,60,${o * 0.4}) 100%)`,
      }}
    />
  ) : null;
};

// línea de la trayectoria (recorrida hasta t) con brillo
const Linea2: React.FC<{
  cam: CamaraT;
  ruta: LonLat[];
  t: number;
  color?: string;
  ancho?: number;
  discontinua?: boolean;
}> = ({ cam, ruta, t, color = "#ff7043", ancho = 7, discontinua }) => {
  if (t <= 0) return null;
  const d =
    geoPath(proyeccionT(cam))({
      type: "LineString",
      coordinates: hasta(ruta, t),
    }) ?? "";
  return (
    <g>
      {!discontinua && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={ancho * 3}
          opacity={0.25}
          strokeLinecap="round"
        />
      )}
      <path
        d={d}
        fill="none"
        stroke="rgba(0,0,0,0.5)"
        strokeWidth={ancho + 4}
        strokeLinecap="round"
        strokeDasharray={discontinua ? "18 14" : undefined}
      />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={ancho}
        strokeLinecap="round"
        strokeDasharray={discontinua ? "18 14" : undefined}
      />
    </g>
  );
};

// el transbordador sobre la ruta, con su estela de plasma
const EnRuta: React.FC<{
  cam: CamaraT;
  ruta: LonLat[];
  t: number;
  f: number;
  s?: number;
  plasma?: number;
}> = ({ cam, ruta, t, f, s = 0.55, plasma = 1 }) => {
  const p = enTraza((ll) => aPantallaT(cam, ll), ruta, t);
  if (!p) return null;
  return (
    <g>
      {plasma > 0 && (
        <Fuego x={p.x} y={p.y} ang={p.ang} s={s * 0.9} f={f} largo={240} />
      )}
      <Transbordador x={p.x} y={p.y} ang={p.ang} s={s} f={f} plasma={plasma} />
    </g>
  );
};

// pedazos que salen despedidos de un punto (la rotura)
const Pedazos: React.FC<{
  x: number;
  y: number;
  f: number;
  en: number;
  n?: number;
  s?: number;
}> = ({ x, y, f, en, n = 9, s = 0.35 }) => {
  if (f < en) return null;
  const t = f - en;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = -20 + (i / (n - 1)) * 60 + (azar(i) - 0.5) * 10; // en abanico hacia el este y abajo
        const v = 3.2 + azar(i + 30) * 3.5;
        const px = x + Math.cos((a * Math.PI) / 180) * v * t;
        const py = y + Math.sin((a * Math.PI) / 180) * v * t + 0.02 * t * t;
        return (
          <Fuego
            key={i}
            x={px}
            y={py}
            ang={a}
            s={s * (0.6 + azar(i + 60) * 0.6)}
            f={f + i * 3}
            largo={150}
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
    const cam = EEUU;
    const de = e.en("desintegro");
    const t = interpolate(f, [0, de], [0.05, 1], clamp);
    const [rx, ry] = pt(cam, ROTURA);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <g opacity={0.55}>
              <Paises
                trazo={trazo}
                nombres={["United States of America"]}
                color="37,99,235"
                f={f}
                inicio={4}
              />
            </g>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Linea2 cam={cam} ruta={SOBRE_EEUU} t={t} />
          {f < de && <EnRuta cam={cam} ruta={SOBRE_EEUU} t={t} f={f} s={0.5} />}
          {f >= de && <Pulso x={rx} y={ry} f={f} color="#ff7043" r={110} />}
          <Pedazos x={rx} y={ry} f={f} en={de} />
        </Svg>
        <Destello f={f} en={de} />
        <Linea
          f={f}
          inicio={2}
          texto="1 de febrero de 2003"
          y={1280}
          tam={54}
        />
        <Titular
          f={f}
          inicio={e.en("Columbia") - 4}
          texto={"TRANSBORDADOR\nCOLUMBIA"}
          y={1400}
          tam={100}
        />
        <Caja
          f={f}
          inicio={e.en("Texas.") - 4}
          texto="Se desintegró sobre Texas"
          y={1640}
          fondo={ROJO_CAJA}
          tam={50}
          giro={-2}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  despegue: ({ f }) => {
    const e = esc.despegue;
    const cam = camino(f, 0, 30, EEUU, FLORIDA);
    const de = e.en("despegar");
    const [x, y] = pt(cam, KSC);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <Ciudad
              cam={cam}
              ll={KSC}
              nombre="Cabo Cañaveral"
              f={f}
              inicio={20}
              lado="izq"
              tam={34}
            />
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <g opacity={k(f, 20, 10)}>
            <Lanzadera
              x={f < 30 ? x : x}
              y={y - 160}
              f={f}
              t={interpolate(f, [de - 4, e.dur], [0, 0.75], clamp)}
              s={0.95}
            />
          </g>
        </Svg>
        <Titular
          f={f}
          inicio={e.en("16") - 4}
          texto="16 DÍAS ANTES"
          y={1400}
          tam={110}
        />
        <Caja
          f={f}
          inicio={e.en("Florida.") - 6}
          texto="16 de enero de 2003"
          y={1570}
          fondo={AZUL_CAJA}
          tam={50}
          giro={-2}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  espuma: ({ f }) => {
    const e = esc.espuma;
    const cam = FLORIDA;
    const tr = e.en("trozo");
    const go = e.en("golpeo");
    // trozo de espuma: cae del tanque (arriba) al borde del ala del orbitador
    const s = 2.2;
    const X = 470;
    const Y = 930;
    const desde = [X + 6 * s, Y - 150 * s];
    const hastaP = [X + 88 * s, Y + 70 * s];
    const u = interpolate(f, [tr, go], [0, 1], clamp);
    const ex = desde[0] + (hastaP[0] - desde[0]) * u;
    const ey = desde[1] + (hastaP[1] - desde[1]) * u * u;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Oscuro o={0.55} />
        <Vineta />
        <Svg>
          <Lanzadera x={X} y={Y} f={f} t={0.001} s={s} />
          {f >= tr && f < go + 2 && (
            <g transform={`translate(${ex} ${ey}) rotate(${f * 14})`}>
              <path
                d="M -16 -10 L 12 -14 L 18 6 L -4 16 L -18 4 Z"
                fill="#ffb74d"
                stroke="#7a3d0a"
                strokeWidth={3}
              />
            </g>
          )}
          {f >= go && (
            <Pulso
              x={hastaP[0]}
              y={hastaP[1]}
              f={f}
              color="#ff3d00"
              r={70}
              periodo={24}
            />
          )}
          {f >= e.en("agujero.") - 4 && (
            <g
              transform={`translate(${hastaP[0]} ${hastaP[1]}) scale(${k(f, e.en("agujero.") - 4, 10)})`}
            >
              <circle r={18} fill="#1a1a1a" stroke="#ff9100" strokeWidth={5} />
            </g>
          )}
        </Svg>
        <Titular
          f={f}
          inicio={e.en("81") - 4}
          texto="A LOS 81 SEGUNDOS"
          y={330 + 1060}
          tam={96}
        />
        <Caja
          f={f}
          inicio={go - 4}
          texto="Espuma contra el ala izquierda"
          y={1560}
          fondo={ROJO_CAJA}
          tam={46}
          giro={-2}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  nasa: ({ f }) => {
    const e = esc.nasa;
    const cam = P(-60, 25, 1.1, 880);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <Pie />
        <Svg>
          <g transform={`translate(${540 + f * 0.6} 860)`}>
            <Transbordador
              x={0}
              y={0}
              ang={-8}
              s={2.3}
              f={f}
              agujero={k(f, 4, 12)}
            />
          </g>
          {/* pantalla de vídeo */}
          <g
            opacity={k(f, e.en("video,") - 6, 10)}
            transform="translate(240 1150) rotate(-3)"
          >
            <rect
              x={-170}
              y={-110}
              width={340}
              height={220}
              rx={16}
              fill="#111"
              stroke="#cfd8e6"
              strokeWidth={6}
            />
            <rect x={-150} y={-90} width={300} height={180} fill="#1d2b4a" />
            <circle cx={0} cy={0} r={46} fill="#fff" opacity={0.85} />
            <path d="M -16 -26 L 30 0 L -16 26 Z" fill="#1d2b4a" />
          </g>
        </Svg>
        <Caja
          f={f}
          inicio={e.en("NASA") - 4}
          texto="La NASA: «no es grave»"
          y={1420}
          fondo={AZUL_CAJA}
          tam={52}
          giro={-2}
        />
        <Sello
          f={f}
          inicio={e.en("grave.") - 2}
          texto="ERROR"
          x={760}
          y={1600}
          tam={80}
          giro={-10}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  reentrada: ({ f }) => {
    const e = esc.reentrada;
    const cam = camino(f, 0, e.dur, PACIFICO, P(-128, 36, 2.2, 880));
    const t = interpolate(f, [0, e.dur], [0, 0.32], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <Rotulo
              cam={cam}
              ll={[-150, 26]}
              texto="Océano Pacífico"
              f={f}
              inicio={e.en("Pacifico") - 6}
              tam={50}
            />
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Linea2 cam={cam} ruta={TRAYECTO} t={t} />
          <EnRuta
            cam={cam}
            ruta={TRAYECTO}
            t={t}
            f={f}
            s={0.6}
            plasma={k(f, e.en("atmosfera") - 6, 12)}
          />
        </Svg>
        <Titular
          f={f}
          inicio={e.en("27.000") - 4}
          texto="27.000 KM/H"
          y={1420}
          tam={120}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  california: ({ f }) => {
    const e = esc.california;
    const cam = CALIFORNIA;
    const t = interpolate(f, [0, e.dur], [0.3, 0.52], clamp);
    const p = enTraza((ll) => aPantallaT(cam, ll), TRAYECTO, t);
    const tr = e.en("trozos");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <Rotulo
              cam={cam}
              ll={[-120.2, 36.0]}
              texto="California"
              f={f}
              inicio={e.en("California,") - 4}
              tam={56}
            />
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Linea2 cam={cam} ruta={TRAYECTO} t={t} />
          {/* trocitos que se desprenden y se quedan atrás */}
          {p &&
            Array.from({ length: 8 }, (_, i) => {
              const en = tr - 6 + i * 4;
              if (f < en) return null;
              const d = (f - en) * 3;
              const a = ((p.ang + 180 + (azar(i) - 0.5) * 40) * Math.PI) / 180;
              return (
                <circle
                  key={i}
                  cx={p.x + Math.cos(a) * d * 1.6}
                  cy={p.y + Math.sin(a) * d * 1.6 + d * 0.6}
                  r={7}
                  fill="#ffd180"
                  stroke="#ff6d00"
                  strokeWidth={3}
                  opacity={Math.max(0, 1 - d / 160)}
                />
              );
            })}
          <EnRuta cam={cam} ruta={TRAYECTO} t={t} f={f} s={0.75} />
        </Svg>
        <Caja
          f={f}
          inicio={tr - 4}
          texto="Se le caían trozos"
          y={1420}
          fondo={ROJO_CAJA}
          tam={56}
          giro={-2}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  calor: ({ f }) => {
    const e = esc.calor;
    const cam = CALIFORNIA;
    const de = e.en("derritio");
    const brillo = k(f, de - 4, 40);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Oscuro o={0.6} />
        <Vineta />
        <Svg>
          <g transform="translate(560 820)">
            <Transbordador
              x={0}
              y={0}
              ang={-20}
              s={3.4}
              f={f}
              plasma={1}
              agujero={1}
            />
            {/* el calor entra por el agujero y se extiende por el ala */}
            <g transform="rotate(-20) scale(3.4)">
              <ellipse
                cx={-40}
                cy={-58}
                rx={14 + brillo * 46}
                ry={8 + brillo * 24}
                fill="#ff6d00"
                opacity={0.25 + brillo * 0.45}
                transform="rotate(34 -40 -58)"
              />
              {[0, 1, 2].map((i) => {
                const u = ((f / 14 + i / 3) % 1) * k(f, e.en("agujero") - 4, 8);
                return (
                  <circle
                    key={i}
                    cx={-6 - u * 40}
                    cy={-62 + u * 18}
                    r={4}
                    fill="#ffea00"
                    opacity={1 - u}
                  />
                );
              })}
            </g>
          </g>
        </Svg>
        <Titular
          f={f}
          inicio={e.en("1.500") - 4}
          texto="+1.500 °C"
          y={1380}
          tam={130}
        />
        <Caja
          f={f}
          inicio={de - 4}
          texto="Derritió el ala por dentro"
          y={1560}
          fondo={ROJO_CAJA}
          tam={50}
          giro={-2}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  ruta: ({ f }) => {
    const e = esc.ruta;
    const cam = camino(f, 0, 30, CALIFORNIA, P(-108, 35.8, 4.6, 880));
    const t = interpolate(f, [0, e.dur], [0.48, 0.9], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              {ESTADOS.map((s) => (
                <Rotulo
                  key={s.n}
                  cam={cam}
                  ll={s.ll}
                  texto={s.n}
                  f={f}
                  inicio={e.en(s.p) - 4}
                  tam={44}
                />
              ))}
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Linea2 cam={cam} ruta={TRAYECTO} t={t} />
          <EnRuta cam={cam} ruta={TRAYECTO} t={t} f={f} s={0.6} />
        </Svg>
        <Creditos />
      </AbsoluteFill>
    );
  },

  texas: ({ f }) => {
    const e = esc.texas;
    const cam = camino(f, 0, 30, P(-108, 35.8, 4.6, 880), TEXAS_LEJOS);
    const ro = e.en("rompio");
    const t = interpolate(f, [0, ro], [0.86, 1], clamp);
    const [rx, ry] = pt(cam, ROTURA);
    const mu = e.en("Murieron");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <Rotulo
              cam={cam}
              ll={[-99.5, 31.0]}
              texto="Texas"
              f={f}
              inicio={e.en("Texas,") - 4}
              tam={60}
            />
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Linea2 cam={cam} ruta={TRAYECTO} t={t} />
          {f < ro && <EnRuta cam={cam} ruta={TRAYECTO} t={t} f={f} s={0.65} />}
          {f >= ro && <Pulso x={rx} y={ry} f={f} color="#ff7043" r={110} />}
          <Pedazos x={rx} y={ry} f={f} en={ro} n={11} s={0.4} />
          {Array.from({ length: 7 }, (_, i) => (
            <Casco
              key={i}
              x={160 + i * 127}
              y={1240}
              s={k(f, mu - 4 + i * 3, 10) * 0.95}
            />
          ))}
        </Svg>
        <Destello f={f} en={ro} />
        <Linea
          f={f}
          inicio={e.en("60") - 4}
          texto="A 60 km de altura"
          y={420}
          tam={58}
        />
        <Titular
          f={f}
          inicio={e.en("7") - 4}
          texto={"7 ASTRONAUTAS"}
          y={1420}
          tam={110}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  aterrizar: ({ f }) => {
    const e = esc.aterrizar;
    const cam = camino(f, 0, 30, TEXAS_LEJOS, P(-88.5, 31, 4.2, 880));
    const t = k(f, 8, e.dur - 20);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad
                cam={cam}
                ll={KSC}
                nombre="Cabo Cañaveral"
                f={f}
                inicio={e.en("Florida.") - 6}
                lado="izq"
                tam={34}
              />
              <Rotulo
                cam={cam}
                ll={[-82.2, 29.8]}
                texto="Florida"
                f={f}
                inicio={e.en("aterrizar") - 4}
                tam={46}
              />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Linea2
            cam={cam}
            ruta={FALTA}
            t={t}
            color="#fff"
            ancho={6}
            discontinua
          />
          <circle
            cx={pt(cam, ROTURA)[0]}
            cy={pt(cam, ROTURA)[1]}
            r={16}
            fill="#ff7043"
            stroke="#fff"
            strokeWidth={4}
          />
        </Svg>
        <Titular
          f={f}
          inicio={e.en("16") - 4}
          texto={"A SOLO\n16 MINUTOS"}
          y={1380}
          tam={110}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  busqueda: ({ f }) => {
    const e = esc.busqueda;
    const cam = camino(f, 0, 30, P(-88.5, 31, 4.2, 880), TEXAS);
    const n = Math.round(
      interpolate(
        f,
        [e.en("restos") - 6, e.en("84.000") + 10],
        [0, RESTOS.length],
        clamp,
      ),
    );
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              {RESTOS.slice(0, n).map((ll, i) => {
                const p = aPantallaT(cam, ll);
                return p ? (
                  <circle
                    key={i}
                    cx={p[0]}
                    cy={p[1]}
                    r={6}
                    fill="#ff7043"
                    stroke="#fff"
                    strokeWidth={2}
                  />
                ) : null;
              })}
              <Rotulo
                cam={cam}
                ll={[-96.0, 30.9]}
                texto="Texas"
                f={f}
                inicio={e.en("Texas") - 4}
                tam={52}
              />
              <Rotulo
                cam={cam}
                ll={[-92.6, 31.9]}
                texto="Luisiana"
                f={f}
                inicio={e.en("Luisiana:") - 4}
                tam={48}
              />
              <Ciudad
                cam={cam}
                ll={[-94.655, 31.6035]}
                nombre="Nacogdoches"
                f={f}
                inicio={e.en("restos")}
                lado="der"
                tam={28}
              />
              <Ciudad
                cam={cam}
                ll={[-96.797, 32.777]}
                nombre="Dallas"
                f={f}
                inicio={6}
                lado="izq"
                tam={28}
              />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Caja
          f={f}
          inicio={e.en("25.000") - 4}
          texto="+25.000 personas buscando"
          y={1380}
          fondo={AZUL_CAJA}
          tam={50}
          giro={-2}
        />
        <Titular
          f={f}
          inicio={e.en("84.000") - 4}
          texto="+84.000 PIEZAS"
          y={1540}
          tam={110}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  gusanos: ({ f }) => {
    const e = esc.gusanos;
    const cam = TEXAS;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Oscuro o={0.5} />
        <Vineta />
        <Svg>
          {RESTOS.map((ll, i) => {
            const p = aPantallaT(cam, ll);
            return p ? (
              <circle
                key={i}
                cx={p[0]}
                cy={p[1]}
                r={6}
                fill="#ff7043"
                opacity={0.5}
              />
            ) : null;
          })}
          <Gusanos x={540} y={880} f={f} inicio={e.en("gusanos") - 6} s={1.5} />
        </Svg>
        <Titular
          f={f}
          inicio={e.en("vivos.") - 6}
          texto="¡SEGUÍAN VIVOS!"
          y={1420}
          tam={110}
        />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = EEUU;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <Pie />
        <Svg>
          <Linea2 cam={cam} ruta={SOBRE_EEUU} t={1} />
          <Linea2
            cam={cam}
            ruta={FALTA}
            t={1}
            color="#fff"
            ancho={5}
            discontinua
          />
          <Transbordador x={540} y={1060} ang={-10} s={1.2} f={f} />
        </Svg>
        <Sello
          f={f}
          inicio={2}
          texto="Columbia · 2003"
          x={540}
          y={1300}
          tam={60}
          giro={-4}
        />
        <Caja
          f={f}
          inicio={e.en("Comenta.") - 8}
          texto="¿Conocías esta historia? Comenta"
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
