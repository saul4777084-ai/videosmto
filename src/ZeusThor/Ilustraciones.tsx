// «Zeus vs Thor» en 3D: modelos descargados de Sketchfab (public/modelos3d/, créditos en CREDITOS.md) dentro del motor
// realista de src/comun/Mundo3D.tsx, con decorados hechos a mano (templo, volcán, cisne, manzanas, anciana) y los rótulos
// de los versus de anime por encima (Nombre, Chip, Encabezado…). Los modelos no tienen esqueleto: el movimiento sale de la
// cámara, de los objetos (martillo, rayos, humo, lava) y de giros y caídas del modelo entero.
// Zonas: subtítulos arriba (y≈190–430), rótulos debajo (y≈450–640), avatar abajo a la DERECHA (x > 720, y > 1420).
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, interpolateColors } from "remotion";
import * as THREE from "three";
import { Opcion } from "../Desierto/Ilustraciones";
import { MONTSERRAT } from "../comun/fuentes";
import { Modelo3D, Rayo3D } from "../comun/Modelo3D";
import { azar, Escenario3D, lerp, lerp3, Montanas, Nube, Suelo, tramo, V3 } from "../comun/Mundo3D";
import { Dibujo } from "../comun/tipos";
import { muelle, ROJO, Sello } from "../Frio/Piezas";
import { Chip, Encabezado, Fogonazo, Nombre, ORO, Titulo } from "../Zenitsu/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

type Fabrica = (e: Escenario) => Dibujo;
const CELESTE = "#7ad8ff";
const ROJOT = "#ff5a3a";
const VENENO = "#7cff4a";
const PELO_THOR = "#c8481a";

// ---------- modelos ----------
const Zeus: React.FC<{ pos?: V3; giro?: number; alto?: number; brillo?: number; tinte?: { color: string; mezcla: number } }> = ({ pos = [0, 0, 0], giro = 0, alto = 3.4, brillo = 0, tinte }) => (
  <Modelo3D archivo="modelos3d/zeus.glb" alto={alto} pos={[pos[0], pos[1] - alto * 0.06, pos[2]]} rot={[0, Math.PI + giro, 0]} emisivo={{ color: "#9ad8ff", fuerza: brillo }} tinte={tinte} />
);
const Thor: React.FC<{ pos?: V3; giro?: number; alto?: number; canas?: number; caer?: number; opacidad?: number; brillo?: number }> = ({ pos = [0, 0, 0], giro = 0, alto = 2.4, canas = 0, caer = 0, opacidad = 1, brillo = 0 }) => (
  <group position={pos} rotation={[caer, giro, 0]}>
    <Modelo3D archivo="modelos3d/thor.glb" alto={alto} colores={{ Hair: interpolateColors(canas, [0, 1], [PELO_THOR, "#e8e8ec"]) }} opacidad={opacidad} emisivo={{ color: "#9ad8ff", fuerza: brillo }} />
  </group>
);
const Martillo: React.FC<{ pos: V3; rot?: V3; brillo?: number }> = ({ pos, rot = [0, 0, 0], brillo = 0 }) => (
  <group position={pos} rotation={rot}>
    <group position={[0, -0.35, 0]}>
      <Modelo3D archivo="modelos3d/mjolnir.glb" alto={0.7} emisivo={{ color: "#9ad8ff", fuerza: brillo }} />
    </group>
  </group>
);

// ---------- decorados ----------
const Columna: React.FC<{ pos: V3; alto?: number }> = ({ pos, alto = 5 }) => (
  <group position={pos}>
    <mesh position={[0, alto / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.32, 0.38, alto, 20]} />
      <meshStandardMaterial color="#f2ece0" roughness={0.5} />
    </mesh>
    <mesh position={[0, alto + 0.12, 0]} castShadow>
      <boxGeometry args={[0.95, 0.24, 0.95]} />
      <meshStandardMaterial color="#e8e0d0" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.1, 0]} receiveShadow>
      <boxGeometry args={[0.95, 0.2, 0.95]} />
      <meshStandardMaterial color="#e8e0d0" roughness={0.5} />
    </mesh>
  </group>
);

const Olimpo: React.FC<{ f: number; camara: V3; mira: V3; tormenta?: number; fov?: number; children: React.ReactNode }> = ({ f, camara, mira, tormenta = 0, fov, children }) => (
  <Escenario3D
    camara={camara}
    mira={mira}
    fov={fov}
    cielo={[interpolateColors(tormenta, [0, 1], ["#3f7ad8", "#14142e"]), interpolateColors(tormenta, [0, 1], ["#ffe2a8", "#4a4a6e"])]}
    sol={{ elevacion: 35, azimut: 200 }}
    luz={1 - 0.45 * tormenta}
  >
    <Suelo tipo="liso" color="#ece6da" tam={140} />
    {Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI * (0.05 + (i / 10) * 0.9);
      return <Columna key={i} pos={[Math.cos(a) * 8.5, 0, -Math.sin(a) * 8.5 - 1]} />;
    })}
    {/* frontón sobre las columnas del fondo */}
    <mesh position={[0, 5.6, -9.6]} castShadow>
      <boxGeometry args={[10, 0.5, 1.4]} />
      <meshStandardMaterial color="#e8e0d0" roughness={0.5} />
    </mesh>
    {[
      [-9, 2.5, -14, 2.4],
      [8, 3.4, -16, 3],
      [-4, 1.2, -20, 2.6],
      [12, 1.6, -9, 2],
      [-13, 1.4, -8, 2.2],
    ].map(([x, y, z, e], i) => (
      <Nube key={i} pos={[x + Math.sin(f / 60 + i) * 0.6, y, z]} escala={e} />
    ))}
    {children}
  </Escenario3D>
);

