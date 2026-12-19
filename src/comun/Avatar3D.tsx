// Avatar 3D del usuario (maniquí sin cara con traje marrón de raya diplomática) que se mueve por el Mundo 3D.
// Cuerpo y animaciones de captura de movimiento: Xbot de Mixamo (ejemplos de three.js), en public/modelos3d/avatar-xbot.glb.
// - Anda de un punto a otro siguiendo `camino` (los pies avanzan con la distancia recorrida, sin patinar).
// - Encima del movimiento base (reposo/andar) se calculan gestos que interactúan con la escena:
//   senalar (apunta con el brazo a un punto 3D), saludar, explicar, hablar, pensar, celebrar, alarma, asentir, negar, triste.
// - La cabeza mira a `mira` (normalmente la cámara) o a lo que señala.
// Uso:
//   <Avatar3D f={f} camino={[[0, [-3, 2]], [40, [0, 0]]]} mira={camara}
//             gestos={[[50, "senalar", [0, 10, -20]], [90, "explicar"], [140, "saludar"]]} />
import React, { useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as clonarEsqueleto } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { V3 } from "./Mundo3D";

export type GestoAvatar =
  | "reposo"
  | "senalar"
  | "saludar"
  | "explicar"
  | "hablar"
  | "pensar"
  | "celebrar"
  | "alarma"
  | "asentir"
  | "negar"
  | "triste";

// [fotograma de llegada, [x, z]]: entre dos puntos seguidos anda; si dos puntos tienen la misma posición, se queda quieto
export type PasoAvatar = [number, [number, number]];
export type EntradaGesto = [number, GestoAvatar, V3?];

const FPS = 30;
const RAMPA = 9; // fotogramas para entrar/salir de un gesto
const CICLO = 1.55; // metros por ciclo de andar (dos pasos) para una persona de 1,8 m

const suave = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const angLerp = (a: number, b: number, t: number) => {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
};

// ---------- recorrido: posición, rumbo y distancia andada en el fotograma f ----------
const recorrido = (f: number, camino: PasoAvatar[], miraYaw: number) => {
  const pts = camino.length ? camino : [[0, [0, 0]] as PasoAvatar];
  let dist = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [f0, p0] = pts[i];
    const [f1, p1] = pts[i + 1];
    const dx = p1[0] - p0[0];
    const dz = p1[1] - p0[1];
    const largo = Math.hypot(dx, dz);
    if (f < f0) break;
    if (f <= f1 && largo > 0.01) {
      // andando: arranque y frenada suaves
      const t = (f - f0) / Math.max(1, f1 - f0);
      const e = t < 0.15 ? (t * t) / 0.3 : t > 0.85 ? 1 - ((1 - t) * (1 - t)) / 0.3 : (t - 0.075) / 0.85;
      const k = Math.min(1, Math.max(0, e));
      const rumbo = Math.atan2(dx, dz);
      const velocidad = Math.min(1, Math.min(t, 1 - t) / 0.12);
      // gira hacia el rumbo al arrancar
      const giroIn = suave((f - f0) / 8);
      const previo = i > 0 ? miraYaw : miraYaw;
      return { x: p0[0] + dx * k, z: p0[1] + dz * k, yaw: angLerp(previo, rumbo, giroIn), andar: velocidad, dist: dist + largo * k, rumboAnterior: rumbo, llegada: f1 };
    }
    dist += largo;
  }
  // quieto: en el último punto alcanzado
  let ult = pts[0];
  let rumboUlt: number | null = null;
  let llegada = -999;
  for (let i = 0; i < pts.length; i++) {
    if (pts[i][0] <= f) {
      if (i > 0) {
        const dx = pts[i][1][0] - pts[i - 1][1][0];
        const dz = pts[i][1][1] - pts[i - 1][1][1];
        if (Math.hypot(dx, dz) > 0.01) {
          rumboUlt = Math.atan2(dx, dz);
          llegada = pts[i][0];
        }
      }
      ult = pts[i];
    }
  }
  const yaw = rumboUlt === null ? miraYaw : angLerp(rumboUlt, miraYaw, suave((f - llegada) / 12));
  return { x: ult[1][0], z: ult[1][1], yaw, andar: 0, dist, rumboAnterior: rumboUlt ?? miraYaw, llegada };
};

