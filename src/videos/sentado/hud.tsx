import React from 'react';
import {interpolate} from 'remotion';
import {aparece} from '../cola/hud';
import tiempos from './tiempos.json';

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si pasas 10 horas sentado al día durante 30 días?":
 * título, hito de la línea de tiempo (1 h · 3 h · 1 día · 2 semanas · 1 mes), gasto de energía,
 * circulación, estudios citados, azúcar tras comer, carga del cuello, chips sincronizados, consejos,
 * cierre y subtítulos palabra a palabra. Valores ilustrativos salvo los de los estudios.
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

const FUEGO = '#7aa8ff';
const AMARILLO = '#ffe07a';
const VERDE2 = '#5affb0';

/* ------------------------------------------------------------------ título */
export const Titulo: React.FC<{t: number}> = ({t}) => {
  const fin = momento('Vamos', 'Vamos') + 0.6;
  const o = aparece(t, 0.3, fin, 0.5);
  const esc = interpolate(t, [0.3, fin], [1.07, 1], cl);
  const l = (k: number) => ({opacity: interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [0, 1], cl), transform: `translateY(${interpolate(t, [0.3 + k * 0.25, 0.8 + k * 0.25], [24, 0], cl)}px)`});
  const glow = `0 0 40px rgba(122,168,255,0.6), ${sombra}`;
  return (
    <div style={{position: 'absolute', left: 20, right: 20, top: 250, textAlign: 'center', opacity: o, transform: `scale(${esc})`, fontFamily: F}}>
      <div style={{...l(0), fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: 2, textShadow: sombra}}>¿QUÉ LE PASA A TU CUERPO</div>
      <div style={{...l(1), fontWeight: 800, fontSize: 56, lineHeight: 1.15, color: '#fff', letterSpacing: 1, marginTop: 6, whiteSpace: 'nowrap', textShadow: glow}}>
        SI PASAS <span style={{color: FUEGO}}>10 HORAS SENTADO</span>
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
  {id: 'h1', grande: '1 HORA', corto: '1 h'},
  {id: 'h3', grande: '3 HORAS', corto: '3 h'},
  {id: 'dia1', grande: '1 DÍA', corto: '1 día'},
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
      <div style={{transform: `scale(${golpe})`, padding: '6px 40px', borderRadius: 18, background: 'rgba(6,14,34,0.55)', border: `2px solid ${FUEGO}66`, boxShadow: `0 0 30px ${FUEGO}33`}}>
        <div style={{fontWeight: 800, fontSize: 64, color: '#fff', letterSpacing: 4, textAlign: 'center', textShadow: `0 0 24px ${FUEGO}aa`}}>{HITOS[k].grande}</div>
      </div>
      <div style={{position: 'relative', width: W, height: 64, marginTop: 18}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: 'rgba(122,168,255,0.18)'}} />
        <div style={{position: 'absolute', left: 0, width: Math.max(0, avance) * paso, top: 9, height: 4, borderRadius: 2, background: FUEGO, boxShadow: `0 0 10px ${FUEGO}`}} />
        {HITOS.map((h, i) => {
          const on = Math.min(1, Math.max(0, avance - i + 1));
          const actual = i === k;
          return (
            <div key={h.id} style={{position: 'absolute', left: i * paso, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: actual ? 22 : 16, height: actual ? 22 : 16, marginTop: actual ? 0 : 3, borderRadius: 11, background: on > 0.5 ? FUEGO : 'rgba(122,168,255,0.25)', boxShadow: on > 0.5 ? `0 0 ${actual ? 18 : 8}px ${FUEGO}` : 'none'}} />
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

/* ------------------------------------------------------------------ 1 hora */
const QUIETO = '#5a7aff';
const MUEVE = '#5affb0';
const GRASA = '#ffd04a';
const CARGA = '#ff6a4a';

export const Piernas: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Los músculos más grandes', col: NARANJA, a: momento('1 hora', 'grandes')},
    {txt: 'Casi no se mueven', col: QUIETO, a: momento('1 hora', 'mueven')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Tus piernas" desde={momento('1 hora', 'músculos') - 0.3} hasta={momento('Y tu cuerpo gasta', 'Y') - 0.2} />;
};

/** Gasto de energía aproximado (MET) según la postura. */
export const PanelEnergia: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('Y tu cuerpo gasta', 'gasta') - 0.4;
  const o = aparece(tAbs, a, escena('h1').fin + 0.2, 0.4);
  const sen = interpolate(tAbs, [a, a + 0.8], [0, 1], cl);
  const tu = interpolate(tAbs, [momento('Y tu cuerpo gasta', 'tumbado') - 0.3, momento('Y tu cuerpo gasta', 'tumbado') + 0.4], [0, 1], cl);
  const filas = [
    {txt: 'Tumbado', v: 1.0, col: '#8a9aff', on: tu},
    {txt: 'Sentado', v: 1.3, col: QUIETO, on: sen},
    {txt: 'Caminando', v: 3.5, col: MUEVE, on: tu},
  ];
  return (
    <Caja o={o} color={AMBAR}>
      <Cabecera>GASTO DE ENERGÍA</Cabecera>
      {filas.map((f) => (
        <div key={f.txt} style={{marginTop: 10, opacity: 0.25 + f.on * 0.75}}>
          <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 700, color: '#fff'}}>
            <span>{f.txt}</span>
            <span style={{color: f.col}}>×{f.v.toFixed(1).replace('.', ',')}</span>
          </div>
          <Barra v={(f.v / 4) * f.on} color={f.col} alto={14} />
        </div>
      ))}
      <Nota>Aproximado, en múltiplos del gasto en reposo (MET)</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 3 horas */
export const PanelCirculacion: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('3 horas', 'sangre') - 0.4;
  const o = aparece(tAbs, a, momento('Un estudio lo midió', 'Un') - 0.25, 0.4);
  const de = interpolate(tAbs, [momento('3 horas', 'despacio') - 0.3, momento('3 horas', 'despacio') + 1.0], [0, 1], cl);
  const pa = interpolate(tAbs, [momento('3 horas', 'pantorrillas') - 0.3, momento('3 horas', 'pantorrillas') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={ROJO}>
      <Cabecera>SANGRE EN LAS PIERNAS</Cabecera>
      <div style={{fontWeight: 800, fontSize: 52, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${ROJO}`}}>{de > 0.5 ? '↓ más lenta' : 'circula'}</div>
      <Barra v={0.85 - de * 0.5} color={ROJO} alto={16} />
      <div style={{opacity: pa, marginTop: 10, fontSize: 22, fontWeight: 700, color: '#ffd0d8'}}>Se acumula en las pantorrillas</div>
      <Nota>Valores ilustrativos</Nota>
    </Caja>
  );
};

/** Estudio de la arteria del muslo: 3 horas sentado, con y sin paseos. */
export const PanelArteria: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('Un estudio lo midió', 'estudio') - 0.3;
  const o = aparece(tAbs, a, escena('h3').fin + 0.2, 0.4);
  const pe = interpolate(tAbs, [momento('Un estudio lo midió', 'peor') - 0.4, momento('Un estudio lo midió', 'peor') + 0.6], [0, 1], cl);
  const pa = interpolate(tAbs, [momento('Pero con', 'paseo') - 0.4, momento('Pero con', 'paseo') + 0.4], [0, 1], cl);
  const fila = (txt: string, v: number, col: string, on: number, fin: string) => (
    <div style={{marginTop: 12, opacity: 0.25 + on * 0.75}}>
      <div style={{fontSize: 22, fontWeight: 700, color: '#fff'}}>{txt}</div>
      <Barra v={v} color={col} alto={16} />
      <div style={{fontSize: 20, fontWeight: 700, color: col, marginTop: 4}}>{fin}</div>
    </div>
  );
  return (
    <Caja o={o} color={AMARILLO} ancho={410}>
      <Cabecera>DILATACIÓN DE LA ARTERIA</Cabecera>
      {fila('3 h sentado sin pausas', 0.85 - pe * 0.45, ROJO, 1, pe > 0.5 ? '↓ se dilata peor' : '')}
      {fila('3 h con 5 min de paseo cada hora', 0.85, MUEVE, pa, '✓ no empeoró')}
      <Nota>Thosar y col., Med Sci Sports Exerc 2015</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 día */
/** Azúcar en sangre después de comer: sentado tarda más en bajar (esquema). */
export const PanelAzucar: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('1 día', 'comer') - 0.4;
  const o = aparece(tAbs, a, momento('Y si miras', 'Y') - 0.25, 0.4);
  const k = interpolate(tAbs, [momento('1 día', 'azúcar') - 0.3, momento('1 día', 'bajar') + 0.4], [0, 1], cl);
  const mu = interpolate(tAbs, [momento('1 día', 'mueves') - 0.3, momento('1 día', 'mueves') + 0.4], [0, 1], cl);
  const W = 360;
  const H = 130;
  const curva = (alto: number, ancho: number, lim: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 60 * lim; i++) {
      const x = i / 60;
      const y = 0.15 + alto * Math.exp(-(((x - 0.3) / ancho) ** 2));
      pts.push(`${(x * W).toFixed(1)},${(H - y * H).toFixed(1)}`);
    }
    return pts.join(' ');
  };
  return (
    <Caja o={o} color={CIAN} ancho={410}>
      <Cabecera>AZÚCAR TRAS COMER</Cabecera>
      <svg width={W} height={H + 6} style={{display: 'block', marginTop: 10}}>
        <line x1={0} y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
        {k > 0 && <polyline points={curva(0.75, 0.32, k)} fill="none" stroke={QUIETO} strokeWidth={5} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 6px ${QUIETO})`}} />}
        {mu > 0 && <polyline points={curva(0.5, 0.2, mu)} fill="none" stroke={MUEVE} strokeWidth={5} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 6px ${MUEVE})`}} />}
      </svg>
      <div style={{display: 'flex', gap: 18, marginTop: 6, fontSize: 20, fontWeight: 700}}>
        <span style={{color: QUIETO, opacity: 0.4 + k * 0.6}}>■ Sentado</span>
        <span style={{color: MUEVE, opacity: 0.3 + mu * 0.7}}>■ Moviéndote</span>
      </div>
      <Nota>Esquema ilustrativo</Nota>
    </Caja>
  );
};

/** Peso que soporta el cuello según se inclina la cabeza (estimación). */
export const PanelCuello: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('Y si miras', 'miras') - 0.3;
  const o = aparece(tAbs, a, escena('dia1').fin + 0.2, 0.4);
  const k = interpolate(tAbs, [momento('Y si miras', 'abajo') - 0.6, momento('Y si miras', 'carga') + 0.3], [0, 1], cl);
  const kg = Math.round(5 + k * 17);
  return (
    <Caja o={o} color={CARGA}>
      <Cabecera>CARGA EN EL CUELLO</Cabecera>
      <div style={{fontWeight: 800, fontSize: 64, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${CARGA}`}}>
        ≈{kg}
        <span style={{fontSize: 30}}> kg</span>
      </div>
      <div style={{fontSize: 22, fontWeight: 700, color: '#ffd8d0', marginTop: 4}}>{k > 0.5 ? 'cabeza inclinada 45°' : 'cabeza recta'}</div>
      <Barra v={(5 + k * 17) / 25} color={CARGA} alto={16} />
      <Nota>Estimación · Hansraj, Surg Technol Int 2014</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 2 semanas */
export const PanelOlsen: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('2 semanas', 'estudio') - 0.3;
  const o = aparece(tAbs, a, escena('sem2').fin + 0.2, 0.4);
  const pa = interpolate(tAbs, [momento('2 semanas', 'caminar') - 0.3, momento('2 semanas', 'caminar') + 0.5], [0, 1], cl);
  const ins = interpolate(tAbs, [momento('2 semanas', 'insulina') - 0.3, momento('2 semanas', 'insulina') + 0.4], [0, 1], cl);
  const gr = interpolate(tAbs, [momento('Y acumularon', 'grasa') - 0.3, momento('Y acumularon', 'abdomen') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={AMARILLO} ancho={410}>
      <Cabecera>2 SEMANAS CASI SIN CAMINAR</Cabecera>
      <div style={{marginTop: 10, fontSize: 22, fontWeight: 700, color: '#fff'}}>Pasos al día</div>
      <Barra v={1 - pa * 0.86} color={QUIETO} alto={14} />
      <div style={{marginTop: 12, fontSize: 24, fontWeight: 800, color: '#e8d0ff', opacity: 0.2 + ins * 0.8}}>↓ Sensibilidad a la insulina</div>
      <div style={{marginTop: 8, fontSize: 24, fontWeight: 800, color: GRASA, opacity: 0.2 + gr * 0.8}}>↑ Grasa dentro del abdomen</div>
      <Nota>Jóvenes sanos · Olsen y col., JAMA 2008</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 mes */
export const Rigidez: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Caderas rígidas', col: CARGA, a: momento('1 mes', 'rígidas')},
    {txt: 'Espalda cargada', col: NARANJA, a: momento('1 mes', 'espalda')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Tras un mes" desde={momento('1 mes', 'caderas') - 0.3} hasta={momento('Con los años', 'Con') - 0.2} />;
};

export const Riesgo: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Diabetes tipo 2', col: ROJO, a: momento('Con los años', 'diabetes')},
    {txt: 'Enfermedades del corazón', col: ROJO, a: momento('Con los años', 'corazón')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Más riesgo con los años" desde={momento('Con los años', 'riesgo') - 0.3} hasta={momento('La buena noticia', 'La') - 0.2} nota="Relación observada en estudios a largo plazo" />;
};

export const PanelBuena: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('La buena noticia', 'buena') - 0.3;
  const o = aparece(tAbs, a, escena('mes1').fin + 0.2, 0.4);
  const ho = interpolate(tAbs, [momento('La buena noticia', 'hora') - 0.3, momento('La buena noticia', 'hora') + 0.3], [0, 1], cl);
  const co = interpolate(tAbs, [momento('La buena noticia', 'compensar') - 0.3, momento('La buena noticia', 'compensar') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={MUEVE}>
      <Cabecera>LA BUENA NOTICIA</Cabecera>
      <div style={{opacity: ho, fontWeight: 800, fontSize: 60, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${MUEVE}`}}>
        1 h<span style={{fontSize: 28}}> al día</span>
      </div>
      <div style={{opacity: ho, fontSize: 22, fontWeight: 700, color: '#d8fff0', marginTop: 2}}>de actividad moderada</div>
      <div style={{opacity: co, marginTop: 10, fontSize: 24, fontWeight: 800, color: MUEVE}}>✓ Compensa gran parte del riesgo</div>
      <Nota>Ekelund y col., Lancet 2016</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const fin = momento('¿Cuántas horas', '¿Cuántas') - 0.2;
  const items = [
    {txt: 'Levántate cada 30 min', a: momento('Levántate', 'Levántate'), col: FUEGO},
    {txt: 'Camina un poco', a: momento('Levántate', 'camina'), col: MUEVE},
    {txt: 'Estira las piernas', a: momento('Levántate', 'estira'), col: AMBAR},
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
  const a = momento('¿Cuántas horas', '¿Cuántas') - escena('final').inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 1.2, dur + 1, 0.7);
  const sh = '0 0 44px rgba(122,168,255,0.7), 0 6px 20px rgba(0,0,0,0.85)';
  return (
    <>
      <div style={{position: 'absolute', left: 30, right: 30, top: 250, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: F}}>
        <div style={{fontWeight: 600, fontSize: 40, color: '#dce8ff', letterSpacing: 3, textShadow: sombra}}>Y TÚ…</div>
        <div style={{fontWeight: 800, fontSize: 72, lineHeight: 1.05, color: '#fff', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: sh}}>¿CUÁNTAS HORAS</div>
        <div style={{fontWeight: 800, fontSize: 72, lineHeight: 1.05, color: FUEGO, letterSpacing: 2, whiteSpace: 'nowrap', textShadow: sh}}>PASAS SENTADO?</div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 590, textAlign: 'center', opacity: o2, fontFamily: F, fontWeight: 500, fontSize: 25, color: 'rgba(255,255,255,0.82)', lineHeight: 1.35, textShadow: sombra}}>
        Contenido educativo. Plazos orientativos;
        <br />
        cada persona es distinta.
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ subtítulos */
const CLAVE = /^(10|horas?|sentados?|30|días|1|músculos|piernas|grandes|mueven|energía|tumbado|3|sangre|despacio|pantorrillas|estudio|arteria|muslo|peor|5|minutos|paseo|día|comer|azúcar|bajar|mueves|pantalla|cuello|carga|2|semanas|caminar|insulina|grasa|abdomen|mes|caderas|rígidas|espalda|diabetes|corazón|buena|noticia|hora|moderada|rápido|compensar|riesgo|levántate|camina|estira)/i;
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
