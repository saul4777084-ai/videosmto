// «Así fabrica su luz una luciérnaga, vista por dentro» — 3D estilo animación médica de noche (fondo oscuro,
// cuerpo en rayos X, tráqueas y células de luz, rótulos con líneas). Sin avatar.
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Dibujo } from "../comun/tipos";
import { azar, lerp, lerp3, tramo, V3 } from "../comun/Mundo3D";
import { Caja, SANS, Sello, Titular } from "../comun/PiezasNapoleon";
import { Barrido, Cam, Destello, Etiqueta, Medico, mezclar, orbita, Rejilla } from "../Vibora/Ilustraciones";
import { Gota, Segmento } from "../Arana/Arana3D";
import type { Escenario, Ilustracion } from "./escenas";
import { AMARILLO_LUZ, codigoEncendido, CorteLinterna, DentroLinterna, ESPIRACULOS, EstadoLuciernaga, LINTERNA, Luciernaga, RAMAS, Reaccion } from "./Luciernaga3D";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CIAN = "#5fd4ff";
const NOCHE: [string, string] = ["#06142a", "#010309"];

// luciérnagas lejanas que parpadean
const Fondo: React.FC<{ f: number; n?: number; patrones?: { p: number[]; per: number; color: string }[] }> = ({ f, n = 50, patrones }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const pos: V3 = [(azar(i * 1.7) - 0.5) * 30 + Math.sin(f / 50 + i) * 0.4, (azar(i * 2.9) - 0.5) * 18 + Math.cos(f / 60 + i) * 0.3, -6 - azar(i * 4.3) * 18];
      const pt = patrones ? patrones[i % patrones.length] : { p: [0], per: 70 + Math.floor(azar(i * 7) * 50), color: AMARILLO_LUZ };
      const on = codigoEncendido(f, pt.p, pt.per, Math.floor(azar(i * 9.1) * (patrones ? 8 : 120)));
      return on ? <Gota key={i} pos={pos} r={0.12} color={pt.color} brillo={2.2} /> : null;
    })}
  </>
);
const Hierba: React.FC = () => (
  <>
    {Array.from({ length: 26 }, (_, i) => {
      const x = (azar(i * 3.7) - 0.5) * 16;
      const z = -1 - azar(i * 5.1) * 6;
      return (
        <Segmento key={i} a={[x, -7, z]} b={[x + (azar(i) - 0.5) * 1.2, -3.2 + azar(i * 2.3) * 1.8, z]} r={0.07} conico>
          <meshStandardMaterial color="#0e2a14" roughness={0.8} />
        </Segmento>
      );
    })}
  </>
);
const Escena3D: React.FC<{ cam: Cam; f: number; estado: EstadoLuciernaga; extra?: React.ReactNode; pos?: V3; giro?: number; cabeceo?: number; fondo?: boolean }> = ({ cam, f, estado, extra, pos, giro, cabeceo, fondo }) => (
  <Medico cam={cam} cielo={NOCHE}>
    <Luciernaga f={f} estado={estado} pos={pos} giro={giro} cabeceo={cabeceo} />
    {fondo && <Fondo f={f} />}
    {extra}
  </Medico>
);
const pulso = (f: number, per = 40) => 0.55 + 0.45 * Math.max(0, Math.sin((f / per) * Math.PI * 2));
const vuela = (f: number): V3 => [Math.sin(f / 37) * 0.15, Math.sin(f / 23) * 0.12, Math.cos(f / 41) * 0.1];
const Degradado: React.FC<{ o?: number }> = ({ o = 1 }) => <AbsoluteFill style={{ background: "linear-gradient(rgba(1,4,10,0) 55%, rgba(1,4,10,0.78) 70%, rgba(1,4,10,0.78) 84%, rgba(1,4,10,0) 96%)", opacity: o }} />;

