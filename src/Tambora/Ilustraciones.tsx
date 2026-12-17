// «El volcán que dejó al mundo sin verano» en 3D realista (motor src/comun/Mundo3D.tsx): volcán procedural con columna de
// ceniza, rayos volcánicos y lava sobre el mar; la Tierra desde el espacio con la textura real Blue Marble de la NASA;
// granja nevada en verano, trigo arruinado bajo la lluvia, la villa de Frankenstein en la tormenta y la draisiana.
// Rótulos HTML encima (piezas de Napoleón). Avatar abajo a la DERECHA: lo de abajo se queda por encima de y≈1410.
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, random, staticFile } from "remotion";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { Dibujo } from "../comun/tipos";
import { Rayo3D } from "../comun/Modelo3D";
import { Arbol, azar, Casa, Escenario3D, Hierba, lerp, lerp3, Montanas, Suelo, texturaSuelo, tramo, V3 } from "../comun/Mundo3D";
import { Caja, Linea, Sello, Titular } from "../comun/PiezasNapoleon";
import { Opcion } from "../Desierto/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ORO = "#f2c230";

// ---------- volcán ----------
const geoVolcan = () => {
  const g = new THREE.CylinderGeometry(1.8, 15, 9, 128, 40, true);
  const p = g.attributes.position;
  const col: number[] = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const a = Math.atan2(v.z, v.x);
    const h = (v.y + 4.5) / 9; // 0 abajo, 1 arriba
    const surco = Math.sin(a * 23 + Math.sin(a * 5) * 2) * 0.06 + Math.sin(a * 57) * 0.02;
    const ruido = (azar(Math.round(a * 40) * 13 + Math.round(h * 30)) - 0.5) * 0.08;
    const k = 1 + (surco + ruido) * (0.4 + h) - 0.12 * Math.sin(h * Math.PI) * 0.5;
    v.x *= k;
    v.z *= k;
    v.y += Math.sin(a * 3) * 0.25 * (1 - h);
    p.setXYZ(i, v.x, v.y, v.z);
    // roca oscura arriba, ceniza gris en medio, verde selva abajo
    const c = new THREE.Color().lerpColors(new THREE.Color("#3e5a2c"), new THREE.Color("#6a6058"), Math.min(1, h * 2.2)).lerp(new THREE.Color("#2e2724"), Math.max(0, h - 0.6) * 2);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
};

