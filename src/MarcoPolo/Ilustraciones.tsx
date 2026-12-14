import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { Tierra } from "../comun/Tierra";
import { Caja, Capa, Ciudad, Creditos, FlechaG, Linea, NARANJA, Rotulo, Sello, Titular, Zona } from "../comun/PiezasNapoleon";
import { E1279 } from "../Mongoles/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";
import { Anio, camino, clamp, EnRuta, k, P, Vineta } from "./Piezas";

// Aspecto de Napoleón: mapa dibujado (tierra verde, mar azul), la ruta de ida en dorado y la de vuelta en azul claro;
// una galera por mar y un camello por tierra recorren la ruta; el Imperio mongol en rojo. Rutas aproximadas.

const ORO = "#f2c230";
const VUELTA = "#9fd0ff";
const NARANJA_CAJA = "#d9773a";

export const L: Record<string, LonLat> = {
  venecia: [12.34, 45.44],
  acre: [35.07, 32.93],
  tabriz: [46.29, 38.08],
  ormuz: [56.27, 27.1],
  pamir: [73.5, 38.4],
  kasgar: [75.99, 39.47],
  dunhuang: [94.66, 40.14],
  shangdu: [116.18, 42.36],
  pekin: [116.4, 39.9],
  hangzhou: [120.15, 30.27],
  quanzhou: [118.58, 24.9],
  kunming: [102.7, 25.04],
  sumatra: [95.3, 5.5],
  genova: [8.93, 44.41],
  trebisonda: [39.72, 41.0],
  palos: [-6.89, 37.23],
};

// ida (1271–1275)
export const R_MAR: LonLat[] = [L.venecia, [12.9, 44.9], [14, 44], [16, 42.6], [18.6, 40.3], [20, 38.2], [23, 36], [26.5, 35.4], [30, 34.6], [33, 33.6], L.acre];
export const R_PERSIA: LonLat[] = [L.acre, [36.2, 36.2], [39, 38.2], [43.5, 38.4], L.tabriz, [51.4, 35.7], [54.4, 31.9], L.ormuz, [58, 30.3], [61.5, 34.3], [66.9, 36.76], [71.5, 37.0], L.pamir];
export const R_GOBI: LonLat[] = [L.pamir, L.kasgar, [79.9, 37.1], [85, 38.3], [89, 39.5], L.dunhuang, [98.5, 39.7], [103.8, 38.5], [108, 40.5], [112, 41.5], L.shangdu];
export const R_IDA = [...R_MAR, ...R_PERSIA.slice(1), ...R_GOBI.slice(1)];
// vuelta (1292–1295)
export const R_VUELTA_MAR: LonLat[] = [L.quanzhou, [116, 22], [111, 17], [108, 11], [105, 6], [101, 3], [98, 4.8], [95.3, 5.8], [88, 6.5], [81.5, 6], [77, 8], [74, 13], [72.5, 19], [68, 23.5], [61, 25], L.ormuz];
export const R_VUELTA_TIERRA: LonLat[] = [L.ormuz, [54.4, 31.9], [51.4, 35.7], L.tabriz, [43, 39.9], L.trebisonda, [35, 42], [29.1, 41.2], [26, 39.5], [23, 36.5], [20, 38.3], [18.6, 40.4], [16, 42.6], [13.8, 44.2], L.venecia];
export const R_ENVIOS: LonLat[][] = [
  [L.pekin, [114.3, 34.8], [112, 30.5], [108, 27.5], L.kunming],
  [L.pekin, [117.2, 34.3], [119, 32], L.hangzhou],
  [L.hangzhou, [120, 28], L.quanzhou],
];

const MONGOL = NARANJA;
const capa = (poligono: LonLat[], revelar?: number, desde?: LonLat, color = MONGOL, opacidad?: number): Capa => ({ poligono, color, revelar, desde, opacidad });
const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => <Tierra estilo="dibujo" fronteras={0} fuentes={["mundo", "europa", "asia"]} {...props} />;

