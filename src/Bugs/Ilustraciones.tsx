// «Errores que se volvieron leyenda» (videojuegos) — sala arcade con neón y una pantalla CRT en el centro donde pasa todo
// en pixel art propio (marcianos, luchadores, coches, un cerdo de bloques…): nada copiado de los juegos, solo se nombran.
// Zonas: subtítulos arriba (y≈190–430), rótulos debajo (y≈450–640), pantalla 660–1420, avatar abajo a la IZQUIERDA.
import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, random } from "remotion";
import { Cine, Opcion } from "../Desierto/Ilustraciones";
import { Dibujo } from "../comun/tipos";
import { AMARILLO, clamp, H, muelle, ROJO, Rotulo, SANS, Sello, tramo, VERDE, W } from "../Frio/Piezas";
import type { Escenario, Ilustracion } from "./escenas";

type Fabrica = (e: Escenario) => Dibujo;
const NEON = "#ff3df0";
const CIAN = "#3df8ff";
const PIX = "'Courier New', monospace";
const PW = 900; // tamaño interno de la pantalla
const PH = 760;

// ---------- fondo: sala arcade con suelo de rejilla de neón ----------
const Sala: React.FC<{ f: number }> = ({ f }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(#12002a 0%, #2a0848 55%, #0a0018 56%, #05000c 100%)" }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 14 }, (_, i) => (
        <line key={`r${i}`} x1={540} y1={1070} x2={540 + (i - 6.5) * 420} y2={H} stroke={NEON} strokeWidth={3} opacity={0.35} />
      ))}
      {Array.from({ length: 9 }, (_, i) => {
        const t = ((i + (f % 30) / 30) / 9) ** 2;
        return <line key={`h${i}`} x1={0} y1={1075 + t * 850} x2={W} y2={1075 + t * 850} stroke={NEON} strokeWidth={3} opacity={0.35} />;
      })}
      {[...Array(40)].map((_, i) => (
        <circle key={i} cx={random(`e${i}`) * W} cy={random(`y${i}`) * 1000} r={2 + random(`r${i}`) * 2} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 20 + i))} />
      ))}
    </svg>
  </>
);

// ---------- pantalla CRT: los hijos se dibujan en un SVG de PW×PH ----------
const Pantalla: React.FC<{ f: number; zoom?: number; temblor?: number; gris?: number; children: React.ReactNode }> = ({ f, zoom = 1, temblor = 0, gris = 0, children }) => {
  const dx = temblor ? (random(`tx${f}`) - 0.5) * 24 * temblor : 0;
  const dy = temblor ? (random(`ty${f}`) - 0.5) * 24 * temblor : 0;
  return (
    <div style={{ position: "absolute", left: 60, top: 660, width: 960, height: 760, transform: `translate(${dx}px, ${dy}px) scale(${zoom})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 46, background: "#1d1b26", boxShadow: `0 0 60px ${NEON}66, inset 0 0 0 6px #34303f` }} />
      <div style={{ position: "absolute", left: 30, top: 30, width: PW, height: PH - 60, borderRadius: 30, overflow: "hidden", background: "#02060a", filter: gris ? `grayscale(${gris})` : undefined }}>
        <svg width={PW} height={PH - 60} viewBox={`0 0 ${PW} ${PH}`} preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
          {children}
        </svg>
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(rgba(0,0,0,0.28) 0 3px, rgba(0,0,0,0) 3px 6px)" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.55) 100%)" }} />
      </div>
    </div>
  );
};

// texto pixelado dentro de la pantalla
const T: React.FC<{ x: number; y: number; tam?: number; color?: string; children: React.ReactNode; anchor?: "start" | "middle" | "end" }> = ({ x, y, tam = 40, color = "#fff", children, anchor = "middle" }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={PIX} fontWeight={900} fontSize={tam} fill={color} style={{ filter: `drop-shadow(0 0 6px ${color})` }}>
    {children}
  </text>
);

// sprite de píxeles: cada letra del mapa es un color; "." vacío
const Sprite: React.FC<{ mapa: string[]; x: number; y: number; px: number; colores: Record<string, string>; voltear?: boolean }> = ({ mapa, x, y, px, colores, voltear }) => {
  const ancho = mapa[0].length;
  return (
    <g transform={`translate(${x} ${y})`}>
      {mapa.flatMap((fila, j) =>
        [...fila].map((c, i) => (c === "." ? null : <rect key={`${i}-${j}`} x={(voltear ? ancho - 1 - i : i) * px} y={j * px} width={px + 0.5} height={px + 0.5} fill={colores[c] ?? c} />)),
      )}
    </g>
  );
};