// textura de bocanada de humo (coliflor suave), generada una vez
let texHumo: THREE.CanvasTexture | null = null;
export const humo = () => {
  if (texHumo) return texHumo;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  for (let k = 0; k < 60; k++) {
    const a = azar(k + 40) * Math.PI * 2;
    const d = Math.pow(azar(k + 80), 0.7) * 70;
    const x = 128 + Math.cos(a) * d;
    const y = 128 + Math.sin(a) * d;
    const r = 26 + azar(k + 120) * 40;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const l = Math.round(180 + azar(k + 160) * 75);
    gr.addColorStop(0, `rgba(${l},${l},${l},0.55)`);
    gr.addColorStop(1, `rgba(${l},${l},${l},0)`);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  texHumo = new THREE.CanvasTexture(c);
  texHumo.colorSpace = THREE.SRGBColorSpace;
  return texHumo;
};

// columna de ceniza: bocanadas de humo que suben y se abren en hongo; «fuerza» 0..1, «alto» de la columna
export const Ceniza: React.FC<{ f: number; base: V3; fuerza: number; alto?: number; color?: string; n?: number }> = ({ f, base, fuerza, alto = 26, color = "#5c5654", n = 150 }) => {
  if (fuerza <= 0) return null;
  const tex = humo();
  const c0 = new THREE.Color(color);
  return (
    <group position={base}>
      {Array.from({ length: n }, (_, i) => {
        const t = ((f * (0.22 + azar(i) * 0.18) + azar(i + 3) * 100) % 100) / 100;
        const y = t * alto * fuerza;
        // la columna sube estrecha y arriba se abre como un hongo
        const abre = (t < 0.7 ? t * 2.5 : 1.75 + (t - 0.7) * 30) * fuerza;
        const r = (1.6 + t * 5.5 + azar(i + 9) * 2) * (0.5 + 0.5 * fuerza);
        const a = i * 2.4 + t * 1.5;
        const brasa = Math.max(0, 1 - t * 7);
        const col = c0.clone().multiplyScalar(0.7 + azar(i + 11) * 0.6 + t * 0.4).lerp(new THREE.Color("#ff6a20"), brasa * 0.8);
        const op = Math.min(1, t * 12) * (t > 0.9 ? (1 - t) * 10 : 1) * 0.95;
        return (
          <sprite key={i} position={[Math.cos(a) * abre + (azar(i + 1) - 0.5) * 1.5, y, Math.sin(a) * abre + (azar(i + 2) - 0.5) * 1.5]} scale={[r * 2.2, r * 2.2, 1]}>
            <spriteMaterial map={tex} color={col} transparent opacity={op} depthWrite={false} rotation={azar(i + 5) * 6.28 + t} toneMapped={brasa < 0.2} fog />
          </sprite>
        );
      })}
    </group>
  );
};

const Lava: React.FC<{ f: number; fuerza: number }> = ({ f, fuerza }) => {
  const rios = useMemo(
    () =>
      [0.3, 1.9, 3.5, 5.0].map((a, i) => {
        const pts = Array.from({ length: 12 }, (_, j) => {
          const h = 1 - j / 11;
          const r = 1.9 + (1 - h) * 12.5 + Math.sin(j + i) * 0.3;
          const aa = a + Math.sin(j * 0.7 + i) * 0.12;
          return new THREE.Vector3(Math.cos(aa) * r, h * 9 - 0.1, Math.sin(aa) * r);
        });
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.22, 8);
      }),
    [],
  );
  if (fuerza <= 0) return null;
  return (
    <>
      {rios.map((g, i) => (
        <mesh key={i} geometry={g} scale={[1, 1, 1]}>
          <meshBasicMaterial color={new THREE.Color("#ff5a14").multiplyScalar(2 + Math.sin(f / 4 + i) * 0.4)} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
};

const Oceano: React.FC<{ f: number; color?: string }> = ({ f, color = "#14567a" }) => {
  const { relieve } = texturaSuelo("arena", "#808080", 60);
  relieve.offset.set(f * 0.001, f * 0.0015);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
      <circleGeometry args={[500, 64]} />
      <meshPhysicalMaterial color={color} roughness={0.12} metalness={0.1} clearcoat={1} normalMap={relieve} normalScale={new THREE.Vector2(0.6, 0.6)} />
    </mesh>
  );
};

// isla con el volcán; erupción 0..1
export const Tambora: React.FC<{ f: number; erupcion: number; ceniza?: number; alto?: number; color?: string }> = ({ f, erupcion, ceniza = erupcion, alto, color }) => {
  const geo = useMemo(geoVolcan, []);
  return (
    <group>
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <cylinderGeometry args={[22, 26, 0.6, 96]} />
        <meshStandardMaterial color="#3a5a2a" roughness={1} />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[25.5, 28, 96]} />
        <meshStandardMaterial color="#d8c8a0" roughness={1} />
      </mesh>
      <mesh geometry={geo} position={[0, 4.95, 0]} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, 9.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.9, 32]} />
        <meshBasicMaterial color={new THREE.Color(erupcion > 0 ? "#ff6a1a" : "#2a2220").multiplyScalar(erupcion > 0 ? 3 : 1)} toneMapped={erupcion <= 0} />
      </mesh>
      {erupcion > 0 && <pointLight position={[0, 11, 0]} color="#ff6a1a" intensity={600 * erupcion} distance={60} />}
      <Lava f={f} fuerza={erupcion} />
      <Ceniza f={f} base={[0, 9.4, 0]} fuerza={ceniza} alto={alto} color={color} />
      {/* selva en la falda */}
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2 + azar(i) * 0.1;
        const r = 16.5 + azar(i + 5) * 5;
        return <Arbol key={i} pos={[Math.cos(a) * r, 0.4, Math.sin(a) * r]} escala={1.2 + azar(i + 7)} color="#2f6a2a" />;
      })}
    </group>
  );
};

const Rayos: React.FC<{ f: number; fuerza: number }> = ({ f, fuerza }) =>
  fuerza <= 0 ? null : (
    <>
      {[0, 1, 2].map((i) => (
        <Rayo3D key={i} f={f} de={[(i - 1) * 4, 22 + i * 3, (i % 2) * 2]} a={[(i - 1) * 1.5, 12, 0]} fuerza={(f + i * 11) % 23 < 4 ? 1 : 0} color="#e8e0ff" grosor={0.12} amp={1.4} semilla={i + 3} />
      ))}
    </>
  );

// Villa Diodati (1816): casa de piedra de dos plantas con tejado a cuatro aguas y ventanas encendidas
const Villa: React.FC = () => (
  <group position={[0, 0, -3]}>
    <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
      <boxGeometry args={[10, 5.2, 6]} />
      <meshStandardMaterial color="#b9b1a0" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.25, 0]} receiveShadow>
      <boxGeometry args={[10.4, 0.5, 6.4]} />
      <meshStandardMaterial color="#7a7468" roughness={1} />
    </mesh>
    <mesh position={[0, 6.4, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.62]} castShadow>
      <coneGeometry args={[7.6, 2.4, 4]} />
      <meshStandardMaterial color="#4a3a34" roughness={0.9} flatShading />
    </mesh>
    {[-3.6, 3.6].map((x) => (
      <mesh key={x} position={[x * 0.7, 7.2, 0]} castShadow>
        <boxGeometry args={[0.5, 1.4, 0.5]} />
        <meshStandardMaterial color="#6a625a" roughness={1} />
      </mesh>
    ))}
    {[1.4, 3.8].map((y) =>
      [-3.8, -1.9, 0, 1.9, 3.8].map((x, k) => {
        const puerta = y < 2 && x === 0;
        const luz = puerta || (k + Math.round(y)) % 3 !== 0;
        return (
          <group key={`${x}-${y}`} position={[x, puerta ? 1.3 : y, 3.01]}>
            <mesh position={[0, 0, -0.005]}>
              <planeGeometry args={[1.05, puerta ? 2.1 : 1.55]} />
              <meshStandardMaterial color="#e8e2d4" roughness={1} />
            </mesh>
            <mesh>
              <planeGeometry args={[0.8, puerta ? 1.9 : 1.3]} />
              <meshBasicMaterial color={new THREE.Color(puerta ? "#5a3a24" : luz ? "#ffb050" : "#1a1a22").multiplyScalar(luz && !puerta ? 1.6 : 1)} toneMapped={!luz || puerta} />
            </mesh>
          </group>
        );
      }),
    )}
  </group>
);

