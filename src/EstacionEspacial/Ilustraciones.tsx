// «La Estación Espacial Internacional» en 3D (motor src/comun/Mundo3D.tsx).
// El avatar va abajo a la derecha (ReelBase): aquí no se dibuja; los rótulos van de y 480 hacia abajo y dejan libre
// la esquina x > 720, y > 1420.
// La estación (metros aproximados): la viga principal va a lo largo de x (109 m), las alas de paneles solares se
// abren hacia ±z y los módulos habitables van en fila a lo largo de z, por debajo de la viga.
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import * as THREE from "three";
import { Dibujo } from "../comun/tipos";
import { azar, Escenario3D, lerp, lerp3, tramo, V3 } from "../comun/Mundo3D";
import { Caja, Linea, SANS, Sello, Titular } from "../comun/PiezasNapoleon";
import { Opcion } from "../Desierto/Ilustraciones";
import { Palo, TierraCielo } from "../Apolo/Ilustraciones";
import { Espacio } from "../Apolo13/Ilustraciones";
import { Halo, Velocimetro } from "../Marte7/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- texturas ----------
const cache: Record<string, THREE.CanvasTexture> = {};
const textura = (clave: string, w: number, h: number, dibuja: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  if (!cache[clave]) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    dibuja(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rep[0], rep[1]);
    cache[clave] = t;
  }
  return cache[clave];
};
const texPanel = () =>
  textura("panel", 128, 512, (g) => {
    g.fillStyle = "#3a2410";
    g.fillRect(0, 0, 128, 512);
    for (let y = 0; y < 512; y += 16)
      for (let x = 0; x < 128; x += 16) {
        const k = 0.75 + azar(x * 3 + y) * 0.25;
        g.fillStyle = `rgb(${Math.floor(196 * k)},${Math.floor(112 * k)},${Math.floor(42 * k)})`;
        g.fillRect(x + 1, y + 1, 14, 14);
      }
    g.fillStyle = "#1e1208";
    for (let y = 0; y < 512; y += 128) g.fillRect(0, y, 128, 4);
    g.fillRect(62, 0, 4, 512);
  });
const texViga = () =>
  textura(
    "viga",
    256,
    64,
    (g) => {
      g.fillStyle = "#8d8f93";
      g.fillRect(0, 0, 256, 64);
      g.strokeStyle = "#4a4c50";
      g.lineWidth = 4;
      for (let x = 0; x < 256; x += 32) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x + 32, 64);
        g.moveTo(x + 32, 0);
        g.lineTo(x, 64);
        g.stroke();
      }
      g.strokeRect(0, 0, 256, 64);
    },
    [14, 1],
  );
const texModulo = () =>
  textura("modulo", 256, 128, (g) => {
    g.fillStyle = "#e9e7e0";
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = "rgba(0,0,0,0.12)";
    for (let x = 0; x < 256; x += 32) {
      g.strokeRect(x, 0, 32, 64);
      g.strokeRect(x + 16, 64, 32, 64);
    }
  });
const texCampo = () =>
  textura("campo", 512, 330, (g) => {
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i % 2 ? "#2f8f3f" : "#36a047";
      g.fillRect((i * 512) / 10, 0, 512 / 10 + 1, 330);
    }
    g.strokeStyle = "#ffffff";
    g.lineWidth = 4;
    g.strokeRect(8, 8, 496, 314);
    g.beginPath();
    g.moveTo(256, 8);
    g.lineTo(256, 322);
    g.stroke();
    g.beginPath();
    g.arc(256, 165, 45, 0, Math.PI * 2);
    g.stroke();
    g.strokeRect(8, 85, 80, 160);
    g.strokeRect(424, 85, 80, 160);
  });

