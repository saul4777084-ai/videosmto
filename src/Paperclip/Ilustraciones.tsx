import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Avion, denso, Pulso, Trazado } from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// Operación Paperclip con el mapa realista (satélite, brillo 1.2, mar 0.35): Europa en plano (Mercator), el norte de
// Alemania (Peenemünde, Nordhausen) con satélite Sentinel-2, el Atlántico en globo y Estados Unidos en plano.
const BRILLO = 1.2;
const MAR = 0.35;
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";
const VERDE_CAJA = "#2e7d32";

const PEENEMUNDE: LonLat = [13.78, 54.14];
const NORDHAUSEN: LonLat = [10.79, 51.5];
const LONDRES: LonLat = [-0.12, 51.51];
const AMBERES: LonLat = [4.4, 51.22];
const PARIS: LonLat = [2.35, 48.86];
const LIEJA: LonLat = [5.57, 50.63];
const LA_HAYA: LonLat = [4.3, 52.08]; // rampas de lanzamiento contra Londres
const EIFEL: LonLat = [6.9, 50.35]; // rampas contra Amberes, Lieja y París
const REUTTE: LonLat = [10.72, 47.49];
const BERLIN: LonLat = [13.4, 52.52];
const FORT_BLISS: LonLat = [-106.44, 31.81];
const HUNTSVILLE: LonLat = [-86.59, 34.73];
const CABO: LonLat = [-80.6, 28.57];
const MOSCU: LonLat = [37.62, 55.75];

const G = (lon: number, lat: number, zoom: number, y = 900): CamaraT => ({ lon, lat, zoom, y });
const EUROPA = P(7, 51.5, 5.2, 860);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} mar={MAR} fronteras={0.45} fuentes={["mundo", "europa", "alemania", "america_norte", "eeuu"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);
const Sombra = () => <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 50%, rgba(0,0,0,0.5) 100%)" }} />;

// cohete V-2 (blanco y negro a cuadros, cuatro aletas); «t» de 0 a 1 lo hace subir
const V2: React.FC<{ x: number; y: number; s?: number; f: number; t?: number; giro?: number }> = ({ x, y, s = 1, f, t = 0, giro = 0 }) => {
  const sube = t * t * 900;
  const llama = 1 + 0.2 * Math.sin(f * 2.3);
  return (
    <g
      transform={`translate(${x + Math.sin((giro * Math.PI) / 180) * sube} ${y - Math.cos((giro * Math.PI) / 180) * sube}) rotate(${giro}) scale(${s})`}
      style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }}
    >
      {t > 0 && (
        <>
          <path d={`M -18 92 Q 0 ${92 + 140 * llama} 18 92 Z`} fill="#ffb02e" />
          <path d={`M -10 92 Q 0 ${92 + 80 * llama} 10 92 Z`} fill="#fff3b0" />
        </>
      )}
      <path d="M -22 -60 Q 0 -150 22 -60 Z" fill="#f4f4f4" stroke="#222" strokeWidth={3} />
      <path d="M -22 -60 L -22 80 Q 0 96 22 80 L 22 -60 Z" fill="#f4f4f4" stroke="#222" strokeWidth={3} />
      {/* cuadros negros */}
      <path d="M -22 -60 L 0 -60 L 0 -10 L -22 -10 Z M 0 -10 L 22 -10 L 22 40 L 0 40 Z M -22 40 L 0 40 L 0 84 Q -12 90 -22 80 Z" fill="#1a1a1a" />
      <path d="M -22 50 L -48 96 L -22 86 Z M 22 50 L 48 96 L 22 86 Z" fill="#1a1a1a" stroke="#222" strokeWidth={2} />
      <path d="M -4 56 L 4 56 L 4 100 L -4 100 Z" fill="#f4f4f4" stroke="#222" strokeWidth={2} />
    </g>
  );
};

