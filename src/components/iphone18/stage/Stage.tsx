"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RefObject, Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { ActivityName, chapters, Finish } from "../content";
import Aperture from "./Aperture";
import Chip from "./Chip";
import Phone from "./Phone";
import { poseAt, presence } from "./poses";
import useChapterPosition from "./useChapterPosition";
import { ScreenMode } from "./screenTexture";

export type StageProps = {
  finish: Finish;
  aperture: number;
  shown: ActivityName[];
  spin: RefObject<number>; // Extra phone rotation from dragging, in radians
};

function Scene({ finish, aperture, shown, spin }: StageProps) {
  const invalidate = useThree((state) => state.invalidate);
  const position = useChapterPosition(invalidate);

  const phone = useRef<THREE.Group>(null);
  const lens = useRef<THREE.Group>(null);
  const chip = useRef<THREE.Group>(null);
  const current = useRef<number | null>(null); // Smoothed chapter position
  const turn = useRef(0); // Smoothed drag rotation

  const [mode, setMode] = useState<ScreenMode>("wallpaper");
  const [spread, setSpread] = useState(0);

  useFrame(({ size }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05); // Rendering pauses when nothing moves
    const target = position.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (current.current === null || reduced) current.current = target;
    current.current = THREE.MathUtils.damp(current.current, target, 6, delta);
    turn.current = THREE.MathUtils.damp(turn.current, spin.current, 8, delta);

    const now = current.current;
    const aspect = size.width / size.height;
    const narrow = aspect < 0.95;
    // Tablets show less of the scene, so objects move closer to the middle
    const squeeze = narrow ? 1 : Math.min(1, aspect / 1.6);

    const pose = poseAt(now, narrow);
    phone.current?.position.set(pose.position[0] * squeeze, pose.position[1], pose.position[2]);
    phone.current?.rotation.set(pose.rotation[0], pose.rotation[1] + turn.current * presence(now, "finishes"), pose.rotation[2]);
    phone.current?.scale.setScalar(pose.scale);

    // The aperture and the chip grow in while their chapter arrives
    const place = (object: THREE.Group | null, amount: number, scale: number, y: number) => {
      if (!object) return;
      object.visible = amount > 0.01;
      object.scale.setScalar(Math.max(amount, 0.001) * scale * squeeze);
      object.position.set(narrow ? 0 : 1.75 * squeeze, narrow ? y : 0, 0);
    };
    const lensAmount = presence(now, "aperture");
    place(lens.current, lensAmount, narrow ? 0.5 : 0.92, 1.25);
    lens.current?.rotation.set(0.08, -0.35 + (1 - lensAmount) * 2, 0);

    const chipAmount = presence(now, "chip");
    place(chip.current, chipAmount, narrow ? 0.48 : 0.92, 1.15);
    chip.current?.rotation.set(0.62, -0.55 + (now - chapters.indexOf("chip")) * 1.4, 0);

    const nextSpread = Math.round(chipAmount * 100) / 100;
    if (nextSpread !== spread) setSpread(nextSpread);
    const nextMode = Math.round(now) === chapters.indexOf("battery") ? "battery" : "wallpaper";
    if (nextMode !== mode) setMode(nextMode);

    // Ask for another frame only while something is still moving
    if (Math.abs(now - target) > 0.0005 || Math.abs(turn.current - spin.current) > 0.0005) invalidate();
  });

  return (
    <>
      <group ref={phone}>
        <Phone finish={finish} mode={mode} shown={shown} />
      </group>
      <group ref={lens}>
        <Aperture f={aperture} color={finish.body} />
      </group>
      <group ref={chip}>
        <Chip spread={spread} color={finish.body} />
      </group>
    </>
  );
}

/**
 * The single 3D canvas of the page. It stays fixed behind the text and only
 * renders when the scroll position or a control changes, to save battery.
 */
export default function Stage(props: StageProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 9], fov: 30 }}
      gl={{ antialias: true, alpha: true }}
    >
      <Suspense fallback={null}>
        <Scene {...props} />
        {/* Studio light made of simple panels, so no HDR file has to be downloaded */}
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={9} position={[-5, 3, 2]} scale={[2, 9, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={6} position={[5, 1, 3]} scale={[1.2, 8, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={4} position={[0, 6, 1]} scale={[8, 3, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.5} position={[0, -2, 7]} scale={[9, 5, 1]} target={[0, 0, 0]} />
        </Environment>
      </Suspense>
      <ambientLight intensity={0.5} />
      <directionalLight position={[-3, 4, 6]} intensity={1.6} />
    </Canvas>
  );
}
