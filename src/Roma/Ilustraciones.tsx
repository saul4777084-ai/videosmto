import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { CamaraT, mezclarT, Tierra } from "../comun/Tierra";
import { Caja, Capa, Ciudad, Creditos, Linea, LineaG, NARANJA, Rotulo, Sello, Titular, Zona } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";

// Aspecto de Napoleón: mapa dibujado (tierra verde, mar azul), Roma en rojo, Cartago en morado, el Imperio de Oriente en
// morado; etiquetas azul marino, años dorados con letra serif, chips y sellos. Fronteras aproximadas, recortadas con la costa.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.inOut(Easing.cubic);
const ROMA = NARANJA; // rojo
const CARTAGO = "123,40,170"; // morado
const ORIENTE = "123,40,170";
const GRIS = "90,90,90";
const NARANJA_CAJA = "#d9773a";
const P = (lon: number, lat: number, zoom: number, y = 1010): CamaraT => ({ lon, lat, zoom, y, plana: true });
const camino = (f: number, desde: number, hasta: number, a: CamaraT, b: CamaraT) => mezclarT(a, b, interpolate(f, [desde, hasta], [0, 1], { ...clamp, easing: suave }));
const k = (f: number, desde: number, dur = 30) => interpolate(f, [desde, desde + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

const Vineta = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />;
const Anio: React.FC<{ f: number; inicio: number; texto: string; y?: number; x?: number }> = ({ f, inicio, texto, y = 1640, x = 540 }) => (
  <Caja f={f} inicio={inicio} texto={texto} y={y} x={x} tam={72} />
);

// ---------- territorios (aproximados) ----------
// los anillos se ponen en sentido horario (lo que espera d3-geo) aunque se escriban al revés
const area = (p: LonLat[]) => p.reduce((s, [x1, y1], i) => {
  const [x2, y2] = p[(i + 1) % p.length];
  return s + (x1 * y2 - x2 * y1);
}, 0);
const cw = (p: LonLat[]): LonLat[] => (area(p) > 0 ? [...p].reverse() : p);

// recorta un polígono por un meridiano (Sutherland–Hodgman): "oeste" se queda con lon <= m
const cortar = (p: LonLat[], m: number, lado: "oeste" | "este"): LonLat[] => {
  const dentro = ([x]: LonLat) => (lado === "oeste" ? x <= m : x >= m);
  const out: LonLat[] = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i];
    const b = p[(i + 1) % p.length];
    const da = dentro(a);
    const db = dentro(b);
    if (da) out.push(a);
    if (da !== db) {
      const t = (m - a[0]) / (b[0] - a[0]);
      out.push([m, a[1] + t * (b[1] - a[1])]);
    }
  }
  return cw(out);
};

