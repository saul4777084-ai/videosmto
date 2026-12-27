// La araña por dentro, en 3D (estilo animación médica): cuerpo peludo que se vuelve translúcido (rayos X), las siete
// glándulas de seda de colores, el conducto en S que se estrecha como un embudo, las hileras de la punta del abdomen,
// el hilo que sale líquido y se endurece al tirar, la tela que se come, y los mundos microscópicos (el líquido de
// proteínas, el conducto donde se ordenan en fila, las boquillas de una hilera y un pelo humano junto al hilo).
// Todo se anima con el frame `f` que llega por props (render determinista). Eje x = hacia la cabeza, y = arriba.
import React, { useMemo } from "react";
import * as THREE from "three";
import { azar, lerp, V3 } from "../comun/Mundo3D";
import { enMundo, escamas, Rayos } from "../Vibora/Vibora3D";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const suave = (a: number, b: number, x: number) => {
  const t = c01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const SUELO = -1.3;

// ---------- texturas ----------
let texPelo: THREE.CanvasTexture | null = null;
const pelo = () => {
  if (texPelo) return texPelo;
  const n = 256;
  const c = document.createElement("canvas");
  c.width = n;
  c.height = n;
  const d = c.getContext("2d")!;
  d.fillStyle = "#777";
  d.fillRect(0, 0, n, n);
  for (let i = 0; i < 1400; i++) {
    const x = azar(i * 3.1) * n;
    const y = azar(i * 5.7) * n;
    const a = -1.2 + azar(i * 1.3) * 0.5;
    const l = 6 + azar(i * 2.2) * 10;
    d.strokeStyle = azar(i * 9.1) > 0.5 ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.6)";
    d.lineWidth = 1.2;
    d.beginPath();
    d.moveTo(x, y);
    d.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    d.stroke();
  }
  texPelo = new THREE.CanvasTexture(c);
  texPelo.wrapS = texPelo.wrapT = THREE.RepeatWrapping;
  texPelo.repeat.set(14, 9);
  return texPelo;
};

// ---------- geometrías base ----------
const ESFERA = new THREE.SphereGeometry(1, 24, 16);
const ESFERA_B = new THREE.SphereGeometry(1, 12, 8);
const CILINDRO = new THREE.CylinderGeometry(1, 1, 1, 10, 1);
const CONO = new THREE.CylinderGeometry(0.72, 1, 1, 12, 1); // se estrecha hacia b
const CONO_FINO = new THREE.CylinderGeometry(0.28, 1, 1, 12, 1);

const ARRIBA_Y = v(0, 1, 0);
// tubo entre dos puntos (patas, hilos, radios de la tela)
export const Segmento: React.FC<{ a: V3; b: V3; r: number; conico?: boolean | "fino"; children: React.ReactNode; orden?: number }> = ({ a, b, r, conico, children, orden }) => {
  const va = v(...a);
  const vb = v(...b);
  const d = vb.clone().sub(va);
  const largo = d.length();
  if (largo < 1e-4) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(ARRIBA_Y, d.normalize());
  const m = va.clone().add(vb).multiplyScalar(0.5);
  return (
    <mesh position={m} quaternion={q} scale={[r, largo, r]} geometry={conico === "fino" ? CONO_FINO : conico ? CONO : CILINDRO} renderOrder={orden}>
      {children}
    </mesh>
  );
};

// ---------- cuerpo ----------
export const CEFALO: V3 = [1.0, 0.0, 0];
const R_CEFALO: V3 = [0.85, 0.42, 0.68];
export const ABDOMEN: V3 = [-1.35, 0.35, 0];
const R_ABDOMEN: V3 = [1.45, 1.05, 1.12];
export const HILERAS: V3 = [-2.6, -0.08, 0];
const DIR_HILERAS = v(-0.84, -0.54, 0).normalize();
export const BOCA: V3 = [1.95, -0.25, 0];

