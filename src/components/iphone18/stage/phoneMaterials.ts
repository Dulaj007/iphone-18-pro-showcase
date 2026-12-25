import * as THREE from "three";
import { Finish } from "../content";

/** Tiny random bumps, the feel of blasted aluminum. Repeats without a visible seam. */
function createGrain() {
  const size = 128;
  const heights = Float32Array.from({ length: size * size }, () => Math.random());
  const data = new Uint8Array(size * size * 4);
  const at = (x: number, y: number) => heights[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      data[i] = 128 + (at(x - 1, y) - at(x + 1, y)) * 60;
      data[i + 1] = 128 + (at(x, y - 1) - at(x, y + 1)) * 60;
      data[i + 2] = 255;
      data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.setScalar(26);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

type Look = THREE.MeshPhysicalMaterialParameters;

const glass: Look = { color: "#000", metalness: 0, roughness: 0, transparent: true, depthWrite: false };

/** One material per part of the model. Colours that depend on the finish are set in paint(). */
const looks: Record<string, Look> = {
  body: { metalness: 1, roughness: 0.38 },
  ring: { metalness: 1, roughness: 0.2 },
  back: { metalness: 0.3, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25 },
  logo: { metalness: 1, roughness: 0.14 },
  ant: { metalness: 0.1, roughness: 0.5 },
  screen: { color: "#020203", roughness: 0.05, clearcoat: 1 },
  blk: { color: "#050506", roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.15 },
  matte: { color: "#060607", roughness: 0.65 },
  anod: { color: "#101013", metalness: 0.9, roughness: 0.36 },
  blade: { color: "#33353b", metalness: 1, roughness: 0.34 },
  gold: { color: "#e8b567", metalness: 1, roughness: 0.25 },
  fb: { color: "#8d8a80", roughness: 0.4 },
  led: { color: "#ffb52e", roughness: 0.5, emissive: "#ff9a1f", emissiveIntensity: 0.35 },
  fg: { ...glass, color: "#fff6e2", opacity: 0.3, roughness: 0.05 },
  // Lens glass: nearly invisible, but its coating reflects green, violet and amber
  cover: { ...glass, opacity: 0.1, clearcoat: 1 },
  g1: { ...glass, opacity: 0.32, clearcoat: 1, iridescence: 1, iridescenceIOR: 2.1, iridescenceThicknessRange: [330, 330] },
  g2: { ...glass, opacity: 0.4, clearcoat: 1, iridescence: 1, iridescenceIOR: 2.1, iridescenceThicknessRange: [250, 250] },
  Glass: { ...glass, opacity: 0.02, clearcoat: 1 },
  Glass_Lens: { color: "#07070c", roughness: 0.02, clearcoat: 1 },
};

/** How strongly these parts mirror the studio, compared with the rest of the phone */
const mirrors: Record<string, number> = { g1: 3, g2: 3, blk: 0.3, matte: 0.35, screen: 0.3 };

/** Large even surfaces without a place in the shadow texture */
const flat = new Set(["screen", "back", "logo"]);

export type PhoneMaterials = Record<string, THREE.MeshPhysicalMaterial>;

export function createMaterials(shadows: THREE.Texture): PhoneMaterials {
  shadows.flipY = false;
  shadows.channel = 0;
  const grain = createGrain();
  const materials: PhoneMaterials = {};
  for (const [name, look] of Object.entries(looks)) {
    const material = new THREE.MeshPhysicalMaterial(look);
    if (!look.transparent && !flat.has(name)) {
      material.aoMap = shadows;
      material.aoMapIntensity = 1.15;
    }
    if (name === "body" || name === "anod" || name === "back") {
      material.normalMap = grain;
    }
    materials[name] = material;
  }
  return materials;
}

/** Gives the parts with a strength of their own the same light as the scene. */
export function lightParts(materials: PhoneMaterials, scene: THREE.Scene) {
  for (const [name, strength] of Object.entries(mirrors)) {
    materials[name].envMap = scene.environment;
    materials[name].envMapIntensity = scene.environmentIntensity * strength;
    materials[name].envMapRotation = scene.environmentRotation; // The same object, so both turn together
    materials[name].needsUpdate = true;
  }
}

/** Seen from close up the grain would look like leather, so it is gone early. `near` runs from 0 to 1. */
export function setGrain(materials: PhoneMaterials, near: number) {
  const grain = Math.max(0, 1 - near * 4);
  materials.body.normalScale.setScalar(0.08 * grain);
  materials.anod.normalScale.setScalar(0.07 * grain);
  materials.back.normalScale.setScalar(0.07 * grain);
}

export function paint(materials: PhoneMaterials, finish: Finish) {
  materials.body.color.set(finish.body);
  materials.ring.color.set(finish.body);
  materials.logo.color.set(finish.body);
  materials.back.color.set(finish.back);
  materials.ant.color.set(finish.back).multiplyScalar(0.8);
}

export function disposeMaterials(materials: PhoneMaterials) {
  materials.body.normalMap?.dispose();
  Object.values(materials).forEach((material) => material.dispose());
}