// Saturno V (blanco con bandas negras, tres etapas) — «t» lo hace subir
const SaturnoV: React.FC<{ x: number; y: number; s?: number; f: number; t?: number }> = ({ x, y, s = 1, f, t = 0 }) => {
  const sube = t * t * 1100;
  const llama = 1 + 0.15 * Math.sin(f * 2.1);
  return (
    <g transform={`translate(${x} ${y - sube}) scale(${s})`} style={{ filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.6))" }}>
      {t > 0 && (
        <>
          <path d={`M -34 170 Q 0 ${170 + 260 * llama} 34 170 Z`} fill="#ff9800" />
          <path d={`M -20 170 Q 0 ${170 + 160 * llama} 20 170 Z`} fill="#fff3b0" />
        </>
      )}
      <rect x={-30} y={20} width={60} height={150} fill="#f5f5f5" stroke="#333" strokeWidth={3} />
      <rect x={-30} y={30} width={60} height={14} fill="#1a1a1a" />
      <rect x={-30} y={120} width={30} height={50} fill="#1a1a1a" />
      <rect x={0} y={70} width={30} height={50} fill="#1a1a1a" />
      <path d="M -30 140 L -48 176 L -30 170 Z M 30 140 L 48 176 L 30 170 Z" fill="#1a1a1a" />
      <rect x={-30} y={-80} width={60} height={100} fill="#f5f5f5" stroke="#333" strokeWidth={3} />
      <rect x={-30} y={-70} width={60} height={10} fill="#1a1a1a" />
      <path d="M -30 -80 L -22 -110 L 22 -110 L 30 -80 Z" fill="#e0e0e0" stroke="#333" strokeWidth={3} />
      <rect x={-22} y={-170} width={44} height={60} fill="#f5f5f5" stroke="#333" strokeWidth={3} />
      <path d="M -22 -170 L 0 -215 L 22 -170 Z" fill="#cfd8dc" stroke="#333" strokeWidth={3} />
      <line x1={0} y1={-215} x2={0} y2={-250} stroke="#333" strokeWidth={4} />
      <text x={0} y={100} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={16} fill="#b71c1c" transform="rotate(-90 0 100)">
        USA
      </text>
    </g>
  );
};

const Luna: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} style={{ filter: "drop-shadow(0 0 30px rgba(255,255,255,0.45))" }}>
      <circle cx={x} cy={y} r={r} fill="#e0e0e0" />
      <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.2} fill="#bdbdbd" />
      <circle cx={x + r * 0.35} cy={y + r * 0.25} r={r * 0.14} fill="#bdbdbd" />
      <circle cx={x + r * 0.1} cy={y - r * 0.5} r={r * 0.09} fill="#bdbdbd" />
      <circle cx={x - r * 0.25} cy={y + r * 0.45} r={r * 0.1} fill="#c7c7c7" />
    </g>
  );

// arco de un misil entre dos puntos de la pantalla, con el V-2 que lo recorre
const Arco: React.FC<{ a: [number, number]; b: [number, number]; t: number; f: number; color?: string }> = ({ a, b, t, f, color = "#ff7043" }) => {
  if (t <= 0) return null;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const c: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - d * 0.55];
  const q = (u: number) => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
  const u = Math.min(1, t);
  const [x, y] = q(u);
  const [x2, y2] = q(Math.min(1, u + 0.01));
  const ang = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI + 90;
  return (
    <g>
      <path d={`M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`} fill="none" stroke={color} strokeWidth={5} strokeDasharray="14 10" opacity={0.9} strokeLinecap="round" />
      {u < 1 ? <V2 x={x} y={y} s={0.32} f={f} giro={ang} /> : <Pulso x={b[0]} y={b[1]} f={f} color="#ff3d00" r={70} />}
    </g>
  );
};