const geoC: Record<string, THREE.BufferGeometry> = {};
const crearAbdomen = () => {
  const g = new THREE.SphereGeometry(1, 96, 64);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col: number[] = [];
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const nx = p.getX(i);
    const ny = p.getY(i);
    const nz = p.getZ(i);
    // un poco más puntiagudo hacia atrás (donde están las hileras)
    const punta = nx < 0 ? 1 + 0.07 * Math.pow(-nx, 3) : 1;
    p.setXYZ(i, ABDOMEN[0] + nx * R_ABDOMEN[0] * punta, ABDOMEN[1] + ny * R_ABDOMEN[1], ABDOMEN[2] + nz * R_ABDOMEN[2]);
    // dibujo de araña de jardín: hoja (folium) clara arriba con borde oscuro y una cruz de puntos blancos
    const ruido = azar(i * 0.37) * 0.08;
    c.set("#5a3a22");
    c.offsetHSL(0, 0, ruido - 0.04);
    if (ny < -0.25) c.set("#3a2616").offsetHSL(0, 0, ruido * 0.5);
    const anchoHoja = 0.3 * (0.8 + 0.2 * Math.cos(nx * 9)) * suave(-1.0, -0.2, nx) * (1 - 0.3 * Math.max(0, nx));
    if (ny > 0.2) {
      if (Math.abs(nz) < anchoHoja - 0.04) c.set("#9a7146").offsetHSL(0, 0, ruido - 0.04);
      else if (Math.abs(nz) < anchoHoja + 0.03) c.set("#2c1b0e");
    }
    const cruz = (Math.abs(nz) < 0.025 && nx > -0.05 && nx < 0.42 && ny > 0.7) || (Math.abs(nx - 0.25) < 0.025 && Math.abs(nz) < 0.14 && ny > 0.7);
    if (cruz) c.set("#e8dcc4");
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
};
const crearCefalo = () => {
  const g = new THREE.SphereGeometry(1, 64, 40);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col: number[] = [];
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const nx = p.getX(i);
    const ny = p.getY(i);
    const nz = p.getZ(i);
    const cabeza = ny > 0 ? 0.16 * Math.max(0, nx) : 0;
    p.setXYZ(i, CEFALO[0] + nx * R_CEFALO[0], CEFALO[1] + ny * R_CEFALO[1] + cabeza, CEFALO[2] + nz * R_CEFALO[2] * (1 - 0.18 * Math.max(0, nx)));
    c.set("#6b4a2b").offsetHSL(0, 0, azar(i * 0.53) * 0.06 - 0.03);
    const ang = Math.atan2(nz, nx);
    if (ny > 0.2 && Math.abs(Math.sin(ang * 4)) > 0.9) c.set("#3a2414");
    if (ny > 0.2 && Math.abs(nz) < 0.12 && nx < 0.5) c.set("#a57a4a");
    if (ny < -0.2) c.set("#3e2a18");
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
};
const abdomen = () => (geoC.abdomen ??= crearAbdomen());
const cefalo = () => (geoC.cefalo ??= crearCefalo());

// ---------- patas ----------
// base (coxa), rodilla alta, tobillo y punta en el suelo; 4 por lado
const BASES = [1.42, 1.12, 0.82, 0.52];
const ANGULOS = [0.55, 1.2, 1.95, 2.55]; // desde +x hacia el lado
const ALCANCE = [3.2, 2.6, 2.5, 3.0];
export const puntaPata = (i: number, s: 1 | -1, f: number, andar: number): V3 => {
  const b = BASES[i];
  const zb = s * 0.55;
  const fase = (i + (s > 0 ? 0 : 1)) % 2 ? Math.PI : 0;
  const paso = Math.sin(f * 0.22 + fase) * 0.3 * andar;
  const alza = Math.max(0, Math.cos(f * 0.22 + fase)) * 0.25 * andar;
  return [b + Math.cos(ANGULOS[i]) * ALCANCE[i] + paso, SUELO + alza, zb + s * Math.sin(ANGULOS[i]) * ALCANCE[i]];
};
const Pata: React.FC<{ i: number; s: 1 | -1; punta: V3; piel: number }> = ({ i, s, punta, piel }) => {
  const B: V3 = [BASES[i], -0.05, s * 0.55];
  const en = (k: number, y: number): V3 => [lerp(B[0], punta[0], k), lerp(B[1], punta[1], k) + y, lerp(B[2], punta[2], k)];
  const K = en(0.24, 1.55 - i * 0.06);
  const A = en(0.55, 1.05);
  const M = en(0.86, 0.28);
  const xr = 1 - piel;
  const mat = (claro = false) => (
    <meshStandardMaterial
      color={new THREE.Color(claro ? "#7a5a38" : "#3e2a1a").lerp(new THREE.Color("#1d5a7a"), xr)}
      roughness={0.7}
      bumpMap={pelo()}
      bumpScale={0.8}
      emissive="#5fd4ff"
      emissiveIntensity={xr * 0.25}
      transparent={piel < 1}
      opacity={lerp(0.3, 1, piel)}
      depthWrite={piel > 0.98}
    />
  );
  const tramos: [V3, V3, number][] = [
    [B, K, 0.13],
    [K, A, 0.1],
    [A, M, 0.07],
    [M, punta, 0.045],
  ];
  return (
    <group>
      {tramos.map(([a, b, r], k) => (
        <Segmento key={k} a={a} b={b} r={r} conico={k === 3 ? "fino" : true}>
          {mat(k === 2)}
        </Segmento>
      ))}
      {[K, A, M].map((p, k) => (
        <mesh key={"j" + k} position={p} scale={[0.115, 0.085, 0.065][k]} geometry={ESFERA_B}>
          {mat(true)}
        </mesh>
      ))}
      {/* pelos (espinas) */}
      {piel > 0.3 &&
        tramos.slice(0, 3).flatMap(([a, b, r], k) =>
          [0.3, 0.55, 0.8].map((u, m) => {
            const p = lerp3v(a, b, u);
            const fuera: V3 = [p[0] + (azar(i * 31 + k * 7 + m) - 0.5) * 0.3, p[1] + 0.22, p[2] + s * 0.18];
            return (
              <Segmento key={`e${k}${m}`} a={p} b={fuera} r={r * 0.16} conico="fino">
                <meshStandardMaterial color="#1a0f07" roughness={0.6} transparent={piel < 1} opacity={piel} />
              </Segmento>
            );
          }),
        )}
    </group>
  );
};
const lerp3v = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------- glándulas de seda ----------
export type Tipo = "mayor" | "menor" | "flageliforme" | "agregada" | "tubuliforme" | "aciniforme" | "piriforme";
export const TIPOS: Tipo[] = ["mayor", "menor", "flageliforme", "agregada", "tubuliforme", "aciniforme", "piriforme"];
export const COLOR_TIPO: Record<Tipo, string> = {
  mayor: "#ffc93c",
  menor: "#ff8c42",
  flageliforme: "#ff5ac8",
  agregada: "#b6ff4a",
  tubuliforme: "#a78bfa",
  aciniforme: "#e6f2ff",
  piriforme: "#00e5a8",
};
// posición de cada glándula (lado +z; la otra es simétrica)
export const POS_TIPO: Record<Tipo, V3> = {
  mayor: [-1.0, 0.22, 0.45],
  menor: [-1.75, 0.5, 0.3],
  flageliforme: [-1.95, 0.0, 0.62],
  agregada: [-1.35, -0.32, 0.55],
  tubuliforme: [-0.55, -0.12, 0.55],
  aciniforme: [-2.15, -0.28, 0.3],
  piriforme: [-2.3, 0.22, 0.14],
};
const salida = (lado: 1 | -1, k: number): V3 => [HILERAS[0] + 0.06, HILERAS[1] + 0.02 + (k % 2) * 0.04, lado * (0.06 + (k % 3) * 0.04)];