const Copos: React.FC<{ f: number; n?: number; centro?: V3 }> = ({ f, n = 120, centro = [0, 0, 0] }) => {
  const geo = useMemo(() => new THREE.SphereGeometry(0.03, 6, 6), []);
  return (
    <group position={centro}>
      {Array.from({ length: n }, (_, i) => {
        const y = 8 - ((f * (0.03 + azar(i) * 0.03) + azar(i + 7) * 8) % 8);
        return (
          <mesh key={i} geometry={geo} position={[(azar(i + 3) - 0.5) * 16 + Math.sin(f / 20 + i) * 0.3, y, (azar(i + 5) - 0.5) * 12]}>
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        );
      })}
    </group>
  );
};

const Asgard: React.FC<{ f: number; camara: V3; mira: V3; fov?: number; children: React.ReactNode }> = ({ f, camara, mira, fov, children }) => (
  <Escenario3D camara={camara} mira={mira} fov={fov} cielo={["#0b1636", "#5a7aaa"]} niebla="#3a5078" sol={{ elevacion: 28, azimut: 210 }} luz={0.75} colorLuz="#d8e6ff">
    <Suelo tipo="nieve" tam={140} />
    <Modelo3D archivo="modelos3d/casa-vikinga.glb" alto={5.5} pos={[0, 0, -11]} rot={[0, 0, 0]} />
    <Montanas z={-55} color="#33405e" alto={26} semilla={3} />
    <Copos f={f} />
    {children}
  </Escenario3D>
);

const Tormenta: React.FC<{ f: number; camara: V3; mira: V3; fov?: number; luz?: number; children: React.ReactNode }> = ({ f, camara, mira, fov, luz = 0.55, children }) => (
  <Escenario3D camara={camara} mira={mira} fov={fov} cielo={["#07071a", "#2c2c4c"]} niebla="#22223a" sol={{ elevacion: 40, azimut: 160 }} luz={luz + (f % 47 < 3 ? 0.5 : 0)} colorLuz="#c8d0ff">
    <Suelo tipo="tierra" color="#3e322c" tam={140} />
    <Montanas z={-50} color="#1c1c2c" alto={20} semilla={7} />
    {children}
  </Escenario3D>
);

const Vacio: React.FC<{ camara: V3; mira: V3; children: React.ReactNode }> = ({ camara, mira, children }) => (
  <Escenario3D camara={camara} mira={mira} cielo={["#05010f", "#32145a"]} niebla="#1a0a30" sol={{ elevacion: 50, azimut: 180 }} luz={0.7} colorLuz="#e0d0ff">
    <Suelo tipo="liso" color="#1e1430" tam={140} />
    {children}
  </Escenario3D>
);

// humo de transformación: esferas blancas que se abren y se desvanecen
const Humo: React.FC<{ f: number; en: number; pos: V3 }> = ({ f, en, pos }) => {
  const t = (f - en + 2) / 16;
  if (t < 0 || t > 1) return null;
  return (
    <group position={pos}>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r = 0.4 + t * 1.2;
        return (
          <mesh key={i} position={[Math.cos(a) * r, 1.2 + Math.sin(a * 2) * 0.6, Math.sin(a) * r * 0.6]}>
            <sphereGeometry args={[0.45 + t * 0.3, 14, 14]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={0.85 * (1 - t)} roughness={1} emissive="#ffffff" emissiveIntensity={0.3} />
          </mesh>
        );
      })}
    </group>
  );
};

