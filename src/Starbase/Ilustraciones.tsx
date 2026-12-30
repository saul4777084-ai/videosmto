import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, enRuta, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Casco, denso, hasta, Pulso, Trazado } from "../comun/ObjetosEspacio";
import { Barra, Cohetito, Cota, Destello, Estatua, Estrellas, Explosion, Luna, Marte, Motores33, Pajaros, Resto, SaturnoV, Starship, Torre } from "../comun/PiezasCohetes";
import type { Escenario, Ilustracion } from "./escenas";

// Starbase, la ciudad de Elon Musk para ir a Marte. Mapa realista (satélite, brillo 1.2, mar 0.35): el sur de Texas,
// Boca Chica con satélite Sentinel-2 en primer plano, la frontera del río Bravo y Tamaulipas.
const BRILLO = 1.2;
const MAR = 0.35;
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";
const AZUL_EEUU = "40,110,255";
const VERDE_MX = "67,160,71";

const PAD: LonLat = [-97.157, 25.997]; // zona de lanzamiento de Starbase
const RIO: LonLat = [-97.156, 25.966]; // río Bravo (frontera), unos 3,5 km al sur
const BROWNSVILLE: LonLat = [-97.497, 25.901];
const MATAMOROS: LonLat = [-97.504, 25.869];
const BAGDAD: LonLat = [-97.152, 25.93]; // Playa Bagdad (Matamoros, Tamaulipas)
const COSTA_MX: LonLat[] = [...denso([-97.148, 25.94], [-97.2, 25.72], 12), ...denso([-97.2, 25.72], [-97.3, 25.5], 10)];

