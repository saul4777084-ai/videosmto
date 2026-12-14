import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { Tierra } from "../comun/Tierra";
import { Caja, Capa, Ciudad, Creditos, FlechaG, Linea, Paises, Rotulo, Sello, Titular, Zona } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { Anio, camino, clamp, cw, Galera, k, P, Vineta } from "../MarcoPolo/Piezas";
import { aPantallaT } from "../comun/Tierra";

// Aspecto de Napoleón: mapa dibujado (tierra verde, mar azul), el imperio otomano en verde oscuro con borde (su color),
// Bizancio en morado, la Liga Santa en azul. Territorios por etapas aproximados, recortados con la costa real.

const OTOMANO = "198,40,40"; // rojo del imperio (como Napoleón y Roma)
const TURQUIA = "227,30,36"; // rojo de la bandera turca
const NARANJA_CAJA = "#d9773a";
const VERDE_CAJA = "#156e46";

const OSMAN_1300 = cw([[29.0, 40.6], [30.8, 40.75], [31.3, 39.9], [30.0, 39.5], [29.0, 39.9]]);
const ANATOLIA_1400 = cw([[26.0, 40.2], [29.0, 41.2], [32.0, 41.9], [35.0, 41.9], [36.2, 41.2], [35.2, 39.0], [33.0, 37.0], [30.5, 36.6], [28.0, 37.0], [26.3, 38.5]]);
const BALCANES_1400 = cw([[19.5, 42.5], [22.0, 44.4], [25.0, 44.0], [28.5, 43.8], [28.6, 41.6], [28.2, 41.2], [26.5, 40.5], [24.0, 40.2], [22.5, 40.3], [20.5, 40.8]]);
const ANATOLIA = cw([[26.0, 42.2], [29.0, 41.3], [33.0, 42.1], [36.0, 41.9], [41.5, 41.6], [43.0, 41.1], [44.3, 39.6], [43.8, 37.4], [42.0, 37.1], [40.0, 37.0], [37.0, 36.8], [36.0, 36.0], [32.0, 36.0], [29.0, 36.5], [27.0, 37.0], [26.0, 39.0]]);
const BALCANES = cw([[15.8, 44.9], [19.0, 45.2], [22.4, 44.7], [25.0, 43.7], [28.8, 44.9], [29.7, 45.3], [28.2, 41.3], [26.3, 40.0], [24.0, 37.0], [22.0, 36.4], [21.0, 37.5], [19.4, 40.2], [19.4, 42.0], [16.5, 43.5]]);
const LEVANTE_EGIPTO = cw([
  [35.8, 36.9], [37.0, 37.0], [40.0, 37.2], [42.0, 37.1], [40.5, 34.5], [38.5, 32.5], [38.0, 29.5], [39.5, 26.5], [40.8, 23.5], [41.5, 20.5],
  [40.2, 19.8], [38.8, 21.5], [37.5, 24.5], [35.8, 27.5], [34.2, 27.8], [35.5, 23.5], [33.0, 22.0], [25.0, 22.0], [25.0, 31.6], [32.0, 31.4], [34.3, 31.5], [35.2, 33.5],
]);
const HUNGRIA = cw([[16.5, 46.2], [17.2, 47.4], [19.0, 47.9], [21.5, 48.0], [22.6, 47.0], [22.4, 44.7], [19.0, 45.2], [16.5, 46.2]]);
const IRAK = cw([[42.0, 37.1], [44.0, 37.5], [46.0, 35.5], [46.0, 33.0], [48.5, 30.5], [47.6, 29.4], [45.0, 30.5], [42.5, 32.5], [40.5, 34.5]]);
const NORTE_AFRICA = cw([[-1.5, 35.4], [11.0, 37.5], [11.3, 33.0], [20.0, 30.6], [25.0, 31.6], [25.0, 29.5], [20.0, 29.2], [11.0, 29.5], [8.0, 31.5], [-1.5, 34.2]]);
const CRIMEA = cw([[28.5, 46.8], [33.0, 46.9], [36.6, 45.5], [36.4, 45.0], [33.5, 44.3], [32.5, 45.3], [30.0, 45.6], [28.5, 46.0]]);
const LEVANTE_1914 = cw([[35.8, 36.9], [37.0, 37.0], [40.0, 37.2], [42.0, 37.1], [44.0, 37.5], [46.0, 35.5], [46.0, 33.0], [48.5, 30.5], [47.6, 29.4], [43.0, 30.5], [38.0, 29.5], [39.5, 26.5], [40.8, 23.5], [41.5, 20.5], [40.2, 19.8], [38.8, 21.5], [37.5, 24.5], [35.8, 27.5], [34.9, 29.5], [34.3, 31.5], [35.2, 33.5]]);
const TRACIA_1914 = cw([[26.0, 42.0], [28.0, 42.0], [29.0, 41.2], [26.5, 40.4]]);

