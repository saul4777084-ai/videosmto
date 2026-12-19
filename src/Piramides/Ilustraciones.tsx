// «Cómo se construyeron de verdad las pirámides» en 3D (motor src/comun/Mundo3D.tsx) con el avatar 3D del usuario
// (src/comun/Avatar3D.tsx) DENTRO de cada escena: entra andando, señala los bloques, el trineo, el río, el barco…
// Rótulos HTML encima (piezas de Napoleón), en la franja de arriba para no tapar al avatar.
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate } from "remotion";
import * as THREE from "three";
import { Avatar3D, EntradaGesto, PasoAvatar } from "../comun/Avatar3D";
import { Dibujo } from "../comun/tipos";
import { azar, Escenario3D, lerp, lerp3, Palmera, Persona, Suelo, tramo, V3 } from "../comun/Mundo3D";
import { Caja, Linea, Sello, Titular } from "../comun/PiezasNapoleon";
import { Opcion } from "../Desierto/Ilustraciones";
import { Ceniza } from "../Tambora/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ORO = "#f2c230";
const ARENA = "#d8b57c";

// ---------- texturas ----------
const texCache: Record<string, THREE.CanvasTexture> = {};
// sillares de caliza: hiladas de bloques con juntas oscuras y manchas
const texBloques = (base: string, clave: string) => {
  if (texCache[clave]) return texCache[clave];
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  const filas = 8;
  const alto = 512 / filas;
  let n = 0;
  for (let r = 0; r < filas; r++) {
    let x = -azar(r * 7) * 60;
    while (x < 512) {
      const w = 50 + azar(n * 3.1) * 50;
      const l = 0.82 + azar(n * 5.3) * 0.3;
      const col = new THREE.Color(base).multiplyScalar(l);
      g.fillStyle = `#${col.getHexString()}`;
      g.fillRect(x + 2, r * alto + 2, w - 4, alto - 4);
      // manchas de desgaste
      for (let k = 0; k < 6; k++) {
        g.fillStyle = `rgba(80,60,40,${0.05 + azar(n * 11 + k) * 0.08})`;
        g.beginPath();
        g.arc(x + azar(n * 13 + k) * w, r * alto + azar(n * 17 + k) * alto, 3 + azar(n * 19 + k) * 9, 0, Math.PI * 2);
        g.fill();
      }
      x += w;
      n++;
    }
    g.fillStyle = "rgba(60,45,30,0.55)";
    g.fillRect(0, r * alto, 512, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texCache[clave] = t;
  return t;
};
// adobe (ladrillo de barro) de las casas de los obreros
const texAdobe = () => texBloques("#b88a58", "adobe");

// ---------- piezas ----------
// pirámide por hiladas (como se ve hoy, o a medio hacer con «nivel» < 1)
const Piramide: React.FC<{ pos?: V3; lado?: number; alto?: number; nivel?: number; hiladas?: number; color?: string }> = ({ pos = [0, 0, 0], lado = 50, alto = 32, nivel = 1, hiladas = 26, color = "#cfa96c" }) => {
  const tex = texBloques(color, `pir-${color}`);
  const capas = Math.max(0, Math.min(hiladas, Math.ceil(nivel * hiladas)));
  const h = alto / hiladas;
  return (
    <group position={pos}>
      {Array.from({ length: capas }, (_, i) => {
        const s = lado * (1 - (i + 0.5) / hiladas);
        const m = tex.clone();
        m.needsUpdate = true;
        m.repeat.set(s / 6, 1);
        return (
          <mesh key={i} position={[0, h * (i + 0.5), 0]} castShadow receiveShadow>
            <boxGeometry args={[s, h, s]} />
            <meshStandardMaterial map={m} roughness={0.95} />
          </mesh>
        );
      })}
    </group>
  );
};

// revestimiento de caliza blanca pulida que sube desde la base hasta «corte» (0..1)
const Revestimiento: React.FC<{ pos?: V3; lado?: number; alto?: number; corte?: number }> = ({ pos = [0, 0, 0], lado = 50, alto = 32, corte = 1 }) => {
  const { mat, u } = useMemo(() => {
    const u = { uCorte: { value: 0 } };
    const m = new THREE.MeshStandardMaterial({ color: "#e6dcc6", roughness: 0.42, metalness: 0.02 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uCorte = u.uCorte;
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vY;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvY = position.y;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vY;\nuniform float uCorte;").replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vY > uCorte) discard;");
    };
    m.customProgramCacheKey = () => "revestimiento";
    return { mat: m, u };
  }, []);
  u.uCorte.value = -alto / 2 + alto * corte * 1.001;
  if (corte <= 0) return null;
  return (
    <mesh position={[pos[0], pos[1] + alto / 2 + 0.05, pos[2]]} rotation={[0, Math.PI / 4, 0]} material={mat} castShadow receiveShadow>
      <coneGeometry args={[(lado / Math.SQRT2) * 1.01, alto * 1.005, 4, 1]} />
    </mesh>
  );
};

const Bloque: React.FC<{ pos: V3; tam?: V3; giro?: number; color?: string }> = ({ pos, tam = [1.5, 1.05, 1.2], giro = 0, color = "#d2b07a" }) => {
  const t = texBloques(color, `bl-${color}`).clone();
  t.needsUpdate = true;
  t.repeat.set(0.25, 0.15);
  return (
    <mesh position={[pos[0], pos[1] + tam[1] / 2, pos[2]]} rotation={[0, giro, 0]} castShadow receiveShadow>
      <boxGeometry args={tam} />
      <meshStandardMaterial map={t} roughness={0.92} />
    </mesh>
  );
};

// trineo de madera con un bloque encima; «x» es su posición a lo largo del camino
const Trineo: React.FC<{ pos: V3; color?: string }> = ({ pos, color }) => (
  <group position={pos}>
    {[-0.55, 0.55].map((z) => (
      <mesh key={z} position={[0, 0.12, z]} castShadow>
        <boxGeometry args={[2.4, 0.22, 0.2]} />
        <meshStandardMaterial color="#7a5130" roughness={0.85} />
      </mesh>
    ))}
    {[-0.9, -0.3, 0.3, 0.9].map((x) => (
      <mesh key={x} position={[x, 0.27, 0]} castShadow>
        <boxGeometry args={[0.16, 0.1, 1.4]} />
        <meshStandardMaterial color="#8a5e38" roughness={0.85} />
      </mesh>
    ))}
    <Bloque pos={[0, 0.32, 0]} color={color} />
  </group>
);

const Cuerda: React.FC<{ de: V3; a: V3 }> = ({ de, a }) => {
  const d = new THREE.Vector3(a[0] - de[0], a[1] - de[1], a[2] - de[2]);
  const largo = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh position={[(de[0] + a[0]) / 2, (de[1] + a[1]) / 2, (de[2] + a[2]) / 2]} quaternion={q}>
      <cylinderGeometry args={[0.025, 0.025, largo, 6]} />
      <meshStandardMaterial color="#b39a6a" roughness={1} />
    </mesh>
  );
};

// obrero egipcio (faldellín blanco, torso al aire) tirando de una cuerda
const Obrero: React.FC<{ pos: V3; giro?: number; f: number; tira?: boolean; semilla?: number; enManoDer?: React.ReactNode; pose?: object; escala?: number }> = ({ pos, giro = 0, f, tira = true, semilla = 0, enManoDer, pose, escala = 1 }) => (
  <Persona
    pos={pos}
    giro={giro}
    escala={escala}
    f={f}
    semilla={semilla}
    piel={["#9a6038", "#8a5530", "#a8693f"][semilla % 3]}
    camisa={["#9a6038", "#8a5530", "#a8693f"][semilla % 3]}
    pantalon="#efe8d6"
    pelo="#16110c"
    estilo={{ pelo: "corto", zapatos: "#6a4a2a" }}
    pose={pose ?? (tira ? { caminar: f / 7 + semilla, adelanteIzq: 1.2, adelanteDer: 1.25, codoIzq: 0.25, codoDer: 0.25, inclinar: 0.3, boca: "seria" } : { brazoIzq: 0.15, brazoDer: 0.15 })}
    enManoDer={enManoDer}
  />
);

// vasija de barro
const Jarra: React.FC<{ pos?: V3; rot?: V3; escala?: number; color?: string }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], escala = 1, color = "#a4572c" }) => {
  const geo = useMemo(() => {
    const pts = [0, 0.12, 0.2, 0.24, 0.22, 0.14, 0.09, 0.11].map((r, i) => new THREE.Vector2(r, i * 0.07));
    return new THREE.LatheGeometry(pts, 24);
  }, []);
  return (
    <mesh geometry={geo} position={pos} rotation={rot} scale={escala} castShadow>
      <meshStandardMaterial color={color} roughness={0.85} side={THREE.DoubleSide} />
    </mesh>
  );
};

