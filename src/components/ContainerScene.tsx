"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

export type SceneState = { progress: number; pointerX: number; pointerY: number };

// Real 20 ft ISO container proportions (6.06 × 2.59 × 2.44 m) scaled down.
const L = 4.6, H = 1.97, D = 1.85;
// @react-three/fiber still creates a THREE.Clock internally, and newer three.js prints a
// deprecation notice for it on every page load. It is harmless, so we silence only that line.
if (typeof window !== "undefined") {
  const w = window as unknown as { __cpWarnPatched?: boolean };
  if (!w.__cpWarnPatched) {
    w.__cpWarnPatched = true;
    const warn = console.warn.bind(console);
    console.warn = (...args: unknown[]) => {
      if (typeof args[0] === "string" && args[0].includes("THREE.Clock")) return;
      warn(...args);
    };
  }
}

const WHITE = new THREE.Color("#ECE8DF");
const NAVY = new THREE.Color("#13284D");
const IVORY = new THREE.Color("#F7F1E5");

/** Trapezoid corrugation profile extruded into a panel (like real container side walls). */
function corrugatedPanel(width: number, height: number, pitch: number, depth: number) {
  const s = new THREE.Shape();
  const n = Math.round(width / pitch);
  const p = width / n;
  const flat = p * 0.32, slope = p * 0.18;
  s.moveTo(-width / 2, 0);
  for (let i = 0; i < n; i++) {
    const x = -width / 2 + i * p;
    s.lineTo(x + flat, 0);
    s.lineTo(x + flat + slope, depth);
    s.lineTo(x + flat * 2 + slope, depth);
    s.lineTo(x + p, 0);
  }
  s.lineTo(width / 2, -0.012);
  s.lineTo(-width / 2, -0.012);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: height, bevelEnabled: false, steps: 1 });
  g.translate(0, 0, -height / 2);
  g.computeVertexNormals();
  return g;
}

