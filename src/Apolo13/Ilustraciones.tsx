// «Apolo 13: la nave que explotó camino de la Luna… y volvió» en 3D (motor src/comun/Mundo3D.tsx).
// El avatar va abajo a la derecha (ReelBase): aquí no se dibuja; los rótulos van de y 480 hacia abajo y dejan libre
// la esquina x > 720, y > 1420.
// La nave (módulo de servicio + módulo de mando + módulo lunar acoplado) va a lo largo del eje x, con la proa en +x.
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate } from "remotion";
import * as THREE from "three";
import { Dibujo } from "../comun/tipos";
import { azar, Escenario3D, lerp, lerp3, Persona, Suelo, texturaSuelo, tramo, V3 } from "../comun/Mundo3D";
import { Caja, Linea, SANS, Sello, Titular } from "../comun/PiezasNapoleon";
import { Opcion } from "../Desierto/Ilustraciones";
import { humo } from "../Tambora/Ilustraciones";
import { AlarmaRoja, Consola, LM, Palo, texMuro, texPantalla, TierraCielo } from "../Apolo/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SOL = { elevacion: 18, azimut: 60 };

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
// la Luna: mares oscuros, tierras altas claras y cráteres con rayos
const texLuna = () =>
  lienzo("luna", 1024, 512, (g) => {
    g.fillStyle = "#a9a7a2";
    g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 2600; i++) {
      const l = 140 + azar(i) * 60;
      g.fillStyle = `rgba(${l},${l - 2},${l - 6},0.18)`;
      g.beginPath();
      g.arc(azar(i + 0.1) * 1024, azar(i + 0.2) * 512, 3 + azar(i + 0.3) * 18, 0, Math.PI * 2);
      g.fill();
    }
    // mares
    for (let m = 0; m < 9; m++) {
      const cx = 200 + azar(m * 7) * 600;
      const cy = 140 + azar(m * 7 + 1) * 220;
      for (let k = 0; k < 14; k++) {
        g.fillStyle = "rgba(70,70,72,0.22)";
        g.beginPath();
        g.ellipse(cx + (azar(m * 31 + k) - 0.5) * 140, cy + (azar(m * 37 + k) - 0.5) * 90, 30 + azar(m * 41 + k) * 70, 20 + azar(m * 43 + k) * 50, azar(k), 0, Math.PI * 2);
        g.fill();
      }
    }
    // cráteres
    for (let i = 0; i < 420; i++) {
      const x = azar(i + 5.1) * 1024;
      const y = azar(i + 5.2) * 512;
      const r = 1.5 + azar(i + 5.3) ** 3 * 22;
      g.fillStyle = "rgba(40,40,40,0.35)";
      g.beginPath();
      g.arc(x + r * 0.15, y + r * 0.15, r, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "rgba(235,235,230,0.35)";
      g.lineWidth = Math.max(1, r * 0.2);
      g.beginPath();
      g.arc(x, y, r, Math.PI * 0.9, Math.PI * 1.9);
      g.stroke();
    }
  });
// módulo de servicio: aluminio blanco con paneles radiadores
const texServicio = () =>
  lienzo(
    "servicio",
    512,
    256,
    (g) => {
      g.fillStyle = "#d9dbdc";
      g.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 ? "#c7c9cb" : "#e4e5e6";
        g.fillRect(i * 85, 0, 85, 256);
        g.fillStyle = "rgba(60,60,60,0.5)";
        g.fillRect(i * 85, 0, 2, 256);
      }
      g.fillStyle = "rgba(60,60,60,0.35)";
      for (let y = 20; y < 256; y += 9) g.fillRect(300, y, 120, 2);
    },
    true,
  );
// panel de mandos del interior (gris con interruptores)
const texPanel = () =>
  lienzo(
    "panel",
    256,
    256,
    (g) => {
      g.fillStyle = "#4a4e53";
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 90; i++) {
        const x = azar(i) * 240;
        const y = azar(i + 0.5) * 240;
        g.fillStyle = azar(i + 0.2) > 0.85 ? "#e8e8e0" : "#2c2f33";
        g.fillRect(x, y, 8, 12);
        g.fillStyle = "#d0d0c8";
        g.fillRect(x + 2, y - 6, 4, 6);
      }
      g.strokeStyle = "rgba(0,0,0,0.5)";
      for (let k = 0; k < 256; k += 64) g.strokeRect(k, 0, 64, 256);
    },
    true,
  );
// gajos del paracaídas: naranja y blanco
const texParacaidas = () =>
  lienzo(
    "paracaidas",
    256,
    64,
    (g) => {
      for (let i = 0; i < 16; i++) {
        g.fillStyle = i % 2 ? "#f4f1ea" : "#e4572e";
        g.fillRect(i * 16, 0, 16, 64);
      }
    },
    true,
  );

// ---------- piezas del espacio ----------
export const EstrellasEsfera: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p: number[] = [];
    for (let i = 0; i < 3000; i++) {
      const a = azar(i) * Math.PI * 2;
      const b = Math.acos(2 * azar(i + 0.5) - 1);
      p.push(Math.sin(b) * Math.cos(a) * 1200, Math.cos(b) * 1200, Math.sin(b) * Math.sin(a) * 1200);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    return g;
  }, []);
  return (
    <points geometry={geo}>
      <pointsMaterial color="#ffffff" size={1.7} sizeAttenuation={false} fog={false} transparent opacity={0.9} />
    </points>
  );
};
export const Luna3D: React.FC<{ pos: V3; r: number; giro?: number }> = ({ pos, r, giro = 0 }) => (
  <mesh position={pos} rotation={[0.2, giro, 0]}>
    <sphereGeometry args={[r, 96, 64]} />
    <meshStandardMaterial map={texLuna()} bumpMap={texLuna()} bumpScale={2} roughness={1} fog={false} />
  </mesh>
);
export const Espacio: React.FC<{ cam: V3; mira: V3; fov?: number; sol?: { elevacion: number; azimut: number }; luz?: number; children: React.ReactNode }> = ({ cam, mira, fov = 42, sol = SOL, luz = 1.2, children }) => (
  <Escenario3D cielo={["#000000", "#000000"]} niebla="#000000" nieblaRango={[3000, 6000]} camara={cam} mira={mira} fov={fov} sol={sol} luz={luz} colorLuz="#fff8ee">
    <EstrellasEsfera />
    {children}
  </Escenario3D>
);

