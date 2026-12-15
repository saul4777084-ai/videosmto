import React from 'react';
import {interpolate} from 'remotion';
import {aparece} from '../cola/hud';
import tiempos from './tiempos.json';

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si tomas el sol 15 minutos al día durante 30 días?":
 * título, hito de la línea de tiempo (5 min · 15 min · 1 noche · 1 semana · 1 mes), melatonina,
 * vitamina D, estudio citado, chips sincronizados, consejos, cierre y subtítulos palabra a palabra.
 * Valores ilustrativos salvo los del estudio.
 */

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const F = 'Poppins, sans-serif';
const CIAN = '#5ad8ff';
const AMBAR = '#ffb347';
const NARANJA = '#ff9a5a';
const VERDE = '#7dffb0';
const ROJO = '#ff5a5a';
const ORO = '#ffd23a';
const sombra = '0 3px 14px rgba(0,0,0,0.9)';

/** Segundo absoluto en que se dice una palabra (instantes de la locución). */
export const momento = (inicioFrase: string, palabra: string) => {
  const f = tiempos.frases.find((x) => x.texto.startsWith(inicioFrase));
  if (!f) throw new Error(`frase no encontrada: ${inicioFrase}`);
  const i = f.texto.toLowerCase().indexOf(palabra.toLowerCase());
  if (i < 0) throw new Error(`palabra no encontrada: ${palabra} en "${f.texto}"`);
  return f.palabras[f.texto.slice(0, i).split(' ').length - 1] ?? f.inicio;
};
export const escena = (id: string) => tiempos.escenas.find((e) => e.id === id)!;

const Caja: React.FC<{children: React.ReactNode; o: number; color: string; fondo?: string; ancho?: number; top?: number}> = ({children, o, color, fondo = 'rgba(6,10,22,0.64)', ancho = 380, top = 560}) => (
  <div style={{position: 'absolute', right: 36, top, width: ancho, padding: '16px 20px', borderRadius: 20, background: fondo, border: `2px solid ${color}66`, boxShadow: `0 0 30px ${color}33`, opacity: o, transform: `scale(${0.92 + 0.08 * o})`, transformOrigin: 'right top', fontFamily: F}}>
    {children}
  </div>
);
const Nota: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{fontWeight: 500, fontSize: 15, color: 'rgba(255,255,255,0.5)', marginTop: 8}}>{children}</div>;
const Cabecera: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{fontWeight: 700, fontSize: 22, color: '#fff', letterSpacing: 1.5}}>{children}</div>;
const Barra: React.FC<{v: number; color: string; alto?: number}> = ({v, color, alto = 14}) => (
  <div style={{height: alto, borderRadius: alto / 2, background: 'rgba(255,255,255,0.12)', marginTop: 6, overflow: 'hidden'}}>
    <div style={{width: `${Math.max(0, Math.min(1, v)) * 100}%`, height: '100%', borderRadius: alto / 2, background: color, boxShadow: `0 0 12px ${color}`}} />
  </div>
);
/** Electrocardiograma que avanza con el tiempo para unas pulsaciones dadas. */
const Ecg: React.FC<{tAbs: number; lpm: number; color?: string}> = ({tAbs, lpm, color = ROJO}) => {
  const W = 340;
  const H = 70;
  const pts: string[] = [];
  const per = 60 / lpm;
  for (let x = 0; x <= W; x += 3) {
    const tt = tAbs * 1.2 - (W - x) / 160;
    const f = (((tt % per) + per) % per) / per;
    const y = f < 0.06 ? Math.sin((f / 0.06) * Math.PI) * -0.9 : f < 0.1 ? Math.sin(((f - 0.06) / 0.04) * Math.PI) * 0.35 : f > 0.3 && f < 0.42 ? Math.sin(((f - 0.3) / 0.12) * Math.PI) * -0.22 : 0;
    pts.push(`${x},${(H / 2 + y * H * 0.5).toFixed(1)}`);
  }
  return (
    <svg width={W} height={H} style={{display: 'block', marginTop: 4}}>
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={3.5} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 5px ${color})`}} />
    </svg>
  );
};

const FUEGO = '#ffc23a';
const AMARILLO = '#ffe07a';
const VERDE2 = '#5affb0';

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{t: number}> = ({t}) => {
  const fin = momento('Vamos', 'Vamos') + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl), transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`});
  const glow = `0 0 40px rgba(255,194,58,0.6), ${sombra}`;
  return (
    <div style={{position: 'absolute', left: 20, right: 20, top: 250, textAlign: 'center', opacity: o, transform: `scale(${esc})`, fontFamily: F}}>
      <div style={{...l(0), fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: 2, textShadow: sombra}}>¿QUÉ LE PASA A TU CUERPO</div>
      <div style={{...l(1), fontWeight: 800, fontSize: 52, lineHeight: 1.15, color: '#fff', letterSpacing: 1, marginTop: 6, whiteSpace: 'nowrap', textShadow: glow}}>
        SI TOMAS <span style={{color: FUEGO}}>EL SOL 15 MINUTOS</span>
      </div>
      <div style={{...l(2), fontWeight: 800, fontSize: 64, lineHeight: 1.1, color: '#fff', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: glow}}>AL DÍA DURANTE 30 DÍAS?</div>
    </div>
  );
};