// ---------- la estación ----------
const PV_X = [-50, -36, 36, 50];
const Ala: React.FC<{ x: number; lado: number; abre: number }> = ({ x, lado, abre }) => {
  const largo = 34 * abre;
  if (largo <= 0.1) return null;
  return (
    <group position={[x, 0, lado * (2 + largo / 2)]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <planeGeometry args={[11.5, largo]} />
        <meshStandardMaterial map={texPanel()} metalness={0.5} roughness={0.35} side={THREE.DoubleSide} emissive="#2a1404" emissiveIntensity={0.3} />
      </mesh>
      <Palo de={[0, 0.1, -largo / 2]} a={[0, 0.1, largo / 2]} r={0.15} color="#c9c9c9" />
    </group>
  );
};
const Modulo: React.FC<{ de: V3; a: V3; r?: number; luces?: number }> = ({ de, a, r = 2.1, luces = 0 }) => {
  const d = new THREE.Vector3(...a).sub(new THREE.Vector3(...de));
  const largo = d.length();
  const centro = new THREE.Vector3(...de).add(d.clone().multiplyScalar(0.5));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <group position={centro.toArray() as V3} quaternion={q}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[r, r, largo, 28]} />
        <meshStandardMaterial map={texModulo()} roughness={0.7} metalness={0.15} />
      </mesh>
      {luces > 0 &&
        [-0.3, 0, 0.3].map((k) => (
          <mesh key={k} position={[r * 0.98, largo * k, 0]} rotation={[0, 0, Math.PI / 2]}>
            <circleGeometry args={[0.35, 16]} />
            <meshBasicMaterial color="#ffd78a" toneMapped={false} transparent opacity={luces} side={THREE.DoubleSide} />
          </mesh>
        ))}
    </group>
  );
};
type PropsEstacion = { pos?: V3; rot?: V3; escala?: number; piezas?: number; luces?: number; arde?: number; f?: number };
// piezas: 0 → 1 va apareciendo en el orden real aproximado (módulos rusos, nodos, viga, paneles)
const Estacion: React.FC<PropsEstacion> = ({ pos = [0, 0, 0], rot = [0, 0, 0], escala = 1, piezas = 1, luces = 0, arde = 0, f = 0 }) => {
  const ve = (desde: number) => piezas >= desde;
  const abre = (desde: number) => Math.min(1, Math.max(0, (piezas - desde) / 0.06));
  const desarmado = arde * 6;
  return (
    <group position={pos} rotation={rot} scale={escala}>
      {/* módulos presurizados en fila (z): Zvezda y Zarya detrás, nodos y laboratorios delante */}
      {ve(0) && <Modulo de={[0, -3.5, -34]} a={[0, -3.5, -20]} r={2.0} luces={luces} />}
      {ve(0) && (
        <group position={[0, -3.5, -30]}>
          {[-1, 1].map((l) => (
            <mesh key={l} position={[l * 9, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[14, 3.2]} />
              <meshStandardMaterial color="#1c2f66" metalness={0.5} roughness={0.3} side={THREE.DoubleSide} emissive="#0a1640" emissiveIntensity={0.4} />
            </mesh>
          ))}
        </group>
      )}
      {ve(0.05) && <Modulo de={[0, -3.5, -20]} a={[0, -3.5, -8]} r={2.0} luces={luces} />}
      {ve(0.12) && <Modulo de={[0, -3.5, -8]} a={[0, -3.5, -2]} r={2.3} luces={luces} />}
      {ve(0.2) && <Modulo de={[0, -3.5, -2]} a={[0, -3.5, 8.5]} r={2.2} luces={luces} />}
      {ve(0.45) && <Modulo de={[0, -3.5, 8.5]} a={[0, -3.5, 14]} r={2.3} luces={luces} />}
      {ve(0.55) && <Modulo de={[0, -3.5 + desarmado * 0.2, 14]} a={[-8 - desarmado, -3.5, 14]} r={2.2} luces={luces} />}
      {ve(0.6) && <Modulo de={[0, -3.5, 14]} a={[11 + desarmado, -3.5, 14]} r={2.2} luces={luces} />}
      {ve(0.5) && <Modulo de={[0, -3.5, 14]} a={[0, -3.5, 19]} r={1.9} luces={luces} />}
      {/* nave de carga/tripulación acoplada delante */}
      {ve(0.7) && (
        <group position={[0, -3.5, 21]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[1.9, 3, 24]} />
            <meshStandardMaterial color="#f2f2f2" roughness={0.5} />
          </mesh>
        </group>
      )}
      {/* viga principal */}
      {ve(0.25) && (
        <mesh position={[0, 0, 0]} scale={[lerp(0.15, 1, abre(0.25) * 0 + Math.min(1, (piezas - 0.25) / 0.3)), 1, 1]} castShadow>
          <boxGeometry args={[104, 1.7, 1.7]} />
          <meshStandardMaterial map={texViga()} metalness={0.6} roughness={0.45} />
        </mesh>
      )}
      {ve(0.25) && <Palo de={[0, 0, 0]} a={[0, -1.5, 0]} r={0.6} color="#9a9a9a" />}
      {/* radiadores blancos */}
      {ve(0.6) &&
        [-1, 1].map((l) => (
          <mesh key={l} position={[l * 22, -7.5, 0]}>
            <boxGeometry args={[3.2, 13, 0.15]} />
            <meshStandardMaterial color="#f4f4f2" roughness={0.6} />
          </mesh>
        ))}
      {/* paneles solares: 4 módulos × 2 alas */}
      {PV_X.map((x, k) => (
        <group key={x} position={[x + Math.sign(x) * desarmado * 3, desarmado * (k % 2 ? 1 : -1), 0]} rotation={[desarmado * 0.2 * (k % 2 ? 1 : -1), 0, desarmado * 0.1]}>
          <Ala x={0} lado={1} abre={abre(0.62 + k * 0.08)} />
          <Ala x={0} lado={-1} abre={abre(0.62 + k * 0.08)} />
          {ve(0.6 + k * 0.08) && (
            <mesh>
              <boxGeometry args={[2.2, 2.6, 2.6]} />
              <meshStandardMaterial color="#b0b0b0" metalness={0.6} roughness={0.4} />
            </mesh>
          )}
        </group>
      ))}
      {arde > 0 && (
        <group>
          <Halo pos={[0, -6, 0]} tam={90 * arde} color="#ff7a2a" opacidad={0.9} />
          <Halo pos={[0, -4, 0]} tam={50 * arde} color="#ffd890" />
          {Array.from({ length: 40 }, (_, i) => {
            const t = (f * 0.03 + azar(i)) % 1;
            return <Halo key={i} pos={[(azar(i + 1) - 0.5) * 100, t * 50, (azar(i + 2) - 0.5) * 60]} tam={(1 - t) * 8 * arde} color={i % 2 ? "#ff8a3a" : "#ffcf6a"} opacidad={1 - t} />;
          })}
        </group>
      )}
    </group>
  );
};
// la Tierra enorme por debajo (gira para dar sensación de velocidad)
const TierraAbajo: React.FC<{ giro?: number; r?: number; y?: number }> = ({ giro = 0, r = 900, y = -980 }) => (
  <group position={[0, y, 0]} rotation={[giro, 0.6, 0.2]}>
    <TierraCielo pos={[0, 0, 0]} r={r} />
  </group>
);

const Contador: React.FC<{ f: number; inicio: number; fin: number; hasta: number; y: number; antes?: string; despues: string; color?: string }> = ({ f, inicio, fin, hasta, y, antes = "", despues, color = "#ffd166" }) => {
  if (f < inicio - 4) return null;
  const n = Math.max(1, Math.round(interpolate(f, [inicio, fin], [1, hasta], clamp)));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, color, fontSize: 120, textShadow: "0 8px 24px rgba(0,0,0,0.9)", opacity: interpolate(f, [inicio - 4, inicio], [0, 1], clamp) }}>
      {antes}
      {n}
      <span style={{ fontSize: 52, color: "#fff" }}> {despues}</span>
    </div>
  );
};

