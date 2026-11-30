import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { CamaraSeguridad } from "../comun/Terror/Camara";
import { Conserje } from "../comun/Terror/Conserje";
import { Grano, Iris, Lienzo, Lluvia, Mov, Polvo, Relampago, lerp } from "../comun/Terror/Efectos";
import { ManoRealista } from "../comun/Terror/ManoRealista";
import { Mujer } from "../comun/Terror/Mujer";
import { Dibujo } from "../comun/tipos";
import { GotasObjetivo, LEDGrande } from "../Planta13/Ilustraciones";
import { Cabina, Edificio, InteriorCabina, Porteria } from "../Planta13/Vistas";
import { Acabado, Auricular, BaseTelefono, Cuaderno, DefsPapel, Lente, MANGA, Madera } from "../Planta13b/Ilustraciones";
import { APAGA, APARECE_YO, CIERRA, ENCIENDE, PRIMERA_TECLA, PULSA_CADA, TECLAS } from "./efectos";
import { dur, en, Ilustracion } from "./escenas";

// haz de luz volumétrica (polvo en suspensión iluminado)
const Haz: React.FC<{ x1: number; x2: number; y: number; x3: number; x4: number; y2: number; color?: string; o?: number }> = ({ x1, x2, y, x3, x4, y2, color = "#fffbe6", o = 0.12 }) => (
  <g>
    <defs>
      <linearGradient id={`haz${x1}${y}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity={o} />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d={`M${x1} ${y} L${x2} ${y} L${x4} ${y2} L${x3} ${y2} Z`} fill={`url(#haz${x1}${y})`} style={{ filter: "blur(6px)" }} />
  </g>
);

// la cabina iluminada a través de las puertas, con ella dentro (y opcionalmente él)
const CabinaPuertas: React.FC<{ f: number; abierta: number; mujer?: boolean }> = ({ f, abierta, mujer = true }) => (
  <g>
    <defs>
      <clipPath id="clipPuerta3">
        <rect x={380 + 160 * (1 - abierta)} y="700" width={320 * abierta} height="620" />
      </clipPath>
    </defs>
    <g clipPath="url(#clipPuerta3)">
      <InteriorCabina x={380} y={700} w={320} h={620} luz={1} />
      {mujer && <Mujer id="cpM" x={540} y={1270} escala={0.85} giro={1} ojos={0.6} f={f} />}
    </g>
    <Haz x1={540 - 160 * abierta} x2={540 + 160 * abierta} y={1320} x3={540 - 430 * abierta} x4={540 + 430 * abierta} y2={1920} o={0.16 * abierta} />
  </g>
);

// ------------------------------------------------------------------ planos
// no entra: las puertas se cierran con ella dentro, mirándole
const Cierran: Dibujo = ({ f }) => {
  const D = dur("cierran");
  const abierta = lerp(f, [CIERRA[0], CIERRA[1]], [1, 0]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Mov f={f} rango={[0, D]} de={[0, -330, 1.45]} a={[0, -300, 1.25]} temblor={2}>
        <Lienzo>
          <Porteria f={f} numero="1" abierta={abierta} luz={0.5} />
          <rect width="1080" height="1920" fill="#000" opacity="0.84" />
          <CabinaPuertas f={f} abierta={abierta} />
          <Polvo f={f} n={30} color="#fffbe6" />
        </Lienzo>
      </Mov>
      <Lente />
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

const Sube: Dibujo = ({ f }) => {
  const D = dur("sube");
  const t = en("sube", "trece.");
  const n = Math.min(13, 1 + Math.floor(lerp(f, [6, t], [0, 12.99], (k) => k)));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.05]} a={[0, 0, f >= t ? 1.35 : 1.2]} temblor={f >= t ? 4 : 2}>
        <LEDGrande f={f} numero={String(n)} flecha={n < 13 ? 1 : 0} />
      </Mov>
      <AbsoluteFill style={{ background: "#000", opacity: 0.35 }} />
      <Lente />
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ páginas con texto libre
type Linea = { texto: string; y: number; tam?: number; color?: string; tachada?: boolean; giro?: number };

const PaginaLibre: React.FC<{ lineas: Linea[]; escrito?: number; f: number; tinta?: string }> = ({ lineas, escrito = 9999, tinta = "#22225e" }) => {
  let quedan = escrito;
  return (
    <g>
      <rect x="0" y="0" width="840" height="1180" fill="#efe8d6" />
      <rect x="0" y="0" width="840" height="1180" fill="url(#papelSombra)" />
      {Array.from({ length: 17 }, (_, i) => (
        <path key={i} d={`M0 ${120 + i * 64} L840 ${120 + i * 64}`} stroke="#8fb0d2" strokeOpacity="0.6" strokeWidth="2" />
      ))}
      <path d="M100 0 L100 1180" stroke="#d26a6a" strokeOpacity="0.7" strokeWidth="2.5" />
      <circle cx="660" cy="1000" r="90" fill="none" stroke="#8a5a2a" strokeOpacity="0.25" strokeWidth="10" />
      {lineas.map((l, i) => {
        const txt = l.texto.slice(0, Math.max(0, Math.floor(quedan)));
        quedan -= l.texto.length;
        const c = l.color ?? tinta;
        return (
          <g key={i} transform={`rotate(${l.giro ?? -1.2} 130 ${l.y})`}>
            {/* la tinta se corre un poco: copia desenfocada debajo */}
            <text x="130" y={l.y} fontFamily="'Caveat', 'DejaVu Sans', cursive" fontWeight="700" fontSize={l.tam ?? 74} fill={c} opacity="0.35" style={{ filter: "blur(1.4px)" }}>
              {txt}
            </text>
            <text x="130" y={l.y} fontFamily="'Caveat', 'DejaVu Sans', cursive" fontWeight="700" fontSize={l.tam ?? 74} fill={c}>
              {txt}
            </text>
            {l.tachada && txt.length === l.texto.length && <path d={`M120 ${l.y - 16} L${130 + l.texto.length * (l.tam ?? 74) * 0.5} ${l.y - 22}`} stroke={c} strokeWidth="6" />}
          </g>
        );
      })}
    </g>
  );
};

const LINEAS_NUMERO: Linea[] = [
  { texto: "Teléfonos:", y: 110 + 64, tam: 70 },
  { texto: "Administrador - 911 204 330", y: 110 + 3 * 64, tam: 56, tachada: true },
  { texto: "Julián (conserje)", y: 110 + 5 * 64, tam: 72 },
  { texto: "610 437 759", y: 110 + 7 * 64, tam: 96, color: "#1a1a55" },
];

// el número del conserje anterior; el índice lo recorre
const Numero: Dibujo = ({ f }) => {
  const D = dur("numero");
  const dedo = lerp(f, [D * 0.25, D * 0.85], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#0e0905" }}>
      <Mov f={f} rango={[0, D]} de={[0, 60, 1.05]} a={[-30, -60, 1.25]} temblor={2}>
        <Lienzo fondo="#0e0905">
          <DefsPapel />
          <Madera id="maderaN" />
          <g transform="translate(110 360) rotate(-2)" style={{ filter: "drop-shadow(0 30px 30px rgba(0,0,0,0.6))" }}>
            <PaginaLibre lineas={LINEAS_NUMERO} f={f} />
            <ellipse cx="330" cy={110 + 7 * 64 - 30} rx="240" ry="70" fill="none" stroke="#b01c1c" strokeWidth="5" strokeDasharray={`${dedo * 1100} 2000`} />
          </g>
          <ManoRealista id="mNum" x={interpolate(dedo, [0, 1], [430, 820])} y={1420} escala={1.15} giro={-18} pose="senalar" manga={MANGA} temblor={1.2} f={f} />
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 45% at 45% 40%, rgba(255,220,150,0.12), rgba(0,0,0,0) 70%)" }} />
      <Lente />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// marca el número tecla a tecla con el índice tembloroso
const TECLADO = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
const posTecla = (t: string, X: number, Y: number, s: number) => {
  const i = TECLADO.indexOf(t);
  return [X + s * (-150 + (i % 3) * 110 + 40), Y + s * (80 + Math.floor(i / 3) * 56 + 20)];
};
// punta del índice de la mano "senalar" respecto a la muñeca (a escala 1, sin giro)
const PUNTA: [number, number] = [-64, -281];
const rot = ([x, y]: [number, number], g: number): [number, number] => {
  const r = (g * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};

const Marca: Dibujo = ({ f }) => {
  const D = dur("marca");
  const X = 540;
  const Y = 860;
  const S = 1.9;
  const k = Math.max(0, Math.min(TECLAS.length - 1, Math.floor((f - PRIMERA_TECLA) / PULSA_CADA)));
  const fase = (f - PRIMERA_TECLA - k * PULSA_CADA) / PULSA_CADA; // 0..1 dentro de cada pulsación
  const pulsando = f >= PRIMERA_TECLA && f < PRIMERA_TECLA + TECLAS.length * PULSA_CADA && fase < 0.45;
  const [kx, ky] = posTecla(TECLAS[k], X, Y, S);
  const sig = posTecla(TECLAS[Math.min(TECLAS.length - 1, k + 1)], X, Y, S);
  const mezcla = fase > 0.5 ? lerp(fase, [0.5, 1], [0, 1]) : 0;
  const tx = kx + (sig[0] - kx) * mezcla;
  const ty = ky + (sig[1] - ky) * mezcla;
  const escala = 1.25;
  const giro = -22;
  const p = rot(PUNTA, giro);
  const levanta = pulsando ? 0 : 26;
  const marcados = TECLAS.slice(0, f >= PRIMERA_TECLA ? k + 1 : 0).join("");
  return (
    <AbsoluteFill style={{ background: "#0e0905" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, -40, 1.1]} temblor={2}>
        <Lienzo fondo="#0e0905">
          <Madera id="maderaM" />
          <BaseTelefono x={X} y={Y} escala={S} lineas={["MARCANDO", marcados.replace(/(\d{3})(?=\d)/g, "$1 ")]} f={f} pulsada={pulsando ? TECLAS[k] : undefined} />
          <ManoRealista id="mMarca" x={tx - p[0] * escala + levanta * 0.4} y={ty - p[1] * escala + levanta} escala={escala} giro={giro} pose="senalar" manga={MANGA} temblor={2} f={f} />
        </Lienzo>
      </Mov>
      <Lente />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// da señal... y en la portería oscura se oye algo sonando arriba: la cámara sube hacia el techo
const Suena: Dibujo = ({ f }) => {
  const D = dur("suena");
  const t = en("suena", "sonar");
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Mov f={f} rango={[t - 6, D]} de={[0, -260, 1.25]} a={[0, 520, 1.25]} temblor={2}>
        <Lienzo>
          <Porteria f={f} numero="13" luz={0.4} />
          <rect width="1080" height="1920" fill="#000" opacity="0.72" />
          <rect x="430" y="550" width="220" height="100" fill="#ff3b2f" opacity="0.1" style={{ filter: "blur(20px)" }} />
          <Polvo f={f} n={40} color="#cfd8e6" />
        </Lienzo>
      </Mov>
      <Lente />
      <Acabado f={f} vineta={0.92} />
    </AbsoluteFill>
  );
};

// fuera: la planta 13 encendida, y la luz parpadea con cada timbrazo
const Arriba: Dibujo = ({ f }) => {
  const D = dur("arriba");
  const timbre = (f % 66) < 39 ? 0.75 + 0.25 * Math.sin(f * 1.3) : 0.55;
  return (
    <AbsoluteFill>
      <Mov f={f} rango={[0, D]} de={[0, 860, 1.8]} a={[0, 1080, 2.15]} temblor={2}>
        <Lienzo>
          <Edificio f={f} trece={timbre} />
          <Lluvia f={f} n={160} opacidad={0.36} semilla="p13c" />
        </Lienzo>
      </Mov>
      <GotasObjetivo f={f} />
      <Lente />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// la pantalla del teléfono: conectado
const Descuelgan: Dibujo = ({ f }) => (
  <AbsoluteFill style={{ background: "#0e0905" }}>
    <Mov f={f} rango={[0, dur("descuelgan")]} de={[0, 0, 1.0]} a={[0, 0, 1.1]} temblor={2}>
      <Lienzo fondo="#0e0905">
        <Madera id="maderaD3" />
        <BaseTelefono x={540} y={980} escala={2.3} lineas={["CONECTADO", `00:0${Math.min(9, 1 + Math.floor(f / 30))}`]} onda={0.6 + Math.sin(f / 6) * 0.3} f={f} blurTeclas={5} />
      </Lienzo>
    </Mov>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 22% at 50% 48%, rgba(170,220,140,0.12), rgba(0,0,0,0) 70%)" }} />
    <Lente />
    <Acabado f={f} vineta={0.85} />
  </AbsoluteFill>
);

// el auricular apretado contra la oreja; la voz susurra
const Frase: Dibujo = ({ f }) => {
  const D = dur("frase");
  const t = en("frase", "cara.»");
  return (
    <AbsoluteFill style={{ background: "#050403" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.05]} a={[-30, 40, 1.25]} temblor={f > t ? 5 : 2}>
        <Lienzo fondo="#050403">
          <rect width="1080" height="1920" fill="#0a0806" />
          <Auricular x={500} y={900} giro={-78} escala={1.35} />
          <ManoRealista id="mFrase" x={770} y={1180} escala={1.2} giro={-62} pose="agarrar" manga={MANGA} f={f} temblor={1.8} />
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(120,190,110,0.2), rgba(0,0,0,0) 45%)", mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 40% at 50% 50%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.88) 100%)" }} />
      <Lente />
      <Grano f={f} opacidad={0.08} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ el monitor CRT
// encendido: 0 apagado … 1 imagen completa (la imagen nace de una línea blanca horizontal)
const Monitor: React.FC<{ f: number; encendido: number; children: React.ReactNode; etiqueta: string; inicio: string; saltos?: number[] }> = ({ f, encendido, children, etiqueta, inicio, saltos = [0] }) => {
  const alto = encendido < 0.5 ? 0.012 : lerp(encendido, [0.5, 1], [0.012, 1]);
  const ancho = encendido < 0.5 ? lerp(encendido, [0, 0.5], [0.02, 1]) : 1;
  return (
    <AbsoluteFill>
      <Lienzo fondo="#0b0907">
        <rect width="1080" height="1920" fill="#16110c" />
        <Madera y={1480} id="maderaMon" />
        <rect x="70" y="540" width="940" height="860" rx="40" fill="#2a2c30" />
        <rect x="70" y="540" width="940" height="60" rx="30" fill="#fff" opacity="0.05" />
        <rect x="100" y="570" width="880" height="800" rx="30" fill="#0d0e10" />
        <rect x="460" y="1400" width="160" height="90" fill="#2a2c30" />
        <circle cx="900" cy="1370" r="10" fill={encendido > 0 ? "#6dff9b" : "#2a3a2e"} />
      </Lienzo>
      <div style={{ position: "absolute", left: `${(130 / 1080) * 100}%`, top: `${(600 / 1920) * 100}%`, width: `${(820 / 1080) * 100}%`, height: `${(740 / 1920) * 100}%`, borderRadius: 40, overflow: "hidden", background: "#050605" }}>
        {encendido > 0 && (
          <div style={{ position: "absolute", inset: 0, transform: `scale(${ancho}, ${alto})`, filter: encendido < 0.98 ? `brightness(${1 + (1 - encendido) * 4})` : undefined }}>
            <CamaraSeguridad f={f} etiqueta={etiqueta} inicio={inicio} modo="DIRECTO" saltos={saltos} mini>
              {children}
            </CamaraSeguridad>
          </div>
        )}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.07), rgba(255,255,255,0) 40%)" }} />
      </div>
      {encendido > 0 && <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 50%, rgba(80,255,150,0.08), rgba(0,0,0,0) 70%)" }} />}
    </AbsoluteFill>
  );
};

const Enciende: Dibujo = ({ f }) => {
  const D = dur("enciende");
  return (
    <AbsoluteFill style={{ background: "#0b0907" }}>
      <Mov f={f} rango={[0, D]} de={[0, 40, 1.0]} a={[0, 0, 1.12]} temblor={2}>
        <Monitor f={f} encendido={lerp(f, [ENCIENDE, ENCIENDE + 14], [0, 1])} etiqueta="CAM 05 · ASCENSOR · P13" inicio="02:41:09">
          <Lienzo>
            <Cabina f={f} mujer={<Mujer id="encM" x={640} y={1270} escala={0.95} giro={0} f={f} />} />
          </Lienzo>
        </Monitor>
      </Mov>
      <Lente />
      <Acabado f={f} vineta={0.85} />
    </AbsoluteFill>
  );
};

// cámara del ascensor a pantalla completa
const Espaldas: Dibujo = ({ f }) => (
  <CamaraSeguridad f={f} etiqueta="CAM 05 · ASCENSOR · P13" inicio="02:41:13" modo="DIRECTO" saltos={[0]}>
    <Mov f={f} rango={[0, dur("espaldas")]} de={[-60, -200, 1.3]} a={[-80, -300, 1.45]}>
      <Lienzo>
        <Cabina f={f} mujer={<Mujer id="espM" x={640} y={1270} escala={0.95} giro={0} f={f} />} />
      </Lienzo>
    </Mov>
  </CamaraSeguridad>
);

// ...y detrás de ella, mirando a la cámara con la cara vacía, está él
const Detras: Dibujo = ({ f }) => {
  const D = dur("detras");
  const t = APARECE_YO();
  const visto = f >= t;
  return (
    <CamaraSeguridad f={f} etiqueta="CAM 05 · ASCENSOR · P13" inicio="02:41:16" modo="DIRECTO" saltos={[0, t]}>
      <Mov f={f} rango={[0, D]} de={[-60, -260, 1.4]} a={[-40, visto ? -200 : -300, visto ? 1.7 : 1.5]} temblor={visto ? 4 : 1}>
        <Lienzo>
          <Cabina
            f={f}
            mujer={
              <g>
                <Mujer id="detM" x={660} y={1260} escala={0.92} giro={0} f={f} />
                {visto && <Conserje id="detC" x={470} y={1420} escala={1.12} mira={1} f={f} />}
              </g>
            }
          />
        </Lienzo>
      </Mov>
    </CamaraSeguridad>
  );
};

// se gira: la portería está vacía (barrido rápido con desenfoque de movimiento)
const Giro: Dibujo = ({ f }) => {
  const D = dur("giro");
  const barre = lerp(f, [0, 12], [1, 0]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: `blur(${barre * 18}px)`, transform: `translateX(${barre * -700}px)` }}>
        <Mov f={f} rango={[12, D]} de={[0, -300, 1.2]} a={[0, -330, 1.28]} temblor={3}>
          <Lienzo>
            <Porteria f={f} numero="13" luz={0.45} />
            <rect width="1080" height="1920" fill="#000" opacity="0.7" />
            <rect x="430" y="550" width="220" height="100" fill="#ff3b2f" opacity="0.1" style={{ filter: "blur(20px)" }} />
            <Polvo f={f} n={30} color="#cfd8e6" />
          </Lienzo>
        </Mov>
      </AbsoluteFill>
      <Lente />
      <Acabado f={f} vineta={0.92} />
    </AbsoluteFill>
  );
};

// vuelve a mirar el monitor: él ya no está... y ella se ha girado
const OtraVez: Dibujo = ({ f }) => {
  const D = dur("otravez");
  const t = en("otravez", "no");
  const giro = f < t ? 0 : 1;
  const cerca = f >= en("otravez", "espaldas.");
  return (
    <AbsoluteFill style={{ background: "#0b0907" }}>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.1]} a={[0, cerca ? -380 : -80, cerca ? 1.9 : 1.25]} temblor={cerca ? 5 : 2}>
        <Monitor f={f} encendido={1} etiqueta="CAM 05 · ASCENSOR · P13" inicio="02:41:27" saltos={[0, t, en("otravez", "espaldas.")]}>
          <Lienzo>
            <Cabina
              f={f}
              mujer={
                cerca ? (
                  <Mujer id="otM2" x={540} y={1620} escala={1.6} giro={1} ojos={1} mira={1} f={f} />
                ) : (
                  <Mujer id="otM" x={640} y={1270} escala={0.95} giro={giro} ojos={giro} f={f} />
                )
              }
            />
          </Lienzo>
        </Monitor>
      </Mov>
      <Lente />
      <Acabado f={f} vineta={0.88} />
    </AbsoluteFill>
  );
};