// casa de adobe de techo plano
const CasaAdobe: React.FC<{ pos: V3; tam?: V3; giro?: number }> = ({ pos, tam = [4, 2.6, 3.5], giro = 0 }) => {
  const t = texAdobe().clone();
  t.needsUpdate = true;
  t.repeat.set(tam[0] / 4, tam[1] / 3);
  return (
    <group position={pos} rotation={[0, giro, 0]}>
      <mesh position={[0, tam[1] / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={tam} />
        <meshStandardMaterial map={t} roughness={1} />
      </mesh>
      <mesh position={[0, tam[1] + 0.08, 0]} castShadow>
        <boxGeometry args={[tam[0] + 0.3, 0.16, tam[2] + 0.3]} />
        <meshStandardMaterial color="#8a6a44" roughness={1} />
      </mesh>
      <mesh position={[0.6, 0.9, tam[2] / 2 + 0.01]}>
        <planeGeometry args={[0.9, 1.8]} />
        <meshStandardMaterial color="#2a1c12" roughness={1} />
      </mesh>
    </group>
  );
};

// horno de pan (cúpula de barro) con humo
const Horno: React.FC<{ pos: V3; f: number }> = ({ pos, f }) => (
  <group position={pos}>
    <mesh position={[0, 0, 0]} castShadow>
      <sphereGeometry args={[0.9, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#9a6a3e" roughness={1} />
    </mesh>
    <mesh position={[0, 0.35, 0.82]}>
      <circleGeometry args={[0.3, 16]} />
      <meshBasicMaterial color={new THREE.Color("#ff8a30").multiplyScalar(1.6)} toneMapped={false} />
    </mesh>
    <group position={[0, 0.8, 0]} scale={0.14}>
      <Ceniza f={f} base={[0, 0, 0]} fuerza={0.5} alto={22} color="#d8d2c8" n={40} />
    </group>
  </group>
);

// pan (hogaza cónica egipcia)
const Pan: React.FC<{ pos: V3; escala?: number }> = ({ pos, escala = 1 }) => (
  <mesh position={pos} scale={escala} castShadow>
    <coneGeometry args={[0.13, 0.32, 16]} />
    <meshStandardMaterial color="#c98a45" roughness={0.8} />
  </mesh>
);

// barcaza del Nilo con un bloque de granito
const Barcaza: React.FC<{ pos: V3; f: number }> = ({ pos, f }) => {
  const casco = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-5, 1.1);
    s.quadraticCurveTo(-4.2, 0, -2.5, 0);
    s.lineTo(2.5, 0);
    s.quadraticCurveTo(4.2, 0, 5, 1.3);
    s.lineTo(4.4, 1.0);
    s.lineTo(-4.4, 0.85);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: false });
    g.translate(0, 0, -1.1);
    return g;
  }, []);
  const balanceo = Math.sin(f / 18) * 0.03;
  return (
    <group position={[pos[0], pos[1] - 0.35 + Math.sin(f / 14) * 0.05, pos[2]]} rotation={[balanceo, 0, balanceo * 0.5]}>
      <mesh geometry={casco} castShadow>
        <meshStandardMaterial color="#7a5330" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.88, 0]}>
        <boxGeometry args={[8.6, 0.06, 2.1]} />
        <meshStandardMaterial color="#9a7048" roughness={0.9} />
      </mesh>
      <Bloque pos={[0.3, 0.9, 0]} tam={[3, 1.3, 1.5]} color="#8e6f6c" />
      {[-3.4, 3.6].map((x, i) => (
        <Obrero key={x} pos={[x, 0.9, 0.2]} giro={Math.PI / 2} f={f} tira={false} semilla={i + 3} pose={{ adelanteDer: 1.0, adelanteIzq: 1.0, codoDer: 0.6, codoIzq: 0.6, inclinar: 0.2 + Math.sin(f / 10 + i) * 0.15 }} />
      ))}
      <mesh position={[-3.2, 2.2, 0]}>
        <cylinderGeometry args={[0.05, 0.06, 2.8, 8]} />
        <meshStandardMaterial color="#5a3a22" />
      </mesh>
    </group>
  );
};

