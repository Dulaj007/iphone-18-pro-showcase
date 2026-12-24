import { useGLTF } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ActivityName, Finish } from "../content";
import { createScreenCanvas, drawScreen, ScreenMode } from "./screenTexture";

const MODEL = "/models/iphone17org.glb";
useGLTF.preload(MODEL);

// Size of the visible display in model units (meters)
const SCREEN_W = 0.0722;
const SCREEN_H = 0.1584;
const SCREEN_R = 0.0112;

/** Rounded rectangle whose texture coordinates run from 0 to 1. */
function createScreenGeometry() {
  const x = SCREEN_W / 2;
  const y = SCREEN_H / 2;
  const r = SCREEN_R;
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r);
  shape.lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y);
  shape.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r);
  shape.lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);

  const geometry = new THREE.ShapeGeometry(shape, 16);
  const points = geometry.attributes.position;
  const uv = new Float32Array(points.count * 2);
  for (let i = 0; i < points.count; i++) {
    uv[i * 2] = points.getX(i) / SCREEN_W + 0.5;
    uv[i * 2 + 1] = points.getY(i) / SCREEN_H + 0.5;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

type PhoneProps = { finish: Finish; mode: ScreenMode; shown: ActivityName[] };

/**
 * The phone. The free 17 Pro Max model has the same body as the 18 Pro, so it is
 * recoloured per finish and gets a new screen with the smaller Dynamic Island.
 */
export default function Phone({ finish, mode, shown }: PhoneProps) {
  const { scene } = useGLTF(MODEL);
  const invalidate = useThree((state) => state.invalidate);

  // Copy the materials too, so the cached model keeps its original colours
  const { model, materials } = useMemo(() => {
    const model = scene.clone(true);
    const materials = new Map<string, THREE.MeshStandardMaterial>();
    model.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      const original = mesh.material as THREE.MeshStandardMaterial;
      if (!materials.has(original.name)) materials.set(original.name, original.clone());
      mesh.material = materials.get(original.name)!;
    });
    return { model, materials };
  }, [scene]);

  const screenGeometry = useMemo(createScreenGeometry, []);
  const screenTexture = useMemo(() => {
    const texture = new THREE.CanvasTexture(createScreenCanvas());
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }, []);

  useEffect(() => {
    const paint = (name: string, color: string, metalness: number, roughness: number) => {
      const material = materials.get(name);
      if (!material) return;
      material.color.set(color);
      material.metalness = metalness;
      material.roughness = roughness;
    };
    paint("Metal_Body", finish.body, 0.7, 0.4);
    paint("Metal_Camera_Frame", finish.body, 0.85, 0.25);
    paint("Plastic_Body_Antena", finish.back, 0.1, 0.55);
    paint("Frosted_Glass", finish.back, 0.15, 0.5);
    paint("Frosted_Glass_Tint", finish.back, 0.15, 0.5);
    paint("Metal", finish.body, 0.9, 0.2);
    paint("Glass_Camera_Control", finish.body, 0.6, 0.2);
    invalidate();
  }, [finish, materials, invalidate]);

  useEffect(() => {
    let cancelled = false;
    const paint = () => {
      if (cancelled) return;
      drawScreen(screenTexture.image as HTMLCanvasElement, finish, mode, shown);
      screenTexture.needsUpdate = true;
      invalidate();
    };
    paint();
    // Draw again once the web font is ready, canvas text does not update itself
    document.fonts.ready.then(paint);
    return () => {
      cancelled = true;
    };
  }, [finish, mode, shown, screenTexture, invalidate]);

  // The geometry belongs to the cached model, only free what was created here
  useEffect(
    () => () => {
      materials.forEach((material) => material.dispose());
      screenGeometry.dispose();
      screenTexture.dispose();
    },
    [materials, screenGeometry, screenTexture]
  );

  return (
    <group scale={20}>
      <primitive object={model} />
      <mesh geometry={screenGeometry} position={[0, 0, 0.0052]}>
        <meshBasicMaterial map={screenTexture} toneMapped={false} />
      </mesh>
    </group>
  );
}
