import React from "react";
import { AbsoluteFill } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, FlechaG, Linea, NARANJA, Paises, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { Anio, camino, k, P, Vineta } from "../MarcoPolo/Piezas";

// Simón Bolívar: los países que liberó en rojo, sus campañas como flechas doradas.
const ORO = "#f2c230";
const AZUL_SM = "#9fd0ff"; // San Martín
const NARANJA_CAJA = "#d9773a";
const VERDE_CAJA = "#156e46";
const CINCO = ["Venezuela", "Colombia", "Ecuador", "Peru", "Bolivia"];
const GRAN_COLOMBIA = ["Venezuela", "Colombia", "Ecuador", "Panama"];

export const L: Record<string, LonLat> = {
  caracas: [-66.9, 10.5],
  kingston: [-76.79, 17.99],
  angostura: [-63.55, 8.12],
  tame: [-71.73, 6.46],
  pisba: [-72.48, 5.73],
  boyaca: [-73.4, 5.45],
  bogota: [-74.07, 4.71],
  carabobo: [-68.15, 10.1],
  valencia: [-68.0, 10.18],
  quito: [-78.5, -0.22],
  pichincha: [-78.6, -0.17],
  guayaquil: [-79.9, -2.19],
  lima: [-77.03, -12.05],
  junin: [-76.0, -11.15],
  ayacucho: [-74.22, -13.16],
  sucre: [-65.26, -19.04],
  lapaz: [-68.15, -16.5],
  santamarta: [-74.2, 11.24],
  angosturaRio: [-63.55, 8.12],
};

