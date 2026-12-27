// La víbora por dentro, en 3D (estilo animación médica): cabeza triangular con escamas que se vuelve translúcida
// (rayos X con brillo en los bordes), cráneo, glándulas de veneno, músculo compresor, conducto, colmillos huecos que se
// pliegan y giran, colmillos de repuesto, el veneno brillante que fluye, el ratón (presa) y dos mundos microscópicos:
// el interior de la glándula (células que fabrican proteínas) y un vaso sanguíneo (glóbulos rojos que se rompen).
// Todo se anima con el frame `f` que llega por props (render determinista).
import React, { useMemo } from "react";
import * as THREE from "three";
import { azar, H, lerp, V3, W } from "../comun/Mundo3D";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const c01 = (x: number) => Math.min(1, Math.max(0, x));

// ---------- proyección 3D → pantalla (para poner rótulos HTML sobre las piezas) ----------
export const proyectar = (cam: V3, mira: V3, fov: number, desplazar: number, p: V3): [number, number] | null => {
  const c = new THREE.PerspectiveCamera(fov, W / H, 0.1, 3000);
  c.position.set(...cam);
  c.setViewOffset(W, H, 0, -desplazar * H, W, H);
  c.updateProjectionMatrix();
  c.lookAt(...mira);
  c.updateMatrixWorld();
  const q = new THREE.Vector3(...p).project(c);
  if (q.z > 1) return null;
  return [((q.x + 1) / 2) * W, ((1 - q.y) / 2) * H];
};

// punto de la cabeza (coordenadas locales) → mundo, con la posición y el giro (eje Y) de la cabeza
export const enMundo = (local: V3, pos: V3 = [0, 0, 0], giro = 0, cabeceo = 0): V3 => {
  const q = v(...local).applyAxisAngle(v(0, 0, 1), cabeceo).applyAxisAngle(v(0, 1, 0), giro);
  return [q.x + pos[0], q.y + pos[1], q.z + pos[2]];
};

// ---------- materiales ----------

// rayos X: brillo en los bordes (fresnel), aditivo, sin escribir profundidad
export const crearRayos = (color: string, potencia = 2.2) =>
  new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(color) }, fuerza: { value: 1 } },
    vertexShader:
      "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",
    fragmentShader: `uniform vec3 color; uniform float fuerza; varying vec3 vN; varying vec3 vV; void main(){ float fr = pow(max(0.0, 1.0 - abs(dot(normalize(vN), normalize(vV)))), ${potencia.toFixed(2)}); float a = (0.035 + fr*0.9)*fuerza; gl_FragColor = vec4(color*(0.25+fr*1.6), a);\n#include <colorspace_fragment>\n}`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

export const Rayos: React.FC<{ geo: THREE.BufferGeometry; color: string; fuerza: number; potencia?: number; orden?: number }> = ({ geo, color, fuerza, potencia = 2.2, orden = 20 }) => {
  const mat = useMemo(() => crearRayos(color, potencia), [color, potencia]);
  mat.uniforms.fuerza.value = fuerza;
  if (fuerza <= 0.001) return null;
  return <mesh geometry={geo} material={mat} renderOrder={orden} />;
};

// escamas: relieve hexagonal (canvas) repetible
let texEscamas: THREE.CanvasTexture | null = null;
export const escamas = () => {
  if (texEscamas) return texEscamas;
  const n = 256;
  const c = document.createElement("canvas");
  c.width = n;
  c.height = n;
  const d = c.getContext("2d")!;
  d.fillStyle = "#808080";
  d.fillRect(0, 0, n, n);
  const filas = 8;
  const col = 8;
  for (let y = -1; y <= filas; y++)
    for (let x = -1; x <= col; x++) {
      const cx = (x + (y % 2 ? 0.5 : 0)) * (n / col);
      const cy = y * (n / filas);
      const g = d.createRadialGradient(cx, cy - 4, 2, cx, cy, n / col / 1.6);
      g.addColorStop(0, "#f0f0f0");
      g.addColorStop(0.75, "#9a9a9a");
      g.addColorStop(1, "#202020");
      d.fillStyle = g;
      d.beginPath();
      d.ellipse(cx, cy, n / col / 1.9, n / filas / 1.5, 0, 0, Math.PI * 2);
      d.fill();
    }
  texEscamas = new THREE.CanvasTexture(c);
  texEscamas.wrapS = texEscamas.wrapT = THREE.RepeatWrapping;
  return texEscamas;
};

// rayas del músculo
let texFibras: THREE.CanvasTexture | null = null;
const fibras = () => {
  if (texFibras) return texFibras;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const d = c.getContext("2d")!;
  d.fillStyle = "#a8242c";
  d.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 64; i++) {
    d.fillStyle = i % 2 ? "rgba(255,170,160,0.35)" : "rgba(60,0,0,0.35)";
    d.fillRect(0, i, 256, 1 + (i % 3));
  }
  texFibras = new THREE.CanvasTexture(c);
  texFibras.wrapS = texFibras.wrapT = THREE.RepeatWrapping;
  texFibras.repeat.set(2, 3);
  return texFibras;
};

// ---------- geometría de la cabeza ----------

const LARGO = 1.75; // media longitud (x: atrás -1.95 … hocico +1.95)
const ancho = (t: number) => 1.55 * (1 - 0.62 * Math.pow(t, 1.25)); // media anchura según t (0 atrás, 1 hocico)
const alto = (t: number) => 0.6 - 0.2 * t;
const FONDO = (t: number) => -0.15 * (1 - 0.3 * t); // la boca: plano del paladar