// ---------- la Tierra desde el espacio (Blue Marble NASA) ----------
const Globo3D: React.FC<{ f: number; giro: number; velo: number; frio?: number }> = ({ f, giro, velo, frio = 0 }) => {
  const [mapa, nubes] = useLoader(THREE.TextureLoader, [staticFile("tierra3d/tierra.jpg"), staticFile("mapas/nubes.jpg")]);
  mapa.colorSpace = THREE.SRGBColorSpace;
  const estrellas = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p: number[] = [];
    for (let i = 0; i < 1500; i++) {
      const a = azar(i) * Math.PI * 2;
      const b = Math.acos(2 * azar(i + 0.5) - 1);
      p.push(Math.sin(b) * Math.cos(a) * 25, Math.cos(b) * 25, Math.sin(b) * Math.sin(a) * 25);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    return g;
  }, []);
  return (
    <group>
      <points geometry={estrellas}>
        <pointsMaterial color="#ffffff" size={0.05} fog={false} />
      </points>
      <group rotation={[0.35, giro, 0]}>
        <mesh>
          <sphereGeometry args={[5, 96, 64]} />
          <meshStandardMaterial map={mapa} roughness={0.85} color={new THREE.Color().lerpColors(new THREE.Color("#ffffff"), new THREE.Color("#9ac4ff"), frio)} fog={false} />
        </mesh>
        <mesh rotation={[0, f * 0.0008, 0]}>
          <sphereGeometry args={[5.04, 96, 64]} />
          <meshStandardMaterial color="#ffffff" alphaMap={nubes} transparent opacity={0.55 + 0.3 * velo} depthWrite={false} fog={false} />
        </mesh>
        {/* el velo de azufre: una capa amarillenta que cubre los trópicos y el norte */}
        <mesh>
          <sphereGeometry args={[5.1, 96, 64, 0, Math.PI * 2 * velo + 0.001, 0.5, 1.6]} />
          <meshStandardMaterial color="#e2c272" transparent opacity={0.22 * Math.min(1, velo * 2)} side={THREE.DoubleSide} depthWrite={false} fog={false} />
        </mesh>
      </group>
      <mesh>
        <sphereGeometry args={[5.3, 64, 48]} />
        <meshBasicMaterial color="#5aa8ff" transparent opacity={0.12} side={THREE.BackSide} fog={false} />
      </mesh>
    </group>
  );
};

// ---------- copos y lluvia (3D, alrededor de la cámara) ----------
const Copos3D: React.FC<{ f: number; fuerza: number; centro?: V3; color?: string; n?: number; vel?: number; tam?: number }> = ({ f, fuerza, centro = [0, 0, 0], color = "#ffffff", n = 400, vel = 0.04, tam = 0.05 }) => {
  const geo = useMemo(() => new THREE.SphereGeometry(1, 6, 5), []);
  if (fuerza <= 0) return null;
  return (
    <group position={centro}>
      {Array.from({ length: Math.round(n * fuerza) }, (_, i) => {
        const y = 10 - ((f * (vel + azar(i) * vel) + azar(i + 7) * 10) % 10);
        return (
          <mesh key={i} geometry={geo} scale={tam * (0.6 + azar(i + 2))} position={[(azar(i + 3) - 0.5) * 22 + Math.sin(f / 25 + i) * 0.4, y, (azar(i + 5) - 0.5) * 18]}>
            <meshBasicMaterial color={color} />
          </mesh>
        );
      })}
    </group>
  );
};
const Lluvia3D: React.FC<{ f: number; centro?: V3 }> = ({ f, centro = [0, 0, 0] }) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(0.008, 0.008, 0.6, 4), []);
  return (
    <group position={centro}>
      {Array.from({ length: 500 }, (_, i) => {
        const y = 12 - ((f * 0.5 + azar(i + 7) * 12) % 12);
        return (
          <mesh key={i} geometry={geo} position={[(azar(i + 3) - 0.5) * 24, y, (azar(i + 5) - 0.5) * 20]} rotation={[0, 0, 0.12]}>
            <meshBasicMaterial color="#b8c8e0" transparent opacity={0.5} />
          </mesh>
        );
      })}
    </group>
  );
};

