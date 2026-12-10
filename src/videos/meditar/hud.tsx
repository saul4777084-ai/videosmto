import React from 'react';
import {interpolate} from 'remotion';
import {aparece} from '../cola/hud';
import tiempos from './tiempos.json';

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si meditas 10 minutos al día durante 30 días?":
 * título, hito de la línea de tiempo (1 min · 10 min · 1 día · 1 semana · 1 mes), respiración,
 * pulso, modo alerta/descanso, chips sincronizados, hábito de 30 días, estudio citado, consejos,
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

const TURQ = '#7dffd8';
const VIOLETA = '#b08aff';

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{t: number}> = ({t}) => {
  const fin = momento('Vamos', 'Vamos') + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl), transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`});
  return (
    <div style={{position: 'absolute', left: 20, right: 20, top: 250, textAlign: 'center', opacity: o, transform: `scale(${esc})`, fontFamily: F}}>
      <div style={{...l(0), fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: 2, textShadow: sombra}}>¿QUÉ LE PASA A TU CUERPO</div>
      <div style={{...l(1), fontWeight: 800, fontSize: 58, lineHeight: 1.15, color: '#fff', letterSpacing: 1, marginTop: 6, whiteSpace: 'nowrap', textShadow: `0 0 40px rgba(125,255,216,0.6), ${sombra}`}}>
        SI <span style={{color: TURQ}}>MEDITAS</span> 10 MIN AL DÍA
      </div>
      <div style={{...l(2), fontWeight: 800, fontSize: 84, lineHeight: 1.08, color: '#fff', letterSpacing: 3, whiteSpace: 'nowrap', textShadow: `0 0 50px rgba(125,255,216,0.6), ${sombra}`}}>DURANTE 30 DÍAS?</div>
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
  {id: 'min1', grande: '1 MINUTO', corto: '1 min'},
  {id: 'min10', grande: '10 MINUTOS', corto: '10 min'},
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
      <div style={{transform: `scale(${golpe})`, padding: '6px 40px', borderRadius: 18, background: 'rgba(4,24,22,0.55)', border: `2px solid ${TURQ}66`, boxShadow: `0 0 30px ${TURQ}33`}}>
        <div style={{fontWeight: 800, fontSize: 70, color: '#fff', letterSpacing: 5, textAlign: 'center', textShadow: `0 0 24px ${TURQ}aa`}}>{HITOS[k].grande}</div>
      </div>
      <div style={{position: 'relative', width: W, height: 64, marginTop: 18}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: 'rgba(125,255,216,0.18)'}} />
        <div style={{position: 'absolute', left: 0, width: Math.max(0, avance) * paso, top: 9, height: 4, borderRadius: 2, background: TURQ, boxShadow: `0 0 10px ${TURQ}`}} />
        {HITOS.map((h, i) => {
          const on = Math.min(1, Math.max(0, avance - i + 1));
          const actual = i === k;
          return (
            <div key={h.id} style={{position: 'absolute', left: i * paso, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: actual ? 22 : 16, height: actual ? 22 : 16, marginTop: actual ? 0 : 3, borderRadius: 11, background: on > 0.5 ? TURQ : 'rgba(125,255,216,0.25)', boxShadow: on > 0.5 ? `0 0 ${actual ? 18 : 8}px ${TURQ}` : 'none'}} />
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

/* ------------------------------------------------------------------ 1 minuto: respiración y pulso */
export const PanelRespira: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('1 minuto', 'respiras') - 0.4;
  const fin = momento('El nervio vago', 'El') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const rpm = Math.round(interpolate(tAbs, [momento('1 minuto', 'despacio') - 0.5, momento('1 minuto', 'lenta') + 1.0], [15, 6], cl));
  const k = interpolate(tAbs, [momento('1 minuto', 'profunda') - 0.2, momento('1 minuto', 'profunda') + 0.4], [0, 1], cl);
  return (
    <Caja o={o} color={TURQ}>
      <Cabecera>RESPIRACIONES</Cabecera>
      <div style={{fontWeight: 800, fontSize: 60, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${TURQ}`}}>
        {rpm}
        <span style={{fontSize: 26}}> por minuto</span>
      </div>
      <Barra v={rpm / 16} color={TURQ} alto={16} />
      <div style={{opacity: k, marginTop: 10, fontSize: 22, fontWeight: 700, color: '#d8fff4'}}>✓ Lenta y profunda</div>
      <Nota>Valores ilustrativos</Nota>
    </Caja>
  );
};

