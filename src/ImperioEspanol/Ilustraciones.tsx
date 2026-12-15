import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { geoPath } from "d3-geo";
import { CamaraT, Tierra } from "../comun/Tierra";
import { AZUL, Caja, Ciudad, Creditos, FlechaG, Linea, NARANJA, Paises, Rotulo, Sello, Titular, Zona } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { Anio, camino, clamp, cw, EnRuta, k, P, Vineta } from "../MarcoPolo/Piezas";

// El Imperio español: territorios en rojo (países actuales + zonas a mano), Portugal y su imperio en morado (1580).
const ORO = "#f2c230";
const MORADO = "123,40,170";
const NARANJA_CAJA = "#d9773a";
const VERDE_CAJA = "#156e46";

const ESPANA = ["Spain"];
const MEXICO_CA = ["Mexico", "Guatemala", "Honduras", "El Salvador", "Nicaragua", "Costa Rica", "Panama"];
const CARIBE = ["Cuba", "Dominican Rep.", "Puerto Rico", "Trinidad and Tobago"];
const SUR = ["Colombia", "Venezuela", "Ecuador", "Peru", "Bolivia", "Chile", "Argentina", "Paraguay", "Uruguay"];
const INCAS = ["Peru", "Ecuador", "Bolivia"];
const ASIA = ["Philippines", "Guam", "N. Mariana Is."];
const AMERICA = [...MEXICO_CA, ...CARIBE, ...SUR];
const TODO = [...ESPANA, ...AMERICA, ...ASIA, "Eq. Guinea"];
const PORTUGAL = ["Portugal", "Brazil", "Angola", "Mozambique", "Guinea-Bissau", "Cabo Verde", "Timor-Leste"];
const NORTEAMERICA = ["United States of America", "Mexico"];
const PAISES_BAJOS = ["Netherlands", "Belgium", "Luxembourg"];

// zonas a mano (se recortan con la costa): Nueva España al norte del río Bravo + Luisiana, y las Floridas
const NORTE: LonLat[] = cw([
  [-127, 40], [-124.4, 42], [-111, 42], [-111, 46], [-104, 49], [-95, 49], [-95, 47.5], [-91, 45], [-91, 42], [-89.5, 37],
  [-90.5, 33], [-91.2, 31], [-89.6, 30.2], [-89, 28], [-97, 25.5], [-97.2, 25.9], [-106, 31.6], [-117.1, 32.5], [-120, 30],
]);
const FLORIDA: LonLat[] = cw([[-91.2, 31.0], [-81.4, 30.7], [-79.6, 30.8], [-79.3, 25], [-81.8, 24.0], [-85, 29.2], [-89.6, 29.6]]);
const NAPOLES: LonLat[] = cw([[13.0, 41.25], [13.9, 42.9], [15.8, 42.4], [19.5, 40.2], [17, 36.4], [12, 36.4], [12, 38.3], [12.8, 40.6]]);
const CERDENA: LonLat[] = cw([[7.8, 41.4], [10.1, 41.4], [10.1, 38.7], [7.8, 38.7]]);
const MILAN: LonLat[] = cw([[8.5, 46.3], [9.5, 46.4], [10.5, 45.6], [10.3, 45.0], [9.2, 44.7], [8.5, 45.0], [8.4, 45.7]]);
const FRANCO_CONDADO: LonLat[] = cw([[5.2, 47.8], [6.9, 47.6], [7.0, 46.9], [6.1, 46.2], [5.3, 46.3]]);
const capa = (poligono: LonLat[], color = NARANJA, opacidad?: number) => ({ poligono, color, opacidad });

export const L: Record<string, LonLat> = {
  palos: [-6.9, 37.23],
  canarias: [-15.4, 28.1],
  sansalvador: [-74.5, 24.05],
  veracruz: [-96.13, 19.18],
  tenochtitlan: [-99.13, 19.43],
  tumbes: [-80.45, -3.57],
  cajamarca: [-78.5, -7.16],
  cuzco: [-71.97, -13.53],
  acapulco: [-99.9, 16.85],
  manila: [120.98 - 360, 14.6], // al oeste de Acapulco, cruzando el Pacífico
  madrid: [-3.7, 40.42],
  lisboa: [-9.14, 38.72],
  napoles: [14.25, 40.85],
  palermo: [13.36, 38.12],
  milan: [9.19, 45.46],
  bruselas: [4.35, 50.85],
  habana: [-82.38, 23.13],
  sanjuan: [-66.1, 18.45],
};

