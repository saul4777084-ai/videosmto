import { Composition, Folder } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import { Intro } from "./Intro";
import { Reel } from "./Vaginosis/Reel";
import { DURACION_TOTAL, FPS } from "./Vaginosis/escenas";
import { ReelBanoRoto } from "./BanoRoto/Reel";
import { DURACION_TOTAL as DURACION_BANO } from "./BanoRoto/escenas";
import { ReelColon } from "./Colon/Reel";
import { DURACION_TOTAL as DURACION_COLON } from "./Colon/escenas";
import { ReelDescubrimiento } from "./Colon60/Reel";
import { DURACION_TOTAL as DURACION_DESCUBRIMIENTO } from "./Colon60/escenas";
import { ReelNapoleon } from "./Napoleon/Reel";
import { ReelVueltaMundo } from "./VueltaMundo/Reel";
import { ReelPaises } from "./Paises/Reel";
import { DURACION_TOTAL as DURACION_PAISES } from "./Paises/escenas";
import { DURACION_TOTAL as DURACION_VUELTA_MUNDO } from "./VueltaMundo/escenas";
import { ReelFrio, ReelFrio2D } from "./Frio/Reel";
import { DURACION_TOTAL as DURACION_FRIO } from "./Frio/escenas";
import { ReelInmovil, ReelInmovil2D } from "./Inmovil/Reel";
import { DURACION_TOTAL as DURACION_INMOVIL } from "./Inmovil/escenas";
import { ReelSahara } from "./Sahara/Reel";
import { DURACION_INVENTOS, ReelInventosJapon } from "./InventosJapon/Reel";
import { DURACION_TOTAL as DURACION_SAHARA } from "./Sahara/escenas";
import { DURACION_TOTAL as DURACION_NAPOLEON } from "./Napoleon/escenas";
import { ReelMillon } from "./Millon/Reel";
import { DURACION_TOTAL as DURACION_MILLON } from "./Millon/escenas";
import { ReelMillonHoy, ReelMillonHoy3D } from "./MillonHoy/Reel";
import { DURACION_TOTAL as DURACION_MILLON_HOY } from "./MillonHoy/escenas";
import { ReelMillonHoyV2 } from "./MillonHoyV2/Reel";
import { CatalogoEscenarios, DURACION_ESCENARIOS } from "./Mundo3D/CatalogoEscenarios";
import { CatalogoPersonajes, DURACION_PERSONAJES } from "./Mundo3D/CatalogoPersonajes";
import { DURACION_MUESTRARIO, Muestrario } from "./Muestrario/Muestrario";
import { ReelTurnoNoche } from "./TurnoNoche/Reel";
import { DURACION_TOTAL as DURACION_TURNO_NOCHE } from "./TurnoNoche/escenas";
import { ReelTurnoNoche2 } from "./TurnoNoche2/Reel";
import { DURACION_TOTAL as DURACION_TURNO_NOCHE_2 } from "./TurnoNoche2/escenas";
import { ReelTurnoNoche3 } from "./TurnoNoche3/Reel";
import { ReelPlanta13 } from "./Planta13/Reel";
import { ReelPlanta13b } from "./Planta13b/Reel";
import { ReelPlanta13c } from "./Planta13c/Reel";
import { ReelBelmez } from "./Belmez/Reel";
import { ReelDyatlov } from "./Dyatlov/Reel";
import { ReelAutobus } from "./Autobus/Reel";
import { DURACION_TOTAL as DURACION_AUTOBUS } from "./Autobus/escenas";
import { ReelMonitor } from "./Monitor/Reel";
import { DURACION_TOTAL as DURACION_MONITOR } from "./Monitor/escenas";
import { ReelMonitor2 } from "./Monitor2/Reel";
import { DURACION_TOTAL as DURACION_MONITOR2 } from "./Monitor2/escenas";
import { ReelMonitor3 } from "./Monitor3/Reel";
import { DURACION_TOTAL as DURACION_MONITOR3 } from "./Monitor3/escenas";
import { CatalogoManos, CatalogoPersonaje2D, CatalogoPersonajesTerror } from "./Catalogo/Catalogo";
import { DemoLago, DemoLinterna, DemoLluviaCristal, DemoLobo, DemoNuevosPersonajes, DemoVHS, DemoVela } from "./Catalogo/Novedades";
import { DURACION_TOTAL as DURACION_DYATLOV } from "./Dyatlov/escenas";
import { DURACION_TOTAL as DURACION_BELMEZ } from "./Belmez/escenas";
import { DURACION_TOTAL as DURACION_PLANTA_13C } from "./Planta13c/escenas";
import { DURACION_TOTAL as DURACION_PLANTA_13B } from "./Planta13b/escenas";
import { DURACION_TOTAL as DURACION_PLANTA_13 } from "./Planta13/escenas";
import { DURACION_TOTAL as DURACION_TURNO_NOCHE_3 } from "./TurnoNoche3/escenas";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Elements">
        <Composition
          id="Logo"
          component={Logo}
          durationInFrames={150}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            logoColor1: "#91EAE4",
            logoColor2: "#86A8E7",
          }}
        />
        <Composition
          id="Title"
          component={Title}
          durationInFrames={115}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            titleText: "Welcome to Remotion",
            titleColor: "#000000",
          }}
        />
      </Folder>
      <Composition
        // You can take the "id" to render a video:
        // bunx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
        }}
      />
      <Composition
        id="Intro"
        component={Intro}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          titulo: "Mi Proyecto",
          subtitulo: "Videos hechos con HTML",
          puntos: ["Textos animados", "Formato vertical", "Listo para el teléfono"],
          colorFondo1: "#ff6a00",
          colorFondo2: "#7b2ff7",
        }}
      />
      <Composition
        id="ReelVaginosis"
        component={Reel}
        durationInFrames={DURACION_TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelBanoRoto"
        component={ReelBanoRoto}
        durationInFrames={DURACION_BANO}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelColon"
        component={ReelColon}
        durationInFrames={DURACION_COLON}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelDescubrimiento"
        component={ReelDescubrimiento}
        durationInFrames={DURACION_DESCUBRIMIENTO}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition id="ReelFrio" component={ReelFrio} durationInFrames={DURACION_FRIO} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelFrio2D" component={ReelFrio2D} durationInFrames={DURACION_FRIO} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInmovil" component={ReelInmovil} durationInFrames={DURACION_INMOVIL} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInmovil2D" component={ReelInmovil2D} durationInFrames={DURACION_INMOVIL} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventosJapon" component={ReelInventosJapon} durationInFrames={DURACION_INVENTOS} fps={FPS} width={1080} height={1920} />
      <Composition
        id="ReelSahara"
        component={ReelSahara}
        durationInFrames={DURACION_SAHARA}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelNapoleon"
        component={ReelNapoleon}
        durationInFrames={DURACION_NAPOLEON}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelVueltaMundo"
        component={ReelVueltaMundo}
        durationInFrames={DURACION_VUELTA_MUNDO}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelPaises"
        component={ReelPaises}
        durationInFrames={DURACION_PAISES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelMillon"
        component={ReelMillon}
        durationInFrames={DURACION_MILLON}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelMillonHoy"
        component={ReelMillonHoy}
        durationInFrames={DURACION_MILLON_HOY}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelMillonHoy3D"
        component={ReelMillonHoy3D}
        durationInFrames={DURACION_MILLON_HOY}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelMillonHoyV2"
        component={ReelMillonHoyV2}
        durationInFrames={DURACION_MILLON_HOY}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Folder name="Mundo3D">
        <Composition id="Mundo3DEscenarios" component={CatalogoEscenarios} durationInFrames={DURACION_ESCENARIOS} fps={FPS} width={1080} height={1920} />
        <Composition id="Mundo3DPersonajes" component={CatalogoPersonajes} durationInFrames={DURACION_PERSONAJES} fps={FPS} width={1080} height={1920} />
      </Folder>
      <Composition id="ReelTurnoNoche" component={ReelTurnoNoche} durationInFrames={DURACION_TURNO_NOCHE} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelTurnoNoche2" component={ReelTurnoNoche2} durationInFrames={DURACION_TURNO_NOCHE_2} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelTurnoNoche3" component={ReelTurnoNoche3} durationInFrames={DURACION_TURNO_NOCHE_3} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelPlanta13" component={ReelPlanta13} durationInFrames={DURACION_PLANTA_13} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelPlanta13b" component={ReelPlanta13b} durationInFrames={DURACION_PLANTA_13B} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelPlanta13c" component={ReelPlanta13c} durationInFrames={DURACION_PLANTA_13C} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelBelmez" component={ReelBelmez} durationInFrames={DURACION_BELMEZ} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelDyatlov" component={ReelDyatlov} durationInFrames={DURACION_DYATLOV} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelAutobus" component={ReelAutobus} durationInFrames={DURACION_AUTOBUS} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelMonitor" component={ReelMonitor} durationInFrames={DURACION_MONITOR} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelMonitor2" component={ReelMonitor2} durationInFrames={DURACION_MONITOR2} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelMonitor3" component={ReelMonitor3} durationInFrames={DURACION_MONITOR3} fps={FPS} width={1080} height={1920} />
      <Composition id="CatalogoTerror" component={CatalogoPersonajesTerror} durationInFrames={60} fps={FPS} width={1080} height={1920} />
      <Composition id="CatalogoManos" component={CatalogoManos} durationInFrames={60} fps={FPS} width={1080} height={1920} />
      <Composition id="CatalogoPersonaje2D" component={CatalogoPersonaje2D} durationInFrames={60} fps={FPS} width={1080} height={1920} />
      <Composition id="DemoVela" component={DemoVela} durationInFrames={150} fps={FPS} width={1080} height={1920} />
      <Composition id="DemoLinterna" component={DemoLinterna} durationInFrames={150} fps={FPS} width={1080} height={1920} />
      <Composition id="DemoLluviaCristal" component={DemoLluviaCristal} durationInFrames={150} fps={FPS} width={1080} height={1920} />
      <Composition id="DemoVHS" component={DemoVHS} durationInFrames={150} fps={FPS} width={1080} height={1920} />
      <Composition id="DemoLago" component={DemoLago} durationInFrames={150} fps={FPS} width={1080} height={1920} />
      <Composition id="DemoLobo" component={DemoLobo} durationInFrames={150} fps={FPS} width={1080} height={1920} />
      <Composition id="DemoNuevosPersonajes" component={DemoNuevosPersonajes} durationInFrames={150} fps={FPS} width={1080} height={1920} />
      <Composition
        id="MuestrarioSonidos"
        component={Muestrario}
        durationInFrames={DURACION_MUESTRARIO}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
