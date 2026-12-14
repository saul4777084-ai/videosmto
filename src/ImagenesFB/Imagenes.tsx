import React from "react";
import { AbsoluteFill } from "remotion";
import { LonLat } from "../comun/Globo";
import { CamaraT, Tierra } from "../comun/Tierra";
import { Caja, Ciudad, Creditos, FlechaG, NARANJA, Paises, Rotulo, Titular, Linea, Zona } from "../comun/PiezasNapoleon";
import { BRITANIA, L as LR, TRAJANO } from "../Roma/Ilustraciones";
import { ESCANDINAVIA, L as LV, R_GROEN, R_ISLANDIA, R_LEIF, R_LINDIS, R_NORMANDIA, R_RUS, R_SEVILLA } from "../Vikingos/Ilustraciones";
import { L as LM, R_IDA, R_VUELTA_MAR, R_VUELTA_TIERRA } from "../MarcoPolo/Ilustraciones";
import { L as LO, MAXIMO } from "../Otomanos/Ilustraciones";
import { E1279 } from "../Mongoles/Ilustraciones";

// Imágenes fijas para Facebook (4:5, 1080×1350) con el mismo mapa dibujado de los vídeos (aspecto de Napoleón).
// El motor «Tierra» dibuja a 1080×1920: lo subimos 285 px para quedarnos con la franja central.
export const ANCHO_FB = 1080;
export const ALTO_FB = 1350;
export const DESPLAZ = (1920 - ALTO_FB) / 2; // 285
export const F = 400; // todo ya aparecido
const ORO = "#f2c230";
const NARANJA_CAJA = "#d9773a";
const VERDE_CAJA = "#156e46";

// cámara plana: y = altura (en la lámina de 1350) del punto central
export const C = (lon: number, lat: number, zoom: number, y = 700): CamaraT => ({ lon, lat, zoom, y: y + DESPLAZ, plana: true });

type Fuentes = React.ComponentProps<typeof Tierra>["fuentes"];
export type TrazoFB = Parameters<NonNullable<React.ComponentProps<typeof Tierra>["children"]>>[1];
export const Lamina: React.FC<{ cam: CamaraT; mapa: (trazo: TrazoFB) => React.ReactNode; children: React.ReactNode; fuentes?: Fuentes; fronteras?: number; banda?: number }> = ({
  cam,
  mapa,
  children,
  fuentes = ["mundo", "europa", "asia"],
  fronteras = 0,
  banda = 30,
}) => (
  <AbsoluteFill style={{ background: "#1f5f9e", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -DESPLAZ, width: 1080, height: 1920 }}>
      <Tierra estilo="dibujo" fronteras={fronteras} fuentes={fuentes} camara={cam} f={F}>
        {(_p, trazo) => <>{mapa(trazo)}</>}
      </Tierra>
    </div>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
    <AbsoluteFill style={{ background: `linear-gradient(rgba(6,16,34,0.85) 0%, rgba(6,16,34,0.45) ${banda * 0.7}%, rgba(0,0,0,0) ${banda}%)` }} />
    {children}
    <Creditos />
  </AbsoluteFill>
);

const capa = (poligono: LonLat[], color = NARANJA, opacidad?: number) => ({ poligono, color, opacidad });

