import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { AMARILLO, Caja, Ciudad, Creditos, FlechaG, Linea, Paises, Rotulo, Sello, SERIF, Titular } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { Anio, camino, clamp, enRuta, k, P, Vineta } from "../MarcoPolo/Piezas";

// Los 4 países más ricos del mundo (PIB por habitante, FMI) sobre el mapa realista (satélite Sentinel-2).
// El usuario pidió un poco más de brillo que en Chernóbil y Berlín (1.12 → 1.2) y pocos objetos: el mapa manda.
const BRILLO = 1.2;
const MAR = 0.35; // el mar «más clarito», pero luego un poco más oscuro (lo pidió el usuario)
const ORO = "242,194,48";
const ROJO_CAJA = "#b71c1c";
const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const L: Record<string, LonLat> = {
  singapur: [103.82, 1.352],
  puerto: [103.765, 1.272],
  suiza: [8.2, 46.8],
  zurich: [8.54, 47.37],
  ginebra: [6.14, 46.2],
  basilea: [7.59, 47.56],
  irlanda: [-8.0, 53.3],
  dublin: [-6.26, 53.35],
  luxemburgo: [6.13, 49.75],
  ciudadLux: [6.13, 49.61],
  metz: [6.18, 49.12],
  thionville: [6.17, 49.36],
  arlon: [5.81, 49.68],
  longwy: [5.76, 49.52],
  treveris: [6.64, 49.75],
};

// vistas
const MUNDO = P(48, 22, 0.85, 960);
const SUDESTE = P(102, 3, 6, 900);
const MALACA = P(100.5, 3.6, 10, 900);
const SINGAPUR = P(103.82, 1.33, 140, 880);
const EUROPA = P(4, 50, 4, 900);
const SUIZA = P(8.2, 46.75, 21, 860);
const IRLANDA = P(-7.9, 53.4, 17, 860);
const DUBLIN = P(-6.35, 53.35, 34, 860);
const LUX = P(6.13, 49.78, 80, 860);
const LUX_FRONTERA = P(6.15, 49.55, 52, 840);
const LUX_CIUDAD = P(6.13, 49.61, 120, 860);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra
    estilo="satelite"
    brillo={BRILLO}
    mar={MAR}
    fronteras={0.5}
    fuentes={["mundo", "europa", "asia", "malaca", "singapur", "suiza", "irlanda", "luxemburgo"]}
    {...props}
  />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);

// trayecto de cámara en tres tramos (para no cruzar medio mundo a mucho zoom)
const tramos = (f: number, puntos: [number, CamaraT][]) => {
  for (let i = 0; i < puntos.length - 1; i++) {
    if (f <= puntos[i + 1][0] || i === puntos.length - 2) return camino(f, puntos[i][0], puntos[i + 1][0], puntos[i][1], puntos[i + 1][1]);
  }
  return puntos[0][1];
};

// chincheta dorada con el puesto (1-4), con línea guía si se desplaza (dx, dy)
const Pin: React.FC<{ cam: CamaraT; ll: LonLat; n: number; f: number; inicio: number; dx?: number; dy?: number; s?: number }> = ({ cam, ll, n, f, inicio, dx = 0, dy = -70, s: escala = 1 }) => {
  if (f < inicio) return null;
  const [x, y] = pt(cam, ll);
  const s = k(f, inicio, 10) * escala;
  const bx = x + dx * s;
  const by = y + dy * s;
  return (
    <g>
      <line x1={x} y1={y} x2={bx} y2={by} stroke="#fff" strokeWidth={4} opacity={s} />
      <circle cx={x} cy={y} r={8 * s} fill={`rgb(${ORO})`} stroke="#fff" strokeWidth={3} />
      <g transform={`translate(${bx} ${by}) scale(${s})`} style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.6))" }}>
        <circle r={38} fill={`rgb(${ORO})`} stroke="#fff" strokeWidth={5} />
        <text y={15} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={46} fill="#1b2a4a">
          {n}
        </text>
      </g>
    </g>
  );
};

// anillo que late (lupa sobre algo pequeño)
const Anillo: React.FC<{ cam: CamaraT; ll: LonLat; f: number; inicio: number; r?: number }> = ({ cam, ll, f, inicio, r = 60 }) => {
  if (f < inicio) return null;
  const [x, y] = pt(cam, ll);
  const s = k(f, inicio, 12);
  const onda = ((f - inicio) % 30) / 30;
  return (
    <g>
      <circle cx={x} cy={y} r={r * s} fill="none" stroke="#fff" strokeWidth={6} />
      <circle cx={x} cy={y} r={r * s + onda * 40} fill="none" stroke={`rgb(${ORO})`} strokeWidth={4} opacity={1 - onda} />
    </g>
  );
};

