// «Apolo 11: los 4 fallos que casi arruinan la llegada a la Luna» en 3D (motor src/comun/Mundo3D.tsx).
// El avatar va abajo a la derecha (ReelBase): aquí no se dibuja; los rótulos van de y 480 hacia abajo y dejan libre
// la esquina x > 720, y > 1420.
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { Dibujo } from "../comun/tipos";
import { azar, Escenario3D, lerp, lerp3, Persona, Suelo, texturaSuelo, tramo, V3 } from "../comun/Mundo3D";
import { Caja, Linea, SANS, Sello, Titular } from "../comun/PiezasNapoleon";
import { Opcion } from "../Desierto/Ilustraciones";
import { humo } from "../Tambora/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const REGOLITO = "#8e8b86";
const SOL = { elevacion: 11, azimut: 115 };
const LEJOS: [number, number] = [900, 2600];
const MONO = "'DejaVu Sans Mono', 'Courier New', monospace";

// ---------- texturas ----------
const texCache: Record<string, THREE.CanvasTexture> = {};
const lienzo = (clave: string, w: number, h: number, dibuja: (g: CanvasRenderingContext2D) => void, repetir = false) => {
  if (texCache[clave]) return texCache[clave];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  dibuja(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texCache[clave] = t;
  return t;
};
// lámina dorada arrugada (aislante térmico de la etapa de descenso)
const texLamina = () =>
  lienzo(
    "lamina",
    256,
    256,
    (g) => {
      g.fillStyle = "#c8923a";
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 700; i++) {
        const x = azar(i) * 256;
        const y = azar(i + 0.3) * 256;
        const l = azar(i + 0.7);
        g.fillStyle = l > 0.5 ? `rgba(255,226,150,${(l - 0.5) * 0.9})` : `rgba(90,50,10,${(0.5 - l) * 0.8})`;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (azar(i + 1.1) - 0.5) * 60, y + (azar(i + 1.4) - 0.5) * 60);
        g.lineTo(x + (azar(i + 1.7) - 0.5) * 60, y + (azar(i + 1.9) - 0.5) * 60);
        g.fill();
      }
    },
    true,
  );
// paneles grises de la etapa de ascenso
const texPaneles = () =>
  lienzo(
    "paneles",
    256,
    256,
    (g) => {
      g.fillStyle = "#b5b6b1";
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 14; i++) {
        const l = 0.85 + azar(i * 3) * 0.25;
        const k = Math.round(181 * l);
        g.fillStyle = `rgb(${k},${k},${k - 4})`;
        g.fillRect(azar(i) * 200, azar(i + 0.5) * 200, 40 + azar(i + 0.2) * 90, 30 + azar(i + 0.8) * 80);
      }
      g.strokeStyle = "rgba(40,40,40,0.5)";
      g.lineWidth = 2;
      for (let x = 0; x < 256; x += 64) g.strokeRect(x, 0, 64, 256);
      for (let i = 0; i < 60; i++) {
        g.fillStyle = "rgba(30,30,30,0.6)";
        g.fillRect(azar(i + 9) * 256, azar(i + 7) * 256, 3, 3);
      }
    },
    true,
  );
// pantalla verde de consola (Houston)
export const texPantalla = (s: number) =>
  lienzo(`pant${s}`, 128, 96, (g) => {
    g.fillStyle = "#03140a";
    g.fillRect(0, 0, 128, 96);
    g.fillStyle = "#59ff8a";
    g.font = "bold 9px monospace";
    for (let r = 0; r < 8; r++) {
      let t = "";
      for (let k = 0; k < 12; k++) t += azar(s * 31 + r * 7 + k) > 0.3 ? Math.floor(azar(s * 11 + r * 13 + k) * 10) : " ";
      g.fillText(t, 6, 12 + r * 11);
    }
  });
// gran pantalla del fondo de la sala: la trayectoria de descenso hacia la Luna
export const texMuro = () =>
  lienzo("muro", 512, 256, (g) => {
    g.fillStyle = "#061226";
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = "rgba(120,170,255,0.35)";
    g.lineWidth = 1;
    for (let x = 0; x < 512; x += 32) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 256);
      g.stroke();
    }
    for (let y = 0; y < 256; y += 32) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
    g.fillStyle = "#3b3b3b";
    g.beginPath();
    g.arc(256, 560, 360, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#ffffff";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(30, 40);
    g.quadraticCurveTo(300, 50, 380, 205);
    g.stroke();
    g.fillStyle = "#ffd54a";
    g.beginPath();
    g.arc(380, 205, 8, 0, Math.PI * 2);
    g.fill();
    g.font = "bold 22px sans-serif";
    g.fillText("EAGLE", 300, 180);
  });
// bandera de barras y estrellas
const texBandera = () =>
  lienzo("bandera", 190, 100, (g) => {
    for (let i = 0; i < 13; i++) {
      g.fillStyle = i % 2 ? "#ffffff" : "#b22234";
      g.fillRect(0, (i * 100) / 13, 190, 100 / 13 + 0.5);
    }
    g.fillStyle = "#3c3b6e";
    g.fillRect(0, 0, 76, 54);
    g.fillStyle = "#fff";
    for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) g.fillRect(5 + k * 12 + (r % 2 ? 6 : 0), 3 + r * 5.6, 3, 3);
  });

// ---------- piezas ----------
export const Palo: React.FC<{ de: V3; a: V3; r?: number; color?: string; metal?: number }> = ({ de, a, r = 0.06, color = "#d8c79a", metal = 0.7 }) => {
  const p0 = new THREE.Vector3(...de);
  const d = new THREE.Vector3(...a).sub(p0);
  const len = d.length();
  const mid = p0.clone().add(d.clone().multiplyScalar(0.5));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh position={mid.toArray()} quaternion={q} castShadow>
      <cylinderGeometry args={[r, r, len, 8]} />
      <meshStandardMaterial color={color} metalness={metal} roughness={0.35} />
    </mesh>
  );
};

// llama del motor (en el vacío casi no se ve: un cono pálido y un brillo)
export const Llama: React.FC<{ f: number; fuerza: number; y: number; r: number; largo: number }> = ({ f, fuerza, y, r, largo }) => {
  if (fuerza <= 0) return null;
  const tiembla = 1 + Math.sin(f * 2.7) * 0.06 + Math.sin(f * 5.3) * 0.04;
  const l = largo * fuerza * tiembla;
  return (
    <group position={[0, y, 0]}>
      <mesh position={[0, -l / 2, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[r, l, 24, 1, true]} />
        <meshBasicMaterial color="#ffe2b0" transparent opacity={0.55 * fuerza} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} fog={false} />
      </mesh>
      <mesh position={[0, -l * 0.3, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[r * 0.55, l * 0.6, 24, 1, true]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.7 * fuerza} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} fog={false} />
      </mesh>
      <pointLight color="#ffc98a" intensity={60 * fuerza} distance={25} decay={1.6} />
    </group>
  );
};