// billete de papel moneda (el de los Yuan, con sellos rojos) y carbón que arde
const Billete: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-8 + Math.sin(f / 9) * 3})`} style={{ filter: "drop-shadow(0 12px 16px rgba(0,0,0,0.55))" }}>
    <rect x={-120} y={-170} width={240} height={340} rx={10} fill="#e9dcb8" stroke="#5a3a1a" strokeWidth={6} />
    <rect x={-100} y={-150} width={200} height={300} rx={6} fill="none" stroke="#5a3a1a" strokeWidth={3} />
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={-70} y={-110 + i * 34} width={140} height={10} rx={4} fill="#5a3a1a" opacity={0.55} />
    ))}
    <rect x={-60} y={70} width={52} height={52} fill="#c62828" opacity={0.85} />
    <rect x={10} y={70} width={52} height={52} fill="#c62828" opacity={0.85} />
  </g>
);
const Carbon: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 12px 16px rgba(0,0,0,0.55))" }}>
    {[0, 1, 2].map((i) => (
      <path
        key={i}
        d={`M ${-60 + i * 50} -40 Q ${-40 + i * 50} ${-130 - 30 * Math.sin(f / 4 + i)} ${-20 + i * 50} -40 Z`}
        fill={i % 2 ? "#ffb02e" : "#ff5a1f"}
        opacity={0.9}
      />
    ))}
    <path d="M -100 0 L -60 -50 L 10 -60 L 70 -40 L 100 10 L 50 50 L -40 50 Z" fill="#222" stroke="#000" strokeWidth={4} />
    <path d="M -60 -50 L -20 0 L 10 -60 M -20 0 L 50 50 M -20 0 L -100 0" stroke="#444" strokeWidth={3} fill="none" />
  </g>
);
// libro abierto
const Libro: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 12px 16px rgba(0,0,0,0.55))" }}>
    <path d="M 0 -10 Q -80 -40 -160 -20 L -160 110 Q -80 90 0 120 Z" fill="#f4ecd8" stroke="#5a3a1a" strokeWidth={5} />
    <path d="M 0 -10 Q 80 -40 160 -20 L 160 110 Q 80 90 0 120 Z" fill="#f4ecd8" stroke="#5a3a1a" strokeWidth={5} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <line x1={-140} y1={10 + i * 24} x2={-20} y2={18 + i * 24} stroke="#5a3a1a" strokeWidth={4} opacity={0.5} />
        <line x1={20} y1={18 + i * 24} x2={140} y2={10 + i * 24} stroke="#5a3a1a" strokeWidth={4} opacity={0.5} />
      </g>
    ))}
    <rect x={-170} y={110} width={340} height={14} rx={6} fill="#8b2a1a" />
  </g>
);

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(64, 36, 1.35), P(64, 38, 1.25));
    const t = k(f, 4, e.dur - 20);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_IDA} t={t} color={ORO} grosor={10} />
              <Ciudad cam={cam} ll={L.venecia} nombre="Venecia" f={f} inicio={e.en("Venecia")} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={L.shangdu} nombre="China" f={f} inicio={e.en("volvio")} lado="izq" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="Salió con 17 años" y={240} tam={60} />
        <Titular f={f} inicio={e.en("volvio")} texto={"Y VOLVIÓ\n24 AÑOS DESPUÉS"} y={320} tam={96} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  marco: ({ f }) => {
    const e = esc.marco;
    const cam = camino(f, 0, e.dur, P(14, 44, 3.2), P(12.4, 45.2, 6.5));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={L.venecia} nombre="Venecia" f={f} inicio={0} lado="der" tam={42} />
              <Rotulo cam={cam} ll={[10.5, 43.2]} texto="Italia" f={f} inicio={e.en("partio")} tam={56} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Marco")} texto="MARCO POLO" y={1330} tam={110} />
        <Caja f={f} inicio={e.en("padre")} texto="Con su padre y su tío" y={1500} fondo={NARANJA_CAJA} tam={48} giro={-2} />
        <Anio f={f} inicio={e.en("1271")} texto="1271" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  acre: ({ f }) => {
    const e = esc.acre;
    const cam = camino(f, 0, e.dur, P(16, 42, 3.0), P(26, 37.5, 2.8));
    const t = k(f, 0, e.en("Acre") + 4);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_MAR} t={t} color={ORO} grosor={12} />
              <EnRuta cam={cam} ruta={R_MAR} t={t} f={f} tipo="barco" />
              <Ciudad cam={cam} ll={L.venecia} nombre="Venecia" f={f} inicio={0} lado="izq" tam={32} />
              <Rotulo cam={cam} ll={[19, 35]} texto="Mediterráneo" f={f} inicio={e.en("Mediterraneo")} tam={60} />
              <Ciudad cam={cam} ll={L.acre} nombre="Acre" f={f} inicio={e.en("Acre")} lado="izq" tam={38} nota="Tierra Santa" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Creditos />
      </AbsoluteFill>
    );
  },

  persia: ({ f }) => {
    const e = esc.persia;
    const cam = camino(f, 0, e.dur, P(42, 34, 2.4), P(60, 35, 2.3));
    const t = k(f, 0, e.en("Pamir") + 4);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_PERSIA} t={t} color={ORO} grosor={12} />
              <EnRuta cam={cam} ruta={R_PERSIA} t={t} f={f} tipo="camello" escala={0.75} />
              <Rotulo cam={cam} ll={[53, 33]} texto="Persia" f={f} inicio={e.en("Persia")} tam={66} />
              <Ciudad cam={cam} ll={L.ormuz} nombre="Ormuz" f={f} inicio={e.en("Persia") + 10} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={L.pamir} nombre="Pamir" f={f} inicio={e.en("Pamir")} lado="izq" tam={38} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("techo")} texto="El techo del mundo" y={1480} fondo={NARANJA_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  gobi: ({ f }) => {
    const e = esc.gobi;
    const cam = camino(f, 0, e.dur, P(80, 39, 2.4), P(98, 40, 2.3));
    const t = k(f, 0, e.dur);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_GOBI} t={t} color={ORO} grosor={12} />
              <EnRuta cam={cam} ruta={R_GOBI} t={t} f={f} tipo="camello" escala={0.75} />
              <Rotulo cam={cam} ll={[104, 44.5]} texto="Desierto de Gobi" f={f} inicio={e.en("Gobi")} tam={60} />
              <Ciudad cam={cam} ll={L.kasgar} nombre="Kasgar" f={f} inicio={4} lado="der" tam={30} />
              <Ciudad cam={cam} ll={L.dunhuang} nombre="Dunhuang" f={f} inicio={e.en("Gobi")} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Ruta")} texto={"RUTA DE\nLA SEDA"} y={1330} tam={104} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  kublai: ({ f }) => {
    const e = esc.kublai;
    const cam = camino(f, 0, e.dur, P(98, 40, 2.3), P(100, 42, 1.75));
    const ku = e.en("Kublai");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(E1279, k(f, e.en("corte") - 6, 40), L.shangdu)]} />
              <FlechaG cam={cam} ruta={R_IDA} t={1} color={ORO} grosor={9} />
              <Ciudad cam={cam} ll={L.shangdu} nombre="Corte del Kan" f={f} inicio={e.en("llegaron")} lado="izq" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("Tres")} texto="3 años y medio" y={1300} fondo={NARANJA_CAJA} tam={52} giro={-3} />
        <Titular f={f} inicio={ku} texto="KUBLAI KAN" y={1400} tam={110} />
        <Linea f={f} inicio={ku + 10} texto="emperador mongol" y={1540} tam={50} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  enviado: ({ f }) => {
    const e = esc.enviado;
    const cam = camino(f, 0, e.dur, P(110, 36, 2.6), P(112, 32, 3.0));
    const en = e.en("enviado");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              {R_ENVIOS.map((r, i) => (
                <FlechaG key={i} cam={cam} ruta={r} t={k(f, en - 6 + i * 10, 30)} color={ORO} grosor={10} />
              ))}
              <Ciudad cam={cam} ll={L.pekin} nombre="Janbalic (Pekín)" f={f} inicio={0} lado="der" tam={32} />
              <Ciudad cam={cam} ll={L.kunming} nombre="Yunnan" f={f} inicio={en + 24} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={L.hangzhou} nombre="Hangzhou" f={f} inicio={en + 30} lado="der" tam={30} />
              <Rotulo cam={cam} ll={[105, 33]} texto="China" f={f} inicio={e.en("China")} tam={70} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={en} texto="Enviado del Kan" y={1480} tam={56} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  maravillas: ({ f }) => {
    const e = esc.maravillas;
    const cam = camino(f, 0, e.dur, P(112, 32, 3.0), P(116, 33, 3.4));
    const bi = e.en("billetes");
    const pi = e.en("piedras");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={L.pekin} nombre="China" f={f} inicio={0} lado="der" tam={32} />}
        </Mapa>
        <Vineta />
        <AbsoluteFill style={{ background: `rgba(10,14,30,${interpolate(f, [bi - 10, bi], [0, 0.45], clamp)})` }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {f >= bi && <Billete x={330} y={960} s={k(f, bi, 12)} f={f} />}
          {f >= pi && <Carbon x={760} y={1000} s={k(f, pi, 12) * 1.3} f={f} />}
        </svg>
        <Caja f={f} inicio={bi + 4} texto="Papel moneda" x={330} y={1220} fondo={NARANJA_CAJA} tam={44} />
        <Caja f={f} inicio={pi + 6} texto="Carbón" x={760} y={1220} fondo={NARANJA_CAJA} tam={44} />
        <Linea f={f} inicio={e.en("creia")} texto="En Europa nadie lo creía" y={1420} tam={50} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  vuelta: ({ f }) => {
    const e = esc.vuelta;
    const cam = camino(f, 0, e.dur, P(100, 22, 1.9), P(80, 18, 1.75));
    const t = k(f, e.en("mar") - 6, e.dur - e.en("mar") + 6);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_VUELTA_MAR} t={t} color={VUELTA} grosor={12} />
              <EnRuta cam={cam} ruta={R_VUELTA_MAR} t={t} f={f} tipo="barco" escala={0.8} />
              <Ciudad cam={cam} ll={L.quanzhou} nombre="Zaitún" f={f} inicio={0} lado="der" tam={30} />
              <Ciudad cam={cam} ll={L.ormuz} nombre="Persia" f={f} inicio={e.en("Persia")} lado="izq" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("princesa")} texto="Escoltando a una princesa" y={1480} fondo="#5b2a86" tam={46} giro={-2} />
        <Anio f={f} inicio={e.en("1292")} texto="1292" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  venecia: ({ f }) => {
    const e = esc.venecia;
    const cam = camino(f, 0, e.dur * 0.7, P(40, 38, 2.4), P(14, 44.5, 4.6));
    const t = k(f, 0, e.en("Venecia") + 10);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_VUELTA_TIERRA} t={t} color={VUELTA} grosor={12} />
              <Ciudad cam={cam} ll={L.venecia} nombre="Venecia" f={f} inicio={e.en("Venecia")} lado="der" tam={40} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={e.en("reconocio")} texto="¿Quién eres?" x={540} y={1450} tam={74} giro={-7} />
        <Anio f={f} inicio={e.en("1295")} texto="1295" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  genova: ({ f }) => {
    const e = esc.genova;
    const cam = camino(f, 0, e.dur, P(12, 44.5, 4.6), P(-2, 40, 2.6));
    const li = e.en("libro");
    const co = e.en("inspiro");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={L.genova} nombre="Génova" f={f} inicio={0} lado="der" tam={36} nota="preso" />
              <FlechaG cam={cam} ruta={[L.palos, [-12, 36], [-18, 32]]} t={k(f, co - 4, 20)} color={ORO} grosor={10} />
              <Ciudad cam={cam} ll={L.palos} nombre="Colón" f={f} inicio={co} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {f >= li && <Libro x={540} y={1350} s={k(f, li, 12) * 1.1} />}
        </svg>
        <Caja f={f} inicio={li + 4} texto="El libro de las maravillas" y={1560} tam={44} />
        <Sello f={f} inicio={co} texto="Inspiró a Colón" x={540} y={1700} tam={60} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, P(64, 34, 1.3), P(64, 32, 1.2));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_IDA} t={1} color={ORO} grosor={9} />
              <FlechaG cam={cam} ruta={[...R_VUELTA_MAR, ...R_VUELTA_TIERRA.slice(1)]} t={k(f, 0, 40)} color={VUELTA} grosor={9} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Qué viaje" y={1240} tam={64} />
        <Titular f={f} inicio={10} texto="QUIERES VER?" y={1320} tam={110} />
        <Caja f={f} inicio={e.en("Comenta")} texto="Comenta" y={1640} fondo={NARANJA_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