// conducto de la ampolla mayor: en S y cada vez más estrecho (un embudo)
export const CURVA_MAYOR = (lado: 1 | -1) =>
  new THREE.CatmullRomCurve3([
    v(-1.55, 0.18, 0.45 * lado),
    v(-1.35, -0.02, 0.62 * lado),
    v(-1.95, -0.12, 0.58 * lado),
    v(-1.72, -0.34, 0.42 * lado),
    v(-2.28, -0.3, 0.24 * lado),
    v(...salida(lado, 0)),
  ]);
// recorrido completo de la seda: dentro de la glándula + conducto
export const RECORRIDO_MAYOR = (lado: 1 | -1) => new THREE.CatmullRomCurve3([v(-0.42, 0.24, 0.45 * lado), v(-1.0, 0.22, 0.45 * lado), ...CURVA_MAYOR(lado).getPoints(14)]);

const tuboCono = (curva: THREE.Curve<THREE.Vector3>, r0: number, r1: number, T = 80, R = 14) => {
  const g = new THREE.TubeGeometry(curva, T, 1, R, false);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i <= T; i++) {
    const t = i / T;
    const c = curva.getPointAt(t);
    const e = lerp(r0, r1, Math.pow(t, 0.8));
    for (let j = 0; j <= R; j++) {
      const id = i * (R + 1) + j;
      const q = v(p.getX(id), p.getY(id), p.getZ(id)).sub(c).multiplyScalar(e).add(c);
      p.setXYZ(id, q.x, q.y, q.z);
    }
  }
  g.computeVertexNormals();
  return g;
};
const conductoMayor = (lado: 1 | -1) => (geoC["mayor" + lado] ??= tuboCono(CURVA_MAYOR(lado), 0.095, 0.022));
const conducto = (t: Tipo, lado: 1 | -1, k: number) => {
  const key = `c${t}${lado}`;
  if (geoC[key]) return geoC[key];
  const p = POS_TIPO[t];
  const a = v(p[0] - 0.15, p[1], p[2] * lado);
  const z = v(...salida(lado, k));
  const m = a.clone().lerp(z, 0.5).add(v(0, -0.15, 0));
  return (geoC[key] = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, z]), 30, 0.028, 8, false));
};
const geoTubuliforme = (lado: 1 | -1) => {
  const key = "tubu" + lado;
  if (geoC[key]) return geoC[key];
  const p = POS_TIPO.tubuliforme;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const a = t * Math.PI * 5;
    pts.push(v(p[0] + 0.35 - t * 0.7, p[1] + Math.sin(a) * 0.13, (p[2] + Math.cos(a) * 0.13) * lado));
  }
  return (geoC[key] = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.055, 10, false));
};

const MatGland: React.FC<{ color: string; brillo: number; o: number }> = ({ color, brillo, o }) => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35 + brillo * 1.6} roughness={0.35} transparent opacity={o} depthWrite={false} toneMapped={brillo < 0.5} />
);

