import React from "react";
import { AbsoluteFill, Easing, interpolate, random } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, mezclarT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import { Opcion } from "../Desierto/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

// Aspecto de Napoleón: mapa dibujado (tierra verde, mar azul), etiquetas azul marino, años dorados, chips y sellos.
// El avatar va abajo a la DERECHA: los rótulos de abajo se quedan a la izquierda o por encima de y≈1400.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.inOut(Easing.cubic);
const ROJO = "198,40,40";
const AZUL = "37,99,235";
const P = (lon: number, lat: number, zoom: number, y = 1010): CamaraT => ({ lon, lat, zoom, y, plana: true });
const camino = (f: number, desde: number, hasta: number, a: CamaraT, b: CamaraT) => mezclarT(a, b, interpolate(f, [desde, hasta], [0, 1], { ...clamp, easing: suave }));
const k = (f: number, desde: number, dur = 30) => interpolate(f, [desde, desde + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

const TAMBORA: LonLat = [118.0, -8.25];
const L: Record<string, LonLat> = {
  batavia: [106.83, -6.2],
  sumatra: [102.3, -3.8], // Bengkulu: allí se oyó, a unos 2.000 km
  boston: [-71.06, 42.36],
  vermont: [-72.6, 44.2],
  ginebra: [6.15, 46.21],
  mannheim: [8.47, 49.49],
};

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="dibujo" fronteras={0.35} fuentes={["mundo", "sumbawa", "europa", "america_norte"]} {...props} />
);
const Vineta = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />;
const Anio: React.FC<{ f: number; inicio: number; texto: string; y?: number; x?: number }> = ({ f, inicio, texto, y = 1560, x = 400 }) => (
  <Caja f={f} inicio={inicio} texto={texto} y={y} x={x} tam={72} />
);

// volcán dibujado encima del mapa: cono, cráter, columna de ceniza que crece y lava
const Volcan: React.FC<{ x: number; y: number; s: number; f: number; erupcion: number }> = ({ x, y, s, f, erupcion }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }}>
    {erupcion > 0 &&
      Array.from({ length: 14 }, (_, i) => {
        const t = ((f * 1.2 + i * 17) % 60) / 60;
        const r = 26 + t * 60 * erupcion;
        return <circle key={i} cx={Math.sin(i * 2.3) * 30 * t} cy={-80 - t * 320 * erupcion} r={r} fill={i % 3 ? "#5a5560" : "#77717c"} opacity={(1 - t) * 0.85} />;
      })}
    <path d="M -110 0 L -26 -82 L 26 -82 L 110 0 Z" fill="#6b4a32" stroke="#3b2414" strokeWidth={5} />
    <path d="M -26 -82 L 26 -82 L 18 -70 L -18 -70 Z" fill={erupcion > 0 ? "#ff7a1a" : "#3b2414"} />
    {erupcion > 0 &&
      [-1, 1].map((l) => <path key={l} d={`M ${l * 14} -78 Q ${l * 40} -40 ${l * 70} -6`} stroke="#ff5a1a" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.9} />)}
    {erupcion > 0 &&
      Array.from({ length: 10 }, (_, i) => {
        const t = ((f * 2 + i * 23) % 40) / 40;
        return <circle key={`l${i}`} cx={(random(`lx${i}`) - 0.5) * 220 * t} cy={-82 - 160 * t + 200 * t * t} r={7} fill="#ffb02a" opacity={1 - t} />;
      })}
  </g>
);

// anillo de 2.000 km alrededor del volcán
const anillo = (centro: LonLat, km: number): LonLat[] =>
  Array.from({ length: 73 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const dlat = (km / 111) * Math.sin(a);
    return [centro[0] + ((km / 111) * Math.cos(a)) / Math.cos((centro[1] * Math.PI) / 180), centro[1] + dlat] as LonLat;
  });

