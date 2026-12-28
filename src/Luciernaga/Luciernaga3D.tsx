// La luciérnaga por dentro, en 3D (estilo animación médica): escarabajo con pronoto naranja, élitros negros que se
// abren para volar, alas que baten y la linterna (órgano de luz) en la punta del abdomen. Con rayos X se ven las
// tráqueas (tubos de aire) que llevan oxígeno a la linterna, las células de luz y la capa de cristales (espejo).
// Mundos microscópicos: dentro de la linterna (rosetas de células alrededor de una tráquea), la reacción química
// (luciferina + luciferasa + oxígeno → luz) y un corte de la linterna con el espejo.
// Todo se anima con el frame `f` (render determinista). Eje x = hacia la cabeza, y = arriba. Sin mapas de relieve
// (en piezas finas daban NaN y fotogramas negros con el bloom).
import React from "react";
import * as THREE from "three";
import { azar, lerp, V3 } from "../comun/Mundo3D";
import { Rayos } from "../Vibora/Vibora3D";
import { Gota, Segmento } from "../Arana/Arana3D";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const c01 = (x: number) => Math.min(1, Math.max(0, x));
export const AMARILLO_LUZ = "#d8ff4a";

const ESFERA = new THREE.SphereGeometry(1, 32, 20);
const ESFERA_B = new THREE.SphereGeometry(1, 12, 8);
const CUBO = new THREE.BoxGeometry(1, 1, 1);
const geoC: Record<string, THREE.BufferGeometry> = {};

// elipsoide con colores por vértice (función del punto unitario)
const elipsoide = (key: string, c: V3, r: V3, color: (n: THREE.Vector3, out: THREE.Color) => void, seg: [number, number] = [64, 40]) => {
  if (geoC[key]) return geoC[key];
  const g = new THREE.SphereGeometry(1, seg[0], seg[1]);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col: number[] = [];
  const k = new THREE.Color();
  const n = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    n.set(p.getX(i), p.getY(i), p.getZ(i));
    color(n, k);
    col.push(k.r, k.g, k.b);
    p.setXYZ(i, c[0] + n.x * r[0], c[1] + n.y * r[1], c[2] + n.z * r[2]);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return (geoC[key] = g);
};

// ---------- piezas del cuerpo ----------
export const PRONOTO: V3 = [0.95, 0.17, 0];
export const CABEZA: V3 = [1.32, -0.02, 0];
export const LINTERNA: V3 = [-2.0, -0.16, 0];
const SEGMENTOS = Array.from({ length: 7 }, (_, i) => ({ x: 0.3 - i * 0.36, ry: 0.3 - i * 0.012, rz: 0.46 - i * 0.03 }));

const geoPronoto = () =>
  elipsoide("pronoto", PRONOTO, [0.56, 0.13, 0.52], (n, c) => {
    // naranja con borde rosado y una mancha negra en el centro
    c.set("#e8833a");
    if (Math.hypot(n.x * 1.3, n.z) > 0.82) c.set("#f2a07a");
    if (n.y > 0.4 && Math.abs(n.z) < 0.18 && n.x > -0.5 && n.x < 0.55) c.set("#141210");
    if (n.y < -0.2) c.set("#3a2a1e");
  });
const geoElitro = (s: 1 | -1) =>
  elipsoide("elitro" + s, [0, 0, 0], [1.5, 0.12, 0.29], (n, c) => {
    c.set("#1c1a16").offsetHSL(0, 0, azar(Math.round((n.x + n.z) * 400)) * 0.03);
    // borde amarillo (por fuera y por delante), como en muchas luciérnagas
    if (n.z * s > 0.72 || n.x > 0.9) c.set("#e8c84a");
  });
const geoSegmento = (i: number) =>
  elipsoide("seg" + i, [SEGMENTOS[i].x, -0.03, 0], [0.24, SEGMENTOS[i].ry, SEGMENTOS[i].rz], (n, c) => {
    c.set("#3a3228");
    if (i >= 5 && n.y < 0.15) c.set("#eef2b0"); // los dos últimos segmentos: linterna (pálida)
    if (Math.abs(n.x) > 0.85) c.set("#221c15");
  }, [40, 24]);