const Glandula: React.FC<{ t: Tipo; lado: 1 | -1; brillo: number; o: number; lleno: number }> = ({ t, lado, brillo, o, lleno }) => {
  const p = POS_TIPO[t];
  const pz: V3 = [p[0], p[1], p[2] * lado];
  const col = COLOR_TIPO[t];
  const k = TIPOS.indexOf(t);
  let cuerpo: React.ReactNode;
  if (t === "mayor") {
    cuerpo = (
      <>
        <mesh position={pz} scale={[0.6 * (0.75 + 0.25 * lleno), 0.3 * (0.7 + 0.3 * lleno), 0.26 * (0.7 + 0.3 * lleno)]} geometry={ESFERA} renderOrder={8}>
          <MatGland color={col} brillo={brillo} o={o} />
        </mesh>
        <mesh position={[pz[0] + 0.62, pz[1] + 0.02, pz[2]]} rotation={[0, 0, Math.PI / 2]} scale={[0.09, 0.5, 0.09]} geometry={CILINDRO} renderOrder={8}>
          <MatGland color={col} brillo={brillo} o={o} />
        </mesh>
        <mesh geometry={conductoMayor(lado)} renderOrder={8}>
          <MatGland color={col} brillo={brillo} o={o} />
        </mesh>
      </>
    );
  } else if (t === "agregada" || t === "aciniforme" || t === "piriforme") {
    const n = t === "agregada" ? 5 : t === "aciniforme" ? 11 : 7;
    const r = t === "agregada" ? 0.15 : 0.065;
    const ext = t === "agregada" ? 0.2 : 0.16;
    cuerpo = Array.from({ length: n }, (_, i) => (
      <mesh
        key={i}
        position={[pz[0] + (azar(i * 3 + k) - 0.5) * ext * 2, pz[1] + (azar(i * 5 + k) - 0.5) * ext * 1.4, pz[2] + (azar(i * 7 + k) - 0.5) * ext * 1.4]}
        scale={r * (0.8 + azar(i * 11) * 0.4)}
        geometry={ESFERA_B}
        renderOrder={8}
      >
        <MatGland color={col} brillo={brillo} o={o} />
      </mesh>
    ));
  } else if (t === "tubuliforme") {
    cuerpo = (
      <mesh geometry={geoTubuliforme(lado)} renderOrder={8}>
        <MatGland color={col} brillo={brillo} o={o} />
      </mesh>
    );
  } else {
    const r: V3 = t === "menor" ? [0.32, 0.17, 0.15] : [0.3, 0.19, 0.17];
    cuerpo = (
      <mesh position={pz} scale={r} geometry={ESFERA} renderOrder={8}>
        <MatGland color={col} brillo={brillo} o={o} />
      </mesh>
    );
  }
  return (
    <group>
      {cuerpo}
      {t !== "mayor" && (
        <mesh geometry={conducto(t, lado, k)} renderOrder={8}>
          <MatGland color={col} brillo={brillo * 0.7} o={o * 0.8} />
        </mesh>
      )}
    </group>
  );
};

// gota de seda líquida (brilla)
export const Gota: React.FC<{ pos: V3 | THREE.Vector3; r: number; color?: string; brillo?: number; o?: number }> = ({ pos, r, color = "#ffd84a", brillo = 2.4, o = 1 }) => (
  <mesh position={Array.isArray(pos) ? pos : [pos.x, pos.y, pos.z]} scale={r} geometry={ESFERA_B} renderOrder={12}>
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={brillo} transparent opacity={o} depthWrite={false} toneMapped={false} />
  </mesh>
);

// hilo de seda: segmento brillante (líquido = dorado, sólido = blanco)
export const Hilo: React.FC<{ a: V3; b: V3; r?: number; liquido?: number; o?: number }> = ({ a, b, r = 0.014, liquido = 0, o = 1 }) => (
  <Segmento a={a} b={b} r={r} orden={13}>
    <meshStandardMaterial
      color={new THREE.Color("#f4f8ff").lerp(new THREE.Color("#ffc93c"), liquido)}
      emissive={new THREE.Color("#cfe6ff").lerp(new THREE.Color("#ffb300"), liquido)}
      emissiveIntensity={1.4 + liquido}
      transparent
      opacity={o}
      depthWrite={false}
      toneMapped={false}
    />
  </Segmento>
);

// punta de una hilera (en coordenadas de la araña)
export const puntaHilera = (lado: 1 | -1, k = 0): V3 => {
  const z = lado * (0.09 + k * 0.04);
  const base = v(HILERAS[0], HILERAS[1] + (k === 1 ? 0.06 : 0), z);
  const q = base.add(DIR_HILERAS.clone().multiplyScalar(0.22));
  return [q.x, q.y, q.z];
};

export type EstadoArana = {
  piel?: number; // 1 = opaca, 0 = rayos X
  glandulas?: number; // cuántos tipos se ven (0..7)
  resaltar?: Partial<Record<Tipo, number>>;
  foco?: Tipo[]; // las demás glándulas se apagan
  lleno?: number; // ampolla mayor llena (0..1)
  flujo?: number; // partículas de seda bajando por el conducto mayor
  hileras?: number; // brillo de las hileras
  organos?: number; // corazón, cerebro, pulmones…
  andar?: number;
  pataTira?: V3 | null; // la pata trasera derecha va a este punto (tira del hilo)
  comer?: number; // quelíceros moviéndose
};

