// «Los 7 minutos de terror: el aterrizaje del Perseverance en Marte» en 3D (motor src/comun/Mundo3D.tsx).
// El avatar va abajo a la derecha (ReelBase): aquí no se dibuja; los rótulos van de y 480 hacia abajo y dejan libre
// la esquina x > 720, y > 1420.
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate } from "remotion";
import * as THREE from "three";
import { Dibujo } from "../comun/tipos";
import { azar, Escenario3D, lerp, lerp3, Suelo, tramo, V3 } from "../comun/Mundo3D";
import { Caja, Linea, SANS, Sello, Titular } from "../comun/PiezasNapoleon";
import { Opcion } from "../Desierto/Ilustraciones";
import { humo } from "../Tambora/Ilustraciones";
import { Llama, Palo, TierraCielo } from "../Apolo/Ilustraciones";
import { Espacio } from "../Apolo13/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CIELO_MARTE: [string, string] = ["#b9805a", "#e6bf96"];
const NIEBLA_MARTE = "#dcb08a";

// ---------- texturas ----------
const cache: Record<string, THREE.CanvasTexture> = {};
const textura = (clave: string, w: number, h: number, dibuja: (g: CanvasRenderingContext2D) => void) => {
  if (!cache[clave]) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    dibuja(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    cache[clave] = t;
  }
  return cache[clave];
};
const texHalo = () =>
  textura("halo", 256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.2, "rgba(255,230,180,0.8)");
    gr.addColorStop(0.5, "rgba(255,170,90,0.2)");
    gr.addColorStop(1, "rgba(255,140,60,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
  });
