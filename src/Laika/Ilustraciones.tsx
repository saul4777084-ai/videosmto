// «Laika, la perrita que viajó al espacio» en 3D (motor src/comun/Mundo3D.tsx).
// El avatar va abajo a la derecha (ReelBase): aquí no se dibuja; los rótulos van de y 480 hacia abajo y dejan libre
// la esquina x > 720, y > 1420.
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import * as THREE from "three";
import { Dibujo } from "../comun/tipos";
import { azar, Edificio, Escenario3D, lerp, lerp3, Suelo, tramo, V3 } from "../comun/Mundo3D";
import { Caja, Linea, SANS, Sello, Titular } from "../comun/PiezasNapoleon";
import { Opcion } from "../Desierto/Ilustraciones";
import { Llama, Palo, TierraCielo } from "../Apolo/Ilustraciones";
import { Espacio } from "../Apolo13/Ilustraciones";
import { Halo } from "../Marte7/Ilustraciones";
import type { Escenario, Ilustracion } from "./escenas";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Laika ----------
// Perrita blanca con manchas pardas en la cabeza y las orejas tiesas. Origen en el suelo, mira hacia +z.
type PropsPerro = { pos?: V3; rot?: V3; escala?: number; f?: number; anda?: number; cola?: number; tumbada?: number; tiembla?: number; mira?: number; arnes?: boolean; bronce?: boolean };
const Laika: React.FC<PropsPerro> = ({ pos = [0, 0, 0], rot = [0, 0, 0], escala = 1, f = 0, anda = 0, cola = 1, tumbada = 0, tiembla = 0, mira = 0, arnes = false, bronce = false }) => {
  const blanco = bronce ? "#8a6a3a" : "#f1ece3";
  const pardo = bronce ? "#6e5129" : "#9a6a3e";
  const oscuro = bronce ? "#3a2a14" : "#2a1d14";
  const met = bronce ? 0.8 : 0;
  const rug = bronce ? 0.35 : 0.85;
  const paso = Math.sin(f * 0.35) * 0.5 * anda;
  const temblor = Math.sin(f * 2.1) * 0.02 * tiembla;
  const alto = lerp(0.34, 0.16, tumbada);
  const pata = (x: number, z: number, fase: number) => (
    <group position={[x, alto, z]} rotation={[lerp(paso * fase, z > 0 ? -1.4 : 1.4, tumbada), 0, 0]}>
      <mesh position={[0, -0.17, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.04, 0.36, 10]} />
        <meshStandardMaterial color={blanco} roughness={rug} metalness={met} />
      </mesh>
    </group>
  );
  return (
    <group position={pos} rotation={rot} scale={escala}>
      <group position={[temblor, 0, 0]}>
        {/* cuerpo */}
        <mesh position={[0, alto + 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1 + Math.sin(f * 0.15) * 0.02]} castShadow>
          <capsuleGeometry args={[0.17, 0.55, 8, 18]} />
          <meshStandardMaterial color={blanco} roughness={rug} metalness={met} />
        </mesh>
        {arnes && (
          <mesh position={[0, alto + 0.1, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.175, 0.175, 0.28, 18]} />
            <meshStandardMaterial color="#6b6f4a" roughness={0.9} />
          </mesh>
        )}
        {pata(-0.09, 0.26, 1)}
        {pata(0.09, 0.26, -1)}
        {pata(-0.09, -0.24, -1)}
        {pata(0.09, -0.24, 1)}
        {/* cola enroscada que se mueve */}
        <group position={[0, alto + 0.2, -0.38]} rotation={[0.6, Math.sin(f * 0.5) * 0.6 * cola, 0]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.09, 0.035, 8, 16, Math.PI * 1.3]} />
            <meshStandardMaterial color={blanco} roughness={rug} metalness={met} />
          </mesh>
        </group>
        {/* cuello y cabeza */}
        <group position={[0, alto + lerp(0.32, 0.18, tumbada), 0.38]} rotation={[lerp(-0.1, 0.25, tumbada), mira, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.15, 22, 16]} />
            <meshStandardMaterial color={pardo} roughness={rug} metalness={met} />
          </mesh>
          <mesh position={[0, -0.04, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.085, 0.16, 14]} />
            <meshStandardMaterial color={blanco} roughness={rug} metalness={met} />
          </mesh>
          <mesh position={[0, -0.02, 0.225]}>
            <sphereGeometry args={[0.028, 10, 8]} />
            <meshStandardMaterial color={oscuro} roughness={0.4} metalness={met} />
          </mesh>
          {[-1, 1].map((l) => (
            <group key={l}>
              <mesh position={[l * 0.065, 0.04, 0.12]}>
                <sphereGeometry args={[0.022, 10, 8]} />
                <meshStandardMaterial color={oscuro} roughness={0.2} metalness={met} />
              </mesh>
              <mesh position={[l * 0.085, 0.17, -0.01]} rotation={[0, 0, -l * 0.25]}>
                <coneGeometry args={[0.055, 0.16, 4]} />
                <meshStandardMaterial color={pardo} roughness={rug} metalness={met} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};

// ---------- Sputnik 2 ----------
// Cono de unos 4 m: abajo la cabina presurizada de Laika, en medio la esfera de instrumentos y arriba el aparato de
// radiación solar. Origen en la base; la punta mira a +y.
const Sputnik2: React.FC<{ pos?: V3; rot?: V3; escala?: number; etapa?: boolean }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], escala = 1, etapa = true }) => {
  const metal = { color: "#d9dde2", metalness: 0.9, roughness: 0.22 };
  return (
    <group position={pos} rotation={rot} scale={escala}>
      {etapa && (
        <mesh position={[0, -3.2, 0]} castShadow>
          <cylinderGeometry args={[1.3, 1.3, 6, 32]} />
          <meshStandardMaterial color="#9aa0a6" metalness={0.6} roughness={0.45} />
        </mesh>
      )}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[1.3, 1.3, 0.1, 32]} />
        <meshStandardMaterial color="#70757b" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* cabina de Laika */}
      <mesh position={[0, 0.6, 0]} castShadow>
        <cylinderGeometry args={[0.65, 0.65, 1.0, 32]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.65, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      <mesh position={[0, 0.65, 0.655]}>
        <circleGeometry args={[0.14, 20]} />
        <meshStandardMaterial color="#1a2430" metalness={0.5} roughness={0.1} />
      </mesh>
      {/* esfera de instrumentos con sus antenas */}
      <mesh position={[0, 2.15, 0]} castShadow>
        <sphereGeometry args={[0.32, 32, 24]} />
        <meshStandardMaterial color="#eef1f4" metalness={1} roughness={0.08} />
      </mesh>
      {[0, 1, 2, 3].map((k) => {
        const a = (k / 4) * Math.PI * 2;
        return <Palo key={k} de={[Math.cos(a) * 0.3, 2.15, Math.sin(a) * 0.3]} a={[Math.cos(a) * 1.1, 1.6, Math.sin(a) * 1.1]} r={0.015} color="#c9c9c9" />;
      })}
      {/* aparato de radiación arriba */}
      <mesh position={[0, 2.9, 0]}>
        <cylinderGeometry args={[0.12, 0.25, 0.7, 20]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      {/* armazón cónico */}
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k / 6) * Math.PI * 2;
        return <Palo key={k} de={[Math.cos(a) * 1.25, 0.1, Math.sin(a) * 1.25]} a={[Math.cos(a) * 0.15, 3.6, Math.sin(a) * 0.15]} r={0.03} color="#b8bcc2" />;
      })}
    </group>
  );
};

