// «El Hubble: el telescopio que salió miope» en 3D (motor src/comun/Mundo3D.tsx).
// El avatar va abajo a la derecha (ReelBase): aquí no se dibuja; los rótulos van de y 480 hacia abajo y dejan libre
// la esquina x > 720, y > 1420.
import React from "react";
import { AbsoluteFill, Img, interpolate } from "remotion";
import * as THREE from "three";
import { Dibujo } from "../comun/tipos";
import { azar, Escenario3D, lerp3, tramo, V3 } from "../comun/Mundo3D";
import { Caja, Linea, SANS, Sello, Titular } from "../comun/PiezasNapoleon";
import { Opcion } from "../Desierto/Ilustraciones";
import { Palo, TierraCielo } from "../Apolo/Ilustraciones";
import { Espacio } from "../Apolo13/Ilustraciones";
import { campoProfundo } from "../Webb/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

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
// manta térmica plateada del tubo, con paneles
const texManta = () =>
  textura("manta", 512, 512, (g) => {
    g.fillStyle = "#c9ccd0";
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64)
      for (let x = 0; x < 512; x += 64) {
        const k = 0.85 + azar(x * 7 + y) * 0.2;
        g.fillStyle = `rgb(${Math.floor(205 * k)},${Math.floor(208 * k)},${Math.floor(212 * k)})`;
        g.fillRect(x + 2, y + 2, 60, 60);
      }
    g.strokeStyle = "rgba(60,60,60,0.35)";
    g.lineWidth = 3;
    for (let x = 0; x <= 512; x += 64) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 512);
      g.stroke();
    }
  });
const texPanel = () =>
  textura("panelH", 128, 512, (g) => {
    g.fillStyle = "#1a1030";
    g.fillRect(0, 0, 128, 512);
    for (let y = 0; y < 512; y += 12)
      for (let x = 0; x < 128; x += 12) {
        const k = 0.7 + azar(x + y * 3) * 0.3;
        g.fillStyle = `rgb(${Math.floor(70 * k)},${Math.floor(50 * k)},${Math.floor(140 * k)})`;
        g.fillRect(x + 1, y + 1, 10, 10);
      }
    g.fillStyle = "#c9a94a";
    g.fillRect(62, 0, 4, 512);
  });