// distancia al borde (z) de la cabeza en un punto (X, Y): para colocar piezas pegadas a la piel
export const bordeZ = (X: number, Y: number) => {
  const x = X / LARGO;
  const t = (x + 1) / 2;
  const y = Y > 0 ? Y / (alto(t) * 0.85) : Y / alto(t);
  return Math.sqrt(Math.max(0, 1 - x * x - y * y)) * ancho(t);
};

// colores de la piel (víbora: tostado con la «V» oscura en la cabeza, banda detrás del ojo y vientre claro)
const colorPiel = (X: number, Y: number, Z: number, out: THREE.Color) => {
  const base = new THREE.Color("#a98a5e");
  const oscuro = new THREE.Color("#3b2a1c");
  const claro = new THREE.Color("#e2cfa4");
  const m = 0.5 + 0.25 * Math.sin(X * 9.1 + Z * 7.3) * Math.sin(Z * 11.7 - X * 3.1) + 0.12 * Math.sin(X * 23 + Y * 17);
  out.copy(base).multiplyScalar(0.82 + m * 0.32);
  const az = Math.abs(Z);
  // «V» dorsal
  if (Y > 0.12 && X < 0.3 && Math.abs(az - 0.42 * (0.35 - X)) < 0.1) out.lerp(oscuro, 0.9);
  // banda oscura del ojo a la comisura
  const t = c01((0.6 - X) / 2.3);
  const yb = lerp(0.22, -0.12, t);
  if (az > 0.35 && X < 0.6 && Math.abs(Y - yb) < 0.07 + t * 0.06) out.lerp(oscuro, 0.85);
  // vientre / labios claros
  if (Y < -0.08) out.lerp(claro, 0.75);
};

const geoCabezaCache: { arriba?: THREE.BufferGeometry; abajo?: THREE.BufferGeometry } = {};

const crearCabeza = (abajo: boolean) => {
  const g = new THREE.SphereGeometry(1, 150, 90);
  g.rotateZ(-Math.PI / 2); // polos en el eje X (hocico +X)
  const p = g.attributes.position as THREE.BufferAttribute;
  const colores = new Float32Array(p.count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const t = (x + 1) / 2;
    let X = x * LARGO;
    let Y: number;
    let Z = z * ancho(t);
    if (!abajo) {
      Y = y * alto(t);
      if (Y > 0) Y *= 0.85;
      // arco sobre el ojo
      Y += 0.05 * Math.exp(-((X - 0.55) ** 2) / 0.1) * Math.max(0, Math.abs(z) - 0.3);
      Y = Math.max(Y, FONDO(t));
      if (x > 0.93) X -= (x - 0.93) * 1.1; // hocico romo
    } else {
      // mandíbula: más estrecha y plana, por debajo del paladar
      Z *= 0.9;
      Y = Math.min(y * 0.42 - 0.04, FONDO(t) - 0.01);
      if (x > 0.9) X -= (x - 0.9) * 1.6;
    }
    p.setXYZ(i, X, Y, Z);
    colorPiel(X, Y, Z, col);
    colores.set([col.r, col.g, col.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colores, 3));
  g.computeVertexNormals();
  return g;
};
const cabezaArriba = () => (geoCabezaCache.arriba ??= crearCabeza(false));
const cabezaAbajo = () => {
  if (!geoCabezaCache.abajo) {
    const g = crearCabeza(true);
    g.translate(-BISAGRA[0], -BISAGRA[1], -BISAGRA[2]);
    geoCabezaCache.abajo = g;
  }
  return geoCabezaCache.abajo;
};
export const BISAGRA: V3 = [-1.55, -0.12, 0];
export const OJO: V3 = [0.5, 0.17, 0];
OJO[2] = bordeZ(OJO[0], OJO[1]) - 0.07;

// ---------- cuerpo (tubo con el zigzag de la víbora) ----------
const CURVA_CUERPO = new THREE.CatmullRomCurve3([v(-1.45, -0.02, 0), v(-2.6, -0.12, 0.25), v(-3.9, -0.3, -0.55), v(-5.6, -0.48, 0.5), v(-7.6, -0.55, -0.35), v(-10.5, -0.6, 0.6), v(-14, -0.6, 0)]);
let geoCuerpoC: THREE.BufferGeometry | null = null;
const geoCuerpo = () => {
  if (geoCuerpoC) return geoCuerpoC;
  const T = 220;
  const R = 40;
  const g = new THREE.TubeGeometry(CURVA_CUERPO, T, 0.58, R, false);
  const p = g.attributes.position as THREE.BufferAttribute;
  const colores = new Float32Array(p.count * 3);
  const base = new THREE.Color("#a98a5e");
  const oscuro = new THREE.Color("#33241a");
  const claro = new THREE.Color("#e2cfa4");
  const col = new THREE.Color();
  const largo = CURVA_CUERPO.getLength();
  for (let i = 0; i <= T; i++) {
    const t = i / T;
    const c = CURVA_CUERPO.getPointAt(t);
    const tan = CURVA_CUERPO.getTangentAt(t);
    const lado = new THREE.Vector3().crossVectors(tan, v(0, 1, 0)).normalize();
    // cuello más fino que la cabeza
    const rad = t < 0.06 ? lerp(0.78, 1, t / 0.06) : 1;
    for (let j = 0; j <= R; j++) {
      const k = i * (R + 1) + j;
      const q = v(p.getX(k), p.getY(k), p.getZ(k));
      const n = q.clone().sub(c);
      q.copy(c).add(n.multiplyScalar(rad));
      p.setXYZ(k, q.x, q.y, q.z);
      const nn = n.normalize();
      const arriba = nn.y;
      const lat = nn.dot(lado);
      const s = t * largo;
      const zig = Math.sin(s * 3.2) * 0.42;
      const m = 0.5 + 0.2 * Math.sin(s * 37 + j) * Math.sin(j * 1.7);
      col.copy(base).multiplyScalar(0.82 + m * 0.3);
      if (arriba > -0.1 && Math.abs(lat - zig) < 0.2) col.lerp(oscuro, 0.9);
      if (arriba < -0.55) col.lerp(claro, 0.8);
      colores.set([col.r, col.g, col.b], k * 3);
    }
  }
  g.setAttribute("color", new THREE.BufferAttribute(colores, 3));
  g.computeVertexNormals();
  geoCuerpoC = g;
  return g;
};

// ---------- colmillo (tubo curvo que se afila) ----------
export const CURVA_COLMILLO = new THREE.CatmullRomCurve3([v(0, 0.06, 0), v(0, -0.12, 0), v(-0.04, -0.32, 0), v(-0.12, -0.5, 0), v(-0.22, -0.62, 0)]);
const geoColmilloC: Record<string, THREE.BufferGeometry> = {};
const geoColmillo = (grosor: number) => {
  const k = grosor.toFixed(3);
  if (geoColmilloC[k]) return geoColmilloC[k];
  const T = 40;
  const R = 18;
  const g = new THREE.TubeGeometry(CURVA_COLMILLO, T, grosor, R, false);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i <= T; i++) {
    const t = i / T;
    const c = CURVA_COLMILLO.getPointAt(t);
    const e = Math.max(0.02, Math.pow(1 - t, 0.75));
    for (let j = 0; j <= R; j++) {
      const id = i * (R + 1) + j;
      const q = v(p.getX(id), p.getY(id), p.getZ(id)).sub(c).multiplyScalar(e).add(c);
      p.setXYZ(id, q.x, q.y, q.z);
    }
  }
  g.computeVertexNormals();
  geoColmilloC[k] = g;
  return g;
};
const CURVA_CANAL = new THREE.CatmullRomCurve3(CURVA_COLMILLO.getSpacedPoints(30).slice(0, 28));
let geoCanalC: THREE.BufferGeometry | null = null;
const geoCanal = () => (geoCanalC ??= new THREE.TubeGeometry(CURVA_CANAL, 30, 0.02, 10, false));

