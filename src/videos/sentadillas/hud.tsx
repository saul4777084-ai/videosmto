import React from 'react';
import {interpolate} from 'remotion';
import {aparece} from '../cola/hud';
import tiempos from './tiempos.json';

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si haces 20 sentadillas al día durante 30 días?":
 * título, hito de la línea de tiempo (×1 · ×20 · 1 día · 1 semana · 1 mes), la orden del cerebro,
 * pulso, glucosa, agujetas, esfuerzo, fuerza, estudio citado, chips sincronizados, consejos,
 * cierre y subtítulos palabra a palabra. Valores ilustrativos salvo los del estudio.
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

const FUEGO = '#ff9a3a';
const AMARILLO = '#ffe07a';
const VERDE2 = '#5affb0';

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{t: number}> = ({t}) => {
  const fin = momento('Vamos', 'Vamos') + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl), transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`});
  const glow = `0 0 40px rgba(255,154,58,0.6), ${sombra}`;
  return (
    <div style={{position: 'absolute', left: 20, right: 20, top: 250, textAlign: 'center', opacity: o, transform: `scale(${esc})`, fontFamily: F}}>
      <div style={{...l(0), fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: 2, textShadow: sombra}}>¿QUÉ LE PASA A TU CUERPO</div>
      <div style={{...l(1), fontWeight: 800, fontSize: 60, lineHeight: 1.15, color: '#fff', letterSpacing: 1, marginTop: 6, whiteSpace: 'nowrap', textShadow: glow}}>
        SI HACES <span style={{color: FUEGO}}>20 SENTADILLAS</span>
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
  {id: 'rep1', grande: '1 SENTADILLA', corto: '×1'},
  {id: 'rep20', grande: '20 SENTADILLAS', corto: '×20'},
  {id: 'dia1', grande: '1 DÍA', corto: '1 día'},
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
      <div style={{transform: `scale(${golpe})`, padding: '6px 40px', borderRadius: 18, background: 'rgba(30,14,4,0.55)', border: `2px solid ${FUEGO}66`, boxShadow: `0 0 30px ${FUEGO}33`}}>
        <div style={{fontWeight: 800, fontSize: 64, color: '#fff', letterSpacing: 4, textAlign: 'center', textShadow: `0 0 24px ${FUEGO}aa`}}>{HITOS[k].grande}</div>
      </div>
      <div style={{position: 'relative', width: W, height: 64, marginTop: 18}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: 'rgba(255,154,58,0.18)'}} />
        <div style={{position: 'absolute', left: 0, width: Math.max(0, avance) * paso, top: 9, height: 4, borderRadius: 2, background: FUEGO, boxShadow: `0 0 10px ${FUEGO}`}} />
        {HITOS.map((h, i) => {
          const on = Math.min(1, Math.max(0, avance - i + 1));
          const actual = i === k;
          return (
            <div key={h.id} style={{position: 'absolute', left: i * paso, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: actual ? 22 : 16, height: actual ? 22 : 16, marginTop: actual ? 0 : 3, borderRadius: 11, background: on > 0.5 ? FUEGO : 'rgba(255,154,58,0.25)', boxShadow: on > 0.5 ? `0 0 ${actual ? 18 : 8}px ${FUEGO}` : 'none'}} />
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

/* ------------------------------------------------------------------ 1 sentadilla */
/** La orden del cerebro: cuatro pasos que se encienden al ritmo de la voz. */
export const PanelOrden: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('1 sentadilla', 'cerebro') - 0.4;
  const fin = momento('Tus cuádriceps', 'Tus') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const pasos = [
    {txt: 'Cerebro', pal: 'cerebro'},
    {txt: 'Médula', pal: 'señal'},
    {txt: 'Nervios', pal: 'nervios'},
    {txt: 'Músculos', pal: 'contraen'},
  ];
  return (
    <Caja o={o} color={AMARILLO} ancho={330}>
      <Cabecera>LA ORDEN</Cabecera>
      {pasos.map((p, i) => {
        const on = interpolate(tAbs, [momento('1 sentadilla', p.pal) - 0.2, momento('1 sentadilla', p.pal) + 0.2], [0, 1], cl);
        const col = i === 3 ? FUEGO : AMARILLO;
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
      <Nota>En milésimas de segundo</Nota>
    </Caja>
  );
};

export const Cuadriceps: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Cuádriceps', col: FUEGO, a: momento('Tus cuádriceps', 'cuádriceps')},
    {txt: 'Glúteos', col: FUEGO, a: momento('Tus cuádriceps', 'glúteos')},
    {txt: 'Casi todo el trabajo', col: ORO, a: momento('Tus cuádriceps', 'trabajo')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Los que más trabajan" desde={momento('Tus cuádriceps', 'Tus') - 0.1} hasta={escena('rep1').fin + 0.1} />;
};

/* ------------------------------------------------------------------ 20 sentadillas */
export const PanelPulso: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('20 sentadillas', 'corazón') - 0.4;
  const fin = momento('Y tus músculos', 'Y') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const r = momento('20 sentadillas', 'rápido');
  const lpm = Math.round(interpolate(tAbs, [r - 0.6, r + 1.6], [72, 120], cl));
  const pi = interpolate(tAbs, [momento('20 sentadillas', 'piernas') - 0.3, momento('20 sentadillas', 'piernas') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={ROJO}>
      <Cabecera>PULSO</Cabecera>
      <div style={{fontWeight: 800, fontSize: 60, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${ROJO}`}}>
        {lpm}
        <span style={{fontSize: 28}}> lpm</span>
      </div>
      <Ecg tAbs={tAbs} lpm={lpm} />
      <div style={{opacity: pi, marginTop: 8, fontSize: 22, fontWeight: 700, color: '#ffd0d0'}}>↑ Más sangre a las piernas</div>
      <Nota>Valores ilustrativos</Nota>
    </Caja>
  );
};