const geoCuerpo = () => (geoC.cuerpo ??= new THREE.SphereGeometry(1, 48, 32).scale(1.7, 0.36, 0.5).translate(-0.6, -0.02, 0));

// ---------- tráqueas (tubos de aire) ----------
const TRONCO = (s: 1 | -1) =>
  new THREE.CatmullRomCurve3([v(0.75, 0.02, 0.34 * s), v(0.1, 0.03, 0.36 * s), v(-0.8, 0.0, 0.36 * s), v(-1.6, -0.02, 0.32 * s), v(-2.15, -0.08, 0.22 * s)]);
type Rama = { curva: THREE.CatmullRomCurve3; r: number };
export const RAMAS = (() => {
  const out: Rama[] = [];
  for (const s of [1, -1] as const) {
    const t = TRONCO(s);
    out.push({ curva: t, r: 0.035 });
    // ramas que bajan hacia la linterna y se dividen
    for (let k = 0; k < 7; k++) {
      const u = 0.6 + k * 0.055;
      const a = t.getPointAt(u);
      const b = v(a.x + (azar(k * 3 + s) - 0.5) * 0.15, -0.16, a.z * 0.55);
      out.push({ curva: new THREE.CatmullRomCurve3([a, a.clone().lerp(b, 0.5).add(v(0, 0.02, 0)), b]), r: 0.018 });
      for (let m = 0; m < 3; m++) {
        const c = v(b.x + (azar(k * 7 + m) - 0.5) * 0.22, -0.26 - azar(k + m * 5) * 0.06, b.z + (azar(k * 11 + m + s) - 0.5) * 0.3);
        out.push({ curva: new THREE.CatmullRomCurve3([b, b.clone().lerp(c, 0.5), c]), r: 0.008 });
      }
    }
    // ramas hacia delante (tórax y cabeza)
    for (let k = 0; k < 4; k++) {
      const a = t.getPointAt(0.05 + k * 0.12);
      const b = v(a.x + 0.2, a.y + 0.15 - k * 0.04, a.z * 0.4);
      out.push({ curva: new THREE.CatmullRomCurve3([a, b]), r: 0.012 });
    }
  }
  return out;
})();
const geoRama = (i: number) => (geoC["rama" + i] ??= new THREE.TubeGeometry(RAMAS[i].curva, 24, RAMAS[i].r, 8, false));
export const ESPIRACULOS: V3[] = SEGMENTOS.slice(0, 6).flatMap((sg) => ([1, -1] as const).map((s) => [sg.x, 0.02, s * (sg.rz - 0.02)] as V3));

// ---------- células de luz y cristales (dentro de la linterna) ----------
const FOTOCITOS = Array.from({ length: 70 }, (_, i) => {
  const x = lerp(-1.75, -2.3, azar(i * 1.7));
  const z = (azar(i * 2.3) - 0.5) * 0.62 * (1 - (x + 1.75) * -0.9);
  return [x, -0.24 + azar(i * 3.9) * 0.05, z] as V3;
});
const CRISTALES = Array.from({ length: 60 }, (_, i) => [lerp(-1.72, -2.28, azar(i * 4.1)), -0.12 + azar(i * 2.1) * 0.04, (azar(i * 5.3) - 0.5) * 0.6] as V3);

export type EstadoLuciernaga = {
  piel?: number; // 1 opaca, 0 rayos X
  luz?: number; // brillo de la linterna (0..1)
  vuelo?: number; // élitros abiertos y alas batiendo (0..1)
  traqueas?: number; // resaltar tráqueas
  oxigeno?: number; // partículas de oxígeno por las tráqueas
  cristales?: number; // resaltar la capa de cristales
  celulas?: number; // resaltar las células de luz
  organos?: number;
  colorLuz?: string;
};