// ---------- sprites propios ----------
const MARCIANO = ["...XXXXX...", ".XXXXXXXXX.", "XX..XXX..XX", "XXXXXXXXXXX", ".X.X.X.X.X.", "X.........X"];
const MARCIANO2 = ["...XXXXX...", ".XXXXXXXXX.", "XX..XXX..XX", "XXXXXXXXXXX", ".X.X.X.X.X.", ".X.......X."];
const NAVE = ["....X....", "...XXX...", ".XXXXXXX.", "XXXXXXXXX"];
const LUCHADOR = ["..HHH...", "..PPP...", "..PPP...", ".GGGGG..", "GGGGGGG.", "G.GGG.G.", "P.GGG.P.", "..BBB...", "..B.B...", ".BB.BB.."];
const LUCHADOR_PUNO = ["..HHH.....", "..PPP.....", "..PPP.....", ".GGGGGGGPP", "GGGGG.....", "G.GGG.....", "P.GGG.....", "..BBB.....", "..B.B.....", ".BB.BB...."];
const COCHE = [".XXXX.", "XWWWWX", "XXXXXX", "XXXXXX", "XXXXXX", "XWWWWX", ".XXXX."];
const POLI = [".RKKB.", "KWWWWK", "KKKKKK", "KWWWWK", "KKKKKK", "KWWWWK", ".KKKK."];
const CERDO = ["...........PP", "PPPPPPPPPPPPP", "PPPPPPPPPPOPN", "PPPPPPPPPPPNN", "PPPPPPPPPPPPP", "PPPPPPPPPPPP.", "PP..PP..PP.PP", "PP..PP..PP.PP"];
const PERSONA = [".S.", "SSS", ".S.", "S.S"];
const SETA = ["..YYYYYY..", ".YOOOOOOY.", "YOORRRROOY", "YOOOOOOOOY", ".YYYYYYYY.", "....OO....", "....OO....", "...OOOO...", "..OOOOOO.."];

