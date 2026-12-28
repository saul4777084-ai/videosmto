import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { AvatarPoses } from "../comun/AvatarPoses";
import { useFuenteAnton } from "../comun/MotionGraficos";
import { Gesto } from "../comun/tipos";
import { alturaCabeza, Cabeza, CERRADA, Chispas, contacto, CREMA, FICHA, FUENTE, Laboratorio, MARINO, NARANJA, P, Pieza, ROJO, Rotura, Tubo } from "./Piezas";
import { ANIMALES, curva, fuerzaEn, INICIOS, OBJETOS, ORDEN, Prueba, PRUEBAS, recordEn, rompe, TITULO, tope } from "./tiempo";

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.22, 1, 0.36, 1);
const formato = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const LIMITES = ORDEN.map((o) => OBJETOS[o].limite);
const ULTIMA = PRUEBAS.length - 1;

const PEN = { lobo: 38, leon: 32, hipo: 32 }; // cuánto se clavan los colmillos (px por lado)

// Posición de la mandíbula, la cabeza y el objeto en el fotograma local f de la prueba i
const estado = (i: number, f: number) => {
  const p = PRUEBAS[i];
  const final = i === ULTIMA;
  const ficha = FICHA[p.objeto];
  const pen = PEN[p.animal];
  const kToque = contacto(p.animal, ficha.alto, pen);
  const kFuerza = p.objeto === "meteorito" ? kToque + 1 : kToque + 3;
  const roto = rompe(p);
  const s = f - p.entra - p.aprieta; // fotogramas desde el desenlace
  const u = curva((f - p.entra) / p.aprieta, final);
  const nuevo = i === 0 || PRUEBAS[i - 1].animal !== p.animal;
  let k = interpolate(f, [0, Math.max(1, p.entra - 5), p.entra], [2, 0, kToque], c);
  if (f > p.entra) k = kToque + (kFuerza - kToque) * u;
  let x = nuevo && i > 0 ? interpolate(f, [0, p.entra - 5, p.entra], [-760, -70, 0], { ...c, easing: Easing.out(Easing.quad) }) : interpolate(f, [0, Math.max(1, p.entra - 5), p.entra], [i === 0 ? -20 : -40, i === 0 ? -20 : -95, 0], c);
  const altura = (n: number) => alturaCabeza(PRUEBAS[n].animal, FICHA[PRUEBAS[n].objeto].alto, PEN[PRUEBAS[n].animal]);
  const top = nuevo ? altura(i) : interpolate(f, [0, p.entra], [altura(i - 1), altura(i)], { ...c, easing: Easing.inOut(Easing.quad) });
  let giro = interpolate(f, [0, Math.max(1, p.entra - 4), p.entra], [0, -5, 0], c);
  const temblor = f > p.entra && s < (roto ? 0 : p.fin - 8) ? 1 + u * 4 : 0;
  if (roto && s >= 0) {
    k = interpolate(s, [0, 2, 8, p.fin], [kFuerza, Math.min(CERRADA, kFuerza + 13), Math.min(CERRADA, kFuerza + 13), 2], c);
    giro = interpolate(s, [0, 2, 9, p.fin], [0, 5, 2, 0], c);
    x = interpolate(s, [0, 3, p.fin], [0, 16, -40], c);
  } else if (!roto && !final && s > p.fin - 8) {
    const r = s - (p.fin - 8);
    k = interpolate(r, [0, 7], [kFuerza, 0], c);
    x = interpolate(r, [2, 8 + p.sale], [0, -800], { ...c, easing: Easing.in(Easing.quad) });
  }
  return { k, x: x + Math.sin(f * 2.9) * temblor * 0.8, y: top + Math.cos(f * 3.7) * temblor * 0.6, giro: giro + Math.sin(f * 2.3) * temblor * 0.13, u: f > p.entra ? u : 0, s, roto, final, p };
};

const Panel: React.FC<{ p: Prueba; fuerza: number; s: number; roto: boolean; final: boolean }> = ({ p, fuerza, s, roto, final }) => {
  const o = OBJETOS[p.objeto];
  const max = !roto && s >= 0 && (final || s < p.fin - 6);
  const hecho = roto && s >= 0;
  const pop = interpolate(s, [0, 3, 6], [0.5, 1.18, 1], c);
  const largo = Math.max(0, Math.min(1, fuerza / o.limite));
  return (
    <div style={{ position: "absolute", left: 30, top: 1118, width: 640, height: 262, borderRadius: 22, background: CREMA, border: `7px solid ${MARINO}`, boxSizing: "border-box", boxShadow: "0 14px 0 rgba(15,26,54,0.25)", padding: "14px 24px", fontFamily: FUENTE, color: MARINO }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 42, lineHeight: 1.2, whiteSpace: "nowrap" }}>
        <span>{o.nombre}</span>
        <span style={{ opacity: 0.75 }}>{formato(o.limite)} N</span>
      </div>
      <div style={{ position: "relative", height: 62, margin: "10px 0 12px", border: `5px solid ${MARINO}`, borderRadius: 10, background: "#dfe4ec", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, width: `${largo * 100}%`, background: max ? ROJO : `linear-gradient(90deg, #ffc04d, ${NARANJA})` }} />
        {[1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} style={{ position: "absolute", left: `${i * 12.5}%`, bottom: 0, width: 4, height: 15, background: MARINO, opacity: 0.55 }} />)}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", lineHeight: 1 }}>
        <span style={{ fontSize: 70, fontVariantNumeric: "tabular-nums" }}>{formato(fuerza)} N</span>
        {hecho ? (
          <span style={{ fontSize: 48, background: NARANJA, borderRadius: 10, padding: "8px 18px", transform: `scale(${pop}) rotate(-3deg)` }}>¡ROTO!</span>
        ) : max ? (
          <span style={{ fontSize: 42, color: "#fff", background: ROJO, borderRadius: 10, padding: "8px 16px", transform: `scale(${pop})` }}>¡NO PUEDE!</span>
        ) : (
          <span style={{ fontSize: 34, opacity: 0.7 }}>FUERZA DE MORDIDA</span>
        )}
      </div>
    </div>
  );
};

