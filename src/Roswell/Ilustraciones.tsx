import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Paises, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import { Anio, camino, clamp, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Avion, denso, Papel, Pulso, Trazado } from "../comun/ObjetosEspacio";
import type { Escenario, Ilustracion } from "./escenas";

// Roswell y el Área 51 con el mapa realista (satélite, brillo 1.2, mar 0.35): Estados Unidos en plano (Mercator),
// Nuevo México (Roswell, el rancho Foster, Alamogordo) y Nevada (Groom Lake) con satélite Sentinel-2.
const BRILLO = 1.2;
const MAR = 0.35;
const ROJO_CAJA = "#b71c1c";
const AZUL_CAJA = "#1d4f91";
const VERDE_CAJA = "#2e7d32";

const ROSWELL: LonLat = [-104.52, 33.39];
const RANCHO: LonLat = [-105.3, 33.95]; // campo de restos del rancho Foster (cerca de Corona)
const ALAMOGORDO: LonLat = [-105.96, 32.9];
const FORT_WORTH: LonLat = [-97.33, 32.75];
const AREA51: LonLat = [-115.81, 37.24];
const LAS_VEGAS: LonLat = [-115.14, 36.17];
const RACHEL: LonLat = [-115.74, 37.65];
const PUERTA: LonLat = [-115.62, 37.4]; // puerta de la carretera de Groom Lake

const G = (lon: number, lat: number, zoom: number, y = 900): CamaraT => ({ lon, lat, zoom, y });
const EEUU = P(-100, 37.5, 2.4, 860);
const NM = P(-104.9, 33.55, 24, 860);
const NEVADA = P(-115.5, 36.95, 20, 860);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" brillo={BRILLO} mar={MAR} fronteras={0.45} fuentes={["mundo", "america_norte", "eeuu", "nuevo_mexico", "area51"]} {...props} />
);
const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);
// oscurece la parte de abajo para que se lean los rótulos sobre el desierto
const Sombra = () => <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 50%, rgba(0,0,0,0.5) 100%)" }} />;

// platillo volante clásico (disco metálico con cúpula y luces que parpadean)
const Platillo: React.FC<{ x: number; y: number; s?: number; f: number; giro?: number; haz?: number }> = ({ x, y, s = 1, f, giro = 0, haz = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}>
    {haz > 0 && <polygon points="-34,10 34,10 120,330 -120,330" fill="#b2ff59" opacity={0.22 * haz * (0.85 + 0.15 * Math.sin(f * 0.4))} />}
    <g style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.65))" }}>
      <ellipse cx={0} cy={-18} rx={44} ry={36} fill="#80deea" stroke="#263238" strokeWidth={4} opacity={0.92} />
      <ellipse cx={-14} cy={-30} rx={12} ry={8} fill="#fff" opacity={0.6} />
      <ellipse cx={0} cy={0} rx={120} ry={30} fill="#b0bec5" stroke="#263238" strokeWidth={4} />
      <ellipse cx={0} cy={-6} rx={104} ry={14} fill="#eceff1" opacity={0.7} />
      <ellipse cx={0} cy={14} rx={60} ry={10} fill="#546e7a" />
      {[-84, -42, 0, 42, 84].map((lx, i) => (
        <circle key={i} cx={lx} cy={8} r={7} fill={Math.floor(f / 5 + i) % 2 ? "#ffeb3b" : "#ff5252"} stroke="#263238" strokeWidth={2} />
      ))}
    </g>
  </g>
);