const R_COLON: LonLat[] = [L.palos, [-11, 32], L.canarias, [-30, 27.5], [-50, 26.5], [-65, 25.2], L.sansalvador];
const R_CORTES: LonLat[] = [[-91, 20.5], [-94.5, 19.6], L.veracruz, [-97.4, 19.5], L.tenochtitlan];
const R_PIZARRO: LonLat[] = [[-79.9, 1.5], [-80.6, -1.8], L.tumbes, [-79.6, -5.5], L.cajamarca, [-76.6, -10], [-74, -12.6], L.cuzco];
const R_GALEON: LonLat[] = [L.acapulco, [-110, 14], [-130, 13], [-160, 13], [-190, 13.3], [-215, 13.4], [-230, 13.8], L.manila];

// vistas
const MUNDO = P(2, 12, 0.46, 1000);
const PACIFICO = P(-168, 14, 0.8, 1000);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="dibujo" fronteras={0.4} fuentes={["mundo", "europa", "america_norte", "sudamerica", "asia"]} {...props} />
);

// el imperio entero (hacia 1790), con las zonas dibujadas a mano
const Imperio: React.FC<{ trazo: ReturnType<typeof geoPath>; cam: CamaraT; f: number; inicio: number; sinAmerica?: boolean }> = ({
  trazo,
  cam,
  f,
  inicio,
  sinAmerica,
}) => {
  const op = interpolate(f, [inicio, inicio + 10], [0, 1], clamp);
  return (
    <>
      {!sinAmerica && <Zona trazo={trazo} cam={cam} recorte={NORTEAMERICA} capas={[capa(NORTE, NARANJA, op), capa(FLORIDA, NARANJA, op)]} />}
      <Paises trazo={trazo} nombres={sinAmerica ? [...ESPANA, ...ASIA, "Cuba", "Puerto Rico"] : TODO} color={NARANJA} f={f} inicio={inicio} />
    </>
  );
};

// en las vistas del mundo la Antártida (blanca) queda bajo los títulos: se oscurece la parte de abajo
const Banda = () => <AbsoluteFill style={{ background: "linear-gradient(rgba(6,16,34,0) 58%, rgba(6,16,34,0.78) 74%, rgba(6,16,34,0.85) 100%)" }} />;