export const Arana: React.FC<{ f: number; pos?: V3; giro?: number; cabeceo?: number; estado: EstadoArana }> = ({ f, pos = [0, 0, 0], giro = 0, cabeceo = 0, estado }) => {
  const { piel = 1, glandulas = 7, resaltar = {}, foco, lleno = 1, flujo = 0, hileras = 0, organos = 0.6, andar = 0, pataTira = null, comer = 0 } = estado;
  const rayos = 1 - piel;
  const dentro = c01(rayos * 1.4);
  const respira = 1 + Math.sin(f / 18) * 0.006;
  const late = 1 + Math.max(0, Math.sin(f / 4)) * 0.18;
  const piezas: React.ReactNode[] = [];

  // glándulas
  if (dentro > 0.01)
    TIPOS.forEach((t, k) => {
      if (k >= glandulas) return;
      const apagada = foco && !foco.includes(t) ? 0.18 : 1;
      const br = resaltar[t] ?? 0;
      for (const lado of [1, -1] as const) piezas.push(<Glandula key={t + lado} t={t} lado={lado} brillo={br} o={dentro * apagada * (0.55 + br * 0.4)} lleno={lleno} />);
    });
  // seda líquida que fluye por el conducto mayor
  if (flujo > 0.01 && dentro > 0.01)
    for (const lado of [1, -1] as const) {
      const curva = RECORRIDO_MAYOR(lado);
      for (let i = 0; i < 34; i++) {
        const t = (f * 0.012 + i / 34) % 1;
        const r = lerp(0.075, 0.022, t);
        piezas.push(<Gota key={`g${lado}${i}`} pos={curva.getPointAt(t)} r={r} o={flujo * dentro} />);
      }
    }
  return (
    <group position={pos} rotation={[0, giro, 0]}>
      <group rotation={[0, 0, cabeceo]} scale={respira}>
        {/* piel opaca */}
        {piel > 0.001 && (
          <>
            <mesh geometry={abdomen()} castShadow renderOrder={piel < 1 ? 15 : 0}>
              <meshPhysicalMaterial vertexColors roughness={0.62} sheen={1} sheenColor="#d9b98a" sheenRoughness={0.5} bumpMap={pelo()} bumpScale={0.7} transparent={piel < 1} opacity={piel} depthWrite={piel > 0.98} />
            </mesh>
            <mesh geometry={cefalo()} castShadow renderOrder={piel < 1 ? 15 : 0}>
              <meshPhysicalMaterial vertexColors roughness={0.5} clearcoat={0.3} bumpMap={pelo()} bumpScale={1.0} transparent={piel < 1} opacity={piel} depthWrite={piel > 0.98} />
            </mesh>
          </>
        )}
        <Rayos geo={abdomen()} color="#5fd4ff" fuerza={rayos * 1.05} />
        <Rayos geo={cefalo()} color="#5fd4ff" fuerza={rayos * 1.05} />
        {/* pedicelo */}
        <Segmento a={[0.2, 0.02, 0]} b={[-0.12, 0.12, 0]} r={0.14}>
          <meshStandardMaterial color="#3a2616" transparent opacity={lerp(0.35, 1, piel)} />
        </Segmento>
        {/* ojos: 8 */}
        {(
          [
            [1.66, 0.3, 0.08, 0.075],
            [1.6, 0.27, 0.22, 0.055],
            [1.5, 0.38, 0.11, 0.06],
            [1.42, 0.34, 0.3, 0.05],
          ] as const
        ).flatMap(([x, y, z, r], i) =>
          ([1, -1] as const).map((s) => (
            <mesh key={`${i}${s}`} position={[x, y, z * s]} scale={r} geometry={ESFERA_B} renderOrder={16}>
              <meshPhysicalMaterial color="#050505" roughness={0.05} clearcoat={1} emissive="#5fd4ff" emissiveIntensity={rayos * 0.4} />
            </mesh>
          )),
        )}
        {/* quelíceros con colmillos */}
        {([1, -1] as const).map((s) => (
          <group key={s} position={[1.78, -0.18, 0.14 * s]} rotation={[0, 0, -0.3 + Math.sin(f * 0.6) * 0.15 * comer]}>
            <mesh scale={[0.16, 0.24, 0.12]} geometry={ESFERA_B}>
              <meshStandardMaterial color={new THREE.Color("#2e1c10").lerp(new THREE.Color("#1d5a7a"), rayos)} roughness={0.5} transparent opacity={lerp(0.45, 1, piel)} />
            </mesh>
            <Segmento a={[0.04, -0.18, 0]} b={[0.12, -0.36, -0.06 * s]} r={0.035} conico>
              <meshStandardMaterial color="#120a05" roughness={0.3} />
            </Segmento>
          </group>
        ))}
        {/* pedipalpos */}
        {([1, -1] as const).map((s) => (
          <group key={"p" + s}>
            <Segmento a={[1.7, -0.05, 0.3 * s]} b={[2.15, 0.12, 0.42 * s]} r={0.06}>
              <meshStandardMaterial color="#4a3220" bumpMap={pelo()} transparent opacity={lerp(0.35, 1, piel)} />
            </Segmento>
            <Segmento a={[2.15, 0.12, 0.42 * s]} b={[2.45, -0.3, 0.36 * s]} r={0.05} conico>
              <meshStandardMaterial color="#4a3220" bumpMap={pelo()} transparent opacity={lerp(0.35, 1, piel)} />
            </Segmento>
          </group>
        ))}
        {/* patas */}
        {[0, 1, 2, 3].flatMap((i) =>
          ([1, -1] as const).map((s) => {
            const punta = i === 3 && s === 1 && pataTira ? pataTira : puntaPata(i, s, f, andar);
            return <Pata key={`${i}${s}`} i={i} s={s} punta={punta} piel={piel} />;
          }),
        )}
        {/* hileras: 3 pares */}
        {[0, 1, 2].flatMap((k) =>
          ([1, -1] as const).map((s) => {
            const b = v(HILERAS[0] + 0.1, HILERAS[1] + (k === 1 ? 0.06 : 0), s * (0.09 + k * 0.04));
            const pt = puntaHilera(s, k);
            return (
              <Segmento key={`h${k}${s}`} a={[b.x, b.y, b.z]} b={pt} r={k === 0 ? 0.075 : 0.055} conico orden={14}>
                <meshStandardMaterial color={new THREE.Color("#5a3a22").lerp(new THREE.Color("#ffd84a"), hileras)} emissive="#ffb300" emissiveIntensity={hileras * 1.4} roughness={0.5} toneMapped={hileras < 0.3} />
              </Segmento>
            );
          }),
        )}
        {/* órganos (solo con rayos X) */}
        {dentro > 0.01 && organos > 0.01 && (
          <>
            {/* corazón tubular arriba del abdomen */}
            <mesh position={[-1.2, 1.05, 0]} rotation={[0, 0, Math.PI / 2 + 0.08]} scale={[0.085 * late, 1.7, 0.085 * late]} geometry={CILINDRO} renderOrder={7}>
              <meshStandardMaterial color="#ff4d6d" emissive="#ff2a4a" emissiveIntensity={0.9} transparent opacity={dentro * organos} depthWrite={false} />
            </mesh>
            {/* cerebro, glándulas de veneno y estómago */}
            <mesh position={[1.12, 0.06, 0]} scale={[0.34, 0.2, 0.27]} geometry={ESFERA} renderOrder={7}>
              <meshStandardMaterial color="#ff9ecb" emissive="#ff6aa8" emissiveIntensity={0.5} transparent opacity={dentro * organos * 0.8} depthWrite={false} />
            </mesh>
            {([1, -1] as const).map((s) => (
              <mesh key={s} position={[1.55, 0.08, 0.17 * s]} scale={[0.22, 0.09, 0.08]} geometry={ESFERA} renderOrder={7}>
                <meshStandardMaterial color="#7dff6a" emissive="#4aff3a" emissiveIntensity={0.6} transparent opacity={dentro * organos * 0.7} depthWrite={false} />
              </mesh>
            ))}
            {/* pulmones en libro */}
            {([1, -1] as const).map((s) => (
              <mesh key={"l" + s} position={[-0.35, -0.48, 0.36 * s]} scale={[0.22, 0.08, 0.15]} geometry={ESFERA} renderOrder={7}>
                <meshStandardMaterial color="#ffb3c1" emissive="#ff7a95" emissiveIntensity={0.5} transparent opacity={dentro * organos * 0.7} depthWrite={false} />
              </mesh>
            ))}
            {/* intestino (divertículos) */}
            {Array.from({ length: 9 }, (_, i) => (
              <mesh key={"d" + i} position={[-0.5 - azar(i * 3) * 1.6, 0.55 + azar(i * 5) * 0.35, (azar(i * 7) - 0.5) * 1.3]} scale={0.22 + azar(i) * 0.1} geometry={ESFERA_B} renderOrder={6}>
                <meshStandardMaterial color="#8b5a2b" emissive="#4a2a10" emissiveIntensity={0.4} transparent opacity={dentro * organos * 0.25} depthWrite={false} />
              </mesh>
            ))}
          </>
        )}
        {piezas}
      </group>
    </group>
  );
};