// ---------- 1 · gancho ----------
const ICONOS: { mapa: string[]; col: Record<string, string> }[] = [
  { mapa: MARCIANO, col: { X: "#7dff5a" } },
  { mapa: LUCHADOR, col: { H: "#222", P: "#f2c39b", G: "#fff", B: "#3355cc" } },
  { mapa: COCHE, col: { X: "#ffd23f", W: "#9be8ff" } },
  { mapa: CERDO, col: { P: "#ff9ec4", O: "#222", N: "#e0709c" } },
  { mapa: PERSONA, col: { S: "#ff4040" } },
];
const gancho: Fabrica = ({ en }) => ({ f }) => {
  const tle = en("leyenda.");
  const tnu = en("nunca");
  const glitch = f < 10 || (f >= tnu && f < tnu + 8);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <Pantalla f={f} zoom={interpolate(f, [0, 12], [1.15, 1], clamp)} temblor={glitch ? 0.6 : 0}>
        {ICONOS.map((ic, i) => {
          const ini = 8 + i * 8;
          if (f < ini) return null;
          const s = muelle(f, ini, 9);
          const x = [170, 450, 730, 290, 610][i];
          const y = [210, 210, 210, 470, 470][i];
          const px = i === 4 ? 26 : i === 3 ? 13 : 16;
          const ancho = ic.mapa[0].length * px;
          const alto = ic.mapa.length * px;
          return (
            <g key={i} transform={`translate(${x} ${y + Math.sin(f / 10 + i) * 8}) scale(${s})`} opacity={f >= tnu ? 0.25 : 1}>
              <Sprite mapa={ic.mapa} x={-ancho / 2} y={-alto / 2} px={px} colores={ic.col} />
            </g>
          );
        })}
        {f >= tnu && <T x={450} y={420} tam={260} color={AMARILLO}>?</T>}
        {f >= tle && f < tnu && Math.floor(f / 8) % 2 === 0 && <T x={450} y={690} tam={44} color={CIAN}>INSERT COIN</T>}
      </Pantalla>
      <Rotulo f={f} inicio={0} texto="ERRORES" y={250} tam={130} color="#fff" fondo={ROJO} giro={-3} />
      <Rotulo f={f} inicio={6} texto="QUE SE VOLVIERON" y={420} tam={70} color="#fff" />
      <Rotulo f={f} inicio={tle - 4} texto="LEYENDA" y={520} tam={110} color={AMARILLO} />
      <Sello f={f} inicio={tnu} x={660} y={1530} texto="EL ÚLTIMO, NUNCA EXISTIÓ" color={ROJO} tam={40} giro={-4} />
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

// marcianos en formación: vivos[] decide cuáles quedan, paso = frames entre saltos
const Formacion: React.FC<{ f: number; vivos: number; paso: number; aparece?: number }> = ({ f, vivos, paso, aparece = 0 }) => {
  const salto = Math.floor(f / paso);
  const dx = ((salto % 16) < 8 ? salto % 8 : 8 - (salto % 8)) * 18 - 70;
  const bailar = salto % 2 === 0;
  const orden = Array.from({ length: 30 }, (_, k) => k).sort((a, b) => random(`o${a}`) - random(`o${b}`));
  const muertos = new Set(orden.slice(0, 30 - vivos));
  return (
    <>
      {Array.from({ length: 30 }, (_, k) => {
        const fila = Math.floor(k / 6);
        if (muertos.has(k) || f < aparece + fila * 3) return null;
        return <Sprite key={k} mapa={bailar ? MARCIANO : MARCIANO2} x={140 + (k % 6) * 105 + dx} y={110 + fila * 70} px={7} colores={{ X: ["#ff5af0", "#5af0ff", "#7dff5a", "#ffd23f", "#ff8a3d"][fila] }} />;
      })}
    </>
  );
};

// ---------- 2 · Space Invaders, 1978: iba lento ----------
const invaders: Fabrica = ({ en, dur }) => ({ f }) => {
  const tsp = en("Space");
  const tan = en("1978:");
  const tle = en("lenta");
  const tma = en("marcianos");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <Pantalla f={f} zoom={interpolate(f, [0, dur], [1, 1.04])}>
        <Formacion f={f} vivos={30} paso={22} aparece={2} />
        <Sprite mapa={NAVE} x={410} y={640} px={9} colores={{ X: "#7dff5a" }} />
        <T x={40} y={60} tam={30} color="#fff" anchor="start">SCORE 0000</T>
        {f >= tle && (
          <>
            <rect x={560} y={30} width={300} height={40} fill="none" stroke={ROJO} strokeWidth={4} />
            <rect x={564} y={34} width={292 * tramo(f, tle, tle + 12)} height={32} fill={ROJO} />
            <T x={545} y={62} tam={28} color={ROJO} anchor="end">CPU</T>
          </>
        )}
        {f >= tma && Math.floor(f / 10) % 2 === 0 && <T x={450} y={560} tam={48} color={AMARILLO}>L E N T O . . .</T>}
      </Pantalla>
      <Rotulo f={f} inicio={tsp} texto="SPACE INVADERS" y={470} tam={74} color="#fff" fondo="#1a3cff" giro={-2} />
      <Rotulo f={f} inicio={tan} texto="1978" y={600} tam={56} color={AMARILLO} />
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

// ---------- 3 · cuantos menos, más rápido ----------
const rapido: Fabrica = ({ en, dur }) => ({ f }) => {
  const tra = en("rápido.");
  const tde = en("dejó");
  const tre = en("reto.");
  const vivos = Math.round(interpolate(f, [0, tra + 10], [30, 1], clamp));
  const paso = Math.max(2, Math.round(2 + (vivos / 30) * 20));
  const disparo = (f % 9) / 9;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <Pantalla f={f} zoom={interpolate(f, [0, dur], [1.02, 1.08])}>
        <Formacion f={f} vivos={vivos} paso={paso} />
        <Sprite mapa={NAVE} x={410 + Math.sin(f / 6) * 120} y={640} px={9} colores={{ X: "#7dff5a" }} />
        {vivos > 1 && <rect x={448 + Math.sin(f / 6) * 120} y={630 - disparo * 500} width={6} height={30} fill="#fff" />}
        <T x={40} y={60} tam={30} color="#fff" anchor="start">{`SCORE ${String((30 - vivos) * 30).padStart(4, "0")}`}</T>
        <T x={860} y={60} tam={30} color={CIAN} anchor="end">{`VELOCIDAD x${Math.round(22 / paso)}`}</T>
      </Pantalla>
      <Rotulo f={f} inicio={tra - 6} texto="CUANTOS MENOS, MÁS RÁPIDO" y={480} tam={56} color="#fff" fondo={ROJO} giro={-2} />
      <Sello f={f} inicio={tde} x={700} y={1520} texto="LO DEJÓ ASÍ" color={VERDE} tam={56} giro={-6} />
      <Rotulo f={f} inicio={tre} texto="PARTE DEL RETO" y={600} tam={52} color={AMARILLO} />
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

// dos luchadores: el de la izquierda pega sin parar desde «desde»
const Pelea: React.FC<{ f: number; desde: number; vida: number; golpes: number }> = ({ f, desde, vida, golpes }) => {
  const pega = f >= desde && Math.floor((f - desde) / 5) % 2 === 0;
  const retrocede = f >= desde ? Math.min(60, (f - desde) * 0.6) : 0;
  return (
    <>
      <rect x={0} y={640} width={PW} height={120} fill="#3a2a1e" />
      <rect x={0} y={636} width={PW} height={8} fill="#7a5a3e" />
      {/* barras de vida */}
      <rect x={40} y={40} width={350} height={30} fill="#400" />
      <rect x={40} y={40} width={350} height={30} fill={AMARILLO} />
      <rect x={510} y={40} width={350} height={30} fill="#400" />
      <rect x={510 + 350 * (1 - vida)} y={40} width={350 * vida} height={30} fill={AMARILLO} />
      <Sprite mapa={pega ? LUCHADOR_PUNO : LUCHADOR} x={250} y={360} px={28} colores={{ H: "#222", P: "#f2c39b", G: "#fff", B: "#3355cc" }} />
      <g transform={`translate(${retrocede} 0) rotate(${pega ? 6 : 0} 560 640)`}>
        <Sprite mapa={LUCHADOR} x={480} y={360} px={28} colores={{ H: "#c83a1a", P: "#e8b48a", G: "#d02a2a", B: "#222" }} voltear />
      </g>
      {pega && (
        <g transform={`translate(${500 + retrocede} 470)`}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1={0} y1={0} x2={Math.cos(a) * 60} y2={Math.sin(a) * 60} stroke={AMARILLO} strokeWidth={8} />;
          })}
        </g>
      )}
      {golpes > 1 && <T x={700} y={190} tam={64} color={AMARILLO}>{`${golpes} HITS`}</T>}
    </>
  );
};