// tira de pulsos (código de parpadeo de una especie)
const Codigo: React.FC<{ f: number; y: number; nombre: string; patron: number[]; per: number; color: string; inicio: number }> = ({ f, y, nombre, patron, per, color, inicio }) => {
  if (f < inicio) return null;
  const o = interpolate(f, [inicio, inicio + 8], [0, 1], clamp);
  const ancho = 640;
  return (
    <div style={{ position: "absolute", left: 80, top: y, opacity: o, display: "flex", alignItems: "center", gap: 24, fontFamily: SANS, fontWeight: 900, color: "#fff" }}>
      <div style={{ width: 230, fontSize: 38 }}>{nombre}</div>
      <div style={{ position: "relative", width: ancho, height: 64, borderRadius: 14, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
        {patron.map((p) => {
          const on = (f % per) >= p && (f % per) < p + 6;
          return <div key={p} style={{ position: "absolute", left: (p / per) * ancho, top: 8, width: (6 / per) * ancho + 10, height: 48, borderRadius: 10, background: on ? color : `${color}44`, boxShadow: on ? `0 0 26px ${color}` : undefined }} />;
        })}
        <div style={{ position: "absolute", left: ((f % per) / per) * ancho, top: 0, width: 4, height: 64, background: "#fff", opacity: 0.8 }} />
      </div>
    </div>
  );
};

// termómetro
const Termometro: React.FC<{ x: number; nombre: string; nivel: number; color: string }> = ({ x, nombre, nivel, color }) => (
  <div style={{ position: "absolute", left: x, top: 1180, width: 300, textAlign: "center", fontFamily: SANS, fontWeight: 900, color: "#fff" }}>
    <div style={{ margin: "0 auto", width: 70, height: 360, borderRadius: 35, border: "5px solid #fff", background: "rgba(3,14,30,0.75)", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${nivel * 100}%`, background: color, boxShadow: `0 0 26px ${color}` }} />
    </div>
    <div style={{ fontSize: 40, marginTop: 14 }}>{nombre}</div>
  </div>
);

const PATRON_A = { p: [0, 22, 44], per: 120, color: AMARILLO_LUZ };
const PATRON_B = { p: [0, 10], per: 90, color: "#ffb03a" };

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const de = e.en("dentro");
    const rx = de - 10;
    const t = tramo(f, 0, e.dur);
    const cam: Cam = { pos: orbita(lerp(1.25, 0.7, t), lerp(7.5, 6.2, t), 1.6, [-0.1, 0, 0]), mira: [-0.1, -0.1, 0], fov: 40 };
    const piel = interpolate(f, [rx, rx + 20], [1, 0], clamp);
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} fondo pos={vuela(f)} estado={{ piel, vuelo: 1, luz: pulso(f, 30), celulas: 1 - piel }} />
        <Rejilla o={0.04 + 0.05 * (1 - piel)} />
        <Barrido f={f} inicio={rx} />
        <Degradado o={interpolate(f, [e.en("luciernaga") - 4, e.en("luciernaga") + 6], [0, 1], clamp)} />
        <Titular f={f} inicio={e.en("luciernaga")} texto="LA LUCIÉRNAGA" y={1250} tam={100} color="#ffffff" />
        <Titular f={f} inicio={de} texto="POR DENTRO" y={1380} tam={100} color={AMARILLO_LUZ} />
      </AbsoluteFill>
    );
  },

  linterna: ({ f }) => {
    const e = esc.linterna;
    const li = e.en("linterna");
    const lu = e.en("luz");
    const a: Cam = { pos: orbita(0.9, 6.5, 1.2, [-0.2, 0, 0]), mira: [-0.2, -0.1, 0], fov: 40 };
    const b: Cam = { pos: [-5.2, -3.2, 4.2], mira: [-1.4, -0.2, 0], fov: 40 };
    const cam = mezclar(a, b, tramo(f, 0, li + 6));
    const luz = interpolate(f, [li - 6, li + 4], [0.15, 1], clamp) * (0.75 + 0.25 * Math.sin(f / 5));
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} fondo estado={{ piel: 1, luz }} />
        <Rejilla o={0.04} />
        <Etiqueta cam={cam} punto={[LINTERNA[0], LINTERNA[1] - 0.1, LINTERNA[2]]} texto="Linterna" f={f} inicio={li} dx={150} dy={-300} color={AMARILLO_LUZ} />
        <Caja f={f} inicio={lu} texto="Órgano de luz" y={1440} fondo="#4a7a00" tam={60} giro={-2} />
      </AbsoluteFill>
    );
  },

  celulas: ({ f }) => {
    const e = esc.celulas;
    const mi = e.en("miles");
    const lf = e.en("luciferina");
    if (f < mi - 3) {
      const cam = mezclar({ pos: [-5.2, -3.2, 4.2], mira: [-1.4, -0.2, 0], fov: 40 }, { pos: [-2.6, -1.0, 1.1], mira: LINTERNA, fov: 40 }, tramo(f, 0, mi - 3));
      return (
        <AbsoluteFill>
          <Escena3D cam={cam} f={f} estado={{ piel: 0, luz: 0.8, celulas: 1, organos: 0.2 }} />
          <Rejilla />
        </AbsoluteFill>
      );
    }
    const k = tramo(f, mi - 3, e.dur);
    const cam: Cam = { pos: [1.8, 0.3, lerp(4.5, -3.5, k)], mira: [1.6, 0, -14], fov: 50 };
    const granulos = interpolate(f, [lf - 8, lf + 4], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Medico cam={cam} cielo={["#0f2408", "#030802"]} luz={0.6}>
          <DentroLinterna f={f} luz={0.35 + granulos * 0.5} granulos={granulos} />
        </Medico>
        <Destello f={f} en={mi - 3} color="#eaffb0" />
        <Caja f={f} inicio={e.en("celulas")} texto="Miles de células" y={1330} fondo="#4a7a00" tam={60} giro={-2} />
        <Caja f={f} inicio={lf} texto="Luciferina" y={1460} fondo="#a07800" tam={64} giro={2} />
      </AbsoluteFill>
    );
  },

  reaccion: ({ f }) => {
    const e = esc.reaccion;
    const lz = e.en("luciferasa");
    const un = e.en("une");
    const en = e.en("enciende");
    const union = interpolate(f, [un - 6, en - 4], [0, 1], clamp);
    const brillo = interpolate(f, [en - 3, en + 4], [0, 1], clamp);
    const cam: Cam = { pos: [lerp(0.6, 0.2, tramo(f, 0, e.dur)), 0.8, lerp(9.5, 8.2, tramo(f, 0, e.dur))], mira: [0.8, 0.1, 0], fov: 40 };
    return (
      <AbsoluteFill>
        <Medico cam={cam} cielo={["#120a2a", "#030108"]}>
          <Reaccion f={f} union={union} oxigeno={union} brillo={brillo} />
        </Medico>
        <Rejilla o={0.05} />
        <Destello f={f} en={en} color="#eaffb0" />
        <Caja f={f} inicio={4} texto="Luciferina" y={560} fondo="#a07800" tam={52} giro={-3} x={760} />
        <Caja f={f} inicio={lz} texto="Luciferasa (enzima)" y={1400} fondo="#4a2aa8" tam={56} giro={2} />
        <Sello f={f} inicio={en} texto="¡Se enciende!" x={540} y={1580} tam={62} giro={-6} color="#2e7d32" />
      </AbsoluteFill>
    );
  },

  traqueas: ({ f }) => {
    const e = esc.traqueas;
    const ox = e.en("oxigeno");
    const tu = e.en("tubos");
    const tr = e.en("traqueas");
    const cam = mezclar({ pos: [-3.4, -1.6, 3.2], mira: [-1.4, -0.2, 0], fov: 40 }, { pos: [-4.0, 6.6, 0.01], mira: [-0.3, -0.1, 0], fov: 40 }, tramo(f, 0, tu));
    const traqueas = interpolate(f, [tu - 6, tu + 6], [0, 1], clamp);
    const oxigeno = interpolate(f, [ox - 6, ox + 6], [0, 1], clamp);
    const pt = RAMAS[0].curva.getPointAt(0.45);
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel: 0, luz: 0.5, traqueas, oxigeno, organos: 0.15 }} />
        <Rejilla />
        <Etiqueta cam={cam} punto={[pt.x, pt.y, pt.z]} texto="Tráqueas" f={f} inicio={tr} dx={150} dy={-220} color={CIAN} />
        <Etiqueta cam={cam} punto={ESPIRACULOS[3]} texto="Entra el aire" f={f} inicio={tr + 10} dx={-130} dy={260} color={CIAN} />
        <Caja f={f} inicio={ox} texto="Oxígeno" y={1500} fondo="#0b5e8a" tam={60} giro={-2} />
      </AbsoluteFill>
    );
  },

  interruptor: ({ f }) => {
    const e = esc.interruptor;
    const en = e.en("encender");
    const ap = e.en("apagar");
    const ab = e.en("abre");
    const ci = e.en("cierra");
    const ox = e.en("oxigeno");
    // abierto / cerrado según lo que se dice, y al final parpadea solo
    const abierto = f < en ? 0 : f < ap ? 1 : f < ab ? 0 : f < ci ? 1 : f < ox ? 0 : Math.sin(f / 4) > 0 ? 1 : 0;
    const cam: Cam = { pos: [-5.0, -2.4, 5.2], mira: [-1.0, -0.1, 0], fov: 40 };
    const color = abierto ? AMARILLO_LUZ : "#5a6b7a";
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} estado={{ piel: 0.3, luz: abierto, oxigeno: abierto, traqueas: 0.6, celulas: abierto * 0.5 }} />
        <Rejilla />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1380,
            textAlign: "center",
            fontFamily: SANS,
            fontWeight: 900,
          }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: 22, padding: "16px 34px", borderRadius: 22, background: "rgba(3,14,30,0.85)", border: `5px solid ${color}`, boxShadow: abierto ? `0 0 30px ${color}` : undefined, fontSize: 52, color: "#fff" }}>
            <span style={{ width: 46, height: 46, borderRadius: 23, background: color, boxShadow: abierto ? `0 0 20px ${color}` : undefined }} />
            OXÍGENO: {abierto ? "ABIERTO" : "CERRADO"}
          </div>
          <div style={{ marginTop: 18, fontSize: 46, color: abierto ? AMARILLO_LUZ : "#9aa7b4" }}>{abierto ? "LUZ ENCENDIDA" : "LUZ APAGADA"}</div>
        </div>
      </AbsoluteFill>
    );
  },

  espejo: ({ f }) => {
    const e = esc.espejo;
    const cr = e.en("cristales");
    const es = e.en("espejo");
    const espejo = interpolate(f, [cr - 4, cr + 8], [0, 1], clamp);
    const t = tramo(f, 0, e.dur);
    const cam: Cam = { pos: [lerp(-1.5, 1.2, t), lerp(0.4, -0.2, t), 9.5], mira: [0, -1.2, 0], fov: 40 };
    return (
      <AbsoluteFill>
        <Medico cam={cam} cielo={NOCHE}>
          <CorteLinterna f={f} luz={1} espejo={espejo} />
        </Medico>
        <Rejilla o={0.05} />
        <Caja f={f} inicio={cr} texto="Cristales blancos" y={640} fondo="#0b5e8a" tam={54} giro={-2} />
        <Caja f={f} inicio={6} texto="Células de luz" y={1300} fondo="#4a7a00" tam={52} giro={2} />
        <Sello f={f} inicio={es} texto="Como un espejo" x={540} y={1560} tam={62} giro={-5} color="#1565c0" />
      </AbsoluteFill>
    );
  },

  fria: ({ f }) => {
    const e = esc.fria;
    const fr = e.en("fria");
    const ca = e.en("calor");
    const cam: Cam = { pos: orbita(0.3 + f * 0.004, 9.0, 1.4, [-0.2, 0.6, 0]), mira: [-0.2, 0.2, 0], fov: 40 };
    const nivel = interpolate(f, [fr - 4, fr + 16], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} fondo pos={[0, 0.9, 0]} estado={{ piel: 1, luz: pulso(f, 26) }} />
        <Rejilla o={0.04} />
        <Termometro x={160} nombre="BOMBILLA" nivel={0.9 * nivel} color="#ff4d3a" />
        <Termometro x={620} nombre="LUCIÉRNAGA" nivel={0.08 * nivel} color="#4fb8ff" />
        <Caja f={f} inicio={fr} texto="Luz fría" y={1050} fondo="#0b5e8a" tam={64} giro={-3} />
        <Sello f={f} inicio={ca} texto="Casi sin calor" x={540} y={1700} tam={56} giro={-5} color="#1565c0" />
      </AbsoluteFill>
    );
  },

  codigo: ({ f }) => {
    const e = esc.codigo;
    const co = e.en("codigo");
    const pa = e.en("pareja");
    const cam: Cam = { pos: [0, 0.5, 9], mira: [0, 0.2, 0], fov: 40 };
    const a = codigoEncendido(f, PATRON_A.p, PATRON_A.per);
    const b = codigoEncendido(f, PATRON_B.p, PATRON_B.per, 30);
    return (
      <AbsoluteFill>
        <Medico cam={cam} cielo={NOCHE}>
          <Luciernaga f={f} pos={[-1.2 + Math.sin(f / 40) * 0.4, 2.2 + Math.sin(f / 23) * 0.2, 0]} giro={0.4} escala={0.6} estado={{ vuelo: 1, luz: a }} />
          <Luciernaga f={f + 13} pos={[1.4 + Math.cos(f / 35) * 0.4, 0.5 + Math.sin(f / 27) * 0.2, -1]} giro={-2.6} escala={0.6} estado={{ vuelo: 1, luz: b, colorLuz: PATRON_B.color }} />
          <Fondo f={f} n={70} patrones={[PATRON_A, PATRON_B]} />
          <Hierba />
        </Medico>
        <Codigo f={f} y={1360} nombre="ESPECIE A" patron={PATRON_A.p} per={PATRON_A.per} color={PATRON_A.color} inicio={co - 4} />
        <Codigo f={f} y={1460} nombre="ESPECIE B" patron={PATRON_B.p} per={PATRON_B.per} color={PATRON_B.color} inicio={co + 4} />
        <Caja f={f} inicio={pa} texto="Para encontrar pareja" y={1610} fondo="#b71c1c" tam={52} giro={-2} />
      </AbsoluteFill>
    );
  },

  trampa: ({ f }) => {
    const e = esc.trampa;
    const cp = e.en("copian");
    const cz = e.en("cazar");
    const co = e.en("comerselos");
    const cam: Cam = { pos: [0.4, 0.6, 9.5], mira: [0, 0.3, 0], fov: 40 };
    const llega = interpolate(f, [0, cz], [0, 1], clamp);
    const macho: V3 = lerp3([-3.2, 4.2, -1], [-0.6, 1.2, 0.2], llega);
    const ataque = interpolate(f, [cz - 4, cz + 4], [0, 1], clamp);
    const hembra: V3 = lerp3([0.9, 0.0, 0], [0.2, 0.7, 0.1], ataque);
    const copia = f >= cp - 4;
    const luzH = copia ? codigoEncendido(f, PATRON_A.p, PATRON_A.per) : codigoEncendido(f, PATRON_B.p, PATRON_B.per);
    const luzM = codigoEncendido(f, PATRON_A.p, PATRON_A.per, 60);
    return (
      <AbsoluteFill>
        <Medico cam={cam} cielo={NOCHE}>
          <Segmento a={[1.0, -7, 0]} b={[0.9, -0.5, 0]} r={0.09} conico>
            <meshStandardMaterial color="#1c4a22" roughness={0.7} />
          </Segmento>
          <Luciernaga f={f} pos={hembra} giro={2.4} cabeceo={0.5} escala={0.85} estado={{ luz: luzH, colorLuz: copia ? AMARILLO_LUZ : PATRON_B.color }} />
          {f < co && <Luciernaga f={f} pos={macho} giro={-0.6} escala={0.6} estado={{ vuelo: 1, luz: luzM }} />}
          <Fondo f={f} n={40} />
          <Hierba />
        </Medico>
        <Destello f={f} en={cz} color="#ff3b3b" />
        <Codigo f={f} y={1300} nombre="HEMBRA" patron={copia ? PATRON_A.p : PATRON_B.p} per={copia ? PATRON_A.per : PATRON_B.per} color={copia ? PATRON_A.color : PATRON_B.color} inicio={4} />
        <Caja f={f} inicio={cp} texto="Copia el código" y={1440} fondo="#a07800" tam={54} giro={-2} />
        <Sello f={f} inicio={cz} texto="¡Trampa!" x={540} y={1610} tam={70} giro={-6} />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const cam: Cam = { pos: orbita(0.5 + f * 0.007, 6.4, 1.4, [-0.2, 0, 0]), mira: [-0.2, -0.1, 0], fov: 40 };
    return (
      <AbsoluteFill>
        <Escena3D cam={cam} f={f} fondo pos={vuela(f)} estado={{ piel: 0, vuelo: 1, luz: pulso(f, 30), traqueas: 0.6, oxigeno: 1, celulas: 1 }} />
        <Rejilla />
        <Degradado />
        <Titular f={f} inicio={e.en("animal") - 4} texto={"¿QUÉ ANIMAL\nVEMOS POR DENTRO?"} y={1220} tam={84} />
        <Caja f={f} inicio={e.en("Comenta")} texto="Comenta 👇" y={1460} fondo="#b71c1c" tam={60} giro={-3} />
      </AbsoluteFill>
    );
  },
});
