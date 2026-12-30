// Entrada aparte (sin empaquetar todo el proyecto): muestras de estilo y moneda 3D que se guarda como PNG.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useMemo } from "react";
import { Composition, registerRoot, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MuestrasVolviste } from "./Muestras";
import { DURACION_VOLVISTE, Volviste } from "./Reel";

const Entorno: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => { const p = new THREE.PMREMGenerator(gl); scene.environment = p.fromScene(new RoomEnvironment(), 0.03).texture; }, [gl, scene]);
  return null;
};
const Moneda: React.FC = () => {
  const f = useCurrentFrame();
  const corazon = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.95, 0.12, -0.5, 0.78, 0, 0.34); s.bezierCurveTo(0.5, 0.78, 0.95, 0.12, 0, -0.5);
    return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 4, curveSegments: 20 });
  }, []);
  const oro = <meshStandardMaterial color="#ffb52a" metalness={1} roughness={0.24} />;
  return (
    <ThreeCanvas width={300} height={300} camera={{ position: [0, 0, 5.2], fov: 26 }} gl={{ alpha: true, toneMappingExposure: 1.25 }}>
      <Entorno /><directionalLight position={[2, 4, 5]} intensity={2.2} color="#fff0d8" /><pointLight position={[-3, -1, 3]} intensity={14} color="#ff5fb0" />
      <group rotation={[0.25, (f / 24) * Math.PI * 2, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.98, 0.98, 0.13, 64]} />{oro}</mesh>
        {[1, -1].map((l) => <group key={l} rotation={[0, l > 0 ? 0 : Math.PI, 0]}><mesh position={[0, 0, 0.07]}><torusGeometry args={[0.89, 0.07, 14, 64]} />{oro}</mesh><mesh geometry={corazon} position={[0, 0, 0.06]}>{oro}</mesh></group>)}
      </group>
    </ThreeCanvas>
  );
};
registerRoot(() => (<><Composition id="MuestrasVolviste" component={MuestrasVolviste} durationInFrames={6} fps={30} width={1080} height={1920} /><Composition id="MonedaVolviste" component={Moneda} durationInFrames={24} fps={30} width={300} height={300} /><Composition id="Volviste" component={Volviste} durationInFrames={DURACION_VOLVISTE} fps={30} width={1080} height={1920} /></>));
