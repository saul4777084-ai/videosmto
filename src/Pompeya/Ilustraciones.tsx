import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { LonLat } from "../comun/Globo";
import { aPantallaT, CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, Linea, Rotulo, Sello, Titular } from "../comun/PiezasNapoleon";
import type { Escenario, Ilustracion } from "./escenas";
import { Anio, camino, clamp, k, P, Vineta } from "../MarcoPolo/Piezas";
import { Bocadillo, Panel, Persona } from "../Titanic/Objetos";
import { aparece, CasaRomana, Columna, Estratos, Icono, LluviaPomez, Molde, Plinio, Texto, VolcanLado } from "./Objetos";

// Pompeya sobre el mapa realista (satélite Sentinel-2 oscuro, golfo de Nápoles a 10 m). Arriba los subtítulos;
// sobre el mapa, la erupción (columna, pómez, nube ardiente); abajo, en ventanas, la ciudad, la casa, los estratos...
const ROJO_CAJA = "#b71c1c";
const OCRE = "#9a5b12";
const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const L: Record<string, LonLat> = {
  vesubio: [14.426, 40.821],
  pompeya: [14.485, 40.749],
  herculano: [14.348, 40.806],
  napoles: [14.25, 40.85],
  miseno: [14.08, 40.78],
  estabia: [14.48, 40.7],
  roma: [12.5, 41.9],
};

// vistas
const ITALIA = P(13.2, 41.6, 6.5, 760);
const GOLFO = P(14.3, 40.79, 100, 760);
const VESUBIO = P(14.44, 40.79, 150, 760);
const ALTO = P(14.36, 40.77, 85, 1060); // el volcán abajo, para que la columna suba por la pantalla
const AMPLIA = P(14.25, 40.79, 80, 700);

const Mapa: React.FC<React.ComponentProps<typeof Tierra>> = (props) => (
  <Tierra estilo="satelite" fronteras={0} fuentes={["mundo", "europa", "napoles"]} {...props} />
);

const pt = (cam: CamaraT, ll: LonLat) => aPantallaT(cam, ll) ?? ([-999, -999] as [number, number]);

// el volcán sobre el mapa: triángulo con nombre
const MarcaVolcan: React.FC<{ cam: CamaraT; f: number; inicio: number; activo?: boolean }> = ({ cam, f, inicio, activo }) => {
  const [x, y] = pt(cam, L.vesubio);
  const s = aparece(f, inicio, 10);
  const r = Math.max(26, cam.zoom * 0.33); // el cono mide unos 5 km de ancho
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.7))" }}>
      <circle r={r} fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth={10} />
      <circle r={r} fill="none" stroke={activo ? "#ff7043" : "#fff"} strokeWidth={5} strokeDasharray="14 10" />
      {activo && <circle r={r * 0.35} fill="#ff8a1e" opacity={0.75 + Math.sin(f / 2) * 0.2} style={{ filter: "blur(6px)" }} />}
      <g transform={`translate(0 ${-r - 40})`}>
        <rect x={-104} y={-30} width={208} height={52} rx={16} fill="#0d1b2a" stroke="rgba(255,255,255,0.88)" strokeWidth={3} />
        <text x={0} y={8} textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight={900} fontSize={34} fill="#fff">
          VESUBIO
        </text>
      </g>
    </g>
  );
};

// ceniza que cae al sureste (el viento la llevó hacia Pompeya y Estabia)
const Ceniza: React.FC<{ cam: CamaraT; t: number }> = ({ cam, t }) => {
  if (t <= 0) return null;
  const [x0, y0] = pt(cam, L.vesubio);
  const [x1, y1] = pt(cam, [14.56, 40.66]);
  const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  const largo = Math.hypot(x1 - x0, y1 - y0) * 1.3 * t;
  return (
    <g transform={`translate(${x0} ${y0}) rotate(${ang})`} style={{ filter: "blur(10px)" }}>
      <ellipse cx={largo * 0.5} cy={0} rx={largo * 0.6} ry={largo * 0.32} fill="rgba(150,140,128,0.55)" />
      <ellipse cx={largo * 0.4} cy={0} rx={largo * 0.4} ry={largo * 0.18} fill="rgba(110,102,94,0.5)" />
    </g>
  );
};