const Cisne: React.FC<{ pos: V3; escala?: number; f: number }> = ({ pos, escala = 1, f }) => {
  const cuello = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.5, 0.5, 0), new THREE.Vector3(0.9, 1.1, 0), new THREE.Vector3(0.7, 1.7, 0), new THREE.Vector3(0.95, 2.0, 0)]), 30, 0.11, 10),
    [],
  );
  return (
    <group position={pos} scale={escala} rotation={[0, -0.6 + Math.sin(f / 30) * 0.1, 0]}>
      <mesh scale={[1.1, 0.55, 0.6]} position={[0, 0.5, 0]} castShadow>
        <sphereGeometry args={[0.8, 24, 18]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </mesh>
      <mesh geometry={cuello} castShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </mesh>
      <mesh position={[0.95, 2.02, 0]} castShadow>
        <sphereGeometry args={[0.17, 16, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </mesh>
      <mesh position={[1.17, 1.98, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.07, 0.26, 10]} />
        <meshStandardMaterial color="#ff8a1a" />
      </mesh>
      <mesh position={[0.99, 2.07, 0.12]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </group>
  );
};

const LluviaOro: React.FC<{ f: number; desde: number }> = ({ f, desde }) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(0.025, 0.025, 0.4, 6), []);
  if (f < desde) return null;
  return (
    <group>
      {Array.from({ length: 90 }, (_, i) => {
        const y = 7 - (((f - desde) * (0.18 + azar(i) * 0.1) + azar(i + 9) * 7) % 7);
        return (
          <mesh key={i} geometry={geo} position={[(azar(i + 1) - 0.5) * 5, y, (azar(i + 2) - 0.5) * 3]}>
            <meshBasicMaterial color={new THREE.Color("#ffd23a").multiplyScalar(3)} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const Manzana: React.FC<{ pos: V3; escala: number }> = ({ pos, escala }) =>
  escala <= 0.01 ? null : (
    <group position={pos} scale={escala}>
      <mesh castShadow>
        <sphereGeometry args={[0.22, 24, 18]} />
        <meshStandardMaterial color="#ffc83d" metalness={0.9} roughness={0.2} emissive="#ffb000" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.12, 6]} />
        <meshStandardMaterial color="#5a3a10" />
      </mesh>
      <mesh position={[0.08, 0.28, 0]} rotation={[0, 0, -0.8]} scale={[1, 0.4, 0.6]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshStandardMaterial color="#3ac04a" />
      </mesh>
    </group>
  );

// la anciana (Elli, la Vejez): vestido, manto, moño gris y bastón
const Anciana: React.FC<{ pos: V3; brillo: number; f: number }> = ({ pos, brillo, f }) => (
  <group position={pos} rotation={[0, -0.5, 0]}>
    <mesh position={[0, 0.75, 0]} castShadow>
      <coneGeometry args={[0.5, 1.5, 24]} />
      <meshStandardMaterial color="#5a4a6a" roughness={0.9} emissive="#c8a0ff" emissiveIntensity={brillo * 0.6} />
    </mesh>
    <mesh position={[0, 1.42, 0]} castShadow>
      <sphereGeometry args={[0.3, 20, 14]} />
      <meshStandardMaterial color="#7a6a8a" roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.72, 0.03]} castShadow>
      <sphereGeometry args={[0.21, 24, 18]} />
      <meshStandardMaterial color="#e8c4a4" roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.86, -0.05]} castShadow>
      <sphereGeometry args={[0.2, 20, 14]} />
      <meshStandardMaterial color="#c8ccd6" roughness={0.9} />
    </mesh>
    <mesh position={[0, 2.02, -0.12]}>
      <sphereGeometry args={[0.1, 14, 10]} />
      <meshStandardMaterial color="#c8ccd6" roughness={0.9} />
    </mesh>
    {[-0.07, 0.07].map((x) => (
      <mesh key={x} position={[x, 1.74, 0.2]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    ))}
    {/* brazo que agarra y bastón */}
    <mesh position={[-0.35, 1.25, 0.25]} rotation={[0.9 + Math.sin(f / 5) * 0.05, 0, 0.6]} castShadow>
      <cylinderGeometry args={[0.07, 0.07, 0.7, 10]} />
      <meshStandardMaterial color="#5a4a6a" />
    </mesh>
    <mesh position={[0.45, 0.6, 0.1]} rotation={[0, 0, -0.08]} castShadow>
      <cylinderGeometry args={[0.03, 0.03, 1.3, 8]} />
      <meshStandardMaterial color="#6a4020" />
    </mesh>
  </group>
);

const Volcan: React.FC<{ f: number; sube: number; erupcion: number }> = ({ f, sube, erupcion }) => {
  const geo = useMemo(() => new THREE.SphereGeometry(0.18, 10, 8), []);
  return (
    <group position={[0, -6 + sube * 6, -2]}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[1.4, 6.5, 6, 40, 4, true]} />
        <meshStandardMaterial color="#4a3428" roughness={1} flatShading side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 2.85, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.4, 32]} />
        <meshBasicMaterial color={new THREE.Color("#ff6a1a").multiplyScalar(2.5)} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 3.5, 0]} color="#ff6a1a" intensity={60 * (0.4 + erupcion)} distance={20} />
      {erupcion > 0 &&
        Array.from({ length: 30 }, (_, i) => {
          const t = ((f * 1.6 + i * 9) % 60) / 60;
          return (
            <mesh key={i} geometry={geo} position={[(azar(i) - 0.5) * 6 * t, 3 + t * 7 - t * t * 6, (azar(i + 4) - 0.5) * 4 * t]}>
              <meshBasicMaterial color={new THREE.Color(i % 2 ? "#ff8a1a" : "#ffd23a").multiplyScalar(2.5 * (1 - t))} toneMapped={false} />
            </mesh>
          );
        })}
    </group>
  );
};

