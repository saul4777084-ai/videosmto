// Rótulos, chats y efectos que van encima de las escenas de «Felicidades, volviste con él».
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from "remotion";

export const ANTON = "Anton";
export const MONT = "Mont";
const ap = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const az = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export const muelle = (f: number, d = 11, m = 0.6) => (f < 0 ? 0 : spring({ frame: f, fps: 30, config: { damping: d, mass: m, stiffness: 170 } }));

// entra con rebote en f=0 y sale en «fin»
export const Pop: React.FC<{ f: number; fin?: number; x: number; y: number; giro?: number; children: React.ReactNode; origen?: string }> = ({ f, fin = 9999, x, y, giro = 0, children, origen = "50% 50%" }) => {
  if (f < 0 || f > fin) return null;
  const e = muelle(f), s = interpolate(f, [fin - 6, fin], [1, 0], ap);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro * (2 - e)}deg) scale(${e * (0.6 + 0.4 * s)})`, transformOrigin: origen, opacity: s, whiteSpace: "nowrap" }}>{children}</div>
  );
};

export const Sello: React.FC<{ f: number; fin?: number; x: number; y: number; giro?: number; texto: string; color?: string; tam?: number; tachado?: number }> = ({ f, fin = 9999, x, y, giro = -8, texto, color = "#ff3d8b", tam = 110, tachado }) => {
  if (f < 0 || f > fin) return null;
  const z = interpolate(f, [0, 5, 8], [2.6, 0.94, 1], ap), t = tachado === undefined ? 0 : interpolate(f, [tachado, tachado + 7], [0, 1], { ...ap, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${z})`, opacity: interpolate(f, [0, 3], [0, 1], ap) * interpolate(f, [fin - 5, fin], [1, 0], ap) }}>
      <div style={{ font: `400 ${tam}px ${ANTON}`, color, border: `${tam * 0.09}px solid ${color}`, borderRadius: tam * 0.2, padding: `${tam * 0.02}px ${tam * 0.24}px ${tam * 0.06}px`, background: "rgba(20,4,30,.72)", letterSpacing: 3, whiteSpace: "nowrap", boxShadow: "0 12px 40px rgba(0,0,0,.45)" }}>{texto}</div>
      {t > 0 && <div style={{ position: "absolute", left: "-6%", top: "46%", width: `${112 * t}%`, height: tam * 0.15, background: "#ffd23f", transform: "rotate(-5deg)", borderRadius: 20, boxShadow: "0 4px 14px rgba(0,0,0,.5)" }} />}
    </div>
  );
};

export const Neon: React.FC<{ f: number; fin?: number; x: number; y: number; texto: string; color?: string; tam?: number; marco?: boolean }> = ({ f, fin = 9999, x, y, texto, color = "#ff4fb0", tam = 190, marco = true }) => {
  if (f < 0 || f > fin) return null;
  const on = f < 3 ? 1 : f < 5 ? 0.15 : f < 8 ? 0.9 : f < 10 ? 0.3 : 1 - 0.06 * Math.max(0, Math.sin(f * 1.7) * Math.sin(f * 0.37));
  const g = `0 0 6px #fff, 0 0 18px ${color}, 0 0 46px ${color}, 0 0 90px ${color}`;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: on * interpolate(f, [fin - 5, fin], [1, 0], ap), font: `400 ${tam}px ${ANTON}`, letterSpacing: tam * 0.04, color: "#fff4fb", textShadow: g, padding: `0 ${tam * 0.22}px ${tam * 0.06}px`, border: marco ? `${tam * 0.045}px solid #ffe9f6` : undefined, borderRadius: tam * 0.24, boxShadow: marco ? `0 0 22px ${color}, 0 0 60px ${color}, inset 0 0 26px ${color}` : undefined, background: marco ? "rgba(30,2,40,.55)" : undefined, whiteSpace: "nowrap" }}>{texto}</div>
  );
};

export const Dia: React.FC<{ f: number; fin: number; dia: string; n: string }> = ({ f, fin, dia, n }) => (
  <Pop f={f} fin={fin} x={235} y={285} giro={-4}>
    <div style={{ width: 340, borderRadius: 34, overflow: "hidden", background: "#fff", boxShadow: "0 24px 60px rgba(0,0,0,.55)", textAlign: "center" }}>
      <div style={{ background: "#e8287b", color: "#fff", font: `400 62px ${ANTON}`, letterSpacing: 2, padding: "4px 0 10px" }}>{dia}</div>
      <div style={{ font: `400 118px ${ANTON}`, color: "#2b0f33", lineHeight: 1.15 }}>{n}</div>
    </div>
  </Pop>
);

export const Chat: React.FC<{ f: number; fin?: number; x: number; y: number; texto: React.ReactNode; hora: string; mio?: boolean; visto?: number; tam?: number }> = ({ f, fin, x, y, texto, hora, mio = true, visto, tam = 58 }) => (
  <Pop f={f} fin={fin} x={x} y={y} origen={mio ? "100% 100%" : "0% 100%"}>
    <div style={{ padding: `${tam * 0.42}px ${tam * 0.62}px`, borderRadius: mio ? `${tam * 0.75}px ${tam * 0.75}px 10px ${tam * 0.75}px` : `${tam * 0.75}px ${tam * 0.75}px ${tam * 0.75}px 10px`, background: mio ? "linear-gradient(135deg,#8b3df0,#e040a8)" : "#fff", color: mio ? "#fff" : "#2b0f33", font: `800 ${tam}px ${MONT}`, boxShadow: "0 20px 50px rgba(0,0,0,.5)", textAlign: "left" }}>
      {texto}
      <div style={{ font: `700 ${tam * 0.54}px ${MONT}`, textAlign: "right", marginTop: 4, opacity: 0.95 }}>
        <span style={{ opacity: 0.75 }}>{hora}</span>
        {visto !== undefined && f >= visto && <span style={{ color: "#9fe4ff", display: "inline-block", marginLeft: 16, transform: `scale(${1 + 0.5 * (1 - muelle(f - visto))})` }}>✓✓ visto</span>}
      </div>
    </div>
  </Pop>
);

