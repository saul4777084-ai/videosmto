import React from 'react';
import {interpolate} from 'remotion';
import {aparece} from '../cola/hud';
import tiempos from './tiempos.json';

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si dejas el azúcar durante 30 días?":
 * título, hito de la línea de tiempo (1 día · 3 días · 1 semana · 2 semanas · 1 mes), glucosa,
 * insulina, antojos, energía, dientes, grasa del hígado (estudio citado), sensibilidad al dulce,
 * consejos, cierre y subtítulos palabra a palabra. Valores ilustrativos salvo los de los estudios.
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

const ROSA = '#ff7ac8';
const MAGENTA = '#ff4ab8';
const LIMA = '#c8ff3a';
void Ecg;

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{t: number}> = ({t}) => {
  const fin = momento('Vamos', 'Vamos') + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl), transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`});
  const tacha = interpolate(t, [momento('¿Qué le pasa', 'azúcar') + 0.2, momento('¿Qué le pasa', 'azúcar') + 0.8], [0, 1], cl);
  return (
    <div style={{position: 'absolute', left: 20, right: 20, top: 250, textAlign: 'center', opacity: o, transform: `scale(${esc})`, fontFamily: F}}>
      <div style={{...l(0), fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: 2, textShadow: sombra}}>¿QUÉ LE PASA A TU CUERPO</div>
      <div style={{...l(1), fontWeight: 800, fontSize: 64, lineHeight: 1.15, color: '#fff', letterSpacing: 1, marginTop: 6, whiteSpace: 'nowrap', textShadow: `0 0 40px rgba(255,122,200,0.6), ${sombra}`}}>
        SI DEJAS EL{' '}
        <span style={{color: ROSA, position: 'relative', display: 'inline-block'}}>
          AZÚCAR
          <span style={{position: 'absolute', left: -6, top: '52%', height: 8, width: `${tacha * 106}%`, borderRadius: 4, background: '#fff', boxShadow: `0 0 14px ${ROSA}`}} />
        </span>
      </div>
      <div style={{...l(2), fontWeight: 800, fontSize: 84, lineHeight: 1.08, color: '#fff', letterSpacing: 3, whiteSpace: 'nowrap', textShadow: `0 0 50px rgba(255,122,200,0.6), ${sombra}`}}>DURANTE 30 DÍAS?</div>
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
  {id: 'dia1', grande: '1 DÍA', corto: '1 día'},
  {id: 'dia3', grande: '3 DÍAS', corto: '3 días'},
  {id: 'sem1', grande: '1 SEMANA', corto: '1 sem'},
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
      <div style={{transform: `scale(${golpe})`, padding: '6px 40px', borderRadius: 18, background: 'rgba(30,4,20,0.55)', border: `2px solid ${ROSA}66`, boxShadow: `0 0 30px ${ROSA}33`}}>
        <div style={{fontWeight: 800, fontSize: 70, color: '#fff', letterSpacing: 5, textAlign: 'center', textShadow: `0 0 24px ${ROSA}aa`}}>{HITOS[k].grande}</div>
      </div>
      <div style={{position: 'relative', width: W, height: 64, marginTop: 18}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: 'rgba(255,122,200,0.18)'}} />
        <div style={{position: 'absolute', left: 0, width: Math.max(0, avance) * paso, top: 9, height: 4, borderRadius: 2, background: ROSA, boxShadow: `0 0 10px ${ROSA}`}} />
        {HITOS.map((h, i) => {
          const on = Math.min(1, Math.max(0, avance - i + 1));
          const actual = i === k;
          return (
            <div key={h.id} style={{position: 'absolute', left: i * paso, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: actual ? 22 : 16, height: actual ? 22 : 16, marginTop: actual ? 0 : 3, borderRadius: 11, background: on > 0.5 ? ROSA : 'rgba(255,122,200,0.25)', boxShadow: on > 0.5 ? `0 0 ${actual ? 18 : 8}px ${ROSA}` : 'none'}} />
              <div style={{marginTop: 6, fontSize: actual ? 22 : 19, fontWeight: actual ? 800 : 600, color: actual ? '#fff' : `rgba(255,255,255,${0.4 + on * 0.25})`, whiteSpace: 'nowrap'}}>{h.corto}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ 1 día: glucosa e insulina */
export const PanelGlucosa: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('1 día', 'picos') - 0.6;
  const fin = momento('Tu páncreas', 'Tu') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const calma = interpolate(tAbs, [momento('1 día', 'subir') - 0.3, momento('1 día', 'montaña') + 0.8], [0, 1], cl);
  const W = 340;
  const H = 110;
  const pts: string[] = [];
  const pts2: string[] = [];
  for (let x = 0; x <= W; x += 4) {
    const u = x / W;
    const pico = Math.pow(0.5 + 0.5 * Math.sin(u * 14 - 1.2), 3);
    pts.push(`${x},${(H - 12 - pico * (H - 24)).toFixed(1)}`);
    pts2.push(`${x},${(H * 0.58 + Math.sin(u * 9) * 3).toFixed(1)}`);
  }
  const est = interpolate(tAbs, [momento('1 día', 'montaña') + 0.2, momento('1 día', 'montaña') + 0.8], [0, 1], cl);
  return (
    <Caja o={o} color={CIAN}>
      <Cabecera>GLUCOSA EN SANGRE</Cabecera>
      <svg width={W} height={H} style={{display: 'block', marginTop: 8}}>
        <polyline points={pts.join(' ')} fill="none" stroke={ROJO} strokeWidth={3.5} strokeLinejoin="round" opacity={1 - calma * 0.75} style={{filter: `drop-shadow(0 0 5px ${ROJO})`}} />
        <polyline points={pts2.join(' ')} fill="none" stroke={CIAN} strokeWidth={4.5} strokeLinejoin="round" strokeDasharray={`${calma * 400} 400`} style={{filter: `drop-shadow(0 0 6px ${CIAN})`}} />
      </svg>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 19, fontWeight: 700, marginTop: 4}}>
        <span style={{color: ROJO, opacity: 1 - calma * 0.6}}>Con azúcar: picos</span>
        <span style={{color: CIAN, opacity: 0.3 + calma * 0.7}}>Sin azúcar</span>
      </div>
      <div style={{opacity: est, marginTop: 8, fontSize: 22, fontWeight: 700, color: '#d0f4ff'}}>✓ Más estable</div>
      <Nota>Ilustrativo</Nota>
    </Caja>
  );
};

export const PanelInsulina: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('dia1');
  const a = momento('Tu páncreas', 'páncreas') - 0.3;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const m = interpolate(tAbs, [momento('Tu páncreas', 'insulina') - 0.6, momento('Tu páncreas', 'insulina') + 0.6], [0, 1], cl);
  const b = interpolate(tAbs, [momento('Tu páncreas', 'bajones') - 0.3, momento('Tu páncreas', 'bajones') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={VERDE}>
      <Cabecera>INSULINA</Cabecera>
      <div style={{fontWeight: 800, fontSize: 56, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${VERDE}`}}>↓ menos</div>
      <Barra v={0.9 - m * 0.5} color={VERDE} alto={16} />
      <div style={{opacity: b, marginTop: 10, fontSize: 22, fontWeight: 700, color: '#d8ffe8'}}>✓ Menos bajones de energía</div>
      <Nota>La hormona que guarda el azúcar</Nota>
    </Caja>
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