// módulo de mando (cono) — se usa solo en la reentrada; el origen es el centro del escudo térmico y la punta mira a +x
const ModuloMando: React.FC<{ quemado?: boolean }> = ({ quemado }) => (
  <group>
    <mesh position={[1.6, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow receiveShadow>
      <cylinderGeometry args={[0.38, 1.96, 3.2, 40]} />
      <meshStandardMaterial color={quemado ? "#8f8a84" : "#e3e6ea"} metalness={quemado ? 0.3 : 0.92} roughness={quemado ? 0.7 : 0.22} />
    </mesh>
    <mesh position={[-0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[1.96, 1.7, 0.3, 40]} />
      <meshStandardMaterial color={quemado ? "#3a2a1e" : "#8a5a32"} roughness={0.9} />
    </mesh>
    <mesh position={[3.3, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <cylinderGeometry args={[0.3, 0.38, 0.25, 20]} />
      <meshStandardMaterial color="#aaa" metalness={0.7} roughness={0.3} />
    </mesh>
    {[-0.6, 0.6].map((y) => (
      <mesh key={y} position={[1.5, y, 1.32]} rotation={[0, 0, 0]}>
        <planeGeometry args={[0.35, 0.35]} />
        <meshStandardMaterial color="#0b0d12" metalness={0.9} roughness={0.1} />
      </mesh>
    ))}
  </group>
);

// Apolo 13 entero: módulo de servicio (SM) + módulo de mando (CM) + módulo lunar «Aquarius» acoplado en la punta.
// rota: 0 = intacto; >0 = frames desde la explosión del tanque de oxígeno (panel del sector 4 arrancado).
const Nave: React.FC<{ f: number; pos?: V3; rot?: V3; rota?: number; fuga?: number; luces?: boolean; conLM?: boolean }> = ({ f, pos = [0, 0, 0], rot = [0, 0, 0], rota = 0, fuga = 0, luces = false, conLM = true }) => {
  const tex = texServicio();
  const panel = rota > 0;
  const tPanel = rota;
  return (
    <group position={pos} rotation={rot}>
      {/* módulo de servicio */}
      <mesh position={[-3.75, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[1.96, 1.96, 7.5, 48, 1, false, 0.6, Math.PI * 2 - 1.2]} />
        <meshStandardMaterial map={tex} metalness={0.55} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      {/* interior del sector 4: tanques esféricos (se ve cuando salta el panel) */}
      <mesh position={[-3.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.9, 1.9, 7.4, 24, 1, true, -0.6, 1.2]} />
        <meshStandardMaterial color="#2a2622" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {[-2.4, -4.6].map((x) => (
        <mesh key={x} position={[x, 0, 1.1]}>
          <sphereGeometry args={[0.65, 20, 14]} />
          <meshStandardMaterial color={panel ? "#4a3a2c" : "#c9c4b8"} metalness={0.5} roughness={0.5} />
        </mesh>
      ))}
      {/* panel del sector 4 (sale volando con la explosión) */}
      <group position={panel ? [-3.75 + tPanel * 0.04, tPanel * 0.05, tPanel * 0.22] : [-3.75, 0, 0]} rotation={panel ? [tPanel * 0.05, tPanel * 0.03, tPanel * 0.04] : [0, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[1.97, 1.97, 7.5, 16, 1, true, -0.6, 1.2]} />
          <meshStandardMaterial map={tex} metalness={0.55} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* tapas del cilindro */}
      {[0.02, -7.52].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.95, 1.95, 0.05, 48]} />
          <meshStandardMaterial color="#b9bbbd" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      {/* tobera del motor principal */}
      <mesh position={[-8.9, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[1.25, 0.5, 2.8, 32, 1, true]} />
        <meshStandardMaterial color="#5a5550" metalness={0.7} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      {/* propulsores RCS */}
      {[0, 1, 2, 3].map((k) => {
        const a = (k * Math.PI) / 2 + Math.PI / 4;
        return (
          <mesh key={k} position={[-1.4, Math.cos(a) * 2.05, Math.sin(a) * 2.05]} castShadow>
            <boxGeometry args={[0.5, 0.35, 0.35]} />
            <meshStandardMaterial color="#e8e8e6" metalness={0.4} roughness={0.4} />
          </mesh>
        );
      })}
      {/* antena de alta ganancia */}
      <Palo de={[-7.3, -1.9, 0]} a={[-8.2, -3.6, 0]} r={0.06} color="#ccc" />
      {[-0.45, 0.45].map((dy) =>
        [-0.45, 0.45].map((dz) => (
          <mesh key={`${dy}${dz}`} position={[-8.4, -3.8 + dy, dz]} rotation={[0, 0, -0.5]}>
            <cylinderGeometry args={[0.42, 0.05, 0.18, 20, 1, true]} />
            <meshStandardMaterial color="#ececea" metalness={0.3} roughness={0.4} side={THREE.DoubleSide} />
          </mesh>
        )),
      )}
      {/* módulo de mando */}
      <ModuloMando />
      {/* módulo lunar acoplado punta con punta */}
      {conLM && <LM f={f} pos={[8.95, 0, 0]} rot={[0, 0, Math.PI / 2]} sondas={false} />}
      {/* ventanas encendidas del LM (los tres se refugian dentro) */}
      {conLM && luces && (
        <pointLight position={[5.2, 0, 1.8]} color="#ffd9a0" intensity={8} distance={6} />
      )}
      {/* chorro de oxígeno que se escapa */}
      {fuga > 0 && <Chorro f={f} fuerza={fuga} />}
    </group>
  );
};
// gas que sale del sector 4 hacia +z y se abre
const Chorro: React.FC<{ f: number; fuerza: number }> = ({ f, fuerza }) => {
  const tex = humo();
  return (
    <group position={[-3.5, 0, 2.1]}>
      {Array.from({ length: 70 }, (_, i) => {
        const t = (f * (0.03 + azar(i) * 0.02) + azar(i + 3)) % 1;
        const a = azar(i + 1) * Math.PI * 2;
        const ab = t * 5 * (0.4 + azar(i + 2));
        return (
          <sprite key={i} position={[Math.cos(a) * ab, Math.sin(a) * ab, t * 16]} scale={[0.6 + t * 5, 0.6 + t * 5, 1]}>
            <spriteMaterial map={tex} color="#e8eef5" transparent opacity={(1 - t) * 0.55 * fuerza} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};
// estallido: bola blanca, chispas y trozos
const Estallido: React.FC<{ f: number; inicio: number }> = ({ f, inicio }) => {
  if (f < inicio) return null;
  const t = f - inicio;
  const tex = humo();
  return (
    <group position={[-3.5, 0, 2.2]}>
      {t < 14 && (
        <mesh>
          <sphereGeometry args={[1 + t * 0.5, 20, 14]} />
          <meshBasicMaterial color="#fff4dc" transparent opacity={Math.max(0, 1 - t / 14)} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      )}
      {Array.from({ length: 50 }, (_, i) => {
        const d = new THREE.Vector3(azar(i) - 0.5, azar(i + 1) - 0.5, 0.4 + azar(i + 2)).normalize();
        const v = 0.25 + azar(i + 3) * 0.5;
        const p = d.multiplyScalar(t * v);
        return (
          <sprite key={i} position={p.toArray()} scale={[1 + t * 0.12, 1 + t * 0.12, 1]}>
            <spriteMaterial map={tex} color="#dfe6ee" transparent opacity={Math.max(0, 0.75 - t / 90)} depthWrite={false} />
          </sprite>
        );
      })}
      {Array.from({ length: 22 }, (_, i) => {
        const d = new THREE.Vector3(azar(i + 9) - 0.5, azar(i + 10) - 0.5, 0.3 + azar(i + 11)).normalize();
        const p = d.multiplyScalar(t * (0.3 + azar(i + 12) * 0.6));
        return (
          <mesh key={i} position={p.toArray()} rotation={[t * 0.2 * azar(i), t * 0.15, i]}>
            <boxGeometry args={[0.25 + azar(i + 13) * 0.4, 0.04, 0.2 + azar(i + 14) * 0.3]} />
            <meshStandardMaterial color="#cfd2d4" metalness={0.6} roughness={0.4} />
          </mesh>
        );
      })}
    </group>
  );
};

// sala de control de Houston (filas de consolas y la gran pantalla)
const SalaControl: React.FC<{ f: number; levanta?: boolean }> = ({ f, levanta }) => (
  <group>
    <Suelo tipo="liso" color="#34373d" tam={60} />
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
    {[0, 1, 2].map((fila) => (
      <group key={fila} position={[0, fila * 0.45, -6 + fila * 2.6]}>
        <mesh position={[0, -0.23, 0.3]} receiveShadow>
          <boxGeometry args={[14, 0.45, 2.6]} />
          <meshStandardMaterial color="#2a2d33" roughness={0.9} />
        </mesh>
        {Array.from({ length: 5 }, (_, i) => {
          const x = -3.6 + i * 1.8;
          const s = fila * 5 + i;
          const de_pie = levanta && azar(s + 7) > 0.45;
          return (
            <group key={i}>
              <Consola pos={[x, 0, 0]} s={s} />
              <Persona
                pos={[x, 0, 0.85]}
                giro={Math.PI}
                escala={0.82}
                camisa={azar(s) > 0.5 ? "#e9eef2" : "#d9dde2"}
                pantalon="#2b2f3a"
                pelo={azar(s + 1) > 0.5 ? "#2a1a10" : "#5a4632"}
                estilo={{ pelo: "corto", corbata: azar(s + 2) > 0.5 ? "#1d2a44" : "#5a1f1f", cuello: "#ffffff" }}
                f={f}
                semilla={s}
                pose={de_pie ? { brazoDer: 0.4, adelanteDer: 1.2, codoDer: 1.4, cabeza: Math.sin(f * 0.1 + s) * 0.3 } : { adelanteDer: 0.6, adelanteIzq: 0.5, codoDer: 0.9, codoIzq: 0.9, inclinar: 0.15 }}
              />
            </group>
          );
        })}
      </group>
    ))}
  </group>
);

// cabina del módulo lunar por dentro (paneles, ventana triangular, luz roja de alarma, vaho)
const Cabina: React.FC<{ f: number; vaho?: number; escarcha?: number; rojo?: number }> = ({ f, vaho = 0, escarcha = 0, rojo = 0 }) => {
  const tex = texPanel();
  tex.repeat.set(3, 3);
  const tx = humo();
  const pared = (pos: V3, rot: V3, w: number, h: number) => (
    <mesh position={pos} rotation={rot} receiveShadow>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} color={new THREE.Color("#ffffff").lerp(new THREE.Color("#cfe6ff"), escarcha)} roughness={lerp(0.7, 0.3, escarcha)} side={THREE.DoubleSide} />
    </mesh>
  );
  return (
    <group>
      {pared([0, 1.3, -1.6], [0, 0, 0], 3.4, 2.6)}
      {pared([-1.7, 1.3, 0], [0, Math.PI / 2, 0], 3.2, 2.6)}
      {pared([1.7, 1.3, 0], [0, -Math.PI / 2, 0], 3.2, 2.6)}
      {pared([0, 0, 0], [-Math.PI / 2, 0, 0], 3.4, 3.2)}
      {pared([0, 2.6, 0], [Math.PI / 2, 0, 0], 3.4, 3.2)}
      {/* ventana triangular con el espacio */}
      {[-1, 1].map((l) => (
        <mesh key={l} position={[l * 0.8, 1.75, -1.58]} rotation={[0, 0, l > 0 ? Math.PI : 0]}>
          <circleGeometry args={[0.42, 3]} />
          <meshBasicMaterial color="#05070c" />
        </mesh>
      ))}
      {/* bombillas de aviso */}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[-0.9 + i * 0.26, 0.95, -1.57]}>
          <planeGeometry args={[0.18, 0.12]} />
          <meshBasicMaterial color={i % 3 === 0 && rojo > 0 && Math.floor(f / 8) % 2 === 0 ? "#ff3020" : "#3b2a20"} toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, 2.2, 0.6]} color="#ffe6c4" intensity={2.2} distance={6} />
      {rojo > 0 && <pointLight position={[0, 1.2, -1]} color="#ff2a10" intensity={rojo * (2 + Math.sin(f * 0.5) * 1.5)} distance={5} />}
      {vaho > 0 &&
        Array.from({ length: 26 }, (_, i) => (
          <sprite key={i} position={[(azar(i) - 0.5) * 2.6 + Math.sin(f * 0.02 + i) * 0.2, 0.4 + azar(i + 1) * 1.8, -1.2 + azar(i + 2) * 2]} scale={[1.4, 1.4, 1]}>
            <spriteMaterial map={tx} color="#b7c9b0" transparent opacity={0.22 * vaho} depthWrite={false} />
          </sprite>
        ))}
    </group>
  );
};

// filtros de hidróxido de litio: el cuadrado del módulo de mando y el redondo del LM
const FiltroCuadrado: React.FC<{ pos: V3; rot?: V3 }> = ({ pos, rot = [0, 0, 0] }) => (
  <group position={pos} rotation={rot}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[0.5, 0.5, 0.3]} />
      <meshStandardMaterial color="#9aa0a6" metalness={0.5} roughness={0.4} />
    </mesh>
    {Array.from({ length: 7 }, (_, i) => (
      <mesh key={i} position={[-0.18 + i * 0.06, 0, 0.152]}>
        <boxGeometry args={[0.02, 0.42, 0.01]} />
        <meshStandardMaterial color="#3d4248" roughness={0.6} />
      </mesh>
    ))}
  </group>
);
const FiltroRedondo: React.FC<{ pos: V3; rot?: V3 }> = ({ pos, rot = [0, 0, 0] }) => (
  <group position={pos} rotation={rot}>
    <mesh castShadow receiveShadow>
      <cylinderGeometry args={[0.24, 0.24, 0.36, 40]} />
      <meshStandardMaterial color="#b7bcc1" metalness={0.6} roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.182, 0]}>
      <cylinderGeometry args={[0.2, 0.2, 0.01, 40]} />
      <meshStandardMaterial color="#3d4248" roughness={0.6} />
    </mesh>
  </group>
);
const Estudio: React.FC<{ cam: V3; mira: V3; children: React.ReactNode }> = ({ cam, mira, children }) => (
  <Escenario3D cielo={["#0d1119", "#18202c"]} niebla="#0d1119" nieblaRango={[4, 18]} camara={cam} mira={mira} fov={40} sol={{ elevacion: 50, azimut: 150 }} luz={1}>
    <Suelo tipo="liso" color="#1c1f26" tam={40} />
    <mesh position={[0, 0.72, 0]} receiveShadow castShadow>
      <boxGeometry args={[2.4, 0.06, 1.3]} />
      <meshStandardMaterial color="#3a3f47" roughness={0.5} metalness={0.2} />
    </mesh>
    {children}
  </Escenario3D>
);

// paracaídas: cúpula de gajos naranjas y blancos con sus cuerdas hasta la cápsula
const Paracaidas: React.FC<{ pos: V3; r?: number; abre?: number; ancla: V3 }> = ({ pos, r = 6, abre = 1, ancla }) => {
  const s = Math.max(0.05, abre);
  return (
    <group>
      <mesh position={pos} scale={[s, 0.6 + 0.4 * s, s]} castShadow>
        <sphereGeometry args={[r, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
        <meshStandardMaterial map={texParacaidas()} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const borde: V3 = [pos[0] + Math.cos(a) * r * 0.78 * s, pos[1] + r * 0.35, pos[2] + Math.sin(a) * r * 0.78 * s];
        return <Palo key={i} de={borde} a={ancla} r={0.02} color="#ddd" />;
      })}
    </group>
  );
};
const Oceano: React.FC<{ f: number }> = ({ f }) => {
  const { relieve } = texturaSuelo("arena", "#808080", 300);
  relieve.offset.set(f * 0.0008, f * 0.0012);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[4000, 4000]} />
      <meshPhysicalMaterial color="#1d5f86" roughness={0.12} metalness={0.1} clearcoat={1} normalMap={relieve} normalScale={new THREE.Vector2(0.6, 0.6)} />
    </mesh>
  );
};

// ---------- piezas HTML ----------
const Barra: React.FC<{ f: number; inicio: number; etiqueta: string; de: number; a: number; dur: number; x: number; y: number; color?: string }> = ({ f, inicio, etiqueta, de, a, dur, x, y, color = "#43a047" }) => {
  if (f < inicio) return null;
  const v = interpolate(f, [inicio, inicio + dur], [de, a], clamp);
  const o = interpolate(f, [inicio, inicio + 8], [0, 1], clamp);
  const alerta = v < 0.3 || (a > de && v > 0.7);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 400, opacity: o, fontFamily: SANS, color: "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 900, fontSize: 30, letterSpacing: 1, textShadow: "0 0 8px #000" }}>
        <span>{etiqueta}</span>
        <span style={{ color: alerta ? "#ff5252" : "#fff" }}>{Math.round(v * 100)} %</span>
      </div>
      <div style={{ marginTop: 8, height: 34, borderRadius: 17, border: "4px solid #fff", background: "rgba(0,0,0,0.55)", overflow: "hidden" }}>
        <div style={{ width: `${v * 100}%`, height: "100%", background: alerta ? "#e53935" : color, boxShadow: alerta && f % 10 < 5 ? "0 0 20px #ff1744" : undefined }} />
      </div>
    </div>
  );
};
// iconos de astronauta
const Astro: React.FC<{ color: string }> = ({ color }) => (
  <svg width={70} height={100} viewBox="0 0 70 100">
    <circle cx={35} cy={24} r={20} fill="#f2f2f2" stroke={color} strokeWidth={5} />
    <rect x={22} y={16} width={26} height={14} rx={7} fill="#e0a33a" />
    <rect x={12} y={46} width={46} height={50} rx={16} fill="#f2f2f2" stroke={color} strokeWidth={5} />
  </svg>
);
const Comparacion: React.FC<{ f: number; inicio: number; titulo: string; personas: number; dias: string; y: number; color: string }> = ({ f, inicio, titulo, personas, dias, y, color }) => {
  if (f < inicio) return null;
  const s = interpolate(f, [inicio, inicio + 10], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 60, top: y, width: 860, padding: "18px 26px", borderRadius: 26, background: "rgba(8,12,24,0.82)", border: `4px solid ${color}`, opacity: s, transform: `translateX(${(1 - s) * -120}px)`, fontFamily: SANS, color: "#fff" }}>
      <div style={{ fontWeight: 900, fontSize: 34, color, letterSpacing: 2 }}>{titulo}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
        {Array.from({ length: personas }, (_, i) => (
          <div key={i} style={{ transform: `scale(${interpolate(f, [inicio + 4 + i * 5, inicio + 10 + i * 5], [0, 1], clamp)})` }}>
            <Astro color={color} />
          </div>
        ))}
        <div style={{ marginLeft: "auto", fontWeight: 900, fontSize: 56 }}>{dias}</div>
      </div>
    </div>
  );
};
const Termometro: React.FC<{ f: number; inicio: number; y: number }> = ({ f, inicio, y }) => {
  if (f < inicio) return null;
  const t = interpolate(f, [inicio, inicio + 40], [21, 3], clamp);
  const o = interpolate(f, [inicio, inicio + 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 70, top: y, opacity: o, display: "flex", alignItems: "center", gap: 22, fontFamily: "Georgia, serif" }}>
      <div style={{ width: 46, height: 300, borderRadius: 23, border: "5px solid #fff", background: "rgba(0,0,0,0.5)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${(t / 25) * 100}%`, background: t < 8 ? "#4fc3f7" : "#ff7043" }} />
      </div>
      <div style={{ fontWeight: 900, fontSize: 110, color: t < 8 ? "#9fdcff" : "#fff", textShadow: "0 6px 20px rgba(0,0,0,0.8)" }}>{Math.round(t)} °C</div>
    </div>
  );
};
// contador del apagón de radio
const Apagon: React.FC<{ f: number; inicio: number; fin: number; y: number }> = ({ f, inicio, fin, y }) => {
  if (f < inicio) return null;
  const seg = Math.round(interpolate(f, [inicio, fin], [0, 360], clamp));
  const ok = f >= fin;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: SANS, fontWeight: 900, color: ok ? "#69f0ae" : "#ff5252", textShadow: "0 6px 20px rgba(0,0,0,0.85)" }}>
      <div style={{ fontSize: 44, letterSpacing: 3 }}>{ok ? "📡 ¡SEÑAL!" : "📡 SIN SEÑAL"}</div>
      <div style={{ fontSize: 120, fontFamily: "Georgia, serif" }}>
        {Math.floor(seg / 60)}:{String(seg % 60).padStart(2, "0")}
      </div>
    </div>
  );
};
const Destello: React.FC<{ f: number; en: number }> = ({ f, en }) => {
  const o = interpolate(f, [en, en + 2, en + 14], [0, 0.9, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: "#fff8e8", opacity: o }} /> : null;
};
const Escarcha: React.FC<{ f: number; inicio: number }> = ({ f, inicio }) => {
  const o = interpolate(f, [inicio, inicio + 40], [0, 0.85], clamp);
  return o > 0 ? <AbsoluteFill style={{ boxShadow: `inset 0 0 260px 90px rgba(200,235,255,${o})`, pointerEvents: "none" }} /> : null;
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  // 1. Gancho: la nave en el espacio y, de pronto, estalla el tanque de oxígeno
  gancho: ({ f }) => {
    const e = esc.gancho;
    const t = tramo(f, 0, e.dur);
    const ex = e.en("exploto");
    const tiembla = f > ex && f < ex + 20 ? Math.sin(f * 3) * 0.3 : 0;
    const cam = lerp3([14, 6, 30], [6, 4, 24], t);
    return (
      <AbsoluteFill>
        <Espacio cam={[cam[0] + tiembla, cam[1], cam[2]]} mira={[0, 1, 0]} fov={42}>
          <TierraCielo pos={[-300, -160, -900]} r={120} />
          <Nave f={f} rot={[0.15, 0.35, 0.05]} rota={f > ex ? f - ex : 0} fuga={f > ex ? 1 : 0} />
          <group rotation={[0.15, 0.35, 0.05]}>
            <Estallido f={f} inicio={ex} />
          </group>
        </Espacio>
        <Destello f={f} en={ex} />
        <Linea f={f} inicio={0} texto="Apolo 13 · 1970" y={290} tam={54} color="#f2c230" />
        <Titular f={f} inicio={ex} texto="¡EXPLOTÓ!" y={380} tam={150} color="#ff5a4d" />
        <Caja f={f} inicio={e.en("kilometros")} texto="a 300.000 km de la Tierra" y={600} tam={46} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 2. Tripulación: la nave camino de la Luna
  tripulacion: ({ f }) => {
    const e = esc.tripulacion;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([-26, 5, 16], [-20, 3, 22], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[4, 1, 0]} fov={44}>
          <Luna3D pos={[500, 60, -500]} r={150} giro={f * 0.0005} />
          <Nave f={f} rot={[0.05, -0.2, 0.02]} />
        </Espacio>
        <Caja f={f} inicio={e.en("1970")} texto="Abril de 1970" y={500} tam={50} fondo="#1b2a44" />
        <Caja f={f} inicio={e.en("lovell")} texto="Jim Lovell" y={1120} x={330} tam={42} fondo="#7a4a22" giro={-2} />
        <Caja f={f} inicio={e.en("swigert")} texto="Jack Swigert" y={1220} x={330} tam={42} fondo="#7a4a22" giro={2} />
        <Caja f={f} inicio={e.en("haise")} texto="Fred Haise" y={1320} x={330} tam={42} fondo="#7a4a22" giro={-1} />
        <Linea f={f} inicio={e.en("luna")} texto="rumbo a la Luna" y={600} tam={54} />
      </AbsoluteFill>
    );
  },

  // 3. Problema: Houston escucha el aviso
  problema: ({ f }) => {
    const e = esc.problema;
    const t = tramo(f, 0, e.dur);
    const h = e.en("houston");
    const cam = lerp3([2.5, 5.0, 12], [1, 4.3, 9.5], t);
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#141922", "#0c1017"]} niebla="#0c1017" nieblaRango={[18, 60]} camara={cam} mira={[0, 2.4, -7]} fov={46} sol={{ elevacion: 60, azimut: 160 }} luz={0.7} colorLuz="#e7f0ff">
          <SalaControl f={f} levanta={f > e.en("problema")} />
        </Escenario3D>
        <AlarmaRoja f={f} desde={e.en("problema")} />
        <Titular f={f} inicio={h} texto={"«HOUSTON, HEMOS TENIDO\nUN PROBLEMA»"} y={500} tam={66} color="#ffffff" />
        <Caja f={f} inicio={h + 6} texto="Jack Swigert" y={700} tam={40} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 4. Muerta: el módulo de servicio abierto escupe oxígeno; las reservas caen
  muerta: ({ f }) => {
    const e = esc.muerta;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([2, 6, 24], [-2, 4, 19], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[-3.6, 0.3, 0]} fov={42}>
          <TierraCielo pos={[-500, 200, -900]} r={90} />
          <Nave f={f} rota={200} fuga={1} />
        </Espacio>
        <Barra f={f} inicio={e.en("oxigeno") - 4} etiqueta="OXÍGENO" de={0.6} a={0.04} dur={e.dur - 10} x={70} y={500} />
        <Barra f={f} inicio={e.en("electricidad") - 4} etiqueta="ELECTRICIDAD" de={0.7} a={0.05} dur={e.dur - 20} x={70} y={610} color="#ffca28" />
        <Sello f={f} inicio={e.en("muerta") - 6} texto="NAVE MUERTA" x={540} y={1280} tam={76} giro={-6} />
      </AbsoluteFill>
    );
  },

  // 5. Salvavidas: el módulo lunar, con luz dentro, se convierte en el refugio
  salvavidas: ({ f }) => {
    const e = esc.salvavidas;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([16, 6, 16], [12, 2, 18], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[6, 0, 0]} fov={44}>
          <Luna3D pos={[400, -80, -700]} r={160} />
          <Nave f={f} rota={200} fuga={0.3} luces />
        </Espacio>
        <Caja f={f} inicio={e.en("modulo")} texto="Módulo lunar «Aquarius»" y={500} tam={46} fondo="#1b2a44" />
        <Titular f={f} inicio={e.en("salvavidas") - 4} texto={"BOTE\nSALVAVIDAS"} y={590} tam={110} />
      </AbsoluteFill>
    );
  },

  // 6. Aguantar: previsto para 2 personas 2 días; tuvieron que ser 3 casi 4 días
  aguantar: ({ f }) => {
    const e = esc.aguantar;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([22, 3, 26], [18, 6, 22], t);
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[3, 0, 0]} fov={44}>
          <Luna3D pos={[-300, 200, -800]} r={170} />
          <Nave f={f} rot={[f * 0.001, 0.4, 0]} rota={200} luces />
        </Espacio>
        <Comparacion f={f} inicio={e.en("dos")} titulo="PREVISTO" personas={2} dias="2 días" y={500} color="#43a047" />
        <Comparacion f={f} inicio={e.en("tres")} titulo="REALIDAD" personas={3} dias="≈ 4 días" y={720} color="#e53935" />
      </AbsoluteFill>
    );
  },

  // 7. CO2: dentro de la cabina el aire se carga de dióxido de carbono
  co2: ({ f }) => {
    const e = esc.co2;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([0.5, 1.4, 1.4], [-0.2, 1.3, 1.0], t);
    const vaho = tramo(f, e.en("aire") - 6, e.dur);
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#06080c", "#06080c"]} niebla="#06080c" nieblaRango={[6, 20]} camara={cam} mira={[0, 1.3, -1.6]} fov={60} sol={{ elevacion: 40, azimut: 150 }} luz={0.35}>
          <Cabina f={f} vaho={vaho} rojo={f > e.en("dioxido") ? 1 : 0} />
        </Escenario3D>
        <AlarmaRoja f={f} desde={e.en("dioxido")} />
        <Barra f={f} inicio={e.en("aire") - 4} etiqueta="CO₂ EN EL AIRE" de={0.15} a={0.9} dur={e.dur - 10} x={70} y={500} />
        <Titular f={f} inicio={e.en("dioxido")} texto="CO₂" y={640} tam={170} color="#ff5a4d" />
        <Linea f={f} inicio={e.en("exhalamos") - 4} texto="el gas que exhalamos" y={860} tam={52} />
      </AbsoluteFill>
    );
  },

  // 8. Filtros: cuadrado contra redondo
  filtros: ({ f }) => {
    const e = esc.filtros;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([0.3, 1.75, 2.9], [0, 1.6, 2.4], t);
    const g = f * 0.02;
    return (
      <AbsoluteFill>
        <Estudio cam={cam} mira={[0, 0.95, 0]}>
          <FiltroCuadrado pos={[-0.38, 1.02, 0]} rot={[0, 0.4 + g, 0]} />
          <FiltroRedondo pos={[0.38, 0.93, 0]} rot={[0, -g, 0]} />
        </Estudio>
        <Caja f={f} inicio={e.en("cuadrados")} texto="Nave principal: CUADRADO" y={520} x={540} tam={42} fondo="#1b2a44" />
        <Caja f={f} inicio={e.en("redondos") - 4} texto="Módulo lunar: REDONDO" y={610} x={540} tam={42} fondo="#7a4a22" />
        <Sello f={f} inicio={e.en("redondos") + 4} texto="NO ENCAJAN" x={540} y={1330} tam={80} giro={-6} />
      </AbsoluteFill>
    );
  },

  // 9. Adaptador: cinta americana, bolsa de plástico y cartón
  adaptador: ({ f }) => {
    const e = esc.adaptador;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([0.5, 1.8, 2.6], [0.2, 1.6, 2.1], t);
    const cinta = f >= e.en("cinta");
    const bolsa = tramo(f, e.en("bolsas") - 4, e.en("bolsas") + 10);
    const carton = f >= e.en("carton");
    const manguera = tramo(f, e.en("construyeron") - 4, e.en("adaptador") + 6);
    const ok = f >= e.en("funciono");
    return (
      <AbsoluteFill>
        <Estudio cam={cam} mira={[0, 1.0, 0]}>
          <FiltroCuadrado pos={[0, 1.0, 0]} rot={[0, 0.35, 0]} />
          {bolsa > 0 && (
            <mesh position={[0, 1.05, 0.12]} scale={[0.34 * bolsa, 0.3 * bolsa, 0.26 * bolsa]}>
              <sphereGeometry args={[1, 24, 16]} />
              <meshPhysicalMaterial color="#e8f0f4" transparent opacity={0.45} roughness={0.15} transmission={0.4} />
            </mesh>
          )}
          {carton && (
            <mesh position={[0.05, 1.03, 0.3]} rotation={[0.2, 0.35, 0.1]}>
              <boxGeometry args={[0.42, 0.3, 0.008]} />
              <meshStandardMaterial color="#b8915e" roughness={0.95} />
            </mesh>
          )}
          {cinta &&
            [-0.1, 0.05, 0.18].map((y, i) => (
              <mesh key={i} position={[0, 1.0 + y * 0.8, 0]} rotation={[0, 0.35, 0.15 * (i - 1)]}>
                <boxGeometry args={[0.6, 0.05, 0.42]} />
                <meshStandardMaterial color="#8c9096" roughness={0.55} metalness={0.2} />
              </mesh>
            ))}
          {manguera > 0 && (
            <mesh position={[0.35, 1.05, 0.2]} rotation={[Math.PI / 2, 0, -0.4]}>
              <torusGeometry args={[0.28, 0.035, 10, 32, Math.PI * 1.3 * manguera]} />
              <meshStandardMaterial color="#2d5d8f" roughness={0.5} />
            </mesh>
          )}
        </Estudio>
        <Caja f={f} inicio={e.en("cinta")} texto="Cinta americana" y={500} x={330} tam={40} fondo="#1b2a44" giro={-3} />
        <Caja f={f} inicio={e.en("bolsas")} texto="Bolsas de plástico" y={590} x={560} tam={40} fondo="#1b2a44" giro={2} />
        <Caja f={f} inicio={e.en("carton")} texto="Cartón" y={680} x={380} tam={40} fondo="#1b2a44" giro={-2} />
        <Titular f={f} inicio={e.en("adaptador")} texto="EL «BUZÓN»" y={1150} tam={90} />
        <Sello f={f} inicio={e.en("funciono")} texto="FUNCIONÓ" x={480} y={1320} tam={84} giro={-6} color="#2e7d32" />
        {ok && <Barra f={f} inicio={e.en("funciono")} etiqueta="CO₂ EN EL AIRE" de={0.9} a={0.2} dur={30} x={560} y={780} />}
      </AbsoluteFill>
    );
  },

  // 10. Frío: rodean la Luna, la cabina se queda a pocos grados
  frio: ({ f }) => {
    const e = esc.frio;
    const t = tramo(f, 0, e.dur);
    const x = lerp(-60, 60, f / e.dur);
    const cam: V3 = [x - 30, 30, 50];
    return (
      <AbsoluteFill>
        <Espacio cam={cam} mira={[x, 0, 0]} fov={44} sol={{ elevacion: 10, azimut: 30 }} luz={0.7}>
          <Luna3D pos={[0, -330, -60]} r={320} giro={t * 0.3} />
          <TierraCielo pos={[600, 120, -900]} r={70} />
          <Nave f={f} pos={[x, 0, 0]} rot={[0, 0.1, 0]} rota={200} luces />
        </Espacio>
        <Escarcha f={f} inicio={e.en("frio") - 6} />
        <Termometro f={f} inicio={e.en("frio") - 4} y={520} />
        <Caja f={f} inicio={e.en("luna")} texto="Dando la vuelta a la Luna" y={900} tam={44} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 11. Reentrada: la cápsula arde en la atmósfera, la radio calla… y por fin se abren los paracaídas
  reentrada: ({ f }) => {
    const e = esc.reentrada;
    const v = e.en("voz") - 6;
    const tex = humo();
    if (f < v) {
      const t = tramo(f, 0, v);
      const cam = lerp3([10, 4, 14], [7, 3, 11], t);
      return (
        <AbsoluteFill>
          <Espacio cam={cam} mira={[0, 0, 0]} fov={46} sol={{ elevacion: 20, azimut: 80 }}>
            <TierraCielo pos={[0, -620, -300]} r={560} />
            <group rotation={[0, 0, -0.5]}>
              <ModuloMando quemado />
              {Array.from({ length: 60 }, (_, i) => {
                const k = (f * (0.06 + azar(i) * 0.04) + azar(i + 1)) % 1;
                const a = azar(i + 2) * Math.PI * 2;
                const r = 2.1 + k * 1.2;
                return (
                  <sprite key={i} position={[-0.6 + k * 9, Math.cos(a) * r * (1 - k * 0.3), Math.sin(a) * r * (1 - k * 0.3)]} scale={[2.5 - k, 2.5 - k, 1]}>
                    <spriteMaterial map={tex} color={new THREE.Color("#ffb24a").lerp(new THREE.Color("#ff4a1a"), k)} transparent opacity={(1 - k) * 0.8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
                  </sprite>
                );
              })}
              <mesh position={[-0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <sphereGeometry args={[2.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshBasicMaterial color="#ffd27a" transparent opacity={0.55 + Math.sin(f * 0.9) * 0.1} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
              </mesh>
            </group>
          </Espacio>
          <Caja f={f} inicio={e.en("atmosfera")} texto="Reentrada: más de 2.000 °C" y={500} tam={44} fondo="#5a1414" />
          <Apagon f={f} inicio={e.en("silencio") - 6} fin={v} y={580} />
          <Caja f={f} inicio={e.en("normal") - 2} texto="Lo normal: unos 4 minutos" y={860} tam={38} fondo="#1b2a44" />
        </AbsoluteFill>
      );
    }
    const g = f - v;
    const y = 40 - g * 0.12;
    const cam: V3 = [22, y - 8, 34];
    return (
      <AbsoluteFill>
        <Escenario3D camara={cam} mira={[0, y + 6, 0]} fov={46} niebla="#cfe3f2" nieblaRango={[200, 1600]} sol={{ elevacion: 40, azimut: 140 }}>
          <Oceano f={f} />
          <group position={[0, y, 0]}>
            <group rotation={[0, 0, Math.PI / 2]}>
              <ModuloMando quemado />
            </group>
            {[-1, 0, 1].map((k) => (
              <Paracaidas key={k} pos={[k * 9, 22 - Math.abs(k) * 2, k === 0 ? -3 : 2]} r={7} abre={tramo(g, 0, 16)} ancla={[0, 3.4, 0]} />
            ))}
          </group>
        </Escenario3D>
        <Apagon f={f} inicio={0} fin={v} y={580} />
        <Sello f={f} inicio={v + 4} texto="¡ESTÁN VIVOS!" x={520} y={900} tam={84} giro={-6} color="#2e7d32" />
      </AbsoluteFill>
    );
  },

  // 12. Final: la cápsula flota en el Pacífico; la pregunta A / B
  final: ({ f }) => {
    const e = esc.final;
    const t = tramo(f, 0, e.dur);
    const cam = lerp3([12, 3, 16], [9, 2.5, 13], t);
    return (
      <AbsoluteFill>
        <Escenario3D camara={cam} mira={[0, 2.5, 0]} fov={46} niebla="#cfe3f2" nieblaRango={[150, 1500]} sol={{ elevacion: 35, azimut: 140 }}>
          <Oceano f={f} />
          <group position={[0, 0.6 + Math.sin(f * 0.08) * 0.15, 0]} rotation={[Math.sin(f * 0.05) * 0.06, 0, Math.PI / 2 + Math.sin(f * 0.06) * 0.05]}>
            <ModuloMando quemado />
          </group>
          <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.3, 0.4, 12, 32]} />
            <meshStandardMaterial color="#e8a33a" roughness={0.6} />
          </mesh>
        </Escenario3D>
        <Caja f={f} inicio={0} texto="17 de abril de 1970 · Pacífico" y={500} tam={40} fondo="#1b2a44" />
        <Titular f={f} inicio={0} texto="¿TÚ HABRÍAS AGUANTADO?" y={570} tam={70} />
        <Opcion f={f} inicio={e.en("a")} letra="A" texto="Sí" color="#2563eb" y={720} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 0} />
        <Opcion f={f} inicio={e.en("b")} letra="B" texto="Ni loco" color="#d62828" y={880} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 1} />
        <Titular f={f} inicio={e.en("comenta")} texto="COMENTA A O B" y={1060} tam={84} color="#ffffff" />
      </AbsoluteFill>
    );
  },
});
