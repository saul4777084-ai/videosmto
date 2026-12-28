// «James Webb: el telescopio que viajó plegado como un origami» en 3D (motor src/comun/Mundo3D.tsx).
// El avatar va abajo a la derecha (ReelBase): aquí no se dibuja; los rótulos van de y 480 hacia abajo y dejan libre
// la esquina x > 720, y > 1420.
// El telescopio (metros reales aproximados): parasol de 21 × 14 m en el plano xz (y = 0, largo en x); el espejo de 6,5 m
// encima, mirando a +z; el bus con el panel solar y la antena por debajo del parasol (el lado del Sol).
import React from "react";
import { AbsoluteFill, Img, interpolate } from "remotion";
import * as THREE from "three";
import { Dibujo } from "../comun/tipos";
import { azar, Escenario3D, lerp, lerp3, Suelo, tramo, V3 } from "../comun/Mundo3D";
import { Caja, Linea, SANS, Sello, Titular } from "../comun/PiezasNapoleon";
import { Opcion } from "../Desierto/Ilustraciones";
import { humo } from "../Tambora/Ilustraciones";
import { Llama, Palo, TierraCielo } from "../Apolo/Ilustraciones";
import { Espacio, Luna3D } from "../Apolo13/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- texturas ----------
const cache: Record<string, unknown> = {};
const lienzo = (w: number, h: number, dibuja: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  dibuja(c.getContext("2d")!);
  return c;
};
const textura = (clave: string, w: number, h: number, dibuja: (g: CanvasRenderingContext2D) => void) => {
  if (!cache[clave]) {
    const t = new THREE.CanvasTexture(lienzo(w, h, dibuja));
    t.colorSpace = THREE.SRGBColorSpace;
    cache[clave] = t;
  }
  return cache[clave] as THREE.CanvasTexture;
};
const imagen = (clave: string, w: number, h: number, dibuja: (g: CanvasRenderingContext2D) => void) => {
  if (!cache[clave]) cache[clave] = lienzo(w, h, dibuja).toDataURL("image/jpeg", 0.92);
  return cache[clave] as string;
};
const texHalo = () =>
  textura("halo", 256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.15, "rgba(255,240,200,0.8)");
    gr.addColorStop(0.45, "rgba(255,200,120,0.18)");
    gr.addColorStop(1, "rgba(255,180,100,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
  });
const texPista = () =>
  textura("pista", 512, 256, (g) => {
    g.fillStyle = "#2f8f5b";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#3b6fb6";
    g.fillRect(40, 40, 432, 176);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 4;
    g.strokeRect(40, 40, 432, 176);
    g.strokeRect(40, 62, 432, 132);
    g.beginPath();
    g.moveTo(256, 30);
    g.lineTo(256, 226);
    g.moveTo(136, 62);
    g.lineTo(136, 194);
    g.moveTo(376, 62);
    g.lineTo(376, 194);
    g.moveTo(136, 128);
    g.lineTo(376, 128);
    g.stroke();
  });
const texCohete = () =>
  textura("ariane", 64, 256, (g) => {
    g.fillStyle = "#f4f3ef";
    g.fillRect(0, 0, 64, 256);
    g.fillStyle = "#d9d6cf";
    for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 64, 2);
  });

// campo profundo: miles de galaxias, estrellas con las 6 puntas del Webb y arcos de lente gravitatoria
export const campoProfundo = () =>
  imagen("campo", 1080, 1920, (g) => {
    g.fillStyle = "#020309";
    g.fillRect(0, 0, 1080, 1920);
    const cols = ["#fff2d6", "#ffd39a", "#ffb070", "#ff8a5a", "#cfe0ff", "#e8eaff", "#ff6b4a"];
    for (let i = 0; i < 2600; i++) {
      const x = azar(i) * 1080;
      const y = azar(i + 0.5) * 1920;
      const big = azar(i + 0.7) > 0.97;
      const r = big ? 6 + azar(i + 0.2) * 22 : 0.8 + azar(i + 0.2) ** 3 * 6;
      const c = cols[Math.floor(azar(i + 0.9) * cols.length)];
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "#ffffff");
      gr.addColorStop(0.25, c);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.save();
      g.translate(x, y);
      g.rotate(azar(i + 0.3) * Math.PI);
      g.scale(1, 0.35 + azar(i + 0.4) * 0.65);
      g.translate(-x, -y);
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    // cúmulo central y arcos
    for (let i = 0; i < 18; i++) {
      const x = 540 + (azar(i + 40) - 0.5) * 260;
      const y = 960 + (azar(i + 41) - 0.5) * 260;
      const r = 14 + azar(i + 42) * 26;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(255,250,230,1)");
      gr.addColorStop(0.3, "rgba(255,220,150,0.7)");
      gr.addColorStop(1, "rgba(255,200,120,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    g.lineCap = "round";
    for (let i = 0; i < 14; i++) {
      const R = 220 + azar(i + 60) * 260;
      const a = azar(i + 61) * Math.PI * 2;
      g.strokeStyle = `rgba(255,${140 + Math.floor(azar(i + 62) * 80)},90,0.75)`;
      g.lineWidth = 2 + azar(i + 63) * 4;
      g.beginPath();
      g.arc(540, 960, R, a, a + 0.12 + azar(i + 64) * 0.2);
      g.stroke();
    }
    // estrellas con las 6 puntas
    for (let i = 0; i < 22; i++) {
      const x = azar(i + 80) * 1080;
      const y = azar(i + 81) * 1920;
      const L = 30 + azar(i + 82) * 120;
      const c = azar(i + 83) > 0.5 ? "200,220,255" : "255,235,200";
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 + Math.PI / 2;
        const gr = g.createLinearGradient(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L);
        gr.addColorStop(0, `rgba(${c},0.95)`);
        gr.addColorStop(1, `rgba(${c},0)`);
        g.strokeStyle = gr;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
        g.stroke();
      }
      g.strokeStyle = `rgba(${c},0.5)`;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x - L * 0.45, y);
      g.lineTo(x + L * 0.45, y);
      g.stroke();
      const gr = g.createRadialGradient(x, y, 0, x, y, 10);
      gr.addColorStop(0, "#fff");
      gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, 10, 0, Math.PI * 2);
      g.fill();
    }
  });