export const Antojos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Antojos de dulce', col: MAGENTA, a: momento('3 días', 'antojos')},
    {txt: 'Echa de menos la dopamina', col: ORO, a: momento('3 días', 'dopamina')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Tu cerebro pide dulce" desde={momento('3 días', 'Llegan') - 0.3} hasta={momento('Puedes notar', 'Puedes') - 0.2} nota="Dopamina: el mensajero de la recompensa" />;
};

export const Pasajero: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Irritabilidad', col: NARANJA, a: momento('Puedes notar', 'irritabilidad')},
    {txt: 'Dolor de cabeza', col: ROJO, a: momento('Puedes notar', 'dolor')},
    {txt: 'Es pasajero', col: VERDE, a: momento('Puedes notar', 'pasajero')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Puedes notar…" desde={momento('Puedes notar', 'Puedes') - 0.1} hasta={escena('dia3').fin + 0.1} nota="No le pasa a todo el mundo" />;
};

/* ------------------------------------------------------------------ 1 semana: energía y dientes */
export const PanelEnergia: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('1 semana', 'antojos') - 0.4;
  const fin = momento('Y tus dientes', 'Y') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const baja = interpolate(tAbs, [momento('1 semana', 'bajar') - 0.4, momento('1 semana', 'bajar') + 0.8], [0, 1], cl);
  const est = interpolate(tAbs, [momento('1 semana', 'estable') - 0.4, momento('1 semana', 'estable') + 0.4], [0, 1], cl);
  return (
    <Caja o={o} color={ORO} fondo="rgba(18,14,2,0.66)">
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 700, color: '#fff'}}>
        <span>ANTOJOS</span>
        <span style={{color: MAGENTA}}>↓ bajan</span>
      </div>
      <Barra v={0.85 - baja * 0.55} color={MAGENTA} alto={16} />
      <div style={{opacity: est, marginTop: 14}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 700, color: '#fff'}}>
          <span>ENERGÍA</span>
          <span style={{color: ORO}}>estable</span>
        </div>
        <Barra v={0.7} color={ORO} alto={16} />
      </div>
      <div style={{opacity: est, marginTop: 10, fontSize: 22, fontWeight: 700, color: '#fff3c8'}}>✓ Sin picos ni bajones</div>
      <Nota>Ilustrativo</Nota>
    </Caja>
  );
};