// trigo: espigas que pasan de doradas a marrones y se doblan
const Trigo: React.FC<{ f: number; muerto: number }> = ({ f, muerto }) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(0.012, 0.018, 1, 4), []);
  const esp = useMemo(() => new THREE.SphereGeometry(1, 6, 5), []);
  const color = new THREE.Color().lerpColors(new THREE.Color("#d8b44a"), new THREE.Color("#5a4630"), muerto);
  return (
    <group>
      {Array.from({ length: 1400 }, (_, i) => {
        const x = (azar(i) - 0.5) * 30;
        const z = -azar(i + 1) * 30 + 6;
        const dobla = (0.1 + muerto * 0.9) * (0.6 + azar(i + 2) * 0.6) + Math.sin(f / 12 + x) * 0.06;
        return (
          <group key={i} position={[x, 0, z]} rotation={[dobla, azar(i + 3) * 6, 0]}>
            <mesh geometry={geo} position={[0, 0.5, 0]}>
              <meshStandardMaterial color={color} roughness={1} />
            </mesh>
            <mesh geometry={esp} position={[0, 1.02, 0]} scale={[0.03, 0.09, 0.03]}>
              <meshStandardMaterial color={color} roughness={1} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// draisiana de madera (sin pedales)
const Draisiana: React.FC<{ pos: V3; f: number; giro?: number }> = ({ pos, f, giro = 0 }) => {
  const rueda = (x: number) => (
    <group position={[x, 0.45, 0]} rotation={[0, 0, -f * 0.25]}>
      <mesh castShadow>
        <torusGeometry args={[0.42, 0.035, 10, 40]} />
        <meshStandardMaterial color="#3b2414" roughness={0.7} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.12, 12]} />
        <meshStandardMaterial color="#3b2414" roughness={0.7} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} rotation={[0, 0, (i * Math.PI) / 10]}>
          <boxGeometry args={[0.84, 0.025, 0.025]} />
          <meshStandardMaterial color="#7a4a24" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
  return (
    <group position={pos} rotation={[0, giro, 0]}>
      {rueda(-0.65)}
      {rueda(0.65)}
      <mesh position={[0, 0.86, 0]} castShadow>
        <boxGeometry args={[1.5, 0.09, 0.12]} />
        <meshStandardMaterial color="#8a5a30" roughness={0.6} />
      </mesh>
      <mesh position={[-0.1, 0.96, 0]} castShadow>
        <boxGeometry args={[0.4, 0.08, 0.22]} />
        <meshStandardMaterial color="#6a1e1e" roughness={0.8} />
      </mesh>
      <mesh position={[0.65, 0.68, 0]}>
        <boxGeometry args={[0.05, 0.5, 0.18]} />
        <meshStandardMaterial color="#3b2414" />
      </mesh>
      <mesh position={[0.72, 1.12, 0]} rotation={[0, 0, -0.3]}>
        <cylinderGeometry args={[0.02, 0.02, 0.45, 8]} />
        <meshStandardMaterial color="#3b2414" />
      </mesh>
      <mesh position={[0.78, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.55, 8]} />
        <meshStandardMaterial color="#3b2414" />
      </mesh>
    </group>
  );
};

// ---------- rótulos HTML ----------
const Fogonazo: React.FC<{ f: number; en: number; color?: string }> = ({ f, en, color = "#fff" }) => {
  const o = interpolate(f, [en, en + 2, en + 14], [0, 0.85, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o }} /> : null;
};
const Contador: React.FC<{ f: number; inicio: number; hasta: number; y: number }> = ({ f, inicio, hasta, y }) =>
  f < inicio ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 190, color: ORO, textShadow: "0 8px 0 #1b2a44, 0 0 30px rgba(0,0,0,0.7)" }}>
      {Math.round(interpolate(f, [inicio, inicio + 18], [0, hasta], clamp)).toLocaleString("es-ES")}
    </div>
  );
const Termometro: React.FC<{ nivel: number }> = ({ nivel }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <g transform="translate(170 900)" style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }}>
      <rect x={-28} y={-300} width={56} height={320} rx={28} fill="#f4ecd8" stroke="#1b2a44" strokeWidth={6} />
      <circle cx={0} cy={40} r={52} fill="#f4ecd8" stroke="#1b2a44" strokeWidth={6} />
      <rect x={-14} y={-280 + (1 - nivel) * 260} width={28} height={300 - (1 - nivel) * 260} rx={14} fill={nivel > 0.5 ? "#e53935" : "#2b7fe0"} />
      <circle cx={0} cy={40} r={38} fill={nivel > 0.5 ? "#e53935" : "#2b7fe0"} />
    </g>
  </svg>
);
const Calendario: React.FC<{ f: number; inicio: number }> = ({ f, inicio }) =>
  f < inicio ? null : (
    <div style={{ position: "absolute", left: 70, top: 600, width: 230, borderRadius: 16, overflow: "hidden", background: "#fff", boxShadow: "0 14px 30px rgba(0,0,0,0.5)", transform: `rotate(-5deg) scale(${Math.min(1, (f - inicio) / 8)})`, fontFamily: "Georgia, serif", textAlign: "center" }}>
      <div style={{ background: "#c62828", color: "#fff", fontWeight: 700, fontSize: 40, padding: "8px 0" }}>JUNIO</div>
      <div style={{ fontSize: 110, fontWeight: 700, color: "#1b2a44", lineHeight: 1.1 }}>6</div>
      <div style={{ fontSize: 34, color: "#1b2a44", paddingBottom: 10 }}>1816</div>
    </div>
  );