// la pantalla se apaga: la imagen se encoge a una línea y a un punto
const Apaga: Dibujo = ({ f }) => {
  const D = dur("apaga");
  const t = APAGA();
  return (
    <AbsoluteFill style={{ background: "#0b0907" }}>
      <Mov f={f} rango={[0, D]} de={[0, -380, 1.9]} a={[0, -200, 1.6]} temblor={2}>
        <Monitor f={f} encendido={lerp(f, [t, t + 10], [1, 0])} etiqueta="CAM 05 · ASCENSOR · P13" inicio="02:41:31">
          <Lienzo>
            <Cabina f={f} mujer={<Mujer id="apM" x={540} y={1620} escala={1.6} giro={1} ojos={1} mira={1} f={f} />} />
          </Lienzo>
        </Monitor>
      </Mov>
      {f > t + 9 && f < t + 18 && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, rgba(255,255,255,0.8) 0, rgba(255,255,255,0) 2%)" }} />}
      <Lente />
      <Acabado f={f} vineta={0.9} />
    </AbsoluteFill>
  );
};

// por la mañana: luz cálida en la portería y la mano del conserje nuevo coge el cuaderno
const Manana: Dibujo = ({ f }) => {
  const D = dur("manana");
  const coge = lerp(f, [D * 0.35, D * 0.6], [0, 1]);
  const levanta = lerp(f, [D * 0.62, D * 0.9], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#120c07" }}>
      <AbsoluteFill style={{ filter: "blur(10px) brightness(0.9)", transform: "scale(1.08)" }}>
        <Lienzo>
          <Porteria f={f} numero="1" luz={1} />
        </Lienzo>
      </AbsoluteFill>
      <Mov f={f} rango={[0, D]} de={[0, 0, 1.0]} a={[0, -30, 1.08]} temblor={2}>
        <Lienzo fondo="transparent">
          <defs>
            <linearGradient id="tapaG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2a2b2f" />
              <stop offset="1" stopColor="#101113" />
            </linearGradient>
          </defs>
          <Madera y={1000} id="maderaMan" />
          {/* rayo de sol entrando por la puerta */}
          <path d="M1080 600 L1080 900 L200 1920 L-200 1920 Z" fill="#ffd9a0" opacity="0.1" style={{ filter: "blur(8px)" }} />
          <g transform={`translate(0 ${-levanta * 260})`}>
            <Cuaderno x={540} y={1440} escala={0.75} giro={-8 + levanta * 6} />
            <ManoRealista id="mNuevo" x={interpolate(coge, [0, 1], [1050, 760])} y={interpolate(coge, [0, 1], [1950, 1620])} escala={1.05} giro={-35} pose="agarrar" manga="#5b6066" f={f} />
          </g>
          <Polvo f={f} n={50} color="#ffe2b0" />
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "linear-gradient(200deg, rgba(255,190,120,0.25), rgba(0,0,0,0) 60%)", mixBlendMode: "screen" }} />
      <Lente />
      <Acabado f={f} vineta={0.7} />
    </AbsoluteFill>
  );
};