// nebulosa: misma escena en luz visible (polvo opaco) e infrarrojo (polvo que brilla y deja ver las estrellas)
export const nebulosa = (ir: boolean) =>
  imagen(ir ? "neb_ir" : "neb_vis", 1080, 1920, (g) => {
    const fondo = g.createLinearGradient(0, 0, 0, 1920);
    fondo.addColorStop(0, ir ? "#0b1030" : "#0a0d1c");
    fondo.addColorStop(1, ir ? "#2a1408" : "#0d0b0a");
    g.fillStyle = fondo;
    g.fillRect(0, 0, 1080, 1920);
    const nEst = ir ? 1500 : 220;
    for (let i = 0; i < nEst; i++) {
      const x = azar(i + 300) * 1080;
      const y = azar(i + 301) * 1920;
      const r = 0.6 + azar(i + 302) ** 4 * (ir ? 5 : 2.5);
      g.fillStyle = ir ? (azar(i + 303) > 0.6 ? "#ffd7a8" : "#ffffff") : "#cfd8ff";
      g.globalAlpha = 0.5 + azar(i + 304) * 0.5;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    // la cresta de polvo
    for (let i = 0; i < 520; i++) {
      const x = azar(i + 500) * 1180 - 50;
      const cresta = 1000 + Math.sin(x * 0.006) * 140 + Math.sin(x * 0.019 + 1) * 70;
      const y = cresta + azar(i + 501) ** 0.7 * 900;
      const r = 40 + azar(i + 502) * 120;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      if (ir) {
        gr.addColorStop(0, "rgba(255,170,90,0.20)");
        gr.addColorStop(0.6, "rgba(200,90,40,0.12)");
        gr.addColorStop(1, "rgba(120,40,20,0)");
      } else {
        gr.addColorStop(0, "rgba(52,36,28,0.85)");
        gr.addColorStop(1, "rgba(40,28,22,0)");
      }
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    // borde de la cresta iluminado y gas azul encima
    for (let i = 0; i < 200; i++) {
      const x = azar(i + 900) * 1080;
      const y = 1000 + Math.sin(x * 0.006) * 140 + Math.sin(x * 0.019 + 1) * 70 - 20;
      const r = 30 + azar(i + 901) * 90;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, ir ? "rgba(255,220,170,0.25)" : "rgba(110,120,150,0.18)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 90; i++) {
      const x = azar(i + 950) * 1080;
      const y = 300 + azar(i + 951) * 600;
      const r = 80 + azar(i + 952) * 200;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, ir ? "rgba(90,140,255,0.10)" : "rgba(60,80,140,0.08)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    if (ir) {
      // estrellas recién nacidas dentro del polvo
      for (let i = 0; i < 40; i++) {
        const x = azar(i + 990) * 1080;
        const y = 1080 + azar(i + 991) * 700;
        const gr = g.createRadialGradient(x, y, 0, x, y, 26);
        gr.addColorStop(0, "rgba(255,255,255,1)");
        gr.addColorStop(0.3, "rgba(255,210,150,0.6)");
        gr.addColorStop(1, "rgba(255,160,80,0)");
        g.fillStyle = gr;
        g.beginPath();
        g.arc(x, y, 26, 0, Math.PI * 2);
        g.fill();
      }
    }
  });

// ---------- el telescopio ----------
const S = 0.78; // separación de la rejilla de hexágonos
const SEGMENTOS = (() => {
  const v: { q: number; r: number; x: number; y: number }[] = [];
  for (let q = -2; q <= 2; q++)
    for (let r = -2; r <= 2; r++) {
      const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      if (d < 1 || d > 2) continue;
      v.push({ q, r, x: 1.5 * S * q, y: Math.sqrt(3) * S * (r + q / 2) });
    }
  // orden para encenderlos: de arriba abajo y de izquierda a derecha
  return v.sort((a, b) => b.y - a.y || a.x - b.x);
})();
const geoHex = (() => {
  let g: THREE.ExtrudeGeometry | null = null;
  return () => {
    if (g) return g;
    const s = new THREE.Shape();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const p = [Math.cos(a) * 0.75, Math.sin(a) * 0.75] as const;
      if (k === 0) s.moveTo(p[0], p[1]);
      else s.lineTo(p[0], p[1]);
    }
    s.closePath();
    g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
    return g;
  };
})();
const formaParasol = (() => {
  let g: THREE.ShapeGeometry | null = null;
  return () => {
    if (g) return g;
    const s = new THREE.Shape();
    const p = [[10.6, 0], [5.2, 7.1], [-5.2, 7.1], [-10.6, 0], [-5.2, -7.1], [5.2, -7.1]];
    s.moveTo(p[0][0], p[0][1]);
    p.slice(1).forEach(([x, y]) => s.lineTo(x, y));
    s.closePath();
    g = new THREE.ShapeGeometry(s);
    return g;
  };
})();

const Segmento: React.FC<{ x: number; y: number; brillo: number }> = ({ x, y, brillo }) => (
  <mesh geometry={geoHex()} position={[x, y, 0]} rotation={[-y * 0.03, x * 0.03, 0]} castShadow>
    <meshStandardMaterial color="#f0c44c" metalness={0.75} roughness={0.22} emissive="#ffcf5a" emissiveIntensity={0.08 + brillo * 0.9} />
  </mesh>
);

type PropsWebb = {
  pos?: V3;
  rot?: V3;
  escala?: number;
  escudo?: number; // 0 plegado → 1 abierto
  alas?: number; // alas del espejo: 0 plegadas → 1 abiertas
  brazos?: number; // brazos del espejo secundario: 0 plegados → 1 abiertos
  capas?: number; // separación de las 5 capas del parasol (1 = normal)
  encendidos?: number; // cuántos segmentos se han encendido (para contarlos)
  f?: number;
};
const Webb: React.FC<PropsWebb> = ({ pos = [0, 0, 0], rot = [0, 0, 0], escala = 1, escudo = 1, alas = 1, brazos = 1, capas = 1, encendidos = -1, f = 0 }) => {
  const ex = lerp(0.1, 1, escudo);
  const ez = lerp(0.14, 1, escudo);
  const ala = (1 - alas) * Math.PI * 0.62;
  const brillo = (i: number) => (encendidos < 0 ? 0 : Math.max(0, 1 - Math.abs(encendidos - 1 - i) * 0.35) + (i < encendidos - 1 ? 0.15 : 0));
  return (
    <group position={pos} rotation={rot} scale={escala}>
      {/* parasol: 5 capas de kapton */}
      {[0, 1, 2, 3, 4].map((k) => (
        <mesh key={k} geometry={formaParasol()} position={[0, k * 0.22 * capas * lerp(0.3, 1, escudo), 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[ex * (1 - k * 0.035), ez * (1 - k * 0.035), 1]} receiveShadow castShadow>
          <meshStandardMaterial color={k === 4 ? "#cdb9ec" : "#b8a3d9"} metalness={0.65} roughness={0.32} side={THREE.DoubleSide} emissive="#2a1d40" emissiveIntensity={0.25} />
        </mesh>
      ))}
      {/* brazos que tensan el parasol */}
      <Palo de={[-10.6 * ex, 0.5, 0]} a={[10.6 * ex, 0.5, 0]} r={0.07} color="#9a9a9a" />
      <Palo de={[0, 0.3, -7.1 * ez]} a={[0, 0.3, 7.1 * ez]} r={0.09} color="#7a7a7a" />
      {/* bus, panel solar y antena (lado del Sol) */}
      <mesh position={[0, -1.1, -0.6]} castShadow>
        <boxGeometry args={[2.4, 1.3, 2.4]} />
        <meshStandardMaterial color="#3b3a3e" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, -1.1, -0.6]}>
        <boxGeometry args={[2.45, 0.35, 2.45]} />
        <meshStandardMaterial color="#c8923a" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, -1.85, -3.9]} rotation={[-Math.PI / 2 + 0.15, 0, 0]}>
        <planeGeometry args={[2.3, 5.4]} />
        <meshStandardMaterial color="#1a2a5a" metalness={0.6} roughness={0.25} side={THREE.DoubleSide} emissive="#0a1640" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0.8, -2.2, 0.3]} rotation={[Math.PI, 0, 0]}>
        <cylinderGeometry args={[0.55, 0.1, 0.25, 20, 1, true]} />
        <meshStandardMaterial color="#dcdcdc" side={THREE.DoubleSide} />
      </mesh>
      {/* torre y caja de instrumentos (ISIM) */}
      <Palo de={[0, -0.4, -0.6]} a={[0, 2.8, -2.3]} r={0.22} color="#2c2c30" />
      <mesh position={[0, 3.5, -2.8]} castShadow>
        <boxGeometry args={[2.2, 2.4, 1.2]} />
        <meshStandardMaterial color="#141416" metalness={0.4} roughness={0.6} />
      </mesh>
      {/* espejo primario (18 hexágonos) */}
      <group position={[0, 4.3, -2]} rotation={[-0.22, 0, 0]}>
        <mesh position={[0, 0, -0.18]}>
          <boxGeometry args={[3.9, 6.6, 0.25]} />
          <meshStandardMaterial color="#121214" roughness={0.7} />
        </mesh>
        {SEGMENTOS.map((s, i) =>
          Math.abs(s.q) < 2 ? <Segmento key={i} x={s.x} y={s.y} brillo={brillo(i)} /> : null,
        )}
        {[-1, 1].map((l) => (
          <group key={l} position={[l * 2.33, 0, -0.1]} rotation={[0, l * ala, 0]}>
            <mesh position={[l * 0.7, 0, -0.08]}>
              <boxGeometry args={[1.5, 4, 0.2]} />
              <meshStandardMaterial color="#121214" roughness={0.7} />
            </mesh>
            {SEGMENTOS.map((s, i) => (s.q === 2 * l ? <Segmento key={i} x={s.x - l * 2.33} y={s.y} brillo={brillo(i)} /> : null))}
          </group>
        ))}
        {/* brazos del espejo secundario */}
        <group position={[0, -3.1, 0.1]} scale={[1, 1, lerp(0.06, 1, brazos)]}>
          {[
            [0, 6.4, 0],
            [-2.7, 1.3, 0],
            [2.7, 1.3, 0],
          ].map((p, k) => (
            <Palo key={k} de={p as V3} a={[0, 3.1, 7.2]} r={0.06} color="#2a2a2c" />
          ))}
          <mesh position={[0, 3.1, 7.25]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.12, 6]} />
            <meshStandardMaterial color="#f0c44c" metalness={0.75} roughness={0.22} emissive="#ffcf5a" emissiveIntensity={0.1} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.12]}>
          <cylinderGeometry args={[0.3, 0.3, 0.3, 6]} />
          <meshStandardMaterial color="#1a1a1c" />
        </mesh>
      </group>
      {f > 0 && null}
    </group>
  );
};