// ---------- escenas ----------
export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  gancho: ({ f }) => {
    const e = esc.gancho;
    const ex = e.en("exploto");
    const ne = e.en("nevo");
    if (f < ne - 2) {
      const cam = lerp3([0, 6, 75], [0, 9, 52], tramo(f, 0, ne));
      return (
        <AbsoluteFill>
          <Escenario3D camara={cam} mira={[0, 12, 0]} fov={42} cielo={["#14101e", "#8a4a3a"]} niebla="#5a3a3a" sol={{ elevacion: 8, azimut: 200 }} luz={0.6} colorLuz="#ffb48a">
            <Oceano f={f} color="#10303f" />
            <Tambora f={f} erupcion={f >= ex ? 1 : 0.15} ceniza={f >= ex ? tramo(f, ex, ex + 30) : 0} />
            <Rayos f={f} fuerza={f >= ex + 20 ? 1 : 0} />
          </Escenario3D>
          <Fogonazo f={f} en={ex} color="#ffb070" />
          <Linea f={f} inicio={2} texto="1815 · Indonesia" y={560} tam={60} />
          <Titular f={f} inicio={ex} texto="EXPLOTA UN VOLCÁN" y={640} tam={90} />
        </AbsoluteFill>
      );
    }
    const cam = lerp3([0, 1.8, 9], [0, 1.6, 7.5], tramo(f, ne, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D camara={cam} mira={[0, 1.8, 0]} niebla="#dfe6ee" sol={{ elevacion: 45, azimut: 160 }} luz={0.85} colorLuz="#e8f0ff">
          <Suelo tipo="cesped" tam={140} />
          <Hierba n={5000} radio={14} color="#7aa860" />
          <Casa pos={[-3.5, 0, -6]} giro={0.4} pared="#a83a2a" techo="#5a3a2a" />
          <Arbol pos={[3, 0, -4]} escala={1.3} />
          <Arbol pos={[6, 0, -9]} escala={1.6} />
          <Montanas z={-60} color="#8a9aa8" />
          <Copos3D f={f} fuerza={1} centro={[0, 0, 0]} n={700} />
        </Escenario3D>
        <Linea f={f} inicio={ne} texto="Al año siguiente, en verano…" y={560} tam={56} />
        <Titular f={f} inicio={ne + 4} texto="NEVÓ" y={640} tam={150} />
        <Caja f={f} inicio={ne + 12} texto="al otro lado del mundo" y={850} tam={46} fondo="#2b6cd9" giro={-3} />
      </AbsoluteFill>
    );
  },

  tambora: ({ f }) => {
    const e = esc.tambora;
    const a = lerp(-0.4, 0.5, tramo(f, 0, e.dur));
    const d = lerp(70, 50, tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D camara={[Math.sin(a) * d, 14, Math.cos(a) * d]} mira={[0, 9, 0]} fov={42} niebla="#b8c4cc" sol={{ elevacion: 30, azimut: 140 }}>
          <Oceano f={f} />
          <Tambora f={f} erupcion={1} ceniza={0.8} />
        </Escenario3D>
        <Linea f={f} inicio={e.en("Sumbawa:")} texto="Isla de Sumbawa · Indonesia" y={560} tam={52} />
        <Titular f={f} inicio={e.en("Tambora,")} texto="TAMBORA" y={1200} tam={124} />
        <Caja f={f} inicio={e.en("grande")} texto="La mayor erupción registrada" y={1360} x={540} fondo="#d6283c" tam={42} giro={-2} />
      </AbsoluteFill>
    );
  },

  explosion: ({ f }) => {
    const e = esc.explosion;
    const ex = e.en("explosion");
    const onda = tramo(f, ex, e.dur);
    const temblor = f >= ex && f < ex + 20 ? (random(`t${f}`) - 0.5) * 1.5 : 0;
    return (
      <AbsoluteFill>
        <Escenario3D camara={[temblor, 26 + temblor, 85]} mira={[0, 6, 0]} fov={45} cielo={["#3a3440", "#c8987a"]} niebla="#8a7a74" sol={{ elevacion: 20, azimut: 200 }} luz={0.8}>
          <Oceano f={f} />
          <Tambora f={f} erupcion={1} ceniza={1} alto={32} />
          {onda > 0 && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
              <ringGeometry args={[28 + onda * 140, 31 + onda * 140, 128]} />
              <meshBasicMaterial color="#fff6e0" transparent opacity={0.8 * (1 - onda)} />
            </mesh>
          )}
          <Rayos f={f} fuerza={1} />
        </Escenario3D>
        <Fogonazo f={f} en={ex} />
        <Titular f={f} inicio={e.en("kilometros")} texto="+2.000 KM" y={1200} tam={124} />
        <Caja f={f} inicio={e.en("distancia.")} texto="Se oyó hasta en Sumatra" y={1360} x={540} tam={42} giro={-2} />
      </AbsoluteFill>
    );
  },

  muertos: ({ f }) => {
    const e = esc.muertos;
    const cam = lerp3([2, 2.2, 12], [0.5, 1.8, 8.5], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D camara={cam} mira={[0, 1.5, 0]} cielo={["#2a2626", "#6a5a50"]} niebla="#5a524c" sol={{ elevacion: 20, azimut: 200 }} luz={0.45} colorLuz="#ffc8a0">
          <Suelo tipo="liso" color="#8a8580" tam={140} />
          {[[-4, -3, 0.3], [3, -5, -0.4], [-1, -10, 0.1], [6, -11, -0.2], [-7, -9, 0.6]].map(([x, z, g], i) => (
            <Casa key={i} pos={[x, 0, z]} giro={g} pared="#9a9088" techo="#6a6460" />
          ))}
          {[[-6, 1], [5, 0], [8, -6]].map(([x, z], i) => (
            <Arbol key={i} pos={[x, 0, z]} escala={1.3} color="#6a6a5a" />
          ))}
          <group position={[0, 0, -60]} scale={0.9}>
            <Tambora f={f} erupcion={1} ceniza={1} />
          </group>
          <Copos3D f={f} fuerza={1} color="#9a948e" n={500} vel={0.02} />
        </Escenario3D>
        <Contador f={f} inicio={e.en("diez")} hasta={10000} y={600} />
        <Caja f={f} inicio={e.en("diez") + 6} texto="muertos al instante" y={840} tam={52} fondo="#1b2a44" />
        <Caja f={f} inicio={e.en("hambre")} texto="+ decenas de miles por el hambre" y={1000} fondo="#d6283c" tam={44} giro={-2} />
      </AbsoluteFill>
    );
  },

  azufre: ({ f }) => {
    const e = esc.azufre;
    const sube = tramo(f, e.en("lanzo"), e.dur);
    return (
      <AbsoluteFill>
        <Escenario3D camara={[0, lerp(14, 30, sube), 95]} mira={[0, lerp(14, 40, sube), 0]} fov={50} niebla="#a8b8c8" sol={{ elevacion: 35, azimut: 140 }}>
          <Oceano f={f} />
          <Tambora f={f} erupcion={1} ceniza={1} alto={30 + 30 * sube} />
          {/* capa de azufre que se extiende arriba */}
          <mesh position={[0, 58, 0]} scale={[1 + sube * 6, 1, 1 + sube * 3]}>
            <sphereGeometry args={[12, 32, 16]} />
            <meshStandardMaterial color="#d8c47a" transparent opacity={0.6 * sube} roughness={1} />
          </mesh>
        </Escenario3D>
        {f >= e.en("estratosfera.") && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <line x1={0} y1={760} x2={1080} y2={760} stroke="#fff" strokeWidth={5} strokeDasharray="22 14" opacity={0.85} />
          </svg>
        )}
        <Caja f={f} inicio={e.en("estratosfera.")} texto="ESTRATOSFERA" y={690} tam={44} fondo="#1b2a44" />
        <Titular f={f} inicio={e.en("invisible:")} texto="LO INVISIBLE" y={1200} tam={110} />
        <Caja f={f} inicio={e.en("azufre")} texto="Millones de toneladas de azufre" y={1360} x={540} fondo="#a08a1a" tam={40} giro={-2} />
      </AbsoluteFill>
    );
  },

  nube: ({ f }) => {
    const e = esc.nube;
    const velo = tramo(f, 0, e.en("planeta") + 20);
    return (
      <AbsoluteFill>
        <Escenario3D camara={[0, 0, 17]} mira={[0, 0, 0]} fov={40} cielo={["#000000", "#03050c"]} niebla="#000000" sol={{ elevacion: 15, azimut: 120 }} luz={1.1}>
          <Globo3D f={f} giro={lerp(-2.1, -0.4, tramo(f, 0, e.dur))} velo={velo} />
        </Escenario3D>
        <AbsoluteFill style={{ background: `rgba(10,10,20,${0.4 * tramo(f, e.en("sol."), e.dur)})` }} />
        <Titular f={f} inicio={e.en("vuelta")} texto="LA VUELTA AL MUNDO" y={1300} tam={84} />
      </AbsoluteFill>
    );
  },

  nieve: ({ f }) => {
    const e = esc.nieve;
    const ne = e.en("nevo");
    const blanco = tramo(f, ne - 4, ne + 30);
    const cam = lerp3([0, 2, 10], [-1, 1.7, 7], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D camara={cam} mira={[0, 1.6, -2]} niebla="#d8e0e8" sol={{ elevacion: 35, azimut: 150 }} luz={0.8} colorLuz="#e8f0ff">
          <Suelo tipo="cesped" tam={140} />
          <Hierba n={5000} radio={14} color="#7aa860" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
            <planeGeometry args={[160, 160]} />
            <meshStandardMaterial color="#f4f8ff" transparent opacity={0.9 * blanco} roughness={0.9} />
          </mesh>
          <Casa pos={[-3, 0, -7]} giro={0.3} pared="#a83a2a" techo="#e8eef4" />
          <Casa pos={[4, 0, -12]} giro={-0.4} pared="#f0e8d8" techo="#e8eef4" />
          <Arbol pos={[3, 0, -4]} escala={1.3} />
          <Arbol pos={[-6, 0, -3]} escala={1.5} />
          <Montanas z={-60} color="#c8d0d8" />
          <Copos3D f={f} fuerza={tramo(f, ne - 10, ne + 6)} n={800} />
        </Escenario3D>
        <Calendario f={f} inicio={e.en("junio")} />
        <Titular f={f} inicio={e.en("verano.")} texto="EL AÑO SIN VERANO" y={1200} tam={86} />
        <Caja f={f} inicio={e.en("Estados")} texto="Nieve en Estados Unidos" y={1360} x={540} fondo="#2b6cd9" tam={46} giro={-3} />
      </AbsoluteFill>
    );
  },

  europa: ({ f }) => {
    const e = esc.europa;
    const pa = e.en("pan");
    const muerto = tramo(f, e.en("perdieron"), e.en("perdieron") + 30);
    const cam = lerp3([0, 1.5, 9], [1, 1.3, 6], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D camara={cam} mira={[0, 0.8, -4]} cielo={["#4a5058", "#9aa0a8"]} niebla="#7a8088" sol={{ elevacion: 30, azimut: 160 }} luz={0.55}>
          <Suelo tipo="tierra" color="#5a4a3a" tam={140} />
          <Trigo f={f} muerto={muerto} />
          <Casa pos={[6, 0, -16]} giro={-0.4} pared="#d8c8a8" techo="#6a4a3a" />
          <Montanas z={-60} color="#5a6068" />
          <Lluvia3D f={f} centro={[0, 0, 0]} />
        </Escenario3D>
        {f >= pa && (
          <div style={{ position: "absolute", left: 70, top: 600, padding: "16px 30px", borderRadius: 20, background: "rgba(27,42,68,0.92)", border: `4px solid ${ORO}`, fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 64, color: "#fff" }}>
            🍞 ×{interpolate(f, [pa, pa + 24], [1, 3], clamp).toFixed(1)}
          </div>
        )}
        <Linea f={f} inicio={e.en("Europa")} texto="Europa · 1816" y={540} tam={56} />
        <Sello f={f} inicio={e.en("motines")} texto="Motines" x={620} y={920} tam={84} giro={-8} />
        <Titular f={f} inicio={e.en("cosechas,")} texto="SIN COSECHAS" y={1220} tam={104} />
      </AbsoluteFill>
    );
  },

  frankenstein: ({ f }) => {
    const e = esc.frankenstein;
    const fr = e.en("Frankenstein.");
    const flash = (f % 41 < 3 || (f >= fr && f < fr + 4)) ? 1 : 0;
    const cam = lerp3([7, 3.5, 26], [2, 2.8, 17], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D camara={cam} mira={[0, 3, 0]} cielo={["#05070e", "#1a2236"]} niebla="#141a28" sol={{ elevacion: 30, azimut: 200 }} luz={0.25 + flash * 1.2} colorLuz="#c8d4ff">
          <Suelo tipo="cesped" color="#2a3a2a" tam={140} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 8]}>
            <planeGeometry args={[200, 14]} />
            <meshPhysicalMaterial color="#0c1a2a" roughness={0.1} clearcoat={1} />
          </mesh>
          <Villa />
          <pointLight position={[0, 2.5, 3]} color="#ffb060" intensity={8} distance={8} />
          <Arbol pos={[-6, 0, -1]} escala={1.6} color="#1e3a1e" />
          <Arbol pos={[6, 0, -2]} escala={1.8} color="#1e3a1e" />
          <Montanas z={-50} color="#1a2030" />
          <Rayo3D f={f} de={[-8, 30, -20]} a={[-6, 6, -18]} fuerza={flash} color="#dde4ff" grosor={0.15} amp={2} semilla={7} />
          <Lluvia3D f={f} centro={[0, 0, 6]} />
        </Escenario3D>
        <Linea f={f} inicio={e.en("Suiza,")} texto="Ginebra, Suiza · Villa Diodati" y={540} tam={48} />
        <Caja f={f} inicio={e.en("dieciocho")} texto="Mary Shelley · 18 años" y={1060} tam={48} fondo="#1b2a44" />
        <Titular f={f} inicio={fr} texto="FRANKENSTEIN" y={1200} tam={114} />
      </AbsoluteFill>
    );
  },

  bicicleta: ({ f }) => {
    const e = esc.bicicleta;
    const ma = e.en("maquina");
    const x = lerp(-6, 5, tramo(f, ma - 20, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D camara={[x * 0.6 + 1.5, 1.6, 6.2]} mira={[x * 0.9, 0.9, 0]} niebla="#c8ccd0" sol={{ elevacion: 25, azimut: 150 }} luz={0.75}>
          <Suelo tipo="cesped" color="#7a8a52" tam={140} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
            <planeGeometry args={[200, 2.4]} />
            <meshStandardMaterial color="#8a7458" roughness={1} />
          </mesh>
          <Draisiana pos={[x, 0, 0]} f={f} />
          {Array.from({ length: 12 }, (_, i) => (
            <Arbol key={i} pos={[-14 + i * 3, 0, -7 - azar(i) * 4]} escala={1.1 + azar(i + 3) * 0.6} />
          ))}
          <Montanas z={-60} color="#7a8a80" />
        </Escenario3D>
        <Linea f={f} inicio={e.en("historiadores")} texto="Según algunos historiadores…" y={540} tam={50} />
        <Sello f={f} inicio={e.en("avena")} texto="Sin avena" x={540} y={760} tam={70} giro={-6} />
        <Titular f={f} inicio={e.en("bicicleta:")} texto="¿LA BICICLETA?" y={1200} tam={104} />
        <Caja f={f} inicio={ma} texto="Drais · Mannheim · 1817" y={1360} x={540} tam={42} fondo="#d9773a" giro={-2} />
      </AbsoluteFill>
    );
  },

  enfriado: ({ f }) => {
    const e = esc.enfriado;
    const frio = tramo(f, e.en("enfrio"), e.en("enfrio") + 24);
    return (
      <AbsoluteFill>
        <Escenario3D camara={[0, 0, 17]} mira={[0, 0, 0]} fov={40} cielo={["#000000", "#03050c"]} niebla="#000000" sol={{ elevacion: 15, azimut: 120 }} luz={1.1 - 0.3 * frio}>
          <Globo3D f={f + 500} giro={lerp(-0.4, 0.6, tramo(f, 0, e.dur))} velo={1} frio={frio} />
        </Escenario3D>
        <AbsoluteFill style={{ background: `rgba(60,130,255,${0.25 * frio})` }} />
        <Termometro nivel={interpolate(frio, [0, 1], [0.75, 0.3])} />
        <Linea f={f} inicio={0} texto="Un solo volcán" y={560} tam={64} />
        <Titular f={f} inicio={e.en("enfrio")} texto="ENFRIÓ EL PLANETA" y={1220} tam={92} />
      </AbsoluteFill>
    );
  },

  final: ({ f }) => {
    const e = esc.final;
    const ta = e.en("A:");
    const tb = e.en("B:");
    const tco = e.en("Comenta");
    const ts = e.en("sigueme");
    return (
      <AbsoluteFill>
        <Escenario3D camara={[lerp(-10, 10, tramo(f, 0, e.dur)), 10, 80]} mira={[0, 12, 0]} fov={42} cielo={["#14101e", "#8a4a3a"]} niebla="#5a3a3a" sol={{ elevacion: 8, azimut: 200 }} luz={0.6} colorLuz="#ffb48a">
          <Oceano f={f} color="#10303f" />
          <Tambora f={f} erupcion={1} ceniza={1} />
        </Escenario3D>
        <AbsoluteFill style={{ background: "rgba(10,16,30,0.45)" }} />
        <Titular f={f} inicio={0} texto="¿QUÉ TE SORPRENDIÓ MÁS?" y={500} tam={66} />
        <Opcion f={f} inicio={ta} letra="A" texto="La nieve en verano" color="#2b6cd9" y={780} marcada={f > tco && Math.floor(f / 12) % 2 === 0} />
        <Opcion f={f} inicio={tb} letra="B" texto="Frankenstein" color="#c62828" y={980} marcada={f > tco && Math.floor(f / 12) % 2 === 1} />
        <Caja f={f} inicio={tco} texto="Comenta A o B" y={1190} x={420} tam={60} fondo="#d6283c" giro={-2} />
        {f > ts && (
          <div style={{ position: "absolute", left: 420, top: 1310, transform: `translateX(-50%) scale(${Math.min(1, (f - ts) / 8)})`, padding: "18px 44px", borderRadius: 60, background: f > ts + 8 ? "#2a3550" : "#c62828", color: "#fff", fontFamily: "system-ui, sans-serif", fontWeight: 900, fontSize: 52, whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.5)" }}>
            {f > ts + 8 ? "SIGUIENDO ✓" : "SEGUIR"}
          </div>
        )}
      </AbsoluteFill>
    );
  },
});