const ITALIA = cw([[9.8, 44.2], [12.6, 44.2], [13.8, 43.5], [16, 42.2], [18.9, 40.3], [18.6, 39.6], [16.8, 37.8], [15.75, 37.9], [15.7, 38.3], [15.9, 38.7], [14.5, 40], [12, 41.2], [10.2, 42.8], [9.8, 44.2]]);
const CISALPINA = cw([[6.8, 44.2], [6.9, 46.0], [8.5, 46.5], [10.5, 46.6], [12.4, 46.6], [13.8, 45.7], [12.6, 44.2], [9.8, 44.2], [6.8, 44.2]]);
const SICILIA = cw([[12.2, 38.35], [15.6, 38.32], [15.66, 37.9], [15.3, 36.5], [12.2, 37.5]]);
const CERDENA = cw([[8, 43.1], [9.7, 43.1], [9.9, 38.8], [8.2, 38.8]]);
const HISPANIA_146 = cw([[3.4, 42.6], [0.5, 42.0], [-1.5, 40.5], [-4, 38.8], [-6.5, 38.0], [-7.4, 37.2], [-6, 36], [-2, 36.6], [0.2, 38.6], [0.5, 40.5], [3.4, 41.6]]);
const AFRICA_146 = cw([[8.5, 37.3], [11.3, 37.3], [11.2, 35.2], [10.2, 34.8], [8.6, 35.5]]);
const GRECIA_146 = cw([[19.3, 42.0], [21, 42.3], [23, 42.0], [24.5, 41.6], [26.3, 41.0], [26.5, 40.4], [24, 37.5], [22.5, 36.3], [21, 37.5], [19.3, 40.0]]);
const HISPANIA = cw([[-10, 44], [-1.8, 43.45], [0.5, 42.7], [3.3, 42.45], [3.6, 41.5], [0.5, 40], [0.2, 38.6], [-2, 36.6], [-5.6, 35.95], [-7.5, 37], [-9.6, 37], [-10, 39]]);
const GALIA = cw([[-5, 48.5], [2, 51.2], [4.5, 51.8], [6.1, 51.6], [7, 50.5], [8.2, 49], [7.6, 47.6], [6, 46.2], [6.9, 45], [7.5, 43.8], [3.3, 42.45], [0.5, 42.7], [-1.8, 43.45], [-1.5, 46], [-5, 48.5]]);
const EGIPTO = cw([[25, 31.6], [32.3, 31.3], [34.2, 31.3], [34.9, 29.5], [33.5, 28], [35.5, 23.5], [33, 22.5], [30, 24], [29, 26], [27, 28.5], [25, 30]]);
// cartagineses hacia 264 a. C.: Túnez y Tripolitania, la costa argelina, el oeste de Sicilia, Cerdeña, Córcega y el sur de Hispania
const CARTAGO_264: LonLat[][] = (
  [
  [[8.3, 37.3], [11.3, 37.3], [11.2, 33.6], [13, 32.9], [15.3, 32.2], [15.3, 31.5], [11, 31.5], [9.5, 33], [8.3, 34.5]],
  [[-2, 35.4], [8.4, 37.2], [8.4, 36.3], [-2, 34.8]],
  [[12.2, 38.3], [13.6, 38.3], [13.8, 37.3], [12.2, 37.6]],
  [[8, 43.1], [9.7, 43.1], [9.9, 38.8], [8.2, 38.8]],
  [[-6.3, 36.95], [-2, 37.2], [0.0, 38.75], [0.4, 38.3], [-2, 36.5], [-5.6, 35.95]],
  ] as LonLat[][]
).map(cw);

// Imperio con Augusto (14 d. C.), sin Britania; sirve también para el 395 (Dacia y Mesopotamia ya se habían perdido)
const AUGUSTO = cw([
  [-10, 44], [-5.5, 48.8], [-2, 49.8], [1.5, 51.0], [4.2, 52.3], [6.2, 51.9], [7, 50.6], [7.6, 49.0], [7.6, 47.6], [9.5, 47.6], [12.5, 48.3], [13.5, 48.5],
  [16.4, 48.2], [17.0, 48.0], [18.8, 47.8], [19.0, 47.0], [18.9, 45.8], [20.5, 44.8], [22.5, 44.6], [25, 43.7], [28.0, 44.1], [28.8, 44.9], [29.7, 45.2],
  [34, 43.6], [38, 41.5], [39.5, 40.5], [38.8, 38.5], [38.3, 36.8], [38.3, 35.5], [37, 33], [35.8, 31.5], [35.5, 29.6], [34.9, 29.5], [33.5, 28],
  [35.5, 23.5], [33, 22.5], [30, 24], [29, 26], [27, 28.5], [25, 30.5], [20, 30.5], [19.5, 30.3], [15, 31], [13, 31.5], [10.5, 32], [9.5, 33.5],
  [8, 34.5], [5, 35.6], [4.5, 36.95], [3, 37.3], [-2, 36.3], [-5.4, 35.95], [-6.5, 36.2], [-9.5, 36.5], [-10, 37],
]);
// máximo con Trajano (117 d. C.): Dacia, Mauritania, Armenia, Mesopotamia y Arabia; Britania hasta el muro de Adriano
export const TRAJANO = cw([
  [-10, 44], [-5.5, 48.8], [-2, 49.8], [1.5, 51.0], [4.2, 52.3], [6.2, 51.9], [7, 50.6], [8.3, 50.2], [9.5, 49.5], [10.5, 48.9], [12, 49.0], [13.5, 48.5],
  [16.4, 48.2], [17, 48], [18.8, 47.8], [19.0, 47.0], [18.9, 45.8], [20.3, 45.0], [21.0, 45.8], [22, 46.6], [23.5, 47.4], [25, 47.3], [25.8, 46.5],
  [26.0, 45.6], [25.2, 45.0], [24.4, 43.7], [26, 43.9], [28, 44.1], [28.8, 44.9], [29.7, 45.2], [34, 43.6], [41.6, 41.6], [44.5, 41.3], [46.5, 40.5],
  [45.5, 38.5], [44.5, 37], [45.5, 34], [47, 32], [48.5, 30.0], [47.5, 29.5], [45, 31], [42, 33.5], [40, 34.5], [38.5, 34.0], [37.5, 32], [37.5, 30],
  [38.2, 27.5], [37, 27], [35.6, 27.5], [35.5, 23.5], [33, 22.5], [30, 24], [29, 26], [27, 28.5], [25, 30.5], [20, 30.5], [19.5, 30.3], [15, 31],
  [13, 31.5], [10.5, 32], [9.5, 33.5], [8, 34], [5, 34.5], [0, 35.0], [-2, 34.6], [-5, 33.5], [-6.8, 33.8], [-9, 34], [-10, 37],
]);
export const BRITANIA = cw([[-6, 50], [2, 51], [1.8, 53], [0, 54.5], [-1.5, 55.1], [-3.1, 55.0], [-5, 54.8], [-5.5, 53.5], [-5.5, 51.5], [-6, 50]]);
const DIVISION = 19.4; // la línea de Teodosio: Iliria y Libia partidas
const OCCIDENTE = [cortar(AUGUSTO, DIVISION, "oeste"), BRITANIA];
const ORIENTE_P = cortar(AUGUSTO, DIVISION, "este");