// ---------- el Hubble ----------
// 13,2 m de largo y 4,2 m de diámetro. Origen en el centro; la abertura mira a +y.
type PropsHubble = { pos?: V3; rot?: V3; escala?: number; puerta?: number; paneles?: number; gafas?: number };
const Hubble: React.FC<PropsHubble> = ({ pos = [0, 0, 0], rot = [0, 0, 0], escala = 1, puerta = 1, paneles = 1, gafas = 0 }) => {
  const manta = { map: texManta(), metalness: 0.85, roughness: 0.3 };
  return (
    <group position={pos} rotation={rot} scale={escala}>
      {/* tubo delantero */}
      <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.5, 1.5, 6.4, 40, 1, true]} />
        <meshStandardMaterial {...manta} side={THREE.DoubleSide} />
      </mesh>
      {/* cuerpo trasero más ancho (instrumentos) */}
      <mesh position={[0, -2.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.1, 2.1, 4.6, 40]} />
        <meshStandardMaterial {...manta} />
      </mesh>
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[1.5, 2.1, 0.5, 40]} />
        <meshStandardMaterial {...manta} />
      </mesh>
      <mesh position={[0, -5.15, 0]}>
        <cylinderGeometry args={[2.1, 1.9, 0.2, 40]} />
        <meshStandardMaterial color="#8d9196" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* interior oscuro del tubo */}
      <mesh position={[0, 5.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.48, 40]} />
        <meshBasicMaterial color="#05060a" />
      </mesh>
      {/* tapa de la abertura (bisagra en -x) */}
      <group position={[-1.5, 5.8, 0]} rotation={[0, 0, (Math.PI / 2) * 1.1 * puerta]}>
        <mesh position={[1.5, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.55, 40]} />
          <meshStandardMaterial color="#b8bcc0" metalness={0.8} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* paneles solares a los lados */}
      {[-1, 1].map((l) => (
        <group key={l} position={[0, -0.4, l * 2.2]}>
          <Palo de={[0, 0, 0]} a={[0, 0, l * 1.0]} r={0.08} color="#999" />
          <group position={[0, 0, l * (1.0 + 1.2 * paneles)]}>
            <mesh rotation={[0, Math.PI / 2, 0]} scale={[1, paneles, 1]}>
              <planeGeometry args={[2.4, 7.0]} />
              <meshStandardMaterial map={texPanel()} metalness={0.5} roughness={0.35} side={THREE.DoubleSide} emissive="#110a26" />
            </mesh>
          </group>
        </group>
      ))}
      {/* antenas de alta ganancia */}
      {[-1, 1].map((l) => (
        <group key={l} position={[l * 2.2, 0.8, 0]}>
          <Palo de={[0, 0, 0]} a={[l * 1.6, 0.4, 0]} r={0.05} color="#bbb" />
          <mesh position={[l * 1.7, 0.45, 0]} rotation={[0, 0, (l * Math.PI) / 2]}>
            <sphereGeometry args={[0.65, 24, 12, 0, Math.PI * 2, 0, Math.PI / 3]} />
            <meshStandardMaterial color="#e8e8e4" roughness={0.5} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      {/* las «gafas» (COSTAR, en broma): unas gafas de verdad delante de la abertura */}
      {gafas > 0 && (
        <group position={[0, 6.4, 1.2]} rotation={[-Math.PI / 2 + 0.25, 0, 0]} scale={gafas}>
          {[-1, 1].map((l) => (
            <group key={l} position={[l * 0.85, 0, 0]}>
              <mesh>
                <torusGeometry args={[0.7, 0.1, 12, 36]} />
                <meshStandardMaterial color="#111" roughness={0.4} />
              </mesh>
              <mesh>
                <circleGeometry args={[0.66, 32]} />
                <meshStandardMaterial color="#9fd3ff" transparent opacity={0.35} metalness={0.9} roughness={0.05} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[0.35, 0.12, 0.12]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        </group>
      )}
    </group>
  );
};

// ---------- el transbordador ----------
// Orbitador visto desde arriba con la bodega abierta. Origen en el centro de la bodega, morro hacia +z.
const formaAla = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 6);
  s.lineTo(11.5, -9);
  s.lineTo(11.5, -12);
  s.lineTo(0, -12);
  s.lineTo(0, 6);
  return s;
})();
const Transbordador: React.FC<{ pos?: V3; rot?: V3; escala?: number; abre?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], escala = 1, abre = 1 }) => (
  <group position={pos} rotation={rot} scale={escala}>
    {/* fuselaje */}
    <mesh position={[0, -1.2, 0]} castShadow receiveShadow>
      <boxGeometry args={[5.2, 3.2, 26]} />
      <meshStandardMaterial color="#f2f2ee" roughness={0.6} />
    </mesh>
    <mesh position={[0, -2.9, 0]}>
      <boxGeometry args={[5.4, 0.3, 26]} />
      <meshStandardMaterial color="#1c1c1c" roughness={0.9} />
    </mesh>
    {/* cabina y morro */}
    <mesh position={[0, -0.6, 15.5]} castShadow>
      <boxGeometry args={[5.2, 4.4, 5]} />
      <meshStandardMaterial color="#f2f2ee" roughness={0.6} />
    </mesh>
    <mesh position={[0, -1.2, 20]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.75]}>
      <coneGeometry args={[2.6, 5, 24]} />
      <meshStandardMaterial color="#f2f2ee" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.2, 17]} rotation={[-0.6, 0, 0]}>
      <boxGeometry args={[3.6, 0.1, 1.4]} />
      <meshStandardMaterial color="#111" metalness={0.6} roughness={0.15} />
    </mesh>
    {/* bodega abierta */}
    <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4.6, 25]} />
      <meshStandardMaterial color="#8e8a80" roughness={0.8} />
    </mesh>
    {[-1, 1].map((l) => (
      <group key={l} position={[l * 2.6, 0.4, 0]} rotation={[0, 0, l * (Math.PI * 0.95) * abre]}>
        <mesh position={[l * -0.0, 0, 0]}>
          <boxGeometry args={[0.1, 0.1, 25]} />
          <meshStandardMaterial color="#e0e0dc" />
        </mesh>
        <mesh position={[l * -1.3, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.6, 25]} />
          <meshStandardMaterial color="#e9e9e4" roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
      </group>
    ))}
    {/* alas */}
    {[-1, 1].map((l) => (
      <mesh key={l} position={[l * 2.4, -2.4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[l, 1, 1]}>
        <extrudeGeometry args={[formaAla, { depth: 0.5, bevelEnabled: false }]} />
        <meshStandardMaterial color="#f2f2ee" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
    ))}
    {/* deriva y motores */}
    <mesh position={[0, 4, -11]} rotation={[0, Math.PI / 2, 0]}>
      <boxGeometry args={[4, 8, 0.4]} />
      <meshStandardMaterial color="#f2f2ee" roughness={0.6} />
    </mesh>
    {[-1, 0, 1].map((k) => (
      <mesh key={k} position={[k * 1.5, -1 + (k === 0 ? 1.2 : 0), -14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.6, 0.9, 1.8, 20, 1, true]} />
        <meshStandardMaterial color="#555" metalness={0.7} roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
    ))}
  </group>
);