const G = (lon: number, lat: number, zoom: number, y = 900): CamaraT => ({ lon, lat, zoom, y });
const EEUU = P(-98, 33, 2.6, 860);
const TEXAS_SUR = P(-97.6, 26.6, 10, 860);
const SB = P(-97.3, 25.95, 40, 860);
const BOCA = P(-97.17, 25.982, 650, 860);
const PAD_CAM = P(-97.157, 25.997, 900, 1250);
const GOLFO = P(-96.8, 25.95, 36, 860);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} mar={MAR} fronteras={0.45} fuentes={["mundo", "america_norte", "eeuu", "mexico", "golfo_mx", "starbase", "bocachica"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);
const Sombra = () => <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)" }} />;
const Oscuro: React.FC<{ desde?: number }> = ({ desde = 45 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(rgba(0,0,0,0) ${desde}%, rgba(0,0,0,0.78) ${desde + 22}%)` }} />
);
const Velo: React.FC<{ o: number }> = ({ o }) => <AbsoluteFill style={{ background: "#050a14", opacity: o }} />;
type Trazo = (o: unknown) => string | null;
const linea = (trazo: Trazo, ruta: LonLat[]) => trazo({ type: "LineString", coordinates: ruta }) ?? "";

const RUTA_VUELO: LonLat[] = [...denso(PAD, [-96.95, 26.02], 10), ...denso([-96.95, 26.02], [-96.3, 25.95], 20)];
const RESTOS = Array.from({ length: 26 }, (_, i) => ({ u: random(`ru${i}`), dx: (random(`rx${i}`) - 0.5) * 26, dy: (random(`ry${i}`) - 0.5) * 18, g: random(`rg${i}`) * 360, s: 0.6 + random(`rs${i}`) * 0.7 }));

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const tx = e.en("Texas,");
    const mx = e.en("Mexico,");
    const cam = camino(f, 0, e.en("ciudad"), EEUU, TEXAS_SUR);
    const [px, py] = pt(cam, PAD);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.55}>
                <Paises trazo={trazo} nombres={["United States of America"]} color={AZUL_EEUU} f={f} inicio={tx - 6} />
                <Paises trazo={trazo} nombres={["Mexico"]} color={VERDE_MX} f={f} inicio={mx - 6} />
              </g>
              <Ciudad cam={cam} ll={PAD} nombre="Starbase" f={f} inicio={e.en("ciudad") - 4} lado="izq" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Pulso x={px} y={py} f={f} color="#ffd54f" />
        </Svg>
        <Titular f={f} inicio={e.en("Musk") - 6} texto={"LA CIUDAD DE\nELON MUSK"} y={1240} tam={100} />
        <Caja f={f} inicio={e.en("Marte.") - 6} texto="Para ir a Marte 🚀" y={1540} fondo={ROJO_CAJA} tam={56} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  ciudad: ({ f }) => {
    const e = esc.ciudad;
    const a = e.en("212");
    const b = e.en("6");
    const cam = camino(f, 0, 36, TEXAS_SUR, SB);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={PAD} nombre="Starbase" f={f} inicio={e.en("Starbase,") - 4} lado="izq" tam={34} />
              <Ciudad cam={cam} ll={BROWNSVILLE} nombre="Brownsville" f={f} inicio={20} lado="izq" tam={26} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Oscuro desde={42} />
        <Svg>
          <Barra y={1330} t={k(f, a - 6, 22)} ancho={(860 * 212) / 218} color="#43a047" etiqueta="A favor" valor={String(Math.round(212 * k(f, a - 6, 22)))} />
          <Barra y={1490} t={k(f, b - 6, 12)} ancho={(860 * 6) / 218} color="#e53935" etiqueta="En contra" valor="6" />
        </Svg>
        <Anio f={f} inicio={e.en("2025") - 6} texto="Mayo 2025" y={1130} />
        <Sello f={f} inicio={b + 6} texto="Ciudad oficial" x={540} y={1650} tam={60} giro={-6} color="#2e7d32" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  bocachica: ({ f }) => {
    const e = esc.bocachica;
    const tr = e.en("3");
    const fr = e.en("frontera");
    const cam = camino(f, 0, 44, SB, BOCA);
    const [px, py] = pt(cam, PAD);
    const [rx, ry] = pt(cam, RIO);
    const m = k(f, tr - 4, 18);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={PAD} nombre="Starbase" nota="Zona de lanzamiento" f={f} inicio={-30} lado="izq" tam={32} />
              <Rotulo cam={cam} ll={[-97.2, 26.012]} texto="EE. UU." f={f} inicio={fr - 2} tam={60} />
              <Rotulo cam={cam} ll={[-97.205, 25.952]} texto="México" f={f} inicio={e.en("Mexico.") - 6} tam={60} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {m > 0 && (
            <g>
              <line x1={px} y1={py + 20} x2={px} y2={py + 20 + (ry - py - 20) * m} stroke="#ffd54f" strokeWidth={7} strokeDasharray="18 10" />
              {m >= 1 && <circle cx={rx} cy={ry} r={14} fill="#ff5252" stroke="#fff" strokeWidth={4} />}
              <text x={px + 30} y={(py + ry) / 2 + 20} fill="#ffd54f" fontFamily="system-ui" fontWeight={900} fontSize={62} stroke="#000" strokeWidth={8} style={{ paintOrder: "stroke" }} opacity={m}>
                ~3 km
              </text>
            </g>
          )}
        </Svg>
        <Caja f={f} inicio={e.en("Boca") - 4} texto="Boca Chica" y={1400} fondo={AZUL_CAJA} tam={60} giro={-2} />
        <Caja f={f} inicio={fr - 4} texto="Río Bravo: la frontera" y={1550} fondo={ROJO_CAJA} tam={52} giro={1.5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  starship: ({ f }) => {
    const e = esc.starship;
    const st = e.en("Starship,");
    const cam = camino(f, 0, e.dur, BOCA, PAD_CAM);
    const sube = k(f, st - 10, 22);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => null}</Mapa>
        <Velo o={0.35 * sube} />
        <Vineta />
        <Sombra />
        <Svg>
          <g transform={`translate(0 ${(1 - sube) * 900})`}>
            <Starship x={540} y={1360} e={7.4} f={f} />
          </g>
        </Svg>
        <Titular f={f} inicio={st - 4} texto="STARSHIP" y={1420} tam={120} />
        <Caja f={f} inicio={e.en("grande") - 6} texto="El cohete más grande de la historia" y={1620} fondo={ROJO_CAJA} tam={46} giro={-1.5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  altura: ({ f }) => {
    const e = esc.altura;
    const al = e.en("120");
    const es = e.en("Estatua");
    const tt = e.en("33");
    const fuera = k(f, tt - 8, 10);
    const base = 1480;
    const E = 7;
    return (
      <AbsoluteFill>
        <Mapa camara={PAD_CAM} f={f}>{() => null}</Mapa>
        <Velo o={0.72} />
        <Svg>
          <Estrellas n={90} o={0.5} />
          <g opacity={1 - fuera}>
            <line x1={90} x2={990} y1={base} y2={base} stroke="rgba(255,255,255,0.5)" strokeWidth={4} />
            <Starship x={360} y={base} e={E} f={f} />
            <Cota x={250} y0={base} y1={base - 123 * E} texto="123 m" o={k(f, al - 4, 12)} lado={-1} />
            <g transform={`translate(0 ${(1 - k(f, es - 6, 14)) * 700})`}>
              <Estatua x={760} y={base} e={E} o={k(f, es - 6, 8)} />
            </g>
            <Cota x={930} y0={base} y1={base - 93 * E} texto="93 m" o={k(f, e.en("Libertad") - 2, 12)} lado={-1} />
          </g>
          {fuera > 0 && (
            <g opacity={fuera} transform={`translate(540 860) scale(${0.7 + 0.3 * fuera}) translate(-540 -860)`}>
              <Motores33 x={540} y={860} r={330} n={Math.round(33 * k(f, tt - 6, 22))} f={f} />
            </g>
          )}
        </Svg>
        {fuera > 0 && <Titular f={f} inicio={tt - 4} texto="33 MOTORES" y={1300} tam={110} />}
        {fuera <= 0 && <Linea f={f} inicio={es - 4} texto="Estatua de la Libertad con su pedestal" y={1540} tam={44} />}
        <Creditos />
      </AbsoluteFill>
    );
  },

  empuje: ({ f }) => {
    const e = esc.empuje;
    const db = e.en("doble");
    const sa = e.en("Saturno");
    const lu = e.en("Luna.");
    const base = 1180;
    const E = 6.2;
    return (
      <AbsoluteFill>
        <Mapa camara={PAD_CAM} f={f}>{() => null}</Mapa>
        <Velo o={0.78} />
        <Svg>
          <Estrellas n={90} o={0.5} />
          <Luna x={880} y={420} r={70} o={k(f, lu - 8, 12)} />
          <SaturnoV x={330} y={base} e={E} f={f} llama={0.6 * k(f, sa - 4, 12)} o={k(f, sa - 6, 8)} />
          <Starship x={720} y={base} e={E} f={f} llama={0.9 * k(f, db - 6, 12)} />
          <text x={330} y={base + 330} textAnchor="middle" fill="#fff" fontFamily="system-ui" fontWeight={900} fontSize={40} stroke="#000" strokeWidth={6} style={{ paintOrder: "stroke" }} opacity={k(f, sa - 6, 8)}>
            SATURNO V
          </text>
          <text x={720} y={base + 330} textAnchor="middle" fill="#fff" fontFamily="system-ui" fontWeight={900} fontSize={40} stroke="#000" strokeWidth={6} style={{ paintOrder: "stroke" }}>
            STARSHIP
          </text>
          <Barra y={1600} t={k(f, sa - 2, 14)} ancho={380} color="#eceff1" etiqueta="Saturno V (Apolo)" valor="×1" />
          <Barra y={1740} t={k(f, sa + 8, 18)} ancho={860} color="#ff9800" etiqueta="Starship" valor="más de ×2" />
        </Svg>
        <Creditos />
      </AbsoluteFill>
    );
  },

  explosion: ({ f }) => {
    const e = esc.explosion;
    const ab = e.en("abril");
    const ex = e.en("explosion");
    const t = k(f, ab - 6, Math.max(20, ex - ab + 4));
    const r = enRuta(GOLFO, hasta(RUTA_VUELO, Math.max(0.02, t)), 1);
    const reloj = Math.min(240, Math.round(240 * t));
    const pos = pt(GOLFO, hasta(RUTA_VUELO, 1).slice(-1)[0]);
    return (
      <AbsoluteFill>
        <Mapa camara={GOLFO} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={linea(trazo as Trazo, hasta(RUTA_VUELO, t))} t={1} color="#ffb74d" ancho={6} brillo />
              <Ciudad cam={GOLFO} ll={PAD} nombre="Starbase" f={f} inicio={-30} lado="izq" tam={30} />
              <Rotulo cam={GOLFO} ll={[-96.2, 26.6]} texto="Golfo de México" f={f} inicio={8} tam={52} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {r && f < ex && t > 0 && <Cohetito x={r.x} y={r.y} ang={r.ang} f={f} s={1.5} />}
          <Explosion x={pos[0]} y={pos[1]} f={f} inicio={ex - 2} s={1.4} />
          <Destello f={f} en={ex - 2} />
        </Svg>
        <Anio f={f} inicio={ab - 6} texto="20 abril 2023" y={1200} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", opacity: k(f, ab - 4, 8) }}>
          <span style={{ fontFamily: "ui-monospace, Menlo, monospace", fontWeight: 900, fontSize: 96, color: f >= ex - 2 ? "#ff5252" : "#fff", textShadow: "0 6px 18px #000" }}>
            T+ {Math.floor(reloj / 60)}:{String(reloj % 60).padStart(2, "0")}
          </span>
        </div>
        <Caja f={f} inicio={ex - 4} texto="¡Explotó a los 4 minutos!" y={1520} fondo={ROJO_CAJA} tam={54} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  captura: ({ f }) => {
    const e = esc.captura;
    const oc = e.en("octubre");
    const at = e.en("atrapo");
    const baja = k(f, oc - 10, Math.max(20, at - oc + 6));
    const cierre = k(f, at - 4, 10);
    const yB = interpolate(baja, [0, 1], [-200, 1080]); // base del propulsor
    return (
      <AbsoluteFill>
        <Mapa camara={PAD_CAM} f={f}>{() => null}</Mapa>
        <Velo o={0.6} />
        <Svg>
          <rect x={0} y={1480} width={1080} height={440} fill="rgba(20,24,30,0.65)" />
          <Torre x={600} y={1480} alto={950} brazos={300} yBrazos={640} cierre={cierre} />
          <Propulsor x={410} y={yB} f={f} llama={baja < 1 ? 1 : Math.max(0, 1 - k(f, at, 8))} />
        </Svg>
        <Anio f={f} inicio={oc - 6} texto="13 octubre 2024" y={1540} />
        <Titular f={f} inicio={at - 2} texto="¡ATRAPADO!" y={1660} tam={110} />
        <Caja f={f} inicio={e.en("brazos") - 4} texto="Dos brazos gigantes" y={1400} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  restos: ({ f }) => {
    const e = esc.restos;
    const re = e.en("restos");
    const ta = e.en("Tamaulipas,");
    const cam = camino(f, 0, 30, GOLFO, P(-97.3, 25.75, 46, 860));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.5}>
                <Paises trazo={trazo} nombres={["Mexico"]} color={VERDE_MX} f={f} inicio={ta - 6} />
              </g>
              <Ciudad cam={cam} ll={PAD} nombre="Starbase" f={f} inicio={-30} lado="izq" tam={28} />
              <Ciudad cam={cam} ll={MATAMOROS} nombre="Matamoros" f={f} inicio={ta - 4} lado="izq" tam={28} />
              <Ciudad cam={cam} ll={BAGDAD} nombre="Playa Bagdad" f={f} inicio={e.en("playas") - 4} lado="der" tam={30} hundida={ta} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {RESTOS.map((r, i) => {
            const [x, y] = pt(cam, enLinea(COSTA_MX, r.u));
            return <Resto key={i} x={x + r.dx} y={y + r.dy} s={r.s * k(f, re - 4 + i * 1.5, 8)} giro={r.g} />;
          })}
        </Svg>
        <Caja f={f} inicio={re - 6} texto="Restos en playas de México" y={1420} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Linea f={f} inicio={ta - 2} texto="Tamaulipas" y={1560} tam={56} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  refugio: ({ f }) => {
    const e = esc.refugio;
    const rf = e.en("refugio");
    const ec = e.en("ecologistas");
    const cam = camino(f, 0, e.dur, P(-97.2, 25.99, 220, 860), P(-97.19, 25.995, 300, 860));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={PAD} nombre="Starbase" f={f} inicio={-30} lado="der" tam={30} />
              <Rotulo cam={cam} ll={[-97.25, 26.03]} texto="Refugio de vida silvestre" f={f} inicio={rf - 4} tam={52} />
            </>
          )}
        </Mapa>
        <AbsoluteFill style={{ background: "rgba(46,125,50,0.18)", opacity: k(f, rf - 4, 12) }} />
        <Vineta />
        <Sombra />
        <Svg>
          <Pajaros x={300} y={760} f={f} o={k(f, rf, 14)} />
        </Svg>
        <Caja f={f} inicio={ec - 4} texto="Los ecologistas denuncian daños" y={1450} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  nasa: ({ f }) => {
    const e = esc.nasa;
    const na = e.en("NASA");
    const as = e.en("astronautas");
    const lu = e.en("Luna.");
    const llega = k(f, na, Math.max(20, lu - na));
    return (
      <AbsoluteFill style={{ background: "#03060d" }}>
        <Svg>
          <Estrellas n={200} />
          <Luna x={540} y={1500} r={560} />
          <g transform={`translate(0 ${(1 - llega) * -700})`}>
            <Starship x={540} y={1000} e={6.2} f={f} soloNave llama={0.6 * (1 - k(f, lu - 6, 10))} />
          </g>
          {[0, 1, 2, 3].map((i) => {
            const s = k(f, as - 4 + i * 4, 8);
            return s > 0 ? <Casco key={i} x={300 + i * 160} y={1180} s={0.9 * s} /> : null;
          })}
        </Svg>
        <Caja f={f} inicio={na - 4} texto="NASA · programa Artemis" y={700} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Titular f={f} inicio={lu - 6} texto={"DE VUELTA\nA LA LUNA"} y={410} tam={96} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  marte: ({ f }) => {
    const e = esc.marte;
    const pl = e.en("playa");
    const ma = e.en("Marte.");
    const cam = G(interpolate(f, [0, e.dur], [-104, -92], clamp), 22, 1.6, 1380);
    const [sx, sy] = pt(cam, PAD);
    const t = k(f, pl - 6, Math.max(30, ma - pl + 20));
    const ruta = (u: number): [number, number] => {
      const mx = 820;
      const my = 470;
      const cx = (sx + mx) / 2 - 360;
      const cy = (sy + my) / 2 - 260;
      return [(1 - u) * (1 - u) * sx + 2 * (1 - u) * u * cx + u * u * mx, (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * cy + u * u * my];
    };
    const n = 50;
    const d = Array.from({ length: n + 1 }, (_, i) => ruta((i / n) * t)).map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
    const [ax, ay] = ruta(t);
    const [bx, by] = ruta(Math.max(0, t - 0.01));
    return (
      <AbsoluteFill style={{ background: "#03060d" }}>
        <Svg>
          <Estrellas n={180} />
        </Svg>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={PAD} nombre="Starbase" f={f} inicio={-30} lado="izq" tam={30} />}
        </Mapa>
        <Svg>
          <Marte x={820} y={470} r={130} o={k(f, 4, 14)} />
          {t > 0 && <path d={d} fill="none" stroke="#ffb74d" strokeWidth={6} strokeDasharray="16 10" />}
          {t > 0 && t < 1 && <Cohetito x={ax} y={ay} ang={(Math.atan2(ay - by, ax - bx) * 180) / Math.PI} f={f} s={1.6} />}
        </Svg>
        <Caja f={f} inicio={e.en("sueño") - 4} texto="El sueño de Musk" y={1580} fondo="#263238" tam={50} giro={-2} />
        <Caja f={f} inicio={ma - 6} texto="Próxima parada: Marte" y={1720} fondo={ROJO_CAJA} tam={54} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, BOCA, P(-97.165, 25.99, 800, 1000));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={PAD} nombre="Starbase" f={f} inicio={-30} lado="izq" tam={30} />}</Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <g transform={`translate(0 ${-Math.pow(k(f, 16, 110), 2) * 520})`}>
            <Starship x={760} y={1000} e={4.4} f={f} llama={k(f, 4, 10) * 1.4} />
          </g>
        </Svg>
        <Titular f={f} inicio={4} texto={"¿LLEGARÁ\nA MARTE?"} y={1240} tam={110} />
        <Caja f={f} inicio={e.en("Comenta.") - 6} texto="Comenta 👇" y={1540} fondo={ROJO_CAJA} tam={64} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});

// punto a lo largo de una línea de puntos (u de 0 a 1)
const enLinea = (ruta: LonLat[], u: number): LonLat => ruta[Math.min(ruta.length - 1, Math.round(u * (ruta.length - 1)))];

// propulsor Super Heavy solo (para la captura con la torre), base en (x, y)
const Propulsor: React.FC<{ x: number; y: number; f: number; llama: number }> = ({ x, y, f, llama }) => {
  const e = 6.6;
  const w = 9 * e;
  const h = 71 * e;
  return (
    <g style={{ filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.6))" }}>
      {llama > 0 && (
        <g opacity={llama}>
          <ellipse cx={x} cy={y + 90} rx={w * 0.45} ry={100 * (1 + 0.1 * Math.sin(f * 2.2))} fill="rgba(255,140,40,0.7)" />
          <ellipse cx={x} cy={y + 60} rx={w * 0.25} ry={60} fill="#fff3c4" />
        </g>
      )}
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill="#cfd6dc" stroke="#4a5158" strokeWidth={3} />
      <rect x={x - w / 2} y={y - h} width={w * 0.3} height={h} fill="rgba(80,88,96,0.35)" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={x - w / 2} x2={x + w / 2} y1={y - h + (i + 1) * (h / 13)} y2={y - h + (i + 1) * (h / 13)} stroke="rgba(60,66,72,0.3)" strokeWidth={2} />
      ))}
      {[-1, 1].map((s) => (
        <rect key={s} x={s < 0 ? x - w / 2 - 18 : x + w / 2} y={y - h + 16} width={18} height={26} fill="#3b4148" />
      ))}
      <rect x={x - w / 2} y={y - h - 10} width={w} height={10} fill="#2d3238" />
    </g>
  );
};