export const ReelMordida: React.FC = () => {
  useFuenteAnton();
  const frame = useCurrentFrame();
  let i = 0;
  INICIOS.forEach((ini, n) => { if (frame >= ini) i = n; });
  const f = frame - INICIOS[i];
  const e = estado(i, f);
  const { p, s, final, roto } = e;
  const fuerza = fuerzaEn(p, f, final);
  const record = recordEn(frame);

  // objetos ya rotos (para el tubo)
  let rotos = 0;
  PRUEBAS.forEach((q, n) => { if (rompe(q) && frame >= INICIOS[n] + q.entra + q.aprieta) rotos = Math.max(rotos, ORDEN.indexOf(q.objeto) + 1); });

  // el objeto llega sobre un poste que sube; si ya estaba (lo intentó otro animal) se queda en su sitio
  const heredado = i > 0 && PRUEBAS[i - 1].objeto === p.objeto;
  const llega = heredado || i === 0 ? 0 : interpolate(f, [0, Math.max(1, p.entra - 4)], [620, 0], { ...c, easing: suave });
  const suelta = !roto && !final && s > p.fin - 8;
  const poste = suelta || heredado
    ? interpolate(suelta ? s - (p.fin - 8) : f, suelta ? [0, 5] : [p.entra, p.entra + 6], suelta ? [600, 0] : [0, 600], c)
    : llega + interpolate(f, [p.entra, p.entra + 6], [0, 600], c);
  const alto = FICHA[p.objeto].alto;
  const objetoVisible = !(roto && s >= 0);
  const vibra = e.u > 0 && s < 0 ? e.u * 3 : final && s >= 0 ? 3 : 0;

  // cámara: golpe al romper + acercamiento lento en la prueba final
  const golpe = roto && s >= 0 ? Math.exp(-s / 3.2) * 16 : 0;
  const zoomFinal = final ? interpolate(f, [p.entra, p.entra + p.aprieta], [1, 1.07], c) - interpolate(s, [0, 12], [0, 0.07], c) : 1;
  const zoom = zoomFinal + (roto && s >= 0 ? Math.exp(-s / 4) * 0.035 : 0);
  const camX = (random(`cx${frame}`) - 0.5) * golpe * 2;
  const camY = (random(`cy${frame}`) - 0.5) * golpe * 2;

  const etiqueta = i === 0 || PRUEBAS[i - 1].animal !== p.animal ? interpolate(f, i === 0 ? [-2, -1] : [4, 11], [0, 1], c) : 1;
  const etiquetaSale = suelta ? interpolate(s, [p.fin - 6, p.fin + 2], [1, 0], c) : 1;
  const primero = i < PRUEBAS.findIndex((q) => q.animal !== PRUEBAS[0].animal);
  const cierre = final ? interpolate(s, [16, 28], [0, 1], { ...c, easing: suave }) : 0;

  // avatar abajo a la derecha, reacciona a cada resultado
  const gestoDe = (n: number, g: number): Gesto => {
    const q = PRUEBAS[n];
    const t = g - q.entra - q.aprieta;
    if (n === ULTIMA) return t >= 16 ? "senalar" : t >= 0 ? "negar" : g > q.entra + 45 ? "alarma" : "explicar";
    if (t < 0) return "explicar";
    return rompe(q) ? "alarma" : "negar";
  };
  const gesto = gestoDe(i, f);
  let desde = 0;
  while (desde < 12 && frame - desde > 0) {
    const g = frame - desde - 1;
    let n = 0;
    INICIOS.forEach((ini, m) => { if (g >= ini) n = m; });
    if (gestoDe(n, g - INICIOS[n]) !== gesto) break;
    desde++;
  }
  const previo = (() => {
    const g = frame - desde - 1;
    if (g < 0) return null;
    let n = 0;
    INICIOS.forEach((ini, m) => { if (g >= ini) n = m; });
    return gestoDe(n, g - INICIOS[n]);
  })();

  return (
    <AbsoluteFill style={{ backgroundColor: "#b4bfce", overflow: "hidden" }}>
      <Audio src={staticFile("mordida/audio1.wav")} />
      <AbsoluteFill style={{ transform: `translate(${camX}px, ${camY}px) scale(${zoom})`, transformOrigin: `${P.x}px ${P.y}px` }}>
        <Laboratorio />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><ellipse cx={P.x} cy={1690} rx={44} ry={13} fill={MARINO} /></svg>
        {/* poste que presenta el objeto */}
        {poste < 598 && (
          <svg width={1080} height={1692} style={{ position: "absolute", left: 0, top: 0, overflow: "hidden" }}>
            <g transform={`translate(0 ${poste})`}>
              <rect x={P.x - 26} y={P.y + alto / 2 + 14} width={52} height={900} fill="#53607c" stroke={MARINO} strokeWidth={6} />
              <rect x={P.x - 14} y={P.y + alto / 2 + 14} width={10} height={900} fill="#8d9ab5" />
              <rect x={P.x - 100} y={P.y + alto / 2 - 4} width={200} height={26} rx={8} fill={NARANJA} stroke={MARINO} strokeWidth={6} />
            </g>
          </svg>
        )}
        <Cabeza animal={p.animal} k={e.k} x={e.x} y={e.y} giro={e.giro}>
            {objetoVisible && (
              <Pieza
                o={p.objeto}
                p={suelta ? 0.55 : heredado ? Math.max(e.u, 0.55) : e.u}
                y={llega}
                x={Math.sin(f * 3.1) * vibra}
                giro={Math.sin(f * 2.2) * vibra * 0.4}
              />
            )}
        </Cabeza>
        {final && f > p.entra + 8 && s < 0 && <Chispas t={f - p.entra - 8} />}
        {/* restos de esta prueba y de las anteriores, que siguen cayendo */}
        {PRUEBAS.map((q, n) => (rompe(q) && n <= i ? <Rotura key={n} o={q.objeto} t={frame - INICIOS[n] - q.entra - q.aprieta} id={`r${n}`} /> : null))}
      </AbsoluteFill>

      <Tubo frame={frame} record={record} rotos={rotos} activo={p.objeto} limites={LIMITES} formato={formato} pulso={Math.sin(frame * 0.35)} />

      {/* título y animal */}
      {primero && (
        <div style={{ position: "absolute", left: 30, top: 150, padding: "10px 24px 12px", borderRadius: 12, background: MARINO, color: NARANJA, fontFamily: FUENTE, fontSize: 62, lineHeight: 1.15, whiteSpace: "nowrap", opacity: etiquetaSale }}>{TITULO}</div>
      )}
      <div style={{ position: "absolute", left: 30, top: 262, padding: "8px 24px 10px", borderRadius: 12, background: MARINO, color: "#fff", fontFamily: FUENTE, fontSize: 54, lineHeight: 1.15, whiteSpace: "nowrap", opacity: etiqueta * etiquetaSale, transform: `translateX(${(1 - etiqueta) * -80}px)` }}>
        <span style={{ color: NARANJA }}>⚡ {ANIMALES[p.animal].nombre}</span> · {formato(ANIMALES[p.animal].max)} N
      </div>

      {cierre < 1 && (
        <div style={{ opacity: 1 - cierre }}>
          <Panel p={p} fuerza={fuerza} s={s} roto={roto} final={final} />
        </div>
      )}

      {/* cierre */}
      {cierre > 0 && (
        <div style={{ position: "absolute", left: 30, top: 1092, width: 760, borderRadius: 24, background: MARINO, border: `7px solid ${NARANJA}`, boxSizing: "border-box", padding: "20px 28px 24px", fontFamily: FUENTE, color: "#fff", lineHeight: 1.18, opacity: cierre, transform: `translateY(${(1 - cierre) * 120}px)` }}>
          <div style={{ fontSize: 64, color: NARANJA, whiteSpace: "nowrap" }}>¡EL METEORITO AGUANTA!</div>
          <div style={{ fontSize: 46, whiteSpace: "nowrap" }}>{ORDEN.length - 1} de {ORDEN.length} objetos rotos · récord {formato(tope(p))} N</div>
          <div style={{ marginTop: 14, display: "inline-block", fontSize: 50, color: MARINO, background: "#fff", borderRadius: 12, padding: "6px 18px", opacity: interpolate(s, [38, 46], [0, 1], c), transform: `scale(${interpolate(s, [38, 43, 47], [0.7, 1.07, 1], c)})`, transformOrigin: "left center" }}>¿QUÉ ANIMAL SIGUE? COMENTA 👇</div>
        </div>
      )}

      <div style={{ position: "absolute", right: -125, bottom: -70, transform: "scaleX(-1)" }}>
        <AvatarPoses gesto={gesto} gestoAnterior={previo} frameLocal={desde} frameGlobal={frame} ancho={570} />
      </div>
    </AbsoluteFill>
  );
};
