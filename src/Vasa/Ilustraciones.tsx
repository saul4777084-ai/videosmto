// «El Vasa: el barco de guerra que se hundió a los 20 minutos de zarpar» en 3D (motor src/comun/Mundo3D.tsx).
// El avatar va abajo a la derecha (ReelBase): aquí no se dibuja; los rótulos van de y 480 hacia abajo y dejan libre
// la esquina x > 720, y > 1420.
// El barco se modela en metros con la línea de flotación en y = 0, la proa hacia +x y babor/estribor en ±z.
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate } from "remotion";
import * as THREE from "three";
import { Dibujo } from "../comun/tipos";
import { azar, Escenario3D, lerp, lerp3, Montanas, Persona, Suelo, texturaSuelo, tramo, V3 } from "../comun/Mundo3D";
import { Caja, Linea, Sello, Titular } from "../comun/PiezasNapoleon";
import { Opcion } from "../Desierto/Ilustraciones";
import { humo } from "../Tambora/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ORO = "#f2c230";

// ---------- forma del casco ----------
const POPA = -22;
const PROA = 24;
const MANGA = 5.8; // media manga
const QUILLA = -4.8; // calado
const anchoEn = (u: number) => {
  if (u < 0.3) return MANGA * (0.8 + 0.2 * Math.sin((u / 0.3) * (Math.PI / 2)));
  if (u < 0.6) return MANGA;
  const k = (u - 0.6) / 0.4;
  return Math.max(0.08, MANGA * Math.sqrt(Math.max(0, 1 - k * k)));
};
const quillaEn = (u: number) => (u > 0.78 ? QUILLA + ((u - 0.78) / 0.22) ** 2 * 6 : QUILLA);
const bordaEn = (u: number) => 4.6 + 1.6 * u ** 4 + (u < 0.2 ? (1 - u / 0.2) * 1.0 : 0);
// sección: se abre rápido en el pantoque y se cierra un poco arriba (tumblehome)
const forma = (v: number) => (v < 0.5 ? Math.sin((v / 0.5) * (Math.PI / 2)) ** 0.55 : 1 - 0.15 * ((v - 0.5) / 0.5) ** 2);
const uDe = (x: number) => (x - POPA) / (PROA - POPA);
// media manga del casco a la altura y en la abscisa x
const costado = (x: number, y: number) => {
  const u = uDe(x);
  const yk = quillaEn(u);
  const v = Math.max(0, Math.min(1, (y - yk) / (bordaEn(u) - yk)));
  return anchoEn(u) * forma(v);
};
const cubiertaEn = (x: number) => bordaEn(uDe(x)) - 0.9;

let cacheCasco: THREE.BufferGeometry | null = null;
const geoCasco = () => {
  if (cacheCasco) return cacheCasco;
  const N = 56;
  const M = 30;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const x = lerp(POPA, PROA, u);
    const yk = quillaEn(u);
    const T = bordaEn(u);
    for (let j = 0; j <= M; j++) {
      const s = -1 + (2 * j) / M;
      const v = Math.abs(s);
      pos.push(x, yk + (T - yk) * v, Math.sign(s) * anchoEn(u) * forma(v));
      uv.push(u * 9, yk + (T - yk) * v);
    }
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j;
      const b = a + M + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  // espejo de popa: abanico desde el centro
  const c = pos.length / 3;
  pos.push(POPA, (QUILLA + bordaEn(0)) / 2, 0);
  uv.push(0, 0);
  for (let j = 0; j < M; j++) idx.push(c, j + 1, j);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  cacheCasco = g;
  return g;
};
let cacheCubierta: THREE.BufferGeometry | null = null;
const geoCubierta = () => {
  if (cacheCubierta) return cacheCubierta;
  const N = 40;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const u = 0.01 + (i / N) * 0.97;
    const x = lerp(POPA, PROA, u);
    const y = bordaEn(u) - 0.9;
    const w = costado(x, y) * 0.99;
    pos.push(x, y, -w, x, y, w);
    uv.push(x / 3, -w / 3, x / 3, w / 3);
  }
  for (let i = 0; i < N; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  cacheCubierta = g;
  return g;
};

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
// tablones del casco (tracas horizontales)
const texTablas = (base: string, clave: string) =>
  lienzo(
    clave,
    512,
    512,
    (g) => {
      g.fillStyle = base;
      g.fillRect(0, 0, 512, 512);
      const c0 = new THREE.Color(base);
      for (let r = 0; r < 16; r++) {
        let x = -azar(r) * 200;
        while (x < 512) {
          const w = 120 + azar(x + r * 9) * 160;
          const col = c0.clone().multiplyScalar(0.8 + azar(x * 3 + r) * 0.35);
          g.fillStyle = `#${col.getHexString()}`;
          g.fillRect(x + 1, r * 32 + 1, w - 2, 30);
          g.fillStyle = "rgba(0,0,0,0.35)";
          g.fillRect(x + w - 2, r * 32, 2, 32);
          x += w;
        }
        g.fillStyle = "rgba(0,0,0,0.45)";
        g.fillRect(0, r * 32, 512, 2);
        for (let k = 0; k < 30; k++) {
          g.fillStyle = `rgba(0,0,0,${0.08 + azar(r * 50 + k) * 0.1})`;
          g.fillRect(azar(r * 31 + k) * 512, r * 32 + azar(r * 17 + k) * 30, 30 + azar(k) * 60, 1);
        }
      }
    },
    true,
  );
