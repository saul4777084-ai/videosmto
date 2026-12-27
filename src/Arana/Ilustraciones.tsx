// «Así fabrica su seda una araña, vista por dentro» — 3D estilo animación médica (fondo oscuro, cuerpo en rayos X,
// glándulas de colores, rótulos con líneas). Sin avatar.
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { azar, lerp, lerp3, tramo, V3 } from "../comun/Mundo3D";
import { Caja, SANS, Sello, Titular } from "../comun/PiezasNapoleon";
import { Barrido, Cam, Destello, Etiqueta, Medico, mezclar, orbita, Rejilla } from "../Vibora/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";
import {
  aMundo,
  Arana,
  BOCA,
  COLOR_TIPO,
  CURVA_MAYOR,
  DentroConducto,
  DentroSeda,
  EstadoArana,
  Gota,
  Hilera,
  Hilo,
  PeloHumano,
  POS_TIPO,
  puntaHilera,
  SUELO,
  Tela,
  TIPOS,
} from "./Arana3D";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CIAN = "#5fd4ff";
const ORO = "#ffc93c";

const TRES4: Cam = { pos: orbita(0.75, 10.5, 7.2, [-0.3, -0.5, 0]), mira: [-0.3, -0.5, 0], fov: 40 };
const ABD: Cam = { pos: [-5.8, 4.4, 4.8], mira: [-1.3, 0.05, 0], fov: 40 };

const Escena3D: React.FC<{ cam: Cam; f: number; estado: EstadoArana; tela?: boolean; extra?: React.ReactNode; pos?: V3; giro?: number; cabeceo?: number }> = ({ cam, f, estado, tela, extra, pos, giro, cabeceo }) => (
  <Medico cam={cam}>
    <Arana f={f} estado={estado} pos={pos} giro={giro} cabeceo={cabeceo} />
    {tela && <Tela f={f} />}
    {extra}
  </Medico>
);

// fila de 7 puntos de colores (uno por tipo de glándula)
const Contador: React.FC<{ n: number; f: number; inicio: number }> = ({ n, f, inicio }) => {
  if (f < inicio) return null;
  const o = interpolate(f, [inicio, inicio + 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center", opacity: o, fontFamily: SANS, fontWeight: 900 }}>
      <div style={{ fontSize: 150, color: "#fff", lineHeight: 1, textShadow: `0 0 30px ${CIAN}` }}>{n}</div>
      <div style={{ fontSize: 46, color: CIAN, letterSpacing: 3 }}>TIPOS DE GLÁNDULAS</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 22, marginTop: 24 }}>
        {TIPOS.map((t, i) => (
          <div key={t} style={{ width: 44, height: 44, borderRadius: 22, background: i < n ? COLOR_TIPO[t] : "rgba(255,255,255,0.12)", boxShadow: i < n ? `0 0 18px ${COLOR_TIPO[t]}` : undefined }} />
        ))}
      </div>
    </div>
  );
};