export const AvisoInicial: React.FC<{t: number}> = ({t}) => {
  const a = momento('Vamos', 'Vamos') + 0.6;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center', opacity: aparece(t, a, a + 3.0, 0.5), fontFamily: F, fontWeight: 500, fontSize: 26, color: 'rgba(255,255,255,0.8)', textShadow: sombra}}>
      Contenido educativo · plazos orientativos
    </div>
  );
};

/* ------------------------------------------------------------------ hito de la línea de tiempo */
const HITOS: {id: string; grande: string; corto: string}[] = [
  {id: 'min5', grande: '5 MINUTOS', corto: '5 min'},
  {id: 'min15', grande: '15 MINUTOS', corto: '15 min'},
  {id: 'noche1', grande: '1 NOCHE', corto: '1 noche'},
  {id: 'sem1', grande: '1 SEMANA', corto: '1 sem'},
  {id: 'mes1', grande: '1 MES', corto: '1 mes'},
];
export const Hito: React.FC<{escena: string; t: number; dur: number}> = ({escena: id, t, dur}) => {
  const k = HITOS.findIndex((h) => h.id === id);
  if (k < 0) return null;
  const o = aparece(t, 0.15, dur + 0.2, 0.45);
  const golpe = interpolate(t, [0.15, 0.45, 0.85], [1.3, 0.95, 1], cl);
  const avance = k - 1 + interpolate(t, [0.4, 1.3], [0, 1], cl);
  const W = 860;
  const paso = W / (HITOS.length - 1);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: o, fontFamily: F}}>
      <div style={{transform: `scale(${golpe})`, padding: '6px 40px', borderRadius: 18, background: 'rgba(30,20,4,0.55)', border: `2px solid ${FUEGO}66`, boxShadow: `0 0 30px ${FUEGO}33`}}>
        <div style={{fontWeight: 800, fontSize: 64, color: '#fff', letterSpacing: 4, textAlign: 'center', textShadow: `0 0 24px ${FUEGO}aa`}}>{HITOS[k].grande}</div>
      </div>
      <div style={{position: 'relative', width: W, height: 64, marginTop: 18}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: 'rgba(255,194,58,0.18)'}} />
        <div style={{position: 'absolute', left: 0, width: Math.max(0, avance) * paso, top: 9, height: 4, borderRadius: 2, background: FUEGO, boxShadow: `0 0 10px ${FUEGO}`}} />
        {HITOS.map((h, i) => {
          const on = Math.min(1, Math.max(0, avance - i + 1));
          const actual = i === k;
          return (
            <div key={h.id} style={{position: 'absolute', left: i * paso, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: actual ? 22 : 16, height: actual ? 22 : 16, marginTop: actual ? 0 : 3, borderRadius: 11, background: on > 0.5 ? FUEGO : 'rgba(255,194,58,0.25)', boxShadow: on > 0.5 ? `0 0 ${actual ? 18 : 8}px ${FUEGO}` : 'none'}} />
              <div style={{marginTop: 6, fontSize: actual ? 22 : 19, fontWeight: actual ? 800 : 600, color: actual ? '#fff' : `rgba(255,255,255,${0.4 + on * 0.25})`, whiteSpace: 'nowrap'}}>{h.corto}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ chips sincronizados con la voz */
type Chip = {txt: string; col: string; a: number};
const Chips: React.FC<{tAbs: number; lista: Chip[]; titulo: string; desde: number; hasta: number; nota?: string}> = ({tAbs, lista, titulo, desde, hasta, nota}) => {
  const on = aparece(tAbs, desde, hasta, 0.4);
  return (
    <div style={{position: 'absolute', left: 40, top: 560, display: 'flex', flexDirection: 'column', gap: 12, fontFamily: F, opacity: on}}>
      <div style={{fontWeight: 800, fontSize: 32, color: '#fff', textShadow: sombra}}>{titulo}</div>
      {lista.map((it) => {
        const o = interpolate(tAbs, [it.a - 0.15, it.a + 0.15], [0, 1], cl);
        const s = interpolate(tAbs, [it.a - 0.15, it.a + 0.1, it.a + 0.3], [0.7, 1.08, 1], cl);
        return (
          <div key={it.txt} style={{opacity: o, transform: `scale(${s})`, transformOrigin: 'left center', display: 'flex', alignItems: 'center', gap: 12, padding: '9px 18px 9px 12px', borderRadius: 30, background: 'rgba(3,10,24,0.62)', border: `2px solid ${it.col}99`, boxShadow: `0 0 18px ${it.col}44`, alignSelf: 'flex-start'}}>
            <div style={{width: 16, height: 16, borderRadius: 8, background: it.col, boxShadow: `0 0 12px ${it.col}`}} />
            <div style={{fontWeight: 700, fontSize: 28, color: '#fff'}}>{it.txt}</div>
          </div>
        );
      })}
      {nota && <div style={{fontWeight: 500, fontSize: 18, color: 'rgba(255,255,255,0.62)', maxWidth: 420, marginTop: 4}}>{nota}</div>}
    </div>
  );
};

/* ------------------------------------------------------------------ 5 minutos */
const SOL = '#ffc23a';
const UVB = '#b07aff';
const VITD = '#ffe04a';
const MELA = '#ffb050';
const SERO = '#ff7ab8';
const RELOJ = '#7ae8ff';

export const LuzOjos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Entra por los ojos', col: SOL, a: momento('5 minutos', 'ojos')},
    {txt: 'Llega al reloj interno', col: RELOJ, a: momento('5 minutos', 'reloj')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="La luz del día" desde={momento('5 minutos', 'luz') - 0.3} hasta={momento('Le dice', 'Le') - 0.2} />;
};

export const PanelMelatonina: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('Le dice', 'Le') - 0.3;
  const o = aparece(tAbs, a, escena('min5').fin + 0.2, 0.4);
  const di = interpolate(tAbs, [momento('Le dice', 'día') - 0.3, momento('Le dice', 'día') + 0.3], [0, 1], cl);
  const k = interpolate(tAbs, [momento('Le dice', 'melatonina') - 0.3, momento('Le dice', 'melatonina') + 1.2], [0, 1], cl);
  const de = interpolate(tAbs, [momento('Le dice', 'despejas') - 0.3, momento('Le dice', 'despejas') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={MELA}>
      <Cabecera>MELATONINA</Cabecera>
      <div style={{opacity: di, fontWeight: 800, fontSize: 40, color: '#fff', marginTop: 4, textShadow: `0 0 22px ${SOL}`}}>☀ Es de día</div>
      <Barra v={0.8 - k * 0.68} color={MELA} alto={16} />
      <div style={{fontSize: 22, fontWeight: 700, color: '#ffe0c0', marginTop: 6}}>{k > 0.5 ? '↓ La hormona del sueño baja' : 'Hormona del sueño'}</div>
      <div style={{opacity: de, marginTop: 10, fontSize: 24, fontWeight: 800, color: '#7dffb0'}}>✓ Te despejas</div>
      <Nota>Valores ilustrativos</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 15 minutos */
export const PanelUVB: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('15 minutos', 'rayos') - 0.4;
  const o = aparece(tAbs, a, momento('Después, tu hígado', 'Después') - 0.25, 0.4);
  const k = interpolate(tAbs, [momento('15 minutos', 'vitamina') - 0.3, momento('15 minutos', 'vitamina') + 1.2], [0, 1], cl);
  return (
    <Caja o={o} color={UVB}>
      <Cabecera>RAYOS UVB EN LA PIEL</Cabecera>
      <div style={{fontWeight: 800, fontSize: 46, color: '#fff', lineHeight: 1.1, marginTop: 4, textShadow: `0 0 22px ${VITD}`}}>{k > 0.3 ? 'Vitamina D ↑' : 'UVB →'}</div>
      <Barra v={0.1 + k * 0.6} color={VITD} alto={16} />
      <Nota>La piel la fabrica a partir del colesterol que contiene</Nota>
    </Caja>
  );
};

export const PanelActiva: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('Después, tu hígado', 'Después') - 0.3;
  const o = aparece(tAbs, a, escena('min15').fin + 0.2, 0.4);
  const pasos = [
    {txt: 'Piel', a: a},
    {txt: 'Hígado', a: momento('Después, tu hígado', 'hígado')},
    {txt: 'Riñones', a: momento('Después, tu hígado', 'riñones')},
    {txt: 'Forma activa', a: momento('Después, tu hígado', 'activa')},
  ];
  return (
    <Caja o={o} color={VITD} ancho={330}>
      <Cabecera>VITAMINA D</Cabecera>
      {pasos.map((p, i) => {
        const on = interpolate(tAbs, [p.a - 0.2, p.a + 0.2], [0, 1], cl);
        const col = i === 3 ? '#ffffff' : VITD;
        return (
          <div key={p.txt}>
            {i > 0 && <div style={{marginLeft: 9, width: 4, height: 14, background: on > 0.5 ? col : 'rgba(255,255,255,0.15)', boxShadow: on > 0.5 ? `0 0 8px ${col}` : 'none'}} />}
            <div style={{display: 'flex', alignItems: 'center', gap: 12, opacity: 0.35 + on * 0.65}}>
              <div style={{width: 22, height: 22, borderRadius: 11, background: on > 0.5 ? col : 'rgba(255,255,255,0.15)', boxShadow: on > 0.5 ? `0 0 14px ${col}` : 'none'}} />
              <div style={{fontWeight: 800, fontSize: 30, color: '#fff'}}>{p.txt}</div>
            </div>
          </div>
        );
      })}
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 noche */
/** Melatonina por la noche: con luz por la mañana, sube antes (esquema). */
export const PanelNoche: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('noche1');
  const o = aparece(tAbs, e.inicio + 0.6, e.fin + 0.2, 0.4);
  const k1 = interpolate(tAbs, [e.inicio + 0.8, momento('1 noche', 'melatonina')], [0, 1], cl);
  const k2 = interpolate(tAbs, [momento('1 noche', 'melatonina') - 0.2, momento('1 noche', 'dormirte') + 0.5], [0, 1], cl);
  const W = 360;
  const H = 120;
  const curva = (centro: number, lim: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 60 * lim; i++) {
      const x = i / 60;
      const y = 0.08 + 0.8 / (1 + Math.exp(-(x - centro) * 16));
      pts.push(`${(x * W).toFixed(1)},${(H - y * H).toFixed(1)}`);
    }
    return pts.join(' ');
  };
  return (
    <Caja o={o} color={MELA} ancho={410}>
      <Cabecera>MELATONINA POR LA NOCHE</Cabecera>
      <svg width={W} height={H + 26} style={{display: 'block', marginTop: 10}}>
        <line x1={0} y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
        {k1 > 0 && <polyline points={curva(0.62, k1)} fill="none" stroke="rgba(170,180,255,0.9)" strokeWidth={4} strokeDasharray="8 6" />}
        {k2 > 0 && <polyline points={curva(0.42, k2)} fill="none" stroke={MELA} strokeWidth={5} style={{filter: `drop-shadow(0 0 6px ${MELA})`}} />}
        <text x={0} y={H + 20} fill="rgba(255,255,255,0.6)" fontSize={15} fontFamily={F}>tarde</text>
        <text x={W} y={H + 20} fill="rgba(255,255,255,0.6)" fontSize={15} fontFamily={F} textAnchor="end">noche</text>
      </svg>
      <div style={{display: 'flex', gap: 16, marginTop: 4, fontSize: 19, fontWeight: 700}}>
        <span style={{color: '#aab4ff', opacity: 0.4 + k1 * 0.6}}>- - Sin sol</span>
        <span style={{color: MELA, opacity: 0.3 + k2 * 0.7}}>■ Con sol por la mañana</span>
      </div>
      <Nota>Esquema ilustrativo</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 semana */
export const PanelLambert: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('1 semana', 'estudio') - 0.3;
  const o = aparece(tAbs, a, momento('Es un mensajero', 'Es') - 0.25, 0.4);
  const n = interpolate(tAbs, [momento('1 semana', 'serotonina') - 0.3, momento('1 semana', 'serotonina') + 0.6], [0, 1], cl);
  const s = interpolate(tAbs, [momento('1 semana', 'mayor') - 0.3, momento('1 semana', 'sol') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={SERO} ancho={410}>
      <Cabecera>SEROTONINA QUE SALE DEL CEREBRO</Cabecera>
      <div style={{marginTop: 10, fontSize: 22, fontWeight: 700, color: '#fff', opacity: 0.3 + n * 0.7}}>☁ Días con poco sol</div>
      <Barra v={0.38 * n} color="#aab4ff" alto={16} />
      <div style={{marginTop: 10, fontSize: 22, fontWeight: 700, color: '#fff', opacity: 0.3 + s * 0.7}}>☀ Días con más horas de sol</div>
      <Barra v={0.38 * n + 0.42 * s} color={SERO} alto={16} />
      <Nota>Esquema · Lambert y col., Lancet 2002</Nota>
    </Caja>
  );
};

export const Animo: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Mensajero químico', col: SERO, a: momento('Es un mensajero', 'mensajero')},
    {txt: 'Relacionado con el ánimo', col: '#ffd0e8', a: momento('Es un mensajero', 'ánimo')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Serotonina" desde={momento('Es un mensajero', 'Es') - 0.2} hasta={escena('sem1').fin + 0.1} />;
};

/* ------------------------------------------------------------------ 1 mes */
export const Calcio: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Más calcio absorbido', col: '#f4f4ff', a: momento('1 mes', 'calcio')},
    {txt: 'Huesos fuertes', col: VITD, a: momento('Y ese calcio', 'huesos')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Con vitamina D" desde={momento('1 mes', 'vitamina') - 0.3} hasta={momento('Cuánta vitamina', 'Cuánta') - 0.2} />;
};

export const Factores: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'La hora', col: SOL, a: momento('Cuánta vitamina', 'hora')},
    {txt: 'La estación', col: '#7ae8ff', a: momento('Cuánta vitamina', 'estación')},
    {txt: 'Tu tipo de piel', col: '#ffb08a', a: momento('Cuánta vitamina', 'piel')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Depende de" desde={momento('Cuánta vitamina', 'Cuánta') - 0.2} hasta={escena('mes1').fin + 0.1} nota="Y de dónde vives" />;
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const fin = momento('¿Cuándo fue', '¿Cuándo') - 0.2;
  const items = [
    {txt: 'No te quemes', a: momento('Pero no te quemes', 'quemes'), col: ROJO},
    {txt: 'Nunca mires al sol', a: momento('Nunca mires', 'mires'), col: SOL},
    {txt: 'Más tiempo: protégete', a: momento('Nunca mires', 'protégete'), col: '#7dffb0'},
  ];
  return (
    <div style={{position: 'absolute', left: 20, right: 20, top: 560, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', fontFamily: F}}>
      {items.map((it) => {
        const o = aparece(tAbs, it.a - 0.2, fin, 0.35);
        return (
          <div key={it.txt} style={{opacity: o, transform: `translateY(${(1 - o) * 16}px)`, display: 'flex', alignItems: 'center', gap: 14, padding: '12px 24px', borderRadius: 34, background: 'rgba(6,8,18,0.66)', border: `2px solid ${it.col}aa`, boxShadow: `0 0 22px ${it.col}44`}}>
            <div style={{width: 18, height: 18, borderRadius: 9, background: it.col, boxShadow: `0 0 12px ${it.col}`}} />
            <div style={{fontWeight: 700, fontSize: 30, color: '#fff', whiteSpace: 'nowrap'}}>{it.txt}</div>
          </div>
        );
      })}
    </div>
  );
};

export const Cierre: React.FC<{t: number; dur: number}> = ({t, dur}) => {
  const a = momento('¿Cuándo fue', '¿Cuándo') - escena('final').inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 1.2, dur + 1, 0.7);
  const sh = '0 0 44px rgba(255,194,58,0.7), 0 6px 20px rgba(0,0,0,0.85)';
  return (
    <>
      <div style={{position: 'absolute', left: 30, right: 30, top: 250, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: F}}>
        <div style={{fontWeight: 600, fontSize: 40, color: '#fff0d0', letterSpacing: 3, textShadow: sombra}}>Y TÚ…</div>
        <div style={{fontWeight: 800, fontSize: 72, lineHeight: 1.05, color: '#fff', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: sh}}>¿CUÁNDO SALISTE</div>
        <div style={{fontWeight: 800, fontSize: 72, lineHeight: 1.05, color: FUEGO, letterSpacing: 2, whiteSpace: 'nowrap', textShadow: sh}}>AL SOL?</div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 590, textAlign: 'center', opacity: o2, fontFamily: F, fontWeight: 500, fontSize: 25, color: 'rgba(255,255,255,0.82)', lineHeight: 1.35, textShadow: sombra}}>
        Contenido educativo. Evita quemarte;
        <br />
        con dudas sobre tu piel o tu vitamina D,
        <br />
        consulta con un profesional.
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ subtítulos */
const CLAVE = /^(sol|15|minutos|30|días|5|luz|ojos|reloj|cerebro|día|melatonina|sueño|despejas|ultravioleta|piel|vitamina|hígado|riñones|activa|noche|antes|dormirte|semana|estudio|serotonina|mensajero|ánimo|mes|intestino|calcio|huesos|hora|estación|quemes|daña|cáncer|mires|protégete)/i;
export const Subtitulos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const s = tiempos.subtitulos.find((x) => tAbs >= x.inicio - 0.05 && tAbs < x.fin + 0.1);
  if (!s) return null;
  const fin = Math.max(s.fin, s.inicio + 0.12);
  const o = interpolate(tAbs, [s.inicio - 0.05, s.inicio + 0.06, fin, fin + 0.1], [0, 1, 1, 0], cl);
  const pop = interpolate(tAbs, [s.inicio - 0.05, s.inicio + 0.12], [0.9, 1], cl);
  const palabras = s.texto.split(' ');
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1330, display: 'flex', justifyContent: 'center', opacity: o, transform: `scale(${pop})`}}>
      <div style={{padding: '12px 26px', borderRadius: 18, background: 'rgba(0,0,0,0.45)', fontFamily: F, fontWeight: 800, fontSize: 54, lineHeight: 1.16, textAlign: 'center', color: '#fff', textShadow: '0 3px 10px rgba(0,0,0,0.95)'}}>
        {palabras.map((p, i) => {
          const dicha = tAbs >= s.palabras[i];
          const clave = CLAVE.test(p.replace(/^[¿(«]/, ''));
          return (
            <span key={i} style={{color: dicha ? (clave ? ORO : '#ffffff') : 'rgba(255,255,255,0.5)'}}>
              {p}
              {i < palabras.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};
