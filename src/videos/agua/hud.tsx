import React from 'react';
import {interpolate} from 'remotion';
import {aparece} from '../cola/hud';
import tiempos from './tiempos.json';

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si bebes suficiente agua cada día durante 30 días?":
 * título, hito de la línea de tiempo (5 min · 1 hora · 1 día · 1 semana · 1 mes), pulso, agua del
 * cerebro, mente, riñones, color de la orina, temperatura, intestino, cartílago, mejoras del mes,
 * consejos, cierre y subtítulos palabra a palabra. Valores aproximados e ilustrativos.
 */

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const F = 'Poppins, sans-serif';
const CIAN = '#5ad8ff';
const MENTA = '#5affc8';
const AMBAR = '#ffb347';
const ROSA = '#ff9ae0';
const VERDE = '#7dffb0';
const ROJO = '#ff5a5a';
const ORO = '#ffd23a';
const LILA = '#8a9aff';
void MENTA;
void ROSA;
void LILA;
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
      <div style={{...l(1), fontWeight: 800, fontSize: 64, lineHeight: 1.1, color: '#fff', letterSpacing: 1, marginTop: 6, whiteSpace: 'nowrap', textShadow: `0 0 40px rgba(90,216,255,0.6), ${sombra}`}}>
        SI BEBES <span style={{color: CIAN}}>SUFICIENTE AGUA</span>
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
  {id: 'min5', grande: '5 MINUTOS', corto: '5 min'},
  {id: 'hora1', grande: '1 HORA', corto: '1 hora'},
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
        <div style={{position: 'absolute', left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: 'rgba(90,255,200,0.18)'}} />
        <div style={{position: 'absolute', left: 0, width: Math.max(0, avance) * paso, top: 9, height: 4, borderRadius: 2, background: CIAN, boxShadow: `0 0 10px ${CIAN}`}} />
        {HITOS.map((h, i) => {
          const on = Math.min(1, Math.max(0, avance - i + 1));
          const actual = i === k;
          return (
            <div key={h.id} style={{position: 'absolute', left: i * paso, top: 0, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: actual ? 22 : 16, height: actual ? 22 : 16, marginTop: actual ? 0 : 3, borderRadius: 11, background: on > 0.5 ? CIAN : 'rgba(90,255,200,0.25)', boxShadow: on > 0.5 ? `0 0 ${actual ? 18 : 8}px ${CIAN}` : 'none'}} />
              <div style={{marginTop: 6, fontSize: actual ? 22 : 19, fontWeight: actual ? 800 : 600, color: actual ? '#fff' : `rgba(255,255,255,${0.4 + on * 0.25})`, whiteSpace: 'nowrap'}}>{h.corto}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ 5 minutos: pulso más tranquilo */
export const PanelPulso: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('min5');
  const a = momento('Tu sangre', 'Tu') - 0.1;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const v = momento('Tu sangre', 'volumen');
  const c = momento('Tu sangre', 'corazón');
  const vol = interpolate(tAbs, [v - 0.5, v + 1.2], [0, 1], cl);
  const lpm = Math.round(interpolate(tAbs, [c - 0.3, c + 2.0], [96, 78], cl));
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
    <Caja o={o} color={CIAN}>
      <Cabecera>VOLUMEN DE SANGRE</Cabecera>
      <Barra v={0.72 + vol * 0.2} color={CIAN} alto={16} />
      <div style={{marginTop: 14}}>
        <Cabecera>PULSO</Cabecera>
      </div>
      <div style={{fontWeight: 800, fontSize: 60, color: '#fff', lineHeight: 1.05, marginTop: 4, textShadow: `0 0 22px ${ROJO}`}}>
        {lpm}
        <span style={{fontSize: 28}}> lpm</span>
      </div>
      <svg width={W} height={H} style={{display: 'block', marginTop: 4}}>
        <polyline points={pts.join(' ')} fill="none" stroke={ROJO} strokeWidth={3.5} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 5px ${ROJO})`}} />
      </svg>
      <Nota>Si estabas deshidratado · valores ilustrativos</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 hora: agua del cerebro */
export const PanelCerebro: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('1 hora', 'cerebro') - 0.3;
  const fin = momento('Si estabas', 'Si') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const k = interpolate(tAbs, [momento('1 hora', 'agua') - 0.5, momento('1 hora', 'agua') + 0.8], [0, 1], cl);
  const r = interpolate(tAbs, [momento('1 hora', 'rehidrata') - 0.3, momento('1 hora', 'rehidrata') + 0.4], [0, 1], cl);
  return (
    <Caja o={o} color={CIAN}>
      <Cabecera>TU CEREBRO</Cabecera>
      <div style={{fontWeight: 800, fontSize: 64, color: '#fff', lineHeight: 1.05, marginTop: 6, textShadow: `0 0 22px ${CIAN}`}}>
        ≈{Math.round(k * 75)} %<span style={{fontSize: 28}}> agua</span>
      </div>
      <Barra v={k * 0.75} color={CIAN} alto={16} />
      <div style={{opacity: r, marginTop: 10, fontSize: 21, fontWeight: 700, color: '#d0f4ff'}}>Se rehidrata ✓</div>
      <Nota>Proporción aproximada</Nota>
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

export const Mente: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Más concentración', col: CIAN, a: momento('Si estabas', 'concentración')},
    {txt: 'Mejor ánimo', col: ORO, a: momento('Si estabas', 'ánimo')},
    {txt: 'Menos dolor de cabeza', col: VERDE, a: momento('Si estabas', 'dolor')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Si estabas deshidratado" desde={momento('Si estabas', 'Si') - 0.1} hasta={momento('Y tus riñones', 'Y') - 0.2} nota="Perder solo un 1-2 % de agua ya puede notarse" />;
};

export const Temperatura: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Hace calor', col: AMBAR, a: momento('Y tu cuerpo controla', 'calor')},
    {txt: 'Sudas', col: CIAN, a: momento('Y tu cuerpo controla', 'sudas')},
    {txt: 'Te refrescas', col: '#b8f0ff', a: momento('Y tu cuerpo controla', 'refrescas')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Tu temperatura" desde={momento('Y tu cuerpo controla', 'temperatura') - 0.4} hasta={escena('dia1').fin + 0.1} nota="El sudor se evapora y se lleva el calor" />;
};

export const Intestino: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Heces más blandas', col: CIAN, a: momento('1 semana', 'blandas')},
    {txt: 'Más regularidad', col: VERDE, a: momento('1 semana', 'regularidad')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Tu intestino" desde={momento('1 semana', 'agua') - 0.3} hasta={momento('Tus articulaciones', 'Tus') - 0.2} nota="Junto con la fibra de la comida" />;
};

/* ------------------------------------------------------------------ 1 hora: riñones */
export const PanelRinones: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('hora1');
  const a = momento('Y tus riñones', 'riñones') - 0.3;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const f = momento('Y tus riñones', 'filtran');
  const litros = Math.round(interpolate(tAbs, [f - 0.3, f + 1.6], [0, 180], cl));
  const dd = interpolate(tAbs, [momento('Y tus riñones', 'desechos') - 0.3, momento('Y tus riñones', 'desechos') + 0.3], [0, 1], cl);
  return (
    <Caja o={o} color={CIAN}>
      <Cabecera>TUS RIÑONES FILTRAN</Cabecera>
      <div style={{fontWeight: 800, fontSize: 64, color: '#fff', lineHeight: 1.05, marginTop: 6, textShadow: `0 0 22px ${CIAN}`}}>
        {litros}
        <span style={{fontSize: 28}}> litros/día</span>
      </div>
      <div style={{marginTop: 8, fontSize: 21, fontWeight: 700, color: '#d0f4ff'}}>y devuelven casi todo a la sangre</div>
      <div style={{opacity: dd, marginTop: 8, fontSize: 21, fontWeight: 700, color: AMBAR}}>● Los desechos salen en la orina</div>
      <Nota>Cifra aproximada en un adulto</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 día: color de la orina */
const TONOS = ['#b8640a', '#c8780a', '#d89a1a', '#e6b83a', '#efd060', '#f4e48a', '#f6eeb0'];
export const PanelOrina: React.FC<{tAbs: number}> = ({tAbs}) => {
  const a = momento('1 día', 'orina') - 0.3;
  const fin = momento('Y tu cuerpo controla', 'Y') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const c = momento('1 día', 'clara');
  const k = interpolate(tAbs, [c - 0.4, c + 1.8], [0, 1], cl);
  const h = interpolate(tAbs, [momento('1 día', 'hidratado') - 0.3, momento('1 día', 'hidratado') + 0.3], [0, 1], cl);
  const W = 340;
  const sel = k * (TONOS.length - 1);
  return (
    <Caja o={o} color={ORO} fondo="rgba(18,14,2,0.66)">
      <Cabecera>COLOR DE LA ORINA</Cabecera>
      <div style={{position: 'relative', width: W, height: 66, marginTop: 14}}>
        <div style={{display: 'flex', gap: 4}}>
          {TONOS.map((c2) => (
            <div key={c2} style={{flex: 1, height: 40, borderRadius: 8, background: c2}} />
          ))}
        </div>
        <div style={{position: 'absolute', top: 44, left: ((sel + 0.5) / TONOS.length) * W - 10, width: 0, height: 0, borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderBottom: '16px solid #fff', filter: 'drop-shadow(0 0 6px #fff)'}} />
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 600, color: 'rgba(255,255,255,0.7)', width: W}}>
        <span>Oscura: bebe más</span>
        <span>Clara</span>
      </div>
      <div style={{opacity: h, marginTop: 10, fontSize: 22, fontWeight: 800, color: VERDE}}>✓ Bien hidratado</div>
      <Nota>Algunas vitaminas y alimentos también la colorean</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 semana: cartílago */
export const PanelCartilago: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('sem1');
  const a = momento('Tus articulaciones', 'cartílago') - 0.4;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const g = momento('Tus articulaciones', 'agua');
  const k = interpolate(tAbs, [g - 1.0, g + 0.6], [0, 1], cl);
  return (
    <Caja o={o} color={CIAN}>
      <Cabecera>CARTÍLAGO</Cabecera>
      <div style={{fontWeight: 800, fontSize: 56, color: '#fff', lineHeight: 1.05, marginTop: 6, textShadow: `0 0 22px ${CIAN}`}}>
        {Math.round(k * 80)} %<span style={{fontSize: 26}}> agua</span>
      </div>
      <Barra v={k * 0.8} color={CIAN} alto={16} />
      <div style={{marginTop: 10, fontSize: 21, fontWeight: 700, color: '#d0f4ff'}}>Amortigua cada movimiento</div>
      <Nota>Entre un 65 y un 80 % · aproximado</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 1 mes: mejoras */
export const PanelMes: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('mes1');
  const a = momento('1 mes', 'orina') - 0.3;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const filas = [
    {txt: 'Orina más diluida', val: '✓', col: CIAN, a: momento('1 mes', 'diluida')},
    {txt: 'Piedras en el riñón', val: '↓ riesgo', col: AMBAR, a: momento('1 mes', 'piedras')},
    {txt: 'Te llenas antes', val: '✓', col: VERDE, a: momento('Beber un vaso', 'lleno')},
  ];
  const r = momento('Y si cambias', 'refrescos');
  const kc = Math.round(interpolate(tAbs, [momento('Y si cambias', 'calorías') - 0.6, momento('Y si cambias', 'calorías') + 1.2], [0, 1000], cl) / 10) * 10;
  const fila = (f: {txt: string; val: string; col: string; a: number}) => {
    const k = interpolate(tAbs, [f.a - 0.2, f.a + 0.3], [0, 1], cl);
    return (
      <div key={f.txt} style={{opacity: k, transform: `translateX(${(1 - k) * 20}px)`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, padding: '7px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.06)', border: `1px solid ${f.col}55`}}>
        <span style={{fontSize: 21, fontWeight: 700, color: '#fff'}}>{f.txt}</span>
        <span style={{fontSize: 21, fontWeight: 800, color: f.col}}>{f.val}</span>
      </div>
    );
  };
  const or = interpolate(tAbs, [r - 0.3, r + 0.2], [0, 1], cl);
  return (
    <Caja o={o} color={CIAN} ancho={430}>
      <Cabecera>TRAS 1 MES BEBIENDO AGUA</Cabecera>
      {filas.map(fila)}
      <div style={{opacity: or, marginTop: 14, padding: '10px 12px', borderRadius: 12, background: 'rgba(255,90,90,0.08)', border: `1px solid ${ROJO}55`}}>
        <div style={{fontSize: 19, fontWeight: 700, color: 'rgba(255,255,255,0.8)'}}>1 refresco al día ≈ 140 kcal</div>
        <div style={{fontSize: 30, fontWeight: 800, color: '#fff', marginTop: 2}}>
          −{kc.toLocaleString('es-ES')} <span style={{fontSize: 20}}>kcal/semana</span>
        </div>
      </div>
      <Nota>Lata de 330 ml con azúcar · valores aproximados</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ final */
export const Consejos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const fin = momento('¿Cuántos', '¿Cuántos') - 0.2;
  const items = [
    {txt: 'Escucha tu sed', a: momento('No hace falta', 'sed'), col: CIAN},
    {txt: 'Mira el color de tu orina', a: momento('No hace falta', 'color'), col: ORO},
    {txt: 'Un vaso al despertar', a: momento('Un vaso de agua', 'despertar'), col: VERDE},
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
  const a = momento('¿Cuántos', '¿Cuántos') - escena('final').inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 1.4, dur + 1, 0.7);
  return (
    <>
      <div style={{position: 'absolute', left: 40, right: 40, top: 250, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: F}}>
        <div style={{fontWeight: 600, fontSize: 40, color: '#c8f0ff', letterSpacing: 3, textShadow: sombra}}>Y TÚ…</div>
        <div style={{fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: '#fff', letterSpacing: 2, whiteSpace: 'nowrap', textShadow: '0 0 44px rgba(90,216,255,0.7), 0 6px 20px rgba(0,0,0,0.85)'}}>¿CUÁNTOS VASOS</div>
        <div style={{fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: CIAN, letterSpacing: 2, whiteSpace: 'nowrap', textShadow: '0 0 44px rgba(90,216,255,0.7), 0 6px 20px rgba(0,0,0,0.85)'}}>BEBES AL DÍA?</div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 590, textAlign: 'center', opacity: o2, fontFamily: F, fontWeight: 500, fontSize: 25, color: 'rgba(255,255,255,0.82)', lineHeight: 1.35, textShadow: sombra}}>
        Contenido educativo. Si tienes una enfermedad
        <br />
        del riñón o del corazón, pregunta a tu médico
        <br />
        cuánta agua debes beber.
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ subtítulos */
const CLAVE = /^(agua|bebes|30|días|sorbo|5|minutos|estómago|sangre|volumen|corazón|1|hora|cerebro|75|rehidrata|deshidratado|concentración|ánimo|dolor|cabeza|riñones|filtran|desechos|día|orina|clara|hidratado|temperatura|calor|sudas|refrescas|semana|heces|intestino|regularidad|articulaciones|cartílago|mes|diluida|piedras|riñón|vaso|lleno|refrescos|calorías|azúcar|sed|color|despertar|vasos)/i;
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