// la última página: arriba, lo de siempre tachado; debajo, con su letra, la regla que abrió la historia
const LINEAS_ULTIMA: Linea[] = [
  { texto: "Si te llama, no contestes.", y: 110 + 64, tam: 46, tachada: true },
  { texto: "Ya ha contestado.", y: 110 + 2 * 64, tam: 46, color: "#8e0f0f", tachada: true },
  { texto: "Si el ascensor sube", y: 110 + 5 * 64, tam: 64 },
  { texto: "a la planta 13...", y: 110 + 7 * 64, tam: 64 },
  { texto: "NO lo llames.", y: 110 + 9 * 64, tam: 82, color: "#1a1a55" },
];

const Ultima: Dibujo = ({ f }) => {
  const D = dur("ultima");
  const yaEscrito = LINEAS_ULTIMA[0].texto.length + LINEAS_ULTIMA[1].texto.length;
  const total = LINEAS_ULTIMA.reduce((t, l) => t + l.texto.length, 0);
  const escrito = lerp(f, [6, D * 0.8], [yaEscrito, total], (k) => k);
  return (
    <AbsoluteFill style={{ background: "#120c07" }}>
      <Mov f={f} rango={[0, D]} de={[0, 120, 1.1]} a={[30, -160, 1.3]} temblor={2}>
        <Lienzo fondo="#120c07">
          <DefsPapel />
          <Madera id="maderaU" />
          <g transform="translate(110 340) rotate(-1.5)" style={{ filter: "drop-shadow(0 30px 30px rgba(0,0,0,0.6))" }}>
            <PaginaLibre lineas={LINEAS_ULTIMA} escrito={escrito} f={f} />
            {escrito >= total && <path d="M130 760 C300 744 480 772 640 750" stroke="#1a1a55" strokeWidth="7" fill="none" />}
          </g>
        </Lienzo>
      </Mov>
      <AbsoluteFill style={{ background: "linear-gradient(200deg, rgba(255,200,130,0.18), rgba(0,0,0,0) 60%)", mixBlendMode: "screen" }} />
      <Lente />
      <Acabado f={f} vineta={0.8} />
    </AbsoluteFill>
  );
};