// cohete R-7 (núcleo y 4 bloques laterales). Origen en la base, punta a +y.
const R7: React.FC<{ f: number; pos?: V3; motor?: number }> = ({ f, pos = [0, 0, 0], motor = 0 }) => (
  <group position={pos}>
    <mesh position={[0, 14, 0]} castShadow>
      <cylinderGeometry args={[1.2, 1.5, 28, 32]} />
      <meshStandardMaterial color="#d6d8d2" roughness={0.6} metalness={0.2} />
    </mesh>
    <mesh position={[0, 29.5, 0]}>
      <coneGeometry args={[1.2, 3, 32]} />
      <meshStandardMaterial color="#c9cbc5" roughness={0.6} metalness={0.2} />
    </mesh>
    {[0, 1, 2, 3].map((k) => {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      return (
        <group key={k} position={[Math.cos(a) * 2.1, 0, Math.sin(a) * 2.1]}>
          <mesh position={[0, 8, 0]} castShadow>
            <cylinderGeometry args={[0.5, 1.4, 16, 24]} />
            <meshStandardMaterial color="#c9ccc4" roughness={0.6} metalness={0.2} />
          </mesh>
          <Llama f={f + k * 7} fuerza={motor} y={0} r={1.3} largo={10} />
        </group>
      );
    })}
    <Llama f={f} fuerza={motor} y={0} r={1.4} largo={12} />
  </group>
);