// ciclo del agua a bordo (HTML)
const CicloAgua: React.FC<{ f: number; sudor: number; orina: number; fin: number }> = ({ f, sudor, orina, fin }) => {
  const paso = (desde: number) => interpolate(f, [desde, desde + 8], [0, 1], clamp);
  const nodos: [number, number, string, string, number][] = [
    [250, 720, "💦", "Sudor y vapor", paso(sudor - 6)],
    [830, 720, "🚽", "Orina", paso(orina - 6)],
    [540, 1010, "♻️", "Máquina de reciclaje", paso(orina + 6)],
    [540, 1290, "🥤", "Agua para beber", paso(fin)],
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #10233f 0%, #04070f 70%)" }}>
      {Array.from({ length: 80 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: azar(i) * 1080, top: azar(i + 1) * 1920, width: 2, height: 2, background: "#fff", opacity: 0.4 + azar(i + 2) * 0.5 }} />
      ))}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {[
          [250, 720, 540, 1010, paso(orina + 2)],
          [830, 720, 540, 1010, paso(orina + 2)],
          [540, 1010, 540, 1290, paso(fin - 4)],
        ].map(([x1, y1, x2, y2, o], i) => (
          <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * o} y2={y1 + (y2 - y1) * o} stroke="#7fd4ff" strokeWidth={8} strokeDasharray="18 14" strokeDashoffset={-f * 2} />
        ))}
      </svg>
      {nodos.map(([x, y, ico, txt, o], i) => (
        <div key={i} style={{ position: "absolute", left: x - 130, top: y - 95, width: 260, textAlign: "center", opacity: o, transform: `scale(${0.6 + o * 0.4})`, fontFamily: SANS }}>
          <div style={{ width: 150, height: 150, margin: "0 auto", borderRadius: 75, background: "rgba(127,212,255,0.15)", border: "4px solid #7fd4ff", fontSize: 84, lineHeight: "150px" }}>{ico}</div>
          <div style={{ color: "#fff", fontWeight: 900, fontSize: 32, marginTop: 8, textShadow: "0 4px 12px #000" }}>{txt}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
// ejercicio: reloj de 2 horas y huesos y músculos que se mantienen fuertes (HTML)
const Ejercicio: React.FC<{ f: number; dos: number; huesos: number; musculos: number }> = ({ f, dos, huesos, musculos }) => {
  const anillo = interpolate(f, [dos - 6, dos + 30], [0, 1], clamp);
  const icono = (desde: number) => interpolate(f, [desde - 6, desde + 4], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #1b2a44 0%, #070b14 75%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <circle cx={540} cy={880} r={210} stroke="rgba(255,255,255,0.15)" strokeWidth={30} fill="none" />
        <circle cx={540} cy={880} r={210} stroke="#ffd166" strokeWidth={30} fill="none" strokeLinecap="round" strokeDasharray={`${anillo * 1319} 1319`} transform="rotate(-90 540 880)" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, color: "#fff", fontSize: 150, lineHeight: 1 }}>
        2 h<div style={{ fontFamily: SANS, fontSize: 36, color: "#ffd166", letterSpacing: 3 }}>CADA DÍA</div>
      </div>
      {[
        [270, "🦴", "Huesos", icono(huesos)],
        [810, "💪", "Músculos", icono(musculos)],
      ].map(([x, ico, txt, o]) => (
        <div key={txt as string} style={{ position: "absolute", left: (x as number) - 120, top: 1170, width: 240, textAlign: "center", opacity: o as number, transform: `translateY(${(1 - (o as number)) * 40}px)`, fontFamily: SANS }}>
          <div style={{ fontSize: 110 }}>{ico}</div>
          <div style={{ color: "#fff", fontWeight: 900, fontSize: 34 }}>{txt}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontSize: 80, transform: `rotate(${Math.sin(f * 0.3) * 6}deg)` }}>🏃</div>
    </AbsoluteFill>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  // 1. Gancho: la estación sobre la Tierra
  gancho: ({ f }) => {
    const e = esc.gancho;
    const t = tramo(f, 0, e.dur);
    const a = 0.6 + t * 0.4;
    return (
      <AbsoluteFill>
        <Espacio cam={[Math.sin(a) * 120, 40, Math.cos(a) * 120]} mira={[0, -12, 0]} fov={46} sol={{ elevacion: 30, azimut: 40 }}>
          <TierraAbajo giro={f * 0.0006} />
          <Estacion />
        </Espacio>
        <Titular f={f} inicio={e.en("400") - 4} texto={"A 400 KM SOBRE\nTU CABEZA"} y={300} tam={96} />
        <Caja f={f} inicio={e.en("astronautas") - 4} texto="👩‍🚀 hay astronautas viviendo" y={1230} tam={44} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 2. Velocidad: 28.000 km/h
  velocidad: ({ f }) => {
    const e = esc.velocidad;
    const t = tramo(f, 0, e.dur);
    return (
      <AbsoluteFill>
        <Espacio cam={lerp3([70, 8, 70], [60, 4, 80], t)} mira={[0, -10, 0]} fov={46} sol={{ elevacion: 30, azimut: 40 }}>
          <TierraAbajo giro={f * 0.004} />
          <Estacion rot={[0, 0.3, 0]} />
        </Espacio>
        <Titular f={f} inicio={e.en("estacion") - 4} texto={"ESTACIÓN ESPACIAL\nINTERNACIONAL"} y={480} tam={70} />
        <Velocimetro f={f} inicio={e.en("28000") - 12} fin={e.en("28000") + 10} hasta={28000} unidad="km/h" y={1150} />
      </AbsoluteFill>
    );
  },

  // 3. Amaneceres: el Sol sale por el borde de la Tierra una y otra vez
  amaneceres: ({ f }) => {
    const e = esc.amaneceres;
    const ciclo = 40;
    const fase = (f % ciclo) / ciclo;
    const solY = lerp(-30, 40, fase);
    return (
      <AbsoluteFill>
        <Espacio cam={[0, 30, 260]} mira={[0, 20, 0]} fov={46} sol={{ elevacion: 5, azimut: 180 }} luz={0.8}>
          <TierraAbajo r={900} y={-900} giro={0.4} />
          <Halo pos={[0, solY, -700]} tam={lerp(160, 260, Math.sin(fase * Math.PI))} color="#ffd9a0" opacidad={Math.sin(fase * Math.PI)} />
          <Halo pos={[0, solY - 20, -680]} tam={500} color="#ff9a50" opacidad={0.35 * Math.sin(fase * Math.PI)} />
        </Espacio>
        <Caja f={f} inicio={e.en("90") - 4} texto="🔄 1 vuelta cada 90 minutos" y={500} tam={44} fondo="#1b2a44" />
        <Contador f={f} inicio={e.en("16") - 4} fin={e.en("amaneceres") + 10} hasta={16} y={1120} despues="amaneceres al día" />
      </AbsoluteFill>
    );
  },

  // 4. Tamaño: un campo de fútbol encima para comparar
  tamano: ({ f }) => {
    const e = esc.tamano;
    const t = tramo(f, 0, e.dur);
    const campo = interpolate(f, [e.en("futbol") - 10, e.en("futbol")], [0, 0.85], clamp);
    return (
      <AbsoluteFill>
        <Espacio cam={lerp3([10, 230, 70], [16, 215, 60], t)} mira={[0, -10, 0]} fov={46} sol={{ elevacion: 60, azimut: 40 }}>
          <Estacion rot={[0, Math.PI / 2, 0]} />
          {campo > 0 && (
            <mesh position={[0, -14, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
              <planeGeometry args={[105, 68]} />
              <meshBasicMaterial map={texCampo()} transparent opacity={campo} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          )}
        </Espacio>
        <Titular f={f} inicio={e.en("futbol") - 4} texto={"COMO UN CAMPO\nDE FÚTBOL"} y={480} tam={84} />
        <Caja f={f} inicio={e.en("400") - 6} texto="⚖️ más de 400 toneladas" y={1250} tam={46} fondo="#7a4a22" />
      </AbsoluteFill>
    );
  },

  // 5. Montaje: aparece pieza a pieza
  montaje: ({ f }) => {
    const e = esc.montaje;
    const t = tramo(f, 0, e.dur);
    const a = 0.3 + t * 0.7;
    const piezas = interpolate(f, [4, e.dur - 10], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Espacio cam={[Math.sin(a) * 110, 45, Math.cos(a) * 110]} mira={[0, -8, 0]} fov={46} sol={{ elevacion: 30, azimut: 40 }}>
          <TierraAbajo giro={f * 0.0006} />
          <Estacion piezas={piezas} />
        </Espacio>
        <Titular f={f} inicio={e.en("pieza") - 4} texto="PIEZA A PIEZA" y={480} tam={100} />
        <Contador f={f} inicio={e.en("40") - 20} fin={e.en("40") + 4} hasta={40} antes="+" y={1150} despues="viajes" />
      </AbsoluteFill>
    );
  },

  // 6. Habitada: nunca vacía desde el año 2000 (lado nocturno, ventanas encendidas)
  habitada: ({ f }) => {
    const e = esc.habitada;
    const t = tramo(f, 0, e.dur);
    return (
      <AbsoluteFill>
        <Espacio cam={lerp3([40, 6, 50], [34, 4, 44], t)} mira={[0, -4, 4]} fov={46} sol={{ elevacion: 10, azimut: 200 }} luz={0.35}>
          <Estacion luces={1} />
        </Espacio>
        <Caja f={f} inicio={e.en("2000") - 4} texto="Desde el 2 de noviembre de 2000" y={500} tam={44} fondo="#1b2a44" />
        <Titular f={f} inicio={e.en("vacia") - 4} texto="NUNCA VACÍA" y={590} tam={110} />
        <Linea f={f} inicio={e.en("bordo") - 6} texto="más de 26 años seguidos con gente a bordo" y={1240} tam={38} />
      </AbsoluteFill>
    );
  },

  // 7. Agua: reciclan el sudor y la orina
  agua: ({ f }) => {
    const e = esc.agua;
    return (
      <AbsoluteFill>
        <CicloAgua f={f} sudor={e.en("sudor")} orina={e.en("orina")} fin={e.en("beberla") - 6} />
        <Caja f={f} inicio={e.en("agua") - 4} texto="♻️ reciclan casi el 98 % del agua" y={500} tam={42} fondo="#0e4a6a" />
      </AbsoluteFill>
    );
  },

  // 8. Dormir: un saco atado a la pared y cosas flotando
  dormir: ({ f }) => {
    const e = esc.dormir;
    const t = tramo(f, 0, e.dur);
    const flota = (i: number): V3 => [Math.sin(f * 0.02 + i) * 0.4 + (azar(i) - 0.5) * 2.4, Math.cos(f * 0.017 + i * 2) * 0.3 + (azar(i + 1) - 0.5) * 2, (azar(i + 2) - 0.5) * 3];
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#20242a", "#2a2f36"]} niebla="#1a1d22" nieblaRango={[20, 60]} camara={lerp3([0, 0.2, 4.6], [0.4, 0.1, 4.0], t)} mira={[-0.6, 0, 0]} fov={60} sol={{ elevacion: 60, azimut: 20 }} luz={0.6}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[2.1, 2.1, 14, 8, 1, true]} />
            <meshStandardMaterial map={texModulo()} side={THREE.BackSide} roughness={0.8} />
          </mesh>
          <pointLight position={[0, 1.5, 1]} color="#fff2dc" intensity={6} distance={12} />
          {/* saco de dormir atado a la pared */}
          <group position={[-1.6, 0, -0.6]} rotation={[0, 0.5, 0.04 + Math.sin(f * 0.03) * 0.02]}>
            <mesh>
              <capsuleGeometry args={[0.32, 1.5, 8, 16]} />
              <meshStandardMaterial color="#2d5fa8" roughness={0.9} />
            </mesh>
            <mesh position={[0, 1.08, 0.05]}>
              <sphereGeometry args={[0.2, 20, 14]} />
              <meshStandardMaterial color="#d9a77f" roughness={0.8} />
            </mesh>
            {[-0.5, 0.3].map((y) => (
              <mesh key={y} position={[0, y, 0]}>
                <torusGeometry args={[0.34, 0.03, 6, 20]} />
                <meshStandardMaterial color="#e0c040" />
              </mesh>
            ))}
          </group>
          {/* objetos flotando */}
          <mesh position={flota(1)} rotation={[f * 0.02, f * 0.03, 0]}>
            <boxGeometry args={[0.12, 0.5, 0.12]} />
            <meshStandardMaterial color="#e04a3a" />
          </mesh>
          <mesh position={flota(2)}>
            <sphereGeometry args={[0.15, 16, 12]} />
            <meshStandardMaterial color="#ffd166" />
          </mesh>
          <mesh position={flota(3)} rotation={[f * 0.01, 0, f * 0.02]}>
            <cylinderGeometry args={[0.12, 0.1, 0.3, 16]} />
            <meshStandardMaterial color="#f2f2f2" />
          </mesh>
          <mesh position={flota(4)} rotation={[0, f * 0.02, f * 0.015]}>
            <boxGeometry args={[0.4, 0.04, 0.3]} />
            <meshStandardMaterial color="#4cc9f0" />
          </mesh>
        </Escenario3D>
        <Caja f={f} inicio={e.en("sacos") - 4} texto="😴 sacos atados a la pared" y={500} tam={46} fondo="#1b2a44" />
        <Linea f={f} inicio={e.en("flotarian") - 6} texto="si no, saldrían flotando" y={1250} tam={44} />
      </AbsoluteFill>
    );
  },

  // 9. Ejercicio: 2 horas al día
  ejercicio: ({ f }) => {
    const e = esc.ejercicio;
    return (
      <AbsoluteFill>
        <Ejercicio f={f} dos={e.en("dos")} huesos={e.en("huesos")} musculos={e.en("musculos")} />
        <Caja f={f} inicio={e.en("ejercicio") - 4} texto="Sin gravedad se debilitan" y={470} tam={44} fondo="#5a1414" />
      </AbsoluteFill>
    );
  },

  // 10. Coste: el objeto más caro jamás construido
  coste: ({ f }) => {
    const e = esc.coste;
    const t = tramo(f, 0, e.dur);
    const a = -0.4 + t * 0.5;
    return (
      <AbsoluteFill>
        <Espacio cam={[Math.sin(a) * 100, 30, Math.cos(a) * 100]} mira={[0, -6, 0]} fov={46} sol={{ elevacion: 30, azimut: 40 }}>
          <TierraAbajo giro={f * 0.0006} />
          <Estacion />
        </Espacio>
        <Titular f={f} inicio={e.en("100000") - 4} texto={"+100.000 MILLONES\nDE DÓLARES"} y={480} tam={84} />
        <Sello f={f} inicio={e.en("caro") - 4} texto={"EL OBJETO MÁS CARO\nJAMÁS CONSTRUIDO"} x={540} y={1220} tam={50} giro={-4} color="#c0392b" />
      </AbsoluteFill>
    );
  },

  // 11. Caída: hacia 2030 la harán caer en el Pacífico, en el Punto Nemo
  caida: ({ f }) => {
    const e = esc.caida;
    const t = tramo(f, 0, e.dur);
    const arde = tramo(f, e.en("pacifico") - 16, e.en("pacifico") + 10);
    return (
      <AbsoluteFill>
        <Espacio cam={lerp3([90, 20, 110], [70, 0, 90], t)} mira={[0, lerp(-6, -30, t), 0]} fov={46} sol={{ elevacion: 30, azimut: 40 }}>
          <TierraAbajo r={900} y={-960 + t * 30} giro={f * 0.001} />
          <Estacion pos={[0, -t * 30, 0]} rot={[t * 0.3, 0, t * 0.4]} arde={arde} f={f} />
        </Espacio>
        <Caja f={f} inicio={e.en("2030") - 4} texto="Hacia 2030" y={500} tam={50} fondo="#1b2a44" />
        <Titular f={f} inicio={e.en("aislado") - 6} texto={"PUNTO NEMO\n(PACÍFICO SUR)"} y={1120} tam={80} />
      </AbsoluteFill>
    );
  },

  // 12. Final: la estación sobre la Tierra y la pregunta A / B
  final: ({ f }) => {
    const e = esc.final;
    const t = tramo(f, 0, e.dur);
    const a = 1.0 + t * 0.4;
    return (
      <AbsoluteFill>
        <Espacio cam={[Math.sin(a) * 150, 20, Math.cos(a) * 150]} mira={[0, 30, 0]} fov={46} sol={{ elevacion: 30, azimut: 40 }}>
          <TierraAbajo giro={f * 0.0006} />
          <Estacion pos={[-10, -8, 10]} escala={0.8} />
        </Espacio>
        <Titular f={f} inicio={0} texto={"¿TE IRÍAS A VIVIR\n6 MESES ALLÍ ARRIBA?"} y={500} tam={66} />
        <Opcion f={f} inicio={e.en("a")} letra="A" texto="Sí" color="#2563eb" y={720} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 0} />
        <Opcion f={f} inicio={e.en("b")} letra="B" texto="Ni loco" color="#d62828" y={880} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 1} />
        <Titular f={f} inicio={e.en("comenta")} texto="COMENTA A O B" y={1060} tam={84} color="#ffffff" />
      </AbsoluteFill>
    );
  },
});