// Módulo lunar «Eagle»: etapa de descenso dorada con 4 patas y etapa de ascenso gris facetada.
// Origen en el suelo (bajo los pies de las patas).
export const LM: React.FC<{ f: number; pos?: V3; rot?: V3; escala?: number; ascenso?: number; motor?: number; motorAsc?: number; sondas?: boolean }> = ({
  f,
  pos = [0, 0, 0],
  rot = [0, 0, 0],
  escala = 1,
  ascenso = 0,
  motor = 0,
  motorAsc = 0,
  sondas = true,
}) => {
  const oro = texLamina();
  const gris = texPaneles();
  const patas = [0, 1, 2, 3].map((k) => {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const pie: V3 = [4.15 * c, 0.12, 4.15 * s];
    return (
      <group key={k}>
        <Palo de={[2.0 * c, 2.75, 2.0 * s]} a={[4.05 * c, 0.4, 4.05 * s]} r={0.1} />
        <Palo de={[1.95 * c - 0.85 * s, 1.55, 1.95 * s + 0.85 * c]} a={[3.6 * c, 0.95, 3.6 * s]} r={0.05} />
        <Palo de={[1.95 * c + 0.85 * s, 1.55, 1.95 * s - 0.85 * c]} a={[3.6 * c, 0.95, 3.6 * s]} r={0.05} />
        <mesh position={pie} castShadow receiveShadow>
          <cylinderGeometry args={[0.46, 0.36, 0.2, 20]} />
          <meshStandardMaterial color="#d9cc9f" metalness={0.75} roughness={0.35} />
        </mesh>
        {sondas && k > 0 && <Palo de={[pie[0], 0.05, pie[2]]} a={[pie[0], -1.55, pie[2]]} r={0.018} color="#ddd" />}
      </group>
    );
  });
  return (
    <group position={pos} rotation={rot} scale={escala}>
      {/* etapa de descenso */}
      <mesh position={[0, 2.3, 0]} rotation={[0, Math.PI / 8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.15, 2.15, 1.6, 8]} />
        <meshStandardMaterial map={oro} bumpMap={oro} bumpScale={1.2} metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.47, 0]} rotation={[0, Math.PI / 8, 0]}>
        <cylinderGeometry args={[2.05, 1.9, 0.1, 8]} />
        <meshStandardMaterial color="#1b1b1b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.13, 0]} rotation={[0, Math.PI / 8, 0]} castShadow>
        <cylinderGeometry args={[2.0, 2.15, 0.08, 8]} />
        <meshStandardMaterial color="#c9c9c4" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <cylinderGeometry args={[0.36, 0.78, 1.0, 24, 1, true]} />
        <meshStandardMaterial color="#45423e" metalness={0.6} roughness={0.45} side={THREE.DoubleSide} />
      </mesh>
      {/* escalera en la pata delantera */}
      <group>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} position={[2.25 + i * 0.27, 2.45 - i * 0.3, 2.25 + i * 0.27]} rotation={[0, -Math.PI / 4, 0]}>
            <boxGeometry args={[0.7, 0.035, 0.05]} />
            <meshStandardMaterial color="#d9cc9f" metalness={0.7} roughness={0.35} />
          </mesh>
        ))}
      </group>
      <Llama f={f} fuerza={motor} y={0.45} r={0.75} largo={5} />
      {patas}
      {/* etapa de ascenso */}
      <group position={[0, 3.17 + ascenso, 0]}>
        <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.9, 1.7, 2.2]} />
          <meshStandardMaterial map={gris} metalness={0.35} roughness={0.55} />
        </mesh>
        {/* cabina facetada con sus dos ventanas triangulares */}
        <mesh position={[0, 1.25, 1.05]} scale={[1.15, 0.85, 0.75]} castShadow>
          <dodecahedronGeometry args={[1.15, 0]} />
          <meshStandardMaterial map={gris} metalness={0.35} roughness={0.5} flatShading />
        </mesh>
        {[-1, 1].map((l) => (
          <mesh key={l} position={[l * 0.46, 1.5, 1.86]} rotation={[-0.35, l * 0.25, l > 0 ? Math.PI : 0]}>
            <circleGeometry args={[0.3, 3]} />
            <meshStandardMaterial color="#0b0d12" metalness={0.9} roughness={0.08} />
          </mesh>
        ))}
        <mesh position={[0, 0.55, 1.75]}>
          <boxGeometry args={[0.85, 0.85, 0.12]} />
          <meshStandardMaterial color="#2a2a2c" roughness={0.6} />
        </mesh>
        {/* bahía de equipos (negra) detrás */}
        <mesh position={[0, 1.0, -1.45]} castShadow>
          <boxGeometry args={[1.8, 1.3, 0.8]} />
          <meshStandardMaterial color="#26262a" roughness={0.7} />
        </mesh>
        {/* tanque lateral */}
        <mesh position={[-1.55, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.6, 0.6, 1.3, 20]} />
          <meshStandardMaterial map={gris} metalness={0.4} roughness={0.5} />
        </mesh>
        {/* túnel de acoplamiento y antenas */}
        <mesh position={[0, 2.05, 0]} castShadow>
          <cylinderGeometry args={[0.48, 0.5, 0.5, 20]} />
          <meshStandardMaterial color="#9a9a96" metalness={0.5} roughness={0.4} />
        </mesh>
        <Palo de={[0.9, 1.8, 0.6]} a={[1.1, 2.6, 0.8]} r={0.03} color="#ccc" />
        <mesh position={[1.1, 2.65, 0.8]} rotation={[0.6, 0, -0.4]}>
          <cylinderGeometry args={[0.35, 0.05, 0.15, 20, 1, true]} />
          <meshStandardMaterial color="#e8e8e2" metalness={0.3} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        <Palo de={[-0.7, 1.8, -0.9]} a={[-1.0, 2.7, -1.1]} r={0.03} color="#ccc" />
        <mesh position={[-1.0, 2.75, -1.1]} rotation={[-0.4, 0, 0.5]}>
          <cylinderGeometry args={[0.45, 0.05, 0.2, 20, 1, true]} />
          <meshStandardMaterial color="#e8e8e2" metalness={0.3} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        {/* propulsores de control (RCS) en las cuatro esquinas */}
        {[
          [1.6, 1.55, 1.2],
          [-1.6, 1.55, 1.2],
          [1.6, 1.55, -1.2],
          [-1.6, 1.55, -1.2],
        ].map((p, i) => (
          <group key={i} position={p as V3}>
            <mesh>
              <boxGeometry args={[0.32, 0.32, 0.32]} />
              <meshStandardMaterial color="#d6d6d0" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.25, 0]}>
              <coneGeometry args={[0.07, 0.18, 10, 1, true]} />
              <meshStandardMaterial color="#555" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, -0.25, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.07, 0.18, 10, 1, true]} />
              <meshStandardMaterial color="#555" side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
        <Llama f={f} fuerza={motorAsc} y={0.05} r={0.45} largo={4} />
      </group>
    </group>
  );
};