// punto local de la araña → mundo (con su posición, giro y cabeceo)
export const aMundo = (local: V3, pos: V3 = [0, 0, 0], giro = 0, cabeceo = 0): V3 => enMundo(local, pos, giro, cabeceo);

// ---------- la tela (horizontal, en el suelo bajo la araña) ----------
const RADIOS = 18;
const VUELTAS = 13;
const radioVuelta = (k: number) => 1.1 + k * 0.48;
const geoVuelta = (k: number) => {
  const key = "vuelta" + k;
  if (geoC[key]) return geoC[key];
  const pts: THREE.Vector3[] = [];
  for (let j = 0; j <= RADIOS; j++) {
    const a = (j / RADIOS) * Math.PI * 2;
    const r = radioVuelta(k) + (j / RADIOS) * 0.48 + (azar(k * 31 + j) - 0.5) * 0.08;
    pts.push(v(Math.cos(a) * r, SUELO - 0.02, Math.sin(a) * r));
  }
  return (geoC[key] = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), RADIOS * 4, 0.018, 5, false));
};
export const Tela: React.FC<{ f: number; queda?: number; rota?: number; o?: number }> = ({ f, queda = 1, rota = 0, o = 1 }) => {
  // queda: fracción del radio que sigue (se come de fuera adentro); rota: agujeros
  const rmax = radioVuelta(VUELTAS) * queda + 0.6;
  const mat = (op: number) => <meshStandardMaterial color="#cfe0f0" emissive="#9cc8ee" emissiveIntensity={0.45} transparent opacity={op * o * 0.6} depthWrite={false} toneMapped={false} />;
  return (
    <group>
      {Array.from({ length: RADIOS }, (_, j) => {
        if (rota > 0 && azar(j * 4.3) < rota * 0.5) return null;
        const a = (j / RADIOS) * Math.PI * 2;
        const R = Math.min(rmax, radioVuelta(VUELTAS) + 1.2);
        return (
          <Segmento key={j} a={[Math.cos(a) * 0.3, SUELO - 0.02, Math.sin(a) * 0.3]} b={[Math.cos(a) * R, SUELO - 0.02, Math.sin(a) * R]} r={0.022} orden={5}>
            {mat(0.9)}
          </Segmento>
        );
      })}
      {Array.from({ length: VUELTAS }, (_, k) => {
        if (radioVuelta(k) > rmax) return null;
        if (rota > 0 && azar(k * 9.7) < rota * 0.6) return null;
        return (
          <mesh key={"v" + k} geometry={geoVuelta(k)} renderOrder={5}>
            {mat(0.85)}
          </mesh>
        );
      })}
      {/* gotitas de pegamento en la espiral */}
      {Array.from({ length: 120 }, (_, i) => {
        const k = i % VUELTAS;
        if (radioVuelta(k) > rmax) return null;
        const a = azar(i * 2.3) * Math.PI * 2;
        const r = radioVuelta(k) + (a / (Math.PI * 2)) * 0.48;
        return <Gota key={"p" + i} pos={[Math.cos(a) * r, SUELO - 0.02, Math.sin(a) * r]} r={0.03} color="#d6f0ff" brillo={0.6 + 0.3 * Math.sin(f / 9 + i)} o={0.6 * o} />;
      })}
    </group>
  );
};

