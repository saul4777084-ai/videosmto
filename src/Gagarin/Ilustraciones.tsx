import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Campesinas, Casco, Cohete, enTraza, Fuego, hasta, Paracaidista, Pulso, Trazado, Vostok } from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// Gagarin con el mapa de Napoleón (estilo dibujo, plano): la órbita de la Vostok 1 dibujada sobre el mundo,
// Baikonur y el Volga de cerca. Objetos solo donde el guion los nombra (cohete, cápsula, paracaídas, campesinas).
const ROJO = "198,40,40";
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";
const ORBITA_COLOR = "#ffd54f";

const BAIKONUR: LonLat = [63.342, 45.92];
const ATERRIZAJE: LonLat = [45.99, 51.27]; // cerca de Smelovka (Engels, Sarátov), junto al Volga
const SARATOV: LonLat = [46.03, 51.53];

// traza terrestre de una órbita de inclinación 64,95° desde Baikonur (periodo 89,3 min, la Tierra gira debajo)
const ORBITA: LonLat[] = (() => {
  const i = (64.95 * Math.PI) / 180;
  const u0 = Math.asin(Math.sin((BAIKONUR[1] * Math.PI) / 180) / Math.sin(i));
  const off = (u: number) => (Math.atan2(Math.cos(i) * Math.sin(u), Math.cos(u)) * 180) / Math.PI;
  const om = BAIKONUR[0] - off(u0);
  const pts: LonLat[] = [];
  for (let tm = 0; tm <= 90.5; tm += 1.5) {
    const u = u0 + (tm / 89.34) * 2 * Math.PI;
    const lat = (Math.asin(Math.sin(i) * Math.sin(u)) * 180) / Math.PI;
    const lon = om + off(u) - 0.2507 * tm;
    pts.push([((lon + 540) % 360) - 180, lat]);
  }
  pts.push(ATERRIZAJE);
  return pts;
})();
// fracción de la órbita en cada momento del viaje (por minutos)
const T_SIBERIA = 0.12;
const T_AMERICA = 0.62;
const T_AFRICA = 0.86;

const MUNDO = P(30, 12, 0.4, 900);
const PACIFICO = P(-150, -5, 0.62, 860);
const SUR = P(-60, -40, 0.75, 860);
const AFRICA = P(15, 5, 1.05, 860);
const KAZAJISTAN = P(63.3, 46, 3.6, 900);
const VOLGA = P(46.0, 51.4, 10, 860);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => <Tierra estilo="dibujo" fronteras={0.35} fuentes={["mundo", "europa", "asia"]} {...props} />;
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

// la órbita recorrida hasta t y la cápsula en su punta
type Trazo = Parameters<typeof Paises>[0]["trazo"];
const Orbita: React.FC<{ cam: CamaraT; trazo: Trazo; t: number; f: number; nave?: boolean; ancho?: number }> = ({ cam, trazo, t, f, nave = true, ancho = 6 }) => {
  const p = enTraza((ll) => aPantallaT(cam, ll), ORBITA, t);
  return (
    <>
      <Trazado d={trazo({ type: "LineString", coordinates: hasta(ORBITA, t) }) ?? ""} t={1} color={ORBITA_COLOR} ancho={ancho} brillo />
      {nave && p && t > 0 && t < 1 && (
        <g>
          <circle cx={p.x} cy={p.y} r={14 + 6 * Math.sin(f / 4)} fill="none" stroke="#fff" strokeWidth={3} opacity={0.7} />
          <Vostok x={p.x} y={p.y} ang={p.ang} s={0.55} />
        </g>
      )}
    </>
  );
};