// ángulo del colmillo: plegado (punta hacia atrás, contra el paladar) → erguido
export const anguloColmillo = (erguido: number) => lerp(-1.42, 0.12, erguido);
export const BASE_COLMILLO: V3 = [1.02, -0.14, 0.36];
// punta del colmillo en coordenadas de la cabeza
export const puntaColmillo = (erguido: number, lado: 1 | -1 = 1, t = 0.97): V3 => {
  const q = CURVA_COLMILLO.getPointAt(t).clone().applyAxisAngle(v(0, 0, 1), anguloColmillo(erguido));
  return [BASE_COLMILLO[0] + q.x, BASE_COLMILLO[1] + q.y, BASE_COLMILLO[2] * lado + q.z];
};

// ---------- glándula, músculo y conducto ----------
export const GLANDULA: V3 = [-0.55, -0.02, 0.8];
const R_GLANDULA: V3 = [0.68, 0.27, 0.27];
const CURVA_CONDUCTO = (lado: 1 | -1) =>
  new THREE.CatmullRomCurve3([v(0.1, -0.04, 0.78 * lado), v(0.45, -0.1, 0.68 * lado), v(0.75, -0.13, 0.52 * lado), v(0.96, -0.09, 0.4 * lado), v(BASE_COLMILLO[0], BASE_COLMILLO[1] + 0.06, BASE_COLMILLO[2] * lado)]);
const geoConductoC: Record<number, THREE.BufferGeometry> = {};
const geoConducto = (lado: 1 | -1) => (geoConductoC[lado] ??= new THREE.TubeGeometry(CURVA_CONDUCTO(lado), 50, 0.045, 12, false));

// recorrido completo del veneno (conducto + canal del colmillo) para las partículas
const recorrido = (lado: 1 | -1, erguido: number) => {
  const a = CURVA_CONDUCTO(lado).getSpacedPoints(40);
  const ang = anguloColmillo(erguido);
  const b = CURVA_CANAL.getSpacedPoints(24).map((q) => q.clone().applyAxisAngle(v(0, 0, 1), ang).add(v(BASE_COLMILLO[0], BASE_COLMILLO[1], BASE_COLMILLO[2] * lado)));
  return [...a, ...b];
};

const ESFERA = new THREE.SphereGeometry(1, 24, 16);
const ESFERA_B = new THREE.SphereGeometry(1, 12, 8);

const Veneno: React.FC<{ pos: THREE.Vector3 | V3; r: number; brillo?: number; opacidad?: number }> = ({ pos, r, brillo = 2.2, opacidad = 1 }) => (
  <mesh position={Array.isArray(pos) ? pos : [pos.x, pos.y, pos.z]} scale={r} geometry={ESFERA_B} renderOrder={12}>
    <meshStandardMaterial color="#c8ff4a" emissive="#9dff2a" emissiveIntensity={brillo} transparent opacity={opacidad} depthWrite={false} toneMapped={false} />
  </mesh>
);