export const Luciernaga: React.FC<{ f: number; pos?: V3; giro?: number; cabeceo?: number; escala?: number; estado: EstadoLuciernaga }> = ({ f, pos = [0, 0, 0], giro = 0, cabeceo = 0, escala = 1, estado }) => {
  const { piel = 1, luz = 0, vuelo = 0, traqueas = 0, oxigeno = 0, cristales = 0, celulas = 0, organos = 0.5, colorLuz = AMARILLO_LUZ } = estado;
  const rayos = 1 - piel;
  const dentro = c01(rayos * 1.4);
  const op = (o: number) => ({ transparent: piel < 1, opacity: lerp(o, 1, piel), depthWrite: piel > 0.98 });
  const aleteo = Math.sin(f * 0.85) * 0.45 * vuelo;
  const piezas: React.ReactNode[] = [];
  if (dentro > 0.01) {
    RAMAS.forEach((_, i) =>
      piezas.push(
        <mesh key={"r" + i} geometry={geoRama(i)} renderOrder={8}>
          <meshStandardMaterial color="#dfe8f0" emissive="#9fe7ff" emissiveIntensity={0.25 + traqueas * 1.5} roughness={0.3} transparent opacity={dentro * (0.5 + traqueas * 0.5)} depthWrite={false} toneMapped={traqueas < 0.3} />
        </mesh>,
      ),
    );
    // oxígeno que viaja por las tráqueas
    if (oxigeno > 0.01)
      RAMAS.forEach((r, i) => {
        const n = r.r > 0.03 ? 12 : r.r > 0.015 ? 3 : 1;
        for (let k = 0; k < n; k++) {
          const t = (f * (r.r > 0.03 ? 0.012 : 0.03) + k / n + azar(i * 3.3)) % 1;
          piezas.push(<Gota key={`o${i}-${k}`} pos={r.curva.getPointAt(t)} r={r.r > 0.03 ? 0.028 : 0.016} color="#9fe7ff" brillo={2} o={oxigeno * dentro} />);
        }
      });
    FOTOCITOS.forEach((p, i) =>
      piezas.push(
        <mesh key={"f" + i} position={p} scale={[0.05, 0.035, 0.05]} geometry={ESFERA_B} renderOrder={9}>
          <meshStandardMaterial color={colorLuz} emissive={colorLuz} emissiveIntensity={0.3 + luz * 2.5 + celulas} transparent opacity={dentro * (0.6 + celulas * 0.4)} depthWrite={false} toneMapped={false} />
        </mesh>,
      ),
    );
    CRISTALES.forEach((p, i) =>
      piezas.push(
        <mesh key={"c" + i} position={p} rotation={[azar(i) * 3, azar(i * 2) * 3, azar(i * 3) * 3]} scale={0.035} geometry={CUBO} renderOrder={9}>
          <meshStandardMaterial color="#ffffff" emissive="#e6f2ff" emissiveIntensity={0.3 + cristales * 1.6} roughness={0.2} transparent opacity={dentro * (0.45 + cristales * 0.55)} depthWrite={false} toneMapped={cristales < 0.3} />
        </mesh>,
      ),
    );
    if (organos > 0.01)
      piezas.push(
        <mesh key="cerebro" position={[1.32, 0.03, 0]} scale={[0.13, 0.1, 0.15]} geometry={ESFERA} renderOrder={7}>
          <meshStandardMaterial color="#ff9ecb" emissive="#ff6aa8" emissiveIntensity={0.5} transparent opacity={dentro * organos} depthWrite={false} />
        </mesh>,
        <mesh key="intestino" position={[-0.55, 0.02, 0]} scale={[1.2, 0.11, 0.11]} geometry={ESFERA} renderOrder={7}>
          <meshStandardMaterial color="#c08040" emissive="#6a3a10" emissiveIntensity={0.4} transparent opacity={dentro * organos * 0.6} depthWrite={false} />
        </mesh>,
        <mesh key="corazon" position={[-0.6, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.035, 2.4, 0.035]} geometry={new THREE.CylinderGeometry(1, 1, 1, 8)} renderOrder={7}>
          <meshStandardMaterial color="#ff4d6d" emissive="#ff2a4a" emissiveIntensity={0.8} transparent opacity={dentro * organos} depthWrite={false} />
        </mesh>,
      );
    ESPIRACULOS.forEach((p, i) =>
      piezas.push(
        <mesh key={"e" + i} position={p} scale={0.035} geometry={ESFERA_B} renderOrder={9}>
          <meshStandardMaterial color="#9fe7ff" emissive="#9fe7ff" emissiveIntensity={traqueas * 2} transparent opacity={dentro * traqueas} depthWrite={false} toneMapped={false} />
        </mesh>,
      ),
    );
  }
  const mlinterna = (
    <meshStandardMaterial color={new THREE.Color("#eef2b0").lerp(new THREE.Color(colorLuz), luz)} emissive={colorLuz} emissiveIntensity={luz * 3.2} roughness={0.4} transparent opacity={lerp(0.25, 1, piel) * (0.4 + 0.6 * Math.max(luz, piel))} depthWrite={false} toneMapped={luz < 0.1} />
  );
  return (
    <group position={pos} rotation={[0, giro, 0]} scale={escala}>
      <group rotation={[0, 0, cabeceo]}>
        {/* cuerpo */}
        {SEGMENTOS.map((_, i) => (
          <mesh key={"s" + i} geometry={geoSegmento(i)} renderOrder={piel < 1 ? 15 : 0}>
            <meshStandardMaterial vertexColors roughness={0.55} {...op(0.15)} />
          </mesh>
        ))}
        <Rayos geo={geoCuerpo()} color="#5fd4ff" fuerza={rayos} />
        <mesh geometry={geoPronoto()} renderOrder={piel < 1 ? 16 : 0}>
          <meshPhysicalMaterial vertexColors roughness={0.35} clearcoat={0.6} {...op(0.12)} />
        </mesh>
        <Rayos geo={geoPronoto()} color="#5fd4ff" fuerza={rayos * 0.8} />
        {/* cabeza, ojos y antenas */}
        <mesh position={CABEZA} scale={[0.24, 0.19, 0.21]} geometry={ESFERA}>
          <meshStandardMaterial color="#17130f" roughness={0.5} {...op(0.2)} />
        </mesh>
        {([1, -1] as const).map((s) => (
          <group key={s}>
            <mesh position={[1.4, 0.0, 0.19 * s]} scale={[0.12, 0.13, 0.08]} geometry={ESFERA}>
              <meshPhysicalMaterial color="#0a0a0a" roughness={0.1} clearcoat={1} emissive="#5fd4ff" emissiveIntensity={rayos * 0.4} />
            </mesh>
            <Segmento a={[1.52, 0.06, 0.08 * s]} b={[2.15, 0.32, 0.3 * s]} r={0.028}>
              <meshStandardMaterial color="#1a1510" {...op(0.25)} />
            </Segmento>
            <Segmento a={[2.15, 0.32, 0.3 * s]} b={[2.75, 0.3, 0.55 * s]} r={0.022} conico>
              <meshStandardMaterial color="#1a1510" {...op(0.25)} />
            </Segmento>
          </group>
        ))}
        {/* patas: 3 por lado */}
        {[0.95, 0.62, 0.3].flatMap((x, i) =>
          ([1, -1] as const).map((s) => {
            const paso = Math.sin(f * 0.3 + i * 2 + (s > 0 ? 0 : 1)) * 0.04 * (1 - vuelo);
            const recoge = vuelo * 0.35;
            const B: V3 = [x, -0.18, 0.2 * s];
            const K: V3 = [x + 0.08 * (1 - i), lerp(-0.06, -0.2, recoge), (0.62 - recoge * 0.3) * s];
            const T: V3 = [x + (0.35 - i * 0.35) + paso, lerp(-0.62, -0.32, recoge), (0.9 - recoge * 0.5) * s];
            return (
              <group key={`p${i}${s}`}>
                <Segmento a={B} b={K} r={0.04}>
                  <meshStandardMaterial color="#2a2219" {...op(0.25)} />
                </Segmento>
                <Segmento a={K} b={T} r={0.03} conico>
                  <meshStandardMaterial color="#2a2219" {...op(0.25)} />
                </Segmento>
              </group>
            );
          }),
        )}
        {/* élitros (se abren para volar) y alas */}
        {([1, -1] as const).map((s) => (
          <group key={"el" + s} position={[0.55, 0.22, 0.06 * s]} rotation={[s * vuelo * 0.9, s * vuelo * 0.35, vuelo * 0.25]}>
            <mesh geometry={geoElitro(s)} position={[-1.3, 0, 0.22 * s]} renderOrder={piel < 1 ? 17 : 0}>
              <meshPhysicalMaterial vertexColors roughness={0.4} clearcoat={0.5} {...op(0.1)} />
            </mesh>
          </group>
        ))}
        {vuelo > 0.05 &&
          ([1, -1] as const).map((s) => (
            <group key={"ala" + s} position={[0.45, 0.25, 0.1 * s]} rotation={[s * (0.25 + aleteo), s * 0.1, 0.12]}>
              <mesh position={[-0.9, 0, 0.8 * s]} scale={[1.0, 0.01, 0.75]} geometry={ESFERA}>
                <meshPhysicalMaterial color="#d8e8ff" roughness={0.1} transmission={0.6} transparent opacity={0.28 * vuelo} side={THREE.DoubleSide} depthWrite={false} iridescence={1} />
              </mesh>
            </group>
          ))}
        {/* linterna (órgano de luz) */}
        <mesh position={LINTERNA} scale={[0.42, 0.13, 0.36]} geometry={ESFERA} renderOrder={18}>
          {mlinterna}
        </mesh>
        {luz > 0.02 && <pointLight position={[LINTERNA[0], LINTERNA[1] - 0.4, 0]} intensity={luz * 6} distance={4} color={colorLuz} />}
        {piezas}
      </group>
    </group>
  );
};

