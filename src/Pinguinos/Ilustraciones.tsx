import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { AMARILLO, AZUL, Caja, Ciudad, FlechaG, Linea, Paises, Rotulo, SANS, Sello, Titular } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { camino, clamp, cw, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Alca, Escena, Foto, Nieve, OsoPolar, Pinguino } from "./Animales";

// ¿Por qué no hay pingüinos en el Polo Norte? Mapa estilo dibujo (Napoleón: tierra verde, mar azul), rótulos azul marino,
// titulares dorados. Arriba van los subtítulos; abajo, una tarjeta con la foto (recreación IA) o el dibujo del animal.

const HIELO = "#9fe3ff"; // agua fría
const ROJO_CAJA = "#b71c1c";

export const L: Record<string, LonLat> = {
  polo: [0, 84],
  nzelanda: [172.5, -42],
  waimanu: [172.7, -43.6], // fósiles de Waimanu (Canterbury, Nueva Zelanda), ~62 millones de años
  galapagos: [-90.6, -0.6],
  eldey: [-22.96, 63.74], // islote donde murieron las dos últimas alcas gigantes (3 de junio de 1844)
  rost: [12.08, 67.52], // Røst, Lofoten: allí soltaron pingüinos rey en 1936
  gjesvaer: [25.37, 71.1], // Gjesvær, Finnmark: el otro punto de suelta
};

// corrientes frías que salen del océano Austral (aproximadas)
const C_CIRCUMPOLAR: LonLat[] = [[172, -50], [-160, -56], [-120, -58], [-80, -58], [-50, -55], [-10, -50], [30, -46], [70, -47], [110, -48], [150, -50]];
const C_HUMBOLDT: LonLat[] = [[-76, -46], [-75.5, -38], [-73.5, -30], [-72.5, -22], [-76, -14], [-81.5, -6], [-86, -2], [-90, -0.8]];
const C_BENGUELA: LonLat[] = [[16, -36], [15, -30], [12.5, -24], [10.5, -18]];
const C_AUSTRALIA: LonLat[] = [[113, -38], [111.5, -30], [112, -23]];
const C_MALVINAS: LonLat[] = [[-62, -54], [-58, -46], [-55, -39]];

// zona del alca gigante: costas e islas del Atlántico Norte
const ZONA_ALCA: LonLat[] = cw([
  [-66, 43], [-60, 48], [-58, 54], [-55, 59], [-45, 62], [-30, 66.5], [-20, 67.5], [-10, 65], [5, 63], [12, 66], [16, 70], [24, 71.5], [25, 69],
  [10, 61], [6, 58], [-2, 56], [-6, 53], [-12, 54], [-25, 59], [-40, 56], [-50, 49], [-58, 44], [-66, 43],
]);

// vistas
const MUNDO = P(15, 0, 0.37, 830);
const ARTICO = P(5, 74, 1.35, 900);
const ATL_NORTE = P(-22, 60, 1.25, 880);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => <Tierra estilo="dibujo" fronteras={0.35} fuentes={["mundo", "europa", "sudamerica"]} {...props} />;

const Creditos: React.FC = () => (
  <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 12, pointerEvents: "none" }}>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 16, color: "rgba(255,255,255,0.55)", textShadow: "0 1px 3px #000" }}>
      Mapa: Natural Earth · AWS Terrain Tiles · Fotos: recreación con IA
    </div>
  </AbsoluteFill>
);

// línea del ecuador (discontinua) con su nombre
const Ecuador: React.FC<{ cam: CamaraT; f: number; inicio: number; color?: string }> = ({ cam, f, inicio, color = "#fff" }) => {
  const p = aPantallaT(cam, [cam.lon, 0]);
  if (!p || f < inicio) return null;
  const t = k(f, inicio, 20);
  return (
    <g opacity={0.95}>
      <line x1={0} x2={1080 * t} y1={p[1]} y2={p[1]} stroke="rgba(0,0,0,0.4)" strokeWidth={9} strokeDasharray="22 16" />
      <line x1={0} x2={1080 * t} y1={p[1]} y2={p[1]} stroke={color} strokeWidth={5} strokeDasharray="22 16" />
      <text x={30} y={p[1] - 16} fontFamily={SANS} fontWeight={900} fontSize={30} fill={color} stroke="rgba(0,0,0,0.6)" strokeWidth={6} paintOrder="stroke" opacity={t}>
        ECUADOR
      </text>
    </g>
  );
};

