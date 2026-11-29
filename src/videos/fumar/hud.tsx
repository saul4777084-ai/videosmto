import React from 'react';
import {interpolate} from 'remotion';
import {aparece} from '../cola/hud';
import tiempos from './tiempos.json';

/**
 * Infografías del vídeo "¿Qué le pasa a tu cuerpo si dejas de fumar hoy?": título, hito de la línea
 * de tiempo (20 min · 12 h · 3 días · 1 mes · 1 año), pulso, monóxido de carbono en sangre, curva de
 * las ganas de fumar, mejoras del primer mes, riesgo al año y a los 10 años, consejos, cierre y
 * subtítulos palabra a palabra. Valores aproximados e ilustrativos (plazos orientativos de la OMS).
 */

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const F = 'Poppins, sans-serif';
const CIAN = '#7ad8ff';
const OXI = '#5ad8ff';
const GRIS = '#b8bccc';
const LIMA = '#c8e05a';
const ROSA = '#ff8aa8';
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
    <div style={{position: 'absolute', left: 30, right: 30, top: 250, textAlign: 'center', opacity: o, transform: `scale(${esc})`, fontFamily: F}}>
      <div style={{...l(0), fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: 2, textShadow: sombra}}>¿QUÉ LE PASA A TU CUERPO</div>
      <div style={{...l(1), fontWeight: 800, fontSize: 84, lineHeight: 1.08, color: '#fff', letterSpacing: 1, marginTop: 6, whiteSpace: 'nowrap', textShadow: `0 0 40px rgba(120,200,255,0.75), ${sombra}`}}>
        SI DEJAS DE <span style={{color: CIAN}}>FUMAR</span>
      </div>
      <div style={{...l(2), fontWeight: 800, fontSize: 110, lineHeight: 1.05, color: '#fff', letterSpacing: 6, whiteSpace: 'nowrap', textShadow: `0 0 50px rgba(255,140,170,0.7), ${sombra}`}}>HOY?</div>
    </div>
  );
};

export const AvisoInicial: React.FC<{t: number}> = ({t}) => {
  const a = momento('Vamos', 'Vamos') + 0.6;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center', opacity: aparece(t, a, a + 3.6, 0.5), fontFamily: F, fontWeight: 500, fontSize: 26, color: 'rgba(255,255,255,0.8)', textShadow: sombra}}>
      Contenido educativo · plazos orientativos de la OMS
    </div>
  );
};

/* ------------------------------------------------------------------ hito de la línea de tiempo */
const HITOS: {id: string; grande: string; corto: string}[] = [
  {id: 'm20', grande: '20 MINUTOS', corto: '20 min'},
  {id: 'h12', grande: '12 HORAS', corto: '12 h'},
  {id: 'd3', grande: '3 DÍAS', corto: '3 días'},
  {id: 'mes1', grande: '1 MES', corto: '1 mes'},
  {id: 'ano1', grande: '1 AÑO', corto: '1 año'},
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

/* ------------------------------------------------------------------ 20 minutos: pulso */
export const PanelPulso: React.FC<{t: number; dur: number; a: number}> = ({t, dur, a}) => {
  const o = aparece(t, 0.6, dur - 0.1, 0.4);
  const k = interpolate(t, [a - 0.2, a + 3.2], [0, 1], cl);
  const bpm = Math.round(88 - 16 * k);
  const W = 320;
  const H = 90;
  const per = 52 + 18 * k;
  const pts: string[] = [];
  for (let x = 0; x <= W; x += 2) {
    const f = ((x + t * 120) % per) / per;
    const y = f > 0.3 && f < 0.36 ? -1 : f >= 0.36 && f < 0.42 ? 0.6 : f > 0.55 && f < 0.7 ? -0.18 * Math.sin(((f - 0.55) / 0.15) * Math.PI) : 0;
    pts.push(`${x},${(H / 2 + y * H * 0.45).toFixed(1)}`);
  }
  const ten = interpolate(t, [a + 0.6, a + 1.2], [0, 1], cl);
  return (
    <Caja o={o} color="#ff6a5a" fondo="rgba(24,4,6,0.62)" ancho={360}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
        <Cabecera>PULSO</Cabecera>
        <div style={{fontWeight: 800, fontSize: 48, color: '#fff', textShadow: '0 0 16px #ff4a3a'}}>
          {bpm}
          <span style={{fontSize: 20, color: '#ffb0a0'}}> lpm</span>
        </div>
      </div>
      <svg width={W} height={H} style={{display: 'block', marginTop: 4}}>
        <polyline points={pts.join(' ')} fill="none" stroke={k > 0.6 ? '#ff8a9a' : '#ff5a4a'} strokeWidth={4} strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 6px #ff4a3a)'}} />
      </svg>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 6, opacity: ten, fontSize: 22, fontWeight: 700, color: '#fff'}}>
        <span>Tensión arterial</span>
        <span style={{color: CIAN}}>↓ baja</span>
      </div>
      <Nota>Ilustrativo · empiezan a bajar en unos 20 minutos</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 12 horas: monóxido de carbono */
export const PanelCO: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('h12');
  const a = momento('12 horas', 'monóxido') - 0.2;
  const fin = momento('Este gas', 'Este') - 0.25;
  const o = aparece(tAbs, a, fin, 0.4);
  const n = momento('12 horas', 'normales');
  const k = interpolate(tAbs, [n - 0.6, n + 1.0], [0, 1], cl);
  const co = 6 - 5 * k;
  void e;
  return (
    <Caja o={o} color={GRIS}>
      <Cabecera>MONÓXIDO DE CARBONO</Cabecera>
      <div style={{fontWeight: 600, fontSize: 20, color: 'rgba(255,255,255,0.7)'}}>en la sangre</div>
      <div style={{fontWeight: 800, fontSize: 72, color: '#fff', lineHeight: 1.05, marginTop: 6, textShadow: `0 0 22px ${k > 0.5 ? OXI : GRIS}`}}>
        ≈{co.toFixed(0)}
        <span style={{fontSize: 34}}> %</span>
      </div>
      <div style={{position: 'relative'}}>
        <Barra v={co / 8} color={k > 0.5 ? OXI : GRIS} alto={18} />
        <div style={{position: 'absolute', left: `${(1.5 / 8) * 100}%`, top: -2, height: 26, width: 3, background: '#fff', opacity: 0.8}} />
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 19, fontWeight: 600, color: 'rgba(255,255,255,0.75)'}}>
        <span>{k > 0.5 ? 'Nivel normal' : 'Fumador'}</span>
        <span style={{color: k > 0.5 ? OXI : GRIS, fontWeight: 800}}>{k > 0.5 ? '✓' : '⚠'}</span>
      </div>
      <Nota>Hemoglobina unida a CO · valores aproximados</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ 3 días: ganas de fumar */