// nieve que cae
const Nieve: React.FC<{ f: number; n?: number; area?: number }> = ({ f, n = 160, area = 16 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const y = 8 - ((f * 0.03 * (0.6 + azar(i) * 0.6) + azar(i + 3) * 8) % 8);
      return (
        <mesh key={i} position={[(azar(i + 1) - 0.5) * area + Math.sin(f * 0.03 + i) * 0.2, y, (azar(i + 2) - 0.5) * area]}>
          <sphereGeometry args={[0.025, 6, 4]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      );
    })}
  </group>
);
// calle de Moscú de noche, con nieve y farolas
const CalleMoscu: React.FC<{ f: number; children?: React.ReactNode; cam: V3; mira: V3 }> = ({ f, children, cam, mira }) => (
  <Escenario3D cielo={["#0a1226", "#26324d"]} niebla="#1b2438" nieblaRango={[8, 40]} camara={cam} mira={mira} fov={45} sol={{ elevacion: 35, azimut: 200 }} luz={0.35} colorLuz="#9fb4ff">
    <Suelo tipo="nieve" color="#cfd8e6" tam={80} />
    {[-14, -8, -2, 4, 10].map((z, i) => (
      <React.Fragment key={z}>
        <Edificio pos={[-5.5, 0, z]} alto={6 + azar(i) * 6} ancho={4.5} color={i % 2 ? "#6a5a52" : "#7c6b5a"} />
        <Edificio pos={[5.5, 0, z + 2]} alto={7 + azar(i + 5) * 5} ancho={4.5} color={i % 2 ? "#5c6470" : "#77695c"} />
      </React.Fragment>
    ))}
    {[-6, 2].map((z) => (
      <group key={z} position={[-2.6, 0, z]}>
        <Palo de={[0, 0, 0]} a={[0, 3.4, 0]} r={0.05} color="#2a2a2a" metal={0.3} />
        <mesh position={[0, 3.45, 0]}>
          <sphereGeometry args={[0.16, 12, 10]} />
          <meshBasicMaterial color="#ffd690" toneMapped={false} />
        </mesh>
        <pointLight position={[0, 3.3, 0]} color="#ffc070" intensity={14} distance={10} decay={1.5} />
      </group>
    ))}
    <Nieve f={f} />
    {children}
  </Escenario3D>
);

// laboratorio con la centrifugadora
const Centrifugadora: React.FC<{ f: number; vel: number }> = ({ f, vel }) => {
  const giro = vel * f * 0.25;
  return (
    <group>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.8, 1.6, 24]} />
        <meshStandardMaterial color="#5d6b5e" roughness={0.6} metalness={0.4} />
      </mesh>
      <group position={[0, 1.7, 0]} rotation={[0, giro, 0]}>
        <mesh>
          <boxGeometry args={[7, 0.25, 0.35]} />
          <meshStandardMaterial color="#8a8f84" roughness={0.5} metalness={0.6} />
        </mesh>
        <group position={[3.4, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.45, 0.45, 0.9, 20]} />
            <meshStandardMaterial color="#d9d4c4" roughness={0.5} metalness={0.3} />
          </mesh>
        </group>
        <mesh position={[-3.4, 0, 0]}>
          <boxGeometry args={[0.6, 0.6, 0.6]} />
          <meshStandardMaterial color="#4a4f48" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
};