// chip de color (para qué sirve cada seda)
const Chip: React.FC<{ f: number; inicio: number; texto: string; color: string; y: number }> = ({ f, inicio, texto, color, y }) => {
  if (f < inicio) return null;
  const k = interpolate(f, [inicio, inicio + 8], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        top: y,
        transform: `translateX(${(1 - k) * -60}px)`,
        opacity: k,
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: 50,
        color: "#fff",
        padding: "10px 28px 10px 18px",
        borderRadius: 16,
        background: "rgba(3,14,30,0.82)",
        border: `4px solid ${color}`,
        boxShadow: `0 0 22px ${color}99`,
        display: "flex",
        alignItems: "center",
        gap: 18,
      }}
    >
      <span style={{ width: 34, height: 34, borderRadius: 17, background: color, boxShadow: `0 0 14px ${color}` }} />
      {texto}
    </div>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const de = e.en("dentro");
    const rx = de - 10;
    const t = tramo(f, 0, e.dur);
    const cam: Cam = { pos: orbita(lerp(1.15, 0.75, t), lerp(12.5, 10.5, t), 7.2, [-0.3, -0.5, 0]), mira: [-0.3, -0.5, 0], fov: 40 };
    const piel = interpolate(f, [rx, rx + 20], [1, 0], clamp);
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} tela estado={{ piel, andar: 0.5, resaltar: { mayor: f > rx + 10 ? 0.5 : 0 } }} />
        <Rejilla o={0.05 + 0.06 * (1 - piel)} />
        <Barrido f={f} inicio={rx} />
        <AbsoluteFill style={{ background: "linear-gradient(rgba(1,4,10,0) 55%, rgba(1,4,10,0.75) 72%, rgba(1,4,10,0.75) 82%, rgba(1,4,10,0) 95%)", opacity: interpolate(f, [e.en("arana") - 4, e.en("arana") + 6], [0, 1], clamp) }} />
        <Titular f={f} inicio={e.en("arana")} texto="LA ARAÑA" y={1250} tam={110} color="#ffffff" />
        <Titular f={f} inicio={de} texto="POR DENTRO" y={1380} tam={110} color={CIAN} />
      </AbsoluteFill>
    );
  },

  glandulas: ({ f }) => {
    const e = esc.glandulas;
    const ab = e.en("abdomen");
    const si = e.en("siete");
    const fin = e.dur - 12;
    const cam = mezclar(TRES4, ABD, tramo(f, 0, ab + 10));
    const n = Math.min(7, Math.max(0, Math.floor(interpolate(f, [si - 2, fin - 6], [1, 7.99], clamp))));
    const res: EstadoArana["resaltar"] = {};
    if (n > 0) res[TIPOS[n - 1]] = 1;
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel: 0, glandulas: f < si - 2 ? 0 : n, resaltar: res, organos: 0.35 }} />
        <Rejilla />
        <Etiqueta cam={cam} punto={[-1.1, 1.25, 0.3]} texto="Abdomen" f={f} inicio={ab} dx={140} dy={-200} color={CIAN} salida={si - 4} />
        <Contador n={Math.max(1, n)} f={f} inicio={si - 2} />
      </AbsoluteFill>
    );
  },

  liquido: ({ f }) => {
    const e = esc.liquido;
    const hi = e.en("hilo");
    const li = e.en("liquido");
    const pr = e.en("proteinas");
    const cerca: Cam = { pos: [-0.9, 1.2, 2.6], mira: POS_TIPO.mayor, fov: 40 };
    if (f < li - 3) {
      const cam = mezclar(ABD, cerca, tramo(f, 0, li - 3));
      return (
        <AbsoluteFill>
          <Escena3D cam={cam} f={f} estado={{ piel: 0, foco: ["mayor"], resaltar: { mayor: 1 }, organos: 0.2 }} />
          <Rejilla />
          <Caja f={f} inicio={hi - 4} texto="¿Un hilo? No…" y={1400} fondo="#b71c1c" tam={56} giro={-2} />
        </AbsoluteFill>
      );
    }
    const k = tramo(f, li - 3, e.dur);
    const cam: Cam = { pos: [0, 0, lerp(3.5, -2.5, k)], mira: [0, 0, -12], fov: 50 };
    return (
      <AbsoluteFill>
        <Medico cam={cam} cielo={["#3a2000", "#120800"]} luz={0.6}>
          <DentroSeda f={f} />
        </Medico>
        <Destello f={f} en={li - 3} color="#ffe6a8" />
        <Caja f={f} inicio={li} texto="Líquido espeso" y={1330} fondo="#a05a00" tam={60} giro={-2} />
        <Caja f={f} inicio={pr} texto="Proteínas" y={1460} fondo="#0b5e8a" tam={60} giro={2} />
      </AbsoluteFill>
    );
  },

  embudo: ({ f }) => {
    const e = esc.embudo;
    const co = e.en("conducto");
    const em = e.en("embudo");
    const curva = CURVA_MAYOR(1);
    const t = interpolate(f, [0, e.dur], [0.08, 0.92], clamp);
    const p = curva.getPointAt(t);
    const mira: V3 = [p.x, p.y, p.z];
    const cam: Cam = { pos: [p.x + 0.5, p.y + 1.3, p.z + 4.4], mira, fov: 40 };
    const q = curva.getPointAt(Math.min(0.98, t + 0.05));
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel: 0, foco: ["mayor"], resaltar: { mayor: 0.6 }, flujo: 1, organos: 0.15 }} />
        <Rejilla />
        <Etiqueta cam={cam} punto={[q.x, q.y, q.z]} texto="Conducto" f={f} inicio={co} dx={140} dy={-260} color={ORO} salida={em - 8} />
        <Caja f={f} inicio={em} texto="Como un embudo" y={1420} fondo="#a05a00" tam={60} giro={-2} />
      </AbsoluteFill>
    );
  },

  fila: ({ f }) => {
    const e = esc.fila;
    const ag = e.en("agua");
    const or = e.en("ordenan");
    const agua = interpolate(f, [ag - 6, ag + 6], [0, 1], clamp);
    const orden = interpolate(f, [or - 10, or + 25], [0.15, 1], clamp);
    const cam: Cam = { pos: [0.6, 1.2, 15], mira: [0, -0.4, 0], fov: 40 };
    return (
      <AbsoluteFill>
        <Medico cam={cam} cielo={["#071a30", "#01040a"]}>
          <group rotation={[0, 0, -Math.PI / 2]}>
            <DentroConducto f={f} orden={orden} agua={agua} />
          </group>
        </Medico>
        <Rejilla o={0.06} />
        <Caja f={f} inicio={ag} texto="Pierde agua" y={760} fondo="#0b5e8a" tam={54} giro={-3} x={790} />
        <Caja f={f} inicio={or} texto="Se ordenan en fila" y={1560} fondo="#a05a00" tam={56} giro={2} />
      </AbsoluteFill>
    );
  },

  hileras: ({ f }) => {
    const e = esc.hileras;
    const hi = e.en("hileras");
    const gr = e.en("grifos");
    const a: Cam = { pos: [-5.6, 1.6, 4.2], mira: [-2.0, -0.1, 0], fov: 40 };
    const b: Cam = { pos: [-5.0, -0.4, 2.4], mira: [-2.6, -0.2, 0], fov: 40 };
    const cam = mezclar(a, b, tramo(f, 0, hi + 10));
    const br = interpolate(f, [hi - 4, hi + 6], [0, 1], clamp);
    const pt = puntaHilera(1, 0);
    const lejos: V3 = [-7.5, -2.6, 0.6];
    const hilo = interpolate(f, [hi, hi + 30], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Escena3D
          cam={cam}
          f={f}
          estado={{ piel: 0.25, flujo: 1, hileras: br, foco: ["mayor"], resaltar: { mayor: 0.4 }, organos: 0.15 }}
          extra={hilo > 0 && <Hilo a={pt} b={lerp3(pt, lejos, hilo)} r={0.018} />}
        />
        <Rejilla />
        <Etiqueta cam={cam} punto={pt} texto="Hileras" f={f} inicio={hi} dx={160} dy={-280} color={ORO} />
        <Caja f={f} inicio={gr} texto="Pequeños grifos" y={1430} fondo="#a05a00" tam={58} giro={-2} />
      </AbsoluteFill>
    );
  },

  boquillas: ({ f }) => {
    const e = esc.boquillas;
    const bo = e.en("boquillas");
    const di = e.en("diminutas");
    const t = tramo(f, 0, e.dur);
    const cam: Cam = { pos: [lerp(4.2, 2.6, t), lerp(6.2, 5.0, t), lerp(5.5, 4.2, t)], mira: [0, 1.4, 0], fov: 40 };
    const hilos = interpolate(f, [bo - 10, e.dur], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Medico cam={cam} cielo={["#0a1a2e", "#02060e"]}>
          <pointLight position={[3, 6, 4]} intensity={40} distance={20} color="#ffe6c0" />
          <Hilera f={f} hilos={hilos} />
        </Medico>
        <Rejilla o={0.05} />
        <Caja f={f} inicio={bo} texto="Decenas de boquillas" y={1400} fondo="#0b5e8a" tam={58} giro={-2} />
        <Caja f={f} inicio={di} texto="Diminutas" y={1530} fondo="#a05a00" tam={56} giro={2} />
      </AbsoluteFill>
    );
  },

  tirar: ({ f }) => {
    const e = esc.tirar;
    const hi = e.en("hilo");
    const en = e.en("endurece");
    const ti = e.en("tira");
    const cam: Cam = { pos: [-2.6, 0.9, 8.6], mira: [-3.0, -0.6, 0.2], fov: 40 };
    // la pata trasera agarra el hilo y tira hacia atrás, una y otra vez
    const ciclo = Math.max(0, f - (ti - 30)) / 26;
    const fase = ciclo % 1;
    const tirando = f > ti - 30;
    const agarre: V3 = [-2.95, -0.55, 0.3];
    const atras: V3 = [-4.3, -1.0, 0.7];
    const pata: V3 | null = tirando ? (fase < 0.7 ? lerp3(agarre, atras, fase / 0.7) : lerp3(atras, agarre, (fase - 0.7) / 0.3)) : null;
    const pt = puntaHilera(1, 0);
    const ancla: V3 = [-8.5, SUELO, 0.5];
    const medio: V3 = pata ?? lerp3(pt, ancla, 0.3);
    const liq = interpolate(f, [en - 6, en + 10], [1, 0.25], clamp);
    return (
      <AbsoluteFill>
        <Escena3D
          cam={cam}
          f={f}
          estado={{ piel: 0.7, flujo: 1, hileras: 0.8, foco: ["mayor"], resaltar: { mayor: 0.5 }, pataTira: pata, organos: 0.1 }}
          extra={
            <>
              <Hilo a={pt} b={lerp3(pt, medio, 0.5)} liquido={1} r={0.022} />
              <Hilo a={lerp3(pt, medio, 0.5)} b={medio} liquido={liq} r={0.02} />
              <Hilo a={medio} b={ancla} liquido={0} r={0.018} />
            </>
          }
        />
        <Rejilla />
        <Etiqueta cam={cam} punto={lerp3(pt, medio, 0.25)} texto="Líquido" f={f} inicio={hi} dx={-120} dy={-300} color={ORO} />
        <Etiqueta cam={cam} punto={lerp3(medio, ancla, 0.35)} texto="Sólido" f={f} inicio={en} dx={-60} dy={300} color="#e6f2ff" />
        <Caja f={f} inicio={e.en("patas")} texto="Se endurece al tirar" y={1600} fondo="#b71c1c" tam={54} giro={-2} />
      </AbsoluteFill>
    );
  },

  fino: ({ f }) => {
    const e = esc.fino;
    const fi = e.en("fino");
    const pe = e.en("pelo");
    const op = interpolate(f, [pe - 8, pe + 4], [0, 1], clamp);
    const t = tramo(f, 0, e.dur);
    const cam: Cam = { pos: [lerp(-0.6, 0.6, t), 0.5, lerp(5.2, 6.4, t)], mira: [0, 0, 0], fov: 40 };
    return (
      <AbsoluteFill>
        <Medico cam={cam} cielo={["#0a1a2e", "#02060e"]} luz={0.9}>
          <pointLight position={[2, 3, 5]} intensity={30} distance={20} color="#ffffff" />
          {op > 0.01 && <PeloHumano o={op} />}
          <Hilo a={[-9, 1.9, 1.6]} b={[9, -1.7, 1.6]} r={0.04} />
        </Medico>
        <Rejilla o={0.05} />
        <Caja f={f} inicio={4} texto="Hilo de seda" y={560} fondo="#0b5e8a" tam={52} giro={-3} x={360} />
        <Caja f={f} inicio={pe} texto="Pelo humano" y={1380} fondo="#5a3a24" tam={56} giro={2} />
        <Sello f={f} inicio={Math.max(fi, pe + 8)} texto="Decenas de veces más fino" x={540} y={1560} tam={48} giro={-5} />
      </AbsoluteFill>
    );
  },

  acero: ({ f }) => {
    const e = esc.acero;
    const re = e.en("resistente");
    const ac = e.en("acero");
    const cab = -Math.PI / 2;
    const giro = Math.sin(f / 30) * 0.35;
    const pos: V3 = [0, 1.5 + Math.sin(f / 22) * 0.08, 0];
    const top = aMundo(puntaHilera(1, 0), pos, giro, cab);
    const cam: Cam = { pos: [3.8, 1.8, 13], mira: [0, 1.1, 0], fov: 40 };
    const seda = interpolate(f, [re - 4, re + 18], [0, 0.95], clamp);
    const acero = interpolate(f, [ac - 4, ac + 10], [0, 0.2], clamp);
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} pos={pos} giro={giro} cabeceo={cab} estado={{ piel: 0.4, hileras: 0.6, resaltar: { mayor: 0.8 }, foco: ["mayor"], organos: 0.15 }} extra={<Hilo a={top} b={[top[0], 30, top[2]]} r={0.025} />} />
        <Rejilla />
        <div style={{ position: "absolute", left: 90, right: 90, top: 1450, fontFamily: SANS, fontWeight: 900, color: "#fff" }}>
          <div style={{ fontSize: 34, color: CIAN, letterSpacing: 2, marginBottom: 14 }}>RESISTENCIA SEGÚN SU PESO</div>
          {[
            ["SEDA", seda, ORO],
            ["ACERO", acero, "#9aa7b4"],
          ].map(([n, v, c]) => (
            <div key={n as string} style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 18 }}>
              <div style={{ width: 190, fontSize: 46 }}>{n as string}</div>
              <div style={{ flex: 1, height: 58, borderRadius: 14, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                <div style={{ width: `${(v as number) * 100}%`, height: "100%", background: c as string, boxShadow: `0 0 24px ${c as string}` }} />
              </div>
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  },

  tipos: ({ f }) => {
    const e = esc.tipos;
    const co = e.en("colgarse");
    const pr = e.en("presas");
    const hu = e.en("huevos");
    const cam: Cam = { pos: orbita(-0.95 + f * 0.002, 7.8, 4.8, [-1.2, 0, 0]), mira: [-1.2, -0.1, 0], fov: 40 };
    const fase = f < co - 4 ? 0 : f < pr - 4 ? 1 : f < hu - 4 ? 2 : 3;
    const foco: EstadoArana["foco"] = fase === 1 ? ["mayor"] : fase === 2 ? ["flageliforme", "agregada"] : fase === 3 ? ["tubuliforme"] : undefined;
    const res: EstadoArana["resaltar"] = fase === 1 ? { mayor: 1 } : fase === 2 ? { flageliforme: 1, agregada: 1 } : fase === 3 ? { tubuliforme: 1 } : {};
    const pt = puntaHilera(1, 0);
    const huevo = interpolate(f, [hu, hu + 14], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Escena3D
          cam={cam}
          f={f}
          estado={{ piel: 0, foco, resaltar: res, hileras: 0.4, organos: 0.15 }}
          extra={
            <>
              {fase === 1 && <Hilo a={pt} b={[pt[0] - 2, 9, pt[2]]} r={0.022} />}
              {huevo > 0 && <Gota pos={[-4.0, -0.9, 0.2]} r={0.75 * huevo} color="#f4f0ff" brillo={0.9} o={0.9} />}
            </>
          }
        />
        <Rejilla />
        <Chip f={f} inicio={co} texto="Para colgarse" color={COLOR_TIPO.mayor} y={1260} />
        <Chip f={f} inicio={pr} texto="Para cazar" color={COLOR_TIPO.flageliforme} y={1380} />
        <Chip f={f} inicio={hu} texto="Para sus huevos" color={COLOR_TIPO.tubuliforme} y={1500} />
      </AbsoluteFill>
    );
  },

  recicla: ({ f }) => {
    const e = esc.recicla;
    const es = e.en("estropea");
    const co = e.en("come");
    const re = e.en("reciclar");
    const cam: Cam = { pos: [4.0, 9.8, 7.2], mira: [0.2, -1.0, 0], fov: 40 };
    const rota = interpolate(f, [es - 4, es + 8], [0, 0.6], clamp);
    const queda = interpolate(f, [co, e.dur], [1, 0.12], clamp);
    const piel = interpolate(f, [co - 4, co + 12], [1, 0], clamp);
    const brillo = interpolate(f, [re - 6, re + 8], [0, 1], clamp);
    const res: EstadoArana["resaltar"] = Object.fromEntries(TIPOS.map((t) => [t, brillo]));
    const motas: React.ReactNode[] = [];
    if (f > co)
      for (let i = 0; i < 46; i++) {
        const a = azar(i * 3.1) * Math.PI * 2;
        const r = 2 + azar(i * 5.3) * 5;
        const t = ((f - co) * 0.02 + azar(i * 7.7)) % 1;
        const p = lerp3([Math.cos(a) * r, SUELO, Math.sin(a) * r], BOCA, t);
        motas.push(<Gota key={i} pos={p} r={0.05} color="#ffe6a8" brillo={2} o={Math.min(1, t * 5, (1 - t) * 5)} />);
      }
    return (
      <AbsoluteFill>
        <Medico cam={cam}>
          <Arana f={f} estado={{ piel, comer: f > co ? 1 : 0, resaltar: res, organos: 0.2, flujo: brillo }} />
          <Tela f={f} queda={queda} rota={rota} />
          {motas}
        </Medico>
        <Rejilla />
        <Caja f={f} inicio={co} texto="Se come su tela" y={1420} fondo="#b71c1c" tam={56} giro={-2} />
        <Sello f={f} inicio={re} texto="Recicla" x={540} y={1590} tam={64} giro={-6} color="#2e7d32" />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam: Cam = { pos: orbita(0.4 + f * 0.006, 10, 6.5, [-0.3, -0.5, 0]), mira: [-0.3, -0.5, 0], fov: 40 };
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} tela estado={{ piel: 0, flujo: 1, hileras: 0.5, resaltar: { mayor: 0.6, flageliforme: 0.4, agregada: 0.4 } }} />
        <Rejilla />
        <AbsoluteFill style={{ background: "linear-gradient(rgba(1,4,10,0) 52%, rgba(1,4,10,0.8) 64%, rgba(1,4,10,0.8) 82%, rgba(1,4,10,0) 95%)" }} />
        <Titular f={f} inicio={e.en("animal") - 4} texto={"¿QUÉ ANIMAL\nVEMOS POR DENTRO?"} y={1220} tam={84} />
        <Caja f={f} inicio={e.en("Comenta")} texto="Comenta 👇" y={1460} fondo="#b71c1c" tam={60} giro={-3} />
      </AbsoluteFill>
    );
  },
});