// sol con rayos (SVG)
const Sol: React.FC<{ x: number; y: number; f: number; r?: number }> = ({ x, y, f, r = 46 }) => (
  <g transform={`translate(${x} ${y}) rotate(${f * 1.5})`} style={{ filter: "drop-shadow(0 0 24px rgba(255,210,60,0.9))" }}>
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M ${-r * 0.22} ${-r * 1.15} L 0 ${-r * 1.75} L ${r * 0.22} ${-r * 1.15} Z`} fill="#ffcf2e" transform={`rotate(${i * 30})`} />
    ))}
    <circle r={r} fill="#ffd94a" stroke="#f0a400" strokeWidth={5} />
  </g>
);

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(2, 12, 0.5, 1000), MUNDO);
    const so = e.en("sol");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Imperio trazo={trazo} cam={cam} f={f} inicio={e.en("imperio") - 6} />
              {f >= so - 4 && <Sol x={540} y={520} f={f} r={40 * Math.min(1, (f - so + 4) / 8)} />}
            </>
          )}
        </Mapa>
        <Vineta />
        <Banda />
        <Linea f={f} inicio={2} texto="Durante siglos..." y={240} tam={60} />
        <Titular f={f} inicio={e.en("imperio")} texto={"EL IMPERIO\nESPAÑOL"} y={1300} tam={120} />
        <Caja f={f} inicio={so} texto="Nunca se ponía el sol" y={1620} fondo={NARANJA_CAJA} tam={56} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  colon: ({ f }) => {
    const e = esc.colon;
    const cam = camino(f, 0, e.dur, P(-42, 28, 1.12, 1000), P(-44, 27, 1.2, 1000));
    const co = e.en("Colon");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={ESPANA} color={NARANJA} f={f} inicio={0} />
              <FlechaG cam={cam} ruta={R_COLON} t={k(f, co - 10, e.en("America") - co + 14)} color={ORO} grosor={11} />
              <EnRuta cam={cam} ruta={R_COLON} t={k(f, co - 10, e.en("America") - co + 14)} f={f} tipo="barco" escala={0.7} />
              <Ciudad cam={cam} ll={L.palos} nombre="Palos" f={f} inicio={co - 10} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={L.sansalvador} nombre="América" f={f} inicio={e.en("America")} lado="izq" tam={36} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={co} texto="CRISTÓBAL COLÓN" y={1300} tam={92} />
        <Caja f={f} inicio={e.en("Catolicos")} texto="Reyes Católicos" y={1460} fondo={VERDE_CAJA} tam={50} giro={-2} />
        <Anio f={f} inicio={e.en("1492")} texto="1492" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  cortes: ({ f }) => {
    const e = esc.cortes;
    const cam = camino(f, 0, e.dur, P(-60, 22, 1.6, 1000), P(-97, 20, 4.4, 1000));
    const co = e.en("Cortes");
    const az = e.en("conquisto");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={[...ESPANA, "Cuba", "Dominican Rep.", "Puerto Rico"]} color={NARANJA} f={f} inicio={-30} />
              <Paises trazo={trazo} nombres={["Mexico"]} color={NARANJA} f={f} inicio={az} />
              <FlechaG cam={cam} ruta={R_CORTES} t={k(f, co - 4, az - co + 10)} color={ORO} grosor={12} />
              <Ciudad cam={cam} ll={L.tenochtitlan} nombre="Tenochtitlan" f={f} inicio={az - 4} lado="izq" tam={36} salvada={az + 6} nota="hoy Ciudad de México" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={co} texto={"HERNÁN\nCORTÉS"} y={1290} tam={108} />
        <Sello f={f} inicio={az + 4} texto="Aztecas" x={540} y={1600} tam={66} giro={-7} />
        <Anio f={f} inicio={e.en("1521")} texto="1521" y={1770} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  pizarro: ({ f }) => {
    const e = esc.pizarro;
    const cam = camino(f, 0, e.dur, P(-97, 20, 4.4, 1000), P(-75, -8, 3.4, 1000));
    const pi = e.en("Pizarro");
    const inc = e.en("tomo");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={[...MEXICO_CA.slice(0, 1), "Cuba"]} color={NARANJA} f={f} inicio={-30} />
              <Paises trazo={trazo} nombres={INCAS} color={NARANJA} f={f} inicio={inc} />
              <FlechaG cam={cam} ruta={R_PIZARRO} t={k(f, pi - 4, inc - pi + 16)} color={ORO} grosor={11} />
              <Ciudad cam={cam} ll={L.cajamarca} nombre="Cajamarca" f={f} inicio={pi + 6} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={L.cuzco} nombre="Cuzco" f={f} inicio={inc - 4} lado="der" tam={36} salvada={inc + 6} nota="capital inca" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={pi} texto={"FRANCISCO\nPIZARRO"} y={1300} tam={104} />
        <Sello f={f} inicio={inc + 4} texto="Incas" x={540} y={1600} tam={66} giro={-7} />
        <Anio f={f} inicio={e.en("1533")} texto="1533" y={1770} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  galeon: ({ f }) => {
    const e = esc.galeon;
    const cam = camino(f, 0, e.dur * 0.45, P(-75, -8, 3.4, 1000), PACIFICO);
    const ga = e.en("galeones");
    const t = k(f, ga - 4, e.dur - ga - 6);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Imperio trazo={trazo} cam={cam} f={f} inicio={-30} />
              <FlechaG cam={cam} ruta={R_GALEON} t={t} color={ORO} grosor={10} />
              <EnRuta cam={cam} ruta={R_GALEON} t={t} f={f} tipo="barco" escala={0.75} />
              <Ciudad cam={cam} ll={L.acapulco} nombre="Acapulco" f={f} inicio={e.en("Mexico")} lado="izq" tam={32} />
              <Ciudad cam={cam} ll={L.manila} nombre="Manila" f={f} inicio={e.en("Filipinas") - 4} lado="der" tam={34} />
              <Rotulo cam={cam} ll={[-165, -12]} texto="Océano Pacífico" f={f} inicio={e.en("Pacifico")} tam={46} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={ga} texto="Galeón de Manila" y={1460} fondo={NARANJA_CAJA} tam={56} giro={-3} />
        <Linea f={f} inicio={ga + 12} texto="250 años cruzando el océano" y={1550} tam={42} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  filipinas: ({ f }) => {
    const e = esc.filipinas;
    const cam = camino(f, 0, e.dur, PACIFICO, P(122, 11.5, 5.0, 900));
    const fe = e.en("Felipe");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={ASIA} color={NARANJA} f={f} inicio={-30} />
              <Ciudad cam={cam} ll={[120.98, 14.6]} nombre="Manila" f={f} inicio={0} lado="izq" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={e.en("islas")} texto="Las Filipinas, por..." y={1300} tam={54} />
        <Titular f={f} inicio={fe} texto="FELIPE II" y={1380} tam={130} />
        <Caja f={f} inicio={fe + 10} texto="Rey de España (1556-1598)" y={1600} fondo={VERDE_CAJA} tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  portugal: ({ f }) => {
    const e = esc.portugal;
    const cam = camino(f, 0, e.dur * 0.5, P(122, 11.5, 5.0, 900), MUNDO);
    const po = e.en("Portugal");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Imperio trazo={trazo} cam={cam} f={f} inicio={-30} />
              <Paises trazo={trazo} nombres={["Portugal"]} color={MORADO} f={f} inicio={po - 4} />
              {PORTUGAL.slice(1).map((n, i) => (
                <Paises key={n} trazo={trazo} nombres={[n]} color={MORADO} f={f} inicio={e.en("heredo") + i * 4} />
              ))}
            </>
          )}
        </Mapa>
        <Vineta />
        <Banda />
        <Caja f={f} inicio={po} texto="+ Portugal y su imperio" y={1300} fondo="#5b1f86" tam={54} giro={-2} />
        <Linea f={f} inicio={e.en("heredo")} texto="Felipe II, rey de los dos" y={1400} tam={44} />
        <Anio f={f} inicio={e.en("1580")} texto="1580" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  europa: ({ f }) => {
    const e = esc.europa;
    const cam = camino(f, 0, e.dur * 0.4, MUNDO, P(6, 44.5, 3.9, 980));
    const na = e.en("Napoles");
    const si = e.en("Sicilia");
    const mi = e.en("Milan");
    const pb = e.en("Paises");
    const op = (i: number) => interpolate(f, [i, i + 10], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={ESPANA} color={NARANJA} f={f} inicio={-30} />
              <Paises trazo={trazo} nombres={["Portugal"]} color={MORADO} f={f} inicio={-30} />
              <Zona
                trazo={trazo}
                cam={cam}
                capas={[capa(NAPOLES, NARANJA, op(na - 4)), capa(CERDENA, NARANJA, op(si - 4)), capa(MILAN, NARANJA, op(mi - 4)), capa(FRANCO_CONDADO, NARANJA, op(pb - 4))]}
              />
              <Paises trazo={trazo} nombres={PAISES_BAJOS} color={NARANJA} f={f} inicio={pb - 4} />
              <Ciudad cam={cam} ll={L.madrid} nombre="Madrid" f={f} inicio={0} lado="der" tam={30} />
              <Ciudad cam={cam} ll={L.napoles} nombre="Nápoles" f={f} inicio={na} lado="der" tam={32} />
              <Ciudad cam={cam} ll={L.palermo} nombre="Sicilia" f={f} inicio={si} lado="izq" tam={32} />
              <Ciudad cam={cam} ll={L.milan} nombre="Milán" f={f} inicio={mi} lado="der" tam={32} />
              <Ciudad cam={cam} ll={L.bruselas} nombre="Países Bajos" f={f} inicio={pb} lado="izq" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={na - 6} texto="También en Europa" y={1560} fondo={NARANJA_CAJA} tam={54} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  sol: ({ f }) => {
    const e = esc.sol;
    const cam = MUNDO;
    // la noche barre el mapa de este a oeste, pero siempre queda un trozo del imperio al sol
    const ancho = 560;
    const xNoche = interpolate(f, [0, e.dur], [1300, -700]);
    const so = e.en("sol");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Imperio trazo={trazo} cam={cam} f={f} inicio={-30} />
              <defs>
                <linearGradient id="noche" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="rgba(8,14,40,0)" />
                  <stop offset="0.25" stopColor="rgba(8,14,40,0.62)" />
                  <stop offset="0.75" stopColor="rgba(8,14,40,0.62)" />
                  <stop offset="1" stopColor="rgba(8,14,40,0)" />
                </linearGradient>
              </defs>
              <rect x={xNoche} y={0} width={ancho} height={1920} fill="url(#noche)" />
              <Sol x={540} y={470} f={f} r={44} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Banda />
        <Titular f={f} inicio={e.en("nunca")} texto={"NUNCA SE PONÍA\nEL SOL"} y={1300} tam={100} />
        <Sello f={f} inicio={so + 4} texto="Siempre de día en algún sitio" x={540} y={1580} tam={34} giro={-4} color="#c62828" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  maximo: ({ f }) => {
    const e = esc.maximo;
    const cam = camino(f, 0, e.dur, MUNDO, P(-30, 12, 0.5, 1000));
    const mi = e.en("millones");
    const n = Math.round(interpolate(f, [e.en("13") - 6, mi + 6], [0, 13.7], clamp) * 10) / 10;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Imperio trazo={trazo} cam={cam} f={f} inicio={-30} />}
        </Mapa>
        <Vineta />
        <Banda />
        <Linea f={f} inicio={e.en("maximo")} texto="En su máximo (hacia 1790)" y={1230} tam={48} />
        <Titular f={f} inicio={e.en("13") - 6} texto={`${n.toLocaleString("es-ES")} MILLONES`} y={1300} tam={104} color={ORO} />
        <Linea f={f} inicio={mi} texto="de kilómetros cuadrados" y={1430} tam={52} />
        <Caja f={f} inicio={mi + 14} texto="Más que toda Europa" y={1600} fondo={NARANJA_CAJA} tam={52} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  independencias: ({ f }) => {
    const e = esc.independencias;
    const cam = camino(f, 0, e.dur * 0.35, P(-30, 12, 0.5, 1000), P(-75, 0, 1.05, 980));
    const a = e.en("1810");
    const b = e.en("independizo") + 10;
    // orden aproximado de las independencias (1810-1825)
    const orden = ["Paraguay", "Venezuela", "Argentina", "Chile", "Colombia", "Mexico", "Guatemala", "Honduras", "El Salvador", "Nicaragua", "Costa Rica", "Panama", "Peru", "Ecuador", "Bolivia", "Uruguay"];
    const paso = (b - a) / orden.length;
    const anio = Math.round(interpolate(f, [a, b], [1810, 1825], clamp));
    const norte = interpolate(f, [a + 5 * paso, a + 6 * paso], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={[...ESPANA, ...ASIA, ...CARIBE, "Eq. Guinea"]} color={NARANJA} f={f} inicio={-30} />
              {AMERICA.filter((n) => !CARIBE.includes(n)).map((n) => {
                const i = orden.indexOf(n);
                const libre = i >= 0 && f >= a + i * paso;
                return <Paises key={n} trazo={trazo} nombres={[n]} color={libre ? AZUL : NARANJA} f={f} inicio={libre ? a + i * paso : -30} />;
              })}
              <Zona
                trazo={trazo}
                cam={cam}
                recorte={NORTEAMERICA}
                capas={[
                  capa(NORTE, NARANJA, 1 - norte),
                  capa(NORTE, AZUL, norte),
                  capa(FLORIDA, NARANJA, interpolate(f, [a + 3 * paso, a + 4 * paso], [1, 0], clamp)),
                ]}
              />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={e.en("independizo")} texto="Independencia" x={540} y={1450} tam={66} giro={-6} color="#1d4f91" />
        <Anio f={f} inicio={a} texto={String(anio)} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  "1898": ({ f }) => {
    const e = esc["1898"];
    const cu = e.en("Cuba");
    const fi = e.en("Filipinas");
    const cam = camino(f, 0, e.dur, P(-75, 0, 1.05, 980), P(-74, 19, 2.4, 980));
    const camFin = camino(f, fi - 14, fi + 4, cam, MUNDO) as CamaraT;
    const c = f >= fi - 14 ? camFin : cam;
    return (
      <AbsoluteFill>
        <Mapa camara={c} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={ESPANA} color={NARANJA} f={f} inicio={-30} />
              {f < cu + 8 && <Paises trazo={trazo} nombres={["Cuba"]} color={NARANJA} f={f} inicio={-30} />}
              {f < e.en("Rico") + 8 && <Paises trazo={trazo} nombres={["Puerto Rico"]} color={NARANJA} f={f} inicio={-30} />}
              {f < fi + 8 && <Paises trazo={trazo} nombres={ASIA} color={NARANJA} f={f} inicio={-30} />}
              <Ciudad cam={c} ll={L.habana} nombre="Cuba" f={f} inicio={cu - 4} lado="der" tam={34} hundida={cu + 6} />
              <Ciudad cam={c} ll={L.sanjuan} nombre="Puerto Rico" f={f} inicio={e.en("Puerto") - 4} lado="der" tam={34} hundida={e.en("Rico") + 6} />
              <Ciudad cam={c} ll={[120.98, 14.6]} nombre="Filipinas" f={f} inicio={fi - 4} lado="izq" tam={34} hundida={fi + 6} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("ultimas")} texto="Las últimas colonias" y={1430} fondo="rgba(14,16,22,0.92)" tam={50} />
        <Anio f={f} inicio={e.en("1898")} texto="1898" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, MUNDO, P(-20, 12, 0.5, 1000));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Imperio trazo={trazo} cam={cam} f={f} inicio={-30} />}
        </Mapa>
        <Vineta />
        <Banda />
        <Linea f={f} inicio={2} texto="¿Tu país formó parte" y={1240} tam={64} />
        <Titular f={f} inicio={10} texto="DE ESTE IMPERIO?" y={1320} tam={100} />
        <Caja f={f} inicio={e.en("Comenta")} texto="Comenta" y={1640} fondo={NARANJA_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