// jaulas cada vez más pequeñas (HTML)
const Jaulas: React.FC<{ f: number; inicio: number }> = ({ f, inicio }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 34 }}>
    {[200, 150, 100].map((t, i) => {
      const o = interpolate(f, [inicio + i * 6 - 4, inicio + i * 6 + 4], [0, 1], clamp);
      return (
        <div key={t} style={{ width: t, height: t, opacity: o, transform: `scale(${0.6 + o * 0.4})`, border: "6px solid #c9cfd6", borderRadius: 10, background: "repeating-linear-gradient(90deg, transparent 0 16px, rgba(201,207,214,0.9) 16px 22px)", boxShadow: "0 10px 30px rgba(0,0,0,0.6)", display: "flex", alignItems: "flex-end", justifyContent: "center", fontSize: t * 0.45 }}>
          🐕
        </div>
      );
    })}
  </div>
);

// electrocardiograma con el pulso acelerándose (HTML)
const Pulso: React.FC<{ f: number; inicio: number; tres: number }> = ({ f, inicio, tres }) => {
  const k = interpolate(f, [inicio, tres + 10], [1, 3], clamp);
  const pts: string[] = [];
  for (let x = 0; x <= 1080; x += 6) {
    const fase = ((x / 1080) * 4 * k + f * 0.04 * k) % 1;
    let y = 0;
    if (fase > 0.4 && fase < 0.44) y = -40;
    else if (fase >= 0.44 && fase < 0.48) y = 190;
    else if (fase >= 0.48 && fase < 0.52) y = -240;
    else if (fase >= 0.52 && fase < 0.56) y = 60;
    else if (fase > 0.7 && fase < 0.8) y = -40 * Math.sin(((fase - 0.7) / 0.1) * Math.PI);
    pts.push(`${x},${960 + y}`);
  }
  const latido = Math.pow(Math.max(0, Math.sin(f * 0.18 * k)), 8);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #0b2018 0%, #020806 75%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: 20 }, (_, i) => (
          <line key={i} x1={0} y1={560 + i * 40} x2={1080} y2={560 + i * 40} stroke="rgba(60,255,140,0.08)" />
        ))}
        <polyline points={pts.join(" ")} fill="none" stroke="#3cff8c" strokeWidth={8} strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 12px #3cff8c)" }} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240, textAlign: "center", fontFamily: SANS, fontWeight: 900, color: "#ff4d5e", fontSize: 140, transform: `scale(${1 + latido * 0.15})`, textShadow: "0 0 30px rgba(255,77,94,0.6)" }}>
        ❤️ ×{k.toFixed(1).replace(".", ",")}
      </div>
    </AbsoluteFill>
  );
};

// billete de ida (HTML)
const BilleteIda: React.FC<{ f: number; inicio: number; nunca: number }> = ({ f, inicio, nunca }) => {
  const o = interpolate(f, [inicio - 8, inicio + 2], [0, 1], clamp);
  const tacha = interpolate(f, [nunca - 4, nunca + 6], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 90, top: 720, width: 900, opacity: o, transform: `rotate(-3deg) translateY(${(1 - o) * 60}px)`, fontFamily: SANS }}>
      <div style={{ background: "#f4ead3", borderRadius: 22, padding: "34px 40px", boxShadow: "0 20px 60px rgba(0,0,0,0.7)", border: "4px dashed #b89b62" }}>
        <div style={{ fontSize: 30, letterSpacing: 6, color: "#8a6a3a", fontWeight: 900 }}>BILLETE · 3/11/1957</div>
        <div style={{ fontSize: 64, fontWeight: 900, color: "#2a1d14", marginTop: 10 }}>TIERRA → ÓRBITA</div>
        <div style={{ fontSize: 34, color: "#2a1d14", marginTop: 8 }}>Pasajera: Laika 🐕</div>
        <div style={{ position: "relative", marginTop: 24, fontSize: 52, fontWeight: 900, color: "#7a7a7a" }}>
          VUELTA: —
          <div style={{ position: "absolute", left: 0, top: 30, height: 8, width: `${tacha * 60}%`, background: "#c0392b", borderRadius: 4 }} />
        </div>
      </div>
    </div>
  );
};

