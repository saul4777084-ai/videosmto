import React from 'react';
import {interpolate} from 'remotion';
import {aparece} from '../cola/hud';
import tiempos from './tiempos.json';

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si dejas el alcohol durante 30 días?": título,
 * hito de la línea de tiempo (24 h · 3 días · 1 semana · 2 semanas · 1 mes), trabajo del hígado,
 * hormona del agua, síntomas de abstinencia, aviso médico, hipnograma, calorías, mejoras del mes,
 * cierre y subtítulos palabra a palabra. Valores aproximados e ilustrativos.
 */

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const F = 'Poppins, sans-serif';
const CIAN = '#7ad8ff';
const AMBAR = '#ffb347';
const AGUA = '#5ad8ff';
const LILA = '#c08aff';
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

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{t: number}> = ({t}) => {
  const fin = momento('Vamos', 'Vamos') + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl), transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`});
  return (
    <div style={{position: 'absolute', left: 20, right: 20, top: 250, textAlign: 'center', opacity: o, transform: `scale(${esc})`, fontFamily: F}}>
      <div style={{...l(0), fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: 2, textShadow: sombra}}>¿QUÉ LE PASA A TU CUERPO</div>
      <div style={{...l(1), fontWeight: 800, fontSize: 74, lineHeight: 1.1, color: '#fff', letterSpacing: 1, marginTop: 6, whiteSpace: 'nowrap', textShadow: `0 0 40px rgba(255,180,90,0.7), ${sombra}`}}>
        SI DEJAS EL <span style={{color: AMBAR}}>ALCOHOL</span>
      </div>
      <div style={{...l(2), fontWeight: 800, fontSize: 110, lineHeight: 1.05, color: '#fff', letterSpacing: 6, whiteSpace: 'nowrap', textShadow: `0 0 50px rgba(125,255,176,0.6), ${sombra}`}}>30 DÍAS?</div>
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
  {id: 'h24', grande: '24 HORAS', corto: '24 h'},
  {id: 'd3', grande: '3 DÍAS', corto: '3 días'},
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
      <div style={{transform: `scale(${golpe})`, padding: '6px 40px', borderRadius: 18, background: 'rgba(4,14,30,0.55)', border: `2px solid ${CIAN}66`, boxShadow: `0 0 30px ${CIAN}33`}}>
        <div style={{fontWeight: 800, fontSize: 70, color: '#fff', letterSpacing: 5, textAlign: 'center', textShadow: `0 0 24px ${CIAN}aa`}}>{HITOS[k].grande}</div>
      </div>
      <div style={{position: 'relative', width: W, height: 64, marginTop: 18}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: 'rgba(122,216,255,0.18)'}} />
        <div style={{position: 'absolute', left: 0, width: Math.max(0, avance) * paso, top: 9, height: 4, borderRadius: 2, background: CIAN, boxShadow: `0 0 10px ${CIAN}`}} />
        {HITOS.map((h, i) => {
          const on = Math.min(1, Math.max(0, avance - i + 1));
          const actual = i === k;
          return (
            <div key={h.id} style={{position: 'absolute', left: i * paso, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: actual ? 22 : 16, height: actual ? 22 : 16, marginTop: actual ? 0 : 3, borderRadius: 11, background: on > 0.5 ? CIAN : 'rgba(122,216,255,0.25)', boxShadow: on > 0.5 ? `0 0 ${actual ? 18 : 8}px ${CIAN}` : 'none'}} />
              <div style={{marginTop: 6, fontSize: actual ? 22 : 19, fontWeight: actual ? 800 : 600, color: actual ? '#fff' : `rgba(255,255,255,${0.4 + on * 0.25})`, whiteSpace: 'nowrap'}}>{h.corto}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ 24 horas: hígado */
export const PanelHigado: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('24 horas', 'hígado') - 0.2;
  const fin = momento('Mientras hay', 'Mientras') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const d = momento('24 horas', 'descansa');
  const k = interpolate(tAbs, [d - 0.4, d + 0.8], [0, 1], cl);
  return (
    <Caja o={o} color={k > 0.5 ? VERDE : AMBAR}>
      <Cabecera>ALCOHOL EN SANGRE</Cabecera>
      <div style={{fontWeight: 800, fontSize: 60, color: '#fff', lineHeight: 1.05, marginTop: 6, textShadow: `0 0 22px ${k > 0.5 ? VERDE : AMBAR}`}}>
        {k > 0.5 ? '0' : '0,5'}
        <span style={{fontSize: 28}}> g/L</span>
      </div>
      <Barra v={0.6 * (1 - k)} color={AMBAR} alto={16} />
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 21, fontWeight: 700, color: '#fff'}}>
        <span>{k > 0.5 ? 'Hígado en reposo' : 'Hígado trabajando'}</span>
        <span style={{color: k > 0.5 ? VERDE : AMBAR, fontWeight: 800}}>{k > 0.5 ? '✓' : '⚙'}</span>
      </div>
      <Nota>Elimina ≈ 1 consumición por hora · ilustrativo</Nota>
    </Caja>
  );
};

/** Mientras hay alcohol: el hígado lo elimina primero; lo demás espera. */
export const PanelPrioridad: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('Mientras hay', 'Mientras') - 0.1;
  const fin = momento('Y tus riñones', 'Y') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const antes = momento('Mientras hay', 'antes');
  const tox = momento('Mientras hay', 'tóxico');
  const o1 = interpolate(tAbs, [antes - 0.6, antes - 0.2], [0, 1], cl);
  const o2 = interpolate(tAbs, [antes, antes + 0.4], [0, 1], cl);
  const o3 = interpolate(tAbs, [tox - 0.2, tox + 0.3], [0, 1], cl);
  const fila = (n: string, txt: string, col: string, est: string, op: number) => (
    <div style={{opacity: op, display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, fontSize: 22, fontWeight: 700, color: '#fff'}}>
      <span style={{width: 32, height: 32, borderRadius: 16, background: col, color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, fontWeight: 800}}>{n}</span>
      <span style={{flex: 1}}>{txt}</span>
      <span style={{fontSize: 18, color: 'rgba(255,255,255,0.7)'}}>{est}</span>
    </div>
  );
  return (
    <Caja o={o} color={AMBAR}>
      <Cabecera>PRIORIDAD DEL HÍGADO</Cabecera>
      <div style={{fontWeight: 600, fontSize: 19, color: 'rgba(255,255,255,0.7)'}}>mientras hay alcohol</div>
      {fila('1', 'Alcohol', AMBAR, 'primero', o1)}
      {fila('2', 'Grasas y azúcar', '#d8c890', 'en espera', o2)}
      <div style={{opacity: o3, marginTop: 12, padding: '6px 12px', borderRadius: 10, background: 'rgba(255,90,90,0.15)', border: `1px solid ${ROJO}88`, fontSize: 21, fontWeight: 800, color: '#ffb0b0', textAlign: 'center'}}>⚠ Para él es un tóxico</div>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 24 horas: riñones y hormona */
export const PanelAgua: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('h24');
  const a = momento('Y tus riñones', 'riñones') - 0.2;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const h = momento('Y tus riñones', 'hormona');
  const k = interpolate(tAbs, [h - 0.2, h + 1.2], [0, 1], cl);
  return (
    <Caja o={o} color={k > 0.5 ? AGUA : AMBAR} fondo="rgba(4,12,24,0.66)">
      <Cabecera>HORMONA ANTIDIURÉTICA</Cabecera>
      <div style={{fontWeight: 600, fontSize: 19, color: 'rgba(255,255,255,0.7)'}}>la que retiene el agua</div>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 22, fontWeight: 700, color: '#fff'}}>
        <span>Con alcohol</span>
        <span style={{color: ROJO}}>bloqueada</span>
      </div>
      <Barra v={0.15} color={ROJO} />
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 22, fontWeight: 700, color: '#fff', opacity: 0.35 + 0.65 * k}}>
        <span>Sin alcohol</span>
        <span style={{color: AGUA}}>activa ✓</span>
      </div>
      <Barra v={0.15 + 0.75 * k} color={AGUA} />
      <Nota>Por eso el alcohol hace orinar más y deshidrata</Nota>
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

export const Abstinencia: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Nervios', col: LILA, a: momento('El alcohol frena', 'nervios')},
    {txt: 'Sudor', col: AGUA, a: momento('El alcohol frena', 'sudor')},
    {txt: 'Mal sueño', col: '#8a9aff', a: momento('El alcohol frena', 'sueño')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Abstinencia" desde={lista[0].a - 0.4} hasta={momento('Si bebías mucho', 'Si') - 0.2} nota="Suele ser más intensa los primeros días" />;
};

/** Aviso médico grande en el centro. */
export const AvisoMedico: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('Si bebías mucho', 'Si') - 0.1;
  const o = aparece(tAbs, a, escena('d3').fin + 0.2, 0.4);
  const pulso = 0.6 + 0.4 * Math.abs(Math.sin(tAbs * 3));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 560, display: 'flex', justifyContent: 'center', opacity: o, transform: `scale(${0.92 + 0.08 * o})`, fontFamily: F}}>
      <div style={{padding: '22px 30px', borderRadius: 24, background: 'rgba(30,4,6,0.72)', border: `3px solid ${ROJO}`, boxShadow: `0 0 ${30 + pulso * 30}px ${ROJO}88`, textAlign: 'center'}}>
        <div style={{fontWeight: 800, fontSize: 44, color: '#fff', letterSpacing: 2}}>⚠ IMPORTANTE</div>
        <div style={{fontWeight: 700, fontSize: 30, color: '#ffd0d0', marginTop: 8, lineHeight: 1.3}}>
          Si bebes mucho a diario,
          <br />
          déjalo con ayuda médica
        </div>
        <div style={{fontWeight: 500, fontSize: 19, color: 'rgba(255,255,255,0.65)', marginTop: 10}}>La abstinencia grave puede ser peligrosa</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ 1 semana: hipnograma */
/** Fases del sueño (0 = despierto, 1 = REM, 2 = ligero, 3 = profundo) a lo largo de 8 horas. */
const fase = (h: number, alcohol: boolean) => {
  const ciclo = (h % 1.5) / 1.5;
  const n = Math.floor(h / 1.5);
  if (!alcohol) {
    const prof = Math.max(0.3, 1 - n * 0.22);
    if (ciclo < 0.15) return 2;
    if (ciclo < 0.55) return 2 + prof;
    if (ciclo < 0.75) return 2;
    return 1;
  }
  // con alcohol: profundo al principio, luego sueño ligero y despertares, poco REM
  if (h < 2.5) return ciclo < 0.12 ? 2 : 3;
  const desp = Math.sin(h * 7.3) * Math.sin(h * 3.1) > 0.55;
  if (desp) return 0;
  return h > 6 && ciclo > 0.8 ? 1.2 : 2 + 0.25 * Math.sin(h * 4);
};
export const Hipnograma: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('sem1');
  const a = momento('El alcohol te', 'El') - 0.1;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.45);
  const W = 380;
  const H = 120;
  const r1 = interpolate(tAbs, [a + 0.3, momento('El alcohol te', 'sueñas') + 0.4], [0, 1], cl);
  const s = momento('Sin él', 'Sin') - 0.1;
  const r2 = interpolate(tAbs, [s, s + 2.2], [0, 1], cl);
  const linea = (alcohol: boolean, prog: number) => {
    const pts: string[] = [];
    for (let h = 0; h <= 8 * prog; h += 0.05) pts.push(`${((h / 8) * W).toFixed(1)},${((fase(h, alcohol) / 3) * H).toFixed(1)}`);
    return pts.join(' ');
  };
  const graf = (titulo: string, col: string, alcohol: boolean, prog: number, op: number) => (
    <div style={{opacity: op, marginTop: 10}}>
      <div style={{fontSize: 20, fontWeight: 700, color: col}}>{titulo}</div>
      <svg width={W} height={H + 6} style={{display: 'block', overflow: 'visible', marginTop: 4}}>
        {[0, 1, 2, 3].map((k) => (
          <line key={k} x1={0} x2={W} y1={(k / 3) * H} y2={(k / 3) * H} stroke="rgba(255,255,255,0.08)" />
        ))}
        <polyline points={linea(alcohol, prog)} fill="none" stroke={col} strokeWidth={4} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 5px ${col})`}} />
      </svg>
    </div>
  );
  return (
    <div style={{position: 'absolute', right: 36, top: 540, width: W + 40, padding: '16px 20px', borderRadius: 18, background: 'rgba(4,6,22,0.68)', border: '1px solid rgba(138,154,255,0.4)', opacity: o, fontFamily: F}}>
      <Cabecera>TU NOCHE · 8 HORAS</Cabecera>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 15, color: 'rgba(255,255,255,0.55)', marginTop: 2}}>
        <span>arriba: despierto · abajo: sueño profundo</span>
      </div>
      {graf('Con alcohol', AMBAR, true, r1, 1)}
      {graf('Sin alcohol', '#8a9aff', false, r2, r2 > 0 ? 1 : 0.25)}
      <Nota>Ilustrativo · menos REM y más despertares con alcohol</Nota>
    </div>
  );
};