// ---------- 4 · Street Fighter II: golpes encadenados ----------
const golpes: Fabrica = ({ en, dur }) => ({ f }) => {
  const tst = en("Street");
  const tfa = en("fallo");
  const ten = en("encadenar");
  const tdf = en("defenderse.");
  const n = f >= ten ? Math.floor((f - ten) / 10) + 1 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <Pantalla f={f} zoom={interpolate(f, [0, dur], [1, 1.06])} temblor={f >= ten && Math.floor((f - ten) / 5) % 2 === 0 ? 0.15 : 0}>
        <Pelea f={f} desde={ten} vida={1 - Math.min(0.75, n * 0.07)} golpes={n} />
        {f >= tdf && <T x={450} y={290} tam={46} color={ROJO}>¡NO PUEDE DEFENDERSE!</T>}
      </Pantalla>
      <Rotulo f={f} inicio={tst} texto="STREET FIGHTER II" y={470} tam={74} color="#fff" fondo="#e0301e" giro={-2} />
      <Rotulo f={f} inicio={tfa} texto="UN FALLO" y={600} tam={52} color={AMARILLO} />
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

// ---------- 5 · nacieron los combos ----------
const combos: Fabrica = ({ en, dur }) => ({ f }) => {
  const tdi = en("difícil");
  const tna = en("nadie");
  const tco = en("combos.");
  const n = Math.floor(f / 8) + 6;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <Pantalla f={f} zoom={interpolate(f, [0, dur], [1.06, 1.12])} temblor={f >= tco && f < tco + 10 ? 0.5 : 0}>
        <Pelea f={f} desde={0} vida={Math.max(0.05, 0.45 - f * 0.004)} golpes={f >= tco ? 0 : n} />
        {f >= tco && (
          <g transform={`translate(450 230) scale(${muelle(f, tco, 8)}) rotate(-6)`}>
            <T x={0} y={0} tam={130} color={AMARILLO}>COMBO!</T>
            <T x={0} y={90} tam={64} color={CIAN}>{`x${n}`}</T>
          </g>
        )}
      </Pantalla>
      <Rotulo f={f} inicio={tdi} texto="«DEMASIADO DIFÍCIL»" y={470} tam={64} color="#fff" />
      {f >= tna && f < tco && <Rotulo f={f} inicio={tna} texto="NADIE LO USARÁ…" y={590} tam={50} color={AMARILLO} />}
      <Sello f={f} inicio={tco} x={680} y={1530} texto="NACIERON LOS COMBOS" color={AMARILLO} tam={46} giro={-5} />
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

// ciudad vista desde arriba que se desplaza: el coche amarillo huye y la policía embiste
const Ciudad: React.FC<{ f: number; polis: number; embiste: number; estrellas: number }> = ({ f, polis, embiste, estrellas }) => {
  const des = (f * 9) % 260;
  const luz = Math.floor(f / 4) % 2 === 0;
  const cx = 420 + Math.sin(f / 14) * 30;
  return (
    <>
      <rect width={PW} height={PH} fill="#3d5a2a" />
      {Array.from({ length: 5 }, (_, j) =>
        [0, 1].map((i) => <rect key={`${i}${j}`} x={i ? 580 : 40} y={-260 + j * 260 + des} width={280} height={200} rx={10} fill={["#8a7a6a", "#6a7a8a", "#9a6a5a"][(i + j) % 3]} />),
      )}
      <rect x={340} y={0} width={220} height={PH} fill="#333" />
      {Array.from({ length: 8 }, (_, j) => (
        <rect key={j} x={445} y={-100 + j * 110 + (des % 110)} width={10} height={60} fill="#eee" />
      ))}
      <Sprite mapa={COCHE} x={cx} y={460} px={14} colores={{ X: "#ffd23f", W: "#9be8ff" }} />
      {Array.from({ length: polis }, (_, k) => {
        const lado = k % 2 ? 1 : -1;
        const golpe = k < 2 ? embiste : 0;
        const x = cx + lado * (110 - golpe * 50) + (k > 1 ? lado * 40 : 0);
        const y = 560 + Math.floor(k / 2) * 130 - golpe * 60;
        return <Sprite key={k} mapa={POLI} x={x} y={y} px={14} colores={{ K: "#f4f4f4", W: "#9be8ff", R: luz ? "#ff2a2a" : "#550000", B: luz ? "#000055" : "#2a6aff" }} />;
      })}
      {embiste > 0.8 && Math.floor(f / 3) % 2 === 0 && (
        <>
          <T x={cx - 40} y={480} tam={60} color={AMARILLO}>✶</T>
          <T x={cx + 130} y={480} tam={60} color={AMARILLO}>✶</T>
        </>
      )}
      <T x={860} y={60} tam={46} color={AMARILLO} anchor="end">{"★".repeat(estrellas) + "☆".repeat(5 - estrellas)}</T>
    </>
  );
};

// ---------- 6 · el primer GTA: la policía embiste ----------
const gta: Fabrica = ({ en }) => ({ f }) => {
  const tgt = en("GTA,");
  const tpo = en("policía");
  const tem = en("embistiera");
  const tlo = en("loca.");
  const emb = f >= tem ? Math.abs(Math.sin(((f - tem) / 10) * Math.PI)) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <Pantalla f={f} temblor={emb > 0.8 ? 0.4 : 0}>
        <Ciudad f={f} polis={f >= tpo ? 2 : 0} embiste={emb} estrellas={f >= tlo ? 3 : f >= tpo ? 1 : 0} />
      </Pantalla>
      <Rotulo f={f} inicio={tgt} texto="EL PRIMER GTA · 1997" y={470} tam={66} color="#fff" fondo="#1a1a1a" giro={-2} />
      <Rotulo f={f} inicio={tem} texto="LA POLICÍA TE EMBESTÍA" y={600} tam={50} color={AMARILLO} />
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

// ---------- 7 · era divertido: persecuciones ----------
const persecucion: Fabrica = ({ en }) => ({ f }) => {
  const tdi = en("divertido");
  const tde = en("dejaron,");
  const tpe = en("persecuciones");
  const tsa = en("saga.");
  const emb = Math.abs(Math.sin((f / 12) * Math.PI));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <Pantalla f={f} zoom={1.03}>
        <Ciudad f={f + 140} polis={f >= tpe ? 6 : 4} embiste={emb} estrellas={f >= tpe ? 5 : 4} />
      </Pantalla>
      <Rotulo f={f} inicio={tdi} texto="¡ERA DIVERTIDO!" y={470} tam={74} color={AMARILLO} />
      <Sello f={f} inicio={tde} x={700} y={1520} texto="LO DEJARON" color={VERDE} tam={56} giro={-6} />
      <Rotulo f={f} inicio={tpe} texto="PERSECUCIONES" y={600} tam={56} color="#fff" fondo={ROJO} />
      {f >= tsa && <Rotulo f={f} inicio={tsa} texto="LA BASE DE LA SAGA" y={1640} x={680} tam={44} color="#062010" fondo={VERDE} giro={2} />}
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

// cerdo de bloques que puede estirarse (ancho, alto) y cambiar de color
const Cerdo: React.FC<{ ex: number; ey: number; color: string; cx?: number; suelo?: number; px?: number }> = ({ ex, ey, color, cx = 450, suelo = 600, px = 34 }) => {
  const w = 13 * px;
  const h = 8 * px;
  return (
    <g transform={`translate(${cx} ${suelo}) scale(${ex} ${ey})`}>
      <Sprite mapa={CERDO} x={-w / 2} y={-h} px={px} colores={{ P: color, O: "#111", N: interpolateColors(0.5, [0, 1], [color, "#000"]) }} />
    </g>
  );
};
const Cotas: React.FC<{ f: number; cambio: number; ex: number; ey: number }> = ({ f, cambio, ex, ey }) => {
  const g = tramo(f, cambio, cambio + 10);
  const w = 13 * 34 * ex;
  const h = 8 * 34 * ey;
  const etiqueta = (a: string, b: string) => (g < 0.5 ? a : b);
  return (
    <g opacity={0.95}>
      <line x1={450 - w / 2} y1={650} x2={450 + w / 2} y2={650} stroke={CIAN} strokeWidth={5} />
      <T x={450} y={700} tam={36} color={g > 0 && g < 1 ? AMARILLO : CIAN}>{etiqueta("LARGO", "ALTO")}</T>
      <line x1={450 + w / 2 + 40} y1={600 - h} x2={450 + w / 2 + 40} y2={600} stroke={CIAN} strokeWidth={5} />
      <T x={450 + w / 2 + 60} y={600 - h / 2} tam={36} color={g > 0 && g < 1 ? AMARILLO : CIAN} anchor="start">{etiqueta("ALTO", "LARGO")}</T>
    </g>
  );
};
const Rejilla: React.FC = () => (
  <>
    <rect width={PW} height={PH} fill="#1b2230" />
    {Array.from({ length: 19 }, (_, i) => <line key={`v${i}`} x1={i * 50} y1={0} x2={i * 50} y2={PH} stroke="#2a3446" strokeWidth={2} />)}
    {Array.from({ length: 16 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 50} x2={PW} y2={i * 50} stroke="#2a3446" strokeWidth={2} />)}
  </>
);

// ---------- 8 · Minecraft: el cerdo ----------
const cerdo: Fabrica = ({ en, dur }) => ({ f }) => {
  const tmi = en("Minecraft:");
  const tce = en("cerdo,");
  const tca = en("cambió");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <Pantalla f={f} zoom={interpolate(f, [0, dur], [1, 1.05])}>
        <Rejilla />
        <T x={40} y={60} tam={30} color="#9fb3d1" anchor="start">modelo_cerdo.txt</T>
        {f >= tce && (
          <g transform={`translate(450 600) scale(${muelle(f, tce, 10)}) translate(-450 -600)`}>
            <Cerdo ex={1} ey={1} color="#ff9ec4" />
          </g>
        )}
        {f >= tce + 6 && <Cotas f={f} cambio={tca} ex={1} ey={1} />}
        {f >= tca && f < tca + 20 && <T x={450} y={180} tam={56} color={ROJO}>¡CAMBIADOS!</T>}
      </Pantalla>
      <Rotulo f={f} inicio={tmi} texto="MINECRAFT" y={470} tam={80} color="#fff" fondo="#3c8a2e" giro={-2} />
      <Rotulo f={f} inicio={tce} texto="QUERÍA HACER UN CERDO" y={600} tam={50} color={AMARILLO} />
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

// ---------- 9 · el cerdo estirado se vuelve verde ----------
const creeper: Fabrica = ({ en }) => ({ f }) => {
  const tal = en("alto");
  const tra = en("raro.");
  const tve = en("verde,");
  const tcr = en("Creeper.");
  const k = tramo(f, 0, tal + 6);
  const ex = interpolate(k, [0, 1], [1, 0.42]);
  const ey = interpolate(k, [0, 1], [1, 2.1]);
  const color = interpolateColors(tramo(f, tve, tve + 10), [0, 1], ["#ff9ec4", "#4fc43a"]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <Pantalla f={f} zoom={f >= tcr ? 1 + 0.06 * muelle(f, tcr, 10) : 1}>
        <Rejilla />
        <Cerdo ex={ex} ey={ey} color={color} />
        {f >= tra && f < tve && <T x={720} y={260} tam={150} color={AMARILLO}>?</T>}
        {f >= tve && (
          <g transform={`translate(720 220) scale(${muelle(f, tve, 9)})`}>
            <rect x={-60} y={-60} width={120} height={120} rx={14} fill="#4fc43a" stroke="#fff" strokeWidth={6} />
            <T x={0} y={18} tam={44} color="#fff">🖌</T>
          </g>
        )}
      </Pantalla>
      <Rotulo f={f} inicio={tal - 4} texto="ALTO Y RARO" y={470} tam={74} color="#fff" />
      <Rotulo f={f} inicio={tcr} texto="ASÍ NACIÓ EL CREEPER" y={600} tam={58} color="#062010" fondo="#4fc43a" giro={-2} />
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

// pueblo con gente: el contagio sale de un punto y se extiende en círculo
const Pueblo: React.FC<{ f: number; contagio: number; desde: number }> = ({ f, contagio, desde }) => (
  <>
    <rect width={PW} height={PH} fill="#4a6a3a" />
    {[[60, 80], [330, 60], [610, 90], [80, 560], [640, 560]].map(([x, y], i) => (
      <g key={i}>
        <rect x={x} y={y + 50} width={180} height={110} fill="#b8946a" />
        <polygon points={`${x - 15},${y + 55} ${x + 90},${y - 10} ${x + 195},${y + 55}`} fill="#8a3a2a" />
        <rect x={x + 70} y={y + 100} width={40} height={60} fill="#4a2e1a" />
      </g>
    ))}
    <rect x={0} y={330} width={PW} height={120} fill="#a8946a" />
    {Array.from({ length: 46 }, (_, i) => {
      const bx = 40 + random(`px${i}`) * 820;
      const by = 260 + random(`py${i}`) * 300;
      const x = bx + Math.sin(f / 18 + i) * 25;
      const y = by + Math.cos(f / 22 + i * 2) * 15;
      const d = Math.hypot(bx - 450, by - 400);
      const enfermo = f >= desde && d < contagio;
      const muerto = enfermo && d < contagio - 180;
      return muerto ? (
        <T key={i} x={bx} y={by} tam={34} color="#ddd">☠</T>
      ) : (
        <Sprite key={i} mapa={PERSONA} x={x} y={y} px={9} colores={{ S: enfermo ? (Math.floor(f / 5 + i) % 2 ? "#ff2a2a" : "#ff8a8a") : "#ffe0b0" }} />
      );
    })}
  </>
);

// ---------- 10 · World of Warcraft, 2005: la plaga ----------
const plaga: Fabrica = ({ en }) => ({ f }) => {
  const two = en("World");
  const the = en("hechizo");
  const tes = en("escapó");
  const tmi = en("miles");
  const contagio = interpolate(f, [tes, tmi + 30], [0, 900], clamp);
  const muertos = Math.round(interpolate(f, [tmi - 10, tmi + 30], [0, 9999], clamp));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <Pantalla f={f}>
        <Pueblo f={f} contagio={Math.max(f >= the ? 40 : 0, contagio)} desde={the} />
        {f >= tmi - 10 && (
          <>
            <rect x={560} y={20} width={320} height={70} rx={10} fill="rgba(0,0,0,0.75)" />
            <T x={720} y={70} tam={46} color={ROJO}>{`☠ ${muertos.toLocaleString("es-ES")}`}</T>
          </>
        )}
      </Pantalla>
      <Rotulo f={f} inicio={two} texto="WORLD OF WARCRAFT · 2005" y={470} tam={56} color="#fff" fondo="#2a3cbc" giro={-2} />
      <Rotulo f={f} inicio={the} texto="UN HECHIZO CONTAGIOSO" y={600} tam={48} color={ROJO} />
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

// ---------- 11 · como una epidemia real ----------
const ciencia: Fabrica = ({ en }) => ({ f }) => {
  const tep = en("epidemia");
  const tes = en("estudiaron");
  const tci = en("científicos.");
  const p = tramo(f, 0, tes);
  const puntos = Array.from({ length: 41 }, (_, i) => {
    const x = i / 40;
    return [80 + x * 740, 640 - Math.exp(-((x - 0.45) ** 2) / 0.02) * 460] as const;
  });
  const visibles = puntos.slice(0, Math.max(2, Math.round(p * 41)));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <Pantalla f={f}>
        <rect width={PW} height={PH} fill="#071018" />
        <line x1={80} y1={640} x2={840} y2={640} stroke="#9fb3d1" strokeWidth={4} />
        <line x1={80} y1={640} x2={80} y2={120} stroke="#9fb3d1" strokeWidth={4} />
        <T x={460} y={700} tam={30} color="#9fb3d1">DÍAS</T>
        <T x={100} y={110} tam={30} color="#9fb3d1" anchor="start">CONTAGIADOS</T>
        <polyline points={visibles.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke={ROJO} strokeWidth={8} />
        {f >= tci && (
          <g transform={`translate(700 260) scale(${muelle(f, tci, 9)})`}>
            <T x={0} y={0} tam={110} color="#fff">🔬</T>
          </g>
        )}
      </Pantalla>
      <Rotulo f={f} inicio={tep} texto="COMO UNA EPIDEMIA REAL" y={470} tam={60} color="#fff" fondo={ROJO} giro={-2} />
      <Sello f={f} inicio={tes} x={680} y={1530} texto="LO ESTUDIARON CIENTÍFICOS" color={CIAN} tam={40} giro={-4} />
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

// ---------- 12 · «Gandhi nuclear» en Civilization: un mito ----------
const gandhi: Fabrica = ({ en, dur }) => ({ f }) => {
  const tga = en("Gandhi");
  const tbo = en("bombas");
  const tnu = en("nucleares");
  const tci = en("Civilization.");
  const tnc = en("nunca");
  const valor = f < tbo ? "1" : f < tbo + 10 ? "0" : f < tbo + 16 ? "-1" : "255";
  const mito = f >= tnc;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <Pantalla f={f} zoom={interpolate(f, [0, dur], [1, 1.06])} gris={mito ? tramo(f, tnc, tnc + 8) : 0} temblor={f >= tnu && f < tnu + 12 ? 0.5 : 0}>
        {Array.from({ length: 9 * 8 }, (_, k) => (
          <rect key={k} x={(k % 9) * 100} y={Math.floor(k / 9) * 100} width={100} height={100} fill={random(`t${k}`) < 0.3 ? "#2a5aa8" : random(`u${k}`) < 0.5 ? "#4a8a3a" : "#6a9a4a"} stroke="#000" strokeOpacity={0.2} />
        ))}
        <rect x={60} y={40} width={500} height={110} rx={10} fill="rgba(0,0,0,0.8)" stroke="#fff" strokeWidth={3} />
        <T x={90} y={110} tam={40} color="#fff" anchor="start">AGRESIVIDAD:</T>
        <T x={520} y={110} tam={52} color={valor === "255" ? ROJO : VERDE} anchor="end">{valor}</T>
        {f >= tnu && (
          <g transform={`translate(560 640) scale(${muelle(f, tnu, 10)})`}>
            <Sprite mapa={SETA} x={-150} y={-270} px={30} colores={{ Y: "#ffd23f", O: "#ff8a1a", R: "#ff3a1a" }} />
          </g>
        )}
      </Pantalla>
      <Rotulo f={f} inicio={tga} texto="LA LEYENDA DE «GANDHI NUCLEAR»" y={470} tam={48} color="#fff" />
      <Rotulo f={f} inicio={tci} texto="CIVILIZATION" y={590} tam={64} color={AMARILLO} />
      <Sello f={f} inicio={tnc} x={540} y={1050} texto="MITO" color={ROJO} tam={190} giro={-10} />
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

// ---------- 13 · final ----------
const final: Fabrica = ({ en }) => ({ f }) => {
  const ta = en("A:");
  const tb = en("B:");
  const tco = en("Comenta");
  const ts = en("sígueme");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sala f={f} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {f > ta && (
          <g transform={`translate(860 800) scale(${muelle(f, ta, 10)})`}>
            <Sprite mapa={LUCHADOR_PUNO} x={0} y={0} px={11} colores={{ H: "#222", P: "#f2c39b", G: "#fff", B: "#3355cc" }} />
          </g>
        )}
        {f > tb && (
          <g transform={`translate(830 1020) scale(${muelle(f, tb, 10)})`}>
            <Sprite mapa={CERDO} x={0} y={0} px={13} colores={{ P: "#4fc43a", O: "#111", N: "#2a7a1a" }} />
          </g>
        )}
      </svg>
      <Rotulo f={f} inicio={0} texto="¿CUÁL ES EL MEJOR?" y={490} tam={70} color="#fff" fondo={ROJO} giro={-2} />
      <Opcion f={f} inicio={ta} letra="A" texto="Los combos" color={ROJO} y={780} marcada={f > tco && Math.floor(f / 12) % 2 === 0} />
      <Opcion f={f} inicio={tb} letra="B" texto="El Creeper" color="#3c8a2e" y={1000} marcada={f > tco && Math.floor(f / 12) % 2 === 1} />
      <Rotulo f={f} inicio={tco} texto="COMENTA A o B" y={1200} x={600} tam={64} color={AMARILLO} />
      {f > ts && (
        <div style={{ position: "absolute", left: 640, top: 1340, transform: `translateX(-50%) scale(${muelle(f, ts, 9)})`, padding: "18px 44px", borderRadius: 60, background: f > ts + 8 ? "#2a3550" : ROJO, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 52, whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.5)" }}>
          {f > ts + 8 ? "SIGUIENDO ✓" : "SEGUIR"}
        </div>
      )}
      <Cine f={f} vineta={0.5} />
    </AbsoluteFill>
  );
};

const FABRICAS: Record<Ilustracion, Fabrica> = { gancho, invaders, rapido, golpes, combos, gta, persecucion, cerdo, creeper, plaga, ciencia, gandhi, final };

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> =>
  Object.fromEntries(Object.entries(FABRICAS).map(([k, fab]) => [k, (fab as Fabrica)(esc[k as Ilustracion])])) as Record<Ilustracion, Dibujo>;