// rocas: icosaedros deformados (la deformación depende de la posición del vértice: sin grietas)
const cacheRoca = new Map<number, THREE.BufferGeometry>();
const geoRoca = (s: number) => {
  const hay = cacheRoca.get(s);
  if (hay) return hay;
  const g = new THREE.IcosahedronGeometry(1, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
    const k = 0.72 + azar(Math.round(v.x * 100) * 0.37 + Math.round(v.y * 100) * 1.13 + Math.round(v.z * 100) * 2.71 + s * 7.7) * 0.5;
    v.multiplyScalar(k);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  cacheRoca.set(s, g);
  return g;
};
export const Roca: React.FC<{ pos: V3; tam: number; s: number }> = ({ pos, tam, s }) => (
  <mesh geometry={geoRoca(s % 7)} position={[pos[0], pos[1] + tam * 0.25, pos[2]]} rotation={[azar(s) * 3, azar(s + 1) * 6, azar(s + 2) * 3]} scale={[tam * (0.8 + azar(s + 3) * 0.5), tam * 0.6, tam * (0.8 + azar(s + 4) * 0.5)]} castShadow receiveShadow>
    <meshStandardMaterial color={azar(s + 5) > 0.5 ? "#77736d" : "#6a6762"} roughness={1} flatShading />
  </mesh>
);

// cráter: borde levantado (torno) con el mismo regolito; con el sol bajo, su sombra hace el hueco
export const Crater: React.FC<{ pos: V3; r: number }> = ({ pos, r }) => {
  const { mapa, relieve } = texturaSuelo("arena", REGOLITO, Math.max(2, r / 5));
  const geo = useMemo(() => {
    const perfil = [
      [0.001, -0.18],
      [0.35, -0.16],
      [0.62, -0.1],
      [0.85, 0.02],
      [1.0, 0.13],
      [1.12, 0.09],
      [1.35, 0.03],
      [1.7, -0.01],
    ].map(([x, y]) => new THREE.Vector2(x * r, y * r));
    return new THREE.LatheGeometry(perfil, 56);
  }, [r]);
  return (
    <mesh geometry={geo} position={pos} castShadow receiveShadow>
      <meshStandardMaterial map={mapa} normalMap={relieve} color="#d8d6d2" roughness={1} side={THREE.DoubleSide} />
    </mesh>
  );
};

export const Estrellas: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p: number[] = [];
    for (let i = 0; i < 2600; i++) {
      const a = azar(i) * Math.PI * 2;
      const b = Math.acos(2 * azar(i + 0.5) - 1);
      p.push(Math.sin(b) * Math.cos(a) * 1300, Math.abs(Math.cos(b)) * 1300 - 60, Math.sin(b) * Math.sin(a) * 1300);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    return g;
  }, []);
  return (
    <points geometry={geo}>
      <pointsMaterial color="#ffffff" size={1.6} sizeAttenuation={false} fog={false} transparent opacity={0.85} />
    </points>
  );
};

// la Tierra en el cielo negro (Blue Marble), iluminada por el mismo sol: sale en fase
export const TierraCielo: React.FC<{ pos: V3; r?: number }> = ({ pos, r = 34 }) => {
  const mapa = useLoader(THREE.TextureLoader, staticFile("tierra3d/tierra.jpg"));
  mapa.colorSpace = THREE.SRGBColorSpace;
  return (
    <group position={pos}>
      <mesh rotation={[0.4, 2.2, 0]}>
        <sphereGeometry args={[r, 64, 48]} />
        <meshStandardMaterial map={mapa} roughness={0.9} fog={false} emissive="#0a1630" emissiveIntensity={0.25} />
      </mesh>
      <mesh>
        <sphereGeometry args={[r * 1.05, 48, 32]} />
        <meshBasicMaterial color="#5aa8ff" transparent opacity={0.15} side={THREE.BackSide} fog={false} />
      </mesh>
    </group>
  );
};

// la superficie lunar alrededor de (cx, cz): regolito, cráteres de todos los tamaños y rocas
const Luna: React.FC<{ cx?: number; cz?: number; rocas?: number; tierra?: V3 | null; semilla?: number }> = ({ cx = 0, cz = 0, rocas = 70, tierra = [-260, 190, -900], semilla = 1 }) => (
  <group>
    <Suelo tipo="arena" color={REGOLITO} tam={5000} />
    {Array.from({ length: 46 }, (_, i) => {
      const s = semilla * 100 + i;
      const r = i < 6 ? 40 + azar(s) * 70 : i < 20 ? 8 + azar(s) * 20 : 1.5 + azar(s) * 5;
      const alcance = i < 6 ? 900 : i < 20 ? 400 : 90;
      const x = cx + (azar(s + 0.1) - 0.5) * alcance * 2;
      const z = cz - azar(s + 0.2) * alcance * 1.6 + alcance * 0.2;
      if (Math.hypot(x - cx, z - cz) < r * 1.8 + 12) return null; // nunca debajo del módulo
      return <Crater key={i} pos={[x, 0, z]} r={r} />;
    })}
    {Array.from({ length: rocas }, (_, i) => {
      const s = semilla * 50 + i;
      const x = cx + (azar(s + 0.3) - 0.5) * 120;
      const z = cz + (azar(s + 0.4) - 0.7) * 120;
      if (Math.hypot(x - cx, z - cz) < 7) return null;
      return <Roca key={i} pos={[x, 0, z]} tam={0.15 + azar(s + 0.5) ** 3 * 1.6} s={i} />;
    })}
    <Estrellas />
    {tierra && <TierraCielo pos={tierra} />}
  </group>
);

