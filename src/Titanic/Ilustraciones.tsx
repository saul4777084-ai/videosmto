import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { AZUL, Caja, Ciudad, Creditos, FlechaG, Linea, Paises, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { Anio, camino, clamp, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Agua, BarcoMapa, Bocadillo, Bote, Carpathia, Iceberg, IcebergMapa, Noche, Panel, Persona, Reloj, Termometro, TextoSVG, Titanic, Vigia } from "./Objetos";

// El Titanic sobre el mapa realista (satélite Sentinel-2 oscuro). Arriba van los subtítulos; abajo, en una
// ventana, el barco de perfil y los objetos de cada momento (iceberg, vigía, botes, reloj, termómetro).
const ORO = "#f2c230";
const ROJO_CAJA = "#b71c1c";
const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const VERDE_CAJA = "#1b5e20";

export const L: Record<string, LonLat> = {
  belfast: [-5.93, 54.6],
  southampton: [-1.4, 50.9],
  cherburgo: [-1.62, 49.65],
  queenstown: [-8.29, 51.85],
  hundimiento: [-49.95, 41.73],
  nuevaYork: [-74.0, 40.7],
};

const R_ESCALAS: LonLat[] = [L.southampton, [-1.3, 50.72], [-1.5, 50.3], L.cherburgo, [-3.5, 49.85], [-5.8, 49.8], [-7.2, 51.1], L.queenstown];
const R_HASTA_CHERBURGO = 0.29; // fracción de R_ESCALAS en Cherburgo (aprox.)
const R_ATLANTICO: LonLat[] = [L.queenstown, [-9.8, 51.3], [-20, 50.2], [-30, 47.8], [-40, 44.6], [-47, 42.0], L.hundimiento];
const R_RESTO: LonLat[] = [L.hundimiento, [-60, 40.9], [-69.5, 40.3], L.nuevaYork];
const R_CHOQUE: LonLat[] = [[-49.2, 41.9], [-49.6, 41.8], L.hundimiento];
const R_CARPATHIA: LonLat[] = [[-48.75, 41.12], [-49.4, 41.45], [-49.86, 41.7]];

// campo de hielo al oeste del lugar del choque (posiciones aproximadas)
const HIELO: LonLat[] = [
  [-50.2, 41.9], [-50.35, 41.62], [-50.05, 42.15], [-50.5, 41.85], [-49.75, 42.3], [-50.7, 42.1], [-50.15, 41.45], [-49.4, 42.55],
  [-50.85, 41.7], [-50.55, 42.4], [-49.9, 42.6], [-51.0, 42.0],
];

// vistas
const ATLANTICO = P(-36, 46.5, 1.55, 900);
const NOCHE = "rgba(3,8,26,0.42)";

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" fronteras={0.35} fuentes={["mundo", "europa", "america_norte", "terranova"]} {...props} />
);
const Oscuro: React.FC<{ o?: number }> = ({ o = 1 }) => <AbsoluteFill style={{ background: NOCHE, opacity: o }} />;

// X roja sobre el lugar del hundimiento
const Cruz: React.FC<{ cam: CamaraT; f: number; inicio: number; tam?: number }> = ({ cam, f, inicio, tam = 26 }) => {
  const p = aPantallaT(cam, L.hundimiento);
  if (!p || f < inicio) return null;
  const s = interpolate(f, [inicio, inicio + 8], [0, 1], clamp);
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} style={{ filter: "drop-shadow(0 0 10px rgba(0,0,0,0.9))" }}>
      <path d={`M ${-tam} ${-tam} L ${tam} ${tam} M ${tam} ${-tam} L ${-tam} ${tam}`} stroke="#fff" strokeWidth={17} strokeLinecap="round" />
      <path d={`M ${-tam} ${-tam} L ${tam} ${tam} M ${tam} ${-tam} L ${-tam} ${tam}`} stroke="#e53935" strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