// astronauta con traje blanco (sencillo)
const Astronauta: React.FC<{ pos: V3; rot?: V3; f: number }> = ({ pos, rot = [0, 0, 0], f }) => (
  <group position={pos} rotation={rot}>
    <mesh>
      <capsuleGeometry args={[0.35, 0.7, 8, 16]} />
      <meshStandardMaterial color="#f4f4f2" roughness={0.7} />
    </mesh>
    <mesh position={[0, 0.85, 0]}>
      <sphereGeometry args={[0.3, 20, 14]} />
      <meshStandardMaterial color="#f4f4f2" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.85, 0.2]}>
      <sphereGeometry args={[0.2, 20, 14]} />
      <meshStandardMaterial color="#d9a840" metalness={1} roughness={0.1} />
    </mesh>
    <mesh position={[0, 0.2, -0.4]}>
      <boxGeometry args={[0.6, 0.8, 0.3]} />
      <meshStandardMaterial color="#e6e6e2" />
    </mesh>
    {[-1, 1].map((l) => (
      <group key={l} position={[l * 0.42, 0.35, 0]} rotation={[Math.sin(f * 0.05 + l) * 0.4 - 0.6, 0, l * 0.4]}>
        <mesh position={[0, -0.35, 0]}>
          <capsuleGeometry args={[0.12, 0.5, 6, 10]} />
          <meshStandardMaterial color="#f4f4f2" roughness={0.7} />
        </mesh>
      </group>
    ))}
    {[-1, 1].map((l) => (
      <mesh key={l} position={[l * 0.18, -0.8, 0]}>
        <capsuleGeometry args={[0.14, 0.55, 6, 10]} />
        <meshStandardMaterial color="#f4f4f2" roughness={0.7} />
      </mesh>
    ))}
  </group>
);

// espejo primario de 2,4 m con su agujero central
const Espejo: React.FC<{ f: number; bordes: number }> = ({ f, bordes }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.32, 1.2, 64]} />
      <meshStandardMaterial color="#dfe6ee" metalness={1} roughness={0.04} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, -0.16, 0]}>
      <cylinderGeometry args={[1.22, 1.22, 0.3, 64, 1, true]} />
      <meshStandardMaterial color="#9aa0a8" metalness={0.6} roughness={0.4} side={THREE.DoubleSide} />
    </mesh>
    {bordes > 0 && (
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.0, 1.2, 64]} />
        <meshBasicMaterial color="#ff3b2f" transparent opacity={bordes * (0.55 + Math.sin(f * 0.3) * 0.25)} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    )}
  </group>
);

// sala limpia (fondo de las escenas del espejo y de la máquina)
const SalaLimpia: React.FC<{ cam: V3; mira: V3; children: React.ReactNode }> = ({ cam, mira, children }) => (
  <Escenario3D cielo={["#cfd8df", "#eef2f4"]} niebla="#dfe6ea" nieblaRango={[8, 30]} camara={cam} mira={mira} fov={45} sol={{ elevacion: 70, azimut: 30 }} luz={0.9}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.32, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial color="#e8ecee" roughness={0.6} />
    </mesh>
    {children}
  </Escenario3D>
);