// ---------- 1. El Imperio romano en su máximo (117 d. C.) ----------
export const FBRoma: React.FC = () => {
  const cam = C(17, 41, 1.8, 740);
  return (
    <Lamina
      cam={cam}
      mapa={(trazo) => (
        <>
          <Zona trazo={trazo} cam={cam} capas={[capa(TRAJANO), capa(BRITANIA)]} />
          <Ciudad cam={cam} ll={LR.roma} nombre="Roma" f={F} inicio={0} lado="der" tam={34} />
          <Ciudad cam={cam} ll={LR.constantinopla} nombre="Constantinopla" f={F} inicio={0} lado="der" tam={26} />
          <Ciudad cam={cam} ll={LR.alejandria} nombre="Alejandría" f={F} inicio={0} lado="izq" tam={26} />
          <Ciudad cam={cam} ll={LR.londinium} nombre="Londinium" f={F} inicio={0} lado="der" tam={26} />
          <Ciudad cam={cam} ll={LR.cartago} nombre="Cartago" f={F} inicio={0} lado="izq" tam={26} />
          <Rotulo cam={cam} ll={[3, 46.5]} texto="Galia" f={F} inicio={0} tam={40} />
          <Rotulo cam={cam} ll={[-4, 40]} texto="Hispania" f={F} inicio={0} tam={40} />
        </>
      )}
    >
      <Titular f={F} inicio={0} texto="EL IMPERIO ROMANO" y={44} tam={78} />
      <Linea f={F} inicio={0} texto="en su máximo · año 117" y={140} tam={40} />
      <Caja f={F} inicio={0} texto="≈ 5 millones de km²" y={1110} fondo={NARANJA_CAJA} tam={50} giro={-2} />
      <Caja f={F} inicio={0} texto="¿Hasta dónde llegó tu país? Comenta 👇" y={1230} tam={32} />
    </Lamina>
  );
};

// ---------- 2. Hasta dónde llegaron los vikingos ----------
export const FBVikingos: React.FC = () => {
  const cam = C(-19, 53, 1.12, 700);
  const rutas = [R_LINDIS, R_NORMANDIA, R_SEVILLA, R_RUS, R_ISLANDIA, R_GROEN, R_LEIF];
  return (
    <Lamina
      cam={cam}
      mapa={(trazo) => (
        <>
          <Paises trazo={trazo} nombres={ESCANDINAVIA} color={NARANJA} f={F} inicio={0} />
          {rutas.map((r, i) => (
            <FlechaG key={i} cam={cam} ruta={r} t={1} color={ORO} grosor={8} />
          ))}
          <Ciudad cam={cam} ll={LV.lindisfarne} nombre="Lindisfarne · 793" f={F} inicio={0} lado="izq" tam={22} />
          <Ciudad cam={cam} ll={LV.sevilla} nombre="Sevilla · 844" f={F} inicio={0} lado="der" tam={22} />
          <Ciudad cam={cam} ll={LV.kiev} nombre="Kiev" f={F} inicio={0} lado="der" tam={22} />
          <Ciudad cam={cam} ll={LV.constantinopla} nombre="Constantinopla" f={F} inicio={0} lado="izq" tam={22} />
          <Ciudad cam={cam} ll={LV.reikiavik} nombre="Islandia · 874" f={F} inicio={0} lado="der" tam={22} />
          <Ciudad cam={cam} ll={LV.brattahlid} nombre="Groenlandia · 985" f={F} inicio={0} lado="der" tam={22} />
          <Ciudad cam={cam} ll={LV.vinland} nombre="América · año 1000" f={F} inicio={0} lado="der" tam={22} />
        </>
      )}
    >
      <Titular f={F} inicio={0} texto={"HASTA DÓNDE\nLLEGARON LOS VIKINGOS"} y={36} tam={70} />
      <Caja f={F} inicio={0} texto="500 años antes que Colón" y={1120} fondo={NARANJA_CAJA} tam={46} giro={-2} />
      <Caja f={F} inicio={0} texto="¿Lo sabías? Comenta 👇" y={1230} tam={32} />
    </Lamina>
  );
};

