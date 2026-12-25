"use client";

import { AdaptiveDpr, PerformanceMonitor, useEnvironment } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RefObject, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ActivityName, Chapter, chapters, Finish, ModelName, plan } from "../content";
import { Frame, frameOf, Shot, shotAt } from "./filmShot";
import Phone from "./Phone";
import { poseAt, presence } from "./poses";
import { ScreenState } from "./screen";

export type StageProps = {
  finish: Finish;
  shown: ActivityName[];
  model: ModelName;
  chapter: Chapter;
  position: RefObject<number>; // Exact scroll position in chapters
  zoom: RefObject<number>; // Position in the list of lenses
  spin: RefObject<{ angle: number; held: boolean }>; // Rotation from dragging, in radians
  film: RefObject<number>; // Seconds the camera film has played
};

const { clamp, damp, lerp } = THREE.MathUtils;
const EYE = 9; // Distance of the camera
const TURN = Math.PI * 2;
const OPEN = 3.2; // Seconds until the camera film shows all parts
const MAX_LAG = 1.2; // Chapters the phone may trail behind, so it is there soon after a long jump

/** Fine dust that drifts through the light. */
function Dust({ count = 90 }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const positions = Float32Array.from({ length: count * 3 }, (_, i) => (Math.random() - 0.5) * [9, 5.4, 4][i % 3]);
    return new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(positions, 3));
  }, [count]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    const t = performance.now() / 1000;
    points.current?.rotation.set(Math.sin(t * 0.05) * 0.1, t * 0.018, 0);
    points.current?.position.set(0, Math.sin(t * 0.11) * 0.25, 0);
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial size={0.016} color="#fff" transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function Scene({ finish, shown, model, position, zoom, spin, film }: StageProps) {
  const scene = useThree((state) => state.scene);
  const light = useEnvironment({ files: "/models/studio.hdr" });

  const phone = useRef<THREE.Group>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const charge = useRef<THREE.PointLight>(null);
  const current = useRef<number | null>(null); // Smoothed chapter position
  const turn = useRef(0); // Smoothed drag rotation
  const size6 = useRef(1); // Pro is a little smaller than Pro Max
  const pointer = useRef({ x: 0, y: 0 });
  const arrival = useRef(0); // 0 to 1 while the phone turns in for the first time
  const shot = useRef<Shot>({ position: new THREE.Vector3(), rotation: new THREE.Quaternion(), spread: 0.3 });
  const near = useRef(0); // The flight, for the materials
  const filmTime = useRef(0); // The moment of the camera film the phone stands in for
  const filmBox = useRef({ width: 0, height: 0, rect: new DOMRect() });
  const screen = useRef<ScreenState>({ mode: "lock", shown, zoom: 1 });

  // Before the effects of the phone, which passes this light on to some of its parts
  useLayoutEffect(() => {
    scene.environment = light;
    scene.environmentIntensity = 1.4;
    return () => {
      scene.environment = null;
    };
  }, [scene, light]);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      pointer.current = { x: event.clientX / innerWidth - 0.5, y: event.clientY / innerHeight - 0.5 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame(({ size, camera }, rawDelta) => {
    const group = phone.current;
    if (!group) return;
    const delta = Math.min(rawDelta, 0.1);
    const time = performance.now() / 1000; // The scene clock starts again after every pause
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (current.current === null || still) current.current = position.current;
    if (still) arrival.current = 1;
    current.current = clamp(current.current, position.current - MAX_LAG, position.current + MAX_LAG);
    current.current = damp(current.current, position.current, 5.5, delta);

    const now = current.current;
    const aspect = size.width / size.height;
    const narrow = aspect < 0.95;
    // Tablets show less of the scene, so the phone moves closer to the middle
    const squeeze = narrow ? 1 : Math.min(1, aspect / 1.7);
    // Low windows need more of their height for the header and the controls
    const low = clamp(size.height / 780, 0.8, 1);
    const charging = presence(now, "battery");
    const fit = narrow ? lerp(1, low, charging) : Math.max(squeeze, 0.75) * low;
    const pose = poseAt(now, narrow);
    // 1 when the phone is where the camera film starts. Nothing may sway there.
    const flight = presence(now, "camera");
    near.current = flight;

    // It can be turned in the battery scene and with the finishes. In the first it comes back to show its
    // display, in the second it keeps turning by itself until somebody takes it.
    const turning = charging + presence(now, "finishes");
    if (!spin.current.held && !still) spin.current.angle += delta * 0.32 * (turning - charging);
    if (!spin.current.held) spin.current.angle = damp(spin.current.angle, 0, 2.2 * charging, delta);
    turn.current = damp(turn.current, spin.current.angle, 8, delta);
    // Full turns are forgotten while nobody can tell, or the phone would unwind them all later
    if (turning > 0.999 && Math.abs(spin.current.angle) > Math.PI) {
      const full = Math.sign(spin.current.angle) * TURN;
      spin.current.angle -= full;
      turn.current -= full;
    }

    // The first move: out of the dark, half a turn, then it settles
    arrival.current = damp(arrival.current, 1, 1.9, delta);
    const entering = 1 - arrival.current;
    const drift = still ? 0 : 1 - flight;
    const steady = 1 - 0.65 * presence(now, "zoom"); // The camera picture moves less

    group.position.set(
      pose.position[0] * squeeze,
      pose.position[1] + (narrow ? (1 - fit) * 0.75 : 0) + Math.sin(time * 0.9) * 0.035 * drift * steady - entering * 1.6,
      pose.position[2]
    );
    group.rotation.set(
      pose.rotation[0] + Math.sin(time * 0.7) * 0.018 * drift * steady + pointer.current.y * 0.12 * drift,
      pose.rotation[1] + turn.current * turning + Math.sin(time * 0.5) * 0.05 * drift * steady + pointer.current.x * 0.24 * drift * steady + entering * 2.6,
      pose.rotation[2] + Math.sin(time * 0.6 + 1) * 0.012 * drift * steady
    );
    size6.current = damp(size6.current, model === "pro" ? 0.918 : 1, 6, delta);
    const chosen = THREE.MathUtils.lerp(1, size6.current, presence(now, "buy"));
    group.scale.setScalar(pose.scale * chosen * fit);

    // The flight to the camera ends exactly on the picture the film starts with. Coming back it starts from
    // where the film is, so both cuts are invisible.
    const lens = camera as THREE.PerspectiveCamera;
    const top = Math.tan(THREE.MathUtils.degToRad(lens.fov / 2));
    const frame: Frame = { left: -top * aspect, right: top * aspect, top, bottom: -top };
    if (flight > 0) {
      const box = filmBox.current;
      if (box.width !== size.width || box.height !== size.height) {
        const rect = document.querySelector("#camera .ip18-film-box")?.getBoundingClientRect();
        if (rect) filmBox.current = { width: size.width, height: size.height, rect };
      }
      // Ahead with the film at once, the stage may have slept behind it. Back to its start in a calm move.
      const played = still ? OPEN : Math.min(film.current, OPEN);
      filmTime.current = played >= filmTime.current ? played : damp(filmTime.current, played, 3, delta);
      shotAt(filmTime.current, shot.current);
      const goal = shot.current;
      const from = EYE - group.position.z;
      const to = -goal.position.z;
      // Sizes and distances grow by factors, so the speed looks even
      const distance = Math.exp(lerp(Math.log(from), Math.log(to), flight));
      group.position.set(
        lerp(group.position.x / from, goal.position.x / to, flight) * distance,
        lerp(group.position.y / from, goal.position.y / to, flight) * distance,
        EYE - distance
      );
      group.quaternion.slerp(goal.rotation, flight);
      group.scale.setScalar(Math.exp(lerp(Math.log(group.scale.x), 0, flight)));
      const target = frameOf(filmBox.current.rect, size.width, size.height, goal.spread);
      for (const side of ["left", "right", "top", "bottom"] as const) frame[side] = lerp(frame[side], target[side], flight);
    }
    const n = lens.near;
    lens.projectionMatrix.makePerspective(frame.left * n, frame.right * n, frame.top * n, frame.bottom * n, n, lens.far, lens.coordinateSystem);
    lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();

    // Light travels around the phone, so its edges never stop shimmering
    const sweep = still ? 0 : Math.sin(time * 0.35) * 0.55;
    scene.environmentRotation.set(0, sweep, Math.sin(time * 0.27) * 0.12 * drift);
    key.current?.position.set(-3 + sweep * 3, 4, 5);
    if (charge.current) charge.current.intensity = 26 * charging * (0.85 + 0.15 * Math.sin(time * 1.7) * drift);

    const state = screen.current;
    state.shown = shown;
    state.zoom = zoom.current;
    const display = chapters[Math.round(now)];
    state.mode = display === "zoom" || display === "aperture" ? "viewfinder" : display === "battery" || display === "chip" ? "charging" : "lock";
  });

  return (
    <>
      <group ref={phone}>
        <Phone finish={finish} screen={screen} near={near} />
      </group>
      <directionalLight ref={key} intensity={1.5} />
      <pointLight ref={charge} position={[1.6, -1.2, 2.4]} color="#4be08a" intensity={0} />
      <Dust />
    </>
  );
}

/** Stops rendering while the canvas is covered by a film or the tab is in the background. */
function useStageActive(chapter: Chapter) {
  const [active, setActive] = useState(true);
  useEffect(() => {
    let timer = 0;
    const update = () => {
      clearTimeout(timer);
      if (document.hidden) setActive(false);
      else if (!plan[chapter].covers) setActive(true);
      else timer = window.setTimeout(() => setActive(false), 1000); // The film has to appear first
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [chapter]);
  return active;
}

/** The single 3D canvas of the page, fixed between the big titles and the text. */
export default function Stage(props: StageProps) {
  const active = useStageActive(props.chapter);
  const [quality, setQuality] = useState(1.75);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, quality]}
      camera={{ position: [0, 0, EYE], fov: 30 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.AgXToneMapping, toneMappingExposure: 1.55, powerPreference: "high-performance" }}
    >
      <PerformanceMonitor onDecline={() => setQuality(1.25)} flipflops={2} onFallback={() => setQuality(1)} />
      <AdaptiveDpr />
      <Suspense fallback={null}>
        <Scene {...props} />
      </Suspense>
    </Canvas>
  );
}
