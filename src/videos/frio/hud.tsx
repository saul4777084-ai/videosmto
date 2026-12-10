import React from 'react';
import {interpolate} from 'remotion';
import {aparece} from '../cola/hud';
import tiempos from './tiempos.json';

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si te duchas con agua fría cada día durante 30 días?":
 * título, hito de la línea de tiempo (5 s · 1 min · 1 día · 1 semana · 1 mes), choque por frío,
 * noradrenalina, respiración, al salir de la ducha, ánimo, adaptación del pulso, estudio de las
 * bajas por enfermedad, calma, consejos, cierre y subtítulos palabra a palabra.
 * Valores aproximados e ilustrativos salvo los del estudio citado.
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

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{t: number}> = ({t}) => {
  const fin = momento('Vamos', 'Vamos') + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl), transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`});
  return (
    <div style={{position: 'absolute', left: 20, right: 20, top: 250, textAlign: 'center', opacity: o, transform: `scale(${esc})`, fontFamily: F}}>
      <div style={{...l(0), fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: 2, textShadow: sombra}}>¿QUÉ LE PASA A TU CUERPO</div>
      <div style={{...l(1), fontWeight: 800, fontSize: 56, lineHeight: 1.15, color: '#fff', letterSpacing: 1, marginTop: 6, whiteSpace: 'nowrap', textShadow: `0 0 40px rgba(90,216,255,0.6), ${sombra}`}}>
        SI TE DUCHAS CON <span style={{color: CIAN}}>AGUA FRÍA</span>
      </div>
      <div style={{...l(2), fontWeight: 800, fontSize: 84, lineHeight: 1.08, color: '#fff', letterSpacing: 3, whiteSpace: 'nowrap', textShadow: `0 0 50px rgba(90,216,255,0.6), ${sombra}`}}>DURANTE 30 DÍAS?</div>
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
  {id: 'seg5', grande: '5 SEGUNDOS', corto: '5 s'},
  {id: 'min1', grande: '1 MINUTO', corto: '1 min'},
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
      <div style={{transform: `scale(${golpe})`, padding: '6px 40px', borderRadius: 18, background: 'rgba(4,14,30,0.55)', border: `2px solid ${CIAN}66`, boxShadow: `0 0 30px ${CIAN}33`}}>
        <div style={{fontWeight: 800, fontSize: 70, color: '#fff', letterSpacing: 5, textAlign: 'center', textShadow: `0 0 24px ${CIAN}aa`}}>{HITOS[k].grande}</div>
      </div>
      <div style={{position: 'relative', width: W, height: 64, marginTop: 18}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: 'rgba(90,216,255,0.18)'}} />
        <div style={{position: 'absolute', left: 0, width: Math.max(0, avance) * paso, top: 9, height: 4, borderRadius: 2, background: CIAN, boxShadow: `0 0 10px ${CIAN}`}} />
        {HITOS.map((h, i) => {
          const on = Math.min(1, Math.max(0, avance - i + 1));
          const actual = i === k;
          return (
            <div key={h.id} style={{position: 'absolute', left: i * paso, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: actual ? 22 : 16, height: actual ? 22 : 16, marginTop: actual ? 0 : 3, borderRadius: 11, background: on > 0.5 ? CIAN : 'rgba(90,216,255,0.25)', boxShadow: on > 0.5 ? `0 0 ${actual ? 18 : 8}px ${CIAN}` : 'none'}} />
              <div style={{marginTop: 6, fontSize: actual ? 22 : 19, fontWeight: actual ? 800 : 600, color: actual ? '#fff' : `rgba(255,255,255,${0.4 + on * 0.25})`, whiteSpace: 'nowrap'}}>{h.corto}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ 5 segundos: choque por frío */
export const PanelChoque: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('seg5');
  const a = momento('Coges aire', 'Coges') - 0.1;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const boc = interpolate(tAbs, [momento('Coges aire', 'aire') - 0.2, momento('Coges aire', 'aire') + 0.3], [0, 1], cl);
  const c = momento('Coges aire', 'acelera');
  const lpm = Math.round(interpolate(tAbs, [c - 0.3, c + 1.4], [72, 118], cl));
  const ch = interpolate(tAbs, [momento('Coges aire', 'choque') - 0.2, momento('Coges aire', 'choque') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={ROJO}>
      <Cabecera>RESPIRACIÓN</Cabecera>
      <div style={{fontWeight: 800, fontSize: 34, color: '#fff', marginTop: 2, opacity: 0.35 + boc * 0.65}}>Bocanada de aire</div>
      <div style={{marginTop: 12}}>
        <Cabecera>PULSO</Cabecera>
      </div>
      <div style={{fontWeight: 800, fontSize: 60, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${ROJO}`}}>
        {lpm}
        <span style={{fontSize: 28}}> lpm</span>
      </div>
      <Ecg tAbs={tAbs} lpm={lpm} />
      <div style={{opacity: ch, marginTop: 8, fontSize: 22, fontWeight: 800, color: AMBAR}}>⚡ Choque por frío</div>
      <Nota>Dura alrededor de un minuto · valores ilustrativos</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 minuto: noradrenalina y respiración */