// ---------- huesos ----------
const Hueso: React.FC<{ a: V3; b: V3; r: number; o: number }> = ({ a, b, r, o }) => {
  const va = v(...a);
  const vb = v(...b);
  const largo = va.distanceTo(vb);
  const m = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh position={[m.x, m.y, m.z]} quaternion={q} renderOrder={2}>
      <capsuleGeometry args={[r * 0.6, largo, 6, 12]} />
      <meshStandardMaterial color="#e8dfc8" emissive="#2a2418" emissiveIntensity={0.4} roughness={0.5} transparent opacity={o * 0.7} depthWrite={false} />
    </mesh>
  );
};

const Craneo: React.FC<{ o: number }> = ({ o }) => (
  <group>
    <mesh position={[-0.6, 0.16, 0]} scale={[0.62, 0.2, 0.26]} geometry={ESFERA} renderOrder={2}>
      <meshStandardMaterial color="#e8dfc8" emissive="#2a2418" emissiveIntensity={0.4} roughness={0.5} transparent opacity={o * 0.45} depthWrite={false} />
    </mesh>
    <Hueso a={[0.2, 0.12, 0]} b={[1.45, 0.02, 0]} r={0.07} o={o} />
    {([1, -1] as const).map((s) => (
      <group key={s}>
        <Hueso a={[0.25, 0.14, 0.18 * s]} b={[1.35, 0.02, 0.24 * s]} r={0.045} o={o} />
        <Hueso a={[-1.1, 0.12, 0.55 * s]} b={[-1.5, -0.12, 0.95 * s]} r={0.06} o={o} />
        <Hueso a={[-1.45, -0.1, 0.75 * s]} b={[0.95, -0.1, 0.3 * s]} r={0.04} o={o} />

      </group>
    ))}
  </group>
);

// ---------- un colmillo con su canal, la funda de encía y (si toca) los de repuesto ----------
const Colmillo: React.FC<{ lado: 1 | -1; erguido: number; canal: number; rayos: number; repuesto: number; caida: number; f: number }> = ({ lado, erguido, canal, rayos, repuesto, caida, f }) => {
  const ang = anguloColmillo(erguido);
  const opac = lerp(1, 0.55, rayos);
  // el colmillo viejo se suelta y cae; el de repuesto avanza y crece hasta su sitio
  const cae = c01(caida);
  const nuevo = c01(repuesto);
  return (
    <group position={[BASE_COLMILLO[0], BASE_COLMILLO[1], BASE_COLMILLO[2] * lado]}>
      {/* encía */}
      <mesh position={[0, 0.02, 0]} scale={[0.14, 0.09, 0.11]} geometry={ESFERA} renderOrder={3}>
        <meshStandardMaterial color="#d98a92" roughness={0.6} transparent opacity={lerp(1, 0.6, rayos)} />
      </mesh>
      {cae < 1 && (
        <group position={[0.1 * cae, -1.6 * cae * cae, 0]} rotation={[0, 0, ang - 0.9 * cae]}>
          <mesh geometry={geoColmillo(0.07)} renderOrder={4}>
            <meshPhysicalMaterial color="#f4efe2" roughness={0.25} clearcoat={0.8} transparent opacity={opac * (1 - cae)} depthWrite={rayos < 0.5} />
          </mesh>
          {canal > 0 && (
            <mesh geometry={geoCanal()} renderOrder={11}>
              <meshStandardMaterial color="#c8ff4a" emissive="#9dff2a" emissiveIntensity={2.2 * canal} transparent opacity={c01(canal * 1.5)} depthWrite={false} toneMapped={false} />
            </mesh>
          )}
        </group>
      )}
      {/* colmillos de repuesto, detrás, plegados */}
      {[0, 1].map((i) => {
        const s = i === 0 ? lerp(0.6, 1, nuevo) : lerp(0.38, 0.6, nuevo);
        const x = i === 0 ? lerp(-0.16, 0, nuevo) : lerp(-0.3, -0.16, nuevo);
        const a = i === 0 ? lerp(-1.42, ang, nuevo) : -1.42;
        return (
          <group key={i} position={[x, 0.01, 0]} rotation={[0, 0, a]} scale={s}>
            <mesh geometry={geoColmillo(0.07)} renderOrder={4}>
              <meshPhysicalMaterial color="#f7f1e4" roughness={0.3} clearcoat={0.6} transparent opacity={lerp(0.5, 0.95, rayos)} emissive="#6ee7ff" emissiveIntensity={0.25 * rayos} />
            </mesh>
          </group>
        );
      })}
      {/* brillo de la punta durante el movimiento */}
      {f < 0 && <mesh />}
    </group>
  );
};

// ---------- la cabeza completa ----------
export type EstadoVibora = {
  piel?: number; // 1 = piel opaca, 0 = solo rayos X
  boca?: number; // 0 cerrada … 1 abierta del todo
  colmillo?: number; // 0 plegado … 1 erguido
  apretar?: number; // músculo compresor (0..1)
  lleno?: number; // veneno almacenado en la glándula (0..1)
  flujo?: number; // frente del veneno por el conducto y el colmillo (0..1)
  chorro?: number; // veneno que sale por la punta (0..1)
  resaltar?: { glandula?: number; musculo?: number; conducto?: number; colmillo?: number; craneo?: number };
  repuesto?: number; // el colmillo de repuesto ocupa su sitio (0..1)
  caida?: number; // el colmillo viejo se cae (0..1)
  lengua?: number; // 0..1 (sale y vuelve)
  sinCuerpo?: boolean;
};

