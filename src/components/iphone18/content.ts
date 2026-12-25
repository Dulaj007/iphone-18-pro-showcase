/**
 * All copy and numbers of the page in one place.
 * Facts come from Apple's announcement and spec page (September 2026):
 * https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/
 * https://www.apple.com/iphone-18-pro/specs/
 */

export type FinishName = "burgundy" | "glacier" | "silver" | "black";

export type Finish = {
  name: FinishName;
  label: string;
  body: string; // Aluminum body
  back: string; // Ceramic Shield panel on the back
  swatch: string; // Colour of the button
};

export const finishes: Finish[] = [
  { name: "burgundy", label: "Burgundy", body: "#6b2c3b", back: "#5a2430", swatch: "#7a3243" },
  { name: "glacier", label: "Glacier", body: "#93add2", back: "#a4bcdc", swatch: "#a9c1e2" },
  { name: "silver", label: "Silver", body: "#d6d6d3", back: "#dfdfdc", swatch: "#e2e2df" },
  { name: "black", label: "Black", body: "#2e2f33", back: "#222327", swatch: "#3b3d42" },
];

/** Page chapters in scroll order. The 3D stage has one pose for each of them. */
export const chapters = [
  "hero", "camera", "aperture", "zoom", "island", "chip", "battery", "finishes", "buy", "specs",
] as const;

export type Chapter = (typeof chapters)[number];

/**
 * The scroll plan, in screens of scrolling.
 * `blend`: the chapter appears in place, on top of the one before, over this distance. Without it the chapter
 * simply follows below. `stay`: how long it stands still. `covers`: a film or a photo hides the 3D phone.
 */
export const plan: Record<Chapter, { blend?: number; stay: number; covers?: boolean }> = {
  hero: { stay: 0 },
  camera: { blend: 1.15, stay: 0.9, covers: true },
  aperture: { blend: 0.6, stay: 1, covers: true },
  zoom: { blend: 0.6, stay: 0.8 },
  island: { stay: 0.8 },
  chip: { blend: 0.6, stay: 0.9, covers: true },
  battery: { blend: 0.6, stay: 0.7 },
  finishes: { blend: 1.1, stay: 0.8 }, // Shares the scene and the phone of the battery
  buy: { stay: 0 },
  specs: { stay: 0 },
};

export const WIDEST = 1.48;
export const NARROWEST = 4;

/** The four stops of the Camera app, and what each one is good for. */
export const apertures = [
  { f: 1.48, title: "Low light", text: "Wide open. The most light reaches the sensor and the background melts away." },
  { f: 1.8, title: "Portraits", text: "Still bright, with a little more of the subject in focus." },
  { f: 2.8, title: "Everyday depth", text: "The scene behind starts to tell its part of the story." },
  { f: 4, title: "Group photos", text: "Six blades nearly closed. The back row stays as sharp as the front." },
];

export const lenses = [
  { mm: 13, zoom: "0.5", name: "Fusion Ultra Wide", detail: "48MP, ƒ/2.2, 120° view" },
  { mm: 24, zoom: "1", name: "Fusion Main", detail: "48MP, ƒ/1.48 to ƒ/4.0" },
  { mm: 48, zoom: "2", name: "Main, 2x Telephoto", detail: "12MP optical quality" },
  { mm: 100, zoom: "4", name: "Fusion Telephoto", detail: "48MP, ƒ/2.8, tetraprism" },
  { mm: 200, zoom: "8", name: "8x Telephoto", detail: "12MP optical quality" },
];

export type ActivityName = "timer" | "ride" | "music";

export const activities: { name: ActivityName; label: string }[] = [
  { name: "timer", label: "Timer" },
  { name: "ride", label: "Ride" },
  { name: "music", label: "Music" },
];

export const chipFacts = [
  { value: "2 nm", text: "process technology" },
  { value: "40%", text: "faster graphics than A19 Pro, at most" },
  { value: "32", text: "Neural Engine cores, twice as many as before" },
  { value: "3x", text: "the vapor chamber surface of iPhone 17 Pro" },
];

/** Video playback in hours, eSIM-only models. */
export const battery = [
  { model: "iPhone 18 Pro Max", hours: 45 },
  { model: "iPhone 18 Pro", hours: 36 },
];

export type ModelName = "pro" | "max";

export const models: { name: ModelName; label: string; size: string; extra: number }[] = [
  { name: "pro", label: "iPhone 18 Pro", size: "6.3-inch display", extra: 0 },
  { name: "max", label: "iPhone 18 Pro Max", size: "6.9-inch display", extra: 100 },
];

/** U.S. prices of iPhone 18 Pro. Pro Max costs 100 dollars more at every size. */
export const storages = [
  { label: "256GB", price: 1199 },
  { label: "512GB", price: 1399 },
  { label: "1TB", price: 1799 },
  { label: "2TB", price: 2399 },
];

export const specs: { label: string; pro: string; max: string }[] = [
  { label: "Display", pro: "6.3-inch, 2622 x 1206", max: "6.9-inch, 2868 x 1320" },
  { label: "Size", pro: "150.0 x 71.9 x 8.75 mm", max: "163.4 x 78.0 x 8.75 mm" },
  { label: "Weight", pro: "211 g", max: "249 g" },
  { label: "Chip", pro: "A20 Pro", max: "A20 Pro" },
  { label: "Video playback", pro: "Up to 36 hours", max: "Up to 45 hours" },
  { label: "Typical use", pro: "Up to 24 hours", max: "Up to 30 hours" },
  { label: "Water resistance", pro: "IP68, 6 meters, 30 minutes", max: "IP68, 6 meters, 30 minutes" },
];