// nube ardiente (flujo piroclástico) del cráter a un destino
const NubeArdiente: React.FC<{ cam: CamaraT; hasta: LonLat; t: number; f: number }> = ({ cam, hasta, t, f }) => {
  if (t <= 0) return null;
  const [x0, y0] = pt(cam, L.vesubio);
  const [x1, y1] = pt(cam, hasta);
  const xe = x0 + (x1 - x0) * t;
  const ye = y0 + (y1 - y0) * t;
  const n = 9;
  return (
    <g>
      <line x1={x0} y1={y0} x2={xe} y2={ye} stroke="rgba(255,110,30,0.45)" strokeWidth={90} strokeLinecap="round" style={{ filter: "blur(14px)" }} />
      <line x1={x0} y1={y0} x2={xe} y2={ye} stroke="rgba(255,170,60,0.75)" strokeWidth={34} strokeLinecap="round" style={{ filter: "blur(5px)" }} />
      {Array.from({ length: n }, (_, i) => {
        const u = (i + 1) / n;
        const r = 26 + u * 26 + Math.sin(f / 4 + i) * 5;
        return <circle key={i} cx={x0 + (xe - x0) * u} cy={y0 + (ye - y0) * u} r={r} fill={i % 2 ? "rgba(120,90,70,0.8)" : "rgba(160,110,70,0.75)"} />;
      })}
      <circle cx={xe} cy={ye} r={58 + Math.sin(f / 3) * 6} fill="rgba(255,120,30,0.55)" style={{ filter: "blur(8px)" }} />
    </g>
  );
};

// línea discontinua con distancia
const Distancia: React.FC<{ cam: CamaraT; a: LonLat; b: LonLat; texto: string; t: number }> = ({ cam, a, b, texto, t }) => {
  if (t <= 0) return null;
  const [x0, y0] = pt(cam, a);
  const [x1, y1] = pt(cam, b);
  const xe = x0 + (x1 - x0) * t;
  const ye = y0 + (y1 - y0) * t;
  return (
    <g>
      <line x1={x0} y1={y0} x2={xe} y2={ye} stroke="#000" strokeOpacity={0.5} strokeWidth={14} strokeLinecap="round" />
      <line x1={x0} y1={y0} x2={xe} y2={ye} stroke="#f2c230" strokeWidth={7} strokeDasharray="16 12" strokeLinecap="round" />
      {t >= 1 && (
        <g transform={`translate(${(x0 + x1) / 2 - 120} ${(y0 + y1) / 2 + 10})`}>
          <rect x={-90} y={-34} width={180} height={62} rx={18} fill="#f2c230" stroke="#000" strokeWidth={3} />
          <text x={0} y={12} textAnchor="middle" fontFamily="system-ui, sans-serif" fontWeight={900} fontSize={40} fill="#111">
            {texto}
          </text>
        </g>
      )}
    </g>
  );
};

