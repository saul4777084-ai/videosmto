import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { geoCircle } from "d3-geo";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, SERIF, Titular } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Dino, Fuego, Hongo, Pulso, Roca, Sol, TorrePetroleo } from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// Chicxulub con el mapa de Napoleón (dibujo, plano): el golfo de México, la península de Yucatán (textura de
// zoom 8), el cráter de 180 km a medias entre tierra y mar y el anillo de cenotes. Objetos donde el guion los nombra.
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";
const ORO = "#f2c230";

const CRATER: LonLat = [-89.52, 21.3];
const RADIO_CRATER = 90 / 111.2; // 180 km de diámetro, en grados
const MERIDA: LonLat = [-89.62, 20.97];
// anillo de cenotes: arco sobre el borde del cráter en tierra (de Celestún a Dzilam de Bravo, por el sur de Mérida)
const CENOTES: LonLat[] = Array.from({ length: 34 }, (_, i) => {
  const a = ((200 + (i / 33) * 145) * Math.PI) / 180; // ángulos de 200° a 345° (medido desde el este, hacia el norte)
  const r = RADIO_CRATER * 0.92 + Math.sin(i * 7.7) * 0.03;
  return [CRATER[0] + (r * Math.cos(a)) / Math.cos((CRATER[1] * Math.PI) / 180), CRATER[1] + r * Math.sin(a)] as LonLat;
});