// ---------- cohete Ariane 5 ----------
const Ariane: React.FC<{ f: number; y: number; webbDentro?: boolean }> = ({ f, y }) => (
  <group position={[0, y, 0]}>
    <mesh position={[0, 17, 0]} castShadow>
      <cylinderGeometry args={[2.7, 2.7, 30, 32]} />
      <meshStandardMaterial map={texCohete()} roughness={0.5} />
    </mesh>
    <mesh position={[0, 33.5, 0]} castShadow>
      <cylinderGeometry args={[2.7, 2.7, 3, 32]} />
      <meshStandardMaterial color="#2b2b2e" roughness={0.6} />
    </mesh>
    <mesh position={[0, 41, 0]} castShadow>
      <cylinderGeometry args={[2.7, 2.7, 12, 32]} />
      <meshStandardMaterial color="#f7f6f2" roughness={0.45} />
    </mesh>
    <mesh position={[0, 50, 0]} castShadow>
      <cylinderGeometry args={[0.3, 2.7, 6, 32]} />
      <meshStandardMaterial color="#f7f6f2" roughness={0.45} />
    </mesh>
    <mesh position={[0, 1.2, 0]}>
      <cylinderGeometry args={[1.0, 1.4, 2, 20, 1, true]} />
      <meshStandardMaterial color="#3a3836" side={THREE.DoubleSide} />
    </mesh>
    <Llama f={f} fuerza={0.7} y={0.2} r={1.2} largo={12} />
    {[-1, 1].map((l) => (
      <group key={l} position={[l * 4.3, 0, 0]}>
        <mesh position={[0, 14.5, 0]} castShadow>
          <cylinderGeometry args={[1.5, 1.5, 27, 24]} />
          <meshStandardMaterial color="#f2f1ec" roughness={0.55} />
        </mesh>
        <mesh position={[0, 30.5, 0]} castShadow>
          <coneGeometry args={[1.5, 5, 24]} />
          <meshStandardMaterial color="#f2f1ec" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[1.1, 1.5, 1.6, 20, 1, true]} />
          <meshStandardMaterial color="#3a3836" side={THREE.DoubleSide} />
        </mesh>
        <Llama f={f + l * 7} fuerza={1} y={-0.3} r={1.5} largo={20} />
      </group>
    ))}
  </group>
);
const Humareda: React.FC<{ f: number }> = ({ f }) => {
  const tex = humo();
  return (
    <group>
      {Array.from({ length: 90 }, (_, i) => {
        const t = (f * (0.012 + azar(i) * 0.01) + azar(i + 3)) % 1;
        const a = azar(i + 1) * Math.PI * 2;
        const r = 4 + t * 42;
        return (
          <sprite key={i} position={[Math.cos(a) * r, 2 + t * 10 + azar(i + 2) * 4, Math.sin(a) * r * 0.6]} scale={[8 + t * 22, 8 + t * 22, 1]}>
            <spriteMaterial map={tex} color={new THREE.Color("#f4efe6").multiplyScalar(0.8 + azar(i + 5) * 0.2)} transparent opacity={(1 - t) * 0.85} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};
const Selva: React.FC = () => (
  <group>
    {Array.from({ length: 140 }, (_, i) => {
      const a = azar(i) * Math.PI * 2;
      const r = 70 + azar(i + 1) * 260;
      const h = 6 + azar(i + 2) * 8;
      return (
        <mesh key={i} position={[Math.cos(a) * r, h / 2, Math.sin(a) * r]}>
          <sphereGeometry args={[h * 0.7, 8, 6]} />
          <meshStandardMaterial color={new THREE.Color("#2d5a2a").multiplyScalar(0.7 + azar(i + 3) * 0.5)} roughness={1} />
        </mesh>
      );
    })}
  </group>
);

const Halo: React.FC<{ pos: V3; tam: number; color?: string; opacidad?: number }> = ({ pos, tam, color = "#ffffff", opacidad = 1 }) => (
  <sprite position={pos} scale={[tam, tam, 1]}>
    <spriteMaterial map={texHalo()} color={color} transparent opacity={opacidad} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} fog={false} />
  </sprite>
);

// contador de pasos del despliegue
const Pasos: React.FC<{ f: number; inicio: number; fin: number; y: number }> = ({ f, inicio, fin, y }) => {
  if (f < inicio - 6) return null;
  const n = Math.max(1, Math.round(interpolate(f, [inicio, fin], [1, 344], clamp)));
  const o = interpolate(f, [inicio - 6, inicio], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: o, fontFamily: "Georgia, serif", fontWeight: 900, color: "#fff", textShadow: "0 8px 24px rgba(0,0,0,0.9)" }}>
      <div style={{ fontFamily: SANS, fontSize: 36, letterSpacing: 4, color: "#f2c230" }}>PASO</div>
      <div style={{ fontSize: 150, lineHeight: 1 }}>
        {n}
        <span style={{ fontSize: 70, color: "rgba(255,255,255,0.6)" }}> / 344</span>
      </div>
    </div>
  );
};
// línea del tiempo del universo
const LineaTiempo: React.FC<{ f: number; inicio: number; y: number }> = ({ f, inicio, y }) => {
  if (f < inicio) return null;
  const t = interpolate(f, [inicio, inicio + 24], [0, 1], clamp);
  const x0 = 90;
  const x1 = 990;
  const marca = x0 + (x1 - x0) * 0.021;
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 200, fontFamily: SANS, color: "#fff", opacity: Math.min(1, t * 3) }}>
      <div style={{ position: "absolute", left: x0, top: 60, width: (x1 - x0) * t, height: 10, borderRadius: 5, background: "linear-gradient(90deg,#ff7a3a,#f2c230,#7fb6ff)" }} />
      <div style={{ position: "absolute", left: x0 - 40, top: 90, fontWeight: 900, fontSize: 30 }}>💥 Big Bang</div>
      <div style={{ position: "absolute", left: x1 - 60, top: 90, fontWeight: 900, fontSize: 30, opacity: t }}>Hoy</div>
      <div style={{ position: "absolute", left: marca - 12, top: 50, width: 30, height: 30, borderRadius: 15, background: "#ff5a4a", boxShadow: "0 0 24px #ff5a4a" }} />
      <div style={{ position: "absolute", left: marca + 30, top: 0, fontWeight: 800, fontSize: 28, color: "#ffb3a8" }}>← la luz de esa galaxia salió aquí</div>
    </div>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  // 1. Gancho: el Webb desplegado, girando despacio
  gancho: ({ f }) => {
    const e = esc.gancho;
    const t = tramo(f, 0, e.dur);
    const a = 0.5 + t * 0.5;
    const cam: V3 = [Math.sin(a) * 34, lerp(14, 9, t), Math.cos(a) * 34];
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, 1, 0]} fov={44} sol={{ elevacion: 35, azimut: 30 }}>
          <Webb />
        </Espacio>
        <Linea f={f} inicio={0} texto="Telescopio James Webb" y={290} tam={52} color="#f2c230" />
        <Titular f={f} inicio={e.en("10000") - 4} texto={"10.000 MILLONES\nDE DÓLARES"} y={370} tam={96} />
        <Caja f={f} inicio={e.en("pieza") - 4} texto="Si fallaba una sola pieza…" y={1180} tam={46} fondo="#5a1414" />
        <Linea f={f} inicio={e.en("todo") - 4} texto="se perdía todo" y={1270} tam={56} color="#ffb3a8" />
      </AbsoluteFill>
    );
  },

  // 2. Despegue: Ariane 5 desde Kurú (Guayana Francesa)
  despegue: ({ f }) => {
    const e = esc.despegue;
    const sube = (Math.max(0, f - 25) / 45) ** 2 * 8;
    return (
      <AbsoluteFill>
        <Escenario3D camara={[55, 12 + sube * 0.5, 105]} mira={[0, 26 + sube * 0.9, 0]} fov={46} cielo={["#6fa8dc", "#dbe9f5"]} niebla="#d6e4ee" nieblaRango={[150, 900]} sol={{ elevacion: 40, azimut: 120 }}>
          <Suelo tipo="cesped" tam={700} />
          <Selva />
          <mesh position={[0, 0.5, 0]} receiveShadow>
            <boxGeometry args={[40, 1, 40]} />
            <meshStandardMaterial color="#8f8d86" roughness={1} />
          </mesh>
          <Ariane f={f} y={1 + sube} />
          <Humareda f={f} />
        </Escenario3D>
        <Titular f={f} inicio={e.en("webb") - 4} texto="JAMES WEBB" y={480} tam={110} />
        <Caja f={f} inicio={e.en("2021") - 6} texto="25 de diciembre de 2021" y={640} tam={46} fondo="#1b2a44" />
        <Linea f={f} inicio={e.en("guayana") - 4} texto="Kurú · Guayana Francesa · cohete Ariane 5" y={730} tam={38} />
      </AbsoluteFill>
    );
  },

  // 3. Origami: dentro de la cofia del cohete, plegado
  origami: ({ f }) => {
    const e = esc.origami;
    const t = tramo(f, 0, e.dur);
    const a = 0.7 + t * 0.8;
    const cam: V3 = [Math.sin(a) * 17, 6, Math.cos(a) * 17];
    const cofia = interpolate(f, [0, 12], [0.7, 0.16], clamp);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, 4, 0]} fov={46} sol={{ elevacion: 30, azimut: 60 }}>
          <Webb pos={[0, 0, 1]} escudo={0} alas={0} brazos={0} />
          <mesh position={[0, 6, 0]}>
            <cylinderGeometry args={[2.7, 2.7, 16, 40, 1, true]} />
            <meshStandardMaterial color="#f7f6f2" transparent opacity={cofia} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh position={[0, 17, 0]}>
            <cylinderGeometry args={[0.3, 2.7, 6, 40, 1, true]} />
            <meshStandardMaterial color="#f7f6f2" transparent opacity={cofia} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </Espacio>
        <Titular f={f} inicio={e.en("grande") - 4} texto="PLEGADO" y={500} tam={120} />
        <Caja f={f} inicio={e.en("origami") - 4} texto="como un origami 🦢" y={680} tam={50} fondo="#7a4a22" />
        <Linea f={f} inicio={e.en("cohete") - 6} texto="dentro de la punta del cohete" y={1330} tam={42} />
      </AbsoluteFill>
    );
  },

  // 4. Despliegue: se abre solo, paso a paso
  despliegue: ({ f }) => {
    const e = esc.despliegue;
    const t = tramo(f, 0, e.dur);
    const a = 0.3 + t * 0.6;
    const cam: V3 = [Math.sin(a) * 36, 12, Math.cos(a) * 36];
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, 1.5, 0]} fov={46} sol={{ elevacion: 35, azimut: 40 }}>
          <Webb escudo={tramo(f, 4, e.dur * 0.45)} brazos={tramo(f, e.dur * 0.4, e.dur * 0.65)} alas={tramo(f, e.dur * 0.6, e.dur - 10)} />
        </Espacio>
        <Pasos f={f} inicio={e.en("desplego") - 4} fin={e.en("344") + 4} y={480} />
        <Sello f={f} inicio={e.en("fallar") - 4} texto="SIN MARGEN DE ERROR" x={540} y={1240} tam={58} giro={-4} color="#c0392b" />
      </AbsoluteFill>
    );
  },

  // 5. Espejo: 6,5 m y 18 hexágonos de oro que se encienden uno a uno
  espejo: ({ f }) => {
    const e = esc.espejo;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([5, 7, 14], [2.5, 5.2, 11], t);
    const n = interpolate(f, [e.en("18") - 12, e.en("oro") + 4], [0, 19], clamp);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, 4.5, -2]} fov={44} sol={{ elevacion: 35, azimut: 20 }} luz={1.3}>
          <Webb encendidos={f > e.en("18") - 12 ? n : -1} />
        </Espacio>
        <Titular f={f} inicio={e.en("seis") - 4} texto="6,5 METROS" y={490} tam={110} />
        <Caja f={f} inicio={e.en("18") - 4} texto={`${Math.max(1, Math.min(18, Math.floor(n)))} / 18 hexágonos`} y={1180} x={360} tam={46} fondo="#1b2a44" />
        <Caja f={f} inicio={e.en("oro") - 4} texto="cubiertos de oro (unos 48 g)" y={1270} x={400} tam={42} fondo="#7a4a22" />
      </AbsoluteFill>
    );
  },

  // 6. Parasol: 5 capas que se separan y una pista de tenis encima para comparar
  parasol: ({ f }) => {
    const e = esc.parasol;
    const t = tramo(f, 0, e.dur);
    const capas = lerp(1, 5, tramo(f, e.en("cinco") - 8, e.en("cinco") + 12));
    const pista = interpolate(f, [e.en("tenis") - 10, e.en("tenis")], [0, 0.75], clamp);
    const cam = lerp3([16, 22, 22], [20, 26, 16], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, 0, 0]} fov={46} sol={{ elevacion: 50, azimut: 60 }}>
          <Webb capas={capas} />
          {pista > 0 && (
            <mesh position={[0, 9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[23.8, 11.9]} />
              <meshBasicMaterial map={texPista()} transparent opacity={pista} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          )}
        </Espacio>
        <Titular f={f} inicio={e.en("cinco") - 4} texto="5 CAPAS" y={490} tam={120} />
        <Caja f={f} inicio={e.en("tenis") - 6} texto="🎾 como una pista de tenis · 21 × 14 m" y={1250} tam={40} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 7. Temperatura: el lado del Sol quema y el lado oscuro está a −233 °C
  temperatura: ({ f }) => {
    const e = esc.temperatura;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([28, 3, 8], [26, 2, 12], t);
    const frio = interpolate(f, [e.en("233") - 10, e.en("233") + 5], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, 1, 0]} fov={46} sol={{ elevacion: 40, azimut: 50 }} luz={0.7}>
          <Webb />
          <Halo pos={[0, -14, 0]} tam={70} color="#ff8a3a" opacidad={0.75} />
          <Halo pos={[0, -40, -10]} tam={30} color="#ffffff" />
          <pointLight position={[0, -8, 0]} color="#ff9a4a" intensity={60} distance={40} />
          {frio > 0 && <Halo pos={[0, 6, 0]} tam={36} color="#5fb0ff" opacidad={0.45 * frio} />}
        </Espacio>
        <Caja f={f} inicio={e.en("80") - 4} texto="☀️ Lado del Sol: +85 °C" y={1240} tam={48} fondo="#8a2a10" />
        <Caja f={f} inicio={e.en("233") - 4} texto="❄️ Lado frío: −233 °C" y={500} tam={48} fondo="#123a6a" />
      </AbsoluteFill>
    );
  },

  // 8. L2: a 1,5 millones de km, casi 4 veces la distancia a la Luna
  l2: ({ f }) => {
    const e = esc.l2;
    const viaje = tramo(f, 4, e.en("tierra") + 20);
    const pos = lerp3([0, 0, 10], [0, 0, -13.4], viaje);
    const ang = f * 0.01 + 0.6;
    const luna: V3 = [Math.sin(ang) * 6, 0, 10 + Math.cos(ang) * 6];
    return (
      <AbsoluteFill>
        <Espacio cam={[0, 52, 20]} mira={[0, 0, 6.3]} fov={46} sol={{ elevacion: 20, azimut: 0 }} luz={1.3}>
          <TierraCielo pos={[0, 0, 10]} r={1.7} />
          <Luna3D pos={luna} r={0.55} giro={0} />
          <mesh position={[0, 0, 10]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[5.95, 6.05, 128]} />
            <meshBasicMaterial color="#9fb4d8" transparent opacity={0.5} />
          </mesh>
          {viaje > 0.01 && <Palo de={[0, 0, 8.3]} a={pos} r={0.12} color="#f2c230" />}
          <Halo pos={pos} tam={4} color="#ffd54a" />
          <mesh position={pos}>
            <sphereGeometry args={[0.35, 12, 8]} />
            <meshBasicMaterial color="#ffe07a" toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, -13.4]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.9, 1.05, 48]} />
            <meshBasicMaterial color="#f2c230" transparent opacity={0.8} />
          </mesh>
        </Espacio>
        <Caja f={f} inicio={e.en("millon") - 4} texto="L2 · 1,5 millones de km" y={560} tam={42} fondo="#7a4a22" />
        <Linea f={f} inicio={e.en("tierra") - 4} texto="Tierra" y={1430} tam={40} />
        <Titular f={f} inicio={e.en("cuatro") - 4} texto={"CASI 4 VECES\nLA DISTANCIA\nA LA LUNA"} y={760} tam={66} />
      </AbsoluteFill>
    );
  },

  // 9. Infrarrojo: la misma nube en luz visible y en infrarrojo
  infrarrojo: ({ f }) => {
    const e = esc.infrarrojo;
    const corte = interpolate(f, [e.en("infrarroja") - 6, e.en("calor") + 10], [0, 100], clamp);
    const z = interpolate(f, [0, e.dur], [1, 1.12], clamp);
    return (
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${z})` }}>
          <Img src={nebulosa(false)} style={{ position: "absolute", width: 1080, height: 1920 }} />
          <Img src={nebulosa(true)} style={{ position: "absolute", width: 1080, height: 1920, clipPath: `inset(0 ${100 - corte}% 0 0)` }} />
        </AbsoluteFill>
        {corte > 0 && corte < 100 && <div style={{ position: "absolute", left: `${corte}%`, top: 0, width: 6, height: 1920, background: "#fff", boxShadow: "0 0 30px #ffb070" }} />}
        <Caja f={f} inicio={0} texto={corte < 50 ? "👁️ Lo que ven nuestros ojos" : "🔥 Lo que ve el Webb (infrarrojo)"} y={500} tam={44} fondo={corte < 50 ? "#1b2a44" : "#8a3a10"} />
        <Linea f={f} inicio={e.en("galaxias") - 4} texto="el calor que atraviesa el polvo" y={600} tam={42} />
        <div style={{ position: "absolute", left: 40, top: 1380, fontFamily: SANS, color: "rgba(255,255,255,0.5)", fontSize: 24 }}>Recreación</div>
      </AbsoluteFill>
    );
  },

  // 10. Primera foto: un grano de arena con el brazo estirado… lleno de galaxias
  primera: ({ f }) => {
    const e = esc.primera;
    const a = e.en("arena");
    const m = e.en("miles");
    const zoom = interpolate(f, [a + 8, m + 6], [0, 1], clamp);
    const escala = interpolate(zoom, [0, 1], [0.012, 1]);
    const grano = interpolate(f, [a - 6, a], [0, 1], clamp);
    return (
      <AbsoluteFill style={{ background: "#020309", overflow: "hidden" }}>
        <Img src={campoProfundo()} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${Math.max(escala, 0.012)})`, transformOrigin: "540px 1000px", opacity: Math.min(1, grano + zoom), borderRadius: zoom < 0.5 ? 400 : 0 }} />
        {zoom < 0.4 && grano > 0 && <div style={{ position: "absolute", left: 540 - 40, top: 1000 - 40, width: 80, height: 80, borderRadius: 40, border: `4px solid rgba(255,220,90,${grano})` }} />}
        <Caja f={f} inicio={e.en("foto") - 4} texto="11 de julio de 2022" y={500} tam={44} fondo="#1b2a44" />
        <Linea f={f} inicio={a - 4} texto="un grano de arena con el brazo estirado" y={600} tam={40} />
        <Titular f={f} inicio={m - 2} texto="MILES DE GALAXIAS" y={1200} tam={86} />
      </AbsoluteFill>
    );
  },

  // 11. Antiguas: galaxias cuya luz salió hace más de 13.000 millones de años
  antiguas: ({ f }) => {
    const e = esc.antiguas;
    const z = interpolate(f, [0, e.dur], [1, 2.4], clamp);
    return (
      <AbsoluteFill style={{ background: "#020309", overflow: "hidden" }}>
        <Img src={campoProfundo()} style={{ position: "absolute", width: 1080, height: 1920, transform: `scale(${z})`, transformOrigin: "300px 760px" }} />
        <div style={{ position: "absolute", left: 300 - 40, top: 760 - 40, width: 80, height: 80, borderRadius: 40, background: "radial-gradient(circle, #ffd0c0 0%, #ff5a3a 35%, rgba(255,60,30,0) 70%)", transform: `scale(${z * 0.6})`, boxShadow: "0 0 40px rgba(255,90,60,0.6)" }} />
        <Titular f={f} inicio={e.en("13000") - 4} texto={"+13.000 MILLONES\nDE AÑOS"} y={480} tam={86} />
        <LineaTiempo f={f} inicio={e.en("despues") - 6} y={1150} />
      </AbsoluteFill>
    );
  },

  // 12. Final: el Webb y la pregunta A / B
  final: ({ f }) => {
    const e = esc.final;
    const t = tramo(f, 0, e.dur);
    const a = -0.5 + t * 0.6;
    const cam: V3 = [Math.sin(a) * 45, 4, Math.cos(a) * 45];
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, 6, 0]} fov={46} sol={{ elevacion: 35, azimut: 40 }}>
          <Webb pos={[0, -3, 0]} escala={0.55} />
        </Espacio>
        <Titular f={f} inicio={0} texto={"¿TE GUSTARÍA VER EL\nUNIVERSO CON SUS OJOS?"} y={500} tam={62} />
        <Opcion f={f} inicio={e.en("a")} letra="A" texto="Sí" color="#2563eb" y={720} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 0} />
        <Opcion f={f} inicio={e.en("b")} letra="B" texto="Me da vértigo" color="#d62828" y={880} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 1} />
        <Titular f={f} inicio={e.en("comenta")} texto="COMENTA A O B" y={1060} tam={84} color="#ffffff" />
      </AbsoluteFill>
    );
  },
});