// ---------- 3. El viaje de Marco Polo ----------
export const FBMarcoPolo: React.FC = () => {
  const cam = C(66, 33, 1.06, 700);
  return (
    <Lamina
      cam={cam}
      mapa={(trazo) => (
        <>
          <Zona trazo={trazo} cam={cam} capas={[capa(E1279, NARANJA, 0.4)]} />
          <FlechaG cam={cam} ruta={R_IDA} t={1} color={ORO} grosor={9} />
          <FlechaG cam={cam} ruta={[...R_VUELTA_MAR, ...R_VUELTA_TIERRA.slice(1)]} t={1} color="#9fd0ff" grosor={9} />
          <Ciudad cam={cam} ll={LM.venecia} nombre="Venecia" f={F} inicio={0} lado="der" tam={26} />
          <Ciudad cam={cam} ll={LM.acre} nombre="Acre" f={F} inicio={0} lado="izq" tam={22} />
          <Ciudad cam={cam} ll={LM.ormuz} nombre="Ormuz" f={F} inicio={0} lado="izq" tam={22} />
          <Ciudad cam={cam} ll={LM.kasgar} nombre="Kasgar" f={F} inicio={0} lado="der" tam={22} />
          <Ciudad cam={cam} ll={LM.pekin} nombre="Pekín" f={F} inicio={0} lado="izq" tam={26} />
          <Ciudad cam={cam} ll={LM.quanzhou} nombre="Quanzhou" f={F} inicio={0} lado="izq" tam={22} />
          <Rotulo cam={cam} ll={[100, 47]} texto="Imperio mongol" f={F} inicio={0} tam={34} />
        </>
      )}
    >
      <Titular f={F} inicio={0} texto="EL VIAJE DE MARCO POLO" y={44} tam={64} />
      <Linea f={F} inicio={0} texto="1271 – 1295 · 24 años fuera de casa" y={132} tam={36} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1078, display: "flex", justifyContent: "center", gap: 18 }}>
        {[
          ["Ida por tierra", ORO],
          ["Vuelta por mar", "#9fd0ff"],
        ].map(([t, c]) => (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 10, background: "#0f2a4a", border: "3px solid rgba(255,255,255,0.85)", borderRadius: 999, padding: "8px 22px", fontFamily: "system-ui, sans-serif", fontWeight: 900, fontSize: 30, color: "#fff", textTransform: "uppercase" }}>
            <span style={{ width: 34, height: 8, borderRadius: 4, background: c }} />
            {t}
          </div>
        ))}
      </div>
      <Caja f={F} inicio={0} texto="¿Qué viaje quieres ver? Comenta 👇" y={1230} tam={32} />
    </Lamina>
  );
};

// ---------- 4. El Imperio otomano en su máximo ----------
export const FBOtomanos: React.FC = () => {
  const cam = C(25, 37, 2.15, 720);
  return (
    <Lamina
      cam={cam}
      mapa={(trazo) => (
        <>
          <Zona trazo={trazo} cam={cam} capas={MAXIMO.map((p) => capa(p))} />
          <Ciudad cam={cam} ll={LO.estambul} nombre="Estambul" f={F} inicio={0} lado="der" tam={32} />
          <Ciudad cam={cam} ll={LO.viena} nombre="Viena" f={F} inicio={0} lado="izq" tam={26} salvada={0} />
          <Ciudad cam={cam} ll={LO.cairo} nombre="El Cairo" f={F} inicio={0} lado="izq" tam={26} />
          <Ciudad cam={cam} ll={LO.meca} nombre="La Meca" f={F} inicio={0} lado="der" tam={26} />
          <Ciudad cam={cam} ll={[44.4, 33.3]} nombre="Bagdad" f={F} inicio={0} lado="der" tam={24} />
          <Ciudad cam={cam} ll={[3.06, 36.75]} nombre="Argel" f={F} inicio={0} lado="der" tam={24} />
        </>
      )}
    >
      <Titular f={F} inicio={0} texto="EL IMPERIO OTOMANO" y={44} tam={74} />
      <Linea f={F} inicio={0} texto="1299 – 1922 · tres continentes" y={140} tam={40} />
      <Caja f={F} inicio={0} texto="+5 millones de km²" y={1120} fondo={VERDE_CAJA} tam={48} giro={-2} />
      <Caja f={F} inicio={0} texto="¿Qué imperio quieres ver? Comenta 👇" y={1230} tam={32} />
    </Lamina>
  );
};

export const IMAGENES_FB = { FBRoma, FBVikingos, FBMarcoPolo, FBOtomanos };