// globo meteorológico (globo blanco + reflector de radar colgando)
const Globo: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y + Math.sin(f * 0.07) * 8}) scale(${s})`} style={{ filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.55))" }}>
    <line x1={0} y1={40} x2={0} y2={150} stroke="#eceff1" strokeWidth={3} />
    <ellipse cx={0} cy={0} rx={52} ry={58} fill="#fafafa" stroke="#90a4ae" strokeWidth={3} />
    <ellipse cx={-18} cy={-22} rx={14} ry={18} fill="#fff" />
    <path d="M0,150 L34,186 L0,222 L-34,186 Z" fill="#cfd8dc" stroke="#546e7a" strokeWidth={3} />
    <path d="M0,150 L0,222 M-34,186 L34,186" stroke="#546e7a" strokeWidth={2} />
  </g>
);

// tren de globos del Proyecto Mogul: muchos globos en fila, reflectores y un micrófono al final
const TrenMogul: React.FC<{ x: number; y: number; s?: number; f: number; n?: number }> = ({ x, y, s = 1, f, n = 7 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.55))" }}>
    <line x1={0} y1={0} x2={Math.sin(f * 0.05) * 10} y2={n * 70 + 60} stroke="#eceff1" strokeWidth={3} />
    {Array.from({ length: n }, (_, i) => {
      const dx = Math.sin(f * 0.05 + i * 0.5) * (4 + i * 1.5);
      return (
        <g key={i} transform={`translate(${dx} ${i * 70})`}>
          {i % 3 === 2 ? (
            <path d="M0,-22 L22,0 L0,22 L-22,0 Z" fill="#cfd8dc" stroke="#546e7a" strokeWidth={3} />
          ) : (
            <ellipse cx={0} cy={0} rx={26} ry={30} fill="#fafafa" stroke="#90a4ae" strokeWidth={3} />
          )}
        </g>
      );
    })}
    <g transform={`translate(${Math.sin(f * 0.05) * 10} ${n * 70 + 60})`}>
      <rect x={-16} y={-10} width={32} height={46} rx={10} fill="#37474f" stroke="#cfd8dc" strokeWidth={3} />
      <rect x={-8} y={-2} width={16} height={20} rx={4} fill="#90a4ae" />
    </g>
  </g>
);

// ondas de sonido (micrófonos escuchando)
const Ondas: React.FC<{ x: number; y: number; f: number; o?: number; color?: string }> = ({ x, y, f, o = 1, color = "#b2ff59" }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 14) % 42) / 42;
        return <circle key={i} cx={x} cy={y} r={30 + t * 150} fill="none" stroke={color} strokeWidth={6 * (1 - t)} opacity={1 - t} />;
      })}
    </g>
  );

// trozos de papel de aluminio y varillas esparcidos por el rancho
const RESTOS = Array.from({ length: 26 }, (_, i) => ({
  dx: (random(`rx${i}`) - 0.5) * 260,
  dy: (random(`ry${i}`) - 0.5) * 150,
  a: random(`ra${i}`) * 360,
  t: 10 + random(`rt${i}`) * 18,
  vara: random(`rv${i}`) < 0.3,
}));
const Restos: React.FC<{ x: number; y: number; f: number; inicio: number }> = ({ x, y, f, inicio }) => (
  <g>
    {RESTOS.map((r, i) => {
      const s = k(f, inicio + i * 1.2, 8);
      if (s <= 0) return null;
      const brillo = 0.75 + 0.25 * Math.sin(f * 0.2 + i);
      return (
        <g key={i} transform={`translate(${x + r.dx} ${y + r.dy}) rotate(${r.a}) scale(${s})`} style={{ filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.7))" }}>
          {r.vara ? (
            <rect x={-r.t} y={-2.5} width={r.t * 2} height={5} fill="#8d6e63" stroke="#3e2723" strokeWidth={1.5} />
          ) : (
            <polygon points={`${-r.t},${-r.t * 0.4} ${r.t * 0.7},${-r.t * 0.6} ${r.t},${r.t * 0.3} ${-r.t * 0.3},${r.t * 0.6}`} fill={`rgba(236,239,241,${brillo})`} stroke="#607d8b" strokeWidth={2} />
          )}
        </g>
      );
    })}
  </g>
);

// gente que acude a la puerta (puntos de colores que avanzan)
const GENTE = Array.from({ length: 150 }, (_, i) => ({
  dx: (random(`gx${i}`) - 0.5) * 200,
  dy: random(`gy${i}`) * 260,
  c: ["#ff5252", "#ffd54f", "#40c4ff", "#b2ff59", "#fff"][i % 5],
  v: 0.6 + random(`gv${i}`) * 0.8,
}));

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, P(-101, 37, 2.2, 860), P(-104.5, 34.5, 4.5, 860));
    const pl = e.en("platillo");
    const ne = e.en("nego.");
    const [rx, ry] = pt(cam, ROSWELL);
    const t = interpolate(f, [0, pl + 6], [0, 1], { ...clamp });
    const x = 1180 - t * (1180 - rx);
    const y = 300 + t * (ry - 160 - 300);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <g opacity={1 - k(f, pl + 10, 30) * 0.8}>
                <Paises trazo={trazo} nombres={["United States of America"]} color="198,40,40" f={f} inicio={4} />
              </g>
              <Ciudad cam={cam} ll={ROSWELL} nombre="Roswell" nota="1947" f={f} inicio={pl - 10} lado="der" tam={36} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Platillo x={x} y={y + Math.sin(f * 0.12) * 10} s={0.9} f={f} giro={-8 + Math.sin(f * 0.1) * 4} haz={k(f, pl, 12)} />
          {f >= pl && <Pulso x={rx} y={ry} f={f} color="#b2ff59" />}
        </Svg>
        <Titular f={f} inicio={pl - 6} texto={"¿PLATILLO\nVOLANTE?"} y={1300} tam={110} />
        <Caja f={f} inicio={ne - 6} texto="…y luego lo negó" y={1650} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  rancho: ({ f }) => {
    const e = esc.rancho;
    const nm = e.en("Nuevo");
    const ex = e.en("extranos.");
    const cam = camino(f, 0, nm + 20, P(-104.5, 34.5, 4.5, 860), NM);
    const cam2 = camino(f, ex - 30, e.dur, cam, P(-105.1, 33.75, 34, 860));
    const [x, y] = pt(cam2, RANCHO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam2} f={f}>
          {(_p, trazo) => (
            <>
              <Rotulo cam={cam2} ll={[-106.2, 34.6]} texto="Nuevo México" f={f} inicio={nm - 4} tam={44} />
              <Ciudad cam={cam2} ll={ROSWELL} nombre="Roswell" f={f} inicio={e.en("Roswell,") - 4} lado="der" tam={34} />
              <Ciudad cam={cam2} ll={RANCHO} nombre="Rancho Foster" f={f} inicio={e.en("rancho") - 2} lado="izq" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Restos x={x} y={y + 90} f={f} inicio={ex - 20} />
        </Svg>
        <Linea f={f} inicio={e.en("ganadero") - 4} texto="Un ganadero, Mac Brazel" y={1330} tam={50} />
        <Caja f={f} inicio={ex - 6} texto="Restos muy extraños" y={1450} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  anuncio: ({ f }) => {
    const e = esc.anuncio;
    const cam = camino(f, 0, 40, P(-105.1, 33.75, 34, 860), P(-104.6, 33.45, 30, 760));
    const pr = e.en("prensa");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={ROSWELL} nombre="Base aérea de Roswell" nota="8 julio 1947" f={f} inicio={4} lado="der" tam={32} />}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Papel x={540} y={1180} f={f} inicio={pr - 6} tipo="periodico" cabecera="ROSWELL DAILY RECORD" lineas={["¡PLATILLO", "VOLANTE capturado", "en un rancho de Roswell!"]} giro={-4} s={1.35} />
        </Svg>
        <Anio f={f} inicio={e.en("julio,") - 8} texto="8 julio 1947" y={1540} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  base: ({ f }) => {
    const e = esc.base;
    const cam = P(-104.6, 33.45, 30, 760);
    const bo = e.en("bombarderos");
    const at = e.en("atomicos");
    const [bx, by] = pt(cam, ROSWELL);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={ROSWELL} nombre="Base aérea de Roswell" f={f} inicio={0} lado="der" tam={32} />}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {[0, 1, 2].map((i) => {
            const t = k(f, bo - 8 + i * 6, 60);
            return t > 0 ? <Avion key={i} x={bx - 60 + t * 640 + i * 40} y={by + 140 - t * 420 + i * 90} ang={-34} s={1.2 + i * 0.15} /> : null;
          })}
        </Svg>
        <Titular f={f} inicio={at - 6} texto={"BOMBAS\nATÓMICAS"} y={1280} tam={110} />
        <Caja f={f} inicio={e.en("unicos") - 4} texto="La única base del mundo con ellas" y={1650} fondo={ROJO_CAJA} tam={44} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  globo: ({ f }) => {
    const e = esc.globo;
    const tx = e.en("Texas");
    const me = e.en("meteorologico.");
    const cam = camino(f, 0, tx + 10, P(-104.6, 33.45, 30, 760), P(-100.2, 33.2, 6.5, 820));
    const ruta = denso(ROSWELL, FORT_WORTH, 40);
    const t = interpolate(f, [8, tx + 4], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ruta }) ?? ""} t={t} color="#fff" ancho={5} discontinuo />
              <Ciudad cam={cam} ll={ROSWELL} nombre="Roswell" f={f} inicio={0} lado="izq" tam={32} />
              <Ciudad cam={cam} ll={FORT_WORTH} nombre="Fort Worth (Texas)" nota="general Ramey" f={f} inicio={tx - 6} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>{f >= me - 14 && <Globo x={540} y={560} s={1.5 * k(f, me - 14, 14)} f={f} />}</Svg>
        <Caja f={f} inicio={me - 8} texto="«Solo un globo meteorológico»" y={1330} fondo={AZUL_CAJA} tam={46} giro={-2} />
        <Sello f={f} inicio={me + 6} texto="Desmentido" x={540} y={1520} tam={64} giro={-5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  olvido: ({ f }) => {
    const e = esc.olvido;
    const cam = camino(f, 0, e.dur, P(-100.2, 33.2, 6.5, 820), EEUU);
    const ti = e.en("30");
    const anio = Math.round(interpolate(f, [ti - 4, e.dur - 10], [1947, 1977], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={ROSWELL} nombre="Roswell" f={f} inicio={0} lado="der" tam={30} />}</Mapa>
        <AbsoluteFill style={{ background: "#000", opacity: 0.35 * k(f, ti - 6, 20) }} />
        <Vineta />
        <Anio f={f} inicio={ti - 6} texto={String(anio)} y={700} />
        <Titular f={f} inicio={ti - 4} texto={"30 AÑOS\nDE SILENCIO"} y={1300} tam={110} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  vuelve: ({ f }) => {
    const e = esc.vuelve;
    const cam = camino(f, 0, 50, EEUU, P(-105.1, 33.75, 20, 860));
    const mi = e.en("militar");
    const mu = e.en("mundo.");
    const [x, y] = pt(cam, RANCHO);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={ROSWELL} nombre="Roswell" f={f} inicio={10} lado="der" tam={30} />
              <Ciudad cam={cam} ll={RANCHO} nombre="Rancho Foster" f={f} inicio={20} lado="izq" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {f >= mu - 16 && <Platillo x={x} y={y - 330 + Math.sin(f * 0.12) * 10} s={0.85 * k(f, mu - 16, 14)} f={f} haz={k(f, mu - 6, 10)} />}
        </Svg>
        <Anio f={f} inicio={0} texto="1978" y={1290} />
        <Linea f={f} inicio={mi - 4} texto="Jesse Marcel, oficial de la base" y={1420} tam={46} />
        <Caja f={f} inicio={mu - 6} texto="«No eran de este mundo»" y={1540} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  mogul: ({ f }) => {
    const e = esc.mogul;
    const cam = P(-105.1, 33.75, 20, 860);
    const ve = e.en("verdad:");
    const mo = e.en("Mogul.");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>{() => <Ciudad cam={cam} ll={RANCHO} nombre="Rancho Foster" f={f} inicio={0} lado="izq" tam={30} />}</Mapa>
        <Vineta />
        <Sombra />
        <Svg>{f >= ve - 4 && <TrenMogul x={540} y={470 + (1 - k(f, ve - 4, 30)) * -900} s={1.0} f={f} n={8} />}</Svg>
        <Anio f={f} inicio={0} texto="1994" y={1290} />
        <Caja f={f} inicio={e.en("espia") - 6} texto="Globo espía secreto" y={1420} fondo={ROJO_CAJA} tam={52} giro={-2} />
        <Sello f={f} inicio={mo - 4} texto="Proyecto Mogul" x={540} y={1580} tam={58} giro={-4} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  microfonos: ({ f }) => {
    const e = esc.microfonos;
    const cam = camino(f, 0, 40, P(-105.1, 33.75, 20, 860), P(-105.55, 33.45, 22, 820));
    const mi = e.en("microfonos");
    const al = e.en("Alamogordo.");
    const ruta = denso(ALAMOGORDO, RANCHO, 40);
    const t = interpolate(f, [al - 30, e.dur], [0, 1], clamp);
    const [gx, gy] = pt(cam, ruta[Math.round(t * (ruta.length - 1))]);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ruta }) ?? ""} t={t} color="#ffd54f" ancho={6} discontinuo />
              <Ciudad cam={cam} ll={ALAMOGORDO} nombre="Alamogordo" nota="4 junio 1947" f={f} inicio={al - 8} lado="izq" tam={30} />
              <Ciudad cam={cam} ll={RANCHO} nombre="Rancho Foster" f={f} inicio={0} lado="der" tam={30} />
              <Rotulo cam={cam} ll={[-106.3, 32.75]} texto="White Sands" f={f} inicio={al} tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Ondas x={540} y={860} f={f} o={k(f, mi - 6, 12) * (1 - k(f, al - 34, 10))} />
          {f < al - 30 && <TrenMogul x={540} y={480} s={0.85} f={f} n={5} />}
          {f >= al - 30 && <TrenMogul x={gx} y={gy - 300} s={0.55} f={f} n={5} />}
        </Svg>
        <Caja f={f} inicio={e.en("nucleares") - 6} texto="Para espiar las bombas soviéticas" y={1330} fondo={AZUL_CAJA} tam={44} giro={-2} />
        <Linea f={f} inicio={al - 4} texto="Salió de Alamogordo" y={1460} tam={48} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  area51: ({ f }) => {
    const e = esc.area51;
    const ar = e.en("Area");
    const cam = camino(f, 0, ar + 20, P(-105.55, 33.45, 22, 820), P(-110.5, 35.5, 4.2, 860));
    const cam2 = camino(f, ar + 20, e.dur, cam, NEVADA);
    const ruta = denso(ROSWELL, AREA51, 50);
    const t = interpolate(f, [4, ar + 16], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam2} f={f}>
          {(_p, trazo) => (
            <>
              <Trazado d={trazo({ type: "LineString", coordinates: ruta }) ?? ""} t={t} color="#b2ff59" ancho={5} discontinuo />
              <Ciudad cam={cam2} ll={ROSWELL} nombre="Roswell" f={f} inicio={0} lado="der" tam={30} />
              <Ciudad cam={cam2} ll={AREA51} nombre="Área 51" f={f} inicio={ar - 2} lado="izq" tam={40} />
              <Ciudad cam={cam2} ll={LAS_VEGAS} nombre="Las Vegas" f={f} inicio={e.en("Nevada.") - 6} lado="der" tam={28} />
              <Rotulo cam={cam2} ll={[-116.2, 36.6]} texto="Desierto de Nevada" f={f} inicio={e.en("desierto") - 2} tam={36} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Titular f={f} inicio={ar - 4} texto="ÁREA 51" y={1330} tam={120} />
        <Caja f={f} inicio={e.en("creen") - 4} texto="¿Los restos acabaron aquí?" y={1540} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  negada: ({ f }) => {
    const e = esc.negada;
    const cam = camino(f, 0, 50, NEVADA, P(-115.81, 37.25, 58, 820));
    const ci = e.en("CIA");
    const av = e.en("aviones");
    const t = k(f, av - 10, 50);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={AREA51} nombre="Groom Lake" nota="Área 51" f={f} inicio={10} lado="izq" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>{t > 0 && t < 1 && <Avion x={120 + t * 900} y={700 - t * 300} ang={-18} s={1.5} />}</Svg>
        <Sello f={f} inicio={8} texto="Top secret" x={540} y={420} tam={70} giro={-6} />
        <Anio f={f} inicio={e.en("2013,") - 6} texto="2013" y={1290} />
        <Caja f={f} inicio={ci - 4} texto="La CIA lo admite" y={1420} fondo={AZUL_CAJA} tam={52} giro={-2} />
        <Linea f={f} inicio={av - 4} texto="Allí probaba el avión espía U-2" y={1540} tam={46} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  asalto: ({ f }) => {
    const e = esc.asalto;
    const cam = camino(f, 0, 50, P(-115.81, 37.25, 58, 820), P(-115.66, 37.5, 40, 820));
    const mi = e.en("millones");
    const ci = e.en("150");
    const [px, py] = pt(cam, PUERTA);
    const cuenta = Math.round(interpolate(f, [e.en("2019,"), mi + 4], [0, 2000000], clamp));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={RACHEL} nombre="Rachel" f={f} inicio={6} lado="der" tam={28} />
              <Ciudad cam={cam} ll={PUERTA} nombre="Puerta del Área 51" f={f} inicio={ci - 20} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          {f >= ci - 10 &&
            GENTE.map((g, i) => {
              const avance = k(f, ci - 10 + (i % 20), 40) * g.v;
              return <circle key={i} cx={px + g.dx * 1.1} cy={py + 40 + g.dy * 1.6 * (1 - avance * 0.85)} r={7} fill={g.c} stroke="#000" strokeWidth={1.5} />;
            })}
        </Svg>
        <Titular f={f} inicio={e.en("2019,") - 4} texto={cuenta.toLocaleString("es-ES")} y={1250} tam={110} />
        <Linea f={f} inicio={mi} texto="apuntados en internet" y={1400} tam={50} />
        <Caja f={f} inicio={ci - 6} texto="Solo llegaron unos 150" y={1530} fondo={VERDE_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = G(interpolate(f, [0, e.dur], [-115, -100], clamp), 36, 2.0, 900);
    const [rx, ry] = pt(cam, ROSWELL);
    const [ax, ay] = pt(cam, AREA51);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={ROSWELL} nombre="Roswell" f={f} inicio={0} lado="der" tam={30} />
              <Ciudad cam={cam} ll={AREA51} nombre="Área 51" f={f} inicio={4} lado="izq" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Sombra />
        <Svg>
          <Pulso x={rx} y={ry} f={f} color="#b2ff59" />
          <Pulso x={ax} y={ay} f={f} color="#b2ff59" />
          <Platillo x={760} y={420 + Math.sin(f * 0.12) * 12} s={0.8} f={f} giro={-10} />
          <Globo x={300} y={380} s={0.9 * k(f, e.en("globo") - 6, 12)} f={f} />
        </Svg>
        <Titular f={f} inicio={2} texto={"¿GLOBO O\nALGO MÁS?"} y={1300} tam={110} />
        <Caja f={f} inicio={e.en("Comenta.") - 6} texto="Comenta" y={1650} fondo={ROJO_CAJA} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
