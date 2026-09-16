import { Chapter, chapters } from "../content";

export type Pose = {
  position: [number, number, number];
  rotation: [number, number, number]; // y = 0 shows the screen, y = PI shows the back
  scale: number;
};

const BACK = Math.PI;

/** Where the phone is in every chapter. It moves between them while scrolling. */
const wide: Record<Chapter, Pose> = {
  hero: { position: [1.35, 0, 0], rotation: [0.1, BACK + 0.6, 0.12], scale: 1.27 },
  aperture: { position: [6.5, 0.5, -1], rotation: [0.1, BACK + 1.5, 0.2], scale: 1.4 },
  lenses: { position: [1.7, -1.75, 0], rotation: [0.12, BACK - 0.5, 0], scale: 2.3 },
  island: { position: [1.75, -1.6, 0], rotation: [0.02, BACK * 2 - 0.32, 0], scale: 2.1 },
  chip: { position: [-6.5, -0.5, -1], rotation: [0, BACK * 2 - 1.2, 0.2], scale: 1.6 },
  battery: { position: [1.85, 0, 0], rotation: [0.04, BACK * 2 - 0.42, 0.06], scale: 1.2 },
  finishes: { position: [0, 0.22, 0], rotation: [0.08, BACK * 3 + 0.45, 0], scale: 1.12 },
  specs: { position: [0, 5.5, -1], rotation: [0.3, BACK * 3 + 0.45, 0], scale: 1 },
};

/** Phones: the 3D object sits in the upper half, the text below it. */
const narrow: Record<Chapter, Pose> = {
  hero: { position: [0.3, -0.02, 0], rotation: [0.12, BACK + 0.5, 0.12], scale: 0.76 },
  aperture: { position: [4, 1, -1], rotation: [0.1, BACK + 1.5, 0.2], scale: 0.8 },
  lenses: { position: [0.1, 0.05, 0], rotation: [0.12, BACK - 0.45, 0], scale: 1.12 },
  island: { position: [0, 0, 0], rotation: [0.02, BACK * 2 - 0.25, 0], scale: 1.1 },
  chip: { position: [-4, 0.8, -1], rotation: [0, BACK * 2 - 1.2, 0.2], scale: 0.9 },
  battery: { position: [0, 0.95, 0], rotation: [0.04, BACK * 2 - 0.4, 0.05], scale: 0.64 },
  finishes: { position: [0, 0.02, 0], rotation: [0.08, BACK * 3 + 0.4, 0], scale: 0.8 },
  specs: { position: [0, 5, -1], rotation: [0.3, BACK * 3 + 0.4, 0], scale: 0.8 },
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

/** Phone pose for any chapter position, for example 2.5. */
export function poseAt(position: number, isNarrow: boolean): Pose {
  const poses = isNarrow ? narrow : wide;
  const index = Math.floor(position);
  const from = poses[chapters[index]];
  const to = poses[chapters[Math.min(index + 1, chapters.length - 1)]];
  const t = ease(position - index);

  return {
    position: from.position.map((v, i) => mix(v, to.position[i], t)) as Pose["position"],
    rotation: from.rotation.map((v, i) => mix(v, to.rotation[i], t)) as Pose["rotation"],
    scale: mix(from.scale, to.scale, t),
  };
}

/** 1 while the given chapter is on screen, fading to 0 towards its neighbours. */
export function presence(position: number, chapter: Chapter): number {
  return ease(Math.max(0, 1 - Math.abs(position - chapters.indexOf(chapter))));
}
