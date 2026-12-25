import { Chapter, chapters } from "../content";

export type Pose = {
  position: [number, number, number];
  rotation: [number, number, number]; // y = 0 shows the screen, y = PI shows the back
  scale: number;
};

const BACK = Math.PI;
const TURN = Math.PI * 2;

type Posed = Exclude<Chapter, "camera">; // There the phone follows the film, see filmShot.ts

/** Where the phone is in every chapter. It moves between them while scrolling, also behind a film. */
const wide: Record<Posed, Pose> = {
  hero: { position: [0.02, 0.02, 0], rotation: [0.06, BACK + 0.5, 0.1], scale: 1.26 },
  aperture: { position: [0, -4, 0], rotation: [0, BACK + 1, 0], scale: 1.4 },
  zoom: { position: [0, 0.12, 0], rotation: [-0.06, TURN, Math.PI / 2], scale: 1.62 },
  island: { position: [1.75, -1.55, 0], rotation: [0.03, TURN - 0.36, 0.03], scale: 2.15 },
  chip: { position: [2.6, 0.4, 2], rotation: [0.1, TURN - 1.2, 0.2], scale: 2.2 },
  battery: { position: [0, 0.2, 0], rotation: [0.05, TURN - 0.4, 0.07], scale: 1.12 },
  finishes: { position: [0, 0.2, 0], rotation: [0.07, BACK * 3 + 0.5, 0.04], scale: 1.12 },
  buy: { position: [-1.7, 0, 0], rotation: [0.05, BACK * 3 + 0.45, 0.06], scale: 1.28 },
  specs: { position: [-1.7, 5.5, 0], rotation: [0.2, BACK * 3 + 0.45, 0.06], scale: 1.2 },
};

/** Phones: the 3D object sits in the upper half, the text below it. */
const narrow: Record<Posed, Pose> = {
  hero: { position: [0.05, 0, 0], rotation: [0.08, BACK + 0.45, 0.1], scale: 0.8 },
  aperture: { position: [0, -4, 0], rotation: [0, BACK + 1, 0], scale: 0.8 },
  zoom: { position: [0, 0.2, 0], rotation: [-0.05, TURN, Math.PI / 2], scale: 0.66 },
  island: { position: [0, -0.15, 0], rotation: [0.03, TURN - 0.28, 0.02], scale: 1.12 },
  chip: { position: [1.4, 0.8, 2], rotation: [0.1, TURN - 1.2, 0.2], scale: 1.2 },
  battery: { position: [0, 0.03, 0], rotation: [0.05, TURN - 0.4, 0.06], scale: 0.66 },
  finishes: { position: [0, 0.22, 0], rotation: [0.07, BACK * 3 + 0.45, 0.04], scale: 0.84 },
  buy: { position: [0, 1.28, 0], rotation: [0.05, BACK * 3 + 0.45, 0.06], scale: 0.5 },
  specs: { position: [0, 5, 0], rotation: [0.2, BACK * 3 + 0.45, 0.06], scale: 0.5 },
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => t * t * (3 - 2 * t);

/** Phone pose for any chapter position, for example 2.5. */
export function poseAt(position: number, isNarrow: boolean): Pose {
  const poses = isNarrow ? narrow : wide;
  // The way to the camera and back is a flight of its own
  const place = position < 1 ? 0 : Math.max(position, 2);
  const index = Math.floor(place);
  const from = poses[chapters[index] as Posed];
  const to = poses[chapters[Math.min(index + 1, chapters.length - 1)] as Posed] ?? from;
  const t = ease(place - index);
  // It swings a little when it turns from the battery to its back
  const swing = chapters[index] === "battery" ? Math.sin(t * Math.PI) : 0;

  return {
    position: from.position.map((v, i) => mix(v, to.position[i], t) + (i === 1 ? swing * 0.1 : 0)) as Pose["position"],
    rotation: from.rotation.map((v, i) => mix(v, to.rotation[i], t) + (i === 2 ? swing * 0.22 : 0)) as Pose["rotation"],
    scale: mix(from.scale, to.scale, t) * (1 + swing * 0.07),
  };
}

/** 1 while the given chapter is on screen, fading to 0 towards its neighbours. */
export function presence(position: number, chapter: Chapter): number {
  return ease(Math.max(0, 1 - Math.abs(position - chapters.indexOf(chapter))));
}