export const Vibora: React.FC<{ f: number; pos?: V3; giro?: number; cabeceo?: number; estado: EstadoVibora }> = ({ f, pos = [0, 0, 0], giro = 0, cabeceo = 0, estado }) => {
  const { piel = 1, boca = 0, colmillo = 0, apretar = 0, lleno = 1, flujo = 0, chorro = 0, resaltar = {}, repuesto = 0, caida = 0, lengua = 0, sinCuerpo } = estado;
  const rayos = 1 - piel;
  const arriba = cabezaArriba();
  const abajo = cabezaAbajo();
  const cuerpo = geoCuerpo();
  const tex = escamas();
  const bump = useMemo(() => {
    const t = tex.clone();
    t.repeat.set(30, 14);
    t.needsUpdate = true;
    return t;
  }, [tex]);
  const bumpCuerpo = useMemo(() => {
    const t = tex.clone();
    t.repeat.set(70, 6);
    t.needsUpdate = true;
    return t;
  }, [tex]);
  const angBoca = -boca * 0.75;
  const hs = resaltar;
  const pulso = 0.5 + 0.5 * Math.sin(f / 5);
  const sq = apretar;
  const respira = 1 + 0.01 * Math.sin(f / 9);
  const pielMat = (b: THREE.Texture) => (
    <meshPhysicalMaterial vertexColors roughness={0.42} clearcoat={0.55} clearcoatRoughness={0.3} bumpMap={b} bumpScale={1.6} transparent={piel < 1} opacity={piel} depthWrite={piel > 0.98} />
  );
  return (
    <group position={pos} rotation={[0, giro, 0]}>
      <group rotation={[0, 0, cabeceo]} scale={respira}>
        {/* piel opaca (se desvanece) */}
        {piel > 0.001 && (
          <mesh geometry={arriba} castShadow renderOrder={piel < 1 ? 15 : 0}>
            {pielMat(bump)}
          </mesh>
        )}
        <Rayos geo={arriba} color="#5fd4ff" fuerza={rayos * 1.1} />

        {/* ojos */}
        {([1, -1] as const).map((s) => (
          <group key={s} position={[OJO[0], OJO[1], OJO[2] * s]}>
            <mesh scale={0.17} geometry={ESFERA}>
              <meshPhysicalMaterial color="#c58a2a" roughness={0.1} clearcoat={1} emissive="#5a3a08" emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[0.02, 0, 0.13 * s]} scale={[0.03, 0.12, 0.05]} geometry={ESFERA}>
              <meshBasicMaterial color="#050505" />
            </mesh>
          </group>
        ))}

        {/* interior: cráneo, glándulas, músculos, conductos, colmillos */}
        {rayos > 0.01 && <Craneo o={c01(rayos * 1.3) * 0.85 + (hs.craneo ?? 0) * 0.1} />}
        {([1, -1] as const).map((s) => {
          const gl = hs.glandula ?? 0;
          const mu = hs.musculo ?? 0;
          const co = hs.conducto ?? 0;
          const ruta = recorrido(s, colmillo);
          const n = ruta.length;
          const frente = flujo * (n - 1);
          const parts: React.ReactNode[] = [];
          if (flujo > 0) {
            for (let i = 0; i < 46; i++) {
              const u = ((i / 46 + f * 0.035) % 1) * (n - 1);
              if (u > frente) continue;
              const a = Math.floor(u);
              const q = ruta[a].clone().lerp(ruta[Math.min(n - 1, a + 1)], u - a);
              parts.push(<Veneno key={i} pos={q} r={0.032} brillo={2.4} />);
            }
          }
          // veneno guardado dentro de la glándula
          const guardado: React.ReactNode[] = [];
          for (let i = 0; i < 46; i++) {
            if (azar(i * 3.1 + s) > lleno) continue;
            const ang = azar(i * 7.7 + s) * Math.PI * 2;
            const rr = Math.sqrt(azar(i * 1.3 + s)) * 0.8;
            const qx = (azar(i * 5.9 + s) * 2 - 1) * 0.85;
            guardado.push(
              <Veneno
                key={i}
                pos={[GLANDULA[0] + qx * R_GLANDULA[0] + Math.sin(f / 13 + i) * 0.02, GLANDULA[1] + Math.cos(ang) * rr * R_GLANDULA[1] * 0.8, GLANDULA[2] * s + Math.sin(ang) * rr * R_GLANDULA[2] * 0.8]}
                r={0.035 + azar(i) * 0.02}
                brillo={1.6}
                opacidad={c01(rayos * 1.4)}
              />,
            );
          }
          const sy = 1 - 0.2 * sq;
          return (
            <group key={s}>
              {rayos > 0.01 && (
                <>
                  {/* glándula */}
                  <mesh position={[GLANDULA[0], GLANDULA[1], GLANDULA[2] * s]} scale={[R_GLANDULA[0] * (1 + 0.05 * sq), R_GLANDULA[1] * sy, R_GLANDULA[2] * sy]} geometry={ESFERA} renderOrder={6}>
                    <meshPhysicalMaterial
                      color="#d6dd52"
                      emissive="#8fc71a"
                      emissiveIntensity={0.25 + lleno * 0.6 + gl * (0.8 + pulso * 0.8)}
                      roughness={0.25}
                      clearcoat={0.6}
                      transparent
                      opacity={c01(rayos * 1.2) * 0.55}
                      depthWrite={false}
                    />
                  </mesh>
                  {guardado}
                  {/* músculo compresor */}
                  <mesh position={[GLANDULA[0] - 0.05, GLANDULA[1] + 0.02, GLANDULA[2] * s * 1.08]} scale={[R_GLANDULA[0] * 1.15, R_GLANDULA[1] * 1.35 * (1 - 0.22 * sq), R_GLANDULA[2] * 1.25 * (1 - 0.22 * sq)]} geometry={ESFERA} renderOrder={7}>
                    <meshStandardMaterial map={fibras()} color="#ffffff" emissive="#d0202a" emissiveIntensity={0.15 + mu * (0.9 + pulso) + sq * 1.2} roughness={0.6} transparent opacity={c01(rayos * 1.2) * (0.22 + mu * 0.35 + sq * 0.35)} depthWrite={false} />
                  </mesh>
                  {/* conducto */}
                  <mesh geometry={geoConducto(s)} renderOrder={8}>
                    <meshStandardMaterial color="#e9f7a0" emissive="#9dff2a" emissiveIntensity={0.2 + co * (1 + pulso)} transparent opacity={c01(rayos * 1.3) * (0.45 + co * 0.4)} depthWrite={false} />
                  </mesh>
                  {parts}
                </>
              )}
              <Colmillo lado={s} erguido={colmillo} canal={rayos > 0.01 ? c01((flujo - 0.6) * 2.5) + (hs.colmillo ?? 0) * 0.5 : 0} rayos={rayos} repuesto={repuesto} caida={caida} f={f} />
              {chorro > 0 && <Chorro lado={s} erguido={colmillo} f={f} fuerza={chorro} />}
            </group>
          );
        })}

        {/* mandíbula (se abre) */}
        <group position={BISAGRA} rotation={[0, 0, angBoca]}>
          {piel > 0.001 && (
            <mesh geometry={abajo} castShadow renderOrder={piel < 1 ? 15 : 0}>
              {pielMat(bump)}
            </mesh>
          )}
          <Rayos geo={abajo} color="#5fd4ff" fuerza={rayos * 1.1} />
          {rayos > 0.01 &&
            ([1, -1] as const).map((s) => <Hueso key={s} a={[0.05, -0.12, 0.85 * s]} b={[2.95, -0.12, 0.2 * s]} r={0.045} o={c01(rayos * 1.3) * 0.85} />)}
          {/* interior de la boca */}
          <mesh position={[1.55, -0.12, 0]} scale={[1.45, 0.05, 0.7]} geometry={ESFERA}>
            <meshStandardMaterial color="#c96a78" roughness={0.6} transparent opacity={lerp(1, 0.25, rayos)} />
          </mesh>
          {lengua > 0 && <Lengua f={f} sale={lengua} />}
        </group>
      </group>

      {/* cuerpo */}
      {!sinCuerpo && (
        <>
          {piel > 0.001 && (
            <mesh geometry={cuerpo} castShadow renderOrder={piel < 1 ? 15 : 0}>
              {pielMat(bumpCuerpo)}
            </mesh>
          )}
          <Rayos geo={cuerpo} color="#5fd4ff" fuerza={rayos} />
          {rayos > 0.01 && <Columna o={c01(rayos * 1.3) * 0.7} />}
        </>
      )}
    </group>
  );
};