// capa gris de ceniza sobre la pantalla
const Gris: React.FC<{ o: number }> = ({ o }) => (o <= 0 ? null : <AbsoluteFill style={{ background: "rgba(70,64,58,1)", opacity: o, mixBlendMode: "multiply" }} />);

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = camino(f, 0, e.dur, ITALIA, P(14.38, 40.79, 70, 760));
    const ci = e.en("ciudad");
    const ce = e.en("cenizas");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={L.pompeya} nombre="Pompeya" f={f} inicio={ci - 4} lado="der" tam={38} hundida={ce + 4} />
              {f >= ce - 6 && <Columna x={pt(cam, L.vesubio)[0]} y={pt(cam, L.vesubio)[1]} arriba={420} t={k(f, ce - 6, 30)} f={f} ancho={0.8} />}
            </>
          )}
        </Mapa>
        <Gris o={interpolate(f, [ce - 4, e.dur], [0, 0.45], clamp)} />
        <Vineta />
        <Linea f={f} inicio={2} texto="En un solo día..." y={230} tam={60} />
        <Titular f={f} inicio={ci} texto="POMPEYA" y={1250} tam={150} />
        <Caja f={f} inicio={ce} texto="Desapareció bajo las cenizas" y={1480} fondo={ROJO_CAJA} tam={48} giro={-2} />
        <Anio f={f} inicio={ci + 6} texto="AÑO 79" y={1620} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  golfo: ({ f }) => {
    const e = esc.golfo;
    const cam = camino(f, 0, 40, P(14.38, 40.79, 70, 760), GOLFO);
    const po = e.en("Pompeya");
    const na = e.en("Napoles");
    const ve = e.en("Vesubio");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Rotulo cam={cam} ll={[14.17, 40.7]} texto="Golfo de Nápoles" f={f} inicio={na - 2} tam={46} />
              <Distancia cam={cam} a={L.pompeya} b={L.vesubio} texto="10 km" t={k(f, e.en("kilometros") - 8, 14)} />
              <Ciudad cam={cam} ll={L.napoles} nombre="Nápoles" f={f} inicio={na} lado="izq" tam={32} nota="Neápolis" />
              <Ciudad cam={cam} ll={L.pompeya} nombre="Pompeya" f={f} inicio={po - 2} lado="der" tam={36} />
              <MarcaVolcan cam={cam} f={f} inicio={ve - 2} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Caja f={f} inicio={ve + 4} texto="A los pies del Vesubio" y={1600} fondo={OCRE} tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  ciudad: ({ f }) => {
    const e = esc.ciudad;
    const cam = camino(f, 0, e.dur, GOLFO, P(14.45, 40.76, 160, 560));
    const ha = e.en("habitantes");
    const n = Math.round(interpolate(f, [e.en("11.000") - 6, ha + 6], [0, 11000], clamp));
    const ICONOS = [
      ["termas", "Termas", e.en("termas")],
      ["panaderia", "Panaderías", e.en("panaderias")],
      ["teatro", "Teatros", e.en("teatros")],
      ["anfiteatro", "Anfiteatro", e.en("anfiteatro")],
    ] as const;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={L.pompeya} nombre="Pompeya" f={f} inicio={0} lado="der" tam={36} />}
        </Mapa>
        <Vineta />
        <Titular f={f} inicio={e.en("11.000") - 6} texto={miles(n)} y={760} tam={130} />
        <Linea f={f} inicio={ha} texto="habitantes" y={910} tam={54} />
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} viewBox="0 0 1080 1920">
          {ICONOS.map(([tipo, nombre, ini], i) => {
            const x = 290 + (i % 2) * 500;
            const y = 1240 + Math.floor(i / 2) * 300;
            const s = aparece(f, ini - 3, 10);
            return (
              <g key={tipo}>
                <Icono tipo={tipo} x={x} y={y} s={s * 1.05} f={f} />
                {s > 0.3 && <Texto x={x} y={y + 150} texto={nombre.toUpperCase()} tam={40} color="#f2c230" serif />}
              </g>
            );
          })}
          {Array.from({ length: Math.round(interpolate(f, [e.en("11.000") - 6, ha + 6], [0, 12], clamp)) }, (_, i) => (
            <Persona key={i} x={110 + i * 78} y={1040} color="#f3d2a4" s={1.1} />
          ))}
        </svg>
        <Creditos />
      </AbsoluteFill>
    );
  },

  vinedos: ({ f }) => {
    const e = esc.vinedos;
    const cam = camino(f, 0, 50, P(14.45, 40.76, 160, 560), VESUBIO);
    const vo = e.en("volcan");
    const vi = e.en("vinedos");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <MarcaVolcan cam={cam} f={f} inicio={0} />}
        </Mapa>
        <Vineta />
        <Panel f={f} inicio={4} y={1000} alto={600}>
          <rect width={960} height={600} fill="#8fc3e8" />
          <rect y={430} width={960} height={170} fill="#6d8f3a" />
          <VolcanLado x={480} y={470} ancho={900} alto={330} f={f} vinas={k(f, vi - 8, 16)} />
          <Bocadillo x={720} y={90} texto="¿UN VOLCÁN?" f={f} inicio={vo} ancho={330} tam={42} cola="izq" />
        </Panel>
        <Sello f={f} inicio={e.en("Nadie")} texto="Nadie lo sabía" x={540} y={880} tam={60} giro={-6} />
        <Caja f={f} inicio={vi} texto="Cubierto de viñedos" y={1680} fondo="#33691e" tam={50} giro={-2} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  erupcion: ({ f }) => {
    const e = esc.erupcion;
    const ex = e.en("explosion");
    const de = e.en("desperto");
    const temblor = f >= de - 4 && f < ex + 30 ? Math.sin(f * 2.3) * interpolate(f, [de - 4, ex, ex + 30], [3, 12, 0], clamp) : 0;
    const cam = { ...VESUBIO, lon: VESUBIO.lon + temblor * 0.00008 };
    const t = k(f, ex - 6, 50);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <MarcaVolcan cam={cam} f={f} inicio={0} activo={f >= ex - 4} />}
        </Mapa>
        {f >= ex - 2 && f < ex + 6 && <AbsoluteFill style={{ background: "#ffb060", opacity: interpolate(f, [ex - 2, ex + 6], [0.6, 0], clamp) }} />}
        <Vineta />
        <Panel f={f} inicio={0} y={1000} alto={600}>
          <rect width={960} height={600} fill={f >= ex ? "#c97a4a" : "#8fc3e8"} />
          <rect y={430} width={960} height={170} fill="#6d8f3a" />
          {f >= ex - 4 && (
            <g transform="translate(0 0)">
              <Columna x={480} y={140} arriba={-80} t={t} f={f} ancho={0.75} />
            </g>
          )}
          <VolcanLado x={480} y={470} ancho={900} alto={330} f={f} vinas={1} explota={k(f, ex - 6, 30)} />
        </Panel>
        <Anio f={f} inicio={e.en("79")} texto="AÑO 79" y={860} />
        <Sello f={f} inicio={ex + 4} texto="¡Erupción!" x={540} y={1690} tam={70} giro={-6} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  columna: ({ f }) => {
    const e = esc.columna;
    const cam = camino(f, 0, 30, VESUBIO, ALTO);
    const co = e.en("columna");
    const al = e.en("altura");
    const [vx, vy] = pt(cam, L.vesubio);
    const arriba = 470;
    const t = interpolate(f, [0, al + 10], [0.35, 1], clamp);
    const regla = k(f, e.en("30") - 6, 20);
    const km = (y: number) => vy - ((vy - arriba) * y) / 30;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ceniza cam={cam} t={k(f, 0, e.dur) * 0.5} />
              <Ciudad cam={cam} ll={L.pompeya} nombre="Pompeya" f={f} inicio={0} lado="der" tam={30} />
              <Columna x={vx} y={vy} arriba={arriba} t={t} f={f} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} viewBox="0 0 1080 1920">
          {regla > 0 && (
            <g opacity={regla}>
              <line x1={110} x2={110} y1={vy} y2={vy - (vy - arriba) * regla} stroke="#f2c230" strokeWidth={8} />
              {[0, 10, 20, 30].map((v) =>
                km(v) >= vy - (vy - arriba) * regla - 2 ? (
                  <g key={v}>
                    <line x1={92} x2={128} y1={km(v)} y2={km(v)} stroke="#f2c230" strokeWidth={6} />
                    <Texto x={140} y={km(v) + 14} texto={`${v} km`} tam={40} anchor="start" color="#f2c230" />
                  </g>
                ) : null,
              )}
              {/* el Everest (8,8 km) para comparar */}
              {regla >= 1 && (
                <g transform={`translate(${880} ${vy})`}>
                  <path d={`M -90 0 L 0 ${km(8.8) - vy} L 90 0 Z`} fill="#90a4ae" stroke="#fff" strokeWidth={4} />
                  <path d={`M -24 ${(km(8.8) - vy) * 0.72} L 0 ${km(8.8) - vy} L 24 ${(km(8.8) - vy) * 0.72} Z`} fill="#fff" />
                  <Texto x={0} y={km(8.8) - vy - 20} texto="Everest 8,8 km" tam={34} />
                </g>
              )}
            </g>
          )}
        </svg>
        <Caja f={f} inicio={al} texto="Más de 30 km de altura" y={1720} fondo={ROJO_CAJA} tam={50} giro={-2} />
        {f >= co && f < co + 40 && <Linea f={f} inicio={co} texto="Humo, ceniza y piedras" y={1630} tam={40} />}
        <Creditos />
      </AbsoluteFill>
    );
  },

  pomez: ({ f }) => {
    const e = esc.pomez;
    const cam = camino(f, 0, 40, ALTO, P(14.47, 40.76, 120, 600));
    const pi = e.en("piedra");
    const te = e.en("techos");
    const hu = e.en("hundieron");
    const pomez = interpolate(f, [pi - 10, hu + 10], [0.05, 0.75], clamp);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ceniza cam={cam} t={0.5 + 0.5 * k(f, 0, e.dur)} />
              <Ciudad cam={cam} ll={L.pompeya} nombre="Pompeya" f={f} inicio={0} lado="der" tam={34} />
              <MarcaVolcan cam={cam} f={f} inicio={0} activo />
            </>
          )}
        </Mapa>
        <Gris o={0.25 + 0.2 * k(f, 0, e.dur)} />
        <Vineta />
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} viewBox="0 0 1080 1920">
          <LluviaPomez f={f} inicio={pi - 12} n={60} alto={1000} />
        </svg>
        <Panel f={f} inicio={te - 20} y={1040} alto={600}>
          <rect width={960} height={600} fill="#6b625a" />
          <LluviaPomez f={f} inicio={te - 20} ancho={960} alto={600} n={50} />
          <CasaRomana x={480} y={540} f={f} pomez={pomez} hundido={k(f, hu - 4, 14)} escala={1.15} />
        </Panel>
        <Sello f={f} inicio={hu + 2} texto="Los techos cedieron" x={540} y={950} tam={54} giro={-5} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  nube: ({ f }) => {
    const e = esc.nube;
    const cam = camino(f, 0, 40, P(14.47, 40.76, 120, 600), P(14.42, 40.79, 110, 760));
    const nu = e.en("nube");
    const vel = e.en("100");
    const tH = k(f, nu - 4, 40);
    const tP = k(f, nu + 20, 60);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ceniza cam={cam} t={1} />
              <NubeArdiente cam={cam} hasta={L.herculano} t={tH} f={f} />
              <NubeArdiente cam={cam} hasta={L.pompeya} t={tP} f={f} />
              <Ciudad cam={cam} ll={L.herculano} nombre="Herculano" f={f} inicio={0} lado="izq" tam={32} hundida={nu + 36} />
              <Ciudad cam={cam} ll={L.pompeya} nombre="Pompeya" f={f} inicio={0} lado="der" tam={34} hundida={nu + 76} />
              <MarcaVolcan cam={cam} f={f} inicio={0} activo />
            </>
          )}
        </Mapa>
        <Gris o={0.4} />
        <AbsoluteFill style={{ background: "rgba(255,90,20,0.12)" }} />
        <Vineta />
        <Titular f={f} inicio={nu} texto={"NUBE\nARDIENTE"} y={1180} tam={110} color="#ff8a3d" />
        <Caja f={f} inicio={vel} texto="+100 km/h · Cientos de grados" y={1500} fondo={ROJO_CAJA} tam={46} giro={-2} />
        <Linea f={f} inicio={e.en("siguiente")} texto="Al día siguiente" y={1600} tam={40} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  sepultada: ({ f }) => {
    const e = esc.sepultada;
    const cam = P(14.42, 40.79, 110, 760);
    const m6 = e.en("6");
    const he = e.en("Herculano");
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Ciudad cam={cam} ll={L.herculano} nombre="Herculano" f={f} inicio={0} lado="izq" tam={32} hundida={0} />
              <Ciudad cam={cam} ll={L.pompeya} nombre="Pompeya" f={f} inicio={0} lado="der" tam={34} hundida={0} />
            </>
          )}
        </Mapa>
        <Gris o={0.55} />
        <Vineta />
        <Panel f={f} inicio={0} y={720} alto={900}>
          <rect width={960} height={900} fill="#2c3440" />
          <rect y={790} width={960} height={110} fill="#5a4636" />
          <Estratos x={250} y={790} f={f} inicio={m6 - 8} metros={6} nombre="Pompeya" escala={30} color="#9b8f7e" />
          <Estratos x={660} y={790} f={f} inicio={he - 4} metros={20} nombre="Herculano" escala={30} color="#7a6a5a" />
        </Panel>
        <Creditos />
      </AbsoluteFill>
    );
  },

  plinio: ({ f }) => {
    const e = esc.plinio;
    const cam = camino(f, 0, 40, P(14.42, 40.79, 110, 760), AMPLIA);
    const pl = e.en("Plinio");
    const go = e.en("golfo");
    const es = e.en("escrito");
    const [mx, my] = pt(cam, L.miseno);
    const [vx, vy] = pt(cam, L.vesubio);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <Columna x={vx} y={vy} arriba={380} t={1} f={f} ancho={0.6} />
              {f >= go - 6 && (
                <line x1={mx} y1={my} x2={mx + (vx - mx) * k(f, go - 6, 16)} y2={my + (vy - my) * k(f, go - 6, 16)} stroke="#fff" strokeWidth={6} strokeDasharray="12 12" />
              )}
              <Ciudad cam={cam} ll={L.miseno} nombre="Miseno" f={f} inicio={pl - 4} lado="izq" tam={32} />
              <Ciudad cam={cam} ll={L.pompeya} nombre="Pompeya" f={f} inicio={0} lado="der" tam={30} />
            </>
          )}
        </Mapa>
        <Vineta />
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} viewBox="0 0 1080 1920">
          {f >= pl - 4 && <Plinio x={250} y={1420} f={f} escribe={es - 10} escala={1.25 * aparece(f, pl - 4, 12)} />}
        </svg>
        <Titular f={f} inicio={pl} texto={"PLINIO\nEL JOVEN"} y={1170} tam={88} />
        {f >= es - 4 && (
          <div
            style={{
              position: "absolute",
              left: 520,
              top: 1420,
              width: 470,
              padding: "20px 26px",
              background: "#f3e6c4",
              border: "4px solid #7a5a2a",
              borderRadius: 10,
              transform: `rotate(3deg) scale(${aparece(f, es - 4, 11)})`,
              boxShadow: "0 14px 28px rgba(0,0,0,0.55)",
              fontFamily: "Georgia, serif",
              color: "#3b2210",
            }}
          >
            <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: 2 }}>CARTA A TÁCITO</div>
            <div style={{ fontSize: 36, fontStyle: "italic", fontWeight: 700, marginTop: 8 }}>«Una nube con forma de pino...»</div>
          </div>
        )}
        <Creditos />
      </AbsoluteFill>
    );
  },

  olvido: ({ f }) => {
    const e = esc.olvido;
    const cam = camino(f, 0, e.dur, AMPLIA, P(14.47, 40.76, 140, 640));
    const ol = e.en("olvidada");
    const an = e.en("1.600");
    const anio = Math.round(interpolate(f, [ol - 4, an + 20], [79, 1748], clamp));
    const verde = k(f, ol - 6, 40);
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => {
            const [x, y] = pt(cam, L.pompeya);
            return (
              <>
                <circle cx={x} cy={y} r={120} fill="rgba(90,140,50,0.55)" opacity={verde} style={{ filter: "blur(10px)" }} />
                <Ciudad cam={cam} ll={L.pompeya} nombre="Pompeya" f={f} inicio={0} lado="der" tam={34} />
              </>
            );
          }}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={ol} texto="Bajo campos y viñas..." y={1080} tam={46} />
        <Titular f={f} inicio={ol - 4} texto={String(anio)} y={1160} tam={150} />
        <Caja f={f} inicio={an} texto="Más de 1.600 años olvidada" y={1420} fondo={OCRE} tam={50} giro={-2} />
        <Linea f={f} inicio={an + 20} texto="Excavaciones desde 1748" y={1520} tam={40} color="#cfe8ff" />
        <Creditos />
      </AbsoluteFill>
    );
  },

  yeso: ({ f }) => {
    const e = esc.yeso;
    const cam = P(14.47, 40.76, 140, 640);
    const hu = e.en("huecos");
    const ye = e.en("yeso");
    const relleno = k(f, ye - 10, 30);
    const vierte = f >= ye - 14 && relleno < 1;
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => <Ciudad cam={cam} ll={L.pompeya} nombre="Pompeya" f={f} inicio={0} lado="der" tam={34} />}
        </Mapa>
        <Gris o={0.3} />
        <Vineta />
        <Panel f={f} inicio={hu - 8} y={820} alto={700}>
          <rect width={960} height={700} fill="#4a4038" />
          {Array.from({ length: 50 }, (_, i) => (
            <circle key={i} cx={(i * 197) % 960} cy={(i * 131) % 700} r={3 + (i % 4)} fill="#5d5247" />
          ))}
          {/* tubo que vierte el yeso */}
          {vierte && (
            <>
              <rect x={590} y={0} width={30} height={250} fill="#8d8d8d" />
              <rect x={598} y={250} width={14} height={110} fill="#ece6da" />
            </>
          )}
          <Molde x={480} y={430} relleno={relleno} escala={2.6} giro={-4} />
          <Texto x={480} y={130} texto={relleno >= 1 ? "MOLDE DE YESO" : "HUECO EN LA CENIZA"} tam={48} color="#f2c230" serif />
        </Panel>
        <Anio f={f} inicio={ye + 20} texto="DESDE 1863" y={1630} />
        <Creditos />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam = camino(f, 0, e.dur, P(14.47, 40.76, 140, 640), P(14.36, 40.79, 60, 700));
    return (
      <AbsoluteFill>
        <Mapa camara={cam} f={f}>
          {() => (
            <>
              <MarcaVolcan cam={cam} f={f} inicio={0} />
              <Ciudad cam={cam} ll={L.pompeya} nombre="Pompeya" f={f} inicio={0} lado="der" tam={32} />
            </>
          )}
        </Mapa>
        <Vineta />
        <Linea f={f} inicio={2} texto="¿Qué volcán" y={1200} tam={68} />
        <Titular f={f} inicio={8} texto={"QUIERES VER\nEN EL MAPA?"} y={1290} tam={96} />
        <Caja f={f} inicio={e.en("Comenta")} texto="Comenta" y={1620} fondo={ROJO_CAJA} tam={66} />
        <Creditos />
      </AbsoluteFill>
    );
  },
});