export const Ficha: React.FC<{ f: number; fin?: number; x: number; y: number; children: React.ReactNode; tam?: number; fondo?: string; color?: string }> = ({ f, fin, x, y, children, tam = 44, fondo = "rgba(18,4,30,.82)", color = "#fff" }) => (
  <Pop f={f} fin={fin} x={x} y={y}>
    <div style={{ background: fondo, color, font: `800 ${tam}px ${MONT}`, padding: `${tam * 0.4}px ${tam * 0.8}px`, borderRadius: tam * 0.7, border: "3px solid rgba(255,255,255,.22)", boxShadow: "0 14px 40px rgba(0,0,0,.45)", textAlign: "center", lineHeight: 1.25 }}>{children}</div>
  </Pop>
);

// monedas 3D (24 vueltas pregeneradas en public/volviste/moneda/)
export const Monedas: React.FC<{ f: number; n?: number; desde?: number; fuente?: [number, number]; dur?: number; semilla?: number }> = ({ f, n = 34, fuente, dur = 70, semilla = 0 }) => {
  if (f < 0 || f > dur + 40) return null;
  return (
    <AbsoluteFill>
      {Array.from({ length: n }, (_, i) => {
        const q = i + semilla * 100, t = f - az(q) * (fuente ? 26 : 40), cerca = 0.45 + az(q + 7) ** 2 * 1.5;
        if (t < 0) return null;
        const x = fuente ? fuente[0] + (az(q + 1) * 24 - 8) * t * (0.5 + cerca * 0.5) : az(q + 1) * 1160 - 40 + Math.sin(t * 0.05 + q) * 20;
        const y = fuente ? fuente[1] - (30 + az(q + 2) * 30) * t * 0.95 + 1.25 * t * t : -200 + t * (15 + cerca * 14) + 0.25 * t * t;
        if (y > 2100) return null;
        const k = Math.floor(t * (0.6 + az(q + 3)) + az(q + 4) * 24) % 24, w = 150 * cerca;
        return <Img key={i} src={staticFile(`volviste/moneda/${k}.png`)} style={{ position: "absolute", left: x - w / 2, top: y - w / 2, width: w, transform: `rotate(${az(q + 5) * 360 + t * (az(q + 6) - 0.5) * 8}deg)`, filter: cerca > 1.35 ? "blur(5px)" : cerca < 0.55 ? "blur(1.5px)" : undefined }} />;
      })}
    </AbsoluteFill>
  );
};

export const Confeti: React.FC<{ f: number; n?: number }> = ({ f, n = 70 }) => (
  <AbsoluteFill>
    {Array.from({ length: n }, (_, i) => {
      const cerca = 0.5 + az(i + 7) ** 2 * 1.6, t = f + az(i) * 90, y = ((t * (5 + cerca * 7) + az(i + 2) * 2200) % 2200) - 140, x = az(i + 1) * 1120 - 20 + Math.sin(t * 0.07 + i) * 40;
      const c = ["#ff4fa0", "#ffd23f", "#62dcff", "#b58cff", "#fff"][i % 5], g = Math.cos(t * (0.12 + az(i + 3) * 0.2) + i);
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: 26 * cerca, height: 15 * cerca, background: `linear-gradient(120deg, ${c}, #fff ${50 + g * 45}%, ${c})`, opacity: 0.92, transform: `rotate(${az(i + 5) * 360 + t * 3}deg) scaleY(${0.2 + Math.abs(g) * 0.8})`, filter: cerca > 1.4 ? "blur(4px)" : undefined, borderRadius: 2 }} />;
    })}
  </AbsoluteFill>
);

export const Zetas: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <>{[0, 11, 22, 33, 44].map((d, i) => { const t = (f - d) / 50; if (t < 0 || t > 1) return null; return <div key={i} style={{ position: "absolute", left: x + t * 210 + Math.sin(t * 9) * 26, top: y - t * 420, font: `400 ${70 + t * 120}px ${ANTON}`, color: "#fff", opacity: interpolate(t, [0, 0.15, 0.7, 1], [0, 1, 1, 0], ap), textShadow: "0 0 24px #7fc8ff, 0 6px 16px rgba(0,0,0,.6)", transform: `rotate(${Math.sin(t * 7) * 14}deg)` }}>Z</div>; })}</>
);

// barras que bajan: la reacción se apaga con los días
export const Barras: React.FC<{ f: number; fin?: number; x: number; y: number }> = ({ f, fin, x, y }) => (
  <Ficha f={f} fin={fin} x={x} y={y} tam={40}>
    <div style={{ display: "flex", alignItems: "flex-end", gap: 16, height: 190, justifyContent: "center" }}>
      {[1, 0.86, 0.7, 0.54, 0.4, 0.3, 0.24].map((h, i) => <div key={i} style={{ width: 52, height: 180 * h * muelle(f - 6 - i * 5, 14), borderRadius: 12, background: `linear-gradient(#${["ff5a3c", "ff7a3c", "ffa63c", "ffd23f", "9fe07a", "6fd6b8", "7fc8ff"][i]}, rgba(255,255,255,.35))` }} />)}
    </div>
    <div style={{ marginTop: 14 }}>días desde la ruptura →</div>
  </Ficha>
);