// ---------- micro 1: dentro de la linterna (rosetas de células de luz alrededor de una tráquea) ----------
export const DentroLinterna: React.FC<{ f: number; luz: number; granulos: number }> = ({ f, luz, granulos }) => {
  const piezas: React.ReactNode[] = [];
  let k = 0;
  for (let gx = -2; gx <= 2; gx++)
    for (let gz = 0; gz < 7; gz++) {
      const cx = gx * 3.6;
      const cz = 2 - gz * 3.6;
      const id = k++;
      // tráquea vertical (plateada) en el centro
      piezas.push(
        <mesh key={"t" + id} position={[cx, 0, cz]} scale={[0.16, 14, 0.16]} geometry={CIL}>
          <meshStandardMaterial color="#dfe8f0" roughness={0.25} metalness={0.3} emissive="#9fe7ff" emissiveIntensity={0.25} />
        </mesh>,
      );
      // células alrededor
      for (let m = 0; m < 7; m++) {
        const a = (m / 7) * Math.PI * 2 + id;
        for (let h = -2; h <= 2; h++) {
          const p: V3 = [cx + Math.cos(a) * 0.68, h * 1.05 + (m % 2) * 0.5, cz + Math.sin(a) * 0.68];
          const pulso = 0.6 + 0.4 * Math.sin(f / 7 + id + m);
          piezas.push(
            <mesh key={`c${id}${m}${h}`} position={p} rotation={[0, -a, 0]} scale={[0.5, 0.48, 0.3]} geometry={ESFERA}>
              <meshPhysicalMaterial color="#cfe08a" roughness={0.35} transparent opacity={0.72} emissive={AMARILLO_LUZ} emissiveIntensity={0.06 + luz * pulso * 0.55} clearcoat={0.3} />
            </mesh>,
          );
          if (granulos > 0.01 && (id + m + h) % 2 === 0)
            for (let g = 0; g < 4; g++)
              piezas.push(
                <Gota key={`g${id}${m}${h}${g}`} pos={[p[0] + (azar(id * 31 + m * 7 + g) - 0.5) * 0.4, p[1] + (azar(id + m * 13 + g * 3 + h) - 0.5) * 0.4, p[2] + (azar(id * 5 + g + m) - 0.5) * 0.25]} r={0.05} color="#ffe14a" brillo={1.0 + luz * 1.2} o={granulos} />,
              );
        }
      }
    }
  return (
    <>
      <fog attach="fog" args={["#050c03", 2, 16]} />
      <pointLight position={[1.8, 2, 3]} intensity={14} distance={16} color="#e6ffb0" />
      {piezas}
    </>
  );
};
const CIL = new THREE.CylinderGeometry(1, 1, 1, 16, 1);