export const PanelGlucosa: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('rep20');
  const a = momento('Y tus músculos', 'absorben') - 0.4;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const k = interpolate(tAbs, [momento('Y tus músculos', 'azúcar') - 0.3, momento('Y tus músculos', 'azúcar') + 1.5], [0, 1], cl);
  const ins = interpolate(tAbs, [momento('Y tus músculos', 'insulina') - 0.3, momento('Y tus músculos', 'insulina') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={CIAN}>
      <Cabecera>AZÚCAR EN SANGRE</Cabecera>
      <div style={{fontWeight: 800, fontSize: 52, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${CIAN}`}}>{k > 0.5 ? '↓ baja' : 'entra al músculo'}</div>
      <Barra v={1 - k * 0.4} color={CIAN} alto={16} />
      <div style={{opacity: ins, marginTop: 10, fontSize: 22, fontWeight: 700, color: '#d8fff4'}}>✓ Sin necesitar insulina</div>
      <Nota>Al contraerse, el músculo abre sus «puertas» a la glucosa</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 día */
export const Agujetas: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Agujetas', col: ROJO, a: momento('1 día', 'agujetas')},
    {txt: 'Microrroturas en las fibras', col: NARANJA, a: momento('1 día', 'roturas')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Al día siguiente" desde={momento('1 día', '1') - 0.2} hasta={momento('No es ácido', 'No') - 0.2} nota="Suelen notarse entre 24 y 72 horas después" />;
};

export const PanelRepara: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('dia1');
  const a = momento('No es ácido', 'No') - 0.3;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const tacha = interpolate(tAbs, [momento('No es ácido', 'láctico') - 0.1, momento('No es ácido', 'láctico') + 0.4], [0, 1], cl);
  const re = interpolate(tAbs, [momento('No es ácido', 'reparando') - 0.2, momento('No es ácido', 'reparando') + 0.3], [0, 1], cl);
  const fu = interpolate(tAbs, [momento('No es ácido', 'fuertes') - 0.2, momento('No es ácido', 'fuertes') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={VERDE2}>
      <Cabecera>¿LA CAUSA?</Cabecera>
      <div style={{position: 'relative', display: 'inline-block', marginTop: 6, fontWeight: 800, fontSize: 34, color: tacha > 0.5 ? 'rgba(255,255,255,0.55)' : '#fff'}}>
        Ácido láctico
        <div style={{position: 'absolute', left: -4, top: '52%', height: 5, width: `${tacha * 106}%`, background: ROJO, borderRadius: 3, boxShadow: `0 0 10px ${ROJO}`}} />
      </div>
      <div style={{opacity: re, marginTop: 12, fontSize: 26, fontWeight: 800, color: VERDE2}}>✓ Reparación</div>
      <div style={{opacity: fu, marginTop: 6, fontSize: 24, fontWeight: 700, color: '#d8fff0'}}>Fibras más fuertes</div>
      <Nota>El ácido láctico se elimina en poco tiempo</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 semana */
export const PanelEsfuerzo: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = escena('sem1').inicio + 0.6;
  const fin = momento('Tu cerebro aprende', 'Tu') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const k = interpolate(tAbs, [momento('1 semana', 'cuestan') - 0.3, momento('1 semana', 'menos') + 0.5], [0, 1], cl);
  return (
    <Caja o={o} color={VERDE2}>
      <Cabecera>ESFUERZO</Cabecera>
      <div style={{marginTop: 10, fontSize: 22, fontWeight: 700, color: 'rgba(255,255,255,0.8)'}}>Día 1</div>
      <Barra v={0.9} color={NARANJA} alto={16} />
      <div style={{marginTop: 10, fontSize: 22, fontWeight: 700, color: '#fff', opacity: 0.4 + k * 0.6}}>Semana 1</div>
      <Barra v={0.9 - k * 0.38} color={VERDE2} alto={16} />
      <Nota>Valores ilustrativos</Nota>
    </Caja>
  );
};

export const Aprende: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Aprende el movimiento', col: AMARILLO, a: momento('Tu cerebro aprende', 'aprende')},
    {txt: 'Más fibras a la vez', col: FUEGO, a: momento('Tu cerebro aprende', 'fibras')},
    {txt: 'Mejor coordinación', col: VERDE2, a: momento('Tu cerebro aprende', 'coordinación')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Tu cerebro" desde={momento('Tu cerebro aprende', 'Tu') - 0.1} hasta={escena('sem1').fin + 0.1} />;
};

/* ------------------------------------------------------------------ 1 mes */
export const PanelFuerza: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = escena('mes1').inicio + 0.6;
  const fin = momento('Un estudio', 'Un') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const k = interpolate(tAbs, [momento('1 mes', 'fuerza') - 0.4, momento('1 mes', 'fuerza') + 1.0], [0, 1], cl);
  const es = interpolate(tAbs, [momento('1 mes', 'escaleras') - 0.2, momento('1 mes', 'escaleras') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={FUEGO}>
      <Cabecera>FUERZA EN LAS PIERNAS</Cabecera>
      <div style={{fontWeight: 800, fontSize: 56, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${FUEGO}`}}>↑ sube</div>
      <Barra v={0.45 + k * 0.4} color={FUEGO} alto={16} />
      <div style={{opacity: es, marginTop: 10, fontSize: 22, fontWeight: 700, color: '#ffe8d0'}}>✓ Subir escaleras cuesta menos</div>
      <Nota>Valores ilustrativos</Nota>
    </Caja>
  );
};

