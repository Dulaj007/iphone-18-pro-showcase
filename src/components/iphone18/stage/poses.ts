import { Chapter, chapters } from "../content";

export type Pose = {
  position: [number, number, number];
  rotation: [number, number, number]; // y = 0 shows the screen, y = PI shows the back
  scale: number;
  opacity: number; // 0 in the chapters that show a film
};

const BACK = Math.PI;
const TURN = Math.PI * 2;

/** Where the phone is in every chapter. It moves between them while scrolling. */
const wide: Record<Chapter, Pose> = {
  hero: { position: [0.02, 0.02, 0], rotation: [0.06, BACK + 0.5, 0.1], scale: 1.26, opacity: 1 },
  camera: { position: [0.4, -4.1, 3], rotation: [0.16, BACK - 0.16, 0], scale: 3.1, opacity: 0 },
  aperture: { position: [0, -4, 0], rotation: [0, BACK + 1, 0], scale: 1.4, opacity: 0 },
  zoom: { position: [0, 0.12, 0], rotation: [-0.06, TURN, Math.PI / 2], scale: 1.62, opacity: 1 },
  island: { position: [1.75, -1.55, 0], rotation: [0.03, TURN - 0.36, 0.03], scale: 2.15, opacity: 1 },
  chip: { position: [2.6, 0.4, 2], rotation: [0.1, TURN - 1.2, 0.2], scale: 2.2, opacity: 0 },
  battery: { position: [2.05, 0.02, 0], rotation: [0.05, TURN - 0.5, 0.08], scale: 1.24, opacity: 1 },
  water: { position: [0, 4, 0], rotation: [0.4, TURN + 1, 0.3], scale: 1.2, opacity: 0 },
  finishes: { position: [0, 0.2, 0], rotation: [0.07, BACK * 3 + 0.5, 0.04], scale: 1.12, opacity: 1 },
  buy: { position: [-1.7, 0, 0], rotation: [0.05, BACK * 3 + 0.45, 0.06], scale: 1.28, opacity: 1 },
  specs: { position: [-1.7, 5.5, 0], rotation: [0.2, BACK * 3 + 0.45, 0.06], scale: 1.2, opacity: 1 },
};

/** Phones: the 3D object sits in the upper half, the text below it. */
const narrow: Record<Chapter, Pose> = {
  hero: { position: [0.05, 0, 0], rotation: [0.08, BACK + 0.45, 0.1], scale: 0.8, opacity: 1 },
  camera: { position: [0.2, -1.4, 2], rotation: [0.16, BACK - 0.16, 0], scale: 1.8, opacity: 0 },
  aperture: { position: [0, -4, 0], rotation: [0, BACK + 1, 0], scale: 0.8, opacity: 0 },
  zoom: { position: [0, 0.2, 0], rotation: [-0.05, TURN, Math.PI / 2], scale: 0.66, opacity: 1 },
  island: { position: [0, -0.15, 0], rotation: [0.03, TURN - 0.28, 0.02], scale: 1.12, opacity: 1 },
  chip: { position: [1.4, 0.8, 2], rotation: [0.1, TURN - 1.2, 0.2], scale: 1.2, opacity: 0 },
  battery: { position: [0.02, 1.02, 0], rotation: [0.05, TURN - 0.45, 0.06], scale: 0.64, opacity: 1 },
  water: { position: [0, 4, 0], rotation: [0.4, TURN + 1, 0.3], scale: 0.8, opacity: 0 },
  finishes: { position: [0, 0.06, 0], rotation: [0.07, BACK * 3 + 0.45, 0.04], scale: 0.84, opacity: 1 },
  buy: { position: [0, 1.28, 0], rotation: [0.05, BACK * 3 + 0.45, 0.06], scale: 0.5, opacity: 1 },
  specs: { position: [0, 5, 0], rotation: [0.2, BACK * 3 + 0.45, 0.06], scale: 0.5, opacity: 1 },
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => t * t * (3 - 2 * t);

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
    // Films cover the phone early, so both are never seen half
    opacity: Math.min(1, Math.max(0, mix(from.opacity, to.opacity, t) * 1.8 - 0.4)),
  };
}

/** 1 while the given chapter is on screen, fading to 0 towards its neighbours. */
export function presence(position: number, chapter: Chapter): number {
  return ease(Math.max(0, 1 - Math.abs(position - chapters.indexOf(chapter))));
}