// franja tropical (agua cálida) entre los trópicos
const Tropico: React.FC<{ cam: CamaraT; o: number; pulso: number }> = ({ cam, o, pulso }) => {
  const a = aPantallaT(cam, [cam.lon, 23.4]);
  const b = aPantallaT(cam, [cam.lon, -23.4]);
  if (!a || !b || o <= 0) return null;
  return (
    <g opacity={o}>
      <defs>
        <linearGradient id="tropico" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,120,40,0)" />
          <stop offset="25%" stopColor="rgba(255,90,30,0.55)" />
          <stop offset="50%" stopColor="rgba(230,40,30,0.65)" />
          <stop offset="75%" stopColor="rgba(255,90,30,0.55)" />
          <stop offset="100%" stopColor="rgba(255,120,40,0)" />
        </linearGradient>
      </defs>
      <rect x={0} y={a[1]} width={1080} height={b[1] - a[1]} fill="url(#tropico)" opacity={0.85 + 0.15 * pulso} />
      <line x1={0} x2={1080} y1={a[1]} y2={a[1]} stroke="#ffd2a8" strokeWidth={3} strokeDasharray="10 10" />
      <line x1={0} x2={1080} y1={b[1]} y2={b[1]} stroke="#ffd2a8" strokeWidth={3} strokeDasharray="10 10" />
    </g>
  );
};

// pingüino sobre el mapa (en un punto)
const PinguinoEn: React.FC<{ cam: CamaraT; ll: LonLat; f: number; inicio: number; s?: number; fase?: number; opacidad?: number }> = ({ cam, ll, f, inicio, s = 0.4, fase = 0, opacidad = 1 }) => {
  const p = aPantallaT(cam, ll);
  if (!p || f < inicio) return null;
  const e = interpolate(f, [inicio, inicio + 10], [0, 1], { ...clamp });
  return <Pinguino x={p[0]} y={p[1]} s={s * e} f={f} fase={fase} opacidad={opacidad} />;
};