// ---------- piezas HTML ----------
const Foto: React.FC<{ src: string; desenfoque: number; x: number; y: number; w: number; h: number; o?: number; titulo: string; color: string }> = ({ src, desenfoque, x, y, w, h, o = 1, titulo, color }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, opacity: o, fontFamily: SANS }}>
    <div style={{ width: w, height: h, overflow: "hidden", borderRadius: 16, border: `5px solid ${color}`, boxShadow: "0 16px 40px rgba(0,0,0,0.7)" }}>
      <Img src={src} style={{ width: w, height: (w * 1920) / 1080, marginTop: -(((w * 1920) / 1080 - h) / 2), filter: `blur(${desenfoque}px)` }} />
    </div>
    <div style={{ marginTop: 10, textAlign: "center", color, fontWeight: 900, fontSize: 40, letterSpacing: 3, textShadow: "0 4px 12px #000" }}>{titulo}</div>
  </div>
);
const Contador: React.FC<{ f: number; inicio: number; fin: number; hasta: number; y: number; antes?: string; despues: string }> = ({ f, inicio, fin, hasta, y, antes = "", despues }) => {
  if (f < inicio - 4) return null;
  const n = Math.max(1, Math.round(interpolate(f, [inicio, fin], [1, hasta], clamp)));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, color: "#ffd166", fontSize: 120, textShadow: "0 8px 24px rgba(0,0,0,0.9)", opacity: interpolate(f, [inicio - 4, inicio], [0, 1], clamp) }}>
      {antes}
      {String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
      <span style={{ fontSize: 52, color: "#fff" }}> {despues}</span>
    </div>
  );
};
// un pelo frente al error de 2 micras
const Pelo: React.FC<{ f: number; inicio: number; pelo: number }> = ({ f, inicio, pelo }) => {
  const o1 = interpolate(f, [inicio - 6, inicio + 4], [0, 1], clamp);
  const o2 = interpolate(f, [pelo - 8, pelo + 4], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #1b2233 0%, #06080d 75%)", fontFamily: SANS }}>
      <div style={{ position: "absolute", left: 140, top: 680, width: 800, height: 800, borderRadius: 400, opacity: o2, transform: `scale(${0.5 + o2 * 0.5})`, background: "radial-gradient(circle at 40% 35%, #8a6a4a, #3a2614 70%)", boxShadow: "inset 0 0 60px rgba(0,0,0,0.6)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1040, textAlign: "center", color: "#fff", fontWeight: 900, fontSize: 44, opacity: o2 }}>un pelo (corte) ≈ 100 micras</div>
      <div style={{ position: "absolute", left: 525, top: 820, width: 16 * o1, height: 16 * o1, borderRadius: 8, background: "#ff3b2f", boxShadow: "0 0 30px #ff3b2f" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 870, textAlign: "center", color: "#ff7a6a", fontWeight: 900, fontSize: 40, opacity: o1 }}>el error: 2 micras</div>
    </AbsoluteFill>
  );
};
// titulares de burla (inventados) y risas
const Burla: React.FC<{ f: number; inicio: number; cine: number }> = ({ f, inicio, cine }) => {
  const tit = ["¿UN TELESCOPIO MIOPE?", "FIASCO EN ÓRBITA", "1.500 MILLONES… ¡BORROSOS!"];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #2b1d14 0%, #0d0806 80%)", fontFamily: "Georgia, serif" }}>
      {tit.map((t, i) => {
        const o = interpolate(f, [inicio + i * 8 - 6, inicio + i * 8 + 4], [0, 1], clamp);
        return (
          <div key={t} style={{ position: "absolute", left: 90 + i * 30, top: 640 + i * 190, width: 820, padding: "26px 30px", background: "#ece3cf", color: "#1c1712", fontWeight: 900, fontSize: 54, opacity: o, transform: `rotate(${[-4, 3, -2][i]}deg) scale(${0.6 + o * 0.4})`, boxShadow: "0 20px 50px rgba(0,0,0,0.7)", textAlign: "center" }}>
            {t}
          </div>
        );
      })}
      {Array.from({ length: 10 }, (_, i) => {
        const o = interpolate(f, [cine - 10 + i * 2, cine + i * 2], [0, 1], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: 80 + azar(i) * 560, top: 1260 + azar(i + 1) * 140 - o * 60, fontSize: 80, opacity: o * (1 - Math.max(0, o - 0.9)) }}>
            {i % 3 === 0 ? "🎬" : "😂"}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  // 1. Gancho: el Hubble sobre la Tierra
  gancho: ({ f }) => {
    const e = esc.gancho;
    const t = tramo(f, 0, e.dur);
    const a = 0.7 + t * 0.5;
    return (
      <AbsoluteFill>
        <Espacio cam={[Math.sin(a) * 30, 6, Math.cos(a) * 30]} mira={[0, -2, 0]} fov={42} sol={{ elevacion: 25, azimut: 40 }}>
          <TierraCielo pos={[0, -120, -60]} r={100} />
          <Hubble rot={[0.3, f * 0.002, 0.5]} />
        </Espacio>
        <Titular f={f} inicio={0} texto={"EL TELESCOPIO\nQUE SALIÓ MIOPE"} y={250} tam={92} />
        <Caja f={f} inicio={e.en("1500") - 4} texto="💰 1.500 millones de dólares" y={1250} tam={44} fondo="#7a4a22" />
      </AbsoluteFill>
    );
  },

  // 2. Lanzamiento: sale de la bodega del transbordador Discovery
  lanzamiento: ({ f }) => {
    const e = esc.lanzamiento;
    const t = tramo(f, 0, e.dur);
    const sale = tramo(f, e.en("discovery") - 10, e.dur);
    return (
      <AbsoluteFill>
        <Espacio cam={lerp3([44, 36, 52], [38, 32, 44], t)} mira={[0, 0, 0]} fov={46} sol={{ elevacion: 40, azimut: 40 }}>
          <TierraCielo pos={[0, -160, -40]} r={140} />
          <Transbordador pos={[0, -3, 0]} rot={[0, 0.3, 0]} />
          <Hubble pos={lerp3([0, 0, 0], [0, 9, 0], sale)} rot={[Math.PI / 2, 0.3, 0]} escala={0.9} puerta={0} paneles={sale} />
        </Espacio>
        <Titular f={f} inicio={e.en("hubble") - 4} texto="HUBBLE" y={490} tam={120} />
        <Caja f={f} inicio={e.en("autobus") - 4} texto="🚌 13 m · como un autobús" y={660} tam={44} fondo="#1b2a44" />
        <Linea f={f} inicio={e.en("discovery") - 6} texto="24 de abril de 1990 · transbordador Discovery" y={1330} tam={36} />
      </AbsoluteFill>
    );
  },

  // 3. Borrosas: la primera foto
  borrosas: ({ f }) => {
    const e = esc.borrosas;
    const o = interpolate(f, [e.en("fotos") - 8, e.en("fotos") + 4], [0, 1], clamp);
    return (
      <AbsoluteFill style={{ background: "#05060b" }}>
        <Foto src={campoProfundo()} desenfoque={9} x={140} y={620} w={800} h={700} o={o} titulo="PRIMERAS FOTOS" color="#ffffff" />
        <Sello f={f} inicio={e.en("borrosas") - 4} texto="BORROSAS" x={540} y={960} tam={110} giro={-10} color="#c0392b" />
        <Caja f={f} inicio={e.en("helado") - 4} texto="🥶 todos se quedaron helados" y={500} tam={42} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 4. El espejo de 2,4 m, mal en los bordes
  espejo: ({ f }) => {
    const e = esc.espejo;
    const t = tramo(f, 0, e.dur);
    const bordes = interpolate(f, [e.en("bordes") - 10, e.en("bordes")], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <SalaLimpia cam={lerp3([0, 4.6, 6.2], [1.0, 4.2, 5.4], t)} mira={[0, -0.3, 0]}>
          <Espejo f={f} bordes={bordes} />
          <pointLight position={[0, 4, 2]} color="#ffffff" intensity={20} distance={12} />
        </SalaLimpia>
        <Titular f={f} inicio={e.en("espejo") - 4} texto="EL ESPEJO" y={500} tam={110} color="#1b2a44" />
        <Caja f={f} inicio={e.en("24") - 4} texto="↔ 2,4 metros" y={650} tam={48} fondo="#1b2a44" />
        <Caja f={f} inicio={e.en("bordes") - 4} texto="❌ mal en los bordes" y={1270} tam={46} fondo="#a3201a" />
      </AbsoluteFill>
    );
  },

  // 5. Dos micras frente a un pelo
  micras: ({ f }) => {
    const e = esc.micras;
    return (
      <AbsoluteFill>
        <Pelo f={f} inicio={e.en("2")} pelo={e.en("pelo")} />
        <Titular f={f} inicio={e.en("2") - 4} texto="SOLO 2 MICRAS" y={490} tam={96} />
      </AbsoluteFill>
    );
  },

  // 6. La culpa: una pieza de la máquina de medir, 1,3 mm fuera de sitio
  culpa: ({ f }) => {
    const e = esc.culpa;
    const t = tramo(f, 0, e.dur);
    const mueve = tramo(f, e.en("13") - 10, e.en("13") + 6);
    const brillo = 0.5 + Math.sin(f * 0.3) * 0.5;
    return (
      <AbsoluteFill>
        <SalaLimpia cam={lerp3([5.6, 3.6, 8], [4.8, 3.3, 6.8], t)} mira={[0, 1.6, 0]}>
          <Espejo f={f} bordes={0} />
          {/* la máquina de medir (corrector nulo) encima del espejo */}
          {[-1, 1].map((l) => [-1, 1].map((m) => <Palo key={`${l}${m}`} de={[l * 0.6, 0, m * 0.6]} a={[l * 0.25, 3.2, m * 0.25]} r={0.03} color="#555" />))}
          <mesh position={[0, 2.6, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 1.6, 24, 1, true]} />
            <meshStandardMaterial color="#3a3f46" metalness={0.6} roughness={0.4} transparent opacity={0.55} side={THREE.DoubleSide} />
          </mesh>
          {[2.0, 2.6, 3.2].map((y, i) => (
            <mesh key={y} position={[i === 1 ? mueve * 0.35 : 0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.24, 24]} />
              <meshStandardMaterial color={i === 1 ? "#ff5a3a" : "#9fd3ff"} emissive={i === 1 ? "#ff2a10" : "#000"} emissiveIntensity={i === 1 ? brillo * mueve : 0} transparent opacity={0.85} side={THREE.DoubleSide} />
            </mesh>
          ))}
          <pointLight position={[0, 4, 2]} color="#ffffff" intensity={20} distance={12} />
        </SalaLimpia>
        <Caja f={f} inicio={e.en("maquina") - 4} texto="🔧 la máquina que lo midió" y={500} tam={44} fondo="#1b2a44" />
        <Titular f={f} inicio={e.en("13") - 4} texto="1,3 MM FUERA DE SITIO" y={1230} tam={70} color="#a3201a" />
      </AbsoluteFill>
    );
  },

  // 7. Burla: el hazmerreír del mundo
  burla: ({ f }) => {
    const e = esc.burla;
    return (
      <AbsoluteFill>
        <Burla f={f} inicio={e.en("hazmerreir")} cine={e.en("cine")} />
        <Caja f={f} inicio={e.en("hazmerreir") - 4} texto="😂 el hazmerreír del mundo" y={490} tam={44} fondo="#7a2020" />
      </AbsoluteFill>
    );
  },

  // 8. Gafas: 1993, siete astronautas lo arreglan
  gafas: ({ f }) => {
    const e = esc.gafas;
    const t = tramo(f, 0, e.dur);
    const g = tramo(f, e.en("gafas") - 14, e.en("gafas") + 4);
    return (
      <AbsoluteFill>
        <Espacio cam={lerp3([24, 14, 28], [20, 12, 23], t)} mira={[0, 1, 0]} fov={45} sol={{ elevacion: 30, azimut: 40 }}>
          <TierraCielo pos={[0, -120, -50]} r={100} />
          <Hubble rot={[0, 0.4, 0]} gafas={g} />
          <Astronauta pos={[2.6, 2.6, 2.4]} rot={[0.3, -0.8, 0.4]} f={f} />
          <Astronauta pos={[-2.8, -1.5, 2.6]} rot={[-0.2, 0.9, -0.5]} f={f + 30} />
        </Espacio>
        <Caja f={f} inicio={e.en("1993") - 4} texto="🧑‍🚀 1993 · 7 astronautas" y={490} tam={46} fondo="#1b2a44" />
        <Titular f={f} inicio={e.en("gafas") - 4} texto="¡UNAS GAFAS!" y={1220} tam={110} />
      </AbsoluteFill>
    );
  },

  // 9. Nítidas: antes y después
  nitidas: ({ f }) => {
    const e = esc.nitidas;
    const o1 = interpolate(f, [e.en("fotos") - 10, e.en("fotos")], [0, 1], clamp);
    const o2 = interpolate(f, [e.en("fotos") + 4, e.en("fotos") + 14], [0, 1], clamp);
    return (
      <AbsoluteFill style={{ background: "#05060b" }}>
        <Caja f={f} inicio={e.en("cinco") - 4} texto="🧑‍🚀 5 paseos espaciales" y={490} tam={44} fondo="#1b2a44" />
        <Foto src={campoProfundo()} desenfoque={10} x={60} y={640} w={470} h={620} o={o1} titulo="ANTES" color="#ff7a6a" />
        <Foto src={campoProfundo()} desenfoque={0} x={550} y={640} w={470} h={620} o={o2} titulo="DESPUÉS" color="#7dffa8" />
      </AbsoluteFill>
    );
  },

  // 10. El campo profundo: un trozo de cielo vacío lleno de galaxias
  campo: ({ f }) => {
    const e = esc.campo;
    const z = interpolate(f, [e.en("vacio") - 4, e.en("3000") - 4], [0.06, 1], { ...clamp, easing: (x) => x * x * x });
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        {Array.from({ length: 70 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: azar(i) * 1080, top: azar(i + 1) * 1920, width: 3, height: 3, borderRadius: 2, background: "#fff", opacity: (0.3 + azar(i + 2) * 0.6) * (1 - z) }} />
        ))}
        <div style={{ position: "absolute", left: 540 - 540 * z, top: 1000 - 960 * z, width: 1080 * z, height: 1920 * z, overflow: "hidden", border: z < 0.6 ? "4px solid #ffd166" : "none", boxShadow: z < 0.6 ? `0 0 ${30 + Math.sin(f * 0.25) * 15}px #ffd166` : "none" }}>
          <Img src={campoProfundo()} style={{ width: 1080 * z, height: 1920 * z }} />
        </div>
        <Caja f={f} inicio={2} texto="🔭 un trozo de cielo «vacío»" y={490} tam={42} fondo="#1b2a44" />
        <Contador f={f} inicio={e.en("3000") - 10} fin={e.en("3000") + 10} hasta={3000} y={1180} antes="~" despues="galaxias" />
      </AbsoluteFill>
    );
  },

  // 11. Edad: más de 35 años en órbita y la edad del universo
  edad: ({ f }) => {
    const e = esc.edad;
    const t = tramo(f, 0, e.dur);
    const a = -0.4 + t * 0.6;
    return (
      <AbsoluteFill>
        <Espacio cam={[Math.sin(a) * 34, 4, Math.cos(a) * 34]} mira={[0, -3, 0]} fov={42} sol={{ elevacion: 25, azimut: 40 }}>
          <TierraCielo pos={[0, -120, -60]} r={100} />
          <Hubble rot={[0.2, -0.6, -0.4]} />
        </Espacio>
        <Caja f={f} inicio={e.en("35") - 4} texto="⏳ +35 años funcionando" y={490} tam={46} fondo="#1b2a44" />
        <Titular f={f} inicio={e.en("13800") - 4} texto={"EL UNIVERSO:\n13.800 MILLONES\nDE AÑOS"} y={1060} tam={74} />
      </AbsoluteFill>
    );
  },

  // 12. Final: pregunta A / B
  final: ({ f }) => {
    const e = esc.final;
    const t = tramo(f, 0, e.dur);
    const a = 1.2 + t * 0.4;
    return (
      <AbsoluteFill>
        <Espacio cam={[Math.sin(a) * 34, 8, Math.cos(a) * 34]} mira={[0, 1, 0]} fov={42} sol={{ elevacion: 25, azimut: 40 }}>
          <TierraCielo pos={[0, -120, -60]} r={100} />
          <Hubble pos={[-3, -6, 0]} rot={[0.3, f * 0.002, 0.4]} escala={0.8} />
        </Espacio>
        <Titular f={f} inicio={0} texto={"¿SABÍAS QUE EL\nHUBBLE SALIÓ MIOPE?"} y={490} tam={66} />
        <Opcion f={f} inicio={e.en("a")} letra="A" texto="Sí" color="#2563eb" y={700} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 0} />
        <Opcion f={f} inicio={e.en("b")} letra="B" texto="Ni idea" color="#d62828" y={850} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 1} />
        <Titular f={f} inicio={e.en("comenta")} texto="COMENTA A O B" y={1010} tam={76} color="#ffffff" />
      </AbsoluteFill>
    );
  },
});