// degradado oscuro abajo: los títulos se leen aunque debajo quede la Antártida blanca
const Pie: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(8,20,45,0) 56%, rgba(8,20,45,0.8) 74%, rgba(8,20,45,0.88) 100%)" }} />;

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = MUNDO;
    const t = interpolate(f, [6, e.dur - 10], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{(_p, trazo) => <Orbita cam={cam} trazo={trazo} t={t} f={f} />}</Mapa>
        <Vineta />
        <Pie />
        <Anio f={f} inicio={2} texto="12 abril 1961" y={1330} />
        <Titular f={f} inicio={10} texto={"LA 1ª VUELTA AL MUNDO\nDESDE EL ESPACIO"} y={1450} tam={84} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  yuri: ({ f }) => {
    const e = esc.yuri;
    const ba = e.en("Baikonur,");
    const cam = camino(f, 0, ba + 10, P(50, 50, 1.3, 900), KAZAJISTAN);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Kazakhstan"]} color="0,150,170" f={f} inicio={ba - 8} />
              <Rotulo cam={cam} ll={[70, 49]} texto="Kazajistán" f={f} inicio={e.en("Kazajistan.") - 4} tam={52} />
              <Ciudad cam={cam} ll={BAIKONUR} nombre="Baikonur" f={f} inicio={ba - 2} lado="izq" tam={36} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Casco x={540} y={560} s={1.5 * k(f, e.en("Yuri") - 6, 12)} />
        </Svg>
        <Titular f={f} inicio={e.en("Gagarin,") - 4} texto="YURI GAGARIN" y={1300} tam={110} />
        <Caja f={f} inicio={e.en("27") - 4} texto="27 años" y={1460} fondo={AZUL_CAJA} tam={54} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  vamonos: ({ f }) => {
    const e = esc.vamonos;
    const cam = KAZAJISTAN;
    const va = e.en("¡Vamonos!");
    const [bx, by] = pt(cam, BAIKONUR);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={BAIKONUR} nombre="Baikonur" f={f} inicio={0} lado="izq" tam={36} />}</Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Cohete x={bx} y={by - 70} f={f} t={k(f, va - 4, 130)} s={1.1} rotulo="CCCP" />
        </Svg>
        <Titular f={f} inicio={va - 2} texto="¡VÁMONOS!" y={1300} tam={140} />
        <Linea f={f} inicio={va + 6} texto="«¡Poyejali!»" y={1450} tam={56} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  vostok: ({ f }) => {
    const e = esc.vostok;
    const cam = camino(f, 0, 50, KAZAJISTAN, P(80, 52, 1.5, 900));
    const ci = e.en("300");
    const t = interpolate(f, [0, e.dur], [0, 0.06], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Ciudad cam={cam} ll={BAIKONUR} nombre="Baikonur" f={f} inicio={0} lado="izq" tam={34} />
              <Orbita cam={cam} trazo={trazo} t={t} f={f} nave={false} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Vostok x={560} y={620} ang={-12} s={2.2 * k(f, e.en("Vostok") - 6, 14)} />
        </Svg>
        <Caja f={f} inicio={e.en("Vostok") - 2} texto="Vostok 1" y={1250} fondo={ROJO_CAJA} tam={60} giro={-2} />
        <Titular f={f} inicio={ci - 4} texto="+300 km de altura" y={1420} tam={92} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  vuelta: ({ f }) => {
    const e = esc.vuelta;
    const cam = camino(f, 0, 40, P(80, 52, 1.5, 900), MUNDO);
    const t = interpolate(f, [0, e.dur], [0.06, T_SIBERIA + 0.05], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ORBITA }) ?? ""} t={1} color="rgba(255,255,255,0.35)" ancho={3} discontinuo />
              <Orbita cam={cam} trazo={trazo} t={t} f={f} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Linea f={f} inicio={e.en("vuelta") - 4} texto="Una vuelta entera a la Tierra" y={1330} tam={54} />
        <Titular f={f} inicio={e.en("27.000") - 4} texto="27.000 km/h" y={1450} tam={120} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  pacifico: ({ f }) => {
    const e = esc.pacifico;
    const pa = e.en("Pacifico");
    const am = e.en("America.");
    const cam = f < pa ? camino(f, 0, pa, MUNDO, PACIFICO) : camino(f, am - 20, am + 20, PACIFICO, SUR);
    const t = interpolate(f, [0, e.dur], [T_SIBERIA + 0.05, T_AMERICA], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Orbita cam={cam} trazo={trazo} t={t} f={f} />
              <Rotulo cam={cam} ll={[100, 62]} texto="Siberia" f={f} inicio={e.en("Siberia,") - 4} tam={50} salida={pa + 10} />
              <Rotulo cam={cam} ll={[-150, 10]} texto="Océano Pacífico" f={f} inicio={pa - 4} tam={52} />
              <Rotulo cam={cam} ll={[-64, -40]} texto="Sudamérica" f={f} inicio={am - 6} tam={48} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Creditos />
      </AbsoluteFill>
    );
  },

  africa: ({ f }) => {
    const e = esc.africa;
    const cam = camino(f, 0, 40, SUR, AFRICA);
    const fr = e.en("frenado");
    const t = interpolate(f, [0, fr], [T_AMERICA, T_AFRICA], clamp);
    const p = enTraza((ll) => aPantallaT(cam, ll), ORBITA, t);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Orbita cam={cam} trazo={trazo} t={t} f={f} />
              <Rotulo cam={cam} ll={[22, -12]} texto="África" f={f} inicio={e.en("Africa") - 4} tam={56} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>{p && f >= fr - 6 && <Fuego x={p.x + Math.cos((p.ang * Math.PI) / 180) * 40} y={p.y + Math.sin((p.ang * Math.PI) / 180) * 40} ang={p.ang + 180} s={0.45 * k(f, fr - 6, 8)} f={f} largo={140} />}</Svg>
        <Caja f={f} inicio={fr - 4} texto="Motores de frenado" y={1400} fondo={ROJO_CAJA} tam={54} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  paracaidas: ({ f }) => {
    const e = esc.paracaidas;
    const cam = camino(f, 0, 50, AFRICA, P(46, 51.3, 4, 900));
    const sa = e.en("salio");
    const pa = e.en("paracaidas.");
    // la cápsula cae; a 7 km Gagarin sale disparado y abre el paracaídas
    const caeC = interpolate(f, [0, e.dur], [380, 980], clamp);
    const sep = k(f, sa - 4, 20);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Orbita cam={cam} trazo={trazo} t={1} f={f} nave={false} ancho={5} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <g opacity={1 - k(f, pa + 20, 20) * 0.6}>
            <Vostok x={540 - sep * 150} y={caeC} ang={90} s={1.3} />
          </g>
          {f >= sa - 4 && <Paracaidista x={540 + sep * 170} y={caeC - 80 + (1 - sep) * 80} f={f} s={1.1} abre={k(f, pa - 10, 18)} />}
          {f >= e.en("7") - 4 && (
            <g transform="translate(140 760)" opacity={k(f, e.en("7") - 4, 10)}>
              <rect x={0} y={-36} width={180} height={70} rx={16} fill="#0d1b2a" stroke="#ffd54f" strokeWidth={4} />
              <text x={90} y={13} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={42} fill="#fff">
                7 km
              </text>
            </g>
          )}
        </Svg>
        <Caja f={f} inicio={pa - 6} texto="¡Bajó en paracaídas!" y={1420} fondo={AZUL_CAJA} tam={56} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  volga: ({ f }) => {
    const e = esc.volga;
    const vo = e.en("Volga,");
    const cam = camino(f, 0, vo + 10, P(46, 51.3, 4, 900), VOLGA);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Rotulo cam={cam} ll={[46.6, 51.85]} texto="Río Volga" f={f} inicio={vo - 4} tam={48} />
              <Ciudad cam={cam} ll={SARATOV} nombre="Sarátov" f={f} inicio={vo + 4} lado="der" tam={32} />
              <Ciudad cam={cam} ll={ATERRIZAJE} nombre="Aterrizó aquí" f={f} inicio={vo - 2} lado="izq" tam={36} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Pulso x={pt(cam, ATERRIZAJE)[0]} y={pt(cam, ATERRIZAJE)[1]} f={f} color="#ff7043" />
          <Campesinas x={420} y={1110} f={f} inicio={e.en("campesina") - 6} s={1.1} />
        </Svg>
        <Caja f={f} inicio={e.en("nieta.") - 4} texto="Una campesina y su nieta" y={1420} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  minutos: ({ f }) => {
    const e = esc.minutos;
    const cam = MUNDO;
    const t = interpolate(f, [0, e.dur - 10], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Orbita cam={cam} trazo={trazo} t={t} f={f} />
              <Ciudad cam={cam} ll={BAIKONUR} nombre="Baikonur" f={f} inicio={0} lado="der" tam={28} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Titular f={f} inicio={e.en("108") - 4} texto="108 MINUTOS" y={1380} tam={130} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  secreto: ({ f }) => {
    const e = esc.secreto;
    const cam = P(46, 51.3, 4, 900);
    const oc = e.en("oculto");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Russia"]} color={ROJO} f={f} inicio={oc - 10} />
              <Ciudad cam={cam} ll={ATERRIZAJE} nombre="Volga" f={f} inicio={0} lado="izq" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Pie />
        <Svg>
          <Vostok x={370} y={760} ang={90} s={1.2} />
          <Paracaidista x={720} y={760} f={f} s={0.95} />
        </Svg>
        <Sello f={f} inicio={oc - 2} texto="Secreto" x={540} y={1180} tam={90} giro={-8} />
        <Caja f={f} inicio={e.en("dentro") - 4} texto="No aterrizó dentro de la nave" y={1420} fondo={AZUL_CAJA} tam={46} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const cam = MUNDO;
    const e = esc.final;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{(_p, trazo) => <Orbita cam={cam} trazo={trazo} t={1} f={f} nave={false} />}</Mapa>
        <Vineta />
        <Pie />
        <Titular f={f} inicio={2} texto="YURI GAGARIN" y={1290} tam={110} />
        <Caja f={f} inicio={e.en("Comenta.") - 8} texto="¿Te habrías atrevido? Comenta" y={1480} fondo={ROJO_CAJA} tam={48} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