export const PanelDientes: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('sem1');
  const a = momento('Y tus dientes', 'dientes') - 0.3;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const m = interpolate(tAbs, [momento('Y tus dientes', 'menos') - 0.3, momento('Y tus dientes', 'ácido') + 0.6], [0, 1], cl);
  return (
    <Caja o={o} color={LIMA}>
      <Cabecera>ÁCIDO DE LAS BACTERIAS</Cabecera>
      <div style={{fontWeight: 800, fontSize: 52, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${LIMA}`}}>{m > 0.5 ? '↓ menos' : 'ataca'}</div>
      <Barra v={0.9 - m * 0.6} color={m > 0.5 ? VERDE : LIMA} alto={16} />
      <div style={{opacity: m, marginTop: 10, fontSize: 22, fontWeight: 700, color: '#eaffd0'}}>✓ Esmalte más protegido</div>
      <Nota>El ácido es lo que causa la caries</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 2 semanas: el estudio del hígado */
export const PanelHigado: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('2 semanas', 'hígado') - 0.3;
  const fin = momento('Sin comer', 'Sin') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const est = interpolate(tAbs, [momento('2 semanas', 'estudio') - 0.3, momento('2 semanas', 'estudio') + 0.3], [0, 1], cl);
  const k = interpolate(tAbs, [momento('2 semanas', '10') - 0.2, momento('2 semanas', 'mitad') + 0.4], [0, 1], cl);
  const v = 7.2 - k * 3.4;
  const fila = (txt: string, val: number, col: string, op: number) => (
    <div style={{opacity: op, marginTop: 10}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 700, color: '#fff'}}>
        <span>{txt}</span>
        <span style={{color: col}}>{val.toFixed(1).replace('.', ',')} %</span>
      </div>
      <Barra v={val / 8} color={col} alto={18} />
    </div>
  );
  return (
    <Caja o={o} color={AMBAR} ancho={400}>
      <Cabecera>GRASA EN EL HÍGADO</Cabecera>
      <div style={{fontWeight: 800, fontSize: 56, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${AMBAR}`}}>{v.toFixed(1).replace('.', ',')} %</div>
      <div style={{opacity: est}}>
        {fila('Día 0', 7.2, NARANJA, est)}
        {fila('Día 10', v, VERDE, k)}
      </div>
      <div style={{opacity: k, marginTop: 10, fontSize: 22, fontWeight: 700, color: '#fff0d0'}}>Casi la mitad en 10 días</div>
      <Nota>Niños con obesidad · Schwarz et al., Gastroenterology 2017</Nota>
    </Caja>
  );
};

export const Cambio: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Mismas calorías', col: CIAN, a: momento('Sin comer', 'menos')},
    {txt: 'Azúcar → otros alimentos', col: VERDE, a: momento('Sin comer', 'cambiando')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Sin comer menos" desde={momento('Sin comer', 'Sin') - 0.1} hasta={escena('sem2').fin + 0.1} nota="Solo se cambió el azúcar por almidón (pan, pasta…)" />;
};