// Marte: rojo óxido con mesetas oscuras, casquete polar y el gran cañón
const texMarte = () =>
  textura("marte", 1024, 512, (g) => {
    g.fillStyle = "#b5542c";
    g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 900; i++) {
      const x = azar(i) * 1024;
      const y = 60 + azar(i + 0.3) * 392;
      const r = 8 + azar(i + 0.6) * 60;
      const oscuro = azar(i + 0.9) > 0.55;
      g.fillStyle = oscuro ? `rgba(70,30,18,${0.08 + azar(i + 1.1) * 0.12})` : `rgba(230,150,90,${0.06 + azar(i + 1.2) * 0.1})`;
      g.beginPath();
      g.ellipse(x, y, r * 1.6, r, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = "rgba(60,25,15,0.55)";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(300, 270);
    g.bezierCurveTo(380, 262, 450, 280, 560, 272);
    g.stroke();
    for (let i = 0; i < 160; i++) {
      g.strokeStyle = `rgba(60,30,20,${0.15 + azar(i + 50) * 0.2})`;
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(azar(i + 51) * 1024, 80 + azar(i + 52) * 360, 2 + azar(i + 53) * 10, 0, Math.PI * 2);
      g.stroke();
    }
    const casquete = g.createLinearGradient(0, 0, 0, 50);
    casquete.addColorStop(0, "rgba(255,255,255,0.95)");
    casquete.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = casquete;
    g.fillRect(0, 0, 1024, 50);
  });
// paracaídas: gajos naranjas y blancos con el mensaje en binario (recreación) en 3 anillos y un anillo exterior
const MENSAJE = ["DARE", "MIGHTY", "THINGS"];
const texParacaidas = () =>
  textura("paraca", 1024, 256, (g) => {
    g.fillStyle = "#f4f1ea";
    g.fillRect(0, 0, 1024, 256);
    const gajos = 80;
    const w = 1024 / gajos;
    MENSAJE.forEach((pal, anillo) => {
      const bits: number[] = [];
      for (const ch of pal) {
        const v = ch.charCodeAt(0) - 64;
        for (let b = 6; b >= 0; b--) bits.push((v >> b) & 1);
        bits.push(0, 0, 0);
      }
      for (let k = 0; k < gajos; k++) {
        if (bits[k % bits.length]) {
          g.fillStyle = "#d9531e";
          g.fillRect(k * w, 20 + anillo * 46, w - 1, 42);
        }
      }
    });
    for (let k = 0; k < gajos; k++) {
      if (azar(k + 7) > 0.5) {
        g.fillStyle = "#d9531e";
        g.fillRect(k * w, 170, w - 1, 70);
      }
    }
    g.strokeStyle = "rgba(0,0,0,0.12)";
    for (let k = 0; k < gajos; k++) {
      g.beginPath();
      g.moveTo(k * w, 0);
      g.lineTo(k * w, 256);
      g.stroke();
    }
  });

// ---------- piezas ----------
export const Halo: React.FC<{ pos: V3; tam: number; color?: string; opacidad?: number }> = ({ pos, tam, color = "#ffffff", opacidad = 1 }) => (
  <sprite position={pos} scale={[tam, tam, 1]}>
    <spriteMaterial map={texHalo()} color={color} transparent opacity={opacidad} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} fog={false} />
  </sprite>
);
const Marte3D: React.FC<{ pos: V3; r: number; giro?: number }> = ({ pos, r, giro = 0 }) => (
  <group position={pos}>
    <mesh rotation={[0.2, giro, 0]}>
      <sphereGeometry args={[r, 96, 64]} />
      <meshStandardMaterial map={texMarte()} roughness={1} fog={false} />
    </mesh>
    <mesh scale={1.025}>
      <sphereGeometry args={[r, 64, 48]} />
      <meshBasicMaterial color="#f0a070" transparent opacity={0.12} side={THREE.BackSide} fog={false} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  </group>
);
// la cápsula (escudo térmico abajo, cubierta trasera blanca arriba); 4,5 m de diámetro
const Capsula: React.FC<{ pos?: V3; rot?: V3; fuego?: number; f?: number; escudo?: boolean }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], fuego = 0, f = 0, escudo = true }) => (
  <group position={pos} rotation={rot}>
    {escudo && (
      <mesh position={[0, -0.35, 0]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[2.25, 0.7, 48]} />
        <meshStandardMaterial color={fuego > 0 ? "#5a2a14" : "#6b4a33"} roughness={0.9} emissive="#ff6a1a" emissiveIntensity={fuego * 1.6} />
      </mesh>
    )}
    <mesh position={[0, 0.8, 0]} castShadow>
      <cylinderGeometry args={[1.05, 2.2, 1.6, 48]} />
      <meshStandardMaterial color="#cfcbc2" roughness={0.7} metalness={0.2} />
    </mesh>
    <mesh position={[0, 1.75, 0]}>
      <cylinderGeometry args={[0.7, 1.05, 0.35, 32]} />
      <meshStandardMaterial color="#d7d4cc" roughness={0.6} />
    </mesh>
    {fuego > 0 && (
      <group>
        <Halo pos={[0, -0.9, 0]} tam={9 * fuego} color="#ff7a2a" />
        <Halo pos={[0, -0.6, 0]} tam={5 * fuego} color="#ffe0a0" />
        {Array.from({ length: 26 }, (_, i) => {
          const a = azar(i) * Math.PI * 2;
          const t = (f * 0.06 + azar(i + 1)) % 1;
          return <Halo key={i} pos={[Math.cos(a) * (2.2 + t * 0.6), t * 9, Math.sin(a) * (2.2 + t * 0.6)]} tam={(1.6 - t) * 1.6 * fuego} color={i % 2 ? "#ff8a3a" : "#ffb860"} opacidad={(1 - t) * 0.9} />;
        })}
      </group>
    )}
  </group>
);
const Paracaidas: React.FC<{ pos: V3; r: number; abre: number; ancla: V3; f: number }> = ({ pos, r, abre, ancla, f }) => {
  const geo = useMemo(() => new THREE.SphereGeometry(1, 80, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), []);
  if (abre <= 0) return null;
  const s = r * abre;
  const resp = 1 + Math.sin(f * 0.25) * 0.02;
  const borde = s * Math.sin(Math.PI * 0.42);
  const bajo = s * Math.cos(Math.PI * 0.42) * 0.6;
  return (
    <group>
      <mesh geometry={geo} position={pos} scale={[s * resp, s * 0.6, s * resp]}>
        <meshStandardMaterial map={texParacaidas()} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
      {Array.from({ length: 16 }, (_, k) => {
        const a = (k / 16) * Math.PI * 2;
        return <Palo key={k} de={[pos[0] + Math.cos(a) * borde, pos[1] + bajo, pos[2] + Math.sin(a) * borde]} a={ancla} r={0.025} color="#e8e2d6" />;
      })}
    </group>
  );
};
// el rover Perseverance (≈3 m de largo; la cabeza del mástil mira a +z)
const Rover: React.FC<{ pos?: V3; rot?: V3; escala?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], escala = 1 }) => (
  <group position={pos} rotation={rot} scale={escala}>
    <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.9, 0.6, 2.4]} />
      <meshStandardMaterial color="#efeee9" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.37, 0]}>
      <boxGeometry args={[1.95, 0.05, 2.45]} />
      <meshStandardMaterial color="#c8923a" metalness={0.6} roughness={0.4} />
    </mesh>
    {/* generador de plutonio (RTG) atrás */}
    <mesh position={[0, 1.2, -1.45]} rotation={[0.6, 0, 0]} castShadow>
      <cylinderGeometry args={[0.32, 0.32, 0.9, 12]} />
      <meshStandardMaterial color="#2c2c2e" metalness={0.4} roughness={0.6} />
    </mesh>
    {/* mástil con la cabeza de cámaras */}
    <Palo de={[0.6, 1.35, 0.9]} a={[0.6, 2.2, 0.9]} r={0.07} color="#dcdcdc" />
    <mesh position={[0.6, 2.3, 0.95]} castShadow>
      <boxGeometry args={[0.55, 0.28, 0.3]} />
      <meshStandardMaterial color="#e6e4de" roughness={0.5} />
    </mesh>
    {[-0.14, 0.14].map((x) => (
      <mesh key={x} position={[0.6 + x, 2.3, 1.11]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.05, 16]} />
        <meshStandardMaterial color="#111" roughness={0.2} />
      </mesh>
    ))}
    {/* brazo plegado delante */}
    <Palo de={[-0.6, 1.0, 1.2]} a={[-0.2, 0.75, 1.65]} r={0.06} color="#cfcfcf" />
    <Palo de={[-0.2, 0.75, 1.65]} a={[0.5, 0.75, 1.6]} r={0.05} color="#cfcfcf" />
    <mesh position={[0.6, 0.75, 1.6]}>
      <boxGeometry args={[0.3, 0.3, 0.25]} />
      <meshStandardMaterial color="#8a8a8a" metalness={0.5} />
    </mesh>
    {/* ruedas y balancines */}
    {[-1, 1].map((l) =>
      [-1, 0, 1].map((k) => (
        <group key={`${l}${k}`}>
          <mesh position={[l * 1.15, 0.27, k * 1.05]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.27, 0.27, 0.26, 24]} />
            <meshStandardMaterial color="#6d6d70" metalness={0.6} roughness={0.45} />
          </mesh>
          <Palo de={[l * 1.0, 0.85, k * 0.5]} a={[l * 1.15, 0.3, k * 1.05]} r={0.045} color="#bdbdbd" />
        </group>
      )),
    )}
  </group>
);
// la grúa voladora (etapa de descenso) con 8 motores
const Grua: React.FC<{ pos: V3; f: number; motores?: number; rot?: V3 }> = ({ pos, f, motores = 1, rot = [0, 0, 0] }) => (
  <group position={pos} rotation={rot}>
    <mesh castShadow>
      <cylinderGeometry args={[1.6, 1.8, 0.7, 8]} />
      <meshStandardMaterial color="#a8a39a" metalness={0.5} roughness={0.5} />
    </mesh>
    {[0, 1, 2, 3].map((k) => {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      return (
        <mesh key={k} position={[Math.cos(a) * 1.0, 0.35, Math.sin(a) * 1.0]}>
          <sphereGeometry args={[0.42, 16, 12]} />
          <meshStandardMaterial color="#d8d4ca" metalness={0.6} roughness={0.35} />
        </mesh>
      );
    })}
    {Array.from({ length: 8 }, (_, k) => {
      const a = (k / 8) * Math.PI * 2;
      const p: V3 = [Math.cos(a) * 1.95, -0.2, Math.sin(a) * 1.95];
      return (
        <group key={k} position={p}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.18, 0.4, 12]} />
            <meshStandardMaterial color="#444" metalness={0.6} />
          </mesh>
          {motores > 0 && <Llama f={f + k * 3} fuerza={0.55 * motores} y={-0.2} r={0.16} largo={1.6} />}
        </group>
      );
    })}
  </group>
);
const Polvo: React.FC<{ f: number; fuerza: number; centro?: V3; radio?: number }> = ({ f, fuerza, centro = [0, 0, 0], radio = 5 }) => {
  const tex = humo();
  if (fuerza <= 0) return null;
  return (
    <group position={centro}>
      {Array.from({ length: 60 }, (_, i) => {
        const t = (f * (0.015 + azar(i) * 0.012) + azar(i + 3)) % 1;
        const a = azar(i + 1) * Math.PI * 2;
        const r = 1 + t * radio * 2;
        return (
          <sprite key={i} position={[Math.cos(a) * r, 0.4 + t * 1.5, Math.sin(a) * r]} scale={[2 + t * 5, 1.4 + t * 3, 1]}>
            <spriteMaterial map={tex} color="#c98a5e" transparent opacity={(1 - t) * 0.7 * fuerza} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};
const Rocas: React.FC<{ n?: number; radio?: number; semilla?: number }> = ({ n = 120, radio = 60, semilla = 1 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const a = azar(i * semilla + 1) * Math.PI * 2;
      const r = 3 + azar(i * semilla + 2) ** 0.7 * radio;
      const t = 0.15 + azar(i * semilla + 3) ** 3 * 1.4;
      return (
        <mesh key={i} position={[Math.cos(a) * r, t * 0.3, Math.sin(a) * r]} rotation={[azar(i + 4), azar(i + 5) * 3, azar(i + 6)]} scale={[t, t * 0.6, t * 0.9]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={new THREE.Color("#6e3f28").multiplyScalar(0.8 + azar(i + 7) * 0.5)} roughness={1} />
        </mesh>
      );
    })}
  </group>
);
const Crateres: React.FC<{ lista: [number, number, number][] }> = ({ lista }) => (
  <group>
    {lista.map(([x, z, r], i) => (
      <group key={i} position={[x, 0.02, z]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[r, 40]} />
          <meshStandardMaterial color="#8a4a2c" roughness={1} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[r, r * 1.18, 40]} />
          <meshStandardMaterial color="#c47a4c" roughness={1} />
        </mesh>
      </group>
    ))}
  </group>
);
const SueloMarte: React.FC<{ tam?: number }> = ({ tam = 400 }) => (
  <group>
    <Suelo tipo="tierra" color="#b0623a" tam={tam} />
    <Rocas />
    <Crateres lista={[[18, -20, 6], [-25, -35, 9], [30, 25, 4], [-14, 18, 3], [8, -50, 12]]} />
  </group>
);
const Ingenuity: React.FC<{ pos: V3; f: number }> = ({ pos, f }) => (
  <group position={pos}>
    <mesh castShadow>
      <boxGeometry args={[0.2, 0.16, 0.2]} />
      <meshStandardMaterial color="#c8923a" metalness={0.6} roughness={0.35} />
    </mesh>
    <Palo de={[0, 0.08, 0]} a={[0, 0.55, 0]} r={0.02} color="#888" />
    {[0.3, 0.42].map((y, k) => (
      <group key={y} position={[0, y, 0]} rotation={[0, (k ? -1 : 1) * f * 1.3, 0]}>
        <mesh>
          <boxGeometry args={[1.2, 0.012, 0.09]} />
          <meshStandardMaterial color="#2a2a2c" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.6, 40]} />
          <meshBasicMaterial color="#888" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 0.58, 0]}>
      <boxGeometry args={[0.36, 0.015, 0.22]} />
      <meshStandardMaterial color="#1a2a5a" metalness={0.6} roughness={0.25} />
    </mesh>
    {[0, 1, 2, 3].map((k) => {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      return <Palo key={k} de={[Math.cos(a) * 0.08, -0.06, Math.sin(a) * 0.08]} a={[Math.cos(a) * 0.35, -0.38, Math.sin(a) * 0.35]} r={0.012} color="#d0d0d0" />;
    })}
  </group>
);

// cielo de Marte con el suelo, para las escenas en la superficie
const EnMarte: React.FC<{ cam: V3; mira: V3; fov?: number; sol?: { elevacion: number; azimut: number }; luz?: number; cielo?: [string, string]; children: React.ReactNode }> = ({ cam, mira, fov = 44, sol = { elevacion: 30, azimut: 120 }, luz, cielo = CIELO_MARTE, children }) => (
  <Escenario3D cielo={cielo} niebla={NIEBLA_MARTE} nieblaRango={[60, 420]} camara={cam} mira={mira} fov={fov} sol={sol} luz={luz} colorLuz="#ffe6c8">
    {children}
  </Escenario3D>
);

export const Velocimetro: React.FC<{ f: number; inicio: number; fin: number; hasta: number; y: number; unidad: string }> = ({ f, inicio, fin, hasta, y, unidad }) => {
  if (f < inicio - 4) return null;
  const v = Math.round(interpolate(f, [inicio, fin], [0, hasta], clamp) / 100) * 100;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, color: "#ffd166", fontSize: 120, textShadow: "0 8px 24px rgba(0,0,0,0.9)", opacity: interpolate(f, [inicio - 4, inicio], [0, 1], clamp) }}>
      {v.toLocaleString("es-ES").replace(/,/g, ".")}
      <span style={{ fontSize: 56, color: "#fff" }}> {unidad}</span>
    </div>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  // 1. Gancho: la cápsula cae ardiendo sobre Marte
  gancho: ({ f }) => {
    const e = esc.gancho;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([16, 6, 26], [13, 4, 22], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, -3, 0]} fov={46} sol={{ elevacion: 25, azimut: 60 }}>
          <Marte3D pos={[0, -140, -60]} r={110} giro={f * 0.001} />
          <Capsula rot={[0.35, 0, -0.2]} fuego={1} f={f} />
        </Espacio>
        <Titular f={f} inicio={0} texto={"7 MINUTOS\nDE TERROR"} y={300} tam={120} />
        <Caja f={f} inicio={e.en("nasa") - 4} texto="La NASA no podía hacer nada" y={1180} tam={46} fondo="#5a1414" />
        <Linea f={f} inicio={e.en("robot") - 4} texto="un robot de más de 1.000 kg" y={1270} tam={46} />
      </AbsoluteFill>
    );
  },

  // 2. Llegada: la nave se acerca a Marte a casi 20.000 km/h
  llegada: ({ f }) => {
    const e = esc.llegada;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([10, 6, 30], [6, 3, 20], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, -6, -20]} fov={46} sol={{ elevacion: 20, azimut: 70 }}>
          <Marte3D pos={[0, -60, -120]} r={70} giro={f * 0.001} />
          <Capsula pos={lerp3([4, 2, 0], [0, -4, -14], t)} rot={[0.6, 0, 0.2]} fuego={tramo(f, e.dur * 0.6, e.dur) * 0.8} f={f} />
        </Espacio>
        <Titular f={f} inicio={e.en("perseverance") - 4} texto="PERSEVERANCE" y={480} tam={100} />
        <Caja f={f} inicio={e.en("2021") - 6} texto="18 de febrero de 2021" y={620} tam={44} fondo="#1b2a44" />
        <Velocimetro f={f} inicio={e.en("20000") - 10} fin={e.en("20000") + 12} hasta={19500} unidad="km/h" y={1150} />
      </AbsoluteFill>
    );
  },

  // 3. Señal: 11 minutos de la Tierra a Marte; cuando llegaba el aviso, ya estaba en el suelo
  senal: ({ f }) => {
    const e = esc.senal;
    const viaje = tramo(f, 4, e.dur - 6);
    const p = lerp3([-5, 8, 0], [2, -5, 0], viaje);
    const min = Math.floor(interpolate(viaje, [0, 1], [0, 11]));
    return (
      <AbsoluteFill>
        <Espacio cam={[0, 0, 34]} mira={[0, 0, 0]} fov={46} sol={{ elevacion: 15, azimut: 80 }}>
          <TierraCielo pos={[-5, 8, 0]} r={2.2} />
          <Marte3D pos={[2, -5, 0]} r={1.6} giro={f * 0.01} />
          <Palo de={[-5, 8, 0]} a={p} r={0.06} color="#7fd4ff" />
          <Halo pos={p} tam={2.2} color="#7fd4ff" />
        </Espacio>
        <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, color: "#fff", fontSize: 110, textShadow: "0 8px 24px #000" }}>
          📡 {min} min
        </div>
        <Caja f={f} inicio={e.en("11") - 4} texto="La señal tardaba 11 minutos" y={500} tam={44} fondo="#1b2a44" />
        <Sello f={f} inicio={e.en("estrellado") - 6} texto={"¿ATERRIZÓ…\nO SE ESTRELLÓ?"} x={540} y={1200} tam={58} giro={-4} color="#c0392b" />
      </AbsoluteFill>
    );
  },

  // 4. Escudo térmico: frena en la atmósfera a 1.300 °C
  escudo: ({ f }) => {
    const e = esc.escudo;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([9, -7, 12], [8, -6, 10], t);
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#1a0d08", "#6a3a22"]} niebla="#2a140a" nieblaRango={[200, 900]} camara={cam} mira={[0, 0.2, 0]} fov={46} sol={{ elevacion: 30, azimut: 60 }} luz={0.6}>
          <Capsula rot={[0.25, f * 0.01, 0]} fuego={1.3} f={f} />
          <pointLight position={[0, -3, 0]} color="#ff7a2a" intensity={25} distance={20} />
        </Escenario3D>
        <Caja f={f} inicio={e.en("escudo") - 4} texto="Escudo térmico" y={500} tam={46} fondo="#8a2a10" />
        <Titular f={f} inicio={e.en("1300") - 4} texto="1.300 °C" y={590} tam={140} />
      </AbsoluteFill>
    );
  },

  // 5. Paracaídas de 21 m abierto a más de 1.500 km/h
  paracaidas: ({ f }) => {
    const e = esc.paracaidas;
    const abre = interpolate(f, [e.en("paracaidas") - 6, e.en("paracaidas") + 6], [0, 1], clamp);
    const t = tramo(f, 0, e.dur);
    const cap: V3 = [0, 0, 0];
    return (
      <AbsoluteFill>
        <EnMarte cam={lerp3([22, -6, 26], [18, -4, 22], t)} mira={[0, 6, 0]} fov={46} sol={{ elevacion: 35, azimut: 60 }}>
          <mesh position={[0, -900, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[6000, 6000]} />
            <meshStandardMaterial color="#a8603a" roughness={1} />
          </mesh>
          <Capsula pos={cap} rot={[0, f * 0.005, 0]} />
          <Paracaidas pos={[0, 20, 0]} r={10.75} abre={abre} ancla={[0, 2, 0]} f={f} />
        </EnMarte>
        <Titular f={f} inicio={e.en("21") - 4} texto="21 METROS" y={480} tam={110} />
        <Caja f={f} inicio={e.en("1500") - 6} texto="abierto a más de 1.500 km/h" y={1250} tam={44} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 6. Mensaje secreto: los gajos del paracaídas forman «Dare Mighty Things» en binario
  mensaje: ({ f }) => {
    const e = esc.mensaje;
    const t = tramo(f, 0, e.dur);
    const letras = "DARE MIGHTY THINGS";
    const n = Math.floor(interpolate(f, [e.en("codigo") - 4, e.en("grandes") - 6], [0, letras.length], clamp));
    return (
      <AbsoluteFill>
        <EnMarte cam={[0, -12, 0.01]} mira={[0, 20, 0]} fov={lerp(70, 62, t)} sol={{ elevacion: 70, azimut: 60 }}>
          <Paracaidas pos={[0, 6, 0]} r={10.75} abre={1} ancla={[0, -30, 0]} f={f} />
        </EnMarte>
        <Caja f={f} inicio={e.en("secreto") - 4} texto="Mensaje secreto en binario 🔢" y={480} tam={44} fondo="#1b2a44" />
        {n > 0 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1180, textAlign: "center", fontFamily: "'DejaVu Sans Mono', monospace", fontWeight: 900, fontSize: 64, color: "#fff", textShadow: "0 6px 20px #000", letterSpacing: 4 }}>
            {letras.slice(0, n)}
            <span style={{ opacity: Math.floor(f / 8) % 2 }}>_</span>
          </div>
        )}
        <Linea f={f} inicio={e.en("grandes") - 6} texto="«Atrévete a hacer cosas grandes»" y={1290} tam={44} color="#ffd166" />
        <div style={{ position: "absolute", left: 40, top: 1400, fontFamily: SANS, color: "rgba(255,255,255,0.55)", fontSize: 22 }}>Recreación</div>
      </AbsoluteFill>
    );
  },

  // 7. Cámara: busca sola un sitio seguro entre rocas y cráteres
  camara: ({ f }) => {
    const e = esc.camara;
    const t = tramo(f, 0, e.dur);
    const seguro = f >= e.en("seguro") - 4;
    const peligros: [number, number][] = [[260, 760], [780, 820], [330, 1150], [860, 1180], [560, 640]];
    return (
      <AbsoluteFill>
        <EnMarte cam={[0, lerp(120, 70, t), 8]} mira={[0, 0, 0]} fov={46} sol={{ elevacion: 40, azimut: 100 }}>
          <SueloMarte />
          <Rocas n={160} radio={70} semilla={3} />
        </EnMarte>
        <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,255,120,0.04) 0 2px, transparent 2px 6px)" }} />
        {peligros.map(([x, y], i) =>
          f > e.en("camara") + i * 3 ? (
            <div key={i} style={{ position: "absolute", left: x - 45, top: y - 45, width: 90, height: 90, border: "5px solid #ff4a3a", borderRadius: 8, color: "#ff4a3a", fontSize: 60, fontWeight: 900, fontFamily: SANS, textAlign: "center", lineHeight: "80px" }}>✕</div>
          ) : null,
        )}
        {seguro && (
          <div style={{ position: "absolute", left: 540 - 90, top: 980 - 90, width: 180, height: 180, border: "6px solid #3dff8a", borderRadius: 12, boxShadow: "0 0 30px #3dff8a", transform: `scale(${interpolate(f, [e.en("seguro") - 4, e.en("seguro") + 4], [1.6, 1], clamp)})` }} />
        )}
        <Caja f={f} inicio={e.en("camara") - 4} texto="📷 Navegación por imagen del terreno" y={480} tam={40} fondo="#1b2a44" />
        {seguro && <Caja f={f} inicio={e.en("seguro") - 4} texto="ZONA SEGURA ✓" y={1210} tam={52} fondo="#14602e" />}
      </AbsoluteFill>
    );
  },

  // 8. Grúa voladora: baja el rover colgado de cables
  grua: ({ f }) => {
    const e = esc.grua;
    const t = tramo(f, 0, e.dur);
    const baja = tramo(f, e.en("cuerdas") - 10, e.dur - 6);
    const alto = lerp(9, 7.6, baja);
    const cuerda = lerp(1.2, 6.4, tramo(f, 4, e.dur * 0.6));
    const rover: V3 = [0, Math.max(0, alto - cuerda - 1.4), 0];
    return (
      <AbsoluteFill>
        <EnMarte cam={lerp3([14, 4, 16], [12, 3, 14], t)} mira={[0, 4.5, 0]} fov={46} sol={{ elevacion: 35, azimut: 80 }}>
          <SueloMarte />
          <Grua pos={[0, alto, 0]} f={f} />
          {[-1, 0, 1].map((k) => (
            <Palo key={k} de={[k * 0.6, alto - 0.3, k === 0 ? 0.6 : -0.4]} a={[k * 0.6, rover[1] + 1.35, k === 0 ? 0.6 : -0.4]} r={0.02} color="#f2f2f2" />
          ))}
          <Rover pos={rover} />
          <Polvo f={f} fuerza={1} />
        </EnMarte>
        <Titular f={f} inicio={e.en("grua") - 4} texto="GRÚA VOLADORA" y={480} tam={96} />
        <Linea f={f} inicio={e.en("cuerdas") - 4} texto="colgado de cables de 6,4 m" y={600} tam={44} />
      </AbsoluteFill>
    );
  },

  // 9. Cables: los corta y la grúa se va a estrellar lejos
  cables: ({ f }) => {
    const e = esc.cables;
    const corte = e.en("cables");
    const vuelo = tramo(f, corte + 4, e.en("estrellar") + 10);
    const choque = e.en("estrellar") + 10;
    const grua: V3 = [lerp(0, -80, vuelo * vuelo), 7.6 + Math.sin(vuelo * Math.PI) * 14, lerp(0, -120, vuelo)];
    const t = tramo(f, 0, e.dur);
    return (
      <AbsoluteFill>
        <EnMarte cam={lerp3([12, 3, 15], [10, 4, 18], t)} mira={[-6, 5, -20]} fov={46} sol={{ elevacion: 35, azimut: 80 }}>
          <SueloMarte />
          <Rover />
          {f < choque && <Grua pos={grua} f={f} rot={[0, 0, vuelo * 0.6]} motores={1.4} />}
          {f < corte && [-1, 0, 1].map((k) => <Palo key={k} de={[k * 0.6, 7.3, k === 0 ? 0.6 : -0.4]} a={[k * 0.6, 1.35, k === 0 ? 0.6 : -0.4]} r={0.02} color="#f2f2f2" />)}
          {f >= choque && <Polvo f={f - choque} fuerza={1} centro={[-80, 0, -120]} radio={12} />}
          {f >= choque && f < choque + 12 && <Halo pos={[-80, 3, -120]} tam={40} color="#ffb060" />}
          <Polvo f={f} fuerza={Math.max(0, 1 - tramo(f, corte, corte + 30))} />
        </EnMarte>
        <Sello f={f} inicio={corte - 2} texto="✂ CABLES CORTADOS" x={540} y={520} tam={56} giro={-3} color="#1b5fb8" />
        <Linea f={f} inicio={e.en("aplastarlo") - 6} texto="lejos, para no aplastarlo" y={1260} tam={44} />
      </AbsoluteFill>
    );
  },

  // 10. Control: «¡Touchdown confirmado!» — el rover en el cráter Jezero
  control: ({ f }) => {
    const e = esc.control;
    const t = tramo(f, 0, e.dur);
    const alegria = e.en("alegria") - 4;
    return (
      <AbsoluteFill>
        <EnMarte cam={lerp3([5, 2.2, 7], [8, 5, 14], t)} mira={[0, 1.2, 0]} fov={46} sol={{ elevacion: 25, azimut: 70 }}>
          <SueloMarte />
          <Rover rot={[0, -0.5, 0]} />
          <mesh position={[0, 6, -260]}>
            <boxGeometry args={[700, 14, 40]} />
            <meshStandardMaterial color="#a8613a" roughness={1} />
          </mesh>
        </EnMarte>
        {f > alegria && (
          <AbsoluteFill style={{ pointerEvents: "none" }}>
            {Array.from({ length: 60 }, (_, i) => {
              const tt = (f - alegria) / 30;
              const x = azar(i) * 1080;
              const y = -40 + (tt * (300 + azar(i + 1) * 500)) % 2000;
              return <div key={i} style={{ position: "absolute", left: x, top: y, width: 14, height: 22, background: ["#ffd166", "#ef476f", "#06d6a0", "#4cc9f0"][i % 4], transform: `rotate(${f * 6 + i * 40}deg)` }} />;
            })}
          </AbsoluteFill>
        )}
        <Caja f={f} inicio={alegria} texto="📡 «¡Touchdown confirmado!»" y={500} tam={52} fondo="#14602e" />
        <Titular f={f} inicio={e.en("jezero") - 6} texto={"CRÁTER\nJEZERO"} y={1120} tam={92} />
      </AbsoluteFill>
    );
  },

  // 11. Ingenuity: el primer vuelo en otro planeta
  ingenuity: ({ f }) => {
    const e = esc.ingenuity;
    const t = tramo(f, 0, e.dur);
    const sube = tramo(f, e.en("volar") - 14, e.dur);
    return (
      <AbsoluteFill>
        <EnMarte cam={lerp3([3, 1.4, 4.5], [3.5, 2.4, 5], t)} mira={[0, lerp(0.8, 2.2, sube), 0]} fov={46} sol={{ elevacion: 30, azimut: 70 }}>
          <SueloMarte />
          <Rover pos={[-4, 0, -6]} rot={[0, 0.6, 0]} />
          <Ingenuity pos={[0, 0.4 + sube * 2.6, 0]} f={f} />
          <Polvo f={f} fuerza={sube > 0 ? 0.6 : 0} radio={1.2} />
        </EnMarte>
        <Titular f={f} inicio={e.en("ingenuity") - 4} texto="INGENUITY" y={480} tam={110} />
        <Caja f={f} inicio={e.en("volar") - 6} texto="19 de abril de 2021: primer vuelo en otro planeta" y={1250} tam={36} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 12. Final: atardecer azul en Marte y la pregunta A / B
  final: ({ f }) => {
    const e = esc.final;
    const t = tramo(f, 0, e.dur);
    return (
      <AbsoluteFill>
        <EnMarte cam={lerp3([-6, 1.5, 9], [-7, 2, 11], t)} mira={[0, 3.5, 0]} fov={46} cielo={["#3a3040", "#8aa6c8"]} sol={{ elevacion: 6, azimut: 200 }} luz={0.8}>
          <SueloMarte />
          <Rover pos={[-0.6, 0, -1.4]} rot={[0, -1.2, 0]} />
          <Halo pos={[60, 18, -200]} tam={60} color="#bcd8ff" opacidad={0.9} />
        </EnMarte>
        <Titular f={f} inicio={0} texto={"¿TE HABRÍAS ATREVIDO A VIVIR\nESOS 7 MINUTOS?"} y={500} tam={58} />
        <Opcion f={f} inicio={e.en("a")} letra="A" texto="Sí" color="#2563eb" y={700} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 0} />
        <Opcion f={f} inicio={e.en("b")} letra="B" texto="Me desmayo" color="#d62828" y={860} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 1} />
        <Titular f={f} inicio={e.en("comenta")} texto="COMENTA A O B" y={1040} tam={84} color="#ffffff" />
      </AbsoluteFill>
    );
  },
});
