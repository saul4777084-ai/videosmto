import React from "react";
import { random } from "remotion";
import { ManoRealista } from "../comun/Terror/ManoRealista";
import { PersonaRealista } from "../comun/Terror/PersonaRealista";

// Piezas extra para las partes 2 y 3 de "El monitor del bebé" (SVG 1080×1920).

// coordenadas de la mujer dentro de <Cuarto>: pies en (630, 1300), escala 1.32
const MX = 630;
const MY = 1300;
const ME = 1.32;
const hombro = (lado: -1 | 1): [number, number] => [MX + lado * 52 * ME, MY - 495 * ME];

// brazo pálido de hombro a muñeca (trazo grueso con degradado)
const Brazo: React.FC<{ de: [number, number]; a: [number, number]; id: string }> = ({ de, a, id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}B`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7e857d" />
        <stop offset="0.5" stopColor="#d2d6cf" />
        <stop offset="1" stopColor="#7a8079" />
      </linearGradient>
    </defs>
    <line x1={de[0]} y1={de[1]} x2={a[0]} y2={a[1]} stroke={`url(#${id}B)`} strokeWidth="24" strokeLinecap="round" />
  </g>
);

// la mujer señala hacia abajo, hacia la cámara (brazo derecho estirado). levanta: 0..1
export const BrazoSenala: React.FC<{ levanta: number; f: number; id: string }> = ({ levanta, f, id }) => {
  const h = hombro(-1);
  const mano: [number, number] = [h[0] - 20 - levanta * 200, h[1] + 300 - levanta * 40];
  const giro = 180 + levanta * 40;
  return (
    <g>
      <Brazo de={h} a={mano} id={id} />
      <ManoRealista id={`${id}M`} x={mano[0]} y={mano[1]} escala={0.34} giro={giro} pose="senalar" tono="palida" sombra={false} f={f} />
    </g>
  );
};

// el bebé envuelto en una manta, en brazos de la mujer
export const BebeEnBrazos: React.FC<{ f: number; id: string }> = ({ f, id }) => {
  const cx = MX - 10;
  const cy = MY - 360 * ME;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}Manta`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#f1efe8" />
          <stop offset="1" stopColor="#a9a69c" />
        </radialGradient>
      </defs>
      <Brazo de={hombro(-1)} a={[cx - 40, cy + 40]} id={`${id}I`} />
      <Brazo de={hombro(1)} a={[cx + 70, cy + 10]} id={`${id}D`} />
      <ellipse cx={cx} cy={cy} rx="110" ry="62" fill={`url(#${id}Manta)`} transform={`rotate(-14 ${cx} ${cy})`} />
      <circle cx={cx - 70} cy={cy - 30} r="34" fill="#e6c7ae" />
      <path d={`M${cx - 104} ${cy - 30} C${cx - 100} ${cy - 72} ${cx - 40} ${cy - 72} ${cx - 36} ${cy - 30} C${cx - 50} ${cy - 50} ${cx - 90} ${cy - 50} ${cx - 104} ${cy - 30} Z`} fill="#dcd8cc" />
      <path d={`M${cx - 82} ${cy - 26} q5 -3 10 0 M${cx - 64} ${cy - 26} q5 -3 10 0`} stroke="#5a4036" strokeWidth="2.5" fill="none" />
      {/* manos pálidas sujetándolo */}
      <ManoRealista id={`${id}MI`} x={cx - 40} y={cy + 40} escala={0.26} giro={60} pose="relajada" tono="palida" sombra={false} f={f} />
      <ManoRealista id={`${id}MD`} x={cx + 70} y={cy + 10} escala={0.26} giro={-80} espejo pose="relajada" tono="palida" sombra={false} f={f} />
    </g>
  );
};

// dedo índice sobre los labios: «silencio»
export const DedoLabios: React.FC<{ sube: number; f: number; id: string }> = ({ sube, f, id }) => {
  const boca: [number, number] = [MX, MY - 527 * ME];
  const muneca: [number, number] = [boca[0] + 15, boca[1] + 90 + (1 - sube) * 260];
  return (
    <g>
      <Brazo de={[MX + 80, MY - 330 * ME]} a={muneca} id={id} />
      <ManoRealista id={`${id}M`} x={muneca[0]} y={muneca[1]} escala={0.32} giro={0} pose="senalar" tono="palida" sombra={false} f={f} />
    </g>
  );
};