// vértebras y costillas dentro del cuerpo
const Columna: React.FC<{ o: number }> = ({ o }) => {
  const piezas = useMemo(() => {
    const out: { p: THREE.Vector3; q: THREE.Quaternion }[] = [];
    for (let i = 0; i < 70; i++) {
      const t = 0.01 + (i / 70) * 0.75;
      const p = CURVA_CUERPO.getPointAt(t).add(v(0, 0.2, 0));
      const tan = CURVA_CUERPO.getTangentAt(t);
      out.push({ p, q: new THREE.Quaternion().setFromUnitVectors(v(1, 0, 0), tan) });
    }
    return out;
  }, []);
  return (
    <>
      {piezas.map(({ p, q }, i) => (
        <group key={i} position={[p.x, p.y, p.z]} quaternion={q}>
          <mesh scale={[0.07, 0.09, 0.09]} geometry={ESFERA_B} renderOrder={2}>
            <meshStandardMaterial color="#efe6cf" emissive="#4a4030" emissiveIntensity={0.5} transparent opacity={o} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]} position={[0, -0.22, 0]} renderOrder={2}>
            <torusGeometry args={[0.42, 0.016, 6, 20, Math.PI * 1.25]} />
            <meshStandardMaterial color="#efe6cf" emissive="#4a4030" emissiveIntensity={0.4} transparent opacity={o * 0.8} />
          </mesh>
        </group>
      ))}
    </>
  );
};

// chorro de veneno que sale por la punta del colmillo
const Chorro: React.FC<{ lado: 1 | -1; erguido: number; f: number; fuerza: number }> = ({ lado, erguido, f, fuerza }) => {
  const punta = v(...puntaColmillo(erguido, lado, 0.95));
  const dir = v(...puntaColmillo(erguido, lado, 1.0)).sub(punta).normalize();
  const gotas: React.ReactNode[] = [];
  for (let i = 0; i < 40; i++) {
    const t = (f * 0.06 + i / 40) % 1;
    const abre = v(azar(i * 1.7) - 0.5, azar(i * 2.3) - 0.5, azar(i * 3.9) - 0.5).multiplyScalar(0.9 * t);
    const q = punta.clone().add(dir.clone().multiplyScalar(t * 0.9)).add(abre);
    gotas.push(<Veneno key={i} pos={q} r={0.035 * (1 - t * 0.5)} brillo={2.6} opacidad={fuerza * (1 - t)} />);
  }
  return <>{gotas}</>;
};

