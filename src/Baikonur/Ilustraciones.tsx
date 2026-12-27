import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular, Zona } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, cw, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Cohete, denso, Estacion, Papel, Pulso, Satelite, Trazado, Vostok } from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// Baikonur con el mapa realista (satélite, brillo 1.2, mar 0.35): globo para Eurasia, plano (Mercator) para
// Kazajistán y el cosmódromo (satélite Sentinel-2 a 10 m de Baikonur y el Sir Daria).
const BRILLO = 1.2;
const MAR = 0.35;
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";
const VERDE_CAJA = "#2e7d32";
const ORO = "242,194,48";
const ROJO = "198,40,40";

const COSMO: LonLat = [63.342, 45.92]; // plataforma de Gagarin
const CIUDAD: LonLat = [63.317, 45.617]; // ciudad de Baikonur (antes Leninsk)
const TIURATAM: LonLat = [63.32, 45.645];
const PUEBLO: LonLat = [66.05, 47.83]; // el pueblo minero de Baikonyr
const ARAL: LonLat = [60.2, 45.6];
const ZHEZKAZGAN: LonLat = [67.71, 47.78];
const ATERRIZAJE: LonLat = [69.4, 47.2];
const MOSCU: LonLat = [37.62, 55.75];
const VOSTOCHNI: LonLat = [128.33, 51.88];
// trayectoria hacia la Estación Espacial (al noreste) y zonas donde caen las etapas
const SUBIDA: LonLat[] = denso(COSMO, [87, 51.6], 40);
const elipse = (c: LonLat, rx: number, ry: number, giro = 30): LonLat[] => {
  const g = (giro * Math.PI) / 180;
  return cw(Array.from({ length: 37 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    return [c[0] + x * Math.cos(g) - y * Math.sin(g), c[1] + x * Math.sin(g) + y * Math.cos(g)] as LonLat;
  }));
};
// sobre la propia trayectoria: primera etapa (estepa de Kazajistán), segunda (más allá, hacia Altái)
const ZONAS: LonLat[][] = [0.17, 0.36, 0.88].map((u) => elipse(SUBIDA[Math.round(u * (SUBIDA.length - 1))], 2.2, 0.8, 22));
const URSS = ["Russia", "Ukraine", "Belarus", "Kazakhstan", "Uzbekistan", "Turkmenistan", "Kyrgyzstan", "Tajikistan", "Georgia", "Armenia", "Azerbaijan", "Moldova", "Lithuania", "Latvia", "Estonia"];