export const PanelNora: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('Tu cerebro libera', 'Tu') - 0.1;
  const fin = momento('Y tu respiración', 'Y') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const n = interpolate(tAbs, [momento('Tu cerebro libera', 'noradrenalina') - 0.4, momento('Tu cerebro libera', 'noradrenalina') + 1.2], [0, 1], cl);
  const al = interpolate(tAbs, [momento('Tu cerebro libera', 'alerta') - 0.2, momento('Tu cerebro libera', 'alerta') + 0.3], [0, 1], cl);
  const de = interpolate(tAbs, [momento('Tu cerebro libera', 'despierto') - 0.2, momento('Tu cerebro libera', 'despierto') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={ORO} fondo="rgba(18,14,2,0.66)">
      <Cabecera>NORADRENALINA</Cabecera>
      <div style={{fontWeight: 800, fontSize: 56, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${ORO}`}}>↑ sube</div>
      <Barra v={0.15 + n * 0.8} color={ORO} alto={16} />
      <div style={{opacity: al, marginTop: 10, fontSize: 22, fontWeight: 700, color: '#fff3c8'}}>✓ Más alerta</div>
      <div style={{opacity: de, marginTop: 4, fontSize: 22, fontWeight: 700, color: '#fff3c8'}}>✓ Más despierto</div>
      <Nota>Mensajero del cerebro y del sistema nervioso</Nota>
    </Caja>
  );
};

export const PanelRespira: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('min1');
  const a = momento('Y tu respiración', 'respiración') - 0.3;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const rpm = Math.round(interpolate(tAbs, [momento('Y tu respiración', 'poco') - 0.4, momento('Y tu respiración', 'calmarse') + 0.6], [28, 14], cl));
  const k = interpolate(tAbs, [momento('Y tu respiración', 'calmarse') - 0.2, momento('Y tu respiración', 'calmarse') + 0.4], [0, 1], cl);
  return (
    <Caja o={o} color={VERDE}>
      <Cabecera>RESPIRACIONES</Cabecera>
      <div style={{fontWeight: 800, fontSize: 60, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${VERDE}`}}>
        {rpm}
        <span style={{fontSize: 26}}> por minuto</span>
      </div>
      <Barra v={rpm / 32} color={rpm > 20 ? AMBAR : VERDE} alto={16} />
      <div style={{opacity: k, marginTop: 10, fontSize: 22, fontWeight: 700, color: '#d8ffe8'}}>✓ Vuelve la calma</div>
      <Nota>Valores ilustrativos</Nota>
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

export const AlSalir: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Vasos abiertos', col: ROJO, a: momento('1 día', 'abren')},
    {txt: 'Piel enrojecida', col: NARANJA, a: momento('1 día', 'enrojece')},
    {txt: 'Entras en calor', col: AMBAR, a: momento('1 día', 'calor')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Al salir de la ducha" desde={momento('1 día', 'salir') - 0.3} hasta={momento('Muchas personas', 'Muchas') - 0.2} nota="La sangre vuelve a la piel" />;
};

export const Animo: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Más energía', col: ORO, a: momento('Muchas personas', 'energía')},
    {txt: 'Mejor humor', col: VERDE, a: momento('Muchas personas', 'humor')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Lo que cuentan" desde={momento('Muchas personas', 'Muchas') - 0.1} hasta={escena('dia1').fin + 0.1} nota="Sensación personal: no le pasa igual a todo el mundo" />;
};

export const Calma: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Respirar despacio', col: CIAN, a: momento('Y aprendes', 'calma') - 0.4},
    {txt: 'Mantener la calma', col: VERDE, a: momento('Y aprendes', 'calma')},
    {txt: 'Aguantar lo incómodo', col: AMBAR, a: momento('Y aprendes', 'incómodo')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Aprendes a…" desde={momento('Y aprendes', 'Y') - 0.1} hasta={escena('mes1').fin + 0.1} />;
};

/* ------------------------------------------------------------------ 1 semana: el pulso se acostumbra */
export const PanelHabitua: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('1 semana', 'acostumbra') - 0.4;
  const fin = momento('Y el frío activa', 'Y') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const d1 = interpolate(tAbs, [a + 0.3, a + 1.0], [0, 1], cl);
  const s1 = interpolate(tAbs, [momento('1 semana', 'menos') - 0.6, momento('1 semana', 'menos') + 0.4], [0, 1], cl);
  const fila = (txt: string, v: number, col: string, k: number, val: string) => (
    <div style={{opacity: k, marginTop: 12}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 700, color: '#fff'}}>
        <span>{txt}</span>
        <span style={{color: col}}>{val}</span>
      </div>
      <Barra v={v * k} color={col} alto={18} />
    </div>
  );
  return (
    <Caja o={o} color={CIAN}>
      <Cabecera>EL PULSO SE DISPARA…</Cabecera>
      {fila('Día 1', 0.9, ROJO, d1, 'mucho')}
      {fila('Semana 1', 0.5, CIAN, s1, 'menos')}
      <div style={{opacity: s1, marginTop: 12, fontSize: 21, fontWeight: 700, color: '#d0f4ff'}}>Tu cuerpo se adapta al frío</div>
      <Nota>Respuesta al choque por frío · ilustrativo</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 mes: el estudio */
export const PanelEstudio: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('1 mes', 'estudio') - 0.3;
  const fin = momento('Y aprendes', 'Y') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const p = momento('1 mes', 'personas');
  const n = Math.round(interpolate(tAbs, [p - 1.0, p + 0.6], [0, 3018], cl));
  const g = interpolate(tAbs, [momento('1 mes', 'fría') - 0.4, momento('1 mes', 'fría') + 0.3], [0, 1], cl);
  const en = momento('1 mes', 'enfermedad');
  const b = interpolate(tAbs, [momento('1 mes', '30') - 0.3, en + 0.6], [0, 1], cl);
  const m = interpolate(tAbs, [momento('No enfermaban', 'menos') - 0.3, momento('No enfermaban', 'menos') + 0.3], [0, 1], cl);
  const lv = interpolate(tAbs, [momento('No enfermaban', 'mejor') - 0.3, momento('No enfermaban', 'mejor') + 0.3], [0, 1], cl);
  const leyenda = (col: string, txt: string, k: number) => (
    <div style={{opacity: k, display: 'flex', alignItems: 'center', gap: 10, marginTop: 6}}>
      <div style={{width: 14, height: 14, borderRadius: 7, background: col, boxShadow: `0 0 10px ${col}`}} />
      <span style={{fontSize: 19, fontWeight: 600, color: 'rgba(255,255,255,0.85)'}}>{txt}</span>
    </div>
  );
  return (
    <Caja o={o} color={CIAN} ancho={430} top={360}>
      <Cabecera>ESTUDIO CON</Cabecera>
      <div style={{fontWeight: 800, fontSize: 52, color: '#fff', lineHeight: 1.05, marginTop: 2, textShadow: `0 0 22px ${CIAN}`}}>
        {n >= 1000 ? `${Math.floor(n / 1000)}.${String(n % 1000).padStart(3, '0')}` : n}
        <span style={{fontSize: 24}}> personas</span>
      </div>
      {leyenda(NARANJA, 'Ducha caliente', g)}
      {leyenda(CIAN, 'Final con agua fría', g)}
      <div style={{opacity: b, marginTop: 12, padding: '8px 12px', borderRadius: 12, background: 'rgba(90,216,255,0.08)', border: `1px solid ${CIAN}55`}}>
        <div style={{fontSize: 19, fontWeight: 700, color: 'rgba(255,255,255,0.8)'}}>Bajas por enfermedad</div>
        <div style={{fontSize: 40, fontWeight: 800, color: CIAN, lineHeight: 1.1}}>−29 %</div>
        {leyenda('#ff2a3a', 'De baja', b)}
      </div>
      <div style={{opacity: m, marginTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 700}}>
        <span style={{color: '#fff'}}>Días enfermo</span>
        <span style={{color: AMBAR}}>= igual</span>
      </div>
      {leyenda(ORO, 'Enfermo, pero trabajando', lv)}
      <Nota>Buijze et al., PLoS One 2016 · 30-90 s de agua fría</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const fin = momento('¿Te atreverías', '¿Te') - 0.2;
  const items = [
    {txt: '30 s de agua fría al final', a: momento('Empieza con', '30'), col: CIAN},
    {txt: 'Ve subiendo poco a poco', a: momento('Empieza con', 'subiendo'), col: VERDE},
    {txt: '¿Corazón o tensión? Consulta', a: momento('Si tienes', 'corazón'), col: AMBAR},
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
  const a = momento('¿Te atreverías', '¿Te') - escena('final').inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 1.4, dur + 1, 0.7);
  return (
    <>
      <div style={{position: 'absolute', left: 40, right: 40, top: 250, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: F}}>
        <div style={{fontWeight: 600, fontSize: 40, color: '#c8f0ff', letterSpacing: 3, textShadow: sombra}}>Y TÚ…</div>
        <div style={{fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: '#fff', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: '0 0 44px rgba(90,216,255,0.7), 0 6px 20px rgba(0,0,0,0.85)'}}>¿TE ATREVES</div>
        <div style={{fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: CIAN, letterSpacing: 2, whiteSpace: 'nowrap', textShadow: '0 0 44px rgba(90,216,255,0.7), 0 6px 20px rgba(0,0,0,0.85)'}}>MAÑANA?</div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 590, textAlign: 'center', opacity: o2, fontFamily: F, fontWeight: 500, fontSize: 25, color: 'rgba(255,255,255,0.82)', lineHeight: 1.35, textShadow: sombra}}>
        Contenido educativo. El frío sube el pulso
        <br />
        y la tensión: si tienes problemas de corazón
        <br />
        o de tensión, consulta antes con tu médico.
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ subtítulos */
const CLAVE = /^(duchas|agua|fría|frío|30|días|5|segundos|piel|sensores|cerebro|aire|corazón|acelera|choque|1|minuto|vasos|estrechan|calor|noradrenalina|alerta|despierto|respiración|calmarse|día|abren|enrojece|energía|humor|semana|acostumbra|suave|menos|grasa|parda|quema|energía|mes|estudio|3\.000|personas|enfermedad|mejor|calma|incómodo|subiendo|tensión|médico|mañana)/i;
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