// agua (mar/río) con reflejos
const Agua: React.FC<{ f: number; pos?: V3; tam?: [number, number]; color?: string }> = ({ f, pos = [0, 0.02, 0], tam = [400, 30], color = "#2f6b7a" }) => {
  const normal = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const img = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const a = Math.sin(x / 9 + Math.sin(y / 13) * 2) * 0.5 + Math.sin(y / 7 + x / 23) * 0.5;
        const i = (y * 256 + x) * 4;
        img.data[i] = 128 + a * 50;
        img.data[i + 1] = 128 + Math.cos(y / 8 + x / 17) * 50;
        img.data[i + 2] = 255;
        img.data[i + 3] = 255;
      }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(tam[0] / 8, tam[1] / 8);
    return t;
  }, [tam]);
  normal.offset.set(f * 0.002, f * 0.003);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={pos} receiveShadow>
      <planeGeometry args={tam} />
      <meshPhysicalMaterial color={color} roughness={0.08} metalness={0.1} clearcoat={1} normalMap={normal} normalScale={new THREE.Vector2(0.35, 0.35)} />
    </mesh>
  );
};

// río que se va dibujando (vista aérea): cinta sobre una curva, se muestra hasta «progreso»
const Rio: React.FC<{ puntos: [number, number][]; ancho?: number; progreso: number; color?: string; y?: number }> = ({ puntos, ancho = 6, progreso, color = "#3a7f95", y = 0.05 }) => {
  const geo = useMemo(() => {
    const curva = new THREE.CatmullRomCurve3(puntos.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    const n = 200;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const p = curva.getPointAt(i / n);
      const t = curva.getTangentAt(i / n);
      const lado = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(ancho / 2 * (0.85 + Math.sin(i * 0.37) * 0.15));
      pos.push(p.x + lado.x, 0, p.z + lado.z, p.x - lado.x, 0, p.z - lado.z);
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [puntos, ancho]);
  geo.setDrawRange(0, Math.floor(Math.max(0, Math.min(1, progreso)) * 200) * 6);
  return (
    <group position={[0, y, 0]}>
      <mesh geometry={geo} position={[0, -0.01, 0]} scale={[1, 1, 1]}>
        <meshBasicMaterial color="#5f8a3c" side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo} position={[0, 0.02, 0]} scale={[1, 1, 1]}>
        <meshStandardMaterial color={color} roughness={0.15} metalness={0.2} side={THREE.DoubleSide} emissive={color} emissiveIntensity={0.15} />
      </mesh>
    </group>
  );
};

// dunas lejanas
const Dunas: React.FC<{ z?: number; n?: number }> = ({ z = -1000, n = 12 }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <mesh key={i} position={[(i - n / 2) * 220 + azar(i) * 100, -20, z - azar(i + 4) * 200]} scale={[200 + azar(i + 1) * 120, 45 + azar(i + 2) * 30, 120]} receiveShadow>
        <sphereGeometry args={[1, 32, 16]} />
        <meshStandardMaterial color="#d9b27a" roughness={1} />
      </mesh>
    ))}
  </>
);

const Desierto: React.FC<{ tam?: number }> = ({ tam = 2400 }) => (
  <>
    <Suelo tipo="arena" color={ARENA} tam={tam} />
    <Dunas />
  </>
);