const capa = (poligono: LonLat[], revelar?: number, desde?: LonLat, color = ROMA, opacidad?: number): Capa => ({ poligono, color, revelar, desde, opacidad });

export const L: Record<string, LonLat> = {
  roma: [12.48, 41.89],
  cartago: [10.32, 36.85],
  ampurias: [3.12, 42.13],
  alesia: [4.5, 47.54],
  alejandria: [29.92, 31.2],
  ctesifonte: [44.58, 33.09],
  londinium: [-0.13, 51.51],
  constantinopla: [28.98, 41.01],
  ravena: [12.2, 44.42],
};

// calzadas principales que salen de Roma
const CALZADAS: LonLat[][] = [
  [L.roma, [14.25, 41.08], [15.8, 40.6], [17.94, 40.63]],
  [L.roma, [10.4, 43.7], [8.93, 44.41], [5.37, 43.3], [3.0, 43.18], [2.17, 41.38], [1.25, 41.12], [-0.38, 39.47], [-3.6, 37.18], [-5.99, 37.39], [-6.29, 36.53]],
  [[8.93, 44.41], [9.19, 45.46], [7.0, 45.8], [4.83, 45.76], [4.0, 47.3], [2.35, 48.86], [1.6, 50.7]],
  [[-0.13, 51.51], [-1.08, 53.96], [-2.0, 55.0]],
  [[19.45, 41.32], [21.0, 41.1], [22.94, 40.64], [26, 40.9], [28.98, 41.01], [32.86, 39.93], [36.16, 36.2]],
  [[10.32, 36.85], [10.75, 34.74], [14.29, 32.64], [20.07, 32.12], [23.9, 32.1], [29.92, 31.2]],
  [[9.19, 45.46], [12.2, 44.42], [13.8, 45.65], [16.4, 48.15]],
  [[-5.99, 37.39], [-6.35, 38.92], [-8.6, 41.15]],
];

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => <Tierra estilo="dibujo" fronteras={0} fuentes={["mundo", "europa", "asia"]} {...props} />;

// capas de Roma en cada momento
const R146 = [ITALIA, SICILIA, CERDENA, HISPANIA_146, AFRICA_146, GRECIA_146];
const R19 = [ITALIA, SICILIA, CERDENA, HISPANIA, AFRICA_146, GRECIA_146, CISALPINA];
const VISTA = P(17, 40, 2.15, 1010); // todo el imperio

