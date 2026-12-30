import { DURACION_VOLVISTE, Volviste } from "./VolvisteConEl/Reel";
import { ReelMuelas, ReelMuelas2, ReelMuelas3, ReelMuelas4, ReelMuelas5, ReelMuelas6 } from "./Bocados/ReelMuelas";
import { ReelBocados } from "./Bocados/Reel";
import { DURACION_BOCADOS, EP2, EP3, EP4, EP5, EP6 } from "./Bocados/tiempo";
import { ReelMordida, ReelMordida2 } from "./Mordida/Reel";
import { EPISODIO_1, EPISODIO_2 } from "./Mordida/tiempo";
import { ReelHubble } from "./Hubble/Reel";
import { DURACION_TOTAL as DURACION_HUBBLE } from "./Hubble/escenas";
import { ReelLaika } from "./Laika/Reel";
import { DURACION_TOTAL as DURACION_LAIKA } from "./Laika/escenas";
import { ReelEstacion } from "./EstacionEspacial/Reel";
import { DURACION_TOTAL as DURACION_ESTACION } from "./EstacionEspacial/escenas";
import { ReelMarte7 } from "./Marte7/Reel";
import { DURACION_TOTAL as DURACION_MARTE7 } from "./Marte7/escenas";
import { ReelWebb } from "./Webb/Reel";
import { DURACION_TOTAL as DURACION_WEBB } from "./Webb/escenas";
import { ReelVoyager } from "./Voyager/Reel";
import { DURACION_TOTAL as DURACION_VOYAGER } from "./Voyager/escenas";
import { ReelApolo13 } from "./Apolo13/Reel";
import { DURACION_TOTAL as DURACION_APOLO13 } from "./Apolo13/escenas";
import { ReelVasa } from "./Vasa/Reel";
import { DURACION_TOTAL as DURACION_VASA } from "./Vasa/escenas";
import { ReelApolo } from "./Apolo/Reel";
import { DURACION_TOTAL as DURACION_APOLO } from "./Apolo/escenas";
import { ReelPiramides } from "./Piramides/Reel";
import { DURACION_TOTAL as DURACION_PIRAMIDES } from "./Piramides/escenas";
import { AvatarDemo, DURACION_AVATAR_DEMO } from "./AvatarDemo/Demo";
import { Composition, Folder, Still } from "remotion";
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
import { ReelMovil30 } from "./Movil30/Reel";
import { DURACION_TOTAL as DURACION_MOVIL30 } from "./Movil30/escenas";
import { ReelDesierto } from "./Desierto/Reel";
import { DURACION_TOTAL as DURACION_DESIERTO } from "./Desierto/escenas";
import { ReelCueva } from "./Cueva/Reel";
import { DURACION_TOTAL as DURACION_CUEVA } from "./Cueva/escenas";
import { ReelDeriva } from "./Deriva/Reel";
import { DURACION_TOTAL as DURACION_DERIVA } from "./Deriva/escenas";
import { ReelSelva } from "./Selva/Reel";
import { DURACION_TOTAL as DURACION_SELVA } from "./Selva/escenas";
import { ReelEverest } from "./Everest/Reel";
import { DURACION_TOTAL as DURACION_EVEREST } from "./Everest/escenas";
import { ReelInsomnio } from "./Insomnio/Reel";
import { ReelInventos } from "./Inventos/Reel";
import { ReelBugs } from "./Bugs/Reel";
import { DURACION_TOTAL as DURACION_BUGS } from "./Bugs/escenas";
import { ReelZeusThor } from "./ZeusThor/Reel";
import { DURACION_TOTAL as DURACION_ZEUS_THOR } from "./ZeusThor/escenas";
import { DURACION_TOTAL as DURACION_INVENTOS } from "./Inventos/escenas";
import { ReelZenitsu } from "./Zenitsu/Reel";
import { ReelTanjiroZoro } from "./TanjiroZoro/Reel";
import { DURACION_TOTAL as DURACION_TZ } from "./TanjiroZoro/escenas";
import { ReelNarutoGojo } from "./NarutoGojo/Reel";
import { DURACION_TOTAL as DURACION_NG } from "./NarutoGojo/escenas";
import { DURACION_TOTAL as DURACION_ZENITSU } from "./Zenitsu/escenas";
import { DURACION_TOTAL as DURACION_INSOMNIO } from "./Insomnio/escenas";
import { ReelClima } from "./Clima/Reel";
import { DURACION_TOTAL as DURACION_CLIMA } from "./Clima/escenas";
import { ReelSahara } from "./Sahara/Reel";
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
import { MuestraDeshielo, MuestrasMapas, MUESTRAS } from "./MuestrasMapas/Muestras";
import { MuestrasEstilos, MUESTRAS_ESTILOS } from "./MuestrasMapas/Estilos";
import { MuestrasRealistas, MUESTRAS_REALISTAS } from "./MuestrasMapas/Realistas";
import { ReelDeshielo } from "./Deshielo/Reel";
import { ReelMongoles } from "./Mongoles/Reel";
import { ReelAlejandro } from "./Alejandro/Reel";
import { ReelAnibal } from "./Anibal/Reel";
import { ReelPizarro } from "./Pizarro/Reel";
import { DURACION_TOTAL as DURACION_PIZARRO } from "./Pizarro/escenas";
import { ReelArmada } from "./Armada/Reel";
import { ReelPapel } from "./Papel/Reel";
import { ReelRoma } from "./Roma/Reel";
import { ReelVikingos } from "./Vikingos/Reel";
import { ReelTambora } from "./Tambora/Reel";
import { DURACION_TOTAL as DURACION_TAMBORA } from "./Tambora/escenas";
import { DURACION_TOTAL as DURACION_VIKINGOS } from "./Vikingos/escenas";
import { DURACION_TOTAL as DURACION_ROMA } from "./Roma/escenas";
import { ReelMarcoPolo } from "./MarcoPolo/Reel";
import { DURACION_TOTAL as DURACION_MARCOPOLO } from "./MarcoPolo/escenas";
import { ReelOtomanos } from "./Otomanos/Reel";
import { DURACION_INVENTOS2, ReelInventosJapon2 } from "./InventosJapon2/Reel";
import { DURACION_INVENTOS3, ReelInventosJapon3 } from "./InventosJapon3/Reel";
import { DURACION_INVENTOS4, ReelInventosJapon4 } from "./InventosJapon4/Reel";
import { DURACION_INVENTOS5, ReelInventosJapon5 } from "./InventosJapon5/Reel";
import { DURACION_INVENTOS6, ReelInventosJapon6 } from "./InventosJapon6/Reel";
import { DURACION_INVENTOS7, ReelInventosJapon7 } from "./InventosJapon7/Reel";
import { DURACION_INVENTOS8, ReelInventosJapon8 } from "./InventosJapon8/Reel";
import { DURACION_INVENTOS9, ReelInventosJapon9 } from "./InventosJapon9/Reel";
import { DURACION_INVENTOS10, ReelInventosJapon10 } from "./InventosJapon10/Reel";
import { DURACION_INVENTOS11, ReelInventosJapon11 } from "./InventosJapon11/Reel";
import { DURACION_INVENTOS12, ReelInventosJapon12 } from "./InventosJapon12/Reel";
import { DURACION_MUESTRARIO_MOTION, MuestrarioMotion } from "./comun/MuestrarioMotion";
import { DURACION_TOTAL as DURACION_OTOMANOS } from "./Otomanos/escenas";
import { ReelBolivar } from "./Bolivar/Reel";
import { DURACION_TOTAL as DURACION_BOLIVAR } from "./Bolivar/escenas";
import { ReelPanama } from "./Panama/Reel";
import { DURACION_TOTAL as DURACION_PANAMA } from "./Panama/escenas";
import { ReelImperioEspanol } from "./ImperioEspanol/Reel";
import { DURACION_TOTAL as DURACION_IMPERIOESPANOL } from "./ImperioEspanol/escenas";
import { ReelTitanic } from "./Titanic/Reel";
import { DURACION_TOTAL as DURACION_TITANIC } from "./Titanic/escenas";
import { ReelPompeya } from "./Pompeya/Reel";
import { DURACION_TOTAL as DURACION_POMPEYA } from "./Pompeya/escenas";
import { ReelChernobil } from "./Chernobil/Reel";
import { DURACION_TOTAL as DURACION_CHERNOBIL } from "./Chernobil/escenas";
import { ReelBerlin } from "./Berlin/Reel";
import { DURACION_TOTAL as DURACION_BERLIN } from "./Berlin/escenas";
import { ReelRicos } from "./Ricos/Reel";
import { DURACION_TOTAL as DURACION_RICOS } from "./Ricos/escenas";
import { ReelUrss } from "./Urss/Reel";
import { DURACION_TOTAL as DURACION_URSS } from "./Urss/escenas";
import { ReelGrandes } from "./Grandes/Reel";
import { ReelChicxulub } from "./Chicxulub/Reel";
import { ReelColumbia } from "./Columbia/Reel";
import { DURACION_TOTAL as DURACION_COLUMBIA } from "./Columbia/escenas";
import { ReelTunguska } from "./Tunguska/Reel";
import { DURACION_TOTAL as DURACION_TUNGUSKA } from "./Tunguska/escenas";
import { ReelKosmos } from "./Kosmos/Reel";
import { DURACION_TOTAL as DURACION_KOSMOS } from "./Kosmos/escenas";
import { ReelBaikonur } from "./Baikonur/Reel";
import { DURACION_TOTAL as DURACION_BAIKONUR } from "./Baikonur/escenas";
import { ReelRoswell } from "./Roswell/Reel";
import { DURACION_TOTAL as DURACION_ROSWELL } from "./Roswell/escenas";
import { ReelPaperclip } from "./Paperclip/Reel";
import { DURACION_TOTAL as DURACION_PAPERCLIP } from "./Paperclip/escenas";
import { ReelCubaEEUU } from "./CubaEEUU/Reel";
import { DURACION_TOTAL as DURACION_CUBA_EEUU } from "./CubaEEUU/escenas";
import { ReelCubaLibre } from "./CubaLibre/Reel";
import { DURACION_TOTAL as DURACION_CUBA_LIBRE } from "./CubaLibre/escenas";
import { ReelCanaveral } from "./Canaveral/Reel";
import { DURACION_TOTAL as DURACION_CANAVERAL } from "./Canaveral/escenas";
import { ReelStarbase } from "./Starbase/Reel";
import { DURACION_TOTAL as DURACION_STARBASE } from "./Starbase/escenas";
import { DURACION_TOTAL as DURACION_CHICXULUB } from "./Chicxulub/escenas";
import { ReelEcuador } from "./Ecuador/Reel";
import { DURACION_TOTAL as DURACION_ECUADOR } from "./Ecuador/escenas";
import { ReelGagarin } from "./Gagarin/Reel";
import { DURACION_TOTAL as DURACION_GAGARIN } from "./Gagarin/escenas";
import { ReelMeteorito } from "./Meteorito/Reel";
import { DURACION_TOTAL as DURACION_METEORITO } from "./Meteorito/escenas";
import { ReelSkylab } from "./Skylab/Reel";
import { DURACION_TOTAL as DURACION_SKYLAB } from "./Skylab/escenas";
import { ReelNemo } from "./Nemo/Reel";
import { DURACION_TOTAL as DURACION_NEMO } from "./Nemo/escenas";
import { DURACION_TOTAL as DURACION_GRANDES } from "./Grandes/escenas";
import { ALTO_FB, ANCHO_FB, IMAGENES_FB } from "./ImagenesFB/Imagenes";
import { PREGUNTAS_FB } from "./ImagenesFB/Preguntas";
import { ACTUALIDAD_FB } from "./ImagenesFB/Actualidad";
import { DURACION_TOTAL as DURACION_PAPEL } from "./Papel/escenas";
import { DURACION_TOTAL as DURACION_ARMADA } from "./Armada/escenas";
import { DURACION_TOTAL as DURACION_ANIBAL } from "./Anibal/escenas";
import { DURACION_TOTAL as DURACION_ALEJANDRO } from "./Alejandro/escenas";
import { ReelCortes } from "./Cortes/Reel";
import { DURACION_TOTAL as DURACION_CORTES } from "./Cortes/escenas";
import { DURACION_TOTAL as DURACION_MONGOLES } from "./Mongoles/escenas";
import { DURACION_TOTAL as DURACION_DESHIELO } from "./Deshielo/escenas";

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
      <Composition id="ReelMovil30" component={ReelMovil30} durationInFrames={DURACION_MOVIL30} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelDesierto" component={ReelDesierto} durationInFrames={DURACION_DESIERTO} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelCueva" component={ReelCueva} durationInFrames={DURACION_CUEVA} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelDeriva" component={ReelDeriva} durationInFrames={DURACION_DERIVA} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelSelva" component={ReelSelva} durationInFrames={DURACION_SELVA} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelEverest" component={ReelEverest} durationInFrames={DURACION_EVEREST} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelZeusThor" component={ReelZeusThor} durationInFrames={DURACION_ZEUS_THOR} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventos" component={ReelInventos} durationInFrames={DURACION_INVENTOS} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelBugs" component={ReelBugs} durationInFrames={DURACION_BUGS} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInsomnio" component={ReelInsomnio} durationInFrames={DURACION_INSOMNIO} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelZenitsu" component={ReelZenitsu} durationInFrames={DURACION_ZENITSU} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelTanjiroZoro" component={ReelTanjiroZoro} durationInFrames={DURACION_TZ} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelNarutoGojo" component={ReelNarutoGojo} durationInFrames={DURACION_NG} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelClima" component={ReelClima} durationInFrames={DURACION_CLIMA} fps={FPS} width={1080} height={1920} />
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
      <Composition id="ReelDeshielo" component={ReelDeshielo} durationInFrames={DURACION_DESHIELO} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelCortes" component={ReelCortes} durationInFrames={DURACION_CORTES} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelMongoles" component={ReelMongoles} durationInFrames={DURACION_MONGOLES} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelAlejandro" component={ReelAlejandro} durationInFrames={DURACION_ALEJANDRO} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelAnibal" component={ReelAnibal} durationInFrames={DURACION_ANIBAL} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelPizarro" component={ReelPizarro} durationInFrames={DURACION_PIZARRO} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelArmada" component={ReelArmada} durationInFrames={DURACION_ARMADA} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelVikingos" component={ReelVikingos} durationInFrames={DURACION_VIKINGOS} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelTambora" component={ReelTambora} durationInFrames={DURACION_TAMBORA} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelRoma" component={ReelRoma} durationInFrames={DURACION_ROMA} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelMarcoPolo" component={ReelMarcoPolo} durationInFrames={DURACION_MARCOPOLO} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelOtomanos" component={ReelOtomanos} durationInFrames={DURACION_OTOMANOS} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelBolivar" component={ReelBolivar} durationInFrames={DURACION_BOLIVAR} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelPanama" component={ReelPanama} durationInFrames={DURACION_PANAMA} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelImperioEspanol" component={ReelImperioEspanol} durationInFrames={DURACION_IMPERIOESPANOL} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelTitanic" component={ReelTitanic} durationInFrames={DURACION_TITANIC} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelPompeya" component={ReelPompeya} durationInFrames={DURACION_POMPEYA} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelChernobil" component={ReelChernobil} durationInFrames={DURACION_CHERNOBIL} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelBerlin" component={ReelBerlin} durationInFrames={DURACION_BERLIN} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelRicos" component={ReelRicos} durationInFrames={DURACION_RICOS} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelUrss" component={ReelUrss} durationInFrames={DURACION_URSS} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelGrandes" component={ReelGrandes} durationInFrames={DURACION_GRANDES} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelChicxulub" component={ReelChicxulub} durationInFrames={DURACION_CHICXULUB} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelColumbia" component={ReelColumbia} durationInFrames={DURACION_COLUMBIA} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelTunguska" component={ReelTunguska} durationInFrames={DURACION_TUNGUSKA} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelKosmos" component={ReelKosmos} durationInFrames={DURACION_KOSMOS} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelBaikonur" component={ReelBaikonur} durationInFrames={DURACION_BAIKONUR} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelRoswell" component={ReelRoswell} durationInFrames={DURACION_ROSWELL} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelPaperclip" component={ReelPaperclip} durationInFrames={DURACION_PAPERCLIP} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelCubaEEUU" component={ReelCubaEEUU} durationInFrames={DURACION_CUBA_EEUU} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelCubaLibre" component={ReelCubaLibre} durationInFrames={DURACION_CUBA_LIBRE} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelCanaveral" component={ReelCanaveral} durationInFrames={DURACION_CANAVERAL} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelStarbase" component={ReelStarbase} durationInFrames={DURACION_STARBASE} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelEcuador" component={ReelEcuador} durationInFrames={DURACION_ECUADOR} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelGagarin" component={ReelGagarin} durationInFrames={DURACION_GAGARIN} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelMeteorito" component={ReelMeteorito} durationInFrames={DURACION_METEORITO} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelSkylab" component={ReelSkylab} durationInFrames={DURACION_SKYLAB} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelNemo" component={ReelNemo} durationInFrames={DURACION_NEMO} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventosJapon2" component={ReelInventosJapon2} durationInFrames={DURACION_INVENTOS2} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventosJapon3" component={ReelInventosJapon3} durationInFrames={DURACION_INVENTOS3} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventosJapon4" component={ReelInventosJapon4} durationInFrames={DURACION_INVENTOS4} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventosJapon5" component={ReelInventosJapon5} durationInFrames={DURACION_INVENTOS5} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventosJapon6" component={ReelInventosJapon6} durationInFrames={DURACION_INVENTOS6} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventosJapon7" component={ReelInventosJapon7} durationInFrames={DURACION_INVENTOS7} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventosJapon8" component={ReelInventosJapon8} durationInFrames={DURACION_INVENTOS8} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventosJapon9" component={ReelInventosJapon9} durationInFrames={DURACION_INVENTOS9} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventosJapon10" component={ReelInventosJapon10} durationInFrames={DURACION_INVENTOS10} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventosJapon11" component={ReelInventosJapon11} durationInFrames={DURACION_INVENTOS11} fps={FPS} width={1080} height={1920} />
      <Composition id="ReelInventosJapon12" component={ReelInventosJapon12} durationInFrames={DURACION_INVENTOS12} fps={FPS} width={1080} height={1920} />
      <Composition id="MuestrarioMotion" component={MuestrarioMotion} durationInFrames={DURACION_MUESTRARIO_MOTION} fps={FPS} width={1080} height={1920} />
      {Object.entries({ ...IMAGENES_FB, ...PREGUNTAS_FB, ...ACTUALIDAD_FB }).map(([id, C]) => (
        <Still key={id} id={id} component={C} width={ANCHO_FB} height={ALTO_FB} />
      ))}
      <Composition id="ReelPapel" component={ReelPapel} durationInFrames={DURACION_PAPEL} fps={FPS} width={1080} height={1920} />
      <Composition id="MuestrasEstilos" component={MuestrasEstilos} durationInFrames={MUESTRAS_ESTILOS * 30} fps={FPS} width={1080} height={1920} />
      <Composition id="MuestrasMapas" component={MuestrasMapas} durationInFrames={MUESTRAS * 30} fps={FPS} width={1080} height={1920} />
      <Composition id="MuestrasRealistas" component={MuestrasRealistas} durationInFrames={MUESTRAS_REALISTAS} fps={FPS} width={1080} height={1920} />
      <Composition id="MuestraDeshielo" component={MuestraDeshielo} durationInFrames={180} fps={FPS} width={1080} height={1920} />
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
      <Composition
        id="MuestrarioSonidos"
        component={Muestrario}
        durationInFrames={DURACION_MUESTRARIO}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition id="AvatarDemo" component={AvatarDemo} durationInFrames={DURACION_AVATAR_DEMO} fps={30} width={1080} height={1920} />
      <Composition id="ReelPiramides" component={ReelPiramides} durationInFrames={DURACION_PIRAMIDES} fps={30} width={1080} height={1920} />
      <Composition id="ReelApolo" component={ReelApolo} durationInFrames={DURACION_APOLO} fps={30} width={1080} height={1920} />
      <Composition id="ReelVasa" component={ReelVasa} durationInFrames={DURACION_VASA} fps={30} width={1080} height={1920} />
      <Composition id="ReelApolo13" component={ReelApolo13} durationInFrames={DURACION_APOLO13} fps={30} width={1080} height={1920} />
      <Composition id="ReelVoyager" component={ReelVoyager} durationInFrames={DURACION_VOYAGER} fps={30} width={1080} height={1920} />
      <Composition id="ReelWebb" component={ReelWebb} durationInFrames={DURACION_WEBB} fps={30} width={1080} height={1920} />
      <Composition id="ReelMarte7" component={ReelMarte7} durationInFrames={DURACION_MARTE7} fps={30} width={1080} height={1920} />
      <Composition id="ReelEstacion" component={ReelEstacion} durationInFrames={DURACION_ESTACION} fps={30} width={1080} height={1920} />
      <Composition id="ReelLaika" component={ReelLaika} durationInFrames={DURACION_LAIKA} fps={30} width={1080} height={1920} />
      <Composition id="ReelHubble" component={ReelHubble} durationInFrames={DURACION_HUBBLE} fps={30} width={1080} height={1920} />
      <Composition id="ReelMuelas6" component={ReelMuelas6} durationInFrames={EP6.duracion} fps={30} width={1080} height={1920} />
      <Composition id="Volviste" component={Volviste} durationInFrames={DURACION_VOLVISTE} fps={30} width={1080} height={1920} />
      <Composition id="ReelMuelas5" component={ReelMuelas5} durationInFrames={EP5.duracion} fps={30} width={1080} height={1920} />
      <Composition id="ReelMuelas4" component={ReelMuelas4} durationInFrames={EP4.duracion} fps={30} width={1080} height={1920} />
      <Composition id="ReelMuelas3" component={ReelMuelas3} durationInFrames={EP3.duracion} fps={30} width={1080} height={1920} />
      <Composition id="ReelMuelas2" component={ReelMuelas2} durationInFrames={EP2.duracion} fps={30} width={1080} height={1920} />
      <Composition id="ReelMuelas" component={ReelMuelas} durationInFrames={DURACION_BOCADOS} fps={30} width={1080} height={1920} />
      <Composition id="ReelBocados" component={ReelBocados} durationInFrames={DURACION_BOCADOS} fps={30} width={1080} height={1920} />
      <Composition id="ReelMordida" component={ReelMordida} durationInFrames={EPISODIO_1.duracion} fps={30} width={1080} height={1920} />
      <Composition id="ReelMordida2" component={ReelMordida2} durationInFrames={EPISODIO_2.duracion} fps={30} width={1080} height={1920} />
    </>
  );
};