// ---------- micro 2: la reacción (luciferina + luciferasa + oxígeno → luz) ----------
const ENZIMA = Array.from({ length: 46 }, (_, i) => {
  const a = azar(i * 1.3) * Math.PI * 2;
  const b = Math.acos(2 * azar(i * 2.7) - 1);
  const r = 1.25 + azar(i * 3.1) * 0.35;
  const p = v(Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r);
  // un hueco (bolsillo) mirando a +x, donde entra la luciferina
  if (p.x > 0.7 && Math.abs(p.y) < 0.75 && Math.abs(p.z) < 0.75) p.x -= 0.9;
  return { p: [p.x, p.y, p.z] as V3, r: 0.45 + azar(i * 4.4) * 0.25 };
});
const ANILLO = (n: number, r: number, c: V3): V3[] => Array.from({ length: n }, (_, i) => [c[0] + Math.cos((i / n) * Math.PI * 2) * r, c[1] + Math.sin((i / n) * Math.PI * 2) * r, c[2]]);
const LUCIFERINA: V3[] = [...ANILLO(6, 0.22, [-0.3, 0, 0]), ...ANILLO(5, 0.2, [0.15, 0, 0]), ...ANILLO(5, 0.2, [0.55, 0, 0])];
export const Reaccion: React.FC<{ f: number; union: number; oxigeno: number; brillo: number }> = ({ f, union, oxigeno, brillo }) => {
  const lp: V3 = [lerp(4.2, 1.0, union), lerp(1.6, 0, union), 0];
  const giro = f * 0.01;
  const piezas: React.ReactNode[] = [];
  ENZIMA.forEach((e, i) =>
    piezas.push(
      <mesh key={"e" + i} position={e.p} scale={e.r} geometry={ESFERA}>
        <meshPhysicalMaterial color="#8b6cff" roughness={0.35} clearcoat={0.5} emissive="#4a2aa8" emissiveIntensity={0.35 + brillo * 0.8} />
      </mesh>,
    ),
  );
  LUCIFERINA.forEach((p, i) =>
    piezas.push(
      <mesh key={"l" + i} position={[lp[0] + p[0] * 1.1, lp[1] + p[1] * 1.1, lp[2] + Math.sin(f / 9 + i) * 0.02]} scale={0.1} geometry={ESFERA_B}>
        <meshStandardMaterial color="#ffe14a" emissive="#ffc400" emissiveIntensity={1 + brillo * 3} toneMapped={false} />
      </mesh>,
    ),
  );
  // moléculas de oxígeno (dos esferas rojas)
  for (let i = 0; i < 4; i++) {
    const t = c01(oxigeno * 1.3 - i * 0.12);
    const desde: V3 = [3 + i * 0.6, -2.5 - i * 0.4, 1.5 - i];
    const hasta: V3 = [1.3 + i * 0.12, -0.35 + i * 0.12, 0.4 - i * 0.25];
    const c: V3 = [lerp(desde[0], hasta[0], t), lerp(desde[1], hasta[1], t), lerp(desde[2], hasta[2], t)];
    if (oxigeno < 0.01) continue;
    piezas.push(
      <group key={"o" + i} position={c} rotation={[0, 0, i + f * 0.03]}>
        {[-0.13, 0.13].map((d) => (
          <mesh key={d} position={[d, 0, 0]} scale={0.16} geometry={ESFERA_B}>
            <meshStandardMaterial color="#ff4d4d" emissive="#a01010" emissiveIntensity={0.6} roughness={0.3} />
          </mesh>
        ))}
      </group>,
    );
  }
  // destello y ondas de luz
  if (brillo > 0.01) {
    piezas.push(<Gota key="flash" pos={[1.0, 0, 0]} r={0.6 + brillo * 0.9} color={AMARILLO_LUZ} brillo={3 * brillo} o={0.55 * brillo} />);
    for (let k = 0; k < 4; k++) {
      const t = ((f * 0.025 + k / 4) % 1) * brillo;
      piezas.push(
        <mesh key={"onda" + k} position={[1.0, 0, 0]} scale={0.8 + t * 6} geometry={ESFERA}>
          <meshBasicMaterial color={AMARILLO_LUZ} transparent opacity={(1 - t) * 0.18 * brillo} depthWrite={false} side={THREE.BackSide} toneMapped={false} />
        </mesh>,
      );
    }
  }
  return (
    <>
      <pointLight position={[3, 3, 5]} intensity={40} distance={20} color="#ffffff" />
      {brillo > 0.01 && <pointLight position={[1, 0, 1]} intensity={brillo * 40} distance={10} color={AMARILLO_LUZ} />}
      <group rotation={[0, -0.5 + giro, 0]}>{piezas}</group>
    </>
  );
};

