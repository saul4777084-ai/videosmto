import React from 'react';
import {interpolate} from 'remotion';
import {aparece} from '../cola/hud';
import tiempos from './tiempos.json';

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si reduces la sal durante 30 días?":
 * título, hito de la línea de tiempo (antes · 1 día · 3 días · 2 semanas · 1 mes), sal al día,
 * riñones, gusto, estudio citado, chips sincronizados, consejos, cierre y subtítulos palabra a palabra.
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

const FUEGO = '#9ae8ff';
const ACENTO = FUEGO;
const AMARILLO = '#ffe07a';
const VERDE2 = '#5affb0';

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{t: number}> = ({t}) => {
  const fin = momento('La mayoría', 'Vamos') + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl), transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`});
  const glow = `0 0 40px rgba(154,232,255,0.6), ${sombra}`;
  return (
    <div style={{position: 'absolute', left: 20, right: 20, top: 250, textAlign: 'center', opacity: o, transform: `scale(${esc})`, fontFamily: F}}>
      <div style={{...l(0), fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: 2, textShadow: sombra}}>¿QUÉ LE PASA A TU CUERPO</div>
      <div style={{...l(1), fontWeight: 800, fontSize: 76, lineHeight: 1.15, color: '#fff', letterSpacing: 2, marginTop: 6, whiteSpace: 'nowrap', textShadow: glow}}>
        SI REDUCES <span style={{color: FUEGO}}>LA SAL</span>
      </div>
      <div style={{...l(2), fontWeight: 800, fontSize: 64, lineHeight: 1.1, color: '#fff', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: glow}}>DURANTE 30 DÍAS?</div>
    </div>
  );
};

export const AvisoInicial: React.FC<{t: number}> = ({t}) => {
  const a = momento('La mayoría', 'Vamos') + 0.6;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center', opacity: aparece(t, a, a + 3.0, 0.5), fontFamily: F, fontWeight: 500, fontSize: 26, color: 'rgba(255,255,255,0.8)', textShadow: sombra}}>
      Contenido educativo · plazos orientativos
    </div>
  );
};

/* ------------------------------------------------------------------ hito de la línea de tiempo */
const HITOS: {id: string; grande: string; corto: string}[] = [
  {id: 'antes', grande: 'CON MUCHA SAL', corto: 'antes'},
  {id: 'dia1', grande: '1 DÍA', corto: '1 día'},
  {id: 'dia3', grande: '3 DÍAS', corto: '3 días'},
  {id: 'sem2', grande: '2 SEMANAS', corto: '2 sem'},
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
      <div style={{transform: `scale(${golpe})`, padding: '6px 40px', borderRadius: 18, background: 'rgba(4,18,30,0.55)', border: `2px solid ${FUEGO}66`, boxShadow: `0 0 30px ${FUEGO}33`}}>
        <div style={{fontWeight: 800, fontSize: 64, color: '#fff', letterSpacing: 4, textAlign: 'center', textShadow: `0 0 24px ${FUEGO}aa`}}>{HITOS[k].grande}</div>
      </div>
      <div style={{position: 'relative', width: W, height: 64, marginTop: 18}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: 'rgba(154,232,255,0.18)'}} />
        <div style={{position: 'absolute', left: 0, width: Math.max(0, avance) * paso, top: 9, height: 4, borderRadius: 2, background: FUEGO, boxShadow: `0 0 10px ${FUEGO}`}} />
        {HITOS.map((h, i) => {
          const on = Math.min(1, Math.max(0, avance - i + 1));
          const actual = i === k;
          return (
            <div key={h.id} style={{position: 'absolute', left: i * paso, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: actual ? 22 : 16, height: actual ? 22 : 16, marginTop: actual ? 0 : 3, borderRadius: 11, background: on > 0.5 ? FUEGO : 'rgba(154,232,255,0.25)', boxShadow: on > 0.5 ? `0 0 ${actual ? 18 : 8}px ${FUEGO}` : 'none'}} />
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

/* ------------------------------------------------------------------ colores */
const SAL = '#f4fbff';
const AGUA = '#3ab0ff';
const PRES = '#ff4a3a';
const SANO = '#5affb0';
const GUSTO = '#ffd07a';

/* ------------------------------------------------------------------ introducción */
/** Sal al día: la media mundial frente a lo que recomienda la OMS. */
export const PanelDoble: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('La mayoría', 'mayoría') - 0.3;
  const o = aparece(tAbs, a, momento('La mayoría', 'Vamos') + 0.4, 0.4);
  const k1 = interpolate(tAbs, [a + 0.2, momento('La mayoría', 'doble') + 0.3], [0, 1], cl);
  const k2 = interpolate(tAbs, [momento('La mayoría', 'recomendado') - 0.3, momento('La mayoría', 'recomendado') + 0.4], [0, 1], cl);
  return (
    <Caja o={o} color={ACENTO} top={700}>
      <Cabecera>SAL AL DÍA</Cabecera>
      <div style={{marginTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 700, color: '#fff'}}>
        <span>Media mundial</span>
        <span style={{color: PRES}}>≈ 10,8 g</span>
      </div>
      <Barra v={k1 * 1.0} color={PRES} alto={16} />
      <div style={{marginTop: 12, display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 700, color: '#fff', opacity: 0.3 + k2 * 0.7}}>
        <span>OMS recomienda</span>
        <span style={{color: SANO}}>{'< 5 g'}</span>
      </div>
      <Barra v={k2 * 0.46} color={SANO} alto={16} />
      <Nota>OMS, informe mundial sobre el sodio (2023)</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ con mucha sal */
export const MuchaSal: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Retienes agua', col: AGUA, a: momento('Con mucha sal', 'agua')},
    {txt: 'Más líquido en los vasos', col: '#8ad0ff', a: momento('Hay más líquido', 'líquido')},
    {txt: 'Más presión', col: PRES, a: momento('Hay más líquido', 'presión')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Con mucha sal" desde={momento('Con mucha sal', 'sal') - 0.3} hasta={escena('antes').fin + 0.1} />;
};

/* ------------------------------------------------------------------ 1 día */
export const PanelRinones: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('dia1');
  const o = aparece(tAbs, e.inicio + 0.6, e.fin + 0.2, 0.4);
  const k = interpolate(tAbs, [momento('1 día', 'eliminar') - 0.3, momento('1 día', 'sobraba') + 1.5], [0, 1], cl);
  const sed = interpolate(tAbs, [momento('Y tienes menos sed', 'sed') - 0.3, momento('Y tienes menos sed', 'sed') + 0.2], [0, 1], cl);
  return (
    <Caja o={o} color={AGUA}>
      <Cabecera>RIÑONES</Cabecera>
      <div style={{fontWeight: 800, fontSize: 34, color: '#fff', lineHeight: 1.15, marginTop: 6, textShadow: `0 0 20px ${AGUA}`}}>Eliminan el agua que sobraba</div>
      <div style={{marginTop: 10, fontSize: 20, fontWeight: 700, color: '#cfeaff'}}>Agua retenida</div>
      <Barra v={0.85 - k * 0.5} color={AGUA} alto={16} />
      <div style={{opacity: sed, marginTop: 12, fontSize: 26, fontWeight: 800, color: SANO}}>✓ Menos sed</div>
      <Nota>Valores ilustrativos</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 3 días */
export const Hinchazon: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Manos', col: AGUA, a: momento('3 días', 'manos')},
    {txt: 'Tobillos', col: '#8ad0ff', a: momento('3 días', 'tobillos')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Menos hinchazón" desde={momento('3 días', 'hinchazón') - 0.3} hasta={escena('dia3').fin + 0.1} nota="Varía mucho de una persona a otra" />;
};

/* ------------------------------------------------------------------ 2 semanas */
export const PanelGusto: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('2 semanas', 'lengua') - 0.3;
  const o = aparece(tAbs, a, momento('Y tus arterias', 'Y') - 0.25, 0.4);
  const k = interpolate(tAbs, [momento('2 semanas', 'adaptarse') - 0.3, momento('2 semanas', 'mejor') + 0.4], [0, 1], cl);
  const me = interpolate(tAbs, [momento('2 semanas', 'mejor') - 0.3, momento('2 semanas', 'mejor') + 0.2], [0, 1], cl);
  return (
    <Caja o={o} color={GUSTO}>
      <Cabecera>TU GUSTO SE ADAPTA</Cabecera>
      <div style={{marginTop: 10, fontSize: 20, fontWeight: 700, color: '#fff0d0'}}>Sensibilidad a la sal</div>
      <Barra v={0.3 + k * 0.55} color={GUSTO} alto={16} />
      <div style={{opacity: me, marginTop: 12, fontSize: 26, fontWeight: 800, color: '#fff'}}>Menos sal… <span style={{color: SANO}}>y te sabe mejor</span></div>
      <Nota>Poco a poco, en semanas</Nota>
    </Caja>
  );
};

export const PanelLatido: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('Y tus arterias', 'Y') - 0.2;
  const o = aparece(tAbs, a, escena('sem2').fin + 0.2, 0.4);
  const k = interpolate(tAbs, [momento('Y tus arterias', 'presión') - 0.4, momento('Y tus arterias', 'latido') + 0.4], [0, 1], cl);
  return (
    <Caja o={o} color={k > 0.5 ? SANO : PRES}>
      <Cabecera>EN CADA LATIDO</Cabecera>
      <Ecg tAbs={tAbs} lpm={72} color={k > 0.5 ? SANO : PRES} />
      <div style={{marginTop: 8, fontSize: 20, fontWeight: 700, color: '#fff'}}>Presión sobre las arterias</div>
      <Barra v={0.85 - k * 0.3} color={k > 0.5 ? SANO : PRES} alto={16} />
      <Nota>Esquema ilustrativo</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 mes */
/** DASH-Sodium: 30 días con cada nivel de sal; la tensión sistólica bajó (dieta habitual: −6,7 mmHg). */
export const PanelSacks: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('1 mes', 'estudio') - 0.3;
  const o = aparece(tAbs, a, momento('Con los años', 'Con') - 0.25, 0.4);
  const k = interpolate(tAbs, [momento('1 mes', 'bajó') - 0.6, momento('1 mes', 'bajó') + 0.6], [0, 1], cl);
  const al = interpolate(tAbs, [momento('Y bajó más', 'alta') - 0.4, momento('Y bajó más', 'alta') + 0.4], [0, 1], cl);
  const mm = (6.7 * k).toFixed(1).replace('.', ',');
  return (
    <Caja o={o} color={SANO} ancho={420}>
      <Cabecera>ESTUDIO DASH-SODIO</Cabecera>
      <div style={{fontSize: 18, fontWeight: 600, color: 'rgba(255,255,255,0.7)', marginTop: 2}}>412 adultos · 30 días con cada nivel de sal</div>
      <div style={{fontWeight: 800, fontSize: 56, color: '#fff', lineHeight: 1.05, marginTop: 8, opacity: k, textShadow: `0 0 22px ${SANO}`}}>−{mm} <span style={{fontSize: 28}}>mmHg</span></div>
      <div style={{fontSize: 20, fontWeight: 700, color: '#d0ffe8'}}>tensión sistólica, de sal alta a baja</div>
      <div style={{opacity: al, marginTop: 12, fontSize: 24, fontWeight: 800, color: GUSTO}}>▲ Bajó más con la tensión alta</div>
      <Nota>Dieta habitual · Sacks y col., NEJM 2001</Nota>
    </Caja>
  );
};

export const Protege: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Corazón', col: SANO, a: momento('Con los años', 'corazón')},
    {txt: 'Riñones', col: '#8affd0', a: momento('Con los años', 'riñones')},
    {txt: 'Cerebro', col: '#c0ffe8', a: momento('Con los años', 'cerebro')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Una tensión más baja protege" desde={momento('Con los años', 'Con') - 0.2} hasta={escena('mes1').fin + 0.1} nota="Con los años" />;
};

/* ------------------------------------------------------------------ final */
/** De dónde viene la sal (EE. UU.): sobre todo de alimentos procesados y de restaurante. */
export const PanelOrigen: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('Mira las etiquetas', 'Mira') - 0.3;
  const o = aparece(tAbs, a, momento('Si tienes', 'Si') - 0.2, 0.4);
  const k1 = interpolate(tAbs, [momento('Mira las etiquetas', 'procesados') - 0.6, momento('Mira las etiquetas', 'procesados') + 0.6], [0, 1], cl);
  const k2 = interpolate(tAbs, [momento('Mira las etiquetas', 'salero') - 0.4, momento('Mira las etiquetas', 'salero') + 0.4], [0, 1], cl);
  return (
    <Caja o={o} color={ACENTO} ancho={410}>
      <Cabecera>¿DE DÓNDE VIENE LA SAL?</Cabecera>
      <div style={{marginTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: 21, fontWeight: 700, color: '#fff'}}>
        <span>Procesados y comida fuera</span>
        <span style={{color: PRES}}>≈ 70 %</span>
      </div>
      <Barra v={k1 * 0.71} color={PRES} alto={16} />
      <div style={{marginTop: 12, display: 'flex', justifyContent: 'space-between', fontSize: 21, fontWeight: 700, color: '#fff', opacity: 0.3 + k2 * 0.7}}>
        <span>Salero (cocina y mesa)</span>
        <span style={{color: SAL}}>≈ 10 %</span>
      </div>
      <Barra v={k2 * 0.105} color={SAL} alto={16} />
      <Nota>Harnack y col., Circulation 2017 (EE. UU.)</Nota>
    </Caja>
  );
};

export const Consejos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const fin = momento('¿Cuánta sal', '¿Cuánta') - 0.2;
  const items = [
    {txt: 'Mira las etiquetas', a: momento('Si tienes', 'Si'), col: ACENTO},
    {txt: 'Menos procesados', a: momento('Si tienes', 'Si') + 0.4, col: GUSTO},
    {txt: 'Tensión alta: consulta', a: momento('Si tienes', 'médico'), col: SANO},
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
  const a = momento('¿Cuánta sal', '¿Cuánta') - escena('final').inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 1.2, dur + 1, 0.7);
  const sh = '0 0 44px rgba(154,232,255,0.7), 0 6px 20px rgba(0,0,0,0.85)';
  return (
    <>
      <div style={{position: 'absolute', left: 30, right: 30, top: 250, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: F}}>
        <div style={{fontWeight: 600, fontSize: 40, color: '#e0f6ff', letterSpacing: 3, textShadow: sombra}}>Y TÚ…</div>
        <div style={{fontWeight: 800, fontSize: 72, lineHeight: 1.05, color: '#fff', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: sh}}>¿CUÁNTA SAL</div>
        <div style={{fontWeight: 800, fontSize: 72, lineHeight: 1.05, color: ACENTO, letterSpacing: 2, whiteSpace: 'nowrap', textShadow: sh}}>COMES AL DÍA?</div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 590, textAlign: 'center', opacity: o2, fontFamily: F, fontWeight: 500, fontSize: 25, color: 'rgba(255,255,255,0.82)', lineHeight: 1.35, textShadow: sombra}}>
        Contenido educativo. Si tienes la tensión alta,
        <br />
        una enfermedad renal o tomas medicación,
        <br />
        consulta con tu médico antes de cambiar tu dieta.
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ subtítulos */
const CLAVE = /^(sal|30|días|doble|recomendado|agua|diluirla|líquido|vasos|corazón|presión|día|riñones|sobraba|sed|hinchazón|manos|tobillos|semanas|lengua|adaptarse|mejor|arterias|latido|mes|estudio|tensión|arterial|bajó|alta|cerebro|etiquetas|procesados|salero|médico)/i;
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