// ---------- utilidades de huesos ----------
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _wq = new THREE.Quaternion();
const _pq = new THREE.Quaternion();

// gira `hueso` para que el segmento hueso→hijo apunte en `dir` (mundo), con peso w
const apuntar = (hueso: THREE.Object3D | undefined, hijo: THREE.Object3D | undefined, dir: THREE.Vector3, w: number) => {
  if (!hueso || !hijo || w <= 0.001 || !hueso.parent) return;
  hueso.getWorldPosition(_a);
  hijo.getWorldPosition(_b);
  const actual = _b.sub(_a).normalize();
  _q.setFromUnitVectors(actual, dir.clone().normalize());
  hueso.getWorldQuaternion(_wq);
  const nuevo = _q.clone().multiply(_wq);
  hueso.parent.getWorldQuaternion(_pq);
  const local = _pq.invert().multiply(nuevo);
  hueso.quaternion.slerp(local, Math.min(1, w));
  hueso.updateMatrixWorld(true);
};

// gira la cabeza para mirar a un punto (limitado a ±70°)
const mirarA = (cabeza: THREE.Object3D | undefined, cuello: THREE.Object3D | undefined, punto: THREE.Vector3, w: number) => {
  if (!cabeza || !cuello || w <= 0.001) return;
  for (const [hueso, peso] of [[cuello, 0.4], [cabeza, 0.7]] as [THREE.Object3D, number][]) {
    hueso.getWorldPosition(_a);
    hueso.getWorldQuaternion(_wq);
    const frente = new THREE.Vector3(0, 0, 1).applyQuaternion(_wq).normalize();
    const deseo = punto.clone().sub(_a).normalize();
    const ang = frente.angleTo(deseo);
    const lim = Math.min(1, (70 * Math.PI) / 180 / Math.max(ang, 1e-4));
    const q = new THREE.Quaternion().setFromUnitVectors(frente, deseo);
    q.slerp(new THREE.Quaternion(), 1 - lim);
    const nuevo = q.multiply(_wq);
    hueso.parent!.getWorldQuaternion(_pq);
    const local = _pq.invert().multiply(nuevo);
    hueso.quaternion.slerp(local, w * peso);
    hueso.updateMatrixWorld(true);
  }
};