// monte con túneles por dentro (corte), con cohetes y prisioneros
const Tuneles: React.FC<{ f: number; o: number }> = ({ f, o }) =>
  o <= 0 ? null : (
    <g opacity={o} style={{ filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.7))" }}>
      <path d="M 40 1180 Q 260 520 540 470 Q 820 520 1040 1180 Z" fill="#4e342e" stroke="#2d1b17" strokeWidth={6} />
      <path d="M 40 1180 Q 260 520 540 470 Q 820 520 1040 1180" fill="none" stroke="#6d4c41" strokeWidth={22} opacity={0.5} />
      {[760, 900, 1040].map((y, i) => (
        <g key={i}>
          <rect x={170 + i * 30} y={y} width={740 - i * 60} height={80} rx={34} fill="#1b1b1b" stroke="#8d6e63" strokeWidth={4} />
          {[0, 1, 2, 3].map((j) => (
            <circle key={j} cx={240 + i * 30 + j * 170} cy={y + 20} r={8} fill="#ffe082" opacity={0.6 + 0.4 * Math.sin(f * 0.3 + j + i)} />
          ))}
          {[0, 1, 2].map((j) => (
            <g key={j} transform={`translate(${300 + i * 30 + j * 200} ${y + 56}) rotate(90) scale(0.3)`}>
              <path d="M -22 -60 Q 0 -150 22 -60 Z M -22 -60 L -22 80 L 22 80 L 22 -60 Z" fill="#cfd8dc" stroke="#222" strokeWidth={6} />
            </g>
          ))}
          {[0, 1, 2, 3, 4].map((j) => {
            const px = 230 + i * 30 + ((j * 140 + f * 1.2) % (680 - i * 60));
            return (
              <g key={`p${j}`} transform={`translate(${px} ${y + 52})`}>
                <circle cx={0} cy={-14} r={7} fill="#d7ccc8" />
                <rect x={-6} y={-6} width={12} height={22} fill="#90a4ae" />
                <path d="M -6 -2 L 6 -2 M -6 6 L 6 6" stroke="#37474f" strokeWidth={2} />
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );

// clip de papel (Paperclip)
const Clip: React.FC<{ x: number; y: number; s?: number; giro?: number }> = ({ x, y, s = 1, giro = 0 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`} style={{ filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.6))" }}>
      <path d="M 20 -90 L 20 60 Q 20 100 -10 100 Q -40 100 -40 60 L -40 -110 Q -40 -140 -10 -140 Q 20 -140 20 -110 L 20 -100 M -20 -100 L -20 50 Q -20 70 -10 70 Q 0 70 0 50 L 0 -80" fill="none" stroke="#cfd8dc" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 20 -90 L 20 60 Q 20 100 -10 100 Q -40 100 -40 60 L -40 -110 Q -40 -140 -10 -140 Q 20 -140 20 -110 L 20 -100 M -20 -100 L -20 50 Q -20 70 -10 70 Q 0 70 0 50 L 0 -80" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </g>
  );

// bandera blanca de rendición
const Bandera: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.6))" }}>
      <rect x={-5} y={-170} width={10} height={250} fill="#6d4c41" />
      <path d={`M 5 -165 Q 60 ${-185 + 10 * Math.sin(f * 0.2)} 120 -165 Q 160 ${-150 + 8 * Math.sin(f * 0.25)} 150 -95 Q 90 ${-80 + 10 * Math.sin(f * 0.2)} 5 -95 Z`} fill="#fafafa" stroke="#9e9e9e" strokeWidth={3} />
    </g>
  );

// expediente con el pasado nazi tachado
const Expediente: React.FC<{ x: number; y: number; f: number; inicio: number; tacha: number }> = ({ x, y, f, inicio, tacha }) => {
  const s = k(f, inicio, 12);
  if (s <= 0) return null;
  const filas: [string, string][] = [
    ["Nombre:", "Wernher von Braun"],
    ["Partido nazi:", "desde 1937"],
    ["SS:", "comandante"],
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(-3) scale(${s})`} style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }}>
      <path d="M -300 -230 L -120 -230 L -100 -260 L 40 -260 L 60 -230 L 300 -230 L 300 230 L -300 230 Z" fill="#d7b98e" stroke="#8d6e3f" strokeWidth={4} />
      <rect x={-270} y={-200} width={540} height={400} fill="#fffdf5" stroke="#bfb59e" strokeWidth={3} />
      <text x={0} y={-140} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={900} fontSize={44} fill="#1a1a1a">
        EXPEDIENTE
      </text>
      {filas.map(([a, b], i) => (
        <g key={i}>
          <text x={-240} y={-60 + i * 90} fontFamily="Courier New, monospace" fontWeight={700} fontSize={30} fill="#333">
            {a}
          </text>
          <text x={-240} y={-20 + i * 90} fontFamily="Courier New, monospace" fontWeight={900} fontSize={34} fill="#1a1a1a">
            {b}
          </text>
          {i > 0 && <rect x={-246} y={-50 + i * 90} width={420 * k(f, tacha + (i - 1) * 8, 8)} height={40} fill="#111" />}
        </g>
      ))}
    </g>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = G(interpolate(f, [0, e.dur], [-40, -20], clamp), 40, 1.0, 1150);
    const lu = e.en("Luna");
    const ss = e.en("SS");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <AbsoluteFill style={{ background: "linear-gradient(#000 0%, rgba(0,0,0,0) 45%)" }} />
        <Vineta />
        <Svg>
          <Luna x={820} y={300} r={110} o={k(f, lu - 8, 14)} />
          <SaturnoV x={360} y={1000} s={1.2} f={f} t={k(f, 0, e.dur) * 0.5} />
        </Svg>
        <Linea f={f} inicio={lu - 2} texto="El cohete que llegó a la Luna…" y={1300} tam={48} />
        <Titular f={f} inicio={ss - 8} texto={"OFICIAL\nDE LAS SS"} y={1420} tam={110} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  peenemunde: ({ f }) => {
    const e = esc.peenemunde;
    const pe = e.en("Peenemunde,");
    const cam = camino(f, 0, pe + 10, EUROPA, P(13.6, 53.9, 26, 860));
    const [px, py] = pt(cam, PEENEMUNDE);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={1 - k(f, pe - 10, 24) * 0.85}>
                <Paises trazo={trazo} nombres={["Germany"]} color="198,40,40" f={f} inicio={e.en("Guerra") - 6} />
              </g>
              <Ciudad cam={cam} ll={PEENEMUNDE} nombre="Peenemünde" nota="Alemania" f={f} inicio={pe - 4} lado="izq" tam={36} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>{f >= e.en("V-2") - 8 && <V2 x={px} y={py - 160} s={1.1 * k(f, e.en("V-2") - 8, 12)} f={f} />}</Svg>
        <Titular f={f} inicio={e.en("Wernher") - 4} texto={"WERNHER\nVON BRAUN"} y={1280} tam={100} />
        <Caja f={f} inicio={e.en("V-2") - 4} texto="Dirigía el cohete V-2" y={1620} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  espacio: ({ f }) => {
    const e = esc.espacio;
    const cam = camino(f, 0, e.dur, P(13.6, 53.9, 26, 860), P(13.6, 53.9, 9, 1150));
    const [px, py] = pt(cam, PEENEMUNDE);
    const es = e.en("espacio.");
    const t = k(f, 4, e.dur - 10);
    const km = Math.round(interpolate(f, [4, es + 4], [0, 176], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={PEENEMUNDE} nombre="Peenemünde" f={f} inicio={0} lado="izq" tam={32} />}</Mapa>
        <AbsoluteFill style={{ background: "linear-gradient(#000 0%, rgba(0,0,0,0.6) 35%, rgba(0,0,0,0) 65%)", opacity: k(f, 10, 40) }} />
        <Vineta />
        <Svg>
          <V2 x={px} y={py - 120} s={0.8} f={f} t={Math.min(t, 0.55)} />
          <text x={980} y={820} textAnchor="end" fontFamily="Georgia, serif" fontWeight={900} fontSize={84} fill="#ffd54f" stroke="#000" strokeWidth={3}>
            {km} km
          </text>
          <text x={980} y={870} textAnchor="end" fontFamily="system-ui" fontWeight={800} fontSize={34} fill="#fff" stroke="#000" strokeWidth={1}>
            de altura
          </text>
        </Svg>
        <Anio f={f} inicio={0} texto="20 junio 1944" y={1290} />
        <Caja f={f} inicio={e.en("primer") - 4} texto="Primer objeto humano en el espacio" y={1430} fondo={AZUL_CAJA} tam={42} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  londres: ({ f }) => {
    const e = esc.londres;
    const cam = camino(f, 0, 40, P(13.6, 53.9, 9, 1150), P(3.4, 51.2, 9, 820));
    const lo = e.en("Londres,");
    const am = e.en("Amberes");
    const a = pt(cam, LA_HAYA);
    const b = pt(cam, EIFEL);
    const destinos: [LonLat, number, [number, number]][] = [
      [LONDRES, lo - 24, a],
      [AMBERES, am - 20, b],
      [LIEJA, am - 8, b],
      [PARIS, am + 4, b],
    ];
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={LONDRES} nombre="Londres" f={f} inicio={lo - 6} lado="izq" tam={34} />
              <Ciudad cam={cam} ll={AMBERES} nombre="Amberes" f={f} inicio={am - 4} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={LIEJA} nombre="Lieja" f={f} inicio={am + 6} lado="der" tam={28} />
              <Ciudad cam={cam} ll={PARIS} nombre="París" f={f} inicio={am + 16} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {destinos.map(([ll, ini, ori], i) => (
            <Arco key={i} a={ori} b={pt(cam, ll)} t={interpolate(f, [ini, ini + 26], [0, 1], clamp)} f={f} />
          ))}
        </Svg>
        <Caja f={f} inicio={e.en("arma:") - 4} texto="Un arma de Hitler" y={1330} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Titular f={f} inicio={e.en("3.000") - 4} texto="+3.000 LANZADOS" y={1460} tam={96} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  tunel: ({ f }) => {
    const e = esc.tunel;
    const no = e.en("Nordhausen,");
    const cam = camino(f, 0, no + 6, P(3.4, 51.2, 9, 820), P(10.79, 51.4, 30, 600));
    const tu = e.en("tuneles");
    const pr = e.en("prisioneros");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={NORDHAUSEN} nombre="Nordhausen" nota="Mittelwerk" f={f} inicio={no - 4} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          <g transform="translate(0 260) scale(1)">
            <Tuneles f={f} o={k(f, tu, 14)} />
          </g>
        </Svg>
        <Sombra />
        <Caja f={f} inicio={tu - 4} texto="Túneles bajo una montaña" y={1560} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Caja f={f} inicio={pr - 4} texto="Prisioneros del campo de Dora" y={1680} fondo={ROJO_CAJA} tam={44} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  muertos: ({ f }) => {
    const e = esc.muertos;
    const cam = P(10.79, 51.4, 30, 600);
    const mu = e.en("murieron");
    const vi = e.en("victimas");
    const barra = (x: number, alto: number, color: string, texto: string, valor: string, ini: number) => {
      const s = k(f, ini, 24);
      if (s <= 0) return null;
      return (
        <g>
          <rect x={x - 110} y={1060 - alto * s} width={220} height={alto * s} rx={10} fill={color} stroke="#000" strokeWidth={4} />
          <text x={x} y={1040 - alto * s} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={70} fill="#fff" stroke="#000" strokeWidth={3} opacity={s}>
            {valor}
          </text>
          <text x={x} y={1110} textAnchor="middle" fontFamily="system-ui" fontWeight={900} fontSize={34} fill="#fff" stroke="#000" strokeWidth={1.5} opacity={s}>
            {texto}
          </text>
        </g>
      );
    };
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <AbsoluteFill style={{ background: "#000", opacity: 0.55 }} />
        <Vineta />
        <Svg>
          {barra(330, 560, "#c62828", "fabricándolos", "12.000", mu - 10)}
          {barra(750, 420, "#546e7a", "en sus ataques", "9.000", vi - 10)}
        </Svg>
        <Titular f={f} inicio={e.en("12.000") - 4} texto={"MÁS MUERTOS\nFABRICÁNDOLO"} y={1320} tam={92} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  rendicion: ({ f }) => {
    const e = esc.rendicion;
    const cam = camino(f, 0, 50, P(10.79, 51.4, 9, 900), P(10.9, 48.2, 14, 820));
    const en = e.en("entregaron");
    const [rx, ry] = pt(cam, REUTTE);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Austria"]} color="37,99,235" f={f} inicio={en - 10} />
              <Ciudad cam={cam} ll={REUTTE} nombre="Reutte (Austria)" nota="2 mayo 1945" f={f} inicio={en - 6} lado="der" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Bandera x={rx - 40} y={ry - 90} s={0.9 * k(f, en - 4, 12)} f={f} />
        </Svg>
        <Anio f={f} inicio={e.en("mayo") - 6} texto="Mayo 1945" y={1290} />
        <Caja f={f} inicio={en - 2} texto="Se entregan a Estados Unidos" y={1430} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  paperclip: ({ f }) => {
    const e = esc.paperclip;
    const cam = camino(f, 0, 50, G(5, 45, 1.6, 900), G(-50, 40, 1.05, 900));
    const pa = e.en("Paperclip,");
    const mil = e.en("1.600");
    const ruta = denso([10.7, 49], FORT_BLISS, 80);
    const t = interpolate(f, [pa - 10, e.dur - 6], [0, 1], clamp);
    const idx = Math.min(ruta.length - 2, Math.floor(t * (ruta.length - 1)));
    const p1 = aPantallaT(cam, ruta[idx]);
    const p2 = aPantallaT(cam, ruta[idx + 1]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ruta }) ?? ""} t={t} color="#fff" ancho={5} discontinuo />
              <Paises trazo={trazo} nombres={["Germany"]} color="198,40,40" f={f} inicio={0} />
              <Paises trazo={trazo} nombres={["United States of America"]} color="37,99,235" f={f} inicio={pa} />
              <Ciudad cam={cam} ll={FORT_BLISS} nombre="Fort Bliss (Texas)" f={f} inicio={mil} lado="der" tam={28} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {p1 && p2 && t > 0 && t < 1 && <Avion x={p1[0]} y={p1[1]} ang={(Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * 180) / Math.PI} s={0.9} />}
          <Clip x={900} y={560} s={k(f, pa - 4, 14) * 1.3} giro={18} />
        </Svg>
        <Caja f={f} inicio={e.en("Operacion") - 4} texto="Operación Paperclip" y={1300} fondo={AZUL_CAJA} tam={52} giro={-2} />
        <Linea f={f} inicio={e.en("secreto") - 4} texto="en secreto" y={1410} tam={46} />
        <Titular f={f} inicio={mil - 4} texto={"+1.600\nCIENTÍFICOS"} y={1490} tam={96} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  borrar: ({ f }) => {
    const e = esc.borrar;
    const cam = G(-50, 40, 1.05, 900);
    const bo = e.en("borraron");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <AbsoluteFill style={{ background: "#000", opacity: 0.45 }} />
        <Vineta />
        <Svg>
          <Expediente x={540} y={720} f={f} inicio={0} tacha={bo} />
        </Svg>
        <Sello f={f} inicio={e.en("expedientes") + 4} texto="Aprobado" x={700} y={1000} tam={70} giro={-10} />
        <Caja f={f} inicio={e.en("nazi") - 4} texto="Pasado nazi, borrado" y={1330} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Linea f={f} inicio={e.en("pais.") - 10} texto="para dejarles entrar en EE. UU." y={1460} tam={44} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  sovieticos: ({ f }) => {
    const e = esc.sovieticos;
    const cam = camino(f, 0, 40, G(-50, 40, 1.05, 900), P(25, 54, 4.2, 860));
    const no = e.en("noche");
    const ruta = denso(BERLIN, MOSCU, 40);
    const t = interpolate(f, [no - 10, no + 30], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={0.6}>
                <Paises trazo={trazo} nombres={["Russia"]} color="198,40,40" f={f} inicio={e.en("Sovietica") - 6} />
              </g>
              <Trazado d={trazo({ type: "LineString", coordinates: ruta }) ?? ""} t={t} color="#ffd54f" ancho={8} brillo />
              <Ciudad cam={cam} ll={BERLIN} nombre="Alemania" f={f} inicio={no - 10} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={MOSCU} nombre="Moscú" f={f} inicio={no + 20} lado="der" tam={32} />
            </>
          )}
        </Mapa>
        <AbsoluteFill style={{ background: "#001", opacity: 0.35 * k(f, no - 6, 16) }} />
        <Vineta />
        <Sombra />
        <Anio f={f} inicio={no - 6} texto="22 octubre 1946" y={1290} />
        <Titular f={f} inicio={e.en("2.000") - 4} texto={"+2.000 EN\nUNA NOCHE"} y={1420} tam={96} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  huntsville: ({ f }) => {
    const e = esc.huntsville;
    const hu = e.en("Huntsville,");
    const cam = camino(f, 0, hu + 10, G(-30, 45, 1.2, 900), P(-87.5, 34, 9, 900));
    const [hx, hy] = pt(cam, HUNTSVILLE);
    const sa = e.en("Saturno");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={HUNTSVILLE} nombre="Huntsville" nota="Alabama" f={f} inicio={hu - 4} lado="der" tam={36} />
              <Rotulo cam={cam} ll={[-87, 32.4]} texto="Alabama" f={f} inicio={e.en("Alabama,") - 2} tam={40} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>{f >= sa - 10 && <SaturnoV x={hx} y={hy - 200} s={0.85 * k(f, sa - 10, 14)} f={f} />}</Svg>
        <Caja f={f} inicio={sa - 4} texto="El cohete Saturno V" y={1330} fondo={AZUL_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  luna: ({ f }) => {
    const e = esc.luna;
    const fl = e.en("Florida");
    const cam = camino(f, 0, fl + 10, P(-87.5, 34, 9, 900), P(-80.65, 28.6, 26, 1150));
    const [cx, cy] = pt(cam, CABO);
    const de = e.en("despego");
    const lu = e.en("Luna.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={CABO} nombre="Cabo Cañaveral" nota="Florida" f={f} inicio={fl - 4} lado="izq" tam={32} />}
        </Mapa>
        <AbsoluteFill style={{ background: "linear-gradient(#000 0%, rgba(0,0,0,0) 50%)", opacity: k(f, de, 20) }} />
        <Vineta />
        <Svg>
          <Luna x={830} y={260} r={100} o={k(f, lu - 14, 14)} />
          <SaturnoV x={cx} y={cy - 220} s={0.75} f={f} t={k(f, de - 4, e.dur - de) * 0.55} />
        </Svg>
        <Anio f={f} inicio={e.en("1969,") - 6} texto="16 julio 1969" y={1290} />
        <Caja f={f} inicio={e.en("Apolo") - 4} texto="Apolo 11, a la Luna" y={1430} fondo={VERDE_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = G(interpolate(f, [0, e.dur], [-45, -25], clamp), 42, 1.05, 900);
    const ruta = denso(PEENEMUNDE, HUNTSVILLE, 80);
    const [ax, ay] = pt(cam, PEENEMUNDE);
    const [bx, by] = pt(cam, HUNTSVILLE);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ruta }) ?? ""} t={k(f, 0, 30)} color="#ffd54f" ancho={6} discontinuo />
              <Ciudad cam={cam} ll={PEENEMUNDE} nombre="Peenemünde" f={f} inicio={2} lado="der" tam={28} />
              <Ciudad cam={cam} ll={HUNTSVILLE} nombre="Huntsville" f={f} inicio={8} lado="izq" tam={28} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Pulso x={ax} y={ay} f={f} color="#ff7043" />
          <Pulso x={bx} y={by} f={f} color="#40c4ff" />
        </Svg>
        <Titular f={f} inicio={e.en("heroe") - 4} texto={"¿HÉROE O\nCRIMINAL?"} y={1300} tam={110} />
        <Caja f={f} inicio={e.en("Comenta.") - 6} texto="Comenta" y={1650} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