// fuera, de noche: en la ventana de la planta 13 ahora hay dos siluetas
const Final: Dibujo = ({ f }) => {
  const D = dur("final");
  const segunda = lerp(f, [D * 0.3, D * 0.45], [0, 1]);
  const techo = 1580 - 12 * 96;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Mov f={f} rango={[0, D * 0.7]} de={[0, 200, 1.3]} a={[-120, 1150, 2.6]}>
        <Lienzo>
          <Edificio f={f} trece={1} />
          {/* segunda silueta: el conserje */}
          <g opacity={segunda}>
            <path d={`M${250 + 40 + 264 + 64} ${techo - 18} C${250 + 40 + 264 + 64} ${techo - 46} ${250 + 40 + 264 + 86} ${techo - 46} ${250 + 40 + 264 + 86} ${techo - 18} Z`} fill="#000" />
            <circle cx={250 + 40 + 264 + 75} cy={techo - 52} r="10" fill="#000" />
          </g>
          <Lluvia f={f} n={160} opacidad={0.36} semilla="p13fin" />
        </Lienzo>
      </Mov>
      <GotasObjetivo f={f} />
      <Relampago f={f} en={Math.round(D * 0.3)} />
      <Lente />
      <Acabado f={f} />
      <Iris f={f} rango={[D - 48, D - 4]} x={50} y={50} />
    </AbsoluteFill>
  );
};

export const DIBUJOS: Record<Ilustracion, Dibujo> = {
  cierran: Cierran,
  sube: Sube,
  numero: Numero,
  marca: Marca,
  suena: Suena,
  arriba: Arriba,
  descuelgan: Descuelgan,
  frase: Frase,
  enciende: Enciende,
  espaldas: Espaldas,
  detras: Detras,
  giro: Giro,
  otravez: OtraVez,
  apaga: Apaga,
  manana: Manana,
  ultima: Ultima,
  final: Final,
};

