import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Rotulo, Sello, Titular, Zona } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, enRuta, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Avion, Casco, Cohete, denso, Estacion, Fuego, Papel, Pulso, Radio, Sol, Trazado } from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// Skylab con el mapa realista (satélite, brillo 1.2, mar 0.35): globo para la órbita y el Pacífico, plano (Mercator)
// para Florida, Australia Occidental (satélite Sentinel-2 de Esperance) y California.
const BRILLO = 1.2;
const MAR = 0.35;
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";

const KSC: LonLat = [-80.604, 28.608];
const ESPERANCE: LonLat = [121.89, -33.86];
const BALLADONIA: LonLat = [123.62, -32.35];
const RAWLINNA: LonLat = [125.33, -31.01];
const SF: LonLat = [-122.42, 37.77];
const BARSTOW: LonLat = [-117.02, 34.9];
// franja de restos: de la costa al suroeste de Esperance hacia el noreste (Balladonia, Rawlinna)
const RESTOS: LonLat[] = [
  [117.5, -36.2],
  [121.2, -34.1],
  [123.6, -32.4],
  [126.6, -30.6],
];

const G = (lon: number, lat: number, zoom: number, y = 900): CamaraT => ({ lon, lat, zoom, y });

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} mar={MAR} fronteras={0.45} fuentes={["mundo", "america_norte", "esperance"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

// traza de la órbita de Skylab (inclinación 50°), ascendente, que pasa por «por» (la última pasó por Esperance)
const traza = (por: LonLat, desde = -180, hasta = 180, inc = 50): LonLat[] => {
  const i = (inc * Math.PI) / 180;
  const u0 = Math.asin(Math.sin((por[1] * Math.PI) / 180) / Math.sin(i));
  const lon0 = por[0] - (Math.atan2(Math.cos(i) * Math.sin(u0), Math.cos(u0)) * 180) / Math.PI;
  const n = Math.round((hasta - desde) / 3);
  return Array.from({ length: n + 1 }, (_, j) => {
    const u = u0 + ((desde + j * 3) * Math.PI) / 180;
    const lat = (Math.asin(Math.sin(i) * Math.sin(u)) * 180) / Math.PI;
    const lon = lon0 + (Math.atan2(Math.cos(i) * Math.sin(u), Math.cos(u)) * 180) / Math.PI;
    return [((lon + 540) % 360) - 180, lat] as LonLat;
  });
};
const ULTIMA = traza(ESPERANCE, -75, 0); // del sur de África a Esperance, sobre el océano Índico
const ORBITA = traza([-60, 0], -180, 540); // vuelta y media alrededor del mundo

// franja 50° N – 50° S en trozos de 45° (cada polígono, menor que un hemisferio)
const BANDA = Array.from({ length: 8 }, (_, i) => {
  const a = -180 + i * 45;
  const b = a + 45;
  const borde: LonLat[] = [];
  for (let x = a; x <= b; x += 5) borde.push([x, -50]);
  for (let x = b; x >= a; x -= 5) borde.push([x, 50]);
  borde.push(borde[0]);
  return borde;
});
const paralelo = (lat: number): LonLat[] => Array.from({ length: 73 }, (_, i) => [-180 + i * 5, lat] as LonLat);

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = G(interpolate(f, [0, e.dur], [10, 95], clamp), -5, 1.05, 960);
    const ca = e.en("caer.");
    const t = interpolate(f, [0, e.dur], [0, 1], clamp);
    const x = 140 + t * 800;
    const y = 520 + Math.sin(t * 3.2) * 60 + t * 120;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <Svg>
          {f >= ca - 30 && <Fuego x={x} y={y} ang={20} s={k(f, ca - 30, 20)} f={f} largo={300} />}
          <Estacion x={x} y={y} s={0.7} tipo="skylab" giro={-10 + f * 0.5} quemada={k(f, ca - 20, 40) * 0.6} />
        </Svg>
        <Linea f={f} inicio={4} texto="Cayendo del cielo" y={1340} tam={56} />
        <Titular f={f} inicio={e.en("77") - 4} texto="77 TONELADAS" y={1450} tam={110} />
        <Caja f={f} inicio={e.en("nadie") - 4} texto="¿Dónde caerá?" y={1600} fondo={ROJO_CAJA} tam={56} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  lanzamiento: ({ f }) => {
    const e = esc.lanzamiento;
    const fl = e.en("Florida");
    const cam = camino(f, 0, fl + 10, P(-92, 34, 1.9, 880), P(-81.5, 28.4, 9, 900));
    const [cx, cy] = pt(cam, KSC);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={KSC} nombre="Cabo Cañaveral" nota="14 mayo 1973" f={f} inicio={fl - 2} lado="izq" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          <Cohete x={cx} y={cy - 70} f={f} t={k(f, e.en("1973.") - 10, 50)} s={0.9} />
        </Svg>
        <Titular f={f} inicio={e.en("Skylab:") - 4} texto="SKYLAB" y={1300} tam={120} />
        <Caja f={f} inicio={e.en("primera") - 2} texto="1ª estación espacial de EE. UU." y={1480} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  tripulaciones: ({ f }) => {
    const e = esc.tripulaciones;
    const cam = G(-40, 15, 1.05, 860);
    const tr = e.en("Tres");
    const ba = e.en("bajando");
    const t = interpolate(f, [0, e.dur], [0.33, 0.47], clamp);
    const p = enRuta(cam, ORBITA, t);
    const baja = k(f, ba - 6, 40);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Trazado d={trazo({ type: "LineString", coordinates: ORBITA }) ?? ""} t={k(f, 0, 40)} color="#ffd54f" ancho={4} brillo />}
        </Mapa>
        <Vineta />
        <Svg>
          {p && <Estacion x={p.x} y={p.y - 60 + baja * 50} s={0.45} tipo="skylab" giro={p.ang} />}
          {[0, 1, 2].map((i) => {
            const s = k(f, tr - 4 + i * 6, 10) * (1 - k(f, e.en("vacia") - 4, 12) * 0.6);
            return s > 0 ? <Casco key={i} x={360 + i * 180} y={1250} s={s * 0.95} /> : null;
          })}
        </Svg>
        <Linea f={f} inicio={tr} texto="3 tripulaciones · 1973-1974" y={1380} tam={54} />
        <Caja f={f} inicio={e.en("vacia") - 2} texto="Después, vacía" y={1490} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Caja f={f} inicio={ba - 2} texto="Cada vez más baja ↓" y={1610} fondo={ROJO_CAJA} tam={48} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  sol: ({ f }) => {
    const e = esc.sol;
    const cam = G(-20, 10, 1.0, 1000);
    const so = e.en("Sol");
    const at = e.en("atmosfera");
    const R = 450;
    const halo = k(f, at - 6, 30);
    // Skylab da vueltas cada vez más pegada a la Tierra
    const a = f * 0.05;
    const r = R + 190 - halo * 120;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Svg>
          <circle cx={540} cy={1000} r={R + 30 + halo * 50} fill="none" stroke="#7fd3ff" strokeWidth={20 + halo * 60} opacity={0.18 + halo * 0.3} />
          <Sol x={170} y={540} f={f} r={70} s={k(f, so - 6, 14) * (1 + 0.06 * Math.sin(f * 0.3))} />
          <Estacion x={540 + Math.cos(a) * r} y={1000 - Math.abs(Math.sin(a)) * r * 0.95} s={0.4} tipo="skylab" giro={(a * 180) / Math.PI + 90} quemada={halo * 0.5} />
        </Svg>
        <Vineta />
        <Caja f={f} inicio={so - 2} texto="El Sol más activo de lo previsto" y={1580} fondo={AZUL_CAJA} tam={44} giro={-2} />
        <Sello f={f} inicio={e.en("salvarla.") - 4} texto="Sin rescate" x={540} y={1720} tam={60} giro={-5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  orbita: ({ f }) => {
    const e = esc.orbita;
    const cam = G(interpolate(f, [0, e.dur], [-30, 40], clamp), 10, 0.98, 900);
    const or = e.en("orbita");
    const mu = e.en("mundo");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={BANDA.map((poligono) => ({ poligono, color: "255,112,67", opacidad: k(f, mu - 8, 16) * 0.85 }))} />
              {[50, -50].map((lat) => (
                <Trazado key={lat} d={trazo({ type: "LineString", coordinates: paralelo(lat) }) ?? ""} t={k(f, or - 4, 24)} color="#fff" ancho={4} discontinuo />
              ))}
              <Trazado d={trazo({ type: "LineString", coordinates: ORBITA }) ?? ""} t={k(f, or - 6, 50)} color="#ffd54f" ancho={4} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={or} texto="Entre los paralelos 50° N y 50° S" y={1360} tam={50} />
        <Titular f={f} inicio={mu - 4} texto={"¿DÓNDE\nCAERÁ?"} y={1460} tam={100} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  reentrada: ({ f }) => {
    const e = esc.reentrada;
    const cam = camino(f, 0, 40, G(40, 10, 0.98, 900), G(88, -38, 1.55, 860));
    const ju = e.en("julio");
    const ind = e.en("Indico.");
    const t = interpolate(f, [ju - 10, e.dur + 30], [0, 0.85], clamp);
    const p = enRuta(cam, ULTIMA, t);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ULTIMA }) ?? ""} t={k(f, ju - 14, 30)} color="#ffd54f" ancho={5} discontinuo />
              <Rotulo cam={cam} ll={[80, -22]} texto="Océano Índico" f={f} inicio={ind - 6} tam={52} />
              <Rotulo cam={cam} ll={[133, -25]} texto="Australia" f={f} inicio={ind + 6} tam={46} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>{p && f >= ju - 10 && <Fuego x={p.x} y={p.y} ang={p.ang} s={0.9} f={f} largo={280} />}</Svg>
        <Anio f={f} inicio={e.en("11") - 4} texto="11 julio 1979" y={1330} />
        <Caja f={f} inicio={e.en("atmosfera") - 2} texto="Entra en la atmósfera" y={1470} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  australia: ({ f }) => {
    const e = esc.australia;
    const au = e.en("Australia,");
    const es = e.en("Esperance.");
    const cam = camino(f, 0, au + 20, P(118, -30, 3.2, 860), P(122.2, -33, 12, 860));
    const t = interpolate(f, [e.en("romperse...") - 10, au + 10], [0, 1], clamp);
    const p = enRuta(cam, RESTOS, t);
    const pedazos = Array.from({ length: 40 }, (_, i) => {
      const u = (i + 0.5) / 40;
      const q = enRuta(cam, RESTOS, u * 0.95 + 0.04);
      const lado = Math.sin(i * 12.9898) * 24;
      return q && u <= t ? <rect key={i} x={q.x + lado * 0.6} y={q.y + lado} width={9} height={7} fill="#ffcc80" stroke="#4e2a00" strokeWidth={2} transform={`rotate(${i * 37} ${q.x} ${q.y})`} /> : null;
    });
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: RESTOS }) ?? ""} t={t} color="#ff7043" ancho={10} brillo />
              <Ciudad cam={cam} ll={ESPERANCE} nombre="Esperance" f={f} inicio={es - 4} lado="izq" tam={34} />
              <Ciudad cam={cam} ll={BALLADONIA} nombre="Balladonia" f={f} inicio={es + 4} lado="der" tam={30} />
              <Ciudad cam={cam} ll={RAWLINNA} nombre="Rawlinna" f={f} inicio={es + 10} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          {pedazos}
          {p && t < 1 && <Fuego x={p.x} y={p.y} ang={p.ang} s={0.8} f={f} largo={240} />}
        </Svg>
        <Caja f={f} inicio={au - 4} texto="Restos sobre Australia" y={1360} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  multa: ({ f }) => {
    const e = esc.multa;
    const cam = camino(f, 0, 40, P(122.2, -33, 12, 860), P(121.95, -33.4, 17, 700));
    const ci = e.en("400");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={ESPERANCE} nombre="Esperance" f={f} inicio={0} lado="izq" tam={34} />}</Mapa>
        <Vineta />
        <Svg>
          <Papel x={560} y={1130} f={f} inicio={ci - 8} tipo="multa" lineas={["400 $", "por tirar basura", "a: NASA"]} />
        </Svg>
        <Caja f={f} inicio={e.en("heridos,") - 4} texto="Ningún herido" y={1400} fondo="#2e7d32" tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  periodico: ({ f }) => {
    const e = esc.periodico;
    const cam = camino(f, 0, 40, G(122, -30, 1.4, 860), G(-178, 2, 0.98, 860));
    const sa = e.en("San");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={SF} nombre="San Francisco" f={f} inicio={sa - 2} lado="izq" tam={32} />
              <Ciudad cam={cam} ll={ESPERANCE} nombre="Esperance" f={f} inicio={0} lado="der" tam={30} />
              <Rotulo cam={cam} ll={[-160, 8]} texto="Océano Pacífico" f={f} inicio={8} tam={46} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          <Papel x={600} y={1320} f={f} inicio={e.en("10.000") - 8} tipo="periodico" lineas={["10.000 $", "por un trozo de Skylab"]} giro={3} />
        </Svg>
        <Creditos />
      </AbsoluteFill>
    );
  },

  chico: ({ f }) => {
    const e = esc.chico;
    const cam = G(-178, 2, 0.98, 860);
    const pa = e.en("Pacifico");
    const ruta = denso(ESPERANCE, SF, 60);
    const t = interpolate(f, [pa - 20, e.dur], [0, 1], clamp);
    const p = enRuta(cam, ruta, t);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ruta }) ?? ""} t={t} color="#fff" ancho={5} />
              <Ciudad cam={cam} ll={SF} nombre="San Francisco" f={f} inicio={0} lado="izq" tam={32} />
              <Ciudad cam={cam} ll={ESPERANCE} nombre="Esperance" f={f} inicio={0} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>{p && t > 0 && <Avion x={p.x} y={p.y} ang={p.ang} s={0.9} />}</Svg>
        <Titular f={f} inicio={e.en("17") - 4} texto="17 AÑOS" y={1320} tam={110} />
        <Caja f={f} inicio={e.en("gano") + 4} texto="Se llevó los 10.000 $" y={1490} fondo="#2e7d32" tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  radio: ({ f }) => {
    const e = esc.radio;
    const cam = camino(f, 0, 40, P(-125, 36, 3.2, 820), P(-118.5, 35.2, 11, 760));
    const ra = e.en("radio");
    const pa = e.en("pago", 2);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Rotulo cam={cam} ll={[-120.5, 37.4]} texto="California" f={f} inicio={e.en("California") - 6} tam={48} />
              <Ciudad cam={cam} ll={BARSTOW} nombre="Barstow" f={f} inicio={ra - 4} lado="der" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          <Papel x={330} y={1180} f={f} inicio={4} tipo="multa" lineas={["400 $", "por tirar basura", "a: NASA"]} giro={-6} s={0.8} sello="PAGADA" selloEn={pa} />
          <Radio x={790} y={1180} f={f} inicio={ra - 6} s={0.9} />
        </Svg>
        <Anio f={f} inicio={e.en("2009") - 4} texto="2009" y={1450} />
        <Caja f={f} inicio={pa} texto="Con dinero de sus oyentes" y={1580} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = G(interpolate(f, [0, e.dur], [100, 140], clamp), -25, 1.15, 900);
    const [ex, ey] = pt(cam, ESPERANCE);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <Svg>
          <Pulso x={ex} y={ey} f={f} color="#ff7043" />
          <Estacion x={790} y={560} s={0.6} tipo="skylab" giro={-12 + f * 0.3} />
        </Svg>
        <Titular f={f} inicio={2} texto="SKYLAB" y={1330} tam={110} />
        <Caja f={f} inicio={e.en("Comenta.") - 6} texto="¿Y si cae en tu jardín? Comenta" y={1480} fondo={ROJO_CAJA} tam={48} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