/* ------------------------------------------------------------------ 1 mes: el sabor dulce */
export const PanelDulzor: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('1 mes', 'papilas') - 0.4;
  const fin = momento('Una fruta', 'Una') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const s = interpolate(tAbs, [momento('1 mes', 'sensibles') - 0.5, momento('1 mes', 'sensibles') + 0.6], [0, 1], cl);
  const d = interpolate(tAbs, [momento('1 mes', 'dulce') - 0.3, momento('1 mes', 'dulce') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={ROSA} fondo="rgba(24,4,16,0.66)">
      <Cabecera>SENSIBILIDAD AL DULCE</Cabecera>
      <div style={{fontWeight: 800, fontSize: 56, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${ROSA}`}}>↑ sube</div>
      <Barra v={0.35 + s * 0.5} color={ROSA} alto={16} />
      <div style={{opacity: d, marginTop: 10, fontSize: 22, fontWeight: 700, color: '#ffe0f0'}}>✓ Lo dulce sabe más dulce</div>
      <Nota>Wise et al., Am J Clin Nutr 2016 · el efecto crece con los meses</Nota>
    </Caja>
  );
};

export const Fruta: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Sabe más dulce', col: ROSA, a: momento('Una fruta', 'fruta')},
    {txt: 'Como un postre', col: ORO, a: momento('Una fruta', 'postre')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Una fruta…" desde={momento('Una fruta', 'Una') - 0.1} hasta={momento('Y con menos', 'Y') - 0.2} />;
};

export const Beneficios: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Peso más fácil de controlar', col: CIAN, a: momento('Y con menos', 'peso')},
    {txt: 'Corazón más protegido', col: ROJO, a: momento('Y con menos', 'corazón')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Con menos azúcar añadido" desde={momento('Y con menos', 'Y') - 0.1} hasta={escena('mes1').fin + 0.1} />;
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const fin = momento('¿Cuántos días', '¿Cuántos') - 0.2;
  const items = [
    {txt: 'La fruta, sí', a: momento('No hace falta', 'fruta'), col: VERDE},
    {txt: 'Menos refrescos, bollería y dulces', a: momento('No hace falta', 'refrescos'), col: ROSA},
    {txt: '¿Diabetes? Habla con tu médico', a: momento('Si tienes diabetes', 'diabetes'), col: AMBAR},
  ];
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top: 560, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', fontFamily: F}}>
      {items.map((it) => {
        const o = aparece(tAbs, it.a - 0.2, fin, 0.35);
        return (
          <div key={it.txt} style={{opacity: o, transform: `translateY(${(1 - o) * 16}px)`, display: 'flex', alignItems: 'center', gap: 14, padding: '12px 26px', borderRadius: 34, background: 'rgba(6,8,18,0.66)', border: `2px solid ${it.col}aa`, boxShadow: `0 0 22px ${it.col}44`}}>
            <div style={{width: 18, height: 18, borderRadius: 9, background: it.col, boxShadow: `0 0 12px ${it.col}`}} />
            <div style={{fontWeight: 700, fontSize: 31, color: '#fff', whiteSpace: 'nowrap'}}>{it.txt}</div>
          </div>
        );
      })}
    </div>
  );
};

export const Cierre: React.FC<{t: number; dur: number}> = ({t, dur}) => {
  const a = momento('¿Cuántos días', '¿Cuántos') - escena('final').inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 1.4, dur + 1, 0.7);
  const sh = '0 0 44px rgba(255,122,200,0.7), 0 6px 20px rgba(0,0,0,0.85)';
  return (
    <>
      <div style={{position: 'absolute', left: 30, right: 30, top: 250, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: F}}>
        <div style={{fontWeight: 600, fontSize: 40, color: '#ffd0ea', letterSpacing: 3, textShadow: sombra}}>Y TÚ…</div>
        <div style={{fontWeight: 800, fontSize: 80, lineHeight: 1.05, color: '#fff', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: sh}}>¿CUÁNTOS DÍAS</div>
        <div style={{fontWeight: 800, fontSize: 80, lineHeight: 1.05, color: ROSA, letterSpacing: 2, whiteSpace: 'nowrap', textShadow: sh}}>AGUANTARÍAS?</div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 590, textAlign: 'center', opacity: o2, fontFamily: F, fontWeight: 500, fontSize: 25, color: 'rgba(255,255,255,0.82)', lineHeight: 1.35, textShadow: sombra}}>
        Contenido educativo. Hablamos del azúcar
        <br />
        añadido, no de la fruta. Si tienes diabetes,
        <br />
        habla antes con tu médico.
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ subtítulos */
const CLAVE = /^(azúcar|30|días|1|día|picos|glucosa|montaña|páncreas|insulina|bajones|energía|3|antojos|cerebro|dopamina|dulce|irritabilidad|dolor|pasajero|semana|estable|dientes|bacterias|caries|ácido|2|semanas|hígado|grasa|estudio|10|mitad|alimentos|mes|papilas|sensibles|fruta|postre|peso|corazón|refrescos|bollería|dulces|diabetes|médico|aguantarías)/i;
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