// polvo que levanta el chorro del motor al acercarse al suelo
const Polvo: React.FC<{ f: number; fuerza: number; centro?: V3; n?: number }> = ({ f, fuerza, centro = [0, 0, 0], n = 90 }) => {
  if (fuerza <= 0) return null;
  const tex = humo();
  return (
    <group position={centro}>
      {Array.from({ length: n }, (_, i) => {
        const t = (f * (0.025 + azar(i) * 0.02) + azar(i + 3)) % 1;
        const a = i * 2.39996;
        const rr = 1 + t * 18;
        return (
          <sprite key={i} position={[Math.cos(a) * rr, 0.25 + t * 0.9, Math.sin(a) * rr]} scale={[2 + t * 6, 1 + t * 2.5, 1]}>
            <spriteMaterial map={tex} color="#a9a59e" transparent opacity={(1 - t) * 0.55 * fuerza} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

// la bandera; «caida» 0..1 la tumba hacia atrás
const Bandera: React.FC<{ pos: V3; caida?: number; giro?: number }> = ({ pos, caida = 0, giro = 0 }) => (
  <group position={pos} rotation={[0, giro, 0]}>
    <group rotation={[0, 0, -caida * 1.4]}>
      <Palo de={[0, -0.2, 0]} a={[0, 2.4, 0]} r={0.025} color="#e8e8e8" />
      <Palo de={[0, 2.35, 0]} a={[1.5, 2.35, 0]} r={0.015} color="#e8e8e8" />
      <mesh position={[0.76, 1.95, 0]}>
        <planeGeometry args={[1.5, 0.8, 8, 4]} />
        <meshStandardMaterial map={texBandera()} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  </group>
);

// ---------- piezas HTML ----------
const Fallo: React.FC<{ f: number; n: number }> = ({ f, n }) => {
  const s = interpolate(f, [0, 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 60, top: 470, transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: "left center", opacity: s, display: "flex", gap: 14, alignItems: "center" }}>
      <div style={{ background: "#d62828", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 46, padding: "8px 26px", borderRadius: 14, letterSpacing: 2, boxShadow: "0 8px 22px rgba(0,0,0,0.5)" }}>FALLO {n}</div>
      {[1, 2, 3, 4].map((k) => (
        <div key={k} style={{ width: 26, height: 26, borderRadius: 13, background: k <= n ? "#d62828" : "rgba(255,255,255,0.25)", border: "3px solid #fff" }} />
      ))}
    </div>
  );
};

// el DSKY (teclado y pantalla del ordenador de guiado) con la alarma de programa
const Dsky: React.FC<{ f: number; inicio: number; codigo: string; alarma: boolean }> = ({ f, inicio, codigo, alarma }) => {
  if (f < inicio) return null;
  const s = interpolate(f, [inicio, inicio + 10], [0, 1], clamp);
  const parpadeo = alarma && Math.floor(f / 6) % 2 === 0;
  const luces = ["UPLINK ACTY", "TEMP", "NO ATT", "GIMBAL LOCK", "STBY", "PROG", "KEY REL", "RESTART", "OPR ERR", "TRACKER"];
  const seg = (txt: string, tam: number, apagado = false) => (
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: tam, color: apagado ? "#16391f" : "#7dff8f", textShadow: apagado ? undefined : "0 0 12px #3dff66", letterSpacing: 4, lineHeight: 1 }}>{txt}</div>
  );
  return (
    <div style={{ position: "absolute", left: 150, top: 600, width: 780, transform: `scale(${0.8 + 0.2 * s})`, opacity: s, background: "linear-gradient(#55595e,#3a3d41)", borderRadius: 22, padding: 22, display: "flex", gap: 20, boxShadow: "0 20px 50px rgba(0,0,0,0.7)", border: "4px solid #24272a" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, width: 330 }}>
        {luces.map((l) => {
          const enc = l === "PROG" ? parpadeo : l === "UPLINK ACTY" && f % 40 < 20;
          return (
            <div key={l} style={{ height: 62, borderRadius: 6, background: enc ? (l === "PROG" ? "#ffb300" : "#f2f2f2") : "#2a2c2f", color: enc ? "#222" : "#6d7075", fontFamily: SANS, fontWeight: 800, fontSize: 17, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", boxShadow: enc ? `0 0 24px ${l === "PROG" ? "#ffb300" : "#fff"}` : undefined }}>
              {l}
            </div>
          );
        })}
      </div>
      <div style={{ flex: 1, background: "#07110a", borderRadius: 12, padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, color: "#3c8f4e", fontWeight: 800, fontSize: 18 }}>
          <span>PROG</span>
          <span>VERB · NOUN</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {seg("63", 58)}
          {seg("05 09", 58)}
        </div>
        <div style={{ height: 3, background: "#1e4a2a" }} />
        {seg(alarma ? (parpadeo ? codigo : "     ") : "+00000", 76)}
        {seg("+00000", 50, true)}
        {seg("+00000", 50, true)}
      </div>
    </div>
  );
};

// indicador de combustible que baja hasta «25 s»
const Combustible: React.FC<{ f: number; inicio: number; fin: number; congelar: number }> = ({ f, inicio, fin, congelar }) => {
  if (f < inicio) return null;
  const ff = Math.min(f, congelar);
  const segs = Math.round(interpolate(ff, [inicio, fin], [94, 25], clamp));
  const nivel = segs / 120;
  const s = interpolate(f, [inicio, inicio + 10], [0, 1], clamp);
  const rojo = segs < 40;
  return (
    <div style={{ position: "absolute", left: 40, top: 720, width: 190, opacity: s, fontFamily: SANS, color: "#fff", textAlign: "center" }}>
      <div style={{ fontWeight: 900, fontSize: 26, letterSpacing: 2, textShadow: "0 0 6px #000" }}>COMBUSTIBLE</div>
      <div style={{ margin: "10px auto", width: 100, height: 400, borderRadius: 20, border: "5px solid #fff", background: "rgba(0,0,0,0.55)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${nivel * 100}%`, background: rojo ? "#e53935" : "#43a047", boxShadow: rojo && f % 10 < 5 ? "0 0 30px #ff1744" : undefined }} />
      </div>
      <div style={{ fontWeight: 900, fontSize: 64, color: rojo ? "#ff5252" : "#fff", textShadow: "0 4px 14px #000" }}>{segs} s</div>
    </div>
  );
};

// retícula de puntería sobre el cráter
const Reticula: React.FC<{ f: number; inicio: number; x: number; y: number; r: number }> = ({ f, inicio, x, y, r }) => {
  if (f < inicio) return null;
  const s = interpolate(f, [inicio, inicio + 10], [1.8, 1], clamp);
  const o = interpolate(f, [inicio, inicio + 6], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, transform: `scale(${s})`, opacity: o }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "6px solid #ff3b30", boxShadow: "0 0 20px #ff3b30" }} />
      {[0, 90, 180, 270].map((g) => (
        <div key={g} style={{ position: "absolute", left: r - 3, top: -30, width: 6, height: 50, background: "#ff3b30", transformOrigin: `3px ${r + 30}px`, transform: `rotate(${g}deg)` }} />
      ))}
    </div>
  );
};

// fogonazo rojo de alarma en los bordes
export const AlarmaRoja: React.FC<{ f: number; desde: number }> = ({ f, desde }) => {
  if (f < desde) return null;
  const o = (Math.sin((f - desde) * 0.5) * 0.5 + 0.5) * 0.45;
  return <AbsoluteFill style={{ boxShadow: `inset 0 0 220px 60px rgba(255,20,20,${o})`, pointerEvents: "none" }} />;
};

const Cielo: React.FC<{ cam: V3; mira: V3; fov?: number; children: React.ReactNode; sol?: { elevacion: number; azimut: number } }> = ({ cam, mira, fov = 40, children, sol = SOL }) => (
  <Escenario3D cielo={["#000000", "#000000"]} niebla="#000000" nieblaRango={LEJOS} camara={cam} mira={mira} fov={fov} sol={sol} luz={1.15} colorLuz="#fff8ee">
    {children}
  </Escenario3D>
);

// ---------- Houston: sala de control ----------
export const Consola: React.FC<{ pos: V3; s: number }> = ({ pos, s }) => (
  <group position={pos}>
    <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.7, 1.0, 0.9]} />
      <meshStandardMaterial color="#6f7d88" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.25, -0.2]} rotation={[0.35, 0, 0]} castShadow>
      <boxGeometry args={[1.7, 0.7, 0.5]} />
      <meshStandardMaterial color="#5d6a74" roughness={0.6} />
    </mesh>
    {[-0.42, 0.42].map((x, i) => (
      <mesh key={i} position={[x, 1.3, 0.07]} rotation={[0.35, 0, 0]}>
        <planeGeometry args={[0.66, 0.5]} />
        <meshBasicMaterial map={texPantalla(s * 2 + i)} toneMapped={false} />
      </mesh>
    ))}
  </group>
);

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  // 1. Gancho: el Eagle baja hacia la Luna con la Tierra en el cielo negro
  gancho: ({ f }) => {
    const e = esc.gancho;
    const t = tramo(f, 0, e.dur);
    const y = lerp(60, 34, t);
    const cam = lerp3([18, y + 6, 30], [10, y + 3, 24], t);
    return (
      <AbsoluteFill>
        <Cielo cam={cam} mira={[0, y + 1, 0]} fov={42}>
          <Luna cz={-40} tierra={[-230, 150, -700]} />
          <LM f={f} pos={[0, y, 0]} rot={[0.05, 0.5 + t * 0.2, 0]} motor={0.8} />
        </Cielo>
        <Linea f={f} inicio={0} texto="Apolo 11 · 1969" y={290} tam={56} color="#f2c230" />
        <Titular f={f} inicio={e.en("cuatro")} texto={"4 FALLOS"} y={390} tam={150} color="#ff4d4d" />
        <Linea f={f} inicio={e.en("ultimos")} texto="en los últimos minutos" y={570} tam={54} />
      </AbsoluteFill>
    );
  },

  // 2. Eagle: cámara que acompaña al módulo en el descenso
  eagle: ({ f }) => {
    const e = esc.eagle;
    const t = tramo(f, 0, e.dur);
    const y = lerp(120, 90, t);
    const cam = lerp3([-14, y - 2, 18], [-20, y + 1, 9], t);
    return (
      <AbsoluteFill>
        <Cielo cam={cam} mira={[0, y + 2.5, 0]} fov={44}>
          <Luna cz={-60} tierra={[260, 230, -900]} semilla={2} />
          <LM f={f} pos={[0, y, 0]} rot={[0.12, -0.6, 0.05]} motor={0.8} />
        </Cielo>
        <Caja f={f} inicio={e.en("20")} texto="20 de julio de 1969" y={520} tam={50} fondo="#1b2a44" />
        <Titular f={f} inicio={e.en("eagle")} texto="«EAGLE»" y={600} tam={110} />
        <Caja f={f} inicio={e.en("armstrong")} texto="Armstrong" y={1330} x={330} tam={46} fondo="#7a4a22" giro={-3} />
        <Caja f={f} inicio={e.en("aldrin")} texto="Aldrin" y={1420} x={330} tam={46} fondo="#7a4a22" giro={2} />
      </AbsoluteFill>
    );
  },

  // 3. Alarma: a 10 km, el ordenador salta con 1202 y 1201
  alarma: ({ f }) => {
    const e = esc.alarma;
    const t = tramo(f, 0, e.dur);
    const y = lerp(400, 330, t);
    const tiembla = f > e.en("alarmas") ? Math.sin(f * 3.1) * 0.25 : 0;
    const cam = lerp3([12, y + 8, 22], [16, y + 5, 16], t);
    return (
      <AbsoluteFill>
        <Cielo cam={[cam[0] + tiembla, cam[1], cam[2]]} mira={[0, y - 2, 0]} fov={44}>
          <Luna cz={-200} rocas={0} tierra={[-300, 520, -1000]} semilla={3} />
          <LM f={f} pos={[0, y, 0]} rot={[0.25, 0.9, 0]} motor={0.8} />
        </Cielo>
        <AlarmaRoja f={f} desde={e.en("alarmas")} />
        <Fallo f={f} n={1} />
        <Caja f={f} inicio={e.en("diez")} texto="≈ 10 km de altura" y={1380} x={400} tam={48} fondo="#1b2a44" />
        <Dsky f={f} inicio={e.en("ordenador")} codigo={f >= e.en("1201") ? "01201" : "01202"} alarma={f >= e.en("1202") - 4} />
        <Sello f={f} inicio={e.en("1202")} texto="ALARMA" x={720} y={590} tam={64} giro={8} />
      </AbsoluteFill>
    );
  },

  // 4. Memoria: el ordenador de guiado (AGC) junto a una calculadora de hoy
  memoria: ({ f }) => {
    const e = esc.memoria;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([0.05, 1.45, 1.9], [0.35, 1.25, 1.45], t);
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#0d111a", "#161c28"]} niebla="#0d111a" nieblaRango={[4, 20]} camara={cam} mira={[0.12, 0.8, 0]} fov={40} sol={{ elevacion: 55, azimut: 200 }} luz={0.9}>
          <Suelo tipo="liso" color="#1c1f26" tam={40} />
          {/* mesa */}
          <mesh position={[0, 0.72, 0]} receiveShadow castShadow>
            <boxGeometry args={[2.2, 0.06, 1.2]} />
            <meshStandardMaterial color="#2c2622" roughness={0.35} metalness={0.1} />
          </mesh>
          {/* AGC: caja de magnesio con aletas */}
          <group position={[-0.2, 0.75, -0.08]}>
            <mesh position={[0, 0.085, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.61, 0.17, 0.32]} />
              <meshStandardMaterial color="#8b877e" metalness={0.6} roughness={0.45} />
            </mesh>
            {Array.from({ length: 11 }, (_, i) => (
              <mesh key={i} position={[-0.27 + i * 0.054, 0.18, 0]} castShadow>
                <boxGeometry args={[0.012, 0.025, 0.3]} />
                <meshStandardMaterial color="#9a958b" metalness={0.6} roughness={0.4} />
              </mesh>
            ))}
            {Array.from({ length: 6 }, (_, i) => (
              <mesh key={i} position={[-0.24 + i * 0.096, 0.08, 0.165]}>
                <cylinderGeometry args={[0.022, 0.022, 0.03, 14]} />
                <meshStandardMaterial color="#3b3a37" metalness={0.5} roughness={0.4} />
              </mesh>
            ))}
          </group>
          {/* calculadora de hoy */}
          <group position={[0.26, 0.756, 0.2]} rotation={[0, -0.5, 0]} scale={1.4}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.085, 0.014, 0.16]} />
              <meshStandardMaterial color="#1d1f24" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.0075, -0.05]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.07, 0.035]} />
              <meshStandardMaterial color="#b9c4a6" roughness={0.6} />
            </mesh>
            {Array.from({ length: 16 }, (_, i) => (
              <mesh key={i} position={[-0.027 + (i % 4) * 0.018, 0.009, -0.012 + Math.floor(i / 4) * 0.022]}>
                <boxGeometry args={[0.013, 0.005, 0.015]} />
                <meshStandardMaterial color={i % 4 === 3 ? "#e0782f" : "#4a4e57"} roughness={0.5} />
              </mesh>
            ))}
          </group>
        </Escenario3D>
        <Sello f={f} inicio={e.en("saturado")} texto="SATURADO" x={300} y={560} tam={66} giro={-8} />
        <Titular f={f} inicio={e.en("memoria")} texto="≈ 4 KB" y={650} tam={140} />
        <Linea f={f} inicio={e.en("memoria") + 3} texto="de memoria de trabajo" y={810} tam={48} />
        <Caja f={f} inicio={e.en("calculadora")} texto="Una calculadora gráfica: 24 KB" y={1330} x={430} tam={40} fondo="#7a4a22" />
      </AbsoluteFill>
    );
  },

  // 5. Houston: la sala de control; un controlador de 26 años dice «adelante»
  houston: ({ f }) => {
    const e = esc.houston;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([3, 5.6, 13], [1.2, 4.6, 10], t);
    const go = f >= e.en("adelante");
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#141922", "#0c1017"]} niebla="#0c1017" nieblaRango={[18, 60]} camara={cam} mira={[0, 2.4, -7]} fov={46} sol={{ elevacion: 60, azimut: 160 }} luz={0.7} colorLuz="#e7f0ff">
          <Suelo tipo="liso" color="#34373d" tam={60} />
          {/* muro con las grandes pantallas */}
          <mesh position={[0, 3.5, -12]}>
            <boxGeometry args={[18, 7, 0.3]} />
            <meshStandardMaterial color="#1e2229" roughness={0.8} />
          </mesh>
          <mesh position={[0, 4.2, -11.8]}>
            <planeGeometry args={[7.5, 3.75]} />
            <meshBasicMaterial map={texMuro()} toneMapped={false} />
          </mesh>
          {[-6.2, 6.2].map((x) => (
            <mesh key={x} position={[x, 4.2, -11.8]}>
              <planeGeometry args={[3.6, 2.7]} />
              <meshBasicMaterial map={texPantalla(40 + x)} toneMapped={false} />
            </mesh>
          ))}
          {/* tres filas de consolas, cada una más alta (gradas) */}
          {[0, 1, 2].map((fila) => (
            <group key={fila} position={[0, fila * 0.45, -6 + fila * 2.6]}>
              <mesh position={[0, -0.23, 0.3]} receiveShadow>
                <boxGeometry args={[14, 0.45, 2.6]} />
                <meshStandardMaterial color="#2a2d33" roughness={0.9} />
              </mesh>
              {Array.from({ length: 5 }, (_, i) => {
                const x = -3.6 + i * 1.8;
                const bales = fila === 1 && i === 2;
                const s = fila * 5 + i;
                return (
                  <group key={i}>
                    <Consola pos={[x, 0, 0]} s={s} />
                    <Persona
                      pos={[x, 0, 0.85]}
                      giro={Math.PI + (bales && go ? 0.7 : 0)}
                      escala={0.82}
                      camisa={bales ? "#f4f4f0" : azar(s) > 0.5 ? "#e9eef2" : "#d9dde2"}
                      pantalon="#2b2f3a"
                      pelo={azar(s + 1) > 0.5 ? "#2a1a10" : "#5a4632"}
                      estilo={{ pelo: "corto", corbata: azar(s + 2) > 0.5 ? "#1d2a44" : "#5a1f1f", cuello: "#ffffff" }}
                      f={f}
                      semilla={s}
                      pose={bales && go ? { brazoDer: 2.6, codoDer: 0.3, hablar: 0.6 } : { adelanteDer: 0.6, adelanteIzq: 0.5, codoDer: 0.9, codoIzq: 0.9, inclinar: 0.15 }}
                    />
                  </group>
                );
              })}
            </group>
          ))}
        </Escenario3D>
        <Caja f={f} inicio={e.en("26")} texto="Steve Bales · 26 años" y={540} tam={48} fondo="#1b2a44" />
        <Linea f={f} inicio={e.en("abortaban")} texto="¿abortar la misión?" y={640} tam={54} />
        <Sello f={f} inicio={e.en("adelante")} texto="¡ADELANTE!" x={520} y={820} tam={96} giro={-6} color="#2e7d32" />
      </AbsoluteFill>
    );
  },

  // 6. Cráter: vista desde arriba; el piloto automático apunta a un cráter lleno de rocas
  crater: ({ f }) => {
    const e = esc.crater;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([0, 150, 150], [0, 110, 95], t);
    return (
      <AbsoluteFill>
        <Cielo cam={cam} mira={[0, 0, -10]} fov={40}>
          <Luna cz={-300} rocas={0} tierra={null} semilla={4} />
          <Crater pos={[0, 0, -10]} r={45} />
          {Array.from({ length: 70 }, (_, i) => {
            const a = azar(i + 0.1) * Math.PI * 2;
            const r = 30 + azar(i + 0.2) * 55;
            return <Roca key={i} pos={[Math.cos(a) * r, 0, -10 + Math.sin(a) * r * 0.9]} tam={1.5 + azar(i + 0.3) ** 2 * 5} s={i} />;
          })}
          <Estrellas />
        </Cielo>
        <Fallo f={f} n={2} />
        <Caja f={f} inicio={e.en("automatico")} texto="Piloto automático" y={590} tam={46} fondo="#1b2a44" />
        <Reticula f={f} inicio={e.en("crater")} x={540} y={1050} r={150} />
        <Linea f={f} inicio={e.en("crater") + 4} texto="cráter West" y={680} tam={56} color="#ffb3a8" />
        <Sello f={f} inicio={e.en("rocas")} texto="ROCAS ENORMES" x={420} y={1330} tam={60} giro={-5} />
      </AbsoluteFill>
    );
  },

  // 7. Manual: Armstrong vuela a mano por encima del terreno buscando un sitio plano
  manual: ({ f }) => {
    const e = esc.manual;
    const x = lerp(-40, 60, f / e.dur);
    const y = lerp(70, 55, f / e.dur);
    const cam: V3 = [x - 22, y + 9, 36];
    return (
      <AbsoluteFill>
        <Cielo cam={cam} mira={[x + 4, y - 3, 0]} fov={46}>
          <Luna cx={x} cz={-40} rocas={120} tierra={[400, 300, -1000]} semilla={5} />
          <LM f={f} pos={[x, y, 0]} rot={[0, 0.4, -0.2]} motor={0.7} />
        </Cielo>
        <Titular f={f} inicio={e.en("mano")} texto="CONTROL MANUAL" y={500} tam={92} />
        <Linea f={f} inicio={e.en("busca")} texto="buscando un sitio plano" y={640} tam={52} />
      </AbsoluteFill>
    );
  },

  // 8. Combustible: los últimos metros, el polvo y el contacto con 25 s de margen
  combustible: ({ f }) => {
    const e = esc.combustible;
    const toca = e.en("suelo") + 6;
    const y = f < toca ? lerp(14, 0, tramo(f, 0, toca)) : 0;
    const motor = f < toca ? 0.7 : Math.max(0, 0.7 - (f - toca) * 0.1);
    const polvo = f < toca ? interpolate(y, [0, 12], [1, 0], clamp) : Math.max(0, 1 - (f - toca) / 30);
    const cam = lerp3([16, 5, 20], [13, 3.5, 16], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Cielo cam={cam} mira={[0, 3 + y * 0.6, 0]} fov={42}>
          <Luna tierra={[-320, 260, -1000]} semilla={6} />
          <LM f={f} pos={[0, y, 0]} rot={[0, -0.3, 0]} motor={motor} sondas={y > 0.3} />
          <Polvo f={f} fuerza={polvo} />
        </Cielo>
        <Fallo f={f} n={3} />
        <Combustible f={f} inicio={e.en("combustible")} fin={e.en("veinticinco")} congelar={e.en("veinticinco")} />
        <Titular f={f} inicio={e.en("veinticinco")} texto="QUEDABAN 25 s" y={590} tam={96} color="#ff5252" />
        <Linea f={f} inicio={e.en("aterrizado")} texto={"«The Eagle\nhas landed»"} y={1200} tam={62} color="#f2c230" />
      </AbsoluteFill>
    );
  },

  // 9. Interruptor: el panel de disyuntores con uno roto
  interruptor: ({ f }) => {
    const e = esc.interruptor;
    const t = tramo(f, 0, e.dur);
    const roto = f >= e.en("rompio");
    const cam = lerp3([0.3, 0.12, 1.7], [0.08, 0.04, 1.15], t);
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#0b0d12", "#12151c"]} niebla="#0b0d12" nieblaRango={[3, 12]} camara={cam} mira={[0, 0, 0]} fov={40} sol={{ elevacion: 35, azimut: 200 }} luz={0.95}>
          <mesh position={[0, 0, -0.03]} receiveShadow>
            <boxGeometry args={[1.6, 1.1, 0.04]} />
            <meshStandardMaterial color="#5a5f63" roughness={0.6} metalness={0.3} />
          </mesh>
          {Array.from({ length: 40 }, (_, i) => {
            const c = i % 8;
            const r = Math.floor(i / 8);
            const x = -0.52 + c * 0.15;
            const y = 0.36 - r * 0.18;
            const especial = r === 2 && c === 3;
            return (
              <group key={i} position={[x, y, 0]}>
                <mesh position={[0, 0, 0.004]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.01, 18]} />
                  <meshStandardMaterial color="#d8d8d2" metalness={0.5} roughness={0.35} />
                </mesh>
                {!(especial && roto) && (
                  <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <cylinderGeometry args={[0.014, 0.016, 0.05, 14]} />
                    <meshStandardMaterial color="#1b1b1b" roughness={0.4} />
                  </mesh>
                )}
                {especial && roto && (
                  <mesh position={[0, 0, 0.012]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.012, 0.016, 0.012, 7]} />
                    <meshStandardMaterial color="#3a3a3a" roughness={0.9} flatShading />
                  </mesh>
                )}
                <mesh position={[0, -0.055, 0.002]}>
                  <planeGeometry args={[0.08, 0.016]} />
                  <meshStandardMaterial color={especial ? "#f2c230" : "#9da3a8"} roughness={0.8} />
                </mesh>
              </group>
            );
          })}
          {/* el trozo roto, caído */}
          {roto && (
            <mesh position={[0.02 + (f - e.en("rompio")) * 0.0015, 0.0 - Math.min(0.25, (f - e.en("rompio")) * 0.012), 0.08]} rotation={[1.2, 0.4 + f * 0.05, 0.2]}>
              <cylinderGeometry args={[0.014, 0.016, 0.038, 14]} />
              <meshStandardMaterial color="#1b1b1b" roughness={0.4} />
            </mesh>
          )}
        </Escenario3D>
        <Fallo f={f} n={4} />
        <Caja f={f} inicio={e.en("interruptor")} texto="Interruptor del motor de despegue" y={590} tam={38} fondo="#1b2a44" />
        <Sello f={f} inicio={e.en("rompio")} texto="ROTO" x={700} y={1100} tam={90} giro={10} />
        <Linea f={f} inicio={e.en("volver")} texto="sin él, no hay vuelta" y={680} tam={52} />
      </AbsoluteFill>
    );
  },

  // 10. Rotulador: Aldrin mete un rotulador en el hueco y el motor queda armado
  rotulador: ({ f }) => {
    const e = esc.rotulador;
    const t = tramo(f, 0, e.dur);
    const entra = tramo(f, e.en("rotulador") - 6, e.en("hueco") + 4);
    const ok = f >= e.en("funciono");
    const cam = lerp3([0.45, 0.2, 1.3], [0.22, 0.1, 0.95], t);
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#0b0d12", "#12151c"]} niebla="#0b0d12" nieblaRango={[3, 12]} camara={cam} mira={[-0.07, 0.0, 0]} fov={40} sol={{ elevacion: 35, azimut: 200 }} luz={0.95}>
          <mesh position={[0, 0, -0.03]} receiveShadow>
            <boxGeometry args={[1.6, 1.1, 0.04]} />
            <meshStandardMaterial color="#5a5f63" roughness={0.6} metalness={0.3} />
          </mesh>
          {Array.from({ length: 40 }, (_, i) => {
            const c = i % 8;
            const r = Math.floor(i / 8);
            const especial = r === 2 && c === 3;
            return (
              <group key={i} position={[-0.52 + c * 0.15, 0.36 - r * 0.18, 0]}>
                <mesh position={[0, 0, 0.004]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.01, 18]} />
                  <meshStandardMaterial color={especial && ok ? "#7dff8f" : "#d8d8d2"} emissive={especial && ok ? "#2bff5a" : "#000"} emissiveIntensity={especial && ok ? 0.8 : 0} metalness={0.5} roughness={0.35} />
                </mesh>
                {!especial && (
                  <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <cylinderGeometry args={[0.014, 0.016, 0.05, 14]} />
                    <meshStandardMaterial color="#1b1b1b" roughness={0.4} />
                  </mesh>
                )}
              </group>
            );
          })}
          {/* el rotulador (punta de fieltro) entra en el hueco */}
          <group position={[-0.07, 0, lerp(0.42, 0.075, entra)]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh position={[0, 0.07, 0]} castShadow>
              <cylinderGeometry args={[0.011, 0.011, 0.14, 16]} />
              <meshStandardMaterial color="#f1f1ee" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.16, 0]} castShadow>
              <cylinderGeometry args={[0.012, 0.012, 0.05, 16]} />
              <meshStandardMaterial color="#1f1f1f" roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.01, 0]}>
              <coneGeometry args={[0.009, 0.025, 12]} />
              <meshStandardMaterial color="#222" roughness={0.9} />
            </mesh>
          </group>
        </Escenario3D>
        <Titular f={f} inicio={e.en("rotulador")} texto="¡UN ROTULADOR!" y={500} tam={100} />
        <Sello f={f} inicio={e.en("funciono")} texto="FUNCIONÓ" x={420} y={1330} tam={88} giro={-6} color="#2e7d32" />
      </AbsoluteFill>
    );
  },

  // 11. Bandera: despega la etapa de ascenso y el chorro tumba la bandera
  bandera: ({ f }) => {
    const e = esc.bandera;
    const t0 = e.en("despegar") - 4;
    const sube = f < t0 ? 0 : ((f - t0) / 30) ** 2 * 2;
    const caida = tramo(f, e.en("bandera") - 8, e.en("bandera") + 10);
    const cam = lerp3([16, 3.5, 24], [14, 4.5, 22], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Cielo cam={cam} mira={[2, 4 + Math.min(sube, 6) * 0.5, 0]} fov={50}>
          <Luna tierra={[-300, 280, -1000]} semilla={7} />
          <LM f={f} ascenso={sube} motorAsc={f >= t0 ? 1 : 0} sondas={false} />
          <Bandera pos={[-3.5, 0, 3]} caida={caida} giro={0.5} />
          <Polvo f={f} fuerza={f >= t0 ? Math.max(0, 0.7 - (f - t0) / 60) : 0} n={60} />
        </Cielo>
        <Caja f={f} inicio={e.en("despegar")} texto="Despegue de la Luna" y={540} tam={46} fondo="#1b2a44" />
        <Linea f={f} inicio={e.en("bandera")} texto="¡la bandera cayó!" y={640} tam={58} color="#ffb3a8" />
        <Caja f={f} inicio={e.en("clavado") - 4} texto="Lo vio Aldrin por la ventana" y={1340} x={420} tam={36} fondo="#7a4a22" />
      </AbsoluteFill>
    );
  },

  // 12. Final: la Tierra sobre el horizonte lunar y la pregunta A / B
  final: ({ f }) => {
    const e = esc.final;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([6, 2.4, 18], [3, 2.2, 14], t);
    return (
      <AbsoluteFill>
        <Cielo cam={cam} mira={[-8, 12, -60]} fov={46} sol={{ elevacion: 8, azimut: 100 }}>
          <Luna semilla={8} tierra={[-170, 95, -900]} />
          <LM f={f} pos={[-7, 0, -16]} rot={[0, 0.6, 0]} sondas={false} ascenso={0} />
          <Bandera pos={[-1, 0, -4]} giro={0.3} />
        </Cielo>
        <Titular f={f} inicio={0} texto="¿CUÁL ES MÁS LOCO?" y={490} tam={78} />
        <Opcion f={f} inicio={e.en("a")} letra="A" texto="El rotulador" color="#2563eb" y={700} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 0} />
        <Opcion f={f} inicio={e.en("b")} letra="B" texto="Los 25 segundos" color="#d62828" y={860} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 1} />
        <Titular f={f} inicio={e.en("comenta")} texto="COMENTA A O B" y={1050} tam={84} color="#ffffff" />
      </AbsoluteFill>
    );
  },
});