// ---------- material: traje marrón de raya diplomática, cabeza y manos negras ----------
const crearMaterial = (yMin: number, yMax: number, chaqueta: number, normal: THREE.Texture | null) => {
  const m = new THREE.MeshStandardMaterial({ color: chaqueta ? "#5a3320" : "#4e2c1a", roughness: 0.68, metalness: 0.04, normalMap: normal ?? undefined });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uMin = { value: yMin };
    sh.uniforms.uMax = { value: yMax };
    sh.uniforms.uChaqueta = { value: chaqueta };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBind;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvBind = position;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBind;\nuniform float uMin; uniform float uMax; uniform float uChaqueta;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        // raya diplomática fina (unos 2 cm entre rayas)
        float raya = smoothstep(0.455, 0.49, abs(fract(vBind.x * 45.0) - 0.5));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.62, 0.40), raya * 0.45);
        if (uChaqueta > 0.5) {
          // V del cuello: camisa negra y corbata, con ribete dorado en la solapa
          float bajada = uMax - vBind.y;
          float delante = step(0.0, vBind.z);
          float v = abs(vBind.x) - (0.085 - bajada * 0.30);
          float cuello = delante * step(bajada, 0.30) * step(v, 0.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.035, 0.03, 0.03), cuello);
          float ribete = delante * step(bajada, 0.30) * (1.0 - smoothstep(0.004, 0.010, abs(v)));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.66, 0.38), ribete);
        }`,
      );
  };
  return m;
};


type Huesos = Record<string, THREE.Bone | undefined>;

export const Avatar3D: React.FC<{
  f: number;
  camino?: PasoAvatar[];
  gestos?: EntradaGesto[];
  mira?: V3; // a dónde mira cuando está quieto (p. ej. la cámara)
  alto?: number;
  hablando?: [number, number][]; // tramos [desde, hasta] en los que mueve la cabeza y las manos al hablar
}> = ({ f, camino = [[0, [0, 0]]], gestos = [], mira = [0, 1.6, 10], alto = 1.8, hablando = [] }) => {
  const anim = useLoader(GLTFLoader, staticFile("modelos3d/avatar-xbot.glb")); // solo sus animaciones
  const gltf = useLoader(GLTFLoader, staticFile("modelos3d/avatar-cuerpo.glb")); // cuerpo con ropa

  const kit = useMemo(() => {
    const raiz = clonarEsqueleto(gltf.scene) as THREE.Object3D;
    raiz.updateMatrixWorld(true);
    const huesos: Huesos = {};
    raiz.traverse((o) => {
      if ((o as THREE.Bone).isBone) huesos[o.name.replace("mixamorig", "")] = o as THREE.Bone;
    });
    // viste el cuerpo como el avatar: traje marrón de raya diplomática, camisa y corbata negras,
    // manos y cuello negros, zapatos negros y cabeza lisa negra sin cara
    const cajaTop = new THREE.Box3();
    raiz.traverse((o) => {
      const sm = o as THREE.SkinnedMesh;
      if (!sm.isSkinnedMesh) return;
      sm.castShadow = true;
      sm.receiveShadow = true;
      sm.frustumCulled = false;
      if (/Head|Teeth|Beard|Headwear|Eye/.test(sm.name)) {
        sm.visible = false;
        return;
      }
      sm.geometry.computeBoundingBox();
      const bb = sm.geometry.boundingBox!;
      const viejo = sm.material as THREE.MeshStandardMaterial;
      if (/Outfit_Top|Outfit_Bottom/.test(sm.name)) {
        if (sm.name.includes("Top")) cajaTop.copy(bb);
        sm.material = crearMaterial(bb.min.y, bb.max.y, sm.name.includes("Top") ? 1 : 0, viejo.normalMap);
      } else {
        sm.material = new THREE.MeshStandardMaterial({ color: "#0d0d0f", roughness: sm.name.includes("Footwear") ? 0.3 : 0.45, metalness: 0.1 });
      }
    });
    // cabeza: huevo negro liso (como el avatar), pegado al hueso de la cabeza
    const cab = huesos.Head!;
    const tope = huesos.HeadTop_End!;
    const L = tope.position.length();
    const huevo = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ color: "#0b0b0d", roughness: 0.32, metalness: 0.15 }));
    huevo.position.copy(tope.position.clone().multiplyScalar(0.4)).add(new THREE.Vector3(0, 0, L * 0.06));
    huevo.scale.set(L * 0.42, L * 0.56, L * 0.48);
    huevo.castShadow = true;
    cab.add(huevo);
    raiz.updateMatrixWorld(true);
    const caja = new THREE.Box3().setFromObject(raiz);
    const escala = alto / (caja.max.y - caja.min.y);
    void cajaTop;

    // esqueleto fuente (Xbot, pose en T) que reproduce las animaciones; no se dibuja
    const fuente = clonarEsqueleto(anim.scene) as THREE.Object3D;
    fuente.updateMatrixWorld(true);
    const fh: Huesos = {};
    fuente.traverse((o) => {
      if ((o as THREE.Bone).isBone) fh[o.name.replace("mixamorig", "")] = o as THREE.Bone;
    });
    const mixer = new THREE.AnimationMixer(fuente);
    const clip = (n: string) => anim.animations.find((a) => a.name === n)!.clone();
    // conversión T → A: por hueso, C = Qfuente0⁻¹ · Rfix · Qdestino0 (Rfix lleva la pose A del destino a la T de la fuente)
    const hijoDe = (n: string, hs: Huesos) =>
      n === "Hips" ? hs.Spine : n === "Spine2" ? hs.Neck : /Hand$/.test(n) ? hs[`${n}Middle1`] : (hs[n]?.children.find((c) => (c as THREE.Bone).isBone) as THREE.Bone | undefined);
    const orden: string[] = [];
    raiz.traverse((o) => {
      const n = o.name;
      if ((o as THREE.Bone).isBone && fh[n]) orden.push(n);
    });
    const corr: Record<string, THREE.Quaternion> = {};
    const pa = new THREE.Vector3();
    const pb = new THREE.Vector3();
    for (const n of orden) {
      const qs = fh[n]!.getWorldQuaternion(new THREE.Quaternion());
      const qt = huesos[n]!.getWorldQuaternion(new THREE.Quaternion());
      const rfix = new THREE.Quaternion();
      const cs = hijoDe(n, fh);
      const ct = hijoDe(n, huesos);
      if (cs && ct) {
        const ds = cs.getWorldPosition(pb).sub(fh[n]!.getWorldPosition(pa)).normalize().clone();
        const dt = ct.getWorldPosition(pb).sub(huesos[n]!.getWorldPosition(pa)).normalize().clone();
        rfix.setFromUnitVectors(dt, ds);
      }
      corr[n] = qs.clone().invert().multiply(rfix).multiply(qt);
    }
    const caderaFuente0 = fh.Hips!.getWorldPosition(new THREE.Vector3());
    const caderaDestino0 = huesos.Hips!.getWorldPosition(new THREE.Vector3());
    const altoFuente = fh.HeadTop_End!.getWorldPosition(new THREE.Vector3()).y - fh.LeftToe_End!.getWorldPosition(new THREE.Vector3()).y;
    const altoDestino = huesos.HeadTop_End!.getWorldPosition(new THREE.Vector3()).y - huesos.LeftToe_End!.getWorldPosition(new THREE.Vector3()).y;
    const kCadera = altoDestino / altoFuente;
    // andar sin desplazar la cadera (el avance lo pone el camino)
    const andarClip = clip("walk");
    andarClip.tracks.forEach((t) => {
      if (t.name.endsWith("Hips.position")) {
        const v = t.values;
        for (let i = 0; i < v.length; i += 3) {
          v[i] = v[0];
          v[i + 2] = v[2];
        }
      }
    });
    const accion = (c: THREE.AnimationClip, aditiva = false) => {
      if (aditiva) THREE.AnimationUtils.makeClipAdditive(c);
      const a = mixer.clipAction(c);
      a.blendMode = aditiva ? THREE.AdditiveAnimationBlendMode : THREE.NormalAnimationBlendMode;
      a.play();
      a.paused = true;
      a.setEffectiveWeight(0);
      return a;
    };
    const acciones = {
      reposo: accion(clip("idle")),
      andar: accion(andarClip),
      asentir: accion(clip("agree"), true),
      negar: accion(clip("headShake"), true),
      triste: accion(clip("sad_pose"), true),
    };
    const retarget = { fuente, fh, orden, corr, caderaFuente0, caderaDestino0, kCadera };
    const grupo = new THREE.Group();
    raiz.scale.multiplyScalar(escala);
    raiz.position.y = -caja.min.y * escala;
    grupo.add(raiz);
    return { grupo, huesos, mixer, acciones, retarget, raiz, escala };
  }, [gltf, anim, alto]);

  const { grupo, huesos: H, mixer, acciones, retarget: RT } = kit;
  const t = f / FPS;

  // rumbo para mirar al objetivo cuando está quieto
  const miraV = new THREE.Vector3(...mira);
  const base = recorrido(f, camino, 0);
  const miraYaw = Math.atan2(miraV.x - base.x, miraV.z - base.z);
  const r = recorrido(f, camino, miraYaw);
  {
    // al señalar, el cuerpo se gira a medias hacia el objetivo (se ve de tres cuartos)
    const sorted = [...gestos].sort((a, b) => a[0] - b[0]);
    sorted.forEach((g, i) => {
      if (g[1] !== "senalar" || !g[2]) return;
      const fin = i + 1 < sorted.length ? sorted[i + 1][0] : Infinity;
      const w = Math.min(suave((f - g[0]) / RAMPA), 1 - suave((f - fin) / RAMPA));
      if (w <= 0) return;
      const yawObj = Math.atan2(g[2][0] - r.x, g[2][2] - r.z);
      r.yaw = angLerp(r.yaw, angLerp(miraYaw, yawObj, 0.25), w * (1 - r.andar));
    });
  }
  grupo.position.set(r.x, 0, r.z);
  grupo.rotation.set(0, r.yaw, 0);

  // capa base: reposo + andar (el ciclo de andar avanza con la distancia: sin patinar)
  const ar = (alto / 1.8) * CICLO;
  const dAndar = acciones.andar.getClip().duration;
  acciones.reposo.time = t % acciones.reposo.getClip().duration;
  acciones.andar.time = ((r.dist / ar) * dAndar) % dAndar;
  acciones.reposo.setEffectiveWeight(1 - r.andar);
  acciones.andar.setEffectiveWeight(r.andar);

  // gestos: el actual entra y el anterior sale
  const lista = [...gestos].sort((a, b) => a[0] - b[0]);
  let actual = -1;
  for (let i = 0; i < lista.length; i++) if (lista[i][0] <= f) actual = i;
  const peso = (i: number) => {
    if (i < 0 || i >= lista.length) return 0;
    const ini = lista[i][0];
    const fin = i + 1 < lista.length ? lista[i + 1][0] : Infinity;
    return Math.min(suave((f - ini) / RAMPA), 1 - suave((f - fin) / RAMPA));
  };
  const activos: { g: GestoAvatar; w: number; obj?: V3; desde: number }[] = [];
  if (actual >= 1 && peso(actual - 1) > 0) activos.push({ g: lista[actual - 1][1], w: peso(actual - 1), obj: lista[actual - 1][2], desde: lista[actual - 1][0] });
  if (actual >= 0) activos.push({ g: lista[actual][1], w: peso(actual), obj: lista[actual][2], desde: lista[actual][0] });

  const wClip = (n: GestoAvatar) => activos.filter((a) => a.g === n).reduce((s, a) => s + a.w, 0);
  for (const n of ["asentir", "negar", "triste"] as const) {
    const a = acciones[n];
    a.time = n === "triste" ? 0 : ((f - (activos.find((x) => x.g === n)?.desde ?? 0)) / FPS) % a.getClip().duration;
    a.setEffectiveWeight(Math.min(1, wClip(n)));
  }
  mixer.update(0);
  RT.fuente.updateMatrixWorld(true);
  grupo.updateMatrixWorld(true);
  // copia la pose de la fuente al cuerpo: Qdestino = giro · Qfuente · C
  {
    const giro = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r.yaw);
    const mundo: Record<string, THREE.Quaternion> = {};
    const qs = new THREE.Quaternion();
    for (const n of RT.orden) {
      const b = H[n]!;
      RT.fh[n]!.getWorldQuaternion(qs);
      const w = giro.clone().multiply(qs).multiply(RT.corr[n]);
      mundo[n] = w;
      const padre = b.parent!;
      const qp = mundo[padre.name] ? mundo[padre.name].clone() : padre.getWorldQuaternion(new THREE.Quaternion());
      b.quaternion.copy(qp.invert().multiply(w));
    }
    // cadera: mismo desplazamiento que la fuente, a la escala del cuerpo
    const d = RT.fh.Hips!.getWorldPosition(new THREE.Vector3()).sub(RT.caderaFuente0).multiplyScalar(RT.kCadera);
    const ref = RT.caderaDestino0.clone();
    const hips = H.Hips!;
    hips.parent!.updateMatrixWorld(true);
    // posición en el grupo: reposo escalado + desplazamiento de la fuente (el grupo ya aplica el giro)
    const enGrupo = ref.multiplyScalar(kit.escala).add(new THREE.Vector3(0, kit.raiz.position.y, 0)).add(d.multiplyScalar(kit.escala));
    const local = hips.parent!.worldToLocal(grupo.localToWorld(enGrupo));
    hips.position.copy(local);
    grupo.updateMatrixWorld(true);
  }

  // ---- capa procedural: brazos y cabeza ----
  // dirección en el espacio del cuerpo (mira a +z; su derecha es -x) → mundo
  const cuerpo = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), r.yaw);
  const brazo = (lado: "Right" | "Left", sup: THREE.Vector3, ant: THREE.Vector3, w: number, mano?: THREE.Vector3) => {
    apuntar(H[`${lado}Arm`], H[`${lado}ForeArm`], sup, w);
    apuntar(H[`${lado}ForeArm`], H[`${lado}Hand`], ant, w);
    apuntar(H[`${lado}Hand`], H[`${lado}HandMiddle1`], mano ?? ant, w * 0.8);
  };
  const dedos = (lado: "Right" | "Left", w: number, indice = false) => {
    for (const d of ["Middle", "Ring", "Pinky", ...(indice ? [] : ["Index"])])
      for (const k of [1, 2, 3]) {
        const b = H[`${lado}Hand${d}${k}`];
        if (b) b.quaternion.slerp(b.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(1.3, 0, 0))), w);
      }
  };
  let miraAqui: THREE.Vector3 | null = miraV;
  let wMira = r.andar > 0.5 ? 0.25 : 0.75;
  const enHabla = hablando.some(([a, b]) => f >= a && f <= b);

  for (const { g, w, obj, desde } of activos) {
    const s = (f - desde) / FPS;
    if (g === "senalar") {
      const objetivo = new THREE.Vector3(...(obj ?? [r.x - 3, 2, r.z + 3]));
      // brazo del lado (en pantalla) en el que está el objetivo
      const vistaH = new THREE.Vector3(r.x, 0, r.z).sub(new THREE.Vector3(miraV.x, 0, miraV.z)).normalize();
      const tH = objetivo.clone().sub(new THREE.Vector3(r.x, objetivo.y, r.z));
      const perp = tH.clone().sub(vistaH.clone().multiplyScalar(tH.dot(vistaH)));
      const cuello0 = H.Neck!.getWorldPosition(new THREE.Vector3());
      const latDe = (l: string) => H[`${l}Arm`]!.getWorldPosition(new THREE.Vector3()).sub(cuello0).setY(0).normalize();
      const ref = perp.length() > 0.5 ? perp : tH;
      const lado = latDe("Left").dot(ref) > latDe("Right").dot(ref) ? "Left" : "Right";
      H[`${lado}Arm`]!.getWorldPosition(_a);
      const dir = objetivo.clone().sub(_a).normalize();
      // «trampa de cámara»: si apunta hacia el fondo (o hacia la cámara), abre el brazo al lado y arriba para que se vea
      const vista = new THREE.Vector3(r.x, 0, r.z).sub(new THREE.Vector3(miraV.x, 0, miraV.z)).normalize();
      const alFondo = Math.abs(new THREE.Vector3(dir.x, 0, dir.z).normalize().dot(vista));
      if (alFondo > 0.5) {
        const hombro = _a.clone();
        const cuello = H.Neck!.getWorldPosition(new THREE.Vector3());
        const lat = hombro.sub(cuello).setY(0).normalize();
        dir.add(lat.multiplyScalar(1.5 * (alFondo - 0.3))).add(new THREE.Vector3(0, 0.45, 0)).normalize();
      }
      brazo(lado, dir, dir, w);
      dedos(lado, w, true);
      // gira un poco el torso hacia lo que señala
      miraAqui = objetivo;
      wMira = 0.9;
    } else if (g === "saludar") {
      const ola = Math.sin(s * 9) * 0.45;
      brazo("Right", cuerpo(-1, 0.75, 0.25), cuerpo(-0.2 + ola, 1, 0.15), w, cuerpo(-0.1 + ola * 1.4, 1, 0.1));
    } else if (g === "explicar" || g === "hablar") {
      const amp = g === "hablar" ? 0.5 : 1;
      const o1 = Math.sin(s * 4.2) * 0.25 * amp;
      const o2 = Math.sin(s * 3.6 + 1.7) * 0.25 * amp;
      brazo("Right", cuerpo(-0.45, -1, 0.35 + 0.2 * amp), cuerpo(-0.75 + o1, 0.45 + o2 * 0.6, 0.8), w * (g === "hablar" ? 0.75 : 1), cuerpo(-0.5 + o1, 0.25, 1));
      brazo("Left", cuerpo(0.45, -1, 0.35 + 0.2 * amp), cuerpo(0.75 + o2, 0.45 + o1 * 0.6, 0.8), w * (g === "hablar" ? 0.6 : 1), cuerpo(0.5 + o2, 0.25, 1));
    } else if (g === "pensar") {
      brazo("Right", cuerpo(-0.25, -1, 0.45), cuerpo(0.45, 1.1, 0.35), w, cuerpo(0.2, 1, 0.3));
      brazo("Left", cuerpo(0.2, -1, 0.35), cuerpo(-1, 0.15, 0.55), w);
      miraAqui = new THREE.Vector3(r.x, 3, r.z).add(cuerpo(-0.6, 0, 1).multiplyScalar(3));
      wMira = 0.6;
    } else if (g === "celebrar") {
      const b = Math.sin(s * 10) * 0.12;
      brazo("Right", cuerpo(-0.55, 1, 0.1), cuerpo(-0.3 + b, 1, 0), w);
      brazo("Left", cuerpo(0.55, 1, 0.1), cuerpo(0.3 - b, 1, 0), w);
      dedos("Right", w);
      dedos("Left", w);
    } else if (g === "alarma") {
      brazo("Right", cuerpo(-1, 0.55, 0.3), cuerpo(0.55, 0.9, 0.1), w);
      brazo("Left", cuerpo(1, 0.55, 0.3), cuerpo(-0.55, 0.9, 0.1), w);
    }
  }
  // al hablar: cabeceo suave y manos que acompañan
  if (enHabla) {
    const s = t;
    const o1 = Math.sin(s * 4.2) * 0.12;
    const o2 = Math.sin(s * 3.3 + 1.7) * 0.12;
    const libre = 1 - Math.min(1, activos.reduce((a, x) => a + (x.g === "asentir" || x.g === "negar" || x.g === "triste" ? 0 : x.w), 0));
    if (libre > 0 && r.andar < 0.5) {
      brazo("Right", cuerpo(-0.25, -1, 0.25), cuerpo(-0.3 + o1, -0.1 + o2, 1), libre * 0.55);
      brazo("Left", cuerpo(0.25, -1, 0.25), cuerpo(0.3 + o2, -0.1 + o1, 1), libre * 0.45);
    }
  }
  if (miraAqui) {
    const p = miraAqui.clone();
    if (enHabla) p.y += Math.sin(t * 5.1) * 0.15;
    mirarA(H.Head, H.Neck, p, wMira);
  }

  return <primitive object={grupo} />;
};