const Burbujas: React.FC<{ f: number; centro: V3; n?: number; color: string; fuerza?: number }> = ({ f, centro, n = 40, color, fuerza = 1 }) => {
  const geo = useMemo(() => new THREE.SphereGeometry(0.06, 8, 6), []);
  return (
    <group position={centro}>
      {Array.from({ length: n }, (_, i) => {
        const t = ((f * (0.6 + azar(i) * 0.6) + azar(i + 3) * 60) % 60) / 60;
        return (
          <mesh key={i} geometry={geo} position={[(azar(i + 1) - 0.5) * 1.4, t * 2.8, (azar(i + 2) - 0.5) * 1]} scale={1 - t}>
            <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(2 * fuerza)} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------- rótulos HTML ----------
const Grande: React.FC<{ f: number; inicio: number; texto: string; y: number; color?: string }> = ({ f, inicio, texto, y, color = "#fff" }) =>
  f < inicio ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center" }}>
      <span
        style={{
          display: "inline-block",
          padding: "14px 40px",
          borderRadius: 24,
          background: "rgba(5,6,18,0.85)",
          border: `5px solid ${ORO}`,
          fontFamily: MONTSERRAT,
          fontWeight: 900,
          fontSize: 96,
          color,
          transform: `scale(${interpolate(muelle(f, inicio, 8), [0, 1], [1.8, 1])}) rotate(-3deg)`,
          boxShadow: `0 0 40px ${ORO}`,
        }}
      >
        {texto}
      </span>
    </div>
  );

// ---------- 1 · gancho ----------
const gancho: Fabrica = ({ en, dur }) => ({ f }) => {
  const tt = en("Thor:");
  const tq = en("¿Quién");
  const cam = lerp3([0, 2.4, 12.5], [0, 2.1, 10.5], tramo(f, 0, dur));
  const entra = tramo(f, tt - 6, tt + 10);
  return (
    <AbsoluteFill>
      <Tormenta f={f} camara={cam} mira={[0, 1.6, 0]}>
        <Zeus pos={[-1.0, 0, -1.3]} giro={0.3} brillo={0.15} />
        <Thor pos={[lerp(4.5, 0.95, entra), 0, 0.7]} giro={-0.4} brillo={0.05} />
        <Rayo3D f={f} de={[-0.6, 12, -4]} a={[-0.7, 3.2, -1.3]} fuerza={f % 20 < 7 ? 1 : 0} color="#fff0a0" semilla={1} />
        <Rayo3D f={f} de={[2.5, 12, -3]} a={[1.1, 2.6, 0.7]} fuerza={f >= tt && (f + 9) % 22 < 7 ? 1 : 0} semilla={2} />
      </Tormenta>
      <Nombre f={f} inicio={0} kanji="ΖΕΥΣ × ᚦᛟᚱ" texto="ZEUS VS THOR" sub="OLIMPO · ASGARD" color={ORO} tam={96} />
      <Grande f={f} inicio={tq} texto="¿QUIÉN GANA?" y={1150} />
      <Fogonazo f={f} en={0} fuerza={0.6} />
      <Fogonazo f={f} en={tq} fuerza={0.5} color={ORO} />
    </AbsoluteFill>
  );
};

// ---------- 2 · Zeus ----------
const zeus: Fabrica = ({ en, dur }) => ({ f }) => {
  const tr = en("rayos");
  const tc = en("cíclopes");
  const tt = en("titanes.");
  const a = lerp(-0.5, 0.5, tramo(f, 0, dur));
  const cam: V3 = [Math.sin(a) * 7.5, lerp(1.4, 2.4, tramo(f, 0, dur)), Math.cos(a) * 7.5];
  const tormenta = tramo(f, tr - 8, tr + 8) * 0.8;
  return (
    <AbsoluteFill>
      <Olimpo f={f} camara={cam} mira={[0, 1.9, 0]} tormenta={tormenta}>
        <Zeus pos={[0, 0, 0]} alto={3.6} brillo={f >= tr ? 0.25 + 0.1 * Math.sin(f / 3) : 0} />
        <Rayo3D f={f} de={[0.5, 14, -2]} a={[0.55, 3.7, 0.2]} fuerza={f >= tr && (f - tr) % 18 < 9 ? 1 : 0} color="#fff3a0" semilla={3} />
        <Rayo3D f={f} de={[0.6, 3.7, 0.2]} a={[4, 0, 2]} fuerza={f >= tt ? 1 : 0} color="#fff3a0" semilla={4} />
        <Rayo3D f={f} de={[0.6, 3.7, 0.2]} a={[-4, 0, 1.5]} fuerza={f >= tt + 3 ? 1 : 0} color="#fff3a0" semilla={5} />
      </Olimpo>
      <Fogonazo f={f} en={tr} fuerza={0.5} color="#fff3a0" />
      <Fogonazo f={f} en={tt} fuerza={0.45} color="#fff3a0" />
      <Nombre f={f} inicio={0} kanji="ΖΕΥΣ" texto="ZEUS" sub="REY DEL OLIMPO" color={ORO} />
      <Chip f={f} inicio={tc} texto="RAYOS FORJADOS POR LOS CÍCLOPES" y={1400} x={430} color={ORO} tam={34} />
      <Chip f={f} inicio={tt} texto="VENCIÓ A LOS TITANES" y={1510} x={400} color={CELESTE} />
    </AbsoluteFill>
  );
};

// ---------- 3 · Thor ----------
const thor: Fabrica = ({ en, dur }) => ({ f }) => {
  const tm = en("Mjölnir");
  const tv = en("vuelve");
  const tci = en("cinturón");
  const tfu = en("fuerza.");
  const cam = lerp3([0.6, 1.6, 6.5], [-0.4, 1.9, 5], tramo(f, 0, dur));
  // el martillo sale de la mano, da una vuelta en el aire y vuelve
  const p = tramo(f, tm, tv + 22);
  const mano: V3 = [0.62, 0.95, 0.25];
  const vuelo = f >= tm && f < tv + 22;
  const posM: V3 = vuelo ? [mano[0] + Math.sin(p * Math.PI) * 3, mano[1] + Math.sin(p * Math.PI) * 3.2, mano[2] - Math.sin(p * Math.PI) * 2] : mano;
  const fuerza = f >= tci ? tramo(f, tci, tci + 12) : 0;
  return (
    <AbsoluteFill>
      <Asgard f={f} camara={cam} mira={[0, 1.3, 0]}>
        <Thor pos={[0, 0, 0]} giro={-0.15} brillo={fuerza * 0.12} />
        <Martillo pos={posM} rot={vuelo ? [f * 0.5, 0, f * 0.3] : [0, 0, 0.15]} brillo={vuelo ? 0.6 : 0} />
        {fuerza > 0 && (
          <mesh position={[0, 1.18, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.36, 0.05, 12, 40]} />
            <meshBasicMaterial color={new THREE.Color("#ffd23a").multiplyScalar(2.5 * fuerza * (0.8 + 0.2 * Math.sin(f / 2)))} toneMapped={false} />
          </mesh>
        )}
        <Rayo3D f={f} de={[0.3, 12, -2]} a={[0.1, 2.5, 0]} fuerza={f >= tfu ? 1 : 0} semilla={6} />
      </Asgard>
      <Fogonazo f={f} en={tfu} fuerza={0.4} color={CELESTE} />
      <Nombre f={f} inicio={0} kanji="ᚦᛟᚱ" texto="THOR" sub="DIOS NÓRDICO DEL TRUENO" color={ROJOT} />
      <Chip f={f} inicio={tv} texto="MJÖLNIR: SIEMPRE VUELVE" y={1400} x={430} color={CELESTE} />
      <Chip f={f} inicio={tci} texto="CINTURÓN: FUERZA ×2" y={1510} x={400} color={ORO} />
    </AbsoluteFill>
  );
};

// ---------- 4 · tres problemas ----------
const tres: Fabrica = ({ en, dur }) => ({ f }) => {
  const tg = en("ganar,");
  const t3 = en("tres");
  const tp = en("problemas.");
  const cam = lerp3([0, 1.8, 6], [0, 2.0, 3.6], tramo(f, 0, dur));
  return (
    <AbsoluteFill>
      <Tormenta f={f} camara={cam} mira={[0, 1.8, 0]}>
        <Thor pos={[0, 0, 0]} />
      </Tormenta>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => {
          if (f < t3 + i * 3) return null;
          const s = muelle(f, t3 + i * 3, 9);
          return (
            <g key={i} transform={`translate(${260 + i * 280} 1180) scale(${s})`}>
              <circle r={100} fill="rgba(8,8,20,0.85)" stroke={ROJO} strokeWidth={8} />
              <text y={42} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={900} fontSize={120} fill="#fff">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <Titulo f={f} inicio={tg} texto="PARA GANAR, THOR…" y={470} tam={64} />
      <Titulo f={f} inicio={tp} texto="3 PROBLEMAS" y={1320} tam={92} brillo={ROJO} />
    </AbsoluteFill>
  );
};

// ---------- 5 · problema 1: se transforma ----------
const transforma: Fabrica = ({ en, dur }) => ({ f }) => {
  const ttr = en("transforma");
  const tto = en("toro,");
  const tci = en("cisne");
  const tor = en("oro.");
  const cam = lerp3([0.5, 2.2, 9], [-0.3, 2.0, 7.5], tramo(f, 0, dur));
  const fase = f >= tor ? 3 : f >= tci ? 2 : f >= tto ? 1 : 0;
  return (
    <AbsoluteFill>
      <Olimpo f={f} camara={cam} mira={[0, 1.5, 0]} tormenta={0.3}>
        {fase === 0 && <Zeus pos={[-0.6, 0, 0]} alto={3.4} brillo={f >= ttr ? 0.3 + 0.2 * Math.sin(f / 2) : 0} />}
        {fase === 1 && (
          <group rotation={[0, 0.5, 0]} position={[-0.6, 0, 0]}>
            <Modelo3D archivo="modelos3d/toro.glb" alto={1.7} />
          </group>
        )}
        {fase === 2 && <Cisne pos={[-0.9, 0, 0]} escala={1.15} f={f} />}
        {fase === 3 && <LluviaOro f={f} desde={tor} />}
        {fase === 3 && <pointLight position={[-0.6, 3, 1]} color="#ffd23a" intensity={30} distance={10} />}
        <Humo f={f} en={tto} pos={[-0.6, 0, 0]} />
        <Humo f={f} en={tci} pos={[-0.6, 0, 0]} />
        <Humo f={f} en={tor} pos={[-0.6, 0, 0]} />
        <Thor pos={[2.6, 0, 1]} giro={-0.9} />
      </Olimpo>
      <Encabezado f={f} n={1} nombre="SE TRANSFORMA" color={ORO} />
      <Chip f={f} inicio={tto} texto="TORO" y={640} x={260} color={ORO} tam={42} />
      <Chip f={f} inicio={tci} texto="CISNE" y={640} x={540} color={CELESTE} tam={42} />
      <Chip f={f} inicio={tor} texto="LLUVIA DE ORO" y={640} x={820} color={ORO} tam={36} />
    </AbsoluteFill>
  );
};

// ---------- 6 · problema 2: inmortal ----------
const inmortal: Fabrica = ({ en, dur }) => ({ f }) => {
  const tin = en("inmortal.");
  const tma = en("manzanas");
  const tra = en("Ragnarok,");
  const tmu = en("muere.");
  const cam = lerp3([0, 2.0, 12], [0, 1.9, 10.5], tramo(f, 0, dur));
  const canas = tramo(f, en("envejecen"), tma + 24);
  const muere = tramo(f, tmu, tmu + 18);
  const cae = tramo(f, tma + 14, tma + 40);
  return (
    <AbsoluteFill>
      <Vacio camara={cam} mira={[0, 1.6, 0]}>
        <Zeus pos={[-1.0, 0, -1.3]} giro={0.3} brillo={f >= tin ? 0.35 + 0.1 * Math.sin(f / 3) : 0} tinte={{ color: "#ffd23a", mezcla: f >= tin ? 0.35 : 0 }} />
        {f >= tin && <pointLight position={[-1.0, 3, 0.5]} color="#ffd23a" intensity={35} distance={8} />}
        <Thor pos={[1.0, 0, 0.6]} giro={-0.3} canas={canas} caer={-muere * 1.45} opacidad={1 - muere * 0.4} />
        {[0, 1, 2].map((i) => (
          <Manzana key={i} pos={[0.5 + i * 0.5, 3.0 - cae * 3, 1.3]} escala={tramo(f, tma + i * 4, tma + i * 4 + 8) * (1 - cae * 0.5)} />
        ))}
        {f >= tra && <pointLight position={[1, 2, 2.5]} color="#ff2a1a" intensity={20 * tramo(f, tra, tra + 10)} distance={8} />}
      </Vacio>
      <Encabezado f={f} n={2} nombre="ZEUS ES INMORTAL" color={ORO} />
      <Chip f={f} inicio={tma} texto="SIN LAS MANZANAS DE IDUN: ENVEJECEN" y={640} x={540} color="#3ac04a" tam={32} />
      <Chip f={f} inicio={tra} texto="RAGNARÖK" y={1400} x={600} color={ROJO} tam={40} />
      <Sello f={f} inicio={tmu} x={560} y={1150} texto="THOR MUERE" color={ROJO} tam={86} giro={-8} />
      {f >= tin && (
        <div style={{ position: "absolute", left: 120, top: 700, fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 170, color: ORO, textShadow: "0 0 30px #ffd84a", transform: `scale(${muelle(f, tin, 9)})` }}>∞</div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 7 · la anciana ----------
const anciana: Fabrica = ({ en, dur }) => ({ f }) => {
  const tlu = en("lucha");
  const tan = en("anciana.");
  const tve = en("Vejez");
  const cam = lerp3([0.3, 1.8, 8.5], [0.1, 1.6, 7], tramo(f, 0, dur));
  const cae = tramo(f, tan + 2, tan + 18);
  return (
    <AbsoluteFill>
      <Asgard f={f} camara={cam} mira={[0, 1.2, 0]}>
        <group position={[-0.55, 0, 0]} rotation={[0, 0, cae * 0.5]}>
          <Thor pos={[0, -cae * 0.6, 0]} giro={0.6} caer={cae * 0.35} />
        </group>
        <Anciana pos={[0.75, 0, 0.3]} f={f} brillo={f >= tve ? tramo(f, tve, tve + 12) : 0} />
        {f >= tve && <pointLight position={[0.75, 2, 1.2]} color="#c8a0ff" intensity={25 * tramo(f, tve, tve + 12)} distance={6} />}
      </Asgard>
      {f >= tan && <Fogonazo f={f} en={tan + 4} fuerza={0.3} />}
      <Titulo f={f} inicio={tlu} texto={"THOR PERDIÓ\nCONTRA UNA ANCIANA"} y={470} tam={66} />
      <Chip f={f} inicio={tve} texto="ERA ELLI: LA VEJEZ" y={1300} x={600} color="#c8a0ff" />
    </AbsoluteFill>
  );
};

// ---------- 8 · problema 3: Tifón ----------
const tifon: Fabrica = ({ en, dur }) => ({ f }) => {
  const tti = en("Tifón.");
  const tci = en("cien");
  const tve = en("venció");
  const ten = en("enterró");
  const tvo = en("volcán.");
  const cam = lerp3([0, 3.5, 16], [0, 3.2, 13], tramo(f, 0, dur));
  const hundido = tramo(f, ten, tvo + 6);
  const sube = tramo(f, ten, tvo);
  const crece = tramo(f, tti, tti + 14);
  return (
    <AbsoluteFill>
      <Tormenta f={f} camara={cam} mira={[0, 3, 0]} luz={0.5}>
        {/* Tifón: un montón de cuellos de serpiente que salen de la tierra */}
        <group position={[0, -hundido * 6, -2]} scale={crece}>
          <mesh position={[0, 0.3, 0]}>
            <sphereGeometry args={[2.4, 24, 16]} />
            <meshStandardMaterial color="#1a2a1e" roughness={0.8} />
          </mesh>
          {Array.from({ length: f >= tci ? 7 : 3 }, (_, i) => {
            const a = (i / 7) * Math.PI * 2;
            return (
              <group key={i} position={[Math.cos(a) * 1.6, 1.5, Math.sin(a) * 1.2]} rotation={[0, -a + Math.sin(f / 15 + i) * 0.2, 0.3 * Math.sin(f / 12 + i)]}>
                <Modelo3D archivo="modelos3d/serpiente.glb" alto={3.6 + (i % 3) * 0.6} />
              </group>
            );
          })}
        </group>
        <Volcan f={f} sube={sube} erupcion={f >= tvo ? 1 : 0} />
        <Rayo3D f={f} de={[-2, 16, -2]} a={[0, 4, -2]} fuerza={f >= tve && f < tvo ? 1 : 0} color="#fff3a0" grosor={0.1} amp={1.4} semilla={8} />
      </Tormenta>
      <Fogonazo f={f} en={tve} fuerza={0.6} color="#fff3a0" />
      <Fogonazo f={f} en={tvo} fuerza={0.4} color="#ff8a1a" />
      <Encabezado f={f} n={3} nombre="TIFÓN" color={ORO} />
      <Chip f={f} inicio={tci} texto="100 CABEZAS DE SERPIENTE" y={630} x={540} color={VENENO} />
      <Chip f={f} inicio={tve} texto="ZEUS LO VENCIÓ" y={1400} x={420} color={ORO} />
      <Chip f={f} inicio={tvo} texto="ENTERRADO BAJO EL ETNA" y={1510} x={440} color={ROJOT} />
    </AbsoluteFill>
  );
};

// ---------- 9 · su mejor carta: la serpiente del mundo ----------
const carta: Fabrica = ({ en, dur }) => ({ f }) => {
  const tca = en("carta:");
  const tse = en("serpiente");
  const tma = en("martillazo.");
  const a = lerp(0.6, -0.4, tramo(f, 0, dur));
  const d = lerp(17, 12, tramo(f, 0, dur));
  const cam: V3 = [Math.sin(a) * d, lerp(7, 5, tramo(f, 0, dur)), Math.cos(a) * d];
  return (
    <AbsoluteFill>
      <Tormenta f={f} camara={cam} mira={[0, 2.5, 0]} luz={0.75}>
        <Modelo3D archivo="modelos3d/thor-serpiente.glb" alto={7} />
        <Rayo3D f={f} de={[0, 16, 0]} a={[0.5, 5, 0]} fuerza={f >= tma ? 1 : f >= tse && (f - tse) % 26 < 5 ? 0.7 : 0} grosor={0.12} amp={1.6} semilla={9} />
      </Tormenta>
      <Fogonazo f={f} en={tma} fuerza={0.7} color={CELESTE} />
      <Titulo f={f} inicio={tca} texto="SU MEJOR CARTA" y={470} tam={74} brillo={CELESTE} />
      <Chip f={f} inicio={tse} texto="JÖRMUNGANDR: RODEA EL MUNDO" y={620} x={540} color={VENENO} tam={36} />
    </AbsoluteFill>
  );
};

// ---------- 10 · nueve pasos y el veneno ----------
const veneno: Fabrica = ({ en, dur }) => ({ f }) => {
  const tnu = en("nueve");
  const tve = en("veneno.");
  const tze = en("Zeus,");
  const tso = en("sobrevivió.");
  const pasos = Math.min(9, Math.max(0, Math.floor(interpolate(f, [tnu, tve], [1, 9.99], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))));
  const avance = (pasos / 9) * 2.2;
  const cae = tramo(f, tve, tve + 16);
  const aZeus = tramo(f, tze - 6, tze + 12);
  const cam = lerp3(lerp3([1, 1.8, 6.5], [1.8, 1.8, 6], tramo(f, 0, tze)), [-6.5, 2.4, 7], aZeus);
  const mira = lerp3([avance - 1, 1.2, 0], [-8, 1.8, 0], aZeus);
  return (
    <AbsoluteFill>
      <Tormenta f={f} camara={cam} mira={mira} luz={0.5}>
        <Thor pos={[-1 + avance, Math.abs(Math.sin((f - tnu) / 4)) * 0.05 * (f >= tnu && f < tve ? 1 : 0), 0]} giro={1.2} caer={cae * 1.5} />
        <Burbujas f={f} centro={[-1 + avance, 0, 0]} color={VENENO} fuerza={f >= tnu ? 1 : 0} />
        <pointLight position={[-1 + avance, 1.5, 1]} color={VENENO} intensity={f >= tnu ? 15 : 0} distance={5} />
        <Zeus pos={[-8, 0, 0]} giro={0.4} brillo={0.3 * aZeus} />
        {aZeus > 0 && <pointLight position={[-8, 3, 2]} color="#ffd23a" intensity={30 * aZeus} distance={9} />}
      </Tormenta>
      {f >= tnu && f < tze - 4 && (
        <div style={{ position: "absolute", left: 70, top: 600, fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 200, color: VENENO, textShadow: "0 0 30px #2a8a1a, 0 10px 0 rgba(0,0,0,0.5)" }}>{pasos}</div>
      )}
      <Titulo f={f} inicio={tnu} texto="9 PASOS" y={470} tam={80} brillo={VENENO} />
      {f >= tve && f < tze - 4 && <Sello f={f} inicio={tve} x={540} y={1050} texto="VENENO" color="#2a9a1a" tam={90} giro={-8} />}
      <Chip f={f} inicio={tso} texto="ZEUS CONTRA TIFÓN: SOBREVIVIÓ ✓" y={1400} x={480} color={ORO} tam={34} />
    </AbsoluteFill>
  );
};

// ---------- 11 · veredicto ----------
const veredicto: Fabrica = ({ en, dur }) => ({ f }) => {
  const tv = en("Veredicto:");
  const tz = en("Zeus.");
  const tf = en("fuerte,");
  const tm = en("morir.");
  const cam = lerp3([0, 0.8, 7.5], [0, 1.2, 6], tramo(f, 0, dur));
  return (
    <AbsoluteFill>
      <Olimpo f={f} camara={cam} mira={[0, 2.4, 0]} tormenta={0.7} fov={46}>
        <Zeus pos={[0, 0, 0]} alto={3.8} brillo={f >= tz ? 0.35 + 0.1 * Math.sin(f / 3) : 0.05} />
        <Rayo3D f={f} de={[0.6, 14, -1]} a={[0.6, 3.9, 0.2]} fuerza={f >= tz ? 1 : 0} color="#fff3a0" semilla={11} />
        <Rayo3D f={f} de={[-4, 14, -4]} a={[-3, 0, -3]} fuerza={f >= tm && f % 16 < 6 ? 1 : 0} color="#fff3a0" semilla={12} />
      </Olimpo>
      <Fogonazo f={f} en={tz} fuerza={0.6} color="#fff3a0" />
      <Titulo f={f} inicio={tv} texto="VEREDICTO" y={470} tam={70} />
      <Sello f={f} inicio={tz} x={540} y={680} texto="GANA ZEUS" color={ORO} tam={110} giro={-6} />
      <Chip f={f} inicio={tf} texto="THOR PEGA MÁS FUERTE…" y={1400} x={420} color={ROJOT} tam={36} />
      <Chip f={f} inicio={tm} texto="…PERO ZEUS NO PUEDE MORIR" y={1510} x={420} color={ORO} tam={36} />
    </AbsoluteFill>
  );
};

// ---------- 12 · final ----------
const final: Fabrica = ({ en, dur }) => ({ f }) => {
  const ta = en("A:");
  const tb = en("B:");
  const tco = en("Comenta");
  const ts = en("sígueme.");
  const cam = lerp3([0, 2.0, 12.5], [0, 2.2, 11], tramo(f, 0, dur));
  return (
    <AbsoluteFill>
      <Tormenta f={f} camara={cam} mira={[0, 1.6, 0]}>
        <Zeus pos={[-1.0, 0, -1.3]} giro={0.3} brillo={f > ta && Math.floor(f / 12) % 2 === 0 && f > tco ? 0.4 : 0.1} />
        <Thor pos={[0.95, 0, 0.7]} giro={-0.4} brillo={f > tb && Math.floor(f / 12) % 2 === 1 && f > tco ? 0.3 : 0} />
      </Tormenta>
      <AbsoluteFill style={{ background: "rgba(5,6,18,0.35)" }} />
      <Titulo f={f} inicio={0} texto="¿TÚ QUÉ CREES?" y={480} tam={90} />
      <Opcion f={f} inicio={ta} letra="A" texto="Gana Zeus" color="#d8a010" y={820} marcada={f > tco && Math.floor(f / 12) % 2 === 0} />
      <Opcion f={f} inicio={tb} letra="B" texto="Gana Thor de un martillazo" color={ROJO} y={990} marcada={f > tco && Math.floor(f / 12) % 2 === 1} />
      <Titulo f={f} inicio={tco} texto="COMENTA A o B" y={1180} tam={70} brillo={ORO} />
      {f > ts && (
        <div style={{ position: "absolute", left: 440, top: 1320, transform: `translateX(-50%) scale(${muelle(f, ts, 9)})`, padding: "18px 44px", borderRadius: 60, background: f > ts + 8 ? "#2a3550" : ROJO, color: "#fff", fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 52, whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.5)" }}>
          {f > ts + 8 ? "SIGUIENDO ✓" : "SEGUIR"}
        </div>
      )}
    </AbsoluteFill>
  );
};

const FABRICAS: Record<Ilustracion, Fabrica> = { gancho, zeus, thor, tres, transforma, inmortal, anciana, tifon, carta, veneno, veredicto, final };

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> =>
  Object.fromEntries(Object.entries(FABRICAS).map(([k, fab]) => [k, (fab as Fabrica)(esc[k as Ilustracion])])) as Record<Ilustracion, Dibujo>;
