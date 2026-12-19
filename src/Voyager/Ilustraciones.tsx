// «Voyager 1: la nave que lleva casi 50 años alejándose de la Tierra» en 3D (motor src/comun/Mundo3D.tsx).
// El avatar va abajo a la derecha (ReelBase): aquí no se dibuja; los rótulos van de y 480 hacia abajo y dejan libre
// la esquina x > 720, y > 1420.
// La sonda: la antena grande mira a +z; el cuerpo (decágono) detrás; brazos de RTG (+x), ciencia (−x) y magnetómetro.
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate } from "remotion";
import * as THREE from "three";
import { Dibujo } from "../comun/tipos";
import { azar, Escenario3D, lerp, lerp3, Suelo, tramo, V3 } from "../comun/Mundo3D";
import { Caja, Linea, SANS, Sello, Titular } from "../comun/PiezasNapoleon";
import { Opcion } from "../Desierto/Ilustraciones";
import { humo } from "../Tambora/Ilustraciones";
import { Llama, Palo } from "../Apolo/Ilustraciones";
import { Espacio } from "../Apolo13/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- texturas ----------
const texCache: Record<string, THREE.CanvasTexture> = {};
const lienzo = (clave: string, w: number, h: number, dibuja: (g: CanvasRenderingContext2D) => void) => {
  if (texCache[clave]) return texCache[clave];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  dibuja(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache[clave] = t;
  return t;
};
// bandas de un planeta gigante (con ruido para que ondulen) y, si se pide, la Gran Mancha Roja
const texBandas = (clave: string, paleta: string[], mancha: boolean) =>
  lienzo(clave, 1024, 512, (g) => {
    const cols = paleta.map((c) => new THREE.Color(c));
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 1024; x += 4) {
        const ond = Math.sin(x * 0.012 + y * 0.05) * 4 + Math.sin(x * 0.031 + y * 0.11) * 2;
        const b = ((y + ond) / 512) * 18;
        const k = Math.floor(b) % cols.length;
        const c = cols[(k + cols.length) % cols.length].clone().multiplyScalar(0.92 + azar(Math.floor(b) * 7.1) * 0.16);
        g.fillStyle = `#${c.getHexString()}`;
        g.fillRect(x, y, 4, 1);
      }
    }
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(255,255,255,${azar(i) * 0.08})`;
      g.beginPath();
      g.ellipse(azar(i + 1) * 1024, azar(i + 2) * 512, 10 + azar(i + 3) * 40, 2 + azar(i + 4) * 5, 0, 0, Math.PI * 2);
      g.fill();
    }
    if (mancha) {
      g.fillStyle = "#b5532e";
      g.beginPath();
      g.ellipse(640, 330, 46, 22, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "rgba(240,200,160,0.6)";
      g.lineWidth = 4;
      g.stroke();
    }
  });
// halo radial (sol, brillos)
const texHalo = () =>
  lienzo("halo", 256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.15, "rgba(255,240,200,0.8)");
    gr.addColorStop(0.45, "rgba(255,200,120,0.18)");
    gr.addColorStop(1, "rgba(255,180,100,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
  });
// lámina dorada y negra del cuerpo
const texCuerpo = () =>
  lienzo("cuerpo", 256, 128, (g) => {
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i % 3 === 0 ? "#c8923a" : i % 3 === 1 ? "#1c1c1e" : "#8e8f91";
      g.fillRect(i * 25.6, 0, 25.6, 128);
    }
    for (let i = 0; i < 300; i++) {
      g.fillStyle = `rgba(255,230,160,${azar(i) * 0.15})`;
      g.fillRect(azar(i + 1) * 256, azar(i + 2) * 128, 6, 2);
    }
  });
// tapa del disco de oro (los dibujos grabados: el púlsar, el hidrógeno y cómo reproducirlo)
const texDisco = () =>
  lienzo("disco", 512, 512, (g) => {
    const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256);
    gr.addColorStop(0, "#f6d97a");
    gr.addColorStop(1, "#b8862a");
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(90,60,10,0.85)";
    g.lineWidth = 3;
    // disco con su aguja
    g.beginPath();
    g.arc(150, 170, 80, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(150, 170, 12, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(240, 120);
    g.lineTo(180, 180);
    g.stroke();
    // vista lateral
    g.strokeRect(70, 290, 160, 10);
    // mapa de púlsares
    for (let i = 0; i < 14; i++) {
      const a = azar(i) * Math.PI * 2;
      const l = 60 + azar(i + 1) * 90;
      g.beginPath();
      g.moveTo(150, 410);
      g.lineTo(150 + Math.cos(a) * l, 410 + Math.sin(a) * l * 0.6);
      g.stroke();
    }
    // átomo de hidrógeno
    for (const x of [340, 420]) {
      g.beginPath();
      g.arc(x, 410, 22, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.arc(x, 410, 4, 0, Math.PI * 2);
      g.fill();
    }
    // forma de onda de las imágenes
    for (let k = 0; k < 6; k++) {
      g.beginPath();
      g.moveTo(320, 120 + k * 24);
      for (let x = 0; x < 140; x += 8) g.lineTo(320 + x, 120 + k * 24 + (x % 16 ? -6 : 6));
      g.stroke();
    }
    g.beginPath();
    g.arc(256, 256, 250, 0, Math.PI * 2);
    g.stroke();
  });
// franjas de cohete (blancas y negras)
const texCohete = () =>
  lienzo("cohete", 64, 256, (g) => {
    g.fillStyle = "#f2f2ee";
    g.fillRect(0, 0, 64, 256);
    g.fillStyle = "#1d1d1f";
    for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 64, 16);
  });

// ---------- la sonda ----------
const Voyager: React.FC<{ pos?: V3; rot?: V3; escala?: number; plataforma?: number; senal?: number; f?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], escala = 1, plataforma = 0, senal = 0, f = 0 }) => {
  const plato = useMemo(() => {
    const p: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const r = (i / 24) * 1.83;
      p.push(new THREE.Vector2(r, (r * r) / 4.8));
    }
    return new THREE.LatheGeometry(p, 64);
  }, []);
  return (
    <group position={pos} rotation={rot} scale={escala}>
      {/* antena de alta ganancia (3,7 m) */}
      <mesh geometry={plato} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#f1f0ea" roughness={0.45} metalness={0.1} side={THREE.DoubleSide} />
      </mesh>
      {[0, 1, 2].map((k) => {
        const a = (k / 3) * Math.PI * 2;
        return <Palo key={k} de={[Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0.48]} a={[0, 0, 1.35]} r={0.02} color="#d9d6cc" />;
      })}
      <mesh position={[0, 0, 1.38]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.06, 20]} />
        <meshStandardMaterial color="#e4e2da" roughness={0.4} />
      </mesh>
      {/* cuerpo de diez caras */}
      <mesh position={[0, 0, -0.35]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.92, 0.92, 0.46, 10]} />
        <meshStandardMaterial map={texCuerpo()} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, -0.75]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.35, 0.5, 0.4, 16]} />
        <meshStandardMaterial color="#2a2a2c" roughness={0.6} />
      </mesh>
      {/* disco de oro en un costado del cuerpo */}
      <group position={[0.93, 0.05, -0.35]} rotation={[0, 0, Math.PI / 2]}>
        <mesh>
          <cylinderGeometry args={[0.16, 0.16, 0.02, 40]} />
          <meshStandardMaterial color="#d7a53a" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
      {/* brazo de los generadores de plutonio (RTG) */}
      <Palo de={[0.85, -0.25, -0.5]} a={[3.4, -0.75, -0.6]} r={0.035} color="#bdbdbd" />
      {[0, 1, 2].map((k) => {
        const x = 2.35 + k * 0.42;
        const y = -0.54 - k * 0.083;
        return (
          <group key={k} position={[x, y, -0.58]} rotation={[0, 0, Math.PI / 2 - 0.2]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.2, 0.2, 0.36, 16]} />
              <meshStandardMaterial color="#3b3b3e" metalness={0.5} roughness={0.5} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((a) => (
              <mesh key={a} rotation={[0, (a * Math.PI) / 3, 0]} position={[0, 0, 0]}>
                <boxGeometry args={[0.62, 0.34, 0.015]} />
                <meshStandardMaterial color="#4a4a4e" metalness={0.5} roughness={0.5} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* brazo de ciencia con la plataforma de las cámaras (gira) */}
      <Palo de={[-0.85, -0.2, -0.5]} a={[-2.6, -0.45, -0.5]} r={0.035} color="#bdbdbd" />
      <group position={[-2.7, -0.45, -0.5]} rotation={[0, plataforma, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.45, 0.4, 0.4]} />
          <meshStandardMaterial color="#c8923a" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[-0.12, 0.25, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.55, 16]} />
          <meshStandardMaterial color="#1e1e20" roughness={0.4} />
        </mesh>
        <mesh position={[0.12, 0.25, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.35, 16]} />
          <meshStandardMaterial color="#1e1e20" roughness={0.4} />
        </mesh>
        <mesh position={[0.12, -0.1, 0.25]}>
          <boxGeometry args={[0.2, 0.18, 0.2]} />
          <meshStandardMaterial color="#d9d6cc" roughness={0.5} />
        </mesh>
      </group>
      {/* brazo del magnetómetro (13 m) y antenas de ondas de plasma (10 m) */}
      <Palo de={[-0.4, 0.7, -0.6]} a={[-9, 7.5, -1.6]} r={0.022} color="#cfcfcf" />
      <mesh position={[-9, 7.5, -1.6]}>
        <boxGeometry args={[0.15, 0.15, 0.15]} />
        <meshStandardMaterial color="#d0d0d0" />
      </mesh>
      {[-1, 1].map((l) => (
        <Palo key={l} de={[0, -0.6, -0.7]} a={[l * 3.2, -7.5, -3]} r={0.012} color="#dedede" />
      ))}
      {/* señal: anillos que salen de la antena */}
      {senal > 0 &&
        Array.from({ length: 6 }, (_, i) => {
          const t = ((f * 0.02 + i / 6) % 1);
          return (
            <mesh key={i} position={[0, 0, 1.6 + t * 22]}>
              <torusGeometry args={[1.6 + t * 4, 0.04 + t * 0.06, 8, 64]} />
              <meshBasicMaterial color="#7fd4ff" transparent opacity={(1 - t) * 0.8 * senal} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          );
        })}
    </group>
  );
};

// ---------- cuerpos celestes ----------
const Planeta: React.FC<{ pos: V3; r: number; tex: THREE.Texture; giro?: number; incl?: number }> = ({ pos, r, tex, giro = 0, incl = 0 }) => (
  <mesh position={pos} rotation={[incl, giro, 0]}>
    <sphereGeometry args={[r, 96, 64]} />
    <meshStandardMaterial map={tex} roughness={1} fog={false} />
  </mesh>
);
const Jupiter: React.FC<{ pos: V3; r: number; giro?: number }> = ({ pos, r, giro }) => (
  <Planeta pos={pos} r={r} giro={giro} incl={0.05} tex={texBandas("jupiter", ["#e9dcc4", "#c99f74", "#f1e7d4", "#a8774e", "#e3cfa8", "#8f6a4a", "#efe2c8"], true)} />
);
const Saturno: React.FC<{ pos: V3; r: number; giro?: number }> = ({ pos, r, giro = 0 }) => (
  <group position={pos} rotation={[0.45, giro, 0.15]}>
    <Planeta pos={[0, 0, 0]} r={r} tex={texBandas("saturno", ["#e8d6a8", "#d6bf8a", "#efe0b8", "#c9ad78", "#e2cf9e"], false)} />
    {Array.from({ length: 36 }, (_, i) => {
      const r1 = r * (1.24 + i * 0.03);
      const hueco = i >= 22 && i <= 23; // división de Cassini
      const brillo = i < 8 ? 0.35 : i < 22 ? 0.85 : 0.6;
      return (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r1, r1 + r * 0.03, 160]} />
          <meshStandardMaterial color={new THREE.Color("#e6d3a8").multiplyScalar(0.8 + azar(i) * 0.3)} transparent opacity={hueco ? 0.05 : brillo * (0.7 + azar(i + 3) * 0.3)} side={THREE.DoubleSide} roughness={1} fog={false} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);
const Sol: React.FC<{ pos: V3; r?: number; halo?: number }> = ({ pos, r = 6, halo = 1 }) => (
  <group position={pos}>
    <mesh>
      <sphereGeometry args={[r, 32, 20]} />
      <meshBasicMaterial color="#fff6dc" toneMapped={false} fog={false} />
    </mesh>
    <sprite scale={[r * 14 * halo, r * 14 * halo, 1]}>
      <spriteMaterial map={texHalo()} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} fog={false} />
    </sprite>
  </group>
);
// la Vía Láctea: estrellas apretadas en una banda con nubes de color
const ViaLactea: React.FC<{ inclinacion?: number }> = ({ inclinacion = 0.9 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p: number[] = [];
    const c: number[] = [];
    for (let i = 0; i < 9000; i++) {
      const a = azar(i) * Math.PI * 2;
      const lat = (azar(i + 0.3) + azar(i + 0.6) + azar(i + 0.9) - 1.5) * 0.18;
      const R = 1150;
      p.push(Math.cos(a) * Math.cos(lat) * R, Math.sin(lat) * R, Math.sin(a) * Math.cos(lat) * R);
      const k = azar(i + 0.4);
      const col = new THREE.Color(k > 0.7 ? "#ffd9b0" : k > 0.4 ? "#ffffff" : "#bcd0ff");
      c.push(col.r, col.g, col.b);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
    return g;
  }, []);
  const tx = humo();
  return (
    <group rotation={[inclinacion, 0.3, 0.4]}>
      <points geometry={geo}>
        <pointsMaterial vertexColors size={1.3} sizeAttenuation={false} fog={false} transparent opacity={0.85} />
      </points>
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2;
        return (
          <sprite key={i} position={[Math.cos(a) * 1100, (azar(i) - 0.5) * 60, Math.sin(a) * 1100]} scale={[260, 140, 1]}>
            <spriteMaterial map={tx} color={i % 3 ? "#6b5aa8" : "#b08a6a"} transparent opacity={0.13} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
          </sprite>
        );
      })}
    </group>
  );
};
// la burbuja del Sol (heliosfera): borde que brilla de lado
const Burbuja: React.FC<{ r: number }> = ({ r }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { color: { value: new THREE.Color("#5f8cff") } },
        vertexShader: "varying vec3 n; varying vec3 v; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); n = normalize(normalMatrix*normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",
        fragmentShader: "uniform vec3 color; varying vec3 n; varying vec3 v; void main(){ float a = pow(1.0 - abs(dot(n, v)), 3.0); gl_FragColor = vec4(color * a * 1.4, a); }",
      }),
    [],
  );
  return (
    <mesh scale={[1.25, 1, 1]}>
      <sphereGeometry args={[r, 64, 48]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
};

// ---------- el cohete Titan IIIE-Centauro en la plataforma ----------
const Cohete: React.FC<{ f: number; y: number; fuego: number }> = ({ f, y, fuego }) => (
  <group position={[0, y, 0]}>
    <mesh position={[0, 22, 0]} castShadow>
      <cylinderGeometry args={[1.5, 1.5, 36, 24]} />
      <meshStandardMaterial color="#d7d4cc" roughness={0.5} metalness={0.3} />
    </mesh>
    <mesh position={[0, 44, 0]} castShadow>
      <cylinderGeometry args={[2.1, 1.5, 9, 24]} />
      <meshStandardMaterial color="#eceae4" roughness={0.4} metalness={0.4} />
    </mesh>
    <mesh position={[0, 52, 0]} castShadow>
      <coneGeometry args={[2.1, 7, 24]} />
      <meshStandardMaterial color="#eceae4" roughness={0.4} metalness={0.4} />
    </mesh>
    {[-1, 1].map((l) => (
      <group key={l} position={[l * 3.1, 0, 0]}>
        <mesh position={[0, 14, 0]} castShadow>
          <cylinderGeometry args={[1.55, 1.55, 26, 24]} />
          <meshStandardMaterial map={texCohete()} roughness={0.6} />
        </mesh>
        <mesh position={[0, 29.5, 0]} castShadow>
          <coneGeometry args={[1.55, 5, 24]} />
          <meshStandardMaterial color="#f2f2ee" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[1.0, 1.4, 1.6, 20, 1, true]} />
          <meshStandardMaterial color="#3a3836" side={THREE.DoubleSide} />
        </mesh>
        <Llama f={f + l * 7} fuerza={fuego} y={-0.4} r={1.4} largo={16} />
      </group>
    ))}
  </group>
);
const Humareda: React.FC<{ f: number; fuerza: number }> = ({ f, fuerza }) => {
  if (fuerza <= 0) return null;
  const tex = humo();
  return (
    <group>
      {Array.from({ length: 90 }, (_, i) => {
        const t = (f * (0.012 + azar(i) * 0.01) + azar(i + 3)) % 1;
        const a = azar(i + 1) * Math.PI * 2;
        const r = 4 + t * 40;
        return (
          <sprite key={i} position={[Math.cos(a) * r, 2 + t * 10 + azar(i + 2) * 4, Math.sin(a) * r * 0.6]} scale={[8 + t * 22, 8 + t * 22, 1]}>
            <spriteMaterial map={tex} color={new THREE.Color("#f4efe6").multiplyScalar(0.8 + azar(i + 5) * 0.2)} transparent opacity={(1 - t) * 0.85 * fuerza} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

// ---------- piezas HTML ----------
// «Un punto azul pálido»: recreación de la foto (rayos de luz dispersa y la Tierra en un píxel)
const PuntoAzul: React.FC<{ f: number; marca: number; dur: number }> = ({ f, marca, dur }) => {
  const z = interpolate(f, [0, dur], [1, 2.2], clamp);
  const anillo = interpolate(f, [marca, marca + 10], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#030304", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 540, top: 1000, width: 0, height: 0, transform: `scale(${z})` }}>
        {[
          ["#7a4a2a", 0.55, -260, 170],
          ["#4f5f7a", 0.35, -70, 120],
          ["#9a6a3a", 0.5, 120, 200],
          ["#6a5070", 0.3, 330, 110],
        ].map(([c, o, x, w], i) => (
          <div key={i} style={{ position: "absolute", left: (x as number) - 1000, top: -1400, width: w as number, height: 2800, background: `linear-gradient(90deg, transparent, ${c}, transparent)`, opacity: o as number, transform: "rotate(-14deg)", filter: "blur(6px)" }} />
        ))}
        {Array.from({ length: 40 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: (azar(i) - 0.5) * 1400, top: (azar(i + 1) - 0.5) * 2200, width: 2, height: 2, background: "#888", opacity: 0.6 }} />
        ))}
        <div style={{ position: "absolute", left: 138, top: -4, width: 7, height: 7, borderRadius: 4, background: "#cfe3ff", boxShadow: "0 0 10px #9cc8ff" }} />
        {anillo > 0 && <div style={{ position: "absolute", left: 141 - 40, top: -1 - 40, width: 80, height: 80, borderRadius: 40, border: `4px solid rgba(255,220,90,${anillo})`, transform: `scale(${2 - anillo})` }} />}
      </div>
      <div style={{ position: "absolute", left: 60, top: 1360, fontFamily: SANS, color: "rgba(255,255,255,0.5)", fontSize: 26 }}>Recreación de «Un punto azul pálido» (NASA, 1990)</div>
    </AbsoluteFill>
  );
};
const Reloj: React.FC<{ f: number; inicio: number; fin: number; y: number }> = ({ f, inicio, fin, y }) => {
  if (f < inicio) return null;
  const min = Math.round(interpolate(f, [inicio, fin], [0, 23 * 60 + 50], clamp));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, color: "#fff", textShadow: "0 8px 24px rgba(0,0,0,0.85)" }}>
      <div style={{ fontFamily: SANS, fontSize: 38, letterSpacing: 3, color: "#7fd4ff" }}>📡 LA SEÑAL TARDA</div>
      <div style={{ fontSize: 130 }}>
        {Math.floor(min / 60)} h {String(min % 60).padStart(2, "0")} min
      </div>
    </div>
  );
};
const INSTRUMENTOS = ["Cámaras", "Infrarrojo", "Ultravioleta", "Fotopolarímetro", "Plasma", "Radioastronomía", "Rayos cósmicos", "Partículas", "Magnetómetro", "Ondas de plasma"];
const Instrumentos: React.FC<{ f: number; inicio: number; fin: number }> = ({ f, inicio, fin }) => {
  if (f < inicio - 10) return null;
  const apagados = Math.floor(interpolate(f, [inicio, fin], [0, 7], clamp));
  const o = interpolate(f, [inicio - 10, inicio], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 60, top: 590, width: 960, opacity: o, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontFamily: SANS }}>
      {INSTRUMENTOS.map((n, i) => {
        const off = i < apagados;
        return (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 14, background: "rgba(8,12,24,0.8)", border: "2px solid rgba(255,255,255,0.2)" }}>
            <div style={{ width: 28, height: 28, borderRadius: 14, background: off ? "#333" : "#4cff7a", boxShadow: off ? undefined : "0 0 14px #4cff7a" }} />
            <div style={{ color: off ? "#777" : "#fff", fontWeight: 800, fontSize: 34, textDecoration: off ? "line-through" : undefined }}>{n}</div>
          </div>
        );
      })}
    </div>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  // 1. Gancho: la Voyager 1 se aleja, con el Sol muy lejos detrás
  gancho: ({ f }) => {
    const e = esc.gancho;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([7, 3, 9], [5, 1.5, 12], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[-1, 0, 0]} fov={44} sol={{ elevacion: 5, azimut: 10 }}>
          <ViaLactea />
          <Sol pos={[-200, -40, -700]} r={2} halo={1.4} />
          <Voyager rot={[0.1, 2.4 + t * 0.15, 0]} />
        </Espacio>
        <Linea f={f} inicio={0} texto="Voyager 1" y={290} tam={56} color="#f2c230" />
        <Titular f={f} inicio={e.en("50") - 4} texto={"CASI 50 AÑOS\nALEJÁNDOSE"} y={380} tam={104} />
        <Linea f={f} inicio={e.en("volver") - 6} texto="y nunca va a volver" y={620} tam={54} color="#ffb3a8" />
      </AbsoluteFill>
    );
  },

  // 2. Despegue: el Titan IIIE sale de Cabo Cañaveral
  despegue: ({ f }) => {
    const e = esc.despegue;
    const sube = (Math.max(0, f - 30) / 45) ** 2 * 8;
    const cam: V3 = [60, 14 + sube * 0.5, 110];
    return (
      <AbsoluteFill>
        <Escenario3D camara={cam} mira={[0, 26 + sube * 0.9, 0]} fov={46} niebla="#cfe2f2" nieblaRango={[200, 1500]} sol={{ elevacion: 35, azimut: 120 }}>
          <Suelo tipo="cesped" tam={600} />
          <mesh position={[0, 0.5, 0]} receiveShadow>
            <boxGeometry args={[40, 1, 40]} />
            <meshStandardMaterial color="#9a9890" roughness={1} />
          </mesh>
          <mesh position={[-14, 30, -6]} castShadow>
            <boxGeometry args={[6, 60, 6]} />
            <meshStandardMaterial color="#b0442c" roughness={0.8} wireframe />
          </mesh>
          <Cohete f={f} y={1 + sube} fuego={1} />
          <Humareda f={f} fuerza={1} />
        </Escenario3D>
        <Caja f={f} inicio={e.en("1977") - 4} texto="5 de septiembre de 1977" y={500} tam={46} fondo="#1b2a44" />
        <Titular f={f} inicio={e.en("69")} texto="69 KB" y={580} tam={150} />
        <Linea f={f} inicio={e.en("kilobytes")} texto="de memoria en total" y={770} tam={50} />
      </AbsoluteFill>
    );
  },

  // 3. Gigantes: pasa junto a Júpiter y luego junto a Saturno
  gigantes: ({ f }) => {
    const e = esc.gigantes;
    const s = e.en("saturno") - 4;
    const enSat = f >= s;
    const t = enSat ? tramo(f, s, e.dur) : tramo(f, 0, s);
    const cam = lerp3([6, 1.5, 11], [4, 1, 12], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[-30, 10, -80]} fov={46} sol={{ elevacion: 10, azimut: 70 }}>
          {enSat ? <Saturno pos={[-140, 40, -400]} r={110} giro={f * 0.002} /> : <Jupiter pos={[-150, 30, -380]} r={170} giro={f * 0.003} />}
          <Voyager pos={[-2, 2.5, -4]} rot={[0.1, 2.6, 0]} plataforma={-0.6} />
        </Espacio>
        <Caja f={f} inicio={e.en("jupiter") - 4} texto="Júpiter · 1979" y={500} x={330} tam={46} fondo="#7a4a22" />
        {enSat && <Caja f={f} inicio={s} texto="Saturno · 1980" y={600} x={560} tam={46} fondo="#1b2a44" />}
      </AbsoluteFill>
    );
  },

  // 4. Foto: muy lejos, gira la plataforma de cámaras hacia el Sol y la Tierra
  foto: ({ f }) => {
    const e = esc.foto;
    const t = tramo(f, 0, e.dur);
    const gira = tramo(f, e.en("camara") - 10, e.en("camara") + 20);
    const flash = interpolate(f, [e.en("fotografio"), e.en("fotografio") + 2, e.en("fotografio") + 10], [0, 0.8, 0], clamp);
    const cam = lerp3([-13, 4, 15], [-11, 3, 13], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[-1, -1.5, 0]} fov={44} sol={{ elevacion: 5, azimut: 200 }}>
          <ViaLactea inclinacion={0.4} />
          <Sol pos={[-300, 20, -800]} r={1.6} halo={1.2} />
          <Voyager rot={[0.05, 0.4, 0]} plataforma={lerp(0, 2.2, gira)} />
        </Espacio>
        {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
        <Caja f={f} inicio={e.en("1990") - 2} texto="14 de febrero de 1990" y={500} tam={46} fondo="#1b2a44" />
        <Titular f={f} inicio={e.en("millones")} texto={"6.000 MILLONES\nDE KM"} y={580} tam={92} />
        <Sello f={f} inicio={e.en("fotografio")} texto="¡CLIC!" x={520} y={1250} tam={84} giro={-6} color="#1b5fb8" />
      </AbsoluteFill>
    );
  },

  // 5. Punto: la foto «Un punto azul pálido»
  punto: ({ f }) => {
    const e = esc.punto;
    return (
      <AbsoluteFill>
        <PuntoAzul f={f} marca={e.en("puntito")} dur={e.dur} />
        <Linea f={f} inicio={e.en("puntito") + 4} texto="la Tierra" y={1080} tam={48} color="#f2c230" />
        <Titular f={f} inicio={e.en("pixel") - 4} texto="0,12 PÍXELES" y={500} tam={100} />
        <Linea f={f} inicio={e.en("todos") - 6} texto="ese puntito somos todos" y={640} tam={50} />
      </AbsoluteFill>
    );
  },

  // 6. Heliopausa: la burbuja del Sol y la sonda que la cruza
  heliopausa: ({ f }) => {
    const e = esc.heliopausa;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([0, 260, 820], [120, 200, 700], t);
    const avance = tramo(f, e.en("salio") - 10, e.en("interestelar") + 10);
    const sonda: V3 = [lerp(250, 420, avance), 60, lerp(120, 200, avance)];
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[60, 0, 0]} fov={46}>
          <ViaLactea inclinacion={1.2} />
          <Sol pos={[0, 0, 0]} r={10} halo={1.5} />
          <Burbuja r={330} />
          <mesh position={sonda}>
            <sphereGeometry args={[4, 12, 8]} />
            <meshBasicMaterial color="#ffe07a" toneMapped={false} />
          </mesh>
          <sprite position={sonda} scale={[60, 60, 1]}>
            <spriteMaterial map={texHalo()} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </sprite>
          <Palo de={[0, 0, 0]} a={sonda} r={0.8} color="#ffd54a" />
        </Espacio>
        <Caja f={f} inicio={e.en("2012") - 2} texto="25 de agosto de 2012" y={500} tam={46} fondo="#1b2a44" />
        <Linea f={f} inicio={e.en("burbuja")} texto="la burbuja del Sol (heliosfera)" y={590} tam={44} color="#9fc0ff" />
        <Titular f={f} inicio={e.en("interestelar") - 6} texto={"ESPACIO\nINTERESTELAR"} y={1130} tam={92} />
      </AbsoluteFill>
    );
  },

  // 7. Disco de oro: la tapa grabada gira delante de la cámara
  disco: ({ f }) => {
    const e = esc.disco;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([0.2, 0.15, 0.9], [0.05, 0.05, 0.62], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, -0.02, 0]} fov={40} sol={{ elevacion: 30, azimut: 20 }}>
          <ViaLactea />
          <group rotation={[0.25, -0.5 + f * 0.004, 0.1]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.16, 0.16, 0.012, 64]} />
              <meshStandardMaterial color="#d7a53a" metalness={0.9} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0, 0.0065]}>
              <circleGeometry args={[0.158, 64]} />
              <meshStandardMaterial map={texDisco()} metalness={0.85} roughness={0.3} />
            </mesh>
          </group>
        </Espacio>
        <Titular f={f} inicio={e.en("oro") - 4} texto="EL DISCO DE ORO" y={500} tam={90} />
        <Caja f={f} inicio={e.en("sonidos")} texto="Sonidos de la Tierra" y={1180} x={360} tam={40} fondo="#1b2a44" giro={-2} />
        <Caja f={f} inicio={e.en("55")} texto="Saludos en 55 idiomas" y={1270} x={400} tam={40} fondo="#1b2a44" giro={2} />
        <Caja f={f} inicio={e.en("musica") - 2} texto="Música" y={1360} x={300} tam={40} fondo="#7a4a22" giro={-1} />
      </AbsoluteFill>
    );
  },

  // 8. Señal: la antena manda su señal; tarda casi un día en llegar
  senal: ({ f }) => {
    const e = esc.senal;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([6, 4, -9], [5, 3, -11], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, -1.5, 5]} fov={46} sol={{ elevacion: 20, azimut: 160 }}>
          <ViaLactea />
          <Voyager f={f} rot={[0, 0, 0]} senal={1} />
        </Espacio>
        <Reloj f={f} inicio={e.en("senal") - 4} fin={e.en("dia") + 6} y={500} />
        <Caja f={f} inicio={e.en("dia")} texto="Casi 1 día luz de distancia" y={790} tam={44} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 9. Bombilla: transmite con unos 23 W
  bombilla: ({ f }) => {
    const e = esc.bombilla;
    const t = tramo(f, 0, e.dur);
    const enc = f >= e.en("bombilla") - 4 ? 1 : 0.05;
    const cam = lerp3([0.25, 0.12, 0.7], [0.1, 0.06, 0.5], t);
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#07080c", "#0d0f15"]} niebla="#07080c" nieblaRango={[3, 12]} camara={cam} mira={[0, 0.02, 0]} fov={40} sol={{ elevacion: 40, azimut: 150 }} luz={0.4}>
          <group>
            <mesh position={[0, 0.05, 0]}>
              <sphereGeometry args={[0.06, 32, 24]} />
              <meshPhysicalMaterial color="#fff8e8" emissive="#ffd28a" emissiveIntensity={1.6 * enc} transparent opacity={0.85} roughness={0.1} />
            </mesh>
            <mesh position={[0, -0.025, 0]}>
              <cylinderGeometry args={[0.028, 0.03, 0.05, 20]} />
              <meshStandardMaterial color="#b9b9b9" metalness={0.9} roughness={0.3} />
            </mesh>
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k} position={[0, -0.04 + k * 0.012, 0]}>
                <torusGeometry args={[0.03, 0.003, 6, 24]} />
                <meshStandardMaterial color="#9a9a9a" metalness={0.9} roughness={0.3} />
              </mesh>
            ))}
            <pointLight position={[0, 0.06, 0]} color="#ffcf8a" intensity={0.5 * enc} distance={1.5} />
          </group>
        </Escenario3D>
        <Titular f={f} inicio={e.en("23")} texto="≈ 23 W" y={500} tam={150} />
        <Linea f={f} inicio={e.en("bombilla")} texto="como una bombilla de nevera" y={700} tam={48} />
      </AbsoluteFill>
    );
  },

  // 10. Apagando: los instrumentos se van apagando uno a uno
  apagando: ({ f }) => {
    const e = esc.apagando;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([6, 2, 8], [5, 1.5, 9], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[-2, 0, 0]} fov={44} luz={lerp(1.1, 0.5, t)}>
          <ViaLactea />
          <Voyager pos={[-1.5, -1.8, 1.5]} rot={[0.1, 2.2, 0]} />
        </Espacio>
        <Caja f={f} inicio={e.en("energia") - 4} texto="Energía de plutonio: cada vez menos" y={510} tam={36} fondo="#5a1414" />
        <Instrumentos f={f} inicio={e.en("apagando") - 4} fin={e.dur - 6} />
      </AbsoluteFill>
    );
  },

  // 11. Silencio: la sonda se pierde entre las estrellas de la galaxia
  silencio: ({ f }) => {
    const e = esc.silencio;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([5, 1.5, 7], [16, 5, 30], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, -2.5, 0]} fov={44} luz={0.6}>
          <ViaLactea inclinacion={0.5} />
          <Voyager rot={[0.1, 2.6, 0]} />
        </Espacio>
        <Linea f={f} inicio={e.en("silencio") - 4} texto="cuando se quede en silencio…" y={500} tam={48} />
        <Titular f={f} inicio={e.en("millones") - 4} texto={"MILES DE MILLONES\nDE AÑOS"} y={1170} tam={84} />
      </AbsoluteFill>
    );
  },

  // 12. Final: la sonda con su disco de oro y la pregunta A / B
  final: ({ f }) => {
    const e = esc.final;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([7, -1, 7], [5, -2, 9], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[0, 1.5, 0]} fov={46}>
          <ViaLactea inclinacion={0.7} />
          <Voyager pos={[-1, -0.5, 1]} escala={0.7} rot={[0.15, 1.9 + t * 0.2, 0]} />
        </Espacio>
        <Titular f={f} inicio={0} texto={"¿TE GUSTARÍA QUE ALGUIEN\nLA ENCONTRARA?"} y={500} tam={62} />
        <Opcion f={f} inicio={e.en("a")} letra="A" texto="Sí" color="#2563eb" y={720} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 0} />
        <Opcion f={f} inicio={e.en("b")} letra="B" texto="Mejor no" color="#d62828" y={880} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 1} />
        <Titular f={f} inicio={e.en("comenta")} texto="COMENTA A O B" y={1060} tam={84} color="#ffffff" />
      </AbsoluteFill>
    );
  },
});