// ---------- micro 3: corte de la linterna: células de luz abajo, cristales (espejo) arriba, rayos de luz ----------
export const CorteLinterna: React.FC<{ f: number; luz: number; espejo: number }> = ({ f, luz, espejo }) => {
  const piezas: React.ReactNode[] = [];
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 3; j++)
      piezas.push(
        <mesh key={`c${i}${j}`} position={[-5 + i * 0.9, -1.1 - j * 0.02, (j - 1) * 0.9]} scale={[0.42, 0.38, 0.42]} geometry={ESFERA}>
          <meshPhysicalMaterial color="#cfe08a" roughness={0.35} emissive={AMARILLO_LUZ} emissiveIntensity={0.2 + luz * 1.6} transparent opacity={0.85} />
        </mesh>,
      );
  for (let i = 0; i < 90; i++)
    piezas.push(
      <mesh key={"k" + i} position={[-5.3 + azar(i * 1.9) * 10.6, 0.05 + azar(i * 2.7) * 0.55, (azar(i * 3.3) - 0.5) * 2.4]} rotation={[azar(i) * 3, azar(i * 2) * 3, azar(i * 4) * 3]} scale={0.22 + azar(i * 5) * 0.12} geometry={CUBO}>
        <meshPhysicalMaterial color="#ffffff" roughness={0.1} metalness={0.1} clearcoat={1} emissive="#e6f2ff" emissiveIntensity={0.15 + espejo * 0.9} />
      </mesh>,
    );
  // capa de piel transparente abajo (cutícula)
  piezas.push(
    <mesh key="cuti" position={[0, -1.9, 0]} scale={[11.5, 0.18, 2.8]} geometry={CUBO}>
      <meshPhysicalMaterial color="#eef2b0" roughness={0.2} transparent opacity={0.3} depthWrite={false} />
    </mesh>,
  );
  // rayos: suben, rebotan en el espejo y salen hacia abajo
  if (luz > 0.01)
    for (let i = 0; i < 8; i++) {
      const x0 = -4.2 + i * 1.2;
      const t = (f * 0.03 + i * 0.37) % 1;
      const sube = t < 0.4;
      const k = sube ? t / 0.4 : (t - 0.4) / 0.6;
      const a: V3 = [x0, -1.0, 0.6];
      const b: V3 = [x0 + 0.4, -0.05, 0.6];
      const c: V3 = [x0 + 1.2, -3.6, 0.6];
      const desde = sube ? a : b;
      const hasta = sube ? b : c;
      const fin: V3 = [lerp(desde[0], hasta[0], k), lerp(desde[1], hasta[1], k), 0.6];
      const ini: V3 = [lerp(desde[0], hasta[0], Math.max(0, k - 0.35)), lerp(desde[1], hasta[1], Math.max(0, k - 0.35)), 0.6];
      if (!sube && espejo < 0.05) continue;
      piezas.push(
        <Segmento key={"rayo" + i} a={ini} b={fin} r={0.05} orden={20}>
          <meshBasicMaterial color={AMARILLO_LUZ} transparent opacity={0.9 * luz} toneMapped={false} />
        </Segmento>,
      );
    }
  return (
    <>
      <pointLight position={[0, 3, 5]} intensity={35} distance={20} color="#ffffff" />
      <pointLight position={[0, -2.5, 2]} intensity={luz * 30} distance={10} color={AMARILLO_LUZ} />
      {piezas}
    </>
  );
};

// luciérnagas lejanas (puntos que parpadean con un código)
export const codigoEncendido = (f: number, patron: number[], periodo: number, desfase = 0) => {
  const t = (f + desfase) % periodo;
  return patron.some((p) => t >= p && t < p + 6) ? 1 : 0;
};
