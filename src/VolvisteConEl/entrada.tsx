// Entrada aparte para sacar las muestras rápido (sin empaquetar todo el proyecto).
import { Composition, registerRoot } from "remotion";
import { MuestrasVolviste } from "./Muestras";
registerRoot(() => <Composition id="MuestrasVolviste" component={MuestrasVolviste} durationInFrames={6} fps={30} width={1080} height={1920} />);