// mano que se despide junto a la cabeza
export const ManoAdios: React.FC<{ f: number; id: string }> = ({ f, id }) => {
  const h = hombro(-1);
  const muneca: [number, number] = [h[0] - 90, h[1] - 140];
  return (
    <g>
      <Brazo de={h} a={muneca} id={id} />
      <ManoRealista id={`${id}M`} x={muneca[0]} y={muneca[1]} escala={0.34} giro={-15 + Math.sin(f / 5) * 18} pose="abierta" tono="palida" sombra={false} f={f} />
    </g>
  );
};

// ------------------------------------------------------------------ móvil con un mensaje
export const MovilMensaje: React.FC<{ f: number; escrito: number; texto: string; banner?: number }> = ({ f, escrito, texto, banner = 0 }) => {
  const n = Math.round(escrito * texto.length);
  const visible = texto.slice(0, n);
  const lineas: string[] = [];
  visible.split(" ").forEach((p) => {
    const ult = lineas[lineas.length - 1];
    if (!ult || (ult + " " + p).length > 15) lineas.push(p);
    else lineas[lineas.length - 1] = ult + " " + p;
  });
  return (
    <g>
      <rect x="-230" y="-470" width="460" height="940" rx="64" fill="#0b0b0d" />
      <rect x="-214" y="-454" width="428" height="908" rx="52" fill="#0f1419" />
      <rect x="-60" y="-440" width="120" height="30" rx="15" fill="#000" />
      {/* cabecera del chat */}
      <rect x="-214" y="-400" width="428" height="110" fill="#1b232c" />
      <circle cx="-140" cy="-345" r="34" fill="#7d8ea0" />
      <text x="-140" y="-332" textAnchor="middle" fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize="36" fontWeight="700" fill="#eef3f8">
        O
      </text>
      <text x="-90" y="-350" fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize="34" fontWeight="700" fill="#fff">
        Sra. Ortega
      </text>
      <text x="-90" y="-314" fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize="24" fill="#8fe3a8">
        {escrito < 1 ? "escribiendo…" : "en línea"}
      </text>
      {/* mensaje anterior */}
      <rect x="-190" y="-250" width="300" height="70" rx="24" fill="#24303c" />
      <text x="-170" y="-205" fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize="28" fill="#c9d3de">
        Volvemos a la 1 😊
      </text>
      {/* el mensaje nuevo */}
      {n > 0 && (
        <g>
          <rect x="-190" y="-150" width="380" height={40 + lineas.length * 62} rx="26" fill="#2e3b48" />
          {lineas.map((l, i) => (
            <text key={i} x="-166" y={-96 + i * 62} fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize="44" fontWeight="700" fill="#fff">
              {l}
            </text>
          ))}
          <text x="170" y={-122 + lineas.length * 62} textAnchor="end" fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize="20" fill="#8a97a5">
            03:12
          </text>
        </g>
      )}
      {escrito < 1 && (
        <g transform={`translate(-140 ${n > 0 ? 40 + lineas.length * 62 : -110})`}>
          <rect x="-50" y="-30" width="130" height="60" rx="30" fill="#24303c" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={-15 + i * 30} cy="0" r="9" fill="#9fb0c2" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 5 - i))} />
          ))}
        </g>
      )}
      {/* aviso de mensaje que baja desde arriba */}
      {banner > 0 && (
        <g transform={`translate(0 ${-560 + banner * 160})`} opacity={banner}>
          <rect x="-200" y="0" width="400" height="100" rx="26" fill="#2b3640" opacity="0.96" />
          <text x="-170" y="42" fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize="26" fontWeight="700" fill="#fff">
            Sra. Ortega
          </text>
          <text x="-170" y="78" fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize="24" fill="#c9d3de">
            Nuevo mensaje
          </text>
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ escalera vista desde abajo, subiendo a la oscuridad
// peldaño k (0 = el de abajo): devuelve [centroX, y, ancho]
export const peldano = (k: number): [number, number, number] => {
  const t = Math.pow(0.86, k);
  return [540, 520 + 1350 * t, 980 * t];
};

export const Escalera: React.FC<{ f: number; id: string; luz?: number }> = ({ id, luz = 1 }) => (
  <g>
    <defs>
      <linearGradient id={`${id}Fondo`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" />
        <stop offset="0.6" stopColor="#0d0f12" />
        <stop offset="1" stopColor="#1c1915" />
      </linearGradient>
      <linearGradient id={`${id}Osc`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity="1" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill={`url(#${id}Fondo)`} />
    {/* paredes laterales */}
    <path d="M0 0 L250 0 L470 520 L0 1920 Z" fill="#14181d" />
    <path d="M1080 0 L830 0 L610 520 L1080 1920 Z" fill="#101317" />
    {Array.from({ length: 22 }, (_, k) => {
      const [cx, y, w] = peldano(k);
      const [, y2, w2] = peldano(k + 1);
      const h = y - y2;
      return (
        <g key={k} opacity={luz * Math.max(0, 1 - k * 0.055)}>
          {/* contrahuella y huella */}
          <rect x={cx - w / 2} y={y2 + h * 0.35} width={w} height={h * 0.65} fill="#2d241b" />
          <rect x={cx - w2 / 2 - (w - w2) * 0.2} y={y2} width={w2 + (w - w2) * 0.4} height={h * 0.35} fill="#4a3a2a" />
          <rect x={cx - w / 2} y={y2 + h * 0.35} width={w} height={Math.max(2, h * 0.05)} fill="#000" opacity="0.5" />
        </g>
      );
    })}
    {/* barandilla */}
    <path d="M60 1880 L470 560" stroke="#3a2e22" strokeWidth="18" />
    {Array.from({ length: 10 }, (_, k) => {
      const [, y, w] = peldano(k);
      const x = 540 - w / 2 + 30;
      return <line key={k} x1={x} y1={y - 220 * Math.pow(0.86, k)} x2={x} y2={y} stroke="#3a2e22" strokeWidth={10 * Math.pow(0.86, k)} />;
    })}
    <rect width="1080" height="900" fill={`url(#${id}Osc)`} />
  </g>
);

// pies descalzos pálidos. (x, y) = talones en el suelo; escala 1 ≈ 300 de ancho el par
export const Pies: React.FC<{ x: number; y: number; escala?: number; id: string }> = ({ x, y, escala = 1, id }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <defs>
      <linearGradient id={`${id}P`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c3c8bf" />
        <stop offset="1" stopColor="#7e857d" />
      </linearGradient>
    </defs>
    <ellipse cx="0" cy="4" rx="190" ry="20" fill="#000" opacity="0.5" />
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * 75} 0)`}>
        {/* tobillo y empeine */}
        <path d={`M${-30} -260 L30 -260 L36 -60 C70 -40 80 -10 74 0 L-60 0 C-66 -30 -44 -50 -34 -70 Z`} fill={`url(#${id}P)`} transform={s < 0 ? "scale(-1 1)" : undefined} />
        {/* dedos */}
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={i} cx={(s < 0 ? -1 : 1) * (-46 + i * 26)} cy={-6} rx={i === 0 ? 14 : 11 - i} ry={i === 0 ? 12 : 10} fill="#b3b9b0" />
        ))}
        {/* uñas oscuras y venas */}
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={`u${i}`} cx={(s < 0 ? -1 : 1) * (-46 + i * 26)} cy={-10} rx={5} ry={4} fill="#4a4f49" />
        ))}
        <path d={`M${s * 6} -200 C${s * 14} -140 ${s * 2} -100 ${s * 16} -60`} stroke="#5c6a72" strokeWidth="3" fill="none" opacity="0.6" />
      </g>
    ))}
    {/* bajo del camisón, sucio y rasgado */}
    <defs>
      <linearGradient id={`${id}Cam`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#b9b6ac" />
        <stop offset="1" stopColor="#5e5c55" />
      </linearGradient>
    </defs>
    <path d="M-150 -520 C-160 -420 -168 -330 -176 -262 L-150 -280 L-128 -250 L-96 -276 L-60 -248 L-24 -272 L10 -246 L44 -270 L80 -250 L112 -274 L144 -252 L174 -266 C166 -340 158 -430 150 -520 Z" fill={`url(#${id}Cam)`} />
    {[-110, -50, 10, 70, 120].map((px) => (
      <path key={px} d={`M${px * 0.9} -520 C${px} -420 ${px * 1.05} -330 ${px * 1.12} -258`} stroke="#000" strokeOpacity="0.2" strokeWidth="6" fill="none" />
    ))}
  </g>
);