// ruta prevista (discontinua, blanca)
const Prevista: React.FC<{ cam: CamaraT; ruta: LonLat[]; o: number }> = ({ cam, ruta, o }) => {
  const pts = ruta.map((ll) => aPantallaT(cam, ll)).filter((p): p is [number, number] => p !== null);
  if (o <= 0 || pts.length < 2) return null;
  return <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={6} strokeDasharray="14 14" strokeLinecap="round" opacity={o} />;
};

// cinta métrica sobre el barco
const Medida: React.FC<{ x1: number; x2: number; y: number; texto: string; s: number; color?: string }> = ({ x1, x2, y, texto, s, color = ORO }) => {
  const xm = x1 + (x2 - x1) * s;
  return (
    <g opacity={Math.min(1, s * 3)}>
      <line x1={x1} x2={xm} y1={y} y2={y} stroke={color} strokeWidth={6} />
      <line x1={x1} x2={x1} y1={y - 18} y2={y + 18} stroke={color} strokeWidth={6} />
      {s > 0.98 && <line x1={x2} x2={x2} y1={y - 18} y2={y + 18} stroke={color} strokeWidth={6} />}
      {s > 0.6 && <TextoSVG x={(x1 + x2) / 2} y={y - 22} texto={texto} tam={46} color={color} />}
    </g>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(-40, 45, 1.7, 820), P(-46, 43.5, 2.6, 820));
    const ins = e.en("insumergible");
    const hu = e.en("hundio");
    const hundir = interpolate(f, [hu - 4, e.dur + 10], [0, 0.85], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Prevista cam={cam} ruta={[...R_ATLANTICO, ...R_RESTO.slice(1)]} o={0.6} />
              <Cruz cam={cam} f={f} inicio={hu} tam={30} />
            </>
          )}
        </Mapa>
        <Oscuro />
        <Vineta />
        <Linea f={f} inicio={2} texto="Decían que era..." y={230} tam={58} />
        <Titular f={f} inicio={ins - 4} texto="INSUMERGIBLE" y={320} tam={112} />
        <Panel f={f} inicio={0} y={1080} alto={560}>
          <Noche alto={560} horizonte={360} f={f} />
          <Titanic x={480} y={360} f={f} escala={1.25} hundir={hundir} luces />
          <Agua alto={560} horizonte={360} f={f} />
        </Panel>
        <Sello f={f} inicio={hu + 2} texto="Primer viaje" x={540} y={940} tam={60} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  belfast: ({ f }) => {
    const e = esc.belfast;
    const cam = camino(f, 0, 50, P(-20, 50, 2.2, 700), P(-4.5, 53.6, 9, 640));
    const ti = e.en("Titanic");
    const be = e.en("Belfast");
    const me = e.en("269");
    const gr = e.en("grande");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={L.belfast} nombre="Belfast" f={f} inicio={be - 4} lado="der" tam={36} nota="astillero Harland & Wolff" />}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={ti} texto="RMS TITANIC" y={930} tam={96} />
        <Panel f={f} inicio={ti + 4} y={1100} alto={520}>
          <rect width={960} height={520} fill="#9fc3df" />
          <rect y={330} width={960} height={190} fill="#2c5878" />
          {/* grúas del astillero */}
          {[120, 840].map((gx) => (
            <g key={gx} stroke="#33414f" strokeWidth={8} fill="none">
              <line x1={gx} y1={330} x2={gx} y2={60} />
              <line x1={gx - 80} y1={70} x2={gx + 80} y2={70} />
              <line x1={gx} y1={110} x2={gx + 60} y2={70} />
            </g>
          ))}
          <Titanic x={480} y={350} f={f} escala={1.4} />
          <Agua alto={520} horizonte={350} f={f} opacidad={0.5} />
          <Medida x1={60} x2={900} y={62} texto="269 METROS" s={k(f, me - 2, 26)} />
        </Panel>
        <Caja f={f} inicio={gr} texto="El barco más grande del mundo" y={1700} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Linea f={f} inicio={me + 18} texto="Como 2,5 campos de fútbol" y={1040} tam={40} color="#cfe8ff" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  southampton: ({ f }) => {
    const e = esc.southampton;
    const cam = camino(f, 0, 50, P(-4.5, 53.6, 9, 640), P(-1.6, 50.7, 16, 640));
    const so = e.en("Southampton");
    const pe = e.en("personas");
    const n = Math.round(interpolate(f, [e.en("2.200") - 6, pe + 6], [0, 2200], clamp));
    const vistos = Math.round(interpolate(f, [e.en("2.200") - 6, pe + 10], [0, 44], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={L.southampton} nombre="Southampton" f={f} inicio={so - 4} lado="izq" tam={36} />
              <BarcoMapa cam={cam} ruta={[[-1.42, 50.88], [-1.38, 50.82]]} t={k(f, so, 60)} f={f} escala={0.2} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Anio f={f} inicio={e.en("10")} texto="10 ABRIL 1912" y={1040} />
        <Titular f={f} inicio={e.en("2.200") - 6} texto={`+${miles(n)}`} y={1150} tam={120} />
        <Linea f={f} inicio={pe} texto="personas a bordo" y={1290} tam={52} />
        <svg style={{ position: "absolute", left: 0, top: 1380, width: 1080, height: 300 }} viewBox="0 0 1080 300">
          {Array.from({ length: vistos }, (_, i) => (
            <Persona key={i} x={130 + (i % 11) * 82} y={60 + Math.floor(i / 11) * 64} color={i % 3 === 0 ? "#f2c230" : "#e9edf2"} s={1.2} />
          ))}
        </svg>
        <Creditos />
      </AbsoluteFill>
    );
  },

  escalas: ({ f }) => {
    const e = esc.escalas;
    const cam = camino(f, 0, 40, P(-1.6, 50.7, 16, 640), P(-4.7, 50.8, 8.5, 760));
    const ch = e.en("Cherburgo");
    const qu = e.en("Queenstown");
    const t = interpolate(f, [0, ch, qu, e.dur], [0, R_HASTA_CHERBURGO, 0.92, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["France"]} color={AZUL} f={f} inicio={e.en("Francia") - 2} />
              <Paises trazo={trazo} nombres={["Ireland"]} color="46,125,50" f={f} inicio={e.en("Irlanda") - 2} />
              <FlechaG cam={cam} ruta={R_ESCALAS} t={t} color={ORO} grosor={9} />
              <Ciudad cam={cam} ll={L.southampton} nombre="Southampton" f={f} inicio={0} lado="der" tam={30} />
              <Ciudad cam={cam} ll={L.cherburgo} nombre="Cherburgo" f={f} inicio={ch - 2} lado="der" tam={34} />
              <Ciudad cam={cam} ll={L.queenstown} nombre="Queenstown" f={f} inicio={qu - 2} lado="izq" tam={34} nota="hoy Cobh" />
              <BarcoMapa cam={cam} ruta={R_ESCALAS} t={t} f={f} escala={0.2} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={ch} texto="Escala 1 · Francia" y={1420} fondo="#1d4f91" tam={48} giro={-2} />
        <Caja f={f} inicio={qu} texto="Escala 2 · Irlanda" y={1540} fondo={VERDE_CAJA} tam={48} giro={2} />
        <Anio f={f} inicio={ch} texto="11 ABRIL 1912" y={1690} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  rumbo: ({ f }) => {
    const e = esc.rumbo;
    const cam = camino(f, 0, 50, P(-4.7, 50.8, 8.5, 760), ATLANTICO);
    const ny = e.en("York");
    const ve = e.en("velocidad");
    const t = k(f, 10, e.dur - 10) * 0.86;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Prevista cam={cam} ruta={[...R_ATLANTICO, ...R_RESTO.slice(1)]} o={interpolate(f, [ny - 10, ny], [0, 1], clamp)} />
              <FlechaG cam={cam} ruta={R_ATLANTICO} t={t} color={ORO} grosor={9} />
              <Ciudad cam={cam} ll={L.queenstown} nombre="Queenstown" f={f} inicio={0} lado="der" tam={28} />
              <Ciudad cam={cam} ll={L.nuevaYork} nombre="Nueva York" f={f} inicio={ny - 2} lado="der" tam={34} nota="destino" />
              <Rotulo cam={cam} ll={[-30, 41]} texto="Océano Atlántico" f={f} inicio={e.en("Atlantico") - 2} tam={46} />
              <BarcoMapa cam={cam} ruta={R_ATLANTICO} t={t} f={f} escala={0.2} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={ve} texto="22 nudos · 41 km/h" y={1380} fondo={ROJO_CAJA} tam={54} giro={-2} />
        <Linea f={f} inicio={ve + 10} texto="Casi a su velocidad máxima" y={1470} tam={42} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  avisos: ({ f }) => {
    const e = esc.avisos;
    const cam = camino(f, 0, 40, ATLANTICO, P(-48.6, 42.6, 5.2, 700));
    const av = e.en("avisos");
    const ic = e.en("icebergs");
    const re = e.en("redujo");
    const t = 0.86 + 0.12 * k(f, 0, e.dur);
    const AVISOS = ["Caronia", "Baltic", "Amerika", "Californian", "Mesaba"];
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_ATLANTICO} t={t} color={ORO} grosor={9} />
              {HIELO.map((ll, i) => {
                const p = aPantallaT(cam, ll);
                return p ? <IcebergMapa key={i} x={p[0]} y={p[1]} s={k(f, ic - 6 + i * 2, 10)} tam={1.2} /> : null;
              })}
              <Rotulo cam={cam} ll={[-50.4, 43.6]} texto="Hielo" f={f} inicio={ic + 10} tam={50} />
              <BarcoMapa cam={cam} ruta={R_ATLANTICO} t={t} f={f} escala={0.2} />
            </>
          )}
        </Mapa>
        <Oscuro o={0.5} />
        <Vineta />
        {AVISOS.map((b, i) => {
          const ini = av + i * 7;
          if (f < ini) return null;
          const s = k(f, ini, 8);
          return (
            <div
              key={b}
              style={{
                position: "absolute",
                left: 120 + (i % 2) * 140,
                top: 1050 + i * 104,
                width: 700,
                padding: "12px 24px",
                background: "#f4ead2",
                border: "3px solid #6b4a1f",
                borderRadius: 8,
                boxShadow: "0 12px 24px rgba(0,0,0,0.55)",
                transform: `rotate(${(i % 2 ? 2 : -2) + (1 - s) * 20}deg) scale(${s})`,
                fontFamily: "'Courier New', monospace",
                color: "#2b1d0e",
                whiteSpace: "nowrap",
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2 }}>MARCONIGRAMA · {b.toUpperCase()}</div>
              <div style={{ fontSize: 40, fontWeight: 900, color: "#b71c1c" }}>⚠ HIELO A LA VISTA</div>
            </div>
          );
        })}
        <Caja f={f} inicio={re} texto="No redujo la velocidad" y={1700} fondo={ROJO_CAJA} tam={54} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  iceberg: ({ f }) => {
    const e = esc.iceberg;
    const cam = camino(f, 0, e.dur, P(-48.6, 42.6, 5.2, 700), P(-49.8, 41.76, 30, 620));
    const ib = e.en("iceberg");
    const no = e.en("noche");
    const t = 0.97 + 0.02 * k(f, 0, e.dur);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <FlechaG cam={cam} ruta={R_ATLANTICO} t={t} color={ORO} grosor={9} />
              {HIELO.map((ll, i) => {
                const p = aPantallaT(cam, ll);
                return p ? <IcebergMapa key={i} x={p[0]} y={p[1]} s={1} tam={1.2} /> : null;
              })}
              {(() => {
                const p = aPantallaT(cam, [-49.98, 41.74]);
                return p ? <IcebergMapa x={p[0]} y={p[1]} s={k(f, ib - 6, 10)} tam={3.2} /> : null;
              })()}
              <BarcoMapa cam={cam} ruta={R_ATLANTICO} t={t} f={f} escala={0.24} />
            </>
          )}
        </Mapa>
        <Oscuro o={interpolate(f, [0, no], [0.6, 1.25], clamp)} />
        <Vineta />
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} viewBox="0 0 1080 1920">
          <Reloj x={870} y={930} f={f} inicio={e.en("11") - 4} h={11} m={40} r={84} texto="23:40" />
        </svg>
        <Anio f={f} inicio={e.en("14") - 2} texto="14 ABRIL 1912" y={1030} x={330} />
        <Panel f={f} inicio={e.en("vigia") - 4} y={1130} alto={540}>
          <Noche alto={540} horizonte={400} f={f} />
          <Iceberg x={760} y={400} escala={interpolate(f, [ib - 10, e.dur], [0.55, 1.05], clamp)} />
          <Agua alto={540} horizonte={400} f={f} opacidad={0.55} />
          <Vigia x={170} y={200} f={f} senala={ib - 4} escala={0.95} />
          <Bocadillo x={470} y={92} texto={"¡ICEBERG,\nJUSTO DELANTE!"} f={f} inicio={ib} ancho={380} tam={38} cola="izq" />
        </Panel>
        <Creditos />
      </AbsoluteFill>
    );
  },

  choque: ({ f }) => {
    const e = esc.choque;
    const cam = P(-49.85, 41.75, 34, 560);
    const gi = e.en("girar");
    const ra = e.en("rajo");
    const me = e.en("90");
    const giro = interpolate(f, [gi - 6, gi + 20], [0, -18], clamp);
    const agua = k(f, ra, 70);
    const sacudida = f >= ra && f < ra + 14 ? Math.sin(f * 3) * 8 : 0;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              {(() => {
                const p = aPantallaT(cam, [-49.98, 41.74]);
                return p ? <IcebergMapa x={p[0]} y={p[1]} s={1} tam={3.2} /> : null;
              })()}
              <BarcoMapa cam={cam} ruta={R_CHOQUE} t={0.55 + 0.4 * k(f, 0, ra)} f={f} escala={0.24} giro={giro} />
            </>
          )}
        </Mapa>
        <Oscuro o={1.25} />
        <Vineta />
        <Panel f={f} inicio={0} y={820} alto={660}>
          <Noche alto={660} horizonte={250} f={f} />
          <g transform={`translate(${sacudida} 0)`}>
            {/* proa en primer plano: el corte llega hasta 90 m de los 269 */}
            <Titanic x={180} y={250} f={f} escala={2.6} vaiven={false} luces />
            {/* agua entrando en los compartimentos de proa */}
            <rect x={530} y={250 + 60 * (1 - agua)} width={420} height={60 * agua} fill="rgba(70,150,220,0.75)" />
            {[600, 680, 760, 840].map((x) => (
              <line key={x} x1={x} x2={x} y1={150} y2={318} stroke="rgba(255,255,255,0.35)" strokeWidth={3} strokeDasharray="8 6" />
            ))}
            {f >= ra && (
              <path
                d={`M ${930 - 450 * k(f, ra, 20)} 290 ${Array.from({ length: 12 }, (_, i) => `L ${930 - (i * 450 * k(f, ra, 20)) / 11} ${282 + (i % 2) * 14}`).join(" ")}`}
                stroke="#ff5252"
                strokeWidth={7}
                fill="none"
                strokeLinejoin="round"
              />
            )}
          </g>
          <Iceberg x={1010} y={250} escala={1.1} />
          <Agua alto={660} horizonte={250} f={f} opacidad={0.55} />
          <Medida x1={480} x2={930} y={420} texto="90 METROS" s={k(f, me - 2, 18)} color="#ff6b6b" />
        </Panel>
        <Caja f={f} inicio={gi} texto="¡Todo a babor!" y={1560} fondo="#1d4f91" tam={50} giro={-2} />
        <Linea f={f} inicio={me + 8} texto="Se inundaron 5 compartimentos" y={1640} tam={40} color="#ffb4b4" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  botes: ({ f }) => {
    const e = esc.botes;
    const cam = P(-49.85, 41.75, 34, 560);
    const bo = e.en("botes");
    const mi = e.en("mitad");
    const lleno = k(f, bo, 50);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <BarcoMapa cam={cam} ruta={R_CHOQUE} t={0.95} f={f} escala={0.24} giro={-18} />
          )}
        </Mapa>
        <Oscuro o={1.3} />
        <Vineta />
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} viewBox="0 0 1080 1920">
          {Array.from({ length: 20 }, (_, i) => {
            const s = k(f, bo - 6 + i * 1.5, 8);
            return s > 0 ? <Bote key={i} x={140 + (i % 5) * 200} y={560 + Math.floor(i / 5) * 110} s={1.3 * s} lleno={1} f={f} /> : null;
          })}
          <TextoSVG x={540} y={1060} texto="20 BOTES · 1.178 PLAZAS" tam={56} color={ORO} />
          {/* barras: plazas frente a personas a bordo */}
          <g transform="translate(90 1150)">
            <TextoSVG x={0} y={0} texto="A BORDO: 2.224" tam={40} anchor="start" />
            <rect x={0} y={20} width={900} height={60} rx={12} fill="rgba(255,255,255,0.18)" stroke="#fff" strokeWidth={3} />
            <rect x={0} y={20} width={900 * lleno} height={60} rx={12} fill="#e9edf2" />
            <TextoSVG x={0} y={150} texto="SITIO EN LOS BOTES: 1.178" tam={40} anchor="start" />
            <rect x={0} y={170} width={900} height={60} rx={12} fill="rgba(255,255,255,0.18)" stroke="#fff" strokeWidth={3} />
            <rect x={0} y={170} width={900 * (1178 / 2224) * lleno} height={60} rx={12} fill={ORO} />
          </g>
        </svg>
        <Sello f={f} inicio={mi} texto="Solo la mitad" x={540} y={1560} tam={70} giro={-7} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  hundimiento: ({ f }) => {
    const e = esc.hundimiento;
    const cam = P(-49.85, 41.75, 34, 560);
    const pa = e.en("partio");
    const hu = e.en("hundio");
    const hundir = interpolate(f, [0, pa - 4, pa + 6, hu + 40], [0.12, 0.4, 0.58, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (f < hu ? <BarcoMapa cam={cam} ruta={R_CHOQUE} t={0.95} f={f} escala={0.24} giro={-18} /> : <Cruz cam={cam} f={f} inicio={hu} />)}
        </Mapa>
        <Oscuro o={1.3} />
        <Vineta />
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} viewBox="0 0 1080 1920">
          <Reloj x={540} y={560} f={f} inicio={e.en("2") - 4} h={2} m={20} r={96} texto="2:20" />
        </svg>
        <Anio f={f} inicio={e.en("madrugada")} texto="15 ABRIL 1912" y={790} />
        <Panel f={f} inicio={0} y={880} alto={700}>
          <Noche alto={700} horizonte={330} f={f} />
          <Titanic x={480} y={330} f={f} escala={1.25} hundir={hundir} />
          {Array.from({ length: 5 }, (_, i) => (
            <Bote key={i} x={120 + i * 180} y={350 + (i % 2) * 40} s={0.7} lleno={0.7} f={f} />
          ))}
          <Agua alto={700} horizonte={330} f={f} />
        </Panel>
        <Sello f={f} inicio={pa} texto="Se partió en dos" x={540} y={1660} tam={60} giro={-5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  frio: ({ f }) => {
    const e = esc.frio;
    const cam = P(-49.85, 41.75, 34, 560);
    const gr = e.en("grados");
    const mu = e.en("1.500");
    const n = Math.round(interpolate(f, [mu - 8, mu + 14], [0, 1500], clamp));
    const vistos = Math.round(interpolate(f, [mu - 8, mu + 20], [0, 60], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Oscuro o={1.3} />
        <AbsoluteFill style={{ background: "rgba(120,190,255,0.12)" }} />
        <Vineta />
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} viewBox="0 0 1080 1920">
          <Termometro x={190} y={860} f={f} inicio={gr - 16} grados={-2} />
          {f >= gr - 4 && <TextoSVG x={190} y={1150} texto="-2 °C" tam={74} color="#8fd0ff" />}
          {Array.from({ length: vistos }, (_, i) => (
            <Persona key={i} x={440 + (i % 8) * 74} y={560 + Math.floor(i / 8) * 76} color="#e53935" s={1.25} />
          ))}
        </svg>
        <Titular f={f} inicio={mu - 8} texto={`+${miles(n)}`} y={1240} tam={130} color="#ff6b6b" />
        <Linea f={f} inicio={mu + 6} texto="muertos" y={1390} tam={60} />
        <Caja f={f} inicio={gr + 10} texto="Se sobrevivía unos 15 minutos" y={1560} fondo="#1d4f91" tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  carpathia: ({ f }) => {
    const e = esc.carpathia;
    const cam = camino(f, 0, 40, P(-49.85, 41.75, 34, 560), P(-49.4, 41.45, 14, 620));
    const ca = e.en("Carpathia");
    const re = e.en("rescato");
    const t = k(f, ca - 6, re - ca + 20);
    const n = Math.round(interpolate(f, [re, e.en("supervivientes") + 6], [0, 705], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Cruz cam={cam} f={f} inicio={-30} tam={20} />
              {Array.from({ length: 8 }, (_, i) => {
                const p = aPantallaT(cam, [-49.78 + (i % 4) * 0.05, 41.66 + Math.floor(i / 4) * 0.05]);
                return p && f < re + 10 + i * 3 ? <circle key={i} cx={p[0]} cy={p[1]} r={7} fill="#ffeb3b" stroke="#000" strokeWidth={2} /> : null;
              })}
              <FlechaG cam={cam} ruta={R_CARPATHIA} t={t} color="#66bb6a" grosor={8} />
              <BarcoMapa cam={cam} ruta={R_CARPATHIA} t={t} f={f} tipo="carpathia" escala={0.22} />
            </>
          )}
        </Mapa>
        <Oscuro o={interpolate(f, [0, e.dur], [1.1, 0.4], clamp)} />
        <Vineta />
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} viewBox="0 0 1080 1920">
          <Reloj x={180} y={880} f={f} inicio={e.en("horas") - 2} h={4} m={10} r={70} texto="4:10" />
        </svg>
        <Titular f={f} inicio={ca} texto="CARPATHIA" y={1040} tam={100} />
        <Panel f={f} inicio={ca + 6} y={1170} alto={300}>
          <rect width={960} height={300} fill="#f2b57a" />
          <rect y={0} width={960} height={140} fill="#f7d4a8" />
          <Carpathia x={560} y={200} f={f} escala={0.9} mira={-1} />
          <Bote x={180} y={214} s={1.1} lleno={0.8} f={f} />
          <Agua alto={300} horizonte={200} f={f} opacidad={0.6} />
        </Panel>
        <Titular f={f} inicio={re} texto={String(n)} y={1500} tam={110} color="#7ee08a" />
        <Linea f={f} inicio={e.en("supervivientes")} texto="supervivientes" y={1630} tam={50} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, P(-49.4, 41.45, 14, 620), P(-36, 46.5, 1.7, 820));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Prevista cam={cam} ruta={R_RESTO} o={0.7} />
              <FlechaG cam={cam} ruta={R_ATLANTICO} t={1} color={ORO} grosor={8} />
              <Cruz cam={cam} f={f} inicio={-30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Qué naufragio" y={1200} tam={68} />
        <Titular f={f} inicio={8} texto={"QUIERES VER\nEN EL MAPA?"} y={1290} tam={96} />
        <Caja f={f} inicio={e.en("Comenta")} texto="Comenta" y={1620} fondo={ROJO_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