// rutas (aproximadas)
const R_JAMAICA: LonLat[] = [L.caracas, [-68.5, 11.6], [-71.5, 13.4], [-74.5, 15.8], [-76.6, 17.8]];
const R_ANDES: LonLat[] = [L.angostura, [-66, 7.7], [-68.5, 7.1], [-70.6, 6.8], L.tame, [-72.1, 6.0], L.pisba, [-73.0, 5.7], L.boyaca];
const R_BOGOTA: LonLat[] = [L.boyaca, [-73.75, 5.1], L.bogota];
const R_CARABOBO: LonLat[] = [L.bogota, [-73.0, 7.5], [-71.3, 8.8], [-69.8, 9.6], L.carabobo];
const R_SUCRE: LonLat[] = [L.guayaquil, [-79.3, -1.3], [-78.9, -0.8], L.quito];
const R_BOLIVAR_SUR: LonLat[] = [L.bogota, [-76, 2.5], [-77.5, 1.2], L.quito, [-79.0, -1.2], L.guayaquil];
const R_SANMARTIN: LonLat[] = [L.lima, [-79, -10], [-81, -5], [-80.6, -3.2], L.guayaquil];
const R_PERU: LonLat[] = [[-79.0, -7.2], [-77.5, -9.5], L.junin, [-75.2, -12.2], L.ayacucho];

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => <Tierra estilo="dibujo" fronteras={0.45} fuentes={["mundo", "america_norte", "sudamerica"]} {...props} />;

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(-72, 2, 3.4), P(-70, -6, 2.5));
    const ci = e.en("cinco");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              {CINCO.map((n, i) => (
                <Paises key={n} trazo={trazo} nombres={[n]} color={NARANJA} f={f} inicio={ci - 6 + i * 7} />
              ))}
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="Un solo hombre" y={250} tam={60} />
        <Titular f={f} inicio={e.en("libero")} texto={"LIBERÓ\n5 PAÍSES"} y={330} tam={120} />
        <Caja f={f} inicio={e.en("Sudamerica")} texto="Sudamérica" y={1640} fondo={NARANJA_CAJA} tam={58} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  caracas: ({ f }) => {
    const e = esc.caracas;
    const cam = camino(f, 0, e.dur, P(-70, 0, 2.6), P(-66.9, 9.5, 6.5));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={L.caracas} nombre="Caracas" f={f} inicio={e.en("Caracas") - 4} lado="der" tam={40} />}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Simon")} texto={"SIMÓN\nBOLÍVAR"} y={1240} tam={116} />
        <Caja f={f} inicio={e.en("rica")} texto="Familia muy rica" y={1520} fondo={VERDE_CAJA} tam={50} giro={-2} />
        <Anio f={f} inicio={e.en("1783")} texto="1783" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  jamaica: ({ f }) => {
    const e = esc.jamaica;
    const cam = camino(f, 0, e.dur, P(-66.9, 9.5, 6.5), P(-71.5, 13.2, 3.9));
    const hu = e.en("huir");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_JAMAICA} t={k(f, hu - 6, 30)} color={ORO} grosor={11} />
              <Ciudad
                cam={cam}
                ll={L.caracas}
                nombre="Caracas"
                f={f}
                inicio={0}
                lado="der"
                tam={36}
                salvada={f < e.en("recuperaron") ? e.en("libero") : undefined}
                hundida={e.en("recuperaron")}
              />
              <Ciudad cam={cam} ll={L.kingston} nombre="Jamaica" f={f} inicio={e.en("Jamaica")} lado="der" tam={34} nota="exilio" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("recuperaron")} texto="Los españoles vuelven" y={1430} fondo="rgba(14,16,22,0.92)" tam={46} />
        <Anio f={f} inicio={e.en("1813")} texto="1813" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  andes: ({ f }) => {
    const e = esc.andes;
    const cam = camino(f, 0, e.dur, P(-67.5, 8.5, 4.2), P(-69.6, 6.6, 4.9));
    const an = e.en("Andes");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={L.angostura} nombre="Angostura" f={f} inicio={0} lado="der" tam={30} />
              <FlechaG cam={cam} ruta={R_ANDES} t={k(f, 6, e.dur - 20)} color={ORO} grosor={12} />
              <Rotulo cam={cam} ll={[-73.4, 7.6]} texto="Los Andes" f={f} inicio={an} tam={54} />
              <Ciudad cam={cam} ll={L.pisba} nombre="Páramo de Pisba" f={f} inicio={an + 10} lado="izq" tam={28} nota="4.000 m" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("imposible")} texto={"CRUZÓ\nLOS ANDES"} y={1250} tam={112} />
        <Anio f={f} inicio={e.en("1819")} texto="1819" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  boyaca: ({ f }) => {
    const e = esc.boyaca;
    const cam = camino(f, 0, e.dur, P(-72.5, 5.8, 6), P(-73.7, 5.1, 8.5));
    const bo = e.en("Boyaca");
    const bg = e.en("Bogota");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_ANDES.slice(-3)} t={1} color={ORO} grosor={12} />
              <FlechaG cam={cam} ruta={R_BOGOTA} t={k(f, bo + 4, bg - bo)} color={ORO} grosor={12} />
              <Ciudad cam={cam} ll={L.boyaca} nombre="Boyacá" f={f} inicio={bo - 4} lado="der" tam={36} salvada={bo + 6} />
              <Ciudad cam={cam} ll={L.bogota} nombre="Bogotá" f={f} inicio={bg - 4} lado="izq" tam={38} salvada={bg + 4} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={bo + 6} texto="Victoria" x={540} y={1430} tam={78} giro={-8} color="#2e7d32" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  grancolombia: ({ f }) => {
    const e = esc.grancolombia;
    const cam = camino(f, 0, e.dur, P(-73.7, 5.1, 8.5), P(-72, 4, 3.0));
    const gc = e.en("Gran");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={GRAN_COLOMBIA} color={NARANJA} f={f} inicio={gc - 8} />
              <Ciudad cam={cam} ll={L.bogota} nombre="Bogotá" f={f} inicio={0} lado="izq" tam={32} nota="capital" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={gc} texto={"LA GRAN\nCOLOMBIA"} y={1220} tam={116} />
        <Caja f={f} inicio={e.en("gigante")} texto="Un nuevo país gigante" y={1500} fondo={VERDE_CAJA} tam={48} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  carabobo: ({ f }) => {
    const e = esc.carabobo;
    const cam = camino(f, 0, e.dur, P(-72, 4, 3.0), P(-67.5, 9.0, 5.2));
    const ca = e.en("Carabobo");
    const ve = e.en("Venezuela");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Colombia", "Ecuador", "Panama"]} color={NARANJA} f={f} inicio={-30} />
              <Paises trazo={trazo} nombres={["Venezuela"]} color={NARANJA} f={f} inicio={ve} />
              <FlechaG cam={cam} ruta={R_CARABOBO} t={k(f, 0, ca)} color={ORO} grosor={12} />
              <Ciudad cam={cam} ll={L.carabobo} nombre="Carabobo" f={f} inicio={ca - 4} lado="izq" tam={36} salvada={ca + 6} />
              <Ciudad cam={cam} ll={L.caracas} nombre="Caracas" f={f} inicio={ve} lado="der" tam={34} salvada={ve} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={ve} texto="Venezuela libre" y={1450} fondo={VERDE_CAJA} tam={58} giro={-3} />
        <Anio f={f} inicio={e.en("1821")} texto="1821" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  pichincha: ({ f }) => {
    const e = esc.pichincha;
    const cam = camino(f, 0, e.dur, P(-75, 3, 3.6), P(-78.8, -1.0, 6.8));
    const pi = e.en("Pichincha");
    const qu = e.en("Quito");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Ecuador"]} color={NARANJA} f={f} inicio={qu} />
              <FlechaG cam={cam} ruta={R_SUCRE} t={k(f, 4, pi)} color={ORO} grosor={12} />
              <Ciudad cam={cam} ll={L.guayaquil} nombre="Guayaquil" f={f} inicio={0} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={L.quito} nombre="Quito" f={f} inicio={qu - 4} lado="der" tam={38} salvada={qu + 4} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("Sucre")} texto={"ANTONIO JOSÉ\nDE SUCRE"} y={1220} tam={92} />
        <Anio f={f} inicio={e.en("1822")} texto="1822" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  guayaquil: ({ f }) => {
    const e = esc.guayaquil;
    const cam = camino(f, 0, e.dur, P(-78.8, -1.0, 6.8), P(-78.5, -5, 3.4));
    const sm = e.en("San");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_BOLIVAR_SUR} t={k(f, 0, 40)} color={ORO} grosor={11} />
              <FlechaG cam={cam} ruta={R_SANMARTIN} t={k(f, sm - 10, 34)} color={AZUL_SM} grosor={11} />
              <Ciudad cam={cam} ll={L.guayaquil} nombre="Guayaquil" f={f} inicio={e.en("Guayaquil") - 4} lado="izq" tam={36} nota="1822" />
              <Ciudad cam={cam} ll={L.lima} nombre="Lima" f={f} inicio={sm} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={6} texto="Bolívar" y={1360} x={330} fondo={NARANJA_CAJA} tam={50} giro={-3} />
        <Caja f={f} inicio={sm} texto="San Martín" y={1360} x={760} fondo="#1d4f91" tam={50} giro={3} />
        <Linea f={f} inicio={e.en("libertador")} texto="el libertador del sur" y={1440} tam={46} color={AZUL_SM} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  ayacucho: ({ f }) => {
    const e = esc.ayacucho;
    const cam = camino(f, 0, e.dur, P(-78.5, -5, 3.4), P(-75.5, -11.5, 4.6));
    const ju = e.en("Junin");
    const ay = e.en("Ayacucho");
    const pe = e.en("Peru");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Colombia", "Ecuador", "Venezuela"]} color={NARANJA} f={f} inicio={-30} />
              <Paises trazo={trazo} nombres={["Peru"]} color={NARANJA} f={f} inicio={pe - 4} />
              <FlechaG cam={cam} ruta={R_PERU} t={k(f, 0, ay)} color={ORO} grosor={12} />
              <Ciudad cam={cam} ll={L.junin} nombre="Junín" f={f} inicio={ju - 4} lado="der" tam={34} salvada={ju + 6} />
              <Ciudad cam={cam} ll={L.ayacucho} nombre="Ayacucho" f={f} inicio={ay - 4} lado="der" tam={36} salvada={ay + 6} />
              <Ciudad cam={cam} ll={L.lima} nombre="Lima" f={f} inicio={0} lado="izq" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sello f={f} inicio={pe} texto="Perú libre" x={540} y={1420} tam={74} giro={-8} color="#2e7d32" />
        <Anio f={f} inicio={e.en("1824")} texto="1824" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  bolivia: ({ f }) => {
    const e = esc.bolivia;
    const cam = camino(f, 0, e.dur, P(-75.5, -11.5, 4.6), P(-66, -17, 4.0));
    const bo = e.en("Bolivia");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Peru"]} color={NARANJA} f={f} inicio={-30} />
              <Paises trazo={trazo} nombres={["Bolivia"]} color={NARANJA} f={f} inicio={bo - 6} />
              <Ciudad cam={cam} ll={L.sucre} nombre="Sucre" f={f} inicio={bo + 8} lado="der" tam={30} nota="la ciudad de su general" />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={e.en("nombre")} texto="Un país con su nombre:" y={1220} tam={56} />
        <Titular f={f} inicio={bo} texto="BOLIVIA" y={1300} tam={130} />
        <Anio f={f} inicio={e.en("ano")} texto="1825" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  muerte: ({ f }) => {
    const e = esc.muerte;
    const cam = camino(f, 0, e.dur, P(-66, -17, 4.0), P(-73, 5, 3.0));
    const ro = e.en("rompia");
    const roto = f >= ro;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              {!roto && <Paises trazo={trazo} nombres={GRAN_COLOMBIA} color={NARANJA} f={f} inicio={-30} />}
              {roto && (
                <>
                  <Paises trazo={trazo} nombres={["Venezuela"]} color="198,40,40" f={f} inicio={ro} />
                  <Paises trazo={trazo} nombres={["Colombia", "Panama"]} color="37,99,235" f={f} inicio={ro + 4} />
                  <Paises trazo={trazo} nombres={["Ecuador"]} color="230,150,30" f={f} inicio={ro + 8} />
                </>
              )}
              <Ciudad cam={cam} ll={L.santamarta} nombre="Santa Marta" f={f} inicio={e.en("Murio")} lado="der" tam={32} hundida={e.en("Murio") + 10} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("47")} texto="Con solo 47 años" y={1400} fondo="rgba(14,16,22,0.92)" tam={50} />
        <Sello f={f} inicio={ro + 6} texto="Se rompe" x={540} y={1540} tam={72} giro={-8} />
        <Anio f={f} inicio={e.en("1830")} texto="1830" y={1700} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, P(-70, -4, 2.6), P(-70, -6, 2.4));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Paises trazo={trazo} nombres={CINCO} color={NARANJA} f={f} inicio={-30} />}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Qué libertador" y={1240} tam={64} />
        <Titular f={f} inicio={10} texto="QUIERES VER?" y={1320} tam={110} />
        <Caja f={f} inicio={e.en("Comenta")} texto="Comenta" y={1640} fondo={NARANJA_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