const G = (lon: number, lat: number, zoom: number, y = 900): CamaraT => ({ lon, lat, zoom, y });

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} mar={MAR} fronteras={0.45} fuentes={["mundo", "asia", "europa", "kazajistan", "baikonur"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

const Sombra = () => <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 50%, rgba(0,0,0,0.5) 100%)" }} />;

// cápsula Soyuz bajando con su paracaídas
const Capsula: React.FC<{ x: number; y: number; s?: number; abre?: number; f: number }> = ({ x, y, s = 1, abre = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(f * 0.08) * 4})`} style={{ filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.6))" }}>
    {abre > 0 && (
      <g transform={`scale(${abre})`}>
        <path d="M-120,-150 Q0,-290 120,-150 Q60,-170 0,-160 Q-60,-170 -120,-150Z" fill="#ff6d00" stroke="#7a2e00" strokeWidth={4} />
        <path d="M-60,-165 Q0,-280 60,-165" fill="none" stroke="#fff" strokeWidth={10} opacity={0.85} />
        {[-110, -50, 0, 50, 110].map((px) => (
          <line key={px} x1={px} y1={-152} x2={0} y2={-40} stroke="#eceff1" strokeWidth={2} />
        ))}
      </g>
    )}
    <path d="M-34,-40 L34,-40 L46,20 Q0,40 -46,20 Z" fill="#8d6e63" stroke="#3e2723" strokeWidth={4} />
    <ellipse cx={0} cy={22} rx={46} ry={10} fill="#4e342e" />
    <circle cx={-10} cy={-12} r={8} fill="#263238" stroke="#cfd8dc" strokeWidth={3} />
  </g>
);

// moneda de rublo
const Rublo: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.6))" }}>
      <circle r={70} fill="#ffca28" stroke="#8d6e00" strokeWidth={6} />
      <circle r={56} fill="none" stroke="#8d6e00" strokeWidth={3} />
      <text y={30} textAnchor="middle" fontSize={88} fontWeight={900} fill="#6d4c00" fontFamily="system-ui, sans-serif">
        ₽
      </text>
    </g>
  );

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = G(interpolate(f, [0, e.dur], [55, 72], clamp), 50, 1.15, 960);
    const su = e.en("suyo...");
    const al = e.en("alquiler");
    const [cx, cy] = pt(cam, COSMO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Russia"]} color={ROJO} f={f} inicio={4} />
              <Paises trazo={trazo} nombres={["Kazakhstan"]} color={ORO} f={f} inicio={su - 10} />
              <Rotulo cam={cam} ll={[62, 59]} texto="Rusia" f={f} inicio={6} tam={52} />
              <Rotulo cam={cam} ll={[68, 49]} texto="Kazajistán" f={f} inicio={su - 8} tam={44} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          <Cohete x={cx} y={cy - 60} f={f} t={k(f, 10, 60)} s={0.8} rotulo="РОССИЯ" />
        </Svg>
        <Titular f={f} inicio={su - 6} texto={"UN PAÍS QUE\nNO ES SUYO"} y={1330} tam={96} />
        <Caja f={f} inicio={al - 6} texto="Y paga alquiler" y={1590} fondo={ROJO_CAJA} tam={56} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  estepa: ({ f }) => {
    const e = esc.estepa;
    const ba = e.en("Baikonur,");
    const cam = camino(f, 0, 50, P(67, 48, 1.7, 900), P(63.8, 46.3, 5.5, 880));
    const [cx, cy] = pt(cam, COSMO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={1 - k(f, 30, 24) * 0.85}>
                <Paises trazo={trazo} nombres={["Kazakhstan"]} color={ORO} f={f} inicio={0} />
              </g>
              <Rotulo cam={cam} ll={ARAL} texto="Mar de Aral" f={f} inicio={e.en("estepa") + 4} tam={34} />
              <Ciudad cam={cam} ll={COSMO} nombre="Baikonur" f={f} inicio={ba - 2} lado="der" tam={36} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>{f >= ba && <Pulso x={cx} y={cy} f={f} color="#ffd54f" />}</Svg>
        <Titular f={f} inicio={ba - 4} texto="BAIKONUR" y={1320} tam={120} />
        <Caja f={f} inicio={e.en("primer") - 2} texto="El 1er cosmódromo del mundo" y={1490} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  tren: ({ f }) => {
    const e = esc.tren;
    const cam = camino(f, 0, 50, P(63.8, 46.3, 5.5, 880), P(63.33, 45.77, 70, 880));
    const tr = e.en("tren");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Rotulo cam={cam} ll={[63.05, 45.5]} texto="Sir Daria" f={f} inicio={30} tam={30} />
              <Ciudad cam={cam} ll={TIURATAM} nombre="Tiuratam" nota="estación de tren" f={f} inicio={tr - 2} lado="der" tam={34} />
              <Ciudad cam={cam} ll={COSMO} nombre="Cosmódromo" f={f} inicio={e.en("Tiuratam.") + 4} lado="izq" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Anio f={f} inicio={e.en("1955,") - 4} texto="1955" y={1360} />
        <Linea f={f} inicio={e.en("1955,") + 6} texto="Lo construyen los soviéticos" y={1530} tam={46} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  espias: ({ f }) => {
    const e = esc.espias;
    const cam = camino(f, 0, 40, P(63.33, 45.77, 70, 880), P(65, 46.9, 5.2, 860));
    const no = e.en("nombre");
    const tre = e.en("300");
    const t = interpolate(f, [no - 4, tre + 4], [0, 1], clamp);
    const [mx, my] = pt(cam, [(COSMO[0] + PUEBLO[0]) / 2, (COSMO[1] + PUEBLO[1]) / 2]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: denso(COSMO, PUEBLO, 20) }) ?? ""} t={t} color="#fff" ancho={6} discontinuo />
              <Ciudad cam={cam} ll={COSMO} nombre="Cosmódromo" f={f} inicio={0} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={PUEBLO} nombre="Baikonur (el pueblo)" f={f} inicio={no} lado="izq" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {f >= tre - 4 && (
            <g opacity={k(f, tre - 4, 8)}>
              <rect x={mx + 20} y={my - 34} width={210} height={64} rx={14} fill="#111" stroke="#fff" strokeWidth={3} />
              <text x={mx + 125} y={my + 10} textAnchor="middle" fontSize={40} fontWeight={800} fill="#ffd54f" fontFamily="system-ui, sans-serif">
                ≈ 300 km
              </text>
            </g>
          )}
        </Svg>
        <Caja f={f} inicio={e.en("enganar") - 2} texto="Para engañar a los espías" y={1360} fondo={ROJO_CAJA} tam={48} giro={-2} />
        <Sello f={f} inicio={no + 4} texto="Nombre falso" x={540} y={1530} tam={60} giro={-5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  sputnik: ({ f }) => {
    const e = esc.sputnik;
    const sp = e.en("Sputnik");
    const ga = e.en("Gagarin");
    const cam = camino(f, 0, 40, P(65, 46.9, 5.2, 860), P(63.342, 45.93, 110, 980));
    const [cx, cy] = pt(cam, COSMO);
    const sube = k(f, sp + 2, 60);
    const sube2 = k(f, ga + 2, 60);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={COSMO} nombre="Plataforma de Gagarin" f={f} inicio={20} lado="der" tam={30} />}</Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {f < ga && <Cohete x={cx} y={cy - 70} f={f} t={sube} s={0.85} rotulo="CCCP" />}
          {f >= sp + 30 && f < ga && <Satelite x={540 + sube * 120} y={520 - sube * 160} s={0.7} giro={f * 2} />}
          {f >= ga && <Cohete x={cx} y={cy - 70} f={f} t={sube2} s={0.85} rotulo="CCCP" />}
          {f >= ga + 30 && <Vostok x={560 + sube2 * 100} y={520 - sube2 * 140} ang={-30} s={0.8} />}
        </Svg>
        <Anio f={f} inicio={sp - 4} texto="Sputnik · 1957" y={1380} />
        <Caja f={f} inicio={ga - 2} texto="Yuri Gagarin · 1961" y={1540} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  urss: ({ f }) => {
    const e = esc.urss;
    const cam = G(interpolate(f, [0, e.dur], [62, 72], clamp), 53, 0.95, 900);
    const de = e.en("desaparecio...");
    const ka = e.en("Kazajistan.");
    const urss = 1 - k(f, de, 14);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              {urss > 0 && (
                <g opacity={urss}>
                  <Paises trazo={trazo} nombres={URSS} color={ROJO} f={f} inicio={0} />
                </g>
              )}
              <Paises trazo={trazo} nombres={["Kazakhstan"]} color={ORO} f={f} inicio={e.en("nuevo:") - 6} />
              {urss > 0.5 && <Rotulo cam={cam} ll={[80, 62]} texto="Unión Soviética" f={f} inicio={4} tam={48} />}
              <Rotulo cam={cam} ll={[68, 48.5]} texto="Kazajistán" f={f} inicio={ka - 6} tam={44} />
              <Ciudad cam={cam} ll={COSMO} nombre="Baikonur" f={f} inicio={10} lado="izq" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Anio f={f} inicio={e.en("1991") - 4} texto="1991" y={1350} />
        <Caja f={f} inicio={de - 2} texto="La URSS desaparece" y={1500} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  alquiler: ({ f }) => {
    const e = esc.alquiler;
    const cam = camino(f, 0, 50, P(65, 47.5, 3, 860), P(63.4, 45.8, 30, 860));
    const ci = e.en("115");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Ciudad cam={cam} ll={COSMO} nombre="Baikonur" f={f} inicio={0} lado="izq" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Papel x={560} y={1060} f={f} inicio={e.en("alquila:") - 4} tipo="multa" cabecera="ALQUILER" lineas={["115 millones", "de dólares al año", "hasta 2050"]} giro={-3} sello="FIRMADO" selloEn={e.en("2050.") - 2} />
        </Svg>
        <Titular f={f} inicio={ci - 4} texto={"115 MILLONES $\nAL AÑO"} y={1390} tam={92} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  ciudad: ({ f }) => {
    const e = esc.ciudad;
    const cam = camino(f, 0, 40, P(63.4, 45.8, 30, 860), P(63.317, 45.625, 130, 820));
    const ci = e.en("ciudad,");
    const ru = e.en("rublos.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={CIUDAD} nombre="Ciudad de Baikonur" f={f} inicio={ci} lado="der" tam={34} />}</Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Rublo x={820} y={1110} s={k(f, ru - 6, 12)} />
        </Svg>
        <Caja f={f} inicio={e.en("Rusia") - 2} texto="Manda Rusia" y={1340} fondo={ROJO_CAJA} tam={54} giro={-2} />
        <Caja f={f} inicio={ru - 2} texto="Se paga en rublos" y={1470} fondo={AZUL_CAJA} tam={50} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  piezas: ({ f }) => {
    const e = esc.piezas;
    const cam = camino(f, 0, 40, P(63.317, 45.625, 130, 820), P(73.5, 48.3, 3.0, 860));
    const pi = e.en("piezas");
    const es = e.en("estepa,");
    const to = e.en("toxico.");
    const t = k(f, pi - 6, 50);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Zona trazo={trazo} cam={cam} capas={ZONAS.map((poligono, i) => ({ poligono, color: "255,82,82", opacidad: k(f, es - 8 + i * 6, 12) * 0.7 }))} />
              <Trazado d={trazo({ type: "LineString", coordinates: SUBIDA }) ?? ""} t={t} color="#ffd54f" ancho={5} discontinuo />
              <Ciudad cam={cam} ll={COSMO} nombre="Baikonur" f={f} inicio={0} lado="izq" tam={30} />
              <Rotulo cam={cam} ll={[76, 46.2]} texto="Zonas de caída" f={f} inicio={es + 10} tam={40} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Svg>
          {ZONAS.map((z, i) => {
            const c = z.reduce((a, p) => [a[0] + p[0] / z.length, a[1] + p[1] / z.length], [0, 0]) as LonLat;
            const [x, y] = pt(cam, c);
            const caer = k(f, es - 20 + i * 6, 24);
            return f >= es - 20 + i * 6 ? (
              <g key={i}>
                {[0, 1, 2].map((j) => (
                  <rect key={j} x={x - 10 + (random(`pz${i}${j}`) - 0.5) * 50} y={y - 120 * (1 - caer) - j * 14} width={12} height={22} fill="#cfd8dc" stroke="#263238" strokeWidth={2} transform={`rotate(${f * 3 + j * 40} ${x} ${y})`} />
                ))}
              </g>
            ) : null;
          })}
        </Svg>
        <Caja f={f} inicio={to - 4} texto="Combustible tóxico ☠" y={1380} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  astronautas: ({ f }) => {
    const e = esc.astronautas;
    const cam = camino(f, 0, 40, P(73.5, 48.3, 3.0, 860), P(63.342, 45.93, 110, 980));
    const [cx, cy] = pt(cam, COSMO);
    const to = e.en("todos");
    const est = e.en("Estacion");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f} />
        <Vineta />
        <Svg>
          <Estacion x={760} y={380} s={0.7 * k(f, est - 6, 14)} tipo="iss" giro={-8 + f * 0.2} />
          <Cohete x={cx} y={cy - 70} f={f} t={k(f, to, 70)} s={0.85} rotulo="SOYUZ" />
        </Svg>
        <Titular f={f} inicio={e.en("2011") - 4} texto="2011 – 2020" y={1340} tam={110} />
        <Caja f={f} inicio={to - 2} texto="Todos los astronautas, desde aquí" y={1500} fondo={AZUL_CAJA} tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  aterrizaje: ({ f }) => {
    const e = esc.aterrizaje;
    const cam = camino(f, 0, 40, P(66, 46.8, 4.2, 860), P(68.3, 47.3, 6, 860));
    const ca = e.en("capsula");
    const [ax, ay] = pt(cam, ATERRIZAJE);
    const baja = interpolate(f, [ca - 10, e.dur], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={ZHEZKAZGAN} nombre="Zhezkazgan" f={f} inicio={6} lado="der" tam={30} />
              <Ciudad cam={cam} ll={COSMO} nombre="Baikonur" f={f} inicio={0} lado="izq" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {f >= ca - 10 && <Capsula x={ax} y={ay - 60 - (1 - baja) * 420} s={0.8} abre={k(f, ca - 4, 14)} f={f} />}
          {baja > 0.95 && <Pulso x={ax} y={ay} f={f} color="#ffd54f" />}
        </Svg>
        <Caja f={f} inicio={ca - 2} texto="Aterrizan en la estepa" y={1380} fondo={VERDE_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  vostochni: ({ f }) => {
    const e = esc.vostochni;
    const vo = e.en("Vostochni,");
    const cam = camino(f, 0, 40, P(68.3, 47.3, 4, 860), P(90, 54, 1.2, 900));
    const t = interpolate(f, [vo - 6, vo + 40], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Paises trazo={trazo} nombres={["Russia"]} color={ROJO} f={f} inicio={e.en("territorio:") - 6} />
              <Paises trazo={trazo} nombres={["Kazakhstan"]} color={ORO} f={f} inicio={0} />
              <Trazado d={trazo({ type: "LineString", coordinates: denso(COSMO, VOSTOCHNI, 60) }) ?? ""} t={t} color="#fff" ancho={5} discontinuo />
              <Ciudad cam={cam} ll={MOSCU} nombre="Moscú" f={f} inicio={10} lado="der" tam={28} />
              <Ciudad cam={cam} ll={COSMO} nombre="Baikonur" f={f} inicio={0} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={VOSTOCHNI} nombre="Vostochni" nota="2016" f={f} inicio={vo - 2} lado="izq" tam={34} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={e.en("otro") - 2} texto="Un cosmódromo propio" y={1380} fondo={AZUL_CAJA} tam={50} giro={-2} />
        <Linea f={f} inicio={e.en("extremo") - 2} texto="En el otro extremo de Rusia" y={1500} tam={46} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = G(interpolate(f, [0, e.dur], [55, 75], clamp), 48, 1.15, 900);
    const [cx, cy] = pt(cam, COSMO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{(_p, trazo) => <Paises trazo={trazo} nombres={["Kazakhstan"]} color={ORO} f={f} inicio={0} />}</Mapa>
        <Vineta />
        <Svg>
          <Pulso x={cx} y={cy} f={f} color="#ffd54f" />
          <Cohete x={cx} y={cy - 60} f={f} t={k(f, 6, 70)} s={0.8} rotulo="SOYUZ" />
        </Svg>
        <Titular f={f} inicio={2} texto="BAIKONUR" y={1330} tam={110} />
        <Caja f={f} inicio={e.en("alquilada?") - 6} texto="Alquilado a Kazajistán" y={1480} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Caja f={f} inicio={e.en("Comenta.") - 6} texto="¿Lo sabías? Comenta" y={1600} fondo={ROJO_CAJA} tam={50} giro={2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