// periódico de la época (HTML, inventado)
const Periodico: React.FC<{ f: number; inicio: number; dias: number }> = ({ f, inicio, dias }) => {
  const o = interpolate(f, [inicio - 10, inicio + 4], [0, 1], clamp);
  const giro = interpolate(o, [0, 1], [-200, -4]);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #3a2a20 0%, #120c08 80%)" }}>
      <div style={{ position: "absolute", left: 110, top: 600, width: 860, height: 760, background: "#ece3cf", opacity: o, transform: `rotate(${giro}deg) scale(${0.4 + o * 0.6})`, boxShadow: "0 30px 80px rgba(0,0,0,0.8)", padding: 40, boxSizing: "border-box", fontFamily: "Georgia, serif", color: "#1c1712" }}>
        <div style={{ textAlign: "center", fontSize: 30, letterSpacing: 8, borderBottom: "4px double #1c1712", paddingBottom: 10 }}>NOTICIAS · NOVIEMBRE 1957</div>
        <div style={{ textAlign: "center", fontSize: 92, fontWeight: 900, lineHeight: 1, marginTop: 30 }}>¡LAIKA SIGUE VIVA!</div>
        <div style={{ textAlign: "center", fontSize: 40, marginTop: 24, fontStyle: "italic", opacity: f > dias - 6 ? 1 : 0 }}>«La perrita se encuentra bien tras varios días en órbita»</div>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ height: 14, background: "rgba(28,23,18,0.25)", marginTop: i === 0 ? 50 : 18, width: `${88 - azar(i) * 30}%` }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// termómetro (HTML)