const ganas = (dia: number) => (dia < 3 ? 0.35 + 0.65 * Math.sin((dia / 3) * (Math.PI / 2)) : Math.max(0.08, Math.exp(-(dia - 3) / 6)));
export const CurvaAnsia: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('d3');
  const a = momento('Tu cerebro', 'Tu') - 0.2;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.45);
  const W = 380;
  const H = 170;
  const prog = interpolate(tAbs, [a + 0.2, a + 2.4], [0, 0.12], cl) + interpolate(tAbs, [momento('Pero cada', 'Pero'), momento('Pero cada', 'débiles') + 0.6], [0, 0.88], cl);
  const X = (d: number) => (d / 28) * W;
  const Y = (v: number) => H - v * H * 0.92;
  const pts: string[] = [];
  for (let d = 0; d <= 28 * prog; d += 0.2) {
    const pico = 0.12 * Math.max(0, Math.sin(d * 4.2)) ** 6;
    pts.push(`${X(d).toFixed(1)},${Y(Math.min(1, ganas(d) + pico * ganas(d))).toFixed(1)}`);
  }
  const hoy = interpolate(tAbs, [a + 0.4, a + 0.9], [0, 1], cl);
  return (
    <div style={{position: 'absolute', right: 36, top: 560, width: W + 40, padding: '16px 20px', borderRadius: 18, background: 'rgba(14,4,16,0.66)', border: '1px solid rgba(255,140,170,0.35)', opacity: o, fontFamily: F}}>
      <Cabecera>GANAS DE FUMAR</Cabecera>
      <svg width={W} height={H + 30} style={{display: 'block', overflow: 'visible', marginTop: 10}}>
        {[0, 7, 14, 21, 28].map((d) => (
          <g key={d}>
            <line x1={X(d)} x2={X(d)} y1={0} y2={H} stroke="rgba(255,255,255,0.08)" />
            <text x={X(d)} y={H + 24} fill="rgba(255,255,255,0.6)" fontSize={17} fontWeight={600} textAnchor="middle" fontFamily={F}>
              {d === 0 ? 'día 0' : `${d} d`}
            </text>
          </g>
        ))}
        <polyline points={pts.join(' ')} fill="none" stroke="#ff6a8a" strokeWidth={5} strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 6px #ff4a6a)'}} />
        <g opacity={hoy}>
          <circle cx={X(3)} cy={Y(1)} r={9} fill="#fff" />
          <text x={X(3) + 14} y={Y(1) + 6} fill="#fff" fontSize={19} fontWeight={700} fontFamily={F}>
            día 3 · lo más duro
          </text>
        </g>
      </svg>
      <Nota>Ilustrativo · suele mejorar mucho en 2–4 semanas</Nota>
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

export const Abstinencia: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Ansiedad', col: '#c8a0ff', a: momento('Tu cerebro', 'ansiedad')},
    {txt: 'Irritabilidad', col: '#ff9a4a', a: momento('Tu cerebro', 'irritabilidad')},
    {txt: 'Ganas de fumar', col: '#ff5a7a', a: momento('Tu cerebro', 'ganas')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Abstinencia" desde={lista[0].a - 0.4} hasta={escena('d3').fin + 0.2} nota="Cada ataque de ganas suele pasar en pocos minutos" />;
};

export const Mejoras: React.FC<{tAbs: number}> = ({tAbs}) => {
  const lista = [
    {txt: 'Menos tos', col: ROSA, a: momento('Toses', 'Toses')},
    {txt: 'Respiras mejor', col: OXI, a: momento('Toses', 'respiras')},
    {txt: 'Más resistencia', col: LIMA, a: momento('Toses', 'escaleras')},
    {txt: 'Olfato y gusto', col: ORO, a: momento('Hasta la', 'olfato')},
  ];
  return <Chips tAbs={tAbs} lista={lista} titulo="Tu primer mes" desde={lista[0].a - 0.4} hasta={escena('mes1').fin + 0.2} nota="Según la OMS, entre 1 y 9 meses: menos tos y falta de aire" />;
};

/* ------------------------------------------------------------------ 1 año: riesgo */
export const PanelRiesgo: React.FC<{tAbs: number}> = ({tAbs}) => {
  const e = escena('ano1');
  const a = momento('1 año', 'riesgo') - 0.3;
  const o = aparece(tAbs, a, e.fin + 0.2, 0.4);
  const m1 = momento('1 año', 'mitad');
  const m2 = momento('Y a los', 'mitad');
  const c2 = momento('Y a los', '10') - 0.2;
  const v1 = interpolate(tAbs, [m1 - 0.5, m1 + 0.8], [1, 0.5], cl);
  const v2 = interpolate(tAbs, [m2 - 0.5, m2 + 0.8], [1, 0.5], cl);
  const o2 = interpolate(tAbs, [c2, c2 + 0.4], [0, 1], cl);
  const fila = (titulo: string, cuando: string, v: number, col: string, op: number) => (
    <div style={{opacity: op, marginTop: 12}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
        <span style={{fontSize: 22, fontWeight: 700, color: '#fff'}}>{titulo}</span>
        <span style={{fontSize: 18, fontWeight: 600, color: 'rgba(255,255,255,0.65)'}}>{cuando}</span>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
        <div style={{flex: 1}}>
          <Barra v={v} color={col} alto={18} />
        </div>
        <span style={{fontSize: 34, fontWeight: 800, color: '#fff', width: 92, textAlign: 'right', textShadow: `0 0 14px ${col}`}}>{Math.round(v * 100)}%</span>
      </div>
    </div>
  );
  return (
    <Caja o={o} color={ROSA} fondo="rgba(20,4,12,0.64)" ancho={420}>
      <Cabecera>RIESGO FRENTE A UN FUMADOR</Cabecera>
      {fila('Enfermedad del corazón', 'al año', v1, ROSA, 1)}
      {fila('Cáncer de pulmón', 'a los 10 años', v2, OXI, o2)}
      <Nota>Aproximado · datos de la OMS</Nota>
    </Caja>
  );
};

/* ------------------------------------------------------------------ final: consejos y cierre */
export const Consejos: React.FC<{tAbs: number}> = ({tAbs}) => {
  const fin = momento('El mejor', 'El') - 0.2;
  const items = [
    {txt: 'Cada día sin humo cuenta', a: momento('Nunca es', 'primer'), col: ROSA},
    {txt: 'Pide ayuda: médico o farmacia', a: momento('Y no tienes', 'ayuda'), col: CIAN},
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
  const a = momento('El mejor', 'El') - escena('final').inicio;
  const o = aparece(t, a - 0.1, dur + 1, 0.6);
  const o2 = aparece(t, a + 2.6, dur + 1, 0.7);
  return (
    <>
      <div style={{position: 'absolute', left: 40, right: 40, top: 250, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: F}}>
        <div style={{fontWeight: 600, fontSize: 40, color: '#ffd0dc', letterSpacing: 3, textShadow: sombra}}>EL MEJOR MOMENTO</div>
        <div style={{fontWeight: 800, fontSize: 128, lineHeight: 1.05, color: '#fff', letterSpacing: 6, whiteSpace: 'nowrap', textShadow: '0 0 44px rgba(255,140,170,0.75), 0 6px 20px rgba(0,0,0,0.85)'}}>ES HOY</div>
      </div>
      <div style={{position: 'absolute', left: 80, right: 80, top: 520, textAlign: 'center', opacity: o2, fontFamily: F, fontWeight: 500, fontSize: 25, color: 'rgba(255,255,255,0.82)', lineHeight: 1.35, textShadow: sombra}}>
        Contenido educativo. Cada persona es distinta:
        <br />
        pide consejo a tu médico para dejar de fumar.
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ subtítulos */
const CLAVE = /^(fumar|hoy|cigarrillo|20|minutos|pulso|tensión|bajar|nicotina|corazón|vasos|relajarse|12|horas|monóxido|carbono|normales|glóbulos|rojos|oxígeno|cuerpo|3|días|duro|ansiedad|irritabilidad|ganas|minutos|débiles|1|mes|pulmones|cilios|recuperarse|toses|respiras|mejor|escaleras|olfato|gusto|año|riesgo|mitad|10|años|cáncer|pulmón|tarde|repararse|primer|ayuda|aumentan|momento)/i;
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