export const MAXIMO = [ANATOLIA, BALCANES, LEVANTE_EGIPTO, HUNGRIA, IRAK, NORTE_AFRICA, CRIMEA];
const capa = (poligono: LonLat[], revelar?: number, desde?: LonLat, color = OTOMANO, opacidad?: number): Capa => ({ poligono, color, revelar, desde, opacidad });

export const L: Record<string, LonLat> = {
  sogut: [30.18, 40.02],
  bursa: [29.06, 40.19],
  galipoli: [26.67, 40.41],
  kosovo: [21.1, 42.7],
  estambul: [28.98, 41.01],
  damasco: [36.29, 33.51],
  cairo: [31.24, 30.04],
  meca: [39.83, 21.42],
  medina: [39.61, 24.47],
  viena: [16.37, 48.21],
  mohacs: [18.68, 45.99],
  lepanto: [21.3, 38.33],
  ankara: [32.86, 39.93],
};

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => <Tierra estilo="dibujo" fronteras={0} fuentes={["mundo", "europa", "asia"]} {...props} />;

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(29, 40, 5), P(28, 37, 2.5));
    const co = e.en("continentes");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={MAXIMO.map((p) => capa(p, k(f, e.en("gobernar") - 10, 50), L.estambul))} />
              <Ciudad cam={cam} ll={L.estambul} nombre="Estambul" f={f} inicio={2} lado="izq" tam={32} />
              <Rotulo cam={cam} ll={[12, 49]} texto="Europa" f={f} inicio={co} tam={56} />
              <Rotulo cam={cam} ll={[47, 43]} texto="Asia" f={f} inicio={co + 5} tam={56} />
              <Rotulo cam={cam} ll={[24, 27]} texto="África" f={f} inicio={co + 10} tam={56} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="Un pequeño clan turco" y={240} tam={60} />
        <Titular f={f} inicio={e.en("gobernar")} texto={"EL IMPERIO\nOTOMANO"} y={320} tam={116} />
        <Caja f={f} inicio={co} texto="3 continentes" y={1640} fondo={VERDE_CAJA} tam={60} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  osman: ({ f }) => {
    const e = esc.osman;
    const cam = camino(f, 0, e.dur, P(31, 39.5, 3.5), P(30, 40.1, 6.5));
    const os = e.en("Osman");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(OSMAN_1300, k(f, e.en("fundo") - 4, 30), L.sogut)]} />
              <Rotulo cam={cam} ll={[33, 38.2]} texto="Anatolia" f={f} inicio={e.en("Anatolia")} tam={66} />
              <Ciudad cam={cam} ll={L.sogut} nombre="Söğüt" f={f} inicio={e.en("estado")} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={os} texto="OSMÁN I" y={1360} tam={116} />
        <Anio f={f} inicio={e.en("1299")} texto="1299" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  nombre: ({ f }) => {
    const e = esc.nombre;
    const cam = camino(f, 0, e.dur, P(30, 40.1, 6.5), P(30, 40.1, 7.2));
    const ot = e.en("otomano");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Zona trazo={trazo} cam={cam} capas={[capa(OSMAN_1300)]} />}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("nombre")} texto="OSMÁN" y={760} tam={130} />
        <Linea f={f} inicio={e.en("nombre") + 8} texto="↓" y={920} tam={90} />
        <Titular f={f} inicio={ot} texto="OTOMANO" y={1040} tam={130} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  balcanes: ({ f }) => {
    const e = esc.balcanes;
    const cam = camino(f, 0, e.dur, P(30, 40.1, 5.5), P(26, 41, 3.2));
    const eu = e.en("Europa");
    const ba = e.en("Balcanes");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ANATOLIA_1400, k(f, 0, 30), L.sogut), capa(BALCANES_1400, k(f, eu, ba - eu + 30), L.galipoli)]} />
              <FlechaG cam={cam} ruta={[[27.3, 40.2], [26.67, 40.41], [26.2, 41.2]]} t={k(f, eu - 8, 16)} color="#f2c230" grosor={12} />
              <Rotulo cam={cam} ll={[23.5, 43.2]} texto="Balcanes" f={f} inicio={ba} tam={66} />
              <Ciudad cam={cam} ll={L.estambul} nombre="Constantinopla" f={f} inicio={0} lado="der" tam={30} nota="aún bizantina" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={eu} texto="Cruzan a Europa" y={1480} fondo={NARANJA_CAJA} tam={52} giro={-2} />
        <Anio f={f} inicio={e.en("siglo")} texto="Siglo XIV" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  constantinopla: ({ f }) => {
    const e = esc.constantinopla;
    const cam = camino(f, 0, e.dur, P(26, 41, 3.2), P(29, 41, 7));
    const co = e.en("Constantinopla");
    const cerco = interpolate(f, [e.en("Mehmed"), co], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => {
            const p = aPantallaT(cam, L.estambul);
            return (
              <>
                <Zona trazo={trazo} cam={cam} capas={[capa(ANATOLIA_1400), capa(BALCANES_1400)]} />
                {p && cerco > 0 && f < co && (
                  <circle cx={p[0]} cy={p[1]} r={260 - 180 * cerco} fill="none" stroke="#f2c230" strokeWidth={10} strokeDasharray="26 18" opacity={0.9} />
                )}
                <Ciudad cam={cam} ll={L.estambul} nombre="Constantinopla" f={f} inicio={0} lado="der" tam={38} hundida={co} />
              </>
            );
          }}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Mehmed")} texto={"MEHMED II"} y={1300} tam={110} />
        <Linea f={f} inicio={e.en("Conquistador")} texto="el Conquistador" y={1430} tam={54} />
        <Anio f={f} inicio={e.en("1453")} texto="1453" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  estambul: ({ f }) => {
    const e = esc.estambul;
    const cam = camino(f, 0, e.dur, P(29, 41, 7), P(29, 41, 8));
    const es = e.en("Estambul");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ANATOLIA_1400), capa(BALCANES_1400), capa([[28.5, 41.4], [29.4, 41.4], [29.4, 40.8], [28.5, 40.8]])]} />
              <Ciudad cam={cam} ll={L.estambul} nombre={f >= es ? "Estambul" : "Constantinopla"} f={f} inicio={0} lado="der" tam={40} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("capital")} texto="Nueva capital" y={1480} fondo={VERDE_CAJA} tam={56} giro={-2} />
        <Titular f={f} inicio={es} texto="ESTAMBUL" y={1560} tam={110} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  selim: ({ f }) => {
    const e = esc.selim;
    const cam = camino(f, 0, e.dur, P(29, 40, 3.2), P(34, 31, 2.2));
    const si = e.en("Siria");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ANATOLIA), capa(BALCANES), capa(LEVANTE_EGIPTO, k(f, si - 4, e.en("Medina") - si + 20), L.damasco)]} />
              <Ciudad cam={cam} ll={L.damasco} nombre="Damasco" f={f} inicio={si} lado="der" tam={30} />
              <Ciudad cam={cam} ll={L.cairo} nombre="El Cairo" f={f} inicio={e.en("Egipto")} lado="izq" tam={32} />
              <Ciudad cam={cam} ll={L.medina} nombre="Medina" f={f} inicio={e.en("Medina")} lado="der" tam={30} />
              <Ciudad cam={cam} ll={L.meca} nombre="La Meca" f={f} inicio={e.en("Meca")} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("santas")} texto="Las ciudades santas" y={1640} fondo={VERDE_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  viena: ({ f }) => {
    const e = esc.viena;
    const cam = camino(f, 0, e.dur, P(30, 36, 2.2), P(22, 44, 3.0));
    const vi = e.en("Viena");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ANATOLIA), capa(BALCANES), capa(LEVANTE_EGIPTO), capa(HUNGRIA, k(f, e.en("llegaron") - 10, 30), L.mohacs)]} />
              <FlechaG cam={cam} ruta={[L.estambul, [26.5, 42.6], [23.3, 42.7], [20.5, 44.8], [18.7, 46.0], [17.5, 47.3], [16.6, 48.1]]} t={k(f, 0, vi)} color="#f2c230" grosor={12} />
              <Ciudad cam={cam} ll={L.viena} nombre="Viena" f={f} inicio={vi} lado="izq" tam={38} salvada={vi + 30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Soliman")} texto={"SOLIMÁN\nEL MAGNÍFICO"} y={1280} tam={96} />
        <Anio f={f} inicio={e.en("1529")} texto="1529" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  lepanto: ({ f }) => {
    const e = esc.lepanto;
    const cam = camino(f, 0, e.dur, P(16, 36, 2.6), P(21, 38, 4.2));
    const le = e.en("Lepanto");
    const p0 = 0;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => {
            const pl = aPantallaT(cam, L.lepanto);
            return (
              <>
                <Zona trazo={trazo} cam={cam} capas={[capa(ANATOLIA), capa(BALCANES), capa(LEVANTE_EGIPTO), capa(HUNGRIA), capa(NORTE_AFRICA, k(f, p0, 30), L.estambul)]} />
                {pl &&
                  [-1, 0, 1].map((i) => (
                    <Galera key={i} x={pl[0] + 90 + i * 70} y={pl[1] + i * 40} f={f + i * 7} escala={0.6} mira={-1} vela={f >= le ? "#9a9a9a" : "#f4ecd8"} />
                  ))}
                {pl &&
                  [-1, 0, 1].map((i) => (
                    <Galera key={`l${i}`} x={pl[0] - 160 + i * 60 + interpolate(f, [le - 30, le], [-120, 0], clamp)} y={pl[1] + 40 + i * 40} f={f + i * 5} escala={0.6} vela="#e3f0ff" />
                  ))}
                <Ciudad cam={cam} ll={L.lepanto} nombre="Lepanto" f={f} inicio={le} lado="der" hundida={le + 6} tam={36} />
              </>
            );
          }}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("flotas")} texto="Dueños del Mediterráneo" y={1460} fondo={VERDE_CAJA} tam={48} giro={-2} />
        <Sello f={f} inicio={le + 4} texto="Derrota" x={540} y={1300} tam={78} giro={-8} />
        <Anio f={f} inicio={e.en("1571")} texto="1571" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  viena2: ({ f }) => {
    const e = esc.viena2;
    const cam = camino(f, 0, e.dur, P(21, 38, 4.2), P(18, 46.5, 4.2));
    const fr = e.en("fracasaron");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={MAXIMO.map((p) => capa(p))} />
              <FlechaG cam={cam} ruta={[[19.0, 45.5], [17.8, 47.0], [16.6, 48.05]]} t={k(f, e.en("sitiar") - 8, 20)} color="#f2c230" grosor={12} />
              <FlechaG cam={cam} ruta={[[16.4, 48.0], [17.6, 46.8], [18.8, 45.4]]} t={k(f, fr, 24)} color="#ff4d42" grosor={12} />
              <Ciudad cam={cam} ll={L.viena} nombre="Viena" f={f} inicio={0} lado="izq" tam={38} salvada={fr} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={fr} texto="Fracaso" x={540} y={1300} tam={80} giro={-8} />
        <Caja f={f} inicio={e.en("declive")} texto="Empieza el declive" y={1480} fondo="rgba(14,16,22,0.92)" tam={50} />
        <Anio f={f} inicio={e.en("1683")} texto="1683" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  maximo: ({ f }) => {
    const e = esc.maximo;
    const cam = camino(f, 0, e.dur, P(18, 46.5, 4.2), P(24, 36, 2.1));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Zona trazo={trazo} cam={cam} capas={MAXIMO.map((p) => capa(p))} />}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("millones")} texto={"+5 MILLONES\nDE KM²"} y={1300} tam={104} />
        <Caja f={f} inicio={e.en("maximo")} texto="Su máximo" y={1200} fondo={VERDE_CAJA} tam={52} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  guerra: ({ f }) => {
    const e = esc.guerra;
    const cam = camino(f, 0, e.dur, P(24, 36, 2.1), P(33, 35, 2.4));
    const de = e.en("desmorono");
    const fuera = interpolate(f, [e.en("perder"), de + 10], [1, 0], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[...MAXIMO.map((p) => capa(p, undefined, undefined, OTOMANO, fuera)), capa(ANATOLIA), capa(TRACIA_1914), capa(LEVANTE_1914, undefined, undefined, OTOMANO, interpolate(f, [de, de + 14], [1, 0.25], clamp))]} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("Primera")} texto="Primera Guerra Mundial" y={1400} tam={52} />
        <Sello f={f} inicio={de} texto="Derrota" x={540} y={1560} tam={78} giro={-8} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  turquia: ({ f }) => {
    const e = esc.turquia;
    const cam = camino(f, 0, e.dur, P(33, 35, 2.4), P(35, 39, 3.6));
    const tu = e.en("Turquia");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={[capa(ANATOLIA, undefined, undefined, OTOMANO, interpolate(f, [tu - 6, tu + 6], [1, 0], clamp)), capa(TRACIA_1914, undefined, undefined, OTOMANO, interpolate(f, [tu - 6, tu + 6], [1, 0], clamp))]} />
              <Paises trazo={trazo} nombres={["Turkey"]} color={TURQUIA} f={f} inicio={tu} />
              <Ciudad cam={cam} ll={L.ankara} nombre="Ankara" f={f} inicio={tu + 8} lado="der" tam={34} nota="nueva capital" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("sultan")} texto="Adiós al último sultán" y={1300} fondo="rgba(14,16,22,0.92)" tam={48} />
        <Titular f={f} inicio={tu} texto="TURQUÍA" y={1400} tam={116} />
        <Anio f={f} inicio={e.en("1922")} texto="1922" y={1600} x={370} />
        <Anio f={f} inicio={e.en("1923")} texto="1923" y={1600} x={710} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, P(24, 38, 2.3), P(24, 37, 2.1));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Zona trazo={trazo} cam={cam} capas={MAXIMO.map((p) => capa(p, k(f, 0, 30), L.estambul))} />}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Qué imperio" y={1240} tam={64} />
        <Titular f={f} inicio={10} texto="QUIERES VER?" y={1320} tam={110} />
        <Caja f={f} inicio={e.en("Comenta")} texto="Comenta" y={1640} fondo={NARANJA_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