// Guiza: las tres pirámides (vista de hoy)
const Guiza: React.FC<{ x?: number; z?: number }> = ({ x = 0, z = 0 }) => (
  <>
    <Piramide pos={[x - 60, 0, z - 420]} lado={230} alto={146} hiladas={60} />
    <Piramide pos={[x + 170, 0, z - 640]} lado={215} alto={143} hiladas={60} color="#c9a064" />
    <Piramide pos={[x + 330, 0, z - 820]} lado={103} alto={65} hiladas={40} color="#c49c62" />
  </>
);

// ---------- rótulos HTML ----------
const Contador: React.FC<{ f: number; inicio: number; hasta: number; y: number; tam?: number }> = ({ f, inicio, hasta, y, tam = 150 }) =>
  f < inicio ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 700, fontSize: tam, color: ORO, textShadow: "0 8px 0 #1b2a44, 0 0 30px rgba(0,0,0,0.7)" }}>
      {Math.round(interpolate(f, [inicio, inicio + 20], [0, hasta], clamp)).toLocaleString("es-ES")}
    </div>
  );
const Fogonazo: React.FC<{ f: number; en: number; color?: string; max?: number }> = ({ f, en, color = "#fff", max = 0.7 }) => {
  const o = interpolate(f, [en, en + 3, en + 18], [0, max, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o }} /> : null;
};

// el avatar dentro de la escena: habla toda la escena y mira a cámara cuando no señala
// El usuario canceló el avatar 3D dentro de la escena («sigue haciéndolo con mi avatar en la esquina de lado derecho»):
// el avatar es el de siempre, abajo a la derecha (ReelBase). Se dejan los caminos y gestos por si se vuelve a usar.
const AVATAR_3D = false;
const Yo: React.FC<{ f: number; dur: number; cam: V3; camino: PasoAvatar[]; gestos?: EntradaGesto[] }> = ({ f, dur, cam, camino, gestos = [] }) =>
  AVATAR_3D ? <Avatar3D f={f} mira={cam} camino={camino} gestos={gestos} hablando={[[0, dur]]} /> : null;