const GOLFO = P(-90, 23, 2.8, 860);
const YUCATAN = P(-89.2, 20.4, 24, 860);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="dibujo" fronteras={0.35} fuentes={["mundo", "america_norte", "yucatan"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);
const circulo = (centro: LonLat, grados: number) => geoCircle().center(centro).radius(grados).precision(1)();

const Destello: React.FC<{ f: number; en: number; dur?: number }> = ({ f, en, dur = 40 }) => {
  const o = interpolate(f, [en - 3, en, en + dur], [0, 0.95, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(255,255,235,${o}) 0%, rgba(255,214,140,${o * 0.85}) 45%, rgba(255,150,60,${o * 0.55}) 100%)` }} /> : null;
};

// el cráter: borde y anillo de picos, oscuro por dentro
type Trazo = Parameters<typeof Paises>[0]["trazo"];
const Crater: React.FC<{ trazo: Trazo; o: number; t?: number }> = ({ trazo, o, t = 1 }) => (
  <g opacity={o}>
    <path d={trazo(circulo(CRATER, RADIO_CRATER * t)) ?? ""} fill="rgba(90,40,20,0.35)" stroke="#ff7043" strokeWidth={8} />
    <path d={trazo(circulo(CRATER, RADIO_CRATER * 0.5 * t)) ?? ""} fill="none" stroke="#ffab91" strokeWidth={4} strokeDasharray="14 10" />
  </g>
);

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = GOLFO;
    const ca = e.en("cayo");
    const [cx, cy] = pt(cam, CRATER);
    const t = interpolate(f, [ca - 34, ca], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{(_p, trazo) => <Crater trazo={trazo} o={k(f, ca + 4, 20)} t={k(f, ca, 30)} />}</Mapa>
        <Vineta />
        <Svg>
          {f < ca + 1 && (
            <g>
              <Fuego x={1040 + (cx - 1040) * t} y={240 + (cy - 240) * t} ang={(Math.atan2(cy - 240, cx - 1040) * 180) / Math.PI} s={1.2} f={f} largo={320} />
              <Roca x={1040 + (cx - 1040) * t} y={240 + (cy - 240) * t} s={0.55} giro={f * 3} />
            </g>
          )}
          {f >= ca && <Pulso x={cx} y={cy} f={f} color="#ff7043" r={120} />}
          <Dino x={250} y={1150} s={0.9 * k(f, 4, 12)} f={f} cae={k(f, e.en("dinosaurios.") - 6, 20)} />
        </Svg>
        <Destello f={f} en={ca} />
        <Linea f={f} inicio={2} texto="Hace 66 millones de años" y={1320} tam={54} />
        <Titular f={f} inicio={e.en("dinosaurios.") - 8} texto={"EL FIN DE\nLOS DINOSAURIOS"} y={1430} tam={100} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  asteroide: ({ f }) => {
    const e = esc.asteroide;
    const cam = GOLFO;
    const ev = e.en("Everest.");
    // a escala: 45 px por km (Everest 8,8 km; asteroide ~10 km)
    const S = 45;
    const base = 1180;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <AbsoluteFill style={{ background: "rgba(2,8,20,0.45)" }} />
        <Svg>
          <g opacity={k(f, ev - 10, 12)}>
            <path d={`M 60 ${base} L 190 ${base - 5.5 * S} L 240 ${base - 7.2 * S} L 300 ${base - 8.8 * S} L 380 ${base - 6.6 * S} L 460 ${base - 4 * S} L 540 ${base} Z`} fill="#90a4ae" stroke="#37474f" strokeWidth={5} />
            <path d={`M 240 ${base - 7.2 * S} L 300 ${base - 8.8 * S} L 380 ${base - 6.6 * S} L 330 ${base - 6.9 * S} L 300 ${base - 6.2 * S} L 270 ${base - 7.0 * S} Z`} fill="#fff" />
            <text x={300} y={base + 60} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={42} fill="#fff">
              Everest · 8,8 km
            </text>
          </g>
          <g opacity={k(f, e.en("10") - 6, 12)}>
            <Roca x={790} y={base - 5 * S} s={(5 * S) / 62} giro={f * 0.4} />
            <text x={790} y={base + 60} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={42} fill={ORO}>
              Asteroide · 10 km
            </text>
          </g>
          <line x1={40} y1={base} x2={1040} y2={base} stroke="#fff" strokeWidth={4} opacity={0.6} />
        </Svg>
        <Titular f={f} inicio={e.en("10") - 4} texto="≈ 10 km" y={1400} tam={120} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  yucatan: ({ f }) => {
    const e = esc.yucatan;
    const yu = e.en("Yucatan,");
    const cam = camino(f, 0, yu + 14, GOLFO, YUCATAN);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.6}>
                <Paises trazo={trazo} nombres={["Mexico"]} color="46,125,50" f={f} inicio={e.en("Mexico.") - 6} />
              </g>
              <Rotulo cam={cam} ll={[-88.8, 19.9]} texto="Península de Yucatán" f={f} inicio={yu - 4} tam={50} />
              <Rotulo cam={cam} ll={[-90.6, 22.6]} texto="Golfo de México" f={f} inicio={yu + 6} tam={46} />
              <Ciudad cam={cam} ll={CRATER} nombre="Chicxulub" f={f} inicio={yu + 4} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("Mexico.") - 4} texto="México" y={1420} fondo="#2e7d32" tam={56} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  crater: ({ f }) => {
    const e = esc.crater;
    const cam = camino(f, 0, 40, YUCATAN, P(-89.5, 21.0, 34, 840));
    const ci = e.en("180");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Crater trazo={trazo} o={k(f, ci - 10, 14)} t={k(f, ci - 10, 30)} />
              <Ciudad cam={cam} ll={MERIDA} nombre="Mérida" f={f} inicio={ci + 20} lado="izq" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={ci - 4} texto="180 km" y={1380} tam={130} />
        <Caja f={f} inicio={e.en("enterrado") - 4} texto="Enterrado bajo tierra y mar" y={1590} fondo={AZUL_CAJA} tam={48} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  energia: ({ f }) => {
    const e = esc.energia;
    const cam = P(-89.5, 21.0, 34, 840);
    const mi = e.en("miles");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{(_p, trazo) => <Crater trazo={trazo} o={1} />}</Mapa>
        <Vineta />
        <AbsoluteFill style={{ background: "rgba(2,8,20,0.35)" }} />
        <Svg>
          {Array.from({ length: 48 }, (_, i) => (
            <Hongo key={i} x={120 + (i % 8) * 120} y={520 + Math.floor(i / 8) * 105} s={k(f, mi - 10 + i * 0.7, 8) * 0.85} />
          ))}
        </Svg>
        <Destello f={f} en={2} dur={26} />
        <Titular f={f} inicio={e.en("atomicas.") - 8} texto={"MILES DE MILLONES\nDE BOMBAS ATÓMICAS"} y={1300} tam={76} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  olas: ({ f }) => {
    const e = esc.olas;
    const cam = camino(f, 0, 30, P(-89.5, 21.0, 34, 840), P(-90, 23.5, 3.2, 860));
    const ol = e.en("olas");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Crater trazo={trazo} o={1} />
              {[0, 16, 32, 48].map((d, i) => {
                const r = interpolate(f, [ol - 10 + d, ol + 90 + d], [RADIO_CRATER, 9], clamp);
                const o = interpolate(f, [ol - 10 + d, ol + 90 + d], [1, 0.1], clamp);
                return f >= ol - 10 + d ? <path key={i} d={trazo(circulo(CRATER, r)) ?? ""} fill="none" stroke="#e3f6ff" strokeWidth={10 - i * 1.5} opacity={o} /> : null;
              })}
              <Rotulo cam={cam} ll={[-90.5, 25.8]} texto="Golfo de México" f={f} inicio={8} tam={46} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("kilometro") - 6} texto="OLAS DE +1 KM" y={1400} tam={110} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  polvo: ({ f }) => {
    const e = esc.polvo;
    const cam = camino(f, 0, 40, P(-90, 23.5, 3.2, 860), P(-70, 15, 0.6, 900));
    const po = e.en("polvo");
    const so = e.en("Sol");
    const [cx, cy] = pt(cam, CRATER);
    const nube = k(f, po - 10, 60);
    const oscuro = k(f, so - 4, 30);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${(cx / 1080) * 100}% ${(cy / 1920) * 100}%, rgba(40,30,25,${0.85 * nube}) 0%, rgba(40,30,25,${0.75 * nube}) ${10 + nube * 60}%, rgba(40,30,25,0) ${20 + nube * 90}%)` }} />
        <Vineta />
        <Svg>
          <g opacity={1 - oscuro * 0.75}>
            <Sol x={860} y={520} f={f} r={70} s={k(f, so - 10, 12)} />
          </g>
        </Svg>
        <Caja f={f} inicio={po - 4} texto="Polvo y azufre al cielo" y={1350} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Titular f={f} inicio={e.en("anos.") - 6} texto="AÑOS SIN SOL" y={1500} tam={110} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  extincion: ({ f }) => {
    const e = esc.extincion;
    const cam = P(-70, 15, 0.6, 900);
    const tr = e.en("tres");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <AbsoluteFill style={{ background: "rgba(30,24,20,0.6)" }} />
        <Vineta />
        <Svg>
          {[0, 1, 2, 3].map((i) => (
            <Dino key={i} x={175 + i * 245} y={880} s={0.62} color={i === 3 ? "#5d8a3a" : "#7b6f5f"} f={f} cae={i < 3 ? k(f, tr + i * 6, 18) : 0} />
          ))}
        </Svg>
        <Caja f={f} inicio={e.en("plantas") - 4} texto="Sin luz, sin plantas" y={1180} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Titular f={f} inicio={tr - 4} texto={"3 DE CADA 4\nESPECIES"} y={1330} tam={110} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  petroleo: ({ f }) => {
    const e = esc.petroleo;
    const cam = YUCATAN;
    const pe = e.en("petroleo.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Crater trazo={trazo} o={k(f, e.en("casualidad,") - 4, 16)} />
              <Ciudad cam={cam} ll={CRATER} nombre="Chicxulub" f={f} inicio={0} lado="der" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          <TorrePetroleo x={300} y={1080} f={f} inicio={e.en("1978,") - 6} s={1.0} />
        </Svg>
        <Anio f={f} inicio={e.en("1978,") - 4} texto="1978" y={1380} />
        <Caja f={f} inicio={pe - 4} texto="Buscando petróleo" y={1510} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  cenotes: ({ f }) => {
    const e = esc.cenotes;
    const ce = e.en("cenotes,");
    const cam = camino(f, 0, 30, YUCATAN, P(-89.5, 20.95, 40, 820));
    const n = Math.round(interpolate(f, [ce - 10, ce + 30], [0, CENOTES.length], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.45}>
                <Crater trazo={trazo} o={1} />
              </g>
              {CENOTES.slice(0, n).map((ll, i) => {
                const p = aPantallaT(cam, ll);
                return p ? <circle key={i} cx={p[0]} cy={p[1]} r={11} fill="#29b6f6" stroke="#fff" strokeWidth={3} /> : null;
              })}
              <Ciudad cam={cam} ll={MERIDA} nombre="Mérida" f={f} inicio={6} lado="izq" tam={30} />
              <Rotulo cam={cam} ll={[-89.3, 20.15]} texto="Anillo de cenotes" f={f} inicio={ce} tam={48} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          {/* un cenote de cerca */}
          {f >= e.en("pozos") - 6 && (
            <g transform={`translate(780 1180) scale(${k(f, e.en("pozos") - 6, 12)})`} style={{ filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.6))" }}>
              <ellipse rx={150} ry={60} fill="#5d4037" />
              <ellipse rx={120} ry={44} fill="#0288d1" />
              <ellipse cx={-20} cy={-6} rx={60} ry={14} fill="#4fc3f7" opacity={0.7} />
              <path d="M -150 0 Q -160 -60 -120 -70 M 150 0 Q 166 -50 130 -74" stroke="#2e7d32" strokeWidth={14} fill="none" strokeLinecap="round" />
            </g>
          )}
        </Svg>
        <Caja f={f} inicio={e.en("mayas.") - 4} texto="Los pozos sagrados de los mayas" y={1420} fondo={AZUL_CAJA} tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  humanos: ({ f }) => {
    const e = esc.humanos;
    const cam = camino(f, 0, e.dur, P(-89.5, 20.95, 40, 820), GOLFO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{(_p, trazo) => <Crater trazo={trazo} o={1} />}</Mapa>
        <Vineta />
        <Svg>
          <g transform={`translate(540 900) scale(${k(f, e.en("humanos") - 8, 14) * 1.2})`} style={{ filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.6))" }}>
            <circle cx={0} cy={-120} r={34} fill="#f1c9a5" stroke="#3e2723" strokeWidth={4} />
            <path d="M -50 100 L -40 -70 Q 0 -90 40 -70 L 50 100 Z" fill="#1e88e5" stroke="#0d47a1" strokeWidth={4} />
            <text x={0} y={-180} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={90} fill={ORO} stroke="rgba(0,0,0,0.6)" strokeWidth={6} paintOrder="stroke">
              ?
            </text>
          </g>
        </Svg>
        <Titular f={f} inicio={e.en("humanos") - 4} texto={"QUIZÁ NO\nEXISTIRÍAMOS"} y={1330} tam={100} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = GOLFO;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Crater trazo={trazo} o={1} />
              <Ciudad cam={cam} ll={CRATER} nombre="Chicxulub" f={f} inicio={0} lado="der" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          <Dino x={260} y={1180} s={0.8} f={f} />
        </Svg>
        <Sello f={f} inicio={2} texto="Hace 66 millones de años" x={540} y={1340} tam={52} giro={-4} />
        <Caja f={f} inicio={e.en("Comenta.") - 8} texto="¿Un mundo con dinosaurios? Comenta" y={1540} fondo={ROJO_CAJA} tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
