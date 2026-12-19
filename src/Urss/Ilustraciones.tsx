import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular, Zona } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { Anio, camino, clamp, cw, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Bandera, Corona, Estanteria, Estrella, TrozoMuro } from "./Objetos";

// La URSS con el aspecto de Napoleón: mapa dibujado (tierra verde, mar azul), la Unión Soviética en rojo con borde,
// el Pacto de Varsovia en rosa. Repúblicas = los países actuales de world-atlas (nombres en inglés).
const ROJO = "198,40,40";
const ROSA = "232,128,128";
const VERDE_LIBRE = "46,125,50";
const ROJO_CAJA = "#b71c1c";

const RUSIA = ["Russia"];
const ESLAVAS = ["Ukraine", "Belarus"];
const CAUCASO = ["Georgia", "Armenia", "Azerbaijan"];
const ASIA_CENTRAL = ["Kazakhstan", "Uzbekistan", "Turkmenistan", "Kyrgyzstan", "Tajikistan"];
const BALTICOS = ["Estonia", "Latvia", "Lithuania"];
const MOLDAVIA = ["Moldova"];
const QUINCE = [...RUSIA, ...ESLAVAS, ...CAUCASO, ...ASIA_CENTRAL, ...BALTICOS, ...MOLDAVIA];
const VARSOVIA = ["Poland", "Czechia", "Slovakia", "Hungary", "Romania", "Bulgaria", "Albania"];
// cada república con su color tras la ruptura (1991)
const COLORES: Record<string, string> = {
  Russia: "198,40,40",
  Ukraine: "242,194,48",
  Belarus: "46,125,50",
  Georgia: "142,68,173",
  Armenia: "230,120,30",
  Azerbaijan: "37,99,235",
  Kazakhstan: "0,150,170",
  Uzbekistan: "120,170,40",
  Turkmenistan: "180,90,140",
  Kyrgyzstan: "220,80,80",
  Tajikistan: "90,90,200",
  Estonia: "20,110,180",
  Latvia: "160,40,60",
  Lithuania: "60,160,90",
  Moldova: "210,160,40",
};

// la Alemania del Este (frontera interior alemana simplificada), recortada con la Alemania actual
const RDA: LonLat[] = (() => {
  const r = cw([
    [10.9, 54.0], [10.75, 53.6], [10.6, 53.35], [11.6, 53.03], [11.25, 52.9], [10.95, 52.6], [11.0, 52.25], [10.65, 51.95], [10.55, 51.6],
    [10.3, 51.42], [10.2, 51.35], [9.95, 51.2], [10.05, 50.9], [10.0, 50.65], [10.5, 50.35], [11.15, 50.3], [11.6, 50.4], [12.2, 50.3],
    [15.5, 50.3], [15.5, 55.2], [10.9, 55.2],
  ]);
  return [...r, r[0]];
})();

const L: Record<string, LonLat> = {
  moscu: [37.62, 55.75],
  petrogrado: [30.31, 59.94],
  berlin: [13.4, 52.52],
  vilna: [25.28, 54.69],
  kiev: [30.52, 50.45],
  minsk: [27.56, 53.9],
};

// vistas
const URSS = P(88, 57, 0.78, 900);
const OESTE = P(42, 53, 2.1, 900);
const CENTRO = P(62, 50, 1.25, 900);
const EUROPA_ESTE = P(28, 51, 2.5, 900);
const BALTICO = P(24.5, 56.2, 8, 880);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => <Tierra estilo="dibujo" fronteras={0.35} fuentes={["mundo", "europa", "asia"]} {...props} />;
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
type Trazo = Parameters<typeof Paises>[0]["trazo"];

// la URSS entera en rojo (con opacidad)
const Rojo: React.FC<{ trazo: Trazo; f: number; inicio?: number; o?: number; sin?: string[] }> = ({ trazo, f, inicio = 0, o = 1, sin = [] }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <Paises trazo={trazo} nombres={QUINCE.filter((n) => !sin.includes(n))} color={ROJO} f={f} inicio={inicio} />
    </g>
  );