const Termometro: React.FC<{ f: number; inicio: number; fin: number }> = ({ f, inicio, fin }) => {
  const t = interpolate(f, [inicio, fin], [15, 41], clamp);
  const lleno = (t - 0) / 50;
  return (
    <div style={{ position: "absolute", left: 90, top: 640, width: 140, height: 700 }}>
      <div style={{ position: "absolute", left: 40, top: 0, width: 60, height: 600, borderRadius: 30, background: "rgba(255,255,255,0.15)", border: "5px solid #fff", overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: 0, width: "100%", height: `${lleno * 100}%`, background: "linear-gradient(#ff3b2f, #ff8a3a)" }} />
      </div>
      <div style={{ position: "absolute", left: 15, top: 570, width: 110, height: 110, borderRadius: 55, background: "#ff3b2f", border: "5px solid #fff" }} />
      <div style={{ position: "absolute", left: 160, top: 560 - lleno * 560, fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#fff", whiteSpace: "nowrap", textShadow: "0 4px 16px #000" }}>{Math.round(t)} °C</div>
    </div>
  );
};

export const crearIlustraciones = (esc: Record<Ilustracion, Escenario>): Record<Ilustracion, Dibujo> => ({
  // 1. Gancho: Laika delante de la Tierra, con el Sputnik al fondo
  gancho: ({ f }) => {
    const e = esc.gancho;
    const t = tramo(f, 0, e.dur);
    return (
      <AbsoluteFill>
        <Espacio cam={lerp3([1.6, 0.9, 3.6], [1.2, 0.8, 3.0], t)} mira={[0, 0.45, 0]} fov={40} sol={{ elevacion: 25, azimut: 50 }}>
          <TierraCielo pos={[-1.5, -6, -12]} r={7} />
          <Sputnik2 pos={[2.6, 1.6, -9]} rot={[0.3, f * 0.01, -0.5]} escala={0.6} etapa={false} />
          <Laika f={f} rot={[0, 0.5, 0]} mira={Math.sin(f * 0.03) * 0.3} arnes />
        </Espacio>
        <Titular f={f} inicio={0} texto={"LA PRIMERA EN DAR\nLA VUELTA A LA TIERRA"} y={250} tam={74} />
        <Caja f={f} inicio={e.en("1957") - 2} texto="🐕 1957" y={470} tam={52} fondo="#7a2020" />
        <Linea f={f} inicio={e.en("perrita") - 4} texto="una perrita callejera de Moscú" y={580} tam={44} />
      </AbsoluteFill>
    );
  },

  // 2. Calles de Moscú: Laika vagando
  calles: ({ f }) => {
    const e = esc.calles;
    const t = tramo(f, 0, e.dur);
    const z = lerp(-4, 1.5, t);
    return (
      <AbsoluteFill>
        <CalleMoscu f={f} cam={[1.8, 1.1, z + 3.4]} mira={[0, 0.5, z]}>
          <Laika f={f} pos={[0, 0, z]} anda={1} />
        </CalleMoscu>
        <Titular f={f} inicio={e.en("laika") - 4} texto="LAIKA" y={500} tam={130} />
        <Caja f={f} inicio={e.en("6") - 4} texto="⚖️ unos 6 kilos" y={680} tam={46} fondo="#1b2a44" />
        <Linea f={f} inicio={e.en("calles") - 8} texto="vagaba sola por las calles de Moscú" y={1250} tam={40} />
      </AbsoluteFill>
    );
  },

  // 3. Callejeros: aguantaban hambre y frío
  callejeros: ({ f }) => {
    const e = esc.callejeros;
    const t = tramo(f, 0, e.dur);
    return (
      <AbsoluteFill>
        <CalleMoscu f={f} cam={lerp3([1.0, 1.0, 3.2], [0.7, 0.9, 2.7], t)} mira={[0, 0.35, 0]}>
          <Laika f={f} rot={[0, 0.3, 0]} tumbada={0.7} tiembla={1} cola={0.1} />
        </CalleMoscu>
        <Caja f={f} inicio={e.en("hambre") - 4} texto="🍖 aguantaban el hambre" y={520} tam={46} fondo="#7a4a22" />
        <Caja f={f} inicio={e.en("frio") - 4} texto="🥶 y el frío" y={630} tam={46} fondo="#1b4a6a" />
      </AbsoluteFill>
    );
  },

  // 4. Entrenamiento: jaulas y centrifugadora
  entreno: ({ f }) => {
    const e = esc.entreno;
    const t = tramo(f, 0, e.dur);
    const vel = interpolate(f, [e.en("maquinas") - 10, e.en("velocidad")], [0.15, 1.4], clamp);
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#2a2f2a", "#41483f"]} niebla="#30362f" nieblaRango={[15, 50]} camara={lerp3([10, 7, 14], [9, 6.5, 12.5], t)} mira={[0, 1.0, 0]} fov={45} sol={{ elevacion: 70, azimut: 30 }} luz={0.8}>
          <Suelo tipo="liso" color="#5a5f58" tam={60} />
          <Centrifugadora f={f} vel={vel} />
          <pointLight position={[0, 6, 0]} color="#fff0d0" intensity={30} distance={20} />
        </Escenario3D>
        <Titular f={f} inicio={e.en("entrenarla") - 4} texto="ENTRENAMIENTO" y={500} tam={96} />
        <Jaulas f={f} inicio={e.en("jaulas")} />
        <Caja f={f} inicio={e.en("maquinas") - 4} texto="🌀 centrifugadora" y={640} tam={44} fondo="#1b2a44" />
      </AbsoluteFill>
    );
  },

  // 5. Despegue del R-7 con el Sputnik 2
  despegue: ({ f }) => {
    const e = esc.despegue;
    const ign = e.en("sputnik") - 10;
    const sube = Math.max(0, f - ign - 20);
    const y = sube * sube * 0.004;
    const motor = interpolate(f, [ign, ign + 10], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#0d1430", "#e08a5a"]} niebla="#6a5468" nieblaRango={[60, 260]} camara={[34, 12 + y * 0.6, 60]} mira={[0, 18 + y, 0]} fov={46} sol={{ elevacion: 4, azimut: 120 }} luz={0.6}>
          <Suelo tipo="tierra" color="#8f8270" tam={400} />
          <R7 f={f} pos={[0, y, 0]} motor={motor} />
          {motor > 0 && <Halo pos={[0, y + 1, 0]} tam={40 * motor} color="#ffb060" opacidad={0.8} />}
          {Array.from({ length: 30 }, (_, i) => {
            const a = azar(i) * Math.PI * 2;
            const r = Math.min(40, (f - ign) * 0.4) * (0.4 + azar(i + 1) * 0.6);
            return f > ign ? <Halo key={i} pos={[Math.cos(a) * r, 2 + azar(i + 2) * 4, Math.sin(a) * r]} tam={14} color="#d8cfc4" opacidad={0.5} /> : null;
          })}
        </Escenario3D>
        <Titular f={f} inicio={e.en("3") - 4} texto="3 DE NOVIEMBRE DE 1957" y={490} tam={64} />
        <Caja f={f} inicio={e.en("sputnik") - 4} texto="🚀 SPUTNIK 2" y={600} tam={50} fondo="#7a2020" />
        <Linea f={f} inicio={e.en("cabina") - 4} texto="una cabina diminuta: de pie o tumbada" y={1250} tam={40} />
      </AbsoluteFill>
    );
  },

  // 6. Corazón: pulso ×3
  corazon: ({ f }) => {
    const e = esc.corazon;
    return (
      <AbsoluteFill>
        <Pulso f={f} inicio={e.en("corazon") - 6} tres={e.en("tres")} />
        <Caja f={f} inicio={e.en("corazon") - 4} texto="Su corazón en el despegue" y={500} tam={46} fondo="#5a1414" />
      </AbsoluteFill>
    );
  },

  // 7. Detalle terrible: la nave no podía volver
  detalle: ({ f }) => {
    const e = esc.detalle;
    const t = tramo(f, 0, e.dur);
    const a = 0.5 + t * 0.6;
    return (
      <AbsoluteFill>
        <Espacio cam={[Math.sin(a) * 19, 3, Math.cos(a) * 19]} mira={[0, -0.5, 0]} fov={42} sol={{ elevacion: 20, azimut: 60 }}>
          <TierraCielo pos={[0, -40, -30]} r={34} />
          <Sputnik2 pos={[0.5, -0.5, 0]} rot={[0.2, f * 0.004, -0.3]} />
        </Espacio>
        <Caja f={f} inicio={e.en("terrible") - 4} texto="⚠️ un detalle terrible" y={500} tam={46} fondo="#5a1414" />
        <Sello f={f} inicio={e.en("volver") - 4} texto={"SIN FORMA\nDE VOLVER"} x={540} y={1180} tam={64} giro={-6} color="#c0392b" />
      </AbsoluteFill>
    );
  },

  // 8. Solo ida: el billete sin vuelta
  ida: ({ f }) => {
    const e = esc.ida;
    return (
      <AbsoluteFill>
        <Espacio cam={[0, 0, 14]} mira={[0, 0, 0]} fov={42} sol={{ elevacion: 20, azimut: 60 }}>
          <TierraCielo pos={[0, -38, -30]} r={34} />
          <Sputnik2 pos={[3, 4, -10]} rot={[0.3, f * 0.004, -0.4]} escala={0.5} />
        </Espacio>
        <BilleteIda f={f} inicio={e.en("ida")} nunca={e.en("nunca")} />
        <Titular f={f} inicio={e.en("ida") - 4} texto="SOLO IDA" y={490} tam={120} />
      </AbsoluteFill>
    );
  },

  // 9. Lo que contaron los soviéticos
  mentira: ({ f }) => {
    const e = esc.mentira;
    return (
      <AbsoluteFill>
        <Periodico f={f} inicio={e.en("sovieticos")} dias={e.en("dias")} />
        <Caja f={f} inicio={e.en("anos") - 4} texto="📰 la versión oficial" y={480} tam={44} fondo="#7a2020" />
      </AbsoluteFill>
    );
  },

  // 10. La verdad: murió a las pocas horas por el calor
  verdad: ({ f }) => {
    const e = esc.verdad;
    const t = tramo(f, 0, e.dur);
    const rojo = tramo(f, e.en("calor") - 20, e.en("calor") + 20);
    return (
      <AbsoluteFill>
        <Escenario3D cielo={["#2a1410", "#3a1a12"]} niebla="#2a1410" nieblaRango={[6, 20]} camara={lerp3([2.0, 1.7, 2.9], [1.7, 1.5, 2.5], t)} mira={[-0.35, 0.15, 0]} fov={45} sol={{ elevacion: 60, azimut: 30 }} luz={0.4}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[1.4, 1.4, 2.4, 32, 1, true]} />
            <meshStandardMaterial color="#8a8f96" metalness={0.6} roughness={0.4} side={THREE.BackSide} />
          </mesh>
          <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.4, 32]} />
            <meshStandardMaterial color="#5a5048" roughness={0.9} />
          </mesh>
          <Laika f={f * 0.3} rot={[0, -0.6, 0]} tumbada={1} cola={0} arnes />
          <pointLight position={[0.5, 1.6, 0.8]} color={rojo > 0.5 ? "#ff5a2a" : "#ffd8a0"} intensity={lerp(6, 14, rojo)} distance={8} />
        </Escenario3D>
        <AbsoluteFill style={{ background: "#ff3b1f", opacity: rojo * 0.18, mixBlendMode: "screen" }} />
        <Caja f={f} inicio={e.en("2002") - 4} texto="2002: se supo la verdad" y={500} tam={46} fondo="#1b2a44" />
        <Caja f={f} inicio={e.en("horas") - 4} texto="⏱️ a las pocas horas" y={610} tam={46} fondo="#5a1414" />
        <Termometro f={f} inicio={e.en("calor") - 16} fin={e.en("cabina") + 6} />
      </AbsoluteFill>
    );
  },

  // 11. La nave se quema al volver a la atmósfera
  quema: ({ f }) => {
    const e = esc.quema;
    const t = tramo(f, 0, e.dur);
    const arde = tramo(f, e.en("quemo") - 20, e.en("quemo") + 6);
    const p: V3 = lerp3([-6, 3, 0], [4, -3, 0], t);
    return (
      <AbsoluteFill>
        <Espacio cam={[0, 2, 16]} mira={[0, -1, 0]} fov={46} sol={{ elevacion: 20, azimut: 60 }}>
          <TierraCielo pos={[0, -44, -10]} r={38} />
          <Sputnik2 pos={p} rot={[0, 0, -1.2 - t * 0.6]} escala={0.6} />
          {arde > 0 && (
            <group>
              <Halo pos={p} tam={9 * arde} color="#ff8a3a" />
              <Halo pos={p} tam={4 * arde} color="#fff2c0" />
              {Array.from({ length: 24 }, (_, i) => {
                const k = (i + 1) / 24;
                return <Halo key={i} pos={[p[0] - k * 7, p[1] + k * 4, p[2]]} tam={(1 - k) * 5 * arde} color={i % 2 ? "#ff6a2a" : "#ffc060"} opacidad={(1 - k) * 0.9} />;
              })}
            </group>
          )}
        </Espacio>
        <Caja f={f} inicio={e.en("cinco") - 4} texto="🔄 5 meses · unas 2.570 vueltas" y={500} tam={42} fondo="#1b2a44" />
        <Linea f={f} inicio={e.en("quemo") - 4} texto="14 de abril de 1958" y={1250} tam={46} />
      </AbsoluteFill>
    );
  },

  // 12. Final: el monumento de Moscú y la pregunta A / B
  final: ({ f }) => {
    const e = esc.final;
    const t = tramo(f, 0, e.dur);
    const a = -0.5 + t * 0.6;
    return (
      <AbsoluteFill>
        <CalleMoscu f={f} cam={[Math.sin(a) * 8, 2.6, Math.cos(a) * 8]} mira={[0, 4.9, 0]}>
          {/* pedestal con forma de cohete */}
          <mesh position={[0, 1.6, 0]} castShadow>
            <cylinderGeometry args={[0.35, 0.8, 3.2, 24]} />
            <meshStandardMaterial color="#6e5129" metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[0, 3.3, 0]}>
            <cylinderGeometry args={[0.6, 0.35, 0.2, 24]} />
            <meshStandardMaterial color="#6e5129" metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[1.4, 1.5, 0.3, 32]} />
            <meshStandardMaterial color="#8a8a8a" roughness={0.7} />
          </mesh>
          <Laika pos={[0, 3.4, 0]} rot={[0, 0.4, 0]} escala={1.6} cola={0} bronce />
          <pointLight position={[1.5, 2, 2.5]} color="#ffd8a0" intensity={18} distance={10} />
        </CalleMoscu>
        <Titular f={f} inicio={e.en("monumento") - 4} texto="¿HEROÍNA O VÍCTIMA?" y={490} tam={72} />
        <Opcion f={f} inicio={e.en("a")} letra="A" texto="Heroína" color="#2563eb" y={660} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 0} />
        <Opcion f={f} inicio={e.en("b")} letra="B" texto="Víctima" color="#d62828" y={800} marcada={f > e.en("comenta") && Math.floor(f / 15) % 2 === 1} />
        <Titular f={f} inicio={e.en("comenta")} texto="COMENTA A O B" y={950} tam={66} color="#ffffff" />
      </AbsoluteFill>
    );
  },
});