// barco de carga visto desde arriba
const Barco: React.FC<{ x: number; y: number; ang: number; s?: number }> = ({ x, y, ang, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`} style={{ filter: "drop-shadow(0 3px 3px rgba(0,0,0,0.6))" }}>
    <path d="M 22 0 L 12 -7 L -20 -7 L -20 7 L 12 7 Z" fill="#e8ecef" stroke="#1d2530" strokeWidth={1.5} />
    <rect x={-14} y={-5} width={8} height={10} fill="#d84315" />
    <rect x={-4} y={-5} width={8} height={10} fill="#1565c0" />
    <rect x={6} y={-5} width={5} height={10} fill="#2e7d32" />
  </g>
);

// puntos que avanzan por una ruta (barcos o personas que van y vienen)
const Flujo: React.FC<{ cam: CamaraT; ruta: LonLat[]; f: number; inicio: number; n?: number; vel?: number; tipo?: "barco" | "punto"; fase?: number }> = ({
  cam,
  ruta,
  f,
  inicio,
  n = 5,
  vel = 0.008,
  tipo = "punto",
  fase = 0,
}) => {
  if (f < inicio) return null;
  const o = k(f, inicio, 10);
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const u = (((f - inicio) * vel + i / n + fase) % 1 + 1) % 1;
        const p = enRuta(cam, ruta, u);
        if (!p) return null;
        return tipo === "barco" ? (
          <Barco key={i} x={p.x} y={p.y} ang={p.ang} s={1.3} />
        ) : (
          <circle key={i} cx={p.x} cy={p.y} r={9} fill="#fff" stroke={`rgb(${ORO})`} strokeWidth={4} />
        );
      })}
    </g>
  );
};

// cifra que sube hasta el valor (≈ 141.000 $)
const Cifra: React.FC<{ f: number; inicio: number; valor: number; y: number }> = ({ f, inicio, valor, y }) => {
  if (f < inicio) return null;
  const n = Math.round(interpolate(f, [inicio, inicio + 22], [0, valor], clamp) / 1000) * 1000;
  return <Titular f={f} inicio={inicio} texto={`${miles(n)} $`} y={y} tam={118} />;
};
const Puesto: React.FC<{ f: number; inicio: number; n: number }> = ({ f, inicio, n }) => <Titular f={f} inicio={inicio} texto={`Nº ${n}`} y={1120} tam={120} color="#fff" />;

// los 4 países (nombres en inglés de world-atlas)
const CUATRO = ["Singapore", "Switzerland", "Ireland", "Luxembourg"];

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(48, 22, 0.78, 960), MUNDO);
    const ri = e.en("ricos");
    const ma = e.en("mapa.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={CUATRO} color={ORO} f={f} inicio={ri - 6} />
              <Pin cam={cam} ll={L.singapur} n={4} f={f} inicio={ri - 6} dx={0} dy={-80} />
              <Pin cam={cam} ll={L.suiza} n={3} f={f} inicio={ri} dx={70} dy={80} />
              <Pin cam={cam} ll={L.irlanda} n={2} f={f} inicio={ri + 6} dx={-20} dy={-100} />
              <Pin cam={cam} ll={L.luxemburgo} n={1} f={f} inicio={ri + 12} dx={60} dy={-120} />
              <Anillo cam={cam} ll={L.luxemburgo} f={f} inicio={ma - 8} r={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="Los 4 países" y={1180} tam={64} />
        <Titular f={f} inicio={8} texto={"MÁS RICOS\nDEL MUNDO"} y={1260} tam={120} />
        <Caja f={f} inicio={ma - 6} texto="El nº 1 casi no se ve" y={1560} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  medida: ({ f }) => {
    const e = esc.medida;
    const cam = camino(f, 0, e.dur, MUNDO, P(48, 22, 0.92, 960));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={CUATRO} color={ORO} f={f} inicio={0} />
              <Pin cam={cam} ll={L.singapur} n={4} f={f} inicio={0} dx={0} dy={-80} />
              <Pin cam={cam} ll={L.suiza} n={3} f={f} inicio={0} dx={70} dy={80} />
              <Pin cam={cam} ll={L.irlanda} n={2} f={f} inicio={0} dx={-20} dy={-100} />
              <Pin cam={cam} ll={L.luxemburgo} n={1} f={f} inicio={0} dx={60} dy={-120} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("produce") - 4} texto="PIB por habitante" y={1300} tam={64} />
        <Linea f={f} inicio={e.en("ano,")} texto="lo que produce cada persona en un año" y={1430} tam={40} />
        <Caja f={f} inicio={e.en("FMI.") - 2} texto="Datos del FMI (2025)" y={1560} fondo="#1d4f91" tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  singapur: ({ f }) => {
    const e = esc.singapur;
    const si = e.en("Singapur,");
    const cam = tramos(f, [
      [0, MUNDO],
      [si, SUDESTE],
      [e.dur, P(103.82, 1.33, 40, 880)],
    ]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Singapore"]} color={ORO} f={f} inicio={0} />
              <Anillo cam={cam} ll={L.singapur} f={f} inicio={si - 4} r={46} />
              <Rotulo cam={cam} ll={L.singapur} texto="Singapur" f={f} inicio={si} dy={-90} tam={60} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Puesto f={f} inicio={0} n={4} />
        <Cifra f={f} inicio={e.en("93.000") - 6} valor={93000} y={1250} />
        <Linea f={f} inicio={e.en("persona.") - 4} texto="por persona al año" y={1390} tam={46} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  estrecho: ({ f }) => {
    const e = esc.estrecho;
    const cam = camino(f, 0, 45, P(103.82, 1.33, 40, 880), MALACA);
    const es = e.en("estrecho");
    const RUTA: LonLat[] = [[94.5, 6.6], [97.5, 5.6], [100.0, 3.4], [101.8, 2.2], [103.3, 1.2], [104.3, 1.25], [105.5, 2.4], [106.5, 4.0]];
    const VUELTA: LonLat[] = [...RUTA].reverse().map(([lo, la]) => [lo + 0.12, la + 0.12] as LonLat);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Singapore"]} color={ORO} f={f} inicio={0} />
              <FlechaG cam={cam} ruta={RUTA} t={k(f, es - 8, 30)} color={AMARILLO} grosor={8} />
              <Flujo cam={cam} ruta={RUTA} f={f} inicio={es + 14} n={6} vel={0.005} tipo="barco" />
              <Flujo cam={cam} ruta={VUELTA} f={f} inicio={es + 20} n={5} vel={0.005} tipo="barco" fase={0.1} />
              <Rotulo cam={cam} ll={[98.6, 4.9]} texto="Estrecho de Malaca" f={f} inicio={es} tam={52} />
              <Ciudad cam={cam} ll={L.singapur} nombre="Singapur" f={f} inicio={6} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("cuarta") - 4} texto="1/4" y={1290} tam={150} />
        <Linea f={f} inicio={e.en("comercio")} texto="del comercio del mundo" y={1460} tam={48} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  puerto: ({ f }) => {
    const e = esc.puerto;
    const ho = e.en("hoy");
    const cam = camino(f, 0, ho, MALACA, SINGAPUR);
    const PUERTO: LonLat[] = [[103.62, 1.2], [103.7, 1.235], [103.765, 1.258], [103.84, 1.255], [103.93, 1.24], [104.05, 1.26]];
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.5}><Paises trazo={trazo} nombres={["Singapore"]} color={ORO} f={f} inicio={0} /></g>
              <Flujo cam={cam} ruta={PUERTO} f={f} inicio={ho} n={7} vel={0.004} tipo="barco" />
              <Ciudad cam={cam} ll={L.puerto} nombre="Puerto de Singapur" f={f} inicio={e.en("puertos") - 4} lado="der" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Anio f={f} inicio={e.en("1965") - 2} texto="1965" y={1320} />
        <Caja f={f} inicio={e.en("pobre") - 2} texto="Pobre y sin recursos" y={1450} fondo={ROJO_CAJA} tam={48} giro={-2} />
        <Caja f={f} inicio={e.en("grandes") - 4} texto="Hoy: uno de los mayores puertos" y={1580} fondo="#1d4f91" tam={44} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  suiza: ({ f }) => {
    const e = esc.suiza;
    const su = e.en("Suiza,");
    const cam = tramos(f, [
      [0, P(60, 30, 1.2, 960)],
      [su - 6, EUROPA],
      [e.dur, SUIZA],
    ]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Switzerland"]} color={ORO} f={f} inicio={su - 8} />
              <Rotulo cam={cam} ll={L.suiza} texto="Suiza" f={f} inicio={su} tam={62} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Puesto f={f} inicio={0} n={3} />
        <Cifra f={f} inicio={e.en("105.000") - 6} valor={105000} y={1250} />
        <Linea f={f} inicio={e.en("105.000") + 8} texto="por persona al año" y={1390} tam={46} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  alpes: ({ f }) => {
    const e = esc.alpes;
    const cam = camino(f, 0, e.dur, SUIZA, P(8.1, 46.85, 24, 860));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.45}><Paises trazo={trazo} nombres={["Switzerland"]} color={ORO} f={f} inicio={0} /></g>
              <Rotulo cam={cam} ll={[8.4, 46.45]} texto="Los Alpes" f={f} inicio={e.en("montanas,") - 4} tam={50} />
              <Ciudad cam={cam} ll={L.zurich} nombre="Zúrich" nota="bancos" f={f} inicio={e.en("bancos,") - 2} lado="der" tam={34} />
              <Ciudad cam={cam} ll={L.ginebra} nombre="Ginebra" nota="relojes" f={f} inicio={e.en("relojes") - 2} lado="der" tam={34} />
              <Ciudad cam={cam} ll={L.basilea} nombre="Basilea" nota="medicinas" f={f} inicio={e.en("medicinas.") - 4} lado="izq" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("mar") - 2} texto="Sin mar" y={1450} fondo={ROJO_CAJA} tam={54} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  irlanda: ({ f }) => {
    const e = esc.irlanda;
    const ir = e.en("Irlanda,");
    const cam = tramos(f, [
      [0, P(8.1, 46.85, 24, 860)],
      [ir - 4, EUROPA],
      [e.dur, IRLANDA],
    ]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Switzerland"]} color={ORO} f={f} inicio={0} />
              <Paises trazo={trazo} nombres={["Ireland"]} color={ORO} f={f} inicio={ir - 8} />
              <Rotulo cam={cam} ll={L.irlanda} texto="Irlanda" f={f} inicio={ir} tam={62} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Puesto f={f} inicio={0} n={2} />
        <Cifra f={f} inicio={e.en("109.000.") - 6} valor={109000} y={1250} />
        <Linea f={f} inicio={e.en("109.000.") + 8} texto="por persona al año" y={1390} tam={46} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  pasado: ({ f }) => {
    const e = esc.pasado;
    const cam = camino(f, 0, e.dur, IRLANDA, P(-7.9, 53.4, 15, 860));
    const gris = interpolate(f, [0, 16], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Paises trazo={trazo} nombres={["Ireland"]} color="150,150,150" f={f} inicio={0} />}
        </Mapa>
        {/* el pasado, en blanco y negro */}
        <AbsoluteFill style={{ backdropFilter: `grayscale(${gris}) brightness(${1 - gris * 0.25})` }} />
        <Vineta />
        <Anio f={f} inicio={e.en("80") - 4} texto="AÑOS 80" y={1320} />
        <Caja f={f} inicio={e.en("pobres") - 2} texto="De los más pobres de Europa occidental" y={1460} fondo={ROJO_CAJA} tam={40} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  dublin: ({ f }) => {
    const e = esc.dublin;
    const go = e.en("Google,");
    const cam = camino(f, 0, go, P(-7.9, 53.4, 15, 860), DUBLIN);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.5}><Paises trazo={trazo} nombres={["Ireland"]} color={ORO} f={f} inicio={0} /></g>
              <Ciudad cam={cam} ll={L.dublin} nombre="Dublín" f={f} inicio={go - 10} lado="izq" tam={36} />
              <Rotulo cam={cam} ll={[-5.55, 53.62]} texto="Google" f={f} inicio={go} tam={50} />
              <Rotulo cam={cam} ll={[-5.4, 53.35]} texto="Meta" f={f} inicio={e.en("Meta")} tam={50} />
              <Rotulo cam={cam} ll={[-5.55, 53.08]} texto="Microsoft" f={f} inicio={e.en("Microsoft")} tam={50} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("impuestos") - 2} texto="Impuesto a empresas: 12,5 %" y={1350} fondo="#1d4f91" tam={50} giro={-2} />
        <Caja f={f} inicio={e.en("sede") - 2} texto="Sus sedes en Europa" y={1480} fondo={ROJO_CAJA} tam={48} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  luxemburgo: ({ f }) => {
    const e = esc.luxemburgo;
    const lu = e.en("Luxemburgo,");
    const cam = tramos(f, [
      [0, DUBLIN],
      [lu - 6, EUROPA],
      [e.dur, LUX],
    ]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Ireland"]} color={ORO} f={f} inicio={0} />
              <Paises trazo={trazo} nombres={["Luxembourg"]} color={ORO} f={f} inicio={lu - 10} />
              <Anillo cam={cam} ll={L.luxemburgo} f={f} inicio={lu - 8} r={Math.max(30, cam.zoom * 3.2)} />
              <Rotulo cam={cam} ll={L.luxemburgo} texto="Luxemburgo" f={f} inicio={lu} dy={-Math.max(70, cam.zoom * 3.2 + 40)} tam={60} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Puesto f={f} inicio={0} n={1} />
        <Cifra f={f} inicio={e.en("141.000") - 6} valor={141000} y={1250} />
        <Linea f={f} inicio={e.en("persona.") - 4} texto="por persona al año" y={1390} tam={46} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  frontera: ({ f }) => {
    const e = esc.frontera;
    const cam = camino(f, 0, 40, LUX, LUX_FRONTERA);
    const fr = e.en("Francia,");
    const be = e.en("Belgica");
    const al = e.en("Alemania.");
    const RUTAS: [LonLat[], number][] = [
      [[L.metz, L.thionville, L.ciudadLux], fr],
      [[L.longwy, L.ciudadLux], be - 4],
      [[L.arlon, L.ciudadLux], be],
      [[L.treveris, [6.4, 49.68], L.ciudadLux], al],
    ];
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.5}><Paises trazo={trazo} nombres={["Luxembourg"]} color={ORO} f={f} inicio={0} /></g>
              {RUTAS.map(([r, ini], i) => (
                <React.Fragment key={i}>
                  <FlechaG cam={cam} ruta={r} t={k(f, ini - 6, 18)} color="#ffffff" grosor={7} />
                  <Flujo cam={cam} ruta={r} f={f} inicio={ini + 10} n={4} vel={0.012} fase={i * 0.2} />
                </React.Fragment>
              ))}
              <Rotulo cam={cam} ll={[6.05, 49.05]} texto="Francia" f={f} inicio={fr - 2} tam={46} />
              <Rotulo cam={cam} ll={[5.55, 49.9]} texto="Bélgica" f={f} inicio={be - 2} tam={46} />
              <Rotulo cam={cam} ll={[6.75, 49.95]} texto="Alemania" f={f} inicio={al - 2} tam={46} />
              <Ciudad cam={cam} ll={L.ciudadLux} nombre="Luxemburgo" f={f} inicio={4} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("mitad") - 4} texto="1 de cada 2" y={1300} tam={110} />
        <Linea f={f} inicio={e.en("fuera") - 2} texto="trabajadores vive en otro país" y={1430} tam={44} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  gratis: ({ f }) => {
    const e = esc.gratis;
    const cam = camino(f, 0, 40, LUX_FRONTERA, LUX_CIUDAD);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Ciudad cam={cam} ll={L.ciudadLux} nombre="Luxemburgo" f={f} inicio={0} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("transporte") - 2} texto="Autobús, tren y tranvía" y={1330} fondo="#1d4f91" tam={50} giro={-2} />
        <Sello f={f} inicio={e.en("gratis") - 2} texto="¡Gratis!" x={540} y={1510} tam={90} giro={-6} color="#2e7d32" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, 40, EUROPA, MUNDO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={CUATRO} color={ORO} f={f} inicio={0} />
              <Pin cam={cam} ll={L.singapur} n={4} f={f} inicio={20} dx={0} dy={-80} />
              <Pin cam={cam} ll={L.suiza} n={3} f={f} inicio={24} dx={70} dy={80} />
              <Pin cam={cam} ll={L.irlanda} n={2} f={f} inicio={28} dx={-20} dy={-100} />
              <Pin cam={cam} ll={L.luxemburgo} n={1} f={f} inicio={32} dx={60} dy={-120} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿En qué puesto" y={1180} tam={68} />
        <Titular f={f} inicio={8} texto={"ESTÁ TU PAÍS?"} y={1270} tam={110} />
        <Caja f={f} inicio={e.en("Comenta.")} texto="Comenta" y={1500} fondo={ROJO_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