// espejo de popa: fondo rojo y azul con tallas doradas y las ventanas de la galería
const texEspejo = (viejo: boolean) =>
  lienzo(`espejo${viejo}`, 256, 320, (g) => {
    const fondo = viejo ? "#3a2a1c" : "#8e1f1f";
    const oro = viejo ? "#5a4228" : "#d9a72e";
    g.fillStyle = fondo;
    g.fillRect(0, 0, 256, 320);
    g.fillStyle = viejo ? "#2e2216" : "#1d3a7a";
    g.fillRect(40, 30, 176, 70);
    g.fillStyle = oro;
    // escudo y leones
    g.beginPath();
    g.ellipse(128, 65, 34, 30, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = viejo ? "#2e2216" : "#1d3a7a";
    g.beginPath();
    g.ellipse(128, 65, 22, 19, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = oro;
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.arc(118 + k * 10, 60 + (k % 2) * 8, 4, 0, Math.PI * 2);
      g.fill();
    }
    // figuras talladas en columnas
    for (let c = 0; c < 6; c++) {
      const x = 22 + c * 42;
      g.fillRect(x - 5, 110, 10, 150);
      g.beginPath();
      g.arc(x, 112, 9, 0, Math.PI * 2);
      g.fill();
    }
    // ventanas de la galería
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 5; c++) {
        g.fillStyle = "#111";
        g.fillRect(34 + c * 42, 130 + r * 70, 26, 44);
        g.fillStyle = viejo ? "#3d2c1c" : "#c9a14a";
        g.fillRect(34 + c * 42 + 12, 130 + r * 70, 2, 44);
      }
    g.fillStyle = oro;
    for (let y = 105; y < 320; y += 70) g.fillRect(0, y, 256, 5);
    for (let k = 0; k < 80; k++) {
      g.fillStyle = `rgba(0,0,0,${azar(k) * 0.25})`;
      g.fillRect(azar(k + 1) * 256, azar(k + 2) * 320, 4 + azar(k + 3) * 14, 2);
    }
  });
const texVela = () =>
  lienzo("vela", 128, 128, (g) => {
    g.fillStyle = "#e8dcc0";
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "rgba(120,100,70,0.25)";
    for (let x = 0; x < 128; x += 16) g.fillRect(x, 0, 2, 128);
    g.fillStyle = "rgba(120,100,70,0.15)";
    g.fillRect(0, 120, 128, 8);
  });
// bandera sueca
const texSuecia = () =>
  lienzo("suecia", 160, 100, (g) => {
    g.fillStyle = "#1f5aa6";
    g.fillRect(0, 0, 160, 100);
    g.fillStyle = "#f2c230";
    g.fillRect(50, 0, 20, 100);
    g.fillRect(0, 40, 160, 20);
  });
// rayos de luz bajo el agua
const texRayo = () =>
  lienzo("rayo", 64, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "rgba(200,255,230,0.9)");
    gr.addColorStop(1, "rgba(200,255,230,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 256);
    const gx = g.createLinearGradient(0, 0, 64, 0);
    gx.addColorStop(0, "rgba(0,0,0,1)");
    gx.addColorStop(0.5, "rgba(0,0,0,0)");
    gx.addColorStop(1, "rgba(0,0,0,1)");
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = gx;
    g.fillRect(0, 0, 64, 256);
  });

// ---------- piezas ----------
const Palo: React.FC<{ de: V3; a: V3; r?: number; r2?: number; color?: string }> = ({ de, a, r = 0.2, r2, color = "#4a3524" }) => {
  const p0 = new THREE.Vector3(...de);
  const d = new THREE.Vector3(...a).sub(p0);
  const len = d.length();
  const mid = p0.clone().add(d.clone().multiplyScalar(0.5));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh position={mid.toArray()} quaternion={q} castShadow>
      <cylinderGeometry args={[r2 ?? r, r, len, 10]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  );
};

// vela cuadrada colgada de una verga (hinchada hacia proa)
const cacheVela = new Map<string, THREE.BufferGeometry>();
const geoVela = (w: number, h: number, panza: number) => {
  const k = `${w}|${h}|${panza}`;
  const hay = cacheVela.get(k);
  if (hay) return hay;
  const g = new THREE.PlaneGeometry(w, h, 12, 10);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2);
    const y = p.getY(i) / h + 0.5; // 0 abajo, 1 arriba
    p.setZ(i, panza * (1 - x * x) * (0.4 + 0.6 * Math.sin(Math.PI * (1 - y) * 0.9 + 0.2)));
  }
  g.computeVertexNormals();
  cacheVela.set(k, g);
  return g;
};
const Vela: React.FC<{ pos: V3; w: number; h: number; panza: number }> = ({ pos, w, h, panza }) => (
  <mesh geometry={geoVela(w, h, panza)} position={[pos[0], pos[1] - h / 2, pos[2]]} rotation={[0, Math.PI / 2, 0]} castShadow>
    <meshStandardMaterial map={texVela()} roughness={0.9} side={THREE.DoubleSide} />
  </mesh>
);

// mástiles: x, altura del tope, vergas [altura, largo, alto de vela]
const MASTILES: { x: number; tope: number; vergas: [number, number, number][] }[] = [
  { x: 14, tope: 42, vergas: [[17, 17, 9.5], [29, 12, 10]] },
  { x: 0, tope: 50, vergas: [[19, 20, 11], [33, 15, 12]] },
  { x: -13, tope: 32, vergas: [[18, 11, 8]] },
];