const SOL = { elevacion: 32, azimut: 140 };
const LEJOS: [number, number] = [160, 1500];

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  // 1. Gancho: Guiza al atardecer; el avatar entra andando y niega con la cabeza
  gancho: ({ f }) => {
    const e = esc.gancho;
    const cam = lerp3([3.4, 1.6, 8.5], [1.8, 1.55, 6.6], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D nieblaRango={LEJOS} camara={cam} mira={[-0.2, 2.5, -8]} fov={46} niebla="#f0d6a6" sol={{ elevacion: 14, azimut: 230 }} colorLuz="#ffd6a0">
          <Desierto />
          <Guiza />
          <Yo f={f} dur={e.dur} cam={cam} camino={[[0, [4.2, -1.5]], [40, [0.6, 0.4]]]} gestos={[[e.en("esclavos") - 4, "negar"], [e.en("extraterrestres") + 6, "explicar"], [e.en("verdad") - 6, "senalar", [-60, 120, -420]]]} />
        </Escenario3D>
        <Sello f={f} inicio={e.en("esclavos")} texto="Ni esclavos" x={330} y={490} tam={74} giro={-7} />
        <Sello f={f} inicio={e.en("extraterrestres")} texto="Ni aliens" x={760} y={630} tam={74} giro={6} />
        <Titular f={f} inicio={e.en("cuento")} texto="ASÍ SE HICIERON DE VERDAD" y={760} tam={64} />
      </AbsoluteFill>
    );
  },

  // 2. Bloques: cantera con sillares; el avatar pone la mano en uno
  bloques: ({ f }) => {
    const e = esc.bloques;
    const cam = lerp3([2.4, 1.7, 7.6], [1.6, 1.6, 6.4], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D nieblaRango={LEJOS} camara={cam} mira={[-0.4, 2.0, -2]} fov={46} niebla="#efdcb4" sol={SOL}>
          <Desierto />
          <Bloque pos={[-1.4, 0, 0]} tam={[1.6, 1.15, 1.3]} />
          {Array.from({ length: 18 }, (_, i) => (
            <Bloque key={i} pos={[-9 + (i % 6) * 1.9, Math.floor(i / 6) * 1.06, -8 - Math.floor(i / 6) * 0.2]} giro={(azar(i) - 0.5) * 0.08} />
          ))}
          <Piramide pos={[-80, 0, -480]} lado={230} alto={146} hiladas={60} />
          <Yo f={f} dur={e.dur} cam={cam} camino={[[0, [2.4, 0.8]], [30, [0.2, 0.9]]]} gestos={[[e.en("bloques") - 6, "senalar", [-1.4, 0.9, 0]], [e.en("media") - 4, "explicar"]]} />
        </Escenario3D>
        <Contador f={f} inicio={e.en("millones")} hasta={2300000} y={460} tam={130} />
        <Linea f={f} inicio={e.en("bloques")} texto="bloques de piedra" y={630} tam={56} />
        <Caja f={f} inicio={e.en("coches")} texto="≈ 2,5 toneladas = 2 coches" y={730} tam={50} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 3. Keops: la pirámide crece hilada a hilada con una rampa; el avatar lo explica
  keops: ({ f }) => {
    const e = esc.keops;
    const nivel = lerp(0.25, 0.8, tramo(f, 0, e.dur));
    const cam = lerp3([4, 1.8, 9], [2.6, 1.7, 7.4], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D nieblaRango={LEJOS} camara={cam} mira={[-0.6, 2.8, -10]} fov={48} niebla="#efdcb4" sol={SOL}>
          <Desierto />
          <Piramide pos={[-40, 0, -420]} lado={230} alto={146} nivel={nivel} hiladas={60} />
          {/* rampa de adobe hasta la hilada de arriba */}
          {(() => {
            const H = nivel * 146;
            const zTop = -420 + 115 * (1 - nivel);
            const D = 200;
            return (
              <mesh position={[-40, H / 2, zTop + D / 2]} rotation={[Math.atan2(H, D), 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[26, 3, Math.hypot(D, H)]} />
                <meshStandardMaterial color="#a9835a" roughness={1} />
              </mesh>
            );
          })()}
          {Array.from({ length: 6 }, (_, i) => (
            <Obrero key={i} pos={[12 + (i % 2) * 1.2, 0, -8 - i * 1.6]} giro={Math.PI} f={f} semilla={i} />
          ))}
          <Yo f={f} dur={e.dur} cam={cam} camino={[[0, [-1.6, 0.6]], [36, [0.4, 1.2]]]} gestos={[[e.en("levanto"), "senalar", [-40, nivel * 140, -420]], [e.en("keops") + 4, "explicar"]]} />
        </Escenario3D>
        <Titular f={f} inicio={e.en("veinte")} texto="≈ 20 AÑOS DE OBRA" y={480} tam={88} />
        <Caja f={f} inicio={e.en("keops")} texto="Faraón Keops · h. 2560 a. C." y={610} tam={46} fondo="#1b2a44" />
        <Linea f={f} inicio={e.en("cuatro")} texto="hace más de 4.500 años" y={700} tam={50} />
      </AbsoluteFill>
    );
  },

  // 4. Trineo: obreros arrastran un bloque sobre un trineo; el avatar camina a su lado
  trineo: ({ f }) => {
    const e = esc.trineo;
    const x = lerp(-3, 3, f / e.dur);
    const cam: V3 = [x + 2.5, 1.9, 8.8];
    return (
      <AbsoluteFill>
        <Escenario3D nieblaRango={LEJOS} camara={cam} mira={[x + 0.8, 1.7, 0]} fov={48} niebla="#efdcb4" sol={SOL}>
          <Desierto />
          <Trineo pos={[x, 0, 0]} />
          {Array.from({ length: 8 }, (_, i) => {
            const fila = i % 2 ? 0.7 : -0.7;
            const px = x + 3 + Math.floor(i / 2) * 1.3;
            return (
              <group key={i}>
                <Obrero pos={[px, 0, fila]} giro={Math.PI / 2} f={f} semilla={i} />
                {i < 2 && <Cuerda de={[x + 1.2, 0.5, fila * 0.6]} a={[x + 8, 1.1, fila]} />}
              </group>
            );
          })}
          <Piramide pos={[120, 0, -450]} lado={230} alto={146} nivel={0.55} hiladas={60} />
          <Yo f={f} dur={e.dur} cam={cam} camino={[[0, [x - 0.5, 2.2]], [e.dur, [lerp(-3, 3, 1) - 0.5, 2.2]]]} gestos={[[e.en("trineos") - 4, "senalar", [x + 0.5, 0.6, 0]]]} />
        </Escenario3D>
        <Titular f={f} inicio={e.en("secreto")} texto="SECRETO 1: EL AGUA" y={480} tam={84} />
        <Caja f={f} inicio={e.en("trineos")} texto="Trineos de madera" y={610} tam={50} fondo="#7a4a22" />
      </AbsoluteFill>
    );
  },

  // 5. Agua: un obrero moja la arena delante del trineo; la arena se oscurece; el avatar la señala
  agua: ({ f }) => {
    const e = esc.agua;
    const moja = tramo(f, e.en("mojandola") - 6, e.en("mojandola") + 30);
    const cam = lerp3([3.6, 1.9, 7.4], [2.8, 1.7, 6.4], tramo(f, 0, e.dur));
    const vierte = f > e.en("hombre") ? 1 : 0;
    return (
      <AbsoluteFill>
        <Escenario3D nieblaRango={LEJOS} camara={cam} mira={[0.5, 1.5, 0]} fov={46} niebla="#efdcb4" sol={SOL}>
          <Desierto />
          <Trineo pos={[-1.6, 0, 0]} />
          {/* arena mojada: más oscura */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.9, 0.012, 0]}>
            <circleGeometry args={[1.3 * moja + 0.01, 32]} />
            <meshStandardMaterial color="#8a6a42" roughness={0.45} transparent opacity={0.85 * moja} />
          </mesh>
          {/* obrero con la jarra */}
          <Obrero pos={[1.0, 0, -2.2]} giro={-Math.PI / 2} escala={0.8} f={f} tira={false} semilla={4} pose={{ adelanteDer: 1.3, adelanteIzq: 1.1, codoDer: 0.4, codoIzq: 0.5, inclinar: 0.25 }} />
          <Jarra pos={[0.62, 0.95, -2.05]} rot={[0, 0, 2.2]} escala={1.1} />
          {vierte > 0 && (
            <mesh position={[0.5, 0.45, -1.9]} rotation={[0, 0, 0.15]}>
              <cylinderGeometry args={[0.03, 0.06, 1.1, 8]} />
              <meshPhysicalMaterial color="#bfe6ff" transparent opacity={0.6} roughness={0.05} transmission={0.3} />
            </mesh>
          )}
          {Array.from({ length: 4 }, (_, i) => (
            <Obrero key={i} pos={[3.4 + Math.floor(i / 2) * 1.3, 0, i % 2 ? 0.7 : -0.7]} giro={Math.PI / 2} f={f} semilla={i} />
          ))}
          <Cuerda de={[-0.4, 0.5, 0.4]} a={[4.5, 1.1, 0.7]} />
          <Yo f={f} dur={e.dur} cam={cam} camino={[[0, [-0.2, 1.9]], [30, [0.4, 1.7]]]} gestos={[[e.en("hombre") - 4, "senalar", [0.8, 0.9, -2.1]], [e.en("humeda") - 4, "senalar", [0.9, 0, 0]], [e.en("mitad"), "celebrar"]]} />
        </Escenario3D>
        <Linea f={f} inicio={e.en("humeda")} texto="la arena húmeda se endurece" y={490} tam={54} />
        <Titular f={f} inicio={e.en("mitad")} texto="−50 % DE FUERZA" y={580} tam={100} />
        <Caja f={f} inicio={e.en("mitad") + 8} texto="Univ. de Ámsterdam, 2014" y={720} tam={40} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 6. Nilo: desde lo alto, el avatar señala el Nilo y el brazo perdido que aparece junto a las pirámides
  nilo: ({ f }) => {
    const e = esc.nilo;
    const rio = tramo(f, e.en("brazo") - 10, e.en("brazo") + 50);
    const nilo = tramo(f, e.en("nilo") - 6, e.en("nilo") + 30);
    const cam = lerp3([2.4, 34.4, 4.5], [1.6, 34, 2.5], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D nieblaRango={LEJOS} camara={cam} mira={[-4, 6, -130]} fov={50} niebla="#efdcb4" sol={SOL}>
          <Desierto />
          {/* el Nilo actual */}
          <Rio puntos={[[85, -1000], [100, -620], [80, -380], [105, -180], [90, -20]]} ancho={70} progreso={nilo} />
          {/* la rama Ahramat, enterrada bajo la arena: aparece al decir «brazo» */}
          <Rio puntos={[[-8, -16], [-28, -90], [-16, -200], [12, -330], [42, -520], [70, -800]]} ancho={38} progreso={rio} color="#4a9ab0" />
          {[[-70, -110], [-62, -240], [-30, -390], [-5, -580], [40, -170], [55, -330]].map(([x, z], i) => (
            <Piramide key={i} pos={[x, 0, z]} lado={22 + azar(i) * 18} alto={14 + azar(i) * 12} hiladas={12} />
          ))}
          {/* meseta de roca desde la que el avatar mira el valle */}
          <mesh position={[0, 15, 1]} castShadow receiveShadow>
            <boxGeometry args={[60, 30, 20]} />
            <meshStandardMaterial color="#b88f5e" roughness={1} />
          </mesh>
          <group position={[0, 30, 0]}>
          <Yo f={f} dur={e.dur} cam={cam} camino={[[0, [1.6, -3]], [24, [0.6, -6]]]} gestos={[[e.en("nilo") - 4, "senalar", [95, 0, -300]], [e.en("brazo") - 4, "senalar", [-22, 0, -120]], [e.en("treinta"), "explicar"]]} />
          </group>
        </Escenario3D>
        <Titular f={f} inicio={e.en("secreto")} texto="SECRETO 2: EL NILO" y={480} tam={84} />
        <Caja f={f} inicio={e.en("2024")} texto="Descubierto en 2024" y={610} tam={48} fondo="#1b2a44" />
        <Sello f={f} inicio={e.en("brazo")} texto="Rama Ahramat" x={330} y={760} tam={60} giro={-5} />
        <Linea f={f} inicio={e.en("treinta")} texto="junto a 31 pirámides" y={860} tam={52} />
      </AbsoluteFill>
    );
  },

  // 7. Barco: una barcaza baja por el río con un bloque de granito; el avatar la sigue desde la orilla
  barco: ({ f }) => {
    const e = esc.barco;
    const bx = lerp(-12, 4, f / e.dur);
    const cam = lerp3([3, 1.8, 8], [2, 1.7, 7], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D nieblaRango={LEJOS} camara={cam} mira={[-0.5, 2.0, -6]} fov={50} niebla="#e9dcb8" sol={SOL}>
          <Suelo tipo="arena" color="#c9a874" tam={300} />
          <Agua f={f} pos={[0, 0.03, -14]} tam={[300, 18]} />
          {Array.from({ length: 12 }, (_, i) => (
            <Palmera key={i} pos={[-30 + i * 6 + azar(i) * 3, 0, -26 - azar(i + 2) * 4]} escala={1.6 + azar(i + 5) * 0.6} viento={Math.sin(f / 30 + i) * 0.1} />
          ))}
          <Barcaza pos={[bx, 0, -11]} f={f} />
          <Piramide pos={[140, 0, -520]} lado={230} alto={146} nivel={0.7} hiladas={60} />
          <Yo f={f} dur={e.dur} cam={cam} camino={[[0, [-1.5, 0.2]], [e.dur, [1.2, 0.2]]]} gestos={[[e.en("barco") - 6, "senalar", [bx + 3, 1.5, -11]], [e.en("granito") + 2, "senalar", [lerp(-12, 4, (e.en("granito") + 2) / e.dur) + 4, 1.6, -11]], [e.en("ochocientos"), "explicar"]]} />
        </Escenario3D>
        <Caja f={f} inicio={e.en("granito")} texto="Granito de Asuán" y={490} tam={52} fondo="#7a4a4a" />
        <Titular f={f} inicio={e.en("ochocientos")} texto="≈ 800 KM POR EL NILO" y={600} tam={70} />
      </AbsoluteFill>
    );
  },

  // 8. Obreros: el avatar pasea por el poblado de los obreros (casas, panaderías con humo, tumbas)
  obreros: ({ f }) => {
    const e = esc.obreros;
    const cam = lerp3([2.2, 1.9, 8.5], [1.4, 1.8, 3.2], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D nieblaRango={LEJOS} camara={cam} mira={[0, 2.1, -8]} fov={50} niebla="#efdcb4" sol={SOL}>
          <Desierto />
          {Array.from({ length: 5 }, (_, i) => (
            <React.Fragment key={i}>
              <CasaAdobe pos={[-4.5, 0, -2 - i * 5]} giro={Math.PI / 2} />
              <CasaAdobe pos={[4.8, 0, -2 - i * 5]} giro={-Math.PI / 2} tam={[4, 2.4 + azar(i) * 0.6, 3.5]} />
            </React.Fragment>
          ))}
          <Horno pos={[-2.4, 0, -6]} f={f} />
          <Horno pos={[2.6, 0, -12]} f={f + 30} />
          {Array.from({ length: 4 }, (_, i) => (
            <Obrero key={i} pos={[-1 + i * 0.9, 0, -14 - i * 2]} giro={i * 1.3} f={f} tira={false} semilla={i + 2} pose={{ caminar: i % 2 ? f / 7 : undefined, brazoIzq: 0.15, brazoDer: 0.15 }} />
          ))}
          <Piramide pos={[-60, 0, -480]} lado={230} alto={146} hiladas={60} />
          <Yo f={f} dur={e.dur} cam={cam} camino={[[0, [0.4, 1.2]], [e.dur, [0.2, -3.6]]]} gestos={[[e.en("esclavos"), "negar"], [e.en("pagados") + 2, "explicar"], [e.en("casas") - 4, "senalar", [-4.5, 1.6, -6]], [e.en("panaderias") - 2, "senalar", [-2.4, 0.8, -6]], [e.en("tumbas"), "explicar"]]} />
        </Escenario3D>
        <Sello f={f} inicio={e.en("esclavos")} texto="No eran esclavos" x={540} y={490} tam={70} giro={-5} />
        <Titular f={f} inicio={e.en("pagados")} texto="OBREROS PAGADOS" y={630} tam={90} />
        <Caja f={f} inicio={e.en("casas")} texto="Casas" y={770} x={260} tam={44} fondo="#1b2a44" />
        <Caja f={f} inicio={e.en("panaderias")} texto="Panaderías" y={770} x={540} tam={44} fondo="#1b2a44" />
        <Caja f={f} inicio={e.en("tumbas")} texto="Tumbas" y={770} x={820} tam={44} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 9. Pago: el avatar junto a la mesa con pan, cerveza y carne
  pago: ({ f }) => {
    const e = esc.pago;
    const pan = f >= e.en("pan") ? 1 : 0;
    const cer = f >= e.en("cerveza") ? 1 : 0;
    const car = f >= e.en("carne") ? 1 : 0;
    const cam = lerp3([2.2, 2.0, 6.4], [1.6, 1.9, 5.6], tramo(f, 0, e.dur));
    const sube = (en: number) => Math.min(1, Math.max(0, (f - en) / 8));
    return (
      <AbsoluteFill>
        <Escenario3D nieblaRango={LEJOS} camara={cam} mira={[-0.1, 1.6, -1]} fov={46} niebla="#efdcb4" sol={SOL}>
          <Desierto />
          <CasaAdobe pos={[-2, 0, -5]} tam={[6, 2.8, 3.5]} />
          <mesh position={[-0.6, 0.45, 0.2]} castShadow receiveShadow>
            <boxGeometry args={[2.4, 0.9, 1]} />
            <meshStandardMaterial color="#8a6040" roughness={0.9} />
          </mesh>
          {pan > 0 && [-1.5, -1.25, -1.0, -1.35].map((x, i) => <Pan key={i} pos={[x, 0.9 + 0.16 * sube(e.en("pan")) , 0.1 + (i % 2) * 0.25]} escala={sube(e.en("pan"))} />)}
          {cer > 0 && [-0.5, -0.15].map((x, i) => <Jarra key={i} pos={[x, 0.9, 0.2 + i * 0.1]} escala={0.9 * sube(e.en("cerveza"))} color="#b4652e" />)}
          {car > 0 && (
            <mesh position={[0.3, 1.0, 0.25]} rotation={[0, 0, 0.4]} scale={sube(e.en("carne"))} castShadow>
              <capsuleGeometry args={[0.12, 0.3, 6, 12]} />
              <meshStandardMaterial color="#8a3a28" roughness={0.6} />
            </mesh>
          )}
          <Yo f={f} dur={e.dur} cam={cam} camino={[[0, [1.0, 0.6]], [20, [0.6, 0.9]]]} gestos={[[e.en("pan") - 4, "senalar", [-1.3, 1, 0.2]], [e.en("cerveza") - 2, "senalar", [-0.3, 1, 0.2]], [e.en("carne"), "celebrar"]]} />
        </Escenario3D>
        <Titular f={f} inicio={e.en("cobraban")} texto="COBRABAN EN COMIDA" y={490} tam={68} />
        <Caja f={f} inicio={e.en("pan")} texto="Pan" y={630} x={250} tam={50} fondo="#7a4a22" />
        <Caja f={f} inicio={e.en("cerveza")} texto="Cerveza" y={630} x={540} tam={50} fondo="#7a4a22" />
        <Caja f={f} inicio={e.en("carne")} texto="Carne" y={630} x={830} tam={50} fondo="#7a4a22" />
      </AbsoluteFill>
    );
  },

  // 10. Blanca: el revestimiento de caliza blanca sube por la pirámide y brilla; el avatar se sorprende
  blanca: ({ f }) => {
    const e = esc.blanca;
    const corte = tramo(f, e.en("blanca") - 10, e.en("blanca") + 40);
    const cam = lerp3([3.6, 1.7, 9], [2.4, 1.6, 7.4], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D nieblaRango={LEJOS} camara={cam} mira={[-0.6, 2.8, -10]} fov={50} niebla="#efdcb4" sol={{ elevacion: 28, azimut: 160 }}>
          <Desierto />
          <Piramide pos={[-40, 0, -420]} lado={230} alto={146} hiladas={60} />
          <Revestimiento pos={[-40, 0, -420]} lado={234} alto={148} corte={corte} />
          <Yo f={f} dur={e.dur} cam={cam} camino={[[0, [1.6, 1.2]], [30, [0.6, 0.8]]]} gestos={[[e.en("dorada") - 4, "senalar", [-40, 60, -420]], [e.en("blanca"), "alarma"], [e.en("brillaba") - 4, "senalar", [-40, 140, -420]]]} />
        </Escenario3D>
        <Fogonazo f={f} en={e.en("brillaba")} color="#fff6dc" max={0.45} />
        <Linea f={f} inicio={e.en("dorada")} texto="no era dorada…" y={490} tam={56} />
        <Titular f={f} inicio={e.en("blanca")} texto="ERA BLANCA Y BRILLANTE" y={580} tam={66} />
        <Caja f={f} inicio={e.en("caliza")} texto="Caliza pulida de Tura" y={710} tam={44} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 11. Alto: cámara baja junto al avatar, que señala la punta; 146 m
  alto: ({ f }) => {
    const e = esc.alto;
    const cam = lerp3([2.4, 1.2, 6.4], [1.8, 1.0, 5.4], tramo(f, 0, e.dur));
    const mira = lerp3([-0.4, 2.2, -10], [-1.5, 9, -30], tramo(f, 0, e.dur * 0.7));
    return (
      <AbsoluteFill>
        <Escenario3D nieblaRango={LEJOS} camara={cam} mira={mira} fov={52} niebla="#efdcb4" sol={{ elevacion: 28, azimut: 160 }}>
          <Desierto />
          <Piramide pos={[-40, 0, -420]} lado={230} alto={146} hiladas={60} />
          <Revestimiento pos={[-40, 0, -420]} lado={234} alto={148} corte={1} />
          <Yo f={f} dur={e.dur} cam={cam} camino={[[0, [0.6, 0.6]]]} gestos={[[e.en("alto") - 6, "senalar", [-40, 146, -420]], [e.en("tres"), "celebrar"]]} />
        </Escenario3D>
        <Linea f={f} inicio={e.en("edificio")} texto="El edificio más alto del mundo" y={490} tam={54} />
        <Caja f={f} inicio={e.en("alto")} texto="146 m" y={690} tam={56} fondo="#1b2a44" />
        <Titular f={f} inicio={e.en("tres")} texto="+3.800 AÑOS" y={780} tam={120} />
      </AbsoluteFill>
    );
  },

  // 12. Final: Guiza al atardecer, el avatar saluda; opciones A/B
  final: ({ f }) => {
    const e = esc.final;
    const cam = lerp3([2.2, 1.7, 7.6], [1.4, 1.6, 6.6], tramo(f, 0, e.dur));
    return (
      <AbsoluteFill>
        <Escenario3D nieblaRango={LEJOS} camara={cam} mira={[-0.2, 2.4, -8]} fov={46} niebla="#e8b88a" sol={{ elevacion: 8, azimut: 240 }} colorLuz="#ffc08a" luz={0.85}>
          <Desierto />
          <Guiza />
          <Yo f={f} dur={e.dur} cam={cam} camino={[[0, [0.4, 0.6]]]} gestos={[[0, "explicar"], [e.en("a"), "senalar", [-6, 3, 2]], [e.en("b") + 2, "senalar", [6, 3, 2]], [e.en("sigueme") - 4, "saludar"]]} />
        </Escenario3D>
        <Titular f={f} inicio={0} texto="¿QUÉ TE SORPRENDIÓ MÁS?" y={460} tam={60} />
        <Opcion f={f} inicio={e.en("a")} letra="A" texto="El truco del agua" color="#2563eb" y={590} marcada={f > e.en("comenta") && Math.floor(f / 10) % 2 === 0} />
        <Opcion f={f} inicio={e.en("b")} letra="B" texto="El río perdido" color="#c62828" y={720} marcada={f > e.en("comenta") && Math.floor(f / 10) % 2 === 1} />
        <Caja f={f} inicio={e.en("comenta")} texto="COMENTA A O B" y={860} tam={54} fondo="#c62828" giro={-2} />
      </AbsoluteFill>
    );
  },
});