/** Estudio: de dónde sale la fuerza ganada semana a semana (nervios primero, músculo después). */
export const PanelEstudio: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('Un estudio', 'estudio') - 0.3;
  const fin = momento('Y la carga', 'Y') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const nv = interpolate(tAbs, [momento('Un estudio', 'primeras') - 0.3, momento('Un estudio', 'nervioso') + 0.3], [0, 1], cl);
  const cr = interpolate(tAbs, [momento('Un estudio', 'crecer') - 0.6, momento('Un estudio', 'crecer') + 0.8], [0, 1], cl);
  const W = 360;
  const H = 150;
  const semanas = [1, 2, 3, 4, 5, 6, 7, 8];
  // fracción de la fuerza ganada que se debe a los nervios (esquema del estudio)
  const neural = (s: number) => Math.max(0.2, 0.92 - (s - 1) * 0.11);
  const total = (s: number) => 0.18 + s * 0.1;
  return (
    <Caja o={o} color={AMARILLO} ancho={410}>
      <Cabecera>DE DÓNDE SALE LA FUERZA</Cabecera>
      <svg width={W} height={H + 26} style={{display: 'block', marginTop: 10}}>
        {semanas.map((s, i) => {
          const x = 8 + i * (W - 16) / 8;
          const w = (W - 16) / 8 - 8;
          const h = total(s) * H;
          const hn = h * neural(s);
          const hm = h - hn;
          return (
            <g key={s}>
              <rect x={x} y={H - hn * nv} width={w} height={hn * nv} rx={3} fill={AMARILLO} opacity={0.9} />
              <rect x={x} y={H - hn * nv - hm * cr} width={w} height={hm * cr} rx={3} fill={FUEGO} opacity={0.95} />
              <text x={x + w / 2} y={H + 20} fill="rgba(255,255,255,0.6)" fontSize={15} fontFamily={F} textAnchor="middle">
                {s}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{display: 'flex', gap: 16, marginTop: 4, fontSize: 20, fontWeight: 700}}>
        <span style={{color: AMARILLO, opacity: 0.4 + nv * 0.6}}>■ Nervios</span>
        <span style={{color: FUEGO, opacity: 0.4 + cr * 0.6}}>■ Músculo</span>
        <span style={{color: 'rgba(255,255,255,0.6)'}}>semanas</span>
      </div>
      <Nota>Esquema · Moritani y deVries, Am J Phys Med 1979</Nota>
    </Caja>
  );
};

export const Huesos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Huesos fuertes', col: '#fff2d0', a: momento('Y la carga', 'huesos')},
    {txt: 'Rodillas mejor sujetas', col: VERDE2, a: momento('Y la carga', 'rodillas')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Con la carga" desde={momento('Y la carga', 'Y') - 0.1} hasta={escena('mes1').fin + 0.1} />;
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const fin = momento('¿Cuántas sentadillas', '¿Cuántas') - 0.2;
  const items = [
    {txt: 'Baja despacio', a: momento('Baja despacio', 'despacio'), col: FUEGO},
    {txt: 'Espalda recta y talones abajo', a: momento('Baja despacio', 'talones'), col: VERDE2},
    {txt: '¿Lesión o dolor? Consulta antes', a: momento('Si tienes una lesión', 'lesión'), col: AMBAR},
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
  const a = momento('¿Cuántas sentadillas', '¿Cuántas') - escena('final').inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 1.4, dur + 1, 0.7);
  const sh = '0 0 44px rgba(255,154,58,0.7), 0 6px 20px rgba(0,0,0,0.85)';
  return (
    <>
      <div style={{position: 'absolute', left: 30, right: 30, top: 250, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: F}}>
        <div style={{fontWeight: 600, fontSize: 40, color: '#ffe8d0', letterSpacing: 3, textShadow: sombra}}>Y TÚ…</div>
        <div style={{fontWeight: 800, fontSize: 76, lineHeight: 1.05, color: '#fff', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: sh}}>¿CUÁNTAS</div>
        <div style={{fontWeight: 800, fontSize: 76, lineHeight: 1.05, color: FUEGO, letterSpacing: 2, whiteSpace: 'nowrap', textShadow: sh}}>HARÍAS HOY?</div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 590, textAlign: 'center', opacity: o2, fontFamily: F, fontWeight: 500, fontSize: 25, color: 'rgba(255,255,255,0.82)', lineHeight: 1.35, textShadow: sombra}}>
        Contenido educativo. Si tienes una lesión
        <br />
        o te duelen las rodillas, consulta antes
        <br />
        con un profesional.
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ subtítulos */
const CLAVE = /^(20|sentadillas?|30|días|1|cerebro|señal|nervios|músculos|contraen|cuádriceps|glúteos|trabajo|corazón|rápido|sangre|piernas|azúcar|insulina|día|agujetas|roturas|fibras|ácido|láctico|reparando|fuertes|semana|menos|aprende|coordinación|mes|fuerza|escaleras|estudio|nervioso|crecer|huesos|rodillas|despacio|recta|talones|lesión|profesional)/i;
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