function textTexture(lines: { text: string; font: string; y: number; alpha?: number; color?: string }[], w = 1024, h = 512) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  for (const l of lines) {
    g.globalAlpha = l.alpha ?? 1;
    g.fillStyle = l.color ?? "#FAF6EC";
    g.font = l.font;
    g.textBaseline = "middle";
    g.fillText(l.text, 40, l.y);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function Container({ state }: { state: React.RefObject<SceneState> }) {
  const group = useRef<THREE.Group>(null);
  const tmp = useMemo(() => new THREE.Color(), []);

  const mats = useMemo(() => {
    const body = new THREE.MeshPhysicalMaterial({ color: WHITE, roughness: 0.42, metalness: 0.35, clearcoat: 0.35, clearcoatRoughness: 0.35 });
    const frame = new THREE.MeshPhysicalMaterial({ color: WHITE.clone().multiplyScalar(0.86), roughness: 0.5, metalness: 0.45, clearcoat: 0.2 });
    const steel = new THREE.MeshStandardMaterial({ color: "#9AA3B2", roughness: 0.28, metalness: 0.95 });
    const dark = new THREE.MeshStandardMaterial({ color: "#1A2234", roughness: 0.6, metalness: 0.5 });
    const rubber = new THREE.MeshStandardMaterial({ color: "#111318", roughness: 0.9 });
    return { body, frame, steel, dark, rubber };
  }, []);

  const geo = useMemo(() => ({
    side: corrugatedPanel(L - 0.24, H - 0.2, 0.278, 0.045),
    end: corrugatedPanel(D - 0.2, H - 0.2, 0.278, 0.04),
    roof: corrugatedPanel(L - 0.24, D - 0.16, 0.42, 0.018),
    door: corrugatedPanel((D - 0.22) / 2, H - 0.26, 0.2, 0.025),
  }), []);

  const labels = useMemo(() => ({
    iso: textTexture([
      { text: "CPEU 120394 5", font: "700 92px Arial, sans-serif", y: 120, color: "#1A2234" },
      { text: "22G1", font: "700 92px Arial, sans-serif", y: 240, color: "#1A2234" },
      { text: "MAX GROSS 30,480 KG", font: "600 40px Arial, sans-serif", y: 350, color: "#1A2234", alpha: 0.85 },
      { text: "TARE 2,200 KG", font: "600 40px Arial, sans-serif", y: 405, color: "#1A2234", alpha: 0.85 },
    ]),
  }), []);
  // The client's real logo is printed on both long sides (so it still reads after the turn):
  // the full-colour file on the light container, the cream-wordmark file once it turns navy.
  const brand = useMemo(() => {
    const load = (src: string) => {
      const t = new THREE.TextureLoader().load(src);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
    };
    return { onLight: load("/brand/logo.png"), onNavy: load("/brand/logo-light.png") };
  }, []);
  const isoMat = useRef<THREE.MeshBasicMaterial>(null);
  const rim = useRef<THREE.DirectionalLight>(null);

  useFrame((s, dt) => {
    const p = state.current?.progress ?? 0;
    const g = group.current;
    if (!g) return;
    const t = s.clock.elapsedTime;
    // three acts: white on cream → ivory pearl on the navy panel (one slow, calm turn,
    // lit from behind so its edges catch the light) → navy on cream.
    // The container never takes the colour of the background behind it.
    const a = THREE.MathUtils.smoothstep(p, 0.26, 0.36); // navy panel arrives
    const b = THREE.MathUtils.smoothstep(p, 0.6, 0.7); // navy panel leaves
    const act2 = a * (1 - b);
    const turn = THREE.MathUtils.smoothstep(p, 0.3, 0.64) * Math.PI;
    const targetY = -0.62 + p * 1.7 + turn + (state.current?.pointerX ?? 0) * 0.16;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 3, dt);
    g.rotation.z = Math.sin(t * 0.7) * 0.018 + (state.current?.pointerY ?? 0) * 0.02;
    g.rotation.x = 0.1 + Math.sin(t * 0.5) * 0.01;
    g.position.y = Math.sin(t * 0.8) * 0.05;

    tmp.copy(WHITE).lerp(IVORY, a).lerp(NAVY, b);
    mats.body.color.copy(tmp);
    mats.body.clearcoat = 0.35 + act2 * 0.45;
    mats.body.clearcoatRoughness = 0.35 - act2 * 0.2;
    mats.frame.color.copy(tmp).multiplyScalar(b > 0.5 ? 0.82 : 0.88);
    const show = THREE.MathUtils.smoothstep(p, 0.12, 0.26);
    brand.onLight.opacity = show * (1 - b);
    brand.onNavy.opacity = b;
    if (isoMat.current) isoMat.current.opacity = 1 - Math.max(a, b) * 0.85;
    if (rim.current) rim.current.intensity = act2 * 2.4;
  });

  const corners: [number, number, number][] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push([(x * (L - 0.12)) / 2, (y * (H - 0.1)) / 2, (z * (D - 0.12)) / 2]);
  const hookY = 2.75;

  return (
    <>
    <directionalLight ref={rim} position={[-4, 3, -6]} intensity={0} color="#DCE6FF" />
    <group ref={group}>
      {/* hook block + slings */}
      <mesh position={[0, hookY + 0.36, 0]} material={mats.dark} castShadow><boxGeometry args={[0.34, 0.44, 0.22]} /></mesh>
      <mesh position={[0, hookY + 0.36, 0.115]} material={mats.steel}><cylinderGeometry args={[0.12, 0.12, 0.02, 24]} /></mesh>
      <mesh position={[0, hookY + 0.06, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.steel}><torusGeometry args={[0.1, 0.03, 12, 24, Math.PI * 1.5]} /></mesh>
      <mesh position={[0, hookY + 2, 0]} material={mats.steel}><cylinderGeometry args={[0.018, 0.018, 3, 8]} /></mesh>
      {corners.filter(([, y]) => y > 0).map(([x, y, z], i) => {
        const a = new THREE.Vector3(0, hookY, 0);
        const b = new THREE.Vector3(x, y + 0.06, z);
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        return (
          <mesh key={i} position={mid} quaternion={q} material={mats.steel}>
            <cylinderGeometry args={[0.011, 0.011, a.distanceTo(b), 6]} />
          </mesh>
        );
      })}

      {/* corrugated walls */}
      <mesh geometry={geo.side} material={mats.body} position={[0, 0, D / 2 - 0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow />
      <group rotation={[0, Math.PI, 0]}>
        <mesh geometry={geo.side} material={mats.body} position={[0, 0, D / 2 - 0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow />
      </group>
      <group rotation={[0, -Math.PI / 2, 0]}>
        <mesh geometry={geo.end} material={mats.body} position={[0, 0, L / 2 - 0.05]} rotation={[Math.PI / 2, 0, 0]} />
      </group>
      <mesh geometry={geo.roof} material={mats.body} position={[0, H / 2 - 0.05, 0]} rotation={[0, 0, 0]} />
      <mesh material={mats.body} position={[0, -H / 2 + 0.06, 0]}><boxGeometry args={[L - 0.2, 0.04, D - 0.2]} /></mesh>

      {/* frame: rails, posts, corner castings */}
      {[H / 2 - 0.04, -H / 2 + 0.06].map((y) => (
        <group key={y}>
          <mesh material={mats.frame} position={[0, y, D / 2 - 0.035]}><boxGeometry args={[L, y > 0 ? 0.08 : 0.15, 0.07]} /></mesh>
          <mesh material={mats.frame} position={[0, y, -D / 2 + 0.035]}><boxGeometry args={[L, y > 0 ? 0.08 : 0.15, 0.07]} /></mesh>
          <mesh material={mats.frame} position={[L / 2 - 0.035, y, 0]}><boxGeometry args={[0.07, y > 0 ? 0.1 : 0.16, D]} /></mesh>
          <mesh material={mats.frame} position={[-L / 2 + 0.035, y, 0]}><boxGeometry args={[0.07, y > 0 ? 0.08 : 0.15, D]} /></mesh>
        </group>
      ))}
      {[-1, 1].map((x) => [-1, 1].map((z) => (
        <mesh key={`${x}${z}`} material={mats.frame} position={[(x * (L - 0.1)) / 2, 0, (z * (D - 0.1)) / 2]}><boxGeometry args={[0.1, H, 0.1]} /></mesh>
      )))}
      {corners.map((c, i) => (
        <mesh key={i} material={mats.dark} position={c}><boxGeometry args={[0.15, 0.13, 0.15]} /></mesh>
      ))}

      {/* doors */}
      {[-1, 1].map((side) => (
        <group key={side} position={[L / 2 - 0.06, 0, (side * (D - 0.2)) / 4]}>
          <group rotation={[0, Math.PI / 2, 0]}>
            <mesh geometry={geo.door} material={mats.body} rotation={[Math.PI / 2, 0, 0]} />
          </group>
          {[-0.22, 0.22].map((z) => (
            <group key={z} position={[0.05, 0, z * ((D - 0.2) / 2) * 0.9]}>
              <mesh material={mats.steel}><cylinderGeometry args={[0.022, 0.022, H - 0.12, 12]} /></mesh>
              {[-0.55, 0.55].map((y) => (<mesh key={y} material={mats.steel} position={[0, y * (H / 2), 0]}><boxGeometry args={[0.05, 0.06, 0.07]} /></mesh>))}
              <mesh material={mats.steel} position={[0.04, -0.15, 0.06]} rotation={[0, 0, 0]}><boxGeometry args={[0.025, 0.42, 0.025]} /></mesh>
            </group>
          ))}
          {[-0.62, 0, 0.62].map((y) => (
            <mesh key={y} material={mats.dark} position={[0.03, y * (H / 2), side * ((D - 0.2) / 4) * 0.98]}><boxGeometry args={[0.04, 0.12, 0.05]} /></mesh>
          ))}
        </group>
      ))}
      <mesh material={mats.rubber} position={[L / 2 + 0.005, 0, 0]}><boxGeometry args={[0.02, H - 0.2, 0.025]} /></mesh>
      <mesh position={[L / 2 - 0.028, 0.46, (D - 0.2) / 4]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.72, 0.36]} />
        <meshBasicMaterial ref={isoMat} map={labels.iso} transparent toneMapped={false} />
      </mesh>

      {/* brand on side wall */}
      {([[0, 0.02, -D / 2 - 0.004, Math.PI], [0, 0.02, D / 2 + 0.004, 0]] as const).map(([x, y, z, ry], i) => (
        <group key={i} position={[x, y, z]} rotation={[0, ry, 0]}>
          <mesh material={brand.onLight}><planeGeometry args={[3.1, 3.1 / (1384 / 415)]} /></mesh>
          <mesh material={brand.onNavy} position={[0, 0, 0.001]}><planeGeometry args={[3.1, 3.1 / (1384 / 415)]} /></mesh>
        </group>
      ))}
    </group>
    </>
  );
}

/** Pulls the camera back on narrow (portrait) screens so the container always fits. */
function Fit() {
  const { camera, size } = useThree();
  useFrame(() => {
    const aspect = size.width / Math.max(1, size.height);
    const cam = camera as THREE.PerspectiveCamera;
    // keep the whole container (about 5.4 units wide when turned) inside the frame
    const halfH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const zWidth = 3.15 / (halfH * aspect);
    const z = Math.max(9.4, zWidth);
    // on tall phone screens sit the container lower, so the crane hook and slings
    // hang below the heading instead of crossing it
    const tall = aspect < 0.85;
    const y = tall ? 0.7 + z * halfH * 0.46 : 0.7;
    cam.position.z += (z - cam.position.z) * 0.2;
    cam.position.y += (y - cam.position.y) * 0.2;
  });
  return null;
}

export default function ContainerScene({ state }: { state: React.RefObject<SceneState> }) {
  // phones and low-power devices get a lighter renderer so scrolling stays smooth
  const [lite] = useState(() => typeof window !== "undefined" && (window.matchMedia("(max-width: 767px), (pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) <= 4));
  // only render while the hero is on screen
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} style={{ width: "100%", height: "100%" }}>
    <Canvas
      frameloop={visible ? "always" : "never"}
      dpr={lite ? [1, 1.3] : [1, 1.5]}
      camera={{ position: [0, 0.7, 9.4], fov: 34 }}
      gl={{ antialias: !lite, alpha: true, powerPreference: lite ? "default" : "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      style={{ width: "100%", height: "100%" }}
      aria-hidden="true"
      onCreated={() => {
        // tell the loader the container has drawn, so the reveal shows a finished scene
        requestAnimationFrame(() => requestAnimationFrame(() => {
          (window as unknown as { __cpSceneReady?: boolean }).__cpSceneReady = true;
          window.dispatchEvent(new Event("cp:scene-ready"));
        }));
      }}
    >
      {/* procedural studio lighting (no network requests) */}
      <Environment resolution={lite ? 64 : 256}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[10, 3, 1]} rotation={[Math.PI / 2.5, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 1, 3]} scale={[4, 6, 1]} rotation={[0, Math.PI / 3, 0]} />
        <Lightformer form="rect" intensity={1.2} position={[6, 0, 2]} scale={[4, 6, 1]} rotation={[0, -Math.PI / 3, 0]} color="#DDE6F5" />
        <Lightformer form="ring" intensity={0.8} position={[0, -3, 4]} scale={3} color="#F5EBD8" />
      </Environment>
      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 7, 6]} intensity={1.4} />
      <Fit />
      <Container state={state} />
      <ContactShadows position={[0, -1.6, 0]} opacity={0.38} scale={11} blur={2.6} far={3.2} color="#0E1E3A" resolution={lite ? 256 : 512} frames={lite ? 1 : Infinity} />
    </Canvas>
    </div>
  );
}
