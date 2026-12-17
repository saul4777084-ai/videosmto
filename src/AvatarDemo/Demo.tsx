// Muestra del avatar 3D con movimiento natural: entra andando, señala el volcán, explica a cámara y saluda.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Avatar3D } from "../comun/Avatar3D";
import { Arbol, Escenario3D, Hierba, lerp3, Montanas, Suelo, tramo, V3 } from "../comun/Mundo3D";
import { Tambora } from "../Tambora/Ilustraciones";

export const DURACION_AVATAR_DEMO = 300;

export const AvatarDemo: React.FC = () => {
  const f = useCurrentFrame();
  const cam = lerp3([1.6, 1.6, 5.2], [0.2, 1.5, 4.4], tramo(f, 0, 300));
  const camara: V3 = cam;
  return (
    <AbsoluteFill>
      <Escenario3D camara={cam} mira={[-0.2, 1.2, 0]} fov={45} sol={{ elevacion: 30, azimut: 150 }}>
        <Suelo tipo="cesped" color="#6f8a48" tam={200} />
        <Hierba n={1500} radio={10} />
        <group position={[-10, 0, -50]}>
          <Tambora f={f} erupcion={tramo(f, 60, 90)} alto={30} />
        </group>
        <Arbol pos={[-4, 0, -3]} escala={1.6} />
        <Arbol pos={[4.5, 0, -5]} escala={1.9} />
        <Montanas z={-90} color="#7a8a90" />
        <Avatar3D
          f={f}
          mira={camara}
          camino={[
            [0, [4, -2]],
            [60, [0.6, 0.6]],
            [215, [0.6, 0.6]],
            [255, [-0.3, 0.9]],
          ]}
          gestos={[
            [70, "senalar", [-10, 14, -50]],
            [130, "explicar"],
            [185, "asentir"],
            [262, "saludar"],
          ]}
          hablando={[[120, 260]]}
        />
      </Escenario3D>
    </AbsoluteFill>
  );
};