/* ------------------------------------------------------------------ 2 semanas: calorías */
export const PanelCalorias: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('sem2');
  const a = momento('Y dejas', 'calorías') - 0.3;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const n = momento('Y dejas', '150');
  const kcal = Math.round(interpolate(tAbs, [n - 0.9, n + 0.3], [0, 150], cl));
  const o2 = interpolate(tAbs, [n + 0.6, n + 1.0], [0, 1], cl);
  return (
    <Caja o={o} color={ORO} fondo="rgba(22,14,2,0.66)">
      <Cabecera>1 CERVEZA (33 cl)</Cabecera>
      <div style={{fontWeight: 800, fontSize: 76, color: '#fff', lineHeight: 1.05, marginTop: 6, textShadow: `0 0 22px ${ORO}`}}>
        ≈{kcal}
        <span style={{fontSize: 32}}> kcal</span>
      </div>
      <div style={{fontSize: 21, fontWeight: 700, color: ORO, marginTop: 4}}>Calorías vacías: sin nutrientes</div>
      <div style={{opacity: o2, marginTop: 10, fontSize: 20, fontWeight: 600, color: 'rgba(255,255,255,0.8)'}}>
        1 al día en un mes ≈ <span style={{color: '#fff', fontWeight: 800}}>4.500 kcal</span>
      </div>
      <Nota>Valor aproximado · depende del tipo de cerveza</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 mes: mejoras */
export const PanelMes: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('mes1');
  const a = momento('En estudios', 'En') - 0.1;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const filas = [
    {txt: 'Tensión arterial', val: '↓ baja', col: CIAN, a: momento('En estudios', 'tensión')},
    {txt: 'Respuesta a la insulina', val: '↑ mejora', col: VERDE, a: momento('En estudios', 'insulina')},
    {txt: 'Piel más hidratada', val: '✓', col: '#ffc8a8', a: momento('Y tu piel', 'piel')},
  ];
  return (
    <Caja o={o} color={VERDE} fondo="rgba(2,18,12,0.64)" ancho={420}>
      <Cabecera>TRAS 1 MES SIN ALCOHOL</Cabecera>
      {filas.map((f) => {
        const k = interpolate(tAbs, [f.a - 0.2, f.a + 0.3], [0, 1], cl);
        return (
          <div key={f.txt} style={{opacity: k, transform: `translateX(${(1 - k) * 20}px)`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, padding: '8px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.06)', border: `1px solid ${f.col}55`}}>
            <span style={{fontSize: 22, fontWeight: 700, color: '#fff'}}>{f.txt}</span>
            <span style={{fontSize: 22, fontWeight: 800, color: f.col}}>{f.val}</span>
          </div>
        );
      })}
      <Nota>Estudio con bebedores moderados (BMJ Open, 2018) · varía según la persona</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const fin = momento('¿Te atreves', '¿Te') - 0.2;
  const items = [
    {txt: 'Tu cuerpo se repara', a: momento('Tu cuerpo es', 'repararse'), col: VERDE},
    {txt: 'Lo notas en 30 días', a: momento('30 días sin', 'notarlo'), col: CIAN},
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
  const a = momento('¿Te atreves', '¿Te') - escena('final').inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 1.6, dur + 1, 0.7);
  return (
    <>
      <div style={{position: 'absolute', left: 40, right: 40, top: 250, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: F}}>
        <div style={{fontWeight: 600, fontSize: 40, color: '#c8ffe0', letterSpacing: 3, textShadow: sombra}}>30 DÍAS SIN ALCOHOL</div>
        <div style={{fontWeight: 800, fontSize: 112, lineHeight: 1.05, color: '#fff', letterSpacing: 4, whiteSpace: 'nowrap', textShadow: '0 0 44px rgba(125,255,176,0.7), 0 6px 20px rgba(0,0,0,0.85)'}}>¿TE ATREVES?</div>
      </div>
      <div style={{position: 'absolute', left: 80, right: 80, top: 520, textAlign: 'center', opacity: o2, fontFamily: F, fontWeight: 500, fontSize: 25, color: 'rgba(255,255,255,0.82)', lineHeight: 1.35, textShadow: sombra}}>
        Contenido educativo. Si bebes mucho a diario,
        <br />
        pide ayuda a tu médico para dejarlo.
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ subtítulos */
const CLAVE = /^(alcohol|30|días|copa|24|horas|hígado|descansa|tóxico|riñones|agua|hormona|3|cerebro|cambio|neuronas|activas|nervios|sudor|sueño|médica|peligroso|1|semana|duermes|mejor|profundo|sueñas|descansa|clara|2|semanas|estómago|ardor|acidez|calorías|vacías|cerveza|150|mes|grasa|recupera|tensión|insulina|piel|hidratada|cuerpo|repararse|notarlo|atreves)/i;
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