// gota que cae de los pies (por si se usa en primer plano)
export const Gotas: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <g>
    {[0, 1].map((i) => {
      const t = ((f + i * 23) % 46) / 46;
      return <ellipse key={i} cx={x + i * 30} cy={y + t * 120} rx="5" ry="8" fill="#9fb0c2" opacity={1 - t} />;
    })}
  </g>
);

// sombra alargada de una figura con el pelo largo, proyectada en la pared. (x, y) = pies
export const SombraFigura: React.FC<{ x: number; y: number; escala?: number; opacidad?: number }> = ({ x, y, escala = 1, opacidad = 0.7 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala} ${escala * 1.25}) skewX(-12)`} opacity={opacidad} style={{ filter: "blur(10px)" }}>
    <path d="M-80 0 C-90 -200 -70 -380 -60 -460 C-80 -520 -60 -600 0 -610 C60 -600 80 -520 60 -460 C70 -380 90 -200 80 0 Z" fill="#000" />
    <path d="M-60 -460 C-120 -380 -150 -260 -170 -120 L-140 -110 C-120 -240 -90 -360 -50 -430 Z M60 -460 C120 -380 150 -260 170 -120 L140 -110 C120 -240 90 -360 50 -430 Z" fill="#000" />
  </g>
);

// haz de luz de unos faros que barre la pared (pos 0..1)
export const HazFaros: React.FC<{ pos: number; intensidad: number }> = ({ pos, intensidad }) => {
  const x = -400 + pos * 1900;
  return (
    <g opacity={intensidad} style={{ mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id="hazF" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff4d6" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff4d6" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff4d6" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`${x - 260},300 ${x + 260},300 ${x + 520},1500 ${x - 520},1500`} fill="url(#hazF)" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={x - 300} y={400 + i * 110} width="600" height="40" fill="#000" opacity="0.35" />
      ))}
    </g>
  );
};

// ------------------------------------------------------------------ la niñera escondida, con la mano en la boca
export const NineraEscondida: React.FC<{ f: number; susto: number; id: string }> = ({ f, susto, id }) => (
  <g>
    {/* melena detrás (cabeza centrada en 540, 500) */}
    <path d="M370 470 C350 250 730 250 710 470 C730 640 740 800 720 900 C640 940 440 940 360 900 C340 800 350 640 370 470 Z" fill="#24150c" />
    <PersonaRealista id={id} x={540} y={2350} escala={3.2} ropa="#4a5664" pantalon="#222" piel="#d4a07e" pelo="#2a1810" susto={susto} f={f} />
    {/* flequillo y mechones a los lados de la cara */}
    <path d="M392 420 C410 300 680 300 690 430 C630 370 470 360 392 420 Z" fill="#24150c" />
    <path d="M392 420 C372 520 376 640 394 760 L426 760 C410 640 410 530 424 450 Z M690 430 C708 530 704 650 686 760 L654 760 C670 650 670 540 656 460 Z" fill="#24150c" />
    {/* mano tapándose la boca */}
    <ManoRealista id={`${id}Mano`} x={525 + Math.sin(f / 3) * 2} y={830} escala={0.95} giro={-6} pose="relajada" manga="#4a5664" temblor={1.5} f={f} />
  </g>
);

// destello parpadeante para que la sombra se deshaga
export const ruidoSombra = (f: number) => (random(`rs${Math.floor(f / 2)}`) > 0.5 ? 1 : 0.4);
