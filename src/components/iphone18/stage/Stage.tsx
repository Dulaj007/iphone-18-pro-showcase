"use client";

import { AdaptiveDpr, PerformanceMonitor, useEnvironment } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RefObject, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ActivityName, chapters, Finish, ModelName } from "../content";
import Phone from "./Phone";
import { poseAt, presence } from "./poses";
import { ScreenState } from "./screen";
import useChapterPosition from "./useChapterPosition";

export type StageProps = {
  finish: Finish;
  shown: ActivityName[];
  model: ModelName;
  zoom: RefObject<number>; // Position in the list of lenses
  spin: RefObject<{ angle: number; held: boolean }>; // Rotation from dragging, in radians
};

const { clamp, damp } = THREE.MathUtils;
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

function Scene({ finish, shown, model, zoom, spin }: StageProps) {
  const position = useChapterPosition();
  const scene = useThree((state) => state.scene);
  const canvas = useThree((state) => state.gl.domElement);
  const light = useEnvironment({ files: "/models/studio.hdr" });

  const phone = useRef<THREE.Group>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const current = useRef<number | null>(null); // Smoothed chapter position
  const turn = useRef(0); // Smoothed drag rotation
  const size6 = useRef(1); // Pro is a little smaller than Pro Max
  const pointer = useRef({ x: 0, y: 0 });
  const arrival = useRef(0); // 0 to 1 while the phone turns in for the first time
  const screen = useRef<ScreenState>({ visible: true, mode: "lock", shown, zoom: 1 });

  useEffect(() => {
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

  useFrame(({ size }, rawDelta) => {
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
    const fit = narrow ? 1 : Math.max(squeeze, 0.75) * clamp(size.height / 780, 0.8, 1);
    const pose = poseAt(now, narrow);
    canvas.style.opacity = String(pose.opacity);
    group.visible = pose.opacity > 0;

    // In the finish chapter the phone turns by itself until somebody takes it
    const turning = presence(now, "finishes");
    if (!spin.current.held && turning > 0.6 && !still) spin.current.angle += delta * 0.32;
    turn.current = damp(turn.current, spin.current.angle, 8, delta);

    // The first move: out of the dark, half a turn, then it settles
    arrival.current = damp(arrival.current, 1, 1.9, delta);
    const entering = 1 - arrival.current;
    const drift = still ? 0 : 1;
    const steady = 1 - 0.65 * presence(now, "zoom"); // The camera picture moves less

    group.position.set(
      pose.position[0] * squeeze,
      pose.position[1] + Math.sin(time * 0.9) * 0.035 * drift * steady - entering * 1.6,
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

    // Light travels around the phone, so its edges never stop shimmering
    const sweep = still ? 0 : Math.sin(time * 0.35) * 0.55;
    scene.environmentRotation.set(0, sweep, Math.sin(time * 0.27) * 0.12 * drift);
    key.current?.position.set(-3 + sweep * 3, 4, 5);

    const state = screen.current;
    state.visible = pose.opacity > 0;
    state.shown = shown;
    state.zoom = zoom.current;
    const chapter = chapters[Math.round(now)];
    state.mode = chapter === "zoom" || (chapter === "aperture" && now > 2.3) ? "viewfinder" : chapter === "battery" ? "charging" : "lock";
  });

  return (
    <>
      <group ref={phone}>
        <Phone finish={finish} screen={screen} />
      </group>
      <directionalLight ref={key} intensity={1.5} />
      <Dust />
    </>
  );
}

/** Stops rendering while the canvas is covered by a film or the tab is in the background. */
function useStageActive() {
  const [active, setActive] = useState(true);
  useEffect(() => {
    const films = [...document.querySelectorAll("[data-covers-stage]")];
    const covering = new Set<Element>();
    const update = () => setActive(covering.size === 0 && !document.hidden);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, intersectionRatio }) => {
          if (intersectionRatio > 0.985) covering.add(target);
          else covering.delete(target);
        });
        update();
      },
      { threshold: [0, 0.97, 0.985, 0.99, 1] }
    );
    films.forEach((film) => observer.observe(film));
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return active;
}

/** The single 3D canvas of the page, fixed between the big titles and the text. */
export default function Stage(props: StageProps) {
  const active = useStageActive();
  const [quality, setQuality] = useState(1.75);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, quality]}
      camera={{ position: [0, 0, 9], fov: 30 }}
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
