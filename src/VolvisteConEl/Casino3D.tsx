// Muestra 3D: protagonista y tragamonedas con el motor Mundo3D.
import React, { useMemo } from "react";
import * as THREE from "three";
import { azar, Escenario3D, Mat, Persona, Redondo, Tela, V3 } from "../comun/Mundo3D";

const lienzo = (w: number, h: number, pinta: (d: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; pinta(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const corazon = (d: CanvasRenderingContext2D, x: number, y: number, r: number, c: string) => {
  d.fillStyle = c; d.beginPath(); d.moveTo(x, y + r); d.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.9, y - r * 1.3, x, y - r * 0.5); d.bezierCurveTo(x + r * 0.9, y - r * 1.3, x + r * 1.7, y - r * 0.1, x, y + r); d.fill();
};
const Neon: React.FC<{ de: V3; a: V3; color: string; r?: number; fuerza?: number }> = ({ de, a, color, r = 0.03, fuerza = 3 }) => {
  const A = new THREE.Vector3(...de), B = new THREE.Vector3(...a), m = A.clone().add(B).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh position={m} quaternion={q}><capsuleGeometry args={[r, A.distanceTo(B), 6, 12]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={fuerza} toneMapped={false} /></mesh>;
};
const MonedaOro: React.FC<{ pos: V3; rot: V3 }> = ({ pos, rot }) => (
  <group position={pos} rotation={rot}><mesh castShadow receiveShadow><cylinderGeometry args={[0.1, 0.1, 0.025, 28]} /><meshStandardMaterial color="#ffb91f" metalness={0.85} roughness={0.25} /></mesh><mesh><cylinderGeometry args={[0.075, 0.075, 0.03, 28]} /><meshStandardMaterial color="#ffd45e" metalness={0.8} roughness={0.3} /></mesh></group>
);
const Rodillo: React.FC<{ x: number; premio?: boolean }> = ({ x, premio }) => {
  const t = useMemo(() => lienzo(256, 512, (d) => {
    const g = d.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#7c7390"); g.addColorStop(0.28, "#fff"); g.addColorStop(0.72, "#fff"); g.addColorStop(1, "#7c7390"); d.fillStyle = g; d.fillRect(0, 0, 256, 512);
    d.textAlign = "center";
    const visto = (y: number, a: number) => { d.globalAlpha = a; d.fillStyle = "#c3c8d6"; d.beginPath(); d.roundRect(24, y - 50, 208, 96, 30); d.fill(); d.fillStyle = "#2b0f33"; d.font = "800 52px Mont"; d.fillText("visto", 128, y + 2); d.fillStyle = "#2f8dff"; d.font = "800 34px Mont"; d.fillText("✓✓", 128, y + 36); d.globalAlpha = 1; };
    visto(70, 0.5); visto(442, 0.5);
    if (premio) { corazon(d, 128, 262, 92, "#ff2f6e"); d.fillStyle = "#fff"; d.font = "800 32px Mont"; d.fillText("mi vida,", 128, 246); d.fillText("te extraño", 128, 282); } else visto(256, 1);
  }), [premio]);
  return <mesh position={[x, 0, 0]}><planeGeometry args={[0.42, 0.84]} /><meshStandardMaterial map={t} emissiveMap={t} emissive="#fff" emissiveIntensity={0.55} roughness={0.35} /></mesh>;
};
const Maquina: React.FC<{ pos: V3; giro: number }> = ({ pos, giro }) => {
  const letrero = useMemo(() => lienzo(1024, 420, (d) => { d.fillStyle = "#1d0733"; d.fillRect(0, 0, 1024, 420); d.textAlign = "center"; d.font = "400 300px Anton"; d.shadowColor = "#ff2f9a"; d.shadowBlur = 60; d.fillStyle = "#ff7cc0"; d.fillText("MI EX", 512, 325); d.fillText("MI EX", 512, 325); d.shadowBlur = 0; d.fillStyle = "#fff"; d.fillText("MI EX", 512, 325); }), []);
  const placa = useMemo(() => lienzo(1024, 260, (d) => { d.fillStyle = "#fff0c4"; d.fillRect(0, 0, 1024, 260); d.textAlign = "center"; d.fillStyle = "#2b0f33"; d.font = "800 74px Mont"; d.fillText("INSERTE AQUÍ SU", 512, 96); d.fillStyle = "#d81e5b"; d.font = "400 118px Anton"; d.fillText("DIGNIDAD", 512, 222); }), []);
  return (
    <group position={pos} rotation={[0, giro, 0]}>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow><Redondo args={[1.7, 1.2, 1.0]} /><Mat color="#c2185b" rugoso={0.25} laca={1} /></mesh>
      <mesh position={[0, 1.95, -0.1]} castShadow receiveShadow><Redondo args={[1.7, 1.7, 0.8]} /><Mat color="#d81e6a" rugoso={0.25} laca={1} /></mesh>
      <mesh position={[0, 1.24, 0.42]} rotation={[0.35, 0, 0]} castShadow><Redondo args={[1.74, 0.14, 0.5]} /><Mat color="#3a1266" rugoso={0.3} laca={1} /></mesh>
      {["#5fe0ff", "#9dff7a", "#ffcf2e"].map((c, i) => <mesh key={i} position={[-0.55 + i * 0.28, 1.33, 0.48]} rotation={[0.35, 0, 0]}><cylinderGeometry args={[0.09, 0.1, 0.07, 24]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.7} /></mesh>)}
      <mesh position={[0, 2.0, 0.3]}><Redondo args={[1.5, 1.02, 0.08]} /><meshStandardMaterial color="#ffc02e" metalness={0.8} roughness={0.25} /></mesh>
      <group position={[0, 2.0, 0.35]}><Rodillo x={-0.46} /><Rodillo x={0} /><Rodillo x={0.46} premio /></group>
      <mesh position={[0, 3.12, -0.05]} castShadow><Redondo args={[1.9, 0.78, 0.6]} /><Mat color="#2a0b45" rugoso={0.3} laca={1} /></mesh>
      <mesh position={[0, 3.12, 0.262]}><planeGeometry args={[1.62, 0.6]} /><meshStandardMaterial map={letrero} emissiveMap={letrero} emissive="#fff" emissiveIntensity={1.1} /></mesh>
      {Array.from({ length: 22 }, (_, i) => { const t = i / 22 * 5.16; const [x, y] = t < 1.8 ? [-0.9 + t, 0.36] : t < 2.52 ? [0.9, 0.36 - (t - 1.8)] : t < 4.32 ? [0.9 - (t - 2.52), -0.36] : [-0.9, -0.36 + (t - 4.32)]; return <mesh key={i} position={[x, 3.12 + y, 0.27]}><sphereGeometry args={[0.042, 14, 12]} /><meshStandardMaterial color="#ffd98a" emissive={i % 2 ? "#ffb52e" : "#fff3c0"} emissiveIntensity={2} toneMapped={false} /></mesh>; })}
      <mesh position={[0, 0.86, 0.505]}><planeGeometry args={[1.3, 0.33]} /><meshStandardMaterial map={placa} roughness={0.5} emissiveMap={placa} emissive="#fff" emissiveIntensity={0.25} /></mesh>
      <mesh position={[0, 0.4, 0.5]}><Redondo args={[1.3, 0.36, 0.1]} /><Mat color="#14051f" rugoso={0.5} /></mesh>
      {Array.from({ length: 34 }, (_, i) => <MonedaOro key={i} pos={[-0.55 + azar(i) * 1.1, 0.27 + azar(i + 40) * 0.13, 0.55 + azar(i + 80) * 0.14]} rot={[azar(i + 3) * 1.4, azar(i + 5) * 3, azar(i + 9) * 1.2]} />)}
      {/* palanca del lado de ella */}
      <group position={[-0.95, 1.5, 0.15]} rotation={[0.25, 0, 0]}><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.2, 20]} /><meshStandardMaterial color="#d9dbe8" metalness={0.9} roughness={0.2} /></mesh><mesh position={[-0.06, 0.36, 0]} castShadow><cylinderGeometry args={[0.032, 0.032, 0.72, 16]} /><meshStandardMaterial color="#d9dbe8" metalness={0.9} roughness={0.2} /></mesh><mesh position={[-0.06, 0.76, 0]} castShadow><sphereGeometry args={[0.11, 28, 20]} /><Mat color="#ffb91f" rugoso={0.15} laca={1} /></mesh></group>
      <Neon de={[-0.87, 0.15, 0.5]} a={[-0.87, 2.75, 0.32]} color="#ff4fa0" /><Neon de={[0.87, 0.15, 0.5]} a={[0.87, 2.75, 0.32]} color="#5fe0ff" />
    </group>
  );
};

export const Casino3D: React.FC = () => (
  <Escenario3D camara={[0.1, 2.2, 10.2]} mira={[-0.12, 1.75, 0]} fov={36} desplazar={0.0} cielo={["#1a0838", "#4a1160"]} niebla="#2a0b45" nieblaRango={[9, 26]} luzSol={[-0.5, 1.1, 1]} luz={0.5} colorLuz="#ffd9e6" desenfoque={2}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#5a1248" roughness={0.35} metalness={0.2} /></mesh>
    <pointLight position={[-2.6, 3, 2.5]} color="#ff5fb0" intensity={16} distance={9} /><pointLight position={[2.8, 2.6, 2.4]} color="#5fc8ff" intensity={14} distance={9} /><pointLight position={[0, 3.6, 2.8]} color="#ffd9a0" intensity={12} distance={9} />
    {[-5.6, -3.4, 3.6, 5.8].map((x, i) => <group key={i} position={[x, 0, -4.5 - (i % 2)]}><mesh position={[0, 1.4, 0]}><Redondo args={[1.5, 2.8, 0.8]} /><Mat color={["#2f1c8a", "#8a1c5e", "#1c5a8a", "#6a1c8a"][i]} rugoso={0.3} laca={1} /></mesh><mesh position={[0, 1.8, 0.42]}><planeGeometry args={[1.1, 0.7]} /><meshStandardMaterial color="#fff" emissive={["#5fe0ff", "#ffd23f", "#ff8bd0", "#9dff7a"][i]} emissiveIntensity={1.4} /></mesh></group>)}
    <Neon de={[-6, 5.2, -7]} a={[-0.5, 6.6, -7]} color="#5fe0ff" r={0.05} /><Neon de={[6, 5.2, -7]} a={[0.5, 6.6, -7]} color="#5fe0ff" r={0.05} />
    <Neon de={[-6, 4.6, -7]} a={[-0.5, 6.0, -7]} color="#ff4fa0" r={0.05} /><Neon de={[6, 4.6, -7]} a={[0.5, 6.0, -7]} color="#ff4fa0" r={0.05} />
    <Maquina pos={[0.72, 0, -0.1]} giro={-0.22} />
    <Persona pos={[-1.0, 0, 0.75]} giro={0.3} escala={1.12} f={10} camisa="#ff7fb6" pantalon="#ff8fc0" piel="#dc9a70" pelo="#4a2326"
      estilo={{ pelo: "largo", piernaBaja: "#dc9a70", mangas: "#ff7fb6", zapatos: "#fff", cinturon: false, cuello: "#ffe3f0", ojos: "#5a2f18", mejillas: true }}
      pose={{ brazoDer: 0.5, adelanteDer: 1.2, codoDer: 0.9, brazoIzq: 0.75, adelanteIzq: 1.15, codoIzq: 0.25, boca: "sorpresa", cabeza: 0.12, mirada: 0.4 }}
      enTorso={<group>{[-1, 1].map((l) => <mesh key={l} position={[0.1 * l, 1.32, 0.235]} rotation={[0.06, 0, -0.42 * l]}><capsuleGeometry args={[0.06, 0.4, 8, 16]} /><Tela color="#ffe3f0" /></mesh>)}<mesh position={[0, 0.72, 0]} castShadow receiveShadow><cylinderGeometry args={[0.27, 0.42, 0.86, 40, 1, true]} /><meshStandardMaterial color="#ff7fb6" roughness={0.9} side={THREE.DoubleSide} /></mesh><mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.42, 0.06, 16, 48]} /><Tela color="#ffe3f0" /></mesh><mesh position={[0, 1.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.275, 0.045, 12, 40]} /><Mat color="#d63f8c" /></mesh></group>}
      enCabeza={<group>
        <mesh position={[0.1, 0.52, -0.12]} castShadow><sphereGeometry args={[0.19, 24, 20]} /><Mat color="#4a2326" rugoso={0.6} /></mesh>
        <group position={[-0.08, 0.43, 0.06]} rotation={[0.1, 0, 0.22]}><mesh><cylinderGeometry args={[0.2, 0.18, 0.12, 28, 1, true]} /><meshStandardMaterial color="#ffc02e" metalness={0.9} roughness={0.2} side={THREE.DoubleSide} /></mesh>{Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return <group key={i} position={[Math.cos(a) * 0.195, 0.1, Math.sin(a) * 0.195]}><mesh><coneGeometry args={[0.055, 0.16, 12]} /><meshStandardMaterial color="#ffc02e" metalness={0.9} roughness={0.2} /></mesh><mesh position={[0, 0.1, 0]}><sphereGeometry args={[0.028, 14, 12]} /><Mat color={i % 2 ? "#ff3d78" : "#5fe0ff"} rugoso={0.1} laca={1} /></mesh></group>; })}</group>
      </group>}
      enManoDer={<MonedaOro pos={[0, -0.04, 0.1]} rot={[1.4, 0, 0]} />}
    />
    {Array.from({ length: 26 }, (_, i) => <MonedaOro key={i} pos={[-2 + azar(i + 200) * 4, 0.02, 1.0 + azar(i + 240) * 1.4]} rot={[azar(i) * 0.15, 0, 0]} />)}
    {Array.from({ length: 14 }, (_, i) => <MonedaOro key={i} pos={[i % 2 ? -1.9 + azar(i + 300) * 1.4 : 0.2 + azar(i + 300) * 1.6, i % 2 ? 2.9 + azar(i + 340) * 1.5 : 3.8 + azar(i + 340) * 0.6, 0.5 + azar(i + 380) * 0.8]} rot={[azar(i) * 3, azar(i + 1) * 3, azar(i + 2) * 3]} />)}
  </Escenario3D>
);