const Copos: React.FC<{ f: number; n?: number; fuerza?: number }> = ({ f, n = 120, fuerza = 1 }) =>
  fuerza <= 0 ? null : (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: fuerza }}>
      {Array.from({ length: n }, (_, i) => {
        const v = 3 + random(`v${i}`) * 4;
        const y = (random(`y${i}`) * 1920 + f * v) % 1920;
        const x = random(`x${i}`) * 1080 + Math.sin(f / 15 + i) * 20;
        return <circle key={i} cx={x} cy={y} r={3 + random(`r${i}`) * 5} fill="#fff" opacity={0.85} />;
      })}
    </svg>
  );

const Lluvia: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 140 }, (_, i) => {
      const y = (random(`ly${i}`) * 1920 + f * 40) % 1920;
      const x = (random(`lx${i}`) * 1180 - f * 6) % 1180;
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 46} stroke="rgba(200,220,255,0.55)" strokeWidth={3} />;
    })}
  </svg>
);

// libro abierto con el título
const Libro: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-4)`} style={{ filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.6))" }}>
    <rect x={-170} y={-120} width={340} height={240} rx={10} fill="#3b2a1e" />
    <rect x={-160} y={-110} width={155} height={220} fill="#f4ecd8" />
    <rect x={5} y={-110} width={155} height={220} fill="#f4ecd8" />
    {Array.from({ length: 8 }, (_, i) => (
      <line key={i} x1={20} y1={-50 + i * 18} x2={145} y2={-50 + i * 18} stroke="#b8a888" strokeWidth={3} />
    ))}
    <text x={-82} y={-40} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={22} fill="#3b2a1e">FRANKEN-</text>
    <text x={-82} y={-12} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={22} fill="#3b2a1e">STEIN</text>
    <text x={-82} y={60} textAnchor="middle" fontFamily="Georgia, serif" fontSize={18} fill="#6b5a3a">Mary Shelley</text>
    {/* rayo */}
    <path d="M 90 -100 L 60 -30 L 88 -30 L 58 40" stroke="#f2c230" strokeWidth={6} fill="none" strokeLinejoin="round" />
  </g>
);

// draisiana: dos ruedas, viga de madera y manillar; sin pedales (se empujaba con los pies)
const Draisiana: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 12px 14px rgba(0,0,0,0.6))" }}>
    {[-90, 90].map((cx) => (
      <g key={cx} transform={`translate(${cx} 0) rotate(${f * 8})`}>
        <circle r={62} fill="none" stroke="#3b2414" strokeWidth={10} />
        {Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1={0} y1={0} x2={Math.cos((i * Math.PI) / 4) * 58} y2={Math.sin((i * Math.PI) / 4) * 58} stroke="#7a4a24" strokeWidth={4} />
        ))}
        <circle r={8} fill="#3b2414" />
      </g>
    ))}
    <path d="M -90 0 L -40 -70 L 70 -70 L 90 0" stroke="#7a4a24" strokeWidth={14} fill="none" strokeLinejoin="round" />
    <rect x={-30} y={-92} width={70} height={20} rx={8} fill="#c62828" />
    <path d="M 70 -70 L 84 -120 M 64 -122 L 106 -118" stroke="#3b2414" strokeWidth={9} strokeLinecap="round" />
  </g>
);

const Termometro: React.FC<{ x: number; y: number; nivel: number }> = ({ x, y, nivel }) => (
  <g transform={`translate(${x} ${y})`} style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }}>
    <rect x={-28} y={-300} width={56} height={320} rx={28} fill="#f4ecd8" stroke="#1b2a44" strokeWidth={6} />
    <circle cx={0} cy={40} r={52} fill="#f4ecd8" stroke="#1b2a44" strokeWidth={6} />
    <rect x={-14} y={-280 + (1 - nivel) * 260} width={28} height={300 - (1 - nivel) * 260} rx={14} fill={nivel > 0.5 ? "#e53935" : "#2b7fe0"} />
    <circle cx={0} cy={40} r={38} fill={nivel > 0.5 ? "#e53935" : "#2b7fe0"} />
  </g>
);

// ---------- escenas ----------

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const ne = e.en("nevó");
    const cam = camino(f, 0, ne + 10, P(118, -6, 3.2), P(-40, 30, 0.55));
    const v = aPantallaT(cam, TAMBORA);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={TAMBORA} nombre="Indonesia · 1815" f={f} inicio={e.en("Indonesia,")} lado="der" tam={34} />}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {v && f < ne && <Volcan x={v[0]} y={v[1]} s={interpolate(f, [0, 10], [0.4, 1], clamp) * interpolate(f, [0, ne], [1, 0.4], clamp)} f={f} erupcion={f >= e.en("exploto") ? 1 : 0} />}
        </svg>
        <Copos f={f} fuerza={k(f, ne, 12)} />
        <Linea f={f} inicio={2} texto="Un volcán dejó al mundo" y={240} tam={60} />
        <Titular f={f} inicio={e.en("verano")} texto="SIN VERANO" y={320} tam={124} />
        <Caja f={f} inicio={ne} texto="Nieve en pleno verano" y={520} fondo="#2b6cd9" tam={46} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  tambora: ({ f }) => {
    const e = esc.tambora;
    const cam = camino(f, 0, e.dur, P(118, -6, 4), P(118, -8.2, 12));
    const v = aPantallaT(cam, TAMBORA);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Indonesia"]} color={ROJO} f={f} inicio={0} />
              <Rotulo cam={cam} ll={[117.6, -9.2]} texto="Sumbawa" f={f} inicio={e.en("Sumbawa:")} tam={58} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {v && f >= e.en("Tambora,") && <Volcan x={v[0]} y={v[1]} s={k(f, e.en("Tambora,"), 10) * 1.3} f={f} erupcion={1} />}
        </svg>
        <Titular f={f} inicio={e.en("Tambora,")} texto="TAMBORA" y={1240} tam={120} />
        <Caja f={f} inicio={e.en("grande")} texto="La mayor erupción registrada" y={1370} x={540} fondo="#d6283c" tam={42} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  explosion: ({ f }) => {
    const e = esc.explosion;
    const cam = camino(f, 0, e.dur, P(114, -5, 3.6), P(112, -5, 3.0));
    const oy = e.en("oyó");
    const v = aPantallaT(cam, TAMBORA);
    const onda = k(f, oy - 6, 40);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={L.batavia} nombre="Batavia (Yakarta)" f={f} inicio={oy + 8} lado="der" tam={30} />
              <Ciudad cam={cam} ll={L.sumatra} nombre="Sumatra" f={f} inicio={e.en("kilometros")} lado="izq" tam={30} nota="¡se oyó!" />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[0.35, 0.7, 1].map((r, i) => {
            const pts = anillo(TAMBORA, 2000 * r * onda).map((ll) => aPantallaT(cam, ll)).filter((p): p is [number, number] => p !== null);
            return onda > 0 && <polyline key={i} points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#f2c230" strokeWidth={8 - i * 2} strokeDasharray={i === 2 ? "20 14" : undefined} opacity={1 - i * 0.2} />;
          })}
          {v && <Volcan x={v[0]} y={v[1]} s={0.6} f={f} erupcion={1} />}
        </svg>
        <Titular f={f} inicio={e.en("kilometros")} texto="+2.000 KM" y={1240} tam={120} />
        <Caja f={f} inicio={e.en("distancia.")} texto="Pensaron que eran cañonazos" y={1370} x={540} tam={40} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  muertos: ({ f }) => {
    const e = esc.muertos;
    const cam = camino(f, 0, e.dur, P(118, -8.3, 10), P(118, -8.3, 8));
    const di = e.en("diez");
    const ha = e.en("hambre");
    const n = Math.round(interpolate(f, [di, di + 18], [0, 10000], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => <Paises trazo={trazo} nombres={["Indonesia"]} color={ROJO} f={f} inicio={0} />}
        </Mapa>
        <AbsoluteFill style={{ background: `rgba(30,30,40,${0.15 + 0.35 * k(f, 0, 40)})` }} />
        <Vineta />
        {f >= di && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 190, color: "#f2c230", textShadow: "0 8px 0 #1b2a44, 0 0 30px rgba(0,0,0,0.6)" }}>
            {n.toLocaleString("es-ES")}
          </div>
        )}
        <Caja f={f} inicio={di + 6} texto="muertos al instante" y={880} tam={52} fondo="#1b2a44" />
        <Caja f={f} inicio={ha} texto="+ decenas de miles por el hambre" y={1060} fondo="#d6283c" tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  azufre: ({ f }) => {
    const e = esc.azufre;
    const cam = camino(f, 0, e.dur, P(118, -8, 6), P(118, -6, 3.4));
    const v = aPantallaT(cam, TAMBORA);
    const sube = k(f, e.en("lanzo"), 50);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => null}</Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {v && <Volcan x={v[0]} y={v[1]} s={0.9} f={f} erupcion={1} />}
          {v &&
            Array.from({ length: 26 }, (_, i) => {
              const a = random(`a${i}`);
              const y = v[1] - 150 - sube * (300 + a * 600);
              return <circle key={i} cx={v[0] + (random(`b${i}`) - 0.5) * 500 * sube} cy={y} r={50 + a * 60} fill="#d8c86a" opacity={0.55 * sube} />;
            })}
          {/* línea de la estratosfera */}
          {f >= e.en("estratosfera.") && <line x1={0} y1={520} x2={1080} y2={520} stroke="#fff" strokeWidth={4} strokeDasharray="18 12" opacity={0.8} />}
        </svg>
        <Titular f={f} inicio={e.en("invisible:")} texto="LO INVISIBLE" y={1240} tam={104} />
        <Caja f={f} inicio={e.en("azufre")} texto="Millones de toneladas de azufre" y={1370} x={540} fondo="#a08a1a" tam={40} giro={-2} />
        <Caja f={f} inicio={e.en("estratosfera.")} texto="ESTRATOSFERA" y={540} tam={44} fondo="#1b2a44" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  nube: ({ f }) => {
    const e = esc.nube;
    const cam = camino(f, 0, e.dur, P(118, 5, 0.75, 960), P(60, 15, 0.55, 960));
    const vuelta = k(f, 0, e.en("planeta") + 20);
    const t = aPantallaT(cam, TAMBORA);
    const yN = aPantallaT(cam, [0, 60])?.[1] ?? 500;
    const yS = aPantallaT(cam, [0, -30])?.[1] ?? 1300;
    const ancho = 1080 * 1.2 * vuelta;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} nubes={0.6 * k(f, e.en("sol."), 20)}>{() => null}</Mapa>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="velo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c8b870" stopOpacity={0} />
              <stop offset="0.25" stopColor="#c8b870" stopOpacity={0.5} />
              <stop offset="0.75" stopColor="#c8b870" stopOpacity={0.5} />
              <stop offset="1" stopColor="#c8b870" stopOpacity={0} />
            </linearGradient>
          </defs>
          {t && <rect x={t[0] - ancho / 2} y={yN} width={ancho} height={yS - yN} fill="url(#velo)" />}
        </svg>
        <AbsoluteFill style={{ background: `rgba(20,20,30,${0.35 * k(f, e.en("sol."), 20)})` }} />
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(860 560)" opacity={1 - 0.65 * k(f, e.en("tapo"), 20)}>
            <circle r={70} fill="#f2c230" />
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1={Math.cos((i * Math.PI) / 6) * 86} y1={Math.sin((i * Math.PI) / 6) * 86} x2={Math.cos((i * Math.PI) / 6) * 112} y2={Math.sin((i * Math.PI) / 6) * 112} stroke="#f2c230" strokeWidth={9} strokeLinecap="round" />
            ))}
          </g>
        </svg>
        <Titular f={f} inicio={e.en("vuelta")} texto="LA VUELTA AL MUNDO" y={1300} tam={84} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  nieve: ({ f }) => {
    const e = esc.nieve;
    const cam = camino(f, 0, e.dur, P(-60, 35, 1.4), P(-72, 43, 4.2));
    const ne = e.en("nevó");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["United States of America"]} color={AZUL} f={f} inicio={e.en("Estados")} />
              <Ciudad cam={cam} ll={L.vermont} nombre="Vermont" f={f} inicio={ne} lado="izq" tam={34} />
              <Ciudad cam={cam} ll={L.boston} nombre="Boston" f={f} inicio={ne + 8} lado="der" tam={34} />
            </>
          )}
        </Mapa>
        <AbsoluteFill style={{ background: `rgba(220,235,255,${0.3 * k(f, ne, 20)})` }} />
        <Vineta />
        <Copos f={f} fuerza={k(f, ne - 6, 14)} n={160} />
        <Anio f={f} inicio={e.en("1816,")} texto="1816" y={1150} x={540} />
        <Titular f={f} inicio={e.en("verano.")} texto="EL AÑO SIN VERANO" y={1270} tam={86} />
        <Caja f={f} inicio={ne} texto="Nieve en junio" y={1370} x={540} fondo="#2b6cd9" tam={50} giro={-3} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  europa: ({ f }) => {
    const e = esc.europa;
    const cam = camino(f, 0, e.dur, P(-8, 45, 1.6), P(4, 49, 3.4));
    const pa = e.en("pan");
    const mo = e.en("motines");
    const precio = interpolate(f, [pa, pa + 24], [1, 3], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["United Kingdom", "Ireland", "France", "Germany", "Switzerland", "Belgium", "Netherlands"]} color={ROJO} f={f} inicio={e.en("cosechas,")} />
              <Rotulo cam={cam} ll={[2.5, 46.5]} texto="Francia" f={f} inicio={e.en("Europa")} tam={52} />
              <Rotulo cam={cam} ll={[-1.5, 52.6]} texto="Inglaterra" f={f} inicio={e.en("Europa") + 4} tam={44} />
              <Rotulo cam={cam} ll={[10.3, 51.2]} texto="Alemania" f={f} inicio={e.en("Europa") + 8} tam={48} />
            </>
          )}
        </Mapa>
        <Vineta />
        {f >= pa && (
          <div style={{ position: "absolute", left: 60, top: 640, padding: "16px 30px", borderRadius: 20, background: "rgba(27,42,68,0.92)", border: "4px solid #f2c230", fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 64, color: "#fff" }}>
            🍞 ×{precio.toFixed(1)}
          </div>
        )}
        <Titular f={f} inicio={e.en("cosechas,")} texto="SIN COSECHAS" y={1250} tam={96} />
        <Sello f={f} inicio={mo} texto="Motines" x={540} y={1060} tam={84} giro={-8} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  frankenstein: ({ f }) => {
    const e = esc.frankenstein;
    const cam = camino(f, 0, e.dur, P(6, 47, 5), P(6.15, 46.25, 9));
    const fr = e.en("Frankenstein.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Switzerland"]} color={ROJO} f={f} inicio={e.en("Suiza,")} />
              <Ciudad cam={cam} ll={L.ginebra} nombre="Ginebra" f={f} inicio={e.en("Suiza,")} lado="izq" nota="Villa Diodati" />
            </>
          )}
        </Mapa>
        <AbsoluteFill style={{ background: "rgba(20,30,50,0.35)" }} />
        <Lluvia f={f} />
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {f >= e.en("joven") && <Libro x={540} y={760} s={k(f, e.en("joven"), 12) * 1.5} />}
        </svg>
        <Caja f={f} inicio={e.en("dieciocho")} texto="Mary Shelley · 18 años" y={1040} tam={46} fondo="#1b2a44" />
        <Titular f={f} inicio={fr} texto="FRANKENSTEIN" y={1250} tam={110} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  bicicleta: ({ f }) => {
    const e = esc.bicicleta;
    const cam = camino(f, 0, e.dur, P(8, 49, 5), P(8.47, 49.49, 8));
    const ma = e.en("maquina");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Germany"]} color={ROJO} f={f} inicio={e.en("aleman")} />
              <Ciudad cam={cam} ll={L.mannheim} nombre="Mannheim · 1817" f={f} inicio={e.en("aleman")} lado="izq" />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {f >= ma && <Draisiana x={interpolate(f, [ma, e.dur], [200, 640], clamp)} y={1000} s={k(f, ma, 10) * 1.4} f={f} />}
        </svg>
        <Linea f={f} inicio={e.en("historiadores")} texto="Según algunos historiadores…" y={560} tam={50} />
        {f >= e.en("avena") && <Sello f={f} inicio={e.en("avena")} texto="Sin avena" x={540} y={760} tam={70} giro={-6} />}
        <Titular f={f} inicio={e.en("bicicleta:")} texto="¿LA BICICLETA?" y={1250} tam={104} />
        <Caja f={f} inicio={ma} texto="La «máquina andante» de Drais" y={1370} x={540} tam={40} fondo="#d9773a" giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  enfriado: ({ f }) => {
    const e = esc.enfriado;
    const cam = camino(f, 0, e.dur, P(40, 20, 0.55, 960), P(20, 20, 0.5, 960));
    const v = aPantallaT(cam, TAMBORA);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => null}</Mapa>
        <AbsoluteFill style={{ background: `rgba(60,130,255,${0.3 * k(f, e.en("enfrio"), 20)})` }} />
        <Vineta />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {v && <Volcan x={v[0]} y={v[1]} s={0.5} f={f} erupcion={1} />}
          <Termometro x={180} y={760} nivel={interpolate(f, [e.en("enfrio"), e.en("enfrio") + 24], [0.75, 0.3], clamp)} />
        </svg>
        <Linea f={f} inicio={0} texto="Un solo volcán" y={560} tam={64} />
        <Titular f={f} inicio={e.en("enfrio")} texto="ENFRIÓ EL PLANETA" y={1250} tam={92} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const ta = e.en("A:");
    const tb = e.en("B:");
    const tco = e.en("Comenta");
    const ts = e.en("sigueme");
    const cam = P(-20, 30, 0.6, 960);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => null}</Mapa>
        <AbsoluteFill style={{ background: "rgba(10,16,30,0.55)" }} />
        <Titular f={f} inicio={0} texto="¿QUÉ TE SORPRENDIÓ MÁS?" y={500} tam={66} />
        <Opcion f={f} inicio={ta} letra="A" texto="La nieve en verano" color="#2b6cd9" y={780} marcada={f > tco && Math.floor(f / 12) % 2 === 0} />
        <Opcion f={f} inicio={tb} letra="B" texto="Frankenstein" color="#c62828" y={980} marcada={f > tco && Math.floor(f / 12) % 2 === 1} />
        <Caja f={f} inicio={tco} texto="Comenta A o B" y={1190} x={420} tam={60} fondo="#d6283c" giro={-2} />
        {f > ts && (
          <div style={{ position: "absolute", left: 420, top: 1330, transform: `translateX(-50%) scale(${Math.min(1, (f - ts) / 8)})`, padding: "18px 44px", borderRadius: 60, background: f > ts + 8 ? "#2a3550" : "#c62828", color: "#fff", fontFamily: "system-ui, sans-serif", fontWeight: 900, fontSize: 52, whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.5)" }}>
            {f > ts + 8 ? "SIGUIENDO ✓" : "SEGUIR"}
          </div>
        )}
        <Creditos />
      </AbsoluteFill>
    );
  },
});
