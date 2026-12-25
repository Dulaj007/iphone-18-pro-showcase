import { useGLTF, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { RefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Finish } from "../content";
import { createMaterials, disposeMaterials, lightParts, paint, setGrain } from "./phoneMaterials";
import { createScreen, SCREEN_RATIO, ScreenState } from "./screen";

const MODEL = "/models/phone.glb";
const SHADOWS = "/models/phone-shadows.webp";
useGLTF.preload(MODEL);

// Size of the visible display, one unit is 100 mm
const SCREEN_W = 0.722;
const SCREEN_H = SCREEN_W * SCREEN_RATIO;
const SCREEN_R = 0.112;

/** Rounded rectangle whose texture coordinates run from 0 to 1. */
function createScreenGeometry() {
  const x = SCREEN_W / 2;
  const y = SCREEN_H / 2;
  const r = SCREEN_R;
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);

  const geometry = new THREE.ShapeGeometry(shape, 24);
  const points = geometry.attributes.position;
  const uv = new Float32Array(points.count * 2);
  for (let i = 0; i < points.count; i++) {
    uv[i * 2] = points.getX(i) / SCREEN_W + 0.5;
    uv[i * 2 + 1] = points.getY(i) / SCREEN_H + 0.5;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

type PhoneProps = {
  finish: Finish;
  screen: RefObject<ScreenState>; // What the display shows, read on every frame
  near: RefObject<number>; // 1 when the camera fills the picture
};

/** The phone: detailed model, materials per finish and a display that is drawn live. */
export default function Phone({ finish, screen, near }: PhoneProps) {
  const { scene } = useGLTF(MODEL);
  const stage = useThree((state) => state.scene);
  const shadows = useTexture(SHADOWS);
  const materials = useMemo(() => createMaterials(shadows), [shadows]);
  const lastDraw = useRef(0);

  const model = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      const name = (mesh.material as THREE.Material).name.replace(/^m_/, "");
      mesh.material = materials[name] ?? materials.matte;
      // Inner glass first, cover glass last
      mesh.renderOrder = { g2: 1, g1: 2, fg: 2, cover: 3, Glass: 5 }[name] ?? 0;
    });
    return copy;
  }, [scene, materials]);

  const geometry = useMemo(createScreenGeometry, []);
  const display = useMemo(() => {
    const painter = createScreen();
    const texture = new THREE.CanvasTexture(painter.canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return { painter, texture };
  }, []);

  useEffect(() => paint(materials, finish), [materials, finish]);
  useEffect(() => lightParts(materials, stage), [materials, stage]);

  useFrame(() => {
    setGrain(materials, near.current);
    const state = screen.current;
    // 30 pictures per second are plenty for a display that is part of a scene.
    // The scene clock starts again after every pause, so this uses the time of the page.
    const time = performance.now() / 1000;
    if (time - lastDraw.current < 1 / 31) return;
    lastDraw.current = time;
    display.painter.draw(state, finish, time);
    display.texture.needsUpdate = true;
  });

  // The geometry of the model belongs to the cache, only free what was created here
  useEffect(
    () => () => {
      disposeMaterials(materials);
      geometry.dispose();
      display.texture.dispose();
    },
    [materials, geometry, display]
  );

  return (
    <group scale={2}>
      <primitive object={model} />
      <mesh geometry={geometry} position={[0, 0, 0.0455]} renderOrder={4}>
        <meshBasicMaterial map={display.texture} toneMapped={false} />
      </mesh>
    </group>
  );
}