// prohibido: círculo rojo tachado
const Prohibido: React.FC<{ x: number; y: number; r: number; s: number }> = ({ x, y, r, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.6))" }}>
    <circle r={r} fill="none" stroke="#fff" strokeWidth={26} />
    <circle r={r} fill="none" stroke="#e53935" strokeWidth={16} />
    <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} stroke="#fff" strokeWidth={26} />
    <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} stroke="#e53935" strokeWidth={16} />
  </g>
);

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(5, 76, 1.0, 900), ARTICO);
    const po = e.en("Polo");
    const pi = e.en("pinguino");
    const por = e.en("Por");
    const pp = aPantallaT(cam, [10, 78]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Rotulo cam={cam} ll={[-40, 86.5]} texto="POLO NORTE" f={f} inicio={po} tam={54} />
              {pp && f >= pi - 6 && <Pinguino x={pp[0]} y={pp[1] + 90} s={1.1} f={f} />}
              {pp && <Prohibido x={pp[0]} y={pp[1]} r={110} s={k(f, pi, 10)} />}
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={pi} texto="0 PINGÜINOS" y={1300} tam={120} />
        <Linea f={f} inicio={por} texto="¿Por qué?" y={1460} tam={80} color="#fff" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  especies: ({ f }) => {
    const e = esc.especies;
    const cam = camino(f, 0, 40, ARTICO, MUNDO);
    const n = e.en("18");
    const an = e.en("Antartida");
    const sa = e.en("Sudamerica");
    const af = e.en("Africa");
    const au = e.en("Australia");
    const nz = e.en("Zelanda");
    const ec = e.en("sur");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Antarctica"]} color={AZUL} f={f} inicio={an - 2} />
              <Paises trazo={trazo} nombres={["Chile", "Argentina", "Peru", "Falkland Is.", "Ecuador"]} color={AZUL} f={f} inicio={sa - 2} />
              <Paises trazo={trazo} nombres={["South Africa", "Namibia"]} color={AZUL} f={f} inicio={af - 2} />
              <Paises trazo={trazo} nombres={["Australia"]} color={AZUL} f={f} inicio={au - 2} />
              <Paises trazo={trazo} nombres={["New Zealand"]} color={AZUL} f={f} inicio={nz - 2} />
              <Ecuador cam={cam} f={f} inicio={ec} />
              <PinguinoEn cam={cam} ll={[0, -76]} f={f} inicio={an} s={0.32} />
              <PinguinoEn cam={cam} ll={[-72, -40]} f={f} inicio={sa} s={0.3} fase={1} />
              <PinguinoEn cam={cam} ll={[19, -32]} f={f} inicio={af} s={0.3} fase={2} />
              <PinguinoEn cam={cam} ll={[136, -30]} f={f} inicio={au} s={0.3} fase={3} />
              <PinguinoEn cam={cam} ll={[172, -42]} f={f} inicio={nz} s={0.3} fase={4} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={n} texto="18 ESPECIES" y={360} tam={100} />
        <Caja f={f} inicio={ec} texto="Todas en el hemisferio sur" y={1330} fondo={ROJO_CAJA} tam={42} giro={-2} />
        <Foto f={f} inicio={an - 4} src="pinguinos/emperador.jpg" y={1400} ancho={860} etiqueta="Pingüino emperador" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  fosiles: ({ f }) => {
    const e = esc.fosiles;
    const cam = camino(f, 0, 45, MUNDO, P(172, -41, 3.2, 820));
    const fo = e.en("fosiles");
    const mi = e.en("60");
    const nz = e.en("Zelanda");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["New Zealand"]} color={AZUL} f={f} inicio={0} />
              <Ciudad cam={cam} ll={L.waimanu} nombre="Nueva Zelanda" f={f} inicio={Math.min(nz, 40) - 4} lado="izq" tam={38} nota="primeros fósiles" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Foto f={f} inicio={fo - 4} src="pinguinos/fosil.jpg" y={1380} ancho={860} etiqueta="Fósil de pingüino" />
        <Titular f={f} inicio={mi} texto={"+60 MILLONES\nDE AÑOS"} y={1050} tam={92} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  corrientes: ({ f }) => {
    const e = esc.corrientes;
    const cam = camino(f, 0, 30, P(172, -41, 3.2, 820), MUNDO);
    const re = e.en("repartieron");
    const co = e.en("corrientes");
    const pe = e.en("peces");
    const t = (d: number) => k(f, re + d, 60);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={C_CIRCUMPOLAR} t={t(0)} color={HIELO} grosor={10} />
              <FlechaG cam={cam} ruta={C_HUMBOLDT} t={t(14)} color={HIELO} grosor={10} />
              <FlechaG cam={cam} ruta={C_MALVINAS} t={t(18)} color={HIELO} grosor={9} />
              <FlechaG cam={cam} ruta={C_BENGUELA} t={t(22)} color={HIELO} grosor={9} />
              <FlechaG cam={cam} ruta={C_AUSTRALIA} t={t(26)} color={HIELO} grosor={9} />
              <Ciudad cam={cam} ll={L.nzelanda} nombre="Nueva Zelanda" f={f} inicio={0} lado="izq" tam={28} />
              <Rotulo cam={cam} ll={[-20, -62]} texto="OCÉANO AUSTRAL" f={f} inicio={co} tam={34} color="#e8f7ff" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={co} texto="Corrientes de agua fría" y={1420} fondo="#0b5e8a" tam={50} giro={-2} />
        <Caja f={f} inicio={pe} texto="🐟 llenas de peces" y={1540} tam={46} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  humboldt: ({ f }) => {
    const e = esc.humboldt;
    const cam = camino(f, 0, 45, MUNDO, P(-80, -20, 2.3, 760));
    const hu = e.en("Humboldt");
    const ch = e.en("Chile");
    const pe = e.en("Peru");
    const ga = e.en("Galapagos");
    const ec = e.en("ecuador");
    const t = interpolate(f, [hu - 4, ga], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Chile"]} color={AZUL} f={f} inicio={ch - 2} />
              <Paises trazo={trazo} nombres={["Peru"]} color="46,125,50" f={f} inicio={pe - 2} />
              <Ecuador cam={cam} f={f} inicio={ec - 6} color={AMARILLO} />
              <FlechaG cam={cam} ruta={C_HUMBOLDT} t={t} color={HIELO} grosor={14} />
              <Rotulo cam={cam} ll={[-88, -28]} texto="CORRIENTE DE HUMBOLDT" f={f} inicio={hu} tam={34} giro={-62} color="#e8f7ff" />
              <Ciudad cam={cam} ll={L.galapagos} nombre="Islas Galápagos" f={f} inicio={ga - 2} lado="der" tam={34} />
              <PinguinoEn cam={cam} ll={[-71, -30]} f={f} inicio={ch} s={0.38} />
              <PinguinoEn cam={cam} ll={[-76, -10]} f={f} inicio={pe} s={0.38} fase={2} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Foto f={f} inicio={ga - 4} src="pinguinos/galapagos.jpg" y={1380} ancho={860} etiqueta="Pingüino de Galápagos" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  barrera: ({ f }) => {
    const e = esc.barrera;
    const cam = camino(f, 0, 40, P(-80, -20, 2.3, 760), MUNDO);
    const tr = e.en("tropico");
    const ca = e.en("calida");
    const co = e.en("comida");
    const ba = e.en("barrera");
    const o = interpolate(f, [tr - 6, tr + 10], [0, 1], clamp);
    const pulso = (Math.sin(f / 6) + 1) / 2;
    const pg = aPantallaT(cam, [-90.6, -6]);
    const choque = interpolate(f, [ba - 18, ba], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Tropico cam={cam} o={o} pulso={pulso} />
              <Ecuador cam={cam} f={f} inicio={0} />
              {pg && <Pinguino x={pg[0]} y={pg[1] + 26 - choque * 30} s={0.45} f={f} />}
              {pg && f >= ba && <Prohibido x={pg[0]} y={pg[1] - 70} r={46} s={k(f, ba, 10)} />}
              <Rotulo cam={cam} ll={[60, 12]} texto="AGUA CÁLIDA" f={f} inicio={ca} tam={40} color="#ffe0c2" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={ca} texto="🌡 Agua demasiado cálida" y={1430} fondo={ROJO_CAJA} tam={48} giro={-2} />
        <Caja f={f} inicio={co} texto="Poca comida" y={1550} tam={48} giro={2} />
        <Sello f={f} inicio={ba} texto="Barrera" x={540} y={1720} tam={84} giro={-8} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  alca: ({ f }) => {
    const e = esc.alca;
    const cam = camino(f, 0, 45, MUNDO, ATL_NORTE);
    const no = e.en("norte");
    const al = e.en("alca");
    const id = e.en("identica");
    const pi = e.en("pinguino");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <path d={trazo({ type: "Polygon", coordinates: [ZONA_ALCA] }) ?? ""} fill="rgba(37,99,235,0.35)" stroke="#fff" strokeWidth={4} strokeDasharray="14 10" opacity={k(f, no, 25)} />
              <Rotulo cam={cam} ll={[-32, 54]} texto="ATLÁNTICO NORTE" f={f} inicio={no} tam={38} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Escena f={f} inicio={al - 4} y={1180} ancho={860} cielo={["#8fa6b8", "#d6dde2"]} suelo="#3b3a3c" etiqueta="Alca gigante">
          <path d="M 0 300 C 150 290 300 310 450 300 C 600 290 750 305 900 296 L 900 340 L 0 340 Z" fill="#4d6f86" />
          <Alca x={330} y={430} s={2.1} f={f} />
          <Alca x={640} y={410} s={1.5} f={f + 20} />
        </Escena>
        <Caja f={f} inicio={id} texto="Casi idéntica" y={1100} tam={46} giro={-2} />
        <Titular f={f} inicio={pi} texto={"EL PRIMER\n«PINGÜINO»"} y={1700} tam={80} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  islandia: ({ f }) => {
    const e = esc.islandia;
    const cam = camino(f, 0, 45, ATL_NORTE, P(-19.5, 64.6, 4.6, 820));
    const ex = e.en("exterminaron");
    const is = e.en("Islandia");
    const an = e.en("1844");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Iceland"]} color={AZUL} f={f} inicio={is - 2} />
              <Ciudad cam={cam} ll={L.eldey} nombre="Isla de Eldey" f={f} inicio={is + 4} lado="izq" tam={34} hundida={an} nota="las 2 últimas" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={ex} texto="Extinta" x={540} y={1180} tam={96} giro={-10} />
        <Titular f={f} inicio={an} texto="1844" y={1360} tam={170} />
        <Linea f={f} inicio={an + 10} texto="Ya no queda ninguna" y={1580} tam={50} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  artico: ({ f }) => {
    const e = esc.artico;
    const cam = camino(f, 0, 45, P(-19.5, 64.6, 4.6, 820), ARTICO);
    const os = e.en("osos");
    const zo = e.en("zorros");
    const lo = e.en("lobos");
    const vu = e.en("vuela");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Rotulo cam={cam} ll={[-30, 82]} texto="ÁRTICO" f={f} inicio={0} tam={56} />}
        </Mapa>
        <Vineta />
        <Escena f={f} inicio={os - 4} y={720} ancho={860} cielo={["#5d7fa3", "#cfe2f0"]} suelo="#eef5fb" etiqueta="Oso polar">
          <path d="M 0 330 L 120 250 L 220 330 Z M 600 330 L 740 230 L 900 330 Z" fill="#dfeaf3" />
          <OsoPolar x={330 + ((f - os) % 400) * 0.5} y={430} s={1.6} f={f} />
          <Nieve f={f} />
        </Escena>
        <Caja f={f} inicio={os} texto="🐻‍❄️ Osos polares" y={1300} tam={46} giro={-2} x={330} />
        <Caja f={f} inicio={zo} texto="🦊 Zorros" y={1300} tam={46} giro={2} x={800} />
        <Caja f={f} inicio={lo} texto="🐺 Lobos" y={1410} tam={46} giro={-1} />
        <Sello f={f} inicio={vu} texto="No vuela = presa fácil" x={540} y={1600} tam={58} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  noruega: ({ f }) => {
    const e = esc.noruega;
    const cam = camino(f, 0, 45, ARTICO, P(18, 69.3, 3.6, 820));
    const an = e.en("1936");
    const nu = e.en("9");
    const no = e.en("Noruega");
    const de = e.en("desaparecieron");
    const fuera = interpolate(f, [de - 2, de + 16], [1, 0], clamp);
    const sitios: LonLat[] = [
      [11.6, 67.3], [12.6, 67.2], [12.0, 67.8], [12.9, 67.6], [24.6, 71.0], [25.9, 71.3], [25.2, 70.8], [26.4, 70.9], [24.2, 71.4],
    ];
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Norway"]} color={AZUL} f={f} inicio={no - 2} />
              <Ciudad cam={cam} ll={L.rost} nombre="Røst" f={f} inicio={nu} lado="izq" tam={32} />
              <Ciudad cam={cam} ll={L.gjesvaer} nombre="Gjesvær" f={f} inicio={nu + 6} lado="der" tam={32} />
              {f < de + 16 && sitios.map((ll, i) => <PinguinoEn key={i} cam={cam} ll={ll} f={f} inicio={nu + i * 3} s={0.42} fase={i} opacidad={fuera} />)}
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={an} texto="1936" y={1260} tam={150} />
        <Caja f={f} inicio={nu} texto="9 pingüinos rey" y={1470} fondo={ROJO_CAJA} tam={54} giro={-2} />
        <Sello f={f} inicio={de} texto="Desaparecieron" x={540} y={1640} tam={74} giro={-8} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  polos: ({ f }) => {
    const e = esc.polos;
    const cam = camino(f, 0, 40, P(18, 69.3, 3.6, 820), MUNDO);
    const nu = e.en("nunca");
    const po = e.en("polos");
    const op = e.en("opuestos");
    const a = aPantallaT(cam, [-95, 72]);
    const b = aPantallaT(cam, [25, -77]);
    const t = k(f, po, 24);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => {
            if (!a || !b) return null;
            const x1 = a[0] + 40, y1 = a[1] + 40, x2 = b[0] - 20, y2 = b[1] - 150;
            const xm = x1 + (x2 - x1) * t, ym = y1 + (y2 - y1) * t;
            return (
              <>
                {t > 0 && (
                  <g>
                    <line x1={x1} y1={y1} x2={xm} y2={ym} stroke="rgba(0,0,0,0.45)" strokeWidth={14} strokeDasharray="20 14" />
                    <line x1={x1} y1={y1} x2={xm} y2={ym} stroke={AMARILLO} strokeWidth={8} strokeDasharray="20 14" />
                  </g>
                )}
                <OsoPolar x={a[0] - 20} y={a[1] + 20} s={0.75} f={f} />
                <Pinguino x={b[0]} y={b[1] + 10} s={1} f={f} />
              </>
            );
          }}
        </Mapa>
        <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 62%, rgba(3,10,30,0.75) 80%)" }} />
        <Vineta />
        <Caja f={f} inicio={po} texto="≈ 20.000 km de distancia" y={1430} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Titular f={f} inicio={nu} texto="NUNCA SE ENCUENTRAN" y={1520} tam={72} />
        <Titular f={f} inicio={op} texto="POLOS OPUESTOS" y={1630} tam={90} color="#9fd0ff" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, MUNDO, P(15, 0, 0.42, 830));
    const an = e.en("animal");
    const cm = e.en("Comenta");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <AbsoluteFill style={{ background: "linear-gradient(rgba(3,10,30,0.3) 55%, rgba(3,10,30,0.8) 78%)" }} />
        <Vineta />
        <Titular f={f} inicio={an - 4} texto={"¿QUÉ ANIMAL\nBUSCAMOS?"} y={1320} tam={100} />
        <Caja f={f} inicio={cm} texto="Comenta 👇" y={1620} fondo={ROJO_CAJA} tam={64} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
