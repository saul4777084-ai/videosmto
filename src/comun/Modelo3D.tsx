// Modelos 3D descargados (.glb en public/modelos3d/) dentro del Mundo 3D. Se escalan a una altura en metros,
// se apoyan en el suelo (y = 0) y se centran en x/z. Cada uso clona la escena, así un modelo puede salir varias veces.
import React, { useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import { staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { V3 } from "./Mundo3D";

export const Modelo3D: React.FC<{
  archivo: string; // ruta dentro de public/, p. ej. "modelos3d/thor.glb"
  alto: number; // altura final en metros
  pos?: V3;
  rot?: V3;
  // tinte opcional: mezcla el color de todos los materiales (0 = original) y brillo propio (emisivo)
  tinte?: { color: string; mezcla: number };
  emisivo?: { color: string; fuerza: number };
  opacidad?: number;
  colores?: Record<string, string>; // color nuevo por nombre de material (p. ej. { Hair: "#c8481a" })
}> = ({ archivo, alto, pos = [0, 0, 0], rot = [0, 0, 0], tinte, emisivo, opacidad = 1, colores }) => {
  const gltf = useLoader(GLTFLoader, staticFile(archivo));
  const objeto = useMemo(() => {
    const o = gltf.scene.clone(true);
    o.updateMatrixWorld(true);
    const caja = new THREE.Box3().setFromObject(o);
    const tam = caja.getSize(new THREE.Vector3());
    const k = alto / tam.y;
    const g = new THREE.Group();
    o.position.set(-(caja.min.x + tam.x / 2), -caja.min.y, -(caja.min.z + tam.z / 2));
    g.add(o);
    g.scale.setScalar(k);
    o.traverse((m) => {
      const mesh = m as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      // materiales propios para poder teñirlos sin tocar el original
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((mt) => (mt as THREE.MeshStandardMaterial).clone());
      mesh.material = Array.isArray(mesh.material) ? mats : mats[0];
      mesh.userData.base = mats.map((mt) => ({ color: mt.color?.clone() }));
    });
    return g;
  }, [gltf, alto]);

  // aplica tinte, brillo y transparencia en cada fotograma (barato: solo cambia uniformes)
  objeto.traverse((m) => {
    const mesh = m as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.MeshStandardMaterial[];
    mats.forEach((mt, i) => {
      const base = mesh.userData.base?.[i]?.color as THREE.Color | undefined;
      if (base && mt.color) {
        mt.color.copy(colores?.[mt.name] ? new THREE.Color(colores[mt.name]) : base);
        mt.color.lerp(new THREE.Color(tinte?.color ?? "#fff"), tinte?.mezcla ?? 0);
      }
      if (mt.emissive) {
        mt.emissive.set(emisivo?.color ?? "#000");
        mt.emissiveIntensity = emisivo?.fuerza ?? 0;
      }
      mt.transparent = opacidad < 1;
      mt.opacity = opacidad;
    });
  });

  return <primitive object={objeto} position={pos} rotation={rot} />;
};

// rayo 3D: tubo en zigzag que brilla (el bloom del posproceso hace el halo). Cambia de forma cada 2 fotogramas.
export const Rayo3D: React.FC<{ f: number; de: V3; a: V3; semilla?: number; color?: string; grosor?: number; amp?: number; fuerza?: number }> = ({
  f,
  de,
  a,
  semilla = 1,
  color = "#cfe9ff",
  grosor = 0.05,
  amp = 0.6,
  fuerza = 1,
}) => {
  const s = Math.floor(f / 2) + semilla * 101;
  const geo = useMemo(() => {
    const azar = (n: number) => {
      const x = Math.sin(n * 127.1 + s * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    const n = 14;
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const d = i === 0 || i === n ? 0 : 1;
      return new THREE.Vector3(
        de[0] + (a[0] - de[0]) * t + (azar(i) - 0.5) * amp * d,
        de[1] + (a[1] - de[1]) * t + (azar(i + 40) - 0.5) * amp * 0.4 * d,
        de[2] + (a[2] - de[2]) * t + (azar(i + 80) - 0.5) * amp * d,
      );
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.1), 60, grosor, 6, false);
  }, [s, de, a, grosor, amp]);
  if (fuerza <= 0) return null;
  return (
    <group>
      <mesh geometry={geo}>
        <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(6 * fuerza)} toneMapped={false} />
      </mesh>
      <pointLight position={a} color={color} intensity={40 * fuerza} distance={12} />
    </group>
  );
};