const Jarcia: React.FC<{ rotos: boolean }> = ({ rotos }) => {
  const geo = useMemo(() => {
    const p: number[] = [];
    for (const m of MASTILES) {
      const tope = rotos ? Math.min(m.tope, 14) : m.tope * 0.62;
      for (const sd of [-1, 1])
        for (let k = 0; k < 5; k++) {
          const xb = m.x - 3 + k * 1.5;
          p.push(m.x, tope, 0, xb, bordaEn(uDe(xb)), sd * costado(xb, bordaEn(uDe(xb))) * 1.02);
        }
      if (!rotos) p.push(m.x, m.tope, 0, m.x - 6, m.tope * 0.62, 0);
    }
    if (!rotos) {
      p.push(0, 50, 0, 14, 30, 0, 14, 42, 0, 34, 11.5, 0, -13, 32, 0, 0, 22, 0);
      for (const m of MASTILES) for (const v of m.vergas) for (const sd of [-1, 1]) p.push(m.x, m.tope * 0.95, 0, m.x, v[0], (sd * v[1]) / 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    return g;
  }, [rotos]);
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color="#1d1610" transparent opacity={0.85} />
    </lineSegments>
  );
};

// troneras: 12 por banda y por cubierta (48 cañones de 24 libras en las dos baterías)
const XS_TRONERAS = Array.from({ length: 12 }, (_, i) => -15 + i * 2.55);
const Tronera: React.FC<{ x: number; y: number; sd: number; abre: number; canon: number; viejo: boolean }> = ({ x, y, sd, abre, canon, viejo }) => (
  <group position={[x, y, sd * (costado(x, y) + 0.02)]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]}>
    <mesh position={[0, 0, 0.01]}>
      <planeGeometry args={[0.8, 0.8]} />
      <meshBasicMaterial color="#0a0705" />
    </mesh>
    <group position={[0, 0.42, 0.03]} rotation={[-1.25 * abre, 0, 0]}>
      <mesh position={[0, -0.42, 0]} castShadow>
        <boxGeometry args={[0.88, 0.86, 0.07]} />
        <meshStandardMaterial color={viejo ? "#3a2a1c" : "#9b1c1c"} roughness={0.7} />
      </mesh>
      {!viejo && (
        <mesh position={[0, -0.42, -0.045]}>
          <circleGeometry args={[0.24, 16]} />
          <meshStandardMaterial color="#d9a72e" metalness={0.6} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
    {canon > 0 && (
      <mesh position={[0, -0.05, lerp(-1.0, 0.55, canon)]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.17, 2.2, 14]} />
        <meshStandardMaterial color="#8a6a2f" metalness={0.75} roughness={0.35} />
      </mesh>
    )}
  </group>
);

type PropsBarco = {
  f: number;
  pos?: V3;
  giro?: number;
  escora?: number; // rad; positivo = se tumba hacia +z (estribor, hacia la cámara)
  cabeceo?: number;
  troneras?: number; // 0..1 abiertas
  canones?: number; // 0..1 asomando
  velas?: boolean;
  viejo?: boolean; // madera oscura de 333 años bajo el agua (sin pintura)
  rotos?: boolean; // mástiles partidos
  children?: React.ReactNode; // cosas en la cubierta (marineros)
};
const Vasa: React.FC<PropsBarco> = ({ f, pos = [0, 0, 0], giro = 0, escora = 0, cabeceo = 0, troneras = 0, canones = 0, velas = true, viejo = false, rotos = false, children }) => {
  const casco = texTablas(viejo ? "#5a4029" : "#5b3b22", viejo ? "tablasV" : "tablas");
  const cub = texTablas(viejo ? "#6a5034" : "#a07a50", viejo ? "cubV" : "cub");
  const rojo = viejo ? "#4f3826" : "#8e1f1f";
  const oro = viejo ? "#4f3a24" : "#d9a72e";
  const wTop = costado(-17, 5) * 0.96;
  const ondea = Math.sin(f * 0.15);
  return (
    <group position={pos} rotation={[escora, giro, cabeceo]}>
      <mesh geometry={geoCasco()} castShadow receiveShadow>
        <meshStandardMaterial map={casco} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geoCubierta()} receiveShadow>
        <meshStandardMaterial map={cub} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* franja de la borda pintada */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          {Array.from({ length: 20 }, (_, i) => {
            const x = -19 + i * 2;
            const y = bordaEn(uDe(x)) - 0.35;
            return (
              <mesh key={i} position={[x, y, sd * (costado(x, y) + 0.03)]}>
                <boxGeometry args={[2.02, 0.7, 0.06]} />
                <meshStandardMaterial color={rojo} roughness={0.7} />
              </mesh>
            );
          })}
        </group>
      ))}
      {/* troneras de las dos baterías */}
      {[-1, 1].map((sd) =>
        [0.9, 2.9].map((y) =>
          XS_TRONERAS.map((x) => <Tronera key={`${sd}${y}${x}`} x={x} y={y} sd={sd} abre={troneras} canon={canones} viejo={viejo} />),
        ),
      )}
      {/* castillo de popa */}
      <mesh position={[-17.5, 6.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[9, 3.2, wTop * 2]} />
        <meshStandardMaterial color={rojo} roughness={0.7} />
      </mesh>
      <mesh position={[-19.2, 9.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.6, 2.6, wTop * 1.7]} />
        <meshStandardMaterial color={rojo} roughness={0.7} />
      </mesh>
      {[4.85, 7.95, 10.55].map((y, i) => (
        <mesh key={i} position={[i < 2 ? -17.5 : -19.2, y, 0]}>
          <boxGeometry args={[i < 2 ? 9.1 : 5.7, 0.18, (i < 2 ? wTop * 2 : wTop * 1.7) + 0.1]} />
          <meshStandardMaterial color={oro} metalness={viejo ? 0 : 0.6} roughness={0.4} />
        </mesh>
      ))}
      {/* espejo de popa tallado */}
      <mesh position={[POPA - 0.02, 6.0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[wTop * 1.9, 9]} />
        <meshStandardMaterial map={texEspejo(viejo)} roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {/* faroles de popa */}
      {!rotos &&
        [-1.6, 0, 1.6].map((z) => (
          <mesh key={z} position={[-21.5, 11.3, z]}>
            <sphereGeometry args={[0.45, 14, 10]} />
            <meshStandardMaterial color={oro} metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
      {/* castillo de proa y espolón con el león */}
      <mesh position={[15.5, cubiertaEn(15.5) + 1.6, 0]} castShadow>
        <boxGeometry args={[4, 1.6, costado(17.5, 5) * 1.9]} />
        <meshStandardMaterial color={rojo} roughness={0.7} />
      </mesh>
      <mesh position={[26.5, 3.6, 0]} rotation={[0, 0, 0.35]} castShadow>
        <boxGeometry args={[6, 0.7, 0.8]} />
        <meshStandardMaterial map={casco} roughness={0.8} />
      </mesh>
      <mesh position={[29.3, 4.8, 0]} castShadow>
        <sphereGeometry args={[0.9, 14, 10]} />
        <meshStandardMaterial color={oro} metalness={viejo ? 0 : 0.6} roughness={0.4} />
      </mesh>
      {!rotos && <Palo de={[19, 6.5, 0]} a={[34, 11.5, 0]} r={0.35} r2={0.18} />}
      {/* mástiles, cofas, vergas y velas */}
      {MASTILES.map((m, i) => {
        const tope = rotos ? Math.min(m.tope, [14, 11, 8][i]) : m.tope;
        return (
          <group key={i}>
            <Palo de={[m.x, 0, 0]} a={[m.x, tope, 0]} r={0.6} r2={rotos ? 0.45 : 0.18} />
            {!rotos && (
              <>
                <mesh position={[m.x, m.tope * 0.62, 0]} castShadow>
                  <cylinderGeometry args={[1.7, 1.4, 0.5, 16]} />
                  <meshStandardMaterial color="#3d2b1c" roughness={0.8} />
                </mesh>
                {m.vergas.map(([y, w, h], k) => (
                  <group key={k}>
                    <Palo de={[m.x + 0.4, y, -w / 2]} a={[m.x + 0.4, y, w / 2]} r={0.22} r2={0.12} />
                    {velas && <Vela pos={[m.x + 0.5, y - 0.2, 0]} w={w * 0.96} h={h} panza={1.6 + (k === 0 ? 0.4 : 0)} />}
                  </group>
                ))}
                {/* gallardete en el tope */}
                <mesh position={[m.x - 3, m.tope - 0.4, 0]} rotation={[0, 0, ondea * 0.08]}>
                  <planeGeometry args={[6, 0.5]} />
                  <meshStandardMaterial map={texSuecia()} side={THREE.DoubleSide} roughness={0.8} />
                </mesh>
              </>
            )}
          </group>
        );
      })}
      {/* bandera sueca en el asta de popa */}
      {!rotos && (
        <group position={[-22.5, 10.6, 0]}>
          <Palo de={[0, 0, 0]} a={[-0.8, 6, 0]} r={0.1} />
          <mesh position={[-2.6, 4.9, 0]} rotation={[0, 0.25 * ondea, 0]}>
            <planeGeometry args={[3.6, 2.2, 6, 3]} />
            <meshStandardMaterial map={texSuecia()} side={THREE.DoubleSide} roughness={0.8} />
          </mesh>
        </group>
      )}
      <Jarcia rotos={rotos} />
      {children}
    </group>
  );
};

// el mar del puerto: plano grande con olitas que se mueven
const Agua: React.FC<{ f: number; color?: string }> = ({ f, color = "#2e5a68" }) => {
  const { relieve } = texturaSuelo("arena", "#808080", 380);
  relieve.offset.set(f * 0.0009, f * 0.0013);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[5000, 5000]} />
      <meshPhysicalMaterial color={color} roughness={0.14} metalness={0.1} clearcoat={1} normalMap={relieve} normalScale={new THREE.Vector2(0.7, 0.7)} />
    </mesh>
  );
};
// espuma alrededor del casco en la flotación
const Espuma: React.FC<{ pos?: V3; op?: number }> = ({ pos = [0, 0, 0], op = 0.35 }) => (
  <mesh position={[pos[0] + 1, 0.06, pos[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[25, 6.6, 1]}>
    <ringGeometry args={[0.92, 1.05, 48]} />
    <meshBasicMaterial color="#e8f4f6" transparent opacity={op} depthWrite={false} />
  </mesh>
);

// Estocolmo en 1628 al fondo: muelle, casas con tejado a dos aguas, agujas de iglesia y colinas
const PALETA = ["#c9874a", "#b5562f", "#e0c48a", "#d9a066", "#9c3d2a", "#efe0c0", "#c46f3c"];
const Estocolmo: React.FC<{ z?: number }> = ({ z = -330 }) => (
  <group>
    <mesh position={[0, 0.8, z + 22]} receiveShadow>
      <boxGeometry args={[1400, 1.6, 14]} />
      <meshStandardMaterial color="#7c7a73" roughness={1} />
    </mesh>
    {Array.from({ length: 90 }, (_, i) => {
      const x = -620 + i * 14 + (azar(i) - 0.5) * 4;
      const fila = i % 3;
      const zz = z - fila * 14 - azar(i + 0.5) * 6;
      const w = 10 + azar(i + 0.1) * 4;
      const d = 10;
      const h = 9 + azar(i + 0.2) * 12 + fila * 4;
      return (
        <group key={i} position={[x, 0, zz]}>
          <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color={PALETA[Math.floor(azar(i + 0.3) * PALETA.length)]} roughness={0.95} />
          </mesh>
          <mesh position={[0, h, 0]} rotation={[Math.PI / 4, 0, 0]} castShadow>
            <boxGeometry args={[w + 0.6, d / Math.SQRT2, d / Math.SQRT2]} />
            <meshStandardMaterial color={azar(i + 0.4) > 0.5 ? "#5a3328" : "#3f3d3d"} roughness={0.9} />
          </mesh>
        </group>
      );
    })}
    {[-180, 40, 230].map((x, i) => (
      <group key={i} position={[x, 0, z - 20]}>
        <mesh position={[0, 18, 0]} castShadow>
          <boxGeometry args={[9, 36, 9]} />
          <meshStandardMaterial color={i === 1 ? "#c9874a" : "#a24a2c"} roughness={0.9} />
        </mesh>
        <mesh position={[0, 36 + 17, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[6.4, 34, 4]} />
          <meshStandardMaterial color={i === 1 ? "#5f8f7a" : "#2e2a28"} roughness={0.6} metalness={0.2} />
        </mesh>
      </group>
    ))}
    <group scale={[4, 1, 1]}>
      <Montanas z={z - 110} color="#5d7651" alto={36} semilla={3} />
    </group>
  </group>
);

// ráfaga de viento: rayas blancas que cruzan
const Rafaga: React.FC<{ f: number; inicio: number }> = ({ f, inicio }) => {
  if (f < inicio) return null;
  return (
    <group>
      {Array.from({ length: 26 }, (_, i) => {
        const t = ((f - inicio) * (0.035 + azar(i) * 0.02) + azar(i + 1)) % 1;
        const op = Math.sin(t * Math.PI) * 0.5;
        return (
          <mesh key={i} position={[lerp(-70, 60, t) + (azar(i + 2) - 0.5) * 40, 6 + azar(i + 3) * 40, lerp(-30, 30, t) + (azar(i + 4) - 0.5) * 40]} rotation={[0, -0.4, 0]}>
            <planeGeometry args={[14 + azar(i + 5) * 10, 0.18]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={op} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};

// salpicaduras / humo con la textura de humo
const Nube: React.FC<{ f: number; centro: V3; n?: number; color?: string; radio?: number; sube?: number; op?: number; inicio?: number }> = ({ f, centro, n = 30, color = "#ffffff", radio = 2, sube = 3, op = 0.7, inicio = 0 }) => {
  if (f < inicio) return null;
  const tex = humo();
  return (
    <group position={centro}>
      {Array.from({ length: n }, (_, i) => {
        const t = ((f - inicio) * (0.03 + azar(i) * 0.025) + azar(i + 3)) % 1;
        const a = i * 2.39996;
        const r = radio * (0.3 + t);
        return (
          <sprite key={i} position={[Math.cos(a) * r, t * sube, Math.sin(a) * r]} scale={[1 + t * 3, 1 + t * 3, 1]}>
            <spriteMaterial map={tex} color={color} transparent opacity={(1 - t) * op} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

// ---------- bajo el agua ----------
const Fondo: React.FC<{ f: number }> = ({ f }) => {
  const motas = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p: number[] = [];
    for (let i = 0; i < 900; i++) p.push((azar(i) - 0.5) * 120, azar(i + 0.5) * 50, (azar(i + 0.7) - 0.5) * 120);
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    return g;
  }, []);
  return (
    <group>
      <Suelo tipo="tierra" color="#3e3c2e" tam={500} />
      <points geometry={motas} position={[0, Math.sin(f * 0.02) * 0.5, 0]}>
        <pointsMaterial color="#cfe8d8" size={0.15} transparent opacity={0.6} />
      </points>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[-40 + i * 12 + Math.sin(f * 0.01 + i) * 2, 30, -10 - azar(i) * 30]} rotation={[0, 0, 0.35]}>
          <planeGeometry args={[4 + azar(i + 1) * 5, 70]} />
          <meshBasicMaterial map={texRayo()} transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} fog={false} />
        </mesh>
      ))}
    </group>
  );
};
const BajoAgua: React.FC<{ cam: V3; mira: V3; fov?: number; children: React.ReactNode }> = ({ cam, mira, fov = 46, children }) => (
  <Escenario3D cielo={["#0e4440", "#062420"]} niebla="#0a3632" nieblaRango={[8, 110]} camara={cam} mira={mira} fov={fov} sol={{ elevacion: 60, azimut: 140 }} luz={1.15} colorLuz="#bff0e0">
    {children}
  </Escenario3D>
);

const Puerto: React.FC<{ f: number; cam: V3; mira: V3; fov?: number; children: React.ReactNode }> = ({ f, cam, mira, fov = 42, children }) => (
  <Escenario3D camara={cam} mira={mira} fov={fov} niebla="#c4d8e4" nieblaRango={[160, 1300]} sol={{ elevacion: 30, azimut: 150 }}>
    <Agua f={f} />
    <Estocolmo />
    {children}
  </Escenario3D>
);

// marineros corriendo de banda a banda (dentro del barco: se balancean con él)
const Marineros: React.FC<{ f: number; fase: number; quietos?: boolean }> = ({ f, fase, quietos }) => {
  const zc = Math.sin(fase) * 3.2;
  const vel = Math.cos(fase);
  return (
    <group>
      {Array.from({ length: 30 }, (_, i) => {
        const col = i % 6;
        const fila = Math.floor(i / 6);
        const x = -9 + col * 3.4 + (azar(i) - 0.5) * 1.2;
        const z = Math.max(-3.9, Math.min(3.9, zc + (fila - 2) * 0.9 + (azar(i + 1) - 0.5) * 0.6));
        return (
          <Persona
            key={i}
            pos={[x, cubiertaEn(x), z]}
            giro={vel > 0 ? 0 : Math.PI}
            escala={0.78}
            camisa={["#e8e0cc", "#7a2a1e", "#3d4f6b", "#cfc3a3", "#5d6b3a"][i % 5]}
            pantalon={["#4a3b2a", "#2e2a26", "#5a4a36"][i % 3]}
            pelo={["#3a2414", "#c9a35a", "#7a4a26"][i % 3]}
            estilo={{ pelo: "corto", cuello: null }}
            f={f}
            semilla={i}
            pose={quietos ? { brazoIzq: 0.3, brazoDer: 0.3 } : { caminar: f * 0.7 + i, inclinar: 0.15 }}
          />
        );
      })}
    </group>
  );
};

// ---------- piezas HTML ----------
const Contador: React.FC<{ f: number; inicio: number; hasta: number; y: number; tam?: number; sufijo?: string }> = ({ f, inicio, hasta, y, tam = 150, sufijo = "" }) =>
  f < inicio ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 700, fontSize: tam, color: ORO, textShadow: "0 8px 0 #1b2a44, 0 0 30px rgba(0,0,0,0.7)" }}>
      {String(Math.round(interpolate(f, [inicio, inicio + 20], [0, hasta], clamp))).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
      {sufijo}
    </div>
  );
// reloj de minutos desde que zarpó
const Reloj: React.FC<{ f: number; desde: number; hasta: number; y: number }> = ({ f, desde, hasta, y }) => {
  const m = Math.round(interpolate(f, [0, hasta], [desde, 20], clamp));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 64, color: "#fff", textShadow: "0 6px 20px rgba(0,0,0,0.8)" }}>
      ⏱ {m} min
    </div>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  // 1. Gancho: el Vasa se tumba y se hunde delante de Estocolmo
  gancho: ({ f }) => {
    const e = esc.gancho;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([55, 9, 85], [45, 8, 70], t);
    return (
      <AbsoluteFill>
        <Puerto f={f} cam={cam} mira={[0, 12, 0]} fov={44}>
          <Vasa f={f} escora={lerp(0.25, 0.62, t)} pos={[0, -lerp(0.5, 3.5, t), 0]} troneras={1} canones={1} />
          <Nube f={f} centro={[0, 0.3, 6]} n={40} radio={14} sube={2} op={0.55} />
        </Puerto>
        <Linea f={f} inicio={0} texto="Estocolmo · 1628" y={290} tam={54} color="#f2c230" />
        <Titular f={f} inicio={e.en("hundio")} texto={"SE HUNDIÓ\nA LOS 20 MINUTOS"} y={380} tam={100} color="#ff5a4d" />
        <Linea f={f} inicio={e.en("ciudad")} texto="delante de toda la ciudad" y={620} tam={50} />
      </AbsoluteFill>
    );
  },

  // 2. Vasa: el barco sale del puerto con las velas hinchadas
  vasa: ({ f }) => {
    const e = esc.vasa;
    const t = tramo(f, 0, e.dur);
    const x = lerp(-10, 6, f / e.dur);
    const cam = lerp3([x + 70, 14, 75], [x + 40, 10, 72], t);
    return (
      <AbsoluteFill>
        <Puerto f={f} cam={cam} mira={[x, 15, 0]} fov={44}>
          <Vasa f={f} pos={[x, 0, 0]} escora={0.03 * Math.sin(f * 0.06)} cabeceo={0.015 * Math.sin(f * 0.05)} />
          <Espuma pos={[x, 0, 0]} />
        </Puerto>
        <Titular f={f} inicio={e.en("vasa")} texto="EL «VASA»" y={500} tam={120} />
        <Caja f={f} inicio={e.en("10")} texto="10 de agosto de 1628" y={690} tam={48} fondo="#1b2a44" />
        <Linea f={f} inicio={e.en("estocolmo")} texto="Estocolmo, Suecia" y={770} tam={50} />
      </AbsoluteFill>
    );
  },

  // 3. Cañones: el costado con las dos baterías; se abren las troneras y asoman los cañones
  canones: ({ f }) => {
    const e = esc.canones;
    const t = tramo(f, 0, e.dur);
    const abre = tramo(f, e.en("enorme") - 4, e.en("64") + 6);
    const sale = tramo(f, e.en("64"), e.en("cubiertas") + 4);
    const cam = lerp3([16, 4, 26], [-6, 3.5, 22], t);
    return (
      <AbsoluteFill>
        <Puerto f={f} cam={cam} mira={[lerp(4, -4, t), 2.8, 0]} fov={44}>
          <Vasa f={f} troneras={abre} canones={sale} escora={0.01 * Math.sin(f * 0.06)} />
        </Puerto>
        <Contador f={f} inicio={e.en("64")} hasta={64} y={480} tam={170} />
        <Linea f={f} inicio={e.en("64") + 3} texto="cañones" y={680} tam={60} />
        <Caja f={f} inicio={e.en("cubiertas")} texto="2 cubiertas de cañones" y={790} tam={46} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 4. Peso: todo el peso arriba; el barco se balancea demasiado
  peso: ({ f }) => {
    const e = esc.peso;
    const t = tramo(f, 0, e.dur);
    const bal = 0.09 * Math.sin(f * 0.13) * tramo(f, e.en("inestable") - 10, e.en("inestable") + 10);
    const cam = lerp3([10, 10, 95], [6, 10, 80], t);
    const baja = (f * 0.08) % 1;
    return (
      <AbsoluteFill>
        <Puerto f={f} cam={cam} mira={[0, 14, 0]} fov={44}>
          <Vasa f={f} escora={bal} troneras={1} canones={1} velas={false} />
          {f >= e.en("peso") &&
            [-12, 0, 12].map((x) => (
              <mesh key={x} position={[x, 22 - baja * 4, 7]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[1.6, 3, 4]} />
                <meshStandardMaterial color="#e53935" emissive="#7a0d0d" roughness={0.4} />
              </mesh>
            ))}
        </Puerto>
        <Linea f={f} inicio={e.en("peso")} texto="demasiado peso arriba" y={500} tam={56} />
        <Sello f={f} inicio={e.en("inestable")} texto="INESTABLE" x={540} y={680} tam={86} giro={-6} />
        <Caja f={f} inicio={e.en("prisa")} texto="El rey tenía prisa" y={1330} x={400} tam={46} fondo="#7a4a22" />
      </AbsoluteFill>
    );
  },

  // 5. Prueba: 30 marineros corren de una banda a otra por la cubierta
  prueba: ({ f }) => {
    const e = esc.prueba;
    const t = tramo(f, 0, e.dur);
    const corre = f >= e.en("corrian") - 10;
    const fase = corre ? (f - e.en("corrian") + 10) * 0.07 : 0;
    const cam = lerp3([-30, 17, 26], [-27, 15, 22], t);
    return (
      <AbsoluteFill>
        <Puerto f={f} cam={cam} mira={[2, 4, 0]} fov={44}>
          <Vasa f={f} escora={0.07 * Math.sin(fase - 0.6) * (corre ? 1 : 0)} velas={false}>
            <Marineros f={f} fase={fase} quietos={!corre} />
          </Vasa>
        </Puerto>
        <Caja f={f} inicio={e.en("prueba")} texto="Prueba de estabilidad" y={500} tam={46} fondo="#1b2a44" />
        <Contador f={f} inicio={e.en("30")} hasta={30} y={570} tam={130} />
        <Linea f={f} inicio={e.en("marineros")} texto="marineros" y={740} tam={54} />
        <Linea f={f} inicio={e.en("lado")} texto="de una banda a la otra" y={820} tam={46} />
      </AbsoluteFill>
    );
  },

  // 6. Pararon: el balanceo crece, paran la prueba… y aun así zarpa
  pararon: ({ f }) => {
    const e = esc.pararon;
    const stop = e.en("pararon");
    const fase = 2.4 + Math.min(f, stop) * 0.08;
    const amp = f < stop ? lerp(0.1, 0.22, tramo(f, 0, stop)) : 0.22 * Math.exp(-(f - stop) / 30);
    const esc2 = amp * Math.sin(f < stop ? fase - 0.6 : 2.4 + stop * 0.08 - 0.6 + (f - stop) * 0.12);
    const cam = lerp3([-27, 15, 22], [-24, 13, 19], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Puerto f={f} cam={cam} mira={[2, 4, 0]} fov={44}>
          <Vasa f={f} escora={esc2} velas={false}>
            <Marineros f={f} fase={fase} quietos={f >= stop} />
          </Vasa>
        </Puerto>
        <Caja f={f} inicio={e.en("tercera")} texto="3.ª carrera" y={500} tam={50} fondo="#1b2a44" />
        <Sello f={f} inicio={stop} texto="¡PARAD!" x={540} y={680} tam={100} giro={-7} />
        <Titular f={f} inicio={e.en("zarpo") - 6} texto={"Y AUN ASÍ,\nZARPÓ"} y={1150} tam={84} />
      </AbsoluteFill>
    );
  },

  // 7. Ráfaga: navega unos 1.300 m y una ráfaga lo tumba
  rafaga: ({ f }) => {
    const e = esc.rafaga;
    const r = e.en("rafaga");
    const x = lerp(0, 10, f / e.dur);
    const esco = f < r ? 0.04 * Math.sin(f * 0.07) : lerp(0.04, 0.5, tramo(f, r, e.en("tumbo") + 10));
    const cam = lerp3([x + 40, 12, 90], [x + 30, 10, 80], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Puerto f={f} cam={cam} mira={[x, 14, 0]} fov={46}>
          <Vasa f={f} pos={[x, 0, 0]} escora={esco} troneras={1} canones={1} />
          <Espuma pos={[x, 0, 0]} op={0.3} />
          <Rafaga f={f} inicio={r - 6} />
        </Puerto>
        <Contador f={f} inicio={e.en("trescientos") - 6} hasta={1300} y={480} tam={120} sufijo=" m" />
        <Linea f={f} inicio={e.en("trescientos") - 3} texto="es todo lo que navegó" y={640} tam={46} />
        <Sello f={f} inicio={r} texto="¡RÁFAGA!" x={520} y={800} tam={80} giro={-8} color="#1b5fb8" />
      </AbsoluteFill>
    );
  },

  // 8. Troneras: con el barco tumbado, el agua entra por las troneras abiertas
  troneras: ({ f }) => {
    const e = esc.troneras;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([16, 3, 32], [7, 2.6, 28], t);
    const sal = e.en("saludo");
    return (
      <AbsoluteFill>
        <Puerto f={f} cam={cam} mira={[-3, 2.2, 0]} fov={44}>
          <Vasa f={f} escora={0.5 + 0.02 * Math.sin(f * 0.1)} troneras={1} canones={1} />
          {XS_TRONERAS.slice(3, 11).map((x, i) => (
            <Nube key={x} f={f + i * 13} centro={[x, 0.2, 5.4]} n={10} radio={0.8} sube={1.6} op={0.85} inicio={e.en("agua") - 4 + i * 2} />
          ))}
          <Nube f={f} centro={[-8, 5.5, 8]} n={22} radio={2.2} sube={4} color="#d9d6cf" op={0.8} inicio={sal - 2} />
        </Puerto>
        <Linea f={f} inicio={e.en("agua")} texto="¡entra el agua!" y={500} tam={60} color="#9fd8ff" />
        <Caja f={f} inicio={e.en("troneras")} texto="Troneras abiertas" y={620} tam={48} fondo="#1b2a44" />
        <Caja f={f} inicio={sal - 4} texto="para disparar el saludo" y={720} tam={40} fondo="#7a4a22" />
      </AbsoluteFill>
    );
  },

  // 9. Hundido: se va al fondo frente al puerto
  hundido: ({ f }) => {
    const e = esc.hundido;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([60, 10, 95], [50, 9, 85], t);
    return (
      <AbsoluteFill>
        <Puerto f={f} cam={cam} mira={[0, 10, 0]} fov={44}>
          <Vasa f={f} escora={lerp(0.6, 0.85, t)} pos={[0, -lerp(4, 22, t), 0]} troneras={1} canones={1} />
          <Nube f={f} centro={[0, 0.3, 4]} n={50} radio={16} sube={2} op={0.6} />
        </Puerto>
        <Reloj f={f} desde={17} hasta={e.dur * 0.6} y={500} />
        <Linea f={f} inicio={e.en("puerto")} texto="frente al puerto" y={600} tam={52} />
        <Caja f={f} inicio={e.en("30")} texto="Entre 30 y 50 muertos" y={1320} x={420} tam={46} fondo="#5a1414" />
      </AbsoluteFill>
    );
  },

  // 10. Rescate: 333 años en el fondo y lo reflotan en 1961
  rescate: ({ f }) => {
    const e = esc.rescate;
    const sube = tramo(f, e.en("flote") - 10, e.dur + 20) * 14;
    const cam = lerp3([30, 9, 38], [24, 10, 30], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <BajoAgua cam={cam} mira={[-2, 6 + sube * 0.6, 0]}>
          <Fondo f={f} />
          <Vasa f={f} pos={[0, 4.4 + sube, 0]} escora={0.06} viejo rotos velas={false} troneras={0.3} canones={0} />
          {f >= e.en("flote") - 20 &&
            [-14, -5, 5, 14].map((x) => (
              <mesh key={x} position={[x, 40 + sube, 0]}>
                <cylinderGeometry args={[0.12, 0.12, 60, 6]} />
                <meshStandardMaterial color="#222" roughness={0.6} />
              </mesh>
            ))}
        </BajoAgua>
        <Contador f={f} inicio={e.en("333")} hasta={333} y={480} tam={170} />
        <Linea f={f} inicio={e.en("anos")} texto="años bajo el agua" y={690} tam={56} />
        <Titular f={f} inicio={e.en("1961")} texto="1961" y={780} tam={120} color="#ffffff" />
      </AbsoluteFill>
    );
  },

  // 11. Gusano: el Báltico, poco salado, sin broma: la madera casi intacta
  gusano: ({ f }) => {
    const e = esc.gusano;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([-38, 9, 20], [-34, 8, 14], t);
    return (
      <AbsoluteFill>
        <BajoAgua cam={cam} mira={[-20, 8, 0]} fov={44}>
          <Fondo f={f} />
          <Vasa f={f} pos={[0, 4.4, 0]} escora={0.06} viejo rotos velas={false} troneras={0.3} canones={0} />
        </BajoAgua>
        <Caja f={f} inicio={e.en("salada")} texto="Báltico: agua poco salada" y={500} tam={44} fondo="#1b2a44" />
        <Sello f={f} inicio={e.en("gusano")} texto="SIN GUSANO DE LA MADERA" x={540} y={650} tam={52} giro={-5} />
        <Linea f={f} inicio={e.en("devora") + 4} texto="(la «broma», Teredo navalis)" y={760} tam={40} />
        <Titular f={f} inicio={e.en("intacto") - 4} texto="98 % ORIGINAL" y={1160} tam={96} />
      </AbsoluteFill>
    );
  },

  // 12. Final: en el museo, y la pregunta A / B
  final: ({ f }) => {
    const e = esc.final;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([62, 9, 66], [52, 9, 58], t);
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#0b0b0e", "#16161a"]} niebla="#0b0b0e" nieblaRango={[110, 260]} camara={cam} mira={[-2, 15, 0]} fov={46} sol={{ elevacion: 50, azimut: 110 }} luz={1.2} colorLuz="#ffe2b8">
          <Suelo tipo="liso" color="#2a2a2e" tam={300} />
          {[-14, -4, 6, 16].map((x) => (
            <mesh key={x} position={[x, 1, 0]} castShadow>
              <boxGeometry args={[1.2, 2, 6]} />
              <meshStandardMaterial color="#5a5a5e" roughness={0.6} />
            </mesh>
          ))}
          <Vasa f={f} pos={[0, 6.8, 0]} viejo velas={false} troneras={1} canones={0} />
        </Escenario3D>
        <Caja f={f} inicio={e.en("museo")} texto="Museo Vasa · Estocolmo" y={500} tam={44} fondo="#1b2a44" />
        <Titular f={f} inicio={e.en("conocias") - 4} texto="¿LO CONOCÍAS?" y={570} tam={90} />
        <Opcion f={f} inicio={e.en("a")} letra="A" texto="Sí" color="#2563eb" y={740} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 0} />
        <Opcion f={f} inicio={e.en("b")} letra="B" texto="No" color="#d62828" y={900} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 1} />
        <Titular f={f} inicio={e.en("comenta")} texto="COMENTA A O B" y={1080} tam={84} color="#ffffff" />
      </AbsoluteFill>
    );
  },
});