// lengua bífida
const Lengua: React.FC<{ f: number; sale: number }> = ({ f, sale }) => {
  const largo = 0.5 + 1.1 * sale;
  const vib = Math.sin(f * 1.4) * 0.12 * sale;
  return (
    <group position={[3.15, -0.06, 0]} rotation={[0, 0, 0.15 + vib]}>
      <mesh position={[largo / 2 - 0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.035, largo, 4, 8]} />
        <meshStandardMaterial color="#1a1018" roughness={0.4} />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[largo - 0.15, 0, 0.06 * s]} rotation={[0, -0.5 * s, Math.PI / 2]}>
          <capsuleGeometry args={[0.022, 0.32, 4, 8]} />
          <meshStandardMaterial color="#1a1018" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- el ratón (presa), opaco o en rayos X ----------
export const Raton: React.FC<{ f: number; pos: V3; giro?: number; rayos?: number; veneno?: number; temblor?: number }> = ({ f, pos, giro = 0, rayos = 0, veneno = 0, temblor = 0 }) => {
  const cuerpoGeo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 64, 40);
    g.scale(1.05, 0.62, 0.62);
    return g;
  }, []);
  const cabezaGeo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 48, 32);
    g.scale(0.62, 0.42, 0.42);
    return g;
  }, []);
  const piel = 1 - rayos;
  const tiembla = Math.sin(f * 2.1) * 0.02 * temblor;
  const fur = (
    <meshStandardMaterial color="#8d7a68" roughness={0.95} bumpMap={escamas()} bumpScale={0.4} transparent={piel < 1} opacity={piel} depthWrite={piel > 0.98} />
  );
  const nube: React.ReactNode[] = [];
  for (let i = 0; i < 60 * veneno; i++) {
    const r = 0.15 + azar(i * 3.3) * 0.75 * veneno;
    const a = azar(i * 1.9) * Math.PI * 2;
    const b = (azar(i * 7.1) - 0.5) * Math.PI;
    nube.push(<Veneno key={i} pos={[0.55 + Math.cos(a) * Math.cos(b) * r * 0.8, 0.15 + Math.sin(b) * r * 0.5, Math.sin(a) * Math.cos(b) * r * 0.5]} r={0.03} brillo={2} opacidad={0.85} />);
  }
  return (
    <group position={[pos[0] + tiembla, pos[1], pos[2]]} rotation={[0, giro, 0]}>
      <mesh geometry={cuerpoGeo} position={[0, 0.62, 0]} castShadow renderOrder={piel < 1 ? 15 : 0}>
        {fur}
      </mesh>
      <Rayos geo={cuerpoGeo} color="#ff8fb0" fuerza={rayos} />
      <group position={[1.15, 0.78, 0]}>
        <mesh geometry={cabezaGeo} castShadow renderOrder={piel < 1 ? 15 : 0}>
          {fur}
        </mesh>
        <mesh position={[0.6, -0.05, 0]} scale={0.07} geometry={ESFERA}>
          <meshStandardMaterial color="#e89aa6" />
        </mesh>
        {[1, -1].map((s) => (
          <group key={s}>
            <mesh position={[0.25, 0.12, 0.27 * s]} scale={0.06} geometry={ESFERA}>
              <meshPhysicalMaterial color="#050505" clearcoat={1} roughness={0.1} />
            </mesh>
            <mesh position={[-0.1, 0.38, 0.25 * s]} rotation={[0.3 * s, 0, 0]} scale={[0.05, 0.22, 0.2]} geometry={ESFERA}>
              <meshStandardMaterial color="#e0a0a8" roughness={0.7} transparent={piel < 1} opacity={Math.max(0.3, piel)} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh position={[-1.6, 0.35, 0]} rotation={[0, 0, 0.35]}>
        <capsuleGeometry args={[0.04, 1.4, 4, 8]} />
        <meshStandardMaterial color="#d9a6a6" roughness={0.7} />
      </mesh>
      {nube}
    </group>
  );
};

// ---------- micro 1: dentro de la glándula (túnel de células que fabrican proteínas) ----------
export const DentroGlandula: React.FC<{ f: number; produccion: number }> = ({ f, produccion }) => {
  const celulas = useMemo(() => {
    const out: { p: V3; r: number }[] = [];
    for (let k = 0; k < 34; k++)
      for (let j = 0; j < 13; j++) {
        const a = ((j + (k % 2) * 0.5) / 13) * Math.PI * 2;
        const R = 2.6 + azar(k * 13 + j) * 0.25;
        out.push({ p: [Math.cos(a) * R, Math.sin(a) * R, 4 - k * 0.95], r: 0.55 + azar(k * 7 + j * 3) * 0.2 });
      }
    return out;
  }, []);
  const gotas: React.ReactNode[] = [];
  celulas.forEach((c, i) => {
    if (azar(i * 4.1) > 0.55) return;
    const t = (f * 0.012 + azar(i * 2.7)) % 1;
    if (t > produccion + 0.05) return;
    const k = c01(t * 1.4);
    const x = lerp(c.p[0] * 0.82, c.p[0] * 0.15, k);
    const y = lerp(c.p[1] * 0.82, c.p[1] * 0.15, k);
    const z = c.p[2] - t * 2.2;
    const o = Math.min(1, t * 6) * (1 - Math.max(0, (t - 0.8) * 5));
    for (let m = 0; m < 3; m++) gotas.push(<Veneno key={`${i}-${m}`} pos={[x + (m - 1) * 0.07, y + (m === 1 ? 0.07 : 0), z]} r={0.055} brillo={2.2} opacidad={o} />);
  });
  return (
    <>
      <fog attach="fog" args={["#140a06", 4, 22]} />
      <pointLight position={[0, 0, 2]} intensity={30} distance={18} color="#ffd29a" />
      <pointLight position={[0, 0, -10]} intensity={40} distance={20} color="#c8ff4a" />
      {celulas.map((c, i) => (
        <group key={i} position={c.p}>
          <mesh scale={c.r} geometry={ESFERA}>
            <meshPhysicalMaterial color="#e39468" roughness={0.35} clearcoat={0.4} transparent opacity={0.82} emissive="#4a1a08" emissiveIntensity={0.6} />
          </mesh>
          <mesh scale={c.r * 0.42} geometry={ESFERA_B}>
            <meshStandardMaterial color="#7a2e6c" emissive="#3a0e34" emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}
      {gotas}
    </>
  );
};

// ---------- micro 2: vaso sanguíneo de la presa (glóbulos rojos que el veneno rompe) ----------
let geoGloboC: THREE.BufferGeometry | null = null;
const geoGlobulo = () => {
  if (geoGloboC) return geoGloboC;
  const pts: THREE.Vector2[] = [];
  const N = 24;
  const h = (r: number) => Math.sqrt(Math.max(0, 1 - r * r)) * (0.1 + 0.92 * r * r - 0.6 * r ** 4) * 0.55 + 0.02;
  for (let i = 0; i <= N; i++) {
    const r = i / N;
    pts.push(new THREE.Vector2(r * 0.999, h(r)));
  }
  for (let i = N; i >= 0; i--) {
    const r = i / N;
    pts.push(new THREE.Vector2(r * 0.999, -h(r)));
  }
  geoGloboC = new THREE.LatheGeometry(pts, 40);
  geoGloboC.computeVertexNormals();
  return geoGloboC;
};

export const VasoSanguineo: React.FC<{ f: number; veneno: number; inicio: number }> = ({ f, veneno, inicio }) => {
  const globulos = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => {
        const a = azar(i * 1.1) * Math.PI * 2;
        const r = Math.sqrt(azar(i * 2.2)) * 2.1;
        return { x: Math.cos(a) * r, y: Math.sin(a) * r, z0: -30 + azar(i * 3.3) * 34, giro: [azar(i * 4.4) * 6, azar(i * 5.5) * 6, 0] as V3, rompe: azar(i * 6.6) < 0.55, t: azar(i * 7.7) };
      }),
    [],
  );
  const pared = useMemo(() => {
    const g = new THREE.CylinderGeometry(3, 3, 60, 48, 40, true);
    g.rotateX(Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const k = 1 + 0.06 * Math.sin(z * 2.1 + Math.atan2(y, x) * 5) + 0.03 * Math.sin(z * 5.3);
      p.setXYZ(i, x * k, y * k, z);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const vel = 0.07;
  const piezas: React.ReactNode[] = [];
  globulos.forEach((g, i) => {
    const z = ((g.z0 + f * vel + 30) % 34) - 30;
    const llega = inicio + 8 + g.t * 70;
    const k = g.rompe ? c01((f - llega) / 10) * c01(veneno * 2) : 0;
    const gi: V3 = [g.giro[0] + f * 0.02, g.giro[1] + f * 0.015, 0];
    if (k < 1) {
      piezas.push(
        <mesh key={i} position={[g.x, g.y, z]} rotation={gi} scale={0.62 * (1 - k * 0.85)} geometry={geoGlobulo()}>
          <meshPhysicalMaterial color={k > 0 ? "#6a1414" : "#c4161c"} roughness={0.35} clearcoat={0.5} emissive="#3a0004" emissiveIntensity={0.6} transparent opacity={1 - k * 0.6} />
        </mesh>,
      );
    }
    if (k > 0) {
      for (let m = 0; m < 7; m++) {
        const d = v(azar(i * 9 + m) - 0.5, azar(i * 11 + m) - 0.5, azar(i * 13 + m) - 0.5).normalize().multiplyScalar(0.2 + k * 0.9);
        piezas.push(
          <mesh key={`${i}-${m}`} position={[g.x + d.x, g.y + d.y, z + d.z]} scale={0.08 * (1 - k * 0.4)} geometry={ESFERA_B}>
            <meshStandardMaterial color="#8a1018" transparent opacity={1 - k * 0.7} />
          </mesh>,
        );
      }
    }
  });
  const gotas: React.ReactNode[] = [];
  if (veneno > 0) {
    for (let i = 0; i < 90; i++) {
      const t = ((f - inicio) * 0.01 + azar(i * 3.7)) % 1;
      const a = azar(i * 1.3) * Math.PI * 2;
      const r = Math.sqrt(azar(i * 5.1)) * 2.3;
      gotas.push(<Veneno key={i} pos={[Math.cos(a) * r, Math.sin(a) * r, -26 + t * 30]} r={0.06} brillo={2.4} opacidad={c01(veneno) * 0.9} />);
    }
  }
  return (
    <>
      <fog attach="fog" args={["#1a0204", 3, 20]} />
      <pointLight position={[0, 0, 4]} intensity={40} distance={20} color="#ffb0a0" />
      <pointLight position={[0, 1.5, -6]} intensity={30 + veneno * 30} distance={18} color={veneno > 0 ? "#b6ff4a" : "#ff6060"} />
      <mesh geometry={pared}>
        <meshStandardMaterial color="#7a1622" emissive="#3a040c" emissiveIntensity={0.5} roughness={0.55} side={THREE.BackSide} bumpMap={escamas()} bumpScale={0.6} />
      </mesh>
      {piezas}
      {gotas}
    </>
  );
};