export const PanelPulso: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('min1');
  const a = momento('El nervio vago', 'vago') - 0.4;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const v = interpolate(tAbs, [momento('El nervio vago', 'vago') - 0.3, momento('El nervio vago', 'vago') + 0.4], [0, 1], cl);
  const b = momento('El nervio vago', 'bajar');
  const lpm = Math.round(interpolate(tAbs, [b - 0.6, b + 1.4], [76, 64], cl));
  return (
    <Caja o={o} color={ROJO}>
      <Cabecera>PULSO</Cabecera>
      <div style={{fontWeight: 800, fontSize: 60, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${ROJO}`}}>
        {lpm}
        <span style={{fontSize: 28}}> lpm</span>
      </div>
      <Ecg tAbs={tAbs} lpm={lpm} />
      <div style={{opacity: v, marginTop: 8, fontSize: 22, fontWeight: 700, color: ORO}}>Nervio vago: señal de calma</div>
      <Nota>Valores ilustrativos</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 10 minutos: alerta → descanso */
export const PanelModo: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('10 minutos', 'cuerpo') - 0.4;
  const fin = momento('Tu sistema de alarma', 'Tu') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const k = interpolate(tAbs, [momento('10 minutos', 'descanso') - 0.3, momento('10 minutos', 'descanso') + 0.4], [0, 1], cl);
  const fila = (txt: string, col: string, on: number) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 10, opacity: 0.35 + on * 0.65}}>
      <div style={{width: 22, height: 22, borderRadius: 11, background: on > 0.5 ? col : 'rgba(255,255,255,0.15)', boxShadow: on > 0.5 ? `0 0 14px ${col}` : 'none'}} />
      <div style={{fontWeight: 800, fontSize: 30, color: on > 0.5 ? '#fff' : 'rgba(255,255,255,0.6)'}}>{txt}</div>
    </div>
  );
  return (
    <Caja o={o} color={k > 0.5 ? TURQ : NARANJA}>
      <Cabecera>TU CUERPO EN…</Cabecera>
      {fila('Modo alerta', NARANJA, 1 - k)}
      {fila('Modo descanso', TURQ, k)}
      <Nota>Del «lucha o huye» al «descansa y repara»</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ chips de cada momento */
export const Alarma: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'La alarma se calma', col: TURQ, a: momento('Tu sistema de alarma', 'calma')},
    {txt: 'Músculos relajados', col: VERDE, a: momento('Tu sistema de alarma', 'músculos')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Sistema de alarma" desde={momento('Tu sistema de alarma', 'Tu') - 0.1} hasta={escena('min10').fin + 0.1} nota="Zonas del cerebro que detectan peligro" />;
};

export const Claridad: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Mente más clara', col: ORO, a: momento('1 día', 'clara')},
    {txt: 'Más tranquilidad', col: TURQ, a: momento('1 día', 'tranquilas')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Lo que cuentan" desde={momento('1 día', 'Muchas') - 0.3} hasta={momento('Tus pensamientos', 'Tus') - 0.2} nota="Sensación personal: no le pasa igual a todo el mundo" />;
};

export const Pensamientos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Los pensamientos vienen…', col: VIOLETA, a: momento('Tus pensamientos', 'siguen')},
    {txt: '…y se van', col: TURQ, a: momento('Tus pensamientos', 'arrastran')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Tu mente" desde={momento('Tus pensamientos', 'Tus') - 0.1} hasta={escena('dia1').fin + 0.1} />;
};

export const Sueno: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Duermes mejor', col: CIAN, a: momento('1 semana', 'dormir')},
    {txt: 'Menos vueltas a la cabeza', col: VIOLETA, a: momento('1 semana', 'vueltas')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Por la noche" desde={momento('1 semana', 'Puedes') - 0.3} hasta={momento('Y aprendes', 'Y') - 0.2} />;
};

export const Estres: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Notas el estrés', col: NARANJA, a: momento('Y aprendes', 'estrés')},
    {txt: 'Antes de que te desborde', col: TURQ, a: momento('Y aprendes', 'desborde')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Aprendes a…" desde={momento('Y aprendes', 'Y') - 0.1} hasta={escena('sem1').fin + 0.1} />;
};

/* ------------------------------------------------------------------ 1 mes: hábito y estudio */
export const PanelHabito: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = escena('mes1').inicio + 0.6;
  const fin = momento('Y si sigues', 'Y') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const dias = interpolate(tAbs, [a, momento('1 mes', 'hábito') + 0.8], [0, 30], cl);
  const m = interpolate(tAbs, [momento('1 mes', 'menos') - 0.3, momento('1 mes', 'menos') + 0.4], [0, 1], cl);
  return (
    <Caja o={o} color={TURQ}>
      <Cabecera>{Math.round(dias)} DÍAS SEGUIDOS</Cabecera>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 6, marginTop: 10}}>
        {[...Array(30)].map((_, i) => {
          const on = Math.max(0, Math.min(1, dias - i));
          return <div key={i} style={{height: 22, borderRadius: 6, background: on > 0.5 ? TURQ : 'rgba(255,255,255,0.1)', boxShadow: on > 0.5 ? `0 0 8px ${TURQ}` : 'none'}} />;
        })}
      </div>
      <div style={{opacity: m, marginTop: 12, fontSize: 22, fontWeight: 700, color: '#d8fff4'}}>✓ El estrés del día te afecta menos</div>
    </Caja>
  );
};

export const PanelEstudio: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('Y si sigues', 'estudio') - 0.3;
  const fin = momento('Tu cerebro, como', 'Tu') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const k1 = interpolate(tAbs, [momento('Y si sigues', '13') - 0.2, momento('Y si sigues', '13') + 0.3], [0, 1], cl);
  const k2 = interpolate(tAbs, [momento('Y si sigues', 'semanas') - 0.2, momento('Y si sigues', 'semanas') + 0.3], [0, 1], cl);
  const fila = (txt: string, val: string, col: string, pal: string) => {
    const on = interpolate(tAbs, [momento('Y si sigues', pal) - 0.2, momento('Y si sigues', pal) + 0.3], [0, 1], cl);
    return (
      <div style={{opacity: on, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, transform: `translateX(${(1 - on) * 20}px)`}}>
        <span style={{fontSize: 24, fontWeight: 700, color: '#fff'}}>{txt}</span>
        <span style={{fontSize: 30, fontWeight: 800, color: col, textShadow: `0 0 12px ${col}`}}>{val}</span>
      </div>
    );
  };
  const chip = (txt: string, k: number) => (
    <div style={{opacity: k, padding: '6px 12px', borderRadius: 12, background: 'rgba(90,216,255,0.12)', border: `1px solid ${CIAN}66`, fontSize: 22, fontWeight: 800, color: '#fff'}}>{txt}</div>
  );
  return (
    <Caja o={o} color={CIAN} ancho={410}>
      <Cabecera>ESTUDIO</Cabecera>
      <div style={{display: 'flex', gap: 10, marginTop: 8}}>
        {chip('13 min/día', k1)}
        {chip('8 semanas', k2)}
      </div>
      {fila('Atención', '↑', ORO, 'atención')}
      {fila('Memoria', '↑', CIAN, 'memoria')}
      {fila('Ansiedad', '↓', VERDE, 'ansiedad')}
      <Nota>A las 4 semanas aún no se notaba · Basso et al., Behav Brain Res 2019</Nota>
    </Caja>
  );
};

export const Entrena: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Como un músculo', col: VIOLETA, a: momento('Tu cerebro, como', 'músculo')},
    {txt: 'Se entrena con la práctica', col: ORO, a: momento('Tu cerebro, como', 'práctica')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Tu cerebro" desde={momento('Tu cerebro, como', 'Tu') - 0.1} hasta={escena('mes1').fin + 0.1} />;
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const fin = momento('¿Cuántos minutos', '¿Cuántos') - 0.2;
  const items = [
    {txt: 'Empieza con 5 minutos al día', a: momento('Empieza con', '5'), col: TURQ},
    {txt: 'Ojos cerrados y respira', a: momento('Empieza con', 'respiración'), col: CIAN},
    {txt: '¿Ansiedad o depresión? Pide ayuda', a: momento('Meditar no sustituye', 'ansiedad'), col: AMBAR},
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
  const a = momento('¿Cuántos minutos', '¿Cuántos') - escena('final').inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 1.4, dur + 1, 0.7);
  const sh = '0 0 44px rgba(125,255,216,0.7), 0 6px 20px rgba(0,0,0,0.85)';
  return (
    <>
      <div style={{position: 'absolute', left: 30, right: 30, top: 250, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: F}}>
        <div style={{fontWeight: 600, fontSize: 40, color: '#d0fff0', letterSpacing: 3, textShadow: sombra}}>Y TÚ…</div>
        <div style={{fontWeight: 800, fontSize: 76, lineHeight: 1.05, color: '#fff', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: sh}}>¿CUÁNTOS MINUTOS</div>
        <div style={{fontWeight: 800, fontSize: 76, lineHeight: 1.05, color: TURQ, letterSpacing: 2, whiteSpace: 'nowrap', textShadow: sh}}>LE DAS HOY?</div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 590, textAlign: 'center', opacity: o2, fontFamily: F, fontWeight: 500, fontSize: 25, color: 'rgba(255,255,255,0.82)', lineHeight: 1.35, textShadow: sombra}}>
        Contenido educativo. Meditar no sustituye
        <br />
        un tratamiento: si tienes ansiedad o
        <br />
        depresión, habla con un profesional.
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ subtítulos */
const CLAVE = /^(meditas|meditar|10|minutos|30|días|1|minuto|ojos|respiras|despacio|respiración|lenta|profunda|nervio|vago|corazón|pulso|alerta|descanso|alarma|calma|músculos|relajan|día|clara|tranquilas|pensamientos|arrastran|semana|dormir|mente|vueltas|noche|estrés|desborde|mes|hábito|estudio|13|8|semanas|atención|memoria|ansiedad|cerebro|músculo|práctica|5|tratamiento|depresión|profesional)/i;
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