// ---------- escenas ----------

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(12.5, 41.9, 7), VISTA);
    const ing = e.en("Inglaterra");
    const ira = e.en("Irak");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(TRAJANO, k(f, e.en("acabo"), 60), L.roma), capa(BRITANIA, k(f, e.en("acabo") + 10, 50), L.roma)]} />
              <Ciudad cam={cam} ll={L.roma} nombre="Roma" f={f} inicio={4} />
              <Rotulo cam={cam} ll={[-1.5, 52.6]} texto="Inglaterra" f={f} inicio={ing} tam={70} />
              <Rotulo cam={cam} ll={[44, 32.5]} texto="Irak" f={f} inicio={ira} tam={70} dy={40} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="Una aldea junto a un río" y={240} tam={58} />
        <Titular f={f} inicio={e.en("acabo")} texto={"EL IMPERIO\nROMANO"} y={330} tam={120} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  fundacion: ({ f }) => {
    const e = esc.fundacion;
    const cam = camino(f, 0, e.dur, P(12.5, 42.2, 5.5), P(12.5, 41.9, 8));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Rotulo cam={cam} ll={[12.1, 42.6]} texto="Río Tíber" f={f} inicio={e.en("leyenda")} tam={60} />
              <Ciudad cam={cam} ll={L.roma} nombre="Roma" f={f} inicio={e.en("Roma")} nota="fundada por Rómulo" tam={40} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("Romulo")} texto="Rómulo y Remo" y={1480} tam={52} giro={-2} />
        <Anio f={f} inicio={e.en("753")} texto="753 a. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  italia: ({ f }) => {
    const e = esc.italia;
    const cam = camino(f, 0, e.dur, P(12.5, 41.9, 6.5), P(13, 41.5, 4.4));
    const it = e.en("dominaba");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ITALIA, k(f, it - 6, 40), L.roma)]} />
              <Ciudad cam={cam} ll={L.roma} nombre="Roma" f={f} inicio={0} />
              <Rotulo cam={cam} ll={[15.6, 40.3]} texto="Italia" f={f} inicio={e.en("Italia")} tam={80} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("siglos")} texto="+500 años" y={1480} fondo={NARANJA_CAJA} tam={52} giro={-3} />
        <Anio f={f} inicio={e.en("Italia")} texto="264 a. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  cartago: ({ f }) => {
    const e = esc.cartago;
    const cam = camino(f, 0, e.dur, P(13, 41.5, 4.4), P(6, 38.5, 3.3));
    const ca = e.en("Cartago");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ITALIA), ...CARTAGO_264.map((p) => capa(p, k(f, ca - 4, 40), L.cartago, CARTAGO))]} />
              <Ciudad cam={cam} ll={L.roma} nombre="Roma" f={f} inicio={0} />
              <Ciudad cam={cam} ll={L.cartago} nombre="Cartago" f={f} inicio={ca} lado="izq" tam={40} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("potencia")} texto="Superpotencia naval" y={1480} fondo="#5b2a86" tam={50} giro={-2} />
        <Sello f={f} inicio={e.en("choco")} texto="Roma vs Cartago" x={540} y={1650} tam={64} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  punicas: ({ f }) => {
    const e = esc.punicas;
    const cam = camino(f, 0, e.dur, P(6, 38.5, 3.3), P(9, 38.5, 2.8));
    const gu = e.en("guerras");
    const ar = e.en("arraso");
    const fuera = interpolate(f, [gu, ar], [1, 0], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona
                trazo={trazo}
                cam={cam}
                capas={[
                  ...CARTAGO_264.map((p) => capa(p, undefined, undefined, CARTAGO, fuera)),
                  capa(ITALIA),
                  ...R146.slice(1).map((p) => capa(p, k(f, gu + 6, 50), L.roma)),
                ]}
              />
              <Ciudad cam={cam} ll={L.roma} nombre="Roma" f={f} inicio={0} />
              <Ciudad cam={cam} ll={L.cartago} nombre="Cartago" f={f} inicio={0} lado="izq" hundida={ar} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("tres")} texto="3 guerras púnicas" y={1480} tam={50} giro={-2} />
        <Sello f={f} inicio={ar} texto="Arrasada" x={540} y={1290} tam={78} giro={-8} />
        <Anio f={f} inicio={e.en("146")} texto="146 a. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  hispania: ({ f }) => {
    const e = esc.hispania;
    const cam = camino(f, 0, e.dur * 0.5, P(9, 38.5, 2.8), P(-3.5, 40, 4.2));
    const t218 = e.en("218");
    const t19 = e.en("19");
    // la conquista avanza de este a oeste: el círculo crece desde Ampurias
    const avance = interpolate(f, [t218, t19 + 10], [0.12, 1], clamp);
    const anio = Math.round(interpolate(f, [t218, t19 + 6], [218, 19], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[...R146.filter((p) => p !== HISPANIA_146).map((p) => capa(p)), capa(HISPANIA, avance, L.ampurias)]} />
              <Rotulo cam={cam} ll={[-4.2, 40.2]} texto="Hispania" f={f} inicio={e.en("Hispania")} tam={80} />
              <Ciudad cam={cam} ll={L.ampurias} nombre="Ampurias" f={f} inicio={t218} lado="der" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("200")} texto="200 años de guerra" y={1480} fondo={NARANJA_CAJA} tam={50} giro={-3} />
        <Anio f={f} inicio={t218} texto={`${anio} a. C.`} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  cesar: ({ f }) => {
    const e = esc.cesar;
    const cam = camino(f, 0, e.dur * 0.6, P(-3.5, 40, 4.2), P(4, 44.5, 3.3));
    const ga = e.en("Galia");
    const as = e.en("asesinaron");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[...R19.map((p) => capa(p)), capa(GALIA, k(f, ga - 4, 40), [5, 44])]} />
              <Rotulo cam={cam} ll={[0.3, 46.3]} texto="Galia" f={f} inicio={ga} tam={80} />
              <Ciudad cam={cam} ll={L.alesia} nombre="Alesia" f={f} inicio={ga + 12} nota="52 a. C." />
              <Ciudad cam={cam} ll={L.roma} nombre="Roma" f={f} inicio={0} hundida={as} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Cesar")} texto="JULIO CÉSAR" y={1360} tam={100} />
        <Sello f={f} inicio={as} texto="Asesinado" x={540} y={1530} tam={70} giro={-7} />
        <Anio f={f} inicio={e.en("44")} texto="44 a. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  augusto: ({ f }) => {
    const e = esc.augusto;
    const cam = camino(f, 0, e.dur * 0.6, P(4, 44.5, 3.3), P(20, 36, 2.6));
    const eg = e.en("Egipto");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[...R19.map((p) => capa(p)), capa(GALIA), capa(EGIPTO, k(f, eg - 4, 36), L.alejandria)]} />
              <Rotulo cam={cam} ll={[30.5, 26.5]} texto="Egipto" f={f} inicio={eg} tam={80} />
              <Ciudad cam={cam} ll={L.alejandria} nombre="Alejandría" f={f} inicio={eg + 8} lado="izq" />
              <Ciudad cam={cam} ll={L.roma} nombre="Roma" f={f} inicio={0} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Augusto")} texto="AUGUSTO" y={1330} tam={110} />
        <Linea f={f} inicio={e.en("emperador")} texto="primer emperador" y={1470} tam={52} />
        <Anio f={f} inicio={e.en("emperador")} texto="27 a. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  mare: ({ f }) => {
    const e = esc.mare;
    const cam = camino(f, 0, e.dur, P(20, 36, 2.6), P(17, 38, 2.35));
    const ma = e.en("Mare");
    // el mar se tiñe de dorado un instante
    const brillo = interpolate(f, [ma, ma + 12, e.dur], [0, 1, 0.6], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(AUGUSTO, k(f, 0, 24), L.roma)]} />
              <g opacity={brillo}>
                <Rotulo cam={cam} ll={[18, 35.2]} texto="Mare Nostrum" f={f} inicio={ma} tam={90} />
              </g>
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("lago")} texto="Un lago romano" y={1480} tam={52} giro={-2} />
        <Linea f={f} inicio={e.en("nuestro")} texto="«nuestro mar»" y={1600} tam={60} color="#f2c230" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  trajano: ({ f }) => {
    const e = esc.trajano;
    const cam = camino(f, 0, e.dur, P(17, 38, 2.35), P(18, 41, 2.05));
    const tr = e.en("Trajano");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(AUGUSTO, undefined, undefined, ROMA, interpolate(f, [tr, tr + 30], [1, 0], clamp)), capa(TRAJANO, k(f, tr - 4, 50), L.roma), capa(BRITANIA, k(f, tr + 4, 40), L.roma)]} />
              <Ciudad cam={cam} ll={L.londinium} nombre="Britania" f={f} inicio={tr + 14} lado="der" tam={30} />
              <Ciudad cam={cam} ll={L.ctesifonte} nombre="Mesopotamia" f={f} inicio={tr + 22} lado="izq" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("maximo")} texto={"5 MILLONES\nDE KM²"} y={1300} tam={100} />
        <Anio f={f} inicio={e.en("117")} texto="117 d. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  calzadas: ({ f }) => {
    const e = esc.calzadas;
    const cam = camino(f, 0, e.dur, P(18, 41, 2.05), P(12, 42, 2.4));
    const ca = e.en("calzadas");
    const km = Math.round(interpolate(f, [e.en("unian"), ca + 10], [0, 80000], clamp) / 1000) * 1000;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(TRAJANO), capa(BRITANIA)]} />
              {CALZADAS.map((r, i) => (
                <LineaG key={i} trazo={trazo} ruta={r} t={k(f, 4 + i * 6, 40)} color="#f2c230" grosor={7} />
              ))}
              <Ciudad cam={cam} ll={L.roma} nombre="Roma" f={f} inicio={0} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("unian")} texto={`${km.toLocaleString("es-ES")} km`} y={1480} tam={70} />
        <Linea f={f} inicio={ca} texto="de calzadas de piedra" y={1580} tam={50} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  division: ({ f }) => {
    const e = esc.division;
    const cam = camino(f, 0, e.dur, P(12, 42, 2.4), P(19, 39, 2.3));
    const dos = e.en("dos");
    const oc = e.en("Occidente");
    const ori = e.en("Oriente");
    const corte = k(f, dos - 4, 16);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona
                trazo={trazo}
                cam={cam}
                capas={[...OCCIDENTE.map((p) => capa(p)), capa(ORIENTE_P, undefined, undefined, f >= ori ? ORIENTE : ROMA)]}
              />
              {corte > 0 && <LineaG trazo={trazo} ruta={[[DIVISION, 49], [DIVISION, 29]]} t={corte} color="#ffffff" grosor={6} />}
              <Rotulo cam={cam} ll={[6, 46]} texto="Occidente" f={f} inicio={oc} tam={64} />
              <Rotulo cam={cam} ll={[35, 36.5]} texto="Oriente" f={f} inicio={ori} tam={64} />
              <Ciudad cam={cam} ll={L.constantinopla} nombre="Constantinopla" f={f} inicio={ori + 6} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Anio f={f} inicio={e.en("395")} texto="395 d. C." />
        <Creditos />
      </AbsoluteFill>
    );
  },

  caida: ({ f }) => {
    const e = esc.caida;
    const cam = camino(f, 0, e.dur, P(19, 39, 2.3), P(24, 39, 2.6));
    const ca = e.en("cayo");
    const t1453 = e.en("1453");
    const gris = interpolate(f, [ca, ca + 14], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona
                trazo={trazo}
                cam={cam}
                capas={[
                  ...OCCIDENTE.map((p) => capa(p, undefined, undefined, ROMA, 1 - gris)),
                  ...OCCIDENTE.map((p) => capa(p, undefined, undefined, GRIS, gris * 0.6)),
                  capa(ORIENTE_P, undefined, undefined, ORIENTE),
                ]}
              />
              <Ciudad cam={cam} ll={L.roma} nombre="Roma" f={f} inicio={0} hundida={ca} />
              <Ciudad cam={cam} ll={L.constantinopla} nombre="Constantinopla" f={f} inicio={0} lado="der" tam={30} hundida={t1453 + 8} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Anio f={f} inicio={e.en("476")} texto="476 d. C." y={1480} />
        <Anio f={f} inicio={t1453} texto="1453" y={1640} />
        <Caja f={f} inicio={e.en("oriental")} texto="Imperio bizantino" y={1780} fondo="#5b2a86" tam={44} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, P(18, 41, 2.3), P(18, 40, 2.0));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Zona trazo={trazo} cam={cam} capas={[capa(TRAJANO, k(f, 0, 30), L.roma), capa(BRITANIA, k(f, 6, 30), L.roma)]} />}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Qué imperio" y={1240} tam={64} />
        <Titular f={f} inicio={10} texto={"QUIERES VER?"} y={1320} tam={110} />
        <Caja f={f} inicio={e.en("Comenta")} texto="Comenta" y={1640} fondo={NARANJA_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
