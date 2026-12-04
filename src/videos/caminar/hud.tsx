import React from 'react';
import {interpolate} from 'remotion';
import {aparece} from '../cola/hud';
import tiempos from './tiempos.json';

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si caminas 30 minutos al día durante 30 días?":
 * título, hito de la línea de tiempo (10 min · 30 min · 1 semana · 2 semanas · 1 mes), pulso,
 * pico de glucosa tras comer, ánimo, combustible, sueño, insulina, mitocondrias, escaleras,
 * mejoras del mes, cierre y subtítulos palabra a palabra. Valores aproximados e ilustrativos.
 */

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const F = 'Poppins, sans-serif';
const CIAN = '#7ad8ff';
const MENTA = '#5affc8';
const AMBAR = '#ffb347';
const ROSA = '#ff9ae0';
const VERDE = '#7dffb0';
const ROJO = '#ff5a5a';
const ORO = '#ffd23a';
const LILA = '#8a9aff';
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

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{t: number}> = ({t}) => {
  const fin = momento('Vamos', 'Vamos') + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl), transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`});
  return (
    <div style={{position: 'absolute', left: 20, right: 20, top: 250, textAlign: 'center', opacity: o, transform: `scale(${esc})`, fontFamily: F}}>
      <div style={{...l(0), fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: 2, textShadow: sombra}}>¿QUÉ LE PASA A TU CUERPO</div>
      <div style={{...l(1), fontWeight: 800, fontSize: 68, lineHeight: 1.1, color: '#fff', letterSpacing: 1, marginTop: 6, whiteSpace: 'nowrap', textShadow: `0 0 40px rgba(90,255,200,0.6), ${sombra}`}}>
        SI <span style={{color: MENTA}}>CAMINAS 30 MIN</span>
      </div>
      <div style={{...l(2), fontWeight: 800, fontSize: 84, lineHeight: 1.08, color: '#fff', letterSpacing: 3, whiteSpace: 'nowrap', textShadow: `0 0 50px rgba(122,216,255,0.6), ${sombra}`}}>AL DÍA, 30 DÍAS?</div>
    </div>
  );
};

export const AvisoInicial: React.FC<{t: number}> = ({t}) => {
  const a = momento('Vamos', 'Vamos') + 0.6;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center', opacity: aparece(t, a, a + 3.6, 0.5), fontFamily: F, fontWeight: 500, fontSize: 26, color: 'rgba(255,255,255,0.8)', textShadow: sombra}}>
      Contenido educativo · plazos orientativos
    </div>
  );
};

/* ------------------------------------------------------------------ hito de la línea de tiempo */
const HITOS: {id: string; grande: string; corto: string}[] = [
  {id: 'min10', grande: '10 MINUTOS', corto: '10 min'},
  {id: 'min30', grande: '30 MINUTOS', corto: '30 min'},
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
      <div style={{transform: `scale(${golpe})`, padding: '6px 40px', borderRadius: 18, background: 'rgba(4,14,30,0.55)', border: `2px solid ${MENTA}66`, boxShadow: `0 0 30px ${MENTA}33`}}>
        <div style={{fontWeight: 800, fontSize: 70, color: '#fff', letterSpacing: 5, textAlign: 'center', textShadow: `0 0 24px ${MENTA}aa`}}>{HITOS[k].grande}</div>
      </div>
      <div style={{position: 'relative', width: W, height: 64, marginTop: 18}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: 'rgba(90,255,200,0.18)'}} />
        <div style={{position: 'absolute', left: 0, width: Math.max(0, avance) * paso, top: 9, height: 4, borderRadius: 2, background: MENTA, boxShadow: `0 0 10px ${MENTA}`}} />
        {HITOS.map((h, i) => {
          const on = Math.min(1, Math.max(0, avance - i + 1));
          const actual = i === k;
          return (
            <div key={h.id} style={{position: 'absolute', left: i * paso, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: actual ? 22 : 16, height: actual ? 22 : 16, marginTop: actual ? 0 : 3, borderRadius: 11, background: on > 0.5 ? MENTA : 'rgba(90,255,200,0.25)', boxShadow: on > 0.5 ? `0 0 ${actual ? 18 : 8}px ${MENTA}` : 'none'}} />
              <div style={{marginTop: 6, fontSize: actual ? 22 : 19, fontWeight: actual ? 800 : 600, color: actual ? '#fff' : `rgba(255,255,255,${0.4 + on * 0.25})`, whiteSpace: 'nowrap'}}>{h.corto}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ 10 minutos: pulso */
export const PanelPulso: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('10 minutos', 'corazón') - 0.2;
  const fin = momento('Los músculos', 'Los') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const r = momento('10 minutos', 'rápido');
  const lpm = Math.round(interpolate(tAbs, [r - 0.6, r + 1.2], [70, 105], cl));
  const s = momento('10 minutos', 'sangre');
  const o2 = interpolate(tAbs, [s - 0.3, s + 0.2], [0, 1], cl);
  // trazo de electrocardiograma que se desplaza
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
    <Caja o={o} color={ROJO} fondo="rgba(22,4,6,0.64)">
      <Cabecera>PULSO</Cabecera>
      <div style={{fontWeight: 800, fontSize: 64, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${ROJO}`}}>
        {lpm}
        <span style={{fontSize: 28}}> lpm</span>
      </div>
      <svg width={W} height={H} style={{display: 'block', marginTop: 4}}>
        <polyline points={pts.join(' ')} fill="none" stroke={ROJO} strokeWidth={3.5} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 5px ${ROJO})`}} />
      </svg>
      <div style={{opacity: o2, marginTop: 6, fontSize: 21, fontWeight: 700, color: '#ffd0d0'}}>Más sangre en cada latido</div>
      <Nota>Caminando a paso ligero · valores ilustrativos</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 10 minutos: pico de glucosa */
const curvaGlucosa = (x: number, k: number) => {
  // x: 0..1 (≈ 2 horas tras comer); k: altura del pico
  const pico = Math.exp(-(((x - 0.3) / 0.16) ** 2));
  return 0.12 + pico * k + 0.04 * Math.exp(-(((x - 0.62) / 0.12) ** 2)) * k;
};
export const PanelGlucosa: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('min10');
  const a = momento('Por eso caminar', 'Por') - 0.1;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const W = 360;
  const H = 150;
  const r1 = interpolate(tAbs, [a + 0.3, momento('Por eso caminar', 'comer') + 0.3], [0, 1], cl);
  const b = momento('Por eso caminar', 'bajar');
  const r2 = interpolate(tAbs, [b - 0.6, b + 1.2], [0, 1], cl);
  const linea = (k: number, prog: number) => {
    const pts: string[] = [];
    for (let x = 0; x <= prog + 1e-6; x += 0.01) pts.push(`${(x * W).toFixed(1)},${(H - curvaGlucosa(x, k) * H).toFixed(1)}`);
    return pts.join(' ');
  };
  return (
    <div style={{position: 'absolute', right: 36, top: 540, width: W + 40, padding: '16px 20px', borderRadius: 18, background: 'rgba(4,10,22,0.68)', border: `1px solid ${CIAN}66`, opacity: o, fontFamily: F}}>
      <Cabecera>AZÚCAR EN SANGRE TRAS COMER</Cabecera>
      <svg width={W} height={H + 8} style={{display: 'block', overflow: 'visible', marginTop: 10}}>
        {[0.25, 0.5, 0.75].map((k) => (
          <line key={k} x1={0} x2={W} y1={k * H} y2={k * H} stroke="rgba(255,255,255,0.08)" />
        ))}
        <polyline points={linea(0.78, r1)} fill="none" stroke={AMBAR} strokeWidth={4} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 5px ${AMBAR})`}} />
        {r2 > 0 && <polyline points={linea(0.48, r2)} fill="none" stroke={MENTA} strokeWidth={4} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 5px ${MENTA})`}} />}
      </svg>
      <div style={{display: 'flex', gap: 18, marginTop: 8, fontSize: 20, fontWeight: 700}}>
        <span style={{color: AMBAR}}>● Sentado</span>
        <span style={{color: MENTA, opacity: 0.3 + 0.7 * Math.min(1, r2 * 3)}}>● Caminando</span>
      </div>
      <Nota>Paseo de 10-15 min después de comer · ilustrativo</Nota>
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

export const Animo: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Mejor ánimo', col: ROSA, a: momento('Se liberan', 'ánimo')},
    {txt: 'Menos estrés', col: VERDE, a: momento('Se liberan', 'estrés')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Tu cerebro" desde={lista[0].a - 0.6} hasta={momento('Y tu cuerpo usa', 'Y') - 0.2} nota="Endorfinas, serotonina y menos hormonas del estrés" />;
};

export const Sueno: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Te duermes antes', col: LILA, a: momento('1 semana', 'antes')},
    {txt: 'Sueño más profundo', col: '#b08aff', a: momento('1 semana', 'profundo')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Tus noches" desde={momento('1 semana', 'Duermes') - 0.2} hasta={momento('Y tus músculos', 'Y') - 0.2} nota="Mejor si caminas de día, no justo antes de dormir" />;
};

/* ------------------------------------------------------------------ 30 minutos: combustible */
export const PanelCombustible: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('min30');
  const a = momento('Y tu cuerpo usa', 'Y') - 0.1;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const g = momento('Y tu cuerpo usa', 'grasa');
  const k = interpolate(tAbs, [g - 0.8, g + 1.6], [0, 1], cl);
  const grasa = 0.3 + k * 0.3;
  return (
    <Caja o={o} color={ORO} fondo="rgba(22,14,2,0.66)">
      <Cabecera>COMBUSTIBLE QUE USAS</Cabecera>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 22, fontWeight: 700, color: '#fff'}}>
        <span>Azúcar</span>
        <span style={{color: CIAN}}>{Math.round((1 - grasa) * 100)} %</span>
      </div>
      <Barra v={1 - grasa} color={CIAN} />
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 22, fontWeight: 700, color: '#fff'}}>
        <span>Grasa</span>
        <span style={{color: ORO}}>{Math.round(grasa * 100)} %</span>
      </div>
      <Barra v={grasa} color={ORO} />
      <Nota>A ritmo suave y constante · proporciones ilustrativas</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 semana: insulina */
export const PanelInsulina: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('sem1');
  const a = momento('Y tus músculos', 'insulina') - 0.4;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const m = momento('Y tus músculos', 'menos');
  const k = interpolate(tAbs, [a, m + 0.8], [0, 1], cl);
  return (
    <Caja o={o} color={VERDE} fondo="rgba(2,18,12,0.64)">
      <Cabecera>SENSIBILIDAD A LA INSULINA</Cabecera>
      <div style={{fontWeight: 800, fontSize: 56, color: '#fff', lineHeight: 1.1, marginTop: 6, textShadow: `0 0 22px ${VERDE}`}}>↑ mejora</div>
      <Barra v={0.45 + k * 0.35} color={VERDE} alto={16} />
      <div style={{marginTop: 10, fontSize: 21, fontWeight: 700, color: '#d0ffe4'}}>Misma insulina, más azúcar guardado</div>
      <Nota>Efecto del ejercicio regular · varía según la persona</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
export const PanelMitocondrias: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('2 semanas', 'mitocondrias') - 0.4;
  const fin = momento('Por eso, al', 'Por') - 0.2;
  const o = aparece(tAbs, a, fin, 0.4);
  const f = momento('2 semanas', 'fabricar');
  const n = 4 + Math.round(interpolate(tAbs, [f, f + 3.5], [0, 4], cl));
  return (
    <Caja o={o} color={ORO} fondo="rgba(22,12,2,0.66)">
      <Cabecera>MITOCONDRIAS</Cabecera>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12}}>
        {[...Array(8)].map((_, i) => (
          <div key={i} style={{width: 70, height: 30, borderRadius: 15, background: i < n ? 'linear-gradient(90deg,#ff8a3a,#ffd06a)' : 'rgba(255,255,255,0.08)', boxShadow: i < n ? '0 0 12px #ffb04a' : 'none', transform: `scale(${i < n ? 1 : 0.85})`}} />
        ))}
      </div>
      <div style={{marginTop: 12, fontSize: 21, fontWeight: 700, color: '#ffe8b0'}}>Más energía en cada célula</div>
      <Nota>Las centrales de energía del músculo · ilustrativo</Nota>
    </Caja>
  );
};

export const PanelEscaleras: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('sem2');
  const a = momento('Por eso, al', 'escaleras') - 0.3;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const c = momento('Por eso, al', 'cansas');
  const k = interpolate(tAbs, [c - 0.4, c + 1.0], [0, 1], cl);
  return (
    <Caja o={o} color={MENTA}>
      <Cabecera>ESFUERZO AL SUBIR</Cabecera>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 22, fontWeight: 700, color: '#fff'}}>
        <span>Antes</span>
        <span style={{color: AMBAR}}>alto</span>
      </div>
      <Barra v={0.85} color={AMBAR} />
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 22, fontWeight: 700, color: '#fff', opacity: 0.35 + 0.65 * k}}>
        <span>Tras 2 semanas</span>
        <span style={{color: MENTA}}>menor ✓</span>
      </div>
      <Barra v={0.85 - k * 0.3} color={MENTA} />
      <Nota>Ilustrativo</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 mes: mejoras */
export const PanelMes: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('mes1');
  const a = momento('1 mes', 'arterias') - 0.3;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const filas = [
    {txt: 'Arterias más flexibles', val: '✓', col: ROJO, a: momento('1 mes', 'flexibles')},
    {txt: 'Tensión arterial', val: '↓ unos puntos', col: CIAN, a: momento('1 mes', 'tensión')},
    {txt: 'Huesos más fuertes', val: '✓', col: '#fff2d0', a: momento('Cada paso', 'huesos')},
  ];
  const lp = momento('Y a largo', 'largo');
  const filas2 = [
    {txt: 'Infartos', val: '↓ menos', col: ROJO, a: momento('Y a largo', 'infartos')},
    {txt: 'Diabetes', val: '↓ menos', col: VERDE, a: momento('Y a largo', 'diabetes')},
  ];
  const fila = (f: {txt: string; val: string; col: string; a: number}) => {
    const k = interpolate(tAbs, [f.a - 0.2, f.a + 0.3], [0, 1], cl);
    return (
      <div key={f.txt} style={{opacity: k, transform: `translateX(${(1 - k) * 20}px)`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, padding: '7px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.06)', border: `1px solid ${f.col}55`}}>
        <span style={{fontSize: 21, fontWeight: 700, color: '#fff'}}>{f.txt}</span>
        <span style={{fontSize: 21, fontWeight: 800, color: f.col}}>{f.val}</span>
      </div>
    );
  };
  return (
    <Caja o={o} color={VERDE} fondo="rgba(2,18,12,0.64)" ancho={430}>
      <Cabecera>TRAS 1 MES CAMINANDO</Cabecera>
      {filas.map(fila)}
      <div style={{opacity: interpolate(tAbs, [lp - 0.3, lp + 0.2], [0, 1], cl), marginTop: 14, fontWeight: 700, fontSize: 19, color: 'rgba(255,255,255,0.75)', letterSpacing: 1}}>A LARGO PLAZO</div>
      {filas2.map(fila)}
      <Nota>Riesgo menor en estudios de población · varía según la persona</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const fin = momento('¿Empiezas', '¿Empiezas') - 0.2;
  const items = [
    {txt: 'Sin gimnasio ni material', a: momento('No necesitas', 'gimnasio'), col: CIAN},
    {txt: '30 minutos al día', a: momento('Solo 30', '30'), col: MENTA},
  ];
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 560, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', fontFamily: F}}>
      {items.map((it) => {
        const o = aparece(tAbs, it.a - 0.2, fin, 0.35);
        return (
          <div key={it.txt} style={{opacity: o, transform: `translateY(${(1 - o) * 16}px)`, display: 'flex', alignItems: 'center', gap: 14, padding: '12px 26px', borderRadius: 34, background: 'rgba(6,8,18,0.66)', border: `2px solid ${it.col}aa`, boxShadow: `0 0 22px ${it.col}44`}}>
            <div style={{width: 18, height: 18, borderRadius: 9, background: it.col, boxShadow: `0 0 12px ${it.col}`}} />
            <div style={{fontWeight: 700, fontSize: 32, color: '#fff'}}>{it.txt}</div>
          </div>
        );
      })}
    </div>
  );
};

export const Cierre: React.FC<{t: number; dur: number}> = ({t, dur}) => {
  const a = momento('¿Empiezas', '¿Empiezas') - escena('final').inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 1.4, dur + 1, 0.7);
  return (
    <>
      <div style={{position: 'absolute', left: 40, right: 40, top: 250, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: F}}>
        <div style={{fontWeight: 600, fontSize: 40, color: '#c8fff0', letterSpacing: 3, textShadow: sombra}}>30 MINUTOS AL DÍA</div>
        <div style={{fontWeight: 800, fontSize: 104, lineHeight: 1.05, color: '#fff', letterSpacing: 3, whiteSpace: 'nowrap', textShadow: '0 0 44px rgba(90,255,200,0.7), 0 6px 20px rgba(0,0,0,0.85)'}}>¿EMPIEZAS HOY?</div>
      </div>
      <div style={{position: 'absolute', left: 80, right: 80, top: 520, textAlign: 'center', opacity: o2, fontFamily: F, fontWeight: 500, fontSize: 25, color: 'rgba(255,255,255,0.82)', lineHeight: 1.35, textShadow: sombra}}>
        Contenido educativo. Si tienes alguna enfermedad,
        <br />
        consulta a tu médico antes de empezar.
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ subtítulos */
const CLAVE = /^(caminas|caminar|30|minutos|días|paso|10|corazón|rápido|sangre|músculos|piernas|energía|azúcar|glucosa|cerebro|oxígeno|ánimo|estrés|grasa|combustible|1|semana|duermes|profundo|insulina|2|semanas|mitocondrias|energía|escaleras|cansas|mes|arterias|flexibles|tensión|huesos|fuertes|infartos|diabetes|gimnasio|cuerpo|empiezas|hoy)/i;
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