// ---------- micro 1: dentro de la glándula (líquido espeso con proteínas) ----------
const geoCadena = (i: number) => {
  const key = "cad" + i;
  if (geoC[key]) return geoC[key];
  const pts: THREE.Vector3[] = [];
  for (let k = 0; k <= 8; k++) pts.push(v(k * 0.16 - 0.64, (azar(i * 17 + k) - 0.5) * 0.35, (azar(i * 23 + k) - 0.5) * 0.35));
  return (geoC[key] = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.055, 8, false));
};
export const DentroSeda: React.FC<{ f: number }> = ({ f }) => {
  const celulas = useMemo(() => {
    const out: { p: V3; r: number }[] = [];
    for (let k = 0; k < 26; k++)
      for (let j = 0; j < 12; j++) {
        const a = ((j + (k % 2) * 0.5) / 12) * Math.PI * 2;
        const R = 4.2 + azar(k * 12 + j) * 0.3;
        out.push({ p: [Math.cos(a) * R, Math.sin(a) * R, 4 - k * 1.1], r: 0.75 + azar(k * 7 + j * 3) * 0.25 });
      }
    return out;
  }, []);
  return (
    <>
      <fog attach="fog" args={["#2a1600", 3, 24]} />
      <pointLight position={[0, 0, 3]} intensity={40} distance={20} color="#ffe0a0" />
      <pointLight position={[0, 0, -12]} intensity={50} distance={24} color="#ffc93c" />
      {celulas.map((c, i) => (
        <group key={i} position={c.p}>
          <mesh scale={c.r} geometry={ESFERA}>
            <meshPhysicalMaterial color="#d9a05a" roughness={0.35} clearcoat={0.4} transparent opacity={0.85} emissive="#4a2a08" emissiveIntensity={0.6} />
          </mesh>
          <mesh scale={c.r * 0.4} geometry={ESFERA_B}>
            <meshStandardMaterial color="#7a3e1c" emissive="#3a1a08" emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 70 }, (_, i) => {
        const x = (azar(i * 1.7) - 0.5) * 6.2;
        const y = (azar(i * 2.9) - 0.5) * 6.2;
        const z = 3 - azar(i * 4.1) * 22 + ((f * 0.03) % 1) * 0;
        const rot: V3 = [azar(i) * 6 + f * 0.01 * (azar(i * 3) - 0.5), azar(i * 5) * 6 + f * 0.012, azar(i * 9) * 6];
        if (Math.hypot(x, y) > 3.4) return null;
        return (
          <mesh key={"c" + i} position={[x + Math.sin(f / 30 + i) * 0.15, y + Math.cos(f / 27 + i) * 0.15, z]} rotation={rot} geometry={geoCadena(i % 24)}>
            <meshStandardMaterial color="#ffd27a" emissive="#ffa600" emissiveIntensity={1.1} roughness={0.3} toneMapped={false} />
          </mesh>
        );
      })}
      {Array.from({ length: 26 }, (_, i) => (
        <mesh key={"b" + i} position={[(azar(i * 6.1) - 0.5) * 6, (azar(i * 7.3) - 0.5) * 6, 2 - azar(i * 8.7) * 18]} scale={0.25 + azar(i * 1.9) * 0.5} geometry={ESFERA}>
          <meshPhysicalMaterial color="#ffe6a8" roughness={0.1} transparent opacity={0.18} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
};

// ---------- micro 2: el conducto (embudo) donde las proteínas pierden agua y se ordenan en fila ----------
const geoEmbudo = () => (geoC.embudo ??= new THREE.CylinderGeometry(0.55, 2.3, 13, 64, 1, true).rotateZ(-Math.PI / 2));
const CAPSULA = new THREE.CapsuleGeometry(0.07, 0.42, 4, 8);
export const DentroConducto: React.FC<{ f: number; orden: number; agua: number }> = ({ f, orden, agua }) => {
  const piezas: React.ReactNode[] = [];
  const X = v(1, 0, 0);
  for (let i = 0; i < 110; i++) {
    const p = (azar(i * 3.3) + f * 0.0035) % 1;
    const x = lerp(-6.2, 6.3, p);
    const t = (x + 6.5) / 13;
    const rmax = lerp(2.0, 0.42, t);
    const a = azar(i * 5.1) * Math.PI * 2;
    const rr = Math.sqrt(azar(i * 7.7)) * rmax * lerp(1, 0.75, orden * t);
    const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(azar(i) * 6.3, azar(i * 2) * 6.3, azar(i * 4) * 6.3));
    const q1 = new THREE.Quaternion().setFromUnitVectors(ARRIBA_Y, X);
    const al = suave(-2.5, 3.0, x) * orden;
    const q = q0.clone().slerp(q1, al);
    const oc = Math.min(1, p * 12, (1 - p) * 12);
    piezas.push(
      <mesh key={i} position={[x, Math.cos(a) * rr, Math.sin(a) * rr]} quaternion={q} geometry={CAPSULA} scale={[1, 1 + al * 0.6, 1]}>
        <meshStandardMaterial color="#ffd27a" emissive="#ffa600" emissiveIntensity={1.0 + al * 0.8} transparent opacity={oc} toneMapped={false} />
      </mesh>,
    );
  }
  // agua que sale por la pared
  for (let i = 0; i < 46; i++) {
    const t = (azar(i * 9.1) + f * 0.012) % 1;
    const x = lerp(-3, 3.5, azar(i * 4.4));
    const rw = lerp(2.0, 0.42, (x + 6.5) / 13);
    const a = azar(i * 6.6) * Math.PI * 2;
    const r = lerp(rw * 0.6, rw + 1.6, t);
    piezas.push(<Gota key={"w" + i} pos={[x, Math.cos(a) * r, Math.sin(a) * r]} r={0.09} color="#4fb8ff" brillo={1.6} o={agua * Math.min(1, (1 - t) * 3)} />);
  }
  return (
    <>
      <fog attach="fog" args={["#020a16", 8, 26]} />
      <pointLight position={[0, 4, 6]} intensity={40} distance={25} color="#bfe3ff" />
      <mesh geometry={geoEmbudo()} renderOrder={1}>
        <meshPhysicalMaterial color="#ff9db5" roughness={0.3} transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} emissive="#5a1830" emissiveIntensity={0.5} />
      </mesh>
      <Rayos geo={geoEmbudo()} color="#ff7aa8" fuerza={0.9} />
      {piezas}
    </>
  );
};

// ---------- micro 3: una hilera de cerca, con decenas de boquillas ----------
const geoCupula = () => (geoC.cupula ??= new THREE.SphereGeometry(1.6, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2));
export const BOQUILLAS = (() => {
  const out: { n: THREE.Vector3; r: number; hilo: boolean }[] = [];
  const N = 80;
  for (let i = 0; i < N; i++) {
    // espiral de Fibonacci sobre la cúpula
    const y = 1 - (i / (N - 1)) * 0.85;
    const rad = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    out.push({ n: v(Math.cos(a) * rad, y, Math.sin(a) * rad), r: i < 2 ? 0.15 : 0.06 + azar(i * 3.3) * 0.03, hilo: i < 2 || azar(i * 5.5) < 0.3 });
  }
  return out;
})();
export const Hilera: React.FC<{ f: number; hilos: number }> = ({ f, hilos }) => (
  <group>
    <mesh position={[0, -1.5, 0]} scale={[1.6, 3, 1.6]} geometry={CILINDRO}>
      <meshPhysicalMaterial color="#5a3a22" roughness={0.6} bumpMap={pelo()} bumpScale={0.6} sheen={1} sheenColor="#d9b98a" />
    </mesh>
    <mesh geometry={geoCupula()}>
      <meshPhysicalMaterial color="#6b4a2b" roughness={0.6} bumpMap={pelo()} bumpScale={0.5} sheen={1} sheenColor="#d9b98a" />
    </mesh>
    {BOQUILLAS.map((b, i) => {
      const base = b.n.clone().multiplyScalar(1.58);
      const tip = b.n.clone().multiplyScalar(1.58 + (i < 2 ? 0.7 : 0.42));
      const fin = b.n.clone().multiplyScalar(1.58 + 14).add(v(0, 3, 0));
      const k = c01(hilos * 1.6 - azar(i * 2.2) * 0.6);
      const hasta = tip.clone().lerp(fin, k * (0.55 + 0.45 * Math.sin(f / 40 + i) ** 2));
      return (
        <group key={i}>
          <Segmento a={[base.x, base.y, base.z]} b={[tip.x, tip.y, tip.z]} r={b.r * 0.8} conico="fino">
            <meshPhysicalMaterial color="#d9b27a" roughness={0.35} clearcoat={0.5} emissive="#ffb300" emissiveIntensity={b.hilo ? 0.3 * hilos : 0} />
          </Segmento>
          {b.hilo && k > 0.01 && <Hilo a={[tip.x, tip.y, tip.z]} b={[hasta.x, hasta.y, hasta.z]} r={i < 2 ? 0.045 : 0.022} liquido={0.25} />}
        </group>
      );
    })}
    {/* pelos (setas) alrededor */}
    {Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      const a0: V3 = [Math.cos(a) * 1.6, -0.6, Math.sin(a) * 1.6];
      const a1: V3 = [Math.cos(a) * 2.6, 1.6 + azar(i) * 0.8, Math.sin(a) * 2.6];
      return (
        <Segmento key={"s" + i} a={a0} b={a1} r={0.035} conico>
          <meshStandardMaterial color="#2c1b0e" roughness={0.6} />
        </Segmento>
      );
    })}
  </group>
);

// ---------- micro 4: un pelo humano junto al hilo de seda ----------
const geoPelo = () => (geoC.pelo ??= new THREE.CylinderGeometry(1, 1, 40, 64, 1, true));
export const PeloHumano: React.FC<{ o: number }> = ({ o }) => {
  const tex = escamas();
  tex.repeat.set(3, 12);
  return (
    <mesh rotation={[0, 0, Math.PI / 2]} geometry={geoPelo()}>
      <meshPhysicalMaterial color="#5a3a24" roughness={0.45} clearcoat={0.4} bumpMap={tex} bumpScale={2} transparent opacity={o} depthWrite={o > 0.98} />
    </mesh>
  );
};