const Anillo: React.FC<{ cam: CamaraT; ll: LonLat; f: number; inicio: number; r?: number }> = ({ cam, ll, f, inicio, r = 50 }) => {
  if (f < inicio) return null;
  const [x, y] = pt(cam, ll);
  const s = k(f, inicio, 12);
  const onda = ((f - inicio) % 30) / 30;
  return (
    <g>
      <circle cx={x} cy={y} r={r * s} fill="none" stroke="#fff" strokeWidth={6} />
      <circle cx={x} cy={y} r={r * s + onda * 40} fill="none" stroke="#f2c230" strokeWidth={4} opacity={1 - onda} />
    </g>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(88, 57, 0.7, 900), URSS);
    const de = e.en("desaparecio");
    const sale = interpolate(f, [de, de + 24], [1, 0.15], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Rojo trazo={trazo} f={f} inicio={0} o={sale} />}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={4} texto="LA URSS" y={1180} tam={150} />
        <Caja f={f} inicio={e.en("sexta") - 4} texto="Casi 1/6 de la Tierra" y={1380} fondo="#1d4f91" tam={54} giro={-2} />
        <Sello f={f} inicio={de + 2} texto="Desapareció" x={540} y={1560} tam={62} giro={-5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  revolucion: ({ f }) => {
    const e = esc.revolucion;
    const cam = camino(f, 0, 50, URSS, P(36, 58, 3.2, 900));
    const bo = e.en("bolcheviques");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.35 + 0.65 * k(f, bo - 4, 14)}>
                <Paises trazo={trazo} nombres={RUSIA} color={ROJO} f={f} inicio={0} />
              </g>
              <Ciudad cam={cam} ll={L.petrogrado} nombre="Petrogrado" nota="la revolución" f={f} inicio={e.en("revolucion") - 4} lado="izq" tam={34} />
              <Ciudad cam={cam} ll={L.moscu} nombre="Moscú" f={f} inicio={bo} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Corona x={790} y={760} f={f} inicio={e.en("revolucion") - 4} cae={e.en("zar") - 2} s={0.9} />
        </svg>
        <Anio f={f} inicio={e.en("1917,") - 2} texto="1917" y={1330} />
        <Caja f={f} inicio={e.en("zar") - 2} texto="Cae el zar" y={1460} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Caja f={f} inicio={bo + 4} texto="Los bolcheviques, al poder" y={1580} fondo="#1d4f91" tam={46} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  nacimiento: ({ f }) => {
    const e = esc.nacimiento;
    const cam = camino(f, 0, 40, P(36, 58, 3.2, 900), OESTE);
    const ru = e.en("Rusia,");
    const uc = e.en("Ucrania,");
    const bi = e.en("Bielorrusia");
    const ca = e.en("Caucaso.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={RUSIA} color={ROJO} f={f} inicio={0} />
              <Paises trazo={trazo} nombres={["Ukraine"]} color={ROJO} f={f} inicio={uc - 4} />
              <Paises trazo={trazo} nombres={["Belarus"]} color={ROJO} f={f} inicio={bi - 4} />
              <Paises trazo={trazo} nombres={CAUCASO} color={ROJO} f={f} inicio={ca - 6} />
              <Rotulo cam={cam} ll={[48, 58]} texto="Rusia" f={f} inicio={ru - 2} tam={56} />
              <Rotulo cam={cam} ll={[31.5, 49]} texto="Ucrania" f={f} inicio={uc - 2} tam={50} />
              <Rotulo cam={cam} ll={[28, 53.6]} texto="Bielorrusia" f={f} inicio={bi - 2} tam={46} />
              <Rotulo cam={cam} ll={[45, 41.5]} texto="Cáucaso" f={f} inicio={ca - 4} tam={46} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Estrella x={pt(cam, L.moscu)[0]} y={pt(cam, L.moscu)[1]} f={f} inicio={e.en("Sovietica:") - 4} r={46} />
        </svg>
        <Anio f={f} inicio={e.en("1922") - 2} texto="1922" y={1360} />
        <Caja f={f} inicio={e.en("Sovietica:") - 4} texto="Nace la Unión Soviética" y={1490} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  crece: ({ f }) => {
    const e = esc.crece;
    const as = e.en("Asia");
    const an = e.en("1940");
    const cam = f < an - 10 ? camino(f, 0, as + 10, OESTE, CENTRO) : camino(f, an - 10, an + 20, CENTRO, P(30, 56, 3.2, 900));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={[...RUSIA, ...ESLAVAS, ...CAUCASO]} color={ROJO} f={f} inicio={0} />
              <Paises trazo={trazo} nombres={ASIA_CENTRAL} color={ROJO} f={f} inicio={as - 4} />
              <Paises trazo={trazo} nombres={["Estonia"]} color={ROJO} f={f} inicio={e.en("Estonia,") - 4} />
              <Paises trazo={trazo} nombres={["Latvia"]} color={ROJO} f={f} inicio={e.en("Letonia") - 4} />
              <Paises trazo={trazo} nombres={["Lithuania", ...MOLDAVIA]} color={ROJO} f={f} inicio={e.en("Lituania.") - 4} />
              <Rotulo cam={cam} ll={[64, 44]} texto="Asia Central" f={f} inicio={as} tam={54} salida={an - 12} />
              <Rotulo cam={cam} ll={[25.5, 58.7]} texto="Estonia" f={f} inicio={e.en("Estonia,") - 2} tam={40} />
              <Rotulo cam={cam} ll={[25.5, 56.9]} texto="Letonia" f={f} inicio={e.en("Letonia") - 2} tam={40} />
              <Rotulo cam={cam} ll={[24, 55.2]} texto="Lituania" f={f} inicio={e.en("Lituania.") - 2} tam={40} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Anio f={f} inicio={an - 2} texto="1940" y={1380} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  varsovia: ({ f }) => {
    const e = esc.varsovia;
    const cam = camino(f, 0, 40, P(30, 56, 3.2, 900), EUROPA_ESTE);
    const va = e.en("Varsovia.");
    const es = e.en("Este");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Rojo trazo={trazo} f={f} />
              <Paises trazo={trazo} nombres={VARSOVIA} color={ROSA} f={f} inicio={es - 6} />
              <Zona trazo={trazo} cam={cam} recorte={["Germany"]} capas={[{ poligono: RDA, color: ROSA, opacidad: k(f, es - 6, 10) }]} />
              <Rotulo cam={cam} ll={[19.5, 49.5]} texto="Pacto de Varsovia" f={f} inicio={va - 4} tam={50} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("Guerra") - 2} texto="Tras la Segunda Guerra Mundial" y={1400} fondo="#1d4f91" tam={44} giro={-2} />
        <Caja f={f} inicio={es} texto="Toda Europa del Este" y={1520} fondo={ROJO_CAJA} tam={50} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  cifras: ({ f }) => {
    const e = esc.cifras;
    const cam = camino(f, 0, 40, EUROPA_ESTE, URSS);
    const re = e.en("republicas,");
    const hu = e.en("husos");
    const mi = e.en("millones");
    // once franjas horarias de oeste a este (de 2 en 2 tonos)
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Rojo trazo={trazo} f={f} />
              <Zona
                trazo={trazo}
                cam={cam}
                recorte={QUINCE}
                capas={Array.from({ length: 11 }, (_, i) => {
                  const l = 20 + i * 15;
                  const r = cw([[l, 30], [l + 15, 30], [l + 15, 82], [l, 82]]);
                  return { poligono: [...r, r[0]], color: i % 2 ? "242,194,48" : "120,20,20", opacidad: k(f, hu - 8 + i * 1.5, 6) * 0.55 };
                })}
              />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={re - 6} texto="15 REPÚBLICAS" y={1180} tam={90} />
        <Caja f={f} inicio={hu - 4} texto="11 husos horarios" y={1340} fondo="#1d4f91" tam={54} giro={-2} />
        <Caja f={f} inicio={mi - 4} texto="+280 millones de personas" y={1470} fondo={ROJO_CAJA} tam={48} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  crisis: ({ f }) => {
    const e = esc.crisis;
    const cam = camino(f, 0, e.dur, URSS, P(70, 55, 0.9, 900));
    const gris = interpolate(f, [e.en("hundio") - 6, e.en("hundio") + 14], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Rojo trazo={trazo} f={f} o={1 - gris * 0.45} />}
        </Mapa>
        <AbsoluteFill style={{ backdropFilter: `grayscale(${gris * 0.8}) brightness(${1 - gris * 0.2})` }} />
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Estanteria x={540} y={880} f={f} inicio={e.en("tiendas") - 6} vacia={k(f, e.en("faltaba") - 4, 26)} />
        </svg>
        <Anio f={f} inicio={e.en("80") - 4} texto="AÑOS 80" y={1330} />
        <Caja f={f} inicio={e.en("hundio") - 2} texto="La economía se hunde" y={1460} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Caja f={f} inicio={e.en("faltaba") - 2} texto="Tiendas vacías" y={1580} fondo="#1d4f91" tam={50} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  muro: ({ f }) => {
    const e = esc.muro;
    const re = e.en("republicas");
    const cam = f < re - 12 ? camino(f, 0, 30, P(70, 55, 0.9, 900), P(16, 52.5, 5, 900)) : camino(f, re - 12, re + 16, P(16, 52.5, 5, 900), URSS);
    const ind = e.en("independencia.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Rojo trazo={trazo} f={f} />
              {/* las repúblicas parpadean: piden irse */}
              {f >= ind - 10 &&
                QUINCE.filter((n) => n !== "Russia").map((n, i) => (
                  <g key={n} opacity={0.5 + 0.5 * Math.sin((f - ind) * 0.35 + i)}>
                    <Paises trazo={trazo} nombres={[n]} color={COLORES[n]} f={f} inicio={ind - 10} />
                  </g>
                ))}
              <Ciudad cam={cam} ll={L.berlin} nombre="Berlín" f={f} inicio={4} lado="izq" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <TrozoMuro x={640} y={700} f={f} inicio={e.en("Muro") - 6} rompe={k(f, e.en("Berlin,") + 8, 26)} s={0.75 * (1 - k(f, ind - 12, 10))} />
        </svg>
        <Anio f={f} inicio={e.en("1989") - 2} texto="1989" y={1330} />
        <Sello f={f} inicio={e.en("Muro") - 2} texto="Cae el Muro" x={540} y={1490} tam={70} giro={-6} color="#2e7d32" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  lituania: ({ f }) => {
    const e = esc.lituania;
    const cam = camino(f, 0, 30, URSS, BALTICO);
    const li = e.en("libre,");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Rojo trazo={trazo} f={f} sin={["Lithuania"]} />
              <Paises trazo={trazo} nombres={["Lithuania"]} color={ROJO} f={f} inicio={0} />
              <g opacity={k(f, li - 6, 12)}>
                <Paises trazo={trazo} nombres={["Lithuania"]} color={VERDE_LIBRE} f={f} inicio={0} />
              </g>
              <Rotulo cam={cam} ll={[23.9, 55.35]} texto="Lituania" f={f} inicio={2} tam={54} />
              <Ciudad cam={cam} ll={L.vilna} nombre="Vilna" f={f} inicio={8} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Bandera x={pt(cam, L.vilna)[0] + 6} y={pt(cam, L.vilna)[1] - 10} f={f} inicio={li - 4} franjas={["#fdb913", "#006a44", "#c1272d"]} alto={260} />
        </svg>
        <Anio f={f} inicio={e.en("1990.") - 4} texto="11 MARZO 1990" y={1360} />
        <Caja f={f} inicio={e.en("primera") - 2} texto="La primera en irse" y={1500} fondo="#2e7d32" tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  fin: ({ f }) => {
    const e = esc.fin;
    const cam = camino(f, 0, 30, BALTICO, URSS);
    const ex = e.en("existir.");
    const sale = interpolate(f, [ex - 10, ex + 12], [1, 0], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Rojo trazo={trazo} f={f} sin={["Lithuania"]} o={sale} />
              <Paises trazo={trazo} nombres={["Lithuania"]} color={VERDE_LIBRE} f={f} inicio={0} />
              <Ciudad cam={cam} ll={L.moscu} nombre="Moscú" f={f} inicio={6} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Bandera x={pt(cam, L.moscu)[0] + 4} y={pt(cam, L.moscu)[1] - 8} f={f} inicio={8} franjas={["#c62828"]} estrella alto={300} baja={k(f, ex - 12, 26)} s={1 - k(f, ex + 18, 10)} />
        </svg>
        <Anio f={f} inicio={e.en("25") - 2} texto="25 DICIEMBRE 1991" y={1300} />
        <Caja f={f} inicio={e.en("Gorbachov") - 2} texto="Dimite Gorbachov" y={1430} fondo="#1d4f91" tam={52} giro={-2} />
        <Sello f={f} inicio={ex - 6} texto="Fin de la URSS" x={540} y={1580} tam={70} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  quince: ({ f }) => {
    const e = esc.quince;
    const cam = URSS;
    const qu = e.en("15:");
    const ru = e.en("Rusia,");
    const ar = e.en("Armenia.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              {QUINCE.map((n, i) => (
                <Paises key={n} trazo={trazo} nombres={[n]} color={COLORES[n]} f={f} inicio={qu - 16 + i * 2} />
              ))}
              <Rotulo cam={cam} ll={[95, 62]} texto="Rusia: el más grande" f={f} inicio={ru - 2} tam={50} />
              <Anillo cam={cam} ll={[44.9, 40.2]} f={f} inicio={ar - 4} r={26} />
              <Rotulo cam={cam} ll={[44.9, 40.2]} texto="Armenia: el más pequeño" f={f} inicio={ar - 2} tam={44} dy={70} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={qu - 6} texto="15 PAÍSES" y={1250} tam={130} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, URSS, P(80, 55, 0.85, 900));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              {QUINCE.map((n) => (
                <Paises key={n} trazo={trazo} nombres={[n]} color={COLORES[n]} f={f} inicio={0} />
              ))}
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Qué país quieres" y={1180} tam={64} />
        <Titular f={f} inicio={8} texto={"VER EN\nEL MAPA?"} y={1270} tam={110} />
        <Caja f={f} inicio={e.en("Comenta.")} texto="Comenta" y={1560} fondo={ROJO_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
